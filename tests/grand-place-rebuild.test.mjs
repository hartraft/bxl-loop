import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const THREE = await import(pathToFileURL(path.join(ROOT, 'vendor/three/build/three.webgpu.js')).href);
const { loadModule } = require(path.join(ROOT, 'tests/helpers/module.cjs'));

// Load BufferGeometryUtils for mergeStaticGeometry
const BufferGeometryUtils = loadModule(
  readFileSync(path.join(ROOT, 'vendor/three/examples/jsm/utils/BufferGeometryUtils.js'), 'utf8'),
  { imports: { three: THREE } }
);

// Load landmark-merge.mjs
const { mergeStaticGeometry } = loadModule(
  readFileSync(path.join(ROOT, 'js/landmark-merge.mjs'), 'utf8'),
  { imports: { 'three/webgpu': THREE, 'three/addons/utils/BufferGeometryUtils.js': BufferGeometryUtils } }
);

// Load our modules through the VM harness
const GP = path.join(ROOT, 'js/landmarks/grand-place');

const geometryUtils = loadModule(
  readFileSync(path.join(GP, 'geometry-utils.js'), 'utf8'),
  { imports: { 'three/webgpu': THREE } }
);

const materialsMod = loadModule(
  readFileSync(path.join(GP, 'materials.js'), 'utf8'),
  { imports: { 'three/webgpu': THREE } }
);

const guildHouseMod = loadModule(
  readFileSync(path.join(GP, 'guild-house.js'), 'utf8'),
  {
    imports: {
      'three/webgpu': THREE,
      './geometry-utils.js': geometryUtils,
    },
  }
);

const townHallMod = loadModule(
  readFileSync(path.join(GP, 'town-hall.js'), 'utf8'),
  {
    imports: {
      'three/webgpu': THREE,
      './geometry-utils.js': geometryUtils,
    },
  }
);

const broodhuisMod = loadModule(
  readFileSync(path.join(GP, 'broodhuis.js'), 'utf8'),
  {
    imports: {
      'three/webgpu': THREE,
      './geometry-utils.js': geometryUtils,
    },
  }
);

const squareMod = loadModule(
  readFileSync(path.join(GP, 'square.js'), 'utf8'),
  {
    imports: {
      'three/webgpu': THREE,
      './geometry-utils.js': geometryUtils,
      './guild-houses-data.js': { STREET_ENTRANCES: [], FRONTAGES: {} },
    },
  }
);

// Data module has no three.js dependency - load directly
const dataMod = await import(pathToFileURL(path.join(GP, 'guild-houses-data.js')).href);

const { createMaterials, applyNightLevel } = materialsMod;
const { buildGuildHouse } = guildHouseMod;
const { buildTownHall } = townHallMod;
const { buildBroodhuis } = broodhuisMod;
const { buildSquare, SQUARE_WIDTH, SQUARE_DEPTH } = squareMod;
const { gableShape, pointedArchShape, windowGrid } = geometryUtils;
const { GUILD_HOUSES, FRONTAGES, STREET_ENTRANCES } = dataMod;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function countMeshes(group) {
  let count = 0;
  group.traverse((o) => { if (o.isMesh) count++; });
  return count;
}

function countTriangles(group) {
  let tris = 0;
  group.traverse((o) => {
    if (o.isMesh && o.geometry) {
      const g = o.geometry;
      const t = (g.index ? g.index.count : g.attributes.position.count) / 3;
      tris += t * (o.isInstancedMesh ? o.count : 1);
    }
  });
  return tris;
}

function getBounds(group) {
  group.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(group);
}

// ---------------------------------------------------------------------------
// Materials
// ---------------------------------------------------------------------------

test('materials: creates all required PBR materials', () => {
  const m = createMaterials();
  for (const key of ['gobertange', 'euville', 'blueStone', 'limestone', 'paleStone', 'warmStone',
    'ochre', 'plaster', 'roof', 'slate', 'gold', 'bronze', 'dark', 'glass',
    'pavingA', 'pavingB', 'pavingEdge', 'canvas', 'enamelBlue', 'green']) {
    assert.ok(m[key], `missing material: ${key}`);
    assert.ok(m[key].isMeshStandardMaterial, `${key} is not MeshStandardMaterial`);
  }
});

