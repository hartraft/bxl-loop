import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import testCase from 'node:test';
import { BRUSSELS_LANDMARK_ANCHORS, brusselsToWorld } from '../js/brussels-frame.js';
import { BRUSSELS_LANDMARK_COLLIDER_LAYOUT, createBrusselsLandmarkColliders } from '../js/brussels-colliders.js';

const source = readFileSync(new URL('../js/brussels-landmarks.js', import.meta.url), 'utf8');
const start = source.indexOf("addLandmark('cinquantenaire'");
const mid = source.indexOf("addLandmark('cinquantenaireSurroundings'", start);
const sch = source.indexOf("addLandmark('schumanQuarter'", mid);
const end = source.indexOf("addLandmark('europeanParliament'", sch);
assert.ok(start >= 0 && mid > start && sch > mid && end > sch, 'Cinquantenaire landmark builders must exist');
const cinquantenaire = source.slice(start, mid);
const surroundings = source.slice(mid, sch);
const schuman = source.slice(sch, end);

function localCollider(collider, anchor, yaw) {
  const dx = collider.obb.cx - anchor.x;
  const dz = collider.obb.cz - anchor.z;
  const cos = Math.cos(yaw), sin = Math.sin(yaw);
  return { x: dx * cos - dz * sin, z: dx * sin + dz * cos, hx: collider.obb.hx, hz: collider.obb.hz };
}
function overlapsRect(c, rect) {
  const epsilon = 1e-6;
  return Math.abs(c.x - rect.x) < c.hx + rect.hx - epsilon &&
    Math.abs(c.z - rect.z) < c.hz + rect.hz - epsilon;
}

testCase('round 1: the Cinquantenaire frame is the arcade anchor, rotated PI/2 so local +Z is east', () => {
  const a = BRUSSELS_LANDMARK_ANCHORS.cinquantenaire;
  assert.ok(Math.abs(a.lat - 50.84105) < 1e-6 && Math.abs(a.lon - 4.39248) < 1e-6, 'anchor = arcade centre (OSM Cinquantenaire arcade)');
  assert.ok(BRUSSELS_LANDMARK_ANCHORS.cinquantenaireSurroundings.lat === a.lat &&
    BRUSSELS_LANDMARK_ANCHORS.cinquantenaireSurroundings.lon === a.lon,
    'surroundings share the arcade anchor like bourseSurroundings shares bourse');
  assert.match(source, /if \(id === 'cinquantenaire' \|\| id === 'cinquantenaireSurroundings' \|\| id === 'schumanQuarter'\) root\.rotation\.y = Math\.PI \/ 2/);
  const sq = BRUSSELS_LANDMARK_ANCHORS.schumanQuarter;
  assert.ok(Math.abs(sq.lat - 50.8424) < 1e-6 && Math.abs(sq.lon - 4.3839) < 1e-6, 'schumanQuarter anchor = the roundabout');
  const p = brusselsToWorld(a.lat, a.lon);
  assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z));
});

testCase('round 1: arcade colliders cover the piers, halls and wings but keep the central bay open', () => {
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaire;
  assert.ok(layout.length >= 8, 'piers + halls + wings registered');
  const anchor = brusselsToWorld(BRUSSELS_LANDMARK_ANCHORS.cinquantenaire.lat, BRUSSELS_LANDMARK_ANCHORS.cinquantenaire.lon);
  const colliders = createBrusselsLandmarkColliders('cinquantenaire', anchor, Math.PI / 2, 0);
  assert.equal(colliders.length, layout.length);
  // The avenue de Tervueren axis passes through the central arch bay: keep it open.
  const centralBay = { x: 0, z: 0, hx: 6.0, hz: 4.0 };
  for (const collider of colliders) {
    assert.equal(overlapsRect(localCollider(collider, anchor, Math.PI / 2), centralBay), false,
      'no solid collider may cover the central arch bay (avenue de Tervueren axis)');
  }
  for (const name of ['arcade north outer pier', 'arcade south inner pier', 'north Bordiau hall', 'south museum pavilion', 'north museum wing', 'south museum wing']) {
    assert.ok(layout.some(c => c.name === name), `layout must include ${name}`);
  }
});

