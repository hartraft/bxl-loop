import * as THREE from 'three/webgpu';
import { GEO } from '../brx-geodata.js';
import { BRUSSELS_LANDMARK_ANCHORS, brusselsToWorld } from '../brussels-frame.js';
import { createBrusselsLandmarkColliders } from '../brussels-colliders.js';

// Modular landmark builders
import { buildGrandPlace } from './grand-place/index.js';
import { buildRoyalPalaceComplex } from './royal-palace/index.js';
import { buildBourseComplex } from './bourse/index.js';
import { buildMontDesArtsComplex } from './mont-des-arts/index.js';
import {
  buildGareDuNord, buildGareDuNordSurroundings,
  buildCinquantenaire, buildCinquantenaireSurroundings,
  buildPalaisDeJustice,
  buildSchumanQuarter,
  buildCathedral,
  buildEuropeanParliament,
  buildKoekelbergBasilica,
  buildMannekenPis,
} from './remaining/landmarks.js';

// Integrated modular landmark system.
// Drop-in replacement for the original buildBrusselsLandmarks().
// Uses all the new modular builders with LOD support.
//
// Usage in main.js:
//   import { buildBrusselsLandmarksModular } from './landmarks/integration.js';
//   const landmarks = buildBrusselsLandmarksModular(scene, { world: WORLD, uniforms: cityUniforms });

export function buildBrusselsLandmarksModular(scene, opts = {}) {
  const group = new THREE.Group();
  group.name = 'BrusselsLandmarksModular';
  const colliders = [];
  const landmarks = {};
  const updatables = [];

  const anchorWorld = (id) => {
    const anchor = BRUSSELS_LANDMARK_ANCHORS[id];
    if (!anchor) return { x: 0, z: 0 };
    return brusselsToWorld(anchor.lat, anchor.lon);
  };

  // Helper to register a landmark complex
  function registerComplex(id, complex) {
    if (!complex) return;
    group.add(complex.group);
    colliders.push(...complex.colliders);
    landmarks[id] = { group: complex.group, anchor: BRUSSELS_LANDMARK_ANCHORS[id] };
    updatables.push(complex);
  }

  // Helper to register a simple builder (from remaining/landmarks.js)
  function registerSimple(id, builder, rotation = 0) {
    const anchor = BRUSSELS_LANDMARK_ANCHORS[id];
    if (!anchor) return;
    const p = brusselsToWorld(anchor.lat, anchor.lon);
    const root = new THREE.Group();
    root.name = id;
    root.position.set(p.x, opts.world?.groundHeight?.(p.x, p.z) || 0, p.z);
    root.rotation.y = rotation;

    // Create minimal materials for simple builders
    const m = createSimpleMaterials();
    builder(root, m, 0); // LOD0

    group.add(root);
    landmarks[id] = { group: root, anchor };

    // Add colliders from the shared layout
    colliders.push(...createBrusselsLandmarkColliders(id, p, rotation, root.position.y));
  }

  // --- Grand-Place ---
  const gp = buildGrandPlace(null, {
    anchor: anchorWorld('grandPlace'),
    world: opts.world,
  });
  registerComplex('grandPlace', gp);

  // --- Royal Palace ---
  const rp = buildRoyalPalaceComplex(null, {
    anchor: anchorWorld('royalPalace'),
    world: opts.world,
  });
  registerComplex('royalPalace', rp);
  // Palace surroundings share the same anchor
  landmarks['palaceSurroundings'] = { group: rp.group, anchor: BRUSSELS_LANDMARK_ANCHORS['palaceSurroundings'] };

  // --- Bourse ---
  const bourse = buildBourseComplex(null, {
    anchor: anchorWorld('bourse'),
    world: opts.world,
  });
  registerComplex('bourse', bourse);
  landmarks['bourseSurroundings'] = { group: bourse.group, anchor: BRUSSELS_LANDMARK_ANCHORS['bourseSurroundings'] };

  // --- Mont des Arts ---
  const mda = buildMontDesArtsComplex(null, {
    anchor: anchorWorld('montDesArts'),
    world: opts.world,
  });
  registerComplex('montDesArts', mda);

  // --- Simple landmarks (from remaining/landmarks.js) ---
  registerSimple('mannekenPis', buildMannekenPis);
  registerSimple('cathedral', buildCathedral);
  registerSimple('palaisDeJustice', buildPalaisDeJustice, Math.PI - 0.727);
  registerSimple('cinquantenaire', buildCinquantenaire, Math.PI / 2);
  registerSimple('cinquantenaireSurroundings', buildCinquantenaireSurroundings, Math.PI / 2);
  registerSimple('schumanQuarter', buildSchumanQuarter, Math.PI / 2);
  registerSimple('europeanParliament', buildEuropeanParliament);
  registerSimple('koekelbergBasilica', buildKoekelbergBasilica);
  registerSimple('gareDuNord', buildGareDuNord, -Math.PI / 2);
  registerSimple('gareDuNordSurroundings', buildGareDuNordSurroundings, -Math.PI / 2);

  // --- Zones for city building exclusion ---
  if (scene) scene.add(group);
  group.updateMatrixWorld(true);

  const zones = (GEO.landmarkZones || []).map((z) => ({ id: z.id, pts: z.pts }));
  for (const id in landmarks) {
    const bb = new THREE.Box3().setFromObject(landmarks[id].group).expandByScalar(3);
    if (bb.isEmpty()) continue;
    zones.push({ id, pts: [bb.min.x, bb.min.z, bb.max.x, bb.min.z, bb.max.x, bb.max.z, bb.min.x, bb.max.z] });
  }

  // --- Night lighting ---
  function setNight(level) {
    for (const u of updatables) {
      if (u.setNight) u.setNight(level);
    }
  }

  // Camera reference for LOD updates — set via setCamera() or passed to update()
  let lodCamera = null;

  return {
    group,
    colliders,
    zones,
    landmarks,
    // Flexible signature: update(dt, night) for backward compatibility,
    // or update(dt, camera, night) for LOD switching.
    update(dt, cameraOrNight, night) {
      let camera = lodCamera;
      let nightValue = night;

      // Detect old signature: update(dt, night) where second arg is a number
      if (typeof cameraOrNight === 'number') {
        nightValue = cameraOrNight;
      } else if (cameraOrNight && typeof cameraOrNight === 'object') {
        camera = cameraOrNight;
        lodCamera = camera;
      }

      for (const u of updatables) {
        if (u.update) u.update(dt, camera, nightValue);
      }
      if (typeof nightValue === 'number') setNight(nightValue);
    },
    setCamera(camera) { lodCamera = camera; },
    setNight,
  };
}

