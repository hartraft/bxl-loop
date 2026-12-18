import * as THREE from 'three/webgpu';
import { box, cylinder, sphere, cone, instanced, shapeMesh } from '../grand-place/geometry-utils.js';

// Brussels Bourse (Stock Exchange) — Leon-Pierre Suys, 1868-1873.
// Neo-Renaissance style with a Greek-cross plan, central dome, and corner pavilions.
// The main facade faces Place de la Bourse (bearing ~306°).
//
// Key dimensions:
//   - Socle: 106m x 82m, 5m high (blue stone)
//   - Central block: 44m x 44m, 25m high
//   - Four arms extending from central block
//   - Four corner pavilions
//   - Peristyle: 8 Corinthian columns
//   - Central dome
//
// Local frame: +X along facade, +Y up, +Z toward Place de la Bourse.

export const BOURSE_DIMENSIONS = {
  socleW: 106,
  socleD: 82,
  socleH: 5,
  centralW: 44,
  centralD: 44,
  centralH: 25,
  armW: 34,
  armD: 21,
  armH: 21,
  pavilionW: 22,
  pavilionD: 20,
  pavilionH: 19,
  domeTopY: 55,
};

export function buildBourse(parent, materials, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Brussels Bourse';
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
  const D = BOURSE_DIMENSIONS;

  buildSocle(root, m, D);
  buildMonumentalStair(root, m, D);
  buildPeristyle(root, m, D);
  buildCellaWall(root, m, D);
  buildEntablature(root, m, D);
  buildPediment(root, m, D);
  buildGreekCross(root, m, D);
  buildCornerPavilions(root, m, D);
  buildCentralDome(root, m, D);
  buildArcades(root, m, D);
}

// ---------------------------------------------------------------------------
// LOD 1 — medium detail
// ---------------------------------------------------------------------------

function buildLOD1(root, m) {
  const D = BOURSE_DIMENSIONS;

  // Socle
  box(root, D.socleW, D.socleH, D.socleD, 0, D.socleH / 2, 0, m.blueStone, 'Socle');

  // Central block
  box(root, D.centralW, D.centralH, D.centralD, 0, D.socleH + D.centralH / 2, 0, m.paleStone, 'Central block');

  // Four arms
  box(root, D.armW, D.armH, D.armD, 0, D.socleH + D.armH / 2, 31, m.paleStone, 'Front arm');
  box(root, D.armW, D.armH, D.armD, 0, D.socleH + D.armH / 2, -31, m.paleStone, 'Rear arm');
  box(root, D.armD, D.armH, D.armW, -42, D.socleH + D.armH / 2, 0, m.paleStone, 'West arm');
  box(root, D.armD, D.armH, D.armW, 42, D.socleH + D.armH / 2, 0, m.paleStone, 'East arm');

  // Corner pavilions
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(root, D.pavilionW, D.pavilionH, D.pavilionD, sx * 42, D.socleH + D.pavilionH / 2, sz * 31, m.paleStone, 'Corner pavilion');
  }

  // Peristyle columns (simplified)
  for (let i = 0; i < 8; i++) {
    const x = -18 + i * 5.14;
    cylinder(root, 0.8, 0.9, 14, x, D.socleH + 7, 36, m.paleStone, 8, 'Peristyle column');
  }

  // Entablature
  box(root, 104, 3.5, 9, 0, D.socleH + 19, 32.5, m.paleStone, 'Entablature');

  // Pediment
  const shape = new THREE.Shape();
  shape.moveTo(-19, 0); shape.lineTo(19, 0); shape.lineTo(0, 8.5); shape.closePath();
  shapeMesh(root, shape, m.paleStone, 0, D.socleH + 21, 32.5, 'Pediment');

  // Dome
  cylinder(root, 14, 16, 8, 0, D.socleH + D.centralH + 4, 0, m.paleStone, 16, 'Dome drum');
  const dome = sphere(root, 14, 0, D.socleH + D.centralH + 8, 0, m.roof, 'Dome', 16, 12);
  dome.scale.y = 0.6;
}