test('materials: night glow materials start with zero emissive', () => {
  const m = createMaterials();
  for (const mat of m.nightGlowMats) {
    assert.equal(mat.emissive.getHex(), 0, `${mat.name} should start with no emissive`);
  }
});

test('materials: applyNightLevel toggles emissive', () => {
  const m = createMaterials();
  applyNightLevel(m, 1.0);
  for (const mat of m.nightGlowMats) {
    assert.ok(mat.emissiveIntensity > 0, `${mat.name} should glow at night`);
  }
  applyNightLevel(m, 0);
  for (const mat of m.nightGlowMats) {
    assert.equal(mat.emissiveIntensity, 0, `${mat.name} should not glow during day`);
  }
});

// ---------------------------------------------------------------------------
// Geometry utilities
// ---------------------------------------------------------------------------

test('geometry: gableShape produces valid shapes for all styles', () => {
  for (const style of ['gable', 'stepped', 'bell', 'scroll', 'neck']) {
    const shape = gableShape(style, 10, 5);
    assert.ok(shape, `gableShape(${style}) returned null`);
    const points = shape.getPoints();
    assert.ok(points.length > 2, `gableShape(${style}) has too few points`);
  }
});

test('geometry: pointedArchShape produces a valid pointed arch', () => {
  const shape = pointedArchShape(2, 4);
  const points = shape.getPoints();
  assert.ok(points.length > 4, 'pointed arch has too few points');
});

test('geometry: windowGrid generates correct count', () => {
  const grid = windowGrid(10, 3, 3.2, 4, 0.1, 4);
  assert.equal(grid.length, 12, 'expected 3 floors x 4 bays = 12 windows');
});

// ---------------------------------------------------------------------------
// Guild house generator
// ---------------------------------------------------------------------------

test('guild house: LOD0 > LOD1 > LOD2 in mesh count', () => {
  const m = createMaterials();
  const spec = { name: 'Test House', width: 10, height: 22, floors: 3, style: 'gable', stone: m.limestone };

  const p0 = new THREE.Group();
  const p1 = new THREE.Group();
  const p2 = new THREE.Group();

  buildGuildHouse(p0, spec, m, 0);
  buildGuildHouse(p1, spec, m, 1);
  buildGuildHouse(p2, spec, m, 2);

  const c0 = countMeshes(p0);
  const c1 = countMeshes(p1);
  const c2 = countMeshes(p2);

  assert.ok(c0 > c1, `LOD0 (${c0}) should exceed LOD1 (${c1})`);
  assert.ok(c1 > c2, `LOD1 (${c1}) should exceed LOD2 (${c2})`);
});

test('guild house: all 17 named houses build at LOD0 without errors', () => {
  const m = createMaterials();
  let total = 0;
  for (const [side, houses] of Object.entries(GUILD_HOUSES)) {
    for (const spec of houses) {
      const resolved = { ...spec, stone: m[spec.stone] || m.limestone };
      const parent = new THREE.Group();
      assert.doesNotThrow(() => buildGuildHouse(parent, resolved, m, 0), `failed: ${spec.name}`);
      assert.ok(countMeshes(parent) > 0, `${spec.name} produced no meshes`);
      total++;
    }
  }
  assert.equal(total, 17, `expected 17 guild houses, got ${total}`);
});

test('guild house: bounding box respects spec dimensions', () => {
  const m = createMaterials();
  const spec = { name: 'Test', x: 0, width: 10, height: 20, depth: 11, floors: 3, style: 'gable', stone: m.limestone };
  const parent = new THREE.Group();
  buildGuildHouse(parent, spec, m, 0);

  const bounds = getBounds(parent);
  const size = bounds.getSize(new THREE.Vector3());

  assert.ok(size.x >= 10 && size.x <= 14, `width ${size.x.toFixed(1)} outside [10,14]`);
  assert.ok(size.y >= 20, `height ${size.y.toFixed(1)} below spec 20`);
});

