import * as THREE from 'three/webgpu';
import { box, cylinder, sphere, cone, instanced, shapeMesh } from '../grand-place/geometry-utils.js';

// Royal Palace surroundings: Brussels Park, Place des Palais, and the
// surrounding buildings (Academy Palace, BELvue, Palace of the Nation).
//
// Local frame: same as the palace — +X east, +Z north (toward the park).

export function buildPalaceSurroundings(parent, materials, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Royal Palace Surroundings';
  parent.add(root);

  if (lod >= 2) {
    buildLOD2(root, materials);
    return root;
  }

  buildPlaceDesPalais(root, materials, lod);
  buildBrusselsPark(root, materials, lod);
  buildSurroundingBuildings(root, materials, lod);

  return root;
}

// ---------------------------------------------------------------------------
// Place des Palais — the 70 x 350m paved square in front of the palace
// ---------------------------------------------------------------------------

function buildPlaceDesPalais(root, m, lod) {
  // Paved apron
  box(root, 350, 0.3, 70, 0, -0.15, 36, m.pavingEdge, 'Place des Palais apron');

  if (lod >= 1) return; // LOD1+: just the apron

  // Blue-stone sett paving (instanced)
  const settTransforms = [];
  for (let row = 0; row < 44; row++) {
    for (let col = 0; col < 60; col++) {
      settTransforms.push({
        x: -84 + col * 2.9 + (row % 2) * 0.3,
        y: -0.02,
        z: 15 + row * 0.95,
        ry: ((row + col) % 3) * 0.02,
      });
    }
  }
  // Extended sett fields east and west
  for (const side of [-1, 1]) {
    for (let row = 0; row < 44; row++) {
      for (let col = 0; col < 30; col++) {
        settTransforms.push({
          x: side * (86 + col * 2.9 + (row % 2) * 0.3),
          y: -0.02,
          z: 15 + row * 0.95,
        });
      }
    }
  }

  instanced(root, new THREE.BoxGeometry(0.9, 0.07, 0.9), m.pavingB, settTransforms, 'Place des Palais setts');
}

// ---------------------------------------------------------------------------
// Brussels Park — 13.1 ha neoclassical park north of the palace
// ---------------------------------------------------------------------------

function buildBrusselsPark(root, m, lod) {
  // Park lawn
  box(root, 344, 0.24, 340, 0, 0, 232, m.parkLawn, 'Brussels Park lawn');

  if (lod >= 2) return;

  // Central avenue to the main pond
  box(root, 12, 0.08, 176, 0, 0.06, 150, m.pavingA, 'Park central avenue');

  // Main pond with fountain (1855)
  cylinder(root, 16, 16.6, 1.0, 0, 0.5, 150, m.paleStone, 20, 'Park pond rim');
  cylinder(root, 15.4, 15.4, 0.5, 0, 0.55, 150, m.parkWater, 20, 'Park pond water');

  if (lod >= 1) return;

  // Fountain jet
  cylinder(root, 0.22, 0.55, 6.5, 0, 3.4, 150, m.parkWater, 8, 'Park fountain jet');
  cone(root, 1.6, 2.2, 0, 6.6, 150, m.parkWater, 8, 'Park fountain spray');

  // Octagonal basin (1780) with Hermes busts
  cylinder(root, 13, 13.6, 0.9, 0, 0.45, 262, m.paleStone, 8, 'Octagonal basin rim');
  cylinder(root, 12.4, 12.4, 0.4, 0, 0.5, 262, m.parkWater, 8, 'Octagonal basin water');

  const bustTransforms = [];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    bustTransforms.push({ x: Math.cos(a) * 13.6, y: 1.5, z: 262 + Math.sin(a) * 13.6 });
  }
  instanced(root, new THREE.SphereGeometry(0.5, 8, 6), m.paleStone, bustTransforms, 'Hermes busts');

  // Bandstands
  buildBandstand(root, m, -46, 150, 12, 'Main bandstand');
  buildBandstand(root, m, 46, 210, 8, 'Vauxhall bandstand');

  // Perimeter railings (Suys, 1849)
  buildParkRailings(root, m);

  // Statues (~60 Greco-Roman sculptures)
  const statueTransforms = [];
  const figureTransforms = [];
  for (let i = 0; i < 60; i++) {
    const sx = -150 + (i % 10) * 33.3;
    const sz = 84 + Math.floor(i / 10) * 31;
    statueTransforms.push({ x: sx, y: 0.8, z: sz });
    figureTransforms.push({ x: sx, y: 2.05, z: sz });
  }
  instanced(root, new THREE.CylinderGeometry(0.55, 0.75, 1.6, 6), m.paleStone, statueTransforms, 'Park statue pedestals');
  instanced(root, new THREE.SphereGeometry(0.55, 8, 6), m.paleStone, figureTransforms, 'Park statue figures');

  // Radiating avenues from the main pond
  for (const ra of [Math.PI * 0.72, Math.PI * 0.28, Math.PI / 2]) {
    const avLen = 120;
    const av = box(root, 8, 0.07, avLen, Math.cos(ra) * avLen / 2, 0.07, 150 + Math.sin(ra) * avLen / 2, m.pavingA, 'Park radiating avenue');
    av.rotation.y = Math.PI / 2 - ra;
  }

  // Tree-lined avenues
  const trunkTransforms = [];
  const canopyTransforms = [];
  for (let tz = 70; tz <= 390; tz += 16) {
    for (const tx of [-9, 9]) {
      trunkTransforms.push({ x: tx, y: 1.6, z: tz });
      canopyTransforms.push({ x: tx, y: 4.2, z: tz });
    }
  }
  instanced(root, new THREE.CylinderGeometry(0.22, 0.3, 3.2, 6), m.dark, trunkTransforms, 'Park tree trunks');
  instanced(root, new THREE.SphereGeometry(1.9, 6, 4), m.green, canopyTransforms, 'Park tree canopies');
}

