import {test, beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {openPinShop, shopActor, scenePlayers, receivePeddler} from '../scripts/peddler.mjs';

// A GM double-click on a pin whose linked actor is a Peddler shop opens the shop for every player
// on the pin's scene (their own tokens, or members of a party token there), each on their screen.
let opened, settings, sent, active, me, docs, users, actors;
const shop = {documentName: 'Actor', uuid: 'Actor.shop', name: 'Gerta', shop: true};
const npc = {documentName: 'Actor', id: 'npc', uuid: 'Actor.npc', name: 'Bob', testUserPermission: () => false};
const api = {
  getShopConfig: (a) => (a.shop ? {enabled: true} : null),
  openShop: async (o) => { opened.push(o); return {}; },
  openShopSettings: (a) => settings.push(a.uuid)
};
const pc = (id, owner) => ({id, type: 'character', testUserPermission: (u, level) => level === 'OWNER' && u.id === owner});
const user = (id, extra = {}) => ({id, name: id, active: true, isGM: false, ...extra});
const scene = (...tokens) => ({tokens: tokens.map((actor) => ({actor}))});

beforeEach(() => {
  opened = []; settings = []; sent = []; active = true;
  actors = {ana: pc('ana', 'u1'), bo: pc('bo', 'u2'), cy: pc('cy', 'u3')};
  users = [user('gm', {isGM: true}), user('u1'), user('u2'), user('u3'), user('u4', {active: false})];
  me = users[0];
  docs = {'Actor.shop': shop, 'Actor.npc': npc, 'Compendium.x.Actor.y': {uuid: 'Compendium.x.Actor.y', name: 'Index'}};
  globalThis.game = {
    modules: {get: (id) => (id === 'peddler' ? {active, api} : null)},
    get user() { return me; }, users: Object.assign(users, {get: (id) => users.find((u) => u.id === id)}),
    actors: {get: (id) => actors[id]}, socket: {emit: (...a) => sent.push(a)}
  };
  globalThis.fromUuidSync = (u) => docs[u] ?? null;
  globalThis.ui = {notifications: {error() {}, warn() {}, info() {}}};
});

test('players with tokens on the scene get the shop; the GM gets its settings', () => {
  assert.equal(openPinShop('Actor.shop', {}, scene(actors.ana, actors.bo, npc)), true);
  assert.deepEqual(sent, [['module.kg-realms', {type: 'peddler-open', shop: 'Actor.shop', users: ['u1', 'u2']}]]);
  assert.deepEqual(settings, ['Actor.shop']);
  assert.equal(opened.length, 0);
});

test('a party token stands for its members', () => {
  const party = {id: 'party', type: 'group', system: {members: [{actor: actors.ana}, {actor: 'Actor.cy'}]}};
  assert.deepEqual(scenePlayers(scene(party)).map((u) => u.id), ['u1', 'u3']);
});

test('inactive players and GMs are left out; an assigned character counts', () => {
  users[4].character = actors.bo;
  const s = scene(actors.bo);
  actors.bo.testUserPermission = () => false;
  assert.deepEqual(scenePlayers(s).map((u) => u.id), []);
  users[4].active = true;
  assert.deepEqual(scenePlayers(s).map((u) => u.id), ['u4']);
});

test('no players on the scene: handled, nothing sent', () => {
  assert.equal(openPinShop('Actor.shop', {}, scene(npc)), true);
  assert.equal(sent.length, 0);
});

test('an actor that is not a shop, or no actor, opens the place card', () => {
  const s = scene(actors.ana);
  assert.equal(openPinShop('Actor.npc', {}, s), false);
  assert.equal(openPinShop(null, {}, s), false);
  assert.equal(openPinShop('Actor.gone', {}, s), false);
  assert.equal(sent.length, 0);
});

test('players, Shift+double-click, compendium entries and no Peddler keep the place card', () => {
  const s = scene(actors.ana);
  assert.equal(openPinShop('Actor.shop', {shiftKey: true}, s), false);
  assert.equal(shopActor('Compendium.x.Actor.y'), null);
  active = false;
  assert.equal(openPinShop('Actor.shop', {}, s), false);
  active = true; me = users[1];
  assert.equal(openPinShop('Actor.shop', {}, s), false);
  assert.equal(sent.length, 0);
});

test('a player opens the shop only when a GM sent it to them', () => {
  me = users[1];
  const m = {type: 'peddler-open', shop: 'Actor.shop', users: ['u1']};
  assert.equal(receivePeddler(m, 'u2'), true);
  assert.equal(opened.length, 0);
  assert.equal(receivePeddler({...m, users: ['u2']}, 'gm'), true);
  assert.equal(opened.length, 0);
  assert.equal(receivePeddler(m, 'gm'), true);
  assert.deepEqual(opened, [{shopUuid: 'Actor.shop'}]);
  assert.equal(receivePeddler({type: 'other'}, 'gm'), false);
});
