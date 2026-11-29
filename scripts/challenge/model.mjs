// Skill challenges (0.97.0): the rules, with no Foundry calls, so they can be tested on their own.
//
// A challenge is built on a scene (a theater or battlemap: any Site or local map) and kept in its
// flags as `challenge`. Starting it copies it into a run, kept in the same scene's flags as
// `challengeRun`: the primary GM's client is the only one that changes the run; players send their
// rolls and spell requests to it. The party needs `goal.succ` successes before `goal.fail` failures,
// across stages run in order. Each stage offers approaches: one or more skills or ability checks at
// one DC. Rules: a character uses each skill once in the whole challenge (noRepeat); a listed spell
// can count, with the GM's say (spells); players see DCs (showDC); everyone acts before a stage ends
// (everyone). The ending: full success at the goal, failure at the failure limit, and when the last
// stage ends without either, partial success from `goal.partial` successes, else failure.

export const SKILLS = Object.freeze({
  acr: "Acrobatics", ani: "Animal Handling", arc: "Arcana", ath: "Athletics", dec: "Deception", his: "History",
  ins: "Insight", itm: "Intimidation", inv: "Investigation", med: "Medicine", nat: "Nature", prc: "Perception",
  prf: "Performance", per: "Persuasion", rel: "Religion", slt: "Sleight of Hand", ste: "Stealth", sur: "Survival"
});
export const ABILITIES = Object.freeze({ str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma" });
export const SPELL_EFFECTS = Object.freeze({ auto: "Grants an automatic success", dc2: "Lowers the DC by 2", adv: "Gives advantage" });
export const STAGE_ENDS = Object.freeze({ acted: "every character has acted", gm: "the GM moves on" });
export const APPROACH_EFFECTS = Object.freeze({
  none: "None", advantage: "Advantage next stage", disadvantage: "Disadvantage next stage", damage: "Damage"
});
export const RESULTS = Object.freeze({ full: "Full success", partial: "Partial success", fail: "Failure" });

const int = (v, d, lo = 0, hi = 99) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
const str = (v, max = 4000) => String(v ?? "").slice(0, max);
const id = () => Math.random().toString(36).slice(2, 10);

/** An option key: "skill:nat" or "check:str". */
export function optionLabel(key) {
  const [type, k] = String(key ?? "").split(":");
  if (type === "skill") return SKILLS[k] ?? k;
  if (type === "check") return `${ABILITIES[k] ?? k} check`;
  return String(key ?? "");
}
export const validOption = (key) => { const [type, k] = String(key ?? "").split(":"); return (type === "skill" && Object.hasOwn(SKILLS, k)) || (type === "check" && Object.hasOwn(ABILITIES, k)); };

export const blankApproachEffect = () => ({ kind: "none", target: "roller", options: [], actor: null, formula: "1d6", type: "bludgeoning", bypassStages: [] });
export const blankApproach = () => ({ id: id(), options: [], dc: 15, text: "", onSuccess: blankApproachEffect(), onFailure: blankApproachEffect() });
export const blankStage = (n = 1) => ({ id: id(), title: `Round ${n}`, time: "", seconds: 6, branches: {}, read: "", approaches: [blankApproach()], spells: [], spellEffect: "auto", spellNote: "", criticalSuccess: "", criticalFailure: "" });
export const blankOutcome = () => ({ text: "", effects: [] });

export function blankChallenge(name = "New skill challenge") {
  return {
    name, hook: "",
    goal: { succ: 8, fail: 3, partial: 5 },
    rules: { noRepeat: true, spells: true, showDC: true, everyone: false },
    stageEnd: "acted",
    stages: [blankStage(1)],
    outcomes: { full: blankOutcome(), partial: blankOutcome(), fail: blankOutcome() }
  };
}

function damageActor(raw) {
  return raw?.uuid && raw.name ? { uuid: str(raw.uuid, 300), name: str(raw.name, 200) } : null;
}

function normalizeEffect(e) {
  if (!e || typeof e !== "object") return null;
  if (e.kind === "item" && e.uuid) return { kind: "item", uuid: str(e.uuid, 300), name: str(e.name, 200), img: str(e.img, 500) };
  if (e.kind === "journal" && e.uuid) return { kind: "journal", uuid: str(e.uuid, 300), name: str(e.name, 200) };
  if (e.kind === "damage") return { kind: "damage", formula: str(e.formula || "1d6", 60), type: str(e.type || "bludgeoning", 30), save: e.save in ABILITIES ? e.save : "", dc: int(e.dc, 15, 1, 40), ...(e.target === "actor" ? { target: "actor", actor: damageActor(e.actor) } : {}) };
  if (e.kind === "exhaustion") return { kind: "exhaustion", levels: int(e.levels, 1, 1, 6) };
  if (e.kind === "time") return { kind: "time", hours: int(e.hours, 1, 1, 24 * 30) };
  return null;
}

function validBypassStages(ids, stages) {
  const requested = new Set(Array.isArray(ids) ? ids : []);
  return stages.filter(stage => requested.has(stage.id)).map(stage => stage.id);
}

export function approachEffectOptions(effect) {
  const options = Array.isArray(effect?.options) ? effect.options : [effect?.option];
  return [...new Set(options.filter(validOption))];
}

function normalizeApproachEffect(raw) {
  const defaults = blankApproachEffect();
  return {
    kind: Object.hasOwn(APPROACH_EFFECTS, raw?.kind) ? raw.kind : defaults.kind,
    target: ["party", "actor"].includes(raw?.target) ? raw.target : defaults.target,
    options: approachEffectOptions(raw),
    actor: damageActor(raw?.actor),
    formula: str(raw?.formula || defaults.formula, 60),
    type: str(raw?.type || defaults.type, 30),
    bypassStages: Array.isArray(raw?.bypassStages) ? raw.bypassStages : []
  };
}

/** A challenge from stored or edited data, every field checked and defaulted. */
export function normalizeChallenge(raw) {
  const b = blankChallenge(), r = raw && typeof raw === "object" ? raw : {};
  const goal = { succ: int(r.goal?.succ, b.goal.succ, 1, 50), fail: int(r.goal?.fail, b.goal.fail, 1, 50), partial: 0 };
  goal.partial = int(r.goal?.partial, Math.min(b.goal.partial, goal.succ), 0, goal.succ);
  const stages = (Array.isArray(r.stages) ? r.stages : b.stages).slice(0, 20).map((s, i) => ({
    id: str(s?.id || id(), 20), title: str(s?.title || `Round ${i + 1}`, 200), time: str(s?.time, 60), read: str(s?.read, 64000),
    seconds: int(s?.seconds ?? 6, 6, 0, 3600),
    criticalSuccess: str(s?.criticalSuccess, 64000), criticalFailure: str(s?.criticalFailure, 64000),
    approaches: (Array.isArray(s?.approaches) ? s.approaches : []).slice(0, 20).map((a) => ({
      id: str(a?.id || id(), 20), options: [...new Set((Array.isArray(a?.options) ? a.options : []).filter(validOption))].slice(0, 6),
      dc: int(a?.dc, 15, 1, 40), text: str(a?.text, 64000),
      onSuccess: normalizeApproachEffect(a?.onSuccess), onFailure: normalizeApproachEffect(a?.onFailure)
    })),
    spells: (Array.isArray(s?.spells) ? s.spells : []).map((x) => str(typeof x === "string" ? x : x?.name, 120)).filter(Boolean).slice(0, 20),
    spellEffect: s?.spellEffect in SPELL_EFFECTS ? s.spellEffect : "auto", spellNote: str(s?.spellNote, 500)
  }));
  stages.forEach((stage, index) => {
    const later = stages.slice(index + 1);
    for (const approach of stage.approaches) {
      for (const effect of [approach.onSuccess, approach.onFailure]) {
        effect.bypassStages = validBypassStages(effect.bypassStages, later);
      }
    }
    stage.branches = {};
    for (const result of Object.keys(RESULTS)) {
      const target = r.stages?.[index]?.branches?.[result];
      if (target === "finish" || stages.slice(index + 1).some(({ id }) => id === target)) stage.branches[result] = target;
    }
  });
  const outcome = (o) => ({ text: str(o?.text, 64000), effects: (Array.isArray(o?.effects) ? o.effects : []).map(normalizeEffect).filter(Boolean).slice(0, 20) });
  return {
    name: str(r.name || b.name, 200), hook: str(r.hook, 64000), goal,
    rules: { noRepeat: r.rules?.noRepeat !== false, spells: r.rules?.spells !== false, showDC: r.rules?.showDC !== false, everyone: !!r.rules?.everyone },
    stageEnd: r.stageEnd in STAGE_ENDS ? r.stageEnd : "acted",
    stages: stages.length ? stages : b.stages,
    outcomes: { full: outcome(r.outcomes?.full), partial: outcome(r.outcomes?.partial), fail: outcome(r.outcomes?.fail) }
  };
}

/* ------------------------------------------------------------------ files */

export const FILE_FORMAT = "kg-realms-skill-challenge";
export const FILE_SCHEMA = 1;

/** A challenge as a file: the format, its schema, when, and the challenge. */
export function exportChallenge(challenge, { exportedAt = new Date().toISOString(), system = "" } = {}) {
  return { format: FILE_FORMAT, schema: FILE_SCHEMA, exportedAt, system, challenge: normalizeChallenge(challenge) };
}

/** A safe file name for a challenge. */
export const exportFileName = (challenge) => `${String(challenge?.name || "skill-challenge").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "skill-challenge"}.json`;

/**
 * A challenge from a file's text: { challenge } or { error }. Takes this module's export, or a bare
 * challenge object (a hand-written file). A newer schema than this version knows is refused.
 */
export function importChallenge(text) {
  let data;
  try { data = JSON.parse(String(text ?? "")); } catch { return { error: "That file isn't valid JSON." }; }
  if (!data || typeof data !== "object" || Array.isArray(data)) return { error: "That file doesn't hold a skill challenge." };
  if (data.format !== undefined && data.format !== FILE_FORMAT) return { error: "That file isn't a KG Realms skill challenge." };
  if (data.format === FILE_FORMAT && Number(data.schema) > FILE_SCHEMA) return { error: "That file was made by a newer KG Realms. Update the module to import it." };
  const raw = data.format === FILE_FORMAT ? data.challenge : data;
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.stages)) return { error: "That file doesn't hold a skill challenge." };
  return { challenge: normalizeChallenge(raw) };
}

