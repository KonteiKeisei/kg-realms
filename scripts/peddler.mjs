// Peddler (3 Death Saves) shops on pins, as in KG Cities. A pin (a realm place or a local place)
// whose linked actor is a Peddler shop: the GM's double-click opens that shop for the players of the
// selected characters or party, or for every connected player when none is selected, each on their
// own screen as their own character, and Peddler's Shop Settings for the GM. The GM's right-click
// menu does the same, and views the shop as one character. Shift+double-click still opens the place
// card. Without Peddler (it needs Foundry v14), nothing changes.
//
// Peddler takes no buyer: it looks for the user's assigned character, then their selected token,
// and turns away anyone with neither. So each is given theirs, on their own client only (enterAs).

import { groupMembers } from "./party-groups.mjs";

const SOCKET = "module.kg-realms";
const OPEN = "peddler-open";
const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));
const failed = (error) => {
  console.error("kg-realms | Peddler shop", error);
  ui.notifications?.error?.(`KG Realms: could not open the shop (${error?.message ?? error}).`);
};

/** Peddler's API, or null when the module is not active or not ready yet. */
export function peddlerApi() {
  const mod = game.modules?.get?.("peddler");
  const api = mod?.active ? mod.api ?? globalThis.Peddler : null;
  return typeof api?.getShopConfig === "function" && typeof api.openShop === "function" ? api : null;
}

/** The world actor behind uuid, when it is a Peddler shop and the user is the GM. Otherwise null. */
export function shopActor(uuid) {
  const api = uuid && game.user?.isGM ? peddlerApi() : null;
  if (!api) return null;
  // A compendium index entry is not a document: Peddler shops are world actors.
  try {
    const actor = fromUuidSync(uuid, { strict: false });
    return actor?.documentName === "Actor" && api.getShopConfig(actor) ? actor : null;
  } catch { return null; }
}

/* ------------------------------------------------------------------ who shops */

/** The character a user shops as: their assigned one, else one they own (theirs by name before one everybody owns). */
export function shopperOf(user) {
  if (user.character) return user.character;
  const own = Array.from(game.actors ?? []).filter((a) => a.type === "character" && a.testUserPermission(user, "OWNER"));
  return own.find((a) => a.ownership?.[user.id] >= 3) ?? own[0] ?? null;
}

// Foundry may let go of the selected tokens on the very click that lands on a pin: what was
// selected before it. A double-click's second press does not count as a new one.
const PAIR_MS = 600;
let before = [], pressed = -Infinity;
const controlled = () => (globalThis.canvas?.tokens?.controlled ?? []).map((t) => t.actor).filter(Boolean);
function noteSelection(event) {
  if (event.target !== canvas.app?.view) return;
  const now = Date.now();
  if (now - pressed > PAIR_MS || controlled().length) before = controlled();
  pressed = now;
}

/** The player characters of the tokens the GM has selected: a party token stands for its members. */
export function selectedCharacters() {
  const now = controlled();
  const actors = (now.length ? now : before).flatMap((a) => (a.type === "group" ? groupMembers(a) : [a]));
  return [...new Set(actors)].filter((a) => a?.type === "character" && a.hasPlayerOwner);
}

/** The players a character is: the one it is assigned to, else the owners by name, else any owner. */
function playersOf(pc) {
  const players = Array.from(game.users ?? []).filter((u) => !u.isGM);
  for (const is of [(u) => u.character?.id === pc.id, (u) => pc.ownership?.[u.id] >= 3, (u) => pc.testUserPermission(u, "OWNER")]) {
    const found = players.filter(is);
    if (found.length) return found;
  }
  return [];
}

/** Every connected player, as their own character: [{ user, pc }], pc null for one with none. */
export const everyone = () => Array.from(game.users ?? []).filter((u) => !u.isGM && u.active).map((user) => ({ user, pc: shopperOf(user) }));

