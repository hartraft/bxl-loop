import * as THREE from 'three/webgpu';
import { box, cylinder, sphere, cone, instanced, shapeMesh } from '../grand-place/geometry-utils.js';

// Modular rebuilds for the remaining Brussels landmarks:
//   - Gare du Nord (2,099 + 3,068 = 5,167 lines original)
//   - Cinquantenaire (980 + 888 = 1,868 lines original)
//   - Palais de Justice (528 lines original)
//   - Schuman Quarter (306 lines original)
//   - Cathedral (9 lines — already minimal, enhanced here)
//   - European Parliament (5 lines — already minimal, enhanced here)
//   - Koekelberg Basilica (34 lines — already minimal, enhanced here)
//   - Manneken Pis (64 lines — already reasonable, enhanced here)

// ---------------------------------------------------------------------------
// Gare du Nord — Saintenoy 1952-1956, 210m x 22m hall, 51m clock tower
// ---------------------------------------------------------------------------

export function buildGareDuNord(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Gare du Nord';
  parent.add(root);

  if (lod >= 2) {
    box(root, 210, 25, 22, 0, 12.5, 0, m.paleStone, 'Station hall');
    box(root, 12, 51, 12, 80, 25.5, 0, m.paleStone, 'Clock tower');
    return root;
  }

  // Main hall (210m x 22m)
  box(root, 210, 25, 22, 0, 12.5, 0, m.paleStone, 'Station main hall');
  box(root, 212, 1.5, 24, 0, 25.75, 0, m.warmStone, 'Station cornice');

  if (lod >= 1) {
    // Roof
    box(root, 210, 3, 22, 0, 28, 0, m.roof, 'Station roof');
    // Clock tower
    box(root, 12, 51, 12, 80, 25.5, 0, m.paleStone, 'Clock tower');
    cone(root, 8, 8, 80, 55, 0, m.roof, 4, 'Tower roof');
    return root;
  }

  // LOD0: full detail
  // Facade windows
  const winTransforms = [];
  for (let i = 0; i < 20; i++) {
    winTransforms.push({ x: -95 + i * 10, y: 15, z: 11.1 });
  }
  instanced(root, new THREE.BoxGeometry(3, 8, 0.2), m.glowGlass, winTransforms, 'Station facade windows');

  // Roof
  box(root, 210, 3, 22, 0, 28, 0, m.roof, 'Station roof');

  // Clock tower (51m, at south end)
  box(root, 12, 51, 12, 80, 25.5, 0, m.paleStone, 'Clock tower');
  box(root, 13, 1, 13, 80, 51.5, 0, m.warmStone, 'Tower cornice');

  // Clock face
  const clock = cylinder(root, 3, 3, 0.3, 80, 45, 6.1, m.glowGlass, 20, 'Tower clock');
  clock.rotation.x = Math.PI / 2;

  // Tower roof
  cone(root, 8, 8, 80, 55, 0, m.roof, 4, 'Tower roof');
  sphere(root, 0.5, 80, 59.5, 0, m.gold, 'Tower finial', 8, 6);

  // Entrance canopy
  box(root, 30, 0.5, 8, 0, 8, 15, m.roof, 'Entrance canopy');
  for (const x of [-12, 0, 12]) {
    cylinder(root, 0.3, 0.3, 8, x, 4, 15, m.dark, 8, 'Canopy column');
  }

  return root;
}

export function buildGareDuNordSurroundings(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Gare du Nord Surroundings';
  parent.add(root);

  if (lod >= 2) {
    box(root, 300, 0.3, 200, 0, -0.15, 80, m.pavingEdge, 'Forecourt');
    return root;
  }

  // Place du Nord / forecourt
  box(root, 300, 0.3, 200, 0, -0.15, 80, m.pavingEdge, 'Station forecourt');

  if (lod >= 1) return root;

  // Sett paving
  const settTransforms = [];
  for (let row = 0; row < 20; row++) {
    for (let col = 0; col < 30; col++) {
      settTransforms.push({ x: -120 + col * 8, y: -0.02, z: 20 + row * 6 });
    }
  }
  instanced(root, new THREE.BoxGeometry(0.9, 0.07, 0.9), m.pavingA, settTransforms, 'Forecourt setts');

  // Au Solstice sculpture
  cylinder(root, 2, 2.5, 1.5, 30, 0.75, 60, m.blueStone, 8, 'Solstice pedestal');
  sphere(root, 1.5, 30, 3, 60, m.bronze, 'Solstice sculpture', 12, 10);

  return root;
}

