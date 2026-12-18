import * as THREE from 'three/webgpu';
import {
  box, cylinder, sphere, cone, instanced,
  roundArchShape, shapeMesh,
} from '../grand-place/geometry-utils.js';

// Royal Palace of Brussels — North façade after Henri Maquet's 1904-09 Beaux-Arts
// reconstruction. The facade runs ~160m along the Place des Palais:
//   - Two long wings (52m each, 9 bays, 3 registers) at x=±44
//   - Terminal pavilions at x=±76
//   - Central corps de logis with 6 pairs of colossal Corinthian columns
//   - Triangular pediment with Vinçotte's tympanum relief
//   - Domed drum with clock and Belgian flag
//
// Local frame: +X along facade, +Y up, +Z toward the Place des Palais (north).

export const PALACE_DIMENSIONS = {
  wingW: 52,
  wingH: 20.5,
  wingD: 19,
  wingXs: [-44, 44],
  pavilionXs: [-76, 76],
  centralW: 34,
  centralH: 24,
  centralD: 22,
  facadeZ: 8.15,
  centralFace: 10.0,
  domeTopY: 46,
};

export function buildRoyalPalace(parent, materials, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Royal Palace of Brussels';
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
  const D = PALACE_DIMENSIONS;

  // --- Two long wings ---
  for (const x of D.wingXs) {
    buildWing(root, m, x, D);
  }

  // --- Terminal pavilions ---
  for (const x of D.pavilionXs) {
    buildTerminalPavilion(root, m, x, D);
  }

  // --- Central corps de logis ---
  buildCentralCorps(root, m, D);

  // --- Dome ---
  buildDome(root, m, D);

  // --- Roofline balustrade ---
  buildRooflineBalustrade(root, m, D);

  // --- Chimneys ---
  buildChimneys(root, m, D);

  // --- Rear wings (Cour d'honneur) ---
  buildRearWings(root, m, D);

  // --- Curved galleries ---
  buildCurvedGalleries(root, m, D);

  // --- Corner quoins ---
  buildCornerQuoins(root, m, D);

  // --- Side/elevation windows ---
  buildSideWindows(root, m, D);
}

// ---------------------------------------------------------------------------
// LOD 1 — medium detail
// ---------------------------------------------------------------------------

function buildLOD1(root, m) {
  const D = PALACE_DIMENSIONS;

  // Main massing — wings
  for (const x of D.wingXs) {
    box(root, D.wingW, D.wingH, D.wingD, x, D.wingH / 2, -1.5, m.stone, 'Wing block');
    box(root, D.wingW + 1, 3, D.wingD + 1, x, D.wingH + 1.5, -1.5, m.roof, 'Wing roof');
    // Window bands
    box(root, D.wingW - 2, 1.5, 0.2, x, 10, D.facadeZ, m.glass, 'Wing window band low');
    box(root, D.wingW - 2, 1.5, 0.2, x, 16, D.facadeZ, m.glass, 'Wing window band high');
  }

  // Terminal pavilions
  for (const x of D.pavilionXs) {
    box(root, 8, 23, 21, x, 11.5, -1, m.stone, 'Pavilion block');
    cone(root, 6.6, 2, x, 25, -1, m.roof, 4, 'Pavilion roof');
  }

  // Central corps
  box(root, D.centralW, D.centralH, D.centralD, 0, D.centralH / 2, -1, m.stone, 'Central block');
  box(root, D.centralW + 2, 3, D.centralD + 1, 0, D.centralH + 1.5, -1, m.roof, 'Central roof');

  // Portico columns (simplified)
  for (let i = 0; i < 6; i++) {
    const x = -12.5 + i * 5;
    cylinder(root, 1.0, 1.2, 14, x, 15, D.centralFace + 2.5, m.stone, 12, 'Portico column');
  }

  // Pediment
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-11.5, 0); pedShape.lineTo(11.5, 0); pedShape.lineTo(0, 5.8); pedShape.closePath();
  shapeMesh(root, pedShape, m.ashlar, 0, 23.55, D.centralFace + 0.2, 'Pediment');

  // Dome (simplified)
  box(root, 17.5, 4.6, 17.5, 0, 27.2, -1, m.stone, 'Dome drum');
  const dome = sphere(root, 9, 0, 29.6, -1, m.roof, 'Dome', 16, 12);
  dome.scale.y = 0.5;
  cylinder(root, 0.07, 0.07, 5.2, 0, 43.85, -1, m.bronze, 8, 'Flag mast');
}

