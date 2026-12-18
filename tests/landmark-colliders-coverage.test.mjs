import test from 'node:test';
import assert from 'node:assert/strict';
import { createBrusselsLandmarkColliders, BRUSSELS_LANDMARK_COLLIDER_LAYOUT } from '../js/brussels-colliders.js';

// All landmarks that are rendered must also have collider layouts.
// Missing layouts mean players can walk through buildings.
const ALL_LANDMARK_IDS = [
  'grandPlace',
  'mannekenPis',
  'montDesArts',
  'royalPalace',
  'palaceSurroundings',
  'cathedral',
  'palaisDeJustice',
  'cinquantenaire',
  'cinquantenaireSurroundings',
  'schumanQuarter',
  'europeanParliament',
  'koekelbergBasilica',
  'bourse',
  'bourseSurroundings',
  'gareDuNord',
  'gareDuNordSurroundings',
];

test('every landmark has a collider layout', () => {
  for (const id of ALL_LANDMARK_IDS) {
    assert.ok(
      id in BRUSSELS_LANDMARK_COLLIDER_LAYOUT,
      `Landmark '${id}' is missing from BRUSSELS_LANDMARK_COLLIDER_LAYOUT — players can walk through it`,
    );
  }
});

test('every landmark produces at least one collider', () => {
  for (const id of ALL_LANDMARK_IDS) {
    const colliders = createBrusselsLandmarkColliders(id, { x: 0, z: 0 }, 0, 0);
    assert.ok(
      colliders.length > 0,
      `Landmark '${id}' produces 0 colliders — players can walk through it`,
    );
  }
});

test('all colliders have valid AABB bounds', () => {
  for (const id of ALL_LANDMARK_IDS) {
    const colliders = createBrusselsLandmarkColliders(id, { x: 100, z: 200 }, 0.5, 10);
    for (const c of colliders) {
      assert.ok(Number.isFinite(c.minX), `${id}: minX is not finite`);
      assert.ok(Number.isFinite(c.maxX), `${id}: maxX is not finite`);
      assert.ok(Number.isFinite(c.minZ), `${id}: minZ is not finite`);
      assert.ok(Number.isFinite(c.maxZ), `${id}: maxZ is not finite`);
      assert.ok(Number.isFinite(c.maxY), `${id}: maxY is not finite`);
      assert.ok(c.maxX > c.minX, `${id}: maxX <= minX`);
      assert.ok(c.maxZ > c.minZ, `${id}: maxZ <= minZ`);
      assert.ok(c.maxY > 0, `${id}: maxY <= 0`);
    }
  }
});

test('all colliders have valid OBB data', () => {
  for (const id of ALL_LANDMARK_IDS) {
    const colliders = createBrusselsLandmarkColliders(id, { x: 0, z: 0 }, 0.3, 0);
    for (const c of colliders) {
      assert.ok(c.obb, `${id}: missing obb`);
      assert.ok(Number.isFinite(c.obb.cx), `${id}: obb.cx is not finite`);
      assert.ok(Number.isFinite(c.obb.cz), `${id}: obb.cz is not finite`);
      assert.ok(Number.isFinite(c.obb.hx) && c.obb.hx > 0, `${id}: obb.hx invalid`);
      assert.ok(Number.isFinite(c.obb.hz) && c.obb.hz > 0, `${id}: obb.hz invalid`);
      assert.ok(Number.isFinite(c.obb.cs), `${id}: obb.cs is not finite`);
      assert.ok(Number.isFinite(c.obb.sn), `${id}: obb.sn is not finite`);
    }
  }
});

test('grandPlace colliders cover the Town Hall and Broodhuis', () => {
  const colliders = createBrusselsLandmarkColliders('grandPlace', { x: 0, z: 0 }, 0, 0);
  // Town Hall tower should be one of the tallest colliders
  const maxHeight = Math.max(...colliders.map(c => c.maxY));
  assert.ok(maxHeight >= 90, `Grand-Place tallest collider is ${maxHeight}m, expected >=90m (Town Hall tower)`);
  // Should have colliders on all four sides of the square
  assert.ok(colliders.length >= 20, `Grand-Place has only ${colliders.length} colliders, expected >=20`);
});

test('royalPalace colliders cover the main facade and dome', () => {
  const colliders = createBrusselsLandmarkColliders('royalPalace', { x: 0, z: 0 }, Math.PI, 0);
  const maxHeight = Math.max(...colliders.map(c => c.maxY));
  assert.ok(maxHeight >= 40, `Royal Palace tallest collider is ${maxHeight}m, expected >=40m (dome)`);
  assert.ok(colliders.length >= 8, `Royal Palace has only ${colliders.length} colliders, expected >=8`);
});

test('collider count is reasonable (not too few, not too many)', () => {
  let total = 0;
  for (const id of ALL_LANDMARK_IDS) {
    total += createBrusselsLandmarkColliders(id, { x: 0, z: 0 }, 0, 0).length;
  }
  assert.ok(total >= 100, `Only ${total} total landmark colliders, expected >=100`);
  assert.ok(total <= 500, `${total} total landmark colliders, expected <=500`);
});
