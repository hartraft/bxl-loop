import * as THREE from 'three/webgpu';
import { buildGrandPlace } from './grand-place/index.js';
import { createBrusselsLandmarkColliders } from '../brussels-colliders.js';

// Bridge module: integrates the rebuilt modular Grand-Place into the existing
// buildBrusselsLandmarks() framework. This allows the new implementation to be
// used as a drop-in replacement for the original 28,000-line grandPlace function.
//
// Usage from brussels-landmarks.js:
//   import { buildGrandPlaceBridge } from './landmarks/grand-place-bridge.js';
//   // inside buildBrusselsLandmarks():
//   addLandmark('grandPlace', (g) => buildGrandPlaceBridge(g, materials, opts));

export function buildGrandPlaceBridge(parent, sharedMaterials, opts = {}) {
  // Build the modular Grand-Place into a sub-group
  const gp = buildGrandPlace(null, {
    anchor: { x: 0, z: 0 },
    world: opts.world,
  });

  // The modular builder creates its own materials. We need to bridge the night-glow
  // materials so the parent's setNight() still works.
  // Copy the modular group's children into the parent.
  const lod0 = gp.group.getObjectByName('GrandPlace_LOD0');
  if (lod0) {
    // Transfer children from LOD0 to the parent group
    while (lod0.children.length > 0) {
      parent.add(lod0.children[0]);
    }
  }

  // Register the modular materials' night-glow materials with the parent's system.
  // The parent tracks nightGlowMats and facadeWashMats arrays.
  if (opts.nightGlowMats && Array.isArray(opts.nightGlowMats)) {
    opts.nightGlowMats.push(...gp.materials.nightGlowMats);
  }
  if (opts.facadeWashMats && Array.isArray(opts.facadeWashMats)) {
    opts.facadeWashMats.push(...gp.materials.facadeWashMats);
  }

  // Transfer colliders
  if (opts.colliders && Array.isArray(opts.colliders)) {
    opts.colliders.push(...gp.colliders);
  }

  return gp;
}

// Alternative: a self-contained Grand-Place that manages its own LOD and night state.
// Use this when the Grand-Place needs to be updated independently.
export function createStandaloneGrandPlace(scene, opts = {}) {
  const gp = buildGrandPlace(scene, opts);

  return {
    group: gp.group,
    colliders: gp.colliders,
    landmarks: gp.landmarks,
    update(dt, camera, night) {
      gp.update(dt, camera, night);
    },
    setNight: gp.setNight,
    get drawCalls() { return gp.drawCalls; },
    get currentLOD() { return gp.currentLOD; },
    get mergeStats() { return gp.mergeStats; },
  };
}
