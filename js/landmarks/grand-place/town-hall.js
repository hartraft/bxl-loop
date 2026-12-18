import * as THREE from 'three/webgpu';
import {
  box, cylinder, sphere, cone, instanced,
  pointedArchShape, shapeMesh,
} from './geometry-utils.js';

// Brussels Town Hall (Hôtel de Ville) — south side of the Grand-Place.
// Brabantine Gothic, built 1401-1455. The asymmetrical 96m tower is the iconic
// silhouette of the Grand-Place, topped by a gilded Saint Michael slaying the dragon.
//
// The building has two asymmetrical wings:
//   East wing (1401-1421): shorter, 15m wide
//   West wing (1444+): longer, 32m wide
//   Tower: positioned off-center at x=-8.5, rises to 96m
//
// Local frame: +X along facade, +Y up, +Z toward the square.

export function buildTownHall(parent, materials, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Brussels Town Hall (Hôtel de Ville)';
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
  const stone = m.limestone;
  const trim = m.warmStone;
  const darkStone = m.dark;
  const gold = m.gold;
  const glass = m.glowGlass;
  const roofMat = m.slate;

  const height = 22;
  const depth = 14;
  const eastWingX = 12;
  const eastWingW = 15;
  const westWingX = -20;
  const westWingW = 32;
  const towerX = -8.5;
  const towerW = 9;

  // --- Main wings ---
  box(root, eastWingW, height, depth, eastWingX, height / 2, -depth / 2, stone, 'Town Hall east wing (1401-1421)');
  box(root, westWingW, height, depth, westWingX, height / 2, -depth / 2, stone, 'Town Hall west wing (1444+)');

  // --- Plinth ---
  box(root, eastWingW + westWingW + 2, 1.2, 0.5, (eastWingX + westWingX) / 2, 0.6, 0.15, trim, 'Town Hall plinth');

  // --- Ground-floor arcade (asymmetrical: 11 arches east, 6 west) ---
  buildArcade(root, m, eastWingX, eastWingW, 11, 'east');
  buildArcade(root, m, westWingX, westWingW, 6, 'west');

  // --- Upper-floor lancet windows ---
  buildLancetWindows(root, m, eastWingX, eastWingW, height, 'east');
  buildLancetWindows(root, m, westWingX, westWingW, height, 'west');

  // --- Buttresses ---
  buildButtresses(root, m, eastWingX, eastWingW, westWingX, westWingW, height);

  // --- Statue niches on facade ---
  buildFacadeNiches(root, m, eastWingX, eastWingW, westWingX, westWingW, height);

  // --- Cornice and parapet ---
  box(root, eastWingW + 1, 0.5, depth + 0.5, eastWingX, height - 0.25, -depth / 2, trim, 'East wing cornice');
  box(root, westWingW + 1, 0.5, depth + 0.5, westWingX, height - 0.25, -depth / 2, trim, 'West wing cornice');

  // Crenellated openwork parapet
  buildParapet(root, m, eastWingX, eastWingW, height, 'east');
  buildParapet(root, m, westWingX, westWingW, height, 'west');

  // --- Steep slate roof ---
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-depth / 2 - 1, 0);
  roofShape.lineTo(0, 8);
  roofShape.lineTo(depth / 2 + 1, 0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: eastWingW + westWingW + 2, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  roofMesh.position.set((eastWingX + westWingX) / 2 - (eastWingW + westWingW) / 2, height, -depth / 2);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  roofMesh.name = 'Town Hall steep slate roof';
  root.add(roofMesh);

  // --- The 96m tower ---
  buildTower(root, m, towerX, towerW, depth);

  // --- Wing-connecting balcony ---
  box(root, 8, 0.3, 2, 0, 8, 1.5, trim, 'Wing-connecting balcony');
  const balusterTransforms = [];
  for (let i = 0; i < 8; i++) {
    balusterTransforms.push({ x: -3.5 + i, y: 8.5, z: 2.3 });
  }
  instanced(root, new THREE.BoxGeometry(0.12, 0.8, 0.12), stone, balusterTransforms, 'Balcony balusters');
}

