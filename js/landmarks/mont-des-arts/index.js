import * as THREE from 'three/webgpu';
import { buildMontDesArts, getMontDesArtsColliders, MONT_DES_ARTS_DIMENSIONS } from './mont-des-arts.js';
import { mergeStaticGeometry } from '../../landmark-merge.mjs';
import { createBourseMaterials, applyBourseNightLevel } from '../bourse/materials.js';

// Mont des Arts orchestrator with LOD support.

const LOD_DISTANCES = [80, 250];

export function buildMontDesArtsComplex(scene, opts = {}) {
  const materials = createBourseMaterials();
  // Add Mont-des-Arts-specific materials
  materials.paleStone = new THREE.MeshStandardMaterial({ color: 0xbdb8a9, roughness: 0.92 });
  materials.blueStone = new THREE.MeshStandardMaterial({ color: 0x777b79, roughness: 0.88 });
  materials.green = new THREE.MeshStandardMaterial({ color: 0x64815c, roughness: 0.96 });

  const group = new THREE.Group();
  group.name = 'MontDesArtsComplex';

  const colliders = [];
  const lodGroups = [[], [], []];

  const anchor = opts.anchor || { x: 0, z: 0 };
  group.position.set(anchor.x, opts.world?.groundHeight?.(anchor.x, anchor.z) || 0, anchor.z);
  group.rotation.y = Math.PI / 4; // Local +Z → world southeast (upper city)

  for (let lod = 0; lod <= 2; lod++) {
    const lodGroup = new THREE.Group();
    lodGroup.name = `MontDesArts_LOD${lod}`;
    lodGroup.visible = lod === 0;
    group.add(lodGroup);
    lodGroups[lod] = lodGroup;

    buildMontDesArts(lodGroup, materials, lod);
  }

  // Colliders from the modular definition
  const localColliders = getMontDesArtsColliders();
  const cos = Math.cos(group.rotation.y);
  const sin = Math.sin(group.rotation.y);
  for (const c of localColliders) {
    const cx = anchor.x + c.x * cos + c.z * sin;
    const cz = anchor.z - c.x * sin + c.z * cos;
    const ex = Math.abs(cos) * c.hx + Math.abs(sin) * c.hz;
    const ez = Math.abs(sin) * c.hx + Math.abs(cos) * c.hz;
    colliders.push({
      minX: cx - ex, maxX: cx + ex,
      minZ: cz - ez, maxZ: cz + ez,
      maxY: (opts.world?.groundHeight?.(anchor.x, anchor.z) || 0) + c.maxY,
      obb: { cx, cz, hx: c.hx, hz: c.hz, cs: cos, sn: sin },
    });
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
    landmarks: { montDesArts: { group, anchor: opts.anchor || { lat: 50.84291, lon: 4.35785 } } },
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
