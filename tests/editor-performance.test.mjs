import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EditorFrame} from '../scripts/editor-frame.mjs';
import {TravelHud} from '../scripts/ui-hud.mjs';
import {gmGame, testScene} from './helpers/journey.mjs';

test('pointer previews coalesce to one frame, flush the final state, and cancel on close',()=>{
  const callbacks=new Map();let serial=0,draws=0,latest=0,painted;
  const frame=new EditorFrame(()=>{draws++;painted=latest;},fn=>{callbacks.set(++serial,fn);return serial;},id=>callbacks.delete(id));
  for(let i=1;i<=200;i++){latest=i;frame.schedule();}
  assert.equal(callbacks.size,1);callbacks.values().next().value();callbacks.clear();
  assert.equal(draws,1);assert.equal(painted,200);
  latest=201;frame.schedule();frame.flush();assert.equal(callbacks.size,0);assert.equal(painted,201);
  frame.schedule();frame.clear();assert.equal(callbacks.size,0);assert.equal(draws,2);
  frame.flush();assert.equal(draws,2,'release does not redraw an already-current preview');
});

test('hidden editor refreshes preserve the current journey and skip expensive planning',async()=>{
  gmGame();const scene=testScene({waypoints:[]});globalThis.canvas={scene};
  const hud=new TravelHud({getTerrain:()=>{throw Error('Rebuilt the sea during an edit');},getRoutes:()=>{throw Error('Rebuilt the graph during an edit');}});
  hud.el={};hud.suspended=true;hud.result={savedPlan:true};const previous=hud.result;
  for(let i=0;i<20;i++)await hud.refresh();
  assert.equal(hud.result,previous);assert.equal(hud.refreshPending,true);
});

test('leaving the editor consumes all deferred planning requests once',async()=>{
  gmGame();globalThis.canvas={scene:testScene({})};
  const hud=new TravelHud({});hud.render=()=>{};hud.suspended=true;hud.refreshPending=true;let refreshes=0;
  hud.refresh=async()=>{refreshes++;hud.refreshPending=false;};
  await hud.suspend(false);await hud.suspend(false);assert.equal(refreshes,1);
});

test('a clock tick or explicit sync forces fresh planning even while the editor is open',async()=>{
  gmGame();globalThis.canvas={scene:testScene({})};const hud=new TravelHud({});hud.suspended=true;hud.refreshPending=true;
  let options;hud.refresh=async opts=>{options=opts;hud.refreshPending=false;};
  await hud.tick();assert.deepEqual(options,{force:true});
});

function routeEditor() {
  gmGame();
  globalThis.foundry = { utils: { deepClone: structuredClone } };
  globalThis.document = { removeEventListener() {} };
  globalThis.ui = { notifications: { info() {}, warn() {} } };
  const start = { lon: 0, lat: 0, name: 'Start' };
  const waypoints = [
    { lon: 50, lat: 0, name: 'First stop', stop: true },
    { lon: 100, lat: 0, name: 'Bend' },
    { lon: 150, lat: 0, name: 'Destination' }
  ];
  const scene = testScene({ waypoints, encounters: [{ id: 'enc', lon: 65, lat: 12, name: 'Encounter' }] });
  globalThis.canvas = {
    scene, app: { view: { getBoundingClientRect: () => ({ left: 0, top: 0 }) } },
    stage: { worldTransform: { applyInverse: p => p } }
  };
  const overlays = [], journeys = [], frames = new Map();
  let frame = 0, snapReads = 0, plans = 0;
  const layer = {
    toScreen: (...at) => at, fromScreen: (...at) => at,
    setJourney: (path, marks) => journeys.push({ path, marks }),
    setJourneyMarks: (marks, preview = []) => overlays.push({ marks, preview })
  };
  const roads = { features: [] };
  const hud = new TravelHud({
    getLayer: () => layer, getPlaces: () => [], getEncounters: () => [],
    getRoutes: () => { snapReads++; return roads; },
    getTerrain: async () => { plans++; return null; }
  });
  hud.mode = 'route';
  hud.el = {};
  hud.toSource = hud.toLonLat = (...p) => p;
  hud.stops = () => [start, ...hud.state.waypoints];
  hud.placeName = () => 'Near town';
  hud.speed = () => ({ feet: 30 });
  hud.favoredTerrains = () => [];
  hud.render = () => {};
  hud.camps = [0.5];
  hud.result = {
    track: [[0, 0], [25, 0], [50, 0], [100, 0], [150, 0]].map((at, i) => ({ at, hour: i / 2, leg: Math.max(0, i - 2) })),
    legs: [{}, {}, {}], legEnds: [1, 1.5, 2]
  };
  hud.routePreview.request = fn => { frames.set(++frame, fn); return frame; };
  hud.routePreview.cancel = id => frames.delete(id);
  hud.draw();
  return { hud, scene, waypoints, overlays, journeys, frames, plans: () => plans, snapReads: () => snapReads };
}

const pointer = (clientX, clientY) => ({ button: 0, pointerId: 1, clientX, clientY, preventDefault() {}, stopImmediatePropagation() {} });

