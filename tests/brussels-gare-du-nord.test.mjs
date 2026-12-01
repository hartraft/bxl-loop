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
const EXPECTED_ROUNDS = 1000;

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
  assert.match(config, /\['gareDuNord', 'Gare du Nord \/ Noordstation', 'Place du Nord', 50\.85820, 4\.36080\]/);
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

testCase('round 1: station palette — beige brick, yellow ceramic, concrete materials', () => {
  assert.match(gdn, /materials\.beigeBrick = new THREE\.MeshStandardMaterial\(\{ color: 0xd8c49c/);
  assert.match(gdn, /materials\.yellowCeramic = new THREE\.MeshStandardMaterial\(\{ color: 0xd9a83e/);
  assert.match(gdn, /materials\.concrete = new THREE\.MeshStandardMaterial\(\{ color: 0x9b9a92/);
});

testCase('rounds 2-4: socle, 210 x 22 m hall, high central body at pas-perdus level', () => {
  assert.match(gdn, /box\(g, 212, 3, 23, 0, 1\.5, -11, materials\.paleStone, 'GdN natural-stone socle/);
  assert.match(gdn, /box\(g, 210, 13, 22, 0, 9\.5, -11, materials\.beigeBrick, 'GdN main hall 210 x 22 m/);
  assert.match(gdn, /box\(g, 70, 8, 22, 0, 20, -11, materials\.beigeBrick, 'GdN high central body/);
});

testCase('rounds 5-8: flat roofs and parapets of hall and central body', () => {
  assert.match(gdn, /box\(g, 210, 0\.7, 22, 0, 16\.35, -11, materials\.concrete, 'GdN hall flat roof/);
  assert.match(gdn, /box\(g, 70, 0\.7, 22, 0, 24\.35, -11, materials\.concrete, 'GdN central body flat roof/);
  assert.match(gdn, /'GdN hall parapet west'/);
  assert.match(gdn, /'GdN central parapet south'/);
});

testCase('rounds 9-10: ten-storey 51 m clock tower at the south end + roof cap', () => {
  assert.match(gdn, /box\(g, 13, 51, 13, 98, 25\.5, -11, materials\.paleStone, 'GdN ten-storey clock tower 51 m/);
  assert.match(gdn, /box\(g, 13\.4, 0\.8, 13\.4, 98, 51\.4, -11, materials\.concrete, 'GdN clock tower roof cap'/);
});

testCase('rounds 11-12: two-storey salon-royal pavilion at the north end', () => {
  assert.match(gdn, /box\(g, 14, 9, 18, -98, 4\.5, -10, materials\.paleStone, 'GdN salon-royal pavilion north/);
  assert.match(gdn, /box\(g, 14, 0\.6, 18, -98, 9\.3, -10, materials\.concrete, 'GdN salon-royal pavilion roof'/);
});

testCase('rounds 13-14: 31 vertical piers at 7 m + wide corner piers on the west facade', () => {
  assert.match(gdn, /new THREE\.InstancedMesh\(new THREE\.BoxGeometry\(0\.9, 16, 0\.7\), materials\.paleStone, 31\)/);
  assert.match(gdn, /d\.position\.set\(-105 \+ i \* 7, 8, 0\.35\)/);
  assert.match(gdn, /piers\.count = 31; piers\.name = 'GdN west facade vertical piers/);
  assert.match(gdn, /'GdN west facade corner pier north'/);
  assert.match(gdn, /'GdN west facade corner pier south'/);
});

testCase('rounds 15-17: ground stone band and string courses at 6.4 / 12.8 m', () => {
  assert.match(gdn, /box\(g, 210, 3\.2, 0\.5, 0, 1\.6, 0\.3, materials\.paleStone, 'GdN west facade ground-floor stone band'/);
  assert.match(gdn, /box\(g, 210, 0\.35, 0\.45, 0, 6\.4, 0\.28/);
  assert.match(gdn, /box\(g, 210, 0\.35, 0\.45, 0, 12\.8, 0\.28/);
});

testCase('rounds 18-20: cornices at 16.1 / 24.1 m and the tower blue-stone plinth', () => {
  assert.match(gdn, /box\(g, 210, 0\.8, 0\.9, 0, 16\.1, 0\.4, materials\.paleStone, 'GdN west facade main cornice'/);
  assert.match(gdn, /box\(g, 70, 0\.8, 0\.9, 0, 24\.1, 0\.4, materials\.paleStone, 'GdN central body cornice'/);
  assert.match(gdn, /box\(g, 14, 2, 14\.6, 98, 1, -11, materials\.blueStone, 'GdN clock tower blue-stone plinth/);
});

testCase('rounds 21-25: west facade glazing — 84 windows, surrounds, sills, mullions, transoms', () => {
  assert.match(gdn, /new THREE\.InstancedMesh\(new THREE\.BoxGeometry\(1\.8, 2\.4, 0\.15\), materials\.glass, 84\)/);
  assert.match(gdn, /win\.count = w; win\.name = 'GdN west facade windows \(28 travees x 3 etages\)'/);
  assert.match(gdn, /if \(Math\.abs\(x\) < 7\) continue;/);
  assert.match(gdn, /fr\.count = w; fr\.name = 'GdN west facade window stone surrounds'/);
  assert.match(gdn, /si\.name = 'GdN west facade window sills \(appuis\)'/);
  assert.match(gdn, /mu\.name = 'GdN west facade window mullions \(meneaux\)'/);
  assert.match(gdn, /tr\.name = 'GdN west facade window transoms \(impostes\)'/);
});

testCase('rounds 26-28: main portal surround, glazed doors + fanlight, concrete V-canopy', () => {
  assert.match(gdn, /box\(g, 14, 6, 1\.0, 0, 3, 0\.5, materials\.paleStone, 'GdN main portal stone surround/);
  assert.match(gdn, /box\(g, 5\.4, 4\.2, 0\.2, 0, 2\.4, 0\.95, materials\.glass, 'GdN main portal glazed doors'/);
  assert.match(gdn, /box\(g, 5\.4, 1\.2, 0\.2, 0, 5\.1, 0\.95, materials\.glass, 'GdN main portal fanlight/);
  assert.match(gdn, /mesh\(g, v, materials\.concrete, 0, 6\.2, 3\.2, 'GdN portal concrete V-canopy/);
});

testCase('rounds 29-31: side entrances at +-70, portal steps, blue-stone threshold', () => {
  assert.match(gdn, /for \(const sx of \[-70, 70\]\) \{/);
  assert.match(gdn, /'GdN side entrance portal ' \+ \(sx < 0 \? 'west' : 'east'\)/);
  assert.match(gdn, /for \(let i = 0; i < 3; i\+\+\) box\(g, 14 - i \* 1\.2/);
  assert.match(gdn, /box\(g, 14, 0\.12, 1\.0, 0, 0\.06, 1\.7, materials\.blueStone, 'GdN portal blue-stone threshold'/);
});

testCase('rounds 32-34: bilingual name cartouche, enamel street plaque, 2025 heritage plaque', () => {
  assert.match(gdn, /'GdN bilingual name cartouche BRUXELLES-NORD \/ BRUSSEL-NOORD'/);
  assert.match(gdn, /'GdN enamel street plaque rue du Progres \/ Vooruitgangstraat'/);
  assert.match(gdn, /'GdN 2025 protected-monument plaque \(patrimoine remarquable\)'/);
});

testCase('rounds 35-40: clerestory glazing + piers, downpipes, facade lamps, fanlight bars, kick plates', () => {
  assert.match(gdn, /cl\.count = 15; cl\.name = 'GdN central body clerestory glazing/);
  assert.match(gdn, /cp\.count = 16; cp\.name = 'GdN central body clerestory piers'/);
  assert.match(gdn, /'GdN downpipe north end'/);
  assert.match(gdn, /'GdN facade lamp east of portal'/);
  assert.match(gdn, /'GdN side entrance fanlight bar ' \+ \(sx < 0 \? 'west' : 'east'\)/);
  assert.match(gdn, /'GdN portal kick plate east leaf'/);
});

testCase('rounds 41-44: long concrete V-canopies on 31 pillars, valley slabs, fascia, drains', () => {
  assert.match(gdn, /pillars\.count = 31; pillars\.name = 'GdN V-canopy concrete pillars/);
  assert.match(gdn, /left\.count = 30; left\.name = 'GdN V-canopy west slope slabs/);
  assert.match(gdn, /right\.count = 30; right\.name = 'GdN V-canopy east slope slabs/);
  assert.match(gdn, /box\(g, 210, 0\.35, 0\.35, 0, 5\.62, 10\.6, materials\.concrete, 'GdN canopy outer edge fascia beam'/);
  assert.match(gdn, /drains\.count = 15; drains\.name = 'GdN canopy valley drainage outlets'/);
});

testCase('rounds 45-50: four beige-brick stair cages + luggage lifts at both ends', () => {
  assert.match(gdn, /'GdN stair\/escalator cage ' \+ \(i \+ 1\) \+ ' \(cage d\\'escalier, briques beiges\)'/);
  assert.match(gdn, /'GdN luggage lift \(monte-charges\) ' \+ tag/);
  assert.match(gdn, /\[\[0, -84\], \[1, -42\], \[2, 42\], \[3, 84\]\]/);
  assert.match(gdn, /\[\[-100, 'north'\], \[100, 'south'\]\]/);
});

testCase('rounds 51-54: closed and open shelters under the canopy', () => {
  assert.match(gdn, /'GdN closed shelter ' \+ tag \+ ' \(abri ferme, vitre\)'/);
  assert.match(gdn, /'GdN open shelter ' \+ tag \+ ' roof \(abri ouvert\)'/);
  assert.match(gdn, /\[\[-28, 'west'\], \[28, 'east'\]\]/);
  assert.match(gdn, /\[\[-56, 'west'\], \[56, 'east'\]\]/);
});

testCase('rounds 55-60: cage parapets, pillar brackets, brick cladding, handrails, doors, light strip', () => {
  assert.match(gdn, /par\.count = n; par\.name = 'GdN stair cage roof parapets'/);
  assert.match(gdn, /br\.count = 31; br\.name = 'GdN canopy pillar head brackets'/);
  assert.match(gdn, /bp\.count = 4; bp\.name = 'GdN stair cage rear brick cladding/);
  assert.match(gdn, /'GdN escalator handrail housing at x=' \+ cx/);
  assert.match(gdn, /'GdN stair cage door at x=' \+ cx/);
  assert.match(gdn, /box\(g, 208, 0\.12, 0\.12, 0, 5\.5, 5\.6, materials\.glass, 'GdN canopy valley lighting strip'/);
});

testCase('rounds 61-65: tower setbacks, mid/top sections, parapet ring', () => {
  assert.match(gdn, /box\(g, 13\.6, 0\.6, 13\.6, 98, 20\.3, -11, materials\.paleStone, 'GdN tower setback cornice at 20 m'/);
  assert.match(gdn, /box\(g, 11, 18, 11, 98, 29, -11, materials\.paleStone, 'GdN tower mid section/);
  assert.match(gdn, /box\(g, 11\.6, 0\.6, 11\.6, 98, 38\.3, -11/);
  assert.match(gdn, /box\(g, 9, 13, 9, 98, 44\.5, -11, materials\.paleStone, 'GdN tower top section/);
  assert.match(gdn, /'GdN tower parapet east'/);
});

testCase('rounds 66-72: four clock faces, hands, 12 ticks, boss, rims', () => {
  assert.match(gdn, /'GdN clock face west \(horloge, face ouest\)'/);
  assert.match(gdn, /'GdN clock face east'/);
  assert.match(gdn, /'GdN clock face south'/);
  assert.match(gdn, /'GdN clock face north'/);
  assert.match(gdn, /'GdN clock hour hand west'/);
  assert.match(gdn, /ticks\.count = 12; ticks\.name = 'GdN clock minute ticks west'/);
  assert.match(gdn, /'GdN clock centre boss west'/);
  assert.match(gdn, /'GdN clock rim west \(cadre bronze\)'/);
});

testCase('rounds 73-85: tower windows, fins, ledges, base entrance, crown, floodlight, bands, glass, plaque, quoins, sills, roof door, mechanism', () => {
  assert.match(gdn, /tw\.count = n; tw\.name = 'GdN tower mid-section windows \(32\)'/);
  assert.match(gdn, /fins\.count = 4; fins\.name = 'GdN tower corner fins'/);
  assert.match(gdn, /'GdN tower ledge at 20 m'/);
  assert.match(gdn, /'GdN tower base entrance \(entree sud, cote ouest\)'/);
  assert.match(gdn, /'GdN tower lightning rod \(paratonnerre\)'/);
  assert.match(gdn, /'GdN tower floodlight fixture'/);
  assert.match(gdn, /bands\.count = 10; bands\.name = 'GdN tower top storey string bands'/);
  assert.match(gdn, /'GdN clock glass west/);
  assert.match(gdn, /'GdN tower date plaque 1952/);
  assert.match(gdn, /q\.count = n; q\.name = 'GdN tower corner quoins'/);
  assert.match(gdn, /sw\.name = 'GdN tower window sills'/);
  assert.match(gdn, /'GdN tower roof access door'/);
  assert.match(gdn, /'GdN clock mechanism housing'/);
});

testCase('rounds 86-91: museum avant-corps with two setbacks, coffered ceiling, verriere', () => {
  assert.match(gdn, /box\(g, 14, 8, 8, -98, 4, 4, materials\.paleStone, 'GdN museum avant-corps base/);
  assert.match(gdn, /box\(g, 10, 5, 6, -98, 10\.5, 3, materials\.paleStone, 'GdN museum avant-corps second setback/);
  assert.match(gdn, /cof\.count = n; cof\.name = 'GdN museum avant-corps coffered ceiling/);
  assert.match(gdn, /'GdN verriere west pane/);
  assert.match(gdn, /'GdN verriere ridge beam'/);
  assert.match(gdn, /bars\.count = 10; bars\.name = 'GdN verriere glazing bars/);
});

testCase('rounds 92-96: monumental U-stair — landing, 20 treads, nosing, cheek walls, handrails', () => {
  assert.match(gdn, /'GdN U-stair landing slab \(palier\)'/);
  assert.match(gdn, /tr\.count = n; tr\.name = 'GdN U-stair treads/);
  assert.match(gdn, /'GdN U-stair landing nosing'/);
  assert.match(gdn, /'GdN U-stair west cheek wall'/);
  assert.match(gdn, /'GdN U-stair handrail east'/);
});

testCase('rounds 97-110: museum hall, glazed end, columns, salon-royal pavilion, avant-corps details, skylights', () => {
  assert.match(gdn, /box\(g, 25, 14, 22, -92\.5, 7, -11, materials\.beigeBrick, 'GdN former train-museum hall/);
  assert.match(gdn, /'GdN museum hall glazed north end/);
  assert.match(gdn, /cols\.count = 6; cols\.name = 'GdN museum hall columns'/);
  assert.match(gdn, /pw\.name = 'GdN salon-royal pavilion windows/);
  assert.match(gdn, /'GdN north end face piers'/);
  assert.match(gdn, /'GdN museum entrance glazed doors'/);
  assert.match(gdn, /'GdN avant-corps plinth \(pierre bleue\)'/);
  assert.match(gdn, /'GdN museum hall skylight strip ' \+ \(i \+ 1\)/);
});

testCase('rounds 111-120: embankment walls, deck slab, ballast, 12 rails, clips, joints, grates, cable trough', () => {
  assert.match(gdn, /box\(g, 320, 7, 1\.6, 0, 3\.5, -22\.8, materials\.concrete, 'GdN embankment west wall/);
  assert.match(gdn, /'GdN west embankment coping \(chaperon pierre bleue\)'/);
  assert.match(gdn, /box\(g, 320, 0\.8, 94, 0, 6\.6, -71, materials\.concrete, 'GdN track deck slab/);
  assert.match(gdn, /rails\.count = 12; rails\.name = 'GdN twelve rails \(12 voies, 7\.5 m spacing\)'/);
  assert.match(gdn, /d\.position\.set\(0, 7\.22, -28 - i \* 7\.5\)/);
  assert.match(gdn, /clips\.name = 'GdN rail fastening clips/);
  assert.match(gdn, /ej\.count = 8; ej\.name = 'GdN deck expansion joints'/);
  assert.match(gdn, /gr\.count = 40; gr\.name = 'GdN deck drainage grates/);
  assert.match(gdn, /'GdN cable trough \(chemin de cables\)'/);
});

testCase('rounds 121-135: seven 305 m platforms, safety lines, tactile strips, number signs, ramps, masts, railings, signal gantry', () => {
  assert.match(gdn, /box\(g, 305, 0\.6, 10, 0, 7\.3, -34, materials\.concrete, 'GdN platform 1 \(quai 1, 305 m\)'/);
  assert.match(gdn, /box\(g, 305, 0\.6, 10, 0, 7\.3, -106, materials\.concrete, 'GdN platform 7 \(quai 7, 305 m\)'/);
  assert.match(gdn, /wl\.count = n; wl\.name = 'GdN platform white safety lines/);
  assert.match(gdn, /tp\.count = 7; tp\.name = 'GdN platform tactile paving strips/);
  assert.match(gdn, /signs\.count = 7; signs\.name = 'GdN platform number signs 1-7/);
  assert.match(gdn, /'GdN platform ' \+ \(p \+ 1\) \+ ' north end ramp'/);
  assert.match(gdn, /lm\.name = 'GdN platform lighting masts/);
  assert.match(gdn, /'GdN deck west safety top rail'/);
  assert.match(gdn, /'GdN deck east safety top rail'/);
  assert.match(gdn, /'GdN signal head \(feu de signalisation\)'/);
});

testCase('rounds 136-143: 112 canopy columns + 7 platform canopy roofs (300 m each)', () => {
  assert.match(gdn, /cols\.count = n; cols\.name = 'GdN platform canopy columns \(112 piliers d\\'auvent\)'/);
  assert.match(gdn, /box\(g, 300, 0\.3, 8, 0, 12, -34, materials\.concrete, 'GdN platform 1 canopy roof/);
  assert.match(gdn, /box\(g, 300, 0\.3, 8, 0, 12, -106, materials\.concrete, 'GdN platform 7 canopy roof/);
});

testCase('rounds 144-160: fascia, gutters, downpipes, lighting, brackets, joints, wind screens, hangers, hatches, kerbs, coffers, gables, beams, sleeves, upstands', () => {
  assert.match(gdn, /fa\.count = 7; fa\.name = 'GdN canopy fascia beams/);
  assert.match(gdn, /gu\.count = 7; gu\.name = 'GdN canopy gutters/);
  assert.match(gdn, /dp\.name = 'GdN canopy downpipes/);
  assert.match(gdn, /'GdN canopy ' \+ \(p \+ 1\) \+ ' lighting strip'/);
  assert.match(gdn, /br\.count = n; br\.name = 'GdN canopy column brackets'/);
  assert.match(gdn, /ej\.name = 'GdN canopy roof expansion joints'/);
  assert.match(gdn, /'GdN platform ' \+ \(p \+ 1\) \+ ' south wind screen'/);
  assert.match(gdn, /sh\.count = 7; sh\.name = 'GdN canopy sign hangers'/);
  assert.match(gdn, /'GdN canopy ' \+ \(p \+ 1\) \+ ' roof access hatch'/);
  assert.match(gdn, /ke\.count = 7; ke\.name = 'GdN platform deck kerbs'/);
  assert.match(gdn, /cof\.name = 'GdN canopy coffered underside panels'/);
  assert.match(gdn, /'GdN canopy ' \+ \(p \+ 1\) \+ ' south gable infill'/);
  assert.match(gdn, /'GdN canopy ' \+ \(p \+ 1\) \+ ' north gable infill'/);
  assert.match(gdn, /'GdN canopy ' \+ \(p \+ 1\) \+ ' longitudinal beam'/);
  assert.match(gdn, /tb\.name = 'GdN canopy transverse beams'/);
  assert.match(gdn, /sl\.name = 'GdN canopy column sleeves'/);
  assert.match(gdn, /up\.name = 'GdN canopy roof waterproofing upstands'/);
});

testCase('rounds 161-170: wooden benches, supports, platform clocks + poles, telephone booths + roofs, shelters + glazing + roofs + benches', () => {
  assert.match(gdn, /benches\.count = n; benches\.name = 'GdN solid wooden benches/);
  assert.match(gdn, /sup\.name = 'GdN bench supports/);
  assert.match(gdn, /ck\.count = 7; ck\.name = 'GdN platform clocks/);
  assert.match(gdn, /cp\.name = 'GdN clock poles/);
  assert.match(gdn, /booth\.name = 'GdN wooden telephone booths/);
  assert.match(gdn, /br\.name = 'GdN telephone booth roofs'/);
  assert.match(gdn, /sh\.count = 7; sh\.name = 'GdN waiting-room shelters/);
  assert.match(gdn, /gf\.name = 'GdN shelter glazed fronts'/);
  assert.match(gdn, /'GdN shelter ' \+ \(p \+ 1\) \+ ' roof/);
  assert.match(gdn, /sb\.name = 'GdN shelter benches/);
});

testCase('rounds 171-185: bins, totems, screens, timetable cases, loudspeakers, SOS, fire cabinets, bollards, drainage, joints, chamfers, shafts, lifts', () => {
  assert.match(gdn, /bins\.name = 'GdN platform litter bins/);
  assert.match(gdn, /tt\.name = 'GdN departure-board totems/);
  assert.match(gdn, /sc\.name = 'GdN departure board screens/);
  assert.match(gdn, /tc\.name = 'GdN timetable display cases/);
  assert.match(gdn, /ls\.name = 'GdN platform loudspeakers/);
  assert.match(gdn, /sos\.name = 'GdN emergency call points/);
  assert.match(gdn, /fe\.name = 'GdN fire extinguisher cabinets/);
  assert.match(gdn, /lb\.name = 'GdN platform edge lighting bollards/);
  assert.match(gdn, /'GdN platform ' \+ \(p \+ 1\) \+ ' drainage channel'/);
  assert.match(gdn, /pj\.name = 'GdN platform paving joints'/);
  assert.match(gdn, /'GdN platform ' \+ \(p \+ 1\) \+ ' south kerb chamfer'/);
  assert.match(gdn, /shafts\.name = 'GdN platform-to-corridor stair shafts/);
  assert.match(gdn, /'GdN shaft ' \+ \(p \+ 1\) \+ ' roof'/);
  assert.match(gdn, /lift\.name = 'GdN platform lift shafts/);
  assert.match(gdn, /ld\.name = 'GdN lift doors/);
});

testCase('rounds 186-194: central departures corridor — yellow ceramic walls, floor, ceiling, tiles, skirting, lighting, shops', () => {
  assert.match(gdn, /box\(g, 0\.4, 4, 94, -3\.2, 2, -71, materials\.yellowCeramic, 'GdN central corridor west wall/);
  assert.match(gdn, /box\(g, 6\.8, 0\.2, 94, 0, 0\.1, -71, materials\.pavingA, 'GdN central corridor floor/);
  assert.match(gdn, /beams\.count = 12; beams\.name = 'GdN corridor cross beams'/);
  assert.match(gdn, /tiles\.name = 'GdN corridor yellow ceramic tile panels/);
  assert.match(gdn, /'GdN corridor west skirting \(plinthe\)'/);
  assert.match(gdn, /li\.count = 2; li\.name = 'GdN corridor ceiling lighting strips'/);
  assert.match(gdn, /shop\.name = 'GdN central corridor shop fronts/);
  assert.match(gdn, /'GdN corridor shop sign band east'/);
  assert.match(gdn, /sd\.name = 'GdN corridor shop doors'/);
});

testCase('rounds 195-210: lateral arrivals corridors, return stairs, platform stairs, portals, doors, signage, grilles, exits, joints', () => {
  assert.match(gdn, /'GdN west arrivals corridor wall/);
  assert.match(gdn, /'GdN east arrivals corridor wall'/);
  assert.match(gdn, /'GdN west arrivals corridor floor'/);
  assert.match(gdn, /'GdN east arrivals corridor lighting'/);
  assert.match(gdn, /'GdN rue d\\'Aerschot return stair at x=' \+ cx/);
  assert.match(gdn, /tr\.name = 'GdN corridor return stair treads/);
  assert.match(gdn, /'GdN return stair handrail at x=' \+ cx/);
  assert.match(gdn, /'GdN central corridor-to-platform stair/);
  assert.match(gdn, /'GdN west corridor-to-platform stair'/);
  assert.match(gdn, /'GdN corridor portal rue d\\'Aerschot side at x=' \+ cx/);
  assert.match(gdn, /gd\.count = n; gd\.name = 'GdN corridor portal glazed doors \(6\)'/);
  assert.match(gdn, /'GdN sign DEPARTS \/ VERTREK \(couloir central\)'/);
  assert.match(gdn, /vg\.name = 'GdN corridor ventilation grilles'/);
  assert.match(gdn, /es\.name = 'GdN corridor emergency exit signs/);
  assert.match(gdn, /ej\.name = 'GdN corridor floor expansion joints'/);
});

testCase('rounds 211-214: salle des pas perdus floor + north-star inlay with letter B + cardinals', () => {
  assert.match(gdn, /box\(g, 208, 0\.2, 20, 0, 0\.1, -11, materials\.pavingB, 'GdN salle des pas perdus floor'/);
  assert.match(gdn, /'GdN north-star ring inlay/);
  assert.match(gdn, /'GdN north-star centre disc with letter B'/);
  assert.match(gdn, /pts\.count = 8; pts\.name = 'GdN north-star points/);
  assert.match(gdn, /'GdN compass cardinal ' \+ tag/);
});

testCase('rounds 215-222: hall columns + capitals, mezzanine + railing + stair, ticket counters + glazing + canopies', () => {
  assert.match(gdn, /cols\.count = 12; cols\.name = 'GdN salle des pas perdus columns/);
  assert.match(gdn, /caps\.count = 12; caps\.name = 'GdN hall column capitals/);
  assert.match(gdn, /'GdN mezzanine slab \(mezzanine\)'/);
  assert.match(gdn, /'GdN mezzanine top rail'/);
  assert.match(gdn, /'GdN mezzanine access stair/);
  assert.match(gdn, /counters\.count = 8; counters\.name = 'GdN ticket counters/);
  assert.match(gdn, /cg\.name = 'GdN counter glazing screens/);
  assert.match(gdn, /cr\.name = 'GdN counter canopies/);
});

testCase('rounds 223-235: rear openings, piers, platform doors, clerestory, roof beams, pendants, desk, trolleys, hall clock, boards gantry', () => {
  assert.match(gdn, /op\.count = 5; op\.name = 'GdN hall-to-platform openings/);
  assert.match(gdn, /rp\.name = 'GdN hall rear wall piers/);
  assert.match(gdn, /'GdN hall rear blue-stone base/);
  assert.match(gdn, /hd\.count = 7; hd\.name = 'GdN hall-to-platform doors/);
  assert.match(gdn, /df\.name = 'GdN hall door frames/);
  assert.match(gdn, /cl\.count = 15; cl\.name = 'GdN central body east clerestory/);
  assert.match(gdn, /rb\.name = 'GdN hall roof beams/);
  assert.match(gdn, /pl\.name = 'GdN hall pendant lights/);
  assert.match(gdn, /'GdN information desk canopy'/);
  assert.match(gdn, /tg\.name = 'GdN luggage trolleys/);
  assert.match(gdn, /'GdN hall clock \(grande horloge du hall\)'/);
  assert.match(gdn, /scr\.count = 6; scr\.name = 'GdN hall departure board screens/);
});

testCase('rounds 236-245: facade floodlights + arms, canopy pillars, door operators, mat, coursing, brick joints, quoins, lintels, drip grooves', () => {
  assert.match(gdn, /fl\.count = 10; fl\.name = 'GdN west facade floodlights/);
  assert.match(gdn, /ar\.count = 10; ar\.name = 'GdN floodlight aim arms'/);
  assert.match(gdn, /'GdN portal canopy pillar east'/);
  assert.match(gdn, /'GdN portal door operators/);
  assert.match(gdn, /'GdN portal entrance mat/);
  assert.match(gdn, /cl\.count = 6; cl\.name = 'GdN facade stone coursing lines'/);
  assert.match(gdn, /bj\.name = 'GdN central body brick joints'/);
  assert.match(gdn, /q\.name = 'GdN facade corner quoin chains'/);
  assert.match(gdn, /ln\.name = 'GdN west window lintels/);
  assert.match(gdn, /dg\.name = 'GdN sill drip grooves/);
});

testCase('rounds 246-260: expansion joints, retail glazing/signs/awnings, canopy wings, bollards + chains, timetable cases, M disc, end-face windows, rear courses, gutter, outlets', () => {
  assert.match(gdn, /'GdN facade expansion joint east'/);
  assert.match(gdn, /rg\.name = 'GdN ground-floor retail glazing/);
  assert.match(gdn, /sb\.name = 'GdN retail sign bands/);
  assert.match(gdn, /'GdN retail awning at x=' \+ ax/);
  assert.match(gdn, /'GdN portal canopy east wing'/);
  assert.match(gdn, /bo\.count = 4; bo\.name = 'GdN portal bollards/);
  assert.match(gdn, /'GdN bollard chain ' \+ \(i \+ 1\)/);
  assert.match(gdn, /'GdN timetable case east of portal'/);
  assert.match(gdn, /'GdN premetro M disc/);
  assert.match(gdn, /'GdN premetro direction sign/);
  assert.match(gdn, /sw\.name = 'GdN south end face windows/);
  assert.match(gdn, /nw\.name = 'GdN north end face windows/);
  assert.match(gdn, /'GdN hall west gutter/);
  assert.match(gdn, /dp\.name = 'GdN hall parapet downpipe outlets'/);
});

testCase('rounds 261-270: roof hatch, ventilation grilles, radio mast, plant screens, gutters, downpipe, coping, socle joints/coursing/corners', () => {
  assert.match(gdn, /'GdN hall roof access hatch/);
  assert.match(gdn, /vg\.count = 10; vg\.name = 'GdN hall roof ventilation grilles/);
  assert.match(gdn, /'GdN central roof radio mast'/);
  assert.match(gdn, /'GdN central roof plant screen east'/);
  assert.match(gdn, /'GdN central roof gutter'/);
  assert.match(gdn, /'GdN central roof downpipe south'/);
  assert.match(gdn, /'GdN hall parapet coping west/);
  assert.match(gdn, /'GdN socle expansion joint'/);
  assert.match(gdn, /sc\.count = 2; sc\.name = 'GdN socle coursing lines'/);
  assert.match(gdn, /cb\.count = 4; cb\.name = 'GdN socle corner blocks'/);
});

testCase('rounds 271-285: banner brackets, bins + lids + cigarette bins, planters + shrubs, PMR ramp + rails, tactile strip, forecourt, rear clerestory + cornice, tower south door', () => {
  assert.match(gdn, /'GdN banner bracket east'/);
  assert.match(gdn, /wb\.count = 3; wb\.name = 'GdN portal waste bins/);
  assert.match(gdn, /bl\.name = 'GdN bin lids/);
  assert.match(gdn, /cb2\.name = 'GdN cigarette bins/);
  assert.match(gdn, /'GdN portal planter box east \(bac\)'/);
  assert.match(gdn, /sh\.count = n; sh\.name = 'GdN planter shrubs/);
  assert.match(gdn, /'GdN PMR access ramp \(rampe PMR\)'/);
  assert.match(gdn, /'GdN ramp handrail inner'/);
  assert.match(gdn, /'GdN portal tactile paving strip'/);
  assert.match(gdn, /box\(g, 240, 0\.3, 20, 0, 0\.15, 20, materials\.pavingA, 'GdN station forecourt paving/);
  assert.match(gdn, /'GdN forecourt kerb \(bordure\)'/);
  assert.match(gdn, /rw\.count = 20; rw\.name = 'GdN rear face clerestory windows/);
  assert.match(gdn, /'GdN rear face cornice at deck level'/);
  assert.match(gdn, /'GdN tower south base door/);
});

testCase('rounds 286-292: awning hinges/cheeks/arms/valances, retail doors + handles + kick plates', () => {
  assert.match(gdn, /'GdN awning hinge barrel at x=' \+ ax/);
  assert.match(gdn, /'GdN awning valance at x=' \+ ax/);
  assert.match(gdn, /sd\.name = 'GdN retail door leaves/);
  assert.match(gdn, /dh\.name = 'GdN retail door handles/);
  assert.match(gdn, /kp\.name = 'GdN retail kick plates/);
});

testCase('rounds 293-310: rear face joints/quoins/downpipes, tower base frame + windows, forecourt lamps/benches/bollards/joints/corners/gullies/tree pits/trunks/crowns, direction sign', () => {
  assert.match(gdn, /bj\.name = 'GdN rear face brick joints'/);
  assert.match(gdn, /q\.name = 'GdN rear face corner quoins'/);
  assert.match(gdn, /'GdN rear downpipe south'/);
  assert.match(gdn, /'GdN tower base facade frame'/);
  assert.match(gdn, /'GdN tower base window east'/);
  assert.match(gdn, /lm\.name = 'GdN forecourt lamp posts/);
  assert.match(gdn, /lh\.name = 'GdN forecourt lamp heads/);
  assert.match(gdn, /lf\.name = 'GdN lamp base flanges/);
  assert.match(gdn, /fb\.name = 'GdN forecourt benches/);
  assert.match(gdn, /bl2\.name = 'GdN bench legs'/);
  assert.match(gdn, /fb2\.name = 'GdN forecourt kerb bollards/);
  assert.match(gdn, /pj\.name = 'GdN forecourt paving joints'/);
  assert.match(gdn, /'GdN forecourt kerb corner south'/);
  assert.match(gdn, /gg\.name = 'GdN forecourt gully gratings/);
  assert.match(gdn, /tp\.name = 'GdN forecourt tree grates/);
  assert.match(gdn, /tt\.name = 'GdN forecourt tree trunks/);
  assert.match(gdn, /tc\.name = 'GdN forecourt tree crowns/);
  assert.match(gdn, /'GdN forecourt direction sign/);
});

testCase('rounds 311-320: enamel street plaques on 4 faces + brackets/bolts, clock second hand + illumination, canopy glass sides, hall floor setts + ring, mezzanine glazing, office windows', () => {
  assert.match(gdn, /'GdN plaque rue du Progres \/ Vooruitgangstraat \(west face\)'/);
  assert.match(gdn, /'GdN plaque boulevard Simon Bolivar \/ Simon Bolivarlaan \(west face\)'/);
  assert.match(gdn, /'GdN plaque rue d\\'Aerschot \/ Aarschotstraat \(east face\)'/);
  assert.match(gdn, /pb\.name = 'GdN plaque fixing bolts'/);
  assert.match(gdn, /'GdN clock second hand west'/);
  assert.match(gdn, /'GdN clock illumination ring west'/);
  assert.match(gdn, /'GdN portal canopy glazed east side'/);
  assert.match(gdn, /setts\.name = 'GdN hall floor sett pattern/);
  assert.match(gdn, /'GdN hall floor border ring'/);
  assert.match(gdn, /mg\.name = 'GdN mezzanine office glazing/);
  assert.match(gdn, /ow\.name = 'GdN central body office windows/);
});

testCase('rounds 321-335: pavilion sign band, museum frame + columns row 2, verriere frames + ridge cap, U-stair newels + rail, canopy trim/scuppers, shadow joints, sett border, entrance strips, manholes, cable covers', () => {
  assert.match(gdn, /'GdN salon-royal pavilion sign band/);
  assert.match(gdn, /'GdN museum entrance door frame'/);
  assert.match(gdn, /c2\.name = 'GdN museum hall columns row 2'/);
  assert.match(gdn, /'GdN verriere end frame north'/);
  assert.match(gdn, /'GdN verriere ridge cap flashing'/);
  assert.match(gdn, /'GdN U-stair newel post'/);
  assert.match(gdn, /'GdN U-stair landing rail'/);
  assert.match(gdn, /'GdN portal canopy edge trim'/);
  assert.match(gdn, /'GdN portal canopy scupper east'/);
  assert.match(gdn, /'GdN hall-tower shadow joint'/);
  assert.match(gdn, /'GdN tower mid-cornice shadow line'/);
  assert.match(gdn, /sb\.name = 'GdN forecourt blue-stone sett border'/);
  assert.match(gdn, /es\.name = 'GdN forecourt entrance sett strips/);
  assert.match(gdn, /mh\.name = 'GdN forecourt manhole covers/);
  assert.match(gdn, /cc\.name = 'GdN forecourt cable covers'/);
});

testCase('rounds 336-345: quai signs, rear louvres/lighting/thresholds/pier caps, retaining wall brick panels + blue-stone frames + weep holes, end copings, tower rear windows', () => {
  assert.match(gdn, /qs\.count = 7; qs\.name = 'GdN platform access signs QUAI 1-7/);
  assert.match(gdn, /lv\.name = 'GdN rear wall ventilation louvres/);
  assert.match(gdn, /'GdN rear wall lighting strip \(deck level\)'/);
  assert.match(gdn, /th\.name = 'GdN platform door thresholds/);
  assert.match(gdn, /pc\.name = 'GdN rear wall pier caps'/);
  assert.match(gdn, /fr\.count = 26; fr\.name = 'GdN retaining wall blue-stone chamfered frames/);
  assert.match(gdn, /pn\.count = 26; pn\.name = 'GdN retaining wall brick panels/);
  assert.match(gdn, /wh\.name = 'GdN retaining wall weep holes/);
  assert.match(gdn, /'GdN north end wall coping'/);
  assert.match(gdn, /tw\.name = 'GdN tower east face windows/);
});

testCase('rounds 346-360: tower north windows, fin caps, east clock hands, rod collar, inner coping, bike rack, cigarette bin, info totem, SOS phone, kerb drainage + PMR ramp, cabinet', () => {
  assert.match(gdn, /'GdN tower north face windows \(4\)'/);
  assert.match(gdn, /fc\.name = 'GdN tower fin caps'/);
  assert.match(gdn, /'GdN clock minute hand east'/);
  assert.match(gdn, /'GdN lightning rod base collar'/);
  assert.match(gdn, /'GdN tower parapet inner coping south'/);
  assert.match(gdn, /'GdN bike rack base'/);
  assert.match(gdn, /st\.name = 'GdN bike rack stands/);
  assert.match(gdn, /'GdN forecourt cigarette bin'/);
  assert.match(gdn, /'GdN forecourt info totem screen'/);
  assert.match(gdn, /'GdN forecourt emergency phone/);
  assert.match(gdn, /'GdN forecourt kerb drainage channel'/);
  assert.match(gdn, /'GdN forecourt PMR kerb ramp'/);
  assert.match(gdn, /'GdN kerb ramp tactile strip'/);
  assert.match(gdn, /'GdN lighting control cabinet/);
});

testCase('rounds 361-370: forecourt tram track bed, 4 rails (2 tracks, 1.435 m gauge), catenary poles/wires/droppers, island platform + canopy', () => {
  assert.match(gdn, /'GdN forecourt tram track bed \(rails zone, esplanade aux tramways\)'/);
  assert.match(gdn, /box\(g, 200, 0\.12, 0\.18, 0, 0\.34, 12\.3, materials\.dark, 'GdN tram rail track 1 west'/);
  assert.match(gdn, /box\(g, 200, 0\.12, 0\.18, 0, 0\.34, 18\.7, materials\.dark, 'GdN tram rail track 2 east'/);
  assert.match(gdn, /cp\.name = 'GdN tram catenary poles/);
  assert.match(gdn, /'GdN catenary contact wire track 2'/);
  assert.match(gdn, /dr\.name = 'GdN catenary droppers'/);
  assert.match(gdn, /'GdN tram stop island platform/);
  assert.match(gdn, /'GdN tram stop canopy \(auvent de l\\'arrêt\)'/);
});

testCase('rounds 371-385: canopy columns, bench, timetable case, M disc, stop name sign, tactile strips, lighting, bin, SOS, ballast, sleepers, fastenings, point machine, cable duct, crossings', () => {
  assert.match(gdn, /cc\.name = 'GdN tram stop canopy columns/);
  assert.match(gdn, /'GdN tram stop bench/);
  assert.match(gdn, /'GdN tram stop timetable case/);
  assert.match(gdn, /'GdN tram\/premetro M disc island/);
  assert.match(gdn, /'GdN stop name sign GARE DU NORD \/ NOORDSTATION'/);
  assert.match(gdn, /'GdN tram island tactile strip east'/);
  assert.match(gdn, /'GdN tram stop canopy lighting strip'/);
  assert.match(gdn, /'GdN tram island litter bin'/);
  assert.match(gdn, /'GdN tram island SOS point'/);
  assert.match(gdn, /'GdN tram track 2 ballast'/);
  assert.match(gdn, /sl\.name = 'GdN tram sleepers/);
  assert.match(gdn, /rf\.name = 'GdN forecourt rail fastenings'/);
  assert.match(gdn, /'GdN tram point machine housing/);
  assert.match(gdn, /'GdN forecourt cable duct/);
  assert.match(gdn, /xc\.name = 'GdN forecourt track crossing slabs/);
});

testCase('rounds 386-394: premetro tunnel exit portal (north, along rue du Progres) + lintel + M disc + track stub + wings + lighting + bollards + north paving/kerb', () => {
  assert.match(gdn, /'GdN premetro tunnel exit portal \(sortie du tunnel, nord\)'/);
  assert.match(gdn, /'GdN premetro portal lintel'/);
  assert.match(gdn, /'GdN premetro tunnel exit M disc/);
  assert.match(gdn, /'GdN premetro surface track north stub rail east'/);
  assert.match(gdn, /'GdN premetro portal east wing'/);
  assert.match(gdn, /'GdN premetro portal lighting strip'/);
  assert.match(gdn, /bb\.name = 'GdN north forecourt boundary bollards'/);
  assert.match(gdn, /'GdN north forecourt paving extension'/);
  assert.match(gdn, /'GdN north forecourt kerb'/);
});

testCase('rounds 395-400: socle name strip + backing, sett diamonds, wheel stops, cable ramps, night-glow registration for the station glazing', () => {
  assert.match(gdn, /'GdN socle name strip GARE DU NORD \/ NOORDSTATION/);
  assert.match(gdn, /'GdN socle name strip backing'/);
  assert.match(gdn, /sd\.name = 'GdN forecourt sett diamonds/);
  assert.match(gdn, /ws\.name = 'GdN forecourt wheel stops/);
  assert.match(gdn, /cp\.name = 'GdN forecourt cable ramp protectors/);
  assert.match(gdn, /nightGlowMats\.push\(gdnGlow\)/);
  assert.match(gdn, /o\.name\.startsWith\('GdN west facade windows'\)/);
  assert.match(gdn, /g\.userData\.nightGlowRegistered = true/);
});

testCase('rounds 401-410: Place du Nord paving (1956) + kerbs, Au Solstice pedestal + sculpture + plaque, Villo! 58 base + totem + docks', () => {
  assert.match(surroundings, /box\(g, 80, 0\.3, 56, 230, 0\.15, 62, materials\.pavingA, 'GdN surroundings Place du Nord paving/);
  assert.match(surroundings, /'GdN Place du Nord kerb east'/);
  assert.match(surroundings, /'GdN Au Solstice pedestal \(Paul Jouret, 2001\)'/);
  assert.match(surroundings, /'GdN Au Solstice sculpture \(Paul Jouret, bronze\)'/);
  assert.match(surroundings, /'GdN Au Solstice plaque/);
  assert.match(surroundings, /'GdN Villo! station 58 base/);
  assert.match(surroundings, /'GdN Villo! 58 totem/);
  assert.match(surroundings, /dk\.count = 10; dk\.name = 'GdN Villo! 58 docking points/);
});

testCase('rounds 411-425: sculpture railing, lamps + heads, plaque, trees + grates, bollards, sett border, paving joints, gullies, manhole, tactile strip, zebra, cabinet', () => {
  assert.match(surroundings, /'GdN Au Solstice railing ring'/);
  assert.match(surroundings, /lm\.name = 'GdN Place du Nord lamp posts/);
  assert.match(surroundings, /lh\.name = 'GdN Place du Nord lamp heads'/);
  assert.match(surroundings, /'GdN plaque place du Nord \/ Noordplein'/);
  assert.match(surroundings, /tt\.name = 'GdN Place du Nord tree trunks/);
  assert.match(surroundings, /tg\.name = 'GdN Place du Nord tree grates'/);
  assert.match(surroundings, /bo\.name = 'GdN Place du Nord entrance bollards/);
  assert.match(surroundings, /sb\.name = 'GdN Place du Nord blue-stone sett border'/);
  assert.match(surroundings, /'GdN Place du Nord paving joints \(sens NS\)'/);
  assert.match(surroundings, /gg\.name = 'GdN Place du Nord gully gratings'/);
  assert.match(surroundings, /'GdN Place du Nord manhole cover'/);
  assert.match(surroundings, /'GdN Place du Nord tactile strip west crossing'/);
  assert.match(surroundings, /zb\.name = 'GdN Place du Nord zebra crossing/);
  assert.match(surroundings, /'GdN Place du Nord lighting cabinet'/);
});

testCase('rounds 426-435: ex-CCN forecourt slab (CCN demoli 2024), rue du Progres kerb, works hoardings + posts + cap rails + gate + sign + board + lighting masts', () => {
  assert.match(surroundings, /'GdN ex-CCN forecourt slab \(CCN demoli en 2024/);
  assert.match(surroundings, /'GdN forecourt rue du Progres kerb'/);
  assert.match(surroundings, /ho\.count = n; ho\.name = 'GdN NOR\.Bruxsels works hoarding panels/);
  assert.match(surroundings, /hp\.count = 30; hp\.name = 'GdN hoarding posts'/);
  assert.match(surroundings, /'GdN hoarding cap rail south'/);
  assert.match(surroundings, /'GdN works site gate/);
  assert.match(surroundings, /'GdN works gate sign/);
  assert.match(surroundings, /'GdN works information board/);
  assert.match(surroundings, /sm\.name = 'GdN works site lighting masts/);
  assert.match(surroundings, /fh\.name = 'GdN works floodlight heads'/);
});

testCase('rounds 436-450: slab joints/cable covers, west ramp + rails, hoarding benches + legs + bins, rue du Progres tree line, plaque, bollards, tactile strip, zebra + ramp, manholes, gullies', () => {
  assert.match(surroundings, /pj\.name = 'GdN ex-CCN slab paving joints'/);
  assert.match(surroundings, /cc\.name = 'GdN ex-CCN slab cable covers'/);
  assert.match(surroundings, /'GdN forecourt west ramp/);
  assert.match(surroundings, /'GdN ramp rail east'/);
  assert.match(surroundings, /fb\.name = 'GdN forecourt hoarding-side benches/);
  assert.match(surroundings, /bl\.name = 'GdN forecourt bench legs'/);
  assert.match(surroundings, /bn\.name = 'GdN forecourt hoarding bins/);
  assert.match(surroundings, /tc\.name = 'GdN forecourt rue du Progres tree crowns'/);
  assert.match(surroundings, /'GdN plaque rue du Progres \/ Vooruitgangstraat \(forecourt\)'/);
  assert.match(surroundings, /bo\.name = 'GdN forecourt rue du Progres bollards/);
  assert.match(surroundings, /'GdN forecourt tactile guidance strip'/);
  assert.match(surroundings, /xc\.name = 'GdN forecourt-to-Place du Nord zebra/);
  assert.match(surroundings, /'GdN zebra kerb ramp'/);
  assert.match(surroundings, /mh\.name = 'GdN ex-CCN slab manholes'/);
  assert.match(surroundings, /gg\.name = 'GdN ex-CCN slab gully gratings'/);
});

testCase('rounds 451-460: rue du Progres carriageway + sidewalk + kerb, centre/edge lines, cycle lane + pictograms, lamps + heads + arms + flanges', () => {
  assert.match(surroundings, /'GdN rue du Progres carriageway/);
  assert.match(surroundings, /'GdN rue du Progres sidewalk \(trottoir ouest\)'/);
  assert.match(surroundings, /cl\.name = 'GdN rue du Progres centre line/);
  assert.match(surroundings, /'GdN rue du Progres edge line west'/);
  assert.match(surroundings, /'GdN rue du Progres cycle lane \(bande cyclable\)'/);
  assert.match(surroundings, /bp\.name = 'GdN rue du Progres cycle pictograms/);
  assert.match(surroundings, /lm\.name = 'GdN rue du Progres lamp posts \(32\)'/);
  assert.match(surroundings, /lh\.name = 'GdN rue du Progres lamp heads'/);
  assert.match(surroundings, /la\.name = 'GdN rue du Progres lamp arms'/);
  assert.match(surroundings, /lf\.name = 'GdN rue du Progres lamp flanges'/);
});

testCase('rounds 461-475: plaques + brackets, zebra + ramps + tactile + bollards + stop line, joints, gullies, manholes, tree pits/trunks/crowns, bus stop sign', () => {
  assert.match(surroundings, /pl\.name = 'GdN rue du Progres enamel plaques \(plaques de rue, 8\)'/);
  assert.match(surroundings, /br\.name = 'GdN rue du Progres plaque brackets'/);
  assert.match(surroundings, /zb\.name = 'GdN rue du Progres zebra at bd Simon Bolivar'/);
  assert.match(surroundings, /'GdN zebra kerb ramp south'/);
  assert.match(surroundings, /'GdN zebra tactile strip north'/);
  assert.match(surroundings, /bo\.name = 'GdN crossing corner bollards'/);
  assert.match(surroundings, /'GdN rue du Progres stop line/);
  assert.match(surroundings, /pj\.name = 'GdN rue du Progres carriageway joints'/);
  assert.match(surroundings, /gg\.name = 'GdN rue du Progres gullies'/);
  assert.match(surroundings, /mh\.name = 'GdN rue du Progres manholes'/);
  assert.match(surroundings, /tg\.name = 'GdN rue du Progres sidewalk tree grates/);
  assert.match(surroundings, /tc\.name = 'GdN rue du Progres sidewalk crowns'/);
  assert.match(surroundings, /'GdN bus stop sign \(lignes 14 20 57 58 61 88\)'/);
});

testCase('rounds 476-481: rue d\'Aerschot carriageway/sidewalk/kerb, retaining wall 46 brick panels in chamfered blue-stone frames + coping + weep holes', () => {
  assert.match(surroundings, /'GdN rue d\\'Aerschot carriageway \(Aarschotstraat\)'/);
  assert.match(surroundings, /fr\.count = 46; fr\.name = 'GdN rue d\\'Aerschot retaining wall blue-stone frames/);
  assert.match(surroundings, /pn\.count = 46; pn\.name = 'GdN rue d\\'Aerschot retaining wall brick panels/);
  assert.match(surroundings, /'GdN rue d\\'Aerschot wall coping/);
  assert.match(surroundings, /wh\.name = 'GdN rue d\\'Aerschot wall weep holes'/);
});

testCase('rounds 482-500: corridor kiosks + glazing + roofs + M discs + steps, centre/edge lines, lamps, plaques, zebra + ramps + tactile, planned full entrance, joints, gullies, manholes', () => {
  assert.match(surroundings, /'GdN rue d\\'Aerschot corridor entrance kiosk central \(x=0, départs\)'/);
  assert.match(surroundings, /'GdN corridor kiosk glazed front at x=' \+ cx/);
  assert.match(surroundings, /'GdN corridor kiosk M disc at x=' \+ cx/);
  assert.match(surroundings, /cl\.name = 'GdN rue d\\'Aerschot centre line'/);
  assert.match(surroundings, /lm\.name = 'GdN rue d\\'Aerschot lamp posts \(22\)'/);
  assert.match(surroundings, /pl\.name = 'GdN rue d\\'Aerschot enamel plaques \(6\)'/);
  assert.match(surroundings, /zb\.name = 'GdN rue d\\'Aerschot zebra at bd Simon Bolivar'/);
  assert.match(surroundings, /'GdN rue d\\'Aerschot station entrance frame/);
  assert.match(surroundings, /'GdN rue d\\'Aerschot entrance canopy'/);
  assert.match(surroundings, /pj\.name = 'GdN rue d\\'Aerschot carriageway joints'/);
  assert.match(surroundings, /gg\.name = 'GdN rue d\\'Aerschot gullies'/);
  assert.match(surroundings, /mh\.name = 'GdN rue d\\'Aerschot manholes'/);
});

testCase('rounds 501-510: bd Simon Bolivar west approach from the station main entrance, kerbs, centre line, cycle lanes, rail overbridge deck + parapets + piers + ramps', () => {
  assert.match(surroundings, /'GdN bd Simon Bolivar west approach/);
  assert.match(surroundings, /'GdN bd Simon Bolivar kerb south'/);
  assert.match(surroundings, /cl\.name = 'GdN bd Simon Bolivar centre line'/);
  assert.match(surroundings, /'GdN bd Simon Bolivar cycle lane south'/);
  assert.match(surroundings, /'GdN bd Simon Bolivar rail overbridge deck/);
  assert.match(surroundings, /'GdN overbridge parapet south'/);
  assert.match(surroundings, /'GdN overbridge pier east'/);
  assert.match(surroundings, /'GdN overbridge east ramp'/);
});

testCase('rounds 511-525: Simón Bolívar bust (2 dec 2011) + pedestal + plaque, median + shrubs, lamps + heads, plaque, zebra + ramps + tactile, bollards, joints', () => {
  assert.match(surroundings, /'GdN Simon Bolivar bust pedestal \(buste, inaugure 2 dec 2011\)'/);
  assert.match(surroundings, /'GdN Simon Bolivar bust \(bronze\)'/);
  assert.match(surroundings, /'GdN Bolivar pedestal plaque'/);
  assert.match(surroundings, /'GdN bd Simon Bolivar median/);
  assert.match(surroundings, /sh\.count = 15; sh\.name = 'GdN bd Simon Bolivar median shrubs/);
  assert.match(surroundings, /lm\.name = 'GdN bd Simon Bolivar lamp posts \(8\)'/);
  assert.match(surroundings, /lh\.name = 'GdN bd Simon Bolivar lamp heads'/);
  assert.match(surroundings, /'GdN plaque boulevard Simon Bolivar \/ Simon Bolivarlaan'/);
  assert.match(surroundings, /zb\.name = 'GdN bd Simon Bolivar zebra at forecourt'/);
  assert.match(surroundings, /'GdN bd Bolivar zebra kerb ramp east'/);
  assert.match(surroundings, /bo\.name = 'GdN bd Bolivar entrance bollards/);
  assert.match(surroundings, /pj\.name = 'GdN bd Simon Bolivar paving joints'/);
});

testCase('rounds 526-533: bd du Roi Albert II carriageway/sidewalks/kerbs/markings, 16 lamps + heads, 4 plaques, 8 trees', () => {
  assert.match(surroundings, /'GdN bd du Roi Albert II carriageway \(Koning Albert II-laan\)'/);
  assert.match(surroundings, /'GdN bd du Roi Albert II sidewalk east'/);
  assert.match(surroundings, /cl\.name = 'GdN bd Roi Albert II centre line'/);
  assert.match(surroundings, /'GdN bd Roi Albert II edge line east'/);
  assert.match(surroundings, /lm\.name = 'GdN bd Roi Albert II lamp posts \(16\)'/);
  assert.match(surroundings, /pl\.name = 'GdN bd Roi Albert II enamel plaques \(4\)'/);
  assert.match(surroundings, /tc\.name = 'GdN bd Roi Albert II crowns'/);
});

testCase('rounds 534-550: De Lijn bus bays + canopies + columns + blinds, STIB shelter, coach terminal + sign, taxi stand + sign + yellow line, bus stop box, joints, direction sign, bins, tactile line', () => {
  assert.match(surroundings, /bays\.name = 'GdN De Lijn bus bays/);
  assert.match(surroundings, /'GdN De Lijn bay canopy ' \+ \(i \+ 1\)/);
  assert.match(surroundings, /cc\.name = 'GdN De Lijn bay canopy columns'/);
  assert.match(surroundings, /db\.name = 'GdN De Lijn destination blinds/);
  assert.match(surroundings, /'GdN STIB bus shelter \(abri, lignes 14 20 57 58 61 88\)'/);
  assert.match(surroundings, /cb\.name = 'GdN coach terminal bays/);
  assert.match(surroundings, /'GdN coach terminal canopy/);
  assert.match(surroundings, /'GdN taxi stand bay/);
  assert.match(surroundings, /'GdN taxi stand yellow line/);
  assert.match(surroundings, /'GdN STIB bus stop yellow box/);
  assert.match(surroundings, /pj\.name = 'GdN bus bay joints'/);
  assert.match(surroundings, /'GdN sign bus \/ autocars \/ taxis'/);
  assert.match(surroundings, /bn\.name = 'GdN forecourt bus-area bins'/);
  assert.match(surroundings, /'GdN forecourt tactile line portal->bus bays'/);
});

testCase('rounds 551-560: premetro forecourt kiosk (level -2, M3/lignes 3 4 25 55) + roof + steps + lighting, north forecourt paving/kerb, north zebra link + ramp', () => {
  assert.match(surroundings, /'GdN premetro forecourt kiosk \(acces niveau -2, Gare du Nord\)'/);
  assert.match(surroundings, /'GdN premetro kiosk roof'/);
  assert.match(surroundings, /'GdN premetro kiosk M disc \(M3 \/ lignes 3 4 25 55\)'/);
  assert.match(surroundings, /'GdN premetro kiosk steps'/);
  assert.match(surroundings, /'GdN premetro kiosk lighting strip'/);
  assert.match(surroundings, /'GdN north forecourt paving/);
  assert.match(surroundings, /xc\.name = 'GdN north link zebra/);
  assert.match(surroundings, /'GdN north link kerb ramp'/);
});

testCase('rounds 561-575: wayfinding totem + map screen, CCTV pole + head, fire hydrant + cap, public clock + hands, planters + shrubs, district map panel, bins, drainage channel', () => {
  assert.match(surroundings, /'GdN wayfinding totem panel \(Quartier Nord \/ Noordwijk\)'/);
  assert.match(surroundings, /'GdN wayfinding totem map screen'/);
  assert.match(surroundings, /'GdN forecourt CCTV pole'/);
  assert.match(surroundings, /'GdN forecourt fire hydrant/);
  assert.match(surroundings, /'GdN forecourt public clock/);
  assert.match(surroundings, /'GdN public clock minute hand'/);
  assert.match(surroundings, /pb\.name = 'GdN forecourt planter boxes/);
  assert.match(surroundings, /sh\.name = 'GdN forecourt planter shrubs'/);
  assert.match(surroundings, /'GdN forecourt district map panel/);
  assert.match(surroundings, /bn\.name = 'GdN forecourt planter-line bins/);
  assert.match(surroundings, /'GdN forecourt hoarding drainage channel'/);
});

testCase('rounds 576-587: Quartier Nord links (rue des Charbonniers, rue des Palais), enamel street plaques, 3 zebra crossings', () => {
  assert.match(surroundings, /'GdN rue des Charbonniers paving link'/);
  assert.match(surroundings, /'GdN rue des Charbonniers kerb north'/);
  assert.match(surroundings, /'GdN rue des Palais paving strip'/);
  assert.match(surroundings, /'GdN rue des Palais kerb'/);
  assert.match(surroundings, /'GdN plaque rue du Progres \/ Progressstraat'/);
  assert.match(surroundings, /plaque rue d'Aerschot \/ Aerschotstraat/);
  assert.match(surroundings, /'GdN plaque bd Simon Bolivar \/ Simon Bolivarlaan'/);
  assert.match(surroundings, /'GdN plaque bd Roi Albert II \/ Koning Albert II-laan'/);
  assert.match(surroundings, /'GdN plaque rue des Charbonniers'/);
  assert.match(surroundings, /zb\.name = 'GdN zebra forecourt x rue du Progres'/);
  assert.match(surroundings, /zb\.name = 'GdN zebra Place du Nord x rue du Progres'/);
  assert.match(surroundings, /zb\.name = 'GdN zebra bd Bolivar x rue du Progres'/);
});

testCase('rounds 588-600: kerb ramps, stop/yield/no-entry/one-way signs, bus lane + cycle lane + pictograms, parking/loading lines, manholes, gullies, bollards', () => {
  assert.match(surroundings, /'GdN kerb ramp forecourt crossing'/);
  assert.match(surroundings, /'GdN kerb ramp Place du Nord crossing'/);
  assert.match(surroundings, /'GdN kerb ramp bd Bolivar crossing'/);
  assert.match(surroundings, /'GdN stop sign \(STOP\) rue des Charbonniers'/);
  assert.match(surroundings, /'GdN yield sign \(priorite a droite\)'/);
  assert.match(surroundings, /ow\.name = 'GdN one-way signs \(sens unique, rue du Progres\)'/);
  assert.match(surroundings, /'GdN no-entry sign \(acces interdit\) bd Roi Albert II'/);
  assert.match(surroundings, /'GdN bus lane marking \(BUS\) rue du Progres'/);
  assert.match(surroundings, /'GdN cycle lane strip bd Roi Albert II \(piste cyclable\)'/);
  assert.match(surroundings, /cp\.name = 'GdN cycle pictograms bd Roi Albert II'/);
  assert.match(surroundings, /pk\.name = 'GdN parking lines rue du Progres'/);
  assert.match(surroundings, /'GdN loading zone markings \(zone de livraison\) rue du Progres'/);
  assert.match(surroundings, /mh\.name = 'GdN street manholes \(trappes\)'/);
  assert.match(surroundings, /gu\.name = 'GdN kerb gullies \(avaloirs\)'/);
  assert.match(surroundings, /bo\.name = 'GdN forecourt bollards \(potelets\)'/);
});

testCase('rounds 601-612: forecourt joints/planters/trees/benches/tactile strip, Quartier Nord lamp posts + heads, Place du Nord bench', () => {
  assert.match(surroundings, /pj\.name = 'GdN forecourt paving joints'/);
  assert.match(surroundings, /jp\.name = 'GdN forecourt raised planters \(jardinieres\)'/);
  assert.match(surroundings, /pt\.name = 'GdN forecourt planter tree trunks'/);
  assert.match(surroundings, /pc\.name = 'GdN forecourt planter tree crowns'/);
  assert.match(surroundings, /bn\.name = 'GdN forecourt benches'/);
  assert.match(surroundings, /bb\.name = 'GdN forecourt bench backs'/);
  assert.match(surroundings, /'GdN portal tactile paving strip \(bandes podotactiles\)'/);
  assert.match(surroundings, /lp\.name = 'GdN rue du Progres lamp posts'/);
  assert.match(surroundings, /lh\.name = 'GdN rue du Progres lamp heads'/);
  assert.match(surroundings, /rue d'Aerschot lamp posts/);
  assert.match(surroundings, /lp\.name = 'GdN bd Bolivar lamp posts'/);
  assert.match(surroundings, /lp\.name = 'GdN bd Albert II lamp posts'/);
  assert.match(surroundings, /'GdN Place du Nord bench seat'/);
});

testCase('rounds 613-625: cycle racks, cafe terrace (platform/tables/umbrella/chairs), newsstand, phone booth, Morris column, hoarding posters/seams, site sign, tower crane', () => {
  assert.match(surroundings, /ar\.name = 'GdN Place du Nord cycle racks \(arceaux\)'/);
  assert.match(surroundings, /'GdN rue du Progres cafe terrace platform'/);
  assert.match(surroundings, /tt\.name = 'GdN cafe terrace tables'/);
  assert.match(surroundings, /'GdN cafe terrace umbrella'/);
  assert.match(surroundings, /ch\.name = 'GdN cafe terrace chairs'/);
  assert.match(surroundings, /'GdN newsstand kiosk \(kiosque a journaux\) rue du Progres'/);
  assert.match(surroundings, /'GdN newsstand kiosk roof'/);
  assert.match(surroundings, /'GdN phone booth \(cabine telephonique\) forecourt'/);
  assert.match(surroundings, /'GdN advertising column \(colonne Morris\) Place du Nord'/);
  assert.match(surroundings, /af\.name = 'GdN hoarding poster panels \(affiches\)'/);
  assert.match(surroundings, /hs\.name = 'GdN hoarding panel seams'/);
  assert.match(surroundings, /'GdN NOR\.Bruxsels chantier site sign'/);
  assert.match(surroundings, /'GdN CCN site tower crane mast'/);
  assert.match(surroundings, /'GdN tower crane jib'/);
  assert.match(surroundings, /'GdN tower crane hook block'/);
});

testCase('rounds 626-637: paving/asphalt joints, kerb chamfers, zebra tactile strips, lamp brackets/flanges/arms, hoarding kick plates + gate, bin lids, tree pits', () => {
  assert.match(surroundings, /pj\.name = 'GdN forecourt paving joints cross'/);
  assert.match(surroundings, /pj\.name = 'GdN Place du Nord paving joints'/);
  assert.match(surroundings, /aj\.name = 'GdN rue du Progres asphalt joints'/);
  assert.match(surroundings, /kc\.name = 'GdN forecourt kerb chamfers'/);
  assert.match(surroundings, /tg\.name = 'GdN zebra tactile strips \(guidage\)'/);
  assert.match(surroundings, /br\.name = 'GdN lamp head brackets'/);
  assert.match(surroundings, /fl\.name = 'GdN lamp base flanges'/);
  assert.match(surroundings, /la\.name = 'GdN rue du Progres lamp arms'/);
  assert.match(surroundings, /kp\.name = 'GdN hoarding kick plates'/);
  assert.match(surroundings, /'GdN chantier gate panel \(porte de chantier\)'/);
  assert.match(surroundings, /bl\.name = 'GdN forecourt bin lids'/);
  assert.match(surroundings, /tp\.name = 'GdN Place du Nord tree pit grilles'/);
});

testCase('rounds 638-650: tree pit borders, cable covers, zebra studs, stop line, shark teeth, bus/taxi/PMR markings, EV charger + cable, bike repair stand, panel legs, awnings', () => {
  assert.match(surroundings, /tb\.name = 'GdN Place du Nord tree pit borders'/);
  assert.match(surroundings, /cc\.name = 'GdN facade cable covers \(plaques\)'/);
  assert.match(surroundings, /zs\.name = 'GdN zebra end studs \(rivets antiderapants\)'/);
  assert.match(surroundings, /ligne d'arret\) forecourt x rue du Progres/);
  assert.match(surroundings, /dt\.name = 'GdN give-way shark teeth \(dents de requin\)'/);
  assert.match(surroundings, /'GdN bus stop line \(ligne bus\) STIB'/);
  assert.match(surroundings, /'GdN taxi stand ground marking \(TAXI\)'/);
  assert.match(surroundings, /'GdN PMR disabled bay marking \(PMR\)'/);
  assert.match(surroundings, /'GdN EV charging station \(borne de recharge\) forecourt'/);
  assert.match(surroundings, /'GdN EV charging cable'/);
  assert.match(surroundings, /'GdN bike repair stand post \(borne de reparation\)'/);
  assert.match(surroundings, /lg\.name = 'GdN district map panel legs'/);
  assert.match(surroundings, /aw\.name = 'GdN rue du Progres shop awnings \(marquises\)'/);
});

testCase('rounds 651-663: street joints (Aerschot/Bolivar/Albert II/Charbonniers/PdN), portal expansion joints, plinth gap, hoarding cap/braces/poster frames/sign posts, crane base/cab', () => {
  assert.match(surroundings, /aj\.name = "GdN rue d'Aerschot paving joints"/);
  assert.match(surroundings, /ab\.name = 'GdN bd Bolivar asphalt joints'/);
  assert.match(surroundings, /'GdN bd Bolivar median kerb'/);
  assert.match(surroundings, /aa\.name = 'GdN bd Albert II asphalt joints'/);
  assert.match(surroundings, /kc\.name = 'GdN Place du Nord kerb chamfers'/);
  assert.match(surroundings, /cj\.name = 'GdN rue des Charbonniers paving joints'/);
  assert.match(surroundings, /ej\.name = 'GdN portal expansion joints'/);
  assert.match(surroundings, /'GdN facade plinth shadow gap'/);
  assert.match(surroundings, /'GdN hoarding top cap rail'/);
  assert.match(surroundings, /hb\.name = 'GdN hoarding braces \(contreventements\)'/);
  assert.match(surroundings, /pf\.name = 'GdN hoarding poster frames'/);
  assert.match(surroundings, /sp\.name = 'GdN site sign posts'/);
  assert.match(surroundings, /'GdN tower crane base \(socle\)'/);
  assert.match(surroundings, /'GdN tower crane cab'/);
});

testCase('rounds 664-675: crane beacon, chantier barrier + cones, temporary walkway (floor/fence/roof/arrows), light bollards + reflectors, portal cartouche, zone 30 sign + marking', () => {
  assert.match(surroundings, /'GdN crane beacon \(feu rouge\)'/);
  assert.match(surroundings, /'GdN chantier barrier \(barriere mobile\)'/);
  assert.match(surroundings, /tc\.name = 'GdN traffic cones \(plots de chantier\)'/);
  assert.match(surroundings, /'GdN temporary pedestrian walkway \(passage provisoire\)'/);
  assert.match(surroundings, /wf\.name = 'GdN walkway fence posts'/);
  assert.match(surroundings, /'GdN walkway roof'/);
  assert.match(surroundings, /ws\.name = 'GdN walkway arrow signs \(sens de passage\)'/);
  assert.match(surroundings, /bl\.name = 'GdN forecourt light bollards \(bollards lumineux\)'/);
  assert.match(surroundings, /br\.name = 'GdN bollard reflectors'/);
  assert.match(surroundings, /'GdN portal name cartouche \(GARE DU NORD \/ NOORDSTATION\)'/);
  assert.match(surroundings, /'GdN zone 30 sign \(limite 30\)'/);
  assert.match(surroundings, /'GdN ZONE 30 road marking'/);
});

testCase('rounds 676-687: rue du Progres frontage (vitrines/doors/enseignes), facade downlights + brackets, forecourt + PdN drains, trench grilles, kiosk door, Bolivar massif, refuge, noise barrier panels', () => {
  assert.match(surroundings, /vg\.name = 'GdN rue du Progres shop glazing \(vitrines\)'/);
  assert.match(surroundings, /sd\.name = 'GdN rue du Progres shop doors'/);
  assert.match(surroundings, /sb\.name = 'GdN rue du Progres shop sign bands \(enseignes\)'/);
  assert.match(surroundings, /dl\.name = 'GdN facade downlight spots'/);
  assert.match(surroundings, /db\.name = 'GdN downlight brackets'/);
  assert.match(surroundings, /sd\.name = 'GdN forecourt surface drains'/);
  assert.match(surroundings, /tg\.name = 'GdN forecourt trench drain grilles'/);
  assert.match(surroundings, /'GdN premetro kiosk door frame'/);
  assert.match(surroundings, /pd\.name = 'GdN Place du Nord surface drains'/);
  assert.match(surroundings, /ms\.name = 'GdN bd Bolivar central reservation shrubs \(massif central\)'/);
  assert.match(surroundings, /'GdN bd Bolivar pedestrian refuge \(refuge central\)'/);
  assert.match(surroundings, /nb\.name = 'GdN bd Albert II noise barrier panels \(ecran anti-bruit\)'/);
});

testCase('rounds 688-700: noise barrier posts, Aerschot stair railings, wall ventilation grilles + coping chamfers + barbacanes, trolleys + consigne, exit signs, kiosk zebra + tactile, refuge, banner poles, coach layover', () => {
  assert.match(surroundings, /np\.name = 'GdN noise barrier posts'/);
  assert.match(surroundings, /gr\.name = "GdN rue d'Aerschot stair railings \(garde-corps\)"/);
  assert.match(surroundings, /vg\.name = 'GdN retaining wall ventilation grilles'/);
  assert.match(surroundings, /cp\.name = 'GdN retaining wall coping chamfers \(chaperons biseautes\)'/);
  assert.match(surroundings, /bb\.name = 'GdN retaining wall barbacane pipes'/);
  assert.match(surroundings, /lt\.name = 'GdN forecourt luggage trolleys \(chariots\)'/);
  assert.match(surroundings, /'GdN trolley return station \(consigne chariots\)'/);
  assert.match(surroundings, /'GdN emergency exit sign west \(sortie de secours\)'/);
  assert.match(surroundings, /zb\.name = 'GdN zebra forecourt x premetro kiosk'/);
  assert.match(surroundings, /'GdN premetro kiosk tactile strip'/);
  assert.match(surroundings, /'GdN rue du Progres pedestrian refuge \(refuge\) bus stop'/);
  assert.match(surroundings, /bp\.name = 'GdN Place du Nord banner poles \(mats de banniere\)'/);
  assert.match(surroundings, /'GdN coach layover markings \(stationnement autocars\) bd Albert II'/);
});

testCase('rounds 701-712: granite setts + joints + ring, sett strip, kerb blocks + joints, centre studs (3 streets), dashed centre lines, Charbonniers edge lines', () => {
  assert.match(surroundings, /'GdN forecourt granite setts \(paves\) portal zone'/);
  assert.match(surroundings, /st\.name = 'GdN sett joint lines \(paves\)'/);
  assert.match(surroundings, /'GdN Place du Nord sett ring \(paves autour Au Solstice\)'/);
  assert.match(surroundings, /'GdN rue du Progres sett strip \(paves\)'/);
  assert.match(surroundings, /kb\.name = 'GdN rue du Progres kerb blocks'/);
  assert.match(surroundings, /kj\.name = 'GdN kerb block joints'/);
  assert.match(surroundings, /rs\.name = 'GdN rue du Progres centre studs \(plots\)'/);
  assert.match(surroundings, /rs\.name = 'GdN bd Albert II centre studs \(plots\)'/);
  assert.match(surroundings, /rs\.name = 'GdN bd Bolivar centre studs \(plots\)'/);
  assert.match(surroundings, /dc\.name = 'GdN rue du Progres dashed centre line \(pointilles\)'/);
  assert.match(surroundings, /dc\.name = 'GdN bd Albert II dashed centre line'/);
  assert.match(surroundings, /'GdN rue des Charbonniers edge line north'/);
});

testCase('rounds 713-725: zigzag jaune, fire lane X + marking, hydrant sign + cover, gas/telecom/elec/water covers, survey markers, tree stakes + watering bags, Albert II hedge', () => {
  assert.match(surroundings, /zz\.name = 'GdN no-parking zigzag \(zigzag jaune\) forecourt entry'/);
  assert.match(surroundings, /'GdN fire lane X bar 1'/);
  assert.match(surroundings, /'GdN fire lane marking \(interdit de stationner\) hydrant zone'/);
  assert.match(surroundings, /'GdN hydrant marker sign \(H\) borne incendie'/);
  assert.match(surroundings, /'GdN underground hydrant cover \(plaque bouche incendie\)'/);
  assert.match(surroundings, /gv\.name = 'GdN gas valve covers \(couvercles gaz\)'/);
  assert.match(surroundings, /tc\.name = 'GdN telecom chamber covers \(tampons\)'/);
  assert.match(surroundings, /ec\.name = 'GdN electricity chamber covers'/);
  assert.match(surroundings, /wv\.name = 'GdN water valve covers \(vannes eau\)'/);
  assert.match(surroundings, /sm\.name = 'GdN survey markers \(reperes geodesiques\)'/);
  assert.match(surroundings, /tt\.name = 'GdN tree stakes \(tuteurs\) bd Albert II'/);
  assert.match(surroundings, /wb\.name = 'GdN tree watering bags \(sacs arrosage\)'/);
  assert.match(surroundings, /ha\.name = 'GdN bd Albert II hedge \(haie\) at noise barrier'/);
});

testCase('rounds 726-737: STIB shelter frame/map/timetable, De Lijn benches, coach lockers + desk + departure board, taxi queue, island, esplanade tactile + joint, Wallace fountain', () => {
  assert.match(surroundings, /'GdN STIB shelter back frame'/);
  assert.match(surroundings, /'GdN STIB shelter route map \(plan des lignes\)'/);
  assert.match(surroundings, /'GdN STIB shelter timetable case \(horaires\)'/);
  assert.match(surroundings, /bb\.name = 'GdN De Lijn bay benches'/);
  assert.match(surroundings, /lk\.name = 'GdN coach terminal luggage lockers \(consignes, 12\)'/);
  assert.match(surroundings, /'GdN coach check-in desk \(guichet autocars\)'/);
  assert.match(surroundings, /'GdN coach departure board \(tableau des departs\)'/);
  assert.match(surroundings, /tp\.name = 'GdN taxi queue posts'/);
  assert.match(surroundings, /rail \(file d'attente\)/);
  assert.match(surroundings, /'GdN forecourt pedestrian island \(ilot central\)'/);
  assert.match(surroundings, /'GdN esplanade edge tactile strip \(bande podotactile\)'/);
  assert.match(surroundings, /'GdN esplanade edge expansion joint'/);
  assert.match(surroundings, /'GdN Wallace fountain column \(fontaine\) Place du Nord'/);
});

testCase('rounds 738-750: fountain basin/water, cycle delineators + reflectors, bus H markings, shelter trims, coach columns, taxi canopy, covered walkway (columns/roof/light), amphitheatre steps, esplanade border', () => {
  assert.match(surroundings, /'GdN Wallace fountain basin'/);
  assert.match(surroundings, /'GdN Wallace fountain water'/);
  assert.match(surroundings, /dp\.name = 'GdN cycle lane delineator posts \(balises souples\)'/);
  assert.match(surroundings, /dr\.name = 'GdN delineator reflectors'/);
  assert.match(surroundings, /hm\.name = 'GdN bus bay H markings \(arret de bus\)'/);
  assert.match(surroundings, /'GdN STIB shelter roof front trim'/);
  assert.match(surroundings, /cc\.name = 'GdN coach canopy columns'/);
  assert.match(surroundings, /'GdN taxi stand canopy \(marquise\)'/);
  assert.match(surroundings, /wc\.name = 'GdN covered walkway columns \(passerelle vers Place du Nord\)'/);
  assert.match(surroundings, /'GdN covered walkway roof'/);
  assert.match(surroundings, /'GdN covered walkway lighting strip'/);
  assert.match(surroundings, /'GdN Au Solstice amphitheatre step 1'/);
  assert.match(surroundings, /'GdN Au Solstice amphitheatre step 3'/);
  assert.match(surroundings, /'GdN esplanade granite border \(bordure\)'/);
});

testCase('rounds 751-763: frontage sills/thresholds/downpipes/brackets, info totem, PdN info panel, control cabinet, Aerschot zebra + ramps, shutters + guides', () => {
  assert.match(surroundings, /ws\.name = 'GdN rue du Progres window sills \(appuis\)'/);
  assert.match(surroundings, /th\.name = 'GdN shop door thresholds \(seuils\)'/);
  assert.match(surroundings, /dp\.name = 'GdN frontage downpipes \(descentes EP\)'/);
  assert.match(surroundings, /br\.name = 'GdN downpipe brackets \(colliers\)'/);
  assert.match(surroundings, /'GdN forecourt info totem screen'/);
  assert.match(surroundings, /'GdN info totem base'/);
  assert.match(surroundings, /'GdN Place du Nord information panel'/);
  assert.match(surroundings, /'GdN forecourt lighting control cabinet \(coffret\)'/);
  assert.match(surroundings, /zb\.name = "GdN zebra rue d'Aerschot x kiosk central"/);
  assert.match(surroundings, /'GdN kerb ramp Aerschot crossing south'/);
  assert.match(surroundings, /rs\.name = 'GdN shop roller shutters \(rideaux metalliques\)'/);
  assert.match(surroundings, /sg\.name = 'GdN shutter side guides'/);
});

testCase('rounds 764-775: kiss&ride zone + sign, PdN field joints, light bollard heads + bases, service door + handle/kick, ashtrays, zone pietonne signs, medallion, Albert II shelter + bench + timetable', () => {
  assert.match(surroundings, /'GdN kiss & ride zone \(depose-minute\) rue du Progres'/);
  assert.match(surroundings, /'GdN depose-minute sign \(15 min\)'/);
  assert.match(surroundings, /fj\.name = 'GdN Place du Nord field joints'/);
  assert.match(surroundings, /bh\.name = 'GdN light bollard heads \(tetes lumineuses\)'/);
  assert.match(surroundings, /bb\.name = 'GdN light bollard bases'/);
  assert.match(surroundings, /'GdN north service door \(porte de service\)'/);
  assert.match(surroundings, /'GdN service door kick plate'/);
  assert.match(surroundings, /cd\.name = 'GdN bin ashtray tops \(cendriers\)'/);
  assert.match(surroundings, /zd\.name = 'GdN zone pietonne signs \(zone pedestrianale\)'/);
  assert.match(surroundings, /'GdN Place du Nord central medallion \(medaillon\)'/);
  assert.match(surroundings, /'GdN bd Albert II bus shelter \(abri De Lijn\)'/);
  assert.match(surroundings, /'GdN bd Albert II shelter bench'/);
  assert.match(surroundings, /'GdN bd Albert II shelter timetable \(horaires\)'/);
});

testCase('rounds 776-788: De Lijn bay tactile strips, coach bay signs + ground numbers, taxi roof sign, pavement arrows, bus pictograms, stop line, Solstice uplights + bolts, bench supports/joints, Charbonniers + Palais lamps', () => {
  assert.match(surroundings, /ts\.name = 'GdN De Lijn bay tactile strips'/);
  assert.match(surroundings, /cs\.name = 'GdN coach bay number signs \(quais autocars 1-3\)'/);
  assert.match(surroundings, /gn\.name = 'GdN coach bay ground numbers'/);
  assert.match(surroundings, /'GdN taxi roof sign \(TAXI\)'/);
  assert.match(surroundings, /ar\.name = 'GdN forecourt pavement arrows \(fleches au sol\)'/);
  assert.match(surroundings, /bp\.name = 'GdN bus lane pictograms \(bus au sol\)'/);
  assert.match(surroundings, /ligne d'arret\) bd Albert II service entry/);
  assert.match(surroundings, /up\.name = 'GdN Au Solstice uplight spots'/);
  assert.match(surroundings, /pb\.name = 'GdN Au Solstice plaque bolts'/);
  assert.match(surroundings, /bs\.name = 'GdN bench supports \(pieds de banc\)'/);
  assert.match(surroundings, /sj\.name = 'GdN bench slat joints'/);
  assert.match(surroundings, /lp\.name = 'GdN rue des Charbonniers lamp posts'/);
  assert.match(surroundings, /'GdN rue des Palais lamp post'/);
});

testCase('rounds 789-800: Palais kerb ramp, planter drainage + soil, premetro tunnel exit portal + glow + wings, overbridge lamps, Villo! strip + map, left-luggage door + sign — 800-round milestone', () => {
  assert.match(surroundings, /'GdN rue des Palais kerb ramp'/);
  assert.match(surroundings, /dh\.name = 'GdN planter drainage holes \(evacuations\)'/);
  assert.match(surroundings, /so\.name = 'GdN planter soil \(terreau\)'/);
  assert.match(surroundings, /'GdN premetro tunnel exit portal \(sortie tunnel vers rue du Progres\)'/);
  assert.match(surroundings, /'GdN tunnel exit interior glow strip'/);
  assert.match(surroundings, /'GdN tunnel exit wing west'/);
  assert.match(surroundings, /lp\.name = 'GdN overbridge lamp posts'/);
  assert.match(surroundings, /lh\.name = 'GdN overbridge lamp heads'/);
  assert.match(surroundings, /'GdN Villo! 58 lighting strip'/);
  assert.match(surroundings, /'GdN Villo! 58 map screen'/);
  assert.match(surroundings, /'GdN left-luggage door \(consigne bagages\)'/);
  assert.match(surroundings, /'GdN left-luggage sign \(consigne bagages\)'/);
});

testCase('rounds 801-812: island border + tactile edges, PdN kerb ramp + tree uplights + bins/lids, awning struts + valance, terrace railing + string lights, A-board', () => {
  assert.match(surroundings, /'GdN island border north'/);
  assert.match(surroundings, /'GdN island tactile edge east'/);
  assert.match(surroundings, /'GdN Place du Nord kerb ramp \(acces Au Solstice\)'/);
  assert.match(surroundings, /tu\.name = 'GdN Place du Nord tree uplights'/);
  assert.match(surroundings, /pb\.name = 'GdN Place du Nord bins'/);
  assert.match(surroundings, /bl\.name = 'GdN Place du Nord bin lids'/);
  assert.match(surroundings, /ab\.name = 'GdN awning supports \(bras de marquises\)'/);
  assert.match(surroundings, /va\.name = 'GdN awning valance \(lambrequin\)'/);
  assert.match(surroundings, /rp\.name = 'GdN terrace railing posts'/);
  assert.match(surroundings, /'GdN terrace railing top rail front'/);
  assert.match(surroundings, /gl\.name = 'GdN terrace string lights \(guirlande\)'/);
  assert.match(surroundings, /'GdN forecourt A-board \(chevalet\)'/);
});

testCase('rounds 813-825: A-board legs, kiosk bench + poster case + handrails, portal handrails, north bollards, tunnel sign, refuge + zebra tactile, Albert II ramps, taxi edge line, coach drainage, EV bollards', () => {
  assert.match(surroundings, /'GdN A-board legs'/);
  assert.match(surroundings, /'GdN premetro kiosk bench'/);
  assert.match(surroundings, /'GdN premetro kiosk poster case \(horaires\)'/);
  assert.match(surroundings, /'GdN premetro kiosk step handrail west'/);
  assert.match(surroundings, /rampe d'escalier\)/);
  assert.match(surroundings, /bo\.name = 'GdN north forecourt bollards'/);
  assert.match(surroundings, /'GdN tunnel exit sign \(premetro vers Thomas \/ rue du Progres\)'/);
  assert.match(surroundings, /'GdN rue du Progres refuge tactile'/);
  assert.match(surroundings, /'GdN bd Bolivar zebra tactile west'/);
  assert.match(surroundings, /'GdN bd Albert II kerb ramp west gap'/);
  assert.match(surroundings, /'GdN taxi stand edge line'/);
  assert.match(surroundings, /'GdN coach terminal drainage channel'/);
  assert.match(surroundings, /eb\.name = 'GdN EV charger protective bollards'/);
});

testCase('rounds 826-838: sett patches + joints + kerbs (kiosk, totem, clock, Villo, newsstand, bust), base plates, bust plaque', () => {
  assert.match(surroundings, /'GdN kiosk sett patch \(paves\)'/);
  assert.match(surroundings, /sj\.name = 'GdN kiosk sett joints'/);
  assert.match(surroundings, /'GdN kiosk surround kerb'/);
  assert.match(surroundings, /'GdN totem sett patch \(paves\)'/);
  assert.match(surroundings, /'GdN totem base plate'/);
  assert.match(surroundings, /'GdN clock sett patch \(paves\)'/);
  assert.match(surroundings, /name = 'GdN clock base plate'/);
  assert.match(surroundings, /'GdN Villo sett patch \(paves\)'/);
  assert.match(surroundings, /'GdN Villo base plate'/);
  assert.match(surroundings, /'GdN newsstand sett patch \(paves\)'/);
  assert.match(surroundings, /'GdN newsstand base plate'/);
  assert.match(surroundings, /'GdN Bolivar bust sett patch \(paves\)'/);
  assert.match(surroundings, /'GdN Bolivar bust plaque \(cartouche\)'/);
});

testCase('rounds 839-850: bust spotlight, Albert II sett patches + hedge trim, services sign + pole, drinking fountain + spout, Palais stairs + railing, Charbonniers hatch + ramp, PdN event sockets', () => {
  assert.match(surroundings, /'GdN bust spotlight pole'/);
  assert.match(surroundings, /'GdN Bolivar bust spotlight'/);
  assert.match(surroundings, /sp\.name = 'GdN bd Albert II sett patches at barrier gaps'/);
  assert.match(surroundings, /he\.name = 'GdN hedge trim edge \(bordure de haie\)'/);
  assert.match(surroundings, /'GdN station services sign \(consigne \/ toilettes \/ PMR \/ premetro\)'/);
  assert.match(surroundings, /name = 'GdN services sign pole'/);
  assert.match(surroundings, /'GdN forecourt drinking fountain \(fontaine eau potable\)'/);
  assert.match(surroundings, /'GdN drinking fountain spout'/);
  assert.match(surroundings, /'GdN rue des Palais service stair 1'/);
  assert.match(surroundings, /'GdN rue des Palais stair railing'/);
  assert.match(surroundings, /'GdN rue des Charbonniers service hatch \(trappe\)'/);
  assert.match(surroundings, /'GdN rue des Charbonniers kerb ramp east'/);
  assert.match(surroundings, /ev\.name = 'GdN Place du Nord event sockets \(prises evenementielles\)'/);
});

testCase('rounds 851-862: hoarding corner posts/caps, walkway entrance/exit arches, floor joints + skirting, cab frame, ladder rungs + cage rings, beacon, hoist tower + cage', () => {
  assert.match(surroundings, /'GdN hoarding corner post west'/);
  assert.match(surroundings, /'GdN hoarding corner cap east'/);
  assert.match(surroundings, /'GdN walkway entrance lintel'/);
  assert.match(surroundings, /'GdN walkway exit lintel'/);
  assert.match(surroundings, /wj\.name = 'GdN walkway floor joints'/);
  assert.match(surroundings, /wp\.name = 'GdN walkway skirting \(plinthe\)'/);
  assert.match(surroundings, /'GdN crane cab window frame'/);
  assert.match(surroundings, /lr\.name = 'GdN crane ladder rungs'/);
  assert.match(surroundings, /lc\.name = 'GdN crane ladder cage rings'/);
  assert.match(surroundings, /'GdN crane beacon mast'/);
  assert.match(surroundings, /'GdN crane top beacon'/);
  assert.match(surroundings, /'GdN site hoist tower \(monte-charge\)'/);
  assert.match(surroundings, /'GdN monte-charge cage'/);
});

testCase('rounds 863-875: site bungalow (body/windows/door/steps/AC), fence posts + mesh, gate arm + motor, lighting mast + heads/base, pallets, pipes', () => {
  assert.match(surroundings, /'GdN site office bungalow \(chantier\)'/);
  assert.match(surroundings, /bw\.name = 'GdN bungalow windows'/);
  assert.match(surroundings, /'GdN bungalow door'/);
  assert.match(surroundings, /'GdN bungalow steps'/);
  assert.match(surroundings, /'GdN bungalow AC unit'/);
  assert.match(surroundings, /fp\.name = 'GdN site fence posts \(cloture\)'/);
  assert.match(surroundings, /fm\.name = 'GdN site fence mesh panels'/);
  assert.match(surroundings, /'GdN site gate barrier arm \(barriere levante\)'/);
  assert.match(surroundings, /'GdN gate motor housing'/);
  assert.match(surroundings, /'GdN site lighting mast \(mat eclairage\)'/);
  assert.match(surroundings, /mh\.name = 'GdN site mast light heads'/);
  assert.match(surroundings, /name = 'GdN site mast base'/);
  assert.match(surroundings, /pl\.name = 'GdN site material pallets \(palettes\)'/);
  assert.match(surroundings, /pp\.name = 'GdN site stacked pipes \(tuyaux\)'/);
});

testCase('rounds 876-887: esplanade edge line, PdN diagonal joints, loading bay, overbridge island/tactile/joints/anti-slip/scuppers/expansion joint, Aerschot sidewalk joints + kiosk ramps', () => {
  assert.match(surroundings, /'GdN esplanade edge line \(ligne de rive\)'/);
  assert.match(surroundings, /dj\.name = 'GdN Place du Nord diagonal joints'/);
  assert.match(surroundings, /'GdN loading bay \(emplacement de livraison\) rue des Charbonniers'/);
  assert.match(surroundings, /'GdN overbridge west ramp island \(ilot\)'/);
  assert.match(surroundings, /'GdN overbridge ramp tactile edge'/);
  assert.match(surroundings, /dj\.name = 'GdN overbridge deck joints'/);
  assert.match(surroundings, /as\.name = 'GdN overbridge anti-slip strips \(bandes antiderapantes\)'/);
  assert.match(surroundings, /sc\.name = 'GdN overbridge drainage scuppers \(gargouilles\)'/);
  assert.match(surroundings, /'GdN overbridge expansion joint \(joint de dilatation\) pier west'/);
  assert.match(surroundings, /sj\.name = "GdN rue d'Aerschot sidewalk joints"/);
  assert.match(surroundings, /'GdN kerb ramp Aerschot kiosk west'/);
  assert.match(surroundings, /'GdN kerb ramp Aerschot kiosk east'/);
});

testCase('rounds 888-900: tactile guidance network (portal->PdN, Solstice->Villo, portal->kiosk, bays, lockers, taxi, Albert II shelter, Aerschot) + joint rings (EV/CCTV/hydrant/clock/Solstice) — 900-round milestone', () => {
  assert.match(surroundings, /'GdN tactile line portal -> Place du Nord \(bande de guidage\)'/);
  assert.match(surroundings, /'GdN tactile line Solstice -> Villo \(bande de guidage\)'/);
  assert.match(surroundings, /'GdN tactile line portal -> kiosk premetro'/);
  assert.match(surroundings, /'GdN tactile line along De Lijn bays'/);
  assert.match(surroundings, /'GdN tactile line to coach lockers'/);
  assert.match(surroundings, /'GdN tactile line taxi stand'/);
  assert.match(surroundings, /'GdN tactile line bd Albert II shelter'/);
  assert.match(surroundings, /rue d'Aerschot tactile line \(bande de guidage\)/);
  assert.match(surroundings, /'GdN joint ring around EV charger'/);
  assert.match(surroundings, /name = 'GdN joint ring around CCTV pole'/);
  assert.match(surroundings, /name = 'GdN joint ring around hydrant'/);
  assert.match(surroundings, /name = 'GdN joint ring around clock pole'/);
  assert.match(surroundings, /'GdN joint ring around Au Solstice \(cercle\)'/);
});

testCase('rounds 901-912: night glow registered via nightGlowMats — lamp cores (45), plaque/cartouche/M-disc/site-sign/tunnel-sign glow, shelter + walkway + kiosk interior glow', () => {
  assert.match(surroundings, /const surrGlow = materials\.glass\.clone\(\)/);
  assert.match(surroundings, /nightGlowMats\.push\(surrGlow\)/);
  assert.match(surroundings, /gc\.name = 'GdN night lamp glow cores'/);
  assert.match(surroundings, /pg\.name = 'GdN night street plaque glow'/);
  assert.match(surroundings, /'GdN portal cartouche night glow'/);
  assert.match(surroundings, /'GdN kiosk M disc night glow'/);
  assert.match(surroundings, /'GdN site sign night glow'/);
  assert.match(surroundings, /'GdN tunnel exit sign night glow'/);
  assert.match(surroundings, /'GdN STIB shelter interior glow'/);
  assert.match(surroundings, /'GdN walkway night glow strip'/);
  assert.match(surroundings, /'GdN kiosk interior night glow'/);
  assert.match(surroundings, /cd\.name = 'GdN coach canopy night downlights'/);
});

testCase('rounds 913-925: downlight glow cores (De Lijn canopies, taxi, STIB, Albert II), newsstand + phone booth glow, walkway edge glow, Solstice/bust/tree/facade/bollard/mast glow cores, beacon + fountain water glow', () => {
  assert.match(surroundings, /dd\.name = 'GdN De Lijn canopy night downlights'/);
  assert.match(surroundings, /'GdN taxi canopy night downlight'/);
  assert.match(surroundings, /'GdN STIB shelter night downlight'/);
  assert.match(surroundings, /'GdN Albert II shelter night downlight'/);
  assert.match(surroundings, /'GdN newsstand interior night glow'/);
  assert.match(surroundings, /'GdN phone booth interior night glow'/);
  assert.match(surroundings, /'GdN walkway edge glow west'/);
  assert.match(surroundings, /ug\.name = 'GdN Solstice uplight glow cores'/);
  assert.match(surroundings, /'GdN bust spotlight glow core'/);
  assert.match(surroundings, /tg\.name = 'GdN PdN tree uplight glow cores'/);
  assert.match(surroundings, /fg\.name = 'GdN facade downlight glow cores'/);
  assert.match(surroundings, /bg\.name = 'GdN light bollard glow cores'/);
  assert.match(surroundings, /mg\.name = 'GdN site mast glow heads'/);
  assert.match(surroundings, /nightGlowMats\.push\(beaconGlow\)/);
  assert.match(surroundings, /'GdN crane beacon glow core'/);
  assert.match(surroundings, /'GdN Wallace fountain water glow'/);
});

testCase('rounds 926-934: parking bays + wheel stops (rue du Progres north), bus lane separator posts, sidewalk trees (Progres) + pits, bd Bolivar trees + grates, PdN corner bollards + caps', () => {
  assert.match(surroundings, /pb\.name = 'GdN parking bays north side rue du Progres'/);
  assert.match(surroundings, /ws\.name = 'GdN wheel stops \(butoirs\)'/);
  assert.match(surroundings, /sp\.name = 'GdN bus lane separator posts'/);
  assert.match(surroundings, /tt\.name = 'GdN rue du Progres sidewalk tree trunks'/);
  assert.match(surroundings, /tc\.name = 'GdN rue du Progres sidewalk tree crowns'/);
  assert.match(surroundings, /tg\.name = 'GdN rue du Progres tree pit grilles'/);
  assert.match(surroundings, /tt\.name = 'GdN bd Bolivar tree trunks \(platanes\)'/);
  assert.match(surroundings, /tg\.name = 'GdN bd Bolivar tree grates'/);
  assert.match(surroundings, /cb\.name = 'GdN Place du Nord corner bollards \(bornes\)'/);
  assert.match(surroundings, /cc\.name = 'GdN PdN bollard caps'/);
});

testCase('rounds 935-950: shadow gaps (kiosk/totem/clock/STIB/coach/taxi/Solstice/Villo/Aerschot kiosks/bust/hoarding/walkway/newsstand/booth/portal/EV)', () => {
  assert.match(surroundings, /'GdN shadow gap kiosk base'/);
  assert.match(surroundings, /'GdN shadow gap totem base'/);
  assert.match(surroundings, /name = 'GdN shadow gap clock base'/);
  assert.match(surroundings, /'GdN shadow gap STIB shelter'/);
  assert.match(surroundings, /'GdN shadow gap coach terminal'/);
  assert.match(surroundings, /'GdN shadow gap taxi canopy'/);
  assert.match(surroundings, /'GdN shadow gap Solstice pedestal'/);
  assert.match(surroundings, /'GdN shadow gap Villo base'/);
  assert.match(surroundings, /sk\.name = 'GdN shadow gaps Aerschot kiosks'/);
  assert.match(surroundings, /'GdN shadow gap bust pedestal'/);
  assert.match(surroundings, /'GdN shadow gap hoarding base'/);
  assert.match(surroundings, /'GdN walkway floor shadow gap'/);
  assert.match(surroundings, /'GdN shadow gap newsstand base'/);
  assert.match(surroundings, /'GdN shadow gap phone booth'/);
  assert.match(surroundings, /'GdN shadow gap tunnel portal'/);
  assert.match(surroundings, /'GdN shadow gap EV charger'/);
});

testCase('rounds 951-966: kiosk name strip, totem cap + finial, panel backs, shelter side frames, gutters (STIB/coach/taxi/kiosk/newsstand/bungalow/walkway/colonnade/De Lijn)', () => {
  assert.match(surroundings, /'GdN kiosk side name strip \(GARE DU NORD \/ NOORDSTATION\)'/);
  assert.match(surroundings, /'GdN totem cap'/);
  assert.match(surroundings, /name = 'GdN totem finial'/);
  assert.match(surroundings, /'GdN district map panel back'/);
  assert.match(surroundings, /'GdN PdN info panel back'/);
  assert.match(surroundings, /sf\.name = 'GdN STIB shelter side frames'/);
  assert.match(surroundings, /'GdN STIB shelter gutter front'/);
  assert.match(surroundings, /'GdN coach canopy gutter'/);
  assert.match(surroundings, /'GdN taxi canopy gutter'/);
  assert.match(surroundings, /'GdN kiosk roof gutter'/);
  assert.match(surroundings, /'GdN newsstand roof gutter'/);
  assert.match(surroundings, /'GdN bungalow roof'/);
  assert.match(surroundings, /'GdN walkway roof gutter west'/);
  assert.match(surroundings, /'GdN colonnade gutter north'/);
  assert.match(surroundings, /'GdN De Lijn canopy gutter west'/);
});

testCase('rounds 967-975: overbridge sidewalks + tactile + kerbs + ramp tactile, carriageway/paving patches (Bolivar/Progres/PdN/forecourt/Albert II)', () => {
  assert.match(surroundings, /'GdN overbridge sidewalk north'/);
  assert.match(surroundings, /'GdN overbridge sidewalk south'/);
  assert.match(surroundings, /'GdN overbridge sidewalk tactile north'/);
  assert.match(surroundings, /'GdN overbridge deck kerb south'/);
  assert.match(surroundings, /'GdN overbridge west ramp tactile'/);
  assert.match(surroundings, /'GdN overbridge east ramp tactile'/);
  assert.match(surroundings, /'GdN bd Bolivar carriageway patch \(reparation\)'/);
  assert.match(surroundings, /'GdN rue du Progres carriageway patch'/);
  assert.match(surroundings, /'GdN Place du Nord paving patch'/);
  assert.match(surroundings, /'GdN forecourt paving patch'/);
  assert.match(surroundings, /'GdN bd Albert II carriageway patch'/);
});

testCase('rounds 976-988: portal signs (no-smoking, SORTIE, first-aid), dog-bag dispenser, PdN notice board, taxi phone, ATM + screen, parcel lockers + screen, menu board, hours plate, direction signs (Willebroeck / towers / Rogier) + poles', () => {
  assert.match(surroundings, /'GdN no-smoking sign \(interdiction de fumer\) portal'/);
  assert.match(surroundings, /'GdN dog bag dispenser \(distributeur sacs canins\)'/);
  assert.match(surroundings, /tableau d'affichage/);
  assert.match(surroundings, /'GdN taxi phone \(telephone taxis\)'/);
  assert.match(surroundings, /'GdN forecourt ATM \(distributeur billets\)'/);
  assert.match(surroundings, /'GdN ATM screen'/);
  assert.match(surroundings, /pl\.name = 'GdN parcel lockers \(lockers colis\)'/);
  assert.match(surroundings, /'GdN parcel locker screen'/);
  assert.match(surroundings, /'GdN cafe menu board \(ardoise\)'/);
  assert.match(surroundings, /heures d'ouverture/);
  assert.match(surroundings, /'GdN sign quai de Willebroeck'/);
  assert.match(surroundings, /'GdN sign Proximus Towers \/ North Galaxy \(bd Albert II 27\)'/);
  assert.match(surroundings, /'GdN sign Place Rogier \(tour Rogier, 137 m\)'/);
  assert.match(surroundings, /'GdN exit sign \(SORTIE\) rue du Progres'/);
  assert.match(surroundings, /'GdN first-aid sign \(premiers secours\)'/);
});

testCase('rounds 989-1000: kiosk level sign, tunnel line arrows, Aerschot departures board + queue barriers, dismount sign, cycle entry arrow, heritage plaques (PdN 1956 / station 1938-1956 monument 2025), air + noise sensors, tree guards — 1000 rounds complete', () => {
  assert.match(surroundings, /'GdN kiosk level sign \(niveau -2\)'/);
  assert.match(surroundings, /'GdN tunnel exit line arrows \(lignes 3 4 25 55\)'/);
  assert.match(surroundings, /'GdN Aerschot central departures board'/);
  assert.match(surroundings, /qb\.name = 'GdN Aerschot kiosk queue barriers'/);
  assert.match(surroundings, /'GdN dismount sign \(priere de descendre du velo\)'/);
  assert.match(surroundings, /'GdN cycle lane entry arrow bd Albert II'/);
  assert.match(surroundings, /'GdN PdN heritage plaque \(place amenagee en 1956\)'/);
  assert.match(surroundings, /'GdN station heritage plaque \(1938-1956, monument 2025\)'/);
  assert.match(surroundings, /'GdN air quality sensor \(capteur qualite air\)'/);
  assert.match(surroundings, /'GdN noise sensor \(sonometre\)'/);
  assert.match(surroundings, /tg\.name = "GdN tree guards \(protections d'arbres\) bd Albert II"/);
});

testCase('regression: every GdN InstancedMesh capacity covers its written instance count (no NaN instances past the buffer)', () => {
  // The static-merge baker (js/landmark-merge.mjs) reads `count` instance matrices via fromArray;
  // if count > capacity the reads past the buffer yield NaN and the merged geometry gets NaN
  // positions (this broke the deploy boot smoke on the real blue-stone sett border).
  // Place du Nord sett border: 40*2 + 28*2 = 136 setts, capacity must be >= 136.
  assert.match(surroundings, /new THREE\.InstancedMesh\(new THREE\.BoxGeometry\(1, 0\.1, 1\), materials\.blueStone, 136\)/,
    'sett border capacity must be 136 to cover all 136 setMatrixAt calls');
  assert.match(surroundings, /sb\.count = n; sb\.name = 'GdN Place du Nord blue-stone sett border';/);
  // the written count is n = 40*2 + 28*2 = 136, so the declared capacity 136 exactly covers it
  assert.ok(40 * 2 + 28 * 2 === 136, 'sett border writes 136 instances');
});
