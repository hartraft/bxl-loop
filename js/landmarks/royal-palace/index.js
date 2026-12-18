import * as THREE from 'three/webgpu';
import { createPalaceMaterials, applyPalaceNightLevel } from './materials.js';
import { buildRoyalPalace, PALACE_DIMENSIONS } from './royal-palace.js';
import { buildPalaceGardens } from './palace-gardens.js';
import { buildPalaceSurroundings } from './palace-surroundings.js';
import { mergeStaticGeometry } from '../../landmark-merge.mjs';

// Royal Palace orchestrator.
// Assembles the palace, gardens, and surroundings with LOD support.
//
// LOD levels:
//   0 (high):   0-100m   — full architectural detail
//   1 (medium): 100-300m — massing + window bands
//   2 (low):    300m+    — simple massing blocks
//
// Usage:
//   const rp = buildRoyalPalaceComplex(scene, { anchor, world });
//   rp.group       — THREE.Group containing the entire complex
//   rp.colliders   — array of collider objects
//   rp.update(dt, camera, night) — LOD switching + night lighting
//   rp.setNight(t) — set night level (0-1)

const LOD_DISTANCES = [100, 300];

export function buildRoyalPalaceComplex(scene, opts = {}) {
  const materials = createPalaceMaterials();
  const group = new THREE.Group();
  group.name = 'RoyalPalaceComplex';

  const colliders = [];
  const lodGroups = [[], [], []];

  // Position at the palace anchor
  const anchor = opts.anchor || { x: 0, z: 0 };
  group.position.set(anchor.x, opts.world?.groundHeight?.(anchor.x, anchor.z) || 0, anchor.z);
  group.rotation.y = Math.PI; // North-facing facade toward Parc de Bruxelles

  // Build all three LOD levels
  for (let lod = 0; lod <= 2; lod++) {
    const lodGroup = new THREE.Group();
    lodGroup.name = `RoyalPalace_LOD${lod}`;
    lodGroup.visible = lod === 0;
    group.add(lodGroup);
    lodGroups[lod] = lodGroup;

    buildPalaceLevel(lodGroup, materials, lod, colliders);
  }

  // Merge static geometry per LOD level
  const mergeStats = [];
  for (let lod = 0; lod <= 2; lod++) {
    const stats = mergeStaticGeometry(lodGroups[lod], {
      shadowFlags: lod === 0 ? (maxExtent) => ({
        castShadow: maxExtent >= 8,
        receiveShadow: maxExtent >= 2.5,
      }) : null,
    });
    mergeStats.push(stats);
  }

  // LOD switching
  let currentLOD = 0;
  const cameraPos = new THREE.Vector3();

  function updateLOD(camera) {
    if (!camera) return;
    camera.getWorldPosition(cameraPos);
    const dx = cameraPos.x - group.position.x;
    const dz = cameraPos.z - group.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    let newLOD = 0;
    if (dist > LOD_DISTANCES[1]) newLOD = 2;
    else if (dist > LOD_DISTANCES[0]) newLOD = 1;

    if (newLOD !== currentLOD) {
      lodGroups[currentLOD].visible = false;
      lodGroups[newLOD].visible = true;
      currentLOD = newLOD;
    }
  }

  function setNight(level) {
    applyPalaceNightLevel(materials, level);
  }

  if (scene) scene.add(group);
  group.updateMatrixWorld(true);

  return {
    group,
    colliders,
    materials,
    mergeStats,
    landmarks: {
      royalPalace: { group, anchor: opts.anchor || { lat: 50.84194, lon: 4.36302 } },
    },
    update(dt, camera, night) {
      updateLOD(camera);
      if (typeof night === 'number') setNight(night);
    },
    setNight,
    get currentLOD() { return currentLOD; },
    get drawCalls() {
      let count = 0;
      lodGroups[currentLOD].traverse((o) => { if (o.isMesh) count++; });
      return count;
    },
  };
}

function buildPalaceLevel(parent, m, lod, colliders) {
  // Main palace building
  buildRoyalPalace(parent, m, lod);

  // Front gardens
  buildPalaceGardens(parent, m, lod);

  // Surroundings (park, square, nearby buildings)
  buildPalaceSurroundings(parent, m, lod);

  // Colliders (LOD0 only)
  if (lod === 0) {
    addPalaceColliders(colliders);
  }
}

function addPalaceColliders(colliders) {
  const D = PALACE_DIMENSIONS;

  // Wing colliders
  for (const x of D.wingXs) {
    colliders.push({
      minX: x - D.wingW / 2, maxX: x + D.wingW / 2,
      minZ: -1.5 - D.wingD / 2, maxZ: -1.5 + D.wingD / 2,
      maxY: D.wingH + 4,
      obb: { cx: x, cz: -1.5, hx: D.wingW / 2, hz: D.wingD / 2, cs: 1, sn: 0 },
    });
  }

  // Terminal pavilion colliders
  for (const x of D.pavilionXs) {
    colliders.push({
      minX: x - 4, maxX: x + 4,
      minZ: -11.5, maxZ: 9.5,
      maxY: 27,
      obb: { cx: x, cz: -1, hx: 4, hz: 10.5, cs: 1, sn: 0 },
    });
  }

  // Central corps collider
  colliders.push({
    minX: -D.centralW / 2, maxX: D.centralW / 2,
    minZ: -1 - D.centralD / 2, maxZ: -1 + D.centralD / 2,
    maxY: D.centralH + 4,
    obb: { cx: 0, cz: -1, hx: D.centralW / 2, hz: D.centralD / 2, cs: 1, sn: 0 },
  });

  // Rear wings
  for (const side of [-1, 1]) {
    colliders.push({
      minX: side * 45 - 6, maxX: side * 45 + 6,
      minZ: -54, maxZ: -12,
      maxY: 22,
      obb: { cx: side * 45, cz: -33, hx: 6, hz: 21, cs: 1, sn: 0 },
    });
  }

  // Rear range
  colliders.push({
    minX: -51, maxX: 51,
    minZ: -60, maxZ: -48,
    maxY: 22,
    obb: { cx: 0, cz: -54, hx: 51, hz: 6, cs: 1, sn: 0 },
  });
}
