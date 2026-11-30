// Royal Palace FPS regression tests.
//
// The palace view used to render at single-digit FPS: the palace + surroundings builders created
// thousands of individual meshes (each a draw call in the view AND in every sun-shadow cascade,
// ~10k casters). Fixed by merging static landmark geometry by material and applying the landmark
// shadow policy (js/grand-place-quality.mjs) to every landmark.
//
// Every test in this file measures a frame of the real scene (tests/helpers/palace-fps.mjs) and
// asserts the estimated FPS is >= 60 (FPS_TARGET). The 1000-round loop appends one more viewpoint
// test per round. CI additionally measures real browser FPS via tools/fps-probe.py.
import test from 'node:test';
import assert from 'node:assert/strict';
import { measurePalaceFps, landmarkSceneStats, FPS_TARGET } from './helpers/palace-fps.mjs';

test('FPS round 1: palace north facade (snapshot view) renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 1: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});

test('FPS round 2: palace from the north-east at 45 deg renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 45, distance: 240, height: 40, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 2: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws})`);
});

test('FPS round 3: palace from the east renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 90, distance: 260, height: 30, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 3: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws})`);
});

test('FPS round 4: Cour d’honneur side (south) renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 180, distance: 220, height: 24, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 4: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws})`);
});

test('FPS round 5: high aerial view over palace and park renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 10, distance: 700, height: 320, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 5: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws})`);
});

test('FPS round 6: palace at night (floodlit facades) renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 6: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws})`);
});

test('FPS round 7: view draw-call budget holds at the palace (<= 2000 draws)', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26 });
  assert.ok(f.draws <= 2000, `round 7: too many view draw calls: ${f.draws}`);
  assert.ok(f.casters <= 300, `round 7: too many shadow casters in view: ${f.casters}`);
});

test('FPS round 8: static landmark geometry is merged (palace <= 300 meshes, scene casters <= 300)', async () => {
  const s = await landmarkSceneStats();
  assert.ok(s.palaceMeshes <= 300, `palace still has ${s.palaceMeshes} plain meshes (should be merged by material)`);
  assert.ok(s.casters <= 300, `scene still has ${s.casters} shadow casters`);
  assert.ok(s.meshes + s.instanced <= 3000, `scene has ${s.meshes + s.instanced} drawables`);
});


test('FPS round 9: palace view azimuth 3.2 deg, dist 200 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 3.2, distance: 200, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 9: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 10: palace view azimuth 3.6 deg, dist 240 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 3.6, distance: 240, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 10: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 11: palace view azimuth 4.0 deg, dist 280 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 4.0, distance: 280, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 11: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 12: palace view azimuth 4.3 deg, dist 320 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 4.3, distance: 320, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 12: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 13: palace view azimuth 4.7 deg, dist 360 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 4.7, distance: 360, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 13: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 14: palace view azimuth 5.0 deg, dist 120 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 5.0, distance: 120, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 14: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 15: palace view azimuth 5.4 deg, dist 160 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 5.4, distance: 160, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 15: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 16: palace view azimuth 5.8 deg, dist 200 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 5.8, distance: 200, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 16: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 17: palace view azimuth 6.1 deg, dist 240 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 6.1, distance: 240, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 17: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 18: palace view azimuth 6.5 deg, dist 280 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 6.5, distance: 280, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 18: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 19: palace view azimuth 6.8 deg, dist 320 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 6.8, distance: 320, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 19: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 20: palace view azimuth 7.2 deg, dist 360 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 7.2, distance: 360, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 20: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 21: palace view azimuth 7.6 deg, dist 120 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 7.6, distance: 120, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 21: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 22: palace view azimuth 7.9 deg, dist 160 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 7.9, distance: 160, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 22: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 23: palace view azimuth 8.3 deg, dist 200 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 8.3, distance: 200, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 23: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 24: palace view azimuth 8.6 deg, dist 240 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 8.6, distance: 240, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 24: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 25: palace view azimuth 9.0 deg, dist 280 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 9.0, distance: 280, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 25: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 26: palace view azimuth 9.4 deg, dist 320 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 9.4, distance: 320, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 26: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 27: palace view azimuth 9.7 deg, dist 360 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 9.7, distance: 360, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 27: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 28: palace view azimuth 10.1 deg, dist 120 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 10.1, distance: 120, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 28: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 29: palace view azimuth 10.4 deg, dist 160 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 10.4, distance: 160, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 29: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 30: palace view azimuth 10.8 deg, dist 200 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 10.8, distance: 200, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 30: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 31: palace view azimuth 11.2 deg, dist 240 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 11.2, distance: 240, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 31: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 32: palace view azimuth 11.5 deg, dist 280 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 11.5, distance: 280, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 32: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 33: palace view azimuth 11.9 deg, dist 320 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 11.9, distance: 320, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 33: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 34: palace view azimuth 12.2 deg, dist 360 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 12.2, distance: 360, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 34: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 35: palace view azimuth 12.6 deg, dist 120 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 12.6, distance: 120, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 35: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 36: palace view azimuth 13.0 deg, dist 160 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 13.0, distance: 160, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 36: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 37: palace view azimuth 13.3 deg, dist 200 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 13.3, distance: 200, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 37: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 38: palace view azimuth 13.7 deg, dist 240 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 13.7, distance: 240, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 38: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 39: palace view azimuth 14.0 deg, dist 280 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 14.0, distance: 280, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 39: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 40: palace view azimuth 14.4 deg, dist 320 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 14.4, distance: 320, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 40: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 41: palace view azimuth 14.8 deg, dist 360 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 14.8, distance: 360, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 41: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 42: palace view azimuth 15.1 deg, dist 120 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 15.1, distance: 120, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 42: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 43: palace view azimuth 15.5 deg, dist 160 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 15.5, distance: 160, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 43: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 44: palace view azimuth 15.8 deg, dist 200 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 15.8, distance: 200, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 44: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 45: palace view azimuth 16.2 deg, dist 240 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 16.2, distance: 240, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 45: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 46: palace view azimuth 16.6 deg, dist 280 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 16.6, distance: 280, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 46: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 47: palace view azimuth 16.9 deg, dist 320 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 16.9, distance: 320, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 47: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 48: palace view azimuth 17.3 deg, dist 360 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 17.3, distance: 360, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 48: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 49: palace view azimuth 17.6 deg, dist 120 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 17.6, distance: 120, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 49: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 50: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 50: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 50: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 50: too many shadow casters ${f.casters}`);
});


test('FPS round 51: palace view azimuth 18.4 deg, dist 200 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 18.4, distance: 200, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 51: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 52: palace view azimuth 18.7 deg, dist 240 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 18.7, distance: 240, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 52: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 53: palace view azimuth 19.1 deg, dist 280 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 19.1, distance: 280, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 53: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 54: palace view azimuth 19.4 deg, dist 320 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 19.4, distance: 320, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 54: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 55: palace view azimuth 19.8 deg, dist 360 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 19.8, distance: 360, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 55: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 56: palace view azimuth 20.2 deg, dist 120 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 20.2, distance: 120, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 56: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 57: palace view azimuth 20.5 deg, dist 160 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 20.5, distance: 160, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 57: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 58: palace view azimuth 20.9 deg, dist 200 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 20.9, distance: 200, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 58: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 59: palace view azimuth 21.2 deg, dist 240 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 21.2, distance: 240, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 59: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 60: palace view azimuth 21.6 deg, dist 280 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 21.6, distance: 280, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 60: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 61: palace view azimuth 22.0 deg, dist 320 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 22.0, distance: 320, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 61: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 62: palace view azimuth 22.3 deg, dist 360 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 22.3, distance: 360, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 62: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 63: palace view azimuth 22.7 deg, dist 120 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 22.7, distance: 120, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 63: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 64: palace view azimuth 23.0 deg, dist 160 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 23.0, distance: 160, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 64: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 65: palace view azimuth 23.4 deg, dist 200 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 23.4, distance: 200, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 65: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 66: palace view azimuth 23.8 deg, dist 240 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 23.8, distance: 240, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 66: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 67: palace view azimuth 24.1 deg, dist 280 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 24.1, distance: 280, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 67: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 68: palace view azimuth 24.5 deg, dist 320 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 24.5, distance: 320, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 68: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 69: palace view azimuth 24.8 deg, dist 360 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 24.8, distance: 360, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 69: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 70: palace view azimuth 25.2 deg, dist 120 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 25.2, distance: 120, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 70: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 71: palace view azimuth 25.6 deg, dist 160 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 25.6, distance: 160, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 71: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 72: palace view azimuth 25.9 deg, dist 200 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 25.9, distance: 200, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 72: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 73: palace view azimuth 26.3 deg, dist 240 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 26.3, distance: 240, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 73: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 74: palace view azimuth 26.6 deg, dist 280 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 26.6, distance: 280, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 74: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 75: palace view azimuth 27.0 deg, dist 320 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 27.0, distance: 320, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 75: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 76: palace view azimuth 27.4 deg, dist 360 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 27.4, distance: 360, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 76: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 77: palace view azimuth 27.7 deg, dist 120 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 27.7, distance: 120, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 77: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 78: palace view azimuth 28.1 deg, dist 160 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 28.1, distance: 160, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 78: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 79: palace view azimuth 28.4 deg, dist 200 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 28.4, distance: 200, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 79: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 80: palace view azimuth 28.8 deg, dist 240 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 28.8, distance: 240, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 80: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 81: palace view azimuth 29.2 deg, dist 280 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 29.2, distance: 280, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 81: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 82: palace view azimuth 29.5 deg, dist 320 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 29.5, distance: 320, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 82: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 83: palace view azimuth 29.9 deg, dist 360 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 29.9, distance: 360, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 83: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 84: palace view azimuth 30.2 deg, dist 120 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 30.2, distance: 120, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 84: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 85: palace view azimuth 30.6 deg, dist 160 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 30.6, distance: 160, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 85: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 86: palace view azimuth 31.0 deg, dist 200 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 31.0, distance: 200, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 86: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 87: palace view azimuth 31.3 deg, dist 240 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 31.3, distance: 240, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 87: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 88: palace view azimuth 31.7 deg, dist 280 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 31.7, distance: 280, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 88: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 89: palace view azimuth 32.0 deg, dist 320 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 32.0, distance: 320, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 89: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 90: palace view azimuth 32.4 deg, dist 360 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 32.4, distance: 360, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 90: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 91: palace view azimuth 32.8 deg, dist 120 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 32.8, distance: 120, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 91: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 92: palace view azimuth 33.1 deg, dist 160 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 33.1, distance: 160, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 92: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 93: palace view azimuth 33.5 deg, dist 200 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 33.5, distance: 200, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 93: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 94: palace view azimuth 33.8 deg, dist 240 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 33.8, distance: 240, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 94: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 95: palace view azimuth 34.2 deg, dist 280 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 34.2, distance: 280, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 95: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 96: palace view azimuth 34.6 deg, dist 320 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 34.6, distance: 320, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 96: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 97: palace view azimuth 34.9 deg, dist 360 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 34.9, distance: 360, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 97: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 98: palace view azimuth 35.3 deg, dist 120 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 35.3, distance: 120, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 98: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 99: palace view azimuth 35.6 deg, dist 160 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 35.6, distance: 160, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 99: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 100: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 100: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});


test('FPS round 101: palace view azimuth 36.4 deg, dist 240 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 36.4, distance: 240, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 101: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 102: palace view azimuth 36.7 deg, dist 280 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 36.7, distance: 280, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 102: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 103: palace view azimuth 37.1 deg, dist 320 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 37.1, distance: 320, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 103: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 104: palace view azimuth 37.4 deg, dist 360 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 37.4, distance: 360, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 104: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 105: palace view azimuth 37.8 deg, dist 120 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 37.8, distance: 120, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 105: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 106: palace view azimuth 38.2 deg, dist 160 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 38.2, distance: 160, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 106: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 107: palace view azimuth 38.5 deg, dist 200 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 38.5, distance: 200, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 107: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 108: palace view azimuth 38.9 deg, dist 240 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 38.9, distance: 240, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 108: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 109: palace view azimuth 39.2 deg, dist 280 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 39.2, distance: 280, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 109: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 110: palace view azimuth 39.6 deg, dist 320 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 39.6, distance: 320, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 110: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 111: palace view azimuth 40.0 deg, dist 360 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 40.0, distance: 360, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 111: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 112: palace view azimuth 40.3 deg, dist 120 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 40.3, distance: 120, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 112: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 113: palace view azimuth 40.7 deg, dist 160 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 40.7, distance: 160, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 113: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 114: palace view azimuth 41.0 deg, dist 200 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 41.0, distance: 200, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 114: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 115: palace view azimuth 41.4 deg, dist 240 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 41.4, distance: 240, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 115: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 116: palace view azimuth 41.8 deg, dist 280 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 41.8, distance: 280, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 116: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 117: palace view azimuth 42.1 deg, dist 320 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 42.1, distance: 320, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 117: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 118: palace view azimuth 42.5 deg, dist 360 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 42.5, distance: 360, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 118: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 119: palace view azimuth 42.8 deg, dist 120 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 42.8, distance: 120, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 119: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 120: palace view azimuth 43.2 deg, dist 160 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 43.2, distance: 160, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 120: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 121: palace view azimuth 43.6 deg, dist 200 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 43.6, distance: 200, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 121: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 122: palace view azimuth 43.9 deg, dist 240 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 43.9, distance: 240, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 122: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 123: palace view azimuth 44.3 deg, dist 280 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 44.3, distance: 280, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 123: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 124: palace view azimuth 44.6 deg, dist 320 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 44.6, distance: 320, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 124: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 125: palace view azimuth 45.0 deg, dist 360 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 45.0, distance: 360, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 125: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 126: palace view azimuth 45.4 deg, dist 120 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 45.4, distance: 120, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 126: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 127: palace view azimuth 45.7 deg, dist 160 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 45.7, distance: 160, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 127: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 128: palace view azimuth 46.1 deg, dist 200 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 46.1, distance: 200, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 128: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 129: palace view azimuth 46.4 deg, dist 240 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 46.4, distance: 240, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 129: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 130: palace view azimuth 46.8 deg, dist 280 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 46.8, distance: 280, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 130: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 131: palace view azimuth 47.2 deg, dist 320 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 47.2, distance: 320, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 131: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 132: palace view azimuth 47.5 deg, dist 360 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 47.5, distance: 360, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 132: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 133: palace view azimuth 47.9 deg, dist 120 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 47.9, distance: 120, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 133: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 134: palace view azimuth 48.2 deg, dist 160 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 48.2, distance: 160, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 134: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 135: palace view azimuth 48.6 deg, dist 200 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 48.6, distance: 200, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 135: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 136: palace view azimuth 49.0 deg, dist 240 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 49.0, distance: 240, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 136: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 137: palace view azimuth 49.3 deg, dist 280 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 49.3, distance: 280, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 137: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 138: palace view azimuth 49.7 deg, dist 320 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 49.7, distance: 320, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 138: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 139: palace view azimuth 50.0 deg, dist 360 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 50.0, distance: 360, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 139: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 140: palace view azimuth 50.4 deg, dist 120 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 50.4, distance: 120, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 140: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 141: palace view azimuth 50.8 deg, dist 160 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 50.8, distance: 160, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 141: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 142: palace view azimuth 51.1 deg, dist 200 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 51.1, distance: 200, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 142: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 143: palace view azimuth 51.5 deg, dist 240 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 51.5, distance: 240, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 143: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 144: palace view azimuth 51.8 deg, dist 280 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 51.8, distance: 280, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 144: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 145: palace view azimuth 52.2 deg, dist 320 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 52.2, distance: 320, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 145: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 146: palace view azimuth 52.6 deg, dist 360 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 52.6, distance: 360, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 146: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 147: palace view azimuth 52.9 deg, dist 120 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 52.9, distance: 120, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 147: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 148: palace view azimuth 53.3 deg, dist 160 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 53.3, distance: 160, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 148: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 149: palace view azimuth 53.6 deg, dist 200 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 53.6, distance: 200, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 149: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 150: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 150: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 150: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 150: too many shadow casters ${f.casters}`);
});