test('guild house: terrace houses get awnings and furniture', () => {
  const m = createMaterials();
  const spec = { name: 'Terrace', width: 10, height: 22, floors: 3, style: 'bell', stone: m.plaster, terrace: true };
  const parent = new THREE.Group();
  buildGuildHouse(parent, spec, m, 0);

  let hasAwning = false;
  let hasTable = false;
  parent.traverse((o) => {
    if (o.name?.includes('awning')) hasAwning = true;
    if (o.name?.includes('table')) hasTable = true;
  });
  assert.ok(hasAwning, 'missing awnings');
  assert.ok(hasTable, 'missing tables');
});

test('guild house: triangle count is reasonable per house at LOD0', () => {
  const m = createMaterials();
  const spec = { name: 'Test', width: 10, height: 22, floors: 3, style: 'gable', stone: m.limestone };
  const parent = new THREE.Group();
  buildGuildHouse(parent, spec, m, 0);

  const tris = countTriangles(parent);
  // A single guild house at LOD0 should be well under 50K triangles
  assert.ok(tris > 100, `too few triangles: ${tris}`);
  assert.ok(tris < 50000, `too many triangles: ${tris} (target < 50K per house)`);
});

// ---------------------------------------------------------------------------
// Town Hall
// ---------------------------------------------------------------------------

test('town hall: LOD0 produces substantial geometry', () => {
  const m = createMaterials();
  const parent = new THREE.Group();
  buildTownHall(parent, m, 0);

  const count = countMeshes(parent);
  assert.ok(count > 10, `expected many meshes, got ${count}`);
});

test('town hall: tower reaches approximately 96m', () => {
  const m = createMaterials();
  const parent = new THREE.Group();
  buildTownHall(parent, m, 0);

  const bounds = getBounds(parent);
  const size = bounds.getSize(new THREE.Vector3());

  assert.ok(size.y >= 90 && size.y <= 110, `height ${size.y.toFixed(1)}m, expected ~96-105m`);
});

test('town hall: LOD2 is simpler than LOD0', () => {
  const m = createMaterials();
  const p0 = new THREE.Group();
  const p2 = new THREE.Group();
  buildTownHall(p0, m, 0);
  buildTownHall(p2, m, 2);

  assert.ok(countMeshes(p0) > countMeshes(p2), 'LOD0 should have more meshes');
  assert.ok(countTriangles(p0) > countTriangles(p2), 'LOD0 should have more triangles');
});

// ---------------------------------------------------------------------------
// Broodhuis
// ---------------------------------------------------------------------------

test('broodhuis: LOD0 produces substantial geometry', () => {
  const m = createMaterials();
  const parent = new THREE.Group();
  buildBroodhuis(parent, m, 0);

  assert.ok(countMeshes(parent) > 10, 'expected many meshes');
});

test('broodhuis: height is approximately 38-45m (tower + spire)', () => {
  const m = createMaterials();
  const parent = new THREE.Group();
  buildBroodhuis(parent, m, 0);

  const bounds = getBounds(parent);
  const size = bounds.getSize(new THREE.Vector3());

  assert.ok(size.y >= 35 && size.y <= 50, `height ${size.y.toFixed(1)}m outside [35,50]`);
});

// ---------------------------------------------------------------------------
// Square
// ---------------------------------------------------------------------------

test('square: has correct real-world dimensions', () => {
  assert.equal(SQUARE_WIDTH, 110);
  assert.equal(SQUARE_DEPTH, 68);
});

test('square: LOD0 produces paving', () => {
  const m = createMaterials();
  const parent = new THREE.Group();
  buildSquare(parent, m, 0);

  let hasPaving = false;
  parent.traverse((o) => {
    if (o.name?.includes('obblestone') || o.name?.includes('paving') || o.name?.includes('Paving')) hasPaving = true;
  });
  assert.ok(hasPaving, 'missing paving');
});