// Minimal materials for simple landmark builders
function createSimpleMaterials() {
  return {
    paleStone: new THREE.MeshStandardMaterial({ color: 0xd8c9ad, roughness: 0.82 }),
    warmStone: new THREE.MeshStandardMaterial({ color: 0x9f8060, roughness: 0.86 }),
    blueStone: new THREE.MeshStandardMaterial({ color: 0x55606e, roughness: 0.72 }),
    roof: new THREE.MeshStandardMaterial({ color: 0x4b555e, roughness: 0.92 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x273b43, roughness: 0.34, metalness: 0.12 }),
    glowGlass: new THREE.MeshStandardMaterial({ color: 0x273b43, roughness: 0.34, metalness: 0.12, emissive: 0x000000 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc69a42, roughness: 0.48, metalness: 0.42 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x7a6238, roughness: 0.5, metalness: 0.55 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x4a4035, roughness: 0.92 }),
    green: new THREE.MeshStandardMaterial({ color: 0x70936a, roughness: 0.92 }),
    pavingA: new THREE.MeshStandardMaterial({ color: 0x77756d, roughness: 0.96 }),
    pavingEdge: new THREE.MeshStandardMaterial({ color: 0x55534d, roughness: 0.96 }),
    plaster: new THREE.MeshStandardMaterial({ color: 0xe9e0cb, roughness: 0.9 }),
  };
}