// ---------------------------------------------------------------------------
// LOD 1 — medium detail
// ---------------------------------------------------------------------------

function buildLOD1(root, m) {
  const stone = m.limestone;
  const trim = m.warmStone;
  const roofMat = m.slate;
  const gold = m.gold;

  const height = 22;
  const depth = 14;
  const eastWingX = 12;
  const westWingX = -20;
  const towerX = -8.5;
  const towerW = 9;

  // Main massing
  box(root, 15, height, depth, eastWingX, height / 2, -depth / 2, stone, 'East wing');
  box(root, 32, height, depth, westWingX, height / 2, -depth / 2, stone, 'West wing');

  // Ground floor (darker arcade band)
  box(root, 47, 5, 0.3, -4, 2.5, 0.1, m.dark, 'Arcade band');

  // Window bands
  box(root, 47, 1.5, 0.2, -4, 12, 0.1, m.glass, 'Window band');

  // Cornice
  box(root, 48, 0.5, depth + 0.5, -4, height - 0.25, -depth / 2, trim, 'Cornice');

  // Roof (simplified)
  box(root, 48, 6, depth, -4, height + 3, -depth / 2, roofMat, 'Roof');

  // Tower (simplified) — shaft to 76m, spire to 96m
  box(root, towerW, 76, towerW, towerX, 38, -depth / 2 + 4.5, stone, 'Tower shaft');
  cone(root, towerW * 0.7, 20, towerX, 86, -depth / 2 + 4.5, roofMat, 8, 'Tower spire');
  sphere(root, 0.5, towerX, 96.5, -depth / 2 + 4.5, gold, 'Spire orb');
}

// ---------------------------------------------------------------------------
// LOD 2 — low detail
// ---------------------------------------------------------------------------

function buildLOD2(root, m) {
  const stone = m.limestone;
  const roofMat = m.slate;

  box(root, 47, 22, 14, -4, 11, -7, stone, 'Town Hall block');
  box(root, 48, 6, 14, -4, 25, -7, roofMat, 'Roof');
  box(root, 9, 76, 9, -8.5, 38, -2.5, stone, 'Tower');
  cone(root, 6, 20, -8.5, 86, -2.5, roofMat, 6, 'Spire');
}

// ---------------------------------------------------------------------------
// Sub-builders
// ---------------------------------------------------------------------------

function buildArcade(root, m, wingX, wingW, archCount, label) {
  const stone = m.limestone;
  const trim = m.warmStone;
  const glass = m.glowGlass;
  const spacing = wingW / archCount;

  const archTransforms = [];
  const pierTransforms = [];

  for (let i = 0; i < archCount; i++) {
    const ax = wingX - wingW / 2 + spacing * (i + 0.5);
    archTransforms.push({ x: ax, y: 3, z: 0.2 });
    if (i < archCount - 1) {
      pierTransforms.push({ x: wingX - wingW / 2 + spacing * (i + 1), y: 3, z: 0.3 });
    }
  }

  // Recessed arches
  instanced(root, new THREE.BoxGeometry(spacing * 0.7, 5, 0.3), glass, archTransforms, `Arcade arches ${label}`);

  // Piers between arches
  instanced(root, new THREE.BoxGeometry(0.6, 6, 0.5), stone, pierTransforms, `Arcade piers ${label}`);

  // Arch lintel band
  box(root, wingW, 0.4, 0.4, wingX, 6, 0.2, trim, `Arcade lintel ${label}`);
}