// ---------------------------------------------------------------------------
// LOD 2 — low detail
// ---------------------------------------------------------------------------

function buildLOD2(root, m) {
  const D = PALACE_DIMENSIONS;

  // Single massing block for the entire facade
  box(root, 160, 22, 20, 0, 11, -1, m.stone, 'Palace massing');
  box(root, 162, 4, 21, 0, 24, -1, m.roof, 'Palace roof');

  // Central projection
  box(root, 34, 26, 22, 0, 13, 0, m.stone, 'Central projection');

  // Dome
  box(root, 18, 5, 18, 0, 29, -1, m.stone, 'Dome drum');
  const dome = sphere(root, 9, 0, 31, -1, m.roof, 'Dome', 8, 6);
  dome.scale.y = 0.5;
}

// ---------------------------------------------------------------------------
// Sub-builders (LOD 0)
// ---------------------------------------------------------------------------

function buildWing(root, m, x, D) {
  const { wingW, wingH, wingD, facadeZ } = D;

  // Main block
  box(root, wingW, wingH, wingD, x, wingH / 2, -1.5, m.stone, 'Wing masonry');

  // Rusticated plinth
  box(root, wingW + 0.8, 1.2, wingD + 0.8, x, 0.6, -1.5, m.ashlar, 'Wing plinth');

  // String courses
  box(root, wingW + 1.0, 0.38, wingD + 0.9, x, 7.45, facadeZ, m.moulding, 'Wing string course 1');
  box(root, wingW + 1.0, 0.34, wingD + 0.9, x, 13.65, facadeZ, m.moulding, 'Wing string course 2');

  // 9 bays
  const bayTransforms = [];
  const archTransforms = [];
  const windowTransforms = [];
  const sillTransforms = [];
  const pilasterTransforms = [];

  for (let i = 0; i < 9; i++) {
    const bx = x - 22 + i * 5.5;

    // Ground-floor arched opening
    archTransforms.push({ x: bx, y: 1.1, z: facadeZ + 0.18 });

    // Piano nobile + second floor windows
    windowTransforms.push({ x: bx, y: 9.9, z: facadeZ + 0.1 });
    windowTransforms.push({ x: bx, y: 16.0, z: facadeZ + 0.1 });
    sillTransforms.push({ x: bx, y: 9.9 - 1.9, z: facadeZ + 0.2 });
    sillTransforms.push({ x: bx, y: 16.0 - 1.6, z: facadeZ + 0.2 });
  }

  // Pilasters between bays
  for (let i = 0; i <= 9; i++) {
    const px = x - 24.75 + i * 5.5;
    pilasterTransforms.push({ x: px, y: 10.2, z: facadeZ + 0.12 });
  }

  // Instanced elements
  instanced(root, new THREE.BoxGeometry(2.3, 3.75, 0.2), m.shadow, archTransforms, 'Wing arched openings');
  instanced(root, new THREE.BoxGeometry(1.95, 3.55, 0.2), m.glowGlass, windowTransforms.filter((_, i) => i % 2 === 0), 'Wing piano nobile windows');
  instanced(root, new THREE.BoxGeometry(1.95, 3.0, 0.2), m.glowGlass, windowTransforms.filter((_, i) => i % 2 === 1), 'Wing second floor windows');
  instanced(root, new THREE.BoxGeometry(0.3, 19.2, 0.44), m.ashlar, pilasterTransforms, 'Wing pilasters');

  // Main cornice
  box(root, wingW + 1.5, 0.75, wingD + 1.1, x, 20.75, -1.5, m.ashlar, 'Wing cornice');

  // Mansard roof
  buildMansardRoof(root, m, x, wingW, wingD, 22.0, -1.5);

  // Oeil-de-boeuf windows on mansard
  const oeilTransforms = [];
  for (let i = 0; i < 9; i++) {
    oeilTransforms.push({ x: x - 24 + i * 6, y: 22.95, z: facadeZ + 0.42 });
  }
  instanced(root, new THREE.CircleGeometry(0.66, 16), m.glowGlass, oeilTransforms, 'Wing oeil-de-boeuf');

  // Attic balusters
  const atticTransforms = [];
  for (let i = 0; i < 27; i++) {
    atticTransforms.push({ x: x - 25 + i * 1.9, y: 22.0, z: facadeZ + 0.35 });
  }
  instanced(root, new THREE.BoxGeometry(0.28, 0.72, 0.28), m.ashlar, atticTransforms, 'Wing attic balusters');
}