/** The item and journal links in a challenge's outcomes: [{ kind, uuid, name, outcome }]. */
export function challengeLinks(challenge) {
  return Object.entries(challenge?.outcomes ?? {}).flatMap(([outcome, o]) => (o?.effects ?? []).filter((e) => e.uuid).map((e) => ({ kind: e.kind, uuid: e.uuid, name: e.name, outcome })));
}

/** Problems that stop a challenge starting: [text]. */
export function challengeProblems(c) {
  const out = [];
  if (!c.stages.length) out.push("Add a stage.");
  c.stages.forEach((s, i) => {
    if (!s.approaches.length) out.push(`${s.title || `Stage ${i + 1}`}: add an approach.`);
    s.approaches.forEach((a, j) => { if (!a.options.length) out.push(`${s.title || `Stage ${i + 1}`}, approach ${j + 1}: pick a skill or check.`); });
  });
  return out;
}

const person = (p) => ({ id: str(p?.id, 40), name: str(p?.name, 120), img: str(p?.img, 500) });

/**
 * A run from a challenge and the characters who could take part ([{ id, name, img }], those on the
 * scene). Since 0.98.4 nobody takes part until the GM adds them: `party` is who is in, `roster` who
 * was on the scene. `{ join: true }` puts the whole roster in at the start.
 */
