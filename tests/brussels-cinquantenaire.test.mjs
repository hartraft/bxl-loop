import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import testCase from 'node:test';
import { BRUSSELS_LANDMARK_ANCHORS, brusselsToWorld } from '../js/brussels-frame.js';
import { BRUSSELS_LANDMARK_COLLIDER_LAYOUT, createBrusselsLandmarkColliders } from '../js/brussels-colliders.js';

const source = readFileSync(new URL('../js/brussels-landmarks.js', import.meta.url), 'utf8');
const start = source.indexOf("addLandmark('cinquantenaire'");
const mid = source.indexOf("addLandmark('cinquantenaireSurroundings'", start);
const end = source.indexOf("addLandmark('europeanParliament'", mid);
assert.ok(start >= 0 && mid > start && end > mid, 'Cinquantenaire landmark builders must exist');
const cinquantenaire = source.slice(start, mid);
const surroundings = source.slice(mid, end);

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
  assert.match(source, /if \(id === 'cinquantenaire' \|\| id === 'cinquantenaireSurroundings'\) root\.rotation\.y = Math\.PI \/ 2/);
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

testCase('round 25: Robert Schuman roundabout ring + central island at (50.8424, 4.3839)', () => {
  assert.match(surroundings, /'Robert Schuman roundabout ring'/);
  assert.match(surroundings, /cylinder\(g, 46, 48, 0\.3, 150, 0\.15, -604, materials\.pavingA, 40\)/);
  assert.match(surroundings, /'Schuman roundabout central island'/);
});

testCase('round 26: bust of Robert Schuman (Nat Neujean, 1987) on the roundabout', () => {
  assert.match(surroundings, /'Robert Schuman bust pedestal \(1987, Nat Neujean\)'/);
  assert.match(surroundings, /'Bust of Robert Schuman \(Nat Neujean, 1987\)'/);
});

testCase('round 27: Berlaymont star building — two crossed slabs + cupola replacing the helipad', () => {
  assert.match(surroundings, /'Berlaymont star slab A \(200 rue de la Loi, European Commission HQ\)'/);
  assert.match(surroundings, /slabB\.rotation\.y = Math\.PI \/ 4;/);
  assert.match(surroundings, /'Berlaymont cupola \(replaced the helipad; EC meeting room overlooking the roundabout\)'/);
});

testCase('round 28: Europa building (former Résidence Palace, 155 rue de la Loi) + 2016 glass extension', () => {
  assert.match(surroundings, /'Europa building \(former Résidence Palace, 155 rue de la Loi, extended 2016 by Samyn & Partners\)'/);
  assert.match(surroundings, /'Europa building glass extension \(2016\)'/);
});

testCase('round 29: Justus Lipsius (175) and Lex (145) buildings south of the roundabout', () => {
  assert.match(surroundings, /'Justus Lipsius building \(175 rue de la Loi, 1995, Council of the EU\)'/);
  assert.match(surroundings, /'Lex building \(145 rue de la Loi, Council of the EU\)'/);
});

testCase('round 30: Place Jourdan square south of the park (end of rue Froissart)', () => {
  assert.match(surroundings, /box\(g, 80, 0\.2, 80, -506, 0\.1, -210, materials\.pavingA, 'Place Jourdan square \(south of the park, end of rue Froissart\)'\)/);
});

testCase('round 31: Merode metro kiosk east of the park + avenue de Tervueren beyond the east edge', () => {
  assert.match(surroundings, /'Merode metro station entrance kiosk \(lines 1\/5, east of the park\)'/);
  assert.match(surroundings, /'Avenue de Tervueren beyond the park east edge \(toward Tervuren\)'/);
});

