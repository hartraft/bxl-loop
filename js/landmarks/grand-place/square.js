import * as THREE from 'three/webgpu';
import { box, cylinder, sphere, instanced } from './geometry-utils.js';
import { STREET_ENTRANCES, FRONTAGES } from './guild-houses-data.js';

// Grand-Place square: paving, street furniture, UNESCO plaques, street signs.
// The real square measures 110m (E-W) x 68m (N-S), paved edge-to-edge.
// Completely open - no bollards, no corner lanterns.
//
// Local frame: origin at center of square, +X east, +Z south.

export const SQUARE_WIDTH = 110;
export const SQUARE_DEPTH = 68;

export function buildSquare(parent, materials, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Grand-Place pedestrian square';
  parent.add(root);

  buildPaving(root, materials, lod);
  buildStreetFurniture(root, materials, lod);
  buildPlaques(root, materials);
  buildStreetSigns(root, materials);

  return root;
}

// ---------------------------------------------------------------------------
// Paving
// ---------------------------------------------------------------------------

function buildPaving(root, m, lod) {
  // Base paving slab
  box(root, SQUARE_WIDTH, 0.45, SQUARE_DEPTH + 4, 0, -0.225, 0, m.pavingEdge, 'Square stone perimeter');

  if (lod >= 2) return; // LOD2: just the base slab

  // Cobblestone courses - large format calepinage paving
  const cobbleGeo = new THREE.BoxGeometry(6.8, 0.12, 4.1);
  const rows = 15;
  const cols = 16;

  const transformsA = [];
  const transformsB = [];
  const transformsC = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = -51.7 + col * 6.9 + (row % 2) * 0.45;
      const z = -35 + row * 4.9;
      const t = { x, y: -0.06, z, ry: ((row + col) % 3) * 0.025 };
      if (row % 5 === 4) transformsC.push(t);
      else if ((row + col) % 2) transformsA.push(t);
      else transformsB.push(t);
    }
  }

  instanced(root, cobbleGeo, m.pavingA, transformsA, 'Cobblestone courses A');
  instanced(root, cobbleGeo, m.pavingB, transformsB, 'Cobblestone courses B');
  instanced(root, cobbleGeo, m.pavingEdge, transformsC, 'Cobblestone courses C (banded)');

  if (lod >= 1) return; // LOD1: cobbles only, no fine joints

  // Fine paving joints (LOD0 only)
  const jointXTransforms = [];
  const jointZTransforms = [];
  for (let i = 0; i <= 20; i++) {
    jointXTransforms.push({ x: -55 + i * 5.5, y: 0.005, z: 0 });
  }
  for (let i = 0; i <= 14; i++) {
    jointZTransforms.push({ x: 0, y: 0.005, z: -35 + i * 5 });
  }
  instanced(root, new THREE.BoxGeometry(0.07, 0.02, 70), m.pavingEdge, jointXTransforms, 'Paving joints X');
  instanced(root, new THREE.BoxGeometry(109, 0.02, 0.07), m.pavingEdge, jointZTransforms, 'Paving joints Z');

  // Blue-stone sett border along the facades
  const borderTransforms = [];
  const borderSpacing = 0.9;
  // North and south edges
  for (let x = -55; x <= 55; x += borderSpacing) {
    borderTransforms.push({ x, y: 0.02, z: 35.6 });
    borderTransforms.push({ x, y: 0.02, z: -35.6 });
  }
  // East and west edges
  for (let z = -35; z <= 35; z += borderSpacing) {
    borderTransforms.push({ x: 54.6, y: 0.02, z });
    borderTransforms.push({ x: -54.6, y: 0.02, z });
  }
  instanced(root, new THREE.BoxGeometry(0.9, 0.08, 0.9), m.pavingEdge, borderTransforms, 'Blue-stone sett border');

  // Facade kerbs
  box(root, SQUARE_WIDTH, 0.5, 0.5, 0, 0.25, 35.6, m.pavingEdge, 'South facade kerb');
  box(root, SQUARE_WIDTH, 0.5, 0.5, 0, 0.25, -35.6, m.pavingEdge, 'North facade kerb');
  box(root, 0.5, 0.5, SQUARE_DEPTH, -54.6, 0.25, 0, m.pavingEdge, 'West facade kerb');
  box(root, 0.5, 0.5, SQUARE_DEPTH, 54.6, 0.25, 0, m.pavingEdge, 'East facade kerb');

  // Manhole covers
  const manholeTransforms = [];
  for (let i = 0; i < 12; i++) {
    manholeTransforms.push({
      x: -45 + (i % 4) * 30,
      y: 0.03,
      z: -25 + Math.floor(i / 4) * 25,
    });
  }
  instanced(root, new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14), m.dark, manholeTransforms, 'Manhole covers')
    .rotation.x = Math.PI / 2;

  // Central rose (decorative paving medallion at square center)
  buildCentralRose(root, m);
}

