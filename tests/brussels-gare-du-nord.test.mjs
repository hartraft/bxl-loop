import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import testCase from 'node:test';
import { BRUSSELS_LANDMARK_ANCHORS, GARE_DU_NORD_ROTATION, brusselsToWorld } from '../js/brussels-frame.js';
import { BRUSSELS_LANDMARK_COLLIDER_LAYOUT, createBrusselsLandmarkColliders } from '../js/brussels-colliders.js';

const source = readFileSync(new URL('../js/brussels-landmarks.js', import.meta.url), 'utf8');
const start = source.indexOf("addLandmark('gareDuNord'");
const end = source.indexOf("addLandmark('gareDuNordSurroundings'", start);
const after = source.indexOf('scene?.add(group)', end);
assert.ok(start >= 0 && end > start && after > end, 'Gare du Nord landmark builders must exist');
const gdn = source.slice(start, end);
const surroundings = source.slice(end, after);

// Number of research rounds implemented so far (one `// Round NNN:` marker per round).
// Bumped with every batch; the PR completes at 1000.
const EXPECTED_ROUNDS = 0;

testCase('the Gare du Nord anchor is the station infobox coordinate and the facade bearing is 270 deg', () => {
  const a = BRUSSELS_LANDMARK_ANCHORS.gareDuNord;
  assert.ok(Math.abs(a.lat - 50.860278) < 1e-6 && Math.abs(a.lon - 4.361667) < 1e-6, 'anchor = 50 deg 51\' 37" N, 4 deg 21\' 42" E (Rue du Progres 80)');
  assert.ok(BRUSSELS_LANDMARK_ANCHORS.gareDuNordSurroundings.lat === a.lat && BRUSSELS_LANDMARK_ANCHORS.gareDuNordSurroundings.lon === a.lon,
    'surroundings share the station anchor like bourseSurroundings shares bourse');
  const bearing = Math.atan2(Math.sin(GARE_DU_NORD_ROTATION), -Math.cos(GARE_DU_NORD_ROTATION)); // rad from north of local +Z
  const deg = ((bearing * 180 / Math.PI) % 360 + 360) % 360;
  assert.ok(Math.abs(deg - 270) < 0.5, `facade normal bearing ${deg.toFixed(1)} deg should be 270 deg (W, toward the forecourt / rue du Progres)`);
  const p = brusselsToWorld(a.lat, a.lon);
  assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z));
  assert.ok(Math.abs(p.x - 648) < 4 && Math.abs(p.z - -1508) < 4, `anchor world pos ~(648,-1508), got (${p.x.toFixed(1)},${p.z.toFixed(1)})`);
  assert.match(source, /if \(id === 'gareDuNord' \|\| id === 'gareDuNordSurroundings'\) root\.rotation\.y = GARE_DU_NORD_ROTATION/);
});

testCase('the landmark zone is registered for the geodata bake', () => {
  const areas = readFileSync(new URL('../tools/geo-brussels-areas.mjs', import.meta.url), 'utf8');
  assert.match(areas, /\['gareDuNord', 'gareDuNord', \[\], null, \/Gare du Nord\|Brussel-Noord\|Brussels-Nord\|Noordstation\/i\]/);
});

testCase('the teleport menu and config carry gareDuNord', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /data-teleport="gareDuNord"/);
  const config = readFileSync(new URL('../js/brussels-config.js', import.meta.url), 'utf8');
  assert.match(config, /\['gareDuNord', 'Gare du Nord \/ Noordstation', 'Gare du Nord', 'Quartier Nord', 180\]/);
  assert.match(config, /\['gareDuNord', 'Gare du Nord \/ Noordstation', 'Place du Nord', 50\.85800, 4\.36020\]/);
});

testCase('Gare du Nord colliders: hall split around the entrance, track bed split around the three corridors', () => {
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.gareDuNord;
  assert.ok(layout && layout.length >= 8, 'station collider layout registered');
  const anchor = brusselsToWorld(BRUSSELS_LANDMARK_ANCHORS.gareDuNord.lat, BRUSSELS_LANDMARK_ANCHORS.gareDuNord.lon);
  const colliders = createBrusselsLandmarkColliders('gareDuNord', anchor, GARE_DU_NORD_ROTATION, 0);
  assert.equal(colliders.length, layout.length);
  for (const c of colliders) {
    assert.ok(c.minX <= c.maxX && c.minZ <= c.maxZ && Number.isFinite(c.maxY));
    assert.ok(Math.hypot(c.obb.cx - anchor.x, c.obb.cz - anchor.z) < 220, 'colliders stay near the station');
  }
  // Local-frame corridor openings: no track-bed collider may cover x in [-63,-57], [-3,3], [57,63] at the bed z.
  const cos = Math.cos(GARE_DU_NORD_ROTATION), sin = Math.sin(GARE_DU_NORD_ROTATION);
  const toLocal = (c) => ({ x: (c.obb.cx - anchor.x) * cos - (c.obb.cz - anchor.z) * sin, z: (c.obb.cx - anchor.x) * sin + (c.obb.cz - anchor.z) * cos, hx: c.obb.hx, hz: c.obb.hz });
  for (const opening of [[-60, 3], [0, 3], [60, 3]]) {
    for (const c of colliders) {
      const l = toLocal(c);
      const covers = Math.abs(l.x - opening[0]) < l.hx + opening[1] - 1e-6 && Math.abs(l.z - -71) < l.hz + 20;
      assert.equal(covers, false, `no solid collider may cover the under-track corridor at x=${opening[0]}`);
    }
  }
  const tower = layout.find((c) => c.name === 'clock tower');
  assert.ok(tower && Math.abs(tower.maxY - 51) < 0.5, 'clock tower collider is 51 m (Train World)');
  assert.ok(BRUSSELS_LANDMARK_COLLIDER_LAYOUT.gareDuNordSurroundings.length >= 3, 'surroundings colliders registered');
});

testCase('round markers form a contiguous 1..N sequence across both builders', () => {
  // Only markers at/after the gareDuNord builder belong to this series (the Bourse series
  // numbers its own rounds 1..300 earlier in the file).
  const mine = [...source.matchAll(/\/\/ Round (\d+):/g)].filter((m) => m.index >= start).map((m) => Number(m[1]));
  for (let i = 0; i < mine.length; i++) assert.equal(mine[i], i + 1, `round markers must be contiguous from 1, got #${mine[i]} at index ${i}`);
  assert.equal(mine.length, EXPECTED_ROUNDS, `expected ${EXPECTED_ROUNDS} round markers, found ${mine.length}`);
});
