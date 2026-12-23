// Tests for tools/ue5-greybox.mjs (UE5 greybox export). Uses a synthetic decoded-GEO fixture, so
// these run without the baked data in data/brussels-build/.
import assert from 'node:assert/strict';
import test from 'node:test';
import { toWorld, LANDMARK_ANCHORS } from '../js/geo-frame.js';
import {
  UE5_AREAS, UE5_SCENE_FORMAT, areaBounds, worldToUe, worldYawToUe, pairs, orientedBox,
  extractArea, buildScene
} from '../tools/ue5-greybox.mjs';

const KINDS = ['house', 'terrace', 'flats', 'office', 'retail', 'civic', 'church'];
const close = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

// Decoded-GEO shape (js/brx-geodata.js decodeGeo). World frame: Grand-Place anchor = (0, 0),
// so the grandPlace area (radius 180) covers [-180, 180] on both axes.
function fixtureGeo() {
  return {
    source: 'Map data © OpenStreetMap contributors (ODbL)',
    names: ['Town Hall', 'Far away'],
    buildings: {
      count: 3,
      ringStart: new Uint32Array([0, 4, 8, 12]),
      xz: new Float32Array([
        -10, -5, 10, -5, 10, 5, -10, 5,       // b0: 20x10 m centred on the Grand-Place
        495, 495, 505, 495, 505, 505, 495, 505, // b1: far outside the area
        95, -5, 105, -5, 105, 5, 95, 5          // b2: 10x10 m at (100, 0), inside
      ]),
      height: Float32Array.from([12, 8, 6]),
      minHeight: Float32Array.from([0, 0, 0]),
      kind: new Uint8Array([0, 1, 6]),
      material: new Uint8Array(3),
      roof: new Uint8Array(3),
      colour: new Uint32Array(3),
      nameIdx: new Int32Array([0, 1, -1]),
      landmark: new Uint8Array([1, 0, 0])
    },
    roads: [
      { name: 'Rue test', kind: 'residential', w: 8, bridge: 0, tunnel: 0, pts: new Float32Array([-300, 0, 300, 0]) },
      { name: 'Far road', kind: 'residential', w: 6, bridge: 0, tunnel: 0, pts: new Float32Array([400, 400, 500, 500]) }
    ],
    parks: [
      { kind: 'park', name: 'Test park', pts: new Float32Array([-50, 50, 50, 50, 50, 150, -50, 150]), holes: [] },
      { kind: 'garden', name: 'Edge park', pts: new Float32Array([100, 100, 300, 100, 300, 300, 100, 300]), holes: [] }
    ],
    plazas: [
      { name: 'Grand-Place', pts: new Float32Array([-40, -20, 40, -20, 40, 20, -40, 20]) }
    ],
    water: []
  };
}

test('areas are defined around their landmark anchors', () => {
  const gp = areaBounds('grandPlace');
  assert.equal(gp.center.x, 0);
  assert.equal(gp.center.z, 0);
  assert.equal(gp.radius, UE5_AREAS.grandPlace.radius);
  assert.deepEqual(gp.bounds, { minX: -180, maxX: 180, minZ: -180, maxZ: 180 });

  const c = areaBounds('cinquantenaire');
  const expected = toWorld(LANDMARK_ANCHORS.cinquantenaire.lat, LANDMARK_ANCHORS.cinquantenaire.lon);
  assert.ok(close(c.center.x, expected.x) && close(c.center.z, expected.z));
  assert.ok(c.center.x > 2000, 'Cinquantenaire is east of the Grand-Place');
  assert.throws(() => areaBounds('atomium'), /unknown UE5 area/);
});

test('worldToUe converts to Unreal cm with Y flipped (south -> -Y)', () => {
  assert.deepEqual(worldToUe(10, 20, 5), [1000, -2000, 500]);
  assert.deepEqual(worldToUe(10, 20, 5, { x: 10, z: 20 }), [0, 0, 500]);
  assert.deepEqual(worldToUe(0, 0, 0), [0, 0, 0]);
});

test('worldYawToUe negates the yaw (world z-south vs UE y-north)', () => {
  assert.equal(worldYawToUe(0), 0);
  assert.ok(close(worldYawToUe(Math.PI / 2), -90, 1e-9));   // due south -> UE -Y
  assert.ok(close(worldYawToUe(-Math.PI / 2), 90, 1e-9));   // due north -> UE +Y
  assert.ok(close(worldYawToUe(Math.PI), -180, 1e-9));
});

test('pairs decodes flat point arrays', () => {
  assert.deepEqual(pairs(new Float32Array([1, 2, 3, 4])), [[1, 2], [3, 4]]);
  assert.deepEqual(pairs([]), []);
});

test('orientedBox recovers an axis-aligned rectangle (axes may swap)', () => {
  const box = orientedBox([[0, 0], [4, 0], [4, 2], [0, 2]]);
  assert.ok(close(box.cx, 2) && close(box.cz, 1));
  assert.ok(close(Math.max(box.halfX, box.halfZ), 2) && close(Math.min(box.halfX, box.halfZ), 1));
  const yawDeg = ((box.yaw * 180 / Math.PI) % 90 + 90) % 90;
  assert.ok(close(yawDeg, 0) || close(yawDeg, 90), `yaw ${yawDeg}`);
});