/** The connected players of these characters, as those characters: [{ user, pc }]. */
export function playersFor(pcs) {
  const out = new Map();
  for (const pc of pcs) for (const user of playersOf(pc)) {
    if (user.active && (!out.has(user.id) || user.character?.id === pc.id)) out.set(user.id, { user, pc });
  }
  return [...out.values()];
}

/** The characters the GM can view a shop as: the selected ones first, then each player's own. */
export function viewers(chosen = selectedCharacters()) {
  const own = Array.from(game.users ?? []).filter((u) => !u.isGM).map((user) => ({ user, pc: shopperOf(user) })).filter((s) => s.pc);
  const all = [...chosen.map((pc) => ({ pc, user: playersOf(pc)[0] ?? null })), ...own];
  return all.filter((s, i) => all.findIndex((x) => x.pc.id === s.pc.id) === i);
}

/* ------------------------------------------------------------------ entering */

// This user's own assigned character while they shop as another: an id, null for none, undefined
// when they are themselves.
let self, opening = false;

function beSelf() {
  if (self === undefined) return;
  game.user.updateSource({ character: self });
  self = undefined;
}

/**
 * Enter a shop as this character: set on this client's own copy of the user, nothing saved or
 * sent, and put back after the visit. A player with no character assigned keeps it until they
 * reload: one waiting in Peddler's queue is let in later.
 */
async function enterAs(shopUuid, pc) {
  const keep = () => self === null && !game.user.isGM;
  opening = true;
  try {
    if (self === undefined) self = game.user.character?.id ?? null;
    if (game.user.character?.id !== pc.id) game.user.updateSource({ character: pc.id });
    if (!(await peddlerApi().openShop({ shopUuid })) && !keep()) beSelf();
  } catch (error) {
    beSelf();
    throw error;
  } finally { opening = false; }
}

/** The GM goes into a shop as a player's character. What they buy is really bought. */
export async function viewAs(shop, pc) {
  if (!game.user.isGM || !pc) return;
  try { await enterAs(shop.uuid, pc); } catch (error) { failed(error); }
}

/**
 * The GM opens a shop on these players' screens ([{ user, pc }]) and its Shop Settings on their
 * own. With nobody to open it for, the GM goes in as the first of the characters in `instead`.
 */
export async function openFor(shop, who, instead = viewers()) {
  if (!game.user.isGM) return;
  const going = who.filter((s) => s.pc), without = who.filter((s) => !s.pc);
  if (without.length) ui.notifications?.warn?.(`${without.map((s) => s.user.name).join(", ")} ${without.length === 1 ? "has" : "have"} no character to shop with.`);
  if (!going.length) {
    const pc = instead[0]?.pc;
    if (!pc) return ui.notifications?.warn?.("There is no player character in this world to shop with.");
    ui.notifications?.info?.(`No player is connected to shop: you see ${shop.name} as ${pc.name}.`);
    return viewAs(shop, pc);
  }
  game.socket.emit(SOCKET, { type: OPEN, shop: shop.uuid, buyers: Object.fromEntries(going.map((s) => [s.user.id, s.pc.id])) });
  const queued = going.length > 1 && peddlerApi().getShopConfig(shop)?.concurrency === "queue";
  ui.notifications?.info?.(`${shop.name} is open for ${going.map((s) => s.pc.name).join(", ")}.${queued ? " Its Shop Queue is on, so they go in one at a time: turn it off in Shop Settings to let them all in." : ""}`);
  try { await peddlerApi().openShopSettings?.(shop); } catch (error) { failed(error); }
}

/** For the selected characters' players only, or every connected player when none is selected. */
export function openShop(shop) {
  const chosen = selectedCharacters();
  return openFor(shop, chosen.length ? playersFor(chosen) : everyone(), viewers(chosen));
}

/**
 * A GM double-click on a pin. True when its linked actor is a shop, now opening (the caller skips
 * the place card); false to go on as usual (no shop, not the GM, or Shift held).
 */
export function openPinShop(uuid, event) {
  const shop = event?.shiftKey ? null : shopActor(uuid);
  if (!shop) return false;
  openShop(shop).catch(failed);
  return true;
}