function buildMansardRoof(root, m, x, width, depth, baseY, baseZ) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2 - 2.0, 2.4);
  shape.lineTo(-width / 2 + 2.0, 2.4);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: depth - 2, bevelEnabled: false });
  geo.translate(0, baseY, baseZ - depth / 2 + 1);
  const mesh = new THREE.Mesh(geo, m.roof);
  mesh.position.x = x;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = 'Mansard roof';
  root.add(mesh);
}

function buildTerminalPavilion(root, m, x, D) {
  const { facadeZ } = D;

  // Pavilion block
  box(root, 8, 23, 21, x, 11.5, -1, m.stone, 'Terminal pavilion');

  // Cornice
  box(root, 9.5, 0.9, 22, x, 23.25, -1, m.moulding, 'Pavilion cornice');

  // Pavilion roof
  cone(root, 6.6, 2.0, x, 25.0, -1, m.roof, 4, 'Pavilion roof');

  // Dormers
  for (const dx of [-3.2, 0, 3.2]) {
    box(root, 1.1, 1.3, 0.3, x + dx, 24.45, 3.6, m.stone, 'Pavilion dormer');
    box(root, 0.7, 0.85, 0.34, x + dx, 24.45, 3.62, m.glowGlass, 'Pavilion dormer window');
  }

  // Pavilion windows
  for (const dx of [-2.5, 0, 2.5]) {
    box(root, 1.55, 4.4, 0.22, x + dx, 14.0, facadeZ + 0.1, m.glowGlass, 'Pavilion window');
  }
}

function buildCentralCorps(root, m, D) {
  const { centralW, centralH, centralD, centralFace } = D;

  // Main block
  box(root, centralW, centralH, centralD, 0, centralH / 2, -1, m.stone, 'Central corps de logis');

  // Rusticated base
  box(root, centralW + 1.5, 1.35, centralD + 0.8, 0, 0.95, -1, m.ashlar, 'Central rusticated base');

  // Five entrance arches
  const archTransforms = [];
  const pierTransforms = [];
  for (let i = 0; i < 5; i++) {
    const x = -10 + i * 5;
    archTransforms.push({ x, y: 0.95, z: centralFace + 0.22 });
    pierTransforms.push({ x: x - 1.58, y: 3.55, z: centralFace + 0.2 });
    pierTransforms.push({ x: x + 1.58, y: 3.55, z: centralFace + 0.2 });
  }
  instanced(root, new THREE.BoxGeometry(2.55, 3.65, 0.2), m.shadow, archTransforms, 'Central entrance arches');
  instanced(root, new THREE.BoxGeometry(0.28, 5.9, 0.62), m.ashlar, pierTransforms, 'Central arcade piers');

  // Six pairs of colossal Corinthian columns
  buildPorticoColumns(root, m, centralFace);

  // Entablature
  box(root, 37, 1.05, 4.8, 0, 22.78, centralFace + 2.9, m.ashlar, 'Portico architrave');
  box(root, 37.8, 0.34, 5.2, 0, 23.45, centralFace + 2.9, m.moulding, 'Portico cornice');

  // French doors behind colonnade
  const doorTransforms = [];
  for (let i = 0; i < 5; i++) {
    doorTransforms.push({ x: -10 + i * 5, y: 14.6, z: centralFace + 0.16 });
  }
  instanced(root, new THREE.BoxGeometry(2.65, 6.6, 0.18), m.glowGlass, doorTransforms, 'Central French doors');

  // Continuous first-floor balcony
  buildBalcony(root, m, D);

  // Central mansard roof with dormers
  buildMansardRoof(root, m, 0, 34, 17, 24.0, -1.5);

  // Dormers on central mansard
  for (let i = 0; i < 3; i++) {
    const dx = -10 + i * 10;
    box(root, 2.0, 2.2, 0.3, dx, 24.4, 5.9, m.stone, 'Central dormer');
    box(root, 1.4, 1.6, 0.34, dx, 24.4, 5.95, m.glowGlass, 'Central dormer window');
  }

  // Triangular pediment
  buildPediment(root, m, centralFace);

  // Attic windows and oculi
  buildAttic(root, m, centralFace);
}