test('route dragging retains the line and marker types, coalesces moves, and snaps on drop', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { hud, scene, overlays, journeys, frames, plans, snapReads } = routeEditor();
  const update = scene.update;
  scene.update = async patch => { await update(patch); await hud.refresh({ sceneUpdate: true }); };
  await hud.handlers.pointerdown(pointer(50, 0));
  const beforeMove = overlays.length;
  for (let y = 1; y <= 35; y++) hud.handlers.pointermove(pointer(60, y));
  assert.equal(frames.size, 1);
  assert.equal(overlays.length, beforeMove);
  assert.equal(snapReads(), 0);
  const draw = frames.values().next().value;
  frames.clear();
  draw();
  assert.equal(journeys.length, 1);
  assert.ok(journeys[0].path);
  assert.deepEqual(overlays.at(-1).preview, [[[0, 0], [60, 35], [100, 0]]]);
  assert.deepEqual(overlays.at(-1).marks.map(m => m.kind), ['camp', 'stop', 'via', 'stop', 'encounter', 'here']);
  assert.deepEqual(overlays.at(-1).marks.flatMap(m => m.label ?? []), ['1', '2']);

  hud.handlers.pointermove(pointer(61, 36));
  await hud.handlers.pointerup(pointer(62, 37));
  assert.equal(frames.size, 0);
  assert.equal(snapReads(), 1);
  assert.equal(plans(), 0);
  assert.equal(journeys.length, 1, 'committing a draft point leaves the last route line alone');
  assert.deepEqual([hud.state.waypoints[0].lon, hud.state.waypoints[0].lat], [62, 37]);
  assert.equal(scene.writes.length, 0);
  await hud.stopEditing();
  assert.equal(plans(), 1);
  assert.equal(scene.writes.length, 1);
  assert.equal(scene.getFlag().waypoints[0].lat, 37);
  t.mock.timers.tick(400);
  assert.equal(plans(), 1);
});

test('adding and pulling a route point are one undo step and one idle calculation for a burst', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { hud, scene, waypoints, plans } = routeEditor();
  await hud.handlers.pointerdown(pointer(25, 0));
  assert.equal(hud.state.waypoints.length, 4);
  hud.handlers.pointermove(pointer(25, 20));
  t.mock.timers.tick(1000);
  assert.equal(plans(), 0, 'the new point can be held without a solve');
  await hud.handlers.pointerup(pointer(25, 20));
  assert.equal(hud.history.length, 1);
  await hud.undo();
  assert.deepEqual(hud.state.waypoints, waypoints);

  const end = { ...waypoints.at(-1), lat: 10 };
  await hud.save({ waypoints: [...waypoints.slice(0, -1), end] });
  t.mock.timers.tick(399);
  assert.equal(plans(), 0);
  t.mock.timers.tick(1);
  await hud.routeRefresh.work;
  assert.equal(plans(), 1);
  assert.equal(hud.routePlanDirty, false);
  assert.equal(scene.writes.length, 0);
  await hud.stopEditing();
  assert.equal(plans(), 1, 'a current calculation is reused on Finish');
  assert.equal(scene.getFlag().waypoints.at(-1).lat, 10);
});

test('a draft pin protects the travelled prefix across multiple edits before a replan', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { hud, scene, waypoints } = routeEditor();
  scene.getFlag().trip = { departed: 1 };
  hud.progress = () => ({ status: 'moving', hour: 0.5 });
  const moved = { ...waypoints[0], lat: 10 };
  await hud.save({ waypoints: [moved, ...waypoints.slice(1)] });
  const pin = hud.state.waypoints[0];
  assert.equal(pin.pinned, true);
  const movedAgain = { ...moved, lat: 20 };
  await hud.save({ waypoints: [pin, movedAgain, ...waypoints.slice(1)] });
  assert.deepEqual(hud.state.waypoints, [pin, movedAgain, ...waypoints.slice(1)]);
  await hud.save({ waypoints: [movedAgain, ...waypoints.slice(1)] });
  assert.equal(hud.state.waypoints[0], pin);
});

test('a slow calculation cannot replace a newer draft when finishing', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { hud, scene, waypoints } = routeEditor();
  let resumeOlderPlan;
  const olderTerrain = new Promise(resolve => { resumeOlderPlan = resolve; });
  hud.getTerrain = () => olderTerrain;
  await hud.save({ waypoints: [...waypoints.slice(0, -1), { ...waypoints.at(-1), lat: 10 }] });
  t.mock.timers.tick(400);
  const older = hud.routeRefresh.work;

  await hud.save({ waypoints: [...waypoints.slice(0, -1), { ...waypoints.at(-1), lat: 20 }] });
  hud.getTerrain = async () => null;
  await hud.stopEditing();
  resumeOlderPlan(null);
  await older;
  assert.deepEqual(hud.result.track.at(-1).at, [150, 20]);
  assert.equal(scene.getFlag().waypoints.at(-1).lat, 20);
  assert.equal(scene.writes.length, 1);
});