// ---------------------------------------------------------------------------
// LOD 2 — low detail
// ---------------------------------------------------------------------------

function buildLOD2(root, m) {
  const D = BOURSE_DIMENSIONS;

  box(root, D.socleW, D.socleH, D.socleD, 0, D.socleH / 2, 0, m.blueStone, 'Socle');
  box(root, 90, 25, 70, 0, D.socleH + 12.5, 0, m.paleStone, 'Main massing');
  cylinder(root, 14, 16, 8, 0, D.socleH + 29, 0, m.paleStone, 8, 'Dome drum');
  const dome = sphere(root, 14, 0, D.socleH + 33, 0, m.roof, 'Dome', 8, 6);
  dome.scale.y = 0.6;
}

// ---------------------------------------------------------------------------
// Sub-builders (LOD 0)
// ---------------------------------------------------------------------------

function buildSocle(root, m, D) {
  box(root, D.socleW, D.socleH, D.socleD, 0, D.socleH / 2, 0, m.blueStone, 'Blue-stone socle');

  // Refend joint grooves on the front face
  const grooveTransforms = [];
  for (let i = 0; i < 27; i++) {
    grooveTransforms.push({ x: -52 + i * 4, y: 2.5, z: D.socleD / 2 + 0.03 });
  }
  instanced(root, new THREE.BoxGeometry(0.07, 4.7, 0.05), m.dark, grooveTransforms, 'Socle refend grooves');
}

function buildMonumentalStair(root, m, D) {
  // 20 treads climbing from the square to the peristyle
  const treadTransforms = [];
  for (let i = 0; i < 20; i++) {
    treadTransforms.push({ x: 0, y: i * 0.25 + 0.125, z: 47.6 - i * 0.7 });
  }
  instanced(root, new THREE.BoxGeometry(26, 0.25, 0.75), m.pavingA, treadTransforms, 'Monumental stair treads');

  // Cheek walls
  box(root, 1.4, 5.4, 15.5, -13.7, 2.7, 41.3, m.blueStone, 'Stair west cheek');
  box(root, 1.4, 5.4, 15.5, 13.7, 2.7, 41.3, m.blueStone, 'Stair east cheek');

  // Top landing
  box(root, 26, 0.3, 7, 0, 4.9, 34, m.pavingEdge, 'Stair top landing');
}

function buildPeristyle(root, m, D) {
  // Stylobate
  box(root, 41, 0.4, 4.5, 0, 5.2, 36, m.paleStone, 'Peristyle stylobate');

  // 8 Corinthian columns
  const colTransforms = [];
  const capitalTransforms = [];
  const baseTransforms = [];
  const peristyleX = [-18, -12.86, -7.71, -2.57, 2.57, 7.71, 12.86, 18];

  for (const x of peristyleX) {
    colTransforms.push({ x, y: 12.4, z: 36 });
    capitalTransforms.push({ x, y: 19.4, z: 36 });
    baseTransforms.push({ x, y: 5.8, z: 36 });
  }

  instanced(root, new THREE.CylinderGeometry(0.7, 0.85, 13, 12), m.paleStone, colTransforms, 'Peristyle columns');
  instanced(root, new THREE.BoxGeometry(1.8, 0.5, 1.8), m.warmStone, capitalTransforms, 'Peristyle capitals');
  instanced(root, new THREE.CylinderGeometry(0.95, 0.95, 0.4, 12), m.warmStone, baseTransforms, 'Peristyle bases');
}

