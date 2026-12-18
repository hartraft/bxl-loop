import * as THREE from 'three/webgpu';
import { createBourseMaterials, applyBourseNightLevel } from './materials.js';
import { buildBourse, BOURSE_DIMENSIONS } from './bourse.js';
import { buildBourseSurroundings } from './bourse-surroundings.js';
import { mergeStaticGeometry } from '../../landmark-merge.mjs';

// Bourse orchestrator with LOD support.

const LOD_DISTANCES = [100, 300];

export function buildBourseComplex(scene, opts = {}) {
  const materials = createBourseMaterials();
  const group = new THREE.Group();
  group.name = 'BourseComplex';

  const colliders = [];
  const lodGroups = [[], [], []];

  const anchor = opts.anchor || { x: 0, z: 0 };
  group.position.set(anchor.x, opts.world?.groundHeight?.(anchor.x, anchor.z) || 0, anchor.z);

  for (let lod = 0; lod <= 2; lod++) {
    const lodGroup = new THREE.Group();
    lodGroup.name = `Bourse_LOD${lod}`;
    lodGroup.visible = lod === 0;
    group.add(lodGroup);
    lodGroups[lod] = lodGroup;

    buildBourse(lodGroup, materials, lod);
    buildBourseSurroundings(lodGroup, materials, lod);

    if (lod === 0) addBourseColliders(colliders);
  }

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
    applyBourseNightLevel(materials, level);
  }

  if (scene) scene.add(group);
  group.updateMatrixWorld(true);

  return {
    group,
    colliders,
    materials,
    mergeStats,
    landmarks: { bourse: { group, anchor: opts.anchor || { lat: 50.84795, lon: 4.35043 } } },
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

function addBourseColliders(colliders) {
  const D = BOURSE_DIMENSIONS;

  // Socle
  colliders.push({
    minX: -D.socleW / 2, maxX: D.socleW / 2,
    minZ: -D.socleD / 2, maxZ: D.socleD / 2,
    maxY: D.socleH,
    obb: { cx: 0, cz: 0, hx: D.socleW / 2, hz: D.socleD / 2, cs: 1, sn: 0 },
  });

  // Central block
  colliders.push({
    minX: -D.centralW / 2, maxX: D.centralW / 2,
    minZ: -D.centralD / 2, maxZ: D.centralD / 2,
    maxY: D.socleH + D.centralH + 25,
    obb: { cx: 0, cz: 0, hx: D.centralW / 2, hz: D.centralD / 2, cs: 1, sn: 0 },
  });

  // Four arms
  for (const [x, z, hx, hz] of [
    [0, 31, D.armW / 2, D.armD / 2],
    [0, -31, D.armW / 2, D.armD / 2],
    [-42, 0, D.armD / 2, D.armW / 2],
    [42, 0, D.armD / 2, D.armW / 2],
  ]) {
    colliders.push({
      minX: x - hx, maxX: x + hx,
      minZ: z - hz, maxZ: z + hz,
      maxY: D.socleH + D.armH,
      obb: { cx: x, cz: z, hx, hz, cs: 1, sn: 0 },
    });
  }

  // Corner pavilions
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * 42;
    const pz = sz * 31;
    colliders.push({
      minX: px - D.pavilionW / 2, maxX: px + D.pavilionW / 2,
      minZ: pz - D.pavilionD / 2, maxZ: pz + D.pavilionD / 2,
      maxY: D.socleH + D.pavilionH + 4,
      obb: { cx: px, cz: pz, hx: D.pavilionW / 2, hz: D.pavilionD / 2, cs: 1, sn: 0 },
    });
  }
}