// ---------------------------------------------------------------------------
// Cinquantenaire — Triumphal arch, 1905, 45m high, 62m wide
// ---------------------------------------------------------------------------

export function buildCinquantenaire(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Cinquantenaire';
  parent.add(root);

  if (lod >= 2) {
    box(root, 62, 45, 15, 0, 22.5, 0, m.paleStone, 'Triumphal arch');
    return root;
  }

  // Central triumphal arch
  box(root, 62, 45, 15, 0, 22.5, 0, m.paleStone, 'Triumphal arch central');

  // Central arch opening
  box(root, 12, 25, 16, 0, 12.5, 0, m.dark, 'Central arch opening');

  // Side arch openings
  for (const x of [-22, 22]) {
    box(root, 8, 18, 16, x, 9, 0, m.dark, 'Side arch opening');
  }

  if (lod >= 1) {
    // Quadriga on top
    box(root, 20, 5, 8, 0, 47.5, 0, m.bronze, 'Quadriga base');
    return root;
  }

  // LOD0: full detail
  // Columns flanking the arches
  const colTransforms = [];
  for (const x of [-28, -16, -8, 8, 16, 28]) {
    colTransforms.push({ x, y: 22.5, z: 7.6 });
  }
  instanced(root, new THREE.CylinderGeometry(1.2, 1.4, 40, 12), m.paleStone, colTransforms, 'Arch columns');

  // Entablature
  box(root, 64, 3, 16, 0, 43.5, 0, m.warmStone, 'Arch entablature');

  // Attic level
  box(root, 50, 8, 14, 0, 49, 0, m.paleStone, 'Arch attic');

  // Quadriga (chariot with horses) — simplified
  box(root, 20, 2, 8, 0, 54, 0, m.bronze, 'Quadriga base');
  for (let i = 0; i < 4; i++) {
    box(root, 1.5, 3, 3, -6 + i * 4, 56.5, 0, m.bronze, 'Quadriga horse');
  }
  box(root, 3, 4, 2, 0, 57, 0, m.bronze, 'Quadriga chariot');

  // Two outlet buildings (wings)
  for (const side of [-1, 1]) {
    box(root, 30, 20, 25, side * 70, 10, -10, m.paleStone, 'Cinquantenaire wing');
    box(root, 32, 1, 27, side * 70, 20.5, -10, m.warmStone, 'Wing cornice');
  }

  return root;
}

export function buildCinquantenaireSurroundings(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Cinquantenaire Surroundings';
  parent.add(root);

  // Park esplanade
  box(root, 400, 0.24, 300, 0, 0, 100, m.green, 'Cinquantenaire park');

  if (lod >= 1) return root;

  // Central esplanade
  box(root, 30, 0.08, 200, 0, 0.06, 80, m.pavingA, 'Park central esplanade');

  // Pond
  cylinder(root, 20, 21, 1, 0, 0.5, 150, m.paleStone, 20, 'Park pond rim');
  cylinder(root, 19, 19, 0.5, 0, 0.55, 150, m.glass, 20, 'Park pond water');

  return root;
}

// ---------------------------------------------------------------------------
// Palais de Justice — Poelaert 1866-1883, 104m dome, largest building in world at completion
// ---------------------------------------------------------------------------