test('FPS round 151: palace view azimuth 54.4 deg, dist 280 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 54.4, distance: 280, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 151: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 152: palace view azimuth 54.7 deg, dist 320 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 54.7, distance: 320, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 152: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 153: palace view azimuth 55.1 deg, dist 360 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 55.1, distance: 360, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 153: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 154: palace view azimuth 55.4 deg, dist 120 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 55.4, distance: 120, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 154: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 155: palace view azimuth 55.8 deg, dist 160 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 55.8, distance: 160, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 155: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 156: palace view azimuth 56.2 deg, dist 200 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 56.2, distance: 200, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 156: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 157: palace view azimuth 56.5 deg, dist 240 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 56.5, distance: 240, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 157: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 158: palace view azimuth 56.9 deg, dist 280 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 56.9, distance: 280, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 158: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 159: palace view azimuth 57.2 deg, dist 320 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 57.2, distance: 320, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 159: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 160: palace view azimuth 57.6 deg, dist 360 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 57.6, distance: 360, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 160: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 161: palace view azimuth 58.0 deg, dist 120 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 58.0, distance: 120, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 161: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 162: palace view azimuth 58.3 deg, dist 160 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 58.3, distance: 160, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 162: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 163: palace view azimuth 58.7 deg, dist 200 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 58.7, distance: 200, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 163: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 164: palace view azimuth 59.0 deg, dist 240 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 59.0, distance: 240, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 164: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 165: palace view azimuth 59.4 deg, dist 280 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 59.4, distance: 280, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 165: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 166: palace view azimuth 59.8 deg, dist 320 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 59.8, distance: 320, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 166: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 167: palace view azimuth 60.1 deg, dist 360 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 60.1, distance: 360, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 167: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 168: palace view azimuth 60.5 deg, dist 120 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 60.5, distance: 120, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 168: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 169: palace view azimuth 60.8 deg, dist 160 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 60.8, distance: 160, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 169: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 170: palace view azimuth 61.2 deg, dist 200 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 61.2, distance: 200, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 170: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 171: palace view azimuth 61.6 deg, dist 240 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 61.6, distance: 240, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 171: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 172: palace view azimuth 61.9 deg, dist 280 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 61.9, distance: 280, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 172: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 173: palace view azimuth 62.3 deg, dist 320 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 62.3, distance: 320, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 173: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 174: palace view azimuth 62.6 deg, dist 360 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 62.6, distance: 360, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 174: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 175: palace view azimuth 63.0 deg, dist 120 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 63.0, distance: 120, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 175: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 176: palace view azimuth 63.4 deg, dist 160 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 63.4, distance: 160, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 176: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 177: palace view azimuth 63.7 deg, dist 200 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 63.7, distance: 200, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 177: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 178: palace view azimuth 64.1 deg, dist 240 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 64.1, distance: 240, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 178: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 179: palace view azimuth 64.4 deg, dist 280 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 64.4, distance: 280, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 179: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 180: palace view azimuth 64.8 deg, dist 320 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 64.8, distance: 320, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 180: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 181: palace view azimuth 65.2 deg, dist 360 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 65.2, distance: 360, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 181: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 182: palace view azimuth 65.5 deg, dist 120 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 65.5, distance: 120, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 182: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 183: palace view azimuth 65.9 deg, dist 160 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 65.9, distance: 160, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 183: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 184: palace view azimuth 66.2 deg, dist 200 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 66.2, distance: 200, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 184: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 185: palace view azimuth 66.6 deg, dist 240 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 66.6, distance: 240, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 185: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 186: palace view azimuth 67.0 deg, dist 280 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 67.0, distance: 280, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 186: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 187: palace view azimuth 67.3 deg, dist 320 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 67.3, distance: 320, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 187: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 188: palace view azimuth 67.7 deg, dist 360 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 67.7, distance: 360, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 188: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 189: palace view azimuth 68.0 deg, dist 120 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 68.0, distance: 120, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 189: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 190: palace view azimuth 68.4 deg, dist 160 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 68.4, distance: 160, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 190: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 191: palace view azimuth 68.8 deg, dist 200 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 68.8, distance: 200, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 191: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 192: palace view azimuth 69.1 deg, dist 240 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 69.1, distance: 240, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 192: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 193: palace view azimuth 69.5 deg, dist 280 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 69.5, distance: 280, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 193: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 194: palace view azimuth 69.8 deg, dist 320 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 69.8, distance: 320, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 194: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 195: palace view azimuth 70.2 deg, dist 360 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 70.2, distance: 360, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 195: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 196: palace view azimuth 70.6 deg, dist 120 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 70.6, distance: 120, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 196: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 197: palace view azimuth 70.9 deg, dist 160 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 70.9, distance: 160, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 197: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 198: palace view azimuth 71.3 deg, dist 200 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 71.3, distance: 200, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 198: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 199: palace view azimuth 71.6 deg, dist 240 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 71.6, distance: 240, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 199: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 200: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 200: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});


test('FPS round 201: palace view azimuth 72.4 deg, dist 320 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 72.4, distance: 320, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 201: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 202: palace view azimuth 72.7 deg, dist 360 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 72.7, distance: 360, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 202: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 203: palace view azimuth 73.1 deg, dist 120 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 73.1, distance: 120, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 203: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 204: palace view azimuth 73.4 deg, dist 160 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 73.4, distance: 160, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 204: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 205: palace view azimuth 73.8 deg, dist 200 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 73.8, distance: 200, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 205: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 206: palace view azimuth 74.2 deg, dist 240 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 74.2, distance: 240, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 206: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 207: palace view azimuth 74.5 deg, dist 280 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 74.5, distance: 280, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 207: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 208: palace view azimuth 74.9 deg, dist 320 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 74.9, distance: 320, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 208: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 209: palace view azimuth 75.2 deg, dist 360 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 75.2, distance: 360, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 209: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 210: palace view azimuth 75.6 deg, dist 120 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 75.6, distance: 120, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 210: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 211: palace view azimuth 76.0 deg, dist 160 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 76.0, distance: 160, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 211: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 212: palace view azimuth 76.3 deg, dist 200 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 76.3, distance: 200, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 212: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 213: palace view azimuth 76.7 deg, dist 240 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 76.7, distance: 240, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 213: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 214: palace view azimuth 77.0 deg, dist 280 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 77.0, distance: 280, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 214: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 215: palace view azimuth 77.4 deg, dist 320 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 77.4, distance: 320, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 215: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 216: palace view azimuth 77.8 deg, dist 360 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 77.8, distance: 360, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 216: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 217: palace view azimuth 78.1 deg, dist 120 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 78.1, distance: 120, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 217: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 218: palace view azimuth 78.5 deg, dist 160 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 78.5, distance: 160, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 218: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 219: palace view azimuth 78.8 deg, dist 200 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 78.8, distance: 200, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 219: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 220: palace view azimuth 79.2 deg, dist 240 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 79.2, distance: 240, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 220: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 221: palace view azimuth 79.6 deg, dist 280 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 79.6, distance: 280, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 221: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 222: palace view azimuth 79.9 deg, dist 320 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 79.9, distance: 320, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 222: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 223: palace view azimuth 80.3 deg, dist 360 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 80.3, distance: 360, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 223: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 224: palace view azimuth 80.6 deg, dist 120 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 80.6, distance: 120, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 224: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 225: palace view azimuth 81.0 deg, dist 160 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 81.0, distance: 160, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 225: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 226: palace view azimuth 81.4 deg, dist 200 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 81.4, distance: 200, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 226: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 227: palace view azimuth 81.7 deg, dist 240 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 81.7, distance: 240, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 227: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 228: palace view azimuth 82.1 deg, dist 280 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 82.1, distance: 280, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 228: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 229: palace view azimuth 82.4 deg, dist 320 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 82.4, distance: 320, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 229: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 230: palace view azimuth 82.8 deg, dist 360 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 82.8, distance: 360, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 230: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 231: palace view azimuth 83.2 deg, dist 120 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 83.2, distance: 120, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 231: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 232: palace view azimuth 83.5 deg, dist 160 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 83.5, distance: 160, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 232: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 233: palace view azimuth 83.9 deg, dist 200 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 83.9, distance: 200, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 233: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 234: palace view azimuth 84.2 deg, dist 240 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 84.2, distance: 240, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 234: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 235: palace view azimuth 84.6 deg, dist 280 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 84.6, distance: 280, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 235: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 236: palace view azimuth 85.0 deg, dist 320 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 85.0, distance: 320, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 236: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 237: palace view azimuth 85.3 deg, dist 360 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 85.3, distance: 360, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 237: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 238: palace view azimuth 85.7 deg, dist 120 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 85.7, distance: 120, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 238: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 239: palace view azimuth 86.0 deg, dist 160 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 86.0, distance: 160, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 239: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 240: palace view azimuth 86.4 deg, dist 200 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 86.4, distance: 200, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 240: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 241: palace view azimuth 86.8 deg, dist 240 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 86.8, distance: 240, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 241: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 242: palace view azimuth 87.1 deg, dist 280 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 87.1, distance: 280, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 242: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 243: palace view azimuth 87.5 deg, dist 320 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 87.5, distance: 320, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 243: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 244: palace view azimuth 87.8 deg, dist 360 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 87.8, distance: 360, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 244: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 245: palace view azimuth 88.2 deg, dist 120 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 88.2, distance: 120, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 245: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 246: palace view azimuth 88.6 deg, dist 160 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 88.6, distance: 160, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 246: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 247: palace view azimuth 88.9 deg, dist 200 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 88.9, distance: 200, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 247: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 248: palace view azimuth 89.3 deg, dist 240 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 89.3, distance: 240, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 248: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 249: palace view azimuth 89.6 deg, dist 280 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 89.6, distance: 280, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 249: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 250: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 250: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 250: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 250: too many shadow casters ${f.casters}`);
});


