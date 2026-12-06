// Cleared journeys are kept (0.99.20): Clear route and Back to the start save the journey as it was
// (route, encounters, progress, camps) before it goes, and the travel panel can bring one back.
// Kept on the scene, per party, the last MAX of them.

export const MAX_BACKUPS = 5;
export const BACKUP_FLAG = "journeyBackups";

/** What a journey has, in a few words, for the list of kept journeys. */
export function describeJourney(state) {
  const stops = (state?.waypoints ?? []).length, enc = (state?.encounters ?? []).length;
  const end = state?.waypoints?.at(-1)?.name;
  return [state?.name || (end ? `To ${end}` : "Unnamed route"), `${stops} stop${stops === 1 ? "" : "s"}`, `${enc} encounter${enc === 1 ? "" : "s"}`, state?.trip ? "under way" : "not started"].join(", ");
}

/** The kept journeys with this one added at the front (the oldest drop off past MAX_BACKUPS). */
export function withBackup(list, state, { at, why, id }) {
  const journey = structuredClone(state ?? {});
  return [{ id, at, why, label: describeJourney(journey), journey }, ...(list ?? [])].slice(0, MAX_BACKUPS);
}

/**
 * A kept journey to put back. A trip under way is put back paused from when it was cleared, so the
 * party stands where it was then instead of jumping on by the time that has passed since.
 */
export function restoredJourney(entry, now) {
  const j = structuredClone(entry?.journey ?? {});
  if (j.trip && j.now?.status !== "arrived" && !(j.trip.halts ?? []).some((h) => h.to == null)) j.trip.halts = [...(j.trip.halts ?? []), { from: Math.min(entry.at ?? now, now), to: null }];
  return j;
}

/** Whether a journey has anything worth keeping. */
export const worthKeeping = (state) => !!(state?.trip || (state?.waypoints ?? []).length || (state?.encounters ?? []).length);
