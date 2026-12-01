// Royal Palace FPS harness for Node tests.
//
// It builds the real landmark scene with the vendored three.js (via ./three-loader.mjs), runs
// the same per-frame JS work the app runs (scene culling + frustum projection of every object +
// landmark update), counts the draw calls and shadow-caster draws that would be submitted, and
// converts that into an estimated frame time / FPS:
//
//   frameMs = cpuMs(measured) + (viewDraws + shadowCasterDraws * CASCADES) * SUBMIT_MS
//
// Before the palace draw-call fix this modelled the palace view at single-digit FPS (thousands
// of meshes and ~10k shadow casters); after merging static landmark geometry by material and
// applying the landmark shadow policy it models >= 60 FPS, which the Playwright probe in CI
// (tools/fps-probe.py on snapshot-royal-palace.html) verifies on a real (software) GPU.
import { register } from 'node:module';

register('./three-loader.mjs', import.meta.url);

// CPU submit cost per draw call (view or shadow pass). Real WebGPU/GL submit is ~2-5 us on mid
// hardware; 5 us keeps a safety margin for state validation while still modelling the pre-fix
// palace (6k view + 12k shadow draws) at single-digit FPS.
export const SUBMIT_MS = 0.005;
export const CASCADES = 2;       // sun shadow cascades in js/lighting.js
export const FPS_TARGET = 60;

let cached = null;

export async function getPalaceScene() {
  if (cached) return cached;
  const THREE = await import('three/webgpu');
  const { buildBrusselsLandmarks } = await import('../../js/brussels-landmarks.js');
  const { setupSceneCulling, updateSceneCulling } = await import('../../js/scene-culling.js');
  const scene = new THREE.Scene();
  const landmarks = buildBrusselsLandmarks(scene);
  setupSceneCulling(scene, [landmarks.group], null);
  scene.updateMatrixWorld(true);
  // Precompute the bounding spheres the renderer's frustum test uses (done once, like the app).
  scene.traverse((o) => {
    if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); }
    else if (o.isMesh && o.geometry && !o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
  });
  cached = { THREE, scene, landmarks, updateSceneCulling };
  return cached;
}

export async function palaceBounds() {
  const { THREE, landmarks } = await getPalaceScene();
  const bounds = new THREE.Box3().setFromObject(landmarks.landmarks.royalPalace.group);
  return { bounds, centre: bounds.getCenter(new THREE.Vector3()), size: bounds.getSize(new THREE.Vector3()) };
}

/**
 * Measure one frame of the landmarks scene from a camera orbiting the Royal Palace.
 * opts: { azimuthDeg, distance, height, night, iterations }
 * Returns { fps, frameMs, cpuMs, draws, casters, tris, ...opts }.
 */
export async function measurePalaceFps(opts = {}) {
  const {
    azimuthDeg = 0, distance = 205, height = 26, night = 0, iterations = 8
  } = opts;
  const { THREE, scene, landmarks, updateSceneCulling } = await getPalaceScene();
  const { centre } = await palaceBounds();
  const a = azimuthDeg * Math.PI / 180;
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 2500);
  camera.position.set(
    centre.x + Math.sin(a) * distance,
    centre.y + height,
    centre.z - Math.cos(a) * distance
  );
  camera.lookAt(centre.x, centre.y + 6, centre.z);
  camera.updateMatrixWorld(true);
  const projScreen = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const frustum = new THREE.Frustum().setFromProjectionMatrix(projScreen);
  const sphere = new THREE.Sphere();
  const runFrame = () => {
    updateSceneCulling(camera.position);
    let draws = 0, casters = 0, tris = 0;
    scene.traverse((o) => {
      if (!(o.isMesh || o.isInstancedMesh) || !o.visible || o.frustumCulled === false) return;
      const s = o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere;
      sphere.copy(s).applyMatrix4(o.matrixWorld);
      if (!frustum.intersectsSphere(sphere)) return;
      draws++;
      if (o.castShadow) casters++;
      if (o.geometry) {
        const idx = o.geometry.index;
        tris += ((idx ? idx.count : o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
      }
    });
    landmarks.update(1 / 60, night);
    return { draws, casters, tris };
  };
  runFrame(); // warm-up (pipeline-independent JS work)
  const t0 = performance.now();
  let last;
  for (let i = 0; i < iterations; i++) last = runFrame();
  const cpuMs = (performance.now() - t0) / iterations;
  const frameMs = cpuMs + (last.draws + last.casters * CASCADES) * SUBMIT_MS;
  return {
    fps: 1000 / frameMs, frameMs, cpuMs,
    draws: last.draws, casters: last.casters, tris: last.tris,
    azimuthDeg, distance, height, night
  };
}

/** Structural stats of the built landmark scene (draw-call budgets). */
export async function landmarkSceneStats() {
  const { scene, landmarks } = await getPalaceScene();
  let meshes = 0, instanced = 0, casters = 0, tris = 0;
  scene.traverse((o) => {
    if (o.isInstancedMesh) { instanced++; if (o.castShadow) casters++; }
    else if (o.isMesh) {
      meshes++; if (o.castShadow) casters++;
      if (o.geometry) { const idx = o.geometry.index; tris += (idx ? idx.count : o.geometry.attributes.position.count) / 3; }
    }
  });
  let palaceMeshes = 0, palaceCasters = 0;
  landmarks.landmarks.royalPalace.group.traverse((o) => {
    if (o.isMesh && !o.isInstancedMesh) { palaceMeshes++; if (o.castShadow) palaceCasters++; }
  });
  return { meshes, instanced, casters, tris, palaceMeshes, palaceCasters, landmarks: Object.keys(landmarks.landmarks).length };
}
