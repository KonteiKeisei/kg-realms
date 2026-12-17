// KG Transit's stations as places for settlement travel (0.99.34). KG Transit keeps its network on
// the scene and offers it through its API (stations(scene), 4.10); settlement travel lists them with
// the places, routes to them like a place, and on arriving at one opens KG Transit's Board window for
// the party. Without KG Transit (or with an older one) there are simply no stations.

/** KG Transit's API, when it is active and has set it (it does so at "ready"). */
export function transitApi() {
  const m = globalThis.game?.modules?.get?.("kg-transit");
  return m?.active ? m.api ?? null : null;
}

/** The scene's placed stations: [{ id, name, x, y, lines: [{ id, name, color }] }]. */
export function transitStations(scene) {
  try {
    const list = transitApi()?.stations?.(scene);
    return Array.isArray(list) ? list.filter((s) => s?.id && Number.isFinite(s.x) && Number.isFinite(s.y)) : [];
  } catch (error) {
    console.warn("kg-realms | transit stations", error);
    return [];
  }
}

export function transitStation(scene, id) {
  return id ? transitStations(scene).find((s) => s.id === id) ?? null : null;
}

/** A KG Transit ride or flight is moving the world clock: settlement travel waits for it. */
export function transitDrivingClock() {
  try { return !!transitApi()?.drivingClock?.(); } catch { return false; }
}

/** "Harbor Line, Crown Table Line": the lines that stop at a station. */
export const stationLines = (s) => (s?.lines ?? []).map((l) => l.name).filter(Boolean).join(", ");

/**
 * A party set down at a station (the primary GM): KG Transit's Board window, that party chosen.
 * KG Transit opens it only for its active GM viewing that scene; otherwise say where they are.
 */
export function boardAtStation({ scene, stationId, tokenId, name }) {
  const api = transitApi(), token = scene?.tokens?.get(tokenId);
  if (!api?.board || !token) return false;
  let opened = false;
  try { opened = !!api.board({ scene, originId: stationId, partyTokenId: token.id }); } catch (error) { console.warn("kg-realms | board at station", error); }
  if (!opened) ui.notifications.info(`${token.name} reached ${name ?? "the station"}. Double-click the station on the map to board a train.`);
  return opened;
}
