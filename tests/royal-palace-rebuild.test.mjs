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

const BufferGeometryUtils = loadModule(
  readFileSync(path.join(ROOT, 'vendor/three/examples/jsm/utils/BufferGeometryUtils.js'), 'utf8'),
  { imports: { three: THREE } }
);

const { mergeStaticGeometry } = loadModule(
  readFileSync(path.join(ROOT, 'js/landmark-merge.mjs'), 'utf8'),
  { imports: { 'three/webgpu': THREE, 'three/addons/utils/BufferGeometryUtils.js': BufferGeometryUtils } }
);

// Load geometry-utils from grand-place (shared)
const geometryUtils = loadModule(
  readFileSync(path.join(ROOT, 'js/landmarks/grand-place/geometry-utils.js'), 'utf8'),
  { imports: { 'three/webgpu': THREE } }
);

const RP = path.join(ROOT, 'js/landmarks/royal-palace');

const materialsMod = loadModule(
  readFileSync(path.join(RP, 'materials.js'), 'utf8'),
  { imports: { 'three/webgpu': THREE } }
);

const royalPalaceMod = loadModule(
  readFileSync(path.join(RP, 'royal-palace.js'), 'utf8'),
  {
    imports: {
      'three/webgpu': THREE,
      '../grand-place/geometry-utils.js': geometryUtils,
    },
  }
);

const gardensMod = loadModule(
  readFileSync(path.join(RP, 'palace-gardens.js'), 'utf8'),
  {
    imports: {
      'three/webgpu': THREE,
      '../grand-place/geometry-utils.js': geometryUtils,
    },
  }
);

const surroundingsMod = loadModule(
  readFileSync(path.join(RP, 'palace-surroundings.js'), 'utf8'),
  {
    imports: {
      'three/webgpu': THREE,
      '../grand-place/geometry-utils.js': geometryUtils,
    },
  }
);

const { createPalaceMaterials, applyPalaceNightLevel } = materialsMod;
const { buildRoyalPalace, PALACE_DIMENSIONS } = royalPalaceMod;
const { buildPalaceGardens } = gardensMod;
const { buildPalaceSurroundings } = surroundingsMod;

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

test('materials: creates all required palace materials', () => {
  const m = createPalaceMaterials();
  for (const key of ['stone', 'ashlar', 'moulding', 'roof', 'roofEdge', 'glass',
    'bronze', 'gilded', 'shadow', 'lawn', 'flower', 'pot', 'parkLawn', 'parkWater',
    'paleStone', 'warmStone', 'plaster', 'green', 'dark', 'pavingA', 'pavingB', 'pavingEdge',
    'flagBlack', 'flagYellow', 'flagRed']) {
    assert.ok(m[key], `missing material: ${key}`);
    assert.ok(m[key].isMeshStandardMaterial, `${key} is not MeshStandardMaterial`);
  }
});

test('materials: night glow starts at zero emissive', () => {
  const m = createPalaceMaterials();
  for (const mat of m.nightGlowMats) {
    assert.equal(mat.emissive.getHex(), 0);
  }
});

test('materials: applyPalaceNightLevel toggles emissive', () => {
  const m = createPalaceMaterials();
  applyPalaceNightLevel(m, 1.0);
  for (const mat of m.nightGlowMats) {
    assert.ok(mat.emissiveIntensity > 0);
  }
  applyPalaceNightLevel(m, 0);
  for (const mat of m.nightGlowMats) {
    assert.equal(mat.emissiveIntensity, 0);
  }
});

// ---------------------------------------------------------------------------
// Palace dimensions
// ---------------------------------------------------------------------------

test('dimensions: palace has correct real-world measurements', () => {
  const D = PALACE_DIMENSIONS;
  assert.ok(D, 'PALACE_DIMENSIONS should be exported');
  assert.equal(D.wingW, 52);
  assert.equal(D.wingH, 20.5);
  assert.equal(D.wingXs.length, 2);
  assert.equal(D.wingXs[0], -44);
  assert.equal(D.wingXs[1], 44);
  assert.equal(D.pavilionXs.length, 2);
  assert.equal(D.pavilionXs[0], -76);
  assert.equal(D.pavilionXs[1], 76);
  assert.equal(D.centralW, 34);
  assert.equal(D.centralH, 24);
});

// ---------------------------------------------------------------------------
// Royal Palace building
// ---------------------------------------------------------------------------

test('palace: LOD0 produces substantial geometry', () => {
  const m = createPalaceMaterials();
  const parent = new THREE.Group();
  buildRoyalPalace(parent, m, 0);

  const count = countMeshes(parent);
  assert.ok(count > 20, `expected many meshes, got ${count}`);
});

test('palace: LOD0 > LOD1 > LOD2 in mesh count', () => {
  const m = createPalaceMaterials();
  const p0 = new THREE.Group();
  const p1 = new THREE.Group();
  const p2 = new THREE.Group();

  buildRoyalPalace(p0, m, 0);
  buildRoyalPalace(p1, m, 1);
  buildRoyalPalace(p2, m, 2);

  const c0 = countMeshes(p0);
  const c1 = countMeshes(p1);
  const c2 = countMeshes(p2);

  assert.ok(c0 > c1, `LOD0 (${c0}) should exceed LOD1 (${c1})`);
  assert.ok(c1 > c2, `LOD1 (${c1}) should exceed LOD2 (${c2})`);
});