export function startRun(challenge, roster, { now = 0, scene = "", runId = id(), join = false } = {}) {
  const c = normalizeChallenge(challenge), all = (roster ?? []).filter((p) => p?.id).map(person);
  return {
    id: runId, scene, name: c.name, hook: c.hook, goal: c.goal, rules: c.rules, stageEnd: c.stageEnd, stages: c.stages, outcomes: c.outcomes,
    roster: all, party: join ? all.map((p) => ({ ...p })) : [],
    stage: 0, acts: [], used: {}, requests: {}, boosts: {}, pending: [], succ: 0, fail: 0, result: null, applied: {}, gives: {}, started: now
  };
}

export function startTracker(challenge, options) {
  const run = startRun(challenge, [], options);
  // Journal content and structured effects are unnecessary in a tracker scene flag.
  return {
    id: run.id, scene: run.scene, name: run.name, goal: run.goal, started: run.started,
    stage: 0, succ: 0, fail: 0, tracker: [{ succ: 0, fail: 0 }]
  };
}

export function markTracker(run, mark) {
  if (!run.tracker || !["succ", "fail"].includes(mark)) return false;
  run.tracker[run.stage][mark] += 1;
  run[mark] += 1;
  return true;
}

export function moveTracker(run, direction, at = Date.now()) {
  if (!run.tracker || (direction !== 1 && direction !== -1) || run.stage + direction < 0) return false;
  if (direction === -1) {
    run.stage -= 1;
    run.stageTransition = null;
    return true;
  }
  const stage = run.stage, { succ, fail } = run.tracker[stage];
  run.stage += 1;
  const firstVisit = !run.tracker[run.stage];
  run.tracker[run.stage] ??= { succ: 0, fail: 0 };
  const result = succ ? (fail ? "partial" : "full") : fail ? "fail" : null;
  run.stageTransition = { stage, at, result, seconds: firstVisit ? 6 : 0 };
  return true;
}

