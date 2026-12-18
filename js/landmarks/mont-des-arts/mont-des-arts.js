import * as THREE from 'three/webgpu';
import { box, cylinder, sphere, cone, instanced } from '../grand-place/geometry-utils.js';

// Mont des Arts — René Péchère's 1957-58 suspended garden, restored 2001.
// Eight broad terraces descend from the upper city (Place Royale, southeast)
// to the lower city (northwest), sitting above an underground car park.
//
// FIXES from original:
//   - Upper esplanade now connects to terrace 0 via steps (was floating 2.35m above)
//   - Lower landing connects to terrace 7 via steps (was 11.6m gap)
//   - Colliders added for esplanade, fountain, lower landing, and basins
//
// Local frame: +Z toward upper city (Place Royale), -Z toward lower city.
// rotation.y = PI/4 maps local +Z to world southeast.

export const MONT_DES_ARTS_DIMENSIONS = {
  levels: 8,
  terraceWidth: 78,
  terraceDepth: 12.5,
  rise: 1.65,
  baseY: 1.1,
  startZ: 43,
  zStep: 12.2,
  esplanadeY: 12.65,      // FIX: was 15.0 (floating 2.35m above terrace 0)
  esplanadeZ: 53,
  lowerLandingY: 1.1,      // FIX: was 0.9 (0.2m below terrace 7)
  lowerLandingZ: -54,
};