function buildBandstand(root, m, x, z, sides, name) {
  cylinder(root, 6.2, 6.8, 0.5, x, 0.25, z, m.paleStone, sides, `${name} base`);
  cylinder(root, 3.4, 3.8, 4.2, x, 2.6, z, m.dark, sides, `${name} kiosk`);
  cone(root, 4.6, 2.4, x, 6.0, z, m.roof, sides, `${name} roof`);
}

function buildParkRailings(root, m) {
  const postTransforms = [];

  // North and south edges
  for (let rx = -172; rx <= 172; rx += 2.4) {
    postTransforms.push({ x: rx, y: 0.55, z: 62 });
    postTransforms.push({ x: rx, y: 0.55, z: 402 });
  }

  // East and west edges
  for (let rz = 64.4; rz <= 400; rz += 2.4) {
    postTransforms.push({ x: -172, y: 0.55, z: rz });
    postTransforms.push({ x: 172, y: 0.55, z: rz });
  }

  instanced(root, new THREE.BoxGeometry(0.12, 1.1, 0.12), m.dark, postTransforms, 'Park railing posts');

  // Top rails
  box(root, 344, 0.1, 0.3, 0, 1.15, 62, m.dark, 'Park south rail');
  box(root, 344, 0.1, 0.3, 0, 1.15, 402, m.dark, 'Park north rail');
  box(root, 0.3, 0.1, 340, -172, 1.15, 232, m.dark, 'Park west rail');
  box(root, 0.3, 0.1, 340, 172, 1.15, 232, m.dark, 'Park east rail');

  // Main gates on axis
  for (const gz of [62, 402]) {
    for (const gx of [-6, 6]) {
      box(root, 1.2, 3.2, 0.4, gx, 1.6, gz, m.paleStone, 'Park gate pier');
    }
    box(root, 14, 0.5, 0.5, 0, 3.4, gz, m.dark, 'Park gate lintel');
  }
}

// ---------------------------------------------------------------------------
// Surrounding buildings
// ---------------------------------------------------------------------------

function buildSurroundingBuildings(root, m, lod) {
  // Academy Palace (east end of Place des Palais)
  buildAcademyPalace(root, m, lod);

  // BELvue museum (west end)
  buildBELvue(root, m, lod);

  // Palace of the Nation (across the park)
  buildPalaceOfNation(root, m, lod);
}

