import * as THREE from 'three/webgpu';
import {
  box, cylinder, sphere, cone, instanced,
  pointedArchShape, roundArchShape, gableShape, shapeMesh,
} from './geometry-utils.js';

// King's House (Maison du Roi / Broodhuis) — north side of the Grand-Place,
// opposite the Town Hall. Current building is Victor Jamaer's 1874 Neo-Gothic
// reconstruction. Houses the Brussels City Museum.
//
// Measured dimensions: 30.78m facade, 20.21m high, 38.49m tower.
// The central tower has a stepped gable, clock, and domed spire with a
// standard-bearer statue.
//
// Local frame: +X along facade, +Y up, +Z toward the square.

export function buildBroodhuis(parent, materials, lod = 0) {
  const root = new THREE.Group();
  root.name = 'King\'s House (Maison du Roi / Broodhuis)';
  parent.add(root);

  if (lod >= 2) {
    buildLOD2(root, materials);
  } else if (lod === 1) {
    buildLOD1(root, materials);
  } else {
    buildLOD0(root, materials);
  }

  return root;
}

// ---------------------------------------------------------------------------
// LOD 0 — full detail
// ---------------------------------------------------------------------------

function buildLOD0(root, m) {
  const stone = m.euville;
  const trim = m.warmStone;
  const dark = m.dark;
  const gold = m.gold;
  const glass = m.glowGlass;
  const roofMat = m.slate;

  const width = 31;
  const height = 20.5;
  const depth = 13;
  const bays = 7;

  // --- Main block ---
  box(root, width, height, depth, 0, height / 2, -depth / 2, stone, 'Broodhuis main block');

  // --- Plinth ---
  box(root, width + 0.5, 1.2, 0.4, 0, 0.6, 0.15, trim, 'Broodhuis plinth');

  // --- Ground-floor gallery (arcade) ---
  buildGallery(root, m, width, bays, 'ground');

  // --- First-floor gallery ---
  buildGallery(root, m, width, bays, 'first');

  // --- Upper-floor windows ---
  buildUpperWindows(root, m, width, height, bays);

  // --- Corner pavilions ---
  for (const side of [-1, 1]) {
    buildPavilion(root, m, side * (width / 2 - 2), height, depth, side);
  }

  // --- Central stepped gable ---
  buildCentralGable(root, m, width, height);

  // --- Central tower (38.49m) ---
  buildTower(root, m, height, depth);

  // --- Cornice ---
  box(root, width + 1, 0.6, depth + 0.5, 0, height - 0.3, -depth / 2, trim, 'Broodhuis cornice');

  // --- Roof ---
  box(root, width + 0.5, 0.4, depth + 0.5, 0, height + 0.2, -depth / 2, roofMat, 'Broodhuis roof');

  // --- Dormer windows on roof ---
  const dormerTransforms = [];
  for (let i = 0; i < 7; i++) {
    dormerTransforms.push({ x: -width / 2 + 3 + i * ((width - 6) / 6), y: height + 1.5, z: 0.5 });
  }
  instanced(root, new THREE.BoxGeometry(1.0, 1.5, 0.8), stone, dormerTransforms, 'Dormer windows');

  // --- Statues in niches ---
  buildStatues(root, m, width, height);
}

// ---------------------------------------------------------------------------
// LOD 1 — medium detail
// ---------------------------------------------------------------------------

function buildLOD1(root, m) {
  const stone = m.euville;
  const trim = m.warmStone;
  const roofMat = m.slate;
  const gold = m.gold;

  const width = 31;
  const height = 20.5;
  const depth = 13;

  // Main block
  box(root, width, height, depth, 0, height / 2, -depth / 2, stone, 'Broodhuis block');

  // Ground floor band
  box(root, width, 5, 0.3, 0, 2.5, 0.1, m.dark, 'Gallery band');

  // Window bands
  box(root, width - 2, 1.5, 0.2, 0, 10, 0.1, m.glass, 'Window band lower');
  box(root, width - 2, 1.5, 0.2, 0, 15, 0.1, m.glass, 'Window band upper');

  // Cornice
  box(root, width + 1, 0.6, depth + 0.5, 0, height - 0.3, -depth / 2, trim, 'Cornice');

  // Roof
  box(root, width + 0.5, 3, depth + 0.5, 0, height + 1.5, -depth / 2, roofMat, 'Roof');

  // Central tower
  box(root, 6, 38.49, 6, 0, 19.25, -depth / 2 + 3, stone, 'Tower');
  cone(root, 4, 8, 0, 38.49 + 4, -depth / 2 + 3, roofMat, 8, 'Tower spire');
  sphere(root, 0.3, 0, 38.49 + 8.5, -depth / 2 + 3, gold, 'Tower orb');
}

// ---------------------------------------------------------------------------
// LOD 2 — low detail
// ---------------------------------------------------------------------------