test('palace: facade width is approximately 160-185m (including pavilion roofs and curved galleries)', () => {
  const m = createPalaceMaterials();
  const parent = new THREE.Group();
  buildRoyalPalace(parent, m, 0);

  const bounds = getBounds(parent);
  const size = bounds.getSize(new THREE.Vector3());

  // Facade spans from pavilion to pavilion (~160m), plus roofs and curved galleries
  assert.ok(size.x >= 150 && size.x <= 200, `facade width ${size.x.toFixed(1)}m outside [150,200]`);
});

test('palace: dome + flag mast reaches approximately 46-55m', () => {
  const m = createPalaceMaterials();
  const parent = new THREE.Group();
  buildRoyalPalace(parent, m, 0);

  const bounds = getBounds(parent);
  const size = bounds.getSize(new THREE.Vector3());

  // Dome + lantern + flag mast should reach ~46m (Box3 may over-estimate for instanced meshes)
  assert.ok(size.y >= 40 && size.y <= 60, `height ${size.y.toFixed(1)}m outside [40,60]`);
});

test('palace: triangle count is reasonable at LOD0', () => {
  const m = createPalaceMaterials();
  const parent = new THREE.Group();
  buildRoyalPalace(parent, m, 0);

  const tris = countTriangles(parent);
  assert.ok(tris > 1000, `too few triangles: ${tris}`);
  assert.ok(tris < 200000, `too many triangles: ${tris} (target < 200K)`);
});

// ---------------------------------------------------------------------------
// Palace Gardens
// ---------------------------------------------------------------------------

test('gardens: LOD0 produces parterres and railings', () => {
  const m = createPalaceMaterials();
  const parent = new THREE.Group();
  buildPalaceGardens(parent, m, 0);

  let hasParterre = false;
  let hasRailing = false;
  parent.traverse((o) => {
    if (o.name?.includes('arterre')) hasParterre = true;
    if (o.name?.includes('ailing') || o.name?.includes('ate')) hasRailing = true;
  });
  assert.ok(hasParterre, 'missing parterres');
  assert.ok(hasRailing, 'missing railings');
});

test('gardens: LOD2 produces no garden geometry', () => {
  const m = createPalaceMaterials();
  const parent = new THREE.Group();
  buildPalaceGardens(parent, m, 2);

  assert.equal(countMeshes(parent), 0, 'LOD2 should produce no garden meshes');
});

test('gardens: LOD0 > LOD1 in mesh count', () => {
  const m = createPalaceMaterials();
  const p0 = new THREE.Group();
  const p1 = new THREE.Group();

  buildPalaceGardens(p0, m, 0);
  buildPalaceGardens(p1, m, 1);

  assert.ok(countMeshes(p0) > countMeshes(p1), 'LOD0 should have more meshes than LOD1');
});

// ---------------------------------------------------------------------------
// Palace Surroundings
// ---------------------------------------------------------------------------

test('surroundings: LOD0 produces park and buildings', () => {
  const m = createPalaceMaterials();
  const parent = new THREE.Group();
  buildPalaceSurroundings(parent, m, 0);

  let hasPark = false;
  let hasBuilding = false;
  parent.traverse((o) => {
    if (o.name?.includes('Park') || o.name?.includes('park')) hasPark = true;
    if (o.name?.includes('Academy') || o.name?.includes('BELvue') || o.name?.includes('Nation')) hasBuilding = true;
  });
  assert.ok(hasPark, 'missing park');
  assert.ok(hasBuilding, 'missing surrounding buildings');
});

test('surroundings: LOD0 > LOD1 > LOD2 in mesh count', () => {
  const m = createPalaceMaterials();
  const p0 = new THREE.Group();
  const p1 = new THREE.Group();
  const p2 = new THREE.Group();

  buildPalaceSurroundings(p0, m, 0);
  buildPalaceSurroundings(p1, m, 1);
  buildPalaceSurroundings(p2, m, 2);

  const c0 = countMeshes(p0);
  const c1 = countMeshes(p1);
  const c2 = countMeshes(p2);

  assert.ok(c0 > c1, `LOD0 (${c0}) should exceed LOD1 (${c1})`);
  assert.ok(c1 >= c2, `LOD1 (${c1}) should be >= LOD2 (${c2})`);
});

// ---------------------------------------------------------------------------
// Source code quality
// ---------------------------------------------------------------------------

test('source: no round-numbered micro-detail comments', () => {
  const files = ['materials.js', 'royal-palace.js', 'palace-gardens.js', 'palace-surroundings.js', 'index.js'];
  for (const f of files) {
    const src = readFileSync(path.join(RP, f), 'utf8');
    const roundMatches = src.match(/\/\/\s*R\d+:/g);
    assert.ok(!roundMatches || roundMatches.length === 0,
      `${f} contains ${roundMatches?.length} round-numbered comments`);
  }
});

test('source: module file sizes are maintainable (< 2000 lines each)', () => {
  const files = ['materials.js', 'royal-palace.js', 'palace-gardens.js', 'palace-surroundings.js', 'index.js'];
  for (const f of files) {
    const src = readFileSync(path.join(RP, f), 'utf8');
    const lines = src.split('\n').length;
    assert.ok(lines < 2000, `${f} has ${lines} lines (target < 2000)`);
  }
});

test('source: total module size is dramatically smaller than original', () => {
  const files = ['materials.js', 'royal-palace.js', 'palace-gardens.js', 'palace-surroundings.js', 'index.js'];
  let totalLines = 0;
  for (const f of files) {
    const src = readFileSync(path.join(RP, f), 'utf8');
    totalLines += src.split('\n').length;
  }
  // Original royalPalace + palaceSurroundings was ~6,284 lines.
  // Target: under 3,000 lines total.
  assert.ok(totalLines < 3000, `total ${totalLines} lines (target < 3000, original was ~6284)`);
});