export const currentStage = (run) => run?.stages?.[run.stage] ?? null;

/** The GM adds a character to the challenge (0.98.4). False when they're already in or it's over. */
export function addMember(run, p) {
  if (!run || run.result || !p?.id || run.party.some((x) => x.id === p.id)) return false;
  run.party.push(person(p));
  return true;
}

/** The GM takes a character out of the challenge. What they already did still counts. */
export function removeMember(run, actorId) {
  if (!run || run.result || !run.party.some((x) => x.id === actorId)) return false;
  run.party = run.party.filter((x) => x.id !== actorId);
  for (const key of Object.keys(run.approachMembers ?? {})) {
    run.approachMembers[key] = approachMembers(run, key);
  }
  delete run.requests?.[actorId];
  delete run.boosts?.[actorId];
  for (const pending of pendingFor(run, actorId)) {
    if (pending.group) cancelGroupRoll(run, pending.group);
  }
  run.pending = pendingRolls(run).filter((p) => p.actor !== actorId);
  return true;
}

/** The GM takes back a skip this stage: the character can act again. */
export function unskipActor(run, actorId) {
  if (!run || run.result) return false;
  const i = run.acts.findIndex((a) => a.stage === run.stage && a.actor === actorId && a.kind === "skip");
  if (i < 0) return false;
  run.acts.splice(i, 1);
  return true;
}

/* ------------------------------------------------------------------ set-up rolls (0.98.6) */
//
// In place of 0.98.3's calling for rolls on an approach for everyone, the GM sets up rolls for each character this stage: an approach card dropped on them, or a one-off
// roll of the GM's own (a skill or check at a DC). A set-up roll is shown to that character's player,
// who rolls it, or the GM rolls it. A character can have several in a stage, set up as play goes on.
// Rolled, it becomes the character's act; those not rolled are dropped when the stage ends.

/** The rolls set up and not yet rolled. A run kept before 0.98.6 has none. */
export const pendingRolls = (run) => (Array.isArray(run?.pending) ? run.pending : []);
export const pendingFor = (run, actorId) => pendingRolls(run).filter((p) => p.actor === actorId);

/**
 * Set up a roll for a character: { approach } (an approach of this stage, by index) or
 * { options, dc, text } (the GM's own). Returns the set-up roll, or null.
 */
export function assignRoll(run, actorId, { approach = null, options = null, dc = null, text = "" } = {}) {
  if (!run || run.result || !member(run, actorId)) return null;
  let roll;
  if (approach != null) {
    const a = currentStage(run)?.approaches?.[Number(approach)];
    if (!a || !a.options.length) return null;
    roll = { approach: Number(approach), options: [...a.options], dc: a.dc, text: "" };
  } else {
    const opts = [...new Set((Array.isArray(options) ? options : [options]).filter(validOption))].slice(0, 6);
    if (!opts.length) return null;
    roll = { approach: null, options: opts, dc: int(dc, 15, 1, 40), text: str(text, 500) };
  }
  const p = { id: id(), stage: run.stage, actor: actorId, ...roll };
  run.pending = [...pendingRolls(run), p];
  return p;
}

/** Set up one check per member of a group, with a single group result. */
export function assignGroupRoll(run, approach, leader, helpers) {
  if (!run || run.result) return null;
  const members = [leader, ...new Set(helpers.filter(actor => actor !== leader))];
  const options = currentStage(run)?.approaches[approach]?.options ?? [];
  const unavailable = (actor) => !member(run, actor)
    || !options.some(option => !run.rules.noRepeat || !run.used[actor]?.includes(option))
    || pendingFor(run, actor).some(pending => pending.approach === approach)
    || run.acts.some(act => act.stage === run.stage && act.actor === actor && act.approach === approach);
  if (members.length < 2 || members.some(unavailable)) return null;

  const group = { id: id(), stage: run.stage, approach, leader, members, name: member(run, leader).name };
  (run.groups ??= []).push(group);
  for (const actor of members) assignRoll(run, actor, { approach }).group = group.id;
  return group;
}

