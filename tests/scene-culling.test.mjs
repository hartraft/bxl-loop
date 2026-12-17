import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const THREE = await import(pathToFileURL(path.join(ROOT, 'vendor/three/build/three.webgpu.js')).href);
const { loadModule } = require(path.join(ROOT, 'tests/helpers/module.cjs'));
const cullingMath = await import(pathToFileURL(path.join(ROOT, 'js/culling-math.mjs')).href);
const { setupSceneCulling, updateSceneCulling, SHADOW_PROXY_LAYER } = loadModule(
  readFileSync(path.join(ROOT, 'js/scene-culling.js'), 'utf8'),
  { imports: { 'three/webgpu': THREE, './culling-math.mjs': cullingMath } }
);

test('large city-wide instance layers are chunked and retain size-based distance culling', () => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const count = 6000;
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 8, 1),
    new THREE.MeshStandardMaterial(),
    count
  );
  const dummy = new THREE.Object3D();
  const centers = [0, 2500, 10000];
  for (let i = 0; i < count; i++) {
    const group = Math.floor(i / 2000);
    const local = i % 2000;
    dummy.position.set(centers[group] + (local % 10) * 0.2, 0, (local % 20) * 0.2);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  root.add(mesh);

  setupSceneCulling(scene, [root], null);

  assert.equal(root.children.includes(mesh), false);
  const chunks = root.children.filter((object) => object.isInstancedMesh);
  assert.ok(chunks.length > 1);
  const near = chunks.filter((object) => object.boundingSphere.center.x < 1000);
  const mid = chunks.filter((object) => object.boundingSphere.center.x >= 1000 && object.boundingSphere.center.x < 5000);
  const far = chunks.filter((object) => object.boundingSphere.center.x >= 5000);
  assert.ok(near.length > 0 && mid.length > 0 && far.length > 0);

  updateSceneCulling({ x: 0, y: 0, z: 0 });

  assert.ok(near.every((object) => object.visible));
  assert.ok(mid.every((object) => object.visible), 'large props remain visible beyond the old 2 km cutoff while still above the pixel threshold');
  assert.ok(far.every((object) => !object.visible));
});

test('shadow proxies are created before large instance layers are chunked', () => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 8, 1),
    new THREE.MeshStandardMaterial(),
    4000
  );
  mesh.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 4000; i++) {
    dummy.position.set((i % 100) * 60 - 3000, 0, (Math.floor(i / 100) % 100) * 60 - 3000);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  root.add(mesh);
  const cameras = [new THREE.PerspectiveCamera(), new THREE.PerspectiveCamera()];
  const shadow = { getViewportCount: () => 2, getCamera: (index) => cameras[index] };

  setupSceneCulling(scene, [root], shadow);

  let proxies = 0;
  scene.traverse((object) => { if (object.userData.shadowProxy) proxies++; });
  assert.ok(proxies > 0);
  assert.ok(cameras.every((camera) => camera.layers.test({ mask: 1 << SHADOW_PROXY_LAYER })));
  assert.equal(root.children.some((object) => object.isInstancedMesh && object.castShadow), false);
});
