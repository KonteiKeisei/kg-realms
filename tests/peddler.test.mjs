import test, {beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {listenForShops, openPinShop, openShop, receivePeddler, shopActions, shopActor, viewAs} from '../scripts/peddler.mjs';
import {PlaceCard} from '../scripts/ui-card.mjs';

// A pin's Peddler shop: the GM opens it for the selected characters' players, else for every
// connected player, each as their own character. Foundry and Peddler are stood in for.
let calls, sent, active, me, docs, users, pcs, hooks, refuse, down, clock;
const VIEW = {getBoundingClientRect: () => ({left: 10, top: 0})};
const settle = () => new Promise((r) => setTimeout(r));
const character = (id, ownership = {}) => ({id, name: id, type: 'character', ownership, get hasPlayerOwner() { return users.some((u) => !u.isGM && this.testUserPermission(u)); }, testUserPermission(u) { return (ownership[u.id] ?? ownership.default ?? 0) >= 3; }});
const user = (id, {pc = null, isGM = false, on = true} = {}) => ({id, name: `${id}!`, isGM, active: on, character: pc, updateSource({character: c}) { this.character = pcs.find((p) => p.id === c) ?? null; }});
const api = {
  getShopConfig: (a) => (a.shop ? {concurrency: a.queue ? 'queue' : 'parallel'} : null),
  openShop: async ({shopUuid}) => { calls.push(['enter', shopUuid, me.character?.id ?? 'NOBODY']); return refuse ? null : {}; },
  openShopSettings: async (a) => { calls.push(['settings', a.uuid]); }
};
const list = (items) => Object.assign([...items], {get: (id) => items.find((i) => i.id === id)});
const select = (...chosen) => { canvas.tokens.controlled = chosen.map((actor) => ({actor})); };
const party = (...members) => ({id: 'party', type: 'group', system: {members: members.map((actor) => ({actor}))}});
const buyers = () => sent.map((m) => m.buyers);
let dot, bo, cy, gm, ann, ben, cat;

beforeEach(() => {
  calls = []; sent = []; hooks = {}; refuse = false; active = true; clock = (clock ?? 0) + 1e6;
  Date.now = () => clock;
  users = [];
  [dot, bo, cy] = pcs = [character('dot', {ann: 3}), character('bo', {ben: 3}), character('cy', {cat: 3})];
  // Ann has a character assigned; Ben and Cat only own theirs; Cat is not connected.
  users = [gm, ann, ben, cat] = [user('gm', {isGM: true}), user('ann', {pc: dot}), user('ben'), user('cat', {on: false})];
  me = gm;
  docs = {'Actor.shop': {documentName: 'Actor', uuid: 'Actor.shop', name: 'Gerta', shop: true}, 'Actor.npc': {documentName: 'Actor', uuid: 'Actor.npc', name: 'Bob'}, 'Compendium.x.Actor.y': {uuid: 'Compendium.x.Actor.y', shop: true}};
  globalThis.window = {addEventListener: (type, fn) => { if (type === 'pointerdown') down = fn; }};
  globalThis.Hooks = {on: (name, fn) => { hooks[name] = fn; }};
  globalThis.fromUuidSync = (u) => docs[u] ?? null;
  globalThis.ui = {notifications: Object.fromEntries(['info', 'warn', 'error'].map((l) => [l, (t) => calls.push([l, t])]))};
  globalThis.canvas = {tokens: {controlled: []}, app: {view: VIEW}};
  globalThis.game = {
    get user() { return me; }, get users() { return list(users); }, get actors() { return list(pcs); },
    modules: {get: (id) => (id === 'peddler' ? {active, api} : null)}, socket: {emit: (_, m) => sent.push(m)}
  };
  listenForShops();
  down({target: VIEW});
  clock += 1e4;
});

test('nothing selected: every connected player, as the character assigned or owned, and the GM gets its settings', async () => {
  assert.equal(openPinShop('Actor.shop', {}), true);
  await settle();
  assert.deepEqual(sent, [{type: 'peddler-open', shop: 'Actor.shop', buyers: {ann: 'dot', ben: 'bo'}}]);
  assert.deepEqual(calls.filter((c) => c[0] !== 'info'), [['settings', 'Actor.shop']]);
});

test('a selected party or character opens it for its players only, as that character', async () => {
  select(party(bo, cy));
  await openShop(docs['Actor.shop']);
  select(dot);
  await openShop(docs['Actor.shop']);
  const eve = character('eve', {ann: 3});
  pcs.push(eve);
  select(eve);
  await openShop(docs['Actor.shop']);
  assert.deepEqual(buyers(), [{ben: 'bo'}, {ann: 'dot'}, {ann: 'eve'}]);
});

test('a selected character whose player is away is not opened for everyone; a selected NPC is no selection', async () => {
  select(cy);
  await openShop(docs['Actor.shop']);
  assert.equal(sent.length, 0);
  assert.deepEqual(calls.at(-1), ['enter', 'Actor.shop', 'cy']);
  hooks['peddler.sessionEnd']();
  select({type: 'npc', hasPlayerOwner: false});
  await openShop(docs['Actor.shop']);
  assert.deepEqual(buyers(), [{ann: 'dot', ben: 'bo'}]);
});

test('the selection Foundry lets go of on the first click of the pair still counts, and not later', async () => {
  select(bo);
  down({target: VIEW});
  select();
  clock += 200;
  down({target: VIEW});
  await openShop(docs['Actor.shop']);
  clock += 5000;
  down({target: VIEW});
  await openShop(docs['Actor.shop']);
  assert.deepEqual(buyers(), [{ben: 'bo'}, {ann: 'dot', ben: 'bo'}]);
});

test('the GM is told when the shop\'s queue lets its players in one at a time', async () => {
  docs['Actor.shop'].queue = true;
  await openShop(docs['Actor.shop']);
  assert.match(calls.find((c) => c[0] === 'info')[1], /one at a time/);
  calls = [];
  select(bo);
  await openShop(docs['Actor.shop']);
  assert.doesNotMatch(calls.find((c) => c[0] === 'info')[1], /one at a time/);
});

test('nobody connected: the GM goes in as a player\'s character, and is themselves again after', async () => {
  ann.active = ben.active = false;
  await openShop(docs['Actor.shop']);
  assert.deepEqual(calls.at(-1), ['enter', 'Actor.shop', 'dot']);
  hooks['peddler.sessionEnd']();
  assert.equal(gm.character, null);
});

test('no shop, a compendium entry, Shift, a player, or no Peddler: the place card as usual', () => {
  for (const uuid of ['Actor.npc', 'Actor.gone', null]) assert.equal(openPinShop(uuid, {}), false);
  assert.equal(shopActor('Compendium.x.Actor.y'), null);
  assert.equal(openPinShop('Actor.shop', {shiftKey: true}), false);
  active = false;
  assert.equal(openPinShop('Actor.shop', {}), false);
  active = true; me = ann;
  assert.equal(openPinShop('Actor.shop', {}), false);
  assert.equal(sent.length, 0);
});

test('a player\'s screen: in as their character with none assigned; only a GM can send it', async () => {
  const m = {type: 'peddler-open', shop: 'Actor.shop', buyers: {ben: 'bo'}};
  me = ben;
  assert.equal(receivePeddler(m, 'ann'), true);
  me = ann;
  receivePeddler(m, 'gm');
  assert.equal(calls.length, 0);
  me = ben;
  receivePeddler(m, 'gm');
  await settle();
  assert.deepEqual(calls, [['enter', 'Actor.shop', 'bo']]);
  assert.equal(receivePeddler({type: 'other'}, 'gm'), false);
  // One process plays every computer here: Ben's leaves nothing behind for the next test's.
  me = gm;
  hooks['peddler.sessionEnd']();
});

test('the GM\'s view as a character is put back when refused or over', async () => {
  gm.character = cy;
  await viewAs(docs['Actor.shop'], bo);
  assert.equal(gm.character, bo);
  hooks['peddler.sessionEnd']();
  assert.equal(gm.character, cy);
  refuse = true;
  await viewAs(docs['Actor.shop'], bo);
  assert.equal(gm.character, cy);
});

test('the menu: selected players or all, view as each character, settings; who is selected is read as it opens', async () => {
  const labels = () => shopActions(docs['Actor.shop']).map((a) => a.label ?? `(${a.title})`);
  assert.deepEqual(labels(), ['Open for all players', '(View the shop as a player)', 'dot', 'bo', 'cy', '(Peddler)', 'Shop settings', "Shop actor's sheet"]);
  select(cy);
  assert.deepEqual(labels().slice(0, 2), ['cy: no player connected', 'Open for all players']);
  select(party(bo));
  const actions = shopActions(docs['Actor.shop']);
  assert.deepEqual(actions.slice(0, 2).map((a) => a.label), ['Open for bo', 'Open for all players']);
  select();
  await actions[0].run();
  await actions[1].run();
  assert.deepEqual(buyers(), [{ben: 'bo'}, {ann: 'dot', ben: 'bo'}]);
});

test('on the realm map a right-click opens the menu; a right-drag, or a pin without a shop, does not', () => {
  let menus = 0;
  const node = () => ({style: {}, setAttribute() {}, addEventListener() {}, remove() {}, contains: () => false, offsetWidth: 0, offsetHeight: 0});
  globalThis.foundry = {utils: {escapeHTML: String}};
  globalThis.document = {createElement: node, body: {append() { menus++; }}, addEventListener() {}, removeEventListener() {}, elementFromPoint: () => VIEW};
  Object.assign(canvas, {stage: {on() {}, off() {}}});
  const opened = [];
  const places = {shop: {id: 'shop', actor: 'Actor.shop'}, inn: {id: 'inn', actor: 'Actor.npc'}};
  const card = new PlaceCard({getPlace: (id) => places[id], openCard: (id) => opened.push(id), isBlocked: () => false});
  let over = 'shop';
  card.attach({placeAt: () => over, options: {}});
  const press = (button, to = 100) => {
    const at = (x) => ({button, global: {x, y: 5}, target: null, nativeEvent: {target: VIEW}, getLocalPosition: () => ({})});
    card.onDown(at(100)); card.onUp(at(to));
  };
  press(2); assert.equal(menus, 1);
  press(2, 160); assert.equal(menus, 1);
  over = 'inn'; press(2); assert.equal(menus, 1);
  press(0); press(0); assert.deepEqual(opened, ['inn']);
});