function buildCellaWall(root, m, D) {
  // Main cella wall behind the peristyle
  box(root, 100, 15, 4, 0, 12.5, 28, m.paleStone, 'Cella wall');

  // Central arched door
  box(root, 5, 8, 0.6, 0, 9, 30.2, m.dark, 'Central door');
  const arch = cylinder(root, 2.5, 2.5, 0.6, 0, 13, 30.2, m.dark, 16, 'Central door arch');
  arch.rotation.z = Math.PI / 2;

  // Door keystone
  box(root, 0.7, 1.1, 0.25, 0, 15.6, 30.45, m.warmStone, 'Central door keystone');

  // Lateral doors
  box(root, 3.5, 6, 0.6, -10, 8, 30.2, m.dark, 'West lateral door');
  box(root, 3.5, 6, 0.6, 10, 8, 30.2, m.dark, 'East lateral door');

  // Aedicule columns flanking central door
  cylinder(root, 0.4, 0.45, 8, -3.6, 9.4, 31, m.paleStone, 10, 'Aedicule column west');
  cylinder(root, 0.4, 0.45, 8, 3.6, 9.4, 31, m.paleStone, 10, 'Aedicule column east');
  box(root, 9, 1.1, 1.6, 0, 13.7, 30.8, m.paleStone, 'Aedicule entablature');
}

function buildEntablature(root, m, D) {
  // Main entablature over the columns
  box(root, 104, 3.5, 9, 0, 21.75, 32.5, m.paleStone, 'Entablature');
  box(root, 104, 0.8, 9.3, 0, 20.4, 32.5, m.warmStone, 'Architrave band');

  // Garland frieze (fruits and leaves) — symbol of Abundance
  const fruitTransforms = [];
  const leafTransforms = [];
  for (let i = 0; i < 41; i++) {
    const x = -50 + i * 2.5;
    fruitTransforms.push({ x, y: 21.9, z: 37.05 });
    leafTransforms.push({ x: x + 1.25, y: 22.05, z: 37.05 });
  }
  instanced(root, new THREE.SphereGeometry(0.3, 6, 4), m.ochre, fruitTransforms, 'Frieze garland fruits');
  instanced(root, new THREE.BoxGeometry(0.5, 0.28, 0.1), m.green, leafTransforms, 'Frieze garland leaves');

  // Cornice modillions
  const modillionTransforms = [];
  for (let i = 0; i < 52; i++) {
    modillionTransforms.push({ x: -51 + i * 2, y: 20.15, z: 36.9 });
  }
  instanced(root, new THREE.BoxGeometry(0.4, 0.5, 0.4), m.warmStone, modillionTransforms, 'Cornice modillions');
}

function buildPediment(root, m, D) {
  // Triangular pediment dated 1873
  const shape = new THREE.Shape();
  shape.moveTo(-19, 0);
  shape.lineTo(19, 0);
  shape.lineTo(0, 8.5);
  shape.closePath();
  shapeMesh(root, shape, m.paleStone, 0, 23.5, 32.5, 'Triangular pediment');

  // Tympanum sculpture: la Belgique flanked by Commerce and Industry
  box(root, 1.3, 2.4, 0.5, 0, 27.4, 36.6, m.warmStone, 'Belgique body');
  sphere(root, 0.45, 0, 28.9, 36.6, m.warmStone, 'Belgique head', 8, 6);

  for (const sx of [-1, 1]) {
    box(root, 1, 1.8, 0.4, sx * 9, 26.3, 36.6, m.warmStone, 'Genius body');
    sphere(root, 0.35, sx * 9, 27.5, 36.6, m.warmStone, 'Genius head', 8, 6);
  }

  // Clock above the middle door
  const clock = cylinder(root, 1.3, 1.3, 0.35, 0, 15.9, 30.6, m.gold, 16, 'Facade clock');
  clock.rotation.x = Math.PI / 2;
  box(root, 0.12, 1.0, 0.06, 0, 15.9, 30.8, m.dark, 'Clock hour hand');

  // Arms of Brussels above the clock
  box(root, 2.6, 3.2, 0.35, 0, 18.6, 30.35, m.gold, 'Arms of Brussels');

  // Date plaque
  box(root, 2.6, 1.0, 0.25, 0, 32.2, 37.2, m.gold, 'Date plaque 1873');
}