function buildAcademyPalace(root, m, lod) {
  const x = -168;
  const z = 36;

  box(root, 64, 18, 30, x, 9, z, m.paleStone, 'Academy Palace block');
  box(root, 66, 1.0, 32, x, 18.5, z, m.warmStone, 'Academy Palace cornice');

  if (lod >= 1) return;

  box(root, 66, 3.0, 32.4, x, 20.5, z, m.paleStone, 'Academy Palace attic');

  // Portico columns
  const colTransforms = [];
  for (let i = 0; i < 4; i++) {
    colTransforms.push({ x: x - 6 + i * 4, y: 6, z: z - 16.5 });
  }
  instanced(root, new THREE.CylinderGeometry(0.7, 0.85, 12, 10), m.paleStone, colTransforms, 'Academy portico columns');

  // Pediment
  const shape = new THREE.Shape();
  shape.moveTo(-8, 0); shape.lineTo(8, 0); shape.lineTo(0, 3.4); shape.closePath();
  shapeMesh(root, shape, m.warmStone, x, 12.2, z - 16.4, 'Academy pediment');

  // Windows
  const winTransforms = [];
  for (let i = 0; i < 7; i++) {
    const wx = x - 24 + i * 8;
    winTransforms.push({ x: wx, y: 11, z: z - 15.1 });
    winTransforms.push({ x: wx, y: 5, z: z - 15.1 });
  }
  instanced(root, new THREE.BoxGeometry(2.2, 5.0, 0.2), m.glass, winTransforms, 'Academy windows');
}

function buildBELvue(root, m, lod) {
  const x = 168;
  const z = 36;

  box(root, 36, 22, 28, x, 11, z, m.paleStone, 'BELvue block');
  box(root, 38, 1.0, 30, x, 22.5, z, m.warmStone, 'BELvue cornice');
  cone(root, 20, 6, x, 27, z, m.roof, 4, 'BELvue roof');

  if (lod >= 1) return;

  const winTransforms = [];
  for (let i = 0; i < 5; i++) {
    const wx = x - 13 + i * 6.5;
    winTransforms.push({ x: wx, y: 15, z: z - 13.9 });
    winTransforms.push({ x: wx, y: 7.5, z: z - 13.9 });
    winTransforms.push({ x: wx, y: 20, z: z - 13.9 });
  }
  instanced(root, new THREE.BoxGeometry(2.0, 4.0, 0.2), m.glass, winTransforms, 'BELvue windows');
}

function buildPalaceOfNation(root, m, lod) {
  const z = 420;

  box(root, 60, 22, 34, 0, 11, z, m.plaster, 'Palace of Nation central');
  box(root, 40, 16, 26, -70, 8, z, m.plaster, 'Palace of Nation west wing');
  box(root, 40, 16, 26, 70, 8, z, m.plaster, 'Palace of Nation east wing');

  if (lod >= 1) return;

  // Central pediment
  const shape = new THREE.Shape();
  shape.moveTo(-15, 0); shape.lineTo(15, 0); shape.lineTo(0, 5); shape.closePath();
  shapeMesh(root, shape, m.warmStone, 0, 22, z - 17.1, 'Palace of Nation pediment');

  // Columns
  const colTransforms = [];
  for (let i = 0; i < 6; i++) {
    colTransforms.push({ x: -12.5 + i * 5, y: 11, z: z - 18 });
  }
  instanced(root, new THREE.CylinderGeometry(0.8, 0.95, 20, 10), m.plaster, colTransforms, 'Palace of Nation columns');
}

// ---------------------------------------------------------------------------
// LOD 2 — simple massing
// ---------------------------------------------------------------------------

function buildLOD2(root, m) {
  // Place des Palais
  box(root, 350, 0.3, 70, 0, -0.15, 36, m.pavingEdge, 'Place des Palais');

  // Park
  box(root, 344, 0.24, 340, 0, 0, 232, m.parkLawn, 'Brussels Park');

  // Surrounding buildings (simple blocks)
  box(root, 64, 18, 30, -168, 9, 36, m.paleStone, 'Academy Palace');
  box(root, 36, 22, 28, 168, 11, 36, m.paleStone, 'BELvue');
  box(root, 140, 22, 34, 0, 11, 420, m.plaster, 'Palace of Nation');
}