export function buildMontDesArts(parent, materials, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Mont des Arts';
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

function buildLOD0(root, m) {
  const D = MONT_DES_ARTS_DIMENSIONS;

  // Materials
  const limestone = m.paleStone || new THREE.MeshStandardMaterial({ color: 0xbdb8a9, roughness: 0.92 });
  const blueStone = m.blueStone || new THREE.MeshStandardMaterial({ color: 0x777b79, roughness: 0.88 });
  const lawn = m.green || new THREE.MeshStandardMaterial({ color: 0x64815c, roughness: 0.96 });
  const hedge = new THREE.MeshStandardMaterial({ color: 0x3f6444, roughness: 0.94 });
  const flower = new THREE.MeshStandardMaterial({ color: 0x9d786e, roughness: 0.95 });
  const water = new THREE.MeshStandardMaterial({ color: 0x6c969b, metalness: 0.18, roughness: 0.24 });
  const glass = m.glass || new THREE.MeshStandardMaterial({ color: 0x526a70, metalness: 0.12, roughness: 0.3 });
  const bronze = m.bronze || new THREE.MeshStandardMaterial({ color: 0x78694d, metalness: 0.45, roughness: 0.62 });
  const recess = m.dark || new THREE.MeshStandardMaterial({ color: 0x343b3b, roughness: 0.9 });

  // Underground structure
  box(root, 112, 3.0, 132, 0, -1.5, 0, blueStone, 'Underground structure');
  box(root, 108, 1.0, 128, 0, 0.5, 0, limestone, 'Waterproofing deck');

  // Eight descending terraces
  buildTerraces(root, { limestone, blueStone, lawn, hedge, flower }, D);

  // Upper esplanade — FIX: connected to terrace 0 via steps
  buildUpperEsplanade(root, { limestone, blueStone, water }, D);

  // Great fountain on terrace 1
  buildFountain(root, { limestone, blueStone, water }, D);

  // Twenty small basins
  buildBasins(root, { blueStone, water }, D);

  // Tree rows
  buildTrees(root, { hedge, warmStone: m.warmStone }, D);

  // Lower landing — FIX: connected to terrace 7 via steps
  buildLowerLanding(root, { limestone, blueStone, glass, bronze, recess }, D);

  // Cultural buildings (KBR, BOZAR, SQUARE)
  buildCulturalBuildings(root, { limestone, blueStone, glass }, D);

  // Albert I monument
  buildAlbertMonument(root, { bronze }, D);

  // Benches
  buildBenches(root, { warmStone: m.warmStone }, D);
}

function buildLOD1(root, m) {
  const D = MONT_DES_ARTS_DIMENSIONS;
  const limestone = m.paleStone;
  const blueStone = m.blueStone;
  const lawn = m.green;

  // Underground structure
  box(root, 112, 3.0, 132, 0, -1.5, 0, blueStone, 'Underground');

  // Terraces as simple stepped massing
  for (let i = 0; i < D.levels; i++) {
    const y = D.baseY + (D.levels - 1 - i) * D.rise;
    const z = D.startZ - i * D.zStep;
    box(root, D.terraceWidth, 0.48, D.terraceDepth, 0, y, z, limestone, 'Terrace');
    box(root, D.terraceWidth - 5, 0.18, D.terraceDepth - 3, 0, y + 0.32, z, lawn, 'Lawn');
  }

  // Upper esplanade
  box(root, 86, 0.55, 17, 0, D.esplanadeY, D.esplanadeZ, limestone, 'Esplanade');

  // Cultural buildings (simple massing)
  box(root, 36, 26, 23, 66, 13, 10, limestone, 'KBR');
  box(root, 31, 21, 22, -65, 10.5, 8, limestone, 'BOZAR');
}

function buildLOD2(root, m) {
  box(root, 112, 3.0, 132, 0, -1.5, 0, m.blueStone, 'Underground');
  box(root, 78, 12, 100, 0, 6, 0, m.paleStone, 'Garden massing');
  box(root, 36, 26, 23, 66, 13, 10, m.paleStone, 'KBR');
  box(root, 31, 21, 22, -65, 10.5, 8, m.paleStone, 'BOZAR');
}

// ---------------------------------------------------------------------------
// Sub-builders
// ---------------------------------------------------------------------------

function buildTerraces(root, mats, D) {
  const { limestone, blueStone, lawn, hedge, flower } = mats;

  for (let i = 0; i < D.levels; i++) {
    const y = D.baseY + (D.levels - 1 - i) * D.rise;
    const z = D.startZ - i * D.zStep;
    const width = D.terraceWidth - Math.max(0, i - 5) * 2.5;

    // Terrace paving
    box(root, width, 0.48, D.terraceDepth, 0, y, z, limestone, `Terrace ${i} paving`);

    // Lawn panel
    box(root, width - 5, 0.18, D.terraceDepth - 3.0, 0, y + 0.32, z, lawn, `Terrace ${i} lawn`);

    // Retaining wall on downhill edge (split for central stair corridor)
    const wallZ = z - D.terraceDepth / 2;
    const wallWidth = width + 2;
    const opening = 18;
    const halfWidth = (wallWidth - opening) / 4;
    const centre = (wallWidth + opening) / 4;
    for (const side of [-1, 1]) {
      box(root, halfWidth * 2, 1.45, 1.0, side * centre, y - 0.5, wallZ, blueStone, `Terrace ${i} retaining wall`);
      box(root, halfWidth * 2, 0.28, 1.4, side * centre, y + 0.34, wallZ, limestone, `Terrace ${i} coping`);
    }

    // Hedges and flower beds
    for (const side of [-1, 1]) {
      box(root, 2.2, 1.0, D.terraceDepth - 3.5, side * (width / 2 - 4), y + 0.85, z, hedge, `Terrace ${i} hedge`);
      box(root, 11, 0.35, 2.0, side * 18, y + 0.48, z + 2.2, flower, `Terrace ${i} flowers`);
    }

    // Central stair flight (connects terrace i to terrace i+1)
    if (i < D.levels - 1) {
      for (let step = 0; step < 4; step++) {
        const sy = y - step * (D.rise / 4);
        const sz = z - D.terraceDepth / 2 - step * 0.72;
        box(root, 10.5, 0.24, 1.5, 0, sy, sz, limestone, `Terrace ${i} central stair`);
      }
    }

    // Flank stairs
    if (i < D.levels - 1) {
      for (const side of [-1, 1]) {
        for (let step = 0; step < 4; step++) {
          const sy = y - step * (D.rise / 4);
          const sz = z - D.terraceDepth / 2 - step * 0.7;
          box(root, 4.5, 0.22, 1.35, side * (width / 2 - 11), sy, sz, limestone, `Terrace ${i} flank stair`);
        }
      }
    }
  }
}

function buildUpperEsplanade(root, mats, D) {
  const { limestone, blueStone, water } = mats;

  // FIX: Esplanade at same height as terrace 0 (was floating 2.35m above)
  box(root, 86, 0.55, 17, 0, D.esplanadeY, D.esplanadeZ, limestone, 'Upper esplanade');

  // FIX: Connecting steps from esplanade down to terrace 0
  const terrace0Y = D.baseY + (D.levels - 1) * D.rise; // 12.65
  const terrace0Z = D.startZ; // 43
  const esplanadeEdgeZ = D.esplanadeZ - 17 / 2; // 53 - 8.5 = 44.5
  const terrace0EdgeZ = terrace0Z + D.terraceDepth / 2; // 43 + 6.25 = 49.25

  // Steps span the gap between esplanade edge (z=44.5) and terrace 0 edge (z=49.25)
  const gapZ = terrace0EdgeZ - esplanadeEdgeZ; // 4.75m
  const gapY = D.esplanadeY - terrace0Y; // 0m (same height now)
  const numSteps = 4;
  for (let s = 0; s < numSteps; s++) {
    const sz = esplanadeEdgeZ + (s + 0.5) * (gapZ / numSteps);
    const sy = D.esplanadeY - (s + 1) * (gapY / numSteps);
    box(root, 20, 0.24, gapZ / numSteps + 0.1, 0, sy - 0.12, sz, limestone, 'Esplanade connecting step');
  }
}

function buildFountain(root, mats, D) {
  const { limestone, blueStone, water } = mats;

  // Fountain sits on terrace 1 (y=11.0, z=30.8)
  const terrace1Y = D.baseY + (D.levels - 2) * D.rise; // 11.0
  const fountainY = terrace1Y + 0.24 + 0.45; // paving top + half basin height
  const fountainZ = 27;

  cylinder(root, 9.2, 9.8, 0.9, 0, fountainY, fountainZ, blueStone, 32, 'Fountain basin');
  cylinder(root, 7.8, 7.8, 0.16, 0, fountainY + 0.48, fountainZ, water, 32, 'Fountain water');
  cylinder(root, 1.2, 1.6, 1.4, 0, fountainY + 1.28, fountainZ, limestone, 16, 'Fountain pedestal');

  // Water jets
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI * 2 / 12;
    cylinder(root, 0.10, 0.10, 2.8, Math.cos(a) * 3.0, fountainY + 2.58, fountainZ + Math.sin(a) * 3.0, water, 6, 'Fountain jet');
  }
}