test('orientedBox recovers a rotated rectangle', () => {
  const angle = Math.PI / 6; // 30 deg
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const rotate = (x, z) => [2 + x * cos - z * sin, 1 + x * sin + z * cos];
  const ring = [rotate(2, 1), rotate(-2, 1), rotate(-2, -1), rotate(2, -1)];
  const box = orientedBox(ring);
  assert.ok(close(box.cx, 2, 1e-9) && close(box.cz, 1, 1e-9));
  assert.ok(close(Math.max(box.halfX, box.halfZ), 2, 1e-9) && close(Math.min(box.halfX, box.halfZ), 1, 1e-9));
  const yawDeg = ((box.yaw * 180 / Math.PI) % 90 + 90) % 90;
  assert.ok(close(yawDeg, 30, 1e-6), `yaw ${yawDeg}`);
});

test('extractArea filters buildings by centroid and clips lines and polygons', () => {
  const geo = fixtureGeo();
  const { buildings, roads, parks, plazas, water } = extractArea(geo, 'grandPlace', { buildingKinds: KINDS });

  assert.equal(buildings.length, 2);
  assert.equal(buildings[0].name, 'Town Hall');
  assert.equal(buildings[0].kind, 'house');
  assert.equal(buildings[0].landmark, true);
  assert.equal(buildings[1].name, '');
  assert.equal(buildings[1].kind, 'church');
  assert.equal(buildings[1].landmark, false);

  assert.equal(roads.length, 1);
  assert.equal(roads[0].name, 'Rue test');
  assert.equal(roads[0].width, 8);
  assert.equal(roads[0].lines.length, 1);
  const line = roads[0].lines[0];
  assert.ok(close(line[0][0], -180) && close(line[0][1], 0));
  assert.ok(close(line[line.length - 1][0], 180) && close(line[line.length - 1][1], 0));

  assert.equal(parks.length, 2);
  assert.equal(parks[0].ring.length, 4, 'fully inside park is untouched');
  for (const p of parks[1].ring) {
    assert.ok(p[0] >= -180 - 1e-9 && p[0] <= 180 + 1e-9 && p[1] >= -180 - 1e-9 && p[1] <= 180 + 1e-9,
      'clipped park stays in bounds');
  }
  assert.equal(plazas.length, 1);
  assert.equal(water.length, 0);
});

test('buildScene emits a centred, attributed UE5 scene document', () => {
  const scene = buildScene(fixtureGeo(), 'grandPlace', { buildingKinds: KINDS });
  assert.equal(scene.format, UE5_SCENE_FORMAT);
  assert.equal(scene.version, 1);
  assert.match(scene.source, /OpenStreetMap contributors \(ODbL\)/);
  assert.deepEqual(scene.playerStart.position, [0, 0, 100]);
  assert.deepEqual(scene.area.centerWorld, { x: 0, z: 0 });
  assert.deepEqual(scene.counts, { buildings: 2, roads: 1, parks: 2, plazas: 1, water: 0 });

  const townHall = scene.buildings[0];
  assert.deepEqual(townHall.box.position, [0, 0, 600], 'centre of a 12 m building at the area origin');
  assert.deepEqual(townHall.box.extents.slice().sort((a, b) => a - b), [1000, 1200, 2000]);
  assert.ok(townHall.footprint.some((p) => p[0] === -1000 && p[1] === 500), 'footprint in UE cm, Y flipped');
  assert.equal(townHall.footprint.length, 4);

  const side = scene.buildings[1];
  assert.equal(side.box.position[0], 10000, 'world x=100 m -> UE X=10000 cm relative to the area centre');
  assert.equal(side.box.position[1], 0);
  assert.equal(side.box.extents[2], 600);

  assert.equal(scene.roads[0].width, 800);
  const line = scene.roads[0].lines[0];
  assert.deepEqual(line[0], [-18000, 0]);
  assert.deepEqual(line[line.length - 1], [18000, 0]);

  assert.equal(scene.parks[0].box.extents[2], 2, 'flat areas are 2 cm slabs');
});

test('buildScene is deterministic and other areas export empty cleanly', () => {
  const geo = fixtureGeo();
  const a = JSON.stringify(buildScene(geo, 'grandPlace', { buildingKinds: KINDS }));
  const b = JSON.stringify(buildScene(geo, 'grandPlace', { buildingKinds: KINDS }));
  assert.equal(a, b);

  const c = buildScene(geo, 'cinquantenaire', { buildingKinds: KINDS });
  assert.equal(c.counts.buildings, 0);
  assert.ok(c.area.centerWorld.x > 2000);
  assert.deepEqual(c.playerStart.position, [0, 0, 100]);
  assert.throws(() => buildScene(geo, 'nope'), /unknown UE5 area/);
});
