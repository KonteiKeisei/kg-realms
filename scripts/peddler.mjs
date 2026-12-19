// Peddler (3 Death Saves) integration. A pin (a realm place or a local place) whose linked actor
// is a Peddler shop: the GM's double-click opens that shop for every player on the pin's scene,
// each on their own screen. A player counts when they own a token on the scene, or a member of a
// party token there. The GM gets Peddler's Shop Settings window (its Queue and History tabs show
// who is inside and what they trade). Shift+double-click still opens the place card. Without
// Peddler (it needs Foundry v14), nothing changes.

import { groupMembers } from "./party-groups.mjs";

const SOCKET = "module.kg-realms";
const OPEN = "peddler-open";

/** Peddler's API, or null when the module is not active or not ready yet. */
export function peddlerApi() {
  const mod = game.modules?.get?.("peddler");
  if (!mod?.active) return null;
  return mod.api ?? globalThis.Peddler ?? null;
}

/** The world actor behind uuid, when it is a Peddler shop and the user is the GM. Otherwise null. */
export function shopActor(uuid) {
  if (!uuid || !game.user?.isGM) return null;
  const api = peddlerApi();
  if (typeof api?.getShopConfig !== "function" || typeof api.openShop !== "function") return null;
  let actor = null;
  try { actor = fromUuidSync(uuid, { strict: false }); } catch { return null; }
  // A compendium index entry is not a document: Peddler shops are world actors.
  if (actor?.documentName !== "Actor") return null;
  try { return api.getShopConfig(actor) ? actor : null; } catch { return null; }
}

/**
 * The players on a scene: active, not GMs, and owning a token's actor there or a member of a party
 * (group) token there. A party token on the realm map stands for its members.
 */
export function scenePlayers(scene) {
  const actors = new Map();
  for (const token of scene?.tokens ?? []) {
    const actor = token.actor;
    if (!actor?.id) continue;
    if (actor.type === "group") for (const member of groupMembers(actor)) actors.set(member.id, member);
    else actors.set(actor.id, actor);
  }
  const owns = (user, actor) => (!!user.character && user.character.id === actor.id) ||!!actor.testUserPermission?.(user, "OWNER");
  return Array.from(game.users ?? []).filter((user) => user.active && !user.isGM && [...actors.values()].some((actor) => owns(user, actor)));
}

/**
 * A GM double-click on a pin: when its linked actor is a Peddler shop, send the shop to the scene's
 * players and open its Shop Settings for the GM. True when handled (the caller skips the place
 * card); false to go on as usual (no shop, not the GM, or Shift held).
 */
export function openPinShop(uuid, event, scene = globalThis.canvas?.scene) {
  if (event?.shiftKey) return false;
  const actor = shopActor(uuid);
  if (!actor) return false;
  const players = scenePlayers(scene);
  if (!players.length) {
    ui.notifications?.warn?.(`No players on this scene to open ${actor.name}'s shop for.`);
    return true;
  }
  game.socket.emit(SOCKET, { type: OPEN, shop: actor.uuid, users: players.map((u) => u.id) });
  ui.notifications?.info?.(`${actor.name}'s shop opened for ${players.map((u) => u.name).join(", ")}.`);
  try { peddlerApi().openShopSettings?.(actor); } catch (error) { console.warn("kg-realms | Peddler shop settings", error); }
  return true;
}

/** A player's client: a shop the GM sent. True when the message was this one. */
export function receivePeddler(message, senderId) {
  if (message?.type !== OPEN) return false;
  if (!game.users?.get(senderId)?.isGM || game.user?.isGM) return true;
  if (!Array.isArray(message.users) || !message.users.includes(game.user.id) || typeof message.shop !== "string") return true;
  const api = peddlerApi();
  if (typeof api?.openShop !== "function") return true;
  Promise.resolve(api.openShop({ shopUuid: message.shop })).catch((error) => {
    console.error("kg-realms | Peddler shop", error);
    ui.notifications?.error?.(`Could not open the shop: ${error?.message ?? error}`);
  });
  return true;
}
