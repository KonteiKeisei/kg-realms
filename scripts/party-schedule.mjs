// Several parties on one map share the game clock (0.99.19). Skip to next encounter and Skip to
// next camp look at every party and move time on to whichever stop comes first, so the parties'
// encounters and camps are met in order, at their proper times.

/** Stops a party waits at for the GM. */
const WAITS = new Set(["encounter", "decide"]);
/** Stops a skip moves time on to. */
const STOPS = new Set(["encounter", "decide", "arrived"]);

/**
 * rows: [{ id, status, since }], each party's next stop (its journey replayed to the end, as the
 * skip wants it), now: world seconds. Returns { waiting } when a party already waits for the GM
 * (time must not move on past it), { next } for the party whose stop comes first, or null when no
 * party has a stop ahead.
 */
export function nextPartyStop(rows, now) {
  const waiting = rows.find((r) => r && WAITS.has(r.status) && Number.isFinite(r.since) && r.since <= now + 1e-6);
  if (waiting) return { waiting };
  let next = null;
  for (const r of rows) {
    if (!r || !STOPS.has(r.status) || !Number.isFinite(r.since) || r.since <= now + 1e-6) continue;
    if (!next || r.since < next.since) next = r;
  }
  return next ? { next } : null;
}

/** Fill a journey's undecided stops (holes, then the end) with the decisions a replay made, in order. */
export function mergeMade(decisions = [], made = []) {
  const out = [...decisions], queue = [...made];
  for (let i = 0; queue.length; i++) if (!out[i]) out[i] = queue.shift();
  return out;
}