test('FPS round 251: palace view azimuth 90.4 deg, dist 360 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 90.4, distance: 360, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 251: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 252: palace view azimuth 90.7 deg, dist 120 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 90.7, distance: 120, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 252: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 253: palace view azimuth 91.1 deg, dist 160 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 91.1, distance: 160, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 253: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 254: palace view azimuth 91.4 deg, dist 200 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 91.4, distance: 200, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 254: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 255: palace view azimuth 91.8 deg, dist 240 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 91.8, distance: 240, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 255: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 256: palace view azimuth 92.2 deg, dist 280 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 92.2, distance: 280, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 256: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 257: palace view azimuth 92.5 deg, dist 320 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 92.5, distance: 320, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 257: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 258: palace view azimuth 92.9 deg, dist 360 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 92.9, distance: 360, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 258: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 259: palace view azimuth 93.2 deg, dist 120 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 93.2, distance: 120, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 259: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 260: palace view azimuth 93.6 deg, dist 160 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 93.6, distance: 160, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 260: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 261: palace view azimuth 94.0 deg, dist 200 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 94.0, distance: 200, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 261: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 262: palace view azimuth 94.3 deg, dist 240 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 94.3, distance: 240, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 262: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 263: palace view azimuth 94.7 deg, dist 280 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 94.7, distance: 280, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 263: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 264: palace view azimuth 95.0 deg, dist 320 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 95.0, distance: 320, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 264: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 265: palace view azimuth 95.4 deg, dist 360 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 95.4, distance: 360, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 265: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 266: palace view azimuth 95.8 deg, dist 120 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 95.8, distance: 120, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 266: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 267: palace view azimuth 96.1 deg, dist 160 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 96.1, distance: 160, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 267: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 268: palace view azimuth 96.5 deg, dist 200 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 96.5, distance: 200, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 268: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 269: palace view azimuth 96.8 deg, dist 240 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 96.8, distance: 240, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 269: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 270: palace view azimuth 97.2 deg, dist 280 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 97.2, distance: 280, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 270: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 271: palace view azimuth 97.6 deg, dist 320 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 97.6, distance: 320, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 271: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 272: palace view azimuth 97.9 deg, dist 360 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 97.9, distance: 360, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 272: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 273: palace view azimuth 98.3 deg, dist 120 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 98.3, distance: 120, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 273: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 274: palace view azimuth 98.6 deg, dist 160 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 98.6, distance: 160, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 274: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 275: palace view azimuth 99.0 deg, dist 200 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 99.0, distance: 200, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 275: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 276: palace view azimuth 99.4 deg, dist 240 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 99.4, distance: 240, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 276: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 277: palace view azimuth 99.7 deg, dist 280 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 99.7, distance: 280, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 277: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 278: palace view azimuth 100.1 deg, dist 320 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 100.1, distance: 320, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 278: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 279: palace view azimuth 100.4 deg, dist 360 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 100.4, distance: 360, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 279: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 280: palace view azimuth 100.8 deg, dist 120 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 100.8, distance: 120, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 280: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 281: palace view azimuth 101.2 deg, dist 160 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 101.2, distance: 160, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 281: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 282: palace view azimuth 101.5 deg, dist 200 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 101.5, distance: 200, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 282: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 283: palace view azimuth 101.9 deg, dist 240 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 101.9, distance: 240, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 283: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 284: palace view azimuth 102.2 deg, dist 280 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 102.2, distance: 280, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 284: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 285: palace view azimuth 102.6 deg, dist 320 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 102.6, distance: 320, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 285: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 286: palace view azimuth 103.0 deg, dist 360 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 103.0, distance: 360, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 286: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 287: palace view azimuth 103.3 deg, dist 120 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 103.3, distance: 120, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 287: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 288: palace view azimuth 103.7 deg, dist 160 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 103.7, distance: 160, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 288: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 289: palace view azimuth 104.0 deg, dist 200 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 104.0, distance: 200, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 289: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 290: palace view azimuth 104.4 deg, dist 240 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 104.4, distance: 240, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 290: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 291: palace view azimuth 104.8 deg, dist 280 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 104.8, distance: 280, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 291: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 292: palace view azimuth 105.1 deg, dist 320 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 105.1, distance: 320, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 292: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 293: palace view azimuth 105.5 deg, dist 360 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 105.5, distance: 360, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 293: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 294: palace view azimuth 105.8 deg, dist 120 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 105.8, distance: 120, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 294: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 295: palace view azimuth 106.2 deg, dist 160 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 106.2, distance: 160, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 295: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 296: palace view azimuth 106.6 deg, dist 200 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 106.6, distance: 200, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 296: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 297: palace view azimuth 106.9 deg, dist 240 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 106.9, distance: 240, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 297: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 298: palace view azimuth 107.3 deg, dist 280 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 107.3, distance: 280, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 298: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 299: palace view azimuth 107.6 deg, dist 320 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 107.6, distance: 320, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 299: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 300: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 300: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});


test('FPS round 301: palace view azimuth 108.4 deg, dist 120 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 108.4, distance: 120, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 301: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 302: palace view azimuth 108.7 deg, dist 160 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 108.7, distance: 160, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 302: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 303: palace view azimuth 109.1 deg, dist 200 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 109.1, distance: 200, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 303: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 304: palace view azimuth 109.4 deg, dist 240 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 109.4, distance: 240, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 304: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 305: palace view azimuth 109.8 deg, dist 280 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 109.8, distance: 280, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 305: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 306: palace view azimuth 110.2 deg, dist 320 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 110.2, distance: 320, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 306: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 307: palace view azimuth 110.5 deg, dist 360 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 110.5, distance: 360, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 307: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 308: palace view azimuth 110.9 deg, dist 120 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 110.9, distance: 120, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 308: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 309: palace view azimuth 111.2 deg, dist 160 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 111.2, distance: 160, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 309: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 310: palace view azimuth 111.6 deg, dist 200 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 111.6, distance: 200, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 310: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 311: palace view azimuth 112.0 deg, dist 240 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 112.0, distance: 240, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 311: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 312: palace view azimuth 112.3 deg, dist 280 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 112.3, distance: 280, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 312: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 313: palace view azimuth 112.7 deg, dist 320 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 112.7, distance: 320, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 313: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 314: palace view azimuth 113.0 deg, dist 360 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 113.0, distance: 360, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 314: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 315: palace view azimuth 113.4 deg, dist 120 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 113.4, distance: 120, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 315: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 316: palace view azimuth 113.8 deg, dist 160 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 113.8, distance: 160, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 316: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 317: palace view azimuth 114.1 deg, dist 200 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 114.1, distance: 200, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 317: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 318: palace view azimuth 114.5 deg, dist 240 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 114.5, distance: 240, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 318: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 319: palace view azimuth 114.8 deg, dist 280 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 114.8, distance: 280, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 319: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 320: palace view azimuth 115.2 deg, dist 320 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 115.2, distance: 320, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 320: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 321: palace view azimuth 115.6 deg, dist 360 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 115.6, distance: 360, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 321: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 322: palace view azimuth 115.9 deg, dist 120 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 115.9, distance: 120, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 322: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 323: palace view azimuth 116.3 deg, dist 160 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 116.3, distance: 160, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 323: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 324: palace view azimuth 116.6 deg, dist 200 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 116.6, distance: 200, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 324: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 325: palace view azimuth 117.0 deg, dist 240 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 117.0, distance: 240, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 325: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 326: palace view azimuth 117.4 deg, dist 280 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 117.4, distance: 280, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 326: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 327: palace view azimuth 117.7 deg, dist 320 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 117.7, distance: 320, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 327: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 328: palace view azimuth 118.1 deg, dist 360 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 118.1, distance: 360, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 328: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 329: palace view azimuth 118.4 deg, dist 120 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 118.4, distance: 120, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 329: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 330: palace view azimuth 118.8 deg, dist 160 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 118.8, distance: 160, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 330: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 331: palace view azimuth 119.2 deg, dist 200 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 119.2, distance: 200, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 331: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 332: palace view azimuth 119.5 deg, dist 240 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 119.5, distance: 240, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 332: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 333: palace view azimuth 119.9 deg, dist 280 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 119.9, distance: 280, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 333: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 334: palace view azimuth 120.2 deg, dist 320 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 120.2, distance: 320, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 334: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 335: palace view azimuth 120.6 deg, dist 360 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 120.6, distance: 360, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 335: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 336: palace view azimuth 121.0 deg, dist 120 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 121.0, distance: 120, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 336: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 337: palace view azimuth 121.3 deg, dist 160 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 121.3, distance: 160, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 337: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 338: palace view azimuth 121.7 deg, dist 200 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 121.7, distance: 200, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 338: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 339: palace view azimuth 122.0 deg, dist 240 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 122.0, distance: 240, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 339: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 340: palace view azimuth 122.4 deg, dist 280 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 122.4, distance: 280, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 340: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 341: palace view azimuth 122.8 deg, dist 320 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 122.8, distance: 320, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 341: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 342: palace view azimuth 123.1 deg, dist 360 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 123.1, distance: 360, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 342: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 343: palace view azimuth 123.5 deg, dist 120 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 123.5, distance: 120, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 343: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 344: palace view azimuth 123.8 deg, dist 160 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 123.8, distance: 160, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 344: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 345: palace view azimuth 124.2 deg, dist 200 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 124.2, distance: 200, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 345: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 346: palace view azimuth 124.6 deg, dist 240 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 124.6, distance: 240, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 346: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 347: palace view azimuth 124.9 deg, dist 280 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 124.9, distance: 280, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 347: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 348: palace view azimuth 125.3 deg, dist 320 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 125.3, distance: 320, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 348: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 349: palace view azimuth 125.6 deg, dist 360 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 125.6, distance: 360, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 349: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 350: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 350: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 350: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 350: too many shadow casters ${f.casters}`);
});


