// Skill challenges (0.97.0): the challenge under way, in one panel for the GM and the players.
//
// The run is kept on its scene, in the flag `challengeRun` (as JSON text, so a write replaces it whole).
// Everyone looking at that scene sees the panel. Only a GM changes the run; a player's roll and spell
// request go to the primary GM over the module socket, who checks them (the player owns that character,
// it may act, the option is offered and unused) and writes the run. Each change is made on the run as
// it stands in the scene, one at a time, so two arriving together can't undo each other.
//
// The GM drags actors onto approach cards and launches each card's roll in Epic. Players see
// the challenge tracks, stage numbers and roll results. Read-aloud text and effects stay in the GM view.
//
// Who takes part (0.98.4): nobody at the start. The GM adds the main party's player characters with a
// click (0.98.5), or anyone else by dragging an actor or a group from the Actors directory onto the
// panel, and can take them out again; a skip can be taken back for the stage.
//
// A test run (the builder's "Test this challenge"): the GM's view of the draft, kept nowhere, rolls
// presented in Epic, with challenge effects isolated and a switch to see the players' view.
import { shellHead, movable, placeKept } from "../ui-shell.mjs";
import { clampTo } from "../float-panel.mjs";
import { isPrimaryGM } from "../authority.mjs";
import {
  RESULTS, SPELL_EFFECTS, SKILLS, ABILITIES, optionLabel, startRun, currentStage, actedIn, requestSpell,
  ruleSpell, gmMark, skipActor, canAdvance, everyoneActed, nextStage, endEarly, contributions,
  addMember, removeMember, unskipActor, stillToAct,
  stageOutcome, stageDestination, approachDamage, approachEffect, approachEffectOptions, cancelGroupRoll, pendingRolls, pendingFor, unassignRoll, pendingTerms, canRollPending, rollPending,
  startTracker, markTracker, moveTracker, addRunApproach, approachMembers, approachRollOptions, setApproachMembers, recordEpicApproach, isStageBypassed
} from "./model.mjs";
import { epicCheckResult, rollEpicApproach } from "./flash.mjs";
import { challengeJournalView, decorateChallengeJournal } from "./journal.mjs";
import { applyEffect, effectLine, postDamage, postSummary } from "./effects.mjs";
import { sceneParties, groupMembers, partyMeta } from "../party-groups.mjs";

import { RealmDialog } from "../ui-theme.mjs";
import { calendariaClock } from "../city/transit.mjs";

const ID = "kg-realms";
const SOCKET = `module.${ID}`;
const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));
const stageNumber = (run, index) => run.tracker ? index + 1 : run.stages.slice(0, index + 1).filter(stage => !isStageBypassed(run, stage)).length;
const signed = (n) => `${n >= 0 ? "+" : ""}${n}`;
const STAGE_BANNER_MS = 2800;
const STAGE_LABELS = { full: "Success", partial: "Partial Success", fail: "Failure" };
const ACTOR_DRAG = "application/x-kgr-challenge-actor";
const ALL_OPTIONS = [...Object.keys(SKILLS).map((k) => `skill:${k}`).sort((a, b) => optionLabel(a).localeCompare(optionLabel(b))), ...Object.keys(ABILITIES).map((k) => `check:${k}`)];

/** The bonus an actor rolls an option with. */
export function optionBonus(actor, key) {
  const [type, k] = String(key).split(":");
  if (type === "skill") return Number(actor?.system?.skills?.[k]?.total ?? actor?.system?.skills?.[k]?.mod ?? 0) || 0;
  const ab = actor?.system?.abilities?.[k];
  return Number(ab?.check?.total ?? ab?.checkBonus ?? ab?.mod ?? 0) || 0;
}

const CRITICAL_GUIDANCE = [
  { natural: 20, field: "criticalSuccess", label: "Critical success", tone: "ok" },
  { natural: 1, field: "criticalFailure", label: "Critical failure", tone: "no" }
];

function criticalGuidance(stage, rule, title = rule.label) {
  const text = stage?.[rule.field]?.trim();
  return text ? `<div class="sc-critical ${rule.tone}"><b>${esc(title)}</b>${challengeJournalView(text)}</div>` : "";
}

/** The system's roll for an option, with its dialog and card. The check result, or null if cancelled. */
export async function rollOption(actor, key, { dc = null, advantage = false, disadvantage = false, flavor = "", chat = true, dialog = true } = {}) {
  const [type, k] = String(key).split(":");
  try {
    if (foundry.utils.isNewerVersion(game.system.version, "3.99")) {
      const config = { ...(type === "skill" ? { skill: k } : { ability: k }), ...(dc != null ? { target: dc } : {}), ...(advantage ? { advantage: true } : disadvantage ? { disadvantage: true } : {}) };
      const r = await (type === "skill" ? actor.rollSkill(config, dialog ? {} : { configure: false }, chat ? { data: { flavor } } : { create: false }) : actor.rollAbilityCheck(config, dialog ? {} : { configure: false }, chat ? { data: { flavor } } : { create: false }));
      const roll = Array.isArray(r) ? r[0] : r;
      return epicCheckResult(roll);
    }
    const opts = { ...(dc != null ? { targetValue: dc } : {}), ...(advantage ? { advantage: true } : disadvantage ? { disadvantage: true } : {}), flavor, ...(dialog ? {} : { fastForward: true }), ...(chat ? {} : { chatMessage: false }) };
    const roll = await (type === "skill" ? actor.rollSkill(k, opts) : actor.rollAbilityTest(k, opts));
    return epicCheckResult(roll);
  } catch (err) {
    console.warn(`${ID} | skill challenge: the system's roll failed, rolling d20 + bonus instead:`, err);
    const roll = await new Roll(advantage ? "2d20kh + @mod" : disadvantage ? "2d20kl + @mod" : "1d20 + @mod", { mod: optionBonus(actor, key) }).evaluate();
    if (chat) await roll.toMessage({ flavor, speaker: ChatMessage.getSpeaker({ actor }) });
    return epicCheckResult(roll);
  }
}

/**
 * The main party's player characters (0.98.5): the members of the party tokens on the scene; with
 * none there, of dnd5e's primary party; with none set, of party 1 of the KG parties; else the group
 * with the most player characters in it. Only characters
 * a player owns: not a wagon or a hireling.
 */