function buildPorticoColumns(root, m, centralFace) {
  const colTransforms = [];
  const capitalTransforms = [];
  const baseTransforms = [];

  for (let i = 0; i < 6; i++) {
    const x = -12.5 + i * 5;
    for (const z of [centralFace + 1.55, centralFace + 4.1]) {
      colTransforms.push({ x, y: 14.95, z });
      capitalTransforms.push({ x, y: 21.98, z });
      baseTransforms.push({ x, y: 8.35, z });
    }
  }

  instanced(root, new THREE.CylinderGeometry(1.12, 1.3, 13.8, 20), m.stone, colTransforms, 'Corinthian columns');
  instanced(root, new THREE.BoxGeometry(2.8, 0.5, 2.45), m.moulding, capitalTransforms, 'Corinthian capitals');
  instanced(root, new THREE.CylinderGeometry(1.42, 1.42, 0.58, 16), m.ashlar, baseTransforms, 'Column bases');
}

function buildBalcony(root, m, D) {
  const { facadeZ, centralFace } = D;

  const railTransforms = [];
  const balusterTransforms = [];

  for (let x = -78.6; x <= 78.61; x += 2.4) {
    const fz = Math.abs(x + 1.2) < 18 ? centralFace : facadeZ;
    railTransforms.push({ x: x + 1.2, y: 8.18, z: fz + 0.66 });
    for (let k = 0; k < 9; k++) {
      balusterTransforms.push({ x: x + 0.24 + k * 0.24, y: 7.92, z: fz + 0.84 });
    }
  }

  instanced(root, new THREE.BoxGeometry(2.4, 0.07, 0.07), m.bronze, railTransforms, 'Balcony rail');
  instanced(root, new THREE.BoxGeometry(0.045, 0.5, 0.055), m.bronze, balusterTransforms, 'Balcony balusters');
}