function buildCentralRose(root, m) {
  // Concentric rings of contrasting paving at the square center
  for (let ring = 0; ring < 3; ring++) {
    const radius = 2 + ring * 1.5;
    const count = 8 + ring * 4;
    const transforms = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      transforms.push({
        x: Math.cos(a) * radius,
        y: 0.02,
        z: Math.sin(a) * radius,
        ry: a,
      });
    }
    instanced(root, new THREE.BoxGeometry(0.6, 0.06, 0.6), ring % 2 ? m.warmStone : m.pavingEdge, transforms, `Center rose ring ${ring}`);
  }
}

// ---------------------------------------------------------------------------
// Street furniture
// ---------------------------------------------------------------------------

function buildStreetFurniture(root, m, lod) {
  if (lod >= 1) return; // LOD1+: no street furniture

  // Facade floodlight projectors (for night illumination)
  const floodlightTransforms = [];
  for (let i = 0; i < 8; i++) {
    floodlightTransforms.push({ x: -48 + i * 13.7, y: 0.35, z: 35.75, ry: Math.PI });
    floodlightTransforms.push({ x: -48 + i * 13.7, y: 0.35, z: -35.75, ry: 0 });
  }
  for (let i = 0; i < 4; i++) {
    floodlightTransforms.push({ x: -54.75, y: 0.35, z: -24 + i * 16, ry: Math.PI / 2 });
    floodlightTransforms.push({ x: 54.75, y: 0.35, z: -24 + i * 16, ry: -Math.PI / 2 });
  }
  instanced(root, new THREE.BoxGeometry(0.3, 0.4, 0.2), m.glowGlass, floodlightTransforms, 'Facade floodlights');

  // Entrance bollards at street mouths (low, modern)
  const bollardTransforms = [];
  for (const entrance of STREET_ENTRANCES) {
    const f = FRONTAGES[entrance.frontage];
    // Place bollards flanking each entrance
    bollardTransforms.push({ x: entrance.x - 2, y: 0.45, z: 0 });
    bollardTransforms.push({ x: entrance.x + 2, y: 0.45, z: 0 });
  }
  // Note: bollards are placed in frontage-local coords, transformed by parent group
}

// ---------------------------------------------------------------------------
// UNESCO plaques and street signs
// ---------------------------------------------------------------------------

function buildPlaques(root, m) {
  // These are placed by the frontage groups in index.js, not here.
  // This function is a placeholder for square-level plaques.
}

function buildStreetSigns(root, m) {
  // Traditional blue enamel Brussels street signs at each entrance.
  // Placed by frontage groups in index.js.
}

// Build a UNESCO plaque on a frontage group.
// Called from index.js for each street entrance.
export function buildUNESCOPlaque(frontageGroup, x, street, m) {
  const bronze = m.bronze;
  const dark = m.dark;

  // Plaque face
  box(frontageGroup, 0.55, 0.75, 0.08, x, 1.2, 0.12, bronze, `UNESCO plaque – ${street}`);

  // Plaque hood
  box(frontageGroup, 0.7, 0.12, 0.18, x, 1.68, 0.12, bronze, `UNESCO plaque hood – ${street}`);

  // Hood bolts
  for (const [bx, bz] of [[-0.3, 0.2], [0.3, 0.2], [-0.3, 0.04], [0.3, 0.04]]) {
    box(frontageGroup, 0.05, 0.05, 0.05, x + bx, 1.68, bz + 0.12, dark, `Plaque bolt – ${street}`);
  }

  // Plaque frame
  box(frontageGroup, 0.05, 0.6, 0.03, x - 0.42, 1.62, 0.1, bronze, `Plaque frame – ${street}`);
  box(frontageGroup, 0.05, 0.6, 0.03, x + 0.42, 1.62, 0.1, bronze, `Plaque frame – ${street}`);
  box(frontageGroup, 0.89, 0.05, 0.03, x, 1.92, 0.1, bronze, `Plaque frame – ${street}`);
  box(frontageGroup, 0.89, 0.05, 0.03, x, 1.32, 0.1, bronze, `Plaque frame – ${street}`);
}

// Build a traditional blue enamel street sign.
export function buildStreetSign(frontageGroup, x, street, m) {
  const signGlow = m.signGlow;
  const dark = m.dark;

  // Sign post
  cylinder(frontageGroup, 0.04, 0.05, 3.5, x, 1.75, 0.5, dark, 8, `Sign post – ${street}`);

  // Sign board (blue enamel)
  box(frontageGroup, 1.5, 0.42, 0.06, x, 3.2, 0.5, signGlow, `Street sign – ${street}`);

  // Sign rim
  box(frontageGroup, 1.56, 0.48, 0.04, x, 3.2, 0.48, dark, `Sign rim – ${street}`);

  // Post finial
  sphere(frontageGroup, 0.06, x, 3.55, 0.5, dark, `Sign finial – ${street}`);
}
