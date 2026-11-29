import { optionLabel } from "./model.mjs";

const FLASH = "flash-rolls-5e";
const EPIC = "epic-rolls-5e";

export function epicCheckResult(roll) {
  if (!Number.isFinite(roll?.total)) return null;
  const die = roll.dice?.find(term => term.faces === 20);
  const kept = die?.results?.filter(result => result.active && !result.discarded && !result.rerolled);
  return { total: roll.total, natural: kept?.length === 1 ? kept[0].result : null };
}

export async function rollEpicApproach({ actors, option, dc, showDC, terms, test = false }) {
  const flash = game.modules.get(FLASH)?.api ?? globalThis.FlashAPI;
  const epic = ui.EpicRolls5e;
  if (!game.modules.get(FLASH)?.active || !flash?.calculateGroupRoll
    || !game.modules.get(EPIC)?.active || !game.modules.get("kg-qol")?.active || !epic?.Socket?.dispatchEpicRoll) {
    throw new Error("Approach rolls require Flash Rolls, Epic Rolls, and KG QoL.");
  }
  const [rollType, rollKey] = option.split(":");
  const method = Number(game.settings.get(FLASH, "group-roll-result-mode")) || 1;
  const calculate = (rows) => flash.calculateGroupRoll({
    method, dc, rollType, rollKey, actors,
    rollResults: rows.map(({ actor, total }) => ({ actorId: actor, total, actorName: actors.find(a => a.id === actor)?.name }))
  });
  const leaderId = method === 3
    ? calculate(actors.map(actor => ({ actor: actor.id, total: 0 })))?.details?.leaderActorId
    : null;
  const leader = actors.find(actor => actor.id === leaderId);
  if (method === 3 && !leader) throw new Error("Flash could not select a group leader.");
  const label = `${test ? "[Test] " : ""}${optionLabel(option)}`;
  if (epic._currentRoll) throw new Error("Finish the open Epic Roll first.");
  const kgFlash = {
    method, dc, rollType, rollKey, showGroupCalculation: true,
    showResult: Boolean(game.settings.get(FLASH, "show-group-result-to-players")),
    ...(leader && { leader: leader.uuid })
  };
  const dispatch = epic.Socket.dispatchEpicRoll({
    actors: actors.map(actor => actor.uuid), contestants: [], type: `${rollType}.${rollKey}`, contest: "",
    options: {
      kgFlash, DC: dc, showDC: showDC && Boolean(game.settings.get(FLASH, "show-group-dc-to-players")),
      noMessage: true, showRollResults: true, autoColor: true, customLabel: label,
      rollSettings: actors.map(actor => ({
        uuid: actor.uuid, advantage: Boolean(terms[actor.id]?.advantage), disadvantage: Boolean(terms[actor.id]?.disadvantage)
      }))
    }
  });
  const session = epic._currentRoll;
  // Socket acknowledgements cover launch. The Epic session owns the roll results.
  void Promise.resolve(dispatch).catch(error => console.warn("KG Realms | Epic launch acknowledgement failed", error));
  if (!session?.rollData?.options?.kgFlash || !session.promise) throw new Error("Epic did not start a local session.");
  const outcome = await session.promise;
  if (outcome?.canceled || outcome?.cancelled) return null;
  const participants = actors.map(actor => {
    const result = outcome?.results?.find(result => result.actor?.uuid === actor.uuid);
    const roll = result?.roll && Roll.fromData(result.roll);
    const check = epicCheckResult(roll);
    if (!check) throw new Error(`Epic returned no roll for ${actor.name}.`);
    return { actor, roll, check };
  });
  const rows = participants.map(({ actor, check }) => ({ actor: actor.id, ...check }));
  const groupResult = calculate(rows);
  if (typeof groupResult?.success !== "boolean") throw new Error("Flash did not return a group result.");
  try {
    await postFlashResult(participants, { label, rollType, rollKey, dc, showDC, groupResult, kgFlash, leaderId });
  } catch (error) {
    console.error("KG Realms | Epic roll chat card:", error);
    ui.notifications.warn("KG Realms: the Epic Roll finished, but its Flash chat card could not be posted.");
  }
  return { rows, success: groupResult.success, leader: leaderId };
}

async function postFlashResult(participants, { label, rollType, rollKey, dc, showDC, groupResult, kgFlash, leaderId }) {
  const id = foundry.utils.randomID();
  const results = await Promise.all(participants.map(async ({ actor, roll, check }) => {
    const tokenId = actor.token?.id ?? null;
    return {
      actorId: actor.id, actorUuid: actor.uuid, actorName: actor.name, actorImg: actor.img,
      uniqueId: tokenId ?? actor.id, tokenId, rolled: true, total: check.total,
      rollType, rollKey, rollTypeFlavor: label, roll: roll.toJSON(), rollBreakdown: await roll.render(),
      rollMode: CONST.DICE_ROLL_MODES.PUBLIC, success: check.total >= dc, failure: check.total < dc
    };
  }));
  const data = {
    results, allRolled: true, isContestedRoll: false, groupRollId: id, messageId: id,
    rollType, rollKey, supportsDC: true, showDC, dc,
    showDCToPlayers: showDC && Boolean(game.settings.get(FLASH, "show-group-dc-to-players")),
    showResultToPlayers: kgFlash.showResult, showGroupCalculation: true,
    groupResult: { ...groupResult, complete: true }, groupSummary: groupResult.details?.summary,
    flavor: label, actorEntries: results.map(({ actorId, tokenId, uniqueId }) => ({ actorId, tokenId, uniqueId }))
  };
  if (leaderId) {
    data.groupResult.actorResults?.forEach(row => { row.isLeadRoll = row.actorId === leaderId; });
  }
  const content = await foundry.applications.handlebars.renderTemplate(`modules/${FLASH}/templates/chat-msg-group-roll.hbs`, data);
  await ChatMessage.create({
    _id: id, content, speaker: { alias: game.i18n.localize("FLASH_ROLLS.chat.groupRoll") },
    flags: {
      [FLASH]: { isGroupRoll: true, isContestedRoll: false, groupRollId: id, rollData: data },
      rsr5e: { processed: true, quickRoll: false }
    }
  }, { keepId: true });
}