function buildPediment(root, m, centralFace) {
  // Triangular pediment
  const shape = new THREE.Shape();
  shape.moveTo(-11.5, 0);
  shape.lineTo(11.5, 0);
  shape.lineTo(0, 5.8);
  shape.closePath();
  shapeMesh(root, shape, m.ashlar, 0, 23.55, centralFace + 0.18, 'Triangular pediment');

  // Raking cornices
  const leftRake = box(root, 0.58, 13.0, 0.9, -5.75, 26.45, centralFace + 0.42, m.moulding, 'Left raking cornice');
  leftRake.rotation.z = -Math.atan2(11.5, 5.8);
  const rightRake = box(root, 0.58, 13.0, 0.9, 5.75, 26.45, centralFace + 0.42, m.moulding, 'Right raking cornice');
  rightRake.rotation.z = Math.atan2(11.5, 5.8);

  // Tympanum relief — Belgium allegory (simplified)
  sphere(root, 0.72, 0, 26.45, centralFace + 0.72, m.moulding, 'Belgium allegory head', 12, 10);
  cylinder(root, 0.62, 0.9, 1.8, 0, 25.15, centralFace + 0.72, m.moulding, 12, 'Belgium allegory body');

  // Flanking figures
  for (const [x, y] of [[-5.0, 24.8], [-3.4, 25.2], [3.4, 25.2], [5.0, 24.8]]) {
    sphere(root, 0.48, x, y + 0.9, centralFace + 0.72, m.moulding, 'Allegorical figure head', 10, 8);
    cylinder(root, 0.42, 0.62, 1.5, x, y, centralFace + 0.72, m.moulding, 10, 'Allegorical figure body');
  }

  // Belgian flag on pediment
  cylinder(root, 0.045, 0.045, 2.3, 0.95, 27.9, centralFace + 0.78, m.bronze, 8, 'Flag staff');
  box(root, 0.26, 0.85, 0.04, 0.99, 28.6, centralFace + 0.78, m.flagBlack, 'Flag black stripe');
  box(root, 0.26, 0.85, 0.04, 1.25, 28.6, centralFace + 0.78, m.flagYellow, 'Flag yellow stripe');
  box(root, 0.26, 0.85, 0.04, 1.51, 28.6, centralFace + 0.78, m.flagRed, 'Flag red stripe');
}

function buildAttic(root, m, centralFace) {
  // Attic windows
  const winTransforms = [];
  const oculusTransforms = [];

  for (let i = 0; i < 5; i++) {
    winTransforms.push({ x: -12 + i * 6, y: 24.15, z: centralFace + 0.12 });
  }
  for (let i = 0; i < 4; i++) {
    oculusTransforms.push({ x: -9 + i * 6, y: 25.5, z: centralFace + 0.13 });
  }

  instanced(root, new THREE.BoxGeometry(1.55, 1.55, 0.18), m.glowGlass, winTransforms, 'Attic windows');
  instanced(root, new THREE.CircleGeometry(0.3, 12), m.glowGlass, oculusTransforms, 'Attic oculi');

  // Leopold II monogram medallion
  const medallion = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 8, 20), m.moulding);
  medallion.position.set(0, 26.35, centralFace + 0.26);
  medallion.scale.set(1.3, 1, 1);
  medallion.name = 'Leopold II medallion';
  root.add(medallion);
}

