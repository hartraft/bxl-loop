import * as THREE from 'three/webgpu';
import { box, cylinder, sphere, cone, instanced } from '../grand-place/geometry-utils.js';

// Royal Palace front garden (jardin d'honneur, laid out 1904-09).
// Three sunken parterres between the facade and the gilded railing,
// "Les Fleurs du Palais Royal" pots, and the monumental perron.
//
// Local frame: same as the palace — +X along facade, +Z toward Place des Palais.

export function buildPalaceGardens(parent, materials, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Royal Palace Gardens';
  parent.add(root);

  if (lod >= 2) return root; // LOD2: no gardens

  buildParterres(root, materials, lod);
  buildPerron(root, materials);
  buildFlowerPots(root, materials, lod);
  buildGildedRailings(root, materials, lod);

  return root;
}

function buildParterres(root, m, lod) {
  if (lod >= 1) {
    // LOD1: simple lawn strips
    box(root, 9, 0.1, 2.6, -13.5, -0.02, 12.4, m.lawn, 'Parterre lawn');
    box(root, 9, 0.1, 2.6, 13.5, -0.02, 12.4, m.lawn, 'Parterre lawn');
    box(root, 34, 0.1, 2.6, -38, -0.02, 12.4, m.lawn, 'Parterre lawn');
    box(root, 34, 0.1, 2.6, 38, -0.02, 12.4, m.lawn, 'Parterre lawn');
    return;
  }

  // LOD0: full parterre detail
  const parterres = [
    { x: -13.5, w: 9, z: 12.4, d: 2.6 },
    { x: 13.5, w: 9, z: 12.4, d: 2.6 },
    { x: -38, w: 34, z: 12.4, d: 2.6 },
    { x: 38, w: 34, z: 12.4, d: 2.6 },
  ];

  for (const p of parterres) {
    box(root, p.w, 0.24, p.d, p.x, -0.12, p.z, m.ashlar, 'Parterre retaining edge');
    box(root, p.w - 0.8, 0.1, p.d - 0.8, p.x, -0.02, p.z, m.lawn, 'Parterre lawn');
    box(root, p.w - 4, 0.06, 0.7, p.x, 0.05, p.z, m.flower, 'Parterre flower band');
  }
}

function buildPerron(root, m) {
  // Monumental perron (emmarchement) leading up to the central portico
  for (let s = 0; s < 3; s++) {
    box(root, 17, 0.32, 0.62, 0, 0.79 - s * 0.32, 10.3 + s * 0.62, m.ashlar, 'Perron step');
  }
}

function buildFlowerPots(root, m, lod) {
  if (lod >= 1) return; // LOD1+: no pots

  // "Les Fleurs du Palais Royal": eleven great pots — one for each province + Brussels
  const potTransforms = [];
  const plantTransforms = [];

  for (let k = 0; k < 11; k++) {
    const px = -30 + k * 6;
    potTransforms.push({ x: px, y: 0.45, z: 11.0 });
    plantTransforms.push({ x: px, y: 1.25, z: 11.0 });
  }

  instanced(root, new THREE.CylinderGeometry(0.55, 0.42, 0.9, 10), m.pot, potTransforms, 'Fleurs du Palais pots');
  instanced(root, new THREE.SphereGeometry(0.62, 8, 6), m.flower, plantTransforms, 'Fleurs du Palais plantings');
}

function buildGildedRailings(root, m, lod) {
  // Stone plinth
  box(root, 149, 0.5, 0.6, 0, 0.25, 14, m.ashlar, 'Garden enclosure plinth');

  if (lod >= 1) {
    // LOD1: simple rail line
    box(root, 149, 0.06, 0.06, 0, 1.42, 14, m.gilded, 'Garden railing top rail');
    return;
  }

  // LOD0: full railing detail
  const postTransforms = [];
  const railTransforms = [];

  for (let x = -74; x <= 74; x += 2.4) {
    postTransforms.push({ x, y: 0.75, z: 14 });
    if (x < 73.9) {
      railTransforms.push({ x: x + 1.2, y: 1.42, z: 14 });
      railTransforms.push({ x: x + 1.2, y: 1.0, z: 14 });
    }
  }

  instanced(root, new THREE.CylinderGeometry(0.09, 0.12, 1.5, 6), m.gilded, postTransforms, 'Garden railing posts');
  instanced(root, new THREE.BoxGeometry(2.4, 0.06, 0.06), m.gilded, railTransforms, 'Garden railing rails');

  // Three gates on the parterre axes
  for (const gx of [0, -38, 38]) {
    // Gate piers
    for (const side of [-1, 1]) {
      box(root, 0.9, 1.9, 0.9, gx + side * 2.4, 0.95, 14, m.ashlar, 'Gate pier');
      sphere(root, 0.42, gx + side * 2.4, 2.15, 14, m.gilded, 'Gate pier urn', 10, 8);
    }

    // Gate leaf
    box(root, 4.0, 1.15, 0.08, gx, 0.95, 14, m.gilded, 'Garden gate leaf');

    // Gate balusters
    const balusterTransforms = [];
    for (let k = 0; k < 9; k++) {
      balusterTransforms.push({ x: gx - 1.8 + k * 0.45, y: 0.95, z: 14 });
    }
    instanced(root, new THREE.BoxGeometry(0.05, 1.15, 0.05), m.gilded, balusterTransforms, 'Gate balusters');
  }
}