function buildGreekCross(root, m, D) {
  const baseY = D.socleH;

  // Four arms of the Greek cross
  box(root, D.armW, D.armH, D.armD, 0, baseY + D.armH / 2, 31, m.paleStone, 'Front arm');
  box(root, D.armW, D.armH, D.armD, 0, baseY + D.armH / 2, -31, m.paleStone, 'Rear arm');
  box(root, D.armD, D.armH, D.armW, -42, baseY + D.armH / 2, 0, m.paleStone, 'West arm');
  box(root, D.armD, D.armH, D.armW, 42, baseY + D.armH / 2, 0, m.paleStone, 'East arm');

  // Central block
  box(root, D.centralW, D.centralH, D.centralD, 0, baseY + D.centralH / 2, 0, m.paleStone, 'Central block');

  // Arm-end pediments
  for (const [x, z, ry] of [[0, 38.5, 0], [0, -38.5, Math.PI], [-48.5, 0, -Math.PI / 2], [48.5, 0, Math.PI / 2]]) {
    const shape = new THREE.Shape();
    shape.moveTo(-17, 0); shape.lineTo(17, 0); shape.lineTo(0, 5); shape.closePath();
    const ped = shapeMesh(root, shape, m.paleStone, x, baseY + 21, z, 'Arm end pediment');
    ped.rotation.y = ry;
  }
}

function buildCornerPavilions(root, m, D) {
  const baseY = D.socleH;

  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * 42;
    const pz = sz * 31;

    box(root, D.pavilionW, D.pavilionH, D.pavilionD, px, baseY + D.pavilionH / 2, pz, m.paleStone, 'Corner pavilion');

    // Pavilion pediment
    const shape = new THREE.Shape();
    shape.moveTo(-11, 0); shape.lineTo(11, 0); shape.lineTo(0, 4); shape.closePath();
    const ped = shapeMesh(root, shape, m.paleStone, px, baseY + D.pavilionH, pz + D.pavilionD / 2, 'Pavilion pediment');
    if (sz < 0) ped.rotation.y = Math.PI;
  }
}

function buildCentralDome(root, m, D) {
  const baseY = D.socleH + D.centralH;

  // Dome drum
  cylinder(root, 14, 16, 8, 0, baseY + 4, 0, m.paleStone, 20, 'Dome drum');

  // Drum windows
  const winTransforms = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    winTransforms.push({ x: Math.cos(a) * 15, y: baseY + 4, z: Math.sin(a) * 15, ry: -a + Math.PI / 2 });
  }
  instanced(root, new THREE.BoxGeometry(1.5, 3, 0.2), m.glowGlass, winTransforms, 'Dome drum windows');

  // Dome
  const dome = sphere(root, 14, 0, baseY + 8, 0, m.roof, 'Central dome', 20, 12);
  dome.scale.y = 0.6;

  // Lantern
  cylinder(root, 2, 2.5, 4, 0, baseY + 17, 0, m.paleStone, 12, 'Dome lantern');
  cone(root, 2.5, 3, 0, baseY + 20.5, 0, m.roof, 12, 'Lantern roof');

  // Finial
  sphere(root, 0.5, 0, baseY + 22.5, 0, m.gold, 'Dome finial', 8, 6);
}

function buildArcades(root, m, D) {
  // Round-arched arcades on the lateral facades (Brunfaut 1892-1898)
  const arcadeTransforms = [];

  // West facade (rue Henri Maus)
  for (const wx of [-48.5, -42, -35.5]) {
    for (let i = 0; i < 8; i++) {
      arcadeTransforms.push({ x: wx, y: 12, z: -14 + i * 4.6, ry: Math.PI / 2 });
    }
  }

  // East facade (rue de la Bourse)
  for (const ex of [48.5, 42, 35.5]) {
    for (let i = 0; i < 8; i++) {
      arcadeTransforms.push({ x: ex, y: 12, z: -14 + i * 4.6, ry: -Math.PI / 2 });
    }
  }

  instanced(root, new THREE.BoxGeometry(3.4, 9, 0.5), m.dark, arcadeTransforms, 'Lateral arcades');
}