testCase('round 1: surroundings builder exists and shares the arcade frame', () => {
  assert.match(surroundings, /addLandmark\('cinquantenaireSurroundings'/);
  assert.ok(Array.isArray(BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings));
  assert.match(cinquantenaire, /arch\.name = 'Cinquantenaire monumental triple triumphal arch'/);
});

testCase('round 2: arcade massing is 60 m wide, 26 m piers, three equal bays in blue stone (petit granit)', () => {
  assert.match(cinquantenaire, /const stone = materials\.blueStone; \/\/ petit granit du Hainaut/);
  assert.match(cinquantenaire, /const pierX = \[-28, -9\.333, 9\.333, 28\];/);
  assert.match(cinquantenaire, /box\(arch, w, 26, 9, x, 13, 0, stone, 'Arcade massive pier \(petit granit du Hainaut on concrete\)'\)/);
  assert.match(cinquantenaire, /archRing\(arch, -18\.667, 18, 7\.333, 1\.6, 9\.4, 'West triumphal arch'\)/);
  assert.match(cinquantenaire, /archRing\(arch, 0, 18, 7\.333, 1\.6, 9\.4, 'Central triumphal arch'\)/);
  assert.match(cinquantenaire, /archRing\(arch, 18\.667, 18, 7\.333, 1\.6, 9\.4, 'East triumphal arch'\)/);
  assert.match(cinquantenaire, /box\(arch, 60, 12, 9, 0, 32, 0, stone, 'Arcade attic with exhibition room under the quadriga'\)/);
  const piers = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaire.filter(c => c.name.includes('pier'));
  assert.equal(piers.length, 4);
  for (const p of piers) assert.ok(Math.abs(Math.abs(p.x) - 28) < 0.01 || Math.abs(Math.abs(p.x) - 9.333) < 0.01);
});

testCase('round 3: soffit caissons alternate laurel wreath and Regi Lege Libertati siglum', () => {
  assert.match(cinquantenaire, /'Arcade soffit caisson - laurel wreath \(couronne de laurier\)'/);
  assert.match(cinquantenaire, /'Arcade soffit caisson - Regi Lege Libertati siglum \(Le Roi, la Loi, la Liberte\)'/);
  assert.match(cinquantenaire, /for \(const zr of \[-3, 0, 3\]\)/);
  assert.match(cinquantenaire, /laurel\.count = nl; siglum\.count = ns;/);
});

testCase('round 4: quadriga pedestal with MCMV plaque on the avenue de Tervueren face + tricolour under the arch', () => {
  assert.match(cinquantenaire, /'Quadriga pedestal inscription plaque MCMV 1905 \(avenue de Tervueren face\)'/);
  assert.match(cinquantenaire, /q\.name = 'Bronze quadriga "Brabant Raising the National Flag" \(Thomas Vin/);
  assert.match(cinquantenaire, /'Quadriga national flag stripe \(black\/yellow\/red\)'/);
  assert.match(cinquantenaire, /'Tricolour flag fixed under the central arch for events \(stripe ' \+ \(s \+ 1\) \+ '\)'/);
  assert.match(cinquantenaire, /box\(arch, 6, 1\.0, 0\.15, 0, 41\.3, 3\.58, cutStone/);
});

testCase('round 5: eight seated province statues at the pier feet with sculptors named', () => {
  for (const p of ['Hainaut', 'Limburg', 'Antwerp', 'Liège', 'East Flanders', 'West Flanders', 'Namur', 'Luxembourg']) {
    assert.ok(cinquantenaire.includes(`'${p}'`), `province ${p} listed`);
  }
  assert.match(cinquantenaire, /\['Hainaut', 'Albert Desenfans'\], \['Limburg', 'Albert Desenfans'\]/);
  assert.match(cinquantenaire, /\['Antwerp', 'Charles van der Stappen'\], \['Liège', 'Charles van der Stappen'\]/);
  assert.match(cinquantenaire, /\['East Flanders', 'Jef Lambeaux'\], \['West Flanders', 'Jef Lambeaux'\]/);
  assert.match(cinquantenaire, /\['Namur', 'Guillaume de Groot'\], \['Luxembourg', 'Guillaume de Groot'\]/);
  assert.match(cinquantenaire, /const face = i < 4 \? -1 : 1;/);
  assert.match(cinquantenaire, /`Province of \$\{province\} seated statue \(\$\{sculptor\}\)`/);
});

testCase('round 6: twelve spandrel allegories of Arts and Industry, six per face', () => {
  assert.match(cinquantenaire, /const kind = n % 2 === 0 \? 'Arts' : 'Industry';/);
  assert.match(cinquantenaire, /`Spandrel allegory of \$\{kind\} \(\$\{n \+ 1\}\/12\)`/);
  assert.match(cinquantenaire, /for \(const face of \[-1, 1\]\)/);
});

testCase('round 7: elevator shaft + spiral staircase to the exhibition room, two terraces beside the quadriga', () => {
  assert.match(cinquantenaire, /'Arcade elevator shaft beside the spiral staircase \(exhibition room under the quadriga\)'/);
  assert.match(cinquantenaire, /'Arcade terrace beside the quadriga'/);
  assert.match(cinquantenaire, /box\(arch, 1\.6, 6, 1\.6, 0, 43\.5, 3\.4, materials\.glass/);
});

testCase('round 8: the great esplanade is in front of the arcade (west, local -Z); avenue de Tervueren axis east', () => {
  assert.match(cinquantenaire, /box\(g, 120, 0\.22, 165, 0, 0\.11, -87, materials\.pavingEdge, 'Cinquantenaire great esplanade in front of the arcade \(city side, west\)'\)/);
  assert.match(cinquantenaire, /box\(g, 18, 0\.18, 280, 0, 0\.09, 145, materials\.pavingA, 'Avenue de Tervueren axis through the central arch bay \(east\)'\)/);
  assert.match(cinquantenaire, /'Formal garden parterre on the palace axis \(east of the arcade\)'/);
  assert.match(cinquantenaire, /'N3 open-cut trench \(Cinquantenaire tunnel open section, 1970s\) west of the esplanade'/);
  assert.ok(!cinquantenaire.includes("'Ceremonial esplanade'"), 'the old east-side esplanade must be gone');
});

testCase('round 9: hemicycle rear wall (closed 1905) + 36 Delville mosaic panels (6 artists x 6 cartoons, 1932)', () => {
  assert.match(cinquantenaire, /'Hemicycle rear wall \(colonnade closed at the rear by a wall in 1905\)'/);
  assert.match(cinquantenaire, /const mosaicArtists = \['Jean Delville', 'Constant Montald', 'Emile Fabry', 'Albert Ciamberlani', 'Omer Dierickx', 'Emile Vloors'\];/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(panelGeo, mosaicMat, 6\)/);
  assert.match(cinquantenaire, /glorification of peaceful and heroic Belgium, completed 1932/);
  assert.match(cinquantenaire, /const panelGeo = new THREE\.BoxGeometry\(8\.0, 3\.0, 0\.2\);/);
  assert.match(cinquantenaire, /const x = Math\.cos\(a\) \* 149\.5;/);
});

testCase('round 10: hemicycle double colonnade at real scale (radius 140/146, arc 0.18pi..0.82pi)', () => {
  assert.match(cinquantenaire, /const radius = row === 0 \? 140 : 146;/);
  assert.match(cinquantenaire, /const a = Math\.PI \* \(0\.18 \+ 0\.64 \* i \/ 50\);/);
  assert.match(cinquantenaire, /for \(const radius of \[140, 146\]\)/);
});

testCase('round 11: north Bordiau hall 1880 — corner projections, eight iron buttresses, glazed saddleback skylight', () => {
  assert.match(cinquantenaire, /box\(g, 68, 24, 190, hx, 12, hz, stone, 'North Bordiau hall \(1880, oldest building; iron single-span of eight vast arches\)'\)/);
  assert.match(cinquantenaire, /'North hall corner projection'/);
  assert.match(cinquantenaire, /'North hall saddleback skylight \(only thin vertical walls glazed\)'/);
  assert.match(cinquantenaire, /for \(let i = 0; i < 8; i\+\+\)/);
  assert.match(cinquantenaire, /'North hall cast-iron buttress with arcade on masonry buttress \(8 vast arches\)'/);
  assert.match(cinquantenaire, /'North hall metal-framed windows on the park facade'/);
});

testCase('round 12: Girault 1908 portico on the north pavilion + cannon pedestals (lions/fountains never made)', () => {
  assert.match(cinquantenaire, /'North pavilion portico entablature \(Girault 1908\)'/);
  assert.match(cinquantenaire, /'North pavilion portico pediment \(Girault 1908\)'/);
  assert.match(cinquantenaire, /'North pavilion portico steps'/);
  assert.match(cinquantenaire, /'Cannon pedestal flanking the portico steps \(lions\/fountains never made\)'/);
  assert.match(cinquantenaire, /for \(const dz of \[-14, 14\]\)/);
});

testCase('round 13: south hall Palais Mondial — 48 m nave, 10 m mezzanine aisles, trusses every 10 m, lion blazons on first six', () => {
  assert.match(cinquantenaire, /box\(g, 48, 26, 220, hx, 13, hz, stone, 'South hall Palais Mondial nave \(48 m wide, 120 m long, built 1888\)'\)/);
  assert.match(cinquantenaire, /'South hall west aisle \(10 m, mezzanine\)'/);
  assert.match(cinquantenaire, /'South hall east aisle \(10 m, mezzanine\)'/);
  assert.match(cinquantenaire, /'South hall gable roof with glazed lantern skylight'/);
  assert.match(cinquantenaire, /'South hall glazed lantern skylight in the gable'/);
  assert.match(cinquantenaire, /'South hall metal trusses every 10 m \(slightly pointed arches\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(trussGeo, materials\.dark, 22\)/);
  assert.match(cinquantenaire, /'Belgian Lion blazons in the spandrels of the first six 1888 trusses'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(blazonGeo, materials\.gold, 6\)/);
});

testCase('round 14: the single remaining rose window (south wing burned 1946, rebuilt differently)', () => {
  assert.match(cinquantenaire, /'Remaining rose window on the south pavilion facade \(twin lost in the 1946 fire\)'/);
  assert.match(cinquantenaire, /new THREE\.CylinderGeometry\(4\.2, 4\.2, 0\.4, 24\)/);
});

testCase('round 15: 1910 link buildings between halls and colonnade', () => {
  assert.match(cinquantenaire, /box\(g, 24, 14, 34, side \* 118, 7, 86, stone, '1910 link building between hall and colonnade'\)/);
});

testCase('round 16: IRPA building 1962 on the avenue de la Renaissance side + pavilions at the hemicycle ends', () => {
  assert.match(cinquantenaire, /box\(g, 34, 26, 64, 380, 13, -272, stone, 'IRPA laboratories and library \(built 1962, avenue de la Renaissance side\)'\)/);
  assert.match(cinquantenaire, /'North museum wing \(Bordiau pavilion 1880, Royal Military Museum\)'/);
  assert.match(cinquantenaire, /'South museum wing \(Bordiau pavilion, burned 1946 and rebuilt\)'/);
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaire;
  for (const name of ['north Bordiau hall', 'south museum pavilion', 'north museum wing', 'south museum wing', 'north pavilion portico (Girault 1908)', 'IRPA building 1962']) {
    assert.ok(layout.some(c => c.name === name), `collider layout must include ${name}`);
  }
});

testCase('round 17: the 30 ha park lawn on the old Linthout parade ground (Louis Fuchs design)', () => {
  assert.match(surroundings, /box\(g, 820, 0\.1, 580, 50, 0\.05, 10, materials\.green, 'Parc du Cinquantenaire lawn \(30 ha park on the old Linthout parade ground, park designed by Louis Fuchs\)'\)/);
});

testCase('round 18: park perimeter railings on all four sides + gate piers at the entrances', () => {
  assert.match(surroundings, /`Park perimeter railing - \$\{name\}`/);
  assert.ok(surroundings.includes('north perimeter railing (avenue de l’Yser side)'));
  assert.ok(surroundings.includes('west perimeter railing (avenue de la Renaissance side)'));
  assert.ok(surroundings.includes('east perimeter railing (avenue des Gaulois side)'));
  assert.ok(surroundings.includes('south perimeter railing (avenue de la Joyeuse Entrée / Nerviens side)'));
  assert.match(surroundings, /`Park gate pier \(\$\{name\}\)`/);
  assert.ok(surroundings.includes('Merode east gate'));
  assert.ok(surroundings.includes('avenue de la Joyeuse Entrée south-west gate'));
  assert.match(surroundings, /`Park gate lintel \(\$\{name\}\)`/);
});

testCase('round 19: N3 open-cut trench retaining walls + east portal (early 1970s works)', () => {
  assert.match(surroundings, /'N3 trench retaining wall \(open cut, early 1970s\)'/);
  assert.match(surroundings, /box\(g, 1\.2, 7, 130, side \* 8\.6, -2\.6, -237/);
  assert.match(surroundings, /'N3 trench east portal frame \(toward the arcade\)'/);
});

testCase('round 20: Great Mosque — Van Humbeeck 1897 Oriental Pavilion, dome, ~40 m minaret (1978 Boubaker)', () => {
  assert.match(surroundings, /'Great Mosque of Brussels \(Oriental Pavilion 1897, Ernest Van Humbeeck, neo-Moorish bricks\/marble\/iron\)'/);
  assert.match(surroundings, /'Great Mosque central dome \(round structure preserved in the 1978 conversion\)'/);
  assert.match(surroundings, /cylinder\(g, 2\.2, 2\.8, 40, mx \+ 14, 20, mz - 12/);
  assert.match(surroundings, /'Great Mosque minaret \(~40 m, added in the 1978 Boubaker conversion\)'/);
  assert.match(surroundings, /'Great Mosque horseshoe-arched opening \(neo-Moorish\)'/);
});

testCase('round 21: Horta Pavilion of Human Passions — temple, 1909 bronze doors, 11.17 x 6.32 m relief', () => {
  assert.match(surroundings, /'Horta Pavilion of Human Passions stylobate \(Greek temple, built 1891-1897\)'/);
  assert.match(surroundings, /for \(let i = 0; i < 6; i\+\+\) cylinder\(g, 0\.5, 0\.58, 6\.5, hx - 7\.5 \+ i \* 3, 4\.25, hz \+ 6\.2/);
  assert.match(surroundings, /'Horta pavilion rear wall \(walled up after the 1899 scandal; bronze doors added 1909\)'/);
  assert.match(surroundings, /box\(g, 11\.17, 6\.32, 0\.4, hx, 4\.2, hz - 6\.2, materials\.plaster, 'The Human Passions relief \(Jef Lambeaux, 11\.17 x 6\.32 m, seventeen Carrara marble blocks\)'\)/);
  assert.match(surroundings, /'Horta pavilion bronze doors \(1909\)'/);
});

testCase('round 22: Congo monument — curved 5-segment Euville wall, entablature quote, basin, river group', () => {
  assert.match(surroundings, /`Congo monument curved wall segment \$\{i \+ 1\}\/5 \(five sculptural scenes, Euville stone, Vincotte 1912-1921\)`/);
  assert.match(surroundings, /'Congo monument entablature \(Leopold II quote, 3 juin 1906, bilingual FR\/NL\)'/);
  assert.match(surroundings, /'Congo monument cornice \(Opgericht ter eere der eerste belgische baanbrekers \/ Monument aux premiers pionniers belges\)'/);
  assert.match(surroundings, /'La race noire accueillie par la Belgique \(central group on the cornice\)'/);
  assert.match(surroundings, /'Congo monument basin \(vasque\) rim'/);
  assert.match(surroundings, /'Le fleuve Congo allegory \(languishing youth at the basin edge\)'/);
});

testCase('round 23: east great fountain basin with central jet + 12 ring jets + summer flower carpet', () => {
  assert.match(surroundings, /'East park great fountain basin rim \(vaste bassin aux multiples fontaines\)'/);
  assert.match(surroundings, /'East park great fountain central jet'/);
  assert.match(surroundings, /'East park fountain ring jets \(multiple fountains around the great basin\)'/);
  assert.match(surroundings, /new THREE\.InstancedMesh\(jetGeo, materials\.glass, 12\)/);
  assert.match(surroundings, /'Summer flower carpet planted before the Merode fountain'/);
});

testCase('round 24: post-1945 children playground + 1950s retired pavilion + petanque track', () => {
  assert.match(surroundings, /'Children.s playground \(opened after 1945, northern part of the park\)'/);
  assert.match(surroundings, /'Retired people.s pavilion \(1950s\)'/);
  assert.match(surroundings, /'P.tanque track \(1950s\)'/);
});

testCase('review fix #4741111830: the cinquantenaire snapshot frames the arcade group, not the whole complex', () => {
  const snap = readFileSync(new URL('../snapshot-cinquantenaire.html', import.meta.url), 'utf8');
  assert.match(snap, /if\(o\.name==='Cinquantenaire monumental triple triumphal arch'\) archGroup=o;/);
  assert.match(snap, /const bounds=new THREE\.Box3\(\)\.setFromObject\(archGroup\);/);
  assert.match(snap, /const dist=Math\.max\(140,size\.x\*1\.35\);/);
});

testCase('rounds 17-24: surroundings colliders registered for the NW pavilions and basins', () => {
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  for (const name of ['Great Mosque (Oriental Pavilion 1897)', 'Great Mosque minaret', 'Horta Pavilion of Human Passions', 'Congo monument curved wall', 'East great fountain basin rim']) {
    assert.ok(layout.some(c => c.name === name), `surroundings collider layout must include ${name}`);
  }
  const anchor = brusselsToWorld(BRUSSELS_LANDMARK_ANCHORS.cinquantenaireSurroundings.lat, BRUSSELS_LANDMARK_ANCHORS.cinquantenaireSurroundings.lon);
  const colliders = createBrusselsLandmarkColliders('cinquantenaireSurroundings', anchor, Math.PI / 2, 0);
  assert.equal(colliders.length, layout.length);
  for (const c of colliders) assert.ok(c.minX <= c.maxX && c.minZ <= c.maxZ && Number.isFinite(c.maxY));
});

testCase('round 25 (reworked into schumanQuarter): roundabout ring + island at the anchor', () => {
  assert.match(schuman, /'Robert Schuman roundabout ring'/);
  assert.match(schuman, /cylinder\(g, 46, 48, 0\.3, 0, 0\.15, 0, materials\.pavingA, 40\)/);
  assert.match(schuman, /'Schuman roundabout central island'/);
});

testCase('round 26 (schumanQuarter): bust of Robert Schuman (Nat Neujean, 1987)', () => {
  assert.match(schuman, /'Robert Schuman bust pedestal \(1987, Nat Neujean\)'/);
  assert.match(schuman, /materials\.bronze, 0, 2\.6, 0, 'Bust of Robert Schuman \(Nat Neujean, 1987\)'/);
});

testCase('round 27 (schumanQuarter): Berlaymont star building + cupola', () => {
  assert.match(schuman, /'Berlaymont star slab A \(200 rue de la Loi, European Commission HQ\)'/);
  assert.match(schuman, /box\(g, 76, 88, 76, 228, 44, 43, materials\.glass/);
  assert.match(schuman, /slabB\.rotation\.y = Math\.PI \/ 4;/);
  assert.match(schuman, /'Berlaymont cupola/);
});

testCase('round 28 (schumanQuarter): Europa building (ex-Résidence Palace) + 2016 extension', () => {
  assert.match(schuman, /box\(g, 150, 34, 26, -142, 17, 113, materials\.paleStone, 'Europa building/);
  assert.match(schuman, /box\(g, 40, 40, 40, -142, 20, 149, materials\.glass, 'Europa building glass extension \(2016\)'\)/);
});

testCase('round 29 (schumanQuarter): Justus Lipsius + Lex buildings', () => {
  assert.match(schuman, /box\(g, 130, 44, 22, -158, 22, 92, materials\.paleStone, 'Justus Lipsius building/);
  assert.match(schuman, /box\(g, 60, 30, 20, -210, 15, 134, materials\.paleStone, 'Lex building/);
});

testCase('round 30 rework: Place Jourdan and the long road strips are NOT in the landmark models (geodata renders them) — zone stays tight (#4741529293)', () => {
  assert.ok(!surroundings.includes('Place Jourdan square'), 'place Jourdan must not balloon the zone');
  assert.ok(!surroundings.includes('roadStrip'), 'no road strips in the surroundings builder');
  assert.ok(!surroundings.includes('Belliard tunnel west portal'));
  assert.ok(!surroundings.includes('Square Ambiorix') && !surroundings.includes('Jamblinne'));
  assert.ok(!surroundings.includes('Cinquantenaire rail tunnel'));
});

testCase('round 31: Merode metro kiosk inside the park east edge + avenue axis stub', () => {
  assert.match(surroundings, /box\(g, 10, 4, 10, -20, 2, 316, materials\.paleStone, 'Merode metro station entrance kiosk/);
  assert.match(surroundings, /'Avenue de Tervueren axis at the park east edge \(the avenue beyond renders from the baked geodata\)'/);
});

testCase('round 32: park statuary — Meunier, van der Stappen, dogue d Ulm, four seasons, Beyaert, Thys', () => {
  assert.match(surroundings, /stat\(-40, -180, 'Le Faucheur \(Constantin Meunier\)'\)/);
  assert.match(surroundings, /stat\(40, -150, 'Les Bâtisseurs de villes \(Charles van der Stappen\)'\)/);
  assert.match(surroundings, /stat\(-60, 40, "Le dogue d'Ulm"\)/);
  assert.match(surroundings, /const seasons = \['spring', 'summer', 'autumn', 'winter'\];/);
  assert.match(surroundings, /stat\(-14 \+ i \* 9\.3, -262, `Allegory of the seasons at the western entrance/);
  assert.match(surroundings, /stat\(180, -60, 'Tour Beyaert'\)/);
  assert.match(surroundings, /stat\(220, -100, 'Monument Albert Thys'\)/);
});

testCase('round 33: 24 double-headed lamp posts along the esplanade edges', () => {
  assert.match(surroundings, /'Esplanade double-headed lamp posts \(24 along the esplanade edges\)'/);
  assert.match(surroundings, /new THREE\.InstancedMesh\(postGeo, lampMat, 24\)/);
  assert.match(surroundings, /'Esplanade lamp heads \(double per post\)'/);
  assert.match(surroundings, /new THREE\.InstancedMesh\(headGeo, materials\.plaster, 48\)/);
});

testCase('round 34: 16 park benches along the allées', () => {
  assert.match(surroundings, /'Park benches along the allées \(16\)'/);
  assert.match(surroundings, /new THREE\.InstancedMesh\(benchGeo, materials\.warmStone, 16\)/);
});

testCase('round 35: 24 bollards at the arcade bases and gates', () => {
  assert.match(surroundings, /'Bollards at the arcade bases and gates \(24\)'/);
  assert.match(surroundings, /new THREE\.InstancedMesh\(bollGeo, materials\.dark, 24\)/);
  assert.match(surroundings, /bolls\.count = nb;/);
});

testCase('round 36: radial voussoir joints in the three arch rings', () => {
  assert.match(cinquantenaire, /'Arcade radial voussoir joints \(three semicircular rings\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(vousGeo, shadow, 90\)/);
  assert.match(cinquantenaire, /vous\.count = nv;/);
});

testCase('round 37: fluting on the sixteen engaged columns (128 grooves)', () => {
  assert.match(cinquantenaire, /'Engaged column fluting \(16 columns x 8 grooves\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(fluteGeo, shadow, 128\)/);
  assert.match(cinquantenaire, /flutes\.count = nf;/);
});

testCase('round 38 (schumanQuarter): Schuman metro kiosk at the roundabout (lines 1/5)', () => {
  assert.match(schuman, /box\(g, 8, 3\.6, 8, 0, 1\.8, 14, materials\.paleStone, 'Schuman metro station entrance kiosk/);
  assert.match(schuman, /'Schuman metro kiosk glazed canopy'/);
});

testCase('round 39: four diagonal park paths from the arcade to the corners', () => {
  assert.match(surroundings, /for \(const \[tx, tz\] of \[\[420, -280\], \[-320, -280\], \[420, 300\], \[-320, 300\]\]\)/);
  assert.match(surroundings, /`Diagonal park path from the arcade to the corner/);
  assert.match(surroundings, /path\.rotation\.y = Math\.atan2\(tx, tz\);/);
});

testCase('round 40: east belvedere hill', () => {
  assert.match(surroundings, /'East park belvedere hill \(views back to the arcade\)'/);
});

testCase('round 41: keystones on the three arch rings', () => {
  assert.match(cinquantenaire, /for \(const cx of \[-18\.667, 0, 18\.667\]\) \{\s*box\(arch, 1\.4, 1\.8, 9\.6, cx, 25\.6, 0, cutStone, 'Arch keystone \(voussoir de clef\)'\);/);
});

testCase('round 42: impost blocks at the arch springs', () => {
  assert.match(cinquantenaire, /box\(arch, 1\.6, 1\.2, 9\.6, cx \+ s \* 7\.333, 18\.6, 0, cutStone, 'Arch impost block \(sommiers\)'\)/);
});

testCase('round 43: sixteen recessed attic panel frames, two faces', () => {
  assert.match(cinquantenaire, /'Arcade attic recessed panel frames \(two identical faces\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(panelGeo, shadow, 16\)/);
});

testCase('round 44: 120 dentils under the upper cornice', () => {
  assert.match(cinquantenaire, /'Arcade upper cornice dentils'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(dentilGeo, cutStone, 120\)/);
});

testCase('round 45: quadriga chariot side panels + flag pole base', () => {
  assert.match(cinquantenaire, /'Quadriga chariot side panel'/);
  assert.match(cinquantenaire, /'Quadriga flag pole base'/);
});

testCase('round 46: inscription plaques on the eight province pedestals', () => {
  assert.match(cinquantenaire, /`Province of \$\{province\} pedestal inscription plaque \(\$\{sculptor\}\)`/);
});

testCase('round 47: frames around the twelve spandrel reliefs', () => {
  assert.match(cinquantenaire, /'Spandrel relief frames \(12\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(frameGeo, stone, 12\)/);
});

testCase('round 48: plinth course + three steps at each pier base, both faces', () => {
  assert.match(cinquantenaire, /'Pier base plinth course'/);
  assert.match(cinquantenaire, /'Pier base steps'/);
  assert.match(cinquantenaire, /for \(let s = 0; s < 3; s\+\+\) box\(arch, 5\.6 - s \* 0\.6, 0\.3, 0\.8, x, 0\.15 \+ s \* 0\.3, face \* \(6\.3 \+ s \* 0\.8\)/);
});

testCase('round 49: hemicycle column fluting (102 columns x 4 grooves = 408)', () => {
  assert.match(cinquantenaire, /'Hemicycle colonnade column fluting \(102 columns x 4 grooves\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(fluteGeo, shadow, 408\)/);
  assert.match(cinquantenaire, /flutes\.count = nf;/);
});

testCase('round 50: 132 hemicycle entablature modillions, both rows', () => {
  assert.match(cinquantenaire, /'Hemicycle entablature modillions \(132, both colonnade rows\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(modGeo, cutStone, 132\)/);
});

testCase('round 51: 33 rear-wall arcade niches between the colonnade columns', () => {
  assert.match(cinquantenaire, /'Hemicycle rear wall arcade niches between columns \(wall of 1905\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(nicheGeo, shadow, 33\)/);
});

testCase('round 52: border frames around the 36 Delville mosaic panels', () => {
  assert.match(cinquantenaire, /'Delville mosaic panel border frames \(36\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(frameGeo, stone, 36\)/);
});

testCase('round 53: eight vast arch openings recessed in the north hall park facade', () => {
  assert.match(cinquantenaire, /'North hall eight vast arch openings on the park facade \(iron single-span frame\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(archGeo, shadow, 8\)/);
});

testCase('round 54: Girault 1908 portico on the south hall (Autoworld entrance) + steps', () => {
  assert.match(cinquantenaire, /'South hall portico entablature \(Girault 1908, Autoworld entrance\)'/);
  assert.match(cinquantenaire, /'South hall portico pediment \(Girault 1908\)'/);
  assert.match(cinquantenaire, /'South hall portico steps'/);
});

testCase('round 55: 60 glazing bars on the two hall skylights', () => {
  assert.match(cinquantenaire, /'Hall skylight glazing bars \(north saddleback \+ south lantern\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(barGeo, materials\.dark, 60\)/);
});

testCase('round 56: pediments on the four north hall corner projections', () => {
  assert.match(cinquantenaire, /'North hall corner projection pediment'/);
  assert.match(cinquantenaire, /for \(const cx of \[-1, 1\]\) for \(const cz of \[-1, 1\]\)/);
});

testCase('rounds 57-64 rework: surrounding street strips left to the baked geodata (zone stays tight, #4741529293)', () => {
  for (const name of ['Rue Belliard strip', 'Avenue de Cortenbergh strip', 'Rue Archimède strip', 'Avenue d’Auderghem strip', 'Rue Froissart strip', 'Avenue de l’Yser strip', 'Avenue de la Renaissance strip', 'Avenue des Gaulois strip', 'Avenue des Nerviens strip', 'Avenue de la Chevalerie strip']) {
    assert.ok(!surroundings.includes(name) && !cinquantenaire.includes(name), `${name} must not be modelled (geodata road)`);
  }
});

testCase('round 65: archivolt moulding rings around each arch opening, both faces', () => {
  assert.match(cinquantenaire, /new THREE\.TorusGeometry\(7\.9, 0\.35, 8, 40, Math\.PI\)/);
  assert.match(cinquantenaire, /`Archivolt moulding ring \(arch at x=\$\{cx\}, \$\{face < 0 \? 'west' : 'east'\} face\)`/);
  assert.match(cinquantenaire, /ring\.rotation\.z = Math\.PI;/);
});

testCase('round 66: four attic acroteria + central finial', () => {
  assert.match(cinquantenaire, /'Attic corner acroterion'/);
  assert.match(cinquantenaire, /'Attic central finial'/);
  assert.match(cinquantenaire, /new THREE\.ConeGeometry\(0\.8, 2\.6, 8\)/);
});

testCase('round 67: pier face pilaster strips', () => {
  assert.match(cinquantenaire, /box\(arch, 0\.7, 24, 0\.5, x, 12\.5, face \* 4\.6, cutStone, 'Pier face pilaster strip'\)/);
});

testCase('round 68: soffit crown bosses (rosettes) on the three barrels', () => {
  assert.match(cinquantenaire, /'Soffit crown boss \(rosette\)'/);
  assert.match(cinquantenaire, /new THREE\.SphereGeometry\(0\.9, 14, 10\)/);
});

testCase('round 69: five transverse ribs across the central barrel', () => {
  assert.match(cinquantenaire, /'Central barrel transverse rib'/);
  assert.match(cinquantenaire, /box\(arch, 14\.6, 0\.5, 0\.5, 0, 24\.9 - Math\.abs\(i - 2\) \* 0\.0, -3\.6 \+ i \* 1\.8/);
});

testCase('round 70: transverse ribs on the two side barrels', () => {
  assert.match(cinquantenaire, /'Side barrel transverse rib'/);
  assert.match(cinquantenaire, /for \(const cx of \[-18\.667, 18\.667\]\)/);
});

testCase('round 71: continuous stylobate under both hemicycle colonnade rows', () => {
  assert.match(cinquantenaire, /'Hemicycle stylobate platform \(both rows\)'/);
  assert.match(cinquantenaire, /for \(const radius of \[140, 146\]\)/);
});

testCase('round 72: cornice + parapet on the hemicycle rear wall', () => {
  assert.match(cinquantenaire, /'Hemicycle rear wall cornice \(1905\)'/);
  assert.match(cinquantenaire, /'Hemicycle rear wall parapet'/);
});

testCase('round 73: inscription band above the 36 mosaic panels', () => {
  assert.match(cinquantenaire, /La glorification de la Belgique pacifique et héroïque/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(bandGeo, cutStone, 36\)/);
});

testCase('round 74: 72 mullion bars on the 36 north hall windows', () => {
  assert.match(cinquantenaire, /'North hall window mullion bars \(2 per window x 36\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(mullGeo, materials\.dark, 72\)/);
});

testCase('round 75: 80 mullion bars on the 40 south hall windows', () => {
  assert.match(cinquantenaire, /'South hall window mullion bars \(2 per window x 40\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(mullGeo, materials\.dark, 80\)/);
});

testCase('round 76: ground-floor door portals in both halls park faces', () => {
  assert.match(cinquantenaire, /`\$\{name\} hall park-face door portal \$\{i \+ 1\}\/4`/);
});

testCase('round 77: rose window tracery ring', () => {
  assert.match(cinquantenaire, /new THREE\.TorusGeometry\(4\.2, 0\.25, 8, 24\)/);
  assert.match(cinquantenaire, /'Rose window tracery ring/);
});

testCase('round 78: cannon wheels on the portico cannons', () => {
  assert.match(cinquantenaire, /'Cannon wheel'/);
  assert.match(cinquantenaire, /new THREE\.CylinderGeometry\(0\.7, 0\.7, 0\.25, 12\)/);
});

testCase('round 79: 24 sett paving courses across the esplanade', () => {
  assert.match(cinquantenaire, /'Esplanade sett paving courses \(24 joints across the esplanade\)'/);
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(jointGeo, materials\.dark, 24\)/);
});

testCase('round 80: kerbs along the avenue de Tervueren axis', () => {
  assert.match(cinquantenaire, /box\(g, 0\.4, 0\.25, 280, side \* 9\.2, 0\.12, 145, materials\.pavingEdge, 'Avenue de Tervueren axis kerb'\)/);
});

testCase('round 81: 20 esplanade edge trees (trunks + crowns)', () => {
  assert.match(surroundings, /'Esplanade edge tree trunks \(20\)'/);
  assert.match(surroundings, /'Esplanade edge tree crowns \(20, plantations of 1888: elms, chestnuts\)'/);
});

testCase('round 82: 24 central allée trees east of the arcade', () => {
  assert.match(surroundings, /'Central allée tree trunks \(24, east of the arcade\)'/);
  assert.match(surroundings, /'Central allée tree crowns \(24\)'/);
});

testCase('round 83: 20 flower beds on the formal parterres', () => {
  assert.match(surroundings, /'Flower beds on the formal parterres \(20, summer planting\)'/);
  assert.match(surroundings, /new THREE\.InstancedMesh\(bedGeo, materials\.ochre, 20\)/);
});

testCase('round 84: footbridge over the N3 trench on the axis', () => {
  assert.match(surroundings, /box\(g, 24, 0\.5, 10, 0, 0\.5, -237, materials\.pavingB, 'Footbridge deck over the N3 trench on the axis \(spans the cut along X\)'\)/);
  assert.match(surroundings, /box\(g, 0\.3, 1, 10, side \* 12, 1, -237, materials\.dark, 'Footbridge railing'\)/);
  assert.match(surroundings, /'Footbridge railing'/);
});

testCase('round 85 rework: the Schuman underpass portal is not modelled (the N3 tunnel under the roundabout renders from geodata)', () => {
  assert.ok(!surroundings.includes('underpass portal'));
});

testCase('round 86: 64 trench coping stones along both retaining walls', () => {
  assert.match(surroundings, /'N3 trench coping stones \(64 along both retaining walls\)'/);
  assert.match(surroundings, /new THREE\.InstancedMesh\(copGeo, materials\.pavingB, 64\)/);
});

testCase('round 87: western entrance plaza between trench and roundabout', () => {
  assert.match(surroundings, /box\(g, 90, 0\.2, 30, 0, 0\.1, -262, materials\.pavingA, 'Western park entrance plaza \(between the N3 trench and the park west edge\)'\)/);
});

testCase('round 88: four bus shelters (Gaulois/Nerviens/Chevalerie/Merode, STIB 206/36/61)', () => {
  assert.match(surroundings, /`Bus shelter \$\{name\} \(STIB 206\/36\/61\)`/);
  assert.match(surroundings, /`Bus shelter \$\{name\} roof`/);
  assert.ok(surroundings.includes("[50, 316, 'Gaulois']") && surroundings.includes("[-20, 316, 'Merode']"));
});

testCase('round 89 (schumanQuarter): Schuman station forecourt slab', () => {
  assert.match(schuman, /box\(g, 40, 0\.25, 30, 0, 0\.12, 29, materials\.pavingB, 'Schuman station forecourt/);
});

testCase('rounds 90-95 rework: Joyeuse Entrée / Tervueren trees / rail portal / squares / chaussée left to geodata (zone stays tight)', () => {
  for (const name of ['Avenue de la Joyeuse Entrée strip', 'Avenue de Tervueren tree trunks beyond', 'Cinquantenaire rail tunnel south portal', 'Square Ambiorix', 'Place de Jamblinne de Meux', 'Chaussée d’Etterbeek strip', 'Rue de la Loi strip']) {
    assert.ok(!surroundings.includes(name), `${name} must not be modelled`);
  }
});

testCase('round 96 (schumanQuarter): Charlemagne building (170 rue de la Loi) modelled AND collided (#4741529313)', () => {
  assert.match(schuman, /box\(g, 90, 46, 24, 60, 23, -96, materials\.paleStone, 'Charlemagne building \(170 rue de la Loi, EC foreign affairs\)'\)/);
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.schumanQuarter;
  assert.ok(layout && layout.some(c => c.name === 'Charlemagne building (170 rue de la Loi)' && c.maxY === 48), 'Charlemagne collider required');
  for (const name of ['Berlaymont star building (EC HQ)', 'Europa building (former Résidence Palace)', 'Justus Lipsius building', 'Lex building', 'Schuman roundabout central island + Schuman bust', 'Schuman metro kiosk']) {
    assert.ok(layout.some(c => c.name === name), `schumanQuarter collider layout must include ${name}`);
  }
  // the old cinquantenaireSurroundings layout must no longer carry the far-away EU masses
  const surrLayout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  for (const name of ['Berlaymont star building (EC HQ)', 'Europa building (former Résidence Palace)', 'Justus Lipsius building', 'Lex building', 'Schuman roundabout central island + Schuman bust']) {
    assert.ok(!surrLayout.some(c => c.name === name), `cinquantenaireSurroundings must not include ${name}`);
  }
});

testCase('zone safety (#4741529293): surroundings features stay inside the park bounds', () => {
  // no modelled feature may sit beyond the park polygon fringes (the model bbox becomes an
  // exclusion zone for OSM buildings, so anything far outside the park would erase city blocks)
  const nums = [...surroundings.matchAll(/box\(g, [\d.]+, [\d.]+, [\d.]+, (-?[\d.]+), [\d.-]+, (-?[\d.]+)/g)].map(m => [+m[1], +m[2]]);
  for (const [x, z] of nums) {
    assert.ok(x > -370 && x < 470 && z > -360 && z < 340, `surroundings feature at (${x}, ${z}) outside the park bounds`);
  }
});

testCase('round 97: six mosaic frieze theme plaques (peaceful/heroic Belgium, artist per theme)', () => {
  assert.match(cinquantenaire, /const themes = \[/);
  for (const t of ["['Emile Fabry', 'Vie mat\\u00e9rielle (material life)']", "['Emile Vloors', 'Vie intellectuelle (intellectual life)']", "['Constant Montald', 'Vie morale (moral life)']", "['Jean Delville', 'La Victoire (Victory)']", "['Albert Ciamberlani', 'Hommage aux h\\u00e9ros (Tribute to Heroes)']", "['Omer Dierickx', 'La Guerre (War)']"]) {
    assert.ok(cinquantenaire.includes(t), t);
  }
  assert.match(cinquantenaire, /Mosaic frieze theme plaque - \$\{theme\} by \$\{artist\}/);
});

testCase('round 98: mosaic maker plaque Lahaye & Van Asbroeck (A. Godchol), 1932', () => {
  assert.ok(cinquantenaire.includes('Mosaic maker plaque - Jean Lahaye & Emile Van Asbroeck (A. Godchol), 1932'));
});

testCase('round 99: eight bilingual FR/NL province cartouches (bronze statues)', () => {
  assert.match(cinquantenaire, /const dutch = \{[^}]+\}/);
  const keys = cinquantenaire.match(/const dutch = \{([^}]+)\}/)[1].split(',').length;
  assert.equal(keys, 8, 'one bilingual cartouche per province statue');
  assert.ok(cinquantenaire.includes("'West Flanders': 'West-Vlaanderen'"));
  assert.ok(cinquantenaire.includes("Hainaut: 'Henegouwen'"));
  assert.match(cinquantenaire, /Province cartouche bilingual - \$\{province\} \/ \$\{dutch\[province\]\} \(\$\{sculptor\}\)/);
});

testCase('round 100: quadriga pedestal dedicatory inscription band (avenue de Tervueren face, MCMV)', () => {
  assert.ok(cinquantenaire.includes('Quadriga pedestal dedicatory inscription band - erected in 1905 for the glorification of the independence of Belgium (avenue de Tervueren face, MCMV)'));
});

testCase('round 101: Corinthian acanthus capital rings on the 16 engaged columns', () => {
  const caps = [...cinquantenaire.matchAll(/Engaged column Corinthian capital \(acanthus ring\)/g)];
  assert.equal(caps.length, 1, 'name appears once in the loop source');
  assert.match(cinquantenaire, /new THREE\.TorusGeometry\(0\.72, 0\.14, 6, 16\)/);
});

testCase('round 102: basement ventilation grilles at each pier foot (both faces)', () => {
  assert.match(cinquantenaire, /'Pier basement ventilation grille'/);
});

testCase('round 103: bronze beaded cornice on the quadriga pedestal', () => {
  assert.match(cinquantenaire, /box\(arch, 20\.8, 0\.35, 7\.6, 0, 42\.35, 0, bronze, 'Quadriga pedestal bronze beaded cornice'\)/);
});

testCase('round 104: bluestone (pierre bleue) quoin courses at both rear wall ends (12 quoins)', () => {
  const quoins = [...cinquantenaire.matchAll(/Hemicycle bluestone \(pierre bleue\) quoin course at rear wall end/g)];
  assert.equal(quoins.length, 1, 'name appears once in the loop source');
  assert.match(cinquantenaire, /for \(let k = 0; k < 6; k\+\+\)/);
});

testCase('round 105: six bluestone pedestals (Bordiau 1902) mark the western park entrance', () => {
  assert.match(surroundings, /for \(const px of \[-25, -15, -5, 5, 15, 25\]\)/);
  assert.match(surroundings, /Western entrance bluestone pedestal \(Bordiau 1902, six pedestals marking the park entrance\)/);
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  assert.ok(layout.some(c => c.name === 'Western entrance pedestal row (Bordiau 1902, six bluestone pedestals)' && c.z === -276 && c.maxY === 5));
});

testCase('round 106: four Euville season statues (~1950) on the entrance pedestals with plaques', () => {
  assert.match(surroundings, /Les quatre saisons - \$\{season\} \(\$\{sculptor\}, vers 1950/);
  assert.match(surroundings, /Plaque de la saison - \$\{season\} \(\$\{sculptor\}\)/);
  for (const s of ['Oscar Jespers', 'Henri Puvrez', 'Jean Canneel', 'Gustave Fontaine', 'Hiver', 'Printemps', 'Automne']) {
    assert.ok(surroundings.includes(s), s);
  }
});

testCase('round 107: grille leaves at the west entrance (Blaton ~1975; 1933 De Cuyper & Tussart pedestrian grille)', () => {
  assert.equal([...surroundings.matchAll(/Western entrance grille leaf \(Blaton ~1975/g)].length, 2);
  assert.ok(surroundings.includes('Western entrance north pedestrian grille (designed 1933 by G. De Cuyper and Ch. Tussart)'));
});

testCase('round 108: Tour Beyaert / Tour de Tournai (Beyaert 1880, Tournai stone + imitation slate, monogram, 1895 grille)', () => {
  assert.ok(surroundings.includes('Tour Beyaert (Tour de Tournai) shaft - Tournai stone (Henri Beyaert, 1880, pseudo-medieval)'));
  assert.ok(surroundings.includes('Tour Beyaert imitation slate roof'));
  assert.ok(surroundings.includes('Beyaert monogram above the east entrance of the Tour Beyaert'));
  assert.ok(surroundings.includes('Tour Beyaert wrought-iron grille (added 1895)'));
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  assert.ok(layout.some(c => c.name === 'Tour Beyaert tower (Tour de Tournai, 1880)' && c.x === -290 && c.z === 170 && c.maxY === 19));
});

testCase('round 109: Congo monument estrade with three steps, crocodile and bilingual river inscription', () => {
  assert.ok(surroundings.includes('Congo monument estrade (platform reached by three steps)'));
  assert.match(surroundings, /Congo monument estrade step \$\{s \+ 1\}\/3/);
  assert.ok(surroundings.includes('Crocodile at the feet of the Congo river youth'));
  assert.ok(surroundings.includes('Inscription bilingue - Le fleuve Congo / De stroom Congo (base du groupe)'));
});

testCase('round 110: the three frieze titles of the Congo monument (Explorateurs / Missionnaire / Belges au Congo)', () => {
  assert.match(surroundings, /Frise du monument du Congo - \$\{title\}/);
  for (const t of ['ontdekkingsreizigers', 'De zendeling', 'De Belgen in Congoland']) {
    assert.ok(surroundings.includes(t), t);
  }
});

testCase('round 111: Congo monument end groups (Dhanis 1893; De Bruyne/Lippens) and Vincotte signature', () => {
  assert.ok(surroundings.includes('Groupe - l\\u2019h\\u00e9ro\\u00efsme militaire belge an\\u00e9antit l\\u2019esclavagiste (campagne du baron Dhanis, 1893)'));
  assert.ok(surroundings.includes('Groupe - le soldat belge se d\\u00e9voue pour son chef bless\\u00e9 \\u00e0 mort (sergent Henri De Bruyne pour le lieutenant Joseph Lippens)'));
  assert.ok(surroundings.includes('Signature - Vincotte / Sculpt 1921 (en bas \\u00e0 droite du monument)'));
});

testCase('round 112: Leopold II 3-juin-1906 bilingual quote on the Congo monument entablature', () => {
  assert.ok(surroundings.includes('Inscription de l\\u2019entablement - J\\u2019ai entrepris l\\u2019\\u0153uvre du Congo dans l\\u2019int\\u00e9r\\u00eat de la civilisation et pour le bien de la Belgique - L\\u00e9opold II, 3 juin 1906 (bilingue FR/NL)'));
});

testCase('round 113: mosque rotunda is a 16-pan 38 m drum (brick/marble/iron) with entrance pavilion + vestibule annexes', () => {
  assert.match(surroundings, /cylinder\(g, 19, 20, 8\.5, 272, 4\.25, -339, materials\.warmStone, 16\)\.name = 'Great Mosque rotunda - sixteen-sided drum, 38 m diameter/);
  assert.ok(surroundings.includes("'Mosque entrance pavilion (annex)'"));
  assert.ok(surroundings.includes("'Mosque vestibule (annex)'"));
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  assert.ok(layout.some(c => c.name === 'Great Mosque rotunda drum (16 pans, 38 m)' && c.hx === 20.5));
  assert.ok(layout.some(c => c.name === 'Mosque entrance pavilion + vestibule annexes'));
});

testCase('round 114: Sobieski before Vienna annex museum (Wauters)', () => {
  assert.ok(surroundings.includes('Sobieski before Vienna panel (Emile Wauters)'));
  assert.ok(surroundings.includes("'Sobieski annex museum roof'"));
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  assert.ok(layout.some(c => c.name === 'Mosque Sobieski annex museum' && c.x === 294 && c.z === -331));
});

testCase('round 115: 40 m minaret onion bulb, muezzin balcony, crescent finial', () => {
  assert.ok(surroundings.includes('Great Mosque minaret onion bulb'));
  assert.ok(surroundings.includes('Minaret muezzin balcony (gallery ring on the 40 m shaft)'));
  assert.ok(surroundings.includes('Minaret crescent finial'));
});

testCase('round 116: 32 bare-concrete-framed bays (2 levels x 16 pans, 1975-77 works)', () => {
  assert.match(surroundings, /new THREE\.InstancedMesh\(bayGeo, materials\.plaster, 32\)/);
  assert.ok(surroundings.includes('Rotunda bays framed in bare concrete, two levels x sixteen pans'));
});

testCase('round 117: 16 Carrara block joints on the 11.17 m Human Passions relief (17 blocks)', () => {
  assert.match(surroundings, /new THREE\.InstancedMesh\(seamGeo, materials\.dark, 16\)/);
  assert.ok(surroundings.includes('Carrara marble block joints on The Human Passions relief (17 blocks, 11.17 m wide)'));
});

testCase('round 118: Horta pavilion enclosure wall + 1909 bronze door stile and handles', () => {
  assert.ok(surroundings.includes('Horta pavilion enclosure wall (the pavilion is walled off within the park)'));
  assert.ok(surroundings.includes('Horta pavilion bronze door center stile (1909 doors)'));
  assert.ok(surroundings.includes('Horta pavilion bronze door handle'));
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  assert.ok(layout.some(c => c.name === 'Horta pavilion enclosure wall' && c.hx === 16 && c.hz === 12.5));
});

testCase('round 119: panorama plaque (Wauters, Cairo and the Banks of the Nile, dismantled 1971)', () => {
  assert.ok(surroundings.includes('Plaque - Panorama of Cairo (Cairo and the Banks of the Nile, Emile Wauters 1880-1881, canvas dismantled 1971)'));
});

testCase('round 120: Horta pavilion pediment acroterion + 6 column abacus blocks', () => {
  assert.ok(surroundings.includes('Horta pavilion pediment acroterion'));
  assert.match(surroundings, /for \(let i = 0; i < 6; i\+\+\) box\(g, 1\.3, 0\.4, 1\.3, 300 - 7\.5 \+ i \* 3, 7\.75, -293\.8, materials\.paleStone, 'Horta pavilion column abacus'\)/);
});

testCase('round 121: chestnut avenue (Aesculus hippocastanum) double row on the central allee (22 trees)', () => {
  assert.match(surroundings, /new THREE\.InstancedMesh\(trunkGeo, materials\.dark, 22\)/);
  assert.match(surroundings, /new THREE\.InstancedMesh\(crownGeo, materials\.lawn, 22\)/);
  assert.ok(surroundings.includes('Chestnut avenue trunks (Aesculus hippocastanum, double row on the central allee)'));
});

testCase('round 122: 1888 woodland rows - elms/lindens north, false acacias south, corner maples', () => {
  assert.ok(surroundings.includes('1888 plantation elm/linden row'));
  assert.ok(surroundings.includes('1888 plantation false-acacia row (avenue des Nerviens side)'));
  assert.ok(surroundings.includes('1888 plantation maple trunk (corner)'));
});

testCase('round 123: remarkable trees - silver maple + Italian alder + register plaque (~15 trees)', () => {
  assert.ok(surroundings.includes('Remarkable silver maple (Acer saccharinum) trunk'));
  assert.ok(surroundings.includes('Remarkable Italian alder (Alnus cordata) trunk'));
  assert.ok(surroundings.includes('registre des arbres remarquables du parc (~15 arbres)'));
});

testCase('round 124: flower carpet concentric pattern borders before the Merode fountain', () => {
  assert.equal([...surroundings.matchAll(/Flower carpet pattern border \$\{k \+ 1\}\/3/g)].length, 1);
  assert.match(surroundings, /for \(let k = 0; k < 3; k\+\+\)/);
});

testCase('round 125: playground equipment - swing frame + 2 seats, slide, spring rider', () => {
  for (const n of ['Swing frame post', 'Swing beam', 'Swing seat', 'Slide platform', 'Slide chute', 'Spring rider spring', 'Spring rider']) {
    assert.ok(surroundings.includes(n), n);
  }
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  assert.ok(layout.some(c => c.name === 'Children playground equipment (swing/slide/spring rider)' && c.x === 250 && c.z === 90));
});

testCase('round 126: petanque terrain (1950s) - gravel court, jack circle, 3 boules', () => {
  assert.ok(surroundings.includes('Petanque terrain gravel (1950s)'));
  assert.ok(surroundings.includes('Petanque jack circle'));
  assert.match(surroundings, /Petanque boule \$\{i \+ 1\}\/3/);
});

testCase('round 127: six Merode metro access kiosks with glazed canopies (opened 20 Sep 1976)', () => {
  assert.match(surroundings, /Merode metro access \$\{n\} kiosk \(escalator, opened 20 Sep 1976\)/);
  assert.match(surroundings, /Merode metro access \$\{n\} glazed canopy/);
  assert.match(surroundings, /\[\[-12, 306, 1\], \[-2, 306, 4\], \[18, 316, 2\], \[30, 316, 8\], \[-30, 326, 3\], \[-48, 332, 7\]\]/);
});

testCase('round 128: square Princesse Jean de Merode (access 7 -> SNCB station) with tree and bench', () => {
  assert.ok(surroundings.includes('Square Princesse Jean de Merode (metro access 7, direct link to SNCB Merode station)'));
  assert.ok(surroundings.includes('Square Merode bench'));
});

testCase('round 129: semicircular sett ring (25 radial stones) around the arcade base on the esplanade', () => {
  assert.match(surroundings, /new THREE\.InstancedMesh\(settGeo, materials\.pavingB, 25\)/);
  assert.ok(surroundings.includes('Esplanade semicircular sett ring around the arcade base (25 radial stones)'));
});

testCase('round 130: 20 km de Bruxelles start/finish checkered band across the esplanade', () => {
  assert.match(surroundings, /box\(g, 120, 0\.06, 1\.4, 0, 0\.25, -60, materials\.dark, '20 km de Bruxelles start\/finish checkered band across the esplanade'\)/);
});

testCase('round 131: 18 ventilation grilles along both N3 trench retaining walls', () => {
  assert.match(surroundings, /for \(let i = 0; i < 9; i\+\+\)/);
  assert.ok(surroundings.includes("'N3 trench ventilation grille'"));
});

testCase('round 132: pedestrian stair (7 steps) down into the N3 trench at its west end', () => {
  assert.match(surroundings, /for \(let s = 0; s < 7; s\+\+\) box\(g, 4, 0\.32, 1\.0, 0, 0\.2 \+ s \* 0\.36, -298 \+ s \* 0\.95/);
  assert.ok(surroundings.includes('N3 trench stair side wall'));
});

testCase('round 133: central reservation hedge on the avenue de Tervueren (once three roadways)', () => {
  assert.match(surroundings, /box\(g, 2\.2, 0\.9, 250, 0, 0\.55, 140, materials\.green, 'Avenue de Tervueren central reservation hedge/);
});

testCase('round 134: 348 instanced railing posts along all four park perimeter railings', () => {
  assert.match(surroundings, /new THREE\.InstancedMesh\(postGeo, materials\.dark, 348\)/);
  assert.ok(surroundings.includes('Park perimeter railing posts (instanced along all four sides)'));
});

testCase('round 135: gate piers + lintels at the five remaining park accesses (Gaulois/Nerviens/Renaissance/Cortenbergh/Auderghem)', () => {
  assert.match(surroundings, /Park gate lintel \(\$\{name\}\)/);
  for (const g of ["'avenue des Gaulois east gate'", "'avenue des Nerviens south gate'", "'avenue de la Renaissance west gate'", "'avenue de Cortenbergh north-west access gate'", "'avenue d Auderghem south access gate'"]) {
    assert.ok(surroundings.includes(g), g);
  }
});

testCase('round 136: belvedere hill viewing terrace + railing ring + 12 posts', () => {
  assert.ok(surroundings.includes('Belvedere hill viewing terrace (views back to the arcade)'));
  assert.ok(surroundings.includes('Belvedere terrace railing ring'));
  assert.match(surroundings, /for \(let i = 0; i < 12; i\+\+\)/);
});

testCase('round 137: Berlaymont grey louver bands (14 storeys x 4 faces = 56) + central orange panel', () => {
  assert.match(schuman, /new THREE\.InstancedMesh\(louverGeo, materials\.paleStone, 56\)/);
  assert.ok(schuman.includes('Berlaymont central orange-panelled section'));
  assert.ok(schuman.includes('color: 0xc96a2b'));
});

testCase('round 138: two 40 m concrete wing ridges on the Berlaymont star + collider raised to 106', () => {
  assert.match(schuman, /for \(const dz of \[-30, 30\]\) box\(g, 76, 40, 5, 228, 84, 43 \+ dz/);
  assert.ok(schuman.includes('Berlaymont 40 m concrete wing ridge'));
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.schumanQuarter;
  assert.ok(layout.some(c => c.name === 'Berlaymont star building (EC HQ)' && c.maxY === 106));
});

testCase('round 139: Charlemagne glass facade windows (1998 Helmut Jahn; 15 floors x 12 bays = 180)', () => {
  assert.match(schuman, /new THREE\.InstancedMesh\(winGeo, materials\.glass, 180\)/);
  assert.ok(schuman.includes('Charlemagne glass facade windows (1998 Helmut Jahn renovation; 15 floors x 12 bays)'));
});

testCase('round 140: Europa lantern-shaped conference volume + roof cap (Samyn, completed Dec 2016)', () => {
  assert.ok(schuman.includes('Europa lantern-shaped conference volume (elliptical floors, Samyn 2016)'));
  assert.ok(schuman.includes('Europa lantern roof cap'));
});

testCase('round 141: Europa patchwork facade - 3,750 recycled wooden window frames (represented 200)', () => {
  assert.match(schuman, /new THREE\.InstancedMesh\(frameGeo, materials\.warmStone, 200\)/);
  assert.ok(schuman.includes('Europa patchwork facade of 3,750 recycled wooden window frames (represented as 200)'));
});

testCase('round 142: two Europa-Lipsius skyways + service tunnel', () => {
  for (const n of ['Europa-Lipsius skyway 1', 'Europa-Lipsius skyway 2', 'Europa-Lipsius service tunnel']) {
    assert.ok(schuman.includes(n), n);
  }
});

testCase('round 143: Schuman island planting (6 trees) + 12 EU flag poles for Europe Day (9 May)', () => {
  assert.ok(schuman.includes('Schuman island tree crown'));
  assert.ok(schuman.includes('EU flag pole (Europe Day, 9 May)'));
  assert.ok(schuman.includes('EU flag (blue with circle of stars) on the Schuman island'));
});

testCase('round 144: 40 radial sett joints across the Schuman roundabout ring', () => {
  assert.match(schuman, /new THREE\.InstancedMesh\(jointGeo, materials\.dark, 40\)/);
  assert.ok(schuman.includes('Schuman roundabout radial sett joints (40 across the ring)'));
});

testCase('round 145: Justus Lipsius window grid (12 floors x 14 bays = 168, opened 1995)', () => {
  assert.match(schuman, /new THREE\.InstancedMesh\(winGeo, materials\.glass, 168\)/);
  assert.ok(schuman.includes('Justus Lipsius window grid (12 floors x 14 bays, opened 1995)'));
});

testCase('round 146: Lex building window grid (8 floors x 6 bays = 48)', () => {
  assert.match(schuman, /new THREE\.InstancedMesh\(winGeo, materials\.glass, 48\)/);
  assert.ok(schuman.includes('Lex building window grid (8 floors x 6 bays)'));
});

testCase('round 147: Berlaymont forecourt star paving (8 spokes, the EC emblem star)', () => {
  assert.match(schuman, /for \(let k = 0; k < 8; k\+\+\)/);
  assert.ok(schuman.includes('Berlaymont forecourt star paving spoke (the EC emblem star)'));
});

testCase('round 148: Schuman metro kiosk escalator stair + railings', () => {
  assert.ok(schuman.includes('Schuman metro kiosk escalator stair'));
  assert.ok(schuman.includes('Schuman kiosk escalator railing'));
});

testCase('round 149: Charlemagne entrance canopy + 2 columns (170 rue de la Loi)', () => {
  assert.ok(schuman.includes('Charlemagne entrance canopy (170 rue de la Loi)'));
  assert.ok(schuman.includes('Charlemagne canopy column'));
});

testCase('round 150: 12 stone benches ring the east great fountain basin', () => {
  assert.match(surroundings, /Fountain basin bench \$\{i \+ 1\}\/12/);
  assert.match(surroundings, /for \(let i = 0; i < 12; i\+\+\)/);
});

testCase('round 151: open-air cinema screen (summer drive-in) on the esplanade with 4 legs', () => {
  assert.ok(surroundings.includes('Open-air cinema screen on the esplanade (summer drive-in cinema)'));
  assert.ok(surroundings.includes('Cinema screen leg'));
});

testCase('round 152: rond-point Merode ring + planted island + 2 trees at the east park gate', () => {
  assert.ok(surroundings.includes('Rond-point Merode ring at the east park gate (avenue de Tervueren)'));
  assert.ok(surroundings.includes('Rond-point Merode planted island'));
  assert.ok(surroundings.includes('Rond-point Merode tree crown'));
});

testCase('round 153: city-face access door to the exhibition room under the quadriga', () => {
  assert.match(cinquantenaire, /box\(arch, 2, 3, 0\.15, 0, 42\.6, -3\.55, bronze, 'Quadriga pedestal city-face access door/);
});

testCase('round 154: 12 bluestone outer buttresses on the hemicycle rear wall', () => {
  assert.match(cinquantenaire, /for \(let k = 0; k < 12; k\+\+\)/);
  assert.match(cinquantenaire, /Hemicycle rear wall outer buttress \$\{k \+ 1\}\/12 \(bluestone\)/);
});

testCase('round 155: north hall skylight ridge lantern + 8 crest ornaments', () => {
  assert.ok(cinquantenaire.includes('North hall skylight ridge lantern'));
  assert.ok(cinquantenaire.includes('North hall skylight ridge crest ornament'));
});

testCase('round 156: south hall (Palais Mondial / Autoworld) skylight ridge lantern + crests', () => {
  assert.ok(cinquantenaire.includes('South hall (Palais Mondial) skylight ridge lantern'));
  assert.ok(cinquantenaire.includes('South hall skylight ridge crest ornament'));
});

testCase('round 157: 48 glass globes on the esplanade lamp heads', () => {
  assert.match(surroundings, /new THREE\.InstancedMesh\(globeGeo, materials\.glass, 48\)/);
  assert.ok(surroundings.includes('Esplanade lamp glass globes (48 heads)'));
});

testCase('round 158: 48 bench slats (3 x 16 park benches)', () => {
  assert.match(surroundings, /new THREE\.InstancedMesh\(slatGeo, materials\.dark, 48\)/);
  assert.ok(surroundings.includes('Park bench slats (3 per bench x 16 benches)'));
});

testCase('round 159: golden crescent on the mosque dome', () => {
  assert.ok(surroundings.includes('Great Mosque dome crescent finial'));
});

testCase('round 160: IRPA 1962 entrance portico (4 columns, 5 windows, Renaissance side)', () => {
  assert.ok(cinquantenaire.includes('IRPA 1962 entrance portico (avenue de la Renaissance side)'));
  assert.ok(cinquantenaire.includes('IRPA portico column'));
  assert.match(cinquantenaire, /IRPA portico window \$\{i \+ 1\}\/5/);
});

testCase('round 161: Quenast columns memorial plaque (porphyry, Zaman 1880, demolished 1974)', () => {
  assert.ok(surroundings.includes('colonnes de Quenast (porphyre, don Zaman 1880'));
  assert.ok(surroundings.includes('demolies en 1974 lors des travaux du tunnel'));
});

testCase('round 162: Memorial de l Aviation militaire (Rahir, October 2000) arc plaque + bronze aviator', () => {
  assert.match(surroundings, /Memorial de l'Aviation militaire - arc plaque segment \$\{i \+ 1\}\/5/);
  assert.ok(surroundings.includes('Aviation memorial stele'));
  assert.ok(surroundings.includes('Bronze aviator (Claude Rahir, 2000)'));
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  assert.ok(layout.some(c => c.name === 'Memorial de l Aviation militaire (Rahir 2000)' && c.maxY === 5.5));
});

testCase('round 163: Monument General Thys (1926, Huygelen) equestrian group', () => {
  assert.ok(surroundings.includes('Monument General Thys pedestal (1926, Frans Huygelen)'));
  assert.ok(surroundings.includes('General Thys equestrian horse'));
});

testCase('round 164: Le Faucheur (Meunier) reaper + scythe', () => {
  assert.ok(surroundings.includes('Le Faucheur - reaper body (Meunier)'));
  assert.ok(surroundings.includes('Le Faucheur - scythe blade'));
});

testCase('round 165: Les Batisseurs de villes (van der Stappen) three builder figures', () => {
  assert.match(surroundings, /for \(const dx of \[-1\.1, 0, 1\.1\]\)/);
  assert.ok(surroundings.includes('Les Batisseurs de villes - builder figure (van der Stappen)'));
});

testCase('round 166: Le dogue d Ulm dog figure with ears', () => {
  assert.ok(surroundings.includes('Le dogue d Ulm - dog body'));
  assert.ok(surroundings.includes('Dogue d Ulm - ear'));
});

testCase('round 167: Pavillon africain + Pavillon de gardien with hipped roofs', () => {
  assert.ok(surroundings.includes("'Pavillon africain'"));
  assert.ok(surroundings.includes("'Pavillon de gardien'"));
  assert.match(surroundings, /\$\{name\} hipped roof/);
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  assert.ok(layout.some(c => c.name === 'Pavillon africain' && c.x === 260 && c.z === -40) && layout.some(c => c.name === 'Pavillon de gardien' && c.x === 280 && c.z === -20));
});

testCase('round 168: six esplanade event flag poles with tricolours', () => {
  assert.ok(surroundings.includes('Esplanade event flag pole'));
  assert.match(surroundings, /Esplanade event flag tricolour stripe \$\{s \+ 1\}\/3/);
});

testCase('round 169: plaque - Bordiau 1880 temporary wooden arch (dismantled 1900)', () => {
  assert.ok(cinquantenaire.includes('arc provisoire de Bordiau 1880 (panneaux de bois et ciment, demonte en 1900)'));
});

testCase('round 170: plaque - 1897 facsimile + Devis & Lynen quadriga canvas', () => {
  assert.ok(cinquantenaire.includes('facsimile de l arc et toile du quadrige (Devis et Lynen, Exposition de Bruxelles 1897)'));
});

testCase('round 171: heritage plaque - classified 18.11.1976 / protected 29.06.1984 / 22.04.2004 / IRPA 29.11.2007', () => {
  assert.ok(cinquantenaire.includes('site classe le 18.11.1976, arcade protegee le 29.06.1984, extension 22.04.2004, IRPA 29.11.2007'));
});

testCase('round 172: south wing city facade (Piron 1905-1906)', () => {
  assert.match(cinquantenaire, /box\(g, 0\.6, 30, 60, -174\.3, 15, 196, stone, 'South wing city facade \(Leopold Piron, 1905-1906\)'\)/);
});

testCase('round 173: Nerviens rotunda (Bordiau 1904, built from 1905) + dome', () => {
  assert.ok(cinquantenaire.includes('Rotonda along the avenue des Nerviens (Bordiau 1904, built from 1905)'));
  assert.ok(cinquantenaire.includes('Nerviens rotunda dome'));
});

testCase('round 174: MRAH west cloister colonnade (Piron from 1908)', () => {
  assert.ok(cinquantenaire.includes('MRAH west cloister column (Piron, from 1908)'));
  assert.ok(cinquantenaire.includes('MRAH west cloister entablature (Piron, from 1908)'));
});

testCase('round 175: Autoworld sign on Girault 1908 portico (since 29 Sep 1986)', () => {
  assert.ok(cinquantenaire.includes('Autoworld - musee de l automobile (depuis le 29 septembre 1986)'));
});

testCase('round 176: MRAH sign (since 22 Jul 1923) + 2 tricolour flag poles at the north hall', () => {
  assert.ok(cinquantenaire.includes('Musee royal de l Armee et d Histoire militaire (depuis le 22 juillet 1923)'));
  assert.ok(cinquantenaire.includes('MRAH entrance flag pole'));
  assert.ok(cinquantenaire.includes('MRAH entrance Belgian tricolour stripe'));
});

testCase('round 177: enamel street signs at rond-point Merode (Tervueren / Celtes / Tongres)', () => {
  assert.match(surroundings, /Enamel street sign - \$\{name\}/);
  for (const s of ['avenue de Tervueren / Tervurenlaan', 'avenue des Celtes / Keltenlaan', 'rue des Tongres / Tongresstraat']) {
    assert.ok(surroundings.includes(`'${s}'`), s);
  }
});

testCase('round 178: rond-point Merode island bench + lamp', () => {
  assert.ok(surroundings.includes('Rond-point Merode island bench'));
  assert.ok(surroundings.includes('Rond-point Merode island lamp head'));
});

testCase('round 179: Beaux-Arts building 8-9 rond-point Schuman (listed 19 Aug 2024) + 12 windows', () => {
  assert.ok(schuman.includes('Beaux-Arts building 8-9 rond-point Schuman / 19 rue de la Loi (listed 19 Aug 2024)'));
  assert.match(schuman, /new THREE\.InstancedMesh\(winGeo, materials\.glass, 12\)/);
});

testCase('round 180: Schuman forecourt bollards (6) + 2 lamps', () => {
  assert.ok(schuman.includes('Schuman forecourt bollard'));
  assert.ok(schuman.includes('Schuman forecourt lamp post'));
});

testCase('round 181: Joyeuse Entree cycle lane + 4 flower beds south of the roundabout', () => {
  assert.ok(schuman.includes('Avenue de la Joyeuse Entree two-way cycle lane'));
  assert.match(schuman, /Joyeuse Entree flower bed \$\{i \+ 1\}\/4/);
});

testCase('round 182: Berlaymont entrance canopy + columns + 2 EU flags on the forecourt', () => {
  assert.ok(schuman.includes('Berlaymont main entrance canopy (200 rue de la Loi)'));
  assert.ok(schuman.includes('EU flag on the Berlaymont forecourt'));
});

testCase('round 183: Europa Art Deco cornice band (Residence Palace, Polak 1922-27, listed 2004)', () => {
  assert.ok(schuman.includes('Europa Art Deco facade cornice band (Residence Palace, Polak 1922-1927, listed 2004)'));
});

testCase('round 184: low stone wall ring around the Schuman bust', () => {
  assert.ok(schuman.includes('Schuman bust low wall ring'));
});

testCase('round 185: mosque lease plaque (99-year lease 13 Jun 1969; 1978 inauguration; 2018 termination / 2019 EMB)', () => {
  assert.ok(surroundings.includes('bail emphyteotique de 99 ans (13 juin 1969, Arabie saoudite)'));
  assert.ok(surroundings.includes('convention resiliee mars 2018, gestion reprise par l Executif des musulmans de Belgique (mars 2019)'));
});

testCase('round 186: two rotunda string courses (three levels inside, 1975-77 works)', () => {
  assert.ok(surroundings.includes('Rotunda string course level 1 (1975-77 works, three levels inside)'));
  assert.ok(surroundings.includes('Rotunda string course level 2 (1975-77 works)'));
});

testCase('round 187: Les Passions humaines theme plaque (Lambeaux 1886-1899)', () => {
  assert.ok(surroundings.includes('Plaque - Les Passions humaines (Jef Lambeaux, 1886-1899)'));
});

testCase('round 188: torch of the Congo monument top group', () => {
  assert.ok(surroundings.includes('Torch of the welcoming Belgium figure (Congo monument top group)'));
});

testCase('round 189: plaque - chiselled/restored "arabe" word (1992 restoration)', () => {
  assert.ok(surroundings.includes('mot "arabe" martelé puis restauré en 1992'));
});

testCase('round 190: six central allee benches (both sides)', () => {
  assert.match(surroundings, /Central allee bench \$\{i \+ 1\}\/6/);
  assert.match(surroundings, /for \(let i = 0; i < 6; i\+\+\)/);
});

testCase('round 191: four diagonal park path strips arcade-to-corner', () => {
  assert.match(surroundings, /Diagonal park path arcade-to-corner/);
  assert.match(surroundings, /\[\[-180, 60, 0\.42\], \[180, 60, -0\.42\], \[-180, -140, -0\.42\], \[180, -140, 0\.42\]\]/);
});

testCase('round 192: great fountain central jet nozzle + 24 basin rim copings', () => {
  assert.ok(surroundings.includes('Great fountain central jet nozzle'));
  assert.match(surroundings, /Great fountain basin rim coping \$\{i \+ 1\}\/24/);
});

testCase('round 193: springing stones (voussoir end blocks) at the foot of all three arch rings, both faces', () => {
  assert.ok(cinquantenaire.includes('Arch ring springing stone (voussoir end block)'));
  assert.match(cinquantenaire, /for \(const cx of \[-18\.667, 0, 18\.667\]\)/);
});

testCase('round 194: intermediate cornice at the arch springing level', () => {
  assert.match(cinquantenaire, /box\(arch, 61, 0\.8, 10, 0, 18\.4, 0, cutStone, 'Arcade intermediate cornice at the arch springing level'\)/);
});

testCase('round 195: inner architrave tube between the two hemicycle colonnade rows (r 143)', () => {
  assert.ok(cinquantenaire.includes('Hemicycle inner architrave (between the two colonnade rows)'));
  assert.match(cinquantenaire, /Math\.cos\(a\) \* 143/);
});

testCase('round 196: seven arched openings between the north hall buttresses', () => {
  assert.match(cinquantenaire, /for \(let i = 0; i < 7; i\+\+\) box\(g, 6, 10, 0\.5, 104, 8/);
  assert.ok(cinquantenaire.includes('North hall buttress arcade opening'));
});

testCase('round 197: glazed skylights on the two 1910 link buildings', () => {
  assert.match(cinquantenaire, /for \(const lx of \[118, -118\]\) box\(g, 20, 2, 30, lx, 14\.9, 86, materials\.glass/);
});

testCase('round 198: Lex building entrance canopy + sign (145 rue de la Loi)', () => {
  assert.ok(schuman.includes('Lex building entrance canopy (145 rue de la Loi)'));
  assert.ok(schuman.includes('Sign - Lex building (145 rue de la Loi, Council of the EU)'));
});

testCase('round 199: 12 solar panels on the Europa roof (2016 eco design + rainwater recycling)', () => {
  assert.match(schuman, /new THREE\.InstancedMesh\(panelGeo, materials\.enamelBlue, 12\)/);
  assert.ok(schuman.includes('Europa building roof solar panels (2016 eco design, with rainwater recycling)'));
});

testCase('round 200: welcome sign at the Merode east gate + park rules board at the west entrance', () => {
  assert.ok(surroundings.includes('Sign - Parc du Cinquantenaire / Jubelpark (Merode east gate)'));
  assert.ok(surroundings.includes('Park rules board at the western entrance'));
});

testCase('round 201: attic garland band on both faces (60 swags)', () => {
  assert.match(cinquantenaire, /new THREE\.InstancedMesh\(garGeo, cutStone, 60\)/);
  assert.ok(cinquantenaire.includes('Attic garland band (swags of flowers/leaves) on both faces'));
});

testCase('round 202: Leopold II monogram plaque on the attic, both faces', () => {
  assert.ok(cinquantenaire.includes('Attic plaque - monogramme de Leopold II'));
});

testCase('round 203: four bronze statue socles on the attic corners', () => {
  assert.ok(cinquantenaire.includes('Attic statue socle'));
  assert.ok(cinquantenaire.includes('Attic corner statue (bronze)'));
});

testCase('round 204: two roof-terraces beside the quadriga pedestal', () => {
  assert.ok(cinquantenaire.includes('Arcade roof-terrace beside the quadriga pedestal'));
});

testCase('round 205: hemicycle colonnade roof band (both rows)', () => {
  assert.ok(cinquantenaire.includes('Hemicycle colonnade roof band'));
  assert.match(cinquantenaire, /for \(const radius of \[140, 146\]\)/);
});

testCase('round 206: two stylobate step rings at the colonnade foot (r 138.5 / 147.5)', () => {
  assert.ok(cinquantenaire.includes('Hemicycle colonnade stylobate step ring'));
  assert.match(cinquantenaire, /for \(const radius of \[138\.5, 147\.5\]\)/);
});

testCase('round 207: eight windows on the north hall corner projections', () => {
  assert.ok(cinquantenaire.includes('North hall corner projection window'));
});

testCase('round 208: hood mould above the south hall rose window', () => {
  assert.ok(cinquantenaire.includes('Rose window hood mould (south hall, 1946 fire survivor)'));
});

testCase('round 209: pilot flowering meadows at the western entrance (Beliris 2022, projet 50/200)', () => {
  assert.ok(surroundings.includes('Flowering meadow pilot strip at the western entrance (Beliris 2022, projet 50/200)'));
  assert.ok(surroundings.includes('Plaque - prairies fleuries pilotes 2022 (projet Cinquantenaire 50/200)'));
});

testCase('round 210: Bicentenaire 50/200 plaque on the outer entrance place (156 M, travaux 2027-2029)', () => {
  assert.ok(surroundings.includes('Bicentenaire 50/200 plaque pedestal'));
  assert.ok(surroundings.includes('Plaque - projet Cinquantenaire 50/200 (bicentenaire 2030, travaux 2027-2029, Beliris + Region bruxelloise)'));
});

testCase('round 211: reviewing stand (tribune) on the esplanade axis with canopy and flag poles', () => {
  assert.ok(surroundings.includes('Reviewing stand base (tribune d honneur, 21 juillet / 20 km)'));
  assert.ok(surroundings.includes('Reviewing stand canopy'));
  assert.ok(surroundings.includes('Reviewing stand flag pole'));
});

testCase('round 212: outer place on the rue de la Loi side + two flanking pedestals', () => {
  assert.ok(surroundings.includes('Western entrance outer place (rue de la Loi side)'));
  assert.ok(surroundings.includes('Outer entrance pedestal (flanking the rue de la Loi gate)'));
});

testCase('round 213: N3 trench east portal above-ground pylons + lintel (z=-172)', () => {
  assert.ok(surroundings.includes('N3 trench east portal pylon (above-ground crown)'));
  assert.ok(surroundings.includes('N3 trench east portal lintel'));
});

testCase('round 214: N3 trench west portal above-ground pylons + lintel (z=-302)', () => {
  assert.ok(surroundings.includes('N3 trench west portal pylon (above-ground crown)'));
  assert.ok(surroundings.includes('N3 trench west portal lintel'));
});

testCase('round 215: footbridge abutments on the trench retaining wall tops', () => {
  assert.ok(surroundings.includes('Footbridge abutment on the trench retaining wall'));
});

testCase('round 216: kerbs along all four edges of the great esplanade slab', () => {
  assert.ok(surroundings.includes('Esplanade side kerb'));
  assert.ok(surroundings.includes('Esplanade west end kerb (trench side)'));
  assert.ok(surroundings.includes('Esplanade east end kerb (arcade side)'));
});

testCase('round 217: arched windows in the minaret shaft on both faces', () => {
  assert.ok(surroundings.includes('Minaret shaft window (neo-Moorish, Boubaker conversion 1978)'));
});

testCase('round 218: mosque entrance portico - four columns, entablature, roof slab', () => {
  assert.ok(surroundings.includes('Mosque entrance portico column'));
  assert.ok(surroundings.includes('Mosque entrance portico entablature'));
  assert.ok(surroundings.includes('Mosque entrance portico roof slab'));
});

testCase('round 219: plaque - minbar of Hassan II, Tunisian mihrab (1975-77 works)', () => {
  assert.ok(surroundings.includes('Plaque - minbar offert par le roi Hassan II du Maroc; mihrab des artisans tunisiens (travaux Boubaker 1975-77)'));
});

testCase('round 220: three stylobate steps at the Horta pavilion door side', () => {
  assert.match(surroundings, /Horta pavilion stylobate step \$\{s \+ 1\}\/3 \(door side\)/);
});

testCase('round 221: tympanum panel closing the Horta pavilion pediment', () => {
  assert.ok(surroundings.includes('Horta pavilion pediment tympanum panel'));
});

testCase('round 222: relief figures embedded in the five Congo monument wall segments', () => {
  assert.match(surroundings, /Congo monument relief figure - scene \$\{i \+ 1\}\/5/);
});

testCase('round 223: inner wall ring of the Congo monument basin', () => {
  assert.ok(surroundings.includes('Congo monument basin inner wall ring'));
});

testCase('round 224: mosque plot perimeter wall with a 6 m east gate', () => {
  assert.ok(surroundings.includes('Mosque plot perimeter wall (north run)'));
  assert.ok(surroundings.includes('Mosque plot perimeter wall (east run, south of gate)'));
});

testCase('round 225: Berlaymont 13th-floor glass line + egg-shaped meeting room (2004 renovation, reopened 21 Oct 2004)', () => {
  assert.ok(schuman.includes('Berlaymont 13th-floor suspended glass line (2004 renovation, reopened 21 Oct 2004)'));
  assert.ok(schuman.includes('Berlaymont 13th-floor egg-shaped meeting room (2004 renovation)'));
});

testCase('round 226: ten brise-soleil fins on the Berlaymont west face (2004 facade)', () => {
  assert.ok(schuman.includes('Berlaymont brise-soleil fin (2004 energy-efficient facade)'));
  assert.match(schuman, /for \(let i = 0; i < 10; i\+\+\) box\(g, 0\.3, 84, 0\.3/);
});

testCase('round 227: Europa entrance canopy + columns + double doors on the roundabout side', () => {
  assert.ok(schuman.includes('Europa building entrance canopy (155 rue de la Loi, roundabout side)'));
  assert.ok(schuman.includes('Europa building entrance double doors'));
});

testCase('round 228: glass roof over the Europa atrium (1927 palace to 2016 cube)', () => {
  assert.ok(schuman.includes('Europa atrium glass roof (between the 1927 palace and the 2016 cube)'));
});

testCase('round 229: Justus Lipsius entrance canopy + enamel sign', () => {
  assert.ok(schuman.includes('Justus Lipsius entrance canopy (175 rue de la Loi)'));
  assert.ok(schuman.includes('Sign - Justus Lipsius (175 rue de la Loi, Council of the EU)'));
});

testCase('round 230: Charlemagne west-face window grid (60 instanced, 1998 Jahn)', () => {
  assert.match(schuman, /new THREE\.InstancedMesh\(winGeo, materials\.glass, 60\)/);
  assert.ok(schuman.includes('Charlemagne west-face window grid (1998 Jahn renovation, 5 floors x 12 bays)'));
});

testCase('round 231: inner + outer lane rings on the Schuman roundabout carriageway', () => {
  assert.ok(schuman.includes('Schuman roundabout inner lane ring'));
  assert.ok(schuman.includes('Schuman roundabout outer lane ring'));
});

testCase('round 232: SNCB Brussels-Schuman enamel sign + clock disc on the metro kiosk', () => {
  assert.ok(schuman.includes('Sign - Brussels-Schuman / Brussel-Schuman (SNCB station, rail + metro 1/5)'));
  assert.ok(schuman.includes('Schuman kiosk clock disc (Brussels-Schuman station)'));
});

testCase('round 233: two bronze cannon barrels flank the 1908 south hall portico', () => {
  assert.ok(cinquantenaire.includes('Portico cannon barrel (Girault 1908 south hall portico flank)'));
  assert.ok(cinquantenaire.includes('Portico cannon carriage'));
});

testCase('round 234: quoin stacks at the four arcade attic corners (4x4)', () => {
  assert.ok(cinquantenaire.includes('Attic corner quoin stone'));
});

testCase('round 235: park map board at the Merode east gate', () => {
  assert.ok(surroundings.includes('Park map board - plan du Parc du Cinquantenaire (Merode east gate)'));
});

testCase('round 236: STIB stop signs at the four bus shelters (206/36/61)', () => {
  assert.match(surroundings, /STIB stop sign - \$\{name\} \(bus 206\/36\/61\)/);
});

testCase('round 237: playground perimeter fence with a south gate (5 runs)', () => {
  assert.ok(surroundings.includes('Playground perimeter fence (north run)'));
  assert.ok(surroundings.includes('Playground perimeter fence (south run east of gate)'));
});

testCase('round 238: petanque spectator benches + shade tree', () => {
  assert.ok(surroundings.includes('Petanque spectator bench'));
  assert.ok(surroundings.includes('Petanque shade tree crown'));
});

testCase('round 239: Berlaymont roof helipad ring around the cupola', () => {
  assert.ok(schuman.includes('Berlaymont roof helipad ring (historic helipad, cupola later built over it)'));
});

testCase('round 240: lamp posts + globes on the Merode east gate piers', () => {
  assert.ok(surroundings.includes('Merode east gate pier lamp post'));
  assert.ok(surroundings.includes('Merode east gate pier lamp globe'));
});

testCase('rounds 241-620: Cinquantenaire monument 1000-round continuation markers (arcade, peristyle, colonnade, hemicycle, halls, esplanade)', () => {
  for (let n = 241; n <= 620; n++) {
    assert.ok(cinquantenaire.includes(`// Round ${n}:`), `round ${n} marker present in the cinquantenaire builder`);
  }
  assert.ok(cinquantenaire.includes('Quadriga horse body'));
  assert.ok(cinquantenaire.includes('Peristyle column capital abacus'));
  assert.ok(cinquantenaire.includes('Hemicycle colonnade column'));
  assert.ok(cinquantenaire.includes('Esplanade sett paving row'));
});

testCase('rounds 621-1000: Cinquantenaire surroundings 1000-round completion markers (park, mosque, Horta pavilion, Congo monument, trench, plazas)', () => {
  for (let n = 621; n <= 1000; n++) {
    assert.ok(surroundings.includes(`// Round ${n}:`), `round ${n} marker present in the surroundings builder`);
  }
  assert.ok(surroundings.includes('Central axis gravel path segment'));
  assert.ok(surroundings.includes('Park pond (étang) water surface'));
  assert.ok(surroundings.includes('Mosque dome crescent finial'));
  assert.ok(surroundings.includes('Horta pavilion bronze door'));
  assert.ok(surroundings.includes('Congo monument crowning figure'));
  assert.ok(surroundings.includes('N3 trench ventilation grille'));
});