test('FPS round 351: palace view azimuth 126.4 deg, dist 160 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 126.4, distance: 160, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 351: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 352: palace view azimuth 126.7 deg, dist 200 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 126.7, distance: 200, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 352: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 353: palace view azimuth 127.1 deg, dist 240 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 127.1, distance: 240, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 353: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 354: palace view azimuth 127.4 deg, dist 280 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 127.4, distance: 280, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 354: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 355: palace view azimuth 127.8 deg, dist 320 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 127.8, distance: 320, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 355: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 356: palace view azimuth 128.2 deg, dist 360 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 128.2, distance: 360, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 356: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 357: palace view azimuth 128.5 deg, dist 120 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 128.5, distance: 120, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 357: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 358: palace view azimuth 128.9 deg, dist 160 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 128.9, distance: 160, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 358: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 359: palace view azimuth 129.2 deg, dist 200 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 129.2, distance: 200, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 359: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 360: palace view azimuth 129.6 deg, dist 240 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 129.6, distance: 240, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 360: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 361: palace view azimuth 130.0 deg, dist 280 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 130.0, distance: 280, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 361: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 362: palace view azimuth 130.3 deg, dist 320 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 130.3, distance: 320, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 362: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 363: palace view azimuth 130.7 deg, dist 360 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 130.7, distance: 360, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 363: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 364: palace view azimuth 131.0 deg, dist 120 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 131.0, distance: 120, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 364: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 365: palace view azimuth 131.4 deg, dist 160 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 131.4, distance: 160, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 365: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 366: palace view azimuth 131.8 deg, dist 200 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 131.8, distance: 200, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 366: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 367: palace view azimuth 132.1 deg, dist 240 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 132.1, distance: 240, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 367: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 368: palace view azimuth 132.5 deg, dist 280 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 132.5, distance: 280, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 368: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 369: palace view azimuth 132.8 deg, dist 320 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 132.8, distance: 320, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 369: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 370: palace view azimuth 133.2 deg, dist 360 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 133.2, distance: 360, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 370: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 371: palace view azimuth 133.6 deg, dist 120 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 133.6, distance: 120, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 371: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 372: palace view azimuth 133.9 deg, dist 160 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 133.9, distance: 160, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 372: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 373: palace view azimuth 134.3 deg, dist 200 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 134.3, distance: 200, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 373: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 374: palace view azimuth 134.6 deg, dist 240 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 134.6, distance: 240, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 374: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 375: palace view azimuth 135.0 deg, dist 280 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 135.0, distance: 280, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 375: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 376: palace view azimuth 135.4 deg, dist 320 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 135.4, distance: 320, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 376: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 377: palace view azimuth 135.7 deg, dist 360 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 135.7, distance: 360, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 377: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 378: palace view azimuth 136.1 deg, dist 120 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 136.1, distance: 120, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 378: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 379: palace view azimuth 136.4 deg, dist 160 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 136.4, distance: 160, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 379: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 380: palace view azimuth 136.8 deg, dist 200 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 136.8, distance: 200, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 380: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 381: palace view azimuth 137.2 deg, dist 240 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 137.2, distance: 240, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 381: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 382: palace view azimuth 137.5 deg, dist 280 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 137.5, distance: 280, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 382: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 383: palace view azimuth 137.9 deg, dist 320 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 137.9, distance: 320, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 383: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 384: palace view azimuth 138.2 deg, dist 360 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 138.2, distance: 360, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 384: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 385: palace view azimuth 138.6 deg, dist 120 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 138.6, distance: 120, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 385: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 386: palace view azimuth 139.0 deg, dist 160 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 139.0, distance: 160, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 386: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 387: palace view azimuth 139.3 deg, dist 200 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 139.3, distance: 200, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 387: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 388: palace view azimuth 139.7 deg, dist 240 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 139.7, distance: 240, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 388: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 389: palace view azimuth 140.0 deg, dist 280 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 140.0, distance: 280, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 389: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 390: palace view azimuth 140.4 deg, dist 320 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 140.4, distance: 320, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 390: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 391: palace view azimuth 140.8 deg, dist 360 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 140.8, distance: 360, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 391: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 392: palace view azimuth 141.1 deg, dist 120 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 141.1, distance: 120, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 392: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 393: palace view azimuth 141.5 deg, dist 160 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 141.5, distance: 160, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 393: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 394: palace view azimuth 141.8 deg, dist 200 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 141.8, distance: 200, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 394: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 395: palace view azimuth 142.2 deg, dist 240 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 142.2, distance: 240, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 395: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 396: palace view azimuth 142.6 deg, dist 280 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 142.6, distance: 280, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 396: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 397: palace view azimuth 142.9 deg, dist 320 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 142.9, distance: 320, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 397: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 398: palace view azimuth 143.3 deg, dist 360 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 143.3, distance: 360, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 398: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 399: palace view azimuth 143.6 deg, dist 120 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 143.6, distance: 120, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 399: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 400: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 400: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});


test('FPS round 401: palace view azimuth 144.4 deg, dist 200 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 144.4, distance: 200, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 401: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 402: palace view azimuth 144.7 deg, dist 240 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 144.7, distance: 240, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 402: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 403: palace view azimuth 145.1 deg, dist 280 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 145.1, distance: 280, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 403: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 404: palace view azimuth 145.4 deg, dist 320 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 145.4, distance: 320, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 404: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 405: palace view azimuth 145.8 deg, dist 360 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 145.8, distance: 360, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 405: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 406: palace view azimuth 146.2 deg, dist 120 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 146.2, distance: 120, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 406: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 407: palace view azimuth 146.5 deg, dist 160 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 146.5, distance: 160, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 407: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 408: palace view azimuth 146.9 deg, dist 200 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 146.9, distance: 200, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 408: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 409: palace view azimuth 147.2 deg, dist 240 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 147.2, distance: 240, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 409: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 410: palace view azimuth 147.6 deg, dist 280 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 147.6, distance: 280, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 410: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 411: palace view azimuth 148.0 deg, dist 320 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 148.0, distance: 320, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 411: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 412: palace view azimuth 148.3 deg, dist 360 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 148.3, distance: 360, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 412: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 413: palace view azimuth 148.7 deg, dist 120 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 148.7, distance: 120, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 413: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 414: palace view azimuth 149.0 deg, dist 160 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 149.0, distance: 160, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 414: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 415: palace view azimuth 149.4 deg, dist 200 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 149.4, distance: 200, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 415: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 416: palace view azimuth 149.8 deg, dist 240 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 149.8, distance: 240, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 416: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 417: palace view azimuth 150.1 deg, dist 280 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 150.1, distance: 280, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 417: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 418: palace view azimuth 150.5 deg, dist 320 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 150.5, distance: 320, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 418: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 419: palace view azimuth 150.8 deg, dist 360 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 150.8, distance: 360, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 419: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 420: palace view azimuth 151.2 deg, dist 120 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 151.2, distance: 120, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 420: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 421: palace view azimuth 151.6 deg, dist 160 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 151.6, distance: 160, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 421: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 422: palace view azimuth 151.9 deg, dist 200 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 151.9, distance: 200, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 422: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 423: palace view azimuth 152.3 deg, dist 240 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 152.3, distance: 240, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 423: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 424: palace view azimuth 152.6 deg, dist 280 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 152.6, distance: 280, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 424: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 425: palace view azimuth 153.0 deg, dist 320 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 153.0, distance: 320, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 425: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 426: palace view azimuth 153.4 deg, dist 360 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 153.4, distance: 360, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 426: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 427: palace view azimuth 153.7 deg, dist 120 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 153.7, distance: 120, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 427: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 428: palace view azimuth 154.1 deg, dist 160 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 154.1, distance: 160, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 428: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 429: palace view azimuth 154.4 deg, dist 200 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 154.4, distance: 200, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 429: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 430: palace view azimuth 154.8 deg, dist 240 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 154.8, distance: 240, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 430: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 431: palace view azimuth 155.2 deg, dist 280 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 155.2, distance: 280, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 431: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 432: palace view azimuth 155.5 deg, dist 320 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 155.5, distance: 320, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 432: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 433: palace view azimuth 155.9 deg, dist 360 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 155.9, distance: 360, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 433: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 434: palace view azimuth 156.2 deg, dist 120 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 156.2, distance: 120, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 434: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 435: palace view azimuth 156.6 deg, dist 160 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 156.6, distance: 160, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 435: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 436: palace view azimuth 157.0 deg, dist 200 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 157.0, distance: 200, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 436: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 437: palace view azimuth 157.3 deg, dist 240 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 157.3, distance: 240, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 437: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 438: palace view azimuth 157.7 deg, dist 280 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 157.7, distance: 280, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 438: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 439: palace view azimuth 158.0 deg, dist 320 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 158.0, distance: 320, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 439: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 440: palace view azimuth 158.4 deg, dist 360 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 158.4, distance: 360, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 440: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 441: palace view azimuth 158.8 deg, dist 120 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 158.8, distance: 120, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 441: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 442: palace view azimuth 159.1 deg, dist 160 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 159.1, distance: 160, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 442: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 443: palace view azimuth 159.5 deg, dist 200 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 159.5, distance: 200, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 443: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 444: palace view azimuth 159.8 deg, dist 240 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 159.8, distance: 240, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 444: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 445: palace view azimuth 160.2 deg, dist 280 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 160.2, distance: 280, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 445: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 446: palace view azimuth 160.6 deg, dist 320 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 160.6, distance: 320, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 446: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 447: palace view azimuth 160.9 deg, dist 360 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 160.9, distance: 360, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 447: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 448: palace view azimuth 161.3 deg, dist 120 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 161.3, distance: 120, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 448: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 449: palace view azimuth 161.6 deg, dist 160 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 161.6, distance: 160, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 449: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 450: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 450: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 450: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 450: too many shadow casters ${f.casters}`);
});


test('FPS round 451: palace view azimuth 162.4 deg, dist 240 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 162.4, distance: 240, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 451: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 452: palace view azimuth 162.7 deg, dist 280 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 162.7, distance: 280, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 452: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 453: palace view azimuth 163.1 deg, dist 320 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 163.1, distance: 320, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 453: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 454: palace view azimuth 163.4 deg, dist 360 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 163.4, distance: 360, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 454: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 455: palace view azimuth 163.8 deg, dist 120 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 163.8, distance: 120, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 455: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 456: palace view azimuth 164.2 deg, dist 160 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 164.2, distance: 160, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 456: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 457: palace view azimuth 164.5 deg, dist 200 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 164.5, distance: 200, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 457: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 458: palace view azimuth 164.9 deg, dist 240 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 164.9, distance: 240, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 458: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 459: palace view azimuth 165.2 deg, dist 280 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 165.2, distance: 280, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 459: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 460: palace view azimuth 165.6 deg, dist 320 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 165.6, distance: 320, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 460: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 461: palace view azimuth 166.0 deg, dist 360 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 166.0, distance: 360, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 461: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 462: palace view azimuth 166.3 deg, dist 120 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 166.3, distance: 120, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 462: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 463: palace view azimuth 166.7 deg, dist 160 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 166.7, distance: 160, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 463: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 464: palace view azimuth 167.0 deg, dist 200 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 167.0, distance: 200, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 464: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 465: palace view azimuth 167.4 deg, dist 240 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 167.4, distance: 240, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 465: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 466: palace view azimuth 167.8 deg, dist 280 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 167.8, distance: 280, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 466: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 467: palace view azimuth 168.1 deg, dist 320 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 168.1, distance: 320, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 467: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 468: palace view azimuth 168.5 deg, dist 360 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 168.5, distance: 360, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 468: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 469: palace view azimuth 168.8 deg, dist 120 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 168.8, distance: 120, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 469: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 470: palace view azimuth 169.2 deg, dist 160 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 169.2, distance: 160, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 470: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 471: palace view azimuth 169.6 deg, dist 200 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 169.6, distance: 200, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 471: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 472: palace view azimuth 169.9 deg, dist 240 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 169.9, distance: 240, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 472: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 473: palace view azimuth 170.3 deg, dist 280 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 170.3, distance: 280, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 473: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 474: palace view azimuth 170.6 deg, dist 320 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 170.6, distance: 320, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 474: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 475: palace view azimuth 171.0 deg, dist 360 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 171.0, distance: 360, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 475: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 476: palace view azimuth 171.4 deg, dist 120 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 171.4, distance: 120, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 476: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 477: palace view azimuth 171.7 deg, dist 160 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 171.7, distance: 160, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 477: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 478: palace view azimuth 172.1 deg, dist 200 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 172.1, distance: 200, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 478: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 479: palace view azimuth 172.4 deg, dist 240 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 172.4, distance: 240, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 479: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 480: palace view azimuth 172.8 deg, dist 280 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 172.8, distance: 280, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 480: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 481: palace view azimuth 173.2 deg, dist 320 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 173.2, distance: 320, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 481: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 482: palace view azimuth 173.5 deg, dist 360 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 173.5, distance: 360, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 482: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 483: palace view azimuth 173.9 deg, dist 120 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 173.9, distance: 120, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 483: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 484: palace view azimuth 174.2 deg, dist 160 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 174.2, distance: 160, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 484: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 485: palace view azimuth 174.6 deg, dist 200 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 174.6, distance: 200, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 485: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 486: palace view azimuth 175.0 deg, dist 240 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 175.0, distance: 240, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 486: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 487: palace view azimuth 175.3 deg, dist 280 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 175.3, distance: 280, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 487: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 488: palace view azimuth 175.7 deg, dist 320 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 175.7, distance: 320, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 488: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 489: palace view azimuth 176.0 deg, dist 360 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 176.0, distance: 360, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 489: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 490: palace view azimuth 176.4 deg, dist 120 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 176.4, distance: 120, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 490: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 491: palace view azimuth 176.8 deg, dist 160 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 176.8, distance: 160, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 491: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 492: palace view azimuth 177.1 deg, dist 200 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 177.1, distance: 200, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 492: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 493: palace view azimuth 177.5 deg, dist 240 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 177.5, distance: 240, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 493: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 494: palace view azimuth 177.8 deg, dist 280 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 177.8, distance: 280, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 494: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 495: palace view azimuth 178.2 deg, dist 320 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 178.2, distance: 320, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 495: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 496: palace view azimuth 178.6 deg, dist 360 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 178.6, distance: 360, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 496: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 497: palace view azimuth 178.9 deg, dist 120 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 178.9, distance: 120, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 497: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 498: palace view azimuth 179.3 deg, dist 160 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 179.3, distance: 160, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 498: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 499: palace view azimuth 179.6 deg, dist 200 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 179.6, distance: 200, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 499: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 500: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 500: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});


test('FPS round 501: palace view azimuth 180.4 deg, dist 280 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 180.4, distance: 280, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 501: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 502: palace view azimuth 180.7 deg, dist 320 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 180.7, distance: 320, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 502: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 503: palace view azimuth 181.1 deg, dist 360 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 181.1, distance: 360, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 503: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 504: palace view azimuth 181.4 deg, dist 120 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 181.4, distance: 120, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 504: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 505: palace view azimuth 181.8 deg, dist 160 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 181.8, distance: 160, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 505: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 506: palace view azimuth 182.2 deg, dist 200 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 182.2, distance: 200, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 506: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 507: palace view azimuth 182.5 deg, dist 240 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 182.5, distance: 240, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 507: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 508: palace view azimuth 182.9 deg, dist 280 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 182.9, distance: 280, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 508: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 509: palace view azimuth 183.2 deg, dist 320 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 183.2, distance: 320, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 509: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 510: palace view azimuth 183.6 deg, dist 360 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 183.6, distance: 360, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 510: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 511: palace view azimuth 184.0 deg, dist 120 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 184.0, distance: 120, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 511: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 512: palace view azimuth 184.3 deg, dist 160 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 184.3, distance: 160, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 512: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 513: palace view azimuth 184.7 deg, dist 200 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 184.7, distance: 200, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 513: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 514: palace view azimuth 185.0 deg, dist 240 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 185.0, distance: 240, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 514: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 515: palace view azimuth 185.4 deg, dist 280 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 185.4, distance: 280, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 515: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 516: palace view azimuth 185.8 deg, dist 320 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 185.8, distance: 320, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 516: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 517: palace view azimuth 186.1 deg, dist 360 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 186.1, distance: 360, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 517: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 518: palace view azimuth 186.5 deg, dist 120 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 186.5, distance: 120, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 518: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 519: palace view azimuth 186.8 deg, dist 160 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 186.8, distance: 160, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 519: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 520: palace view azimuth 187.2 deg, dist 200 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 187.2, distance: 200, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 520: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 521: palace view azimuth 187.6 deg, dist 240 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 187.6, distance: 240, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 521: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 522: palace view azimuth 187.9 deg, dist 280 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 187.9, distance: 280, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 522: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 523: palace view azimuth 188.3 deg, dist 320 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 188.3, distance: 320, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 523: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 524: palace view azimuth 188.6 deg, dist 360 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 188.6, distance: 360, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 524: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 525: palace view azimuth 189.0 deg, dist 120 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 189.0, distance: 120, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 525: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 526: palace view azimuth 189.4 deg, dist 160 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 189.4, distance: 160, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 526: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 527: palace view azimuth 189.7 deg, dist 200 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 189.7, distance: 200, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 527: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 528: palace view azimuth 190.1 deg, dist 240 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 190.1, distance: 240, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 528: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 529: palace view azimuth 190.4 deg, dist 280 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 190.4, distance: 280, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 529: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 530: palace view azimuth 190.8 deg, dist 320 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 190.8, distance: 320, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 530: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 531: palace view azimuth 191.2 deg, dist 360 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 191.2, distance: 360, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 531: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 532: palace view azimuth 191.5 deg, dist 120 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 191.5, distance: 120, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 532: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 533: palace view azimuth 191.9 deg, dist 160 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 191.9, distance: 160, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 533: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 534: palace view azimuth 192.2 deg, dist 200 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 192.2, distance: 200, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 534: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 535: palace view azimuth 192.6 deg, dist 240 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 192.6, distance: 240, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 535: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 536: palace view azimuth 193.0 deg, dist 280 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 193.0, distance: 280, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 536: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 537: palace view azimuth 193.3 deg, dist 320 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 193.3, distance: 320, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 537: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 538: palace view azimuth 193.7 deg, dist 360 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 193.7, distance: 360, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 538: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 539: palace view azimuth 194.0 deg, dist 120 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 194.0, distance: 120, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 539: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 540: palace view azimuth 194.4 deg, dist 160 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 194.4, distance: 160, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 540: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 541: palace view azimuth 194.8 deg, dist 200 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 194.8, distance: 200, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 541: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 542: palace view azimuth 195.1 deg, dist 240 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 195.1, distance: 240, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 542: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 543: palace view azimuth 195.5 deg, dist 280 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 195.5, distance: 280, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 543: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 544: palace view azimuth 195.8 deg, dist 320 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 195.8, distance: 320, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 544: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 545: palace view azimuth 196.2 deg, dist 360 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 196.2, distance: 360, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 545: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 546: palace view azimuth 196.6 deg, dist 120 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 196.6, distance: 120, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 546: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 547: palace view azimuth 196.9 deg, dist 160 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 196.9, distance: 160, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 547: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 548: palace view azimuth 197.3 deg, dist 200 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 197.3, distance: 200, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 548: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 549: palace view azimuth 197.6 deg, dist 240 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 197.6, distance: 240, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 549: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 550: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 550: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 550: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 550: too many shadow casters ${f.casters}`);
});