export function cancelGroupRoll(run, groupId) {
  const group = run.groups?.find(group => group.id === groupId);
  if (!group || group.stage !== run.stage || group.result != null || group.cancelled) return false;
  group.cancelled = true;
  run.pending = pendingRolls(run).filter(pending => pending.group !== groupId);
  return true;
}

export function isStageBypassed(run, stage) {
  return run.bypassedStages?.includes(stage.id) ?? false;
}

function applyStageBypasses(run, approachIndex, success) {
  const approach = currentStage(run)?.approaches[approachIndex];
  const effect = success ? approach?.onSuccess : approach?.onFailure;
  const ids = validBypassStages(effect?.bypassStages, run.stages.slice(run.stage + 1));
  if (ids.length) run.bypassedStages = [...new Set([...(run.bypassedStages ?? []), ...ids])];
}

function settleGroupRoll(run, groupId, result) {
  const group = run.groups.find(group => group.id === groupId);
  if (pendingRolls(run).some(pending => pending.group === groupId)) return;
  const acts = run.acts.filter(act => act.group === groupId && act.kind === "roll");
  const successes = acts.filter(act => act.success).length;
  const tied = successes * 2 === acts.length;
  group.result = result ?? (tied ? acts.find(act => act.actor === group.leader).success : successes * 2 > acts.length);
  run.acts.push({ kind: "group", stage: run.stage, group: group.id, success: group.result, actor: null });
  applyStageBypasses(run, group.approach, group.result);
  if (group.result) run.succ += 1; else run.fail += 1;
  settle(run);
}

/** Run-only assignments. The same character can help with several approaches. */
export function setApproachMembers(run, approach, actors) {
  if (!run || run.result || !currentStage(run)?.approaches[approach]) return false;
  const assignments = (run.approachMembers ??= {});
  assignments[approach] = [...new Set(actors)].filter(actor => member(run, actor));
  return true;
}

export function approachMembers(run, approach) {
  return (run.approachMembers?.[approach] ?? []).filter(actor => member(run, actor));
}

export function approachRollOptions(run, approach, actors) {
  const a = currentStage(run)?.approaches[approach];
  if (!a || !actors.length) return [];
  return a.options.filter(option => actors.every(actor => member(run, actor)
    && (!run.rules.noRepeat || !run.used[actor]?.includes(option))));
}

export function addRunApproach(run, { title, option, dc, text, bypassOnSuccess, bypassOnFailure }, actors) {
  if (!run || run.result || !String(title ?? "").trim() || !validOption(option)) return false;
  const stage = currentStage(run), later = run.stages.slice(run.stage + 1), approach = blankApproach();
  Object.assign(approach, { title: str(title, 200), options: [option], dc: int(dc, 15, 1, 40), text: str(text, 4000) });
  approach.onSuccess.bypassStages = validBypassStages(bypassOnSuccess, later);
  approach.onFailure.bypassStages = validBypassStages(bypassOnFailure, later);
  stage.approaches.push(approach);
  return setApproachMembers(run, stage.approaches.length - 1, actors);
}

/** Record all Epic results together. Flash supplies the one group outcome. */
export function recordEpicApproach(run, approach, option, rows, groupResult, leader) {
  const actors = approachMembers(run, approach);
  if (!actors.length || !approachRollOptions(run, approach, actors).includes(option)
    || typeof groupResult !== "boolean" || rows.length !== actors.length
    || !actors.every(actor => rows.some(row => row.actor === actor && Number.isFinite(row.total)))) return false;

  const group = { id: id(), stage: run.stage, approach, members: actors, leader, name: currentStage(run).approaches[approach].title || optionLabel(option), epic: true };
  (run.groups ??= []).push(group);
  for (const actor of actors) assignRoll(run, actor, { approach }).group = group.id;
  const pending = pendingRolls(run).filter(roll => roll.group === group.id);
  for (const roll of pending) {
    const { total, natural } = rows.find(row => row.actor === roll.actor);
    rollPending(run, roll.id, { option, total, natural, groupResult });
  }
  delete run.approachMembers[approach];
  return group;
}

