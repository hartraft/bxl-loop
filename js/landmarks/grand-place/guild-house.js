import * as THREE from 'three/webgpu';
import {
  box, cylinder, sphere, cone, instanced,
  windowGrid, gableShape, roundArchShape, shapeMesh,
} from './geometry-utils.js';

// Parametric Baroque guild house generator for the Grand-Place.
// Each house is defined by a data spec (see guild-houses-data.js) and generated
// procedurally. The generator produces three LOD levels:
//   LOD0 (high):   full facade detail - windows, cornices, gables, arcades, awnings
//   LOD1 (medium): massing + roofline + window pattern (merged)
//   LOD2 (low):    simple massing block with roof
//
// Local frame: +X along the facade, +Y up, +Z toward the square (facade front at z=0,
// building extends toward -Z).

const FLOOR_HEIGHT = 3.2;
const GROUND_FLOOR_H = 4.2;
const PLINTH_H = 1.15;

export function buildGuildHouse(parent, spec, materials, lod = 0) {
  const {
    name, x = 0, width = 10, height = 22, depth = 11, floors = 3,
    stone = materials.limestone, roof = materials.roof,
    style = 'gable', rotation = 0, y = 0,
    terrace = false, emblem = null,
  } = spec;

  const root = new THREE.Group();
  root.name = name;
  root.position.set(x, y, 0);
  root.rotation.y = rotation;
  parent.add(root);

  if (lod >= 2) {
    buildLOD2(root, spec, materials);
  } else if (lod === 1) {
    buildLOD1(root, spec, materials);
  } else {
    buildLOD0(root, spec, materials);
  }

  return root;
}

// ---------------------------------------------------------------------------
// LOD 0 — full detail
// ---------------------------------------------------------------------------

function buildLOD0(root, spec, m) {
  const { name, width, height, depth = 11, floors = 3, stone, roof, style, terrace, emblem } = spec;
  const stoneMat = stone || m.limestone;
  const roofMat = roof || m.roof;
  const bays = Math.max(3, Math.round(width / 2.8));
  const gableH = style === 'stepped' ? 4.8 : style === 'bell' ? 3.6 : style === 'neck' ? 4.2 : 4.6;

  // --- Main masonry block ---
  box(root, width, height, depth, 0, height / 2, -depth / 2, stoneMat, `${name} masonry`);

  // --- Plinth ---
  box(root, width + 0.45, PLINTH_H, 0.35, 0, PLINTH_H / 2, 0.12, m.warmStone, `${name} plinth`);

  // --- Ground-floor arcade ---
  buildArcade(root, spec, m, bays);

  // --- Upper-floor windows ---
  buildWindows(root, spec, m, bays, floors);

  // --- String courses between floors ---
  buildStringCourses(root, spec, m, floors);

  // --- Cornice ---
  buildCornice(root, spec, m);

  // --- Pilasters between bays ---
  buildPilasters(root, spec, m, bays);

  // --- Parapet balustrade ---
  buildParapet(root, spec, m);

  // --- Gable ---
  buildGable(root, spec, m, gableH);

  // --- Roof ---
  box(root, width + 0.7, 0.35, depth + 0.5, 0, height + 0.2, -depth / 2, roofMat, `${name} roof cap`);

  // --- Chimneys ---
  buildChimneys(root, spec, m);

  // --- Door ---
  buildDoor(root, spec, m);

  // --- Terrace (café awning + furniture) ---
  if (terrace) {
    buildTerrace(root, spec, m, bays);
  }

  // --- Emblem / sculpture ---
  if (emblem) {
    buildEmblem(root, spec, m, emblem, gableH);
  }

  // --- Downpipes ---
  for (const side of [-1, 1]) {
    cylinder(root, 0.05, 0.05, height - 0.8, side * (width / 2 - 0.25), (height - 0.8) / 2 + 0.4, 0.28, m.dark, 6, `${name} downpipe`);
  }
}

// ---------------------------------------------------------------------------
// LOD 1 — medium detail (massing + roofline + window pattern)
// ---------------------------------------------------------------------------