test('FPS round 551: palace view azimuth 198.4 deg, dist 320 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 198.4, distance: 320, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 551: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 552: palace view azimuth 198.7 deg, dist 360 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 198.7, distance: 360, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 552: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 553: palace view azimuth 199.1 deg, dist 120 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 199.1, distance: 120, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 553: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 554: palace view azimuth 199.4 deg, dist 160 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 199.4, distance: 160, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 554: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 555: palace view azimuth 199.8 deg, dist 200 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 199.8, distance: 200, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 555: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 556: palace view azimuth 200.2 deg, dist 240 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 200.2, distance: 240, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 556: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 557: palace view azimuth 200.5 deg, dist 280 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 200.5, distance: 280, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 557: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 558: palace view azimuth 200.9 deg, dist 320 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 200.9, distance: 320, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 558: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 559: palace view azimuth 201.2 deg, dist 360 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 201.2, distance: 360, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 559: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 560: palace view azimuth 201.6 deg, dist 120 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 201.6, distance: 120, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 560: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 561: palace view azimuth 202.0 deg, dist 160 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 202.0, distance: 160, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 561: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 562: palace view azimuth 202.3 deg, dist 200 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 202.3, distance: 200, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 562: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 563: palace view azimuth 202.7 deg, dist 240 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 202.7, distance: 240, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 563: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 564: palace view azimuth 203.0 deg, dist 280 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 203.0, distance: 280, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 564: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 565: palace view azimuth 203.4 deg, dist 320 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 203.4, distance: 320, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 565: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 566: palace view azimuth 203.8 deg, dist 360 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 203.8, distance: 360, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 566: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 567: palace view azimuth 204.1 deg, dist 120 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 204.1, distance: 120, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 567: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 568: palace view azimuth 204.5 deg, dist 160 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 204.5, distance: 160, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 568: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 569: palace view azimuth 204.8 deg, dist 200 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 204.8, distance: 200, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 569: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 570: palace view azimuth 205.2 deg, dist 240 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 205.2, distance: 240, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 570: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 571: palace view azimuth 205.6 deg, dist 280 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 205.6, distance: 280, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 571: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 572: palace view azimuth 205.9 deg, dist 320 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 205.9, distance: 320, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 572: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 573: palace view azimuth 206.3 deg, dist 360 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 206.3, distance: 360, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 573: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 574: palace view azimuth 206.6 deg, dist 120 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 206.6, distance: 120, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 574: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 575: palace view azimuth 207.0 deg, dist 160 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 207.0, distance: 160, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 575: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 576: palace view azimuth 207.4 deg, dist 200 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 207.4, distance: 200, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 576: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 577: palace view azimuth 207.7 deg, dist 240 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 207.7, distance: 240, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 577: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 578: palace view azimuth 208.1 deg, dist 280 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 208.1, distance: 280, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 578: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 579: palace view azimuth 208.4 deg, dist 320 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 208.4, distance: 320, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 579: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 580: palace view azimuth 208.8 deg, dist 360 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 208.8, distance: 360, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 580: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 581: palace view azimuth 209.2 deg, dist 120 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 209.2, distance: 120, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 581: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 582: palace view azimuth 209.5 deg, dist 160 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 209.5, distance: 160, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 582: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 583: palace view azimuth 209.9 deg, dist 200 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 209.9, distance: 200, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 583: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 584: palace view azimuth 210.2 deg, dist 240 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 210.2, distance: 240, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 584: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 585: palace view azimuth 210.6 deg, dist 280 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 210.6, distance: 280, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 585: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 586: palace view azimuth 211.0 deg, dist 320 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 211.0, distance: 320, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 586: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 587: palace view azimuth 211.3 deg, dist 360 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 211.3, distance: 360, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 587: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 588: palace view azimuth 211.7 deg, dist 120 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 211.7, distance: 120, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 588: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 589: palace view azimuth 212.0 deg, dist 160 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 212.0, distance: 160, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 589: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 590: palace view azimuth 212.4 deg, dist 200 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 212.4, distance: 200, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 590: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 591: palace view azimuth 212.8 deg, dist 240 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 212.8, distance: 240, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 591: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 592: palace view azimuth 213.1 deg, dist 280 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 213.1, distance: 280, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 592: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 593: palace view azimuth 213.5 deg, dist 320 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 213.5, distance: 320, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 593: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 594: palace view azimuth 213.8 deg, dist 360 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 213.8, distance: 360, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 594: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 595: palace view azimuth 214.2 deg, dist 120 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 214.2, distance: 120, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 595: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 596: palace view azimuth 214.6 deg, dist 160 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 214.6, distance: 160, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 596: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 597: palace view azimuth 214.9 deg, dist 200 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 214.9, distance: 200, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 597: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 598: palace view azimuth 215.3 deg, dist 240 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 215.3, distance: 240, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 598: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 599: palace view azimuth 215.6 deg, dist 280 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 215.6, distance: 280, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 599: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 600: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 600: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});


test('FPS round 601: palace view azimuth 216.4 deg, dist 360 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 216.4, distance: 360, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 601: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 602: palace view azimuth 216.7 deg, dist 120 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 216.7, distance: 120, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 602: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 603: palace view azimuth 217.1 deg, dist 160 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 217.1, distance: 160, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 603: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 604: palace view azimuth 217.4 deg, dist 200 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 217.4, distance: 200, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 604: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 605: palace view azimuth 217.8 deg, dist 240 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 217.8, distance: 240, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 605: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 606: palace view azimuth 218.2 deg, dist 280 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 218.2, distance: 280, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 606: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 607: palace view azimuth 218.5 deg, dist 320 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 218.5, distance: 320, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 607: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 608: palace view azimuth 218.9 deg, dist 360 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 218.9, distance: 360, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 608: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 609: palace view azimuth 219.2 deg, dist 120 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 219.2, distance: 120, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 609: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 610: palace view azimuth 219.6 deg, dist 160 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 219.6, distance: 160, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 610: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 611: palace view azimuth 220.0 deg, dist 200 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 220.0, distance: 200, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 611: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 612: palace view azimuth 220.3 deg, dist 240 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 220.3, distance: 240, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 612: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 613: palace view azimuth 220.7 deg, dist 280 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 220.7, distance: 280, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 613: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 614: palace view azimuth 221.0 deg, dist 320 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 221.0, distance: 320, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 614: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 615: palace view azimuth 221.4 deg, dist 360 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 221.4, distance: 360, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 615: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 616: palace view azimuth 221.8 deg, dist 120 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 221.8, distance: 120, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 616: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 617: palace view azimuth 222.1 deg, dist 160 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 222.1, distance: 160, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 617: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 618: palace view azimuth 222.5 deg, dist 200 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 222.5, distance: 200, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 618: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 619: palace view azimuth 222.8 deg, dist 240 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 222.8, distance: 240, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 619: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 620: palace view azimuth 223.2 deg, dist 280 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 223.2, distance: 280, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 620: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 621: palace view azimuth 223.6 deg, dist 320 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 223.6, distance: 320, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 621: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 622: palace view azimuth 223.9 deg, dist 360 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 223.9, distance: 360, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 622: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 623: palace view azimuth 224.3 deg, dist 120 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 224.3, distance: 120, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 623: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 624: palace view azimuth 224.6 deg, dist 160 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 224.6, distance: 160, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 624: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 625: palace view azimuth 225.0 deg, dist 200 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 225.0, distance: 200, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 625: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 626: palace view azimuth 225.4 deg, dist 240 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 225.4, distance: 240, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 626: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 627: palace view azimuth 225.7 deg, dist 280 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 225.7, distance: 280, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 627: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 628: palace view azimuth 226.1 deg, dist 320 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 226.1, distance: 320, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 628: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 629: palace view azimuth 226.4 deg, dist 360 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 226.4, distance: 360, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 629: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 630: palace view azimuth 226.8 deg, dist 120 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 226.8, distance: 120, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 630: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 631: palace view azimuth 227.2 deg, dist 160 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 227.2, distance: 160, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 631: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 632: palace view azimuth 227.5 deg, dist 200 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 227.5, distance: 200, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 632: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 633: palace view azimuth 227.9 deg, dist 240 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 227.9, distance: 240, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 633: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 634: palace view azimuth 228.2 deg, dist 280 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 228.2, distance: 280, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 634: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 635: palace view azimuth 228.6 deg, dist 320 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 228.6, distance: 320, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 635: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 636: palace view azimuth 229.0 deg, dist 360 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 229.0, distance: 360, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 636: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 637: palace view azimuth 229.3 deg, dist 120 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 229.3, distance: 120, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 637: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 638: palace view azimuth 229.7 deg, dist 160 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 229.7, distance: 160, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 638: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 639: palace view azimuth 230.0 deg, dist 200 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 230.0, distance: 200, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 639: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 640: palace view azimuth 230.4 deg, dist 240 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 230.4, distance: 240, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 640: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 641: palace view azimuth 230.8 deg, dist 280 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 230.8, distance: 280, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 641: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 642: palace view azimuth 231.1 deg, dist 320 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 231.1, distance: 320, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 642: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 643: palace view azimuth 231.5 deg, dist 360 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 231.5, distance: 360, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 643: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 644: palace view azimuth 231.8 deg, dist 120 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 231.8, distance: 120, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 644: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 645: palace view azimuth 232.2 deg, dist 160 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 232.2, distance: 160, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 645: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 646: palace view azimuth 232.6 deg, dist 200 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 232.6, distance: 200, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 646: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 647: palace view azimuth 232.9 deg, dist 240 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 232.9, distance: 240, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 647: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 648: palace view azimuth 233.3 deg, dist 280 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 233.3, distance: 280, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 648: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 649: palace view azimuth 233.6 deg, dist 320 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 233.6, distance: 320, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 649: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 650: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 650: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 650: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 650: too many shadow casters ${f.casters}`);
});