export function buildPalaisDeJustice(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Palais de Justice';
  parent.add(root);

  if (lod >= 2) {
    box(root, 160, 35, 150, 0, 17.5, 0, m.paleStone, 'Palais massing');
    cylinder(root, 20, 22, 30, 0, 50, 0, m.paleStone, 16, 'Dome drum');
    const dome = sphere(root, 22, 0, 65, 0, m.roof, 'Dome', 16, 12);
    dome.scale.y = 0.8;
    return root;
  }

  // Main podium
  box(root, 186, 3, 177, 0, 1.5, 0, m.blueStone, 'Palais podium');

  // Four ranges around central hall
  box(root, 160, 33, 17, 0, 19.5, -66.5, m.paleStone, 'North range');
  box(root, 160, 33, 17, 0, 19.5, 66.5, m.paleStone, 'South range');
  box(root, 17, 33, 150, -71.5, 19.5, 0, m.paleStone, 'West range');
  box(root, 17, 33, 150, 71.5, 19.5, 0, m.paleStone, 'East range');

  // Central hall
  box(root, 56, 48, 22, 0, 27, 0, m.paleStone, 'Central hall');

  if (lod >= 1) {
    // Dome
    cylinder(root, 20, 22, 30, 0, 62, 0, m.paleStone, 16, 'Dome drum');
    const dome = sphere(root, 22, 0, 77, 0, m.roof, 'Dome', 16, 12);
    dome.scale.y = 0.8;
    return root;
  }

  // LOD0: full detail
  // Corner pavilions
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    box(root, 28, 48, 30, sx * 66, 27, sz * 64, m.paleStone, 'Corner pavilion');
    cone(root, 18, 8, sx * 66, 55, sz * 64, m.roof, 4, 'Pavilion roof');
  }

  // Dome drum with columns
  cylinder(root, 20, 22, 30, 0, 62, 0, m.paleStone, 20, 'Dome drum');

  // Drum columns
  const colTransforms = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    colTransforms.push({ x: Math.cos(a) * 21, y: 62, z: Math.sin(a) * 21 });
  }
  instanced(root, new THREE.CylinderGeometry(0.8, 0.9, 25, 8), m.paleStone, colTransforms, 'Drum columns');

  // Dome
  const dome = sphere(root, 22, 0, 77, 0, m.roof, 'Main dome', 20, 14);
  dome.scale.y = 0.8;

  // Lantern
  cylinder(root, 3, 4, 8, 0, 95, 0, m.paleStone, 12, 'Dome lantern');
  cone(root, 4, 6, 0, 102, 0, m.roof, 12, 'Lantern roof');
  sphere(root, 0.8, 0, 106, 0, m.gold, 'Dome finial', 8, 6);

  // Grand staircase (north side)
  for (let i = 0; i < 10; i++) {
    box(root, 40 - i * 2, 0.5, 2, 0, 1.5 + i * 0.5, 90 + i * 2, m.paleStone, 'Grand stair');
  }

  return root;
}

// ---------------------------------------------------------------------------
// Schuman Quarter — Berlaymont, Europa, Justus Lipsius, etc.
// ---------------------------------------------------------------------------

export function buildSchumanQuarter(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Schuman Quarter';
  parent.add(root);

  if (lod >= 2) {
    box(root, 108, 106, 108, 228, 53, 43, m.glass, 'Berlaymont');
    return root;
  }

  // Berlaymont (EC Headquarters) — star-shaped, 106m tall
  buildBerlaymont(root, m, lod);

  if (lod >= 1) return root;

  // Europa building
  box(root, 150, 36, 26, -142, 18, 113, m.paleStone, 'Europa building');
  box(root, 40, 42, 40, -142, 21, 149, m.glass, 'Europa extension');

  // Justus Lipsius
  box(root, 130, 46, 22, -158, 23, 92, m.paleStone, 'Justus Lipsius');

  // Lex building
  box(root, 60, 32, 20, -210, 16, 134, m.paleStone, 'Lex building');

  // Charlemagne building
  box(root, 90, 48, 24, 60, 24, -96, m.paleStone, 'Charlemagne');

  // Schuman roundabout central island
  cylinder(root, 14, 14, 0.5, 0, 0.25, 0, m.green, 20, 'Roundabout island');
  cylinder(root, 1, 1.5, 4, 0, 2.25, 0, m.bronze, 8, 'Schuman bust pedestal');
  sphere(root, 0.8, 0, 4.8, 0, m.bronze, 'Schuman bust', 10, 8);

  return root;
}

function buildBerlaymont(root, m, lod) {
  // Star-shaped tower — 4 wings radiating from central core
  const coreH = 106;

  // Central core
  cylinder(root, 20, 24, coreH, 228, coreH / 2, 43, m.glass, 8, 'Berlaymont core');

  if (lod >= 1) return;

  // Four wings
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const wx = 228 + Math.cos(a) * 40;
    const wz = 43 + Math.sin(a) * 40;
    const wing = box(root, 15, coreH - 20, 50, wx, (coreH - 20) / 2, wz, m.glass, 'Berlaymont wing');
    wing.rotation.y = -a;
  }

  // Roof
  cylinder(root, 22, 22, 2, 228, coreH + 1, 43, m.roof, 8, 'Berlaymont roof');
}