function buildLOD2(root, m) {
  const stone = m.euville;
  const roofMat = m.slate;

  box(root, 31, 20.5, 13, 0, 10.25, -6.5, stone, 'Broodhuis block');
  box(root, 32, 3, 13, 0, 22, -6.5, roofMat, 'Roof');
  box(root, 6, 38.49, 6, 0, 19.25, -3.5, stone, 'Tower');
  cone(root, 4, 8, 0, 42.5, -3.5, roofMat, 6, 'Spire');
}

// ---------------------------------------------------------------------------
// Sub-builders
// ---------------------------------------------------------------------------

function buildGallery(root, m, width, bays, level) {
  const stone = m.euville;
  const trim = m.warmStone;
  const glass = m.glowGlass;
  const gold = m.gold;

  const isGround = level === 'ground';
  const baseY = isGround ? 0 : 6;
  const galleryH = isGround ? 5 : 4;
  const spacing = width / bays;

  const archTransforms = [];
  const pierTransforms = [];
  const balusterTransforms = [];

  for (let i = 0; i < bays; i++) {
    const ax = -width / 2 + spacing * (i + 0.5);
    archTransforms.push({ x: ax, y: baseY + galleryH / 2, z: 0.2 });
    if (i < bays - 1) {
      pierTransforms.push({ x: -width / 2 + spacing * (i + 1), y: baseY + galleryH / 2, z: 0.3 });
    }
  }

  // Balustrade above gallery
  if (!isGround) {
    for (let i = 0; i <= bays * 2; i++) {
      balusterTransforms.push({
        x: -width / 2 + 0.5 + i * ((width - 1) / (bays * 2)),
        y: baseY + galleryH + 0.4,
        z: 0.4,
      });
    }
  }

  instanced(root, new THREE.BoxGeometry(spacing * 0.6, galleryH - 1, 0.25), glass, archTransforms, `${level} gallery arches`);
  instanced(root, new THREE.BoxGeometry(0.5, galleryH, 0.5), stone, pierTransforms, `${level} gallery piers`);

  if (!isGround && balusterTransforms.length > 0) {
    instanced(root, new THREE.BoxGeometry(0.12, 0.6, 0.12), trim, balusterTransforms, 'Gallery balustrade');
    box(root, width, 0.15, 0.3, 0, baseY + galleryH + 0.75, 0.4, trim, 'Gallery rail');
  }

  // Gallery string course
  box(root, width, 0.3, 0.4, 0, baseY + galleryH, 0.2, trim, `${level} gallery string course`);
}

function buildUpperWindows(root, m, width, height, bays) {
  const glass = m.glowGlass;
  const gold = m.gold;
  const trim = m.warmStone;

  const spacing = width / bays;
  const winTransforms = [];
  const frameTransforms = [];

  for (let bay = 0; bay < bays; bay++) {
    const wx = -width / 2 + spacing * (bay + 0.5);
    winTransforms.push({ x: wx, y: 14, z: 0.15 });
    frameTransforms.push({ x: wx, y: 14, z: 0.05 });
  }

  instanced(root, new THREE.BoxGeometry(1.0, 2.0, 0.15), glass, winTransforms, 'Upper windows');
  instanced(root, new THREE.BoxGeometry(1.2, 2.2, 0.1), gold, frameTransforms, 'Upper window frames');

  // Window pediments
  const pedimentTransforms = winTransforms.map(t => ({ x: t.x, y: t.y + 1.3, z: 0.2 }));
  instanced(root, new THREE.BoxGeometry(1.3, 0.2, 0.3), trim, pedimentTransforms, 'Window pediments');
}

function buildPavilion(root, m, x, height, depth, side) {
  const stone = m.euville;
  const trim = m.warmStone;
  const roofMat = m.slate;
  const gold = m.gold;

  // Pavilion block (slightly forward)
  box(root, 4, height + 2, depth + 1, x, (height + 2) / 2, -depth / 2 + 0.5, stone, 'Corner pavilion');

  // Pavilion roof (pyramidal)
  cone(root, 3, 4, x, height + 4, -depth / 2 + 0.5, roofMat, 4, 'Pavilion roof');

  // Finial
  sphere(root, 0.2, x, height + 6.2, -depth / 2 + 0.5, gold, 'Pavilion finial');

  // Pavilion windows
  for (let floor = 0; floor < 3; floor++) {
    box(root, 0.8, 1.5, 0.15, x, 5 + floor * 5, 0.6, m.glowGlass, 'Pavilion window');
  }
}

function buildCentralGable(root, m, width, height) {
  const stone = m.euville;
  const trim = m.warmStone;
  const gold = m.gold;
  const glass = m.glowGlass;

  // Stepped gable shape
  const gableW = 8;
  const gableH = 6;
  const shape = gableShape('stepped', gableW, gableH);
  shapeMesh(root, shape, stone, 0, height, 0.1, 'Central stepped gable');

  // Gable oculus
  const oculus = cylinder(root, 0.6, 0.6, 0.1, 0, height + 2, 0.15, glass, 16, 'Gable oculus');
  oculus.rotation.x = Math.PI / 2;

  // Oculus rim
  const rim = cylinder(root, 0.7, 0.7, 0.08, 0, height + 2, 0.12, gold, 16, 'Oculus rim');
  rim.rotation.x = Math.PI / 2;

  // Gable cross finial
  box(root, 0.08, 0.8, 0.08, 0, height + gableH + 0.4, 0.1, gold, 'Gable cross vertical');
  box(root, 0.5, 0.08, 0.08, 0, height + gableH + 0.5, 0.1, gold, 'Gable cross horizontal');
}