/** Take back a set-up roll. */
export function unassignRoll(run, pendingId) {
  const group = pendingRolls(run).find(pending => pending.id === pendingId)?.group;
  if (group) return cancelGroupRoll(run, group);
  const before = pendingRolls(run).length;
  run.pending = pendingRolls(run).filter((p) => p.id !== pendingId);
  return run.pending.length !== before;
}

export function approachDamage(run, rollId) {
  if (!rollId) return null;
  const act = run.acts.find(act => act.damageId === rollId), effect = act && approachEffect(run, act);
  if (effect?.kind !== "damage") return null;
  if (effect.target === "actor" && !effect.actor) return null;
  const party = effect.target === "party" ? act.damageParty ?? run.party
    : effect.target === "actor" ? [effect.actor] : [{ id: act.actor, name: act.name }];
  const key = effect.target === "party" || effect.target === "actor" ? `${act.stage}:${act.approach}:${act.success}` : rollId;
  return { effect, party, key, act };
}

export function approachEffect(run, act) {
  if (act.kind !== "roll" || act.approach == null) return null;
  const approach = run.stages[act.stage]?.approaches?.[act.approach];
  return act.success ? approach?.onSuccess : approach?.onFailure;
}

function checkModifiers(run, actor, option, spellAdvantage) {
  let advantage = !!spellAdvantage, disadvantage = false;
  for (const act of run.acts) {
    if (act.stage !== (run.stageHistory?.at(-1) ?? run.stage - 1) || act.actor !== actor) continue;
    const effect = approachEffect(run, act);
    if (!effect) continue;
    const options = approachEffectOptions(effect);
    if (options.length && !options.includes(option)) continue;
    if (effect.kind === "advantage") advantage = true;
    if (effect.kind === "disadvantage") disadvantage = true;
  }
  return { advantage: advantage && !disadvantage, ...(disadvantage && !advantage ? { disadvantage: true } : {}) };
}

/** The DC and advantage a set-up roll is made at, with any spell boost from the GM. */
export function pendingTerms(run, p, option) {
  const boost = run.boosts?.[p.actor] ?? null;
  return { dc: Math.max(1, p.dc - (boost?.dc ?? 0)), ...checkModifiers(run, p.actor, option, boost?.adv) };
}

/** Whether a set-up roll's option can be rolled: not over, still in, offered, and not used up. */
export function canRollPending(run, p, option) {
  if (!run || run.result || !p || !member(run, p.actor)) return false;
  if (!p.options.includes(option)) return false;
  return !(run.rules.noRepeat && (run.used[p.actor] ?? []).includes(option));
}

/** A set-up roll rolled: its total is the character's act. Returns the act, or null. */
export function rollPending(run, pendingId, { option, total, natural, groupResult }) {
  const p = pendingRolls(run).find((x) => x.id === pendingId);
  if (!p || !Number.isFinite(total) || !canRollPending(run, p, option)) return null;
  const { dc } = pendingTerms(run, p, option), success = total >= dc;
  const act = { stage: run.stage, actor: p.actor, name: member(run, p.actor).name, kind: "roll", approach: p.approach, option, total, dc, success, note: "" };
  if (p.group) act.group = p.group;
  if (natural === 1 || natural === 20) act.natural = natural;
  const effect = approachEffect(run, act);
  if (effect?.kind === "damage") {
    act.damageId = p.id;
    if (effect.target === "party") act.damageParty = run.party.map(({ id, name }) => ({ id, name }));
  }
  run.acts.push(act);
  run.used[p.actor] = [...(run.used[p.actor] ?? []), option];
  delete run.boosts[p.actor];
  run.pending = pendingRolls(run).filter((x) => x.id !== pendingId);
  if (p.group) {
    settleGroupRoll(run, p.group, groupResult);
  } else {
    applyStageBypasses(run, p.approach, success);
    if (success) run.succ += 1; else run.fail += 1;
    settle(run);
  }
  return act;
}

/**
 * The GM rules on something a character did, as a success or failure with a note: the Something else
 * card's Automatic. Unlike gmOverride, they may already have acted this stage. Returns the act, or null.
 */