function buildDome(root, m, D) {
  // Dome drum
  box(root, 17.5, 4.6, 17.5, 0, 27.2, -1, m.stone, 'Dome drum');

  // Drum oculi (two rows on each face)
  const oculusTransforms = [];
  for (const face of [-1, 1]) {
    const z = -1 + face * 8.9;
    for (const y of [26.4, 28.4]) {
      for (let i = 0; i < 3; i++) {
        oculusTransforms.push({ x: -5.4 + i * 5.4, y, z: z + face * 0.1 });
      }
    }
  }
  instanced(root, new THREE.CircleGeometry(0.52, 16), m.glowGlass, oculusTransforms, 'Dome drum oculi');

  // Dome base cornice
  box(root, 18.5, 0.48, 18.5, 0, 29.55, -1, m.ashlar, 'Dome base cornice');

  // Flattened dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(9.0, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    m.roof
  );
  dome.position.set(0, 29.6, -1);
  dome.scale.y = 0.5;
  dome.castShadow = true;
  dome.receiveShadow = true;
  dome.name = 'Flattened dome';
  root.add(dome);

  // Clock on north face
  const clockSurround = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.14, 8, 24), m.moulding);
  clockSurround.position.set(0, 34.2, 6.95);
  clockSurround.name = 'Dome clock surround';
  root.add(clockSurround);

  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.94, 24), m.stone);
  clockFace.position.set(0, 34.2, 7.03);
  clockFace.name = 'Dome clock face';
  root.add(clockFace);

  // Clock hands
  box(root, 0.09, 0.72, 0.05, 0, 34.45, 7.09, m.bronze, 'Clock minute hand');
  box(root, 0.48, 0.08, 0.05, -0.16, 34.12, 7.09, m.bronze, 'Clock hour hand');

  // Crown balustrade
  box(root, 13.5, 0.38, 13.5, 0, 37.8, -1, m.ashlar, 'Dome crown base');
  const balusterTransforms = [];
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI * 2 / 24;
    balusterTransforms.push({ x: Math.cos(a) * 6.55, y: 38.35, z: -1 + Math.sin(a) * 6.55 });
  }
  instanced(root, new THREE.BoxGeometry(0.32, 0.78, 0.32), m.ashlar, balusterTransforms, 'Dome crown balusters');

  // Lantern
  box(root, 5.0, 0.65, 5.0, 0, 38.2, -1, m.ashlar, 'Lantern base');
  cylinder(root, 1.35, 1.55, 1.5, 0, 39.3, -1, m.stone, 16, 'Lantern');
  cylinder(root, 0.8, 1.25, 1.2, 0, 40.65, -1, m.roof, 16, 'Lantern roof');

  // Flag mast and Belgian tricolour
  cylinder(root, 0.07, 0.07, 5.2, 0, 43.85, -1, m.bronze, 8, 'Flag mast');
  box(root, 0.28, 1.1, 0.04, -0.28, 45.7, -1, m.flagBlack, 'Flag black');
  box(root, 0.28, 1.1, 0.04, 0, 45.7, -1, m.flagYellow, 'Flag yellow');
  box(root, 0.28, 1.1, 0.04, 0.28, 45.7, -1, m.flagRed, 'Flag red');
}

function buildRooflineBalustrade(root, m, D) {
  const { centralFace, facadeZ } = D;

  const balusterTransforms = [];

  // Central section
  for (let x = -17; x <= 17.01; x += 1.2) {
    balusterTransforms.push({ x, y: 24.35, z: centralFace + 0.9 });
  }

  // Pavilion sections
  for (const x of [-76, 76]) {
    for (let dx = -3.6; dx <= 3.61; dx += 1.2) {
      balusterTransforms.push({ x: x + dx, y: 23.66, z: facadeZ + 0.85 });
    }
  }

  instanced(root, new THREE.BoxGeometry(0.26, 0.62, 0.26), m.ashlar, balusterTransforms, 'Roofline balusters');

  // Rails
  box(root, 35, 0.12, 0.34, 0, 24.72, centralFace + 0.9, m.moulding, 'Central balustrade rail');
  for (const x of [-76, 76]) {
    box(root, 9, 0.12, 0.32, x, 24.0, facadeZ + 0.85, m.moulding, 'Pavilion balustrade rail');
  }
}

function buildChimneys(root, m, D) {
  const chimneyTransforms = [];
  const capTransforms = [];

  for (const x of D.wingXs) {
    for (let i = 0; i < 3; i++) {
      const cx = x - 18 + i * 18;
      const cz = -4 - i * 2;
      chimneyTransforms.push({ x: cx, y: 23.6, z: cz });
      capTransforms.push({ x: cx, y: 24.95, z: cz });
    }
  }

  instanced(root, new THREE.BoxGeometry(1.1, 2.6, 1.1), m.ashlar, chimneyTransforms, 'Chimney stacks');
  instanced(root, new THREE.BoxGeometry(1.5, 0.3, 1.5), m.moulding, capTransforms, 'Chimney caps');
}