function buildLancetWindows(root, m, wingX, wingW, height, label) {
  const glass = m.glowGlass;
  const trim = m.warmStone;
  const bayCount = Math.floor(wingW / 3);
  const spacing = wingW / bayCount;

  const winTransforms = [];
  const traceryTransforms = [];

  for (let floor = 0; floor < 3; floor++) {
    const wy = 9 + floor * 4.5;
    for (let bay = 0; bay < bayCount; bay++) {
      const wx = wingX - wingW / 2 + spacing * (bay + 0.5);
      winTransforms.push({ x: wx, y: wy, z: 0.15 });
      traceryTransforms.push({ x: wx, y: wy + 0.8, z: 0.2 });
    }
  }

  // Lancet windows (tall, narrow, pointed)
  instanced(root, new THREE.BoxGeometry(0.8, 2.5, 0.15), glass, winTransforms, `Lancet windows ${label}`);

  // Tracery mullions
  instanced(root, new THREE.BoxGeometry(0.08, 2.5, 0.08), trim, traceryTransforms, `Lancet tracery ${label}`);
}

function buildButtresses(root, m, eastX, eastW, westX, westW, height) {
  const stone = m.limestone;
  const trim = m.warmStone;

  const positions = [
    eastX - eastW / 2, eastX + eastW / 2,
    westX - westW / 2, westX + westW / 2,
    0, // between wings
  ];

  for (const bx of positions) {
    box(root, 0.8, height, 1.2, bx, height / 2, 0.4, stone, 'Gothic buttress');
    // Pinnacle on top
    cone(root, 0.5, 2.5, bx, height + 1.25, 0.4, trim, 6, 'Buttress pinnacle');
    sphere(root, 0.15, bx, height + 2.8, 0.4, m.gold, 'Pinnacle finial');
  }
}

function buildFacadeNiches(root, m, eastX, eastW, westX, westW, height) {
  const dark = m.dark;
  const gold = m.gold;

  const niches = [];
  const statues = [];

  // Niches between windows on both wings
  for (const [wx, ww] of [[eastX, eastW], [westX, westW]]) {
    const count = Math.floor(ww / 4);
    for (let i = 0; i < count; i++) {
      const nx = wx - ww / 2 + (ww / count) * (i + 0.5);
      niches.push({ x: nx, y: height - 4, z: 0.2 });
      statues.push({ x: nx, y: height - 4, z: 0.35 });
    }
  }

  instanced(root, new THREE.BoxGeometry(0.6, 1.8, 0.3), dark, niches, 'Facade statue niches');
  instanced(root, new THREE.BoxGeometry(0.25, 1.2, 0.15), gold, statues, 'Facade gilded statues');
}

function buildParapet(root, m, wingX, wingW, height, label) {
  const stone = m.limestone;

  const merlonCount = Math.floor(wingW / 1.2);
  const merlonTransforms = [];
  for (let i = 0; i < merlonCount; i++) {
    merlonTransforms.push({
      x: wingX - wingW / 2 + 0.6 + i * 1.2,
      y: height + 0.5,
      z: 0.3,
    });
  }
  instanced(root, new THREE.BoxGeometry(0.6, 0.8, 0.4), stone, merlonTransforms, `Parapet merlons ${label}`);
}

