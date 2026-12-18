import {test} from 'node:test';
import assert from 'node:assert/strict';
import {iconAtScale} from '../scripts/local-maps.mjs';

// The marker is drawn at the icon's centre; that centre must stay the note's position (0, 0 in the
// note) through every resize, or the marker leaves Foundry's hover and click area (0.99.31).
function resize(icon, size, ks) {
  const centres = [];
  for (const k of ks) { const p = iconAtScale(icon, size, k); centres.push([p.cx, p.cy]); icon.scale = {x: k, y: k}; icon.x = p.x; icon.y = p.y; }
  return centres;
}

test('v13 icon, placed by its corner at minus half its size, stays centred on the note', () => {
  const icon = {x: -32, y: -32, scale: {x: 1, y: 1}, pivot: {x: 0, y: 0}};
  for (const c of resize(icon, 64, [0.5, 2, 1.25, 0.8])) assert.deepEqual(c, [0, 0]);
  assert.equal(icon.x, -32 * 0.8);
});

test('v13 icon without a pivot field behaves as before', () => {
  const icon = {x: -24, y: -24, scale: {x: 1, y: 1}};
  for (const c of resize(icon, 48, [1.5, 0.75])) assert.deepEqual(c, [0, 0]);
});

test('v14 icon that drifted off the note comes back to its centre (0.99.36)', () => {
  const icon = {x: -100.85, y: -100.85, scale: {x: 1, y: 1}, pivot: {x: 32, y: 32}};
  for (const c of resize(icon, 64, [1, 0.8])) assert.deepEqual(c, [0, 0]);
  assert.deepEqual([icon.x, icon.y], [0, 0]);
});

test('v13 icon that drifted off the note comes back to its centre', () => {
  const icon = {x: 40, y: -90, scale: {x: 1, y: 1}, pivot: {x: 0, y: 0}};
  resize(icon, 64, [1]);
  assert.deepEqual([icon.x, icon.y], [-32, -32]);
});

test('v14 icon, centred by a pivot of half its size, stays centred on the note', () => {
  const icon = {x: 0, y: 0, scale: {x: 1, y: 1}, pivot: {x: 32, y: 32}};
  for (const c of resize(icon, 64, [0.5, 2, 1.25, 0.8])) assert.deepEqual(c, [0, 0]);
  assert.deepEqual([icon.x, icon.y], [0, 0]);
});