function buildLOD1(root, spec, m) {
  const { name, width, height, depth = 11, floors = 3, stone, roof, style } = spec;
  const stoneMat = stone || m.limestone;
  const roofMat = roof || m.roof;
  const gableH = style === 'stepped' ? 4.8 : style === 'bell' ? 3.6 : 4.6;

  // Main block
  box(root, width, height, depth, 0, height / 2, -depth / 2, stoneMat, `${name} masonry`);

  // Ground floor band (darker)
  box(root, width, GROUND_FLOOR_H, 0.2, 0, GROUND_FLOOR_H / 2, 0.05, m.dark, `${name} ground floor`);

  // Window band (dark strip suggesting windows)
  const winBandH = (height - GROUND_FLOOR_H - 2) / Math.max(1, floors - 1);
  for (let f = 1; f < floors; f++) {
    const wy = GROUND_FLOOR_H + (f - 1) * winBandH + winBandH / 2;
    box(root, width - 2, winBandH * 0.5, 0.1, 0, wy, 0.08, m.glass, `${name} window band ${f}`);
  }

  // Cornice
  box(root, width + 0.8, 0.65, depth + 0.4, 0, height - 0.35, -depth / 2, m.gold, `${name} cornice`);

  // Gable
  const shape = gableShape(style, width, gableH);
  shapeMesh(root, shape, stoneMat, 0, height, 0.08, `${name} gable`);

  // Roof
  box(root, width + 0.7, 0.35, depth + 0.5, 0, height + 0.2, -depth / 2, roofMat, `${name} roof`);
}

// ---------------------------------------------------------------------------
// LOD 2 — low detail (simple massing)
// ---------------------------------------------------------------------------

function buildLOD2(root, spec, m) {
  const { name, width, height, depth = 11, stone, roof } = spec;
  const stoneMat = stone || m.limestone;
  const roofMat = roof || m.roof;

  box(root, width, height, depth, 0, height / 2, -depth / 2, stoneMat, `${name} block`);
  box(root, width + 0.5, 1.5, depth + 0.5, 0, height + 0.75, -depth / 2, roofMat, `${name} roof`);
}

// ---------------------------------------------------------------------------
// Sub-builders (LOD 0 only)
// ---------------------------------------------------------------------------

function buildArcade(root, spec, m, bays) {
  const { name, width } = spec;
  const usable = width - 2.8;
  const spacing = bays > 1 ? usable / (bays - 1) : 0;

  // Recessed arcade openings
  const arcadeTransforms = [];
  const lintelTransforms = [];
  for (let bay = 0; bay < bays; bay++) {
    const wx = bays > 1 ? -usable / 2 + bay * spacing : 0;
    arcadeTransforms.push({ x: wx, y: 1.75, z: 0.4 });
    lintelTransforms.push({ x: wx, y: 3.25, z: 0.42 });
  }

  instanced(root, new THREE.BoxGeometry(1.55, 2.7, 0.2), m.glowGlass, arcadeTransforms, `${name} arcade openings`);
  instanced(root, new THREE.BoxGeometry(1.9, 0.22, 0.3), m.warmStone, lintelTransforms, `${name} arcade lintels`);

  // Arcade string course
  box(root, width - 0.4, 0.2, 0.3, 0, 3.6, 0.36, m.warmStone, `${name} arcade string course`);
}

function buildWindows(root, spec, m, bays, floors) {
  const { name, width, height, stone } = spec;
  const stoneMat = stone || m.limestone;
  const usable = width - 2.8;
  const spacing = bays > 1 ? usable / (bays - 1) : 0;
  const floorH = (height - 6.6) / Math.max(1, floors - 1);

  const winTransforms = [];
  const frameTransforms = [];
  const shutterTransforms = [];

  for (let floor = 1; floor <= floors; floor++) {
    const wy = 4.4 + (floor - 1) * floorH;
    for (let bay = 0; bay < bays; bay++) {
      const wx = bays > 1 ? -usable / 2 + bay * spacing : 0;
      winTransforms.push({ x: wx, y: wy, z: 0.13 });
      frameTransforms.push({ x: wx, y: wy, z: 0.04 });
      shutterTransforms.push({ x: wx - 0.78, y: wy, z: 0.1 });
      shutterTransforms.push({ x: wx + 0.78, y: wy, z: 0.1 });
    }
  }

  instanced(root, new THREE.BoxGeometry(1.05, 1.45, 0.16), m.glowGlass, winTransforms, `${name} windows`);
  instanced(root, new THREE.BoxGeometry(1.28, 1.7, 0.12), m.gold, frameTransforms, `${name} window frames`);
  instanced(root, new THREE.BoxGeometry(0.34, 1.5, 0.06), m.dark, shutterTransforms, `${name} shutters`);

  // Window keystones
  const keystoneTransforms = winTransforms.map(t => ({ x: t.x, y: t.y + 0.95, z: 0.16 }));
  instanced(root, new THREE.BoxGeometry(0.2, 0.34, 0.18), m.warmStone, keystoneTransforms, `${name} window keystones`);

  // Sill corbels
  const sillTransforms = [];
  for (const t of winTransforms) {
    sillTransforms.push({ x: t.x - 0.5, y: t.y - 0.85, z: 0.16 });
    sillTransforms.push({ x: t.x + 0.5, y: t.y - 0.85, z: 0.16 });
  }
  instanced(root, new THREE.BoxGeometry(0.2, 0.18, 0.24), m.warmStone, sillTransforms, `${name} sill corbels`);
}