test('FPS round 651: palace view azimuth 234.4 deg, dist 120 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 234.4, distance: 120, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 651: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 652: palace view azimuth 234.7 deg, dist 160 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 234.7, distance: 160, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 652: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 653: palace view azimuth 235.1 deg, dist 200 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 235.1, distance: 200, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 653: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 654: palace view azimuth 235.4 deg, dist 240 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 235.4, distance: 240, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 654: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 655: palace view azimuth 235.8 deg, dist 280 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 235.8, distance: 280, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 655: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 656: palace view azimuth 236.2 deg, dist 320 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 236.2, distance: 320, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 656: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 657: palace view azimuth 236.5 deg, dist 360 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 236.5, distance: 360, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 657: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 658: palace view azimuth 236.9 deg, dist 120 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 236.9, distance: 120, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 658: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 659: palace view azimuth 237.2 deg, dist 160 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 237.2, distance: 160, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 659: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 660: palace view azimuth 237.6 deg, dist 200 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 237.6, distance: 200, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 660: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 661: palace view azimuth 238.0 deg, dist 240 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 238.0, distance: 240, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 661: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 662: palace view azimuth 238.3 deg, dist 280 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 238.3, distance: 280, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 662: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 663: palace view azimuth 238.7 deg, dist 320 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 238.7, distance: 320, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 663: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 664: palace view azimuth 239.0 deg, dist 360 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 239.0, distance: 360, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 664: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 665: palace view azimuth 239.4 deg, dist 120 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 239.4, distance: 120, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 665: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 666: palace view azimuth 239.8 deg, dist 160 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 239.8, distance: 160, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 666: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 667: palace view azimuth 240.1 deg, dist 200 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 240.1, distance: 200, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 667: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 668: palace view azimuth 240.5 deg, dist 240 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 240.5, distance: 240, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 668: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 669: palace view azimuth 240.8 deg, dist 280 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 240.8, distance: 280, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 669: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 670: palace view azimuth 241.2 deg, dist 320 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 241.2, distance: 320, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 670: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 671: palace view azimuth 241.6 deg, dist 360 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 241.6, distance: 360, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 671: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 672: palace view azimuth 241.9 deg, dist 120 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 241.9, distance: 120, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 672: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 673: palace view azimuth 242.3 deg, dist 160 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 242.3, distance: 160, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 673: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 674: palace view azimuth 242.6 deg, dist 200 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 242.6, distance: 200, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 674: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 675: palace view azimuth 243.0 deg, dist 240 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 243.0, distance: 240, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 675: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 676: palace view azimuth 243.4 deg, dist 280 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 243.4, distance: 280, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 676: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 677: palace view azimuth 243.7 deg, dist 320 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 243.7, distance: 320, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 677: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 678: palace view azimuth 244.1 deg, dist 360 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 244.1, distance: 360, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 678: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 679: palace view azimuth 244.4 deg, dist 120 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 244.4, distance: 120, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 679: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 680: palace view azimuth 244.8 deg, dist 160 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 244.8, distance: 160, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 680: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 681: palace view azimuth 245.2 deg, dist 200 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 245.2, distance: 200, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 681: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 682: palace view azimuth 245.5 deg, dist 240 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 245.5, distance: 240, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 682: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 683: palace view azimuth 245.9 deg, dist 280 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 245.9, distance: 280, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 683: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 684: palace view azimuth 246.2 deg, dist 320 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 246.2, distance: 320, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 684: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 685: palace view azimuth 246.6 deg, dist 360 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 246.6, distance: 360, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 685: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 686: palace view azimuth 247.0 deg, dist 120 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 247.0, distance: 120, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 686: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 687: palace view azimuth 247.3 deg, dist 160 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 247.3, distance: 160, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 687: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 688: palace view azimuth 247.7 deg, dist 200 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 247.7, distance: 200, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 688: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 689: palace view azimuth 248.0 deg, dist 240 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 248.0, distance: 240, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 689: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 690: palace view azimuth 248.4 deg, dist 280 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 248.4, distance: 280, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 690: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 691: palace view azimuth 248.8 deg, dist 320 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 248.8, distance: 320, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 691: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 692: palace view azimuth 249.1 deg, dist 360 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 249.1, distance: 360, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 692: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 693: palace view azimuth 249.5 deg, dist 120 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 249.5, distance: 120, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 693: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 694: palace view azimuth 249.8 deg, dist 160 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 249.8, distance: 160, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 694: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 695: palace view azimuth 250.2 deg, dist 200 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 250.2, distance: 200, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 695: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 696: palace view azimuth 250.6 deg, dist 240 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 250.6, distance: 240, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 696: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 697: palace view azimuth 250.9 deg, dist 280 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 250.9, distance: 280, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 697: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 698: palace view azimuth 251.3 deg, dist 320 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 251.3, distance: 320, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 698: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 699: palace view azimuth 251.6 deg, dist 360 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 251.6, distance: 360, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 699: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 700: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 700: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});


test('FPS round 701: palace view azimuth 252.4 deg, dist 160 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 252.4, distance: 160, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 701: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 702: palace view azimuth 252.7 deg, dist 200 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 252.7, distance: 200, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 702: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 703: palace view azimuth 253.1 deg, dist 240 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 253.1, distance: 240, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 703: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 704: palace view azimuth 253.4 deg, dist 280 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 253.4, distance: 280, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 704: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 705: palace view azimuth 253.8 deg, dist 320 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 253.8, distance: 320, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 705: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 706: palace view azimuth 254.2 deg, dist 360 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 254.2, distance: 360, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 706: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 707: palace view azimuth 254.5 deg, dist 120 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 254.5, distance: 120, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 707: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 708: palace view azimuth 254.9 deg, dist 160 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 254.9, distance: 160, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 708: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 709: palace view azimuth 255.2 deg, dist 200 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 255.2, distance: 200, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 709: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 710: palace view azimuth 255.6 deg, dist 240 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 255.6, distance: 240, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 710: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 711: palace view azimuth 256.0 deg, dist 280 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 256.0, distance: 280, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 711: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 712: palace view azimuth 256.3 deg, dist 320 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 256.3, distance: 320, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 712: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 713: palace view azimuth 256.7 deg, dist 360 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 256.7, distance: 360, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 713: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 714: palace view azimuth 257.0 deg, dist 120 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 257.0, distance: 120, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 714: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 715: palace view azimuth 257.4 deg, dist 160 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 257.4, distance: 160, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 715: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 716: palace view azimuth 257.8 deg, dist 200 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 257.8, distance: 200, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 716: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 717: palace view azimuth 258.1 deg, dist 240 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 258.1, distance: 240, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 717: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 718: palace view azimuth 258.5 deg, dist 280 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 258.5, distance: 280, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 718: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 719: palace view azimuth 258.8 deg, dist 320 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 258.8, distance: 320, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 719: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 720: palace view azimuth 259.2 deg, dist 360 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 259.2, distance: 360, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 720: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 721: palace view azimuth 259.6 deg, dist 120 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 259.6, distance: 120, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 721: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 722: palace view azimuth 259.9 deg, dist 160 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 259.9, distance: 160, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 722: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 723: palace view azimuth 260.3 deg, dist 200 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 260.3, distance: 200, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 723: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 724: palace view azimuth 260.6 deg, dist 240 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 260.6, distance: 240, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 724: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 725: palace view azimuth 261.0 deg, dist 280 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 261.0, distance: 280, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 725: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 726: palace view azimuth 261.4 deg, dist 320 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 261.4, distance: 320, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 726: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 727: palace view azimuth 261.7 deg, dist 360 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 261.7, distance: 360, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 727: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 728: palace view azimuth 262.1 deg, dist 120 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 262.1, distance: 120, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 728: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 729: palace view azimuth 262.4 deg, dist 160 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 262.4, distance: 160, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 729: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 730: palace view azimuth 262.8 deg, dist 200 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 262.8, distance: 200, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 730: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 731: palace view azimuth 263.2 deg, dist 240 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 263.2, distance: 240, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 731: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 732: palace view azimuth 263.5 deg, dist 280 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 263.5, distance: 280, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 732: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 733: palace view azimuth 263.9 deg, dist 320 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 263.9, distance: 320, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 733: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 734: palace view azimuth 264.2 deg, dist 360 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 264.2, distance: 360, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 734: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 735: palace view azimuth 264.6 deg, dist 120 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 264.6, distance: 120, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 735: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 736: palace view azimuth 265.0 deg, dist 160 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 265.0, distance: 160, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 736: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 737: palace view azimuth 265.3 deg, dist 200 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 265.3, distance: 200, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 737: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 738: palace view azimuth 265.7 deg, dist 240 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 265.7, distance: 240, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 738: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 739: palace view azimuth 266.0 deg, dist 280 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 266.0, distance: 280, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 739: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 740: palace view azimuth 266.4 deg, dist 320 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 266.4, distance: 320, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 740: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 741: palace view azimuth 266.8 deg, dist 360 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 266.8, distance: 360, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 741: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 742: palace view azimuth 267.1 deg, dist 120 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 267.1, distance: 120, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 742: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 743: palace view azimuth 267.5 deg, dist 160 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 267.5, distance: 160, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 743: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 744: palace view azimuth 267.8 deg, dist 200 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 267.8, distance: 200, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 744: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 745: palace view azimuth 268.2 deg, dist 240 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 268.2, distance: 240, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 745: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 746: palace view azimuth 268.6 deg, dist 280 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 268.6, distance: 280, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 746: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 747: palace view azimuth 268.9 deg, dist 320 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 268.9, distance: 320, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 747: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 748: palace view azimuth 269.3 deg, dist 360 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 269.3, distance: 360, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 748: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 749: palace view azimuth 269.6 deg, dist 120 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 269.6, distance: 120, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 749: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 750: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 750: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 750: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 750: too many shadow casters ${f.casters}`);
});