// ---------------------------------------------------------------------------
// Cathedral of St Michael and St Gudula — Gothic, 13th-15th century
// ---------------------------------------------------------------------------

export function buildCathedral(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Cathedral';
  parent.add(root);

  if (lod >= 2) {
    box(root, 70, 35, 30, 0, 17.5, 0, m.paleStone, 'Nave');
    box(root, 16, 70, 16, -20, 35, 20, m.paleStone, 'North tower');
    box(root, 16, 70, 16, 20, 35, 20, m.paleStone, 'South tower');
    return root;
  }

  // Nave
  box(root, 70, 35, 30, 0, 17.5, 0, m.paleStone, 'Cathedral nave');

  // Choir
  box(root, 40, 30, 24, 0, 15, -25, m.paleStone, 'Cathedral choir');

  // Two west towers (69m and 64m)
  box(root, 16, 69, 16, -20, 34.5, 20, m.paleStone, 'North tower');
  box(root, 16, 64, 16, 20, 32, 20, m.paleStone, 'South tower');

  if (lod >= 1) {
    cone(root, 10, 15, -20, 76.5, 20, m.roof, 4, 'North tower spire');
    cone(root, 10, 15, 20, 71.5, 20, m.roof, 4, 'South tower spire');
    return root;
  }

  // LOD0: full detail
  // Tower spires
  cone(root, 10, 15, -20, 76.5, 20, m.roof, 4, 'North tower spire');
  cone(root, 10, 15, 20, 71.5, 20, m.roof, 4, 'South tower spire');

  // Nave roof
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-15, 0); roofShape.lineTo(15, 0); roofShape.lineTo(0, 10); roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 70, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  const roofMesh = new THREE.Mesh(roofGeo, m.roof);
  roofMesh.position.set(-35, 35, 0);
  roofMesh.name = 'Nave roof';
  root.add(roofMesh);

  // Flying buttresses
  const buttressTransforms = [];
  for (let i = 0; i < 6; i++) {
    buttressTransforms.push({ x: -25 + i * 10, y: 20, z: 16 });
    buttressTransforms.push({ x: -25 + i * 10, y: 20, z: -16 });
  }
  instanced(root, new THREE.BoxGeometry(1, 20, 3), m.paleStone, buttressTransforms, 'Flying buttresses');

  // Rose window (west facade)
  const rose = cylinder(root, 5, 5, 0.3, 0, 25, 15.1, m.glowGlass, 20, 'Rose window');
  rose.rotation.x = Math.PI / 2;

  // Portal
  box(root, 8, 12, 0.5, 0, 6, 15.1, m.dark, 'Main portal');

  return root;
}

// ---------------------------------------------------------------------------
// European Parliament — Espaces Léopold
// ---------------------------------------------------------------------------

export function buildEuropeanParliament(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'European Parliament';
  parent.add(root);

  if (lod >= 2) {
    box(root, 120, 40, 80, 0, 20, 0, m.glass, 'Parliament');
    box(root, 30, 80, 30, 0, 40, 0, m.glass, 'Tower');
    return root;
  }

  // Main hemicycle building
  box(root, 120, 40, 80, 0, 20, 0, m.glass, 'Parliament main');

  // Tower
  box(root, 30, 80, 30, 0, 40, 0, m.glass, 'Parliament tower');

  if (lod >= 1) return root;

  // Facade detail
  const winTransforms = [];
  for (let i = 0; i < 12; i++) {
    winTransforms.push({ x: -50 + i * 9, y: 20, z: 40.1 });
  }
  instanced(root, new THREE.BoxGeometry(6, 30, 0.2), m.glowGlass, winTransforms, 'Parliament windows');

  // Roof
  box(root, 122, 2, 82, 0, 41, 0, m.roof, 'Parliament roof');
  box(root, 32, 2, 32, 0, 81, 0, m.roof, 'Tower roof');

  return root;
}

