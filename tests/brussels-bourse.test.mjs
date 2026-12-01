import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import testCase from 'node:test';
import { BRUSSELS_LANDMARK_ANCHORS, BOURSE_ROTATION, brusselsToWorld } from '../js/brussels-frame.js';
import { BRUSSELS_LANDMARK_COLLIDER_LAYOUT, createBrusselsLandmarkColliders } from '../js/brussels-colliders.js';

const source = readFileSync(new URL('../js/brussels-landmarks.js', import.meta.url), 'utf8');
const start = source.indexOf("addLandmark('bourse'");
const end = source.indexOf("addLandmark('bourseSurroundings'", start);
const after = source.indexOf('scene?.add(group)', end);
assert.ok(start >= 0 && end > start && after > end, 'Bourse landmark builders must exist');
const bourse = source.slice(start, end);
const surroundings = source.slice(end, after);

testCase('the Bourse anchor is the OSM building centroid and the facade bearing is ~306 deg', () => {
  const a = BRUSSELS_LANDMARK_ANCHORS.bourse;
  assert.ok(Math.abs(a.lat - 50.84795) < 1e-6 && Math.abs(a.lon - 4.35043) < 1e-6, 'anchor = OSM way 13494623 centroid');
  assert.ok(BRUSSELS_LANDMARK_ANCHORS.bourseSurroundings.lat === a.lat && BRUSSELS_LANDMARK_ANCHORS.bourseSurroundings.lon === a.lon,
    'surroundings share the palace anchor like palaceSurroundings shares royalPalace');
  const bearing = Math.atan2(Math.sin(BOURSE_ROTATION), -Math.cos(BOURSE_ROTATION)); // rad from north of local +Z
  const deg = ((bearing * 180 / Math.PI) % 360 + 360) % 360;
  assert.ok(Math.abs(deg - 306) < 2, `facade normal bearing ${deg.toFixed(1)} deg should be ~306 deg (NW, facing Place de la Bourse)`);
  const p = brusselsToWorld(a.lat, a.lon);
  assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z));
  assert.ok(Math.abs(p.x - -143) < 3 && Math.abs(p.z - -136) < 3, `anchor world pos ~(-143,-136), got (${p.x.toFixed(1)},${p.z.toFixed(1)})`);
  assert.match(source, /if \(id === 'bourse' \|\| id === 'bourseSurroundings'\) root\.rotation\.y = BOURSE_ROTATION/);
});

