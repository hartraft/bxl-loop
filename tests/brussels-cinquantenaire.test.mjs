import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import testCase from 'node:test';
import { BRUSSELS_LANDMARK_ANCHORS, brusselsToWorld } from '../js/brussels-frame.js';
import { BRUSSELS_LANDMARK_COLLIDER_LAYOUT, createBrusselsLandmarkColliders } from '../js/brussels-colliders.js';

const source = readFileSync(new URL('../js/brussels-landmarks.js', import.meta.url), 'utf8');
const start = source.indexOf("addLandmark('cinquantenaire'");
const mid = source.indexOf("addLandmark('cinquantenaireSurroundings'", start);
const end = source.indexOf("addLandmark('europeanParliament'", mid);
assert.ok(start >= 0 && mid > start && end > mid, 'Cinquantenaire landmark builders must exist');
const cinquantenaire = source.slice(start, mid);
const surroundings = source.slice(mid, end);

function localCollider(collider, anchor, yaw) {
  const dx = collider.obb.cx - anchor.x;
  const dz = collider.obb.cz - anchor.z;
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  return { x: dx * cos - dz * sin, z: dx * sin + dz * cos, hx: collider.obb.hx, hz: collider.obb.hz };
}
function overlapsRect(c, rect) {
  const epsilon = 1e-6;
  return Math.abs(c.x - rect.x) < c.hx + rect.hx - epsilon &&
    Math.abs(c.z - rect.z) < c.hz + rect.hz - epsilon;
}

testCase('round 1: the Cinquantenaire frame is the arcade anchor, rotated PI/2 so local +Z is east', () => {
  const a = BRUSSELS_LANDMARK_ANCHORS.cinquantenaire;
  assert.ok(Math.abs(a.lat - 50.84105) < 1e-6 && Math.abs(a.lon - 4.39248) < 1e-6, 'anchor = arcade centre (OSM Cinquantenaire arcade)');
  assert.ok(BRUSSELS_LANDMARK_ANCHORS.cinquantenaireSurroundings.lat === a.lat &&
    BRUSSELS_LANDMARK_ANCHORS.cinquantenaireSurroundings.lon === a.lon,
    'surroundings share the arcade anchor like bourseSurroundings shares bourse');
  assert.match(source, /if \(id === 'cinquantenaire' \|\| id === 'cinquantenaireSurroundings'\) root\.rotation\.y = Math\.PI \/ 2/);
  const p = brusselsToWorld(a.lat, a.lon);
  assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z));
});

testCase('round 1: arcade colliders cover the piers, halls and wings but keep the central bay open', () => {
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaire;
  assert.ok(layout.length >= 8, 'piers + halls + wings registered');
  const anchor = brusselsToWorld(BRUSSELS_LANDMARK_ANCHORS.cinquantenaire.lat, BRUSSELS_LANDMARK_ANCHORS.cinquantenaire.lon);
  const colliders = createBrusselsLandmarkColliders('cinquantenaire', anchor, Math.PI / 2, 0);
  assert.equal(colliders.length, layout.length);
  // The avenue de Tervueren axis passes through the central arch bay: keep it open.
  const centralBay = { x: 0, z: 0, hx: 6.0, hz: 4.0 };
  for (const collider of colliders) {
    assert.equal(overlapsRect(localCollider(collider, anchor, Math.PI / 2), centralBay), false,
      'no solid collider may cover the central arch bay (avenue de Tervueren axis)');
  }
  for (const name of ['arcade west outer pier', 'arcade east inner pier', 'north Bordiau hall', 'south museum pavilion', 'north museum wing', 'south museum wing']) {
    assert.ok(layout.some(c => c.name === name), `layout must include ${name}`);
  }
});

testCase('round 1: surroundings builder exists and shares the arcade frame', () => {
  assert.match(surroundings, /addLandmark\('cinquantenaireSurroundings'/);
  assert.ok(Array.isArray(BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings));
  assert.match(cinquantenaire, /arch\.name = 'Cinquantenaire monumental triple triumphal arch'/);
});