function buildTower(root, m, towerX, towerW, depth) {
  const stone = m.limestone;
  const trim = m.warmStone;
  const darkStone = m.dark;
  const gold = m.gold;
  const glass = m.glowGlass;
  const roofMat = m.slate;

  const tower = new THREE.Group();
  tower.name = 'Town Hall 96m asymmetrical Gothic tower';
  tower.position.set(towerX, 0, -depth / 2 + 4.5);
  root.add(tower);

  // --- Tower shaft (square, 56m to first setback) ---
  box(tower, towerW, 56, towerW, 0, 28, 0, stone, 'Tower square shaft');

  // --- Corner quoins ---
  const quoinTransforms = [];
  for (let row = 0; row < 20; row++) {
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      quoinTransforms.push({
        x: sx * (towerW / 2 - 0.2),
        y: 2 + row * 2.7,
        z: sz * (towerW / 2 - 0.2),
      });
    }
  }
  instanced(tower, new THREE.BoxGeometry(0.42, 0.9, 0.42), trim, quoinTransforms, 'Tower corner quoins');

  // --- Main portal (ogival, pointed arch) ---
  box(tower, 4.6, 9.5, 0.5, 0, 4.75, towerW / 2 + 0.15, glass, 'Main portal recess');

  // Portal steps
  for (let i = 0; i < 3; i++) {
    box(tower, 5.4 - i * 0.8, 0.22, 0.7, 0, 0.11 + i * 0.22, towerW / 2 + 0.55 + i * 0.55, darkStone, 'Portal step');
  }

  // Portal archivolt (pointed arch surround)
  const archivoltShape = pointedArchShape(5.5, 11);
  shapeMesh(tower, archivoltShape, trim, 0, 0, towerW / 2 + 0.3, 'Portal archivolt');

  // --- Tower lancet windows ---
  for (let level = 0; level < 4; level++) {
    const ly = 15 + level * 10;
    for (const [sx, sz, ry] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) {
      const wx = sx * (towerW / 2 + 0.1);
      const wz = sz * (towerW / 2 + 0.1);
      const win = box(tower, 1.2, 3, 0.15, wx, ly, wz, glass, 'Tower lancet');
      win.rotation.y = ry;
    }
  }

  // --- String courses ---
  for (let i = 0; i < 5; i++) {
    box(tower, towerW + 0.4, 0.3, towerW + 0.4, 0, 12 + i * 11, 0, trim, 'Tower string course');
  }

  // --- Belfry section (56-75m): openwork with louvers ---
  box(tower, towerW - 1, 19, towerW - 1, 0, 65.5, 0, stone, 'Belfry stage');

  // Belfry louvered openings on each face
  for (const [sx, sz, ry] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) {
    const lx = sx * ((towerW - 1) / 2 + 0.1);
    const lz = sz * ((towerW - 1) / 2 + 0.1);
    for (let i = 0; i < 3; i++) {
      const louver = box(tower, 1.5, 0.3, 0.1, lx, 60 + i * 1.2, lz, darkStone, 'Belfry louver');
      louver.rotation.y = ry;
    }
  }

  // --- Octagonal lantern (75-88m) ---
  cylinder(tower, towerW * 0.4, towerW * 0.45, 13, 0, 81.5, 0, stone, 8, 'Octagonal lantern');

  // Lantern corner turrets
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tx = Math.cos(a) * towerW * 0.35;
    const tz = Math.sin(a) * towerW * 0.35;
    cylinder(tower, 0.4, 0.5, 4, tx, 88, tz, stone, 8, 'Lantern turret');
    cone(tower, 0.5, 2, tx, 91, tz, roofMat, 8, 'Turret spire');
    sphere(tower, 0.12, tx, 92.2, tz, gold, 'Turret finial');
  }

  // --- Openwork spire (88-96m) ---
  // Central spire mast
  cylinder(tower, 0.3, 0.5, 8, 0, 92, 0, trim, 8, 'Spire mast');

  // Spire ribs (openwork)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = cylinder(tower, 0.08, 0.15, 8, Math.cos(a) * 1.5, 92, Math.sin(a) * 1.5, trim, 6, 'Spire rib');
    rib.rotation.z = Math.cos(a) * 0.15;
    rib.rotation.x = Math.sin(a) * 0.15;
  }

  // --- Gilded orb and Saint Michael (96m+) ---
  sphere(tower, 0.5, 0, 96.15, 0, gold, 'Spire gilded orb', 12, 10);

  // Saint Michael figure (simplified)
  box(tower, 0.3, 1.2, 0.2, 0, 97.2, 0, gold, 'Saint Michael figure');
  sphere(tower, 0.15, 0, 98, 0, gold, 'Saint Michael head');

  // Raised sword
  box(tower, 0.05, 1.0, 0.05, 0.3, 97.8, 0, gold, 'Saint Michael sword')
    .rotation.z = -0.3;

  // Dragon beneath
  sphere(tower, 0.2, 0, 96.5, 0.3, gold, 'Saint Michael dragon', 8, 6);
}