function buildRearWings(root, m, D) {
  // East and west rear wings enclosing the Cour d'honneur
  for (const side of [-1, 1]) {
    box(root, 12, 26, 42, side * 45, 5, -33, m.stone, 'Rear wing');
    box(root, 12.6, 0.8, 42.6, side * 45, 18.4, -33, m.ashlar, 'Rear wing cornice');

    // Rear wing windows
    const winTransforms = [];
    for (let i = 0; i < 6; i++) {
      const wz = -14 - i * 6.5;
      winTransforms.push({ x: side * 45, y: 12.5, z: wz });
      winTransforms.push({ x: side * 45, y: 6.5, z: wz });
    }
    instanced(root, new THREE.BoxGeometry(2.2, 3.0, 0.2), m.glowGlass, winTransforms, 'Rear wing windows');
  }

  // Rear range closing the Cour d'honneur
  box(root, 102, 26, 12, 0, 5, -54, m.stone, 'Rear range');
  box(root, 103, 0.8, 12.6, 0, 18.4, -54, m.ashlar, 'Rear range cornice');

  // South avant-corps (Throne Room)
  box(root, 26, 28, 7, 0, 6, -60, m.stone, 'South avant-corps');
  box(root, 27, 0.9, 7.8, 0, 20.4, -60, m.ashlar, 'South avant-corps cornice');

  // South pediment
  const shape = new THREE.Shape();
  shape.moveTo(-8, 0); shape.lineTo(8, 0); shape.lineTo(0, 4.2); shape.closePath();
  const ped = shapeMesh(root, shape, m.ashlar, 0, 20.85, -63.6, 'South pediment');
  ped.rotation.y = Math.PI;
}

function buildCurvedGalleries(root, m, D) {
  for (const side of [-1, 1]) {
    const colTransforms = [];
    const capitalTransforms = [];

    for (let k = 0; k < 7; k++) {
      const a = k / 6 * Math.PI / 2;
      const cx = side * 88 - 8 * Math.cos(a);
      const cz = 8.5 + 8 * Math.sin(a);
      colTransforms.push({ x: cx, y: 3.8, z: cz });
      capitalTransforms.push({ x: cx, y: 7.75, z: cz });
    }

    instanced(root, new THREE.BoxGeometry(0.55, 7.6, 0.55), m.stone, colTransforms, 'Curved gallery columns');
    instanced(root, new THREE.BoxGeometry(0.85, 0.3, 0.85), m.ashlar, capitalTransforms, 'Curved gallery capitals');
  }
}

function buildCornerQuoins(root, m, D) {
  const { centralFace, facadeZ } = D;
  const quoinTransforms = [];

  // Central corps corners
  for (const cx of [-17, 17]) {
    for (let y = 1.2; y <= 23.2; y += 0.95) {
      quoinTransforms.push({ x: cx + (cx < 0 ? -0.25 : 0.25), y, z: centralFace + 0.12 });
    }
  }

  // Pavilion corners
  for (const px of [-76, 76]) {
    for (const cx of [px - 4, px + 4]) {
      for (let y = 1.2; y <= 22.6; y += 0.95) {
        quoinTransforms.push({ x: cx + (cx < px ? -0.25 : 0.25), y, z: facadeZ + 0.12 });
      }
    }
  }

  instanced(root, new THREE.BoxGeometry(0.5, 0.8, 0.34), m.ashlar, quoinTransforms, 'Corner quoins');
}

function buildSideWindows(root, m, D) {
  const winTransforms = [];

  for (const side of [-1, 1]) {
    // Wing end windows
    for (let i = 0; i < 3; i++) {
      const wz = -6 - i * 5;
      winTransforms.push({ x: side * 70.1, y: 12.5, z: wz, ry: Math.PI / 2 });
      winTransforms.push({ x: side * 70.1, y: 6.5, z: wz, ry: Math.PI / 2 });
    }

    // Pavilion outer-face windows
    for (let f = 0; f < 2; f++) {
      for (let i = 0; i < 3; i++) {
        winTransforms.push({ x: side * 80.1, y: 13 + f * 5.5, z: -5 - i * 5, ry: Math.PI / 2 });
      }
    }
  }

  instanced(root, new THREE.BoxGeometry(0.2, 3.2, 1.9), m.glowGlass, winTransforms, 'Side windows');
}
