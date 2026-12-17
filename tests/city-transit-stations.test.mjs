import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { transitStations, transitStation, transitDrivingClock, boardAtStation, stationLines } from "../scripts/city/stations.mjs";
import { CityTransit } from "../scripts/city/transit.mjs";

// KG Transit's stations as settlement travel places (0.99.34). KG Transit 4.10 offers
// api.stations(scene); before, settlement travel listed only the map's place notes.
const STATIONS = [
  { id: "quays", name: "Silver Quays West", x: 1200, y: 900, lines: [{ id: "crown", name: "Crown Table Line", color: "#c33" }, { id: "harbor", name: "Harbor Line", color: "#36c" }] },
  { id: "gate", name: "North Gate", x: 400, y: 300, lines: [{ id: "crown", name: "Crown Table Line", color: "#c33" }] }
];

function world({ transit = true, api = {}, gm = true } = {}) {
  const notices = [], boards = [];
  const token = { id: "gambits-token", name: "The Gambits" };
  const scene = { id: "town", width: 4000, height: 3000, dimensions: { sceneX: 0, sceneY: 0 }, tokens: new Map([[token.id, token]]), notes: new Map(), getFlag: () => null };
  const full = { stations: (s) => (s === scene ? STATIONS : []), board: (o) => { boards.push(o); return true; }, drivingClock: () => false, ...api };
  globalThis.game = {
    modules: { get: (id) => (id === "kg-transit" && transit ? { active: true, api: full } : null) },
    user: { id: "gm", isGM: gm }, users: [{ id: "gm", isGM: true, active: true }],
    settings: { get: () => "" }, scenes: { get: () => scene }
  };
  globalThis.ui = { notifications: { info: (m) => notices.push(m), warn: (m) => notices.push(m) } };
  return { scene, token, notices, boards };
}

test("the scene's stations come from KG Transit, and none without it", () => {
  const { scene } = world();
  assert.deepEqual(transitStations(scene).map((s) => s.name), ["Silver Quays West", "North Gate"]);
  assert.equal(transitStation(scene, "gate").x, 400);
  assert.equal(stationLines(STATIONS[0]), "Crown Table Line, Harbor Line");
  world({ transit: false });
  assert.deepEqual(transitStations(scene), []);
  // An older KG Transit (no stations()), or one that throws: no stations, no failure.
  world({ api: { stations: undefined } });
  assert.deepEqual(transitStations(scene), []);
  world({ api: { stations: () => { throw Error("boom"); } } });
  const warn = console.warn; console.warn = () => {};
  try { assert.deepEqual(transitStations(scene), []); } finally { console.warn = warn; }
});

test("a station is a destination like a place: its point and name", () => {
  const { scene } = world();
  const t = new CityTransit({});
  assert.deepEqual(t.destination(scene, { station: "quays" }), { x: 1200, y: 900, station: "quays", name: "Silver Quays West" });
  assert.throws(() => t.destination(scene, { station: "gone" }), /station was removed/);
});

test("arriving at a station opens KG Transit's Board window for the party, once, on the primary GM", () => {
  const { scene, boards, notices } = world();
  const t = new CityTransit({});
  const ride = { scene: "town", tokens: [{ id: "gambits-token" }], destination: { station: "quays", name: "Silver Quays West" } };
  t.arrived(ride);
  assert.equal(boards.length, 1);
  assert.equal(boards[0].originId, "quays");
  assert.equal(boards[0].partyTokenId, "gambits-token");
  assert.equal(boards[0].scene, scene);
  // A trip to a place, not a station: no Board.
  t.arrived({ ...ride, destination: { note: "inn", name: "The Inn" } });
  assert.equal(boards.length, 1);
  assert.equal(notices.length, 0);
});

test("when KG Transit cannot open the Board here, the GM is told where the party is", () => {
  const { scene, notices } = world({ api: { board: () => false } });
  assert.equal(boardAtStation({ scene, stationId: "quays", tokenId: "gambits-token", name: "Silver Quays West" }), false);
  assert.match(notices[0], /The Gambits reached Silver Quays West/);
});

test("a player's client never opens the Board", () => {
  const { boards } = world({ gm: false });
  new CityTransit({}).arrived({ scene: "town", tokens: [{ id: "gambits-token" }], destination: { station: "quays" } });
  assert.equal(boards.length, 0);
});

test("settlement travel waits while a KG Transit ride or flight runs the clock", () => {
  world({ api: { drivingClock: () => true } });
  assert.equal(transitDrivingClock(), true);
  world();
  assert.equal(transitDrivingClock(), false);
  // The old check read KG Transit's single activeRide setting, empty while party rides run.
  assert.doesNotMatch(fs.readFileSync(new URL("../scripts/city/transit.mjs", import.meta.url), "utf8"), /kg-transit','activeRide'/);
});

test("both completion paths offer the trains", () => {
  const src = fs.readFileSync(new URL("../scripts/city/transit.mjs", import.meta.url), "utf8");
  assert.equal(src.match(/phase:'complete'[^;]*\);this\.arrived\(ride\);/g)?.length, 2);
});