export function mainPartyCharacters(scene) {
  let groups = sceneParties(scene).map((t) => t.actor);
  if (!groups.length) {
    let primary = null;
    try { primary = game.settings.get("dnd5e", "primaryParty")?.actor ?? null; } catch { /* not this system's setting */ }
    if (primary?.type === "group") groups = [primary];
  }
  if (!groups.length) {
    const kg = Array.from(game.actors ?? []).filter((a) => a.type === "group" && partyMeta(a) && !partyMeta(a).retired).sort((a, b) => (partyMeta(a).number ?? 1) - (partyMeta(b).number ?? 1));
    if (kg.length) groups = [kg[0]];
  }
  if (!groups.length) {
    // A plain group of player characters, the one with the most of them.
    const scored = Array.from(game.actors ?? []).filter((a) => a.type === "group").map((g) => [g, groupMembers(g).filter((a) => a.type === "character" && a.hasPlayerOwner).length]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    if (scored.length) groups = [scored[0][0]];
  }
  const out = new Map();
  for (const g of groups) for (const a of groupMembers(g)) if (a.type === "character" && a.hasPlayerOwner) out.set(a.id, a);
  return [...out.values()];
}

/** The run on a scene, or null. */
export function sceneRun(scene) {
  const raw = scene?.getFlag?.(ID, "challengeRun");
  if (!raw) return null;
  try { return typeof raw === "string" ? JSON.parse(raw) : raw; } catch { return null; }
}

export class ChallengeRun {
  constructor() {
    this.el = null; this.min = false; this.previewRun = null; this.asPlayer = false;
    this.approachChoices = new Map();
    this.gmControlsHeight = "";
    this.epicInFlight = null;
    // Set-up rolls being rolled here, by id; a card drag under way (a redraw would end it).
    this.rollChoices = new Map();
    this.busy = new Set(); this.dragging = false; this.renderLater = false; this.rollingAll = false;
    this.queue = Promise.resolve(); this.html = "";
    this.heldCalendar = null;
    this.stageClock = null; this.stageBannerKey = ""; this.stageBannerTimeout = null;
    this.onLayout = () => this.#place();
    this.bannerSize = null;
    this.tickTimer = null; this.tickContext = null; this.ticksMuted = false;
  }

  #resetLocal() { this.rollChoices.clear(); this.approachChoices.clear(); }
  // viewAs (the test's players' view: whose player) is kept across switching views, and reset with a new test.

  /** The run under way on a scene (the viewed one by default). */
  activeRun(scene = canvas?.scene) { return sceneRun(scene); }
  get scene() { return canvas?.scene ?? null; }
  get run() { return this.previewRun ?? sceneRun(this.scene); }
  /** A test run: kept nowhere. */
  get isPreview() { return !!this.previewRun; }
  /** Whether this client sees the GM's view: a GM, unless testing and looking at the players' view. */
  get gmView() { return !!game.user.isGM && !(this.previewRun && this.asPlayer); }

  /* ---------------------------------------------------------------- the GM's side: changing the run */

  async start(scene, challenge, party, { tracker = false } = {}) {
    const options = { now: game.time.worldTime, scene: scene.id, runId: foundry.utils.randomID() };
    const run = tracker ? startTracker(challenge, options) : startRun(challenge, party, options);
    this.previewRun = null; this.asPlayer = false; this.min = false; this.#resetLocal();
    await scene.setFlag(ID, "challengeRun", JSON.stringify(run));
    // The hook is the GM's to read out: the card everyone sees has only the name and the goal.
    ChatMessage.create({ speaker: { alias: run.name }, content: `<div class="kgr-challenge-card"><h3>${esc(run.name)}</h3><p><small>Skill challenge: ${run.goal.succ} successes before ${run.goal.fail} failures.</small></p></div>` });
    this.render();
  }

  /** A test run of the builder's draft for this GM: the GM's view, kept nowhere, nothing applied. */
  preview(challenge, party, { tracker = false } = {}) {
    const options = { scene: canvas?.scene?.id ?? "", runId: "preview" };
    this.previewRun = tracker ? startTracker(challenge, options) : startRun(challenge, party, options);
    this.asPlayer = false; this.viewAs = null; this.min = false; this.#resetLocal();
    this.render();
  }

  show() { this.min = false; this.render(); }

  /**
   * Change the run (a GM only): fn(run) changes it and returns something truthy, or null to leave it.
   * On the scene's current run, one change at a time. A test run takes the change instead, unless it is
   * for the scene's run (`live`: a player's message, which a GM's test must not swallow).
   */
  async change(fn, scene = this.scene, { live = false } = {}) {
    if (!game.user.isGM) return Promise.resolve(null);
    if (this.previewRun && !live) {
      const run = this.previewRun, stage = run.stage, result = run.result;
      const out = await fn(run);
      if (out) this.#completeStage(run, stage, result);
      this.render();
      return Promise.resolve(out);
    }
    const job = this.queue.then(async () => {
      const run = sceneRun(scene);
      if (!run) return null;
      const stage = run.stage, result = run.result;
      const out = await fn(run);
      if (out) {
        const completed = this.#completeStage(run, stage, result);
        await scene.setFlag(ID, "challengeRun", JSON.stringify(run));
        if (completed?.seconds) {
          try {
            await game.time.advance(completed.seconds, { kgRealmsSkillChallenge: run.id });
          } catch (err) {
            console.error(`${ID} | skill challenge clock:`, err);
            ui.notifications.error(`KG Realms: Stage resolved, but the world clock did not advance: ${err.message}`);
          }
        }
      }
      return out;
    }).catch((err) => { console.error(`${ID} | skill challenge:`, err); ui.notifications.error(`KG Realms: the challenge could not be updated: ${err.message}`); return null; });
    this.queue = job;
    return job;
  }

  #completeStage(run, stage, priorResult) {
    if (run.tracker) return run.stage > stage ? run.stageTransition : null;
    if (priorResult || (run.stage === stage && !run.result)) return null;
    return run.stageTransition = { ...stageOutcome(run, stage), stage, at: Date.now() };
  }

  async end(scene = this.scene) {
    if (this.previewRun) { this.previewRun = null; this.asPlayer = false; this.#resetLocal(); this.close(); return this.render(); }
    if (game.user.isGM && scene?.getFlag(ID, "challengeRun") !== undefined) await scene.unsetFlag(ID, "challengeRun");
    this.close();
  }

  /** A player's message, on the primary GM's client. */
  receive(m, userId) {
    if (!isPrimaryGM() || typeof m?.scene !== "string") return;
    const scene = game.scenes.get(m.scene), user = game.users.get(userId ?? m.user);
    if (!scene || !user) return;
    if (m.type === "challenge-roll") {
      // A player rolls only a roll the GM set up, for a character that player owns: the character, the
      // skills and the DC come from the run, not the message.
      return this.change((run) => {
        const p = run.id === m.run && pendingRolls(run).find((x) => x.id === m.pending);
        if (run.tracker || !p || !game.actors.get(p.actor)?.testUserPermission(user, "OWNER")) return null;
        return rollPending(run, p.id, { option: m.option, total: Number(m.total), natural: m.natural });
      }, scene, { live: true });
    }
    const actor = game.actors.get(m.actor);
    if (!actor || !actor.testUserPermission(user, "OWNER")) return;
    if (m.type === "challenge-spell") {
      return this.change((run) => !run.tracker && run.id === m.run && requestSpell(run, { actor: actor.id, spell: m.spell, text: m.text }), scene, { live: true }).then((ok) => {
        if (ok) ui.notifications.info(`KG Realms: ${actor.name} asks for ${m.spell} to count.`);
      });
    }
  }

  /* ---------------------------------------------------------------- rolling, either side */

  /**
   * Roll a set-up roll with one of its skills: the system's roll (with its dialog, unless Roll all),
   * then the GM records it, or a player sends it to the GM. Returns whether it was rolled.
   */
  async #rollPending(pendingId, option, { dialog = true } = {}) {
    const run = this.run, p = pendingRolls(run).find((x) => x.id === pendingId), actor = game.actors.get(p?.actor);
    if (!run || !p || !actor || this.busy.has(pendingId) || !canRollPending(run, p, option)) return false;
    const terms = pendingTerms(run, p, option);
    this.busy.add(pendingId); this.render();
    try {
      const showDC = game.user.isGM || run.rules.showDC;
      // The roll's card is public: the stage by number and the skill, never the stage's title or the approach's text.
      const flavor = `${this.isPreview ? "[Test] " : ""}${run.name}: stage ${stageNumber(run, run.stage)}, ${optionLabel(option)}${terms.advantage ? " (advantage)" : terms.disadvantage ? " (disadvantage)" : ""}`;
      const result = await rollOption(actor, option, { dc: showDC ? terms.dc : null, advantage: terms.advantage, disadvantage: terms.disadvantage, flavor, chat: true, dialog });
      if (!result) return false;
      if (game.user.isGM) return !!(await this.change((r) => r.id === run.id && rollPending(r, pendingId, { option, ...result })));
      game.socket.emit(SOCKET, { type: "challenge-roll", scene: this.scene.id, run: run.id, pending: pendingId, option, ...result, user: game.user.id });
      return true;
    } catch (err) {
      console.error(`${ID} | skill challenge roll:`, err);
      ui.notifications.error(`KG Realms: the roll did not go through: ${err.message}`);
      return false;
    } finally { this.busy.delete(pendingId); this.render(); }
  }

  /** The skill Roll all uses for a set-up roll: the character's best that isn't used up, or null. */
  #bestOption(run, p) {
    const actor = game.actors.get(p.actor);
    return p.options.filter((o) => canRollPending(run, p, o)).sort((a, b) => optionBonus(actor, b) - optionBonus(actor, a))[0] ?? null;
  }

  /** The GM rolls every set-up roll not yet rolled, one after another, each with the character's best skill; stops at the end. */
  async #rollAll() {
    if (this.rollingAll) return;
    this.rollingAll = true;
    const skipped = [];
    try {
      for (const id of pendingRolls(this.run).map((p) => p.id)) {
        const run = this.run;
        if (!run || run.result) break;
        const p = pendingRolls(run).find((x) => x.id === id);
        if (!p || this.busy.has(id)) continue;
        const option = this.#bestOption(run, p);
        if (!option) { skipped.push(run.party.find((m) => m.id === p.actor)?.name ?? "someone"); continue; }
        await this.#rollPending(id, option, { dialog: false });
      }
    } finally { this.rollingAll = false; this.render(); }
    if (skipped.length) ui.notifications.warn(`KG Realms: not rolled, every skill on it is used up: ${skipped.join(", ")}. Take it off or set up another.`);
  }

  /* ---------------------------------------------------------------- the view */

  close() {
    if (this.el) window.removeEventListener("resize", this.onLayout);
    this.el?.remove(); this.el = null; this.html = "";
    this.#clearStageBanner();
    this.#holdCalendar(false);
  }

  #holdCalendar(hold) {
    if (hold) {
      const clock = calendariaClock();
      if (clock?.running) {
        clock.stop();
        this.heldCalendar = clock;
      }
    } else if (this.heldCalendar) {
      const clock = this.heldCalendar;
      this.heldCalendar = null;
      if (!clock.running) clock.start();
    }
  }

  #clearStageBanner() {
    this.bannerSize?.disconnect();
    this.bannerSize = null;
    this.stageClock?.remove();
    this.stageClock = null;
    this.stageBannerKey = "";
    clearTimeout(this.stageBannerTimeout);
    clearInterval(this.tickTimer);
    if (this.tickUnlock) {
      document.removeEventListener("click", this.tickUnlock);
      document.removeEventListener("keydown", this.tickUnlock);
      this.tickUnlock = null;
    }
    this.tickTimer = null;
  }

  #playTick() {
    const context = this.tickContext;
    if (this.ticksMuted || context?.state !== "running") return;
    const oscillator = context.createOscillator(), gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(680, now);
    oscillator.frequency.exponentialRampToValueAtTime(360, now + 0.045);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.026, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.055);
  }

  #unlockTicks() {
    try {
      this.tickContext ??= new AudioContext();
      this.tickContext.resume().catch(() => {});
    } catch { /* The visual cue is available when audio cannot play. */ }
  }

  #renderStageBanner(run) {
    const transition = run.stageTransition;
    const remaining = transition ? Math.min(STAGE_BANNER_MS, transition.at + STAGE_BANNER_MS - Date.now()) : 0;
    const showingOutcome = remaining > 0 && STAGE_LABELS[transition.result];
    const mode = showingOutcome ? `${transition.stage}:${transition.at}` : run.result ? "" : String(run.stage);
    const key = mode === "" ? "" : `${run.scene}:${run.id}:${mode}`;
    if (key === this.stageBannerKey) {
      if (run.tracker && this.stageClock) this.#updateTrackerTallies(run, this.stageClock);
      return;
    }
    this.#clearStageBanner();
    if (!key) return;
    this.stageBannerKey = key;
    const banner = document.createElement("aside");
    banner.className = `kgr-ui kgr-stage-banner ${showingOutcome ? transition.result : "held"}`;
    const label = document.createElement("div");
    label.setAttribute("role", "status");
    label.innerHTML = showingOutcome
      ? `<strong>${STAGE_LABELS[transition.result]}</strong><span>Stage ${stageNumber(run, transition.stage)} complete</span>`
      : `<strong>Stage ${stageNumber(run, run.stage)}</strong><span>Time is slowed as it is decided what to do next....</span>`;
    if (run.tracker) {
      banner.classList.add("kgr-tracker-banner");
      const layout = document.createElement("div");
      layout.className = "sc-banner-layout";
      label.className = "sc-banner-status";
      const tally = (mark, title, tone) => {
        const element = document.createElement("div");
        element.className = `sc-banner-tally ${tone}`;
        element.dataset.mark = mark;
        element.innerHTML = `<span class="sc-banner-label">${title}</span><output></output><span class="sc-banner-pips" aria-hidden="true"></span>`;
        return element;
      };
      layout.append(tally("succ", "Required successes", "ok"), label, tally("fail", "Allowed failures", "no"));
      banner.append(layout);
      this.#updateTrackerTallies(run, banner);
    } else {
      banner.append(label);
    }
    if (showingOutcome) {
      this.stageBannerTimeout = setTimeout(() => this.render(), remaining);
    } else if (!this.isPreview) {
      const sound = document.createElement("button");
      sound.type = "button";
      const updateSound = () => {
        sound.textContent = this.ticksMuted ? "Unmute ticking" : "Mute ticking";
      };
      updateSound();
      sound.addEventListener("click", () => {
        this.ticksMuted = !this.ticksMuted;
        if (!this.ticksMuted) this.#unlockTicks();
        updateSound();
      });
      banner.append(sound);
      this.tickUnlock = () => { if (!this.ticksMuted) this.#unlockTicks(); };
      document.addEventListener("click", this.tickUnlock, { once: true });
      document.addEventListener("keydown", this.tickUnlock, { once: true });
      this.tickTimer = setInterval(() => this.#playTick(), 1000);
    }
    this.stageClock = banner;
    document.body.append(banner);
    if (globalThis.ResizeObserver) {
      this.bannerSize = new ResizeObserver(this.onLayout);
      this.bannerSize.observe(banner);
    }
    this.#place();
  }

  #updateTrackerTallies(run, banner) {
    for (const mark of ["succ", "fail"]) {
      const tally = banner.querySelector(`[data-mark="${mark}"]`);
      const count = run[mark], goal = run.goal[mark];
      const value = `${count} of ${goal}`;
      const output = tally.querySelector("output");
      if (output.textContent === value) continue;
      output.textContent = value;
      tally.querySelector(".sc-banner-pips").innerHTML = Array.from({ length: goal }, (_, index) =>
        `<i class="${index < count ? "filled" : ""}"></i>`).join("");
    }
  }

  render() {
    const run = this.run;
    if (!run) return this.close();
    const live = this.activeRun();
    this.#holdCalendar(isPrimaryGM() && !!live && !live.result);
    this.#renderStageBanner(run);
    if (!this.el) {
      this.el = document.createElement("section");
      this.el.className = "kgr-ui kgr-panel kgr-challenge-run";
      this.el.setAttribute("aria-label", "Skill challenge");
      this.el.addEventListener("click", (e) => { const b = e.target.closest("[data-sc]"); if (b && !b.disabled) { e.preventDefault(); this.#click(b); } });
      this.el.addEventListener("change", (e) => {
        const t = e.target;
        if (t.dataset?.scGive !== undefined) this.change((r) => { r.gives[t.dataset.scGive] = t.value; return true; });
        if (t.dataset?.scApproachChoice) this.approachChoices.set(t.dataset.scApproachChoice, t.value);
        if (t.dataset?.scRollChoice) this.rollChoices.set(t.dataset.scRollChoice, t.value);
        if (t.dataset?.scViewas !== undefined) { this.viewAs = t.value; t.blur(); this.render(); }
      });
      const dropOk = () => this.gmView && !this.run?.tracker && !this.run?.result;
      const clearTargets = () => this.el.querySelectorAll(".sc-target").forEach(row => row.classList.remove("sc-target"));
      this.el.addEventListener("dragstart", event => {
        const actor = event.target.closest?.("[data-sc-actor-drag]")?.dataset.scActorDrag;
        if (!actor || !dropOk()) return;
        event.dataTransfer.setData(ACTOR_DRAG, actor);
        event.dataTransfer.effectAllowed = "copy";
        this.dragging = true;
      });
      this.el.addEventListener("dragend", () => {
        this.dragging = false;
        clearTargets();
        if (this.renderLater) { this.renderLater = false; this.render(); }
      });
      this.el.addEventListener("dragover", event => {
        if (!dropOk()) return;
        clearTargets();
        const card = event.target.closest?.("[data-sc-approach-drop]");
        if (card && this.epicInFlight) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        this.el.classList.toggle("sc-dropping", !card);
        if (card) card.classList.add("sc-target");
      });
      this.el.addEventListener("dragleave", event => {
        if (!this.el.contains(event.relatedTarget)) {
          this.el.classList.remove("sc-dropping");
          clearTargets();
        }
      });
      this.el.addEventListener("drop", event => {
        this.el.classList.remove("sc-dropping");
        clearTargets();
        if (!dropOk()) return;
        event.preventDefault();
        this.#drop(event).catch(err => {
          console.error(`${ID} | skill challenge drop:`, err);
          ui.notifications.error(`KG Realms: ${err.message}`);
        });
      });
      movable(this.el, "challenge-run", { moved: this.onLayout, redock: () => {
        Object.assign(this.el.style, { left: "", top: "", right: "" });
        this.#place();
      } });
      document.body.append(this.el);
      window.addEventListener("resize", this.onLayout);
    }
    // Not in the middle of dragging a card: a redraw would drop it. Once it ends.
    if (this.dragging) { this.renderLater = true; return; }
    // Don't redraw over a spell request or a note being typed (its fields only: a button keeps focus after a click).
    const f = document.activeElement;
    if (this.el.contains(f) && f.matches?.("[data-sc-keep] input, [data-sc-keep] select")) {
      if (!this.waitBlur) { this.waitBlur = true; f.addEventListener("blur", () => { this.waitBlur = false; this.render(); }, { once: true }); }
      return;
    }
    this.el.hidden = Boolean(run.tracker && !this.gmView && !this.isPreview);
    this.el.classList.toggle("sc-tracker", !!run.tracker);
    this.el.classList.toggle("kgr-min", this.min);
    const html = this.#html(run);
    if (html !== this.html) {
      const scroll = this.el.querySelector(".sc-body")?.scrollTop ?? 0;
      const oldControls = this.el.querySelector(".sc-gm-controls");
      const gmScroll = oldControls?.scrollTop ?? 0;
      if (oldControls) this.gmControlsHeight = oldControls.style.height;
      const referenceKey = `${run.id}:${run.stage}`;
      const referenceOpen = this.criticalReferenceKey === referenceKey && this.el.querySelector(".sc-critical-reference")?.open;
      this.el.innerHTML = html;
      decorateChallengeJournal(this.el);
      const body = this.el.querySelector(".sc-body");
      if (body) body.scrollTop = scroll;
      const controls = this.el.querySelector(".sc-gm-controls");
      if (controls) {
        controls.style.height = this.gmControlsHeight;
        controls.scrollTop = gmScroll;
      }
      if (referenceOpen) {
        const reference = this.el.querySelector(".sc-critical-reference");
        if (reference) reference.open = true;
      }
      this.html = html;
      this.criticalReferenceKey = referenceKey;
    }
    this.#place();
  }

  #place() {
    const el = this.el;
    if (!el || el.classList.contains("dragging")) return;
    const bannerBottom = this.stageClock?.getBoundingClientRect?.().bottom ?? 0;
    const dock = Math.max(64, Math.ceil(bannerBottom) + 8);
    // A drag updates inline coordinates before the saved panel setting is written.
    if (el.style.top || placeKept(el, "challenge-run")) {
      const [left, top] = clampTo(el, parseInt(el.style.left, 10) || 0, parseInt(el.style.top, 10) || 0);
      Object.assign(el.style, { left: `${left}px`, top: `${top}px`, right: "auto" });
      el.style.setProperty("--kgr-run-top", `${top}px`);
    } else {
      el.style.setProperty("--kgr-run-top", `${dock}px`);
    }
  }

  #head(run) {
    const stage = currentStage(run);
    const where = `stage ${stageNumber(run, run.stage)} of ${stageNumber(run, run.stages.length - 1)}`;
    const eyebrow = `${this.isPreview ? "Test" : "Skill challenge"} · ${run.result ? "complete" : this.gmView ? `${stage?.title ?? ""} · ${where}` : where}`;
    return shellHead({ icon: "fa-dice-d20", eyebrow, title: run.name, min: { attr: 'data-sc="min"', on: this.min }, close: game.user.isGM ? { attr: 'data-sc="close"', title: this.isPreview ? "End the test" : "Close the challenge for everyone" } : null });
  }

  #tracks(run, small = false) {
    const pips = (n, of, cls) => Array.from({ length: of }, (_, i) => `<span class="sc-pip ${cls} ${i < n ? "on" : ""}"></span>`).join("");
    if (small) return `<span class="sc-tracks small"><span role="img" aria-label="${run.succ} of ${run.goal.succ} successes">${pips(run.succ, run.goal.succ, "ok")}</span><span role="img" aria-label="${run.fail} of ${run.goal.fail} failures">${pips(run.fail, run.goal.fail, "no")}</span></span>`;
    // A manual result belongs to its track and consumes the optional note beside the tracks.
    const mark = (ok) => this.gmView && !run.result ? `<button type="button" data-sc="mark" data-ok="${ok ? 1 : 0}" class="sc-mark" title="Add a ${ok ? "success" : "failure"} that is nobody's roll">+ ${ok ? "Success" : "Failure"}</button>` : "";
    return `<div class="sc-tracks"><div class="sc-track"><span class="sc-lbl">Successes <b class="ok">${run.succ} / ${run.goal.succ}</b></span><span role="img" aria-label="${run.succ} of ${run.goal.succ} successes">${pips(run.succ, run.goal.succ, "ok")}</span>${mark(true)}</div>
      <div class="sc-track"><span class="sc-lbl">Failures <b class="no">${run.fail} / ${run.goal.fail}</b></span><span role="img" aria-label="${run.fail} of ${run.goal.fail} failures">${pips(run.fail, run.goal.fail, "no")}</span>${mark(false)}</div></div>`;
  }

  #html(run) {
    if (run.tracker) return this.#trackerHtml(run);
    if (this.min) return this.#head(run);
    // In the players' view of a test, which character's player is looking (0.98.8).
    const seen = this.#viewedAs(run);
    const pick = this.asPlayer && run.party.length ? `<label class="sc-viewas">As the player of <select data-sc-viewas>${run.party.map((p) => `<option value="${p.id}" ${p.id === seen?.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>` : "";
    const banner = this.isPreview ? `<p class="sc-preview"><i class="fa-solid fa-flask"></i> <span>Test run: rolls post to chat. Challenge progress, time and effects are isolated.${this.asPlayer ? ` This is what ${run.party.length ? "that character's player sees" : "the players see"}.` : ""}</span>
      ${pick}<button type="button" data-sc="view-as">${this.asPlayer ? "Back to the GM's view" : "See the players' view"}</button></p>` : "";
    return `${this.#head(run)}<div class="sc-body">${banner}${run.result ? this.#outcome(run) : this.#stage(run)}</div>`;
  }

  #trackerHtml(run) {
    const preview = this.isPreview ? `<button type="button" class="sc-preview-toggle" data-sc="view-as">${this.asPlayer ? "Back to GM view" : "Preview player view"}</button>` : "";
    if (!this.gmView) return preview ? `<div class="sc-tracker-preview">${preview}</div>` : "";
    const head = shellHead({ icon: "fa-dice-d20", eyebrow: "GM controls", title: run.name,
      close: { attr: 'data-sc="close"', title: "Close skill challenge" }, extra: preview });
    const tally = run.tracker[run.stage];
    return `${head}<div class="sc-tracker-body">
      <div class="sc-tracker-stage"><b>Stage ${run.stage + 1}</b><span><span class="ok">${tally.succ} ${tally.succ === 1 ? "Success" : "Successes"}</span>
        <span class="no">${tally.fail} ${tally.fail === 1 ? "Failure" : "Failures"}</span></span></div>
      <div class="sc-tracker-actions">
        <button type="button" data-sc="tracker-prev" ${run.stage === 0 ? "disabled" : ""}>Prev Stage</button>
        <button type="button" data-sc="tracker-fail" class="no">Add Failure</button>
        <button type="button" data-sc="tracker-succ" class="ok">Add Success</button>
        <button type="button" data-sc="tracker-next" class="primary">Next Stage</button>
      </div>
    </div>`;
  }

  #stage(run) {
    const gm = this.gmView, stage = currentStage(run), acted = actedIn(run);
    let number = 0;
    const rounds = run.stages.map((s, i) => {
      if (isStageBypassed(run, s)) return "";
      number += 1;
      const counts = stageOutcome(run, i);
      const visited = run.stageHistory ? run.stageHistory.includes(i) : i < run.stage;
      const sub = visited ? `${counts.successes} ✓ ${counts.failures} ✗` : i === run.stage ? "now" : "";
      return `<div class="sc-round ${visited ? "done" : i === run.stage ? "now" : ""}"><b>${gm ? esc(s.title) : `Stage ${number}`}</b><small>${esc(sub)}</small></div>`;
    }).join("");
    // The GM sees read-aloud text, the approach drop targets and spell shortcuts.
    let gmOnly = "";
    if (gm) {
      const approaches = stage.approaches.map((approach, index) => this.#approachCard(run, approach, index)).join("");
      const other = `<div class="sc-appr sc-else-card" data-sc-approach-drop="else"><b>Something else</b><span>Drop an actor here to create a new approach.</span></div>`;
      const spells = stage.spells.length ? `<p class="sc-note"><i class="fa-solid fa-wand-sparkles"></i> Spells that count here: ${esc(stage.spells.join(", "))} (${esc(SPELL_EFFECTS[stage.spellEffect].toLowerCase())}).${stage.spellNote ? ` ${esc(stage.spellNote)}` : ""}</p>` : "";
      gmOnly = `${run.stage === 0 ? challengeJournalView(run.hook, { className: "sc-read" }) : ""}${challengeJournalView(stage.read, { className: "sc-read" })}
      <div class="sc-sec"><span class="sc-lbl">Approaches <small>(drag actors onto an approach)</small></span>${approaches}${other}</div>${spells}
      ${this.#criticalReference(stage)}`;
    }
    const markNote = gm ? '<label class="sc-marknote" data-sc-keep>Note for the next manual result (optional)<input name="marknote" maxlength="300"></label>' : "";
    const people = `<div class="sc-sec"><span class="sc-lbl">Taking part</span>${run.party.map(p => this.#person(run, p, acted)).join("") || `<p class="sc-wait">${gm ? "Nobody yet: add who takes part below." : "The GM is choosing who takes part."}</p>`}</div>`;
    return `${this.#tracks(run)}<div class="sc-rounds">${rounds}</div>
      ${this.#groupResults(run)}
      ${gm ? `<section class="sc-gm-controls" aria-label="GM controls">
        ${markNote}${gmOnly}${people}${this.#approachDamage(run)}${this.#addable(run)}${this.#gmBar(run)}
      </section>` : this.#mine(run) + people}`;
  }

  #groupResults(run) {
    const groups = (run.groups ?? []).filter(group => group.stage === run.stage && !group.cancelled);
    const rows = groups.map(group => {
      const rolled = run.acts.filter(act => act.group === group.id && act.kind === "roll").length;
      const complete = group.result != null;
      const status = complete ? (group.result ? "Success" : "Failure") : `${rolled} / ${group.members.length} rolled`;
      return `<div class="sc-effect"><span><b>${group.epic ? (this.gmView ? esc(group.name) : "Epic roll") : `${esc(group.name)}'s group`}</b> <span class="sc-muted">${status}</span></span>
        ${this.gmView && !complete && !run.result ? `<button type="button" data-sc="group-cancel" data-group="${esc(group.id)}">Cancel group roll</button>` : ""}</div>`;
    }).join("");
    return rows ? `<div class="sc-sec"><span class="sc-lbl">Group rolls</span>${rows}</div>` : "";
  }

  #approachCard(run, approach, index) {
    const members = approachMembers(run, index);
    const options = approachRollOptions(run, index, members);
    const key = `${run.id}:${run.stage}:${approach.id}`;
    const selected = this.approachChoices.get(key);
    const choices = options.map(option => `<option value="${option}" ${option === selected ? "selected" : ""}>${esc(optionLabel(option))}</option>`).join("");
    const actors = members.map(actor => {
      const name = run.party.find(person => person.id === actor).name;
      return `<button type="button" class="sc-chip" data-sc="approach-remove" data-i="${index}" data-actor="${esc(actor)}"
        aria-label="Remove ${esc(name)} from this approach" ${this.epicInFlight ? "disabled" : ""}>${esc(name)} <i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`;
    }).join("");
    return `<div class="sc-appr sc-approach" data-sc-approach-drop="${index}">
      <b>${esc(approach.title || approach.options.map(optionLabel).join(" or "))}</b><span class="sc-dc">DC ${approach.dc}</span>
      ${challengeJournalView(approach.text, { className: "sc-approach-journal" })}
      <div class="sc-approach-controls">
        <div class="sc-chips">${actors}</div>
        <div class="sc-roll-choice">${members.length ? `<select data-sc-approach-choice="${esc(key)}" aria-label="Approach check" ${!options.length || this.epicInFlight ? "disabled" : ""}>
          ${choices || '<option value="">No shared check available</option>'}</select>` : ""}
          <button type="button" data-sc="approach-roll" data-i="${index}" ${!options.length || this.epicInFlight ? "disabled" : ""}>${this.epicInFlight === key ? "Epic roll open" : "Roll"}</button></div>
      </div>
    </div>`;
  }

  #newApproach(run) {
    const stages = run.stages.slice(run.stage + 1).filter(stage => !isStageBypassed(run, stage));
    const bypassField = (name, label) => `<fieldset class="sc-custom-bypass"><legend>${label}</legend>
      ${stages.map(stage => `<label><input type="checkbox" name="${name}" value="${esc(stage.id)}"> ${esc(stage.title)}</label>`).join("")}</fieldset>`;
    return RealmDialog.wait({
      window: { title: "Something else" }, rejectClose: false,
      content: `<div class="form-group"><label>Approach name</label><input name="title" required></div>
        <div class="form-group"><label>Skill or check</label><select name="option">
          ${ALL_OPTIONS.map(option => `<option value="${option}">${esc(optionLabel(option))}</option>`).join("")}</select></div>
        <div class="form-group"><label>DC</label><input type="number" name="dc" min="1" max="40" value="15" required></div>
        <div class="form-group"><label>Description</label><textarea name="text"></textarea></div>
        ${stages.length ? `<fieldset><legend>Remove later stages from this run</legend>
          ${bypassField("bypassOnSuccess", "On success")}${bypassField("bypassOnFailure", "On failure")}</fieldset>` : ""}`,
      buttons: [
        { action: "add", label: "Create approach", callback: (_event, button) => {
          if (!button.form.reportValidity()) return null;
          const form = new FormData(button.form);
          return { ...Object.fromEntries(form), bypassOnSuccess: form.getAll("bypassOnSuccess"), bypassOnFailure: form.getAll("bypassOnFailure") };
        } },
        { action: "cancel", label: "Cancel", callback: () => null }
      ]
    });
  }

  async #rollApproach(run, approach, option) {
    if (!this.gmView || run.result || this.epicInFlight) return;
    const stage = run.stage, a = currentStage(run).approaches[approach], ids = approachMembers(run, approach);
    if (!approachRollOptions(run, approach, ids).includes(option)) return;
    const actors = ids.map(id => game.actors.get(id));
    if (actors.some(actor => !actor?.uuid)) return ui.notifications.warn("KG Realms: an assigned actor is unavailable.");
    if (pendingRolls(run).some(p => ids.includes(p.actor) && p.options.includes(option))) {
      return ui.notifications.warn("KG Realms: finish or remove existing requests for this check first.");
    }
    this.epicInFlight = `${run.id}:${run.stage}:${a.id}`;
    this.render();
    const scene = this.scene, preview = this.previewRun;
    const terms = Object.fromEntries(ids.map(actor => [actor, pendingTerms(run, { actor, dc: a.dc }, option)]));
    try {
      const outcome = await rollEpicApproach({
        actors, option, dc: ids.length === 1 ? terms[ids[0]].dc : a.dc, terms, showDC: run.rules.showDC,
        test: Boolean(preview)
      });
      if (!outcome || this.previewRun !== preview) return;
      const recorded = await this.change(r => {
        if (r.id !== run.id || r.stage !== stage || r.result || currentStage(r).approaches[approach]?.id !== a.id
          || approachMembers(r, approach).join() !== ids.join()) return null;
        return recordEpicApproach(r, approach, option, outcome.rows, outcome.success, outcome.leader);
      }, scene);
      if (!recorded) ui.notifications.warn("KG Realms: the challenge changed before this Epic Roll finished.");
    } catch (error) {
      console.error(`${ID} | Epic Roll:`, error);
      ui.notifications.error(`KG Realms: ${error.message}`);
    } finally {
      this.epicInFlight = null;
      this.render();
    }
  }

  #approachDamage(run) {
    const seen = new Set();
    const rows = run.acts.filter(act => act.damageId).map(act => {
      const damage = approachDamage(run, act.damageId);
      if (!damage || run.approachDamagePosted?.[damage.key] || seen.has(damage.key)) return "";
      seen.add(damage.key);
      const stage = run.stages[act.stage];
      return `<div class="sc-effect"><span><b>${esc(effectLine(damage.effect))}</b><br>
        ${esc(stage.title)} / ${act.success ? "Success" : "Failure"} / ${esc(damage.party.map(({ name }) => name).join(", "))}</span>
        <button type="button" data-sc="approach-damage" data-roll-id="${esc(act.damageId)}">${this.isPreview ? "Try damage card" : "Post damage card"}</button></div>`;
    }).join("");
    return rows ? `<div class="sc-sec"><span class="sc-lbl">Approach damage</span>${rows}</div>` : "";
  }

  #postApproachDamage(run, rollId) {
    return this.change(async (current) => {
      if (current.id !== run.id) return null;
      const damage = approachDamage(current, rollId);
      if (!damage || current.approachDamagePosted?.[damage.key]) return null;
      const { formula, type } = damage.effect;
      if (!/^[a-z0-9 .+*/()%-]+$/i.test(formula) || /[^a-z]/i.test(type) || !Roll.validate(formula)) {
        ui.notifications.warn("KG Realms: invalid damage formula or type.");
        return null;
      }
      if (!this.isPreview) {
        const title = current.stages[damage.act.stage].title;
        await postDamage(damage.effect, { ...current, party: damage.party }, title);
      }
      (current.approachDamagePosted ??= {})[damage.key] = true;
      return true;
    });
  }

  #criticalReference(stage) {
    const notes = CRITICAL_GUIDANCE.map((rule) => criticalGuidance(stage, rule)).join("");
    return notes ? `<details class="sc-critical-reference"><summary>Critical outcomes <small class="sc-muted">(GM only)</small></summary>${notes}</details>` : "";
  }

  #criticalResult(run, act, includeName = false) {
    if (!this.gmView || act.kind !== "roll") return "";
    const rule = CRITICAL_GUIDANCE.find(({ natural }) => natural === act.natural);
    if (!rule) return "";
    const title = `${includeName ? `${act.name}: ` : ""}${rule.label} (natural ${rule.natural})`;
    return criticalGuidance(run.stages[act.stage], rule, title);
  }

  /**
   * Who the GM can add with a click (0.98.5): the player characters of the main party, less those
   * already in. Anyone else is dragged in from the Actors directory.
   */
  #candidates(run) {
    const seen = new Set(run.party.map((p) => p.id));
    return mainPartyCharacters(game.scenes?.get(run.scene) ?? canvas?.scene).filter((a) => !seen.has(a.id)).map((a) => ({ id: a.id, name: a.name, img: a.img }));
  }

  /** The main party's members not yet in, as one row of chips, and where to drop anyone else. */
  #addable(run) {
    const list = this.#candidates(run);
    const chips = list.map((p) => `<button type="button" data-sc="add" data-actor="${esc(p.id)}" draggable="true" data-sc-actor-drag="${esc(p.id)}" class="sc-chip" title="Click to add ${esc(p.name)}, or drag onto an approach"><span class="cs-face">${p.img ? `<img src="${esc(p.img)}" alt="">` : esc(String(p.name ?? "?").slice(0, 1))}</span><span>${esc(p.name)}</span><i class="fa-solid fa-plus"></i></button>`).join("");
    return `<div class="sc-sec sc-adds" data-sc-drop><span class="sc-lbl">Add from the party${list.length > 1 ? ` <button type="button" data-sc="add-all" class="sc-addall">Add all ${list.length}</button>` : ""}</span>
      ${chips ? `<div class="sc-chips">${chips}</div>` : ""}
      <p class="sc-drop"><i class="fa-solid fa-hand-holding"></i> ${list.length ? "Anyone else: drag" : run.party.length ? "Everyone in the party is in. Anyone else: drag" : "No party found on this scene. Drag"} an actor (or a group) from the Actors directory onto this panel.</p></div>`;
  }

  /** A participant, sidebar actor, or sidebar Group dropped on the runner. */
  async #drop(event) {
    const run = this.run, stage = run?.stage;
    const target = event.target.closest?.("[data-sc-approach-drop]")?.dataset.scApproachDrop;
    if (!run || (target != null && this.epicInFlight)) return;
    const internal = event.dataTransfer?.getData(ACTOR_DRAG);
    let actor = internal && game.actors.get(internal);
    if (!actor) {
      let data;
      try { data = JSON.parse(event.dataTransfer?.getData("text/plain") || "{}"); } catch { return; }
      if (data.type !== "Actor") return;
      actor = data.uuid ? await fromUuid(data.uuid) : game.actors.get(data.id);
    }
    if (!actor) return;
    if (actor.pack) return ui.notifications.warn(`KG Realms: import ${actor.name} into the world first.`);
    const people = actor.type === "group" ? groupMembers(actor) : [actor];
    const list = people.filter(person => game.actors.get(person.id)).map(({ id, name, img }) => ({ id, name, img }));
    if (!list.length) return;
    const details = target === "else" ? await this.#newApproach(run) : null;
    if (target === "else" && !details?.title?.trim()) return;
    return this.change(r => {
      if (r.id !== run.id || r.stage !== stage || r.result) return null;
      const added = list.map(person => addMember(r, person)).some(Boolean);
      if (target == null) return added;
      const ids = list.map(person => person.id);
      if (target === "else") return addRunApproach(r, details, ids);
      const index = Number(target);
      return setApproachMembers(r, index, [...approachMembers(r, index), ...ids]);
    });
  }

  /**
   * A set-up roll's skill buttons, each with the character's bonus (a used one crossed out). For the GM
   * on the character's row, and for the player in their own box: skill names and the DC, nothing else.
   */
  #rollButtons(run, p) {
    const actor = game.actors.get(p.actor), busy = this.busy.has(p.id) || this.rollingAll;
    const picks = p.options.map((o) => {
      const used = run.rules.noRepeat && (run.used[p.actor] ?? []).includes(o);
      const terms = pendingTerms(run, p, o);
      const modifier = terms.advantage ? " (advantage)" : terms.disadvantage ? " (disadvantage)" : "";
      return { key: o, label: esc(optionLabel(o) + " " + signed(optionBonus(actor, o)) + modifier), used };
    });
    if (!picks.length) return "";
    const firstAvailable = picks.find(pick => !pick.used);
    const button = (label, option = "") => `<button type="button" data-sc="roll" data-pending="${p.id}" data-option="${option}" ${!firstAvailable || busy ? "disabled" : ""}>${label}</button>`;
    if (picks.length === 1) return button(`Roll ${picks[0].label}${picks[0].used ? " (used)" : ""}`, picks[0].key);
    const chosen = picks.find(pick => pick.key === this.rollChoices.get(p.id) && !pick.used) ?? firstAvailable;
    return `<span class="sc-roll-choice"><select data-sc-roll-choice="${p.id}" aria-label="Skill or check" ${!chosen || busy ? "disabled" : ""}>
      ${picks.map(pick => `<option value="${pick.key}" ${pick.used ? "disabled" : ""} ${pick === chosen ? "selected" : ""}>${pick.label}${pick.used ? " (used)" : ""}</option>`).join("")}
      </select>${button("Roll")}</span>`;
  }

  #groupRole(run, pending) {
    const group = run.groups?.find(group => group.id === pending.group);
    return group ? `<small>${group.leader === pending.actor ? "Group leader" : "Group helper"}</small> ` : "";
  }

  /** A player's own character: the rolls the GM set up for them, and asking for a spell. */
  #picker(run, actor) {
    const boost = run.boosts?.[actor.id], showDC = run.rules.showDC, mine = pendingFor(run, actor.id);
    const boostNote = boost ? `<p class="sc-boost"><i class="fa-solid fa-wand-sparkles"></i> ${esc(boost.spell)}: your next roll is ${boost.adv ? "with advantage" : `at DC −${boost.dc}`}.</p>` : "";
    const rows = mine.map((p) => `<div class="sc-pick"><span>${this.busy.has(p.id) ? "Rolling… " : ""}${this.#groupRole(run, p)}${showDC ? `<b class="sc-dc">DC ${pendingTerms(run, p).dc}</b>` : ""}</span><span class="sc-opts">${this.#rollButtons(run, p)}</span></div>`).join("");
    const acts = run.acts.filter((a) => a.stage === run.stage && a.actor === actor.id).map((a) => `<p class="sc-done">${esc(this.#actText(a, showDC))}</p>`).join("");
    const wait = mine.length ? "" : `<p class="sc-wait"><i class="fa-solid fa-hourglass-half"></i> ${run.requests?.[actor.id] ? `Waiting for the GM to rule on ${esc(run.requests[actor.id].spell)}.` : "Waiting for the GM to call for a roll."}</p>`;
    return `<div class="sc-mine"><b class="sc-turn">${mine.length ? `Your move, ${esc(actor.name)}` : esc(actor.name)}</b>${boostNote}${acts}${rows}${wait}</div>`;
  }

  #mine(run) {
    if (this.gmView) return "";
    // A player (or the GM testing, in the players' view): their own characters in the challenge.
    // A test shows the one the GM picked, as their player would see it.
    const mine = (this.isPreview ? [this.#viewedAs(run)].filter(Boolean) : run.party).map((p) => game.actors.get(p.id)).filter((a) => a && (this.isPreview || a.isOwner));
    return mine.map((actor) => this.#picker(run, actor)).join("");
  }

  /** The character whose player the GM is looking as, in a test's players' view: the one picked, else the first. */
  #viewedAs(run) { return run.party.find((p) => p.id === this.viewAs) ?? run.party[0] ?? null; }

  #actText(a, showDC) {
    if (a.kind === "spell") return `${a.note}: automatic success`;
    if (a.kind === "gm") return `${a.success ? "Success" : "Failure"} (GM)${a.note ? `: ${a.note}` : ""}`;
    if (a.kind === "skip") return "Skipped this stage";
    return `${optionLabel(a.option)} ${a.total}${showDC ? ` vs DC ${a.dc}` : ""}: ${a.success ? "success" : "failure"}`;
  }

  /**
   * A character's row: what they did this stage, and for the GM the rolls set up for them (each rolled
   * with a skill button, or taken off), a spell request to rule on, the Something else form, Skip, and
   * taking them out. The GM drops a card on the row to set up a roll. Players see only what was done.
   */
  #person(run, p, acted) {
    const gm = this.gmView, req = run.requests?.[p.id];
    const acts = run.acts.filter((a) => a.stage === run.stage && a.actor === p.id), mine = pendingFor(run, p.id);
    const used = (run.used[p.id] ?? []).map(optionLabel).join(", ");
    const face = p.img ? `<img src="${esc(p.img)}" alt="">` : esc(p.name.slice(0, 1));
    const modifierNote = (act) => {
      const effect = approachEffect(run, act);
      if (!gm || !["advantage", "disadvantage"].includes(effect?.kind)) return "";
      const options = approachEffectOptions(effect);
      const subject = options.length ? options.map(optionLabel).join(", ") : "all checks";
      return `<span class="sc-muted">${effect.kind === "advantage" ? "Advantage" : "Disadvantage"} on ${esc(subject)} next stage</span>`;
    };
    const done = acts.map((a) => `<span class="sc-roll ${a.success === true ? "ok" : a.success === false ? "no" : ""}">${esc(this.#actText(a, gm || run.rules.showDC))}</span>${this.#criticalResult(run, a)}${modifierNote(a)}${gm && a.kind === "skip" ? `<button type="button" data-sc="unskip" data-actor="${p.id}" title="Take back the skip: they can act this stage">Undo skip</button>` : ""}`).join("");
    let lines = "";
    if (gm) {
      const stage = currentStage(run);
      lines += mine.map((x) => {
        const what = x.approach != null ? stage.approaches[x.approach]?.options.map(optionLabel).join(" or ") ?? "Roll" : `Something else${x.text ? `: ${x.text}` : ""}`;
        return `<div class="sc-set"><span class="sc-set-what" title="${esc(x.approach != null ? "" : x.text)}"><i class="fa-solid fa-dice-d20"></i> ${esc(what)} ${this.#groupRole(run, x)}<b class="sc-dc">DC ${pendingTerms(run, x).dc}</b>${this.busy.has(x.id) ? ` <span class="sc-muted">rolling…</span>` : ""}</span>
          <span class="sc-opts">${this.#rollButtons(run, x)}</span><button type="button" data-sc="unset" data-pending="${x.id}" class="sc-unset" title="${x.group ? "Cancel group roll" : "Take this roll off"}" aria-label="${x.group ? "Cancel group roll" : "Take this roll off"}"><i class="fa-solid fa-xmark"></i></button></div>`;
      }).join("");
      if (req) lines += `<div class="sc-set"><span class="sc-ask"><b>Asks for ${esc(req.spell)}</b>${req.text ? `<small>“${esc(req.text)}”</small>` : ""}</span>
        <span class="sc-opts"><button type="button" data-sc="rule" data-actor="${p.id}" data-d="allow" class="primary">Allow: ${{ auto: "success", dc2: "DC −2", adv: "advantage" }[currentStage(run).spellEffect]}</button>
        ${currentStage(run).spellEffect !== "dc2" ? `<button type="button" data-sc="rule" data-actor="${p.id}" data-d="dc2">DC −2</button>` : ""}
        <button type="button" data-sc="rule" data-actor="${p.id}" data-d="deny">Not enough</button></span></div>`;
    }
    let state = done;
    if (!done && !mine.length && !req) state = gm ? `<span class="sc-muted sc-hint">Drag onto an approach</span>` : "";
    if (!gm && !done && mine.length) state = `<span class="sc-muted">Has a roll to make</span>`;
    if (!gm && !done && req) state = `<span class="sc-muted">Asked for a spell</span>`;
    const skip = gm && !acts.length && !mine.length ? `<button type="button" data-sc="skip" data-actor="${p.id}" class="sc-skip" title="Nothing from them this stage">Skip</button>` : "";
    const remove = gm ? `<button type="button" data-sc="remove" data-actor="${p.id}" class="sc-remove" title="Take ${esc(p.name)} out of the challenge: what they already did still counts" aria-label="Remove ${esc(p.name)}"><i class="fa-solid fa-xmark"></i></button>` : "";
    return `<div class="sc-person ${acted.has(p.id) ? "acted" : ""}">
      <span class="cs-face" ${gm ? `draggable="true" data-sc-actor-drag="${esc(p.id)}"` : ""}>${face}</span><span class="sc-who" ${gm ? `draggable="true" data-sc-actor-drag="${esc(p.id)}" title="Drag ${esc(p.name)} onto an approach"` : ""}>
        <b>${esc(p.name)}</b><small>${used ? `Used: ${esc(used)}` : "Nothing used yet"}</small>
      </span><span class="sc-state">${state}${skip}${remove}</span>${lines ? `<div class="sc-lines">${lines}</div>` : ""}</div>`;
  }

  #gmBar(run) {
    const destination = stageDestination(run), waiting = stillToAct(run).length, set = pendingRolls(run).length;
    const blocked = Boolean(this.epicInFlight) || !canAdvance(run);
    const state = !run.party.length ? "Nobody is taking part." : `${everyoneActed(run) ? "Everyone has acted this stage." : `${waiting} still to act${blocked ? ": everyone must act first" : ""}.`}${set ? ` ${set} roll${set === 1 ? "" : "s"} set up, not rolled.` : ""}`;
    const rollAll = set ? `<button type="button" data-sc="roll-all" class="sc-rollall" ${this.rollingAll ? "disabled" : ""} title="Roll every set-up roll now, each with the character's best skill on it, no dialogs"><i class="fa-solid fa-dice"></i> ${this.rollingAll ? "Rolling…" : `Roll all ${set}`}</button>` : "";
    return `<div class="sc-gmbar"><span class="sc-muted grow">${state}</span>${rollAll}
      <details><summary>More actions</summary><button type="button" data-sc="end-early">End early</button></details>
      <button type="button" data-sc="next" class="primary" ${blocked ? "disabled" : ""}>${destination === null ? "Finish" : "Next stage"}</button></div>`;
  }

  #outcome(run) {
    // Players see the result and who did what. The outcome's text and its effects are the GM's to give.
    const gm = this.gmView, test = game.user.isGM && this.isPreview, o = run.outcomes[run.result] ?? { text: "", effects: [] };
    const who = contributions(run).map((c) => `${esc(c.name)} ${c.marks || "–"}${c.spells.length ? ` (${esc(c.spells.join(", "))})` : ""}`).join(" · ");
    const effects = o.effects.map((e, i) => {
      const done = run.applied?.[i];
      let action = "";
      if (gm && e.kind !== "journal") {
        const give = e.kind === "item" ? `<label class="sc-give">Give to <select data-sc-give="${i}">${run.party.map((p) => `<option value="${p.id}" ${run.gives?.[i] === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>` : "";
        const label = { item: "Give", damage: "Post save and damage", exhaustion: "Apply", time: "Advance the clock" }[e.kind];
        action = `${give}<button type="button" data-sc="apply" data-i="${i}" ${done ? "disabled" : ""}>${done ? (test ? "Tried" : "Done") : test ? `${label} (test)` : label}</button>`;
      }
      return `<div class="sc-effect ${done ? "done" : ""}"><span><b>${esc(effectLine(e))}</b></span>${action}</div>`;
    }).join("");
    return `<div class="sc-result ${run.result}"><b>${esc(RESULTS[run.result])}</b>${this.#tracks(run, true)}<small>${run.succ} success${run.succ === 1 ? "" : "es"}, ${run.fail} failure${run.fail === 1 ? "" : "s"}</small></div>
      ${run.acts.filter((act) => act.stage === run.stage).map((act) => this.#criticalResult(run, act, true)).join("")}
      ${this.#groupResults(run)}
      ${gm ? challengeJournalView(o.text, { className: "sc-read big" }) + this.#approachDamage(run) : ""}
      ${gm && effects ? `<div class="sc-sec"><span class="sc-lbl">${run.result === "fail" ? "Consequences" : "Rewards"}</span>${effects}</div>` : ""}
      <div class="sc-sec"><span class="sc-lbl">Who did what</span><span class="sc-muted">${who}</span></div>
      ${gm && !test ? `<div class="sc-gmbar"><span class="sc-muted grow">Players see the result until you close it.</span><button type="button" data-sc="summary">Post to chat</button><button type="button" data-sc="apply-all" class="primary">Apply the rest and close</button></div>` : ""}
      ${test ? `<div class="sc-gmbar"><span class="sc-muted grow">End of the test: nothing was applied.</span><button type="button" data-sc="close" class="primary">End the test</button></div>` : ""}`;
  }

  /* ---------------------------------------------------------------- clicks */

  async #apply(run, i) {
    const e = run.outcomes[run.result]?.effects?.[i];
    if (!e || run.applied?.[i] || e.kind === "journal") return;
    // A test applies nothing: no item given, no damage posted, the clock left alone.
    if (this.previewRun) {
      await this.change((r) => { r.applied[i] = true; return true; });
      return ui.notifications.info(`KG Realms: test, not applied: ${effectLine(e)}.`);
    }
    try {
      const done = await applyEffect(e, run, { actorId: run.gives?.[i] ?? run.party[0]?.id });
      await this.change((r) => { r.applied[i] = true; return true; });
      if (done) ui.notifications.info(`KG Realms: ${done}.`);
    } catch (err) {
      console.error(`${ID} | skill challenge effect:`, err);
      ui.notifications.error(`KG Realms: ${effectLine(e)} could not be applied: ${err.message}`);
    }
  }

  async #click(b) {
    const run = this.run, a = b.dataset.actor;
    if (!run) return;
    switch (b.dataset.sc) {
      case "min": this.min = !this.min; return this.render();
      case "roll": {
        const option = b.dataset.option || b.closest(".sc-roll-choice")?.querySelector("select")?.value;
        return this.#rollPending(b.dataset.pending, option);
      }
      case "close": {
        if (this.isPreview) return this.end();
        const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Close the skill challenge" }, content: `<p>Close <b>${esc(run.name)}</b> for everyone?${run.tracker ? "" : run.result ? " Effects not yet applied are left unapplied." : " It hasn't finished: nothing from its outcomes is applied."}</p>` });
        return ok ? this.end() : null;
      }
    }
    if (!game.user.isGM) return;
    switch (b.dataset.sc) {
      case "tracker-prev":
      case "tracker-next": return this.change(r => r.id === run.id && r.stage === run.stage && moveTracker(r, b.dataset.sc === "tracker-next" ? 1 : -1));
      case "tracker-succ":
      case "tracker-fail": return this.change(r => r.id === run.id && r.stage === run.stage && markTracker(r, b.dataset.sc === "tracker-succ" ? "succ" : "fail"));
      case "group-cancel": return this.change(r => cancelGroupRoll(r, b.dataset.group));
      case "approach-remove": {
        const index = Number(b.dataset.i);
        return this.change(r => r.id === run.id && r.stage === run.stage && !this.epicInFlight
          && setApproachMembers(r, index, approachMembers(r, index).filter(actor => actor !== a)));
      }
      case "approach-roll": {
        const option = b.closest(".sc-approach")?.querySelector("[data-sc-approach-choice]")?.value;
        return this.#rollApproach(run, Number(b.dataset.i), option);
      }
      case "view-as": this.asPlayer = !this.asPlayer; this.#resetLocal(); return this.render();
      case "unset": return this.change((r) => unassignRoll(r, b.dataset.pending));
      case "roll-all": return this.#rollAll();
      case "add": {
        const p = this.#candidates(run).find((x) => x.id === a);
        return p ? this.change((r) => addMember(r, p)) : null;
      }
      case "add-all": {
        const list = this.#candidates(run);
        return this.change((r) => list.map((p) => addMember(r, p)).some(Boolean));
      }
      case "remove": {
        return this.change((r) => removeMember(r, a));
      }
      case "unskip": return this.change((r) => unskipActor(r, a));
      case "rule": return this.change((r) => ruleSpell(r, a, b.dataset.d));
      case "skip": return this.change((r) => skipActor(r, a));
      case "mark": {
        const note = this.el.querySelector("[name=marknote]")?.value?.trim() ?? "";
        document.activeElement?.blur?.();
        return this.change((r) => gmMark(r, b.dataset.ok === "1", note));
      }
      case "next": {
        if (this.epicInFlight) return;
        const set = pendingRolls(run).length;
        if (set) {
          const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Move on" }, content: `<p>${set} roll${set === 1 ? " is" : "s are"} set up and not rolled. Move on anyway? ${set === 1 ? "It is" : "They are"} dropped.</p>` });
          if (!ok) return null;
        }
        return this.change((r) => r.id === run.id && r.stage === run.stage && canAdvance(r) && nextStage(r));
      }
      case "end-early": {
        if (this.epicInFlight) return;
        const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "End the challenge early" }, content: `<p>End it now with ${run.succ} successes and ${run.fail} failures? The outcome follows from those.</p>` });
        return ok ? this.change((r) => r.id === run.id && r.stage === run.stage && !r.result && endEarly(r)) : null;
      }
      case "approach-damage": return this.#postApproachDamage(run, b.dataset.rollId);
      case "apply": return this.#apply(run, Number(b.dataset.i));
      case "summary": return this.isPreview ? null : postSummary(run);
      case "apply-all": {
        if (this.isPreview) return this.end();
        const effects = run.outcomes[run.result]?.effects ?? [];
        for (let i = 0; i < effects.length; i++) if (!run.applied?.[i] && effects[i].kind !== "journal") await this.#apply(sceneRun(this.scene) ?? run, i);
        await postSummary(sceneRun(this.scene) ?? run);
        return this.end();
      }
    }
  }
}