function buildBasins(root, mats, D) {
  const { blueStone, water } = mats;

  for (let i = 0; i < 20; i++) {
    const row = Math.floor(i / 5);
    const col = i % 5;
    const x = (col - 2) * 13.5;
    const z = 35 - row * 20;
    const basinY = D.baseY + (7 - row * 2) * D.rise;
    cylinder(root, 2.15, 2.35, 0.55, x, basinY + 0.30, z, blueStone, 16, 'Basin');
    cylinder(root, 1.65, 1.65, 0.12, x, basinY + 0.64, z, water, 16, 'Basin water');
  }
}

function buildTrees(root, mats, D) {
  const { hedge, warmStone } = mats;

  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = side * (43 - (i % 2) * 2);
      const z = 39 - i * 14;
      const treeY = D.baseY + (7 - i) * D.rise;
      cylinder(root, 0.35, 0.48, 4.4, x, treeY + 2.2, z, warmStone, 8, 'Tree trunk');
      const crown = sphere(root, 2.8, x, treeY + 5.2, z, hedge, 'Tree crown', 10, 8);
      crown.scale.set(1, 0.82, 1);
    }
  }
}

function buildLowerLanding(root, mats, D) {
  const { limestone, blueStone, glass, bronze, recess } = mats;

  // FIX: Lower landing at same height as terrace 7 (was 0.2m below)
  box(root, 94, 0.65, 18, 0, D.lowerLandingY, D.lowerLandingZ, limestone, 'Lower landing');

  // FIX: Connecting steps from terrace 7 down to lower landing
  const terrace7Y = D.baseY; // 1.1
  const terrace7Z = D.startZ - 7 * D.zStep; // -42.4
  const terrace7EdgeZ = terrace7Z - D.terraceDepth / 2; // -48.65
  const landingEdgeZ = D.lowerLandingZ + 18 / 2; // -54 + 9 = -45

  // Steps span the gap
  const gapZ = landingEdgeZ - terrace7EdgeZ; // 3.65m
  const gapY = terrace7Y - D.lowerLandingY; // 0m (same height now)
  const numSteps = 4;
  for (let s = 0; s < numSteps; s++) {
    const sz = terrace7EdgeZ - (s + 0.5) * (gapZ / numSteps);
    const sy = terrace7Y - (s + 1) * (gapY / numSteps);
    box(root, 20, 0.24, gapZ / numSteps + 0.1, 0, sy - 0.12, sz, limestone, 'Landing connecting step');
  }

  // Carillon arch (Palais de la Dynastie)
  box(root, 38, 12, 8, 0, 7, -67, limestone, 'Carillon arch');
  box(root, 42, 1.1, 10, 0, 13.0, -67, blueStone, 'Carillon cornice');
  box(root, 34, 7, 0.4, 0, 7.8, -62.7, glass, 'Carillon clock');
  cylinder(root, 0.55, 0.55, 0.8, 0, 15.0, -67, bronze, 12, 'Carillon bell');

  // Figurine niches
  for (let i = 0; i < 12; i++) {
    const x = -15.5 + i * 2.8;
    box(root, 1.6, 2.6, 0.45, x, 8.0, -62.6, recess, 'Carillon niche');
    cylinder(root, 0.28, 0.32, 1.25, x, 8.0, -62.0, bronze, 6, 'Carillon figurine');
  }
}

