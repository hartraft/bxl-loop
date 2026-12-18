import * as THREE from 'three/webgpu';
import { buildRoyalPalaceComplex } from './royal-palace/index.js';

// Bridge module: integrates the rebuilt modular Royal Palace into the existing
// buildBrusselsLandmarks() framework.
//
// Usage from brussels-landmarks.js:
//   import { buildRoyalPalaceBridge } from './landmarks/royal-palace-bridge.js';
//   addLandmark('royalPalace', (g) => buildRoyalPalaceBridge(g, materials, opts));
//   addLandmark('palaceSurroundings', (g) => buildPalaceSurroundingsBridge(g, materials, opts));

export function buildRoyalPalaceBridge(parent, sharedMaterials, opts = {}) {
  const rp = buildRoyalPalaceComplex(null, {
    anchor: { x: 0, z: 0 },
    world: opts.world,
  });

  // Transfer LOD0 children to the parent group
  const lod0 = rp.group.getObjectByName('RoyalPalace_LOD0');
  if (lod0) {
    while (lod0.children.length > 0) {
      parent.add(lod0.children[0]);
    }
  }

  // Register night-glow materials with the parent's system
  if (opts.nightGlowMats && Array.isArray(opts.nightGlowMats)) {
    opts.nightGlowMats.push(...rp.materials.nightGlowMats);
  }
  if (opts.facadeWashMats && Array.isArray(opts.facadeWashMats)) {
    opts.facadeWashMats.push(...rp.materials.facadeWashMats);
  }

  // Transfer colliders
  if (opts.colliders && Array.isArray(opts.colliders)) {
    opts.colliders.push(...rp.colliders);
  }

  return rp;
}

export function createStandaloneRoyalPalace(scene, opts = {}) {
  const rp = buildRoyalPalaceComplex(scene, opts);

  return {
    group: rp.group,
    colliders: rp.colliders,
    landmarks: rp.landmarks,
    update(dt, camera, night) {
      rp.update(dt, camera, night);
    },
    setNight: rp.setNight,
    get drawCalls() { return rp.drawCalls; },
    get currentLOD() { return rp.currentLOD; },
    get mergeStats() { return rp.mergeStats; },
  };
}
