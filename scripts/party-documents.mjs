import { isPrimaryGM } from "./authority.mjs";
import { onCanvas } from "./canvas-input.mjs";
import { familyActors, memberRows, partyMeta } from "./party-groups.mjs";
import { RealmDialog } from "./ui-theme.mjs";

const MEMBER = ".group-member[data-uuid], .member[data-uuid]";
const DIRECTORY_ENTRY = ".directory-item[data-entry-id], .directory-item[data-document-id]";
const PACK_SEARCH_ACTOR = '[data-document-match][data-type="Actor"][data-uuid]';
const ACTOR_DRAG = "application/x-kgr-party-actor";
const worldActorId = uuid => typeof uuid === "string" && uuid.startsWith("Actor.") ? uuid.slice(6) : null;
const element = html => html?.querySelectorAll ? html : html?.[0];
const managedParty = actor => actor?.type === "group" && !!partyMeta(actor)?.family && !partyMeta(actor)?.retired;
const worldParty = actor => actor?.type === "group" && !partyMeta(actor)?.retired && game.actors.get(actor.id) === actor;
const familyOf = actor => partyMeta(actor)?.family ?? actor?.id;
const entryActor = row => game.actors.get(row?.dataset.entryId ?? row?.dataset.documentId);

export function installPartyDocuments(manager) {
  const sheets = new WeakSet();
  const actorSources = new WeakSet();
  const imports = new Map();
  let sheetDrag, stopPlacement;
  const report = error => ui.notifications.error(error.message);
  const attachSheet = (sheet, html) => {
    const root = element(html) ?? sheet.element, party = sheet.actor ?? sheet.document;
    if (!root || !worldParty(party)) return;
    // Keep a portrait drag on its member row, where the sheet's document drag is registered.
    root.querySelectorAll(MEMBER).forEach(row => row.querySelectorAll("img").forEach(img => img.setAttribute("draggable", "false")));
    if (sheets.has(root)) return;
    root.dataset.kgrPartySheet = "";
    sheets.add(root);
    root.addEventListener("dragstart", event => {
      const id = worldActorId(event.target.closest?.(MEMBER)?.dataset.uuid);
      if (id) sheetDrag = { id, partyId: party.id };
    }, true);
    root.addEventListener("dragend", () => { sheetDrag = null; }, true);
    root.addEventListener("dragover", event => {
      if (!isPrimaryGM() || !sheet.isEditable || !worldParty(party) || !event.dataTransfer
        || event.target.closest?.('input, textarea, [contenteditable="true"]')) return;
      if (!event.dataTransfer.types.includes(ACTOR_DRAG)) {
        const native = globalThis.CONFIG?.ux?.DragDrop?.getPayload?.(event);
        if (native?.type !== "Actor" || !native.uuid?.startsWith("Compendium.")) return;
      }
      // Accept the actor before Tidy or the system can negotiate a different drop effect.
      event.preventDefault();
      event.stopImmediatePropagation();
      event.dataTransfer.dropEffect = "copy";
    }, true);
    root.addEventListener("drop", event => {
      if (!isPrimaryGM() || !sheet.isEditable || !worldParty(party)) return;
      if (event.target.closest?.('input, textarea, [contenteditable="true"]')) return;
      const row = event.target.closest?.(MEMBER);
      const tab = sheet.currentTabId ?? sheet.tabGroups?.primary;
      // DataTransfer becomes unreadable after the native sheet handler awaits actor resolution.
      const markedActor = event.dataTransfer?.getData(ACTOR_DRAG);
      if (!markedActor && !row && tab !== "members" && !event.target.closest?.('[data-tab="members"]')) return;
      const editor = foundry.applications?.ux?.TextEditor;
      let data = markedActor ? { type: "Actor", uuid: markedActor }
        : (editor?.implementation ?? editor ?? globalThis.TextEditor)?.getDragEventData(event) ?? {};
      if (!data.type) {
        const text = event.dataTransfer?.getData("application/json");
        if (text) try { data = JSON.parse(text) ?? {}; } catch { return; }
      }
      if (data.type !== "Actor" && data.type !== "Token") return;
      const id = worldActorId(data.uuid) ?? (data.type === "Actor" && !data.uuid && !data.pack ? data.id : null);
      const member = id && game.actors.get(id);
      // Token and compendium UUIDs need resolution. Keep ordinary world actors on the fast path.
      if (!member && !/^(?:Scene|Compendium)\./.test(data.uuid ?? "")) return;
      if (member?.type === "group" || member?.system?.isGroup) return;
      const sourceId = sheetDrag && sheetDrag.id === id ? sheetDrag.partyId : data.groupId;
      if (sourceId && familyOf(game.actors.get(sourceId)) !== familyOf(party)) return;
      const targetId = worldActorId(row?.dataset.uuid);
      event.preventDefault();
      event.stopImmediatePropagation();
      sheetDrag = null;
      const edit = resolved => manager.editMembers({ party, member: resolved, sourceId, targetId, tidy: row?.classList.contains("group-member") });
      if (member) void edit(member).catch(report);
      else void resolveNPC(data.uuid, imports).then(edit).catch(report);
    }, true);
  };
  Hooks.on("renderApplicationV2", attachSheet);
  Hooks.on("renderActorSheet", attachSheet);
  const addNPCControl = (sheet, controls, v1 = false) => {
    const party = sheet.actor ?? sheet.document;
    if (!isPrimaryGM() || !sheet.isEditable || !worldParty(party)) return;
    const onClick = () => addNPC(party, manager).catch(report);
    const icon = "fa-solid fa-user-plus";
    controls.push(v1
      ? { label: "Add NPC", class: "kgr-add-npc", icon, onclick: onClick }
      : { label: "Add NPC", action: "kgrAddNPC", icon, onClick });
  };
  Hooks.on("getHeaderControlsApplicationV2", addNPCControl);
  Hooks.on("getActorSheetHeaderButtons", (sheet, controls) => addNPCControl(sheet, controls, true));
  const bindActorSource = (html, selector, getUUID, stopImageDrag = () => true) => {
    const root = element(html);
    if (!root) return;
    for (const row of root.querySelectorAll(selector)) {
      if (stopImageDrag(row)) row.querySelectorAll("img").forEach(img => img.setAttribute("draggable", "false"));
    }
    if (actorSources.has(root)) return;
    actorSources.add(root);
    root.addEventListener("dragstart", event => {
      const row = event.target.closest?.(selector);
      if (!row || !event.dataTransfer) return;
      const uuid = getUUID(row);
      // Only mark the actor. Foundry still writes its normal drag payload for other targets.
      if (uuid) event.dataTransfer.setData(ACTOR_DRAG, uuid);
    }, true);
  };
  Hooks.on("renderActorDirectory", (_app, html) => bindActorSource(html, DIRECTORY_ENTRY, row => {
    const actor = entryActor(row);
    return actor?.type === "npc" ? actor.uuid : null;
  }, row => managedParty(entryActor(row)) || entryActor(row)?.type === "npc"));
  Hooks.on("renderCompendium", (app, html) => {
    const pack = app.collection;
    if (pack?.documentName !== "Actor") return;
    const root = element(html);
    if (!root) return;
    root.dataset.kgrActorPack = "";
    bindActorSource(root, DIRECTORY_ENTRY, row => row.dataset.uuid ?? pack.getUuid?.(row.dataset.entryId ?? row.dataset.documentId));
  });
  Hooks.on("renderCompendiumDirectory", (_app, html) => {
    bindActorSource(html, PACK_SEARCH_ACTOR, row => row.dataset.uuid);
  });

  const canPlace = (actor, scene) => !!scene && isPrimaryGM() && managedParty(actor) && manager.isRealm?.(scene)
    && !Array.from(scene.tokens ?? []).some(token => token.actorId === actor.id);
  Hooks.on("preCreateToken", (token, _data, options) => {
    if (options?.kgRealmsParty || options?.kgRealmsTravel || !canPlace(game.actors.get(token.actorId), token.parent)) return;
    token.updateSource({ actorLink: true });
  });
  Hooks.on("createToken", (token, options) => {
    if (options?.kgRealmsParty || options?.kgRealmsTravel || !isPrimaryGM() || !manager.isRealm?.(token.parent)
      || !managedParty(game.actors.get(token.actorId))) return;
    Promise.resolve(manager.changed(token.parent)).catch(report);
  });
  const place = actor => {
    const scene = canvas.scene;
    if (!canPlace(actor, scene)) return;
    stopPlacement?.();
    const off = onCanvas({
      pointerdown: event => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        stopPlacement();
        if (canvas.scene !== scene || !canPlace(actor, scene)) return;
        const rect = canvas.app.view.getBoundingClientRect();
        const point = canvas.canvasCoordinatesFromClient?.({ x: event.clientX, y: event.clientY })
          ?? canvas.stage.worldTransform.applyInverse({ x: event.clientX - rect.left, y: event.clientY - rect.top });
        const { sceneX, sceneY, sceneWidth, sceneHeight } = scene.dimensions;
        if (point.x < sceneX || point.y < sceneY || point.x > sceneX + sceneWidth || point.y > sceneY + sceneHeight) {
          ui.notifications.warn("Click inside the realm map to place the party token.");
          return;
        }
        void placePartyToken(actor, scene, point, manager, canPlace).catch(report);
      }
    });
    const cancel = event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      stopPlacement();
    };
    stopPlacement = () => {
      off();
      window.removeEventListener("keydown", cancel, true);
      stopPlacement = null;
    };
    window.addEventListener("keydown", cancel, true);
    ui.notifications.info(`Click the realm map to place ${actor.name}. Esc cancels.`);
  };
  Hooks.on("canvasTearDown", () => stopPlacement?.());
  const context = (_app, options) => options.push({
    name: "Place Party Token",
    icon: '<i class="fa-solid fa-location-dot"></i>',
    condition: row => canPlace(entryActor(element(row)), canvas.scene),
    callback: row => place(entryActor(element(row)))
  });
  Hooks.on("getActorContextOptions", context);
  Hooks.on("getActorDirectoryEntryContext", context);
}

