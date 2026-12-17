import { test } from "node:test";
import assert from "node:assert/strict";
import { CityHud } from "../scripts/city/hud.mjs";

// Set off clears the players' asks for the destination place. A trip to a spot on the map has no
// place: that must not fail on users who have no ask (0.99.32).
const user = (ask) => {
  const u = { ask, cleared: false, getFlag: () => u.ask, unsetFlag: async () => { u.cleared = true; u.ask = undefined; } };
  return u;
};
const setup = (users) => {
  globalThis.game = { user: { isGM: true }, users };
  globalThis.canvas = { scene: { id: "town" } };
};

test("a trip to a blank spot clears nothing and does not fail", async () => {
  const none = user(undefined), asked = user({ note: "inn", scene: "town" });
  setup([none, asked]);
  await CityHud.prototype.clearAsks.call({}, undefined);
  assert.equal(asked.cleared, false);
});

test("a trip to a place clears only that place's asks on this scene", async () => {
  const none = user(undefined), inn = user({ note: "inn", scene: "town" }), elsewhere = user({ note: "inn", scene: "other" }), gate = user({ note: "gate", scene: "town" });
  setup([none, inn, elsewhere, gate]);
  await CityHud.prototype.clearAsks.call({}, "inn");
  assert.deepEqual([none.cleared, inn.cleared, elsewhere.cleared, gate.cleared], [false, true, false, false]);
});

test("players clear nothing", async () => {
  const inn = user({ note: "inn", scene: "town" });
  setup([inn]);
  game.user.isGM = false;
  await CityHud.prototype.clearAsks.call({}, "inn");
  assert.equal(inn.cleared, false);
});