function buildStringCourses(root, spec, m, floors) {
  const { name, width, height } = spec;
  const floorH = (height - 6.6) / Math.max(1, floors - 1);

  for (let floor = 2; floor <= floors; floor++) {
    const wy = 4.4 + (floor - 1) * floorH - 1.32;
    box(root, width - 0.4, 0.14, 0.12, 0, wy, 0.12, m.warmStone, `${name} string course ${floor}`);
    box(root, width - 0.4, 0.05, 0.06, 0, wy + 0.08, 0.15, m.gold, `${name} string course trim ${floor}`);
  }
}

function buildCornice(root, spec, m) {
  const { name, width, height, depth = 11 } = spec;

  // Main cornice
  box(root, width + 0.8, 0.65, depth + 0.4, 0, height - 0.35, -depth / 2, m.gold, `${name} cornice`);

  // Dentils under cornice
  const dentilCount = Math.floor(width / 0.5);
  const dentilTransforms = [];
  for (let i = 0; i < dentilCount; i++) {
    dentilTransforms.push({ x: -width / 2 + 0.3 + i * 0.5, y: height - 0.78, z: 0.18 });
  }
  instanced(root, new THREE.BoxGeometry(0.18, 0.22, 0.2), m.warmStone, dentilTransforms, `${name} dentils`);

  // Modillions (corbels)
  const modCount = Math.max(4, Math.round(width / 1.2));
  const modTransforms = [];
  for (let i = 0; i < modCount; i++) {
    modTransforms.push({ x: -width / 2 + 0.5 + i * (width - 1.0) / (modCount - 1), y: height - 0.85, z: 0.16 });
  }
  instanced(root, new THREE.BoxGeometry(0.3, 0.34, 0.34), m.warmStone, modTransforms, `${name} modillions`);
}

function buildPilasters(root, spec, m, bays) {
  const { name, width, height, stone } = spec;
  const stoneMat = stone || m.limestone;
  const usable = width - 2.8;

  const pilasterTransforms = [];
  for (let i = 0; i <= bays; i++) {
    const px = i === 0 ? -width / 2 + 0.7
      : i === bays ? width / 2 - 0.7
      : -width / 2 + 1.4 + (usable / Math.max(1, bays - 1)) * (i - 0.5);
    pilasterTransforms.push({ x: px, y: 1.15 + (height - 2.6) / 2, z: 0.1 });
  }
  instanced(root, new THREE.BoxGeometry(0.22, height - 2.6, 0.14), stoneMat, pilasterTransforms, `${name} pilasters`);
}

function buildParapet(root, spec, m) {
  const { name, width, height, stone } = spec;
  const stoneMat = stone || m.limestone;

  // Parapet rail
  box(root, width + 0.7, 0.16, 0.24, 0, height + 0.9, 0.14, stoneMat, `${name} parapet rail`);

  // Balusters
  const balusterCount = Math.max(6, Math.round(width / 1.1));
  const balusterTransforms = [];
  for (let i = 0; i < balusterCount; i++) {
    balusterTransforms.push({
      x: -width / 2 + 0.6 + i * (width - 1.2) / (balusterCount - 1),
      y: height + 0.55,
      z: 0.14,
    });
  }
  instanced(root, new THREE.BoxGeometry(0.15, 0.6, 0.15), stoneMat, balusterTransforms, `${name} balusters`);
}