testCase('round 32: park statuary — Meunier, van der Stappen, dogue d Ulm, four seasons, Beyaert, Thys', () => {
  assert.match(surroundings, /stat\(-40, -180, 'Le Faucheur \(Constantin Meunier\)'\)/);
  assert.match(surroundings, /stat\(40, -150, 'Les Bâtisseurs de villes \(Charles van der Stappen\)'\)/);
  assert.match(surroundings, /stat\(-60, 40, "Le dogue d'Ulm"\)/);
  assert.match(surroundings, /const seasons = \['spring', 'summer', 'autumn', 'winter'\];/);
  assert.match(surroundings, /stat\(-14 \+ i \* 9\.3, -262, `Allegory of the seasons at the western entrance/);
  assert.match(surroundings, /stat\(180, -60, 'Tour Beyaert'\)/);
  assert.match(surroundings, /stat\(220, -100, 'Monument Albert Thys'\)/);
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.cinquantenaireSurroundings;
  for (const name of ['Berlaymont star building (EC HQ)', 'Europa building (former Résidence Palace)', 'Justus Lipsius building', 'Schuman roundabout central island + Schuman bust']) {
    assert.ok(layout.some(c => c.name === name), `surroundings collider layout must include ${name}`);
  }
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

testCase('round 38: Schuman metro kiosk at the roundabout (lines 1/5)', () => {
  assert.match(surroundings, /'Schuman metro station entrance kiosk \(lines 1\/5, at the roundabout\)'/);
  assert.match(surroundings, /'Schuman metro kiosk glazed canopy'/);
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

testCase('round 57: rue Belliard strip + Belliard tunnel west portal (50°50' + "25" + '"N)', () => {
  assert.match(surroundings, /roadStrip\(-320, -280, -86, -937, 'Rue Belliard strip along the park south-west edge'\)/);
  assert.match(surroundings, /'Belliard tunnel west portal/);
});

testCase('round 58: avenue de Cortenbergh strip roundabout → Schaerbeek', () => {
  assert.match(surroundings, /roadStrip\(150, -604, 731, -173, 'Avenue de Cortenbergh strip/);
});

testCase('round 59: rue Archimède strip to square Ambiorix', () => {
  assert.match(surroundings, /roadStrip\(150, -604, 611, -491, 'Rue Archimède strip/);
});

testCase('round 60: avenue d’Auderghem strip into Etterbeek', () => {
  assert.match(surroundings, /roadStrip\(150, -604, -250, -100, 'Avenue d’Auderghem strip/);
});

testCase('round 61: rue Froissart strip to Place Jourdan', () => {
  assert.match(surroundings, /roadStrip\(150, -604, -506, -210, 'Rue Froissart strip/);
});

testCase('round 62: avenue de l’Yser strip along the park north edge', () => {
  assert.match(surroundings, /box\(g, 18, 0\.1, 600, 445, 0\.06, 10, materials\.pavingA, 'Avenue de l’Yser strip along the park north edge'\)/);
});

testCase('round 63: avenue de la Renaissance strip along the park west edge', () => {
  assert.match(surroundings, /box\(g, 18, 0\.1, 760, 50, 0\.06, -305, materials\.pavingA, 'Avenue de la Renaissance strip along the park west edge'\)/);
});

testCase('round 64: avenue des Gaulois / Nerviens / Chevalerie strips at the east and south-east', () => {
  assert.match(surroundings, /'Avenue des Gaulois strip along the park east edge'/);
  assert.match(surroundings, /'Avenue des Nerviens strip along the park south-east edge/);
  assert.match(surroundings, /roadStrip\(-345, 300, -200, 420, 'Avenue de la Chevalerie strip/);
  assert.match(surroundings, /strip\.rotation\.y = Math\.atan2\(dx, dz\);/);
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
  assert.match(surroundings, /box\(g, 10, 0\.5, 24, 0, 0\.5, -237, materials\.pavingB, 'Footbridge deck over the N3 trench on the axis'\)/);
  assert.match(surroundings, /'Footbridge railing'/);
});

testCase('round 85: N3 trench continuation west + Schuman underpass portal', () => {
  assert.match(surroundings, /'N3 trench continuation west to the Schuman underpass'/);
  assert.match(surroundings, /'Schuman roundabout N3 underpass portal/);
});

testCase('round 86: 64 trench coping stones along both retaining walls', () => {
  assert.match(surroundings, /'N3 trench coping stones \(64 along both retaining walls\)'/);
  assert.match(surroundings, /new THREE\.InstancedMesh\(copGeo, materials\.pavingB, 64\)/);
});

testCase('round 87: western entrance plaza between trench and roundabout', () => {
  assert.match(surroundings, /'Western park entrance plaza \(between the N3 trench and the Schuman roundabout\)'/);
});

testCase('round 88: four bus shelters (Gaulois/Nerviens/Chevalerie/Merode, STIB 206/36/61)', () => {
  assert.match(surroundings, /`Bus shelter \$\{name\} \(STIB 206\/36\/61\)`/);
  assert.match(surroundings, /`Bus shelter \$\{name\} roof`/);
  assert.ok(surroundings.includes("[50, 335, 'Gaulois']") && surroundings.includes("[-20, 345, 'Merode']"));
});

testCase('round 89: Schuman station forecourt slab', () => {
  assert.match(surroundings, /'Schuman station forecourt \(rail \+ metro lines 1\/5\)'/);
});

testCase('round 90: avenue de la Joyeuse Entrée strip along the south-west edge', () => {
  assert.match(surroundings, /roadStrip\(-320, -280, -345, 300, 'Avenue de la Joyeuse Entrée strip/);
});

testCase('round 91: avenue de Tervueren double tree rows beyond the east edge (16)', () => {
  assert.match(surroundings, /'Avenue de Tervueren tree trunks beyond the park \(16, double rows\)'/);
  assert.match(surroundings, /'Avenue de Tervueren tree crowns beyond the park \(16\)'/);
});

testCase('round 92: Cinquantenaire rail tunnel south portal (line 26, 1924-1926)', () => {
  assert.match(surroundings, /'Cinquantenaire rail tunnel south portal \(line 26, 1924-1926\)'/);
  assert.match(surroundings, /box\(g, 14, 9, 3, -920, 4\.5, 687, materials\.dark/);
});

testCase('round 93: square Ambiorix at the end of rue Archimède', () => {
  assert.match(surroundings, /'Square Ambiorix \(end of rue Archimède\)'/);
  assert.match(surroundings, /cylinder\(g, 26, 28, 0\.25, 611, 0\.12, -491/);
});

testCase('round 94: Place de Jamblinne de Meux at the end of avenue de Cortenbergh', () => {
  assert.match(surroundings, /'Place de Jamblinne de Meux \(end of avenue de Cortenbergh\)'/);
  assert.match(surroundings, /cylinder\(g, 30, 32, 0\.25, 731, 0\.12, -173/);
});

testCase('round 95: chaussée d’Etterbeek strip west of the roundabout', () => {
  assert.match(surroundings, /roadStrip\(150, -604, -450, -700, 'Chaussée d’Etterbeek strip/);
});

testCase('round 96: rue de la Loi strip west of the roundabout + Charlemagne building (170)', () => {
  assert.match(surroundings, /roadStrip\(150, -604, 150, -1100, 'Rue de la Loi strip/);
  assert.match(surroundings, /'Charlemagne building \(170 rue de la Loi, EC foreign affairs\)'/);
});

testCase('regression (CI pageerror "pierX is not defined"): the surroundings builder must not reference cinquantenaire-scoped identifiers', () => {
  for (const ident of ['pierX', 'provinces', 'archRing', 'mosaicArtists', 'pedimentPrism', 'corinthColumn']) {
    assert.ok(!surroundings.includes(ident), `surroundings must not reference ${ident} (defined only in the cinquantenaire builder)`);
  }
  assert.ok(!/\barch\./.test(surroundings) && !/\bq\./.test(surroundings), 'surroundings must not touch the arcade group q/arch');
});