// ---------------------------------------------------------------------------
// Koekelberg Basilica — Art Deco, 1935-1969, 89m dome
// ---------------------------------------------------------------------------

export function buildKoekelbergBasilica(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Koekelberg Basilica';
  parent.add(root);

  if (lod >= 2) {
    box(root, 90, 50, 50, 0, 25, 0, m.paleStone, 'Basilica');
    const dome = sphere(root, 20, 0, 55, 0, m.roof, 'Dome', 12, 8);
    dome.scale.y = 0.7;
    return root;
  }

  // Nave
  box(root, 90, 50, 50, 0, 25, 0, m.paleStone, 'Basilica nave');

  // Two west towers
  box(root, 16, 65, 16, -35, 32.5, 20, m.paleStone, 'West tower');
  box(root, 16, 65, 16, 35, 32.5, 20, m.paleStone, 'East tower');

  // Central dome (89m)
  cylinder(root, 18, 20, 20, 0, 60, 0, m.paleStone, 16, 'Dome drum');
  const dome = sphere(root, 20, 0, 70, 0, m.roof, 'Basilica dome', 16, 12);
  dome.scale.y = 0.7;

  if (lod >= 1) return root;

  // Lantern
  cylinder(root, 3, 4, 8, 0, 85, 0, m.paleStone, 10, 'Dome lantern');
  cone(root, 4, 6, 0, 92, 0, m.roof, 10, 'Lantern roof');
  sphere(root, 0.6, 0, 96, 0, m.gold, 'Dome finial', 8, 6);

  // Tower roofs
  cone(root, 10, 12, -35, 71, 20, m.roof, 4, 'West tower roof');
  cone(root, 10, 12, 35, 71, 20, m.roof, 4, 'East tower roof');

  // Art Deco facade details
  const winTransforms = [];
  for (let i = 0; i < 8; i++) {
    winTransforms.push({ x: -35 + i * 10, y: 25, z: 25.1 });
  }
  instanced(root, new THREE.BoxGeometry(3, 15, 0.2), m.glowGlass, winTransforms, 'Basilica windows');

  return root;
}

// ---------------------------------------------------------------------------
// Manneken Pis — Duquesnoy 1619 bronze, 1770 rocaille niche
// ---------------------------------------------------------------------------

export function buildMannekenPis(parent, m, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Manneken Pis';
  parent.add(root);

  // Blue-stone rocaille niche
  box(root, 3.2, 4.4, 0.7, 0, 2.2, -0.3, m.blueStone, 'Niche back');
  box(root, 2.2, 3.4, 0.1, 0, 2.2, -0.58, m.dark, 'Niche recess');

  // Niche arch
  const arch = cylinder(root, 1.15, 1.15, 0.7, 0, 4.4, -0.24, m.blueStone, 16, 'Niche arch');
  arch.rotation.x = Math.PI / 2;

  // Pedestal and column
  box(root, 2.2, 1.3, 2.2, 0, 0.65, 0, m.dark, 'Pedestal');
  cylinder(root, 0.34, 0.45, 1.6, 0, 2.1, 0, m.blueStone, 8, 'Column');

  // Bronze figure
  box(root, 0.3, 0.62, 0.22, 0, 3.15, 0, m.bronze, 'Figure body');
  sphere(root, 0.16, 0, 3.56, 0, m.bronze, 'Figure head', 8, 6);

  // Water jet
  cylinder(root, 0.02, 0.02, 0.5, 0.14, 3.0, 0.12, m.glowGlass, 6, 'Water jet');

  // Basin
  cylinder(root, 1.1, 1.25, 0.5, 0, 0.25, 0, m.blueStone, 12, 'Basin');
  cylinder(root, 1.05, 1.05, 0.1, 0, 0.42, 0, m.glowGlass, 12, 'Basin water');

  if (lod >= 1) return root;

  // Railings
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    box(root, 0.06, 0.8, 0.06, Math.cos(a) * 1.55, 0.4, Math.sin(a) * 1.55, m.dark, 'Railing post');
  }
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.04, 6, 20), m.dark);
  hoop.position.set(0, 0.82, 0);
  hoop.rotation.x = Math.PI / 2;
  hoop.name = 'Railing hoop';
  root.add(hoop);

  return root;
}