function buildGable(root, spec, m, gableH) {
  const { name, width, height, stone, style } = spec;
  const stoneMat = stone || m.limestone;

  const shape = gableShape(style, width, gableH);
  shapeMesh(root, shape, stoneMat, 0, height, 0.08, `${name} gable`);

  // Gable oculus (round window)
  cylinder(root, 0.4, 0.4, 0.08, 0, height + gableH * 0.4, 0.14, m.glowGlass, 16, `${name} gable oculus`)
    .rotation.x = Math.PI / 2;

  // Gable finial
  sphere(root, 0.16, 0, height + gableH + 0.25, 0.1, m.gold, `${name} gable finial`);

  // Shoulder volutes for non-standard gables
  if (style !== 'stepped' && style !== 'gable') {
    for (const side of [-1, 1]) {
      sphere(root, 0.18, side * (width / 2 - 1.0), height + 0.9, 0.12, m.gold, `${name} gable volute`);
    }
  }
}

function buildChimneys(root, spec, m) {
  const { name, width, height, depth = 11 } = spec;

  for (const side of [-1, 1]) {
    box(root, 0.6, 1.2, 0.6, side * (width / 2 - 1.5), height + 1.0, -depth / 2, m.dark, `${name} chimney`);
    cylinder(root, 0.15, 0.18, 0.4, side * (width / 2 - 1.5), height + 1.8, -depth / 2, m.dark, 8, `${name} chimney pot`);
  }
}

function buildDoor(root, spec, m) {
  const { name } = spec;

  // Door leaf
  box(root, 0.95, 2.5, 0.12, 0, 1.55, 0.42, m.dark, `${name} door`);

  // Fanlight
  const fanlight = cylinder(root, 0.4, 0.4, 0.08, 0, 3.02, 0.44, m.gold, 16, `${name} fanlight`);
  fanlight.rotation.x = Math.PI / 2;

  // Door surround colonettes
  for (const side of [-1, 1]) {
    box(root, 0.14, 2.6, 0.16, side * 0.62, 1.7, 0.44, m.warmStone, `${name} door colonette`);
  }

  // Door step
  box(root, 1.6, 0.14, 0.5, 0, 0.07, 0.85, m.warmStone, `${name} door step`);

  // Door lamp
  box(root, 0.22, 0.3, 0.1, 0, 3.75, 0.5, m.glowGlass, `${name} door lamp`);
}

function buildTerrace(root, spec, m, bays) {
  const { name, width } = spec;
  const usable = width - 2.8;
  const spacing = bays > 1 ? usable / (bays - 1) : 0;

  // Awning
  const awningTransforms = [];
  const valanceTransforms = [];
  const tableTransforms = [];
  const chairTransforms = [];
  const parasolTransforms = [];

  for (let bay = 0; bay < bays; bay++) {
    const wx = bays > 1 ? -usable / 2 + bay * spacing : 0;
    awningTransforms.push({ x: wx, y: 3.2, z: 0.85, rx: -0.5 });
    valanceTransforms.push({ x: wx, y: 2.85, z: 1.45 });
    tableTransforms.push({ x: wx, y: 0.775, z: 2.4 });
    chairTransforms.push({ x: wx - 0.75, y: 0.25, z: 2.55 });
    chairTransforms.push({ x: wx + 0.75, y: 0.25, z: 2.55 });
    parasolTransforms.push({ x: wx, y: 2.05, z: 2.4 });
  }

  instanced(root, new THREE.BoxGeometry((width - 2.8) / bays - 0.3, 0.05, 1.3), m.awningGlow, awningTransforms, `${name} awnings`);
  instanced(root, new THREE.BoxGeometry((width - 2.8) / bays - 0.3, 0.24, 0.04), m.canvas, valanceTransforms, `${name} valances`);
  instanced(root, new THREE.CylinderGeometry(0.45, 0.45, 0.05, 10), m.dark, tableTransforms, `${name} tables`);
  instanced(root, new THREE.BoxGeometry(0.38, 0.5, 0.38), m.dark, chairTransforms, `${name} chairs`);
  instanced(root, new THREE.ConeGeometry(0.95, 0.55, 8), m.canvas, parasolTransforms, `${name} parasols`);

  // Parasol poles
  const poleTransforms = parasolTransforms.map(t => ({ x: t.x, y: 1.4, z: t.z }));
  instanced(root, new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), m.dark, poleTransforms, `${name} parasol poles`);
}