test('square: LOD2 is simpler than LOD0', () => {
  const m = createMaterials();
  const p0 = new THREE.Group();
  const p2 = new THREE.Group();
  buildSquare(p0, m, 0);
  buildSquare(p2, m, 2);

  assert.ok(countMeshes(p0) > countMeshes(p2), 'LOD0 should have more meshes');
});

// ---------------------------------------------------------------------------
// Data definitions
// ---------------------------------------------------------------------------

test('data: all four frontages defined with position and rotation', () => {
  for (const side of ['south', 'north', 'west', 'east']) {
    assert.ok(FRONTAGES[side], `missing frontage: ${side}`);
    assert.ok(Array.isArray(FRONTAGES[side].position), `${side} missing position`);
    assert.equal(FRONTAGES[side].position.length, 3, `${side} position should have 3 elements`);
    assert.ok(typeof FRONTAGES[side].rotation === 'number', `${side} missing rotation`);
  }
});

test('data: seven street entrances with correct names', () => {
  assert.equal(STREET_ENTRANCES.length, 7);
  const streets = STREET_ENTRANCES.map(e => e.street);
  for (const s of ['Rue au Beurre', 'Rue de la Tête d\'or', 'Rue des Chapeliers',
    'Rue Charles Buls', 'Rue de la Colline', 'Rue d\'Arenberg', 'Rue Chair et Pain']) {
    assert.ok(streets.includes(s), `missing: ${s}`);
  }
});

test('data: all guild houses have required fields', () => {
  for (const [side, houses] of Object.entries(GUILD_HOUSES)) {
    for (const h of houses) {
      assert.ok(h.name, `${side}: house missing name`);
      assert.ok(typeof h.width === 'number' && h.width > 0, `${h.name}: invalid width`);
      assert.ok(typeof h.height === 'number' && h.height > 0, `${h.name}: invalid height`);
      assert.ok(h.style, `${h.name}: missing style`);
      assert.ok(h.stone, `${h.name}: missing stone`);
    }
  }
});

test('data: guild house count is 17', () => {
  let total = 0;
  for (const houses of Object.values(GUILD_HOUSES)) total += houses.length;
  assert.equal(total, 17);
});

// ---------------------------------------------------------------------------
// Source code quality (no micro-detail rounds)
// ---------------------------------------------------------------------------

test('source: no round-numbered micro-detail comments (R1, R2, ...)', () => {
  const files = ['guild-house.js', 'town-hall.js', 'broodhuis.js', 'square.js', 'index.js',
    'materials.js', 'geometry-utils.js', 'guild-houses-data.js'];
  for (const f of files) {
    const src = readFileSync(path.join(GP, f), 'utf8');
    const roundMatches = src.match(/\/\/\s*R\d+:/g);
    assert.ok(!roundMatches || roundMatches.length === 0,
      `${f} contains ${roundMatches?.length} round-numbered comments (micro-detail antipattern)`);
  }
});

test('source: module file sizes are maintainable (< 2000 lines each)', () => {
  const files = ['guild-house.js', 'town-hall.js', 'broodhuis.js', 'square.js', 'index.js',
    'materials.js', 'geometry-utils.js', 'guild-houses-data.js'];
  for (const f of files) {
    const src = readFileSync(path.join(GP, f), 'utf8');
    const lines = src.split('\n').length;
    assert.ok(lines < 2000, `${f} has ${lines} lines (target < 2000)`);
  }
});

test('source: total module size is dramatically smaller than original', () => {
  const files = ['guild-house.js', 'town-hall.js', 'broodhuis.js', 'square.js', 'index.js',
    'materials.js', 'geometry-utils.js', 'guild-houses-data.js'];
  let totalLines = 0;
  for (const f of files) {
    const src = readFileSync(path.join(GP, f), 'utf8');
    totalLines += src.split('\n').length;
  }
  // Original grandPlace + townHall + guildHouse was ~30,000 lines.
  // Target: under 5,000 lines total for the same scope.
  assert.ok(totalLines < 5000, `total ${totalLines} lines (target < 5000, original was ~30000)`);
});