export function gmRule(run, actorId, success, note = "") {
  if (!run || run.result || !member(run, actorId)) return null;
  const act = { stage: run.stage, actor: actorId, name: member(run, actorId).name, kind: "gm", approach: null, option: null, total: null, dc: null, success: !!success, note: str(note, 300) };
  run.acts.push(act);
  if (success) run.succ += 1; else run.fail += 1;
  settle(run);
  return act;
}
/** The characters who have acted in a stage (rolled, had a spell count, or were skipped). */
export const actedIn = (run, stage = run.stage) => new Set(run.acts.filter((a) => a.stage === stage && a.actor).map((a) => a.actor));
const member = (run, actorId) => run.party.find((p) => p.id === actorId) ?? null;

/** Whether a character can act now, and with that option: { ok, reason }. */
export function canAct(run, actorId, option = null) {
  if (!run || run.result) return { ok: false, reason: "The challenge is over." };
  if (!member(run, actorId)) return { ok: false, reason: "Not in this challenge." };
  if (actedIn(run).has(actorId)) return { ok: false, reason: "Already acted this stage." };
  if (option && run.rules.noRepeat && (run.used[actorId] ?? []).includes(option)) return { ok: false, reason: `${optionLabel(option)} is already used.` };
  return { ok: true, reason: "" };
}

/** The DC and advantage a character rolls an approach at, with any spell boost from the GM. */
export function rollTerms(run, actorId, approachIndex, option) {
  const a = currentStage(run)?.approaches?.[approachIndex];
  if (!a) return null;
  const boost = run.boosts?.[actorId] ?? null;
  return { dc: Math.max(1, a.dc - (boost?.dc ?? 0)), ...checkModifiers(run, actorId, option, boost?.adv) };
}

function settle(run) {
  // A branching stage resolves its route after everyone has had a chance to roll.
  if (Object.keys(currentStage(run)?.branches ?? {}).length) return run;
  if (run.succ >= run.goal.succ) run.result = "full";
  else if (run.fail >= run.goal.fail) run.result = "fail";
  if (run.result) {
    for (const group of run.groups ?? []) cancelGroupRoll(run, group.id);
  }
  return run;
}

/** A character's roll for an approach. Returns the act, or null when it isn't allowed. */
export function recordRoll(run, { actor, approach, option, total }) {
  const stage = currentStage(run), a = stage?.approaches?.[approach];
  if (!a || !a.options.includes(option) || !Number.isFinite(total) || !canAct(run, actor, option).ok) return null;
  const terms = rollTerms(run, actor, approach, option), success = total >= terms.dc;
  applyStageBypasses(run, approach, success);
  const act = { stage: run.stage, actor, name: member(run, actor).name, kind: "roll", approach, option, total, dc: terms.dc, success, note: "" };
  run.acts.push(act);
  run.used[actor] = [...(run.used[actor] ?? []), option];
  delete run.boosts[actor];
  if (success) run.succ += 1; else run.fail += 1;
  settle(run);
  return act;
}

/** A player asks for a spell to count. */
export function requestSpell(run, { actor, spell, text }) {
  if (!run.rules.spells || !canAct(run, actor).ok || !String(spell ?? "").trim()) return false;
  run.requests[actor] = { spell: str(spell, 120), text: str(text, 500) };
  return true;
}

/** The GM's ruling on a spell request: "allow" (the stage's spell effect), "dc2", "adv" or "deny". */
export function ruleSpell(run, actor, decision) {
  const req = run.requests?.[actor];
  if (!req || !member(run, actor)) return null;
  delete run.requests[actor];
  const effect = decision === "allow" ? currentStage(run)?.spellEffect ?? "auto" : decision;
  if (effect === "auto") {
    const act = { stage: run.stage, actor, name: member(run, actor).name, kind: "spell", approach: null, option: null, total: null, dc: null, success: true, note: req.spell };
    run.acts.push(act);
    run.succ += 1;
    settle(run);
    return act;
  }
  if (effect === "dc2") run.boosts[actor] = { dc: 2, spell: req.spell };
  else if (effect === "adv") run.boosts[actor] = { adv: true, spell: req.spell };
  return { boost: effect };
}

/** The GM adds a success or failure that is nobody's roll. */
export function gmMark(run, success, note = "") {
  if (run.result) return null;
  const act = { stage: run.stage, actor: null, name: "GM", kind: "gm", approach: null, option: null, total: null, dc: null, success: !!success, note: str(note, 300) };
  run.acts.push(act);
  if (success) run.succ += 1; else run.fail += 1;
  settle(run);
  return act;
}

