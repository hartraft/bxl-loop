import * as THREE from 'three/webgpu';
import { box, cylinder, sphere, cone, instanced } from '../grand-place/geometry-utils.js';

// Bourse surroundings: Place de la Bourse, Boulevard Anspach frontage,
// and the surrounding urban fabric.

export function buildBourseSurroundings(parent, materials, lod = 0) {
  const root = new THREE.Group();
  root.name = 'Bourse Surroundings';
  parent.add(root);

  if (lod >= 2) {
    box(root, 200, 0.3, 150, 0, -0.15, 60, materials.pavingEdge, 'Place de la Bourse');
    return root;
  }

  // Place de la Bourse — paved square in front of the Bourse
  box(root, 200, 0.3, 150, 0, -0.15, 60, materials.pavingEdge, 'Place de la Bourse apron');

  if (lod >= 1) return root;

  // Sett paving
  const settTransforms = [];
  for (let row = 0; row < 30; row++) {
    for (let col = 0; col < 40; col++) {
      settTransforms.push({
        x: -80 + col * 4 + (row % 2) * 0.3,
        y: -0.02,
        z: 10 + row * 3.5,
      });
    }
  }
  instanced(root, new THREE.BoxGeometry(0.9, 0.07, 0.9), materials.pavingA, settTransforms, 'Place de la Bourse setts');

  // Boulevard Anspach frontage buildings (simplified massing)
  buildAnspachFrontage(root, materials);

  return root;
}

function buildAnspachFrontage(root, m) {
  // Simplified building massing along Boulevard Anspach
  const buildings = [
    { x: -120, z: 80, w: 30, h: 22, d: 20 },
    { x: -80, z: 85, w: 25, h: 20, d: 18 },
    { x: 80, z: 85, w: 25, h: 20, d: 18 },
    { x: 120, z: 80, w: 30, h: 22, d: 20 },
  ];

  for (const b of buildings) {
    box(root, b.w, b.h, b.d, b.x, b.h / 2, b.z, m.plaster, 'Anspach building');
    box(root, b.w + 1, 1, b.d + 1, b.x, b.h + 0.5, b.z, m.warmStone, 'Anspach cornice');
  }
}