function buildTower(root, m, height, depth) {
  const stone = m.euville;
  const trim = m.warmStone;
  const dark = m.dark;
  const gold = m.gold;
  const glass = m.glowGlass;
  const roofMat = m.slate;

  const tower = new THREE.Group();
  tower.name = 'Broodhuis central tower';
  tower.position.set(0, 0, -depth / 2 + 3);
  root.add(tower);

  const towerW = 6;
  const towerH = 38.49;

  // --- Tower shaft ---
  box(tower, towerW, towerH - 8, towerW, 0, (towerH - 8) / 2, 0, stone, 'Tower shaft');

  // --- Clock face ---
  const clock = cylinder(tower, 1.2, 1.2, 0.15, 0, towerH - 12, towerW / 2 + 0.1, glass, 20, 'Tower clock face');
  clock.rotation.x = Math.PI / 2;

  // Clock bezel
  const bezel = cylinder(tower, 1.35, 1.35, 0.1, 0, towerH - 12, towerW / 2 + 0.08, gold, 20, 'Clock bezel');
  bezel.rotation.x = Math.PI / 2;

  // Clock hands
  box(tower, 0.08, 0.8, 0.05, 0, towerH - 11.7, towerW / 2 + 0.2, dark, 'Clock minute hand');
  box(tower, 0.06, 0.5, 0.05, 0.2, towerH - 12, towerW / 2 + 0.2, dark, 'Clock hour hand')
    .rotation.z = -0.5;

  // --- Belfry openings ---
  for (const [sx, sz, ry] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) {
    const lx = sx * (towerW / 2 + 0.1);
    const lz = sz * (towerW / 2 + 0.1);
    const opening = box(tower, 1.5, 3, 0.15, lx, towerH - 6, lz, dark, 'Belfry opening');
    opening.rotation.y = ry;
  }

  // --- Octagonal top ---
  cylinder(tower, towerW * 0.35, towerW * 0.45, 4, 0, towerH - 2, 0, stone, 8, 'Tower octagonal top');

  // --- Domed spire ---
  const dome = sphere(tower, towerW * 0.4, 0, towerH + 1, 0, roofMat, 'Tower dome', 12, 8);
  dome.scale.y = 1.5;

  // Dome ribs
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = cylinder(tower, 0.05, 0.08, 3, Math.cos(a) * towerW * 0.3, towerH + 1, Math.sin(a) * towerW * 0.3, trim, 6, 'Dome rib');
    rib.rotation.z = Math.cos(a) * 0.2;
    rib.rotation.x = Math.sin(a) * 0.2;
  }

  // --- Standard-bearer statue on top ---
  sphere(tower, 0.3, 0, towerH + 4, 0, gold, 'Tower orb');
  box(tower, 0.2, 1.0, 0.15, 0, towerH + 5, 0, gold, 'Standard-bearer statue');
  sphere(tower, 0.12, 0, towerH + 5.6, 0, gold, 'Standard-bearer head');
  cylinder(tower, 0.03, 0.03, 1.5, 0.2, towerH + 5.5, 0, gold, 6, 'Standard-bearer lance');

  // --- Brussels coat of arms on tower ---
  box(tower, 1.0, 1.2, 0.1, 0, towerH - 16, towerW / 2 + 0.1, gold, 'Brussels coat of arms');
}

function buildStatues(root, m, width, height) {
  const dark = m.dark;
  const gold = m.gold;
  const bronze = m.bronze;

  // Statue niches between upper windows
  const nicheTransforms = [];
  const statueTransforms = [];

  for (let i = 0; i < 5; i++) {
    const nx = -width / 2 + 4 + i * ((width - 8) / 4);
    nicheTransforms.push({ x: nx, y: height - 3, z: 0.2 });
    statueTransforms.push({ x: nx, y: height - 3, z: 0.35 });
  }

  instanced(root, new THREE.BoxGeometry(0.5, 1.5, 0.25), dark, nicheTransforms, 'Statue niches');
  instanced(root, new THREE.BoxGeometry(0.2, 1.0, 0.12), gold, statueTransforms, 'Niche statues');

  // Charles V statue (center, above portal)
  box(root, 0.3, 1.5, 0.2, 0, 8, 0.5, bronze, 'Charles V statue');
  sphere(root, 0.15, 0, 8.9, 0.5, bronze, 'Charles V head');

  // Virgin Mary group (above Charles V)
  box(root, 0.25, 1.2, 0.18, 0, 12, 0.5, gold, 'Virgin Mary statue');
  sphere(root, 0.12, 0, 12.7, 0.5, gold, 'Virgin Mary head');
}