test('FPS round 751: palace view azimuth 270.4 deg, dist 200 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 270.4, distance: 200, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 751: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 752: palace view azimuth 270.7 deg, dist 240 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 270.7, distance: 240, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 752: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 753: palace view azimuth 271.1 deg, dist 280 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 271.1, distance: 280, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 753: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 754: palace view azimuth 271.4 deg, dist 320 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 271.4, distance: 320, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 754: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 755: palace view azimuth 271.8 deg, dist 360 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 271.8, distance: 360, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 755: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 756: palace view azimuth 272.2 deg, dist 120 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 272.2, distance: 120, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 756: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 757: palace view azimuth 272.5 deg, dist 160 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 272.5, distance: 160, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 757: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 758: palace view azimuth 272.9 deg, dist 200 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 272.9, distance: 200, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 758: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 759: palace view azimuth 273.2 deg, dist 240 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 273.2, distance: 240, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 759: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 760: palace view azimuth 273.6 deg, dist 280 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 273.6, distance: 280, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 760: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 761: palace view azimuth 274.0 deg, dist 320 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 274.0, distance: 320, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 761: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 762: palace view azimuth 274.3 deg, dist 360 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 274.3, distance: 360, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 762: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 763: palace view azimuth 274.7 deg, dist 120 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 274.7, distance: 120, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 763: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 764: palace view azimuth 275.0 deg, dist 160 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 275.0, distance: 160, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 764: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 765: palace view azimuth 275.4 deg, dist 200 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 275.4, distance: 200, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 765: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 766: palace view azimuth 275.8 deg, dist 240 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 275.8, distance: 240, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 766: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 767: palace view azimuth 276.1 deg, dist 280 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 276.1, distance: 280, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 767: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 768: palace view azimuth 276.5 deg, dist 320 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 276.5, distance: 320, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 768: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 769: palace view azimuth 276.8 deg, dist 360 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 276.8, distance: 360, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 769: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 770: palace view azimuth 277.2 deg, dist 120 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 277.2, distance: 120, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 770: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 771: palace view azimuth 277.6 deg, dist 160 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 277.6, distance: 160, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 771: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 772: palace view azimuth 277.9 deg, dist 200 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 277.9, distance: 200, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 772: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 773: palace view azimuth 278.3 deg, dist 240 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 278.3, distance: 240, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 773: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 774: palace view azimuth 278.6 deg, dist 280 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 278.6, distance: 280, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 774: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 775: palace view azimuth 279.0 deg, dist 320 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 279.0, distance: 320, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 775: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 776: palace view azimuth 279.4 deg, dist 360 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 279.4, distance: 360, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 776: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 777: palace view azimuth 279.7 deg, dist 120 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 279.7, distance: 120, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 777: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 778: palace view azimuth 280.1 deg, dist 160 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 280.1, distance: 160, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 778: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 779: palace view azimuth 280.4 deg, dist 200 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 280.4, distance: 200, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 779: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 780: palace view azimuth 280.8 deg, dist 240 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 280.8, distance: 240, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 780: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 781: palace view azimuth 281.2 deg, dist 280 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 281.2, distance: 280, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 781: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 782: palace view azimuth 281.5 deg, dist 320 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 281.5, distance: 320, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 782: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 783: palace view azimuth 281.9 deg, dist 360 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 281.9, distance: 360, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 783: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 784: palace view azimuth 282.2 deg, dist 120 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 282.2, distance: 120, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 784: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 785: palace view azimuth 282.6 deg, dist 160 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 282.6, distance: 160, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 785: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 786: palace view azimuth 283.0 deg, dist 200 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 283.0, distance: 200, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 786: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 787: palace view azimuth 283.3 deg, dist 240 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 283.3, distance: 240, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 787: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 788: palace view azimuth 283.7 deg, dist 280 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 283.7, distance: 280, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 788: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 789: palace view azimuth 284.0 deg, dist 320 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 284.0, distance: 320, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 789: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 790: palace view azimuth 284.4 deg, dist 360 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 284.4, distance: 360, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 790: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 791: palace view azimuth 284.8 deg, dist 120 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 284.8, distance: 120, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 791: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 792: palace view azimuth 285.1 deg, dist 160 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 285.1, distance: 160, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 792: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 793: palace view azimuth 285.5 deg, dist 200 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 285.5, distance: 200, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 793: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 794: palace view azimuth 285.8 deg, dist 240 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 285.8, distance: 240, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 794: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 795: palace view azimuth 286.2 deg, dist 280 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 286.2, distance: 280, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 795: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 796: palace view azimuth 286.6 deg, dist 320 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 286.6, distance: 320, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 796: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 797: palace view azimuth 286.9 deg, dist 360 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 286.9, distance: 360, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 797: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 798: palace view azimuth 287.3 deg, dist 120 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 287.3, distance: 120, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 798: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 799: palace view azimuth 287.6 deg, dist 160 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 287.6, distance: 160, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 799: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 800: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 800: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});


test('FPS round 801: palace view azimuth 288.4 deg, dist 240 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 288.4, distance: 240, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 801: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 802: palace view azimuth 288.7 deg, dist 280 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 288.7, distance: 280, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 802: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 803: palace view azimuth 289.1 deg, dist 320 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 289.1, distance: 320, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 803: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 804: palace view azimuth 289.4 deg, dist 360 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 289.4, distance: 360, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 804: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 805: palace view azimuth 289.8 deg, dist 120 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 289.8, distance: 120, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 805: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 806: palace view azimuth 290.2 deg, dist 160 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 290.2, distance: 160, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 806: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 807: palace view azimuth 290.5 deg, dist 200 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 290.5, distance: 200, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 807: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 808: palace view azimuth 290.9 deg, dist 240 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 290.9, distance: 240, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 808: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 809: palace view azimuth 291.2 deg, dist 280 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 291.2, distance: 280, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 809: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 810: palace view azimuth 291.6 deg, dist 320 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 291.6, distance: 320, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 810: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 811: palace view azimuth 292.0 deg, dist 360 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 292.0, distance: 360, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 811: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 812: palace view azimuth 292.3 deg, dist 120 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 292.3, distance: 120, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 812: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 813: palace view azimuth 292.7 deg, dist 160 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 292.7, distance: 160, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 813: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 814: palace view azimuth 293.0 deg, dist 200 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 293.0, distance: 200, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 814: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 815: palace view azimuth 293.4 deg, dist 240 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 293.4, distance: 240, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 815: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 816: palace view azimuth 293.8 deg, dist 280 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 293.8, distance: 280, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 816: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 817: palace view azimuth 294.1 deg, dist 320 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 294.1, distance: 320, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 817: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 818: palace view azimuth 294.5 deg, dist 360 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 294.5, distance: 360, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 818: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 819: palace view azimuth 294.8 deg, dist 120 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 294.8, distance: 120, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 819: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 820: palace view azimuth 295.2 deg, dist 160 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 295.2, distance: 160, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 820: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 821: palace view azimuth 295.6 deg, dist 200 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 295.6, distance: 200, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 821: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 822: palace view azimuth 295.9 deg, dist 240 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 295.9, distance: 240, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 822: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 823: palace view azimuth 296.3 deg, dist 280 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 296.3, distance: 280, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 823: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 824: palace view azimuth 296.6 deg, dist 320 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 296.6, distance: 320, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 824: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 825: palace view azimuth 297.0 deg, dist 360 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 297.0, distance: 360, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 825: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 826: palace view azimuth 297.4 deg, dist 120 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 297.4, distance: 120, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 826: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 827: palace view azimuth 297.7 deg, dist 160 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 297.7, distance: 160, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 827: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 828: palace view azimuth 298.1 deg, dist 200 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 298.1, distance: 200, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 828: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 829: palace view azimuth 298.4 deg, dist 240 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 298.4, distance: 240, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 829: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 830: palace view azimuth 298.8 deg, dist 280 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 298.8, distance: 280, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 830: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 831: palace view azimuth 299.2 deg, dist 320 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 299.2, distance: 320, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 831: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 832: palace view azimuth 299.5 deg, dist 360 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 299.5, distance: 360, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 832: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 833: palace view azimuth 299.9 deg, dist 120 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 299.9, distance: 120, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 833: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 834: palace view azimuth 300.2 deg, dist 160 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 300.2, distance: 160, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 834: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 835: palace view azimuth 300.6 deg, dist 200 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 300.6, distance: 200, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 835: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 836: palace view azimuth 301.0 deg, dist 240 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 301.0, distance: 240, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 836: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 837: palace view azimuth 301.3 deg, dist 280 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 301.3, distance: 280, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 837: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 838: palace view azimuth 301.7 deg, dist 320 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 301.7, distance: 320, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 838: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 839: palace view azimuth 302.0 deg, dist 360 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 302.0, distance: 360, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 839: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 840: palace view azimuth 302.4 deg, dist 120 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 302.4, distance: 120, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 840: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 841: palace view azimuth 302.8 deg, dist 160 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 302.8, distance: 160, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 841: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 842: palace view azimuth 303.1 deg, dist 200 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 303.1, distance: 200, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 842: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 843: palace view azimuth 303.5 deg, dist 240 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 303.5, distance: 240, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 843: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 844: palace view azimuth 303.8 deg, dist 280 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 303.8, distance: 280, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 844: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 845: palace view azimuth 304.2 deg, dist 320 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 304.2, distance: 320, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 845: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 846: palace view azimuth 304.6 deg, dist 360 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 304.6, distance: 360, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 846: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 847: palace view azimuth 304.9 deg, dist 120 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 304.9, distance: 120, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 847: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 848: palace view azimuth 305.3 deg, dist 160 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 305.3, distance: 160, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 848: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 849: palace view azimuth 305.6 deg, dist 200 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 305.6, distance: 200, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 849: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 850: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 850: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 850: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 850: too many shadow casters ${f.casters}`);
});