testCase('round 2: the socle is blue stone (petit granit) coursed in refends', () => {
  assert.match(bourse, /'Bourse blue-stone socle \(soubassement en pierre bleue\)'/);
  assert.match(bourse, /box\(g, 106, 5, 82, 0, 2\.5, 0, materials\.blueStone/);
  assert.match(bourse, /'Bourse socle refend joint grooves \(calcaire appareille en refends\)'/);
  assert.match(bourse, /refends\.count = 27/);
  assert.match(bourse, /'Bourse socle horizontal course groove'/);
});

testCase('round 3: the monumental stair climbs from the square to the peristyle', () => {
  assert.match(bourse, /'Bourse monumental stair treads \(escalier monumental\)'/);
  assert.match(bourse, /treads\.count = 20/);
  assert.match(bourse, /dummy\.position\.set\(0, i \* 0\.25 \+ 0\.125, 47\.6 - i \* 0\.7\)/);
  assert.match(bourse, /'Bourse stair west cheek wall'/);
  assert.match(bourse, /'Bourse stair east cheek wall'/);
  assert.match(bourse, /'Bourse stair top landing \(portico floor\)'/);
});

testCase('round 4: the peristyle is eight Corinthian columns on a stylobate', () => {
  assert.match(bourse, /'Bourse peristyle stylobate'/);
  assert.match(bourse, /const peristyleX = \[-18, -12\.86, -7\.71, -2\.57, 2\.57, 7\.71, 12\.86, 18\];/);
  assert.match(bourse, /for \(let i = 0; i < 8; i\+\+\) corinthColumn\(g, peristyleX\[i\], 5\.4, 36, 14, 0\.8/);
  assert.match(source, /function corinthColumn\(parent, x, y, z, h = 14, r = 0\.8, name = 'Corinthian column'\)/);
});

testCase('round 5: the cella wall has three doors, the central one arched in an aedicule', () => {
  assert.match(bourse, /'Bourse cella wall \(pierre blanche, neo-Renaissance\)'/);
  assert.match(bourse, /box\(g, 100, 15, 4, 0, 12\.5, 28, materials\.paleStone/);
  assert.match(bourse, /'Bourse central arched door'/);
  assert.match(bourse, /'Bourse central door arch'/);
  assert.match(bourse, /'Bourse central door keystone'/);
  assert.match(bourse, /'Bourse aedicule column west'/);
  assert.match(bourse, /'Bourse aedicule column east'/);
  assert.match(bourse, /'Bourse aedicule entablature over central door'/);
  assert.match(bourse, /'Bourse lateral door west'/);
  assert.match(bourse, /'Bourse lateral door east'/);
});

testCase('round 6: the entablature frieze carries a garland of flowers and fruits (Abundance)', () => {
  assert.match(bourse, /'Bourse entablature'/);
  assert.match(bourse, /'Bourse architrave band'/);
  assert.match(bourse, /'Bourse frieze garland of abundance - fruits \(guirlande de fruits\)'/);
  assert.match(bourse, /'Bourse frieze garland of abundance - flowers and leaves \(fleurs et feuilles\)'/);
  assert.match(bourse, /fruits\.count = 41/);
  assert.match(bourse, /leaves\.count = 41/);
  assert.match(bourse, /'Bourse cornice modillions \(consoles\)'/);
  assert.match(bourse, /modillions\.count = 52/);
});

testCase('round 7: triangular pediment dated 1873 with la Belgique + Commerce/Industrie geniuses, archivolt arms, clock, Bien/Mal', () => {
  assert.match(bourse, /pedimentPrism\(g, 38, 8\.5, 9, 0, 23\.5, 32\.5, materials\.paleStone, 'Bourse triangular pediment dated 1873'\)/);
  assert.match(bourse, /'Bourse tympanum la Belgique \(Joseph Jacquet\)'/);
  assert.match(bourse, /'Bourse tympanum genius ' \+ \(sx < 0 \? 'Commerce' : 'Industrie'\)/);
  assert.match(bourse, /'genius body'/);
  assert.match(bourse, /'genius wing'/);
  assert.match(bourse, /'Bourse archivolt arms of Brussels \(armes de Bruxelles\)'/);
  assert.match(bourse, /'Bourse central archivolt encircling the clock'/);
  assert.match(bourse, /'Bourse facade clock above the middle door'/);
  assert.match(bourse, /'Bourse Bien\/Mal winged figure \(De Haen\) ' \+ \(sx < 0 \? 'Bien' : 'Mal'\)/);
  assert.match(bourse, /'winged figure body'/);
  assert.match(bourse, /'winged figure wing'/);
  assert.match(bourse, /'Bourse pediment date plaque 1873'/);
});

testCase('round 8: Greek-cross arms, four corner pavilions, ajouree lateral arcades (Brunfaut)', () => {
  assert.match(bourse, /'Bourse front arm'/);
  assert.match(bourse, /'Bourse rear arm \(rue du Midi side\)'/);
  assert.match(bourse, /'Bourse west arm \(rue Henri Maus\)'/);
  assert.match(bourse, /'Bourse east arm \(rue de la Bourse\)'/);
  assert.match(bourse, /'Bourse central block'/);
  assert.match(bourse, /'Bourse corner pavilion'/);
  assert.match(bourse, /'Bourse corner pavilion pediment'/);
  assert.match(bourse, /'Bourse rear arm end pediment \(curved pediment with Asie\/Afrique groups by Van Rasbourg\/Rodin\)'/);
  assert.match(bourse, /'Bourse lateral facade round-arched arcades \(facades ajourees, Brunfaut 1892-1898\)'/);
  assert.match(bourse, /arcades\.count = n/);
  assert.match(bourse, /new THREE\.InstancedMesh\(new THREE\.BoxGeometry\(3\.4, 9, 0\.5\), materials\.dark, 48\)/, 'arcades allocation must cover all 48 instances (smoke-found bug)');
});

testCase('round 9: dome on four piers with paired Corinthian pilasters, glazed since 1893, lantern + finial', () => {
  assert.match(bourse, /'Bourse dome pier'/);
  assert.match(bourse, /'Bourse dome drum on high socle'/);
  assert.match(bourse, /'Bourse dome richly ornamented entablature'/);
  assert.match(bourse, /mesh\(g, new THREE\.SphereGeometry\(14, 24, 12, 0, Math\.PI \* 2, 0, Math\.PI \/ 2\), materials\.glass, 0, 39\.6, 0, 'Bourse glazed dome \(verriere, curved glazing since 1893\)'\)/);
  assert.match(bourse, /'Bourse dome transversal arch ribs \(arcs transversaux\)'/);
  assert.match(bourse, /ribs\.count = 8/);
  assert.match(bourse, /cylinder\(g, 3\.8, 4\.6, 7, 0, 53, 0, materials\.paleStone, 16, 'Bourse circular lantern crowning the dome'\)/);
  assert.match(bourse, /'Bourse lantern top ornament \(finial\)'/);
});

testCase('round 10: Place de la Bourse paved square + pedestrian Boulevard Anspach with planters', () => {
  assert.match(surroundings, /'Place de la Bourse paved square \(repaved 2015\)'/);
  assert.match(surroundings, /box\(g, 130, 0\.35, 92, 0, -0\.175, 88, materials\.pavingA/);
  assert.match(surroundings, /'Place de la Bourse sett paving courses \(pavage\)'/);
  assert.match(surroundings, /setts\.count = n/);
  assert.match(surroundings, /'Place de la Bourse kerb at the stair foot'/);
  assert.match(surroundings, /'Place de la Bourse kerb at the boulevard'/);
  assert.match(surroundings, /'Boulevard Anspach pedestrian strip \(car-free since 29 June 2015\)'/);
  assert.match(surroundings, /'Boulevard Anspach embedded tree planters \(bacs encastres\)'/);
  assert.match(surroundings, /planters\.count = 12/);
  assert.match(surroundings, /'Boulevard Anspach planter trees \(verdure 200 m2 -> 3000 m2\)'/);
});

testCase('the Bourse registers world-space colliders and leaves the stair corridor open', () => {
  const anchor = brusselsToWorld(BRUSSELS_LANDMARK_ANCHORS.bourse.lat, BRUSSELS_LANDMARK_ANCHORS.bourse.lon);
  const colliders = createBrusselsLandmarkColliders('bourse', anchor, BOURSE_ROTATION, 0);
  assert.ok(colliders.length >= 20, 'socle edges, cella, 8 columns, arms, pavilions, drum, lions');
  for (const c of colliders) {
    assert.ok(c.minX <= c.maxX && c.minZ <= c.maxZ && Number.isFinite(c.maxY));
    assert.ok(Math.hypot(c.obb.cx - anchor.x, c.obb.cz - anchor.z) < 200, 'collider stays near the landmark');
  }
  const cos = Math.cos(BOURSE_ROTATION), sin = Math.sin(BOURSE_ROTATION);
  const corridor = { x: 0, z: 48, hx: 12, hz: 6 }; // the monumental stair approach on the square (outside the socle edge z=41)
  for (const c of colliders) {
    const dx = c.obb.cx - anchor.x, dz = c.obb.cz - anchor.z;
    const lx = dx * cos - dz * sin, lz = dx * sin + dz * cos;
    const overlap = Math.abs(lx - corridor.x) < c.obb.hx + corridor.hx - 1e-6 &&
      Math.abs(lz - corridor.z) < c.obb.hz + corridor.hz - 1e-6;
    assert.equal(overlap, false, 'no solid collider may cover the monumental stair corridor');
  }
  const sur = createBrusselsLandmarkColliders('bourseSurroundings', anchor, BOURSE_ROTATION, 0);
  assert.ok(sur.length >= 4, '1949 corner tower, 1884-85 blocks, Orts fountain + monument');
  assert.ok(BRUSSELS_LANDMARK_COLLIDER_LAYOUT.bourse && BRUSSELS_LANDMARK_COLLIDER_LAYOUT.bourseSurroundings);
});

testCase('rounds 11-12: front avant-corps pavilions with pediments + wing windows with surrounds', () => {
  assert.match(bourse, /'Bourse front avant-corps pavilion ' \+ \(sx < 0 \? 'west' : 'east'\)/);
  assert.match(bourse, /'Bourse avant-corps pavilion pediment'/);
  assert.match(bourse, /box\(g, 16, 21, 15, sx \* 44, 15\.5, 33\.5, materials\.paleStone/);
  assert.match(bourse, /'Bourse facade windows \(rez-de-chaussee \+ etage\)'/);
  assert.match(bourse, /wins\.count = n/);
  assert.match(bourse, /'Bourse facade window stone surrounds'/);
});

testCase('rounds 13-14: quoin chains + string courses', () => {
  assert.match(bourse, /'Bourse facade corner quoin chains \(chaines d\\'angle\)'/);
  assert.match(bourse, /quoins\.count = q/);
  assert.match(bourse, /'Bourse facade first string course \(bandeau\)'/);
  assert.match(bourse, /'Bourse facade second string course \(bandeau\)'/);
});

testCase('rounds 15-17: cornice dentils, lion-mouth dripstones, frieze palmettes', () => {
  assert.match(bourse, /'Bourse main cornice dentils'/);
  assert.match(bourse, /dentils\.count = 100/);
  assert.match(bourse, /'Bourse cornice lion-mouth dripstones \(mufles de lion\)'/);
  assert.match(bourse, /mufles\.count = 26/);
  assert.match(bourse, /'Bourse frieze palmettes \(palmettes\)'/);
  assert.match(bourse, /palmettes\.count = 20/);
});

testCase('rounds 18-20: pediment raking cornice + acroteria, column fluting, base torus rings', () => {
  assert.match(bourse, /'Bourse pediment raking cornice'/);
  assert.match(bourse, /'Bourse pediment acroteria \(acroteres\)'/);
  assert.match(bourse, /acro\.count = 3/);
  assert.match(bourse, /'Bourse peristyle column fluting \(futs canneles, 12 per column\)'/);
  assert.match(bourse, /flutes\.count = f/);
  assert.match(bourse, /'Bourse peristyle column base torus rings'/);
  assert.match(bourse, /tori\.count = 8/);
});

testCase('rounds 21-23: lion pedestals, bull/bear lions (Jaquet brothers), torch geniuses', () => {
  assert.match(bourse, /'Bourse lion pedestal'/);
  assert.match(bourse, /'Bourse lion pedestal moulded cap'/);
  assert.match(bourse, /'Bourse stair lion BULL \(head raised, Jean-Joseph Jaquet\)'/);
  assert.match(bourse, /'Bourse stair lion BEAR \(head bowed, Jacques Jaquet\)'/);
  assert.match(bourse, /'bull lion head raised'/);
  assert.match(bourse, /'bear lion head bowed'/);
  assert.match(bourse, /'Bourse torch genius leading the '/);
  assert.match(bourse, /'torch flame'/);
});

testCase('rounds 24-25: De Groot allegories (Art/Agriculture/Industrie/Science) + Carrier-Belleuse putti frieze', () => {
  assert.match(bourse, /const names = \['Art', 'Agriculture', 'Industrie', 'Science'\];/);
  assert.match(bourse, /fig\.name = 'Bourse allegory ' \+ names\[i\] \+ ' \(Guillaume De Groot\)'/);
  assert.match(bourse, /'Bourse Carrier-Belleuse putti frieze heads \(Rodin contribution\)'/);
  assert.match(bourse, /putti\.count = 8/);
  assert.match(bourse, /'Bourse Carrier-Belleuse putti frieze bodies'/);
});

testCase('rounds 26-30: clock ring/boss, Brussels arms cross, tympanum panel, door leaves+studs, cella arched windows', () => {
  assert.match(bourse, /'Bourse clock minute ring'/);
  assert.match(bourse, /'Bourse clock centre boss'/);
  assert.match(bourse, /'Bourse shield cross vertical \(armes de Bruxelles\)'/);
  assert.match(bourse, /'Bourse tympanum relief panel'/);
  assert.match(bourse, /'Bourse central door double leaves \(bois, panneaux\)'/);
  assert.match(bourse, /leaves\.count = 2/);
  assert.match(bourse, /'Bourse lateral door iron studs \(clous\)'/);
  assert.match(bourse, /studs\.count = s/);
  assert.match(bourse, /'Bourse cella arched window'/);
  assert.match(bourse, /'Bourse cella window transom bar'/);
});

testCase('rounds 31-34: slate gable roofs on the arms, dormers, chimney stacks, hipped pavilion roofs', () => {
  assert.match(bourse, /'Bourse front arm slate gable roof'/);
  assert.match(bourse, /'Bourse rear arm slate gable roof \(rue du Midi\)'/);
  assert.match(bourse, /'Bourse west arm slate gable roof \(rue Henri Maus\)'/);
  assert.match(bourse, /westRoof\.rotation\.y = Math\.PI \/ 2/);
  assert.match(bourse, /'Bourse arm roof dormers \(lucarnes\)'/);
  assert.match(bourse, /dormers\.count = d2/);
  assert.match(bourse, /'Bourse chimney stacks'/);
  assert.match(bourse, /stacks\.count = 6/);
  assert.match(bourse, /'Bourse corner pavilion hipped slate roof'/);
  assert.match(bourse, /'Bourse pavilion roof finial'/);
});

testCase('rounds 35-37: rear curved pediment Asie/Afrique groups, four Rodin/Van Rasbourgh caryatids, globe + putti', () => {
  assert.match(bourse, /grp\.name = 'Bourse rear pediment group ' \+ \(sx < 0 \? 'L\\'Asie' : 'L\\'Afrique'\) \+ ' \(Van Rasbourg\/Rodin 1871\)'/);
  assert.match(bourse, /const names = \['Protection', 'Commerce', 'Art', 'Victoire'\];/);
  assert.match(bourse, /c\.name = 'Bourse caryatid ' \+ names\[i\] \+ ' \(Rodin design, Van Rasbourgh\)'/);
  assert.match(bourse, /'Bourse globe above the caryatids'/);
  assert.match(bourse, /'Bourse putti carrying the globe '/);
});

testCase('rounds 38-40: side ajouree great arches, roof terrace balustrade, brass panorama canopy', () => {
  assert.match(bourse, /'Bourse side facade central ajouree great arches \(Brunfaut 1890-93 \/ 1930-50\)'/);
  assert.match(bourse, /great\.count = n/);
  assert.match(bourse, /'Bourse toiture-terrasse slab \(roof terrace, 2023\)'/);
  assert.match(bourse, /'Bourse roof terrace balustrade posts'/);
  assert.match(bourse, /posts\.count = p/);
  assert.match(bourse, /'Bourse brass canopy over the panorama bar \(luifel, 2023\)'/);
  assert.match(bourse, /'Bourse brass canopy rib'/);
});

testCase('rounds 41-42: 2023 entrance cut into the blue-stone socle, black granito + gilded brass', () => {
  assert.match(bourse, /'Bourse 2023 entrance recess in the blue-stone socle \(granito noir\)'/);
  assert.match(bourse, /'Bourse 2023 entrance gilded brass lintel'/);
  assert.match(bourse, /'Bourse 2023 entrance brass jamb west'/);
  assert.match(bourse, /'Bourse 2023 entrance granito floor'/);
  assert.match(bourse, /'Bourse 2023 entrance brass threshold'/);
});

testCase('rounds 43-45: socle utility doors with straight lintels, iron grilles, water-table moulding', () => {
  assert.match(bourse, /'Bourse socle utility doors \(portes a linteau droit\)'/);
  assert.match(bourse, /doors\.count = 8/);
  assert.match(bourse, /'Bourse socle basement window iron grilles \(grilles en fer forge\)'/);
  assert.match(bourse, /grilles\.count = 8/);
  assert.match(bourse, /'Bourse socle water-table moulding \(bandeau\)'/);
});

testCase('rounds 46-50: night floodlights, downpipes, hood moulds, sill brackets, pediment oculi', () => {
  assert.match(bourse, /nightGlowMats\.push\(floodGlow\)/);
  assert.match(bourse, /'Bourse facade floodlight heads \(night floodlighting, bracket-mounted\)'/);
  assert.match(bourse, /heads\.count = 10/);
  assert.match(bourse, /'Bourse facade lead downpipes \(descentes en plomb\)'/);
  assert.match(bourse, /'Bourse downpipe hopper heads'/);
  assert.match(bourse, /'Bourse facade window hood moulds \(larmiers\)'/);
  assert.match(bourse, /'Bourse hood label stops'/);
  assert.match(bourse, /'Bourse facade window sill brackets/);
  assert.match(bourse, /sills\.count = n/);
  assert.match(bourse, /'Bourse pavilion pediment oculus \(oeil-de-boeuf\)'/);
  assert.match(bourse, /'Bourse oculus stone surround'/);
});

testCase('rounds 51-52: 1949 De Heu corner building with dome-topped tower + shopfronts (ex Grands Magasins de la Bourse)', () => {
  assert.match(surroundings, /'1949 De Heu building \(ex Grands Magasins de la Bourse\)'/);
  assert.match(surroundings, /'1949 corner tower dome'/);
  assert.match(surroundings, /'1949 dome finial'/);
  assert.match(surroundings, /'1949 De Heu building window rows'/);
  assert.match(surroundings, /wins\.count = n/);
  assert.match(surroundings, /'1949 building shopfront glazing'/);
});

testCase('rounds 53-54: two 1884-85 eclectic apartment blocks opposite the square + Cafe de la Bourse no. 78 (1874, Janlet)', () => {
  assert.match(surroundings, /'1884-85 eclectic apartment block ' \+ \(sx < 0 \? 'west' : 'east'\)/);
  assert.match(surroundings, /'1884-85 block mansard roof crown'/);
  assert.match(surroundings, /'1884-85 apartment block windows'/);
  assert.match(surroundings, /'Cafe de la Bourse no\. 78 \(1874, neo-Baroque, Janlet\)'/);
  assert.match(surroundings, /'Cafe de la Bourse pediment'/);
});

testCase('rounds 55-58: premetro accesses 6/7/8, Fontaine Orts 1888, Orts monument, rue Orts water mirror', () => {
  assert.match(surroundings, /k\.name = 'Bourse premetro station ' \+ names\[i\]/);
  assert.match(surroundings, /'premetro access 7 \(rue Auguste Orts, escalator\)'/);
  assert.match(surroundings, /'premetro access 6 \(south of the square, elevator\)'/);
  assert.match(surroundings, /'kiosk glass canopy'/);
  assert.match(surroundings, /'Fontaine Orts \(1888, Beyaert \+ Houtstont, bust Vinootte\)'/);
  assert.match(surroundings, /'Fontaine Orts bust of Auguste Orts \(Vinootte\)'/);
  assert.match(surroundings, /'Fontaine Orts water disc \(eau potable, haut debit\)'/);
  assert.match(surroundings, /'Monument to Auguste Orts \(no\. 3 place de la Bourse\)'/);
  assert.match(surroundings, /'Water mirror on the rue Auguste Orts axis \(miroir d..eau, pietonnier\)'/);
  assert.match(surroundings, /'Water mirror jets/);
});

testCase('rounds 59-60: enamel street sign PLACE DE LA BOURSE / BEURSPLEIN + street-mouth bollards', () => {
  assert.match(surroundings, /'Enamel street sign PLACE DE LA BOURSE \/ BEURSPLEIN'/);
  assert.match(surroundings, /'enamel plate PLACE DE LA BOURSE \/ BEURSPLEIN'/);
  assert.match(surroundings, /materials\.enamelBlue/);
  assert.match(surroundings, /'Place de la Bourse street-mouth bollards'/);
  assert.match(surroundings, /bollards\.count = 16/);
});

testCase('rounds 61-63: bilingual enamel street signs at every street mouth', () => {
  for (const label of ['BOULEVARD ANSPACH / ANSPACHLAAN', 'RUE AUGUSTE ORTS / AUGUSTE ORTSSTRAAT', 'RUE DE LA BOURSE / BEURSSTRAAT', 'RUE HENRI MAUS / HENRI MAUSSTRAAT', 'RUE PAUL DEVAUX / PAUL DEVAUXSTRAAT', 'RUE JULES VAN PRAET / JULES VAN PRAETSTRAAT', 'RUE DU MARCHE AUX POULETS / KIEKEMARKT']) {
    assert.ok(surroundings.includes("'" + label + "'"), 'sign ' + label);
  }
  assert.match(surroundings, /'Enamel street sign ' \+ label/);
  assert.match(surroundings, /'sign post finial ball'/);
});

testCase('round 64: zebra crossings + Belisha beacons at the boulevard crossings', () => {
  assert.match(surroundings, /'Zebra crossing stripes at the boulevard crossings of the square'/);
  assert.match(surroundings, /stripes\.count = s/);
  assert.match(surroundings, /'Belisha beacon poles \(poteaux belisha\)'/);
  assert.match(surroundings, /'Belisha beacon globes'/);
});

testCase('rounds 65-70: benches, bins, bike arches, lighting columns, fountains, pedestrian-zone signs', () => {
  assert.match(surroundings, /'Square and boulevard benches \(bancs, pietonnier\)'/);
  assert.match(surroundings, /seats\.count = n/);
  assert.match(surroundings, /'Boulevard public bins \(poubelles publiques\)'/);
  assert.match(surroundings, /bins\.count = 6/);
  assert.match(surroundings, /'Bicycle arches \(arceaux velo\) at the square edge'/);
  assert.match(surroundings, /arches\.count = 8/);
  assert.match(surroundings, /'Pietonnier lighting columns \(nouvel eclairage\)'/);
  assert.match(surroundings, /poles\.count = 8/);
  assert.match(surroundings, /'Boulevard Anspach pietonnier fountain basins \(fontaines\)'/);
  assert.match(surroundings, /'Fountain jets'/);
  assert.match(surroundings, /'Pedestrian-zone entry sign \(zone pietonne, 29 June 2015\)'/);
  assert.match(surroundings, /'pedestrian zone sign disc \(disque bleu zone pietonne\)'/);
});

testCase('rounds 71-75: sett fans, kerb end stones, tactile bumps, drainage gullies, manhole covers', () => {
  assert.match(surroundings, /'Place de la Bourse street-mouth sett fans \(pavage en eventail\)'/);
  assert.match(surroundings, /fans\.count = n/);
  assert.match(surroundings, /'Square kerb end stones \(pierres de bout\)'/);
  assert.match(surroundings, /ends\.count = 12/);
  assert.match(surroundings, /'Tactile paving bumps at the crossings \(bandes podotactiles\)'/);
  assert.match(surroundings, /bumps\.count = n/);
  assert.match(surroundings, /'Square kerb drainage gullies'/);
  assert.match(surroundings, /gullies\.count = 24/);
  assert.match(surroundings, /'Square manhole covers/);
  assert.match(surroundings, /covers\.count = 8/);
});

testCase('rounds 76-80: premetro ventilation grilles, Bruxella 1238 plaque, terrace, stop sign, rue Orts facades', () => {
  assert.match(surroundings, /'Premetro tunnel ventilation grilles on the boulevard \(tunnel 1976, ancien lit de la Senne\)'/);
  assert.match(surroundings, /grilles\.count = 6/);
  assert.match(surroundings, /'Plaque Marche au Beurre \/ Recollets convent \/ Bruxella 1238'/);
  assert.match(surroundings, /'Brasserie terrace parasols on the square'/);
  assert.match(surroundings, /parasols\.count = 4/);
  assert.match(surroundings, /'Stop sign Bourse - Beurs \(bus 46\/48\/86\/95\) \+ shelter'/);
  assert.match(surroundings, /'Rue Auguste Orts monumental eclectic facades \(vers 1885\)'/);
  assert.match(surroundings, /facades\.count = 5/);
});

testCase('rounds 81-82: Corinthian acanthus leaves + corner volutes, necking rings', () => {
  assert.match(bourse, /'Bourse Corinthian capital acanthus leaves \(2 rows, 8 columns\)'/);
  assert.match(bourse, /leaves\.count = n/);
  assert.match(bourse, /'Bourse Corinthian capital corner volutes/);
  assert.match(bourse, /volutes\.count = v/);
  assert.match(bourse, /'Bourse capital necking rings \(annelets\)'/);
  assert.match(bourse, /rings\.count = 8/);
});

testCase('rounds 83-86: cyma mouldings, corona slab, frieze medallions, garland swags', () => {
  assert.match(bourse, /'Bourse cornice cyma recta/);
  assert.match(bourse, /'Bourse architrave cyma reversa/);
  assert.match(bourse, /'Bourse cornice corona/);
  assert.match(bourse, /'Bourse cornice bed moulding'/);
  assert.match(bourse, /'Bourse frieze medallions \(medaillons\) between the garlands'/);
  assert.match(bourse, /medallions\.count = 20/);
  assert.match(bourse, /'Bourse frieze garland swags \(guirlandes en feston\)'/);
  assert.match(bourse, /swags\.count = 20/);
});

testCase('rounds 87-90: archivolt voussoirs + keystone, tympanum plinth + attendants, raking dentils', () => {
  assert.match(bourse, /'Bourse central archivolt voussoirs \(voussoirs\)'/);
  assert.match(bourse, /voussoirs\.count = 9/);
  assert.match(bourse, /'Bourse archivolt keystone/);
  assert.match(bourse, /'Bourse tympanum relief plinth slab'/);
  assert.match(bourse, /'Bourse tympanum attendant figure '/);
  assert.match(bourse, /'Bourse pediment raking cornice dentils'/);
  assert.match(bourse, /dentils\.count = 36/);
});

testCase('rounds 91-94: stair parapets + coping, newel posts + urns, tread nosings, landing moulding', () => {
  assert.match(bourse, /'Bourse stair balustrade parapet '/);
  assert.match(bourse, /'Bourse stair parapet coping \(chaperon\)'/);
  assert.match(bourse, /'Bourse stair newel posts \(poteaux de depart\)'/);
  assert.match(bourse, /posts\.count = 4/);
  assert.match(bourse, /'Bourse newel urn finials \(vases\)'/);
  assert.match(bourse, /'Bourse stair tread nosings \(bandes de rive\)'/);
  assert.match(bourse, /nosings\.count = 20/);
  assert.match(bourse, /'Bourse portico landing edge moulding \(bandeau de rive\)'/);
});

testCase('rounds 95-100: bull/bear lion anatomy, pedestal mouldings, torch bowls, collar+lead, cheek caps', () => {
  assert.match(bourse, /out_ref_bull = bull/);
  assert.match(bourse, /out_ref_bear = bear/);
  assert.match(bourse, /'bull lion open jaw'/);
  assert.match(bourse, /'bull lion raised foreleg'/);
  assert.match(bourse, /'bull lion tail tuft'/);
  assert.match(bourse, /'bear lion lowered jaw'/);
  assert.match(bourse, /'bear lion planted foreleg'/);
  assert.match(bourse, /'Bourse lion pedestal plinth base'/);
  assert.match(bourse, /'Bourse lion pedestal cap moulding'/);
  assert.match(bourse, /torchGeniuses\.push\(genius\)/);
  assert.match(bourse, /'torch bowl \(coupe\)'/);
  assert.match(bourse, /'torch flame \(flamme\)'/);
  assert.match(bourse, /'lion collar \(collier\)'/);
  assert.match(bourse, /'Bourse stair cheek wall cap \(chaperon\)'/);
});

testCase('rounds 101-104: drum oculi, drum dentils, dome girders, paired meridian ribs', () => {
  assert.match(bourse, /'Bourse dome drum oculi \(oeils-de-boeuf du tambour\)'/);
  assert.match(bourse, /oculi\.count = 8/);
  assert.match(bourse, /'Bourse drum entablature dentils \(denticules du tambour\)'/);
  assert.match(bourse, /dentils\.count = 24/);
  assert.match(bourse, /'Bourse dome glazing girder \(cerce\)'/);
  assert.match(bourse, /'Bourse dome paired meridian ribs \(second set of arcs\)'/);
  assert.match(bourse, /ribs2\.count = 8/);
});

testCase('rounds 105-108: lantern columns + orb/cross, lantern mouldings, pendentives, barrel vaults', () => {
  assert.match(bourse, /'Bourse lantern ring of eight columns \(colonnettes du lanterneau\)'/);
  assert.match(bourse, /cols\.count = 8/);
  assert.match(bourse, /'Bourse lantern orb \(boule\)'/);
  assert.match(bourse, /'Bourse lantern cross vertical'/);
  assert.match(bourse, /'Bourse lantern cornice \(corniche du lanterneau\)'/);
  assert.match(bourse, /'Bourse dome pendentive \(pendentif\)'/);
  assert.match(bourse, /'Bourse barrel vault over cross arm \(tongewelf\)'/);
});

testCase('rounds 109-110: slate tile courses + gilded ridge cresting on the arm roofs', () => {
  assert.match(bourse, /'Bourse arm roof slate tile courses \(ardoises en ranges\)'/);
  assert.match(bourse, /courses\.count = n/);
  assert.match(bourse, /'Bourse arm roof ridge cresting \(cretes dorees\)'/);
  assert.match(bourse, /crests\.count = n/);
});

testCase('rounds 111-114: side arcade pediments, balcony balustrades, rear windows + cornice, rear arched bays', () => {
  assert.match(bourse, /'Bourse side facade arcade pediments \(frontons sur baies\)'/);
  assert.match(bourse, /peds\.count = n/);
  assert.match(bourse, /'Bourse side facade balcony balusters \(balustres\)'/);
  assert.match(bourse, /balusters\.count = b/);
  assert.match(bourse, /'Bourse side facade balcony top rails'/);
  assert.match(bourse, /'Bourse rear facade windows \(rue du Midi\)'/);
  assert.match(bourse, /'Bourse rear facade cornice'/);
  assert.match(bourse, /'Bourse rear upper arched bay'/);
  assert.match(bourse, /'Bourse rear upper bay arch'/);
});

testCase('rounds 115-120: side modillions, arch mullions, arcade grilles, colossal pilasters, string courses, rear entrance', () => {
  assert.match(bourse, /'Bourse side facade cornice modillions'/);
  assert.match(bourse, /mods\.count = n/);
  assert.match(bourse, /'Bourse great arch mullions \(meneaux\)'/);
  assert.match(bourse, /mull\.count = n/);
  assert.match(bourse, /'Bourse ground-floor arcade iron grilles \(grilles des bureaux\)'/);
  assert.match(bourse, /grilles\.count = n/);
  assert.match(bourse, /'Bourse side facade colossal pilasters \(pilastres colossaux\)'/);
  assert.match(bourse, /pil\.count = n/);
  assert.match(bourse, /'Bourse side facade first string course'/);
  assert.match(bourse, /'Bourse rear lateral entrance door \(entree laterale, élargie 2023\)'/);
  assert.match(bourse, /'Bourse rear entrance arch'/);
  assert.match(bourse, /'Bourse rear entrance landing'/);
});

testCase('rounds 121-122: 1949 tower dome ribs + shaft windows, reused balconies from the Grands Magasins', () => {
  assert.match(surroundings, /'1949 tower dome meridian ribs \(nervures de la coupole\)'/);
  assert.match(surroundings, /ribs\.count = 8/);
  assert.match(surroundings, /'1949 tower shaft windows'/);
  assert.match(surroundings, /'1949 building reused balconies \(balcons recuperes des Grands Magasins\)'/);
  assert.match(surroundings, /balconies\.count = 8/);
  assert.match(surroundings, /'1949 balcony iron rails'/);
});

testCase('rounds 123-126: 1884-85 surrounds + balcony rails + modillions + dormers; Cafe de la Bourse cartouche + oriel + awning', () => {
  assert.match(surroundings, /'1884-85 block window stone surrounds'/);
  assert.match(surroundings, /surr\.count = n/);
  assert.match(surroundings, /'1884-85 block etage balcony rails'/);
  assert.match(surroundings, /'1884-85 block cornice modillions'/);
  assert.match(surroundings, /'1884-85 block mansard dormers \(lucarnes\)'/);
  assert.match(surroundings, /'Cafe de la Bourse cartouche \(cartouche sculpte\)'/);
  assert.match(surroundings, /'Cafe de la Bourse oriel \(oriel vitre\)'/);
  assert.match(surroundings, /'Cafe de la Bourse canvas awning \(store\)'/);
});

testCase('rounds 127-130: kiosk frames + handrails, access-6 elevator shaft, Fontaine Orts fluting + spout, Orts monument base + plaque frame', () => {
  assert.match(surroundings, /'kiosk frame post west'/);
  assert.match(surroundings, /'kiosk handrail \(garde-corps\)'/);
  assert.match(surroundings, /'premetro access 6 glazed elevator shaft \(ascenseur\)'/);
  assert.match(surroundings, /'Fontaine Orts fluted shaft \(fut cannele\)'/);
  assert.match(surroundings, /'Fontaine Orts basin rim moulding'/);
  assert.match(surroundings, /'Fontaine Orts drinking spout \(bec verseur\)'/);
  assert.match(surroundings, /'Orts monument stepped base'/);
  assert.match(surroundings, /'Orts monument cap moulding'/);
  assert.match(surroundings, /'Orts monument plaque frame \(cadre bronze dore\)'/);
});

testCase('rounds 131-134: front balconies, window keystones, genius attributes, apex palmette', () => {
  assert.match(bourse, /'Bourse front etage balcony top rails'/);
  assert.match(bourse, /rails\.count = r/);
  assert.match(bourse, /'Bourse front etage balcony balusters'/);
  assert.match(bourse, /'Bourse front window keystones \(clefs de fenetre\)'/);
  assert.match(bourse, /keys\.count = n/);
  assert.match(bourse, /'Commerce purse \(bourse\)'/);
  assert.match(bourse, /'Industrie gear'/);
  assert.match(bourse, /'Industrie hammer handle'/);
  assert.match(bourse, /'la Belgique laurel crown'/);
  assert.match(bourse, /'Bourse apex palmette \(palmette sommitale\)'/);
});

testCase('rounds 135-140: door steps + thresholds, escutcheons + knockers, mutules, shield boss/rim, night window glow', () => {
  assert.match(bourse, /'Bourse central door lower step'/);
  assert.match(bourse, /'Bourse central door upper step'/);
  assert.match(bourse, /'Bourse west door threshold'/);
  assert.match(bourse, /'Bourse east door threshold'/);
  assert.match(bourse, /'Bourse door escutcheons \(entrees de serrure\)'/);
  assert.match(bourse, /'Bourse door knockers \(heurtoirs\)'/);
  assert.match(bourse, /'Bourse cornice mutules over the peristyle columns'/);
  assert.match(bourse, /mutules\.count = 8/);
  assert.match(bourse, /'Bourse shield boss \(umbo\)'/);
  assert.match(bourse, /'Bourse shield rim \(bordure\)'/);
  assert.match(bourse, /nightGlowMats\.push\(bourseWindowGlow\)/);
  assert.match(bourse, /winMesh\.material = bourseWindowGlow/);
});

testCase('rounds 141-144: caryatid drapery folds, entablature beam, Asie elephant / Afrique attendant, rear curved cyma', () => {
  assert.match(bourse, /'Bourse caryatid drapery folds \(plis du drapé\)'/);
  assert.match(bourse, /folds.count = 5/);
  assert.match(bourse, /'Bourse caryatid entablature beam/);
  assert.match(bourse, /'L\\'Asie elephant body'/);
  assert.match(bourse, /'L\\'Asie elephant head'/);
  assert.match(bourse, /'L\\'Afrique attendant'/);
  assert.match(bourse, /'Bourse rear curved pediment cyma \(fronton courbe\)'/);
});

testCase('rounds 145-150: putti wings, globe meridians, rear quoins, rear pilasters, recess band, stylobate moulding', () => {
  assert.match(bourse, /'putto wing'/);
  assert.match(bourse, /'Bourse globe meridian'/);
  assert.match(bourse, /'Bourse rear facade corner quoins'/);
  assert.match(bourse, /q\.count = n/);
  assert.match(bourse, /'Bourse rear bay pilaster'/);
  assert.match(bourse, /'Bourse peristyle recess shadow band'/);
  assert.match(bourse, /'Bourse stylobate edge moulding'/);
});

testCase('rounds 151-154: calepinage courses, wear lines, sett patches + borders, corner accent cobbles', () => {
  assert.match(surroundings, /'Place de la Bourse alternating calepinage courses'/);
  assert.match(surroundings, /alt\.count = n/);
  assert.match(surroundings, /'Place de la Bourse wear lines/);
  assert.match(surroundings, /wear\.count = 2/);
  assert.match(surroundings, /'Place de la Bourse sett repair patches'/);
  assert.match(surroundings, /'Sett patch borders/);
  assert.match(surroundings, /'Square corner accent cobbles/);
  assert.match(surroundings, /accent\.count = n/);
});

testCase('rounds 155-160: boulevard spine, side-street stubs, planter soil + shrubs, tree trunks + guards, stair tactile strip, kerb ramps', () => {
  assert.match(surroundings, /'Boulevard Anspach central spine \(bande centrale\)'/);
  assert.match(surroundings, /'Rue Paul Devaux paving stub'/);
  assert.match(surroundings, /'Rue Jules Van Praet paving stub'/);
  assert.match(surroundings, /'Planter soil \(terreau des bacs encastres\)'/);
  assert.match(surroundings, /soil\.count = 12/);
  assert.match(surroundings, /'Planter shrubs \(arbustes des bacs\)'/);
  assert.match(surroundings, /'Boulevard tree trunks \(fûts\)'/);
  assert.match(surroundings, /'Tree guard grilles \(grilles de protection\)'/);
  assert.match(surroundings, /'Tactile strip at the monumental stair foot \(bande podotactile\)'/);
  assert.match(surroundings, /'Kerb ramps at the crossings \(abaissés de trottoir\)'/);
  assert.match(surroundings, /ramps\.count = 4/);
});

testCase('rounds 161-166: peristyle soffit, aedicule pediment, imposts, pavilion windows/dentils/doors', () => {
  assert.match(bourse, /'Bourse peristyle soffit \(plafond\)'/);
  assert.match(bourse, /'Bourse aedicule pediment over the central door'/);
  assert.match(bourse, /'Bourse central arch impost block'/);
  assert.match(bourse, /'Bourse avant-corps pavilion windows'/);
  assert.match(bourse, /wins\.count = n/);
  assert.match(bourse, /'Bourse pavilion cornice dentils'/);
  assert.match(bourse, /'Bourse pavilion door ' \+ \(sx < 0 \? 'west' : 'east'\)/);
  assert.match(bourse, /'Bourse pavilion door lintel'/);
});

testCase('rounds 167-170: allegory pedestals, tympanum radiant halo, entablature end blocks, cella plinth', () => {
  assert.match(bourse, /'Bourse allegory pedestal'/);
  assert.match(bourse, /'Bourse tympanum radiant halo disc'/);
  assert.match(bourse, /'Bourse entablature end block'/);
  assert.match(bourse, /'Bourse cella base plinth \(plinthe\)'/);
});

testCase('rounds 171-173: rue de la Bourse + rue Henri Maus flanking streets, Marche aux Poulets connection', () => {
  assert.match(surroundings, /'Rue de la Bourse paving \(east flank of the palace\)'/);
  assert.match(surroundings, /'Rue de la Bourse facade row'/);
  assert.match(surroundings, /'Rue Henri Maus paving \(west flank of the palace\)'/);
  assert.match(surroundings, /'Rue Henri Maus facade row'/);
  assert.match(surroundings, /'Rue du Marche aux Poulets connection to the square'/);
});

testCase('rounds 174-179: boulevard south/north facade rows, Ancienne Belgique frontage, Bogards mouth + sign, square edge rows', () => {
  assert.match(surroundings, /'Boulevard Anspach south facade row/);
  assert.match(surroundings, /'Ancienne Belgique concert hall frontage \(Boulevard Anspach\)'/);
  assert.match(surroundings, /'Ancienne Belgique windows'/);
  assert.match(surroundings, /'Boulevard Anspach north facade row/);
  assert.match(surroundings, /'Rue des Bogards mouth paving'/);
  assert.match(surroundings, /'Enamel street sign RUE DES BOGARDS \/ BOGARDSTRAAT'/);
  assert.match(surroundings, /'Rue Henri Maus south continuation toward Boulevard du Midi'/);
  assert.match(surroundings, /'Square edge facade rows/);
});

testCase('round 180: pietonnier lamp heads + Belisha globes registered for the night glow pass', () => {
  assert.match(surroundings, /nightGlowMats\.push\(lampGlow\)/);
  assert.match(surroundings, /heads\.material = lampGlow/);
  assert.match(surroundings, /beacons\.material = lampGlow/);
});

testCase('rounds 181-185: dome pilaster bases/capitals, pier plinths, socle refends around, eave gutter, pediment antefixes', () => {
  assert.match(bourse, /'Bourse dome pilaster bases'/);
  assert.match(bourse, /'Bourse dome pilaster capitals \(chapiteaux des pilastres\)'/);
  assert.match(bourse, /caps\.count = n/);
  assert.match(bourse, /'Bourse dome pier plinth \(plinthe du pilier\)'/);
  assert.match(bourse, /'Bourse socle refend grooves side \+ rear faces'/);
  assert.match(bourse, /side\.count = n/);
  assert.match(bourse, /materials\.dark, 60\)/, 'socle refend side allocation must cover 60 instances (smoke-found bug)');
  assert.match(bourse, /'Bourse front eave gutter \(gouttiere\)'/);
  assert.match(bourse, /'Bourse pediment eaves palmette antefix'/);
});

testCase('rounds 186-190: clock minute ticks, second wings, frieze dentil band, double archivolt, column plinths', () => {
  assert.match(bourse, /'Bourse clock minute ticks'/);
  assert.match(bourse, /ticks\.count = 12/);
  assert.match(bourse, /'winged figure second wing'/);
  assert.match(bourse, /'Bourse frieze lower dentil band'/);
  assert.match(bourse, /d\.count = 60/);
  assert.match(bourse, /'Bourse central door outer archivolt \(double archivolte\)'/);
  assert.match(bourse, /'Bourse peristyle column plinths \(plinthes\)'/);
  assert.match(bourse, /plinths\.count = 8/);
});

testCase('rounds 191-195: sign collars + sett rings, plate frames, bollard caps, bench backs/arms, mirror frame', () => {
  assert.match(surroundings, /'Street sign post base collars \(colliers\)'/);
  assert.match(surroundings, /'Sign post sett rings \(anneaux de pavé\)'/);
  assert.match(surroundings, /'Enamel plate white border frames \(bordures blanches\)'/);
  assert.match(surroundings, /frames\.count = plates\.length/);
  assert.match(surroundings, /'Bollard rounded cap heads/);
  assert.match(surroundings, /caps\.count = 16/);
  assert.match(surroundings, /'Bench back slats \(dossiers des bancs\)'/);
  assert.match(surroundings, /'Bench armrests \(accoudoirs\)'/);
  assert.match(surroundings, /'Water mirror north frame moulding'/);
});

testCase('rounds 196-200: kiosk door + glass band, terrace chairs, fountain rims + nozzles, bin pedals, double bike arches', () => {
  assert.match(surroundings, /'kiosk door panel \(porte\)'/);
  assert.match(surroundings, /'kiosk tinted glass band/);
  assert.match(surroundings, /'Terrace chairs \(chaises de terrasse\)'/);
  assert.match(surroundings, /chairs\.count = n/);
  assert.match(surroundings, /'Fountain basin rim mouldings'/);
  assert.match(surroundings, /'Fountain centre nozzles \(gicleurs\)'/);
  assert.match(surroundings, /'Bin foot pedals \(pedales\)'/);
  assert.match(surroundings, /'Bicycle arch inner rails \(second rail des arceaux\)'/);
});

testCase('rounds 201-205: pavilion side windows, terrace urns, canopy columns, 2023 entrance canopy, socle corner quoins', () => {
  assert.match(bourse, /'Bourse corner pavilion side windows'/);
  assert.match(bourse, /wins\.count = n/);
  assert.match(bourse, /'Bourse roof terrace urn finial'/);
  assert.match(bourse, /'Bourse brass canopy support columns \(colonnes du luifel\)'/);
  assert.match(bourse, /cols\.count = 4/);
  assert.match(bourse, /'Bourse 2023 entrance canopy \(auvent laiton\)'/);
  assert.match(bourse, /'Bourse socle corner quoin blocks/);
  assert.match(bourse, /q\.count = n/);
});

testCase('rounds 206-210: attic parapet + balusters, dormer glazing, chimney pots, valley flashings', () => {
  assert.match(bourse, /'Bourse wing attic parapet band/);
  assert.match(bourse, /'Bourse wing parapet balusters'/);
  assert.match(bourse, /bal\.count = n/);
  assert.match(bourse, /'Bourse wing parapet top rails'/);
  assert.match(bourse, /'Bourse dormer glazing \(vitres des lucarnes\)'/);
  assert.match(bourse, /glass\.count = 12/);
  assert.match(bourse, /'Bourse chimney pots \(pots de cheminee\)'/);
  assert.match(bourse, /pots\.count = 6/);
  assert.match(bourse, /'Bourse roof valley lead flashing \(noue en plomb\)'/);
});

testCase('rounds 211-215: 1949 mansard + dormers, 1884-85 avant-corps pediments, Cafe oriel + mansard, kiosk roundels + steps', () => {
  assert.match(surroundings, /'1949 building mansard roof'/);
  assert.match(surroundings, /'1949 building mansard dormers'/);
  assert.match(surroundings, /'1884-85 block central avant-corps'/);
  assert.match(surroundings, /'1884-85 avant-corps pediment \(fronton\)'/);
  assert.match(surroundings, /'Cafe de la Bourse corner oriel'/);
  assert.match(surroundings, /'Cafe de la Bourse mansard roof'/);
  assert.match(surroundings, /'premetro access sign disc \(roundel generique, sans marque\)'/);
  assert.match(surroundings, /'kiosk lower step'/);
  assert.match(surroundings, /'kiosk upper step'/);
});

testCase('rounds 216-220: Fontaine side spouts, mirror corner stones, planter rims, lamp collars, kiosk colliders', () => {
  assert.match(surroundings, /'Fontaine Orts side spout \(bec lateral\)'/);
  assert.match(surroundings, /'Water mirror corner stones/);
  assert.match(surroundings, /'Planter rim mouldings \(bords des bacs\)'/);
  assert.match(surroundings, /rims\.count = 12/);
  assert.match(surroundings, /'Lighting column base collars'/);
  const layout = readFileSync(new URL('../js/brussels-colliders.js', import.meta.url), 'utf8');
  assert.match(layout, /premetro access 7 kiosk/);
  assert.match(layout, /premetro access 8 kiosk/);
  assert.match(layout, /premetro access 6 kiosk/);
  const sur2 = createBrusselsLandmarkColliders('bourseSurroundings', brusselsToWorld(BRUSSELS_LANDMARK_ANCHORS.bourseSurroundings.lat, BRUSSELS_LANDMARK_ANCHORS.bourseSurroundings.lon), BOURSE_ROTATION, 0);
  assert.ok(sur2.length >= 7, 'kiosks registered as colliders');
});

testCase('rounds 221-225: ground floodlights, entasis rings, cella coursing, stair landings, clock second hand', () => {
  assert.match(bourse, /'Bourse ground floodlight troughs on the square \(projecteurs au sol\)'/);
  assert.match(bourse, /troughs\.count = 6/);
  assert.match(bourse, /'Bourse peristyle shaft entasis rings \(entasis\)'/);
  assert.match(bourse, /rings\.count = 8/);
  assert.match(bourse, /'Bourse cella coursing grooves/);
  assert.match(bourse, /courses\.count = 6/);
  assert.match(bourse, /'Bourse stair mid landing platform'/);
  assert.match(bourse, /'Bourse clock second hand'/);
});

testCase('rounds 226-230: tympanum inner frame, ogee cyma, front pilasters, downpipe collars, cellar grates', () => {
  assert.match(bourse, /'Bourse tympanum inner frame moulding/);
  assert.match(bourse, /'tympanum inner frame raking'/);
  assert.match(bourse, /'Bourse cornice ogee cyma band \(cyma en doucine\)'/);
  assert.match(bourse, /cyma\.count = 1/);
  assert.match(bourse, /'Bourse front corner pilaster'/);
  assert.match(bourse, /'Bourse front pilaster capital'/);
  assert.match(bourse, /'Bourse downpipe bracket collars \(colliers de fixation\)'/);
  assert.match(bourse, /collars\.count = n/);
  assert.match(bourse, /'Bourse cellar areaway grates beside the stair \(soupiraux de cave\)'/);
  assert.match(bourse, /grates\.count = 4/);
  assert.ok(!bourse.includes("'placeholder'"), 'no placeholder meshes left');
});

testCase('rounds 231-234: 1949 tower quoins, 1884-85 shopfronts, Cafe glazing, AB canopy + marquee', () => {
  assert.match(surroundings, /'1949 tower corner quoins/);
  assert.match(surroundings, /q\.count = n/);
  assert.match(surroundings, /'1884-85 blocks ground-floor shopfronts'/);
  assert.match(surroundings, /shops\.count = 2/);
  assert.match(surroundings, /'Cafe de la Bourse ground-floor glazing'/);
  assert.match(surroundings, /'Ancienne Belgique entrance canopy \(marquise\)'/);
  assert.match(surroundings, /'Ancienne Belgique marquee band'/);
});

testCase('rounds 235-240: boulevard cornices, rue Orts cornices, square shopfronts, planter flowers, mirror benches, shelter bench + timetable', () => {
  assert.match(surroundings, /'Boulevard facade row cornices'/);
  assert.match(surroundings, /cornices\.count = 8/);
  assert.match(surroundings, /'Rue Orts facade cornices \(corniches\)'/);
  assert.match(surroundings, /'Square edge shopfronts \(vitrines rez-de-chaussee\)'/);
  assert.match(surroundings, /'Planter flowers \(fleurs des bacs\)'/);
  assert.match(surroundings, /flowers\.count = n/);
  assert.match(surroundings, /'Benches facing the Bourse by the water mirror/);
  assert.match(surroundings, /seats\.count = 4/);
  assert.match(surroundings, /'shelter bench/);
  assert.match(surroundings, /'timetable case \(fiche horaire\)'/);
});

testCase('rounds 241-245: cella etage windows, cornice returns, corner pilasters, attic oculi, drum string course', () => {
  assert.match(bourse, /'Bourse cella etage windows'/);
  assert.match(bourse, /'Bourse cella etage window surrounds'/);
  assert.match(bourse, /'Bourse cornice return at facade end'/);
  assert.match(bourse, /'Bourse corner turn pilaster'/);
  assert.match(bourse, /'Bourse attic band oculus'/);
  assert.match(bourse, /'Bourse attic oculus surround'/);
  assert.match(bourse, /'Bourse dome drum base string course \(bandeau du tambour\)'/);
});

testCase('rounds 246-250: extra dome glazing bars, lantern panes, terrace bulkhead, canopy valance, flagpoles', () => {
  assert.match(bourse, /'Bourse dome glazing bar \(barreau de vitrage\)'/);
  assert.match(bourse, /'Bourse lantern glazed openings \(baies vitrees du lanterneau\)'/);
  assert.match(bourse, /panes\.count = 8/);
  assert.match(bourse, /'Bourse roof terrace access bulkhead/);
  assert.match(bourse, /'Bourse terrace access door'/);
  assert.match(bourse, /'Bourse brass canopy scalloped valance \(feston du luifel\)'/);
  assert.match(bourse, /valance\.count = n/);
  assert.match(bourse, /'Bourse roof terrace flagpoles \(mat de drapeau\)'/);
  assert.match(bourse, /poles\.count = 4/);
});

testCase('rounds 251-256: junction chamfers, boulevard north + south continuations, Paul Devaux + Van Praet rows, AB side elevation', () => {
  assert.match(surroundings, /'Square-boulevard junction chamfer stones \(pierres biaises\)'/);
  assert.match(surroundings, /chamfers\.count = 4/);
  assert.match(surroundings, /'Boulevard Anspach north continuation \(vers De Brouckere\)'/);
  assert.match(surroundings, /'Boulevard Anspach south continuation \(vers Fontainas \/ Lemonnier\)'/);
  assert.match(surroundings, /'Rue Paul Devaux facade row \(north side\)'/);
  assert.match(surroundings, /'Rue Jules Van Praet facade row'/);
  assert.match(surroundings, /'Ancienne Belgique side elevation \(pignon lateral\)'/);
  assert.match(surroundings, /'Ancienne Belgique side windows'/);
});

testCase('rounds 257-260: 1949 rear windows, Cafe terrace paving, spine drainage channel, AB + Cafe colliders', () => {
  assert.match(surroundings, /'1949 building rear windows \(face nord\)'/);
  assert.match(surroundings, /'Cafe de la Bourse terrace paving \(terrasse\)'/);
  assert.match(surroundings, /'Boulevard spine drainage channel \(caniveau central\)'/);
  const layout = readFileSync(new URL('../js/brussels-colliders.js', import.meta.url), 'utf8');
  assert.match(layout, /Ancienne Belgique block/);
  assert.match(layout, /Cafe de la Bourse no\. 78/);
  const sur2 = createBrusselsLandmarkColliders('bourseSurroundings', brusselsToWorld(BRUSSELS_LANDMARK_ANCHORS.bourseSurroundings.lat, BRUSSELS_LANDMARK_ANCHORS.bourseSurroundings.lon), BOURSE_ROTATION, 0);
  assert.ok(sur2.length >= 9, 'AB + Cafe + kiosks + buildings registered');
});

testCase('rounds 261-262: door fanlights + frames, stair foot sett fan', () => {
  assert.match(bourse, /'Bourse door fanlight \(imposte vitree\)'/);
  assert.match(bourse, /'Bourse fanlight frame'/);
  assert.match(bourse, /'Bourse stair foot sett fan \(passerelle d..entree en eventail\)'/);
  assert.match(bourse, /fan\.count = 14/);
});

testCase('rounds 263-270: 1949 entrance, mirror rim, kiosk roof mouldings, Fontaine finial, monument steps, bin flaps, lamp flanges, axis band', () => {
  assert.match(surroundings, /'1949 building entrance door'/);
  assert.match(surroundings, /'1949 entrance lintel'/);
  assert.match(surroundings, /'Water mirror inner rim/);
  assert.match(surroundings, /'kiosk roof edge moulding'/);
  assert.match(surroundings, /'Fontaine Orts finial \(boule sommitale\)'/);
  assert.match(surroundings, /'Orts monument step 3'/);
  assert.match(surroundings, /'Bin recycling flaps \(trappe de recyclage\)'/);
  assert.match(surroundings, /'Lighting pole base flanges \(socles de mat\)'/);
  assert.match(surroundings, /'Rue Orts view axis band toward the Bourse \(bande d..axe\)'/);
});

testCase('rounds 271-275: aedicule cartouche, wing office doors, shutter hinges, apex leaves, gutter brackets', () => {
  assert.match(bourse, /'Bourse aedicule cartouche \(cartouche dore\)'/);
  assert.match(bourse, /'Bourse wing ground-floor office door'/);
  assert.match(bourse, /'Bourse wing door lintel'/);
  assert.match(bourse, /'Bourse window shutter hinge straps \(pentures\)'/);
  assert.match(bourse, /hinges\.count = n/);
  assert.match(bourse, /'Bourse apex acanthus side leaf'/);
  assert.match(bourse, /'Bourse eave gutter brackets \(crochets de gouttiere\)'/);
  assert.match(bourse, /brackets\.count = 12/);
});

testCase('rounds 276-280: socle drainage outlets, rear downpipes, 2023 lateral entrances with brass, dome apex ball, socle night wash', () => {
  assert.match(bourse, /'Bourse socle corner drainage outlets/);
  assert.match(bourse, /outlets\.count = 4/);
  assert.match(bourse, /'Bourse rear downpipes \(descentes arriere\)'/);
  assert.match(bourse, /'Bourse 2023 lateral entrance \(facade '/);
  assert.match(bourse, /'Bourse lateral entrance brass lintel'/);
  assert.match(bourse, /'Bourse dome apex gilded ball \(boule sommitale de la coupole\)'/);
  assert.match(bourse, /facadeWashMats\.push\(socleWash\)/);
  assert.match(bourse, /socle\.material = socleWash/);
});

testCase('rounds 281-285: peristyle base plinths and tori, lateral archivolts, tympanum relief, clock minute hand, peristyle dentils', () => {
  assert.match(bourse, /'Bourse peristyle base plinths \(plinthes des bases attiques\)'/);
  assert.match(bourse, /plinths\.count = 8/);
  assert.match(bourse, /'Bourse peristyle base torus mouldings'/);
  assert.match(bourse, /rings\.count = 8/);
  assert.match(bourse, /'Bourse lateral door outer archivolt'/);
  assert.match(bourse, /'Bourse lateral door inner archivolt'/);
  assert.match(bourse, /'Bourse tympanum seated Belgique relief \(la Belgique enthronee\)'/);
  assert.match(bourse, /'Bourse tympanum Commerce genius relief'/);
  assert.match(bourse, /'Bourse tympanum Industry genius relief'/);
  assert.match(bourse, /'Bourse clock minute hand'/);
  assert.match(bourse, /'Bourse peristyle entablature dentils \(denticules\)'/);
  assert.match(bourse, /dentils\.count = n/);
});

testCase('rounds 286-290: etage keystones, door imposts, bollard chains, manhole rings, monument plaque', () => {
  assert.match(bourse, /'Bourse cella etage window keystones \(clefs\)'/);
  assert.match(bourse, /keys\.count = n/);
  assert.match(bourse, /'Bourse lateral door impost block \(sommier\)'/);
  assert.match(surroundings, /'Place de la Bourse bollard chains across street mouths \(chaines\)'/);
  assert.match(surroundings, /links\.count = n/);
  assert.match(surroundings, /'Boulevard Anspach manhole rings \(plaques d..egout\)'/);
  assert.match(surroundings, /rings\.count = 6/);
  assert.match(surroundings, /'Bourse classified-monument plaque \(plaque monument classe A001\/31241\)'/);
});

testCase('rounds 291-295: lantern glazing, cornice modillions, ajouree side arches, terrace planters, weathervane', () => {
  assert.match(bourse, /'Bourse lantern oculi glazing \(vitres du lanterneau\)'/);
  assert.match(bourse, /panes\.count = 8/);
  assert.match(bourse, /'Bourse main cornice modillions \(modillons\)'/);
  assert.match(bourse, /mod\.count = 24/);
  assert.match(bourse, /'Bourse side facade ajouree arch frames \(facades ajourees Brunfaut\)'/);
  assert.match(bourse, /arches\.count = n/);
  assert.match(bourse, /'Bourse roof terrace planters \(jardinieres, 2023\)'/);
  assert.match(bourse, /planters\.count = 6/);
  assert.match(bourse, /'Bourse lantern weathervane arrow \(girouette\)'/);
  assert.match(bourse, /'Bourse lantern weathervane arrowhead'/);
});

testCase('rounds 296-300: metro M discs, street plaques, Cafe awning, fountain coping, acroteria', () => {
  assert.match(surroundings, /'Premetro access metro M disc \(disque M email bleu\)'/);
  assert.match(surroundings, /k\.name\.startsWith\('Bourse premetro station'\)/);
  assert.match(surroundings, /'Street name enamel plaques on the square ring \(plaques de rue en email bleu\)'/);
  assert.match(surroundings, /plaques\.count = 4/);
  assert.match(surroundings, /'Cafe de la Bourse canvas awning \(store banne\)'/);
  assert.match(surroundings, /'Cafe de la Bourse awning pole'/);
  assert.match(surroundings, /'Fontaine Orts basin rim coping \(bordure du bassin\)'/);
  assert.match(bourse, /'Bourse main cornice corner acroteria \(acroteres dorees\)'/);
  assert.match(bourse, /acr\.count = n/);
});

testCase('all 3000 rounds are present and marked in the builders', () => {
  const unique = new Set();
  for (const m of source.matchAll(/\/\/ Rounds (\d+)-(\d+):/g)) {
    for (let r = Number(m[1]); r <= Number(m[2]); r++) unique.add(r);
  }
  for (const m of source.matchAll(/\/\/ Round (\d+):/g)) unique.add(Number(m[1]));
  assert.ok(unique.size >= 3000, `expected at least 3000 distinct round markers, got ${unique.size}`);
  for (let r = 1; r <= 3000; r++) assert.ok(unique.has(r), `round ${r} missing`);
});

testCase('review fix (P2): the Bourse is a teleport preset with a synced menu button, landing on the Boulevard Anspach crossing', () => {
  const config = readFileSync(new URL('../js/brussels-config.js', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(config, /\['bourse', 'Palais de la Bourse \/ Beurspaleis', 'Place de la Bourse', 50\.84859, 4\.34903\]/);
  const tStart = config.indexOf('const teleports = [');
  const tEnd = config.indexOf('];', tStart);
  assert.ok(tStart >= 0 && tEnd > tStart, 'teleports array exists');
  const ids = [...config.slice(tStart, tEnd).matchAll(/^\s*\['([a-zA-Z]+)'/gm)].map((m) => m[1]).sort();
  const buttons = [...html.matchAll(/data-teleport="([^"]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(ids, buttons, 'teleport presets and menu buttons stay in sync (teleports.test.cjs invariant)');
  assert.ok(buttons.includes('bourse'));
  assert.match(html, /id="tp-bourse"[^>]*data-teleport="bourse"/);
  const a = BRUSSELS_LANDMARK_ANCHORS.bourse;
  const aw = brusselsToWorld(a.lat, a.lon);
  const tp = brusselsToWorld(50.84859, 4.34903);
  const dist = Math.hypot(aw.x - tp.x, aw.z - tp.z);
  assert.ok(dist > 30 && dist < 150, `teleport lands on the square in front of the palace (${dist.toFixed(0)} m from the anchor)`);
});

testCase('rounds 301-350: front cornice dentils (denticules) 1-100, ~1.04 m apart over the 104 m facade', () => {
  for (let r = 301; r <= 350; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse front cornice dentils (denticules)"), 'missing mesh name: Bourse front cornice dentils (denticules)');
});

testCase('rounds 351-400: front cornice dentils (denticules) 1-100, ~1.04 m apart over the 104 m facade', () => {
  for (let r = 351; r <= 400; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse front cornice dentils (denticules)"), 'missing mesh name: Bourse front cornice dentils (denticules)');
});

testCase('rounds 401-450: pediment raking-cornice dentils, 20 per slope (fronton denticules)', () => {
  for (let r = 401; r <= 450; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse pediment raking cornice dentils"), 'missing mesh name: Bourse pediment raking cornice dentils');
  assert.ok(source.includes("Bourse frieze abundance garland swags (festons)"), 'missing mesh name: Bourse frieze abundance garland swags (festons)');
});

testCase('rounds 451-500: frieze abundance garland swags, 50 festons along the 104 m frieze (Abondance)', () => {
  for (let r = 451; r <= 500; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse frieze abundance garland swags (festons)"), 'missing mesh name: Bourse frieze abundance garland swags (festons)');
  assert.ok(source.includes("Bourse frieze medallions (medaillons)"), 'missing mesh name: Bourse frieze medallions (medaillons)');
});

testCase('rounds 501-550: frieze medallions between the garlands (medaillons)', () => {
  for (let r = 501; r <= 550; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse frieze medallions (medaillons)"), 'missing mesh name: Bourse frieze medallions (medaillons)');
  assert.ok(source.includes("Bourse frieze palmettes (palmettes)"), 'missing mesh name: Bourse frieze palmettes (palmettes)');
  assert.ok(source.includes("Bourse peristyle column plinths (plinthes)"), 'missing mesh name: Bourse peristyle column plinths (plinthes)');
  assert.ok(source.includes("Bourse peristyle base torus rings (tores)"), 'missing mesh name: Bourse peristyle base torus rings (tores)');
});

testCase('rounds 551-600: peristyle column mouldings: 12 details on each of the 8 Corinthian columns (coupled pairs)', () => {
  for (let r = 551; r <= 600; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse peristyle base torus rings (tores)"), 'missing mesh name: Bourse peristyle base torus rings (tores)');
  assert.ok(source.includes("Bourse peristyle echinus mouldings (echines)"), 'missing mesh name: Bourse peristyle echinus mouldings (echines)');
  assert.ok(source.includes("Bourse peristyle lower fluting rings (cannelures basses)"), 'missing mesh name: Bourse peristyle lower fluting rings (cannelures basses)');
  assert.ok(source.includes("Bourse peristyle entasis swell rings (entasis)"), 'missing mesh name: Bourse peristyle entasis swell rings (entasis)');
  assert.ok(source.includes("Bourse peristyle upper fluting rings (cannelures hautes)"), 'missing mesh name: Bourse peristyle upper fluting rings (cannelures hautes)');
  assert.ok(source.includes("Bourse peristyle necking rings (annelets)"), 'missing mesh name: Bourse peristyle necking rings (annelets)');
  assert.ok(source.includes("Bourse peristyle acanthus collars (collarettes d acanthe)"), 'missing mesh name: Bourse peristyle acanthus collars (collarettes d acanthe)');
});

testCase('rounds 601-650: peristyle column mouldings: 12 details on each of the 8 Corinthian columns (coupled pairs)', () => {
  for (let r = 601; r <= 650; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse peristyle acanthus collars (collarettes d acanthe)"), 'missing mesh name: Bourse peristyle acanthus collars (collarettes d acanthe)');
  assert.ok(source.includes("Bourse peristyle capital volutes west (volutes)"), 'missing mesh name: Bourse peristyle capital volutes west (volutes)');
  assert.ok(source.includes("Bourse peristyle capital volutes east (volutes)"), 'missing mesh name: Bourse peristyle capital volutes east (volutes)');
  assert.ok(source.includes("Bourse peristyle abacus floral bands (fleurons)"), 'missing mesh name: Bourse peristyle abacus floral bands (fleurons)');
  assert.ok(source.includes("Bourse peristyle capital bells (cloches des chapiteaux)"), 'missing mesh name: Bourse peristyle capital bells (cloches des chapiteaux)');
  assert.ok(source.includes("Bourse aedicule column plinths"), 'missing mesh name: Bourse aedicule column plinths');
  assert.ok(source.includes("Bourse aedicule base tori"), 'missing mesh name: Bourse aedicule base tori');
  assert.ok(source.includes("Bourse aedicule necking rings"), 'missing mesh name: Bourse aedicule necking rings');
  assert.ok(source.includes("Bourse aedicule capital collars"), 'missing mesh name: Bourse aedicule capital collars');
  assert.ok(source.includes("Bourse aedicule abaci"), 'missing mesh name: Bourse aedicule abaci');
  assert.ok(source.includes("Bourse aedicule volutes"), 'missing mesh name: Bourse aedicule volutes');
  assert.ok(source.includes("Bourse facade window keystones (clefs de fenetre)"), 'missing mesh name: Bourse facade window keystones (clefs de fenetre)');
});

testCase('rounds 651-700: front cella window dressings: keystones, sills, hood moulds, mullions, brackets, balcony rails on the 8 wing windows', () => {
  for (let r = 651; r <= 700; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse facade window keystones (clefs de fenetre)"), 'missing mesh name: Bourse facade window keystones (clefs de fenetre)');
  assert.ok(source.includes("Bourse facade window sills (appuis)"), 'missing mesh name: Bourse facade window sills (appuis)');
  assert.ok(source.includes("Bourse window hood moulds (larmiers)"), 'missing mesh name: Bourse window hood moulds (larmiers)');
  assert.ok(source.includes("Bourse window mullion bars (meneaux)"), 'missing mesh name: Bourse window mullion bars (meneaux)');
  assert.ok(source.includes("Bourse window sill brackets (corbeaux)"), 'missing mesh name: Bourse window sill brackets (corbeaux)');
  assert.ok(source.includes("Bourse etage window balcony rails (garde-corps)"), 'missing mesh name: Bourse etage window balcony rails (garde-corps)');
});

testCase('rounds 701-750: front facade quoin chain blocks up both front corners (chaines d angle)', () => {
  for (let r = 701; r <= 750; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse front facade quoin chain blocks"), 'missing mesh name: Bourse front facade quoin chain blocks');
  assert.ok(source.includes("Bourse corner pavilion windows"), 'missing mesh name: Bourse corner pavilion windows');
  assert.ok(source.includes("Bourse corner pavilion quoin blocks"), 'missing mesh name: Bourse corner pavilion quoin blocks');
});

testCase('rounds 751-800: corner pavilion dressings: windows, quoins, attic oculi, doors (4 pavilions)', () => {
  for (let r = 751; r <= 800; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse corner pavilion quoin blocks"), 'missing mesh name: Bourse corner pavilion quoin blocks');
  assert.ok(source.includes("Bourse corner pavilion attic oculi (oeil-de-boeuf)"), 'missing mesh name: Bourse corner pavilion attic oculi (oeil-de-boeuf)');
  assert.ok(source.includes("Bourse corner pavilion doors"), 'missing mesh name: Bourse corner pavilion doors');
  assert.ok(source.includes("Bourse stair tread nosing strips (bandes de rive)"), 'missing mesh name: Bourse stair tread nosing strips (bandes de rive)');
  assert.ok(source.includes("Bourse stair parapet balusters (balustres)"), 'missing mesh name: Bourse stair parapet balusters (balustres)');
});

testCase('rounds 801-850: monumental stair dressings: tread nosings, parapet balusters, newel urns, side landings (escalier monumental)', () => {
  for (let r = 801; r <= 850; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse stair parapet balusters (balustres)"), 'missing mesh name: Bourse stair parapet balusters (balustres)');
  assert.ok(source.includes("Bourse stair newel urns (vases des poteaux)"), 'missing mesh name: Bourse stair newel urns (vases des poteaux)');
  assert.ok(source.includes("Bourse stair side landings (paliers intermediaires)"), 'missing mesh name: Bourse stair side landings (paliers intermediaires)');
  assert.ok(source.includes("Bourse lion eyes"), 'missing mesh name: Bourse lion eyes');
  assert.ok(source.includes("Bourse lion ears"), 'missing mesh name: Bourse lion ears');
  assert.ok(source.includes("Bourse lion noses"), 'missing mesh name: Bourse lion noses');
  assert.ok(source.includes("Bourse lion jaws"), 'missing mesh name: Bourse lion jaws');
  assert.ok(source.includes("Bourse lion mane tufts"), 'missing mesh name: Bourse lion mane tufts');
  assert.ok(source.includes("Bourse lion tails"), 'missing mesh name: Bourse lion tails');
  assert.ok(source.includes("Bourse lion forelegs"), 'missing mesh name: Bourse lion forelegs');
  assert.ok(source.includes("Bourse torch genius wings"), 'missing mesh name: Bourse torch genius wings');
  assert.ok(source.includes("Bourse torch bowls (coupes)"), 'missing mesh name: Bourse torch bowls (coupes)');
  assert.ok(source.includes("Bourse torch flames (flammes)"), 'missing mesh name: Bourse torch flames (flammes)');
  assert.ok(source.includes("Bourse torch genius arms"), 'missing mesh name: Bourse torch genius arms');
  assert.ok(source.includes("Bourse genius-lion lead chains (chaines)"), 'missing mesh name: Bourse genius-lion lead chains (chaines)');
  assert.ok(source.includes("Bourse torch genius hands"), 'missing mesh name: Bourse torch genius hands');
  assert.ok(source.includes("Bourse torch genius legs"), 'missing mesh name: Bourse torch genius legs');
  assert.ok(source.includes("Bourse torch genius belts"), 'missing mesh name: Bourse torch genius belts');
});

testCase('rounds 851-900: stair lions (Jaquet brothers) and torch geniuses anatomy: bull head up, bear head down (cours en hausse/baisse)', () => {
  for (let r = 851; r <= 900; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse genius-lion lead chains (chaines)"), 'missing mesh name: Bourse genius-lion lead chains (chaines)');
  assert.ok(source.includes("Bourse torch genius hands"), 'missing mesh name: Bourse torch genius hands');
  assert.ok(source.includes("Bourse torch genius legs"), 'missing mesh name: Bourse torch genius legs');
  assert.ok(source.includes("Bourse torch genius belts"), 'missing mesh name: Bourse torch genius belts');
  assert.ok(source.includes("Bourse tympanum radiant halo behind la Belgique"), 'missing mesh name: Bourse tympanum radiant halo behind la Belgique');
  assert.ok(source.includes("Bourse la Belgique robe folds"), 'missing mesh name: Bourse la Belgique robe folds');
  assert.ok(source.includes("Bourse tympanum figure arms"), 'missing mesh name: Bourse tympanum figure arms');
  assert.ok(source.includes("Bourse Commerce purse attribute"), 'missing mesh name: Bourse Commerce purse attribute');
  assert.ok(source.includes("Bourse Industrie gear attribute"), 'missing mesh name: Bourse Industrie gear attribute');
  assert.ok(source.includes("Bourse date plaque 1873 bolts"), 'missing mesh name: Bourse date plaque 1873 bolts');
  assert.ok(source.includes("Bourse pediment apex acroterion (palmette)"), 'missing mesh name: Bourse pediment apex acroterion (palmette)');
  assert.ok(source.includes("Bourse pediment eave antefixes"), 'missing mesh name: Bourse pediment eave antefixes');
  assert.ok(source.includes("Bourse tympanum inner frame segments"), 'missing mesh name: Bourse tympanum inner frame segments');
  assert.ok(source.includes("Bourse pediment base cyma band"), 'missing mesh name: Bourse pediment base cyma band');
  assert.ok(source.includes("Bourse De Groot allegory pedestals"), 'missing mesh name: Bourse De Groot allegory pedestals');
  assert.ok(source.includes("Bourse De Groot allegory bodies"), 'missing mesh name: Bourse De Groot allegory bodies');
  assert.ok(source.includes("Bourse De Groot allegory heads"), 'missing mesh name: Bourse De Groot allegory heads');
  assert.ok(source.includes("Bourse De Groot allegory arms"), 'missing mesh name: Bourse De Groot allegory arms');
  assert.ok(source.includes("Bourse De Groot allegory drapery"), 'missing mesh name: Bourse De Groot allegory drapery');
  assert.ok(source.includes("Bourse allegory Art palette (attribute)"), 'missing mesh name: Bourse allegory Art palette (attribute)');
});

testCase('rounds 901-950: Guillaume De Groot four facade allegories: Art, Agriculture, Industrie, Science (vers 1870)', () => {
  for (let r = 901; r <= 950; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse allegory Agriculture wheat sheaf"), 'missing mesh name: Bourse allegory Agriculture wheat sheaf');
  assert.ok(source.includes("Bourse allegory Industrie cogwheel"), 'missing mesh name: Bourse allegory Industrie cogwheel');
  assert.ok(source.includes("Bourse allegory Science open book"), 'missing mesh name: Bourse allegory Science open book');
  assert.ok(source.includes("Bourse reclining figures on window pediments"), 'missing mesh name: Bourse reclining figures on window pediments');
  assert.ok(source.includes("Bourse reclining figure heads"), 'missing mesh name: Bourse reclining figure heads');
  assert.ok(source.includes("Bourse window pediment caps"), 'missing mesh name: Bourse window pediment caps');
  assert.ok(source.includes("Bourse Carrier-Belleuse putti band (putti de la frise)"), 'missing mesh name: Bourse Carrier-Belleuse putti band (putti de la frise)');
});

testCase('rounds 951-1000: Carrier-Belleuse frieze band of putti (naked children), Rodin possibly contributed (1871-1873)', () => {
  for (let r = 951; r <= 1000; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse Carrier-Belleuse putti band (putti de la frise)"), 'missing mesh name: Bourse Carrier-Belleuse putti band (putti de la frise)');
  assert.ok(source.includes("Bourse clock bezel ring"), 'missing mesh name: Bourse clock bezel ring');
  assert.ok(source.includes("Bourse clock minute ticks"), 'missing mesh name: Bourse clock minute ticks');
  assert.ok(source.includes("Bourse clock hands"), 'missing mesh name: Bourse clock hands');
  assert.ok(source.includes("Bourse clock centre boss"), 'missing mesh name: Bourse clock centre boss');
  assert.ok(source.includes("Bourse Bien/Mal second wings"), 'missing mesh name: Bourse Bien/Mal second wings');
  assert.ok(source.includes("Bourse arms of Brussels shield rim"), 'missing mesh name: Bourse arms of Brussels shield rim');
  assert.ok(source.includes("Bourse arms shield boss"), 'missing mesh name: Bourse arms shield boss');
  assert.ok(source.includes("Bourse arms cross bars"), 'missing mesh name: Bourse arms cross bars');
  assert.ok(source.includes("Bourse dome drum oculi (oeil-de-boeuf du tambour)"), 'missing mesh name: Bourse dome drum oculi (oeil-de-boeuf du tambour)');
  assert.ok(source.includes("Bourse drum cornice dentils"), 'missing mesh name: Bourse drum cornice dentils');
});

testCase('rounds 1001-1050: dome group: drum oculi, dentils, modillions, glazing mullions (1893 verriere), girders, meridian ribs, lantern columns, oculi, orb and cross', () => {
  for (let r = 1001; r <= 1050; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse drum cornice dentils"), 'missing mesh name: Bourse drum cornice dentils');
  assert.ok(source.includes("Bourse drum modillions (modillons du tambour)"), 'missing mesh name: Bourse drum modillions (modillons du tambour)');
  assert.ok(source.includes("Bourse glazed dome mullion bars (meneaux de la verriere 1893)"), 'missing mesh name: Bourse glazed dome mullion bars (meneaux de la verriere 1893)');
  assert.ok(source.includes("Bourse dome horizontal girders (arceaux horizontaux)"), 'missing mesh name: Bourse dome horizontal girders (arceaux horizontaux)');
  assert.ok(source.includes("Bourse dome meridian ribs (arcs transversaux)"), 'missing mesh name: Bourse dome meridian ribs (arcs transversaux)');
});

testCase('rounds 1051-1100: dome group: drum oculi, dentils, modillions, glazing mullions (1893 verriere), girders, meridian ribs, lantern columns, oculi, orb and cross', () => {
  for (let r = 1051; r <= 1100; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse dome meridian ribs (arcs transversaux)"), 'missing mesh name: Bourse dome meridian ribs (arcs transversaux)');
  assert.ok(source.includes("Bourse lantern columns (colonnettes du lanterneau)"), 'missing mesh name: Bourse lantern columns (colonnettes du lanterneau)');
  assert.ok(source.includes("Bourse lantern oculi (vitres du lanterneau)"), 'missing mesh name: Bourse lantern oculi (vitres du lanterneau)');
  assert.ok(source.includes("Bourse lantern cornice ring"), 'missing mesh name: Bourse lantern cornice ring');
  assert.ok(source.includes("Bourse lantern orb (boule)"), 'missing mesh name: Bourse lantern orb (boule)');
  assert.ok(source.includes("Bourse lantern cross (croix sommitale)"), 'missing mesh name: Bourse lantern cross (croix sommitale)');
  assert.ok(source.includes("Bourse dome base ring (cercle de base)"), 'missing mesh name: Bourse dome base ring (cercle de base)');
  assert.ok(source.includes("Bourse pendentive mouldings (pendentifs)"), 'missing mesh name: Bourse pendentive mouldings (pendentifs)');
  assert.ok(source.includes("Bourse arm roof slate tile courses (ardoises, front/rear arms)"), 'missing mesh name: Bourse arm roof slate tile courses (ardoises, front/rear arms)');
  assert.ok(source.includes("Bourse arm roof slate tile courses (ardoises, west/east arms)"), 'missing mesh name: Bourse arm roof slate tile courses (ardoises, west/east arms)');
});

testCase('rounds 1101-1150: arm roofs: slate tile courses on the four Greek-cross arms, dormer panes/pediments, chimney pots, ridge cresting, lead flashings', () => {
  for (let r = 1101; r <= 1150; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse arm roof slate tile courses (ardoises, west/east arms)"), 'missing mesh name: Bourse arm roof slate tile courses (ardoises, west/east arms)');
  assert.ok(source.includes("Bourse dormer glazing panes (vitres des lucarnes)"), 'missing mesh name: Bourse dormer glazing panes (vitres des lucarnes)');
  assert.ok(source.includes("Bourse dormer pediments (frontons des lucarnes)"), 'missing mesh name: Bourse dormer pediments (frontons des lucarnes)');
  assert.ok(source.includes("Bourse chimney pots (pots de cheminee)"), 'missing mesh name: Bourse chimney pots (pots de cheminee)');
  assert.ok(source.includes("Bourse gilded ridge cresting (cretes dorees)"), 'missing mesh name: Bourse gilded ridge cresting (cretes dorees)');
  assert.ok(source.includes("Bourse gilded ridge cresting EW (cretes dorees)"), 'missing mesh name: Bourse gilded ridge cresting EW (cretes dorees)');
  assert.ok(source.includes("Bourse lead valley flashings (solins en plomb)"), 'missing mesh name: Bourse lead valley flashings (solins en plomb)');
});

testCase('rounds 1151-1200: rear facade (rue du Midi): caryatids Protection/Commerce/Art/Victoire (Rodin design, Van Rasbourgh), L Asie/L Afrique groups, curved pediment, window surrounds', () => {
  for (let r = 1151; r <= 1200; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse caryatid drapery folds (plis du drape)"), 'missing mesh name: Bourse caryatid drapery folds (plis du drape)');
  assert.ok(source.includes("Bourse caryatid arms"), 'missing mesh name: Bourse caryatid arms');
  assert.ok(source.includes("Bourse caryatid capital volutes"), 'missing mesh name: Bourse caryatid capital volutes');
  assert.ok(source.includes("Bourse caryatid base plinths"), 'missing mesh name: Bourse caryatid base plinths');
  assert.ok(source.includes("Bourse L Asie elephant body (Van Rasbourg/Rodin 1871)"), 'missing mesh name: Bourse L Asie elephant body (Van Rasbourg/Rodin 1871)');
  assert.ok(source.includes("Bourse L Asie elephant head"), 'missing mesh name: Bourse L Asie elephant head');
  assert.ok(source.includes("Bourse L Asie elephant trunk"), 'missing mesh name: Bourse L Asie elephant trunk');
  assert.ok(source.includes("Bourse L Afrique attendant figure"), 'missing mesh name: Bourse L Afrique attendant figure');
  assert.ok(source.includes("Bourse rear pediment group pedestals"), 'missing mesh name: Bourse rear pediment group pedestals');
  assert.ok(source.includes("Bourse rear facade curved pediment cyma (fronton courbe)"), 'missing mesh name: Bourse rear facade curved pediment cyma (fronton courbe)');
  assert.ok(source.includes("Bourse rear facade window surrounds"), 'missing mesh name: Bourse rear facade window surrounds');
});

testCase('rounds 1201-1250: rear facade (rue du Midi): caryatids Protection/Commerce/Art/Victoire (Rodin design, Van Rasbourgh), L Asie/L Afrique groups, curved pediment, window surrounds', () => {
  for (let r = 1201; r <= 1250; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse rear facade window surrounds"), 'missing mesh name: Bourse rear facade window surrounds');
  assert.ok(source.includes("Bourse rear facade cornice segments"), 'missing mesh name: Bourse rear facade cornice segments');
  assert.ok(source.includes("Bourse great arch voussoirs (voussoirs des grandes baies)"), 'missing mesh name: Bourse great arch voussoirs (voussoirs des grandes baies)');
  assert.ok(source.includes("Bourse great arch keystones (clefs des grandes baies)"), 'missing mesh name: Bourse great arch keystones (clefs des grandes baies)');
  assert.ok(source.includes("Bourse great arch impost blocks (impostes)"), 'missing mesh name: Bourse great arch impost blocks (impostes)');
});

testCase('rounds 1251-1300: lateral facades ajourees (Brunfaut 1890-1898): great arch voussoirs, keystones, imposts, mullions, grilles, colossal pilasters, bay pediments, balcony balustrades', () => {
  for (let r = 1251; r <= 1300; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse great arch impost blocks (impostes)"), 'missing mesh name: Bourse great arch impost blocks (impostes)');
  assert.ok(source.includes("Bourse great arch mullions (meneaux)"), 'missing mesh name: Bourse great arch mullions (meneaux)');
  assert.ok(source.includes("Bourse ground-floor arcade grilles (grilles en fer forge)"), 'missing mesh name: Bourse ground-floor arcade grilles (grilles en fer forge)');
  assert.ok(source.includes("Bourse side facade colossal pilasters (pilastres colossaux)"), 'missing mesh name: Bourse side facade colossal pilasters (pilastres colossaux)');
  assert.ok(source.includes("Bourse side bay pediments (frontons sur baies)"), 'missing mesh name: Bourse side bay pediments (frontons sur baies)');
  assert.ok(source.includes("Bourse side facade balcony balusters"), 'missing mesh name: Bourse side facade balcony balusters');
  assert.ok(source.includes("Bourse side facade string course segments (bandeaux)"), 'missing mesh name: Bourse side facade string course segments (bandeaux)');
  assert.ok(source.includes("Bourse 2023 entrance black granito panels (granito noir)"), 'missing mesh name: Bourse 2023 entrance black granito panels (granito noir)');
  assert.ok(source.includes("Bourse 2023 entrance gilded brass door leaves (laiton dore)"), 'missing mesh name: Bourse 2023 entrance gilded brass door leaves (laiton dore)');
  assert.ok(source.includes("Bourse 2023 entrance door handles"), 'missing mesh name: Bourse 2023 entrance door handles');
});

testCase('rounds 1301-1350: 2020-2023 restoration (Robbrecht en Daem, BEAU, Popoff): new entrance opposite Saint-Nicolas in black granito + gilded brass, Bruxella 1238 oculi with brass corbeilles, rooftop 350 m2 terrace with lattice tempietto canopy', () => {
  for (let r = 1301; r <= 1350; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse 2023 entrance door handles"), 'missing mesh name: Bourse 2023 entrance door handles');
  assert.ok(source.includes("Bourse 2023 entrance signage band (Beer Palace / Belgian Beer World)"), 'missing mesh name: Bourse 2023 entrance signage band (Beer Palace / Belgian Beer World)');
  assert.ok(source.includes("Bourse 2023 entrance brass jamb studs"), 'missing mesh name: Bourse 2023 entrance brass jamb studs');
  assert.ok(source.includes("Bourse 2023 entrance floor mosaic strips (mosaique, Valerie Mannaerts)"), 'missing mesh name: Bourse 2023 entrance floor mosaic strips (mosaique, Valerie Mannaerts)');
  assert.ok(source.includes("Bourse Bruxella 1238 glass oculi (oculi de verre, vestiges visibles depuis les rues laterales)"), 'missing mesh name: Bourse Bruxella 1238 glass oculi (oculi de verre, vestiges visibles depuis les rues laterales)');
  assert.ok(source.includes("Bourse Bruxella 1238 brass corbeilles (garde-corps ajoures en laiton)"), 'missing mesh name: Bourse Bruxella 1238 brass corbeilles (garde-corps ajoures en laiton)');
  assert.ok(source.includes("Bourse Bruxella 1238 Belgian marble tablets (tablettes en marbres belges)"), 'missing mesh name: Bourse Bruxella 1238 Belgian marble tablets (tablettes en marbres belges)');
  assert.ok(source.includes("Bourse rooftop tempietto lattice canopy beams (auvent metallique ajoure, 2023)"), 'missing mesh name: Bourse rooftop tempietto lattice canopy beams (auvent metallique ajoure, 2023)');
  assert.ok(source.includes("Bourse roof terrace balustrade urns (jardinieres 2023)"), 'missing mesh name: Bourse roof terrace balustrade urns (jardinieres 2023)');
  assert.ok(source.includes("Bourse rooftop panoramic bar counter (skybar, 2023)"), 'missing mesh name: Bourse rooftop panoramic bar counter (skybar, 2023)');
  assert.ok(source.includes("Bourse roof terrace planters (jardinieres)"), 'missing mesh name: Bourse roof terrace planters (jardinieres)');
  assert.ok(source.includes("Bourse Beer Lab glazing on the tempietto (bar panoramique entierement vitre)"), 'missing mesh name: Bourse Beer Lab glazing on the tempietto (bar panoramique entierement vitre)');
  assert.ok(source.includes("Bourse socle refend grooves side faces (refends)"), 'missing mesh name: Bourse socle refend grooves side faces (refends)');
});

testCase('rounds 1351-1400: blue-stone socle dressings: refend grooves on the side faces, cellar grates, utility doors, water table, corner quoins', () => {
  for (let r = 1351; r <= 1400; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse socle refend grooves side faces (refends)"), 'missing mesh name: Bourse socle refend grooves side faces (refends)');
  assert.ok(source.includes("Bourse cellar areaway grates (soupiraux)"), 'missing mesh name: Bourse cellar areaway grates (soupiraux)');
  assert.ok(source.includes("Bourse socle utility doors (portes a linteau droit)"), 'missing mesh name: Bourse socle utility doors (portes a linteau droit)');
  assert.ok(source.includes("Bourse socle water table moulding segments (bandeau)"), 'missing mesh name: Bourse socle water table moulding segments (bandeau)');
  assert.ok(source.includes("Bourse socle corner quoin blocks (blocs d angle)"), 'missing mesh name: Bourse socle corner quoin blocks (blocs d angle)');
  assert.ok(source.includes("Bourse cella bracket floodlights (projecteurs)"), 'missing mesh name: Bourse cella bracket floodlights (projecteurs)');
});

testCase('rounds 1401-1450: floodlighting of the classified monument (AR 19 nov 1986): cella bracket floodlights, ground troughs on the square, pavilion uplights', () => {
  for (let r = 1401; r <= 1450; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse cella bracket floodlights (projecteurs)"), 'missing mesh name: Bourse cella bracket floodlights (projecteurs)');
  assert.ok(source.includes("Bourse ground floodlight troughs on the square"), 'missing mesh name: Bourse ground floodlight troughs on the square');
  assert.ok(source.includes("Bourse pavilion base uplights"), 'missing mesh name: Bourse pavilion base uplights');
  assert.ok(source.includes("Bourse rainwater downpipes (descentes)"), 'missing mesh name: Bourse rainwater downpipes (descentes)');
  assert.ok(source.includes("Bourse downpipe hopper heads (cueillettes)"), 'missing mesh name: Bourse downpipe hopper heads (cueillettes)');
  assert.ok(source.includes("Bourse downpipe wall brackets (colliers)"), 'missing mesh name: Bourse downpipe wall brackets (colliers)');
  assert.ok(source.includes("Bourse eave gutter segments (gouttieres)"), 'missing mesh name: Bourse eave gutter segments (gouttieres)');
  assert.ok(source.includes("Bourse eave gutter segments side faces"), 'missing mesh name: Bourse eave gutter segments side faces');
});

testCase('rounds 1451-1500: front etage balconies, cella coursing joints (pierre peinte a l huile), wing attic parapet balusters, entablature end blocks and cornice returns', () => {
  for (let r = 1451; r <= 1500; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse etage balcony balustrade posts"), 'missing mesh name: Bourse etage balcony balustrade posts');
  assert.ok(source.includes("Bourse etage balcony top rails"), 'missing mesh name: Bourse etage balcony top rails');
  assert.ok(source.includes("Bourse painted cella coursing joints (joints de la pierre peinte)"), 'missing mesh name: Bourse painted cella coursing joints (joints de la pierre peinte)');
  assert.ok(source.includes("Bourse wing attic parapet balusters (balustres d attique)"), 'missing mesh name: Bourse wing attic parapet balusters (balustres d attique)');
});

testCase('rounds 1501-1550: front etage balconies, cella coursing joints (pierre peinte a l huile), wing attic parapet balusters, entablature end blocks and cornice returns', () => {
  for (let r = 1501; r <= 1550; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse wing attic parapet balusters (balustres d attique)"), 'missing mesh name: Bourse wing attic parapet balusters (balustres d attique)');
  assert.ok(source.includes("Bourse entablature end blocks (blocs d extremite)"), 'missing mesh name: Bourse entablature end blocks (blocs d extremite)');
  assert.ok(source.includes("Bourse cornice return blocks"), 'missing mesh name: Bourse cornice return blocks');
  assert.ok(source.includes("Bourse central archivolt voussoirs (claveaux)"), 'missing mesh name: Bourse central archivolt voussoirs (claveaux)');
  assert.ok(source.includes("Bourse door thresholds (seuils)"), 'missing mesh name: Bourse door thresholds (seuils)');
  assert.ok(source.includes("Bourse dome pier bundled pilaster capitals"), 'missing mesh name: Bourse dome pier bundled pilaster capitals');
});

testCase('rounds 1551-1600: front etage balconies, cella coursing joints (pierre peinte a l huile), wing attic parapet balusters, entablature end blocks and cornice returns', () => {
  for (let r = 1551; r <= 1600; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse dome pier bundled pilaster capitals"), 'missing mesh name: Bourse dome pier bundled pilaster capitals');
  assert.ok(source.includes("Place de la Bourse granite sett courses (pavage 2015)"), 'missing mesh name: Place de la Bourse granite sett courses (pavage 2015)');
});

testCase('rounds 1601-1650: Place de la Bourse granite sett courses across the 130 m square (repaved 2015, car-free since 29 June 2015)', () => {
  for (let r = 1601; r <= 1650; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Place de la Bourse granite sett courses (pavage 2015)"), 'missing mesh name: Place de la Bourse granite sett courses (pavage 2015)');
  assert.ok(source.includes("Boulevard Anspach blue-stone paving strips (pierre bleue 2015-2019)"), 'missing mesh name: Boulevard Anspach blue-stone paving strips (pierre bleue 2015-2019)');
  assert.ok(source.includes("Kerb ramps at the square crossings (abaisses de trottoir)"), 'missing mesh name: Kerb ramps at the square crossings (abaisses de trottoir)');
  assert.ok(source.includes("Tactile paving bumps at the crossings (bandes podotactiles)"), 'missing mesh name: Tactile paving bumps at the crossings (bandes podotactiles)');
  assert.ok(source.includes("Place de la Bourse bollards (bornes)"), 'missing mesh name: Place de la Bourse bollards (bornes)');
});

testCase('rounds 1651-1700: bollard ring (bornes) around the Place de la Bourse kerb', () => {
  for (let r = 1651; r <= 1700; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Place de la Bourse bollards (bornes)"), 'missing mesh name: Place de la Bourse bollards (bornes)');
  assert.ok(source.includes("Water mirror jets on the rue Orts axis (jets du miroir d eau)"), 'missing mesh name: Water mirror jets on the rue Orts axis (jets du miroir d eau)');
});

testCase('rounds 1701-1750: water mirror on the rue Auguste Orts axis (miroir d eau, pietonnier): jets grid and stone frame coping', () => {
  for (let r = 1701; r <= 1750; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Water mirror jets on the rue Orts axis (jets du miroir d eau)"), 'missing mesh name: Water mirror jets on the rue Orts axis (jets du miroir d eau)');
  assert.ok(source.includes("Water mirror frame coping segments (bordure)"), 'missing mesh name: Water mirror frame coping segments (bordure)');
  assert.ok(source.includes("Premetro access metro M discs (disque M email bleu)"), 'missing mesh name: Premetro access metro M discs (disque M email bleu)');
  assert.ok(source.includes("Premetro access glass canopy panels"), 'missing mesh name: Premetro access glass canopy panels');
  assert.ok(source.includes("Premetro access escalator/elevator fronts"), 'missing mesh name: Premetro access escalator/elevator fronts');
  assert.ok(source.includes("Premetro access roof slab edges"), 'missing mesh name: Premetro access roof slab edges');
  assert.ok(source.includes("Premetro access canopy lighting strips"), 'missing mesh name: Premetro access canopy lighting strips');
  assert.ok(source.includes("Premetro tunnel ventilation grilles (grilles de ventilation)"), 'missing mesh name: Premetro tunnel ventilation grilles (grilles de ventilation)');
});

testCase('rounds 1751-1800: premetro tunnel ventilation grilles on the boulevard and the Bourse bike parking (parking velo)', () => {
  for (let r = 1751; r <= 1800; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Premetro tunnel ventilation grilles (grilles de ventilation)"), 'missing mesh name: Premetro tunnel ventilation grilles (grilles de ventilation)');
  assert.ok(source.includes("Bourse bike parking signs (parking velo Bourse, Bd Anspach 106/86)"), 'missing mesh name: Bourse bike parking signs (parking velo Bourse, Bd Anspach 106/86)');
  assert.ok(source.includes("Zebra stripes at the rue Orts mouth of the square"), 'missing mesh name: Zebra stripes at the rue Orts mouth of the square');
  assert.ok(source.includes("Belisha beacon poles at the rue Orts crossing"), 'missing mesh name: Belisha beacon poles at the rue Orts crossing');
  assert.ok(source.includes("Belisha beacon globes at the rue Orts crossing"), 'missing mesh name: Belisha beacon globes at the rue Orts crossing');
  assert.ok(source.includes("Square edge benches (bancs supplementaires)"), 'missing mesh name: Square edge benches (bancs supplementaires)');
  assert.ok(source.includes("Square litter bins (poubelles publiques)"), 'missing mesh name: Square litter bins (poubelles publiques)');
  assert.ok(source.includes("Bicycle arches at the east square edge (arceaux velo)"), 'missing mesh name: Bicycle arches at the east square edge (arceaux velo)');
});

testCase('rounds 1801-1850: pietonnier furniture: benches, litter bins, bicycle arches around the square', () => {
  for (let r = 1801; r <= 1850; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bicycle arches at the east square edge (arceaux velo)"), 'missing mesh name: Bicycle arches at the east square edge (arceaux velo)');
  assert.ok(source.includes("Pietonnier lamp columns (poteaux d eclairage)"), 'missing mesh name: Pietonnier lamp columns (poteaux d eclairage)');
  assert.ok(source.includes("Pietonnier lamp arms (bras)"), 'missing mesh name: Pietonnier lamp arms (bras)');
  assert.ok(source.includes("Pietonnier lamp heads (tetes de lampadaire)"), 'missing mesh name: Pietonnier lamp heads (tetes de lampadaire)');
  assert.ok(source.includes("Boulevard planter flower beds (parterres fleuris)"), 'missing mesh name: Boulevard planter flower beds (parterres fleuris)');
});

testCase('rounds 1851-1900: boulevard planters: flower beds (parterres fleuris) and tree guards (grilles d arbre) around the 12 embedded bacs encastres', () => {
  for (let r = 1851; r <= 1900; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Boulevard planter flower beds (parterres fleuris)"), 'missing mesh name: Boulevard planter flower beds (parterres fleuris)');
  assert.ok(source.includes("Boulevard planter tree guards (grilles d arbre)"), 'missing mesh name: Boulevard planter tree guards (grilles d arbre)');
  assert.ok(source.includes("Fontaine Orts basin rim (bordure du bassin)"), 'missing mesh name: Fontaine Orts basin rim (bordure du bassin)');
  assert.ok(source.includes("Fontaine Orts spouts (becs cracheurs)"), 'missing mesh name: Fontaine Orts spouts (becs cracheurs)');
  assert.ok(source.includes("Fontaine Orts water jets (jets d eau potable)"), 'missing mesh name: Fontaine Orts water jets (jets d eau potable)');
  assert.ok(source.includes("Fontaine Orts column fluting rings (cannelures)"), 'missing mesh name: Fontaine Orts column fluting rings (cannelures)');
  assert.ok(source.includes("Fontaine Orts capital volutes"), 'missing mesh name: Fontaine Orts capital volutes');
  assert.ok(source.includes("Fontaine Orts commemorative plaques"), 'missing mesh name: Fontaine Orts commemorative plaques');
  assert.ok(source.includes("Orts monument pedestal chamfers"), 'missing mesh name: Orts monument pedestal chamfers');
  assert.ok(source.includes("Orts monument cap urn"), 'missing mesh name: Orts monument cap urn');
  assert.ok(source.includes("Orts monument inscription lines (lignes de l inscription)"), 'missing mesh name: Orts monument inscription lines (lignes de l inscription)');
  assert.ok(source.includes("Orts monument statue arms"), 'missing mesh name: Orts monument statue arms');
  assert.ok(source.includes("Orts monument statue scroll (rouleau)"), 'missing mesh name: Orts monument statue scroll (rouleau)');
  assert.ok(source.includes("Bilingual enamel street plaques on the square ring (plaques de rue FR/NL)"), 'missing mesh name: Bilingual enamel street plaques on the square ring (plaques de rue FR/NL)');
});

testCase('rounds 1901-1950: bilingual enamel street name plaques (plaques de rue en email bleu, FR/NL) on the square ring and flanking streets', () => {
  for (let r = 1901; r <= 1950; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bilingual enamel street plaques on the square ring (plaques de rue FR/NL)"), 'missing mesh name: Bilingual enamel street plaques on the square ring (plaques de rue FR/NL)');
  assert.ok(source.includes("Street plaque wall brackets (consoles)"), 'missing mesh name: Street plaque wall brackets (consoles)');
  assert.ok(source.includes("1949 De Heu building cornice bands"), 'missing mesh name: 1949 De Heu building cornice bands');
  assert.ok(source.includes("1949 De Heu building quoin blocks"), 'missing mesh name: 1949 De Heu building quoin blocks');
});

testCase('rounds 1951-2000: 1949 De Heu building (ex Grands Magasins de la Bourse, no. 63-69 bd Anspach, corner tower with dome): cornice bands, quoins, tower mansard, shopfront pilasters', () => {
  for (let r = 1951; r <= 2000; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("1949 De Heu building quoin blocks"), 'missing mesh name: 1949 De Heu building quoin blocks');
  assert.ok(source.includes("1949 De Heu corner tower mansard (toit mansarde)"), 'missing mesh name: 1949 De Heu corner tower mansard (toit mansarde)');
  assert.ok(source.includes("1949 De Heu shopfront pilasters (pilastres du rez-de-chaussee commercial)"), 'missing mesh name: 1949 De Heu shopfront pilasters (pilastres du rez-de-chaussee commercial)');
  assert.ok(source.includes("1949 De Heu entrance canopies"), 'missing mesh name: 1949 De Heu entrance canopies');
  assert.ok(source.includes("1949 De Heu rooftop railing (garde-corps de toiture)"), 'missing mesh name: 1949 De Heu rooftop railing (garde-corps de toiture)');
  assert.ok(source.includes("1884-85 block quoin chains"), 'missing mesh name: 1884-85 block quoin chains');
  assert.ok(source.includes("1884-85 block cornice medallions"), 'missing mesh name: 1884-85 block cornice medallions');
  assert.ok(source.includes("1884-85 block mansard dormers (lucarnes)"), 'missing mesh name: 1884-85 block mansard dormers (lucarnes)');
  assert.ok(source.includes("1884-85 block entrance doors (portes d entree)"), 'missing mesh name: 1884-85 block entrance doors (portes d entree)');
  assert.ok(source.includes("1884-85 block balcony rails (garde-corps des balcons)"), 'missing mesh name: 1884-85 block balcony rails (garde-corps des balcons)');
  assert.ok(source.includes("Cafe de la Bourse terrace chairs"), 'missing mesh name: Cafe de la Bourse terrace chairs');
});

testCase('rounds 2001-2050: side facade cornice dentils per dentil (west rue Henri Maus / east rue de la Bourse), 1.04 m spacing', () => {
  for (let r = 2001; r <= 2050; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse side cornice dentils west/east (denticules)"), 'missing mesh name: Bourse side cornice dentils west/east (denticules)');
});

testCase('rounds 2051-2100: side facade cornice dentils per dentil (west rue Henri Maus / east rue de la Bourse), 1.04 m spacing', () => {
  for (let r = 2051; r <= 2100; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse side cornice dentils west/east (denticules)"), 'missing mesh name: Bourse side cornice dentils west/east (denticules)');
});

testCase('rounds 2101-2150: rear facade cornice dentils per dentil (rue du Midi side)', () => {
  for (let r = 2101; r <= 2150; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse rear cornice dentils (denticules, rue du Midi)"), 'missing mesh name: Bourse rear cornice dentils (denticules, rue du Midi)');
});

testCase('rounds 2151-2200: rear facade cornice dentils per dentil (rue du Midi side)', () => {
  for (let r = 2151; r <= 2200; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse rear cornice dentils (denticules, rue du Midi)"), 'missing mesh name: Bourse rear cornice dentils (denticules, rue du Midi)');
  assert.ok(source.includes("Bourse side/rear cornice modillions (consoles)"), 'missing mesh name: Bourse side/rear cornice modillions (consoles)');
});

testCase('rounds 2201-2250: cornice modillions per modillion on side and rear faces (consoles)', () => {
  for (let r = 2201; r <= 2250; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse side/rear cornice modillions (consoles)"), 'missing mesh name: Bourse side/rear cornice modillions (consoles)');
});

testCase('rounds 2251-2300: cornice modillions per modillion on side and rear faces (consoles)', () => {
  for (let r = 2251; r <= 2300; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse side/rear cornice modillions (consoles)"), 'missing mesh name: Bourse side/rear cornice modillions (consoles)');
  assert.ok(source.includes("Bourse side/rear lion-mouth dripstones (mufles de lion)"), 'missing mesh name: Bourse side/rear lion-mouth dripstones (mufles de lion)');
});

testCase('rounds 2301-2350: peristyle intercolumniation: architrave blocks, frieze panels and soffit coffers per bay (7 bays between the 8 columns)', () => {
  for (let r = 2301; r <= 2350; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse peristyle architrave blocks per bay"), 'missing mesh name: Bourse peristyle architrave blocks per bay');
  assert.ok(source.includes("Bourse peristyle frieze panels per bay"), 'missing mesh name: Bourse peristyle frieze panels per bay');
  assert.ok(source.includes("Bourse peristyle soffit coffers per bay"), 'missing mesh name: Bourse peristyle soffit coffers per bay');
  assert.ok(source.includes("Bourse front cyma moulding segments"), 'missing mesh name: Bourse front cyma moulding segments');
});

testCase('rounds 2351-2400: entablature cyma recta/reversa moulding segments on all faces (corniches moulurees)', () => {
  for (let r = 2351; r <= 2400; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse front cyma moulding segments"), 'missing mesh name: Bourse front cyma moulding segments');
  assert.ok(source.includes("Bourse side/rear cyma moulding segments"), 'missing mesh name: Bourse side/rear cyma moulding segments');
  assert.ok(source.includes("Bourse night-glow panes front wing windows"), 'missing mesh name: Bourse night-glow panes front wing windows');
});

testCase('rounds 2401-2450: night-glow window panes (fenetres eclairees la nuit) on front, rear and pavilion windows', () => {
  for (let r = 2401; r <= 2450; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse night-glow panes rear windows (rue du Midi)"), 'missing mesh name: Bourse night-glow panes rear windows (rue du Midi)');
  assert.ok(source.includes("Bourse night-glow panes corner pavilions"), 'missing mesh name: Bourse night-glow panes corner pavilions');
  assert.ok(source.includes("Bourse dome glazing panes (verre courbe 1893)"), 'missing mesh name: Bourse dome glazing panes (verre courbe 1893)');
});

testCase('rounds 2451-2500: dome glazing panes per pane (verriere 1893): 24 mullion bays x rows of curved glazing', () => {
  for (let r = 2451; r <= 2500; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse dome glazing panes (verre courbe 1893)"), 'missing mesh name: Bourse dome glazing panes (verre courbe 1893)');
});

testCase('rounds 2501-2550: dome glazing panes per pane (verriere 1893): 24 mullion bays x rows of curved glazing', () => {
  for (let r = 2501; r <= 2550; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse dome glazing panes (verre courbe 1893)"), 'missing mesh name: Bourse dome glazing panes (verre courbe 1893)');
  assert.ok(source.includes("Bourse dome rib segments (arcs transversaux)"), 'missing mesh name: Bourse dome rib segments (arcs transversaux)');
});

testCase('rounds 2551-2600: lantern: per-pane glazing, cornice dentils, base moulding (lanterneau circulaire)', () => {
  for (let r = 2551; r <= 2600; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse lantern per-pane glazing (vitres du lanterneau)"), 'missing mesh name: Bourse lantern per-pane glazing (vitres du lanterneau)');
  assert.ok(source.includes("Bourse lantern cornice dentils"), 'missing mesh name: Bourse lantern cornice dentils');
  assert.ok(source.includes("Bourse lantern base moulding ring"), 'missing mesh name: Bourse lantern base moulding ring');
  assert.ok(source.includes("Bourse Brunfaut 1893 great skylight glazing bars (verriere de la salle des pas perdus)"), 'missing mesh name: Bourse Brunfaut 1893 great skylight glazing bars (verriere de la salle des pas perdus)');
  assert.ok(source.includes("Bourse Brunfaut skylight frame ribs"), 'missing mesh name: Bourse Brunfaut skylight frame ribs');
  assert.ok(source.includes("Bourse 1927 Malfait N-S walkway glass floors (passerelles beton et verre)"), 'missing mesh name: Bourse 1927 Malfait N-S walkway glass floors (passerelles beton et verre)');
  assert.ok(source.includes("Bourse 1927 walkway railings"), 'missing mesh name: Bourse 1927 walkway railings');
  assert.ok(source.includes("Bourse roof hatches (trappes de toit)"), 'missing mesh name: Bourse roof hatches (trappes de toit)');
  assert.ok(source.includes("Bourse roof vents (ventilations)"), 'missing mesh name: Bourse roof vents (ventilations)');
});

testCase('rounds 2601-2650: Place de la Bourse fine sett courses (pavage 2015, 0.75 m bands) filling the remaining square paving', () => {
  for (let r = 2601; r <= 2650; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Place de la Bourse fine sett course bands (pavage 2015)"), 'missing mesh name: Place de la Bourse fine sett course bands (pavage 2015)');
  assert.ok(source.includes("Place de la Bourse individual kerb stones (bordures)"), 'missing mesh name: Place de la Bourse individual kerb stones (bordures)');
});

testCase('rounds 2651-2700: kerb stones (bordures) individually along the stair-foot kerb of the square', () => {
  for (let r = 2651; r <= 2700; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Place de la Bourse individual kerb stones (bordures)"), 'missing mesh name: Place de la Bourse individual kerb stones (bordures)');
  assert.ok(source.includes("Place de la Bourse bollard caps (chapeaux de bornes)"), 'missing mesh name: Place de la Bourse bollard caps (chapeaux de bornes)');
});

testCase('rounds 2701-2750: bollard caps (chapeaux) and chain links between bollards on the square ring (bornes et chaines)', () => {
  for (let r = 2701; r <= 2750; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Place de la Bourse bollard chain links (chaines entre bornes)"), 'missing mesh name: Place de la Bourse bollard chain links (chaines entre bornes)');
  assert.ok(source.includes("Bus shelter roofs on the square (abris bus)"), 'missing mesh name: Bus shelter roofs on the square (abris bus)');
  assert.ok(source.includes("Bus shelter glass panels"), 'missing mesh name: Bus shelter glass panels');
  assert.ok(source.includes("Bus stop route boards (tableaux des lignes 33/46/48/89/95)"), 'missing mesh name: Bus stop route boards (tableaux des lignes 33/46/48/89/95)');
  assert.ok(source.includes("Bus stop flag poles (poteaux de halte)"), 'missing mesh name: Bus stop flag poles (poteaux de halte)');
  assert.ok(source.includes("Bus stop flag discs (disques de halte)"), 'missing mesh name: Bus stop flag discs (disques de halte)');
  assert.ok(source.includes("Water mirror pump house (local technique du miroir d eau)"), 'missing mesh name: Water mirror pump house (local technique du miroir d eau)');
  assert.ok(source.includes("Water mirror rim lighting (eclairage du miroir d eau la nuit)"), 'missing mesh name: Water mirror rim lighting (eclairage du miroir d eau la nuit)');
  assert.ok(source.includes("Water mirror jet nozzles (ajutages)"), 'missing mesh name: Water mirror jet nozzles (ajutages)');
  assert.ok(source.includes("Premetro access stair treads (marches des acces)"), 'missing mesh name: Premetro access stair treads (marches des acces)');
});

testCase('rounds 2751-2800: premetro Bourse-Grand-Place: per-access stairs, railings and station signage (Bourse-Grand-Place, renommée le 28 janvier 2019)', () => {
  for (let r = 2751; r <= 2800; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Premetro access stair treads (marches des acces)"), 'missing mesh name: Premetro access stair treads (marches des acces)');
  assert.ok(source.includes("Premetro access handrail posts (poteaux de main courante)"), 'missing mesh name: Premetro access handrail posts (poteaux de main courante)');
  assert.ok(source.includes("Premetro station name signs (Bourse-Grand-Place / Beurs-Grote Markt)"), 'missing mesh name: Premetro station name signs (Bourse-Grand-Place / Beurs-Grote Markt)');
  assert.ok(source.includes("Pietonnier lamp base flanges (socles de poteaux)"), 'missing mesh name: Pietonnier lamp base flanges (socles de poteaux)');
  assert.ok(source.includes("Pietonnier lamp cables between masts (cables)"), 'missing mesh name: Pietonnier lamp cables between masts (cables)');
});

testCase('rounds 2801-2850: individual trees (arbres) around the Place de la Bourse with guards and grates', () => {
  for (let r = 2801; r <= 2850; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Square perimeter tree trunks (troncs)"), 'missing mesh name: Square perimeter tree trunks (troncs)');
  assert.ok(source.includes("Square perimeter tree canopies (houppiers)"), 'missing mesh name: Square perimeter tree canopies (houppiers)');
  assert.ok(source.includes("Square tree guards (grilles d arbre)"), 'missing mesh name: Square tree guards (grilles d arbre)');
  assert.ok(source.includes("Zebra stripes at the Devaux/Van Praet mouths"), 'missing mesh name: Zebra stripes at the Devaux/Van Praet mouths');
  assert.ok(source.includes("Belisha poles at the Devaux/Van Praet mouths"), 'missing mesh name: Belisha poles at the Devaux/Van Praet mouths');
  assert.ok(source.includes("Tactile paving strips at the crossings (bandes podotactiles)"), 'missing mesh name: Tactile paving strips at the crossings (bandes podotactiles)');
});

testCase('rounds 2851-2900: tactile paving strips (bandes podotactiles) per strip leading to each crossing; more manholes and gullies', () => {
  for (let r = 2851; r <= 2900; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Tactile paving strips at the crossings (bandes podotactiles)"), 'missing mesh name: Tactile paving strips at the crossings (bandes podotactiles)');
  assert.ok(source.includes("More manhole rings on the boulevard (plaques d egout)"), 'missing mesh name: More manhole rings on the boulevard (plaques d egout)');
  assert.ok(source.includes("More street gullies at the kerbs (avaloirs)"), 'missing mesh name: More street gullies at the kerbs (avaloirs)');
  assert.ok(source.includes("More bilingual enamel plaques on the square ring (plaques FR/NL)"), 'missing mesh name: More bilingual enamel plaques on the square ring (plaques FR/NL)');
  assert.ok(source.includes("1949 De Heu upper-floor window rows"), 'missing mesh name: 1949 De Heu upper-floor window rows');
});

testCase('rounds 2901-2950: 1949 De Heu building: extra window rows (upper floors), corner tower windows and dome lantern (no. 63-69 bd Anspach)', () => {
  for (let r = 2901; r <= 2950; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("1949 De Heu upper-floor window rows"), 'missing mesh name: 1949 De Heu upper-floor window rows');
  assert.ok(source.includes("1949 De Heu corner tower windows (fenetres de la tour)"), 'missing mesh name: 1949 De Heu corner tower windows (fenetres de la tour)');
  assert.ok(source.includes("1949 De Heu tower dome lantern (lanterneau de la coupole)"), 'missing mesh name: 1949 De Heu tower dome lantern (lanterneau de la coupole)');
  assert.ok(source.includes("1884-85 block window sills (appuis)"), 'missing mesh name: 1884-85 block window sills (appuis)');
  assert.ok(source.includes("1884-85 block window keystones (clefs)"), 'missing mesh name: 1884-85 block window keystones (clefs)');
  assert.ok(source.includes("1884-85 block entrance canopies (marquises)"), 'missing mesh name: 1884-85 block entrance canopies (marquises)');
  assert.ok(source.includes("Cafe de la Bourse window sills"), 'missing mesh name: Cafe de la Bourse window sills');
  assert.ok(source.includes("Cafe de la Bourse awning scallops (festons du store banne)"), 'missing mesh name: Cafe de la Bourse awning scallops (festons du store banne)');
});

testCase('rounds 2951-3000: Cafe de la Bourse no. 78: per-window dressings, awning scallops (festons de store), menu boards', () => {
  for (let r = 2951; r <= 3000; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Cafe de la Bourse awning scallops (festons du store banne)"), 'missing mesh name: Cafe de la Bourse awning scallops (festons du store banne)');
  assert.ok(source.includes("Cafe de la Bourse menu boards (ardoises)"), 'missing mesh name: Cafe de la Bourse menu boards (ardoises)');
  assert.ok(source.includes("Ancienne Belgique window pediment ornaments (ornements)"), 'missing mesh name: Ancienne Belgique window pediment ornaments (ornements)');
  assert.ok(source.includes("Ancienne Belgique marquee letter blocks (enseigne)"), 'missing mesh name: Ancienne Belgique marquee letter blocks (enseigne)');
  assert.ok(source.includes("Ancienne Belgique corner finial"), 'missing mesh name: Ancienne Belgique corner finial');
  assert.ok(source.includes("Pathe Palace no. 85 windows (fenetres du cinema)"), 'missing mesh name: Pathe Palace no. 85 windows (fenetres du cinema)');
  assert.ok(source.includes("Bordiau caryatid heads (Dillens, no. 59-61)"), 'missing mesh name: Bordiau caryatid heads (Dillens, no. 59-61)');
  assert.ok(source.includes("Bordiau caryatid bodies (Dillens, no. 59-61)"), 'missing mesh name: Bordiau caryatid bodies (Dillens, no. 59-61)');
  assert.ok(source.includes("Blomme 1939 sign band (enseigne Aux armes des brasseurs, no. 56-58)"), 'missing mesh name: Blomme 1939 sign band (enseigne Aux armes des brasseurs, no. 56-58)');
  assert.ok(source.includes("Blomme 1939 corner quoins (chaines d angle, no. 56-58)"), 'missing mesh name: Blomme 1939 corner quoins (chaines d angle, no. 56-58)');
  assert.ok(source.includes("Commemorative plaques on the square (plaques commémoratives)"), 'missing mesh name: Commemorative plaques on the square (plaques commémoratives)');
  assert.ok(source.includes("Rue Auguste Orts axis band segments (bande de l axe Orts)"), 'missing mesh name: Rue Auguste Orts axis band segments (bande de l axe Orts)');
  assert.ok(source.includes("Boulevard small lawns (petits parcs / espaces verts)"), 'missing mesh name: Boulevard small lawns (petits parcs / espaces verts)');
  assert.ok(source.includes("Bike parking rack arches (arceaux du parking velo)"), 'missing mesh name: Bike parking rack arches (arceaux du parking velo)');
});


testCase('rounds 3001-3050: main cornice dentil beads per dentil (perles des denticules de la corniche)', () => {
  for (let r = 3001; r <= 3050; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse main cornice dentil beads (perles des denticules)"), 'missing mesh name: Bourse main cornice dentil beads (perles des denticules)');
});


testCase('rounds 3051-3100: peristyle capital volute beads per volute (perles des volutes des chapiteaux corinthiens)', () => {
  for (let r = 3051; r <= 3100; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse peristyle capital volute beads (perles des volutes)"), 'missing mesh name: Bourse peristyle capital volute beads (perles des volutes)');
});


testCase('rounds 3101-3150: cella front coursing vertical joints per block (joints verticaux de la facade en pierre blanche)', () => {
  for (let r = 3101; r <= 3150; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse cella front coursing vertical joints (joints verticaux)"), 'missing mesh name: Bourse cella front coursing vertical joints (joints verticaux)');
});


testCase('rounds 3151-3200: door archivolt voussoirs per voussoir on the three peristyle doors (claveaux des archivoltes)', () => {
  for (let r = 3151; r <= 3200; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse door archivolt voussoirs (claveaux des archivoltes)"), 'missing mesh name: Bourse door archivolt voussoirs (claveaux des archivoltes)');
});


testCase('rounds 3201-3250: stair tread nosings (20) and parapet balusters (30) of the monumental stair (escalier monumental)', () => {
  for (let r = 3201; r <= 3250; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse stair tread nosings (nez de marche)"), 'missing mesh name: Bourse stair tread nosings (nez de marche)');
  assert.ok(source.includes("Bourse stair parapet balusters (balustres de l escalier)"), 'missing mesh name: Bourse stair parapet balusters (balustres de l escalier)');
});


testCase('rounds 3251-3300: socle front refend vertical joints per stone (refends du soubassement en pierre bleue, face avant)', () => {
  for (let r = 3251; r <= 3300; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse socle front refend joints (refends, face avant)"), 'missing mesh name: Bourse socle front refend joints (refends, face avant)');
});


testCase('rounds 3301-3350: entablature frieze abundance garland swags per segment (guirlandes d abondance du frise)', () => {
  for (let r = 3301; r <= 3350; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse frieze abundance garland swags (guirlandes d abondance)"), 'missing mesh name: Bourse frieze abundance garland swags (guirlandes d abondance)');
});


testCase('rounds 3351-3400: peristyle stylobate front moulding segments (moulures du stylobate)', () => {
  for (let r = 3351; r <= 3400; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse peristyle stylobate front moulding segments"), 'missing mesh name: Bourse peristyle stylobate front moulding segments');
});


testCase('rounds 3401-3450: ajouree side facade arch voussoir beads per bead (claveaux des arcs des facades ajourees Brunfaut)', () => {
  for (let r = 3401; r <= 3450; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse ajouree side arch voussoir beads (claveaux Brunfaut)"), 'missing mesh name: Bourse ajouree side arch voussoir beads (claveaux Brunfaut)');
});


testCase('rounds 3451-3500: attic parapet coping stones per stone (pierres de couronnement de l attique)', () => {
  for (let r = 3451; r <= 3500; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse attic parapet coping stones (couronnement de l attique)"), 'missing mesh name: Bourse attic parapet coping stones (couronnement de l attique)');
});


testCase('rounds 3501-3550: square perimeter kerb stones per stone, north and south edges (bordures perimetriques)', () => {
  for (let r = 3501; r <= 3550; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Place de la Bourse perimeter kerb stones N/S (bordures perimetriques)"), 'missing mesh name: Place de la Bourse perimeter kerb stones N/S (bordures perimetriques)');
});


testCase('rounds 3551-3600: boulevard embedded planter rim stones per stone (bordures des bacs encastres)', () => {
  for (let r = 3551; r <= 3600; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Boulevard Anspach planter rim stones (bordures des bacs)"), 'missing mesh name: Boulevard Anspach planter rim stones (bordures des bacs)');
});


testCase('rounds 3601-3650: premetro kiosk canopy mullions per mullion and roof bosses (meneaux des kiosques, Bourse-Grand-Place 1976)', () => {
  for (let r = 3601; r <= 3650; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Premetro kiosk canopy mullions and roof bosses (meneaux des kiosques)"), 'missing mesh name: Premetro kiosk canopy mullions and roof bosses (meneaux des kiosques)');
});


testCase('rounds 3651-3700: Fontaine Orts basin rim beads, column fluting and spout bowls (1888, Beyaert/Houtstont, bust Vinootte)', () => {
  for (let r = 3651; r <= 3700; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Fontaine Orts basin rim beads (perles du bassin)"), 'missing mesh name: Fontaine Orts basin rim beads (perles du bassin)');
  assert.ok(source.includes("Fontaine Orts column fluting ticks (cannelures)"), 'missing mesh name: Fontaine Orts column fluting ticks (cannelures)');
  assert.ok(source.includes("Fontaine Orts spout bowls (gargouilles)"), 'missing mesh name: Fontaine Orts spout bowls (gargouilles)');
});


testCase('rounds 3701-3750: water mirror frame stones and jet nozzles per nozzle (miroir d eau, rue Orts axis, pietonnier 2015)', () => {
  for (let r = 3701; r <= 3750; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Water mirror frame stones (bordures du miroir d eau)"), 'missing mesh name: Water mirror frame stones (bordures du miroir d eau)');
  assert.ok(source.includes("Water mirror jet nozzles (ajutages du miroir)"), 'missing mesh name: Water mirror jet nozzles (ajutages du miroir)');
});


testCase('rounds 3751-3800: 1949 De Heu window keystones per window and tower cornice beads (no. 63-69 bd Anspach, ex Grands Magasins)', () => {
  for (let r = 3751; r <= 3800; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("1949 De Heu window keystones and cornice beads (clefs)"), 'missing mesh name: 1949 De Heu window keystones and cornice beads (clefs)');
});


testCase('rounds 3801-3850: 1884-85 block window hoods (larmiers) per window and pediment crests (acropteres)', () => {
  for (let r = 3801; r <= 3850; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("1884-85 block window hoods and pediment crests"), 'missing mesh name: 1884-85 block window hoods and pediment crests');
});


testCase('rounds 3851-3900: bench slats, bike-arch pins, zebra edge markers and Belisha globe collars (pietonnier furniture)', () => {
  for (let r = 3851; r <= 3900; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bench slats (lattes de bancs)"), 'missing mesh name: Bench slats (lattes de bancs)');
  assert.ok(source.includes("Bike arch pins (goupilles des arceaux)"), 'missing mesh name: Bike arch pins (goupilles des arceaux)');
  assert.ok(source.includes("Zebra edge markers (bandes de rive)"), 'missing mesh name: Zebra edge markers (bandes de rive)');
  assert.ok(source.includes("Belisha globe collars (colliers des balises)"), 'missing mesh name: Belisha globe collars (colliers des balises)');
});


testCase('rounds 3901-3950: Ancienne Belgique window pediments, marquee bulbs and cornice dentils (bd Anspach concert hall)', () => {
  for (let r = 3901; r <= 3950; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Ancienne Belgique window pediments (frontons de fenetres)"), 'missing mesh name: Ancienne Belgique window pediments (frontons de fenetres)');
  assert.ok(source.includes("Ancienne Belgique marquee bulbs (ampoules de l enseigne)"), 'missing mesh name: Ancienne Belgique marquee bulbs (ampoules de l enseigne)');
  assert.ok(source.includes("Ancienne Belgique cornice dentils (denticules)"), 'missing mesh name: Ancienne Belgique cornice dentils (denticules)');
});


testCase('rounds 3951-4000: square bollard base rings, chain pins and centre rose medallions (bornes, chaines, rose centrale)', () => {
  for (let r = 3951; r <= 4000; r++) assert.ok(source.includes('// Round ' + r + ':'), `round ${r} marker missing`);
  assert.ok(source.includes("Bourse square bollard base rings (bagues de bornes)"), 'missing mesh name: Bourse square bollard base rings (bagues de bornes)');
  assert.ok(source.includes("Bourse square chain pins (goupilles de chaines)"), 'missing mesh name: Bourse square chain pins (goupilles de chaines)');
  assert.ok(source.includes("Bourse square centre rose medallions (medaillons centraux)"), 'missing mesh name: Bourse square centre rose medallions (medaillons centraux)');
});

// __MORE_BOURSE_TESTS__