function buildEmblem(root, spec, m, emblem, gableH) {
  const { name, width, height } = spec;
  const emblemY = height + gableH * 0.5;

  switch (emblem) {
    case 'star':
      // 5-pointed star
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        box(root, 0.08, 0.5, 0.06, Math.cos(a) * 0.25, emblemY + Math.sin(a) * 0.25, 0.2, m.gold, `${name} star ray`)
          .rotation.z = a;
      }
      sphere(root, 0.12, 0, emblemY, 0.2, m.gold, `${name} star center`);
      break;

    case 'peacock':
      sphere(root, 0.2, 0, emblemY, 0.2, m.gold, `${name} peacock body`);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI - Math.PI / 2;
        sphere(root, 0.08, Math.cos(a) * 0.35, emblemY + 0.3 + Math.sin(a) * 0.15, 0.2, m.gold, `${name} peacock feather`);
      }
      break;

    case 'helmet':
      sphere(root, 0.25, 0, emblemY, 0.2, m.gold, `${name} helmet dome`, 10, 6);
      box(root, 0.4, 0.1, 0.15, 0, emblemY - 0.2, 0.2, m.gold, `${name} helmet brim`);
      break;

    case 'stag':
      sphere(root, 0.18, 0, emblemY, 0.2, m.gold, `${name} stag head`);
      for (const side of [-1, 1]) {
        cylinder(root, 0.03, 0.02, 0.4, side * 0.15, emblemY + 0.3, 0.2, m.gold, 6, `${name} antler`)
          .rotation.z = side * 0.3;
      }
      break;

    case 'angel':
      sphere(root, 0.15, 0, emblemY, 0.2, m.gold, `${name} angel body`);
      for (const side of [-1, 1]) {
        box(root, 0.3, 0.4, 0.05, side * 0.25, emblemY + 0.1, 0.2, m.gold, `${name} angel wing`)
          .rotation.z = side * 0.4;
      }
      break;

    case 'boat':
      box(root, 0.5, 0.15, 0.1, 0, emblemY, 0.2, m.gold, `${name} boat hull`);
      cylinder(root, 0.02, 0.02, 0.4, 0, emblemY + 0.25, 0.2, m.gold, 6, `${name} boat mast`);
      break;

    case 'rose':
      sphere(root, 0.2, 0, emblemY, 0.2, m.gold, `${name} rose`, 8, 6);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        sphere(root, 0.08, Math.cos(a) * 0.15, emblemY + Math.sin(a) * 0.15, 0.22, m.gold, `${name} rose petal`);
      }
      break;

    case 'flags':
      cylinder(root, 0.02, 0.02, 0.6, 0, emblemY, 0.2, m.gold, 6, `${name} flagpole`);
      box(root, 0.3, 0.2, 0.03, 0.17, emblemY + 0.2, 0.2, m.gold, `${name} flag`);
      break;

    case 'barley':
      cylinder(root, 0.02, 0.02, 0.5, 0, emblemY, 0.2, m.gold, 6, `${name} barley stalk`);
      for (let i = 0; i < 4; i++) {
        sphere(root, 0.06, 0, emblemY + 0.15 + i * 0.1, 0.2, m.gold, `${name} barley grain`);
      }
      break;

    case 'horse':
      box(root, 0.35, 0.2, 0.12, 0, emblemY, 0.2, m.gold, `${name} horse body`);
      box(root, 0.12, 0.25, 0.1, 0.2, emblemY + 0.15, 0.2, m.gold, `${name} horse neck`);
      sphere(root, 0.08, 0.25, emblemY + 0.3, 0.2, m.gold, `${name} horse head`);
      break;

    case 'vane':
      cylinder(root, 0.02, 0.02, 0.5, 0, emblemY, 0.2, m.gold, 6, `${name} vane pole`);
      box(root, 0.4, 0.05, 0.03, 0, emblemY + 0.25, 0.2, m.gold, `${name} vane arrow`);
      sphere(root, 0.08, 0, emblemY + 0.25, 0.2, m.gold, `${name} vane center`);
      break;

    default:
      // Generic emblem: gilded sphere
      sphere(root, 0.2, 0, emblemY, 0.2, m.gold, `${name} emblem`);
  }
}