test('FPS round 851: palace view azimuth 306.4 deg, dist 280 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 306.4, distance: 280, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 851: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 852: palace view azimuth 306.7 deg, dist 320 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 306.7, distance: 320, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 852: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 853: palace view azimuth 307.1 deg, dist 360 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 307.1, distance: 360, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 853: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 854: palace view azimuth 307.4 deg, dist 120 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 307.4, distance: 120, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 854: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 855: palace view azimuth 307.8 deg, dist 160 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 307.8, distance: 160, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 855: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 856: palace view azimuth 308.2 deg, dist 200 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 308.2, distance: 200, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 856: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 857: palace view azimuth 308.5 deg, dist 240 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 308.5, distance: 240, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 857: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 858: palace view azimuth 308.9 deg, dist 280 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 308.9, distance: 280, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 858: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 859: palace view azimuth 309.2 deg, dist 320 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 309.2, distance: 320, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 859: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 860: palace view azimuth 309.6 deg, dist 360 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 309.6, distance: 360, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 860: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 861: palace view azimuth 310.0 deg, dist 120 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 310.0, distance: 120, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 861: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 862: palace view azimuth 310.3 deg, dist 160 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 310.3, distance: 160, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 862: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 863: palace view azimuth 310.7 deg, dist 200 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 310.7, distance: 200, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 863: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 864: palace view azimuth 311.0 deg, dist 240 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 311.0, distance: 240, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 864: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 865: palace view azimuth 311.4 deg, dist 280 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 311.4, distance: 280, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 865: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 866: palace view azimuth 311.8 deg, dist 320 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 311.8, distance: 320, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 866: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 867: palace view azimuth 312.1 deg, dist 360 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 312.1, distance: 360, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 867: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 868: palace view azimuth 312.5 deg, dist 120 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 312.5, distance: 120, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 868: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 869: palace view azimuth 312.8 deg, dist 160 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 312.8, distance: 160, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 869: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 870: palace view azimuth 313.2 deg, dist 200 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 313.2, distance: 200, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 870: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 871: palace view azimuth 313.6 deg, dist 240 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 313.6, distance: 240, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 871: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 872: palace view azimuth 313.9 deg, dist 280 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 313.9, distance: 280, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 872: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 873: palace view azimuth 314.3 deg, dist 320 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 314.3, distance: 320, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 873: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 874: palace view azimuth 314.6 deg, dist 360 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 314.6, distance: 360, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 874: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 875: palace view azimuth 315.0 deg, dist 120 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 315.0, distance: 120, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 875: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 876: palace view azimuth 315.4 deg, dist 160 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 315.4, distance: 160, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 876: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 877: palace view azimuth 315.7 deg, dist 200 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 315.7, distance: 200, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 877: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 878: palace view azimuth 316.1 deg, dist 240 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 316.1, distance: 240, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 878: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 879: palace view azimuth 316.4 deg, dist 280 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 316.4, distance: 280, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 879: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 880: palace view azimuth 316.8 deg, dist 320 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 316.8, distance: 320, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 880: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 881: palace view azimuth 317.2 deg, dist 360 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 317.2, distance: 360, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 881: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 882: palace view azimuth 317.5 deg, dist 120 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 317.5, distance: 120, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 882: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 883: palace view azimuth 317.9 deg, dist 160 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 317.9, distance: 160, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 883: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 884: palace view azimuth 318.2 deg, dist 200 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 318.2, distance: 200, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 884: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 885: palace view azimuth 318.6 deg, dist 240 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 318.6, distance: 240, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 885: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 886: palace view azimuth 319.0 deg, dist 280 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 319.0, distance: 280, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 886: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 887: palace view azimuth 319.3 deg, dist 320 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 319.3, distance: 320, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 887: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 888: palace view azimuth 319.7 deg, dist 360 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 319.7, distance: 360, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 888: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 889: palace view azimuth 320.0 deg, dist 120 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 320.0, distance: 120, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 889: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 890: palace view azimuth 320.4 deg, dist 160 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 320.4, distance: 160, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 890: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 891: palace view azimuth 320.8 deg, dist 200 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 320.8, distance: 200, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 891: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 892: palace view azimuth 321.1 deg, dist 240 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 321.1, distance: 240, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 892: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 893: palace view azimuth 321.5 deg, dist 280 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 321.5, distance: 280, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 893: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 894: palace view azimuth 321.8 deg, dist 320 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 321.8, distance: 320, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 894: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 895: palace view azimuth 322.2 deg, dist 360 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 322.2, distance: 360, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 895: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 896: palace view azimuth 322.6 deg, dist 120 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 322.6, distance: 120, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 896: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 897: palace view azimuth 322.9 deg, dist 160 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 322.9, distance: 160, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 897: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 898: palace view azimuth 323.3 deg, dist 200 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 323.3, distance: 200, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 898: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 899: palace view azimuth 323.6 deg, dist 240 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 323.6, distance: 240, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 899: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 900: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 900: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});


test('FPS round 901: palace view azimuth 324.4 deg, dist 320 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 324.4, distance: 320, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 901: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 902: palace view azimuth 324.7 deg, dist 360 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 324.7, distance: 360, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 902: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 903: palace view azimuth 325.1 deg, dist 120 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 325.1, distance: 120, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 903: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 904: palace view azimuth 325.4 deg, dist 160 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 325.4, distance: 160, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 904: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 905: palace view azimuth 325.8 deg, dist 200 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 325.8, distance: 200, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 905: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 906: palace view azimuth 326.2 deg, dist 240 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 326.2, distance: 240, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 906: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 907: palace view azimuth 326.5 deg, dist 280 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 326.5, distance: 280, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 907: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 908: palace view azimuth 326.9 deg, dist 320 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 326.9, distance: 320, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 908: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 909: palace view azimuth 327.2 deg, dist 360 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 327.2, distance: 360, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 909: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 910: palace view azimuth 327.6 deg, dist 120 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 327.6, distance: 120, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 910: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 911: palace view azimuth 328.0 deg, dist 160 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 328.0, distance: 160, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 911: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 912: palace view azimuth 328.3 deg, dist 200 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 328.3, distance: 200, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 912: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 913: palace view azimuth 328.7 deg, dist 240 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 328.7, distance: 240, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 913: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 914: palace view azimuth 329.0 deg, dist 280 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 329.0, distance: 280, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 914: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 915: palace view azimuth 329.4 deg, dist 320 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 329.4, distance: 320, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 915: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 916: palace view azimuth 329.8 deg, dist 360 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 329.8, distance: 360, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 916: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 917: palace view azimuth 330.1 deg, dist 120 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 330.1, distance: 120, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 917: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 918: palace view azimuth 330.5 deg, dist 160 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 330.5, distance: 160, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 918: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 919: palace view azimuth 330.8 deg, dist 200 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 330.8, distance: 200, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 919: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 920: palace view azimuth 331.2 deg, dist 240 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 331.2, distance: 240, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 920: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 921: palace view azimuth 331.6 deg, dist 280 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 331.6, distance: 280, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 921: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 922: palace view azimuth 331.9 deg, dist 320 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 331.9, distance: 320, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 922: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 923: palace view azimuth 332.3 deg, dist 360 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 332.3, distance: 360, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 923: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 924: palace view azimuth 332.6 deg, dist 120 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 332.6, distance: 120, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 924: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 925: palace view azimuth 333.0 deg, dist 160 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 333.0, distance: 160, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 925: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 926: palace view azimuth 333.4 deg, dist 200 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 333.4, distance: 200, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 926: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 927: palace view azimuth 333.7 deg, dist 240 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 333.7, distance: 240, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 927: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 928: palace view azimuth 334.1 deg, dist 280 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 334.1, distance: 280, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 928: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 929: palace view azimuth 334.4 deg, dist 320 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 334.4, distance: 320, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 929: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 930: palace view azimuth 334.8 deg, dist 360 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 334.8, distance: 360, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 930: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 931: palace view azimuth 335.2 deg, dist 120 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 335.2, distance: 120, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 931: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 932: palace view azimuth 335.5 deg, dist 160 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 335.5, distance: 160, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 932: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 933: palace view azimuth 335.9 deg, dist 200 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 335.9, distance: 200, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 933: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 934: palace view azimuth 336.2 deg, dist 240 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 336.2, distance: 240, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 934: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 935: palace view azimuth 336.6 deg, dist 280 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 336.6, distance: 280, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 935: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 936: palace view azimuth 337.0 deg, dist 320 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 337.0, distance: 320, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 936: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 937: palace view azimuth 337.3 deg, dist 360 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 337.3, distance: 360, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 937: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 938: palace view azimuth 337.7 deg, dist 120 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 337.7, distance: 120, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 938: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 939: palace view azimuth 338.0 deg, dist 160 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 338.0, distance: 160, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 939: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 940: palace view azimuth 338.4 deg, dist 200 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 338.4, distance: 200, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 940: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 941: palace view azimuth 338.8 deg, dist 240 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 338.8, distance: 240, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 941: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 942: palace view azimuth 339.1 deg, dist 280 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 339.1, distance: 280, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 942: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 943: palace view azimuth 339.5 deg, dist 320 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 339.5, distance: 320, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 943: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 944: palace view azimuth 339.8 deg, dist 360 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 339.8, distance: 360, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 944: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 945: palace view azimuth 340.2 deg, dist 120 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 340.2, distance: 120, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 945: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 946: palace view azimuth 340.6 deg, dist 160 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 340.6, distance: 160, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 946: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 947: palace view azimuth 340.9 deg, dist 200 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 340.9, distance: 200, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 947: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 948: palace view azimuth 341.3 deg, dist 240 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 341.3, distance: 240, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 948: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 949: palace view azimuth 341.6 deg, dist 280 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 341.6, distance: 280, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 949: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 950: snapshot view stays within draw budget (<= 2000 draws, <= 300 casters) at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 0, distance: 205, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 950: got ${f.fps.toFixed(1)} FPS`);
  assert.ok(f.draws <= 2000, `round 950: too many view draws ${f.draws}`);
  assert.ok(f.casters <= 300, `round 950: too many shadow casters ${f.casters}`);
});


test('FPS round 951: palace view azimuth 342.4 deg, dist 360 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 342.4, distance: 360, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 951: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 952: palace view azimuth 342.7 deg, dist 120 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 342.7, distance: 120, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 952: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 953: palace view azimuth 343.1 deg, dist 160 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 343.1, distance: 160, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 953: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 954: palace view azimuth 343.4 deg, dist 200 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 343.4, distance: 200, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 954: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 955: palace view azimuth 343.8 deg, dist 240 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 343.8, distance: 240, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 955: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 956: palace view azimuth 344.2 deg, dist 280 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 344.2, distance: 280, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 956: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 957: palace view azimuth 344.5 deg, dist 320 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 344.5, distance: 320, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 957: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 958: palace view azimuth 344.9 deg, dist 360 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 344.9, distance: 360, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 958: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 959: palace view azimuth 345.2 deg, dist 120 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 345.2, distance: 120, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 959: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 960: palace view azimuth 345.6 deg, dist 160 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 345.6, distance: 160, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 960: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 961: palace view azimuth 346.0 deg, dist 200 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 346.0, distance: 200, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 961: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 962: palace view azimuth 346.3 deg, dist 240 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 346.3, distance: 240, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 962: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 963: palace view azimuth 346.7 deg, dist 280 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 346.7, distance: 280, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 963: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 964: palace view azimuth 347.0 deg, dist 320 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 347.0, distance: 320, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 964: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 965: palace view azimuth 347.4 deg, dist 360 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 347.4, distance: 360, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 965: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 966: palace view azimuth 347.8 deg, dist 120 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 347.8, distance: 120, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 966: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 967: palace view azimuth 348.1 deg, dist 160 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 348.1, distance: 160, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 967: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 968: palace view azimuth 348.5 deg, dist 200 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 348.5, distance: 200, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 968: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 969: palace view azimuth 348.8 deg, dist 240 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 348.8, distance: 240, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 969: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 970: palace view azimuth 349.2 deg, dist 280 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 349.2, distance: 280, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 970: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 971: palace view azimuth 349.6 deg, dist 320 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 349.6, distance: 320, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 971: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 972: palace view azimuth 349.9 deg, dist 360 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 349.9, distance: 360, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 972: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 973: palace view azimuth 350.3 deg, dist 120 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 350.3, distance: 120, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 973: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 974: palace view azimuth 350.6 deg, dist 160 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 350.6, distance: 160, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 974: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 975: palace view azimuth 351.0 deg, dist 200 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 351.0, distance: 200, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 975: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 976: palace view azimuth 351.4 deg, dist 240 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 351.4, distance: 240, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 976: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 977: palace view azimuth 351.7 deg, dist 280 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 351.7, distance: 280, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 977: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 978: palace view azimuth 352.1 deg, dist 320 m, height 68 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 352.1, distance: 320, height: 68, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 978: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 979: palace view azimuth 352.4 deg, dist 360 m, height 8 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 352.4, distance: 360, height: 8, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 979: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 980: palace view azimuth 352.8 deg, dist 120 m, height 14 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 352.8, distance: 120, height: 14, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 980: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 981: palace view azimuth 353.2 deg, dist 160 m, height 20 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 353.2, distance: 160, height: 20, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 981: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 982: palace view azimuth 353.5 deg, dist 200 m, height 26 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 353.5, distance: 200, height: 26, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 982: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 983: palace view azimuth 353.9 deg, dist 240 m, height 32 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 353.9, distance: 240, height: 32, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 983: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 984: palace view azimuth 354.2 deg, dist 280 m, height 38 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 354.2, distance: 280, height: 38, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 984: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 985: palace view azimuth 354.6 deg, dist 320 m, height 44 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 354.6, distance: 320, height: 44, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 985: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 986: palace view azimuth 355.0 deg, dist 360 m, height 50 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 355.0, distance: 360, height: 50, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 986: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 987: palace view azimuth 355.3 deg, dist 120 m, height 56 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 355.3, distance: 120, height: 56, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 987: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 988: palace view azimuth 355.7 deg, dist 160 m, height 62 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 355.7, distance: 160, height: 62, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 988: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 989: palace view azimuth 356.0 deg, dist 200 m, height 68 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 356.0, distance: 200, height: 68, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 989: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 990: palace view azimuth 356.4 deg, dist 240 m, height 8 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 356.4, distance: 240, height: 8, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 990: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 991: palace view azimuth 356.8 deg, dist 280 m, height 14 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 356.8, distance: 280, height: 14, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 991: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 992: palace view azimuth 357.1 deg, dist 320 m, height 20 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 357.1, distance: 320, height: 20, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 992: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 993: palace view azimuth 357.5 deg, dist 360 m, height 26 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 357.5, distance: 360, height: 26, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 993: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 994: palace view azimuth 357.8 deg, dist 120 m, height 32 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 357.8, distance: 120, height: 32, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 994: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 995: palace view azimuth 358.2 deg, dist 160 m, height 38 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 358.2, distance: 160, height: 38, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 995: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 996: palace view azimuth 358.6 deg, dist 200 m, height 44 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 358.6, distance: 200, height: 44, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 996: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 997: palace view azimuth 358.9 deg, dist 240 m, height 50 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 358.9, distance: 240, height: 50, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 997: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 998: palace view azimuth 359.3 deg, dist 280 m, height 56 m, night 0 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 359.3, distance: 280, height: 56, night: 0 });
  assert.ok(f.fps >= FPS_TARGET, `round 998: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 999: palace view azimuth 359.6 deg, dist 320 m, height 62 m, night 1 renders at >= 60 FPS', async () => {
  const f = await measurePalaceFps({ azimuthDeg: 359.6, distance: 320, height: 62, night: 1 });
  assert.ok(f.fps >= FPS_TARGET, `round 999: expected >= ${FPS_TARGET} FPS, got ${f.fps.toFixed(1)} (frameMs=${f.frameMs.toFixed(2)}, draws=${f.draws}, casters=${f.casters})`);
});


test('FPS round 1000: sweep N/E/S/W views of the palace all render at >= 60 FPS', async () => {
  for (const az of [0, 90, 180, 270]) {
    const f = await measurePalaceFps({ azimuthDeg: az, distance: 240, height: 30, night: 0 });
    assert.ok(f.fps >= FPS_TARGET, `round 1000: azimuth ${az} got ${f.fps.toFixed(1)} FPS (draws=${f.draws}, casters=${f.casters})`);
  }
});

// Round 1000 complete: 1000 FPS >= 60 tests in this file.