/**
 * The GM rules on something a character did that isn't one of the approaches: a success or failure
 * with the GM's note, as that character's act this stage. No skill is used up.
 */
export function gmOverride(run, actor, success, note = "") {
  if (!canAct(run, actor).ok) return null;
  const act = { stage: run.stage, actor, name: member(run, actor).name, kind: "gm", approach: null, option: null, total: null, dc: null, success: !!success, note: str(note, 300) };
  run.acts.push(act);
  delete run.requests[actor];
  delete run.boosts[actor];
  if (success) run.succ += 1; else run.fail += 1;
  settle(run);
  return act;
}

/** The GM moves a character on without a roll this stage. */
export function skipActor(run, actor) {
  if (!canAct(run, actor).ok) return null;
  const act = { stage: run.stage, actor, name: member(run, actor).name, kind: "skip", approach: null, option: null, total: null, dc: null, success: null, note: "" };
  run.acts.push(act);
  delete run.requests[actor];
  return act;
}

/** Those taking part who haven't acted this stage. */
export const stillToAct = (run) => { const acted = actedIn(run); return run.party.filter((p) => !acted.has(p.id)); };

/** Whether every character taking part has acted this stage. */
export const everyoneActed = (run) => stillToAct(run).length === 0;

/** Whether the stage can end: always for the GM unless "everyone" is on and someone hasn't acted. */
export const canAdvance = (run) => !run.result && (!run.rules.everyone || everyoneActed(run));

/** The ending from the counts when the challenge runs out of stages (or the GM ends it early). */
export function endingFor(run) {
  if (run.succ >= run.goal.succ) return "full";
  if (run.fail >= run.goal.fail) return "fail";
  return run.succ >= run.goal.partial && run.goal.partial > 0 ? "partial" : "fail";
}

/** Summarize the completed stage independently of the challenge's overall ending. */
export function stageOutcome(run, stage) {
  const acts = run.acts.filter((act) => act.stage === stage && (!act.group || act.kind === "group"));
  const successes = acts.filter((act) => act.success === true).length;
  const failures = acts.filter((act) => act.success === false).length;
  return {
    result: successes ? (failures ? "partial" : "full") : "fail",
    successes, failures, seconds: run.stages[stage]?.seconds ?? 6
  };
}

export function stageDestination(run) {
  const result = stageOutcome(run, run.stage).result;
  const target = currentStage(run)?.branches?.[result];
  if (target === "finish") return null;
  const index = run.stages.findIndex((stage, i) => i > run.stage && stage.id === target);
  if (index < 0 && (run.succ >= run.goal.succ || run.fail >= run.goal.fail)) return null;
  const next = run.stages.findIndex((stage, i) => i >= Math.max(run.stage + 1, index) && !isStageBypassed(run, stage));
  return next < 0 ? null : next;
}

/** Continue along the outcome's branch, or resolve the challenge. */
export function nextStage(run) {
  if (run.result) return run;
  for (const group of run.groups ?? []) cancelGroupRoll(run, group.id);
  run.requests = {}; run.boosts = {}; run.pending = []; run.approachMembers = {};
  const destination = stageDestination(run);
  if (destination === null) { run.result = endingFor(run); return run; }
  run.stageHistory ??= Array.from({ length: run.stage }, (_, index) => index);
  run.stageHistory.push(run.stage);
  run.stage = destination;
  return run;
}

/** End now, from the counts so far. */
export function endEarly(run) {
  if (!run.result) {
    for (const group of run.groups ?? []) cancelGroupRoll(run, group.id);
    run.result = endingFor(run);
  }
  return run;
}

/**
 * Each character's contribution, for the ending: [{ id, name, marks: "✓✗", spells: [name] }]. Those
 * taking part, then anyone taken out who did something before.
 */
export function contributions(run) {
  const gone = [];
  for (const a of run.acts) if (a.actor && a.kind !== "skip" && !run.party.some((p) => p.id === a.actor) && !gone.some((p) => p.id === a.actor)) gone.push({ id: a.actor, name: a.name });
  return [...run.party, ...gone].map((p) => {
    const mine = run.acts.filter((a) => a.actor === p.id && a.kind !== "skip");
    return { id: p.id, name: p.name, marks: mine.map((a) => (a.success ? "✓" : "✗")).join(""), spells: mine.filter((a) => a.kind === "spell").map((a) => a.note), others: mine.filter((a) => a.kind === "gm" && a.note).map((a) => a.note) };
  });
}