async function resolveNPC(uuid, imports) {
  const document = await fromUuid(uuid);
  const token = document?.documentName === "Token" ? document : document?.token;
  const actor = token ? game.actors.get(token.actorId) : document;
  if (actor?.type !== "npc") throw Error("Choose an NPC from Actors, a scene token, or a compendium.");
  if (game.actors.get(actor.id) === actor) return actor;
  if (!actor.pack) throw Error("This NPC token has no world actor to add to the party.");
  const existing = Array.from(game.actors).find(npc => npc.type === "npc" && npc._stats?.compendiumSource === actor.uuid);
  if (existing) return existing;
  const pack = game.packs.get(actor.pack);
  if (!pack) throw Error("The NPC's compendium is unavailable.");
  if (!imports.has(actor.uuid)) {
    const work = game.actors.importFromCompendium(pack, actor.id, {}, { renderSheet: false })
      .finally(() => imports.delete(actor.uuid));
    imports.set(actor.uuid, work);
  }
  return imports.get(actor.uuid);
}

async function addNPC(party, manager) {
  const esc = value => foundry.utils.escapeHTML(String(value));
  const members = new Set(memberRows(party).map(row => row.actor));
  const siblings = new Map(familyActors(party).filter(other => other !== party)
    .flatMap(other => memberRows(other).map(row => [row.actor, other.name])));
  const candidates = Array.from(game.actors).filter(actor => actor.type === "npc" && !members.has(actor.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!candidates.length) return ui.notifications.info("There are no other world NPCs to add.");
  const options = candidates.map(actor => {
    const location = siblings.get(actor.id) ?? actor.folder?.name;
    return `<option value="${esc(actor.id)}">${esc(actor.name)}${location ? ` (${esc(location)})` : ""}</option>`;
  }).join("");
  const id = await RealmDialog.prompt({
    window: { title: `Add NPC to ${party.name}` },
    rejectClose: false,
    content: `<label>Find NPC <input type="search" name="search" autocomplete="off"></label><label>NPC <select name="npc" size="7">${options}</select></label>`,
    render: (_event, dialog) => {
      const search = dialog.element.querySelector('[name="search"]');
      const picker = dialog.element.querySelector('[name="npc"]');
      const button = dialog.element.querySelector('[data-action="ok"]');
      button.disabled = !picker.value;
      picker.addEventListener("change", () => { button.disabled = !picker.value; });
      search.addEventListener("input", () => {
        const term = search.value.trim().toLowerCase();
        let first = null;
        for (const option of picker.options) {
          option.hidden = !option.textContent.toLowerCase().includes(term);
          option.disabled = option.hidden;
          if (!option.hidden && first === null) first = option.value;
        }
        if (picker.options[picker.selectedIndex]?.hidden || !picker.value) picker.value = first ?? "";
        button.disabled = !picker.value;
      });
      search.focus();
    },
    ok: { label: "Add NPC", callback: (_event, button) => button.form.elements.npc.value }
  });
  const member = id && game.actors.get(id);
  if (member?.type === "npc") await manager.editMembers({ party, member });
}

async function placePartyToken(actor, scene, point, manager, canPlace) {
  const token = await actor.getTokenDocument({ actorLink: true, name: actor.name }, { parent: scene });
  if (canvas.scene !== scene || !canPlace(actor, scene)) return;
  const data = token.toObject();
  delete data._id;
  delete data._stats;
  const size = scene.grid.size;
  Object.assign(data, { x: point.x - token.width * size / 2, y: point.y - token.height * size / 2 });
  const [created] = await scene.createEmbeddedDocuments("Token", [data], { kgRealmsParty: true });
  if (!created) throw Error("The party token could not be placed.");
  await manager.changed(scene);
}