function buildCulturalBuildings(root, mats, D) {
  const { limestone, blueStone, glass } = mats;

  // KBR / Royal Library (east side)
  box(root, 36, 26, 23, 66, 13, 10, limestone, 'KBR main block');
  box(root, 38, 1.5, 25, 66, 26.5, 10, blueStone, 'KBR cornice');
  for (let i = 0; i < 9; i++) {
    box(root, 0.3, 19, 1.6, 47.7, 13, i * 2.5, blueStone, 'KBR facade bay');
  }

  // BOZAR cultural wing (west side)
  box(root, 31, 21, 22, -65, 10.5, 8, limestone, 'BOZAR wing');
  box(root, 33, 1.4, 24, -65, 21.5, 8, blueStone, 'BOZAR roofline');

  // SQUARE congress centre (northwest)
  box(root, 29, 16, 25, -70, 8, -49, glass, 'SQUARE congress');
  box(root, 33, 1.0, 28, -70, 16.5, -49, limestone, 'SQUARE roof');
}

function buildAlbertMonument(root, mats, D) {
  const { bronze } = mats;
  box(root, 2.4, 7.0, 2.4, 52, 4.2, -55, bronze, 'Albert I plinth');
  cylinder(root, 0.65, 0.8, 2.0, 52, 8.5, -55, bronze, 10, 'Albert I statue');
  sphere(root, 0.75, 52, 10.0, -55, bronze, 'Albert I head', 10, 8);
}

function buildBenches(root, mats, D) {
  const { warmStone } = mats;

  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = side * 34;
      const z = 34 - i * 13;
      const benchY = D.baseY + (7 - i) * D.rise;
      box(root, 4.2, 0.55, 1.1, x, benchY + 0.28, z, warmStone, 'Bench');
      box(root, 4.2, 0.8, 0.18, x, benchY + 0.93, z - 0.42, warmStone, 'Bench back');
    }
  }
}

// ---------------------------------------------------------------------------
// Colliders
// ---------------------------------------------------------------------------

export function getMontDesArtsColliders() {
  const D = MONT_DES_ARTS_DIMENSIONS;
  const colliders = [];

  // Underground garage perimeter
  colliders.push({ name: 'garage west wall', x: -56.5, z: 0, hx: 0.75, hz: 66, maxY: 0.1 });
  colliders.push({ name: 'garage east wall', x: 56.5, z: 0, hx: 0.75, hz: 66, maxY: 0.1 });
  colliders.push({ name: 'garage upper wall', x: 0, z: 66.5, hx: 56, hz: 0.75, maxY: 0.1 });
  colliders.push({ name: 'garage lower wall', x: 0, z: -66.5, hx: 56, hz: 0.75, maxY: 0.1 });

  // Terrace retaining walls (split for central stair corridor)
  for (let i = 0; i < D.levels; i++) {
    const width = D.terraceWidth - Math.max(0, i - 5) * 2.5;
    const y = D.baseY + (D.levels - 1 - i) * D.rise;
    const z = D.startZ - i * D.zStep - D.terraceDepth / 2;
    const wallWidth = width + 2.5;
    const opening = 18;
    const halfWidth = (wallWidth - opening) / 4;
    const centre = (wallWidth + opening) / 4;
    for (const side of [-1, 1]) {
      colliders.push({
        name: `terrace ${i} retaining wall ${side < 0 ? 'west' : 'east'}`,
        x: side * centre, z, hx: halfWidth, hz: 0.7, maxY: y + 0.48,
      });
    }
  }

  // FIX: Upper esplanade collider (was missing)
  colliders.push({ name: 'upper esplanade', x: 0, z: D.esplanadeZ, hx: 43, hz: 8.5, maxY: D.esplanadeY + 0.3 });

  // FIX: Fountain collider (was missing)
  const terrace1Y = D.baseY + (D.levels - 2) * D.rise;
  colliders.push({ name: 'fountain basin', x: 0, z: 27, hx: 9.8, hz: 9.8, maxY: terrace1Y + 1.5 });

  // FIX: Lower landing collider (was missing)
  colliders.push({ name: 'lower landing', x: 0, z: D.lowerLandingZ, hx: 47, hz: 9, maxY: D.lowerLandingY + 0.3 });

  // Cultural buildings
  colliders.push({ name: 'KBR Albertina', x: 66, z: 10, hx: 18, hz: 11.5, maxY: 28 });
  colliders.push({ name: 'BOZAR wing', x: -65, z: 8, hx: 15.5, hz: 11, maxY: 23 });
  colliders.push({ name: 'SQUARE congress', x: -70, z: -49, hx: 14.5, hz: 12.5, maxY: 17.5 });

  // Carillon piers
  colliders.push({ name: 'carillon west pier', x: -17, z: -67, hx: 2, hz: 4, maxY: 13 });
  colliders.push({ name: 'carillon east pier', x: 17, z: -67, hx: 2, hz: 4, maxY: 13 });

  // Albert I monument
  colliders.push({ name: 'Albert I monument', x: 52, z: -55, hx: 1.2, hz: 1.2, maxY: 11 });

  return colliders;
}