/** A player's client: a shop the GM sent. True when the message was this one. */
export function receivePeddler(message, senderId) {
  if (message?.type !== OPEN) return false;
  if (!game.users?.get(senderId)?.isGM || game.user?.isGM || typeof message.shop !== "string") return true;
  const pc = game.actors?.get(message.buyers?.[game.user.id]);
  if (pc && peddlerApi()) enterAs(message.shop, pc).catch(failed);
  return true;
}

/** Once, at ready: the GM's selection before a click, and everyone themselves again after a visit. */
export function listenForShops() {
  if (game.user.isGM) window.addEventListener("pointerdown", noteSelection, true);
  Hooks.on("peddler.sessionEnd", () => { if (!opening && (self !== null || game.user.isGM)) beSelf(); });
}

/* ------------------------------------------------------------------ the GM's right-click menu */

let menu = null, off = null;
export function closeShopMenu() {
  off?.();
  menu?.remove();
  menu = off = null;
}

/** The menu's lines for a shop: [{ icon, label, note, run } | { title }]. Who is selected is read once, as it opens. */
export function shopActions(shop) {
  const chosen = selectedCharacters(), views = viewers(chosen), who = playersFor(chosen);
  return [
    ...(chosen.length ? [who.length
      ? { icon: "fa-user-check", label: `Open for ${who.map((s) => s.pc.name).join(", ")}`, run: () => openFor(shop, who) }
      : { icon: "fa-user-slash", label: `${chosen.map((pc) => pc.name).join(", ")}: no player connected`, run: null }] : []),
    { icon: "fa-users", label: "Open for all players", run: () => openFor(shop, everyone(), views) },
    { title: "View the shop as a player" },
    ...views.map(({ user, pc }) => ({ icon: "fa-eye", label: pc.name, note: user?.name, run: () => viewAs(shop, pc) })),
    ...(views.length ? [] : [{ icon: "fa-user-slash", label: "No player has a character", run: null }]),
    { title: "Peddler" },
    { icon: "fa-gear", label: "Shop settings", run: () => peddlerApi().openShopSettings(shop) },
    { icon: "fa-user", label: "Shop actor's sheet", run: () => shop.sheet.render(true) }
  ];
}

/** Open a pin's shop menu at a point on the page. False when the pin has no shop, or the user is no GM. */
export function pinShopMenu(uuid, { x, y }) {
  closeShopMenu();
  const shop = shopActor(uuid);
  if (!shop) return false;
  const actions = shopActions(shop);
  menu = document.createElement("div");
  menu.className = "kgr-ui kgr-panel kgr-shop-menu";
  menu.setAttribute("role", "menu");
  menu.innerHTML = `<div class="head">${esc(shop.name)}</div>${actions.map((a, i) => (a.title ? `<div class="title">${esc(a.title)}</div>`
    : `<div class="item ${a.run ? "" : "off"}" role="menuitem" ${a.run ? `tabindex="0" data-i="${i}"` : 'aria-disabled="true"'}><i class="fa-solid ${a.icon}"></i><span>${esc(a.label)}</span>${a.note ? `<small>${esc(a.note)}</small>` : ""}</div>`)).join("")}`;
  document.body.append(menu);
  menu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - menu.offsetWidth - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - menu.offsetHeight - 8))}px`;
  const pick = (event) => {
    const action = actions[event.target.closest?.("[data-i]")?.dataset.i];
    if (!action) return;
    closeShopMenu();
    Promise.resolve().then(action.run).catch(failed);
  };
  menu.addEventListener("click", pick);
  menu.addEventListener("contextmenu", (event) => event.preventDefault());
  const outside = (event) => { if (!menu?.contains(event.target)) closeShopMenu(); };
  const key = (event) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeShopMenu(); }
    else if ((event.key === "Enter" || event.key === " ") && menu?.contains(event.target)) { event.preventDefault(); event.stopPropagation(); pick(event); }
  };
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("keydown", key, true);
  off = () => { document.removeEventListener("pointerdown", outside, true); document.removeEventListener("keydown", key, true); };
  return true;
}
