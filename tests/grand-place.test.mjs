import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const source = readFileSync(new URL('../js/brussels-landmarks.js', import.meta.url), 'utf8');
const start = source.indexOf('function guildHouse');
const end = source.indexOf("addLandmark('grandPlace'", start);
assert.ok(start >= 0 && end > start, 'Grand-Place builders must exist');
const square = source.slice(start, end);

test('the square is the real entirely paved, completely open Grand-Place', () => {
  assert.ok(source.includes('box(plaza, 110, 0.45, 72, 0, -0.225, 0'));
  assert.ok(source.includes('Grand-Place pedestrian square'));
  assert.ok(source.includes('Grand-Place cobblestone courses'));
  assert.ok(source.includes('dummy.position.set(x, -0.06, z)'));
  assert.ok(source.includes('110 x 68 metres and is paved edge-to-edge'));
  assert.ok(source.includes('for (let row = 0; row < 15; row++)'));
  assert.ok(source.includes('for (let col = 0; col < 16; col++)'));
  assert.ok(source.includes('Grand-Place entrance sett strips (passerelles)'));
  assert.ok(source.includes('Grand-Place street cobble stubs'));
  assert.ok(source.includes('new THREE.InstancedMesh(stripGeo, materials.pavingB, 7 * 15 * 3)'));
  assert.ok(source.includes('streetCobbles.count = sc'));
  assert.ok(source.includes('Grand-Place blue-stone sett border'));
  assert.ok(source.includes('new THREE.BoxGeometry(0.9, 0.08, 0.9), materials.pavingEdge, 420)'));
  assert.ok(source.includes('border.count = bd'));
  assert.ok(source.includes('Grand-Place entrance bollards'));
  assert.equal((source.match(/\[-55, -30, 1, 0\]|\[17, 36, 0, -1\]|\[55, 30, -1, 0\]|\[17, -36, 0, 1\]/g) || []).length, 4, 'entrance strips at the street mouths');
  assert.ok(!source.includes('Historic square lantern'), 'the real square carries no corner lanterns');
  assert.ok(!source.includes('0.32, 0.42, 0.9'), 'the real square carries no bollards');
});

test('the Town Hall tower rises from the ground-level portal to the real 96 m', () => {
  assert.ok(square.includes('Brussels Town Hall (Hôtel de Ville)'));
  assert.ok(square.includes('Town Hall 96 m asymmetrical Gothic tower'));
  assert.ok(square.includes('tower.position.set(towerX, 0, -depth / 2 + 4.5)'));
  assert.ok(square.includes('Town Hall 96 m tower square shaft'));
  assert.ok(square.includes('Town Hall main portal recess'));
  assert.ok(square.includes('Openwork spire stone rib'), 'the spire is openwork ribs, not a solid cone');
  assert.ok(!square.includes('ConeGeometry(3.8, 15.2, 8)'), 'no solid spire cone');
  assert.ok(square.includes('Spire gilded ring armature'));
  assert.ok(square.includes('Gilded Saint Michael figure'));
  assert.ok(square.includes('Saint Michael dragon'));
});

test('the Town Hall roof ridge is dressed with gilded cresting', () => {
  assert.ok(square.includes("'Town Hall gilded roof cresting'"));
  assert.ok(square.includes('const crestCount = Math.floor(width / 1.5)'));
  assert.ok(square.includes('new THREE.ConeGeometry(0.16, 0.6, 6), materials.gold, crestCount)'));
  assert.ok(square.includes('crests.count = crestCount'));
});

test('the Town Hall eave is surmounted by a crenellated openwork parapet', () => {
  assert.ok(square.includes("'Town Hall crenellated openwork parapet'"));
  assert.ok(square.includes('const merlonCount = Math.floor(width / 1.2)'));
  assert.ok(square.includes('merlons.count = merlonCount'));
});

test('the Town Hall arcade pillars carry knight and squire statues of the Noble Houses', () => {
  assert.ok(square.includes("'Arcade pillar knight statues (Noble Houses)'"));
  assert.ok(square.includes('new THREE.BoxGeometry(0.22, 0.95, 0.12), materials.gold, arcBays * 2)'));
  assert.ok(square.includes('knightStatues.count = kn'));
});

test('the Town Hall carries gargoyles on the buttresses and eight per turret level', () => {
  assert.ok(square.includes('Town Hall facade gargoyles'));
  assert.ok(square.includes('Tower turret gargoyles'));
  assert.ok(square.includes('for (let i = 0; i < 8; i++)'));
});

test('the Town Hall is two genuinely asymmetrical wings with prophets above the portal', () => {
  assert.ok(square.includes('Town Hall east wing (1401-1421)'));
  assert.ok(square.includes('Town Hall west wing (1444+)'));
  assert.ok(square.includes('const towerX = -8.5'));
  assert.ok(square.includes('Portal prophet niche'));
  assert.ok(square.includes('Portal prophet gilded figure'));
});

test('the Town Hall ogival portal has a double archivolt, five-statuette tympanum, jamb knights and corbels', () => {
  assert.ok(square.includes('Portal tympanum panel'));
  assert.ok(square.includes('Portal tympanum saint statues'));
  assert.ok(square.includes('new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 1.15, 0.14), materials.gold, 5)'));
  assert.ok(square.includes('tympanumSaints.count = saintIndex'));
  assert.ok(square.includes('Portal historiated corbels'));
  assert.ok(square.includes('Portal outer archivolt rib'));
  assert.ok(square.includes('Portal jamb knight niche'));
  assert.ok(square.includes('Portal jamb knight statue'));
});

test('the Town Hall upper-storey lancets carry twin-light tracery, oculi and keystones', () => {
  assert.ok(square.includes('Lancet mullion (twin-light tracery)'));
  assert.ok(square.includes('Lancet pair oculus (quatrefoil tracery)'));
  assert.ok(square.includes('Lancet keystone'));
  assert.ok(square.includes('new THREE.CylinderGeometry(0.34, 0.34, 0.16, 12).rotateX(Math.PI / 2)'));
  assert.ok(square.includes('lancetMullions.count = lancetOculi.count = lancetKeystones.count = traceryIndex'));
});

test('the tower lantern is openwork, with corner turrets and flying buttresses', () => {
  assert.ok(square.includes('Openwork octagonal lantern base'));
  assert.ok(square.includes('Open belfry slender pier'));
  assert.ok(square.includes('Belfry pointed arch rib'));
  assert.ok(square.includes('Tower gallery above the roofline'));
  assert.ok(square.includes('Lantern corner turret'));
  assert.ok(square.includes('Flying buttress'));
});

test('the spire apex carries a gilded orb and St Michael his raised sword', () => {
  assert.ok(square.includes("'Spire gilded orb finial'"));
  assert.ok(square.includes('new THREE.SphereGeometry(0.5, 12, 10), materials.gold, 0, 96.15, 0'));
  assert.ok(square.includes("'Saint Michael raised sword'"));
  assert.ok(square.includes("'Saint Michael dragon'"));
});

test('the Town Hall portal has wooden door leaves, transom bar and kick plate', () => {
  assert.ok(square.includes("'Portal door leaves'"));
  assert.ok(square.includes("'Portal door transom bar'"));
  assert.ok(square.includes("'Portal door kick plate'"));
});

test('the Town Hall portal has stone entrance steps onto the square', () => {
  assert.equal((square.match(/'Portal entrance step'/g) || []).length, 1);
  assert.ok(square.includes("box(tower, 5.4 - i * 0.8, 0.22, 0.7, 0, 0.11 + i * 0.22, towerW / 2 + 0.55 + i * 0.55, darkStone, 'Portal entrance step')"));
});

test('the Town Hall base lancets sit under trefoil tympana', () => {
  assert.ok(square.includes("'Tower lancet trefoil tympana'"));
  assert.ok(square.includes('trefoils.count = tr'));
  assert.ok(square.includes('new THREE.CylinderGeometry(0.32, 0.32, 0.14, 12).rotateX(Math.PI / 2), trim, 12)'));
});

test('a balustraded balcony connects the Town Hall wings; statues have canopy hoods', () => {
  assert.ok(square.includes("'Wing-connecting balcony'"));
  assert.ok(square.includes("'Wing-connecting balcony balusters'"));
  assert.ok(square.includes('wingBalusters.count = wb'));
  assert.ok(square.includes("'Arcade statue canopy hoods'"));
  assert.ok(square.includes('canopies.count = cn'));
});

test('Town Hall arcade arches carry voussoirs; wing cornices stand on modillions', () => {
  assert.ok(square.includes("'Arcade arch voussoirs'"));
  assert.ok(square.includes('voussoirs.count = vi'));
  assert.ok(square.includes("'Town Hall wing cornice modillions'"));
  assert.ok(square.includes('wingMods.count = wm'));
});

test('the Town Hall tower shaft is chained with corner quoins', () => {
  assert.ok(square.includes("'Town Hall tower corner quoins'"));
  assert.ok(square.includes('towerQuoins.count = tq'));
  assert.ok(square.includes('new THREE.BoxGeometry(0.42, 0.9, 0.42), trim, tqRows * 4)'));
});

test('the Town Hall buttresses are pinnacled with spires and gilded finials', () => {
  assert.ok(square.includes("'Facade pinnacle spire'"));
  assert.ok(square.includes("'Facade pinnacle gilded finial'"));
  assert.ok(square.includes('new THREE.ConeGeometry(0.34, 1.9, 8), trim, bays / 2 + 1)'));
  assert.ok(square.includes('pinnacleSpires.count = pinnacleFinials.count = pin'));
});

test('the Town Hall corner turret spires end in gilded finials', () => {
  assert.ok(square.includes("'Facade corner turret gilded finial'"));
  assert.ok(square.includes('new THREE.SphereGeometry(0.24, 8, 6), materials.gold, 0, height + 14.3, 0'));
});

test('the Town Hall facade carries the real statue niches and wing-terminating corner turrets', () => {
  assert.ok(square.includes('Town Hall facade statue niches'));
  assert.ok(square.includes('Town Hall gilded facade statues'));
  assert.ok(square.includes('Facade corner turret'));
  assert.ok(square.includes('Gothic facade buttress'));
});

test('the King’s House galleries carry arch keystones and oculi', () => {
  assert.ok(square.includes('gallery arch keystones'));
  assert.ok(square.includes('gallery oculi'));
  assert.ok(square.includes('new THREE.CylinderGeometry(0.3, 0.3, 0.14, 12).rotateX(Math.PI / 2), trim, bays)'));
  assert.ok(square.includes('khKeystones.count = khK'));
  assert.ok(square.includes('khOculi.count = bays'));
});

test("the King's House matches Jamaer's measured Broodhuis: 30.78 m facade, 20.21 m high, 38.49 m tower", () => {
  assert.ok(square.includes('King’s House (Maison du Roi / Broodhuis)'));
  assert.ok(square.includes('const width = 31, height = 20.5, depth = 13'));
  assert.ok(square.includes('King’s House ground gallery arch'));
  assert.ok(square.includes('First gallery balustrade'));
  assert.ok(square.includes('King’s House central stepped gable'));
  assert.ok(square.includes('King’s House central tower square shaft'));
  assert.ok(square.includes('King’s House central tower octagonal top'));
  assert.ok(square.includes('King’s House tower domed slate spire'));
  assert.ok(square.includes('King’s House standard-bearer statue'));
  assert.ok(square.includes('King’s House Charles V statue'));
  assert.ok(square.includes('King’s House Virgin Mary statue'));
  assert.ok(square.includes('King’s House saint statue'));
});

test('guild-house cornices stand on a row of stone corbels (modillions)', () => {
  assert.ok(square.includes(" corbelled cornice modillions'"));
  assert.ok(square.includes('const modillionCount = Math.max(4, Math.round(width / 1.2))'));
  assert.ok(square.includes('modillions.count = modillionCount'));
  assert.ok(square.includes("box(root, width + 0.8, 0.65, depth + 0.4, 0, height - 0.35, -depth / 2, materials.gold, name + ' cornice')"));
});

test('guild-house cornices have dentils and plinths have rustication grooves', () => {
  assert.ok(square.includes(" cornice dentils'"));
  assert.ok(square.includes('dentils.count = dentilCount'));
  assert.ok(square.includes(" plinth rustication grooves'"));
  assert.ok(square.includes('rustication.count = 2'));
});

test('guild-house corners are chained with rusticated quoins', () => {
  assert.ok(square.includes(" corner quoins'"));
  assert.ok(square.includes('const quoinRows = Math.max(3, Math.floor((height - 2.2) / 0.85))'));
  assert.ok(square.includes('quoins.count = q'));
  assert.ok(square.includes('new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.78, 0.3), materials.warmStone, quoinRows * 2)'));
});

test('guild-house gables are flanked by pots à feu (stone vase + flame)', () => {
  assert.ok(square.includes(" gable fire pot vase'"));
  assert.ok(square.includes(" gable fire pot flame'"));
  assert.ok(square.includes('new THREE.ConeGeometry(0.17, 0.5, 8), materials.gold, 2)'));
  assert.ok(square.includes('potVases.count = potFlames.count = 2'));
});

test('Sainte-Barbe has her niche statue; every house roof has chimneys with pots', () => {
  assert.ok(square.includes('style: \'stepped\', saintStatue: true }'));
  assert.ok(square.includes(" St Barbara niche'"));
  assert.ok(square.includes(" St Barbara statue'"));
  assert.ok(square.includes(" roof chimneys'"));
  assert.ok(square.includes('chimneys.count = ch'));
  assert.ok(square.includes('chimneyPots.count = ch * 2'));
});

test('paving has banded rows + facade kerbs; houses have downpipes and awning side flaps', () => {
  assert.ok(source.includes("'Grand-Place cobblestone courses C (banded rows)'"));
  assert.ok(source.includes('cobblesC.count = c'));
  assert.ok(source.includes('if (row % 5 === 4) cobblesC.setMatrixAt(c++, dummy.matrix);'));
  assert.ok(source.includes('`Grand-Place ${n} facade kerb`'), 'kerb template in the four-side loop');
  assert.equal((source.match(/\[(110, 0\.5, 0, 35\.6|110, 0\.5, 0, -35\.6|0\.5, 71, -54\.6|0\.5, 71, 54\.6)/g) || []).length, 4, 'kerb on all four sides');
  assert.ok(square.includes(" rainwater downpipes'"));
  assert.ok(square.includes('downpipes.count = 2'));
  assert.ok(square.includes(" awning side flaps'"));
  assert.ok(square.includes('sideFlaps.count = 2'));
});

test('guild houses carry the real names on the real sides, with Baroque detailing', () => {
  for (const name of ['Le Roy d’Espagne', 'La Brouette', 'Le Sac', 'La Louve', 'Le Cornet', 'Le Renard',
    'Le Heaume', 'Le Paon', 'Sainte-Barbe', 'Le Cerf', 'L’Ange', 'La Chaloupe d’Or',
    'L’Étoile', 'Le Cygne', 'L’Arbre d’Or', 'La Rose', 'Le Mont Thabor']) {
    assert.ok(square.includes(`Guild House – ${name}`), `missing guild house ${name}`);
  }
  assert.ok(square.includes(' pilasters'));
  assert.ok(square.includes(' balustrade parapet'));
  assert.ok(square.includes(' statue niches'));
  assert.ok(square.includes(' gilded statues'));
});

test('guild-house windows are divided by stone cross-mullions (croisées)', () => {
  assert.ok(square.includes(" window stone cross-mullions'"));
  assert.ok(square.includes('new THREE.BoxGeometry(0.09, 1.45, 0.06), croisillonMat, bays * floors)'));
  assert.ok(square.includes('new THREE.BoxGeometry(1.05, 0.09, 0.06), croisillonMat, bays * floors)'));
  assert.ok(square.includes('mullionV.setMatrixAt(index, dummy.matrix)'));
  assert.ok(square.includes('root.add(windows, frames, mullionV, mullionH)'));
});

test('every guild house has an arched door leaf with a gilded fanlight in its centre bay', () => {
  assert.ok(square.includes(" arched door leaf'"));
  assert.ok(square.includes(" door fanlight'"));
  assert.ok(square.includes('box(root, 0.95, 2.5, 0.12, 0, 1.55, 0.42, materials.dark, name +'));
  assert.ok(square.includes('fanlight.rotation.x = Math.PI / 2'));
});

test('guild-house windows have folded-back shutters and storeys are split by string courses', () => {
  assert.ok(square.includes(" window shutters'"));
  assert.ok(square.includes('shutters.count = index * 2'));
  assert.ok(square.includes(" inter-floor string courses'"));
  assert.ok(square.includes('stringCourses.count = sc'));
});

test('guild houses carry rebuild-date cartouches, door pediments and gable attic windows', () => {
  assert.ok(square.includes(" rebuild date cartouche'"));
  assert.ok(square.includes(" rebuild date cartouche rim'"));
  assert.ok(square.includes(" door surround pediment'"));
  assert.ok(square.includes(" gable attic windows'"));
  assert.ok(square.includes('atticWindows.count = 2'));
});

test('guild houses have the real arcaded ground floors and gilded gable emblems', () => {
  assert.ok(square.includes(' ground-floor arcade'));
  assert.ok(square.includes(' arcade lintel'));
  assert.ok(square.includes(' arcade string course'));
  assert.ok(square.includes("style === 'scroll'"));
  assert.ok(square.includes('shape.bezierCurveTo(-width / 2, 3.2'));
  assert.ok(square.includes(' gilded gable emblem'));
  assert.ok(square.includes('emblem: true'), 'La Louve, Le Cornet, Le Roy d’Espagne and others carry emblems');
  // window storeys start above the arcade
  assert.ok(square.includes('for (let floor = 1; floor <= floors; floor++)'));
  assert.ok(square.includes('const wy = 4.4 + (floor - 1)'));
  // gable oculus and window pediments
  assert.ok(square.includes(' gable oculus'));
  assert.ok(square.includes(' window pediments'));
});

test('Le Paon wears the characteristic 18th-century neck gable (halsgevel)', () => {
  assert.ok(square.includes("style === 'neck'"));
  assert.ok(square.includes('shape.quadraticCurveTo(-w2, 3.2, -w2 + 1.8, 3.2)'));
  assert.ok(square.includes("Le Paon', x: -38, width: 12, height: 22, floors: 3, style: 'neck', stone: materials.paleStone, emblem: 'peacock' }"));
});

test('guild-house rooflines stay varied and instanced', () => {
  assert.ok(source.includes("style === 'stepped'"));
  assert.ok(source.includes("style === 'bell'"));
  assert.ok(source.includes("style === 'scroll'"));
  assert.ok(source.includes("style = 'gable'"));
  assert.ok(source.includes('else {\n      shape.moveTo(-width / 2, 0)'));
  assert.ok(source.includes('new THREE.InstancedMesh'));
  assert.ok(source.includes('gilded window surrounds'));
});

test('café awnings carry a hanging canvas valance', () => {
  assert.ok(square.includes(" awning valance'"));
  assert.ok(square.includes('valances.count = bays'));
  assert.ok(square.includes('arcDummy.position.set(wx, 2.85, 1.45)'));
});

test('terrace houses set out tables, chairs and parasols on the square', () => {
  for (const part of [' terrace table top', ' terrace table leg', ' terrace chair', ' terrace parasol pole', ' terrace parasol canopy']) {
    assert.ok(square.includes(part + "'"), `missing${part}`);
  }
  assert.ok(square.includes('chairs.count = t * 2'));
  assert.ok(square.includes('new THREE.ConeGeometry(0.95, 0.55, 8), materials.canvas, bays)'));
  assert.ok(square.includes('arcDummy.position.set(wx, 0.775, 2.4)'));
});

test('café awnings over the ground-floor arcades of the brasserie houses', () => {
  assert.ok(source.includes('canvas: new THREE.MeshStandardMaterial'));
  assert.ok(square.includes("café awnings"));
  assert.ok(square.includes('terrace = false'));
  assert.equal((square.match(/terrace: true\s*[,}]/g) || []).length, 6, 'six houses carry terraces');
});

test('Le Cygne carries the sculptured swan above the doorway', () => {
  assert.ok(square.includes("emblem: true, terrace: true, swan: true }"));
  assert.ok(square.includes(" sculptured swan body'"));
  assert.ok(square.includes(" swan neck'"));
  assert.ok(square.includes(" swan head'"));
});

test('the east frontage is the Maison des Ducs de Brabant: duke busts + Abundance', () => {
  assert.equal((square.match(/dukeBusts: true/g) || []).length, 3, 'all three east houses carry duke busts');
  assert.ok(square.includes(" Dukes of Brabant busts'"));
  assert.ok(square.includes(" duke bust discs'"));
  assert.ok(square.includes('bustDiscs.count = bustHeads.count = 19'));
  assert.ok(square.includes('abundance: true }'));
  assert.ok(square.includes(" Abundance allegory'"));
});

test('L’Arbre d’Or roof carries the gilded equestrian statue of Charles of Lorraine', () => {
  assert.ok(square.includes("L’Arbre d’Or', x: -18, width: 15, height: 22, style: 'stepped', stone: materials.ochre, terrace: true, equestrian: true, dukeBusts: true, emblem: 'barley' }"));
  assert.ok(square.includes(" equestrian horse body'"));
  assert.ok(square.includes(" Charles of Lorraine rider'"));
  assert.ok(square.includes(" Charles of Lorraine rider head'"));
});

test('Le Cornet carries the gilded horn and anchor of the boatmen', () => {
  assert.ok(square.includes("emblem: 'horse', cornet: true }"));
  assert.ok(square.includes(" gilded horn'"));
  assert.ok(square.includes(" anchor shank'"));
  assert.ok(square.includes(" anchor stock'"));
  assert.ok(square.includes(" anchor arms'"));
  assert.ok(square.includes('new THREE.ConeGeometry(0.22, 0.8, 8), materials.gold'));
});

test('La Louve carries the Romulus-and-Remus she-wolf relief and the Apollo pediment', () => {
  assert.ok(square.includes('emblem: true, terrace: true, louve: true }'));
  assert.ok(square.includes(" Romulus and Remus relief panel'"));
  assert.ok(square.includes(" Romulus relief figure'"));
  assert.ok(square.includes(" Remus relief figure'"));
  assert.ok(square.includes(" she-wolf relief body'"));
  assert.ok(square.includes(" Apollo pediment'"));
  assert.ok(square.includes('materials.bronze'));
});

test('La Brouette carries St Giles in the gable niche, the wheelbarrow and Anno 1697 cartouches', () => {
  assert.ok(square.includes("La Brouette', x: 13.5, width: 8.5, height: 20, style: 'stepped', stone: materials.plaster, brouette: true, pilasters: true }"));
  assert.ok(square.includes(" St Giles arched niche'"));
  assert.ok(square.includes(" St Giles statue'"));
  assert.ok(square.includes(" gilded wheelbarrow'"));
  assert.equal((square.match(/ Anno 1697 cartouche'/g) || []).length, 2, 'two Anno 1697 cartouches');
});

test('Le Sac carries the carpenter tool cartouches and the globe-compass finial', () => {
  assert.ok(square.includes("Le Sac', x: 4, width: 8.5, height: 22, style: 'gable', stone: materials.warmStone, guildTools: true, garlands: true }"));
  assert.ok(square.includes(" globe finial'"));
  assert.ok(square.includes(" compass needle N-S'"));
  assert.ok(square.includes(" carpenter tool cartouches'"));
  assert.ok(square.includes('toolCartouches.count = 3'));
});

test('Le Renard carries Justice with the four continents, St Nicholas and the fox sign', () => {
  assert.ok(square.includes("Le Renard', x: -24.5, width: 8.5, height: 20, style: 'gable', stone: materials.warmStone, continents: true, caryatids: true }"));
  assert.ok(square.includes(" Justice and four continents statues'"));
  assert.ok(square.includes('continentStatues.count = 5'));
  assert.ok(square.includes(" St Nicholas gable statue body'"));
  assert.ok(square.includes(" fox sign body'"));
});

test('Le Roy d’Espagne carries Roman emperor medallions and the St Aubert bust', () => {
  assert.ok(square.includes('emblem: \'vane\', balustradeStatues: true, terrace: true, medallions: true, pilasters: true }'));
  assert.ok(square.includes(" Roman emperor medallions'"));
  assert.ok(square.includes('new THREE.CylinderGeometry(0.55, 0.55, 0.12, 20).rotateX(Math.PI / 2), materials.gold, 4)'));
  assert.ok(square.includes(" St Aubert bust'"));
  assert.ok(square.includes('medallions.count = 4'));
});

test('the named houses wear their real gable emblems', () => {
  const expected = [
    ['L’Étoile', "emblem: 'star'"],
    ['Le Heaume', "emblem: 'helmet'"],
    ['Le Paon', "emblem: 'peacock'"],
    ['Le Cerf', "emblem: 'stag'"],
    ['L’Ange', "emblem: 'angel'"],
    ['La Chaloupe d’Or', "emblem: 'boat'"],
    ['L’Arbre d’Or', "emblem: 'barley'"],
    ['La Rose', "emblem: 'rose'"],
    ['Le Mont Thabor', "emblem: 'flags'"]
  ];
  for (const [house, emblem] of expected) {
    assert.ok(square.includes(`${house}', `) && square.includes(emblem), `${house} missing ${emblem}`);
    const line = square.split('\n').find(l => l.includes(house) && l.includes('guildHouse'));
    assert.ok(line && line.includes(emblem), `${house} spec line lacks ${emblem}`);
  }
});

test('gable emblem kinds exist for the named houses: helmet, peacock, stag, angel, boat, star, rose, flags, barley', () => {
  for (const kind of ['helmet', 'peacock', 'stag', 'angel', 'boat', 'star', 'rose', 'flags', 'barley']) {
    assert.ok(square.includes(`kind === '${kind}'`), `missing emblem kind ${kind}`);
  }
  assert.ok(square.includes(" gilded helmet emblem'"));
  assert.ok(square.includes(" peacock tail fan'"));
  assert.ok(square.includes(" stag antler'"));
  assert.ok(square.includes(" angel wing'"));
  assert.ok(square.includes(" gilded chaloupe hull'"));
  assert.ok(square.includes(" gilded star emblem'"));
  assert.ok(square.includes(" gilded rose emblem'"));
  assert.ok(square.includes(" gilded flag'"));
  assert.ok(square.includes(" gilded barley sheaf'"));
});

test('signature house emblems: Le Cornet horse, Le Roy d’Espagne cupola-vane and six statues', () => {
  assert.ok(square.includes("emblem: 'horse'"));
  assert.ok(square.includes("emblem: 'vane'"));
  assert.ok(square.includes('balustradeStatues: true'));
  assert.ok(square.includes(' gilded horse body'));
  assert.ok(square.includes(' gilded weather vane'));
  assert.ok(square.includes(' balustrade statue'));
  assert.ok(square.includes("? 'phoenix' : emblem"));
});

test('houses wear their real facade colours: ochre and plaster alongside the stone tones', () => {
  assert.ok(source.includes('ochre: new THREE.MeshStandardMaterial'));
  assert.ok(source.includes('plaster: new THREE.MeshStandardMaterial'));
  assert.ok(square.includes("Le Cornet', x: -15, width: 8.5, height: 21, style: 'scroll', stone: materials.ochre"));
  assert.ok(square.includes("La Louve', x: -5.5, width: 8.5, height: 23, floors: 3, style: 'scroll', stone: materials.ochre"));
  assert.ok(square.includes("La Chaloupe d’Or', x: 46.5, width: 11, height: 24, style: 'bell', stone: materials.euville"));
  assert.ok(square.includes("L’Arbre d’Or', x: -18, width: 15, height: 22, style: 'stepped', stone: materials.ochre"));
  assert.ok(square.includes("Le Roy d’Espagne', x: 23, width: 8.5, height: 24, floors: 4, style: 'bell', stone: materials.plaster"));
  assert.ok(square.includes("Le Cygne', x: -44, width: 12, height: 23, floors: 4, style: 'bell', stone: materials.gobertange"));
});

test('each street mouth carries a traditional blue enamel Brussels street sign', () => {
  assert.ok(source.includes('enamelBlue: new THREE.MeshStandardMaterial({ color: 0x1d4f91'));
  assert.ok(square.includes("'Brussels enamel street signs'"));
  assert.ok(square.includes("'Street sign posts'"));
  assert.ok(square.includes('new THREE.BoxGeometry(1.5, 0.42, 0.06), signGlow, plaques.length)'));
  assert.ok(square.includes('signRims.count = signBoards.count = signPosts.count = sg'));
  assert.ok(square.includes('applyMatrix4(front.matrixWorld)'));
});

test('’t Serclaes plaque on L’Étoile, plaque hoods, manholes and areaway grates in the paving', () => {
  assert.ok(square.includes('Everard ’t Serclaes memorial plaque'));
  assert.ok(square.includes('UNESCO plaque hood – ${street}'), 'a bronze hood over each UNESCO plaque (in the plaque loop)');
  assert.ok(source.includes("'Grand-Place manhole covers'"));
  assert.ok(source.includes('manholes.count = mh'));
  assert.ok(source.includes("'Grand-Place cellar areaway grates'"));
  assert.ok(source.includes('grates.count = gr'));
});

test('the seven real street mouths stay open, each with its bronze UNESCO plaque', () => {
  assert.ok(square.includes('UNESCO entrance plaque – ${street}'));
  for (const street of ['Rue au Beurre', 'Rue de la Tête d’or', 'Rue des Chapeliers', 'Rue Charles Buls', 'Rue de la Colline', 'Rue d’Arenberg', 'Rue Chair et Pain']) {
    assert.ok(square.includes(`'${street}'`), `missing plaque street ${street}`);
  }
  assert.equal((square.match(/\[west,|\[south,|\[east,|\[north,/g) || []).length, 7, 'exactly seven entrance plaques');
  assert.ok(square.includes('materials.bronze'));
  // west frontage leaves gaps at both ends for Rue au Beurre (north) and Rue de la Tête d'or (south)
  assert.ok(square.includes("x: 23, width: 8.5"));
  assert.ok(square.includes("x: -24.5, width: 8.5"));
});

test('the four frontages still face the plaza', () => {
  assert.ok(source.includes('south.rotation.y = Math.PI'));
  assert.ok(source.includes('north.position.set(0, 0, -36)'));
  assert.ok(source.includes('west.rotation.y = Math.PI / 2'));
  assert.ok(source.includes('east.rotation.y = -Math.PI / 2'));
});

test('facades pick up a faint warm floodlight wash at night', () => {
  assert.ok(source.includes('facadeWashMats'));
  assert.ok(source.includes("for (const key of ['limestone', 'paleStone', 'warmStone', 'ochre', 'plaster', 'gobertange', 'euville', 'gold', 'bronze', 'pavingA', 'pavingB', 'blueStone'])"));
  assert.ok(source.includes('m.emissiveIntensity = level * 0.16'));
  assert.ok(source.includes('m.emissive.setHex(0xffd9a0)'));
});

test('windows and arcades glow warm at night (floodlit square)', () => {
  assert.ok(source.includes('nightGlowMats'));
  assert.ok(source.includes('glowGlass'));
  assert.ok(source.includes('m.emissiveIntensity = level * 0.85'));
  assert.ok(source.includes('update(dt, night) { if (typeof night === \'number\') setNight(night); }'));
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.ok(main.includes('landmarks.update(dt, VEHICLE_UNIFORMS.night.value)'));
});

test('the snapshot camera frames the full Town Hall tower from the open square', () => {
  const snapshot = readFileSync(new URL('../snapshot-grand-place.html', import.meta.url), 'utf8');
  assert.match(snapshot, /centre\.y\+Math\.max\(52,size\.y\*\.55\)/);
  assert.match(snapshot, /centre\.z\+Math\.max\(150,size\.z\*2\.4\)/);
});

test('a wide full-square snapshot page frames plaza, facades, ground contact and tower', () => {
  const wide = readFileSync(new URL('../snapshot-grand-place-wide.html', import.meta.url), 'utf8');
  assert.ok(wide.includes('<title>Brussels — Grand-Place full-square wide snapshot</title>'));
  assert.ok(wide.includes('CircleGeometry(700,48)'), 'surrounding pavement ground plane for terrain context');
  assert.ok(wide.includes('new THREE.PerspectiveCamera(62'));
  assert.ok(wide.includes('camera.position.set(centre.x-12,centre.y+32,centre.z+180);'));
  assert.ok(wide.includes('camera.lookAt(centre.x+3,centre.y+24,centre.z-6);'));
  assert.ok(wide.includes('window.__snapshotFraming={x0,y0,x1,y1};'));
  assert.ok(wide.includes("getObjectByName('South frontage')"), 'tower-top framing point from the real south frontage');
  assert.ok(wide.includes('for (const x of [-55,55]) for (const z of [-36,36]) keys.push(new THREE.Vector3(x,0,z));'), 'plaza corners in the framing contract');
  assert.ok(wide.includes('for (const x of [-66,66]) for (const z of [52,-50]) keys.push(new THREE.Vector3(x,0,z));'), 'frontage footprint ground corners in the framing contract');
});

test('every snapshot page publishes readiness and a framing contract for the capture job', () => {
  for (const page of ['snapshot-grand-place.html', 'snapshot-grand-place-wide.html', 'snapshot-royal-palace.html']) {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.ok(html.includes('window.__snapshotReady=true'), `${page} signals readiness`);
    assert.ok(html.includes('window.__snapshotFraming'), `${page} exposes __snapshotFraming`);
  }
});

test('the capture job asserts a non-empty render and target framing, not just a green page', () => {
  const shot = readFileSync(new URL('../tools/shot.py', import.meta.url), 'utf8');
  assert.ok(shot.includes('from PIL import Image'));
  assert.ok(shot.includes('luminance stdev'), 'asserts the PNG is not a blank or flat frame');
  assert.ok(shot.includes('too few distinct colours'));
  assert.ok(shot.includes('min_coverage'), 'asserts the target landmark covers enough of the frame');
  assert.ok(shot.includes('require_full'), 'the wide snapshot asserts the whole square is in frame');
  assert.ok(shot.includes('__snapshotReady'), 'asserts the page finished building the scene');
  const wf = readFileSync(new URL('../.github/workflows/brussels-landmark-snapshots.yml', import.meta.url), 'utf8');
  assert.ok(wf.includes('"snapshot-grand-place-wide.html"'), 'workflow path trigger includes the wide page');
  assert.ok(wf.includes('pip install playwright pillow'), 'Pillow is installed for the render assertions');
  assert.ok(wf.includes('snapshot-grand-place.html artifacts/brussels-grand-place-town-hall.png 12 0.2'));
  assert.ok(wf.includes('snapshot-grand-place-wide.html artifacts/brussels-grand-place-wide.png 12 0.2 full'));
  assert.ok(wf.includes('snapshot-royal-palace.html artifacts/brussels-royal-palace.png 12 0.15'));
  assert.ok(wf.includes('artifacts/brussels-grand-place-wide.png'), 'the wide PNG is uploaded as an artifact');
});

test('the Royal Palace snapshot shows forecourt ground instead of blank sky', () => {
  const palace = readFileSync(new URL('../snapshot-royal-palace.html', import.meta.url), 'utf8');
  assert.ok(palace.includes('CircleGeometry(700,48)'), 'forecourt ground plane');
  assert.match(palace, /new THREE\.PerspectiveCamera\(36/);
  assert.match(palace, /centre\.z-Math\.max\(205,size\.z\*2\.6\)/);
  assert.match(palace, /centre\.z\+18\)/);
});

test('the returned landmark zones also cover each drawn landmark footprint, so generic buildings inside them are skipped', () => {
  assert.ok(source.includes('group.updateMatrixWorld(true)'));
  assert.ok(source.includes('const zones = (GEO.landmarkZones || []).map((z) => ({ id: z.id, pts: z.pts }));'));
  assert.ok(source.includes('const bb = new THREE.Box3().setFromObject(landmarks[id].group).expandByScalar(3);'));
  assert.ok(source.includes('zones.push({ id, pts: [bb.min.x, bb.min.z, bb.max.x, bb.min.z, bb.max.x, bb.max.z, bb.min.x, bb.max.z] });'));
  assert.ok(source.includes('group, colliders, zones, landmarks,'), 'zones (baked + footprint bboxes) are returned for the city builder to skip buildings inside');
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.ok(main.includes('landmarkZones: landmarks.zones'));
});

test('the Pages deploy waits for the github-pages artifact before deploying', () => {
  const wf = readFileSync(new URL('../.github/workflows/deploy-brussels.yml', import.meta.url), 'utf8');
  const wait = wf.indexOf('Wait for the github-pages artifact');
  const deploy = wf.indexOf('actions/deploy-pages@v4');
  assert.ok(wait > 0 && deploy > wait, 'the artifact-visibility wait must run before deploy-pages');
  assert.ok(wf.includes('select(.name == "github-pages"'));
});

test('every workflow that runs tools/shot.py installs Pillow for its render assertions', () => {
  const workflows = readdirSync(new URL('../.github/workflows', import.meta.url)).filter(f => f.endsWith('.yml'));
  const runners = workflows.filter(f => readFileSync(new URL(`../.github/workflows/${f}`, import.meta.url), 'utf8').includes('tools/shot.py http'));
  assert.ok(runners.length >= 2, `expected the deploy and snapshots workflows to run shot.py, got ${runners}`);
  for (const f of runners) {
    const yml = readFileSync(new URL(`../.github/workflows/${f}`, import.meta.url), 'utf8');
    assert.match(yml, /pip install[^\n]*pillow/, `${f} runs tools/shot.py but does not install pillow`);
  }
});

test('Broodhuis: gable oculus with step cresting, gallery voussoirs, niche canopy pinnacles (rounds 69-72)', () => {
  assert.ok(square.includes('King’s House gable oculus'));
  assert.ok(square.includes('King’s House gable oculus rim'));
  assert.ok(square.includes('King’s House gable step cresting'));
  assert.ok(square.includes('khVoussoirs.count = khV'));
  assert.ok(square.includes('bays * 5'));
  assert.ok(square.includes('King’s House gallery arch voussoirs'));
  assert.ok(square.includes('King’s House statue canopy pinnacles'));
  assert.ok(square.includes('khPinnacles.count = khPinBalls.count = khN'));
});

test('Broodhuis: tower clock, central pointed portal with steps, city arms, dormer oculi, ridge cresting (rounds 73-76)', () => {
  assert.ok(square.includes('King’s House tower clock face'));
  assert.ok(square.includes('King’s House clock minute hand'));
  assert.ok(square.includes('King’s House portal door leaves'));
  assert.ok(square.includes('King’s House portal tympanum'));
  assert.ok(square.includes('King’s House portal step'));
  assert.ok(square.includes('King’s House Brussels coat of arms shield'));
  assert.ok(square.includes('King’s House dormer oculi'));
  assert.ok(square.includes('khDormOculi.count = khDormRims.count = 7'));
  assert.ok(square.includes('King’s House roof ridge cresting'));
  assert.ok(square.includes('khRidge.count = 11'));
});

test('Town Hall: belfry louvers + great bell, spire crochets, dragon wings (rounds 77-79)', () => {
  assert.ok(square.includes('Belfry louver slats'));
  assert.ok(square.includes('louvrs'.replace('rs', 'ers.count = lo')));
  assert.ok(square.includes('Belfry great bell'));
  assert.ok(square.includes('Spire rib gilded crochets'));
  assert.ok(square.includes('crochets.count = ck'));
  assert.ok(square.includes('Saint Michael dragon wings'));
  assert.ok(square.includes('dragonWings.count = 2'));
});

test('Town Hall: archivolt prophets, gallery balustrade panels, lantern turret finials (rounds 80-82)', () => {
  assert.ok(square.includes('Archivolt prophet statues'));
  assert.ok(square.includes('archivoltProphets.count = ap'));
  assert.ok(square.includes('Tower gallery balustrade panels'));
  assert.ok(square.includes('galleryBalusters.count = 8'));
  assert.ok(square.includes('Lantern corner turret gilded finials'));
  assert.ok(square.includes('turretFinials.count = 4'));
});

test('Le Renard caryatids + haberdashery reliefs, La Brouette colossal pilasters, Le Sac garlands (rounds 83-86)', () => {
  assert.ok(square.includes('second-floor caryatids'));
  assert.ok(square.includes('caryatids.count = caryatidHeads.count = 3'));
  assert.ok(square.includes('haberdashery bas-relief panels'));
  assert.ok(square.includes('reliefs.count = 4'));
  assert.ok(square.includes('colossal pilaster bands'));
  assert.ok(square.includes('pilasters.count = 4'));
  assert.ok(square.includes('flower garland ribbons'));
  assert.ok(square.includes('garland fruit and flower dots'));
  assert.ok(square.includes('fruits.count = fr'));
});

test('real building stones: Gobertange sandstone and Euville limestone houses, blue-stone croisillons on Le Mont Thabor (rounds 87-88)', () => {
  assert.ok(source.includes("gobertange: new THREE.MeshStandardMaterial"));
  assert.ok(source.includes("euville: new THREE.MeshStandardMaterial"));
  assert.ok(source.includes("blueStone: new THREE.MeshStandardMaterial"));
  assert.ok(source.includes("stone: materials.gobertange, emblem: 'star'"));
  assert.ok(source.includes("style: 'bell', stone: materials.gobertange"));
  assert.ok(square.includes("Sainte-Barbe', stone: materials.gobertange"));
  assert.ok(source.includes("stone: materials.euville, emblem: 'helmet'"));
  assert.ok(source.includes("stone: materials.euville, emblem: 'boat'"));
  assert.ok(square.includes("croisillonMat = spec.blueStone ? materials.blueStone : stone"));
  assert.ok(square.includes("emblem: 'flags', blueStone: true, stoneVase: true }"));
  assert.ok(source.includes("'gobertange', 'euville'"), 'night floodlight wash also covers the new stones');
});

test('night: lit enamel street signs, floodlit gilding/bronze/paving, glowing café awnings (rounds 89-90, 95-96)', () => {
  assert.ok(source.includes('nightGlowMats.push(signGlow)'));
  assert.ok(square.includes('signGlow, plaques.length'));
  assert.ok(source.includes("'gold', 'bronze', 'pavingA', 'pavingB', 'blueStone'"), 'gold, bronze, paving and blue stone join the night floodlight wash');
  assert.ok(source.includes('nightGlowMats.push(awningGlow)'));
  assert.ok(square.includes('awningGlow, bays'));
});

test('square paving detail: calepinage joints, street-mouth sett patches, tactile strips, facade floodlights (rounds 91-94)', () => {
  assert.ok(square.includes('Grand-Place paving joints (long axis)'));
  assert.ok(square.includes('jointsX.count = jx'));
  assert.ok(square.includes('Grand-Place street-mouth granite sett patches'));
  assert.ok(square.includes('settPatches.count = mouths.length'));
  assert.ok(square.includes('Grand-Place tactile guidance strips'));
  assert.ok(square.includes('tactiles.count = mouths.length'));
  assert.ok(square.includes('Grand-Place facade floodlight projectors'));
  assert.ok(square.includes('uplights.count = ul'));
  assert.ok(square.includes('glowGlass, 24'));
});

test('Town Hall: hipped dormer pediments, balcony balusters, corner-turret lancet slits, spire-base pinnacles (rounds 97-100)', () => {
  assert.ok(square.includes('Hipped dormer pediments'));
  assert.ok(square.includes('dormerPeds.count = 11'));
  assert.ok(square.includes('Upper-storey balcony balusters'));
  assert.ok(square.includes('balconyBalusters.count = bb'));
  assert.ok(square.includes('Corner turret lancet slits'));
  assert.ok(square.includes('turretSlits.count = ts'));
  assert.ok(square.includes('Spire base parapet ring'));
  assert.ok(square.includes('Spire base pinnacles'));
  assert.ok(square.includes('spireBasePins.count = 8'));
});

test('Town Hall: wing corner quoins, portal fanlight + hood mould, second-floor trefoils, ridge tiles (rounds 101-104)', () => {
  assert.ok(square.includes('Town Hall wing corner quoins'));
  assert.ok(square.includes('wingQuoins.count = wq'));
  assert.ok(square.includes('Portal fanlight'));
  assert.ok(square.includes('Portal hood mould'));
  assert.ok(square.includes('Second-floor trefoil tympana'));
  assert.ok(square.includes('floor2Trefoils.count = f2'));
  assert.ok(square.includes('Town Hall roof ridge tiles'));
  assert.ok(square.includes('ridgeTiles.count = ridgeTileCount'));
});

test('Broodhuis: corner quoins + cornice modillions, gallery balusters, upper mullions, dormer pediments, tower flag (rounds 105-110)', () => {
  assert.ok(square.includes('King’s House corner quoins'));
  assert.ok(square.includes('khQuoins.count = khQ'));
  assert.ok(square.includes('King’s House cornice modillions'));
  assert.ok(square.includes('khMods.count = 26'));
  assert.ok(square.includes('King’s House first-gallery balusters'));
  assert.ok(square.includes('khBalusters.count = 30'));
  assert.ok(square.includes('King’s House upper window mullions'));
  assert.ok(square.includes('khMullions.count = bays'));
  assert.ok(square.includes('King’s House dormer pediments'));
  assert.ok(square.includes('khDormPeds.count = 7'));
  assert.ok(square.includes('King’s House tower gilded flag'));
});

test('guild houses: number plaques, arcade keystones, pilaster strips, blind frieze, tile rows, oculus rings, Roy d’Espagne pilasters, Mont Thabor vase (rounds 111-118)', () => {
  assert.ok(square.includes('house number plaque'));
  assert.ok(square.includes('arcade keystones'));
  assert.ok(square.includes('keystones.count = bays'));
  assert.ok(square.includes('facade pilaster strips'));
  assert.ok(square.includes('pilasterStrips.count = pilasterStripCount'));
  assert.ok(square.includes('blind-arcade cornice frieze'));
  assert.ok(square.includes('frieze.count = friezeCount'));
  assert.ok(square.includes('roof tile rows'));
  assert.ok(square.includes('tileRows.count = tileRowCount'));
  assert.ok(square.includes('gable oculus gilded ring'));
  assert.ok(square.includes("medallions: true, pilasters: true }"));
  assert.ok(square.includes('gable stone vase'));
  assert.ok(square.includes("emblem: 'flags', blueStone: true, stoneVase: true }"));
});

test('Town Hall: eight archivolt prophets, cabbage-leaf finials, trefoil arcade band, historiated corbels (rounds 119-122)', () => {
  assert.ok(square.includes('new THREE.BoxGeometry(0.22, 1.0, 0.14), materials.gold, 8)'));
  assert.ok(square.includes('for (const f of [0.15, 0.4, 0.65, 0.9])'));
  assert.ok(square.includes('archivoltProphets.count = ap'));
  assert.ok(square.includes('Arcade arch cabbage-leaf finials'));
  assert.ok(square.includes('leafFinials.count = trefoilBand.count = arcBays'));
  assert.ok(square.includes('Arcade trefoil band'));
  assert.ok(square.includes('Knight statue historiated corbels'));
  assert.ok(square.includes('histCorbels.count = hc'));
});

test('Manneken Pis in his 1770 blue-stone rocaille niche with basin and 1851 railings; Broodhuis belfry louvers (rounds 123-124)', () => {
  assert.ok(source.includes('Manneken Pis rocaille niche back'));
  assert.ok(source.includes('Manneken Pis rocaille niche arch'));
  assert.ok(source.includes('Manneken Pis bronze figure'));
  assert.ok(source.includes('Manneken Pis water jet'));
  assert.ok(source.includes('Manneken Pis stone basin'));
  assert.ok(source.includes('Manneken Pis basin water'));
  assert.ok(source.includes('Manneken Pis railing top hoop'));
  assert.ok(source.includes('Manneken Pis commemorative plaque'));
  assert.ok(source.includes('materials.blueStone, 12'));
  assert.ok(square.includes('King’s House belfry louver openings'));
  assert.ok(square.includes('khLouvers.count = 8'));
});

test('rounds 125-130: Broodhuis plinth rustication + gable cross, paving repairs, Serclaes sett ring, window sill corbels, gable volutes', () => {
  assert.ok(square.includes('King’s House plinth rustication'));
  assert.ok(square.includes('khRust.count = 3'));
  assert.ok(square.includes('King’s House gable apex cross vertical'));
  assert.ok(square.includes('Grand-Place paving repair patches'));
  assert.ok(square.includes('repairs.count = 12'));
  assert.ok(square.includes("Grand-Place 't Serclaes plaque sett ring"));
  assert.ok(square.includes('serclaesRing.count = 8'));
  assert.ok(square.includes('window sill corbels'));
  assert.ok(square.includes('sillCorbels.count = scc'));
  assert.ok(square.includes('gable shoulder volute scrolls'));
  assert.ok(square.includes('volutes.count = 2'));
});

test('rounds 131-136: shutter hinge straps, Broodhuis gallery sills, balcony corbels, gallery merlons, Broodhuis dentils, fanlight rays', () => {
  assert.ok(square.includes('shutter hinge straps'));
  assert.ok(square.includes('hinges.count = hg'));
  assert.ok(square.includes('King’s House first-gallery window sills'));
  assert.ok(square.includes('khSills.count = bays'));
  assert.ok(square.includes('Wing balcony historiated corbels'));
  assert.ok(square.includes('balconyCorbels.count = 16'));
  assert.ok(square.includes('Tower gallery parapet merlons'));
  assert.ok(square.includes('galleryMerlons.count = 8'));
  assert.ok(square.includes('King’s House upper cornice dentils'));
  assert.ok(square.includes('khDentils.count = 26'));
  assert.ok(square.includes('door fanlight rays'));
  assert.ok(square.includes('fanRays.count = 5'));
});

test('rounds 137-140: arcade pier capitals, Broodhuis impost blocks, parapet finials, standard-bearer lances', () => {
  assert.ok(square.includes('Arcade pier capitals'));
  assert.ok(square.includes('pierCapitals.count = pc'));
  assert.ok(square.includes('King’s House gallery arch impost blocks'));
  assert.ok(square.includes('khImposts.count = ki'));
  assert.ok(square.includes('parapet rail end finials'));
  assert.ok(square.includes('parapetFinials.count = 2'));
  assert.ok(square.includes('King’s House standard-bearer lances'));
  assert.ok(square.includes('lances.count = 6'));
});

test('rounds 141-148: Town Hall arcade vault ribs, hood label stops, sill dripstones, niche backs/plinths/hoods, base figures, string-course drips', () => {
  assert.ok(square.includes('Arcade cross-vault ribs'));
  assert.ok(square.includes('vaultRibs.count = arcBays'));
  assert.ok(square.includes('Lancet hood label stops'));
  assert.ok(square.includes('labelStops.count = ls'));
  assert.ok(square.includes('Window sill dripstones'));
  assert.ok(square.includes('dripstones.count = ds'));
  assert.ok(square.includes('Statue niche back panels'));
  assert.ok(square.includes('nicheBacks.count = statuePlinths.count = nb'));
  assert.ok(square.includes('Upper niche canopy hoods'));
  assert.ok(square.includes('nicheHoods.count = hoodCrochets.count = nh'));
  assert.ok(square.includes('Ground-floor prophet/David/Solomon figures'));
  assert.ok(square.includes('baseFigures.count = baseFigHeads.count = 4'));
  assert.ok(square.includes('Tower string-course drip moulds'));
  assert.ok(square.includes('stringDrips.count = 5'));
});

test('rounds 149-156: buttress plinths/weatherings/gargoyles, wing cornice drips, balcony water tables, niche colonettes, arcade springers, tower base buttresses', () => {
  assert.ok(square.includes('Buttress base plinths'));
  assert.ok(square.includes('Buttress weathered tops'));
  assert.ok(square.includes('Pinnacle base gargoyle spouts'));
  assert.ok(square.includes('Wing cornice drip moulds'));
  assert.ok(square.includes('corniceDrips.count = 2'));
  assert.ok(square.includes('Balcony and sill water tables'));
  assert.ok(square.includes('waterTables.count = wt'));
  assert.ok(square.includes('Niche side colonettes'));
  assert.ok(square.includes('nicheColonettes.count = nc'));
  assert.ok(square.includes('Arcade arch springer stones'));
  assert.ok(square.includes('springers.count = sp'));
  assert.ok(square.includes('Tower base corner buttresses'));
  assert.ok(square.includes('baseButtresses.count = 4'));
});

test('rounds 157-164: lantern pier capitals + belfry hoods, bell frame/clapper, gallery arch hoods, extra spire rings, St Michael halo/tail/guard, orb moulding', () => {
  assert.ok(square.includes('Lantern pier capitals'));
  assert.ok(square.includes('pierCapitalsL.count = belfryHoods.count = 24'));
  assert.ok(square.includes('Belfry opening hood moulds'));
  assert.ok(square.includes('Belfry bell-frame timbers'));
  assert.ok(square.includes('Bell clapper'));
  assert.ok(square.includes('Gallery arch hoods over balustrade'));
  assert.ok(square.includes('galleryArches.count = 8'));
  assert.ok(square.includes("cylinder(tower, 0.85, 0.85, 0.12, 0, 93.4, 0, materials.gold, 8)"));
  assert.ok(square.includes('Saint Michael gilded halo'));
  assert.ok(square.includes('Saint Michael dragon tail'));
  assert.ok(square.includes('Saint Michael sword cross-guard'));
  assert.ok(square.includes('Spire orb base moulding'));
});

test('rounds 165-172: dormer cheeks/hoods, turret rings + spire crockets, ridge end finials, portal hood label stop/drip, pier plinths, lancet transoms', () => {
  assert.ok(square.includes('Dormer side cheeks'));
  assert.ok(square.includes('dormerCheeks.count = dck'));
  assert.ok(square.includes('Dormer window hood moulds'));
  assert.ok(square.includes('Corner turret string-course rings'));
  assert.ok(square.includes('turretRings.count = tr2'));
  assert.ok(square.includes('Turret spire crocket rings'));
  assert.ok(square.includes('Roof ridge end finials'));
  assert.ok(square.includes('ridgeEnds.count = 2'));
  assert.ok(square.includes('Portal hood label stop'));
  assert.ok(square.includes('Portal hood drip mould'));
  assert.ok(square.includes('Arcade pier plinth blocks'));
  assert.ok(square.includes('pierPlinths.count = pp'));
  assert.ok(square.includes('Lancet transom bars'));
  assert.ok(square.includes('transoms.count = tb'));
});

test('rounds 173-180: Broodhuis spandrel reliefs, gallery tracery, pavilion quoins, shaft string rings, dome ribs, dormer cheeks, eave gutter + downpipes, portal lantern, sill brackets', () => {
  assert.ok(square.includes('King’s House arcade spandrel reliefs'));
  assert.ok(square.includes('khSpandrels.count = bays'));
  assert.ok(square.includes('gallery arch tracery (vertical)'));
  assert.ok(square.includes('khTracV.count = khTracH.count = bays'));
  assert.ok(square.includes('King’s House pavilion corner quoins'));
  assert.ok(square.includes('pvQuoins.count = pvq'));
  assert.ok(square.includes('King’s House tower shaft string rings'));
  assert.ok(square.includes('khShaftRings.count = 3'));
  assert.ok(square.includes('King’s House tower dome meridian ribs'));
  assert.ok(square.includes('khDomeRibs.count = 8'));
  assert.ok(square.includes('King’s House dormer side cheeks'));
  assert.ok(square.includes('khDormCheeks.count = kdc'));
  assert.ok(square.includes('King’s House front eave gutter'));
  assert.ok(square.includes('King’s House rainwater downpipes'));
  assert.ok(square.includes('King’s House portal lantern'));
  assert.ok(square.includes('King’s House upper window sill brackets'));
  assert.ok(square.includes('khSillBrackets.count = ksb'));
});

test('rounds 181-188: Broodhuis window side mouldings, gable panel + gold flashing, Mary/Charles V canopy hoods, side-elevation windows, valley flashings, parapet merlons, pier capitals', () => {
  assert.ok(square.includes('King’s House upper window side mouldings'));
  assert.ok(square.includes('khSideMoulds.count = ksm'));
  assert.ok(square.includes('King’s House gable inner panel'));
  assert.ok(square.includes('King’s House gable edge flashing'));
  assert.ok(square.includes('King’s House Virgin Mary group canopy'));
  assert.ok(square.includes('King’s House Charles V canopy hood'));
  assert.ok(square.includes('King’s House side-elevation windows'));
  assert.ok(square.includes('khSideWindows.count = ksw'));
  assert.ok(square.includes('King’s House roof valley flashing'));
  assert.ok(square.includes('King’s House crenellated parapet merlons'));
  assert.ok(square.includes('khMerlons.count = 26'));
  assert.ok(square.includes('King’s House gallery pier capitals'));
  assert.ok(square.includes('khPierCaps.count = kpc'));
});

test('rounds 189-196: emblem ray rings, 19 Dukes of Brabant busts, attic shutters, window keystones, door threshold/step, arcade soffits + glazing bars, plinth water table + string-course ends', () => {
  assert.ok(square.includes('gilded emblem ray ring'));
  assert.ok(square.includes('bustDiscs.count = bustHeads.count = 19'));
  assert.ok(square.includes('for (let i = 0; i < 19; i++)'));
  assert.ok(square.includes('attic window shutters'));
  assert.ok(square.includes('atticShutters.count = 4'));
  assert.ok(square.includes('window keystones'));
  assert.ok(square.includes('winKeystones.count = wk'));
  assert.ok(square.includes('door threshold stone'));
  assert.ok(square.includes('door step'));
  assert.ok(square.includes('arcade soffit panels'));
  assert.ok(square.includes('shopfront glazing bars'));
  assert.ok(square.includes('glazingBars.count = gb'));
  assert.ok(square.includes('plinth water table'));
  assert.ok(square.includes('string course end blocks'));
  assert.ok(square.includes('scEnds.count = 2'));
});

test('rounds 197-204: chimney caps, gable finial ball, parapet rail brackets, gable recess panel, shutter tie-backs, valance trim, parasol ribs, door escutcheon + knocker', () => {
  assert.ok(square.includes('chimney cap slabs'));
  assert.ok(square.includes('chimneyCaps.count = 2'));
  assert.ok(square.includes('gable finial gilded ball'));
  assert.ok(square.includes('parapet rail brackets'));
  assert.ok(square.includes('railBrackets.count = 4'));
  assert.ok(square.includes('gable base recess panel'));
  assert.ok(square.includes('shutter tie-back straps'));
  assert.ok(square.includes('tieBacks.count = tbs'));
  assert.ok(square.includes('awning valance gilded trim'));
  assert.ok(square.includes('valanceTrim.count = bays'));
  assert.ok(square.includes('parasol rib tips'));
  assert.ok(square.includes('door keyhole escutcheon'));
  assert.ok(square.includes('door knocker'));
});

test('rounds 205-212: bollard caps, manhole flange rings + grate hinges, sign post collars/finials/sett rings, plaque hood bolts, kerb drainage gullies', () => {
  assert.ok(square.includes('Grand-Place bollard caps'));
  assert.ok(square.includes('bollardCaps.count = bi'));
  assert.ok(square.includes('Grand-Place manhole flange rings'));
  assert.ok(square.includes('mhRings.count = mh'));
  assert.ok(square.includes('Grand-Place areaway grate hinges'));
  assert.ok(square.includes('grateHinges.count = gr'));
  assert.ok(square.includes('Street sign post base collars'));
  assert.ok(square.includes('Street sign post finial balls'));
  assert.ok(square.includes('Street sign sett rings'));
  assert.ok(square.includes('signRings.count = sc2'));
  assert.ok(square.includes('UNESCO plaque hood bolt'));
  assert.ok(square.includes('Grand-Place kerb drainage gullies'));
  assert.ok(square.includes('gullies.count = gu'));
});

test('rounds 213-222: kerb end stones, tactile bumps, sett patch borders, floodlight brackets/shields, chair backs, menu boards, awning arms/poles, plaque frames', () => {
  assert.ok(square.includes('kerb end stones at street mouths'));
  assert.ok(square.includes('kerbEnds.count = ke'));
  assert.ok(square.includes('tactile strip bumps'));
  assert.ok(square.includes('tactileBumps.count = tb2'));
  assert.ok(square.includes('sett patch border stones'));
  assert.ok(square.includes('patchBorders.count = pb'));
  assert.ok(square.includes('floodlight mounting brackets'));
  assert.ok(square.includes('floodlight glare shields'));
  assert.ok(square.includes('upBrackets.count = upShields.count = ul'));
  assert.ok(square.includes('terrace chair backs'));
  assert.ok(square.includes('terrace menu boards'));
  assert.ok(square.includes('awning support arms'));
  assert.ok(square.includes('awning front poles'));
  assert.ok(square.includes('’t Serclaes plaque bronze frame'));
  assert.ok(square.includes('UNESCO plaque frame'));
});

test('rounds 223-232: blueStone night wash, glowWater, Broodhuis shaft side lancets, TH wing side windows + coursing + plinth tables, arcade vault infills, accent cobbles, Manneken rocaille scrolls/overflow/plaque frame', () => {
  assert.ok(source.includes("nightGlowMats.push(glowWater)"));
  assert.ok(source.includes('glowWater, 6'));
  assert.ok(square.includes('King’s House tower shaft side lancets'));
  assert.ok(square.includes('khShaftSide.count = kss'));
  assert.ok(square.includes('Town Hall wing side-elevation windows'));
  assert.ok(square.includes('wingSideWin.count = wsw'));
  assert.ok(square.includes('Town Hall wing coursing grooves'));
  assert.ok(square.includes('coursing.count = cg'));
  assert.ok(square.includes('Town Hall wing plinth water tables'));
  assert.ok(square.includes('Arcade vault infill panels'));
  assert.ok(square.includes('vaultInfills.count = arcBays'));
  assert.ok(square.includes('Grand-Place accent cobbles'));
  assert.ok(square.includes('accents.count = 40'));
  assert.ok(source.includes('Manneken Pis rocaille scroll'));
  assert.ok(source.includes('Manneken Pis basin overflow grate'));
  assert.ok(source.includes('Manneken Pis plaque frame'));
});

test('rounds 233-242: swan wings, she-wolf tail/leg, galleon stern windows, horse legs, St Giles deer + scallop, fox tail, cupola louvers, peacock crest, archivolt label stops, oculi tracery', () => {
  assert.ok(square.includes('swan wing'));
  assert.ok(square.includes('she-wolf tail'));
  assert.ok(square.includes('she-wolf hind leg'));
  assert.ok(square.includes('galleon stern window'));
  assert.ok(square.includes('equestrian horse leg'));
  assert.ok(square.includes('St Giles deer'));
  assert.ok(square.includes('pilgrim scallop shell'));
  assert.ok(square.includes('fox sign tail'));
  assert.ok(square.includes('cupola louver slats'));
  assert.ok(square.includes('cupolaLouvers.count = 4'));
  assert.ok(square.includes('peacock crest eyes'));
  assert.ok(square.includes('crest.count = 3'));
  assert.ok(square.includes('Portal archivolt label stop'));
  assert.ok(square.includes('gallery oculi tracery (vertical)'));
  assert.ok(square.includes('oculiBarsV.count = oculiBarsH.count = bays'));
});

test('rounds 243-252: alt statues + niche shafts, wing balcony rail/posts, Broodhuis pier bases + springers + string course, cornice fillet, gable center scroll, hopper heads, sett fans', () => {
  assert.ok(square.includes('Ground niche attendant statues (tall)'));
  assert.ok(square.includes('altStatues.count = as2'));
  assert.ok(square.includes('Ground niche side shafts'));
  assert.ok(square.includes('nicheShafts.count = ns'));
  assert.ok(square.includes('Wing balcony top rail'));
  assert.ok(square.includes('Wing balcony corner post'));
  assert.ok(square.includes('King’s House gallery pier plinth blocks'));
  assert.ok(square.includes('khPierBases.count = kpb'));
  assert.ok(square.includes('King’s House first-gallery arch springers'));
  assert.ok(square.includes('khSpringers.count = ksp'));
  assert.ok(square.includes('King’s House upper string course'));
  assert.ok(square.includes('cornice top fillet'));
  assert.ok(square.includes('gable center scroll'));
  assert.ok(square.includes('downpipe hopper heads'));
  assert.ok(square.includes('hoppers.count = 2'));
  assert.ok(square.includes('Grand-Place street-mouth sett fans'));
  assert.ok(square.includes('fans.count = fn'));
});

test('round 253: the real Town Hall ground arcade is asymmetrical — 11 arches in the east wing, 6 in the west wing', () => {
  assert.ok(square.includes('const wingArcs = [[eastWingX, 15, 11], [westWingX, 32, 6]];'));
  assert.ok(square.includes('const arcBays = arcBaysList.length;'));
  assert.ok(square.includes('for (const [x, segW] of arcBaysList)'));
  assert.ok(square.includes('new THREE.BoxGeometry(0.22, 0.3, 0.34), trim, arcBays * 6)'));
  assert.ok(square.includes('bays * 2 + 2'));
});

test('rounds 254-262: belfry quatrefoils, buttress pinnacle caps, spire rib feet, Broodhuis outer archivolt + cornice drip + plinth water table + parapet urns, window reveals, awning stripes', () => {
  assert.ok(square.includes('Belfry quatrefoil tracery'));
  assert.ok(square.includes('belfryQuatrefoils.count = bq'));
  assert.ok(square.includes('Flying buttress pinnacle cap'));
  assert.ok(square.includes('Spire rib foot blocks'));
  assert.ok(square.includes('ribFeet.count = 8'));
  assert.ok(square.includes('King’s House outer archivolt voussoirs'));
  assert.ok(square.includes('khVoussoirs2.count = khV2'));
  assert.ok(square.includes('King’s House cornice drip mould'));
  assert.ok(square.includes('King’s House plinth water table'));
  assert.ok(square.includes('King’s House parapet urns'));
  assert.ok(square.includes('khUrns.count = 2'));
  assert.ok(square.includes('window inner reveals'));
  assert.ok(square.includes('reveals.count = rv'));
  assert.ok(square.includes('awning canvas stripes'));
  assert.ok(square.includes('stripes.count = bays * 2'));
});

test('rounds 263-272: turret hood moulds, gallery crocket balls, lantern turret slit windows, Broodhuis gallery archivolt + gable oculus tracery + clock studs, stepped-gable edge stones, door colonettes, floodlight conduits, Manneken shell crown', () => {
  assert.ok(square.includes('Corner turret lancet hood moulds'));
  assert.ok(square.includes('turretHoods.count = th'));
  assert.ok(square.includes('Gallery pinnacle crocket ball'));
  assert.ok(square.includes('Lantern corner turret slit windows'));
  assert.ok(square.includes('turretWin.count = tw'));
  assert.ok(square.includes('King’s House gallery outer archivolt'));
  assert.ok(square.includes('khArchivolt.count = khA'));
  assert.ok(square.includes('King’s House gable oculus tracery vertical'));
  assert.ok(square.includes('King’s House clock rim gilded studs'));
  assert.ok(square.includes('clockStuds.count = 12'));
  assert.ok(square.includes('stepped gable edge stones'));
  assert.ok(square.includes('stepEdges.count = 6'));
  assert.ok(square.includes('door surround colonette'));
  assert.ok(square.includes('Grand-Place floodlight cable conduits'));
  assert.ok(source.includes('Manneken Pis niche shell crown'));
});

test('rounds 273-282: portal door grooves, jamb colonettes, saint/prophet canopy hoods, Charles V orb+sceptre, Mary/saint halos, door kick plates, infill slabs, blind arch under east turret', () => {
  assert.ok(square.includes('Portal door panel groove'));
  assert.ok(square.includes('Portal jamb colonette'));
  assert.ok(square.includes('Tympanum saint canopy hoods'));
  assert.ok(square.includes('saintHoods.count = 5'));
  assert.ok(square.includes('Archivolt prophet canopy hoods'));
  assert.ok(square.includes('prophetHoods.count = ph'));
  assert.ok(square.includes('King’s House Charles V imperial orb'));
  assert.ok(square.includes('King’s House Charles V sceptre'));
  assert.ok(square.includes('King’s House Virgin Mary halo'));
  assert.ok(square.includes('King’s House saint halo'));
  assert.ok(square.includes('door kick plate'));
  assert.ok(square.includes('Grand-Place infill slabs'));
  assert.ok(square.includes('infills.count = 60'));
  assert.ok(square.includes('Blind arcade arch under east corner turret'));
});

test('rounds 283-292: blind niches, sill brackets, gallery top rail, portal split+hinges, gable top scrolls, wear strips, tie ropes, roof gargoyles, Broodhuis side door, door lamps', () => {
  assert.ok(square.includes('Upper blind niche panels'));
  assert.ok(square.includes('blindNiches.count = bn'));
  assert.ok(square.includes('Upper window sill brackets'));
  assert.ok(square.includes('sillBrackets.count = sb'));
  assert.ok(square.includes('King’s House first-gallery top rail'));
  assert.ok(square.includes('King’s House portal door split'));
  assert.ok(square.includes('King’s House portal strap hinge'));
  assert.ok(square.includes('gable top scroll volutes'));
  assert.ok(square.includes('gableScrolls.count = 2'));
  assert.ok(square.includes('worn desire-line strips (N-S)'));
  assert.ok(square.includes('worn desire-line strips (E-W)'));
  assert.ok(square.includes('awning tie ropes'));
  assert.ok(square.includes('tieRopes.count = bays * 2'));
  assert.ok(square.includes('Wing roof corner gargoyles'));
  assert.ok(square.includes('roofGargoyles.count = 4'));
  assert.ok(square.includes('King’s House side entrance door'));
  assert.ok(square.includes('door lamp'));
});

test('rounds 293-302: side lancet hoods, gallery drip + modillions, roof ridge crests, corner sett fans, Manneken sett ring, portal plaque, portal oculus, attic hoods, turret base doors', () => {
  assert.ok(square.includes('Tower side lancet hood moulds'));
  assert.ok(square.includes('sideHoods.count = sh'));
  assert.ok(square.includes('Tower gallery drip mould'));
  assert.ok(square.includes('Tower gallery modillion corbels'));
  assert.ok(square.includes('galleryMods.count = 8'));
  assert.ok(square.includes('roof ridge crest finials'));
  assert.ok(square.includes('ridgeCrests.count = 3'));
  assert.ok(square.includes('Grand-Place corner sett fans'));
  assert.ok(square.includes('cornerFans.count = cf'));
  assert.ok(source.includes('Manneken Pis sett ring'));
  assert.ok(square.includes('Portal side commemorative plaque'));
  assert.ok(square.includes('King’s House portal oculus'));
  assert.ok(square.includes('attic window hood mould'));
  assert.ok(square.includes('Corner turret base door'));
});

test('rounds 303-312: Broodhuis portal outer archivolt + attendant niches, window lintels, arcade capitals, diagonal joints, TH portal lantern, parasol tips, Broodhuis corner pilasters', () => {
  assert.ok(square.includes('King’s House portal outer archivolt'));
  assert.ok(square.includes('King’s House portal attendant statue'));
  assert.ok(square.includes('window segmental lintels'));
  assert.ok(square.includes('lintelArches.count = la'));
  assert.ok(square.includes('arcade pier capitals'));
  assert.ok(square.includes('arcadeCaps.count = acap'));
  assert.ok(square.includes('Grand-Place diagonal paving joints'));
  assert.ok(square.includes('diagJoints.count = 12'));
  assert.ok(square.includes('Town Hall portal lantern'));
  assert.ok(square.includes('parasol finial tips'));
  assert.ok(square.includes('parasolTips.count = bays'));
  assert.ok(square.includes('King’s House corner pilasters'));
  assert.ok(square.includes('khCornerPilasters.count = 2'));
});

test('rounds 313-322: gallery spandrels, sill dripstones, mouth threshold lintels, facade pilaster strips, dormer oculus bars, sword point, gable oculus tracery, frontage sett crosses, side window hoods, pipe brackets', () => {
  assert.ok(square.includes('King’s House first-gallery spandrel panels'));
  assert.ok(square.includes('khGalSpandrels.count = bays'));
  assert.ok(square.includes('window sill dripstones'));
  assert.ok(square.includes('sillDrips.count = sd2'));
  assert.ok(square.includes('Grand-Place street-mouth threshold lintels'));
  assert.ok(square.includes('thresholds.count = mouths.length'));
  assert.ok(square.includes('Upper-storey facade pilaster strips'));
  assert.ok(square.includes('facadePilasters.count = fp'));
  assert.ok(square.includes('King’s House dormer oculus tracery bars'));
  assert.ok(square.includes('khDormBars.count = kdb'));
  assert.ok(square.includes('Saint Michael sword point'));
  assert.ok(square.includes('gable oculus tracery vertical'));
  assert.ok(square.includes('Grand-Place frontage sett crosses'));
  assert.ok(square.includes('frontageCrosses.count = 4'));
  assert.ok(square.includes('King’s House side window hood moulds'));
  assert.ok(square.includes('khSideHoods.count = ksh'));
  assert.ok(square.includes('downpipe wall brackets'));
  assert.ok(square.includes('pipeBrackets.count = 6'));
});

test('rounds 323-332: openwork parapet gaps (TH/Broodhuis/houses), tower base plinths, hanging shop signs, canopy crockets, string-course gold trim, portal sett ring, attic sills', () => {
  assert.ok(square.includes('Town Hall openwork parapet arches'));
  assert.ok(square.includes('parapetOpenings.count = merlonCount - 1'));
  assert.ok(square.includes('King’s House openwork parapet gaps'));
  assert.ok(square.includes('khParapetGaps.count = 25'));
  assert.ok(square.includes('openwork parapet gaps'));
  assert.ok(square.includes('parapetGaps.count = modillionCount - 1'));
  assert.ok(square.includes('Tower base plinth course'));
  assert.ok(square.includes('King’s House tower base plinth'));
  assert.ok(square.includes('hanging shop sign'));
  assert.ok(square.includes('Arcade canopy crocket balls'));
  assert.ok(square.includes('canopyCrochets.count = arcBays'));
  assert.ok(square.includes('King’s House upper string course gold trim'));
  assert.ok(square.includes('Grand-Place Town Hall portal sett ring'));
  assert.ok(square.includes('portalRing.count = 8'));
  assert.ok(square.includes('attic window sill'));
});

test('rounds 333-342: gallery corbels, dormer sills, ridge end caps, forecourt sett fields, arcade keystones, egg-and-dart rows, gallery gargoyles, Broodhuis upper niches, Manneken brass tap', () => {
  assert.ok(square.includes('King’s House first-gallery corbels'));
  assert.ok(square.includes('khGalCorbels.count = bays'));
  assert.ok(square.includes('King’s House dormer sill stones'));
  assert.ok(square.includes('khDormSills.count = 7'));
  assert.ok(square.includes('roof ridge end cap'));
  assert.ok(square.includes('Grand-Place Town Hall forecourt setts'));
  assert.ok(square.includes('thForecourt.count = 12'));
  assert.ok(square.includes('Grand-Place Broodhuis forecourt setts'));
  assert.ok(square.includes('khForecourt.count = 10'));
  assert.ok(square.includes('Arcade arch keystones'));
  assert.ok(square.includes('arcKeystones.count = ak'));
  assert.ok(square.includes('cornice gilded egg-and-dart row'));
  assert.ok(square.includes('eggDart.count = modillionCount'));
  assert.ok(square.includes('Gallery pinnacle gargoyles'));
  assert.ok(square.includes('galleryGargoyles.count = 8'));
  assert.ok(square.includes('King’s House upper gilded statues'));
  assert.ok(square.includes('khUpperNiches.count = khUpperStatues.count = kun'));
  assert.ok(source.includes('Manneken Pis brass tap'));
});

test('rounds 343-352: lantern drip ring, spire base plate, blind-niche figures, Broodhuis eave crests, string-course gold trim, portal bollards, corner stones, niche recess panel, inner shutters, portal door studs', () => {
  assert.ok(square.includes('Lantern base drip ring'));
  assert.ok(square.includes('Spire apex base plate'));
  assert.ok(square.includes('Blind niche gilded figures'));
  assert.ok(square.includes('blindFigs.count = bf'));
  assert.ok(square.includes('King’s House eave cresting finials'));
  assert.ok(square.includes('khEaveCrests.count = 13'));
  assert.ok(square.includes('string course gilded trim'));
  assert.ok(square.includes('scTrim.count = sc'));
  assert.ok(square.includes('Town Hall portal bollard'));
  assert.ok(square.includes('Grand-Place granite corner stones'));
  assert.ok(square.includes('cornerStones.count = 4'));
  assert.ok(source.includes('Manneken Pis niche recess panel'));
  assert.ok(square.includes('inner shutter leaves'));
  assert.ok(square.includes('innerShutters.count = ish'));
  assert.ok(square.includes('King’s House portal door studs'));
  assert.ok(square.includes('doorStuds.count = 8'));
});

test('rounds 353-362: balcony medallion, dormer cap balls, octagonal-top balls, gable apex finial, grate bars, lintel trim, ground string-course trim, string-course corner balls, niche jambs, pot rims', () => {
  assert.ok(square.includes('Wing balcony center medallion'));
  assert.ok(square.includes('Dormer cap finial balls'));
  assert.ok(square.includes('dormerTips.count = 11'));
  assert.ok(square.includes('King’s House octagonal top corner balls'));
  assert.ok(square.includes('khOctBalls.count = 8'));
  assert.ok(square.includes('gable apex finial'));
  assert.ok(square.includes('Grand-Place areaway grate bars'));
  assert.ok(square.includes('grateBars.count = gb2'));
  assert.ok(square.includes('arcade lintel gilded trim'));
  assert.ok(square.includes('lintelTrim.count = bays'));
  assert.ok(square.includes('King’s House ground string course gold trim'));
  assert.ok(square.includes('Tower string course corner balls'));
  assert.ok(square.includes('scBalls.count = scb'));
  assert.ok(source.includes('Manneken Pis niche jamb panel'));
  assert.ok(square.includes('chimney pot rim rings'));
  assert.ok(square.includes('potRims.count = 4'));
});

test('rounds 363-372: wing-end pilasters, tower side dripstones, Broodhuis cornice trim, quoin gold caps, portal tactile strips, portal voussoirs, dormer pediment balls, arcade lamps, inner sett ring, Manneken mid hoop', () => {
  assert.ok(square.includes('Wing-end pilaster strips'));
  assert.ok(square.includes('endPilasters.count = ep'));
  assert.ok(square.includes('Tower side lancet sill dripstones'));
  assert.ok(square.includes('sideDrips.count = sd3'));
  assert.ok(square.includes('King’s House upper cornice gold trim'));
  assert.ok(square.includes('corner quoin gold caps'));
  assert.ok(square.includes('quoinCaps.count = 2'));
  assert.ok(square.includes('Grand-Place portal tactile strips'));
  assert.ok(square.includes('portalTactiles.count = 2'));
  assert.ok(square.includes('Portal arch gilded voussoirs'));
  assert.ok(square.includes('portalVoussoirs.count = 6'));
  assert.ok(square.includes('King’s House dormer pediment finial balls'));
  assert.ok(square.includes('khDormTips.count = 7'));
  assert.ok(square.includes('arcade pendant lamps'));
  assert.ok(square.includes('arcadeLamps.count = bays'));
  assert.ok(square.includes('Grand-Place inner sett ring'));
  assert.ok(square.includes('innerRing.count = ir'));
  assert.ok(source.includes('Manneken Pis railing mid hoop'));
});

test('rounds 373-382: string-course medallions, wing eave gutters, Broodhuis ridge balls, valance scallop balls, sign board bolts, bell rope, pavilion quoin caps, house eave gutters, wheel-rut grooves, railing base plates', () => {
  assert.ok(square.includes('string course center medallions'));
  assert.ok(square.includes('scMedallions.count = sc'));
  assert.ok(square.includes('Wing front eave gutter'));
  assert.ok(square.includes('King’s House ridge crest balls'));
  assert.ok(square.includes('khRidgeBalls.count = 5'));
  assert.ok(square.includes('awning valance scallop balls'));
  assert.ok(square.includes('valanceBalls.count = bays * 3'));
  assert.ok(square.includes('Street sign board bolts'));
  assert.ok(square.includes('signBolts.count = sb2'));
  assert.ok(square.includes('Bell rope'));
  assert.ok(square.includes('King’s House pavilion quoin gold caps'));
  assert.ok(square.includes('pvCaps.count = 2'));
  assert.ok(square.includes('front eave gutter'));
  assert.ok(square.includes('Grand-Place wheel-rut wear grooves'));
  assert.ok(square.includes('ruts.count = 4'));
  assert.ok(source.includes('Manneken Pis railing post base plate'));
});

test('rounds 383-392: lantern cross, Broodhuis soffits, pilaster gold strips, paving chips, terrace rope barriers, wing cornice trim, facade stars, edge cap stones, gallery label stops, pinnacle base balls', () => {
  assert.ok(square.includes('Lantern crown cross vertical'));
  assert.ok(square.includes('King’s House arcade soffit panels'));
  assert.ok(square.includes('khSoffits.count = bays'));
  assert.ok(square.includes('pilaster gold dress strips'));
  assert.ok(square.includes('goldStrips.count = pilasterStripCount'));
  assert.ok(square.includes('Grand-Place paving chips and spalls'));
  assert.ok(square.includes('chips.count = 30'));
  assert.ok(square.includes('terrace rope barrier'));
  assert.ok(square.includes('ropePosts.count = bays + 1'));
  assert.ok(square.includes('Wing cornice gold trim'));
  assert.ok(square.includes('Upper-storey gilded stars'));
  assert.ok(square.includes('facadeStars.count = fs'));
  assert.ok(square.includes('Grand-Place outer edge cap stones'));
  assert.ok(square.includes('edgeCaps.count = ec'));
  assert.ok(square.includes('King’s House first-gallery arch label stops'));
  assert.ok(square.includes('khGalLabelStops.count = kls'));
  assert.ok(square.includes('Gallery pinnacle base ball'));
});

test('rounds 393-402: keystone gold caps, manhole key holes, dormer glazing bars, stub edge stones, rear clock face, arcade string-course trim, weathering gold caps, string-ring balls, gable edge flashing, forecourt sett star', () => {
  assert.ok(square.includes('Arcade keystone gold caps'));
  assert.ok(square.includes('keystoneCaps.count = kc'));
  assert.ok(square.includes('Grand-Place manhole lifting key holes'));
  assert.ok(square.includes('keyHoles.count = 24'));
  assert.ok(square.includes('Dormer window glazing bars'));
  assert.ok(square.includes('dormerBars.count = db'));
  assert.ok(square.includes('Grand-Place street stub edge stones'));
  assert.ok(square.includes('stubEdges.count = se'));
  assert.ok(square.includes('King’s House tower clock face (rear)'));
  assert.ok(square.includes('Arcade string course gold trim'));
  assert.ok(square.includes('Buttress weathering gold caps'));
  assert.ok(square.includes('weatherCaps.count = pin'));
  assert.ok(square.includes('King’s House string ring gilded balls'));
  assert.ok(square.includes('ringBalls.count = 3'));
  assert.ok(square.includes('gable edge gold flashing'));
  assert.ok(square.includes('Grand-Place Town Hall forecourt sett star'));
  assert.ok(square.includes('thStar.count = 8'));
});

test('rounds 403-412: base-buttress gold caps, Broodhuis pier capital balls, parapet rail end caps, Broodhuis forecourt sett star, side lancet hood balls, gallery corbel balls, quoin gold strips, blind-niche top trim, cross diagonal joints, shaft side hood balls', () => {
  assert.ok(square.includes('Tower base buttress gold caps'));
  assert.ok(square.includes('buttressTopBalls.count = 4'));
  assert.ok(square.includes('King’s House pier capital gold balls'));
  assert.ok(square.includes('khCapBalls.count = kcb'));
  assert.ok(square.includes('parapet rail end caps'));
  assert.ok(square.includes('parapetCaps.count = 2'));
  assert.ok(square.includes('Grand-Place Broodhuis forecourt sett star'));
  assert.ok(square.includes('khStar.count = 8'));
  assert.ok(square.includes('Tower side lancet hood gold balls'));
  assert.ok(square.includes('sideHoodBalls.count = shb'));
  assert.ok(square.includes('King’s House gallery corbel gold balls'));
  assert.ok(square.includes('corbelBalls.count = bays'));
  assert.ok(square.includes('corner quoin gold strips'));
  assert.ok(square.includes('quoinStrips.count = 2'));
  assert.ok(square.includes('Blind niche gold top trim'));
  assert.ok(square.includes('blindTrim.count = bt'));
  assert.ok(square.includes('diagonal paving joints (cross set)'));
  assert.ok(square.includes('diagJoints2.count = 12'));
  assert.ok(square.includes('King’s House shaft side lancet hood balls'));
  assert.ok(square.includes('shaftSideBalls.count = 4'));
});

test('rounds 413-422: window reveal/sill gold trim, door fanlight gold ring, arcade pier capital gold trim, wing balcony corbel gold caps, tower shaft-top parapet ring, lantern crown gold ring, belfry tier gold floor rings, Broodhuis gallery keystones/impost/upper-niche gold trim, street-sign wall brackets', () => {
  assert.ok(square.includes(' window reveal gold trim'));
  assert.ok(square.includes('revealTrim.count = rt'));
  assert.ok(square.includes(' window sill gold trim'));
  assert.ok(square.includes('sillTrim.count = st3'));
  assert.ok(square.includes(' door fanlight gold ring'));
  assert.ok(square.includes('Arcade pier capital gold trim'));
  assert.ok(square.includes('capTrim.count = ct'));
  assert.ok(square.includes('Wing balcony corbel gold caps'));
  assert.ok(square.includes('corbelCaps.count = 16'));
  assert.ok(square.includes('Tower shaft-top parapet ring'));
  assert.ok(square.includes('Lantern crown gold ring'));
  assert.ok(square.includes('Belfry tier gold floor ring'));
  assert.ok(square.includes('King\u2019s House first-gallery arch gold keystones'));
  assert.ok(square.includes('khGalKeys.count = bays'));
  assert.ok(square.includes('King\u2019s House impost gold trim'));
  assert.ok(square.includes('impostTrim.count = it2'));
  assert.ok(square.includes('King\u2019s House upper niche gold trim'));
  assert.ok(square.includes('upperNicheTrim.count = unt'));
  assert.ok(square.includes('Street sign wall brackets'));
  assert.ok(square.includes('signBrackets.count = plaques.length'));
});

test('round 423 (fix for codex P2 on #135): arcade openings, piers, arch ribs, voussoirs and vaults scale with each bay width', () => {
  assert.ok(square.includes('const openW = Math.min(1.72, segW - 0.5);'));
  assert.ok(square.includes('const pierOff = segW / 2 - 0.17;'));
  assert.ok(square.includes('const ribL = Math.min(2.05, segW * 1.45);'));
  assert.ok(square.includes('const ribX = Math.min(0.52, segW / 2 - 0.06);'));
  assert.ok(square.includes('box(root, openW, 6.0, 0.24, x, 4.0, 0.19, glass'));
  assert.ok(square.includes('box(root, ribL, 0.28, 0.48, x - ribX, 7.12, 0.22, trim'));
  assert.ok(square.includes('vd.position.set(x + side * (ribX - t * ribX * 1.83), 7.12 + t * 0.62, 0.24);'));
  assert.ok(square.includes('vd.scale.set(Math.min(1, segW / 2.4), 1, 1);'));
  assert.ok(!square.includes('box(root, 1.72, 6.0, 0.24, x, 4.0, 0.19, glass'), 'fixed 1.72 m opening must be gone');
});

test('rounds 424-443: guild-house coursing grooves, pilaster capitals, hood label stops, pier water tables, cornice corbels, pediment recess, attic keystones, eave coping, downpipe shoes, fanlight bars, awning brackets, shutter rails, course corners, oculus hood, plinth corners, soffit trim, pediment ball, sill ends, cornice coping, name cartouche', () => {
  for (const s of ["' facade coursing grooves'", "' pilaster string-course capitals'", "' window hood label stops'", "' arcade pier base water tables'", "' cornice bracket corbels'", "' gable pediment recess'", "' attic window keystones'", "' eave coping stones'", "' downpipe shoe outlets'", "' fanlight glazing bars'", "' awning gilded brackets'", "' shutter top rails'", "' string course corner blocks'", "' gable oculus hood mould'", "' plinth corner stones'", "' arcade soffit gold trim'", "' door pediment finial ball'", "' window sill end blocks'", "' cornice coping stone'", "' house name cartouche'"]) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 444-463: Town Hall tower gold bands, side lancet hood balls, spire crocket rings, gallery newels, belfry spandrels, lantern urns, dormer rods, cornice volutes, knight spears, niche shelves, hood upstands, buttress niches, step nosings, tympanum pedestals, prophet plinths, plinth water table, side sills, ridge ornaments, spire crockets, parapet tips', () => {
  for (const s of ['Tower string-course gold bands', 'Tower side lancet hood balls', 'Spire mid-height crocket rings', 'Gallery balustrade newel balls', 'Belfry spandrel panels', 'Lantern base corner urns', 'Dormer finial rods', 'Wing cornice end volutes', 'Knight spear tips', 'Ground niche shelf stones', 'Upper window hood upstands', 'Buttress face niches', 'Portal step gilded nosings', 'Tympanum saint pedestals', 'Archivolt prophet plinths', 'Tower base plinth water table', 'Wing side window sills', 'Ridge tile end ornaments', 'Spire base pinnacle crocket balls', 'Lantern parapet gold tips']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 464-483: Broodhuis details — arch impost blocks, hood label stops, keystone caps, spandrel frames, sill trim, niche colonettes, clock counterweight/boss, dome foot blocks, dormer sills, gable caps, ridge flashing, portal rail/pedestals, gutter brackets, side keystones, course drips, halberd tips, ridge crosses, merlon tips', () => {
  for (const s of ['ground arch impost side blocks', 'gallery hood label stops', 'arcade keystone gold caps', 'spandrel relief bronze frames', 'upper sill gold trim', 'upper niche colonettes', 'clock counterweight', 'clock center boss', 'dome rib foot blocks', 'dormer window sills', 'gable step gold caps', 'pavilion ridge flashing', 'portal door top rail', 'portal attendant pedestals', 'eave gutter brackets', 'side window keystones', 'string course end dripstones', 'halberd gilded tips', 'ridge end cross', 'parapet merlon gold tips']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 484-503: square paving and street-furniture details — banded courses, kerb caps, name strips, crosswalks, wear patches, junction boxes, sign base plates, plaque hood returns, bollard plates, tactile end caps, patch diamonds, gully bars, expansion joints, sett bolts, stub rows, curb ramps, radial joints, kerb name stones, cable clips', () => {
  for (const s of ['banded paving courses', 'kerb chamfer caps', 'street-name paving strips', 'mouth crosswalk sett bands', 'corner wear patches', 'floodlight junction boxes', 'post base plates', 'plaque hood side returns', 'bollard base plates', 'tactile strip end caps', 'sett patch corner diamonds', 'gully grate bars', 'central expansion joints', 'portal sett ring bolts', 'sett star bolts', 'street stub sett rows', 'curb ramps at street mouths', 'central radial joints', 'kerb street-name stones', 'conduit cable clips']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 504-523: guild-house micro-detail set B — glazing muntins, shutter rails, pier pilaster strips, inner scrolls, attic frames, fascia panel, lintel line, cill drip edges, plinth groove, hip flashing, chimney collars, scallop ties, table trim, sign rail, reveal strips, gable urns, downpipe elbows, arch apex dots, fanlight sill, cornice scroll blocks', () => {
  for (const s of ["' window glazing muntins'", "' shutter bottom rails'", "' arcade pier pilaster strips'", "' gable inner scrolls'", "' attic window side frames'", "' cornice fascia panel'", "' door lintel gold line'", "' window cill gold drip edges'", "' plinth top drip groove'", "' gable hip flashing'", "' chimney stack collars'", "' awning scallop tie cords'", "' terrace table edge trim'", "' shop sign bottom rail'", "' reveal gold side strips'", "' gable base corner urns'", "' downpipe top elbows'", "' arcade arch apex dots'", "' fanlight sill'", "' cornice end scroll blocks'"]) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 524-543: Town Hall batch B — shaft corner ribs, sill bracket pairs, buttress gold bands, spire rib balls, pinnacle base rings, belfry springers, lantern cornices, valley flashing, canopy cheeks, jamb knight halos, tympanum inner ring, buttress gold strips, dormer side balls, gallery floor ring, blind-arch label stop, turret door hoods, merlon tips, balcony drip edge, halo rays', () => {
  for (const s of ['Tower shaft corner gold ribs', 'Upper window sill brackets (pair)', 'Buttress gold bands', 'Spire rib gilded balls', 'Gallery pinnacle base rings', 'Belfry arch springers', 'Lantern tier cornices', 'Wing-tower valley flashing', 'Canopy hood side cheeks', 'Portal jamb knight halo', 'Portal tympanum inner ring', 'Buttress face gold strips', 'Dormer pediment side balls', 'Gallery floor gold ring', 'Blind arch label stop', 'Corner turret door hood', 'Parapet merlon alternate gold tips', 'Wing balcony slab drip edge', 'Saint Michael halo rays']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 544-563: Broodhuis batch B — keystone apex caps, gallery sill dripstones, top-rail trim, archivolt feet, cornice corbels, shaft ring balls, side mullions, side hood, gable apex finial, Mary pedestal, halberd butts, springer label stops, plinth trim, gallery arch braces, clock glazing bars, dome apex ball, urn finials, oculus diagonals, downpipe brackets, corbel caps', () => {
  for (const s of ['gallery keystone apex caps', 'gallery sill dripstones', 'top rail gold trim', 'portal archivolt foot blocks', 'upper cornice corbels', 'shaft ring end balls', 'side window mullions', 'side entrance extra hood', 'gable apex gold finial', 'Virgin Mary pedestal', 'halberd butt spikes', 'springer label stops', 'plinth water table gold trim', 'gallery arch braces', 'clock glazing bars', 'dome apex gold ball', 'parapet urn finial balls', 'oculus diagonal tracery', 'downpipe bottom brackets', 'gallery corbel caps']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 564-583: square batch B — paving tone jitter, kerb shadow gaps, sign cap plates, plaque drip edges, bollard chains, tactile grooves, patch cross joints, gully screens, joint end blocks, ring diamonds, stub end caps, ramp cheeks, radial end blocks, name-stone bolts, junction lids, crosswalk ends, course pins, gap end blocks, floodlight lens rims', () => {
  for (const s of ['paving tone jitter slabs', 'facade kerb shadow gaps', 'post cap plates', 'plaque top drip edges', 'bollard chain rings', 'tactile center grooves', 'patch inner cross joints', 'gully trash screens', 'expansion joint end blocks', 'portal ring corner diamonds', 'Broodhuis star corner diamonds', 'street stub end caps', 'curb ramp side cheeks', 'radial joint end blocks', 'kerb name stone bolts', 'junction box lids', 'crosswalk end stones', 'banded course corner pins', 'kerb shadow gap end blocks', 'floodlight lens rims']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 584-603: guild-house set C — alternating quoins, glazing glints, impost gold caps, door architraves, crest bar, tile stagger joints, awning hinges, hinge knuckles, cornice drip, plinth chamfer, oculus sill, hood returns, pier base bands, threshold groove, pot vents, pediment urns, shopfront kick plates, attic cross bars, course corner balls, offset brackets', () => {
  for (const s of ["' alternating corner quoins'", "' window glazing glints'", "' arcade impost gold caps'", "' door architrave top'", "' gable crest bar'", "' roof tile stagger joints'", "' awning top hinge barrels'", "' shutter hinge knuckles'", "' cornice drip edge'", "' plinth chamfer'", "' gable oculus sill'", "' window hood side returns'", "' arcade pier gold base bands'", "' door threshold wear groove'", "' chimney pot vent slots'", "' gable pediment side urns'", "' shopfront kick plates'", "' attic window cross bars'", "' string course corner balls'", "' downpipe offset brackets'"]) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 604-623: Town Hall batch C — shaft corner crosses, lancet sill dripstones, buttress cap crosses, spire rib gold bands, gallery label stops, belfry sill brackets, parapet pinnacles, knight shield bosses, portal step cheeks, tympanum gold ring, niche top arcs, dormer gold strips, gallery drip ring, blind-niche pilasters, cornice end balls, trefoil centers, canopy finials, Michael pedestal collar, dragon crest, gallery gold rail', () => {
  for (const s of ['Tower shaft corner crosses', 'Front lancet sill dripstones', 'Buttress cap gold crosses', 'Spire rib gold bands', 'Gallery arch label stops', 'Belfry window sill brackets', 'Wing parapet corner pinnacles', 'Knight shield bosses', 'Portal step side cheek', 'Portal tympanum outer gold ring', 'Ground niche top gold arcs', 'Dormer cheek gold strips', 'Gallery drip edge ring', 'Blind niche side pilasters', 'Wing cornice gold end balls', 'Arcade trefoil gold centers', 'Canopy side finials', 'Saint Michael pedestal collar', 'Saint Michael dragon head crest', 'Gallery balustrade gold rail']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 624-643: Broodhuis batch C — keystone gold caps, gallery glints, door mullions, shaft side sills, crest side balls, pavilion flashings, cornice drip edge, gallery newels, clock hand tips, dome apex collar, dormer apex dots, side threshold, merlon cheeks, arch apex dots, clock inner ring, plinth gold caps, gutter end caps, niche gold caps, side hood blocks, gable panel borders', () => {
  for (const s of ['arcade keystone gold caps', 'gallery window glints', 'portal door mullions', 'shaft side window sills', 'gable crest side balls', 'pavilion corner flashings', 'upper cornice drip edge', 'first-gallery newel posts', 'clock hand gold tips', 'dome apex collar', 'dormer apex gold dots', 'side door threshold', 'merlon side cheeks', 'gallery arch apex dots', 'clock inner ring', 'plinth corner gold caps', 'eave gutter end caps', 'gallery niche gold caps', 'side hood side blocks', 'gable panel top gold border']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 644-663: square batch C — course chamfers, kerb bolts, sign mid collars, plaque bottom drips, chain swags, tactile side grooves, patch gold dots, gully side walls, joint cheeks, ring diamonds, star diamonds, stub cheeks, ramp nosings, radial hub, name-stone cheeks, cable entries, crosswalk grooves, gold pins, shadow stones, bracket bolts', () => {
  for (const s of ['course edge chamfers', 'kerb bolt heads', 'post mid collars', 'plaque bottom drip edges', 'bollard chain mid swags', 'tactile side grooves', 'patch gold corner dots', 'gully side walls', 'expansion joint side cheeks', 'portal ring inner diamonds', 'Broodhuis star inner diamonds', 'stub sett row side cheeks', 'curb ramp top nosings', 'central radial hub stone', 'kerb name stone cheeks', 'junction box cable entries', 'crosswalk center grooves', 'banded course gold pins', 'kerb shadow center stones', 'floodlight bracket bolts']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 664-683: guild-house set D — gable edge coping, reveal shelves, arch gold lines, fanlight side bars, modillion tips, plinth drip channels, attic gold surrounds, ridge gold pins, valance ties, sign chains, shutter mid rails, oculus diagonals, pier top rings, pot smoke caps, fanlight hub, course mid balls, pediment gold frame, sill gold drops, eave drip line, threshold strip', () => {
  for (const s of ["' gable edge coping left'", "' window reveal bottom shelves'", "' arcade arch inner gold lines'", "' fanlight side bars'", "' modillion gold tips'", "' plinth side drip channels'", "' attic window gold surrounds'", "' roof ridge gold pins'", "' valance side ties'", "' shop sign side chains'", "' shutter mid rails'", "' oculus gold diagonals'", "' arcade pier top gold rings'", "' chimney pot smoke caps'", "' fanlight gold hub'", "' string course gold mid balls'", "' pediment inner gold frame top'", "' sill center gold drops'", "' eave gold drip line'", "' threshold gold strip'"]) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 684-703: Town Hall batch D — string-course crosses, hood apex balls, canopy beads, spire finial balls, belfry apex dots, pinnacle rings, window glints, hood bead row, saint/prophet halos, blind-arch frame, turret lintels, dormer sill lines, parapet rims, plinth balls, side glints, baluster tops, sword grip wraps, dragon ribs, lantern crown balls', () => {
  for (const s of ['String course gold crosses', 'Upper hood apex gold balls', 'Canopy front gold beads', 'Spire base pinnacle finial balls', 'Belfry arch apex gold dots', 'Gallery pinnacle shaft gold rings', 'Wing window glass glints', 'Portal hood gold bead row', 'Tympanum saint halos', 'Archivolt prophet halos', 'Blind arch gold top frame', 'Turret door gold lintel', 'Dormer sill gold lines', 'Parapet opening gold rims', 'Tower base plinth corner balls', 'Wing side window gold glints', 'Balcony baluster gold tops', 'Sword gold grip wraps', 'Dragon wing gold ribs', 'Lantern crown side balls']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 704-723: Broodhuis batch D — arch inner gold lines, hood apex balls, portal step nosings, shaft lancet gold sills, dome rib tips, gable side strips, cornice gold fascia, gallery gold mid rail, standard-bearer halos, side threshold, urn gold rims, pier top rings, oculus inner ring, dormer side balls, clock outer ring, gutter hangers, plinth gold dots, springer caps, canopy beads, tower plinth ring', () => {
  for (const s of ['arcade arch inner gold lines', 'gallery hood apex balls', 'portal step gold nosings', 'shaft front lancet gold sills', 'dome rib gold tips', 'gable side gold strips', 'upper cornice gold fascia', 'gallery balustrade gold mid rail', 'standard-bearer halos', 'side door gold threshold', 'parapet urn gold rims', 'pier top gold rings', 'gable oculus inner gold ring', 'dormer pediment side balls', 'clock gold outer ring', 'gutter gold hangers', 'plinth rustication gold dots', 'gallery springer gold caps', 'Mary canopy gold beads', 'tower plinth gold ring']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 724-743: square batch D — polish streaks, kerb wear grooves, sign shadow bases, plaque gold studs, chain end links, tactile bolts, patch notches, gully outlets, joint fillers, ring gold centers, star gold centers, stub gold pins, ramp bolts, radial gold rim, name-stone gold borders, box gold hinges, crosswalk gold edges, chip gold pins, shadow gold line, shield gold rims', () => {
  for (const s of ['desire-line polish streaks', 'kerb top wear grooves', 'sign shadow bases', 'plaque corner gold studs', 'bollard chain end links', 'tactile bolt heads', 'patch border notches', 'gully outlet pipes', 'expansion joint fillers', 'portal ring gold centers', 'Broodhuis star gold centers', 'stub sett gold pins', 'curb ramp bolts', 'radial circle gold rim', 'name stone gold borders', 'junction box gold hinges', 'crosswalk gold edges', 'paving chip gold pins', 'kerb shadow gold line', 'glare shield gold rims']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 744-763: guild-house set E \u2014 gable crest volutes, window aprons, keystone side blocks, door hood beads, plinth chamfers, chimney gold bands, awning rod finials, shutter strap loops, cornice fascia line, gable base rail, rear eave flashing, downpipe collars, transom bars, fanlight bosses, string-course caps, attic hood dots, cornice coping balls, threshold pins, valance end balls, gable nosing pins', () => {
  for (const s of ['gable crest gold volutes', 'window apron stone panels', 'arcade keystone side gold blocks', 'door hood gold bead row', 'plinth corner chamfer stones', 'chimney stack gold bands', 'awning front rod gold finials', 'shutter strap gold loops', 'cornice fascia gold line', 'gable base top gold rail', 'rear eave gold valley flashing', 'downpipe mid gold collars', 'shopfront transom gold bars', 'fanlight corner gold bosses', 'string course end gold caps', 'attic hood gold apex dots', 'cornice coping gold balls', 'threshold gold pin dots', 'awning valance end gold balls', 'stepped gable gold nosing pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 764-783: Town Hall batch E \u2014 buttress toe pins, weathering seams, spire base rings, sill drip noses, hood apex beads, arcade mid balls, knight halo rings, string-course corner blocks, tower corner strips, portal step nosings, wing fascia lines, drip end tips, balcony rail posts, gargoyle lip tips, blind-arch bead, merlon base line, spire pinnacle tips, louver top rails, lantern bead ring, sword tip ball', () => {
  for (const s of ['Buttress plinth gold toe pins', 'Buttress weathering gold seam', 'Pinnacle spire base gold rings', 'Lancet sill gold drip noses', 'Lancet hood gold apex beads', 'Arcade string course gold mid balls', 'Knight statue gold halo rings', 'Tower string course gold corner blocks', 'Tower front corner gold edge strips', 'Portal step gold side nosings', 'Wing cornice gold fascia lines', 'Wing cornice drip gold end tips', 'Lancet balcony gold rail posts', 'Pinnacle gargoyle gold lip tips', 'Blind arch label gold bead', 'Parapet merlon gold base line', 'Spire base pinnacle gold tips', 'Belfry louver gold top rails', 'Lantern crown gold bead ring', 'Saint Michael sword tip gold ball']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 784-803: Broodhuis batch E \u2014 arcade keystone beads, gallery sill drops, upper hood side balls, niche base plates, balustrade caps, dentil tips, dormer finials, ridge balls, shaft corner strips, octagon beads, clock ticks, dome finial, side-door lintel beads, plinth edge, voussoir caps, gable step nosings, eave coping balls, portal niche halo, string-course caps, lancet hood beads', () => {
  for (const s of ['arcade keystone gold beads', 'gallery sill gold drops', 'upper hood gold side balls', 'niche statue gold base plates', 'balustrade gold caps', 'dentil gold tips', 'dormer gold finials', 'roof ridge gold balls', 'shaft corner gold strips', 'octagon corner gold beads', 'clock minute gold ticks', 'dome gold finial ball', 'side door lintel gold beads', 'plinth top gold edge', 'gallery voussoir gold caps', 'gable step gold nosings', 'eave coping gold balls', 'portal niche gold halo', 'string course end gold caps', 'shaft lancet hood gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 804-823: square batch E \u2014 street-mouth fan centers, bollard cap tips, bollard base rings, kerb end pins, crosswalk studs, tactile end dots, Town Hall star rays, Broodhuis star rays, joint pins, corner blocks, gully bolts, floodlight bolts, conduit clips, sign corner bolts, UNESCO studs, desire-line pins, central hub, stub end caps, ramp cheek dots, perimeter corner markers', () => {
  for (const s of ['street-mouth fan gold centers', 'bollard cap gold tips', 'bollard base gold rings', 'kerb end gold pins', 'crosswalk gold studs', 'tactile end gold dots', 'Town Hall star gold rays', 'Broodhuis star gold rays', 'joint gold pins', 'corner stone gold blocks', 'gully grate gold bolts', 'floodlight bracket gold bolts', 'conduit clip gold dots', 'sign board corner gold bolts', 'UNESCO plaque gold studs', 'desire-line gold pins', 'central radial gold hub', 'street stub gold end caps', 'ramp cheek gold dots', 'perimeter corner gold markers']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 824-843: guild-house set F \u2014 window corner bosses, pier base rings, shopfront sill edges, door hinge straps, oculus spokes, modillion dots, quoin pins, roof ridge strip, awning pole shoes, mullion bosses, attic hinge pins, plinth edge, downpipe flares, kick plate, cornice beads, oculus apex ball, string-course drops, awning stripe edges, sill end caps, soffit front edges', () => {
  for (const s of ['window frame gold corner bosses', 'arcade pier base gold rings', 'shopfront sill gold edge line', 'door leaf gold hinge straps', 'gable oculus gold spokes', 'modillion under gold dots', 'quoin mid gold pins', 'roof cap gold ridge strip', 'awning pole gold base shoes', 'mullion center gold bosses', 'attic shutter gold hinge pins', 'plinth top gold edge strip', 'downpipe shoe gold flares', 'door gold kick plate', 'cornice top gold bead row', 'oculus hood gold apex ball', 'string course center gold drops', 'awning stripe gold edge lines', 'window sill gold end caps', 'arcade soffit gold front edge']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 844-863: Town Hall batch F \u2014 lancet mullion bosses, moulding top beads, sill drip edges, balcony top rails, niche back rings, buttress plinth plates, wing plinth lines, tower buttress toe pins, portal strap hinges, lantern cage bars, gallery spire tips, lantern turret balls, spire ring dots, dragon spine scales, halo inner ring, cornice end caps, merlon flank pins, pier mid bands, tympanum halo dots, shaft window hood beads', () => {
  for (const s of ['Lancet mullion gold center bosses', 'Lancet moulding gold top beads', 'Gothic sill gold drip edges', 'Stone balcony gold top rails', 'Facade niche gold back rings', 'Buttress plinth gold front plates', 'Wing plinth gold top lines', 'Tower base buttress gold toe pins', 'Portal door gold strap hinges', 'Portal lantern gold cage bars', 'Gallery pinnacle spire gold tips', 'Lantern turret spire gold balls', 'Spire rib gold ring dots', 'Dragon spine gold scales', 'Saint Michael halo inner gold ring', 'Wing cornice end gold caps', 'Merlon flank gold pins', 'Arcade pier mid gold bands', 'Tympanum saint gold halo dots', 'Tower shaft window hood gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 864-883: Broodhuis batch F \u2014 arcade voussoir caps, gallery keystone beads, upper sill lines, niche finials, balustrade base rail, modillion dots, dormer sill lines, snow-guard lines, shaft mid ring, octagon posts, dome base ring, clock pivot, archivolt beads, plinth mid line, springer plates, oculus glazing bars, spear tips, urn finials, cornice corner blocks, lancet side beads', () => {
  for (const s of ['ground arcade voussoir gold caps', 'gallery keystone gold beads', 'upper window sill gold lines', 'niche statue gold finials', 'balustrade gold base rail', 'cornice modillion gold dots', 'dormer sill gold lines', 'roof snow guard gold lines', 'tower shaft mid gold ring', 'octagon gallery gold posts', 'dome base gold ring', 'clock gold pivot boss', 'portal archivolt gold beads', 'plinth gold mid line', 'gallery springer gold plates', 'gable oculus gold glazing bars', 'standard-bearer spear gold tips', 'parapet urn gold finials', 'cornice corner gold blocks', 'shaft lancet side gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 884-903: square batch F \u2014 course end pins, banded row pins, street-name studs, gully bolts, lens dots, junction hinge pins, crosswalk center studs, ramp cheek lines, forecourt ring pins, diagonal joint pins, wear patch studs, tactile mid dots, chain swag drops, stub row separators, kerb end caps, expansion end studs, corner center dots, frontage cross centers, perimeter edge lines', () => {
  for (const s of ['course end gold pins', 'banded row gold pins', 'street-name strip gold studs', 'gully cover gold bolts', 'floodlight lens gold dots', 'junction box gold hinge pins', 'crosswalk center gold studs', 'ramp cheek gold lines', 'Town Hall forecourt ring gold pins', 'Broodhuis forecourt ring gold pins', 'diagonal joint gold pins', 'wear patch gold corner studs', 'tactile strip gold mid dots', 'chain swag gold mid drops', 'street stub gold row separators', 'kerb shadow gold end caps', 'expansion joint gold end studs', 'corner stone gold center dots', 'frontage sett cross gold centers', 'perimeter gold edge lines']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 904-923: guild-house set G \u2014 window mid beads, arcade top corners, lintel under beads, door jamb beads, gable corner blocks, roof front edge, chimney pot rims, tie rope knots, pilaster strips, string-course boss, oculus outer ring, attic frame corners, plinth corner blocks, downpipe hoppers, cornice bead row, shutter bottom rails, pier plinth blocks, gable shoulder volutes, glass glint streaks, transom bars', () => {
  for (const s of ['window frame mid gold beads', 'arcade opening gold top corners', 'arcade lintel under gold beads', 'door jamb gold beads', 'gable base gold corner blocks', 'roof cap gold front edge', 'chimney pot gold rims', 'awning tie rope gold knots', 'shopfront pilaster gold strips', 'string course center gold boss', 'gable oculus outer gold ring', 'attic window frame gold corners', 'plinth corner gold blocks', 'downpipe top gold hoppers', 'cornice underside gold bead row', 'shutter bottom gold rails', 'arcade pier base gold plinth blocks', 'gable base shoulder gold volutes', 'window glass gold glint streaks', 'door transom gold bars']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 924-943: Town Hall batch G \u2014 oculus center rings, moulding base blocks, buttress seam pins, knight pauldrons, cornice underside beads, tower string-course balls, plaque studs, lantern cap, bell clapper, lantern pier rings, spire spring beads, dragon eyes, robe hem beads, fascia beads, merlon inner lines, arch apex beads, shaft sill plates, dormer crest pins, gargoyle eyes, lightning rod tip', () => {
  for (const s of ['Lancet oculus gold center rings', 'Lancet moulding base gold blocks', 'Buttress center gold seam pins', 'Knight statue gold pauldron balls', 'Wing cornice underside gold beads', 'Tower string course front gold balls', 'Portal plaque corner gold studs', 'Portal lantern gold top cap', 'Belfry bell gold clapper ball', 'Lantern pier base gold rings', 'Spire rib spring gold beads', 'Dragon gold eye dots', 'Saint Michael robe hem gold beads', 'Wing cornice fascia gold beads', 'Merlon inner gold lines', 'Arcade arch apex gold beads', 'Tower shaft window sill gold plates', 'Wing roof dormer gold crest pins', 'Gargoyle gold eye dots', 'Spire lightning rod gold tip']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 944-963: Broodhuis batch G \u2014 pier base plates, balustrade top rail, niche canopy apex balls, top window corners, cornice top beads, dormer side pins, ridge clips, shaft window mid beads, octagon mid ring, dome meridians, clock hand tips, portal door straps, gable step pins, parapet mid rail, side-door nosing, gallery arch inner lines, plinth bottom line, upper string line, tower base corner pins, gable apex ball', () => {
  for (const s of ['arcade pier base gold plates', 'balustrade gold top rail', 'niche canopy gold apex balls', 'top window gold corners', 'cornice top gold beads', 'dormer side gold pins', 'roof ridge gold clips', 'shaft window mid gold beads', 'octagon mid gold ring', 'dome meridian gold lines', 'clock hand gold tips', 'portal door gold straps', 'gable step center gold pins', 'parapet gold mid rail', 'side door step gold nosing', 'gallery arch inner gold lines', 'plinth bottom gold line', 'upper storey gold string line', 'tower base corner gold pins', 'gable apex gold ball']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 964-983: square batch G \u2014 cobble speckle pins, kerb face lines, threshold studs, tactile side dots, floodlight pole rings, junction lid lines, gully wall caps, crosswalk side rails, forecourt corner dots, central inlay ring, wear center dots, stub edge pins, chain swag rings, ramp center studs, sign post beads, UNESCO top studs, diagonal mid pins, side perimeter lines, center compass star', () => {
  for (const s of ['cobble speckle gold pins', 'kerb face gold top lines', 'threshold gold studs', 'tactile side gold dots', 'floodlight pole base gold rings', 'junction box gold lid lines', 'gully wall gold caps', 'crosswalk side gold rails', 'Town Hall forecourt corner gold dots', 'Broodhuis forecourt corner gold dots', 'central inlay gold ring', 'wear area center gold dots', 'street stub edge gold pins', 'chain swag gold rings', 'curb ramp center gold studs', 'sign post gold mid beads', 'UNESCO plaque top gold studs', 'diagonal mid gold pins', 'side perimeter gold lines', 'center compass star gold arms']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 984-1000: guild-house set H (final) \u2014 window latch pins, pier capital beads, bulkhead panels, door ring pull, gable finial ball, cornice end volutes, quoin base plates, downpipe spouts, valance scallop beads, curtain rod ends, string-course corner beads, roof end finials, plinth drip edge, oculus sill bead, sign brackets, cartouche studs, corner finial crowns', () => {
  for (const s of ['window gold latch pins', 'arcade pier capital gold beads', 'shopfront bulkhead gold panels', 'door gold ring pull', 'gable finial gold ball', 'cornice end gold volutes', 'quoin base gold plates', 'downpipe outlet gold spouts', 'awning valance scallop gold beads', 'window curtain rod gold ends', 'string course corner gold beads', 'roof end gold finial balls', 'plinth face gold drip edge', 'gable oculus sill gold bead', 'shopfront sign gold brackets', 'name cartouche gold studs', 'corner finial gold crowns']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1001-1020: guild-house set I \u2014 window reveal inner lines, pier mid volutes, shopfront kick rails, door escutcheon, modillion flank dots, quoin crown balls, pediment crest, roof hip pins, awning hinge barrels, shutter mid rails, fanlight spokes, string-course reveals, attic hood returns, plinth chamfer line, downpipe strap bands, chimney crown pots, pane corner glints, soffit corner blocks, door hood scrolls, cornice top volutes', () => {
  for (const s of ['window reveal gold inner lines', 'arcade pier mid gold volutes', 'shopfront kick gold rails', 'door gold escutcheon plate', 'modillion flank gold dots', 'quoin top gold crown balls', 'pediment center gold crest', 'roof hip gold pins', 'awning head gold hinge barrels', 'shutter mid gold rails', 'fanlight radial gold spokes', 'string course reveal gold strips', 'attic hood gold side returns', 'plinth top chamfer gold line', 'downpipe high gold strap bands', 'chimney crown gold pots', 'window pane corner gold glints', 'arcade soffit corner gold blocks', 'door hood gold side scrolls', 'cornice top corner gold volutes']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1021-1040: Town Hall batch H \u2014 lancet glass glints, buttress cap crosses, string-course end beads, knight shield bosses, wing cornice top beads, tower string side blocks, portal tread lines, louver side posts, lantern parapet balls, spire crochet balls, dragon claw tips, sword guard, merlon top lines, pier foot chamfers, hood side returns, balcony bottom rails, niche shelves, shaft window flank beads, plinth end blocks, parapet corner crests', () => {
  for (const s of ['Lancet glass diagonal gold glints', 'Buttress cap gold crosses', 'Arcade string course end gold beads', 'Knight statue gold shield bosses', 'Wing cornice top gold beads', 'Tower string course side gold blocks', 'Portal step gold tread lines', 'Belfry louver gold side posts', 'Lantern parapet mid gold balls', 'Spire rib crochet gold balls', 'Dragon claw gold tips', 'Saint Michael sword gold guard', 'Merlon top gold lines', 'Arcade pier foot gold chamfers', 'Lancet hood gold side returns', 'Stone balcony bottom gold rails', 'Facade niche gold shelf plates', 'Tower shaft window flank gold beads', 'Wing plinth end gold blocks', 'Parapet corner gold crest balls']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1041-1060: Broodhuis batch H \u2014 arcade springer beads, newel balls, upper window reveals, niche canopy side balls, cornice bottom beads, dormer cheek pins, eave drip tips, shaft window frames, octagon parapet balls, dome base beads, clock hub ring, portal door studs, gable side pins, parapet urn balls, side door hinges, gallery arch apex dots, plinth corner dots, cornice end beads, bearer belt bands, oculus sill beads', () => {
  for (const s of ['arcade springer gold beads', 'balustrade newel gold balls', 'upper window reveal gold lines', 'niche canopy side gold balls', 'cornice bottom gold beads', 'dormer cheek gold pins', 'eave drip gold tips', 'shaft window gold frames', 'octagon parapet gold balls', 'dome base gold beads', 'clock hand hub gold ring', 'portal door gold studs', 'gable side center gold pins', 'parapet corner urn gold balls', 'side door hinge gold straps', 'gallery arch apex gold dots', 'plinth corner gold dots', 'cornice end gold beads', 'standard-bearer belt gold bands', 'gable oculus sill gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1061-1080: square batch H \u2014 cobble speckle rows, kerb bolt heads, threshold corner balls, tactile side rows, pole mid collars, junction corner screws, gully end bars, crosswalk edge studs, forecourt inner rings, cardinal dots, wear patch frames, stub mid dots, chain link beads, ramp edge studs, sign base rings, plaque flank studs, diagonal cross pins, perimeter mid pins, center hub ball', () => {
  for (const s of ['cobble speckle row gold pins', 'kerb bolt gold heads', 'threshold corner gold balls', 'tactile side row gold dots', 'floodlight pole mid gold collars', 'junction box corner gold screws', 'gully end gold bars', 'crosswalk edge gold studs', 'Town Hall forecourt inner gold ring', 'Broodhuis forecourt inner gold ring', 'central ring cardinal gold dots', 'wear patch frame gold pins', 'street stub mid gold dots', 'chain link gold beads', 'ramp edge gold studs', 'sign post base gold rings', 'UNESCO plaque flank gold studs', 'diagonal cross gold pins', 'side perimeter mid gold pins', 'center star gold hub ball']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1081-1100: guild-house set J \u2014 hood apex drops, pier capital volutes, shopfront head rails, threshold wear strip, cornice drip tips, alternating quoin pins, gable side pins, roof front drip line, valance mid beads, shutter top hinge balls, fanlight rim ring, string-course side beads, attic hood underside dots, plinth chamfer dots, downpipe elbow collars, chimney flashing rings, pane mid glints, keystone apex dots, door panel mouldings, cornice top corner pins', () => {
  for (const s of ['window hood gold apex drops', 'arcade pier capital gold volutes', 'shopfront head gold rails', 'door threshold wear gold strip', 'cornice drip tip gold drops', 'quoin alternating gold pins', 'gable side edge gold pins', 'roof front drip gold line', 'awning valance mid gold beads', 'shutter top hinge gold balls', 'fanlight rim gold ring', 'string course side gold beads', 'attic hood underside gold dots', 'plinth mid chamfer gold dots', 'downpipe elbow gold collars', 'chimney flashing base gold rings', 'window pane mid gold glints', 'arcade keystone apex gold dots', 'door leaf panel gold mouldings', 'cornice top corner gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1101-1120: Town Hall batch I \u2014 sill end blocks, buttress plinth lines, arch crown beads, knight sword tips, wing cornice fascia lines, tower string front lines, portal mid rail, bell clapper rod, lantern crown beads, spire tie balls, dragon horn tips, halo outer ring, merlon inner lines, pier neck rings, hood inner lines, balcony side cheeks, niche top arcs, shaft window mid frames, plinth corner dots, parapet corner balls', () => {
  for (const s of ['Lancet sill end gold blocks', 'Buttress plinth face gold lines', 'Arcade arch crown gold beads', 'Knight statue sword gold tips', 'Wing cornice top gold fascia lines', 'Tower string course front gold lines', 'Portal door mid gold rail', 'Belfry bell clapper gold rod', 'Lantern crown top gold beads', 'Spire high rib gold tie balls', 'Dragon horn gold tips', 'Saint Michael halo outer gold ring', 'Merlon inner top gold lines', 'Arcade pier neck gold rings', 'Lancet hood inner gold lines', 'Stone balcony side gold cheeks', 'Facade niche top gold arcs', 'Tower shaft window mid gold frames', 'Wing plinth top corner gold dots', 'Parapet corner cross gold balls']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1121-1140: Broodhuis batch I \u2014 ground arcade top beads, gallery sill drops, upper window top beads, niche shelf pins, cornice top corner beads, dormer top beads, roof valley pins, shaft side beads, octagon mid beads, dome apex ring, clock numeral dots, portal hood bead, gable mid beads, parapet rail ends, side door threshold pins, gallery arch foot beads, rustication course pins, upper storey end beads, bearer shoulder pins, oculus rim dots', () => {
  for (const s of ['ground arcade top gold beads', 'gallery sill gold drops', 'upper window top gold beads', 'niche shelf side gold pins', 'cornice top corner gold beads', 'dormer top gold beads', 'roof valley gold pins', 'shaft side gold beads', 'octagon mid gold beads', 'dome apex gold ring', 'clock numeral gold dots', 'portal hood gold bead', 'gable mid side gold beads', 'parapet rail end gold balls', 'side door threshold gold pins', 'gallery arch foot gold beads', 'rustication course gold pins', 'upper storey end gold beads', 'bearer shoulder gold pins', 'oculus rim gold dots']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1141-1160: square batch I \u2014 cobble row end caps, kerb top bead row, threshold mid studs, tactile bump tips, floodlight lens rings, junction top studs, gully mid bars, crosswalk mid dots, forecourt diamond pins, intercardinal dots, wear patch mid pins, stub quarter pins, chain end beads, ramp mid studs, sign top studs, plaque bottom studs, diagonal quarter pins, perimeter inner dots, compass arm tips', () => {
  for (const s of ['cobble row end gold caps', 'kerb top gold bead row', 'threshold mid gold studs', 'tactile bump gold tips', 'floodlight lens gold rings', 'junction box top gold studs', 'gully mid gold bars', 'crosswalk mid gold dots', 'Town Hall forecourt diamond gold pins', 'Broodhuis forecourt diamond gold pins', 'central ring intercardinal gold dots', 'wear patch mid gold pins', 'street stub quarter gold pins', 'chain end gold beads', 'ramp mid gold studs', 'sign board top gold studs', 'UNESCO plaque bottom gold studs', 'diagonal quarter gold pins', 'perimeter inner corner gold dots', 'compass star arm gold tips']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1161-1180: guild-house set K \u2014 sill horn blocks, pier inner base rings, shopfront sign rails, door top hinge balls, cornice top inner line, quoin face dots, gable attic sill line, roof ridge end balls, awning side tie beads, shutter mid hinge pins, fanlight spoke ends, string-course top beads, attic window mid bars, plinth top row pins, downpipe shoe rings, chimney ladder rungs, reveal side beads, arcade inner reveal lines, fanlight mid bar, modillion top dots', () => {
  for (const s of ['window sill horn gold blocks', 'arcade pier inner base gold rings', 'shopfront sign gold rails', 'door top hinge gold balls', 'cornice top inner gold line', 'quoin face gold dots', 'gable attic sill gold line', 'roof ridge end gold balls', 'awning side tie gold beads', 'shutter mid hinge gold pins', 'fanlight spoke end gold balls', 'string course top center gold beads', 'attic window mid gold bars', 'plinth top row gold pins', 'downpipe shoe gold rings', 'chimney ladder gold rungs', 'window reveal side gold beads', 'arcade inner reveal gold lines', 'fanlight mid gold bar', 'modillion top gold dots']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1181-1200: Town Hall batch J \u2014 lancet vertical glints, buttress face seam pins, pier capital face beads, knight helmet plumes, wing cornice drip beads, tower string top beads, portal lower rail, louver mid bars, lantern pier mid beads, spire base ring beads, dragon wing tips, Michael pedestal balls, merlon flank beads, string-course top pins, sill mid beads, balcony corner balls, niche base beads, shaft window top beads, plinth face pins, parapet inner corner balls', () => {
  for (const s of ['Lancet glass vertical gold glints', 'Buttress face gold seam pins', 'Arcade pier capital face gold beads', 'Knight helmet plume gold tips', 'Wing cornice drip gold beads', 'Tower string course top gold beads', 'Portal door lower gold rail', 'Belfry louver mid gold bars', 'Lantern pier mid gold beads', 'Spire base ring gold beads', 'Dragon wing tip gold beads', 'Saint Michael pedestal gold balls', 'Merlon flank gold beads', 'Arcade string course top gold pins', 'Lancet sill mid gold beads', 'Stone balcony corner gold balls', 'Facade niche base gold beads', 'Tower shaft window top gold beads', 'Wing plinth face gold pins', 'Parapet inner corner gold balls']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1201-1220: Broodhuis batch J \u2014 pier face beads, gallery sill end caps, upper window side beads, niche base pins, cornice fascia bead row, dormer sill beads, eave end balls, shaft top ring, octagon base beads, dome rib foot beads, clock rim beads, portal side beads, gable panel side dots, parapet top beads, side door flank pins, gallery arch mid beads, plinth top edge pins, upper band beads, bearer foot pins, oculus top bead', () => {
  for (const s of ['arcade pier face gold beads', 'gallery sill end gold caps', 'upper window side gold beads', 'niche base gold pins', 'cornice fascia gold bead row', 'dormer sill gold beads', 'eave end gold balls', 'shaft top gold ring', 'octagon base gold beads', 'dome rib foot gold beads', 'clock rim gold beads', 'portal side gold beads', 'gable panel side gold dots', 'parapet top gold beads', 'side door flank gold pins', 'gallery arch mid gold beads', 'plinth top edge gold pins', 'upper band gold beads', 'bearer foot gold pins', 'oculus top gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1221-1240: square batch J \u2014 cobble stagger pins, kerb mid bead row, threshold inner pins, tactile strip mid beads, floodlight bracket top beads, junction flank pins, gully flank pins, crosswalk inner dots, forecourt outer rings, central ring outer dots, wear patch inner pins, stub far edge dots, chain inner swag beads, ramp top studs, sign board mid studs, plaque mid studs, diagonal end dots, perimeter top beads, compass diagonal arms', () => {
  for (const s of ['cobble stagger gold pins', 'kerb mid gold bead row', 'threshold inner gold pins', 'tactile strip mid gold beads', 'floodlight bracket top gold beads', 'junction box flank gold pins', 'gully flank gold pins', 'crosswalk inner gold dots', 'Town Hall forecourt outer gold ring', 'Broodhuis forecourt outer gold ring', 'central ring outer gold dots', 'wear patch inner gold pins', 'street stub far edge gold dots', 'chain inner swag gold beads', 'ramp top gold studs', 'sign board mid gold studs', 'UNESCO plaque mid gold studs', 'diagonal end gold dots', 'perimeter top gold beads', 'compass star diagonal gold arms']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1241-1260: guild-house set L \u2014 reveal top beads, pier neck rings, shopfront kick top lines, door frame corner dots, cornice underside edge beads, quoin row top pins, gable base sill line, roof cap ridge pins, awning rod mid beads, shutter mid side pins, fanlight outer rim ring, string-course side top beads, attic hood top dots, plinth face mid beads, downpipe low collars, chimney mid bands, pane lower glints, keystone flank beads, ring pull backing plate, cornice top mid pins', () => {
  for (const s of ['window reveal top gold beads', 'arcade pier neck gold rings', 'shopfront kick top gold lines', 'door frame corner gold dots', 'cornice underside edge gold beads', 'quoin row top gold pins', 'gable base sill gold line', 'roof cap ridge gold pins', 'awning front rod mid gold beads', 'shutter mid side hinge gold pins', 'fanlight outer rim gold ring', 'string course side top gold beads', 'attic hood top side gold dots', 'plinth face mid gold beads', 'downpipe low gold collars', 'chimney mid gold bands', 'window pane lower gold glints', 'arcade keystone flank gold beads', 'ring pull backing gold plate', 'cornice top mid gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1261-1280: Town Hall batch K \u2014 lancet horizontal glints, buttress top cap pins, pier base top beads, knight spear butt beads, wing cornice top end balls, tower string side end balls, portal top rail, louver bottom rails, lantern parapet top beads, spire low ring balls, dragon tail bead, halo mid beads, merlon top center beads, arch inner beads, hood top beads, balcony top mid beads, niche mid pins, shaft window base beads, plinth bottom pins, parapet crest line ends', () => {
  for (const s of ['Lancet glass horizontal gold glints', 'Buttress top cap gold pins', 'Arcade pier base top gold beads', 'Knight spear butt gold beads', 'Wing cornice top end gold balls', 'Tower string course side end gold balls', 'Portal door top gold rail', 'Belfry louver bottom gold rails', 'Lantern parapet top gold beads', 'Spire low rib gold ring balls', 'Dragon tail tip gold bead', 'Saint Michael halo mid gold beads', 'Merlon top center gold beads', 'Arcade arch inner gold beads', 'Lancet hood top gold beads', 'Stone balcony top mid gold beads', 'Facade niche mid gold pins', 'Tower shaft window base gold beads', 'Wing plinth bottom gold pins', 'Parapet crest line end gold blocks']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1281-1300: Broodhuis batch K \u2014 arcade arch inner beads, gallery sill mid beads, upper window sill beads, niche mid pins, cornice top edge line, dormer base pins, roof slope mid pins, shaft front beads, octagon top beads, dome rib mid beads, clock hand beads, portal step flank beads, gable panel top dots, parapet mid bead row, side door top bead, baluster mid beads, plinth face bead row, upper band end beads, bearer cape pins, oculus bottom bead', () => {
  for (const s of ['arcade arch inner gold beads', 'gallery sill mid gold beads', 'upper window sill gold beads', 'niche mid gold pins', 'cornice top edge gold line', 'dormer base gold pins', 'roof slope mid gold pins', 'shaft front gold beads', 'octagon top gold beads', 'dome rib mid gold beads', 'clock hand gold beads', 'portal step flank gold beads', 'gable panel top gold dots', 'parapet mid gold bead row', 'side door top gold bead', 'baluster mid gold beads', 'plinth face gold bead row', 'upper band end gold beads', 'bearer cape gold pins', 'oculus bottom gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1301-1320: square batch K \u2014 cobble alternate pins, kerb bottom bead row, threshold edge pins, tactile end bead row, conduit beads, junction base pins, gully top pins, crosswalk corner dots, forecourt mid rings, central ring inner dots, wear diagonal pins, stub mid edge dots, chain center beads, ramp bottom studs, sign post top beads, plaque top edge studs, diagonal mid beads, perimeter bottom beads, center star inner hub ring', () => {
  for (const s of ['cobble alternate gold pins', 'kerb bottom gold bead row', 'threshold edge gold pins', 'tactile end gold bead row', 'conduit gold beads', 'junction box base gold pins', 'gully top gold pins', 'crosswalk corner gold dots', 'Town Hall forecourt mid gold ring', 'Broodhuis forecourt mid gold ring', 'central ring inner gold dots', 'wear patch diagonal gold pins', 'stub mid edge gold dots', 'chain center gold beads', 'ramp bottom gold studs', 'sign post top gold beads', 'UNESCO plaque top edge gold studs', 'diagonal mid gold beads', 'perimeter bottom gold beads', 'center star inner hub gold ring']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1321-1340: guild-house set M \u2014 lintel beads, pier base mid rings, shopfront mid panel lines, door bottom hinge pins, cornice top side beads, quoin base top pins, oculus side pins, roof front corner beads, valance top beads, shutter foot pins, fanlight outer spokes, string-course base beads, attic shutter top pins, plinth top inner beads, downpipe top strap beads, chimney pot flank pins, pane top glints, keystone foot beads, hood mid bead, fascia end beads', () => {
  for (const s of ['window lintel gold beads', 'arcade pier base mid gold rings', 'shopfront mid panel gold lines', 'door bottom hinge gold pins', 'cornice top side gold beads', 'quoin base top gold pins', 'gable oculus side gold pins', 'roof front corner gold beads', 'awning valance top gold beads', 'shutter foot gold pins', 'fanlight outer spoke gold lines', 'string course base gold beads', 'attic shutter top gold pins', 'plinth top inner gold beads', 'downpipe top strap gold beads', 'chimney pot flank gold pins', 'window pane top gold glints', 'arcade keystone foot gold beads', 'door hood mid gold bead', 'cornice fascia end gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1341-1360: Town Hall batch L \u2014 lancet top glints, buttress cap side beads, pier mid top beads, knight cloak pins, wing cornice fascia beads, tower string front mid beads, portal upper rail, louver top beads, lantern pier cap beads, spire base crown balls, dragon back beads, halo top bead, merlon inner beads, string-course base pins, sill top beads, balcony rail mid beads, niche flank pins, shaft window flank beads, plinth top mid pins, parapet corner inner pins', () => {
  for (const s of ['Lancet glass top gold glints', 'Buttress cap side gold beads', 'Arcade pier mid top gold beads', 'Knight cloak gold pins', 'Wing cornice fascia gold beads', 'Tower string course front mid gold beads', 'Portal door upper gold rail', 'Belfry louver top gold beads', 'Lantern pier cap gold beads', 'Spire base crown gold balls', 'Dragon back gold beads', 'Saint Michael halo top gold bead', 'Merlon inner face gold beads', 'Arcade string course base gold pins', 'Lancet sill top gold beads', 'Stone balcony rail mid gold beads', 'Facade niche flank gold pins', 'Tower shaft window flank gold beads', 'Wing plinth top mid gold pins', 'Parapet corner inner gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1361-1380: Broodhuis batch L \u2014 arcade lintel beads, gallery arch foot pins, upper window base beads, niche top pins, cornice underside beads, dormer mid pins, eave mid beads, shaft back beads, octagon side beads, dome top ring beads, clock inner dots, portal hood side beads, gable base side beads, parapet bottom beads, side door mid beads, baluster top beads, plinth bottom beads, upper band mid beads, bearer head pins, oculus side beads', () => {
  for (const s of ['arcade lintel gold beads', 'gallery arch foot gold pins', 'upper window base gold beads', 'niche top gold pins', 'cornice underside gold beads', 'dormer mid gold pins', 'eave mid gold beads', 'shaft back gold beads', 'octagon side gold beads', 'dome top ring gold beads', 'clock inner ring gold dots', 'portal hood side gold beads', 'gable base side gold beads', 'parapet bottom gold beads', 'side door mid gold beads', 'baluster top gold beads', 'plinth bottom gold beads', 'upper band mid gold beads', 'bearer head gold pins', 'oculus side gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1381-1400: square batch L \u2014 cobble diagonal pins, kerb top corner beads, threshold top pins, tactile mid bead row, floodlight pole base beads, junction mid beads, gully mid pins, crosswalk mid side dots, forecourt inner dots, central ring dot ring, wear center cross pins, stub inner edge dots, chain top beads, ramp inner studs, sign bottom studs, plaque bottom edge studs, diagonal inner beads, perimeter inner bead row, center star outer ring', () => {
  for (const s of ['cobble diagonal gold pins', 'kerb top corner gold beads', 'threshold top gold pins', 'tactile mid gold bead row', 'floodlight pole base gold beads', 'junction box mid gold beads', 'gully mid gold pins', 'crosswalk mid side gold dots', 'Town Hall forecourt inner gold dots', 'Broodhuis forecourt inner gold dots', 'central ring dot gold ring', 'wear patch center cross gold pins', 'stub inner edge gold dots', 'chain top gold beads', 'ramp inner gold studs', 'sign board bottom gold studs', 'UNESCO plaque bottom edge gold studs', 'diagonal inner gold beads', 'perimeter inner gold bead row', 'center star outer gold ring']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1401-1420: guild-house set N \u2014 sill mid beads, pier top rings, shopfront base mid lines, door jamb mid pins, cornice top mid bead row, quoin cap mid pins, gable base mid pins, rear eave drip beads, awning head top beads, shutter inner hinge pins, fanlight rim beads, string-course mid beads, attic hood mid dots, plinth top mid pins, downpipe mid beads, chimney pot top flanks, pane side glints, keystone mid beads, door panel top beads, cornice bottom end beads', () => {
  for (const s of ['window sill mid gold beads', 'arcade pier top gold rings', 'shopfront base mid gold lines', 'door jamb mid gold pins', 'cornice top mid gold bead row', 'quoin cap mid gold pins', 'gable base mid gold pins', 'rear eave drip gold beads', 'awning head top gold beads', 'shutter inner hinge gold pins', 'fanlight rim gold beads', 'string course mid gold beads', 'attic hood mid gold dots', 'plinth top mid gold pins', 'downpipe mid gold beads', 'chimney pot top flank gold beads', 'window pane side gold glints', 'arcade keystone mid gold beads', 'door panel top gold beads', 'cornice bottom end gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1421-1440: Town Hall batch M \u2014 lancet bottom glints, buttress plinth top beads, pier mid beads, knight belt pins, wing cornice mid beads, tower string front mid pins, portal center stud, louver mid beads, lantern pier low beads, spire low crown beads, dragon leg beads, halo low beads, merlon top inner beads, arch springer pins, hood base beads, balcony mid pins, niche inner pins, shaft window outer flanks, plinth base pins, parapet crest mid balls', () => {
  for (const s of ['Lancet glass bottom gold glints', 'Buttress plinth top gold beads', 'Arcade pier mid gold beads', 'Knight belt gold pins', 'Wing cornice mid gold bead row', 'Tower string course front mid gold pins', 'Portal door center gold stud', 'Belfry louver mid gold beads', 'Lantern pier low gold beads', 'Spire low crown gold beads', 'Dragon leg gold beads', 'Saint Michael halo low gold beads', 'Merlon top inner gold beads', 'Arcade arch springer gold pins', 'Lancet hood base gold beads', 'Stone balcony mid gold pins', 'Facade niche inner gold pins', 'Tower shaft window outer flank gold pins', 'Wing plinth base gold pins', 'Parapet crest mid gold balls']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1441-1460: Broodhuis batch M \u2014 pier top beads, gallery arch top pins, upper window mid beads, niche inner pins, cornice top bead row, dormer rim beads, roof mid beads, shaft window top beads, octagon inner beads, dome apex beads, clock center cross, portal arch curve beads, gable top side beads, parapet top bead row, side door bottom bead, baluster foot beads, plinth face mid beads, upper band base beads, spear mid beads, oculus center bead', () => {
  for (const s of ['arcade pier top gold beads', 'gallery arch top gold pins', 'upper window mid gold beads', 'niche inner gold pins', 'cornice top gold bead row', 'dormer rim gold beads', 'roof mid gold beads', 'shaft window top gold beads', 'octagon inner gold beads', 'dome apex gold beads', 'clock center gold cross', 'portal arch curve gold beads', 'gable top side gold beads', 'parapet top gold bead row', 'side door bottom gold bead', 'baluster foot gold beads', 'plinth face mid gold beads', 'upper band base gold beads', 'bearer spear mid gold beads', 'oculus center gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1461-1480: square batch M \u2014 cobble mid pins, kerb inner bead row, threshold bottom pins, tactile bottom beads, lens mid beads, junction top edge pins, gully foot pins, crosswalk base dots, forecourt ring dots, central ring mid dots, wear base pins, stub base dots, chain base beads, ramp top edge studs, sign inner studs, plaque inner studs, diagonal base beads, perimeter base bead row, center star outer hub bead', () => {
  for (const s of ['cobble mid gold pins', 'kerb inner gold bead row', 'threshold bottom gold pins', 'tactile bottom gold beads', 'floodlight lens mid gold beads', 'junction top edge gold pins', 'gully foot gold pins', 'crosswalk base gold dots', 'Town Hall forecourt ring gold dots', 'Broodhuis forecourt ring gold dots', 'central ring mid gold dots', 'wear patch base gold pins', 'stub base gold dots', 'chain base gold beads', 'ramp top edge gold studs', 'sign board inner gold studs', 'UNESCO plaque inner gold studs', 'diagonal base gold beads', 'perimeter base gold bead row', 'center star outer hub gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1481-1500: guild-house set O \u2014 reveal base beads, pier mid beads, shopfront top lines, door top corner pins, cornice fascia mid beads, quoin row mid pins, gable base mid beads, rear eave mid pins, valance mid beads, shutter inner foot pins, fanlight hub ring, string-course top beads, attic hood base dots, plinth bottom edge beads, downpipe top collars, chimney mid bands, pane center glints, keystone top beads, door panel base beads, cornice top end pins', () => {
  for (const s of ['window reveal base gold beads', 'arcade pier mid gold beads', 'shopfront top gold lines', 'door top corner gold pins', 'cornice fascia mid gold beads', 'quoin row mid gold pins', 'gable base mid gold beads', 'rear eave mid gold pins', 'awning valance mid beads', 'shutter inner foot gold pins', 'fanlight hub gold ring', 'string course top gold beads', 'attic hood base gold dots', 'plinth bottom edge gold beads', 'downpipe top gold collars', 'chimney mid height gold bands', 'window pane center gold glints', 'arcade keystone top gold beads', 'door panel base gold beads', 'cornice top end gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1501-1520: Town Hall batch N \u2014 lancet center dots, buttress face mid beads, pier foot beads, knight helm pins, wing cornice bottom beads, tower string side pins, portal door flank studs, louver base beads, lantern parapet base beads, spire base mid beads, dragon back mid beads, halo inner beads, merlon top edge beads, arch base pins, sill base beads, balcony base pins, niche top pins, shaft window top pins, plinth mid pins, parapet corner top balls', () => {
  for (const s of ['Lancet glass center gold dots', 'Buttress face mid gold beads', 'Arcade pier foot gold beads', 'Knight helm top gold pins', 'Wing cornice bottom gold bead row', 'Tower string course side gold pins', 'Portal door flank gold studs', 'Belfry louver base gold beads', 'Lantern parapet base gold beads', 'Spire base mid gold beads', 'Dragon back mid gold beads', 'Saint Michael halo inner gold beads', 'Merlon top edge gold beads', 'Arcade arch base gold pins', 'Lancet sill base gold beads', 'Stone balcony base gold pins', 'Facade niche top gold pins', 'Tower shaft window top gold pins', 'Wing plinth mid gold pins', 'Parapet corner top gold balls']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1521-1540: Broodhuis batch N \u2014 pier mid beads, gallery arch inner pins, upper window top pins, niche base dots, cornice mid bead row, dormer side mid pins, eave end beads, shaft window flank beads, octagon top ring beads, dome apex inner beads, clock hand mid beads, portal jamb beads, gable panel mid beads, parapet mid top beads, side door upper bead, baluster mid pins, plinth top mid beads, upper band mid bead row, bearer shield pins, oculus top rim bead', () => {
  for (const s of ['arcade pier mid gold beads', 'gallery arch inner gold pins', 'upper window top gold pins', 'niche base gold dots', 'cornice mid gold bead row', 'dormer side mid gold pins', 'eave end gold beads', 'shaft window flank gold beads', 'octagon top ring gold beads', 'dome apex inner gold beads', 'clock hand mid gold beads', 'portal jamb gold beads', 'gable panel mid gold beads', 'parapet mid top gold beads', 'side door upper gold bead', 'baluster mid gold pins', 'plinth top mid gold beads', 'upper band mid gold bead row', 'bearer shield gold pins', 'oculus top rim gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1541-1560: square batch N \u2014 cobble cross pins, kerb top mid beads, threshold side beads, tactile top bead row, floodlight base mid beads, junction flank beads, gully base pins, crosswalk top dots, forecourt pin rings, central ring top dots, wear top pins, stub top dots, chain mid beads, ramp mid beads, sign foot rings, plaque rim studs, diagonal top beads, perimeter top mid beads, center star outer tip ring', () => {
  for (const s of ['cobble cross gold pins', 'kerb top mid gold beads', 'threshold side gold beads', 'tactile top gold bead row', 'floodlight base mid gold beads', 'junction flank gold beads', 'gully base gold pins', 'crosswalk top gold dots', 'Town Hall forecourt pin gold ring', 'Broodhuis forecourt pin gold ring', 'central ring top gold dots', 'wear patch top gold pins', 'stub top gold dots', 'chain mid gold beads', 'ramp mid gold beads', 'sign foot gold bead rings', 'UNESCO plaque rim gold studs', 'diagonal top gold beads', 'perimeter top mid gold beads', 'center star outer tip gold ring']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1561-1580: guild-house set P \u2014 reveal top beads, pier mid volutes, shopfront base lines, door mid jamb pins, cornice top edge beads, quoin row mid pins, gable base top beads, roof cap front pins, valance bottom beads, shutter top inner pins, fanlight hub frame ring, string-course front beads, attic hood top mid dots, plinth top face beads, downpipe upper collars, chimney top bands, pane upper glints, keystone base flanks, door panel mid beads, cornice top mid row pins', () => {
  for (const s of ['window reveal top beads', 'arcade pier mid volutes', 'shopfront base gold lines', 'door mid jamb gold pins', 'cornice top edge gold beads', 'quoin row mid pins', 'gable base top gold beads', 'roof cap front gold pins', 'awning valance bottom gold beads', 'shutter top inner gold pins', 'fanlight hub frame gold ring', 'string course front gold beads', 'attic hood top mid gold dots', 'plinth top face gold beads', 'downpipe upper gold collars', 'chimney top gold bands', 'window pane upper gold glints', 'arcade keystone base flank gold beads', 'door panel mid gold beads', 'cornice top mid row gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1581-1600: Town Hall batch O \u2014 lancet mid stripes, buttress top side beads, pier capital mid beads, knight gorget pins, wing cornice top bead row, tower string front top beads, portal door stud row, louver top pins, lantern pier mid beads, spire high rib beads, dragon crest beads, halo top ring beads, merlon base beads, arch top pins, hood mid beads, balcony top beads, niche mid beads, shaft window mid pins, plinth top beads, parapet inner top balls', () => {
  for (const s of ['Lancet glass mid gold stripes', 'Buttress top side gold beads', 'Arcade pier capital mid gold beads', 'Knight gorget gold pins', 'Wing cornice top gold bead row', 'Tower string course front top gold beads', 'Portal door gold stud row', 'Belfry louver top gold pins', 'Lantern pier mid gold beads', 'Spire high rib gold beads', 'Dragon crest gold beads', 'Saint Michael halo top ring gold beads', 'Merlon base gold beads', 'Arcade arch top gold pins', 'Lancet hood mid gold beads', 'Stone balcony top gold beads', 'Facade niche mid gold beads', 'Tower shaft window mid gold pins', 'Wing plinth top gold beads', 'Parapet inner top gold balls']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1601-1620: Broodhuis batch O \u2014 pier foot beads, gallery arch mid pins, upper window bottom beads, niche mid dots, cornice top mid beads, dormer base mid pins, roof valley beads, shaft window front top beads, octagon mid side beads, dome upper beads, clock outer ring dots, portal step mid beads, gable side mid pins, parapet top mid beads, side door mid pins, baluster top pins, plinth mid face beads, upper band top beads, bearer belt mid pins, oculus lower rim bead', () => {
  for (const s of ['pier foot gold beads', 'gallery arch mid gold pins', 'upper window bottom gold beads', 'niche mid gold dots', 'cornice top mid gold beads', 'dormer base mid gold pins', 'roof valley gold beads', 'shaft window front top gold beads', 'octagon mid side gold beads', 'dome upper gold beads', 'clock outer ring gold dots', 'portal step mid gold beads', 'gable side mid gold pins', 'parapet top mid gold beads', 'side door mid gold pins', 'baluster top gold pins', 'plinth mid face gold beads', 'upper band top gold beads', 'bearer belt mid gold pins', 'oculus lower rim gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1621-1640: square batch O \u2014 cobble inner pins, kerb face mid beads, threshold top beads, tactile base beads, bracket mid beads, junction top beads, gully top beads, crosswalk top edge dots, forecourt mid rings, central ring base dots, wear top mid pins, stub top mid dots, chain top mid beads, ramp top mid studs, sign top edge studs, plaque top rim studs, diagonal top mid beads, perimeter top face beads, center star mid ring', () => {
  for (const s of ['cobble inner gold pins', 'kerb face mid gold beads', 'threshold top gold beads', 'tactile base gold beads', 'floodlight bracket mid gold beads', 'junction top gold beads', 'gully top gold beads', 'crosswalk top edge gold dots', 'Town Hall forecourt mid gold ring', 'Broodhuis forecourt mid gold ring', 'central ring base gold dots', 'wear patch top mid gold pins', 'stub top mid gold dots', 'chain top mid gold beads', 'ramp top mid gold studs', 'sign board top edge gold studs', 'UNESCO plaque top rim gold studs', 'diagonal top mid gold beads', 'perimeter top face gold beads', 'center star mid gold ring']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1641-1660: guild-house set Q \u2014 reveal base pins, pier lower beads, shopfront head lines, door base corner pins, cornice bottom edge beads, quoin row base pins, gable side base beads, rear eave top pins, awning head mid beads, shutter bottom inner pins, fanlight center ring, string-course mid front beads, attic hood base top dots, plinth bottom face beads, downpipe lower collars, chimney base bands, pane lower mid glints, keystone top flanks, door panel lower beads, fascia end pins', () => {
  for (const s of ['window reveal base gold pins', 'arcade pier lower gold beads', 'shopfront head gold lines', 'door base corner gold pins', 'cornice bottom edge gold beads', 'quoin row base gold pins', 'gable side base gold beads', 'rear eave top gold pins', 'awning head mid gold beads', 'shutter bottom inner gold pins', 'fanlight center gold ring', 'string course mid front gold beads', 'attic hood base top gold dots', 'plinth bottom face gold beads', 'downpipe lower gold collars', 'chimney base gold bands', 'window pane lower mid gold glints', 'keystone top flank gold beads', 'door panel lower gold beads', 'cornice fascia end gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1661-1680: Town Hall batch P \u2014 lancet lower stripes, buttress base face beads, pier lower mid beads, knight greave pins, wing cornice fascia mid beads, tower string front top pins, portal lantern flank beads, louver mid pins, lantern pier top beads, spire mid crown beads, dragon tail mid beads, halo mid top beads, merlon mid beads, arch crown pins, hood base mid beads, balcony mid top pins, niche lower pins, shaft window base pins, plinth base mid pins, parapet corner mid pins', () => {
  for (const s of ['Lancet glass lower gold stripes', 'Buttress base face gold beads', 'Arcade pier lower mid gold beads', 'Knight greave gold pins', 'Wing cornice fascia mid gold beads', 'Tower string course front top gold pins', 'Portal lantern flank gold beads', 'Belfry louver mid gold pins', 'Lantern pier top gold beads', 'Spire mid crown gold beads', 'Dragon tail mid gold beads', 'Saint Michael halo mid top gold beads', 'Merlon mid gold beads', 'Arcade arch crown gold pins', 'Lancet hood base mid gold beads', 'Stone balcony mid top gold pins', 'Facade niche lower gold pins', 'Tower shaft window base gold pins', 'Wing plinth base mid gold pins', 'Parapet corner mid gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1681-1700: Broodhuis batch P — arcade springer beads, gallery baluster rings, niche base beads, upper hood tip dots, string course studs, cornice dentil beads, dormer oculus rings, ridge cresting pins, gable step beads, clock rim studs, clock hand pins, octagon band beads, dome rib pins, weathervane bead, portal keystone bead, arms shield studs, spear tip dots, lantern corner pins, plinth top studs, parapet urn beads', () => {
  for (const s of ['King’s House arcade springer gold beads', 'King’s House gallery baluster mid gold rings', 'King’s House niche base gold beads', 'King’s House upper hood tip gold dots', 'King’s House string course front gold studs', 'King’s House cornice dentil gold beads', 'King’s House dormer oculus gold rings', 'King’s House ridge cresting gold pins', 'King’s House gable step edge gold beads', 'King’s House clock rim gold studs', 'King’s House clock hand gold pins', 'King’s House tower octagon band gold beads', 'King’s House dome rib gold pins', 'King’s House weathervane gold bead', 'King’s House portal keystone gold bead', 'King’s House arms shield gold studs', 'King’s House bearer spear tip gold dots', 'King’s House lantern corner gold pins', 'King’s House plinth top gold studs', 'King’s House parapet urn gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1701-1720: square batch P — cobble row end pins, north/south kerb face beads, street mouth threshold studs, UNESCO plaque rim beads, street sign top rail pins, glare shield top dots, forecourt rings, center star points/vertices, diagonal joint beads, wear patch pins, gully studs, crosswalk end dots, chain sag beads, tactile base beads, junction pins, ramp studs, perimeter corner beads', () => {
  for (const s of ['Grand-Place cobble row end gold pins', 'Grand-Place north kerb face mid gold beads', 'Grand-Place south kerb face mid gold beads', 'Grand-Place street mouth threshold gold studs', 'Grand-Place UNESCO plaque lower rim gold beads', 'Grand-Place street sign top rail gold pins', 'Grand-Place glare shield top edge gold dots', 'Grand-Place Town Hall forecourt ring gold pins', 'Grand-Place Broodhuis forecourt ring gold pins', 'Grand-Place center star outer point gold beads', 'Grand-Place center star inner vertex gold dots', 'Grand-Place paving diagonal joint gold beads', 'Grand-Place cobble wear patch center gold pins', 'Grand-Place gully grate top gold studs', 'Grand-Place crosswalk stripe end gold dots', 'Grand-Place bollard chain sag mid gold beads', 'Grand-Place tactile strip base gold beads', 'Grand-Place junction box cover top gold pins', 'Grand-Place ramp edge gold studs', 'Grand-Place perimeter corner gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1721-1740: guild-house set R — arcade keystone top beads, lintel end pins, shopfront glazing dots, door hinge pins, fanlight spoke beads, mullion mid rings, shutter edge studs, cornice top beads, modillion neck pins, quoin beads, raking cornice pins, attic hood dots, oculus ring beads, pediment corner pins, chimney pot rims, downpipe collars, plinth studs, awning scallop dots, emblem bead, string course pins', () => {
  for (const s of ['arcade keystone top gold bead', 'arcade lintel end gold pins', 'shopfront glazing bar mid gold dots', 'door leaf hinge gold pins', 'fanlight spoke gold beads', 'window mullion mid gold ring', 'shutter edge gold studs', 'cornice top edge gold beads', 'modillion neck gold pins', 'quoin alternate gold beads', 'gable raking cornice gold pins', 'attic hood gold dots', 'gable oculus ring gold beads', 'pediment corner gold pins', 'chimney pot rim gold beads', 'downpipe collar gold pins', 'plinth top front gold studs', 'awning scallop edge gold dots', 'emblem shield center gold bead', 'inter-floor string course gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1741-1760: Town Hall batch Q — lancet sill/hood lower details, buttress plinth/finial, wing arcade arch pins, upper hood beads, balcony rail rings, merlon gap dots, tower string back beads, belfry chevron pins, lantern crown ribs, spire base/crocket, dragon spars, halo arc dots, portal step/jamb, shaft lancet rings, wing fascia bead, parapet water table pins', () => {
  for (const s of ['Lancet sill lower gold beads', 'Lancet hood lower gold pins', 'Buttress plinth face gold dots', 'Buttress top finial gold beads', 'Wing arcade arch mid gold pins', 'Wing upper window hood base gold beads', 'Wing balcony rail mid gold rings', 'Merlon gap mid gold dots', 'Tower string course back gold beads', 'Belfry louver chevron gold pins', 'Lantern crown rib gold beads', 'Spire base pin ring gold studs', 'Spire crocket tier gold beads', 'Dragon wing spar gold pins', 'Halo lower arc gold dots', 'Portal step edge gold studs', 'Portal jamb knob gold beads', 'Tower shaft lancet mid gold rings', 'Wing cornice fascia center gold bead', 'Parapet water table gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1761-1780: Broodhuis batch Q — pier capital studs, arch soffit beads, gallery arch crown pins, niche hood cap dots, upper sill band studs, pavilion side beads, gable apex finial, gable oculus rim dots, tower lancet sills, clock boss, dome finial, dormer cheek studs, roof valley beads, bearer shoulder pins, plinth corners, gallery base studs, upper frame beads, cornice return pins, parapet mid urns, facade center bead', () => {
  for (const s of ['King’s House pier capital gold studs', 'King’s House arch soffit gold beads', 'King’s House gallery arch crown gold pins', 'King’s House niche hood cap gold dots', 'King’s House upper sill band gold studs', 'King’s House pavilion side gold beads', 'King’s House gable apex finial gold bead', 'King’s House gable oculus upper rim gold dots', 'King’s House tower lancet sill gold studs', 'King’s House clock center boss gold bead', 'King’s House dome finial ball gold bead', 'King’s House dormer cheek gold studs', 'King’s House roof valley gold beads', 'King’s House bearer shoulder gold pins', 'King’s House plinth corner gold dots', 'King’s House gallery base line gold studs', 'King’s House upper window frame gold beads', 'King’s House cornice return gold pins', 'King’s House parapet mid urn gold dots', 'King’s House facade center line gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1781-1800: square batch Q — cobble row center joint beads, kerb top edge pins, mouth drain dots, plaque center studs, sign pole base beads, glare post cap pins, forecourt centers, star cardinal points, half-row offsets, wear patch edges, gully bars, crosswalk mids, bollard tops, tactile tops, junction hinges, ramp sides, plaza edge mids', () => {
  for (const s of ['Grand-Place cobble row center joint gold beads', 'Grand-Place kerb north top edge gold pins', 'Grand-Place kerb south top edge gold pins', 'Grand-Place mouth drain gold dots', 'Grand-Place plaque center gold studs', 'Grand-Place sign pole base gold beads', 'Grand-Place glare shield post cap gold pins', 'Grand-Place Town Hall forecourt center gold bead', 'Grand-Place Broodhuis forecourt center gold bead', 'Grand-Place star north point gold pin', 'Grand-Place star cardinal points gold pins', 'Grand-Place half-row offset gold beads', 'Grand-Place wear patch edge gold dots', 'Grand-Place gully bar gold studs', 'Grand-Place crosswalk mid gold beads', 'Grand-Place bollard top gold pins', 'Grand-Place tactile strip top gold studs', 'Grand-Place junction hinge gold beads', 'Grand-Place ramp side gold pins', 'Grand-Place plaza edge mid gold dots']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1801-1820: guild-house set S — arc opening reveal dots, lintel center beads, keystone flank pins, pier base shoes, awning top rail studs, valance bottom beads, door threshold pins, fanlight rim dots, crossbar mid beads, shutter hinges, cornice bottom dots, modillion face beads, gable inner pins, attic sills, pediment field dots, chimney stack pins, ridge end beads, rear quoins, plinth bottom dots, emblem border corners', () => {
  for (const s of ['arc opening reveal gold dots', 'lintel center gold bead', 'keystone flank lower gold pins', 'pier base shoe gold beads', 'awning top rail gold studs', 'valance bottom gold beads', 'door threshold gold pins', 'fanlight rim gold dots', 'window crossbar mid gold beads', 'shutter hinge gold pins', 'cornice bottom face gold dots', 'modillion face center gold beads', 'gable inner panel gold pins', 'attic sill gold beads', 'pediment inner field gold dots', 'chimney stack side gold pins', 'roof ridge end gold beads', 'rear quoin gold studs', 'plinth bottom face gold dots', 'emblem border corner gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1821-1840: Town Hall batch R — lancet glass top pins, lancet mullion lower beads, buttress sloped top pins, arcade pier capital beads, wing glass mid dots, balcony baluster top pins, merlon top face beads, tower string front lower dots, belfry louver slat beads, lantern pier mid pins, spire rib mid beads, dragon shield bead, halo upper arc pins, portal arch inner dots, portal column bases, shaft corner pins, wing gable apex beads, cornice dentil mid dots, niche statue base pins, parapet coping joint beads', () => {
  for (const s of ['Lancet glass top gold pins', 'Lancet mullion lower gold beads', 'Buttress sloped top gold pins', 'Wing arcade pier capital gold beads', 'Wing window glass mid gold dots', 'Balcony baluster top gold pins', 'Merlon top face gold beads', 'Tower string front lower gold dots', 'Belfry louver slat gold beads', 'Lantern pier mid gold pins', 'Spire rib mid gold beads', 'Dragon shield center gold bead', 'Halo upper arc gold pins', 'Portal arch inner gold dots', 'Portal column base gold beads', 'Tower shaft corner gold pins', 'Wing gable apex gold bead', 'Cornice dentil mid gold dots', 'Facade niche statue base gold pins', 'Parapet coping joint gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1841-1860: Broodhuis batch R — arch spring crown pins, gallery rail top beads, niche halo dots, upper hood mid studs, gallery string course beads, cornice modillion tips, gable step field dots, clock quarter marks, tower shaft mid beads, octagon cornice pins, dome base rim dots, dormer peak studs, rear eave beads, bearer pole top pins, plinth top corners, arcade floor studs, upper window lower corners, parapet side urns, tower lancet hood tips, lightning rod base bead', () => {
  for (const s of ['King’s House arch spring crown gold pins', 'King’s House gallery rail top gold beads', 'King’s House niche halo gold dots', 'King’s House upper hood mid gold studs', 'King’s House gallery string course gold beads', 'King’s House cornice modillion tip gold pins', 'King’s House gable step field gold dots', 'King’s House clock quarter mark gold studs', 'King’s House tower shaft mid gold beads', 'King’s House octagon cornice gold pins', 'King’s House dome base rim gold dots', 'King’s House dormer peak gold studs', 'King’s House rear eave gold beads', 'King’s House bearer standard pole top gold pins', 'King’s House plinth top corner gold dots', 'King’s House arcade floor line gold studs', 'King’s House upper window lower corner gold beads', 'King’s House parapet side urn gold pins', 'King’s House tower lancet hood tip gold dots', 'King’s House lightning rod base gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1861-1880: square batch R — north mouth fan joints, kerb west/east top pins, mouth corner stones, plaque top edge studs, sign board face beads, glare mid post pins, forecourt inner rings, star intercardinal dots, paving border band beads, wear patch corners, gully frames, crosswalk stripe centers, chain end pins, tactile strip ends, junction lids, ramp nosing pins, plaza quarter points, exact center bead', () => {
  for (const s of ['Grand-Place north mouth fan joint gold beads', 'Grand-Place kerb west top edge gold pins', 'Grand-Place kerb east top edge gold pins', 'Grand-Place mouth corner stone gold dots', 'Grand-Place plaque top edge gold studs', 'Grand-Place sign board face gold beads', 'Grand-Place glare shield mid post gold pins', 'Grand-Place Town Hall forecourt inner ring gold beads', 'Grand-Place Broodhuis forecourt inner ring gold beads', 'Grand-Place star intercardinal gold dots', 'Grand-Place paving border band gold beads', 'Grand-Place wear patch corner gold pins', 'Grand-Place gully frame gold studs', 'Grand-Place crosswalk stripe center gold beads', 'Grand-Place chain end gold pins', 'Grand-Place tactile strip end gold studs', 'Grand-Place junction lid gold beads', 'Grand-Place ramp nosing gold pins', 'Grand-Place plaza quarter point gold dots', 'Grand-Place exact center gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1881-1900: guild-house set T — arc jamb dots, lintel mid crown pins, keystone bottom shoes, pier shaft studs, awning flap tips, fanlight lower arc pins, transom beads, shutter top rail studs, fascia mid pins, modillion bottom tips, oculus lower half beads, attic crossbar caps, pediment apex stud, chimney stack tops, eave end pins, rear eave studs, plinth rear beads, emblem inner field dots, string course ends, crown center bead', () => {
  for (const s of ['arc opening inner jamb gold dots', 'lintel mid crown gold pins', 'keystone bottom shoe gold beads', 'pier shaft mid gold studs', 'awning side flap tip gold dots', 'fanlight lower arc gold pins', 'window transom gold beads', 'shutter top rail gold studs', 'cornice fascia mid gold pins', 'modillion bottom tip gold dots', 'gable oculus lower half gold beads', 'attic crossbar cap gold pins', 'pediment apex gold stud', 'chimney stack top gold beads', 'roof eave end gold pins', 'rear eave line gold studs', 'plinth top rear edge gold beads', 'emblem inner field gold dots', 'string course end gold pins', 'facade crown center gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1901-1920: Town Hall batch S — lancet glass mid beads, sill top edge pins, buttress mid slope dots, arcade keystone crown studs, wing window frame beads, balcony post top pins, merlon side dots, tower string front upper beads, belfry bottom slat pins, lantern base ring dots, spire upper rib beads, dragon tail coil pins, halo side arc dots, portal riser studs, tympanum arc beads, shaft window hood pins, wing gable oculus dots, cornice top face studs, niche hood base beads, coping mid pins', () => {
  for (const s of ['Lancet glass mid gold beads', 'Lancet sill top edge gold pins', 'Buttress mid slope gold dots', 'Wing arcade keystone crown gold studs', 'Wing window frame mid gold beads', 'Balcony rail post top gold pins', 'Merlon side face gold dots', 'Tower string front upper gold beads', 'Belfry louver bottom slat gold pins', 'Lantern base ring gold dots', 'Spire upper rib gold beads', 'Dragon tail coil gold pins', 'Halo side arc gold dots', 'Portal step riser gold studs', 'Portal tympanum arc gold beads', 'Tower shaft window hood gold pins', 'Wing gable oculus gold dots', 'Cornice top face gold studs', 'Facade niche hood base gold beads', 'Parapet coping mid gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1921-1940: Broodhuis batch S — pier base plinth pins, arch inner ring beads, gallery springer studs, niche canopy tip dots, upper window upper corners, string course end pins, cornice top face studs, pavilion cornice beads, gable oculus lower arc dots, clock minute marks, tower shaft lower band studs, octagon top rim beads, dome upper rib pins, dormer sill studs, ridge crest beads, bearer helmet crests, plinth front top dots, gallery balustrade base studs, upper cornice bottom beads, pediment center bead', () => {
  for (const s of ['King’s House pier base plinth gold pins', 'King’s House arch inner ring gold beads', 'King’s House gallery arch springer gold studs', 'King’s House niche canopy tip gold dots', 'King’s House upper window upper corner gold beads', 'King’s House string course end gold pins', 'King’s House cornice top face gold studs', 'King’s House pavilion cornice gold beads', 'King’s House gable oculus lower arc gold dots', 'King’s House clock minute mark gold pins', 'King’s House tower shaft lower band gold studs', 'King’s House octagon top rim gold beads', 'King’s House dome upper rib gold pins', 'King’s House dormer sill gold studs', 'King’s House ridge crest line gold beads', 'King’s House bearer helmet crest gold pins', 'King’s House plinth front top edge gold dots', 'King’s House gallery balustrade base gold studs', 'King’s House upper cornice bottom gold beads', 'King’s House pediment center gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1941-1960: square batch S — cobble vertical joint beads, kerb bottom edge pins, mouth paving fan dots, plaque side edge studs, sign board bottom beads, glare base pins, forecourt outer rings, star center hub pin, anti-diagonal joints, wear patch diagonals, gully corners, crosswalk inner ends, chain mid links, tactile strip sides, junction corners, ramp center dots, edge mid stones, plaza axis end pins', () => {
  for (const s of ['Grand-Place cobble vertical joint gold beads', 'Grand-Place kerb north bottom edge gold pins', 'Grand-Place kerb south bottom edge gold pins', 'Grand-Place mouth paving fan gold dots', 'Grand-Place plaque side edge gold studs', 'Grand-Place sign board bottom gold beads', 'Grand-Place glare shield base gold pins', 'Grand-Place Town Hall forecourt outer ring gold beads', 'Grand-Place Broodhuis forecourt outer ring gold beads', 'Grand-Place star center hub gold pin', 'Grand-Place paving anti-diagonal joint gold dots', 'Grand-Place wear patch diagonal gold studs', 'Grand-Place gully corner gold beads', 'Grand-Place crosswalk inner end gold pins', 'Grand-Place chain mid link gold studs', 'Grand-Place tactile strip side gold beads', 'Grand-Place junction corner gold pins', 'Grand-Place ramp center line gold dots', 'Grand-Place plaza edge mid stone gold beads', 'Grand-Place plaza axis end gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1961-1980: guild-house set U — arch outer edge pins, lintel top beads, keystone top studs, pier top dots, awning mid rail pins, valance top beads, fanlight upper arc studs, door panel mid dots, window sill top pins, window hood bottom beads, shutter bottom rail studs, cornice top rear pins, modillion side tips, oculus upper half beads, attic mullion caps, pediment base corners, chimney pot mouths, ridge mid pins, rear window sills, emblem shield top dot', () => {
  for (const s of ['arch outer edge gold pins', 'lintel top edge gold beads', 'keystone top gold studs', 'pier top gold dots', 'awning mid rail gold pins', 'valance top gold beads', 'fanlight upper arc gold studs', 'door panel mid gold dots', 'window sill top gold pins', 'window hood bottom gold beads', 'shutter bottom rail gold studs', 'cornice top rear edge gold pins', 'modillion side tip gold dots', 'gable oculus upper half gold beads', 'attic mullion cap gold pins', 'pediment base corner gold studs', 'chimney pot mouth gold beads', 'roof ridge mid gold pins', 'rear window sill gold studs', 'emblem shield top gold dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 1981-2000: Town Hall batch T — lancet tracery mid beads, glass quarter pins, buttress weathering studs, voussoir joint dots, window sill band beads, balcony coping pins, merlon front top studs, tower string side beads, belfry mid slat pins, lantern arch spring dots, spire lower rib beads, dragon claw pins, halo full ring dots, portal step side studs, portal jamb inner beads, shaft lancet glass pins, wing fascia end dots, inner water table beads, niche statue hand pins, spire apex bead (round 2000)', () => {
  for (const s of ['Lancet tracery mid gold beads', 'Lancet glass quarter gold pins', 'Buttress weathering mid gold studs', 'Wing arcade voussoir joint gold dots', 'Wing window sill band gold beads', 'Balcony coping top gold pins', 'Merlon front top gold studs', 'Tower string side edge gold beads', 'Belfry louver mid slat gold pins', 'Lantern arch spring gold dots', 'Spire lower rib gold beads', 'Dragon claw tip gold pins', 'Halo full ring gold dots', 'Portal step side gold studs', 'Portal jamb inner edge gold beads', 'Tower shaft lancet glass gold pins', 'Wing cornice fascia end gold dots', 'Parapet inner water table gold beads', 'Facade niche statue hand gold pins', 'Town Hall spire apex gold bead (round 2000)']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2001-2020: guild-house set V — arch apex beads, lintel bottom dots, keystone side pins, pier capital beads, awning corners, valance scallop dots, kick plate pins, fanlight center bead, window frame top beads, glass corner dots, shutter mid hinges, fascia top beads, modillion tops, gable step tops, attic frames, oculus sides, pediment frame tops, chimney bands, eave fascia studs, plinth corners', () => {
  for (const s of ['arch apex gold bead', 'lintel bottom edge gold dots', 'keystone side gold pins', 'pier capital gold beads', 'awning corner gold studs', 'valance scallop mid gold dots', 'door kick plate gold pins', 'fanlight center gold bead', 'window frame top gold beads', 'window glass corner gold dots', 'shutter mid hinge gold pins', 'cornice fascia top gold beads', 'modillion top gold dots', 'gable step top gold pins', 'attic frame gold beads', 'oculus side gold dots', 'pediment frame top gold pins', 'chimney band gold beads', 'eave fascia gold studs', 'plinth corner gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2021-2040: Town Hall batch U — lancet tracery top pins, glass bottom beads, buttress base side studs, arcade pier foot beads, window hood top pins, balcony rail base dots, merlon back beads, tower string back lower pins, belfry top slat dots, lantern crown base beads, spire pin ring lower studs, dragon wing mid pins, halo left arc beads, portal step top beads, portal column top pins, shaft mid window dots, wing cornice top edge studs, niche mid beads, coping top pins, eave gutter beads', () => {
  for (const s of ['Lancet tracery top gold pins', 'Lancet glass bottom gold beads', 'Buttress base side gold studs', 'Wing arcade pier foot gold beads', 'Wing window hood top gold pins', 'Balcony rail base gold dots', 'Merlon back face gold beads', 'Tower string back lower gold pins', 'Belfry louver top slat gold dots', 'Lantern crown base gold beads', 'Spire pin ring lower gold studs', 'Dragon wing mid gold pins', 'Halo left arc gold beads', 'Portal step top gold beads', 'Portal column top gold pins', 'Tower shaft mid window gold dots', 'Wing cornice top edge gold studs', 'Facade niche mid gold beads', 'Parapet coping top gold pins', 'Eave gutter gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2041-2060: Broodhuis batch T — arcade pier foot studs, arch springer lower beads, gallery arch mid pins, niche shoulder dots, upper glass mid beads, string course bottom studs, cornice bottom beads, gable step mid dots, clock inner ring beads, tower shaft upper band pins, octagon lower rim dots, dome mid rib beads, dormer frame studs, front eave beads, bearer base pins, plinth mid front dots, balustrade mid beads, upper fascia studs, parapet front mid pins, facade side edge beads', () => {
  for (const s of ['King’s House arcade pier foot gold studs', 'King’s House arch springer lower gold beads', 'King’s House gallery arch mid gold pins', 'King’s House niche shoulder gold dots', 'King’s House upper glass mid gold beads', 'King’s House string course bottom gold studs', 'King’s House cornice bottom edge gold beads', 'King’s House gable step mid gold dots', 'King’s House clock inner ring gold beads', 'King’s House tower shaft upper band gold pins', 'King’s House octagon lower rim gold dots', 'King’s House dome mid rib gold beads', 'King’s House dormer frame gold studs', 'King’s House front eave gold beads', 'King’s House bearer base gold pins', 'King’s House plinth mid front gold dots', 'King’s House balustrade mid gold beads', 'King’s House upper fascia gold studs', 'King’s House parapet front mid gold pins', 'King’s House facade side edge gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2061-2080: square batch T — cobble header course beads, kerb inner face dots, mouth step studs, plaque frame corner pins, sign pole mid beads, glare shield face dots, forecourt corner beads, star outer ring pins, radial joint dots, wear patch inner pins, gully mid bar beads, crosswalk stripe top studs, bollard base beads, tactile mid dots, junction seam pins, ramp edge mid beads, plaza corner inner dots, star lower rim studs', () => {
  for (const s of ['Grand-Place cobble header course gold beads', 'Grand-Place kerb north inner face gold dots', 'Grand-Place kerb south inner face gold dots', 'Grand-Place mouth step gold studs', 'Grand-Place plaque frame corner gold pins', 'Grand-Place sign pole mid gold beads', 'Grand-Place glare shield face gold dots', 'Grand-Place Town Hall forecourt corner gold beads', 'Grand-Place Broodhuis forecourt corner gold beads', 'Grand-Place star outer ring gold pins', 'Grand-Place paving radial joint gold dots', 'Grand-Place wear patch inner gold pins', 'Grand-Place gully mid bar gold beads', 'Grand-Place crosswalk stripe top gold studs', 'Grand-Place bollard base gold beads', 'Grand-Place tactile strip mid gold dots', 'Grand-Place junction seam gold pins', 'Grand-Place ramp edge mid gold beads', 'Grand-Place plaza corner inner gold dots', 'Grand-Place star lower rim gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2081-2100: guild-house set W — arch impost beads, lintel mid dots, keystone bottom pins, pier mid studs, awning lower rail beads, valance inner pins, door mid rail dots, fanlight rim lower beads, window hood mid studs, mullion top beads, shutter upper rail pins, fascia bottom dots, modillion inner beads, gable edge inner studs, attic window lower dots, oculus top pins, pediment side beads, chimney mid bands, roof slope mid pins, plinth face mid dots', () => {
  for (const s of ['arch impost gold beads', 'lintel mid gold dots', 'keystone bottom gold pins', 'pier mid gold studs', 'awning lower rail gold beads', 'valance inner gold pins', 'door mid rail gold dots', 'fanlight rim lower gold beads', 'window hood mid gold studs', 'window mullion top gold beads', 'shutter upper rail gold pins', 'cornice fascia bottom gold dots', 'modillion inner gold beads', 'gable edge inner gold studs', 'attic window lower gold dots', 'oculus top gold pins', 'pediment side gold beads', 'chimney mid band gold studs', 'roof slope mid gold pins', 'plinth face mid gold dots']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2101-2120: Town Hall batch V — lancet tracery lower beads, sill mid pins, buttress top side dots, arcade lintel beads, window frame bottom dots, balcony rail lower pins, merlon inner studs, tower string back upper dots, belfry upper slat beads, lantern crown top pins, spire upper pin ring beads, dragon head studs, halo right arc pins, portal step front dots, tympanum center bead, shaft upper window pins, wing fascia top beads, niche top studs, coping inner dots, gutter inner pins', () => {
  for (const s of ['Lancet tracery lower gold beads', 'Lancet sill mid gold pins', 'Buttress top side gold dots', 'Wing arcade lintel gold beads', 'Wing window frame bottom gold dots', 'Balcony rail lower gold pins', 'Merlon inner face gold studs', 'Tower string back upper gold dots', 'Belfry louver upper slat gold beads', 'Lantern crown top gold pins', 'Spire upper pin ring gold beads', 'Dragon head gold studs', 'Halo right arc gold pins', 'Portal step front gold dots', 'Portal tympanum center gold bead', 'Tower shaft upper window gold pins', 'Wing cornice fascia top gold beads', 'Facade niche top gold studs', 'Parapet coping inner gold dots', 'Eave gutter inner gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2121-2140: Broodhuis batch U — arch keystone dots, pier mid front beads, baluster top pins, niche statue base studs, upper sill lower beads, string course top dots, modillion mid pins, gable frame edge beads, clock outer ring studs, tower shaft mid band dots, octagon mid pins, dome lower rib studs, dormer sill lower beads, roof valley mid pins, bearer cloak dots, plinth upper edge studs, gallery arch soffit pins, upper hood lower dots, parapet rear mid studs, facade center upper bead', () => {
  for (const s of ['King’s House arch keystone gold dots', 'King’s House pier mid front gold beads', 'King’s House baluster top gold pins', 'King’s House niche statue base gold studs', 'King’s House upper sill lower gold beads', 'King’s House string course top gold dots', 'King’s House modillion mid gold pins', 'King’s House gable frame edge gold beads', 'King’s House clock outer ring gold studs', 'King’s House tower shaft mid band gold dots', 'King’s House octagon mid gold pins', 'King’s House dome lower rib gold studs', 'King’s House dormer sill lower gold beads', 'King’s House roof valley mid gold pins', 'King’s House bearer cloak gold dots', 'King’s House plinth upper edge gold studs', 'King’s House gallery arch soffit gold pins', 'King’s House upper hood lower gold dots', 'King’s House parapet rear mid gold studs', 'King’s House facade center upper gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2141-2160: square batch U — cobble stagger joint pins, kerb west/east inner beads, mouth threshold inner dots, plaque upper rim beads, sign board inner studs, glare inner face pins, forecourt mid rings, star mid ring beads, paving inner band dots, wear patch top pins, gully inner beads, crosswalk stripe base dots, bollard mid studs, tactile inner pins, junction edge dots, ramp slope beads, plaza edge inner studs, star hub ring beads', () => {
  for (const s of ['Grand-Place cobble stagger joint gold pins', 'Grand-Place kerb west inner face gold beads', 'Grand-Place kerb east inner face gold beads', 'Grand-Place mouth threshold inner gold dots', 'Grand-Place plaque upper rim gold beads', 'Grand-Place sign board inner gold studs', 'Grand-Place glare shield inner face gold pins', 'Grand-Place Town Hall forecourt mid ring gold studs', 'Grand-Place Broodhuis forecourt mid ring gold studs', 'Grand-Place star mid ring gold beads', 'Grand-Place paving inner band gold dots', 'Grand-Place wear patch top gold pins', 'Grand-Place gully inner gold beads', 'Grand-Place crosswalk stripe base gold dots', 'Grand-Place bollard mid gold studs', 'Grand-Place tactile strip inner gold pins', 'Grand-Place junction box edge gold dots', 'Grand-Place ramp slope gold beads', 'Grand-Place plaza edge inner gold studs', 'Grand-Place star hub ring gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2161-2180: guild-house set X — arch inner apex studs, lintel lower corner pins, keystone flank upper beads, pier upper dots, awning pole beads, valance lower scallop studs, door upper panel pins, fanlight spoke mid dots, crossbar lower beads, mullion lower pins, shutter lower hinge studs, dentil top dots, modillion lower tips, gable inner lower beads, attic hood lower studs, oculus lower rim pins, pediment inner top dots, chimney lower bands, roof eave mid studs, plinth mid top pins', () => {
  for (const s of ['arch inner apex gold studs', 'lintel lower corner gold pins', 'keystone flank upper gold beads', 'pier upper gold dots', 'awning pole gold beads', 'valance lower scallop gold studs', 'door upper panel gold pins', 'fanlight spoke mid gold dots', 'window crossbar lower gold beads', 'window mullion lower gold pins', 'shutter lower hinge gold studs', 'cornice dentil top gold dots', 'modillion lower tip gold pins', 'gable inner lower gold beads', 'attic hood lower gold studs', 'oculus lower rim gold pins', 'pediment inner top gold dots', 'chimney lower band gold beads', 'roof eave mid gold studs', 'plinth mid top gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2181-2200: Town Hall batch W — lancet glass upper pins, hood mid beads, buttress lower side pins, arcade springer dots, window glass lower beads, balcony coping mid studs, merlon gap side pins, tower string front mid studs, belfry chevron lower dots, lantern pier lower beads, spire mid pin ring studs, dragon wing lower pins, halo bottom bead, portal arch outer pins, portal column mid dots, shaft lower window beads, wing dentil studs, niche lower dots, water table inner pins, spire apex lower ring beads', () => {
  for (const s of ['Lancet glass upper gold pins', 'Lancet hood mid gold beads', 'Buttress lower side gold pins', 'Wing arcade springer gold dots', 'Wing window glass lower gold beads', 'Balcony coping mid gold studs', 'Merlon gap side gold pins', 'Tower string front mid gold studs', 'Belfry louver chevron lower gold dots', 'Lantern pier lower gold beads', 'Spire mid pin ring gold studs', 'Dragon wing lower gold pins', 'Halo bottom gold bead', 'Portal arch outer gold pins', 'Portal column mid gold dots', 'Tower shaft lower window gold beads', 'Wing cornice dentil gold studs', 'Facade niche lower gold dots', 'Parapet water table inner gold pins', 'Spire apex lower ring gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2201-2220: Broodhuis batch V — arch apex pins, pier lower mid studs, baluster lower beads, niche canopy mid pins, upper glass lower dots, string course center studs, dentil lower beads, gable step side studs, clock numeral dots, tower shaft lower band beads, octagon upper rim pins, dome crest beads, dormer hood dots, roof slope front pins, bearer arm studs, plinth lower edge dots, gallery springer lower beads, upper frame lower pins, parapet front lower studs, facade center lower bead', () => {
  for (const s of ['King’s House arch apex gold pins', 'King’s House pier lower mid gold studs', 'King’s House baluster lower gold beads', 'King’s House niche canopy mid gold pins', 'King’s House upper glass lower gold dots', 'King’s House string course center gold studs', 'King’s House dentil lower gold beads', 'King’s House gable step side gold studs', 'King’s House clock numeral gold dots', 'King’s House tower shaft lower band gold beads', 'King’s House octagon upper rim gold pins', 'King’s House dome crest gold beads', 'King’s House dormer hood gold dots', 'King’s House roof slope front gold pins', 'King’s House bearer arm gold studs', 'King’s House plinth lower edge gold dots', 'King’s House gallery springer lower gold beads', 'King’s House upper frame lower gold pins', 'King’s House parapet front lower gold studs', 'King’s House facade center lower gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2221-2240: square batch V — cobble row inner joint dots, kerb north/south face lower pins, mouth fan center studs, plaque lower corner pins, sign pole lower beads, glare lower dots, forecourt lower rings, star inner ring dots, paving diagonal lower beads, wear patch center line studs, gully frame mid pins, crosswalk stripe lower dots, chain lower beads, tactile lower studs, junction lid mid dots, ramp lower edge pins, plaza edge lower beads, star outer lower studs', () => {
  for (const s of ['Grand-Place cobble row inner joint gold dots', 'Grand-Place kerb north face lower gold pins', 'Grand-Place kerb south face lower gold pins', 'Grand-Place mouth fan center gold studs', 'Grand-Place plaque lower corner gold pins', 'Grand-Place sign pole lower gold beads', 'Grand-Place glare shield lower gold dots', 'Grand-Place Town Hall forecourt lower ring gold pins', 'Grand-Place Broodhuis forecourt lower ring gold pins', 'Grand-Place star inner ring gold dots', 'Grand-Place paving diagonal lower gold beads', 'Grand-Place wear patch center line gold studs', 'Grand-Place gully frame mid gold pins', 'Grand-Place crosswalk stripe lower gold dots', 'Grand-Place bollard chain lower gold beads', 'Grand-Place tactile strip lower gold studs', 'Grand-Place junction lid mid gold dots', 'Grand-Place ramp lower edge gold pins', 'Grand-Place plaza edge lower gold beads', 'Grand-Place star outer lower gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2241-2260: guild-house set Y — arch springer dots, lintel upper corner pins, keystone center beads, pier base mid beads, awning valance studs, valance tip dots, door lower panel beads, fanlight outer ring pins, sill lower studs, glass upper dots, shutter face mid pins, cornice top face beads, modillion face lower dots, gable panel top pins, attic glass beads, oculus inner studs, pediment apex inner dot, chimney upper bands, roof valley beads, plinth top inner dots', () => {
  for (const s of ['arch springer gold dots', 'lintel upper corner gold pins', 'keystone center gold bead', 'pier base mid gold beads', 'awning valance gold studs', 'valance tip gold dots', 'door lower panel gold beads', 'fanlight outer ring gold pins', 'window sill lower gold studs', 'window glass upper gold dots', 'shutter face mid gold pins', 'cornice top face gold beads', 'modillion face lower gold dots', 'gable panel top gold pins', 'attic glass gold beads', 'oculus inner gold studs', 'pediment apex inner gold dot', 'chimney upper band gold pins', 'roof valley gold beads', 'plinth top inner gold dots']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2261-2280: Town Hall batch X — lancet tracery upper dots, sill foot beads, buttress cap pins, arcade arch inner beads, window mullion dots, baluster mid beads, merlon top inner pins, tower string side mid dots, belfry side slat pins, lantern arch mid beads, spire crocket lower dots, dragon body studs, halo top pins, portal step mid beads, portal jamb mid studs, shaft window sill pins, wing gable side beads, fascia lower dots, niche center pins, coping side studs', () => {
  for (const s of ['Lancet tracery upper gold dots', 'Lancet sill foot gold beads', 'Buttress cap gold pins', 'Wing arcade arch inner gold beads', 'Wing window mullion gold dots', 'Balcony baluster mid gold beads', 'Merlon top inner gold pins', 'Tower string side mid gold dots', 'Belfry louver side slat gold pins', 'Lantern arch mid gold beads', 'Spire crocket lower gold dots', 'Dragon body gold studs', 'Halo top gold pins', 'Portal step mid gold beads', 'Portal jamb mid gold studs', 'Tower shaft window sill gold pins', 'Wing gable side gold beads', 'Cornice fascia lower gold dots', 'Facade niche center gold pins', 'Parapet coping side gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2281-2300: Broodhuis batch W — arch foot beads, pier top face studs, gallery rail inner beads, niche frame dots, upper mullion pins, string course upper dots, fascia inner pins, gable step front beads, clock counterweight bead, shaft band upper studs, octagon face dots, dome rib upper pins, dormer cheek lower beads, ridge front studs, bearer belt beads, plinth front lower pins, gallery crown lower pins, upper hood upper beads, parapet rear lower dots, facade center mid stud', () => {
  for (const s of ['King’s House arch foot gold beads', 'King’s House pier top face gold studs', 'King’s House gallery rail inner gold beads', 'King’s House niche frame gold dots', 'King’s House upper mullion gold pins', 'King’s House string course upper gold dots', 'King’s House fascia inner gold pins', 'King’s House gable step front gold beads', 'King’s House clock counterweight gold bead', 'King’s House shaft band upper gold studs', 'King’s House octagon face gold dots', 'King’s House dome rib upper gold pins', 'King’s House dormer cheek lower gold beads', 'King’s House ridge front gold studs', 'King’s House bearer belt gold beads', 'King’s House plinth front lower gold pins', 'King’s House gallery crown lower gold pins', 'King’s House upper hood upper gold beads', 'King’s House parapet rear lower gold dots', 'King’s House facade center mid gold stud']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2301-2320: square batch W — cobble row mid joint studs, kerb west/east top inner dots, mouth threshold mid beads, plaque inner face studs, sign lower rail pins, glare top inner beads, forecourt outer mid pins, star outer upper dots, paving band mid studs, wear patch upper beads, gully grate upper pins, crosswalk mid line studs, chain upper dots, tactile upper beads, junction cover mid pins, ramp upper edge dots, plaza corner upper pins, star rim beads', () => {
  for (const s of ['Grand-Place cobble row mid joint gold studs', 'Grand-Place kerb west top inner gold dots', 'Grand-Place kerb east top inner gold dots', 'Grand-Place mouth threshold mid gold beads', 'Grand-Place plaque inner face gold studs', 'Grand-Place sign board lower rail gold pins', 'Grand-Place glare shield top inner gold beads', 'Grand-Place Town Hall forecourt outer mid gold pins', 'Grand-Place Broodhuis forecourt outer mid gold pins', 'Grand-Place star outer upper gold dots', 'Grand-Place paving band mid gold studs', 'Grand-Place wear patch upper gold beads', 'Grand-Place gully grate upper gold pins', 'Grand-Place crosswalk mid line gold studs', 'Grand-Place bollard chain upper gold dots', 'Grand-Place tactile strip upper gold beads', 'Grand-Place junction cover mid gold pins', 'Grand-Place ramp upper edge gold dots', 'Grand-Place plaza corner upper gold pins', 'Grand-Place star rim gold beads']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2321-2340: guild-house set Z — arch springer inner pins, lintel mid lower beads, keystone side lower dots, pier capital face pins, awning head rail studs, valance seam beads, door stile pins, fanlight inner arc dots, hood lower pins, pane lower beads, shutter latch studs, cornice edge mid dots, modillion mid face pins, gable side lower studs, attic sill top pins, oculus center bead, pediment lower inner beads, chimney pot neck studs, roof eave front dots, plinth front top studs', () => {
  for (const s of ['arch springer inner gold pins', 'lintel mid lower gold beads', 'keystone side lower gold dots', 'pier capital face gold pins', 'awning head rail gold studs', 'valance seam gold beads', 'door stile gold pins', 'fanlight inner arc gold dots', 'window hood lower gold pins', 'window pane lower gold beads', 'shutter latch gold studs', 'cornice edge mid gold dots', 'modillion mid face gold pins', 'gable side lower gold studs', 'attic sill top gold pins', 'oculus center gold bead', 'pediment lower inner gold beads', 'chimney pot neck gold studs', 'roof eave front gold dots', 'plinth front top gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2341-2360: Town Hall batch Y — lancet glass foot pins, hood upper studs, buttress mid lower beads, voussoir mid pins, window sill top dots, balcony rail upper pins, merlon face lower studs, tower string front face beads, belfry louver mid pins, lantern crown mid studs, spire pin ring upper pins, dragon wing upper beads, halo center dot, portal step lower pins, portal arch mid studs, shaft mid corner dots, wing cornice lower beads, niche face studs, inner coping pins, gutter front dots', () => {
  for (const s of ['Lancet glass foot gold pins', 'Lancet hood upper gold studs', 'Buttress mid lower gold beads', 'Wing arcade voussoir mid gold pins', 'Wing window sill top gold dots', 'Balcony rail upper gold pins', 'Merlon face lower gold studs', 'Tower string front face gold beads', 'Belfry louver mid gold pins', 'Lantern crown mid gold studs', 'Spire pin ring upper gold pins', 'Dragon wing upper gold beads', 'Halo center gold dot', 'Portal step lower gold pins', 'Portal arch mid gold studs', 'Tower shaft mid corner gold dots', 'Wing cornice lower gold beads', 'Facade niche face gold studs', 'Parapet inner coping gold pins', 'Eave gutter front gold dots']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2361-2380: Broodhuis batch X — arch mid studs, pier lower face beads, baluster inner pins, niche hood inner dots, upper glass upper pins, string course lower beads, cornice top inner studs, gable step inner dots, clock bezel pins, shaft upper stage beads, octagon mid face pins, dome upper crest studs, dormer window beads, roof slope mid dots, bearer shield pins, plinth mid band dots, gallery arch foot studs, upper crossbar beads, parapet front top pins, facade center top dot', () => {
  for (const s of ['King’s House arch mid gold studs', 'King’s House pier lower face gold beads', 'King’s House baluster inner gold pins', 'King’s House niche hood inner gold dots', 'King’s House upper glass upper gold pins', 'King’s House string course lower gold beads', 'King’s House cornice top inner gold studs', 'King’s House gable step inner gold dots', 'King’s House clock bezel gold pins', 'King’s House shaft upper stage gold beads', 'King’s House octagon mid face gold pins', 'King’s House dome upper crest gold studs', 'King’s House dormer window gold beads', 'King’s House roof slope mid gold dots', 'King’s House bearer shield gold pins', 'King’s House plinth mid band gold dots', 'King’s House gallery arch foot gold studs', 'King’s House upper crossbar gold beads', 'King’s House parapet front top gold pins', 'King’s House facade center top gold dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2381-2400: square batch X — cobble header inner pins, kerb north/south top face studs, mouth drain rim dots, plaque face center pins, sign pole top dots, glare mid face pins, forecourt inner corner studs, star cardinal inner beads, paving band inner pins, wear patch frame dots, gully lid studs, crosswalk end mid pins, bollard cap beads, tactile bump dots, junction lid rim pins, ramp mid beads, plaza axis mid studs, center rose upper bead', () => {
  for (const s of ['Grand-Place cobble header inner gold pins', 'Grand-Place kerb north top face gold studs', 'Grand-Place kerb south top face gold studs', 'Grand-Place mouth drain rim gold dots', 'Grand-Place plaque face center gold pins', 'Grand-Place sign pole top gold dots', 'Grand-Place glare shield mid face gold pins', 'Grand-Place Town Hall forecourt inner corner gold studs', 'Grand-Place Broodhuis forecourt inner corner gold studs', 'Grand-Place star cardinal inner gold beads', 'Grand-Place paving band inner gold pins', 'Grand-Place wear patch frame gold dots', 'Grand-Place gully lid gold studs', 'Grand-Place crosswalk end mid gold pins', 'Grand-Place bollard cap gold beads', 'Grand-Place tactile bump gold dots', 'Grand-Place junction lid rim gold pins', 'Grand-Place ramp mid gold beads', 'Grand-Place plaza axis mid gold studs', 'Grand-Place center rose upper gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2401-2420: guild-house set AA — arch spring mid beads, lintel upper corner pins, keystone flank lower dots, pier lower face beads, awning lower rail studs, valance lower seam dots, door mid stile pins, fanlight mid arc beads, hood lower pins, pane upper dots, shutter mid face studs, cornice edge mid beads, modillion lower mid pins, gable inner mid beads, attic frame top pins, oculus mid ring studs, pediment top inner dots, chimney mid band beads, roof eave front mid pins, plinth top inner studs', () => {
  for (const s of ['arch spring mid gold beads', 'lintel upper corner gold pins', 'keystone flank lower gold dots', 'pier lower face gold beads', 'awning lower rail gold studs', 'valance lower seam gold dots', 'door mid stile gold pins', 'fanlight mid arc gold beads', 'window hood lower pins', 'window pane upper gold dots', 'shutter mid face gold studs', 'cornice edge mid gold beads', 'modillion lower mid gold pins', 'gable inner mid gold beads', 'attic frame top gold pins', 'oculus mid ring gold studs', 'pediment top inner gold dots', 'chimney mid band gold beads', 'roof eave front mid gold pins', 'plinth top inner gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2421-2440: Town Hall batch Z — lancet tracery foot studs, hood foot pins, buttress upper side beads, arcade pier mid studs, window frame top beads, balcony coping lower pins, merlon gap top beads, tower string back mid pins, belfry louver foot dots, lantern base mid studs, spire lower ring pins, dragon tail upper studs, halo ring mid dots, portal step inner studs, portal column foot beads, shaft upper corner pins, wing gable top dots, dentil inner studs, niche base dots, parapet top inner pins', () => {
  for (const s of ['Lancet tracery foot gold studs', 'Lancet hood foot gold pins', 'Buttress upper side gold beads', 'Wing arcade pier mid gold studs', 'Wing window frame top gold beads', 'Balcony coping lower gold pins', 'Merlon gap top gold beads', 'Tower string back mid gold pins', 'Belfry louver foot gold dots', 'Lantern base mid gold studs', 'Spire lower ring gold pins', 'Dragon tail upper gold studs', 'Halo ring mid gold dots', 'Portal step inner gold studs', 'Portal column foot gold beads', 'Tower shaft upper corner gold pins', 'Wing gable top gold dots', 'Cornice dentil inner gold studs', 'Facade niche base gold dots', 'Parapet top inner gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2441-2460: Broodhuis batch Y — pier mid lower dots, arch springer upper pins, baluster mid studs, niche frame inner beads, upper sill mid pins, string mid line dots, fascia mid pins, gable step lower beads, clock rim inner dots, shaft lower stage pins, octagon lower face beads, dome lower crest dots, dormer sill mid studs, roof valley lower pins, bearer visor beads, plinth front mid studs, gallery arch inner dots, upper lower mid beads, parapet rear top pins, facade side mid bead', () => {
  for (const s of ['King’s House pier mid lower gold dots', 'King’s House arch springer upper gold pins', 'King’s House baluster mid gold studs', 'King’s House niche frame inner gold beads', 'King’s House upper sill mid gold pins', 'King’s House string mid line gold dots', 'King’s House fascia mid gold pins', 'King’s House gable step lower gold beads', 'King’s House clock rim inner gold dots', 'King’s House shaft lower stage gold pins', 'King’s House octagon lower face gold beads', 'King’s House dome lower crest gold dots', 'King’s House dormer sill mid gold studs', 'King’s House roof valley lower gold pins', 'King’s House bearer visor gold beads', 'King’s House plinth front mid gold studs', 'King’s House gallery arch inner gold dots', 'King’s House upper lower mid gold beads', 'King’s House parapet rear top gold pins', 'King’s House facade side mid gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2461-2480: square batch Y — cobble row lower joint pins, kerb west/east face beads, mouth step mid dots, plaque top mid studs, sign board mid beads, glare lower face pins, forecourt mid corner dots, star intercardinal inner pins, anti-diagonal mid studs, wear patch lower pins, gully bar mid dots, crosswalk lower line beads, bollard neck studs, tactile lower edge pins, junction lid lower dots, ramp lower mid studs, plaza edge upper beads, center rose mid pin', () => {
  for (const s of ['Grand-Place cobble row lower joint gold pins', 'Grand-Place kerb west face gold beads', 'Grand-Place kerb east face gold beads', 'Grand-Place mouth step mid gold dots', 'Grand-Place plaque top mid gold studs', 'Grand-Place sign board mid gold beads', 'Grand-Place glare shield lower face gold pins', 'Grand-Place Town Hall forecourt mid corner gold dots', 'Grand-Place Broodhuis forecourt mid corner gold dots', 'Grand-Place star intercardinal inner gold pins', 'Grand-Place anti-diagonal mid gold studs', 'Grand-Place wear patch lower gold pins', 'Grand-Place gully bar mid gold dots', 'Grand-Place crosswalk lower line gold beads', 'Grand-Place bollard neck gold studs', 'Grand-Place tactile lower edge gold pins', 'Grand-Place junction lid lower gold dots', 'Grand-Place ramp lower mid gold studs', 'Grand-Place plaza edge upper gold beads', 'Grand-Place center rose mid gold pin']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2481-2500: guild-house set AB — arch mid pins, lintel center top beads, keystone upper dots, pier mid face pins, awning side studs, valance mid pins, door panel top dots, fanlight lower center stud, crossbar top pins, sill mid beads, shutter edge mid pins, cornice top lower dots, modillion upper beads, gable apex pins, attic hood mid studs, oculus rim dots, pediment frame mid pins, chimney base dots, ridge lower beads, plinth mid inner studs', () => {
  for (const s of ['arch mid gold pins', 'lintel center top gold beads', 'keystone upper gold dots', 'pier mid face gold pins', 'awning side gold studs', 'valance mid gold pins', 'door panel top gold dots', 'fanlight lower center gold stud', 'window crossbar top gold pins', 'window sill mid gold beads', 'shutter edge mid gold pins', 'cornice top lower gold dots', 'modillion upper gold beads', 'gable apex gold pins', 'attic hood mid gold studs', 'oculus rim gold dots', 'pediment frame mid gold pins', 'chimney base gold dots', 'roof ridge lower gold beads', 'plinth mid inner gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2501-2520: Town Hall batch AA — lancet glass lower studs, hood lower mid pins, buttress lower mid dots, arcade arch top studs, window hood mid beads, balcony rail mid studs, merlon side top pins, tower string lower mid dots, belfry chevron mid studs, lantern pier upper beads, spire base ring mid dots, dragon claw lower pins, halo mid ring pins, portal step top edge studs, tympanum lower beads, shaft window mid studs, wing fascia lower pins, niche upper dots, coping face studs, gutter mid pins', () => {
  for (const s of ['Lancet glass lower gold studs', 'Lancet hood lower mid gold pins', 'Buttress lower mid gold dots', 'Wing arcade arch top gold studs', 'Wing window hood mid gold beads', 'Balcony rail mid gold studs', 'Merlon side top gold pins', 'Tower string front lower mid gold dots', 'Belfry louver chevron mid gold studs', 'Lantern pier upper gold beads', 'Spire base ring mid gold dots', 'Dragon claw lower gold pins', 'Halo mid ring gold pins', 'Portal step top edge gold studs', 'Portal tympanum lower gold beads', 'Tower shaft window mid gold studs', 'Wing cornice fascia lower gold pins', 'Facade niche upper gold dots', 'Parapet coping face gold studs', 'Eave gutter mid gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2521-2540: Broodhuis batch Z — springer mid pins, pier upper face dots, rail mid studs, canopy lower beads, upper hood mid pins, string face dots, modillion lower pins, gable step mid studs, clock ring mid beads, shaft mid upper dots, octagon stage lower pins, dome mid crest studs, dormer frame mid beads, ridge mid pins, bearer cloak lower dots, plinth top face studs, gallery foot mid studs, upper frame mid beads, parapet front face pins, facade center mid upper bead', () => {
  for (const s of ['King’s House springer mid gold pins', 'King’s House pier upper face gold dots', 'King’s House rail mid gold studs', 'King’s House canopy lower gold beads', 'King’s House upper hood mid gold pins', 'King’s House string face gold dots', 'King’s House modillion lower gold pins', 'King’s House gable step mid gold studs', 'King’s House clock ring mid gold beads', 'King’s House shaft mid upper gold dots', 'King’s House octagon stage lower gold pins', 'King’s House dome mid crest gold studs', 'King’s House dormer frame mid gold beads', 'King’s House ridge mid gold pins', 'King’s House bearer cloak lower gold dots', 'King’s House plinth top face gold studs', 'King’s House gallery foot mid gold studs', 'King’s House upper frame mid gold beads', 'King’s House parapet front face gold pins', 'King’s House facade center mid upper gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2541-2560: square batch Z — cobble row upper joint beads, kerb north/south face mid pins, mouth fan lower studs, plaque rim mid pins, sign face mid dots, glare upper face beads, forecourt ring upper pins, star outer mid dots, diagonal upper pins, wear patch mid studs, gully frame upper dots, crosswalk stripe upper pins, chain mid studs, tactile face dots, junction box mid pins, ramp face beads, plaza edge face studs, center rose lower dot', () => {
  for (const s of ['Grand-Place cobble row upper joint gold beads', 'Grand-Place kerb north face mid gold pins', 'Grand-Place kerb south face mid gold pins', 'Grand-Place mouth fan lower gold studs', 'Grand-Place plaque rim mid gold pins', 'Grand-Place sign board face mid gold dots', 'Grand-Place glare shield upper face gold beads', 'Grand-Place Town Hall forecourt ring upper gold pins', 'Grand-Place Broodhuis forecourt ring upper gold pins', 'Grand-Place star outer mid gold dots', 'Grand-Place diagonal upper gold pins', 'Grand-Place wear patch mid gold studs', 'Grand-Place gully frame upper gold dots', 'Grand-Place crosswalk stripe upper gold pins', 'Grand-Place chain mid gold studs', 'Grand-Place tactile face gold dots', 'Grand-Place junction box mid gold pins', 'Grand-Place ramp face gold beads', 'Grand-Place plaza edge face gold studs', 'Grand-Place center rose lower gold dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2561-2580: guild-house set AC — arch inner mid beads, lintel mid top pins, keystone flank upper dots, pier mid face studs, awning mid rail beads, valance upper seam pins, door upper stile dots, fanlight upper arc pins, hood top beads, sill mid studs, shutter mid face pins, cornice edge lower dots, modillion upper face beads, gable inner mid pins, attic hood top dots, oculus upper ring studs, pediment frame mid pins, chimney mid base beads, eave upper front pins, plinth inner top studs', () => {
  for (const s of ['arch inner mid gold beads', 'lintel mid top gold pins', 'keystone flank upper gold dots', 'pier mid face gold studs', 'awning mid rail gold beads', 'valance upper seam gold pins', 'door upper stile gold dots', 'fanlight upper arc gold pins', 'window hood top gold beads', 'window sill mid gold studs', 'shutter mid face gold pins', 'cornice edge lower gold dots', 'modillion upper face gold beads', 'gable inner mid gold pins', 'attic hood top gold dots', 'oculus upper ring gold studs', 'pediment frame mid gold pins', 'chimney mid base gold beads', 'roof eave upper front gold pins', 'plinth inner top gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2581-2600: Town Hall batch AB — lancet tracery mid pins, glass mid lower dots, buttress upper mid studs, arcade lintel mid pins, window frame mid dots, baluster lower pins, merlon gap lower dots, tower string back lower mid pins, belfry mid upper beads, lantern crown lower pins, spire pin mid studs, dragon wing mid upper dots, halo left lower studs, portal step face pins, portal jamb upper beads, shaft lower corner studs, wing dentil mid pins, niche mid face beads, coping lower pins, gutter upper studs', () => {
  for (const s of ['Lancet tracery mid gold pins', 'Lancet glass mid lower gold dots', 'Buttress upper mid gold studs', 'Wing arcade lintel mid gold pins', 'Wing window frame mid gold dots', 'Balcony baluster lower gold pins', 'Merlon gap lower gold dots', 'Tower string back lower mid gold pins', 'Belfry louver mid upper gold beads', 'Lantern crown lower gold pins', 'Spire pin mid gold studs', 'Dragon wing mid upper gold dots', 'Halo left lower gold studs', 'Portal step face gold pins', 'Portal jamb upper gold beads', 'Tower shaft lower corner gold studs', 'Wing cornice dentil mid gold pins', 'Facade niche mid face gold beads', 'Parapet coping lower gold pins', 'Eave gutter upper gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2601-2620: Broodhuis batch AA — arch mid lower studs, pier face mid beads, baluster top dots, canopy mid studs, upper frame upper pins, string top mid beads, dentil face dots, gable step upper pins, clock mid ring studs, shaft upper mid beads, octagon top face pins, dome upper mid dots, dormer hood lower studs, ridge upper beads, bearer standard lower pins, plinth face mid dots, gallery arch top beads, crossbar mid studs, parapet rear face dots, facade center stud upper', () => {
  for (const s of ['King’s House arch mid lower gold studs', 'King’s House pier face mid gold beads', 'King’s House baluster top gold dots', 'King’s House canopy mid gold studs', 'King’s House upper frame upper gold pins', 'King’s House string top mid gold beads', 'King’s House dentil face gold dots', 'King’s House gable step upper gold pins', 'King’s House clock mid ring gold studs', 'King’s House shaft upper mid gold beads', 'King’s House octagon top face gold pins', 'King’s House dome upper mid gold dots', 'King’s House dormer hood lower gold studs', 'King’s House ridge upper gold beads', 'King’s House bearer standard lower gold pins', 'King’s House plinth face mid gold dots', 'King’s House gallery arch top gold beads', 'King’s House crossbar mid gold studs', 'King’s House parapet rear face gold dots', 'King’s House facade center gold stud upper']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2621-2640: square batch AA — cobble row mid upper beads, kerb north/south upper pins, mouth fan mid studs, plaque mid rim pins, sign board top dots, glare upper face beads, forecourt ring upper pins, star outer upper dots, diagonal upper mid pins, wear patch mid upper studs, gully frame upper mid dots, crosswalk stripe upper mid pins, chain upper studs, tactile upper face dots, junction mid upper pins, ramp upper face beads, plaza edge upper mid studs, center rose upper mid dot', () => {
  for (const s of ['Grand-Place cobble row mid upper gold beads', 'Grand-Place kerb north upper gold pins', 'Grand-Place kerb south upper gold pins', 'Grand-Place mouth fan mid gold studs', 'Grand-Place plaque mid rim gold pins', 'Grand-Place sign board top gold dots', 'Grand-Place glare shield upper face gold beads', 'Grand-Place Town Hall forecourt ring upper gold pins', 'Grand-Place Broodhuis forecourt ring upper gold pins', 'Grand-Place star outer upper gold dots', 'Grand-Place diagonal upper mid gold pins', 'Grand-Place wear patch mid upper gold studs', 'Grand-Place gully frame upper mid gold dots', 'Grand-Place crosswalk stripe upper mid gold pins', 'Grand-Place chain upper gold studs', 'Grand-Place tactile upper face gold dots', 'Grand-Place junction box mid upper gold pins', 'Grand-Place ramp upper face gold beads', 'Grand-Place plaza edge upper mid gold studs', 'Grand-Place center rose upper mid gold dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2641-2660: guild-house set AD — arch inner mid pins, lintel mid top beads, keystone upper flank dots, pier upper face studs, awning upper rail beads, valance mid seam pins, door lower stile dots, fanlight mid arc pins, hood mid beads, sill mid upper studs, shutter upper face pins, cornice edge upper dots, modillion upper mid beads, gable inner upper pins, attic hood mid dots, oculus mid ring studs, pediment frame upper mid pins, chimney upper base beads, ridge upper front pins, plinth inner mid studs', () => {
  for (const s of ['arch inner mid pins', 'lintel mid top beads', 'keystone upper flank gold dots', 'pier upper face gold studs', 'awning upper rail gold beads', 'valance mid seam gold pins', 'door lower stile gold dots', 'fanlight mid arc gold pins', 'window hood mid gold beads', 'window sill mid upper gold studs', 'shutter upper face gold pins', 'cornice edge upper gold dots', 'modillion upper mid gold beads', 'gable inner upper gold pins', 'attic hood mid gold dots', 'oculus mid ring gold studs', 'pediment frame upper mid gold pins', 'chimney upper base gold beads', 'roof ridge upper front gold pins', 'plinth inner mid gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2661-2680: Town Hall batch AC — lancet tracery upper mid pins, glass mid lower dots, buttress upper studs, arcade arch mid beads, window sill upper pins, balcony rail top beads, merlon gap upper pins, tower string back mid beads, belfry louver upper dots, lantern arch mid upper pins, spire upper mid studs, dragon wing upper mid dots, halo right mid pins, portal step top face beads, portal jamb mid upper pins, shaft upper corner mid dots, wing fascia upper beads, niche mid upper pins, coping upper dots, gutter upper mid pins', () => {
  for (const s of ['Lancet tracery upper mid gold pins', 'Lancet glass mid lower dots', 'Buttress upper gold studs', 'Wing arcade arch mid gold beads', 'Wing window sill upper gold pins', 'Balcony rail top gold beads', 'Merlon gap upper gold pins', 'Tower string back mid gold beads', 'Belfry louver upper gold dots', 'Lantern arch mid upper gold pins', 'Spire upper mid gold studs', 'Dragon wing upper mid gold dots', 'Halo right mid gold pins', 'Portal step top face gold beads', 'Portal jamb mid upper gold pins', 'Tower shaft upper corner mid gold dots', 'Wing cornice fascia upper gold beads', 'Facade niche mid upper gold pins', 'Parapet coping upper gold dots', 'Eave gutter upper mid gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2681-2700: Broodhuis batch AB — arch mid lower studs, pier upper face beads, rail top pins, canopy mid dots, upper frame lower pins, string top mid beads, modillion face dots, gable step upper pins, clock ring mid beads, shaft upper dots, octagon stage mid pins, dome upper dots, dormer hood mid studs, ridge upper mid beads, bearer standard mid pins, plinth top mid dots, gallery arch top mid beads, crossbar upper mid studs, parapet rear upper dots, facade center topmost stud', () => {
  for (const s of ['King’s House arch mid lower studs', 'King’s House pier upper face gold beads', 'King’s House rail top gold pins', 'King’s House canopy mid gold dots', 'King’s House upper frame lower gold pins', 'King’s House string top mid beads', 'King’s House modillion face gold dots', 'King’s House gable step upper gold pins', 'King’s House clock ring mid gold beads', 'King’s House shaft upper gold dots', 'King’s House octagon stage mid gold pins', 'King’s House dome upper gold dots', 'King’s House dormer hood mid gold studs', 'King’s House ridge upper mid gold beads', 'King’s House bearer standard mid gold pins', 'King’s House plinth top mid gold dots', 'King’s House gallery arch top mid gold beads', 'King’s House crossbar upper mid gold studs', 'King’s House parapet rear upper gold dots', 'King’s House facade center topmost gold stud']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2701-2720: square batch AB — cobble row lower mid pins, kerb north/south upper face beads, mouth fan lower mid dots, plaque lower rim pins, sign board upper beads, glare upper face pins, forecourt ring upper beads, star outer upper mid pins, diagonal mid beads, wear patch upper studs, gully frame mid dots, crosswalk stripe mid pins, chain upper mid beads, tactile upper pins, junction box upper mid dots, ramp mid upper beads, plaza edge mid upper studs, center rose mid upper dot', () => {
  for (const s of ['Grand-Place cobble row lower mid gold pins', 'Grand-Place kerb north upper face gold beads', 'Grand-Place kerb south upper face gold beads', 'Grand-Place mouth fan lower mid gold dots', 'Grand-Place plaque lower rim gold pins', 'Grand-Place sign board upper gold beads', 'Grand-Place glare shield upper face gold pins', 'Grand-Place Town Hall forecourt ring upper gold beads', 'Grand-Place Broodhuis forecourt ring upper gold beads', 'Grand-Place star outer upper mid gold pins', 'Grand-Place diagonal mid gold beads', 'Grand-Place wear patch upper gold studs', 'Grand-Place gully frame mid gold dots', 'Grand-Place crosswalk stripe mid gold pins', 'Grand-Place chain upper mid gold beads', 'Grand-Place tactile upper gold pins', 'Grand-Place junction box upper mid gold dots', 'Grand-Place ramp mid upper gold beads', 'Grand-Place plaza edge mid upper gold studs', 'Grand-Place center rose mid upper gold dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2721-2740: guild-house set AE — arch inner upper beads, lintel top mid pins, keystone top flank dots, pier top face studs, awning top rail beads, valance top seam pins, door mid rail dots, fanlight top arc pins, hood mid top beads, sill upper mid studs, shutter top face pins, cornice top upper dots, modillion top mid beads, gable panel upper pins, attic frame mid dots, oculus top ring studs, pediment top frame pins, chimney top base beads, ridge mid front pins, plinth mid upper studs', () => {
  for (const s of ['arch inner upper gold beads', 'lintel top mid gold pins', 'keystone top flank gold dots', 'pier top face gold studs', 'awning top rail gold beads', 'valance top seam gold pins', 'door mid rail gold dots', 'fanlight top arc gold pins', 'window hood mid top gold beads', 'window sill upper mid gold studs', 'shutter top face gold pins', 'cornice top upper gold dots', 'modillion top mid gold beads', 'gable panel upper gold pins', 'attic frame mid gold dots', 'oculus top ring gold studs', 'pediment top frame gold pins', 'chimney top base gold beads', 'roof ridge mid front gold pins', 'plinth mid upper gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2741-2760: Town Hall batch AD — lancet tracery upper mid pins, glass upper mid dots, buttress top mid studs, voussoir lower beads, window frame upper mid pins, balcony coping top beads, merlon top mid pins, tower string back upper dots, belfry tier mid beads, lantern crown upper mid pins, spire pin upper mid studs, dragon wing top dots, halo top arc mid pins, portal step top face mid beads, portal arch upper pins, shaft mid corner upper dots, wing cornice top upper beads, niche upper mid pins, coping top dots, gutter top pins', () => {
  for (const s of ['Lancet tracery upper mid pins', 'Lancet glass upper mid gold dots', 'Buttress top mid gold studs', 'Wing arcade voussoir lower gold beads', 'Wing window frame upper mid gold pins', 'Balcony coping top gold beads', 'Merlon top mid gold pins', 'Tower string back upper gold dots', 'Belfry louver tier mid gold beads', 'Lantern crown upper mid gold pins', 'Spire pin upper mid gold studs', 'Dragon wing top gold dots', 'Halo top arc mid gold pins', 'Portal step top face mid gold beads', 'Portal arch upper gold pins', 'Tower shaft mid corner upper gold dots', 'Wing cornice top upper gold beads', 'Facade niche upper mid gold pins', 'Parapet coping top gold dots', 'Eave gutter top gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2761-2780: Broodhuis batch AC — arch upper mid studs, pier top face beads, gallery rail mid pins, canopy upper dots, upper frame upper pins, string upper mid beads, dentil upper dots, gable step upper mid pins, clock bezel mid beads, shaft top dots, octagon top pins, dome crest dots, dormer hood upper studs, ridge top beads, bearer standard upper pins, plinth top upper dots, gallery arch upper beads, crossbar upper studs, parapet rear top dots, facade center top bead', () => {
  for (const s of ['King’s House arch upper mid gold studs', 'King’s House pier top face gold beads', 'King’s House gallery rail mid gold pins', 'King’s House canopy upper gold dots', 'King’s House upper frame upper gold pins', 'King’s House string upper mid gold beads', 'King’s House dentil upper gold dots', 'King’s House gable step upper mid gold pins', 'King’s House clock bezel mid gold beads', 'King’s House shaft top gold dots', 'King’s House octagon top gold pins', 'King’s House dome crest gold dots', 'King’s House dormer hood upper gold studs', 'King’s House ridge top gold beads', 'King’s House bearer standard upper gold pins', 'King’s House plinth top upper gold dots', 'King’s House gallery arch upper gold beads', 'King’s House crossbar upper gold studs', 'King’s House parapet rear top gold dots', 'King’s House facade center top gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2781-2800: square batch AC — cobble row upper mid beads, kerb north/south top face pins, mouth fan upper studs, plaque upper rim pins, sign board top face dots, glare top face beads, forecourt ring top pins, star outer top dots, diagonal upper top beads, wear patch top studs, gully frame top dots, crosswalk stripe top pins, chain top beads, tactile top pins, junction box top dots, ramp top beads, plaza edge top studs, center rose top dot', () => {
  for (const s of ['Grand-Place cobble row upper mid gold beads', 'Grand-Place kerb north top face gold pins', 'Grand-Place kerb south top face gold pins', 'Grand-Place mouth fan upper gold studs', 'Grand-Place plaque upper rim gold pins', 'Grand-Place sign board top face gold dots', 'Grand-Place glare shield top face gold beads', 'Grand-Place Town Hall forecourt ring top gold pins', 'Grand-Place Broodhuis forecourt ring top gold pins', 'Grand-Place star outer top gold dots', 'Grand-Place diagonal upper top gold beads', 'Grand-Place wear patch top gold studs', 'Grand-Place gully frame top gold dots', 'Grand-Place crosswalk stripe top gold pins', 'Grand-Place chain top gold beads', 'Grand-Place tactile top gold pins', 'Grand-Place junction box top gold dots', 'Grand-Place ramp top gold beads', 'Grand-Place plaza edge top gold studs', 'Grand-Place center rose top gold dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2801-2820: guild-house set AF — arch inner upper pins, lintel upper top beads, keystone crown dots, pier top face studs, awning top mid beads, valance upper seam pins, door upper rail dots, fanlight top arc pins, hood upper beads, sill upper top studs, shutter top face pins, cornice edge top dots, modillion top face beads, gable inner top pins, attic frame upper dots, oculus top rim studs, pediment top frame pins, chimney pot top beads, ridge top pins, plinth upper top studs', () => {
  for (const s of ['arch inner upper pins', 'lintel upper top gold beads', 'keystone crown gold dots', 'pier top face gold studs', 'awning top mid gold beads', 'valance upper seam gold pins', 'door upper rail gold dots', 'fanlight top arc gold pins', 'window hood upper gold beads', 'window sill upper top gold studs', 'shutter top face gold pins', 'cornice edge top gold dots', 'modillion top face gold beads', 'gable inner top gold pins', 'attic frame upper gold dots', 'oculus top rim gold studs', 'pediment top frame gold pins', 'chimney pot top gold beads', 'roof ridge top gold pins', 'plinth upper top gold studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2821-2840: Town Hall batch AE — lancet tracery top pins, glass top dots, buttress crown studs, arcade arch top beads, window hood top pins, balcony coping top beads, merlon crown pins, tower string back top dots, belfry louver top beads, lantern crown top pins, spire upper top studs, dragon wing top dots, halo top pins, portal step top face beads, portal arch top pins, shaft upper corner top dots, wing fascia top beads, niche top pins, coping top dots, gutter top pins', () => {
  for (const s of ['Lancet tracery top gold pins', 'Lancet glass top gold dots', 'Buttress crown gold studs', 'Wing arcade arch top gold beads', 'Wing window hood top gold pins', 'Balcony coping top mid gold beads', 'Merlon crown gold pins', 'Tower string back top gold dots', 'Belfry louver top gold beads', 'Lantern crown top gold pins', 'Spire upper top gold studs', 'Dragon wing top gold dots', 'Halo top gold pins', 'Portal step top face gold beads', 'Portal arch top gold pins', 'Tower shaft upper corner top gold dots', 'Wing cornice fascia top gold beads', 'Facade niche top gold pins', 'Parapet coping top gold dots', 'Eave gutter top gold pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2841-2860: Broodhuis batch AD — arch top studs, pier top beads, rail top pins, canopy top dots, upper frame top pins, string top beads, dentil top dots, gable step top pins, clock bezel top beads, shaft top dots, octagon top pins, dome top dots, dormer hood top studs, ridge top beads, bearer standard top pins, plinth top dots, gallery arch top beads, crossbar top studs, parapet rear top dots, facade center crown bead', () => {
  for (const s of ['King’s House arch top gold studs', 'King’s House pier top gold beads', 'King’s House rail top gold pins', 'King’s House canopy top gold dots', 'King’s House upper frame top gold pins', 'King’s House string top gold beads', 'King’s House dentil top gold dots', 'King’s House gable step top gold pins', 'King’s House clock bezel top gold beads', 'King’s House shaft top gold dots', 'King’s House octagon top gold pins', 'King’s House dome top gold dots', 'King’s House dormer hood top gold studs', 'King’s House ridge top gold beads', 'King’s House bearer standard top gold pins', 'King’s House plinth top gold dots', 'King’s House gallery arch top gold beads', 'King’s House crossbar top gold studs', 'King’s House parapet rear top gold dots', 'King’s House facade center crown gold bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2861-2880: Grand-Place square batch AE — cobble row top mid pins, kerb north/south top beads, mouth fan top studs, plaque rim top pins, sign board top dots, glare shield top beads, Town Hall forecourt ring top pins, Broodhuis forecourt ring top pins, star outer top dots, diagonal top beads, wear patch top studs, gully frame top dots, crosswalk stripe top pins, chain top beads, tactile top pins, junction box top dots, ramp top beads, plaza edge top studs, center rose apex dot', () => {
  for (const s of ['Grand-Place cobble row top mid gold pins', 'Grand-Place kerb north top gold beads', 'Grand-Place kerb south top gold beads', 'Grand-Place mouth fan top gold studs', 'Grand-Place plaque top rim gold pins', 'Grand-Place sign board top gold dots', 'Grand-Place glare shield top gold beads', 'Grand-Place Town Hall forecourt ring top gold pins', 'Grand-Place Broodhuis forecourt ring top gold pins', 'Grand-Place star outer top gold dots', 'Grand-Place diagonal top gold beads', 'Grand-Place wear patch top gold studs', 'Grand-Place gully frame top gold dots', 'Grand-Place crosswalk stripe top gold pins', 'Grand-Place chain top gold beads', 'Grand-Place tactile top gold pins', 'Grand-Place junction box top gold dots', 'Grand-Place ramp top gold beads', 'Grand-Place plaza edge top gold studs', 'Grand-Place center rose apex gold dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2881-2900: guild-house set AG —  arch chamfer pins,  lintel rebate beads,  keystone fillet dots,  pier ovolo studs,  awning quirk beads,  valance nib pins,  door keel dots,  fanlight toe pins,  window hood heel beads,  window sill verge studs,  shutter brow pins,  cornice soffit dots,  modillion intrados beads,  gable extrados pins,  attic apron dots,  oculus drip studs,  pediment cavetto pins,  chimney scotia beads,  roof ridge astragal pins,  plinth arris studs', () => {
  for (const s of [' arch chamfer pins', ' lintel gold rebate beads', ' keystone gold fillet dots', ' pier gold ovolo studs', ' awning gold quirk beads', ' valance gold nib pins', ' door gold keel dots', ' fanlight gold toe pins', ' window hood gold heel beads', ' window sill gold verge studs', ' shutter gold brow pins', ' cornice gold soffit dots', ' modillion gold intrados beads', ' gable gold extrados pins', ' attic gold apron dots', ' oculus gold drip studs', ' pediment gold cavetto pins', ' chimney gold scotia beads', ' roof ridge gold astragal pins', ' plinth gold arris studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2901-2920: Town Hall batch AF — Lancet tracery rebate pins, Lancet glass fillet dots, Buttress ovolo studs, Wing arcade arch quirk beads, Wing window hood nib pins, Balcony coping keel beads, Merlon toe pins, Tower string heel dots, Belfry louver verge beads, Lantern brow pins, Spire soffit studs, Dragon wing intrados dots, Halo extrados pins, Portal step apron beads, Portal arch drip pins, Tower shaft corner cavetto dots, Wing cornice fascia scotia beads, Facade niche astragal pins, Parapet coping arris dots, Eave gutter chamfer pins', () => {
  for (const s of ['Lancet tracery gold rebate pins', 'Lancet glass gold fillet dots', 'Buttress gold ovolo studs', 'Wing arcade arch gold quirk beads', 'Wing window hood gold nib pins', 'Balcony coping gold keel beads', 'Merlon gold toe pins', 'Tower string gold heel dots', 'Belfry louver gold verge beads', 'Lantern gold brow pins', 'Spire gold soffit studs', 'Dragon wing gold intrados dots', 'Halo gold extrados pins', 'Portal step gold apron beads', 'Portal arch gold drip pins', 'Tower shaft corner gold cavetto dots', 'Wing cornice fascia gold scotia beads', 'Facade niche gold astragal pins', 'Parapet coping gold arris dots', 'Eave gutter gold chamfer pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2921-2940: Broodhuis batch AE — King’s House arch fillet studs, King’s House pier ovolo beads, King’s House quirk pins, King’s House canopy nib dots, King’s House keel pins, King’s House string toe beads, King’s House dentil heel dots, King’s House gable step verge pins, King’s House clock bezel brow beads, King’s House shaft soffit dots, King’s House octagon intrados pins, King’s House dome extrados dots, King’s House dormer hood apron studs, King’s House ridge drip beads, King’s House bearer standard cavetto pins, King’s House plinth scotia dots, King’s House gallery arch astragal beads, King’s House crossbar arris studs, King’s House parapet chamfer dots, King’s House facade rebate bead', () => {
  for (const s of ['King’s House arch gold fillet studs', 'King’s House pier gold ovolo beads', 'King’s House gold quirk pins', 'King’s House canopy gold nib dots', 'King’s House gold keel pins', 'King’s House string gold toe beads', 'King’s House dentil gold heel dots', 'King’s House gable step gold verge pins', 'King’s House clock bezel gold brow beads', 'King’s House shaft gold soffit dots', 'King’s House octagon gold intrados pins', 'King’s House dome gold extrados dots', 'King’s House dormer hood gold apron studs', 'King’s House ridge gold drip beads', 'King’s House bearer standard gold cavetto pins', 'King’s House plinth gold scotia dots', 'King’s House gallery arch gold astragal beads', 'King’s House crossbar gold arris studs', 'King’s House parapet gold chamfer dots', 'King’s House facade gold rebate bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2941-2960: Grand-Place square batch AF — Grand-Place cobble row ovolo pins, Grand-Place kerb north quirk beads, Grand-Place kerb south nib beads, Grand-Place mouth fan keel studs, Grand-Place plaque toe pins, Grand-Place sign board heel dots, Grand-Place glare shield verge beads, Grand-Place Town Hall forecourt brow pins, Grand-Place Broodhuis forecourt soffit pins, Grand-Place star outer intrados dots, Grand-Place diagonal extrados beads, Grand-Place wear patch apron studs, Grand-Place gully drip dots, Grand-Place crosswalk stripe cavetto pins, Grand-Place chain scotia beads, Grand-Place tactile astragal pins, Grand-Place junction box arris dots, Grand-Place ramp chamfer beads, Grand-Place plaza rebate studs, Grand-Place rose fillet dot', () => {
  for (const s of ['Grand-Place cobble row gold ovolo pins', 'Grand-Place kerb north gold quirk beads', 'Grand-Place kerb south gold nib beads', 'Grand-Place mouth fan gold keel studs', 'Grand-Place plaque gold toe pins', 'Grand-Place sign board gold heel dots', 'Grand-Place glare shield gold verge beads', 'Grand-Place Town Hall forecourt gold brow pins', 'Grand-Place Broodhuis forecourt gold soffit pins', 'Grand-Place star outer gold intrados dots', 'Grand-Place diagonal gold extrados beads', 'Grand-Place wear patch gold apron studs', 'Grand-Place gully gold drip dots', 'Grand-Place crosswalk stripe gold cavetto pins', 'Grand-Place chain gold scotia beads', 'Grand-Place tactile gold astragal pins', 'Grand-Place junction box gold arris dots', 'Grand-Place ramp gold chamfer beads', 'Grand-Place plaza gold rebate studs', 'Grand-Place rose gold fillet dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2961-2980: guild-house set AH —  arch chamfer quirk pins,  lintel rebate nib beads,  keystone fillet keel dots,  pier ovolo toe studs,  awning quirk heel beads,  valance nib verge pins,  door keel brow dots,  fanlight toe soffit pins,  window hood heel intrados beads,  window sill verge extrados studs,  shutter brow apron pins,  cornice soffit drip dots,  modillion intrados cavetto beads,  gable extrados scotia pins,  attic apron astragal dots,  oculus drip arris studs,  pediment cavetto chamfer pins,  chimney scotia rebate beads,  roof ridge astragal fillet pins,  plinth arris ovolo studs', () => {
  for (const s of [' arch chamfer quirk pins', ' lintel gold rebate nib beads', ' keystone gold fillet keel dots', ' pier gold ovolo toe studs', ' awning gold quirk heel beads', ' valance gold nib verge pins', ' door gold keel brow dots', ' fanlight gold toe soffit pins', ' window hood gold heel intrados beads', ' window sill gold verge extrados studs', ' shutter gold brow apron pins', ' cornice gold soffit drip dots', ' modillion gold intrados cavetto beads', ' gable gold extrados scotia pins', ' attic gold apron astragal dots', ' oculus gold drip arris studs', ' pediment gold cavetto chamfer pins', ' chimney gold scotia rebate beads', ' roof ridge gold astragal fillet pins', ' plinth gold arris ovolo studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 2981-3000: Town Hall batch AG — Lancet tracery rebate nib pins, Lancet glass fillet keel dots, Buttress ovolo toe studs, Wing arcade arch quirk heel beads, Wing window hood nib verge pins, Balcony coping keel brow beads, Merlon toe soffit pins, Tower string heel intrados dots, Belfry louver verge extrados beads, Lantern brow apron pins, Spire soffit drip studs, Dragon wing intrados cavetto dots, Halo extrados scotia pins, Portal step apron astragal beads, Portal arch drip arris pins, Tower shaft corner cavetto chamfer dots, Wing cornice fascia scotia rebate beads, Facade niche astragal fillet pins, Parapet coping arris ovolo dots, Eave gutter chamfer quirk pins', () => {
  for (const s of ['Lancet tracery gold rebate nib pins', 'Lancet glass gold fillet keel dots', 'Buttress gold ovolo toe studs', 'Wing arcade arch gold quirk heel beads', 'Wing window hood gold nib verge pins', 'Balcony coping gold keel brow beads', 'Merlon gold toe soffit pins', 'Tower string gold heel intrados dots', 'Belfry louver gold verge extrados beads', 'Lantern gold brow apron pins', 'Spire gold soffit drip studs', 'Dragon wing gold intrados cavetto dots', 'Halo gold extrados scotia pins', 'Portal step gold apron astragal beads', 'Portal arch gold drip arris pins', 'Tower shaft corner gold cavetto chamfer dots', 'Wing cornice fascia gold scotia rebate beads', 'Facade niche gold astragal fillet pins', 'Parapet coping gold arris ovolo dots', 'Eave gutter gold chamfer quirk pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3001-3020: Grand-Place square batch S5-1 — Grand-Place cobble row arris pins, Grand-Place kerb north chamfer beads, Grand-Place kerb south rebate beads, Grand-Place mouth fan fillet studs, Grand-Place plaque ovolo pins, Grand-Place sign board quirk dots, Grand-Place glare shield nib beads, Grand-Place Town Hall forecourt keel pins, Grand-Place Broodhuis forecourt toe pins, Grand-Place star outer heel dots, Grand-Place diagonal verge beads, Grand-Place wear patch brow studs, Grand-Place gully soffit dots, Grand-Place crosswalk stripe intrados pins, Grand-Place chain extrados beads, Grand-Place tactile apron pins, Grand-Place junction box drip dots, Grand-Place ramp cavetto beads, Grand-Place plaza scotia studs, Grand-Place rose astragal dot', () => {
  for (const s of ['Grand-Place cobble row gold arris pins', 'Grand-Place kerb north gold chamfer beads', 'Grand-Place kerb south gold rebate beads', 'Grand-Place mouth fan gold fillet studs', 'Grand-Place plaque gold ovolo pins', 'Grand-Place sign board gold quirk dots', 'Grand-Place glare shield gold nib beads', 'Grand-Place Town Hall forecourt gold keel pins', 'Grand-Place Broodhuis forecourt gold toe pins', 'Grand-Place star outer gold heel dots', 'Grand-Place diagonal gold verge beads', 'Grand-Place wear patch gold brow studs', 'Grand-Place gully gold soffit dots', 'Grand-Place crosswalk stripe gold intrados pins', 'Grand-Place chain gold extrados beads', 'Grand-Place tactile gold apron pins', 'Grand-Place junction box gold drip dots', 'Grand-Place ramp gold cavetto beads', 'Grand-Place plaza gold scotia studs', 'Grand-Place rose gold astragal dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3021-3040: guild-house set S5-1 —  arch chamfer I pins,  lintel rebate I beads,  keystone fillet I dots,  pier ovolo I studs,  awning quirk I beads,  valance nib I pins,  door keel I dots,  fanlight toe I pins,  window hood heel I beads,  window sill verge I studs,  shutter brow I pins,  cornice soffit I dots,  modillion intrados I beads,  gable extrados I pins,  attic apron I dots,  oculus drip I studs,  pediment cavetto I pins,  chimney scotia I beads,  roof ridge astragal I pins,  plinth arris I studs', () => {
  for (const s of [' arch chamfer I pins', ' lintel gold rebate I beads', ' keystone gold fillet I dots', ' pier gold ovolo I studs', ' awning gold quirk I beads', ' valance gold nib I pins', ' door gold keel I dots', ' fanlight gold toe I pins', ' window hood gold heel I beads', ' window sill gold verge I studs', ' shutter gold brow I pins', ' cornice gold soffit I dots', ' modillion gold intrados I beads', ' gable gold extrados I pins', ' attic gold apron I dots', ' oculus gold drip I studs', ' pediment gold cavetto I pins', ' chimney gold scotia I beads', ' roof ridge gold astragal I pins', ' plinth gold arris I studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3041-3060: Town Hall batch S5-1 — Lancet tracery rebate I pins, Lancet glass fillet I dots, Buttress ovolo I studs, Wing arcade arch quirk I beads, Wing window hood nib I pins, Balcony coping keel I beads, Merlon toe I pins, Tower string heel I dots, Belfry louver verge I beads, Lantern brow I pins, Spire soffit I studs, Dragon wing intrados I dots, Halo extrados I pins, Portal step apron I beads, Portal arch drip I pins, Tower shaft corner cavetto I dots, Wing cornice fascia scotia I beads, Facade niche astragal I pins, Parapet coping arris I dots, Eave gutter chamfer I pins', () => {
  for (const s of ['Lancet tracery gold rebate I pins', 'Lancet glass gold fillet I dots', 'Buttress gold ovolo I studs', 'Wing arcade arch gold quirk I beads', 'Wing window hood gold nib I pins', 'Balcony coping gold keel I beads', 'Merlon gold toe I pins', 'Tower string gold heel I dots', 'Belfry louver gold verge I beads', 'Lantern gold brow I pins', 'Spire gold soffit I studs', 'Dragon wing gold intrados I dots', 'Halo gold extrados I pins', 'Portal step gold apron I beads', 'Portal arch gold drip I pins', 'Tower shaft corner gold cavetto I dots', 'Wing cornice fascia gold scotia I beads', 'Facade niche gold astragal I pins', 'Parapet coping gold arris I dots', 'Eave gutter gold chamfer I pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3061-3080: Broodhuis batch S5-1 — King’s House arch fillet I studs, King’s House pier ovolo I beads, King’s House quirk I pins, King’s House canopy nib I dots, King’s House keel I pins, King’s House string toe I beads, King’s House dentil heel I dots, King’s House gable step verge I pins, King’s House clock bezel brow I beads, King’s House shaft soffit I dots, King’s House octagon intrados I pins, King’s House dome extrados I dots, King’s House dormer hood apron I studs, King’s House ridge drip I beads, King’s House bearer standard cavetto I pins, King’s House plinth scotia I dots, King’s House gallery arch astragal I beads, King’s House crossbar arris I studs, King’s House parapet chamfer I dots, King’s House facade rebate I bead', () => {
  for (const s of ['King’s House arch gold fillet I studs', 'King’s House pier gold ovolo I beads', 'King’s House gold quirk I pins', 'King’s House canopy gold nib I dots', 'King’s House gold keel I pins', 'King’s House string gold toe I beads', 'King’s House dentil gold heel I dots', 'King’s House gable step gold verge I pins', 'King’s House clock bezel gold brow I beads', 'King’s House shaft gold soffit I dots', 'King’s House octagon gold intrados I pins', 'King’s House dome gold extrados I dots', 'King’s House dormer hood gold apron I studs', 'King’s House ridge gold drip I beads', 'King’s House bearer standard gold cavetto I pins', 'King’s House plinth gold scotia I dots', 'King’s House gallery arch gold astragal I beads', 'King’s House crossbar gold arris I studs', 'King’s House parapet gold chamfer I dots', 'King’s House facade gold rebate I bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3081-3100: Grand-Place square batch S5-2 — Grand-Place cobble row ovolo I pins, Grand-Place kerb north quirk I beads, Grand-Place kerb south nib I beads, Grand-Place mouth fan keel I studs, Grand-Place plaque toe I pins, Grand-Place sign board heel I dots, Grand-Place glare shield verge I beads, Grand-Place Town Hall forecourt brow I pins, Grand-Place Broodhuis forecourt soffit I pins, Grand-Place star outer intrados I dots, Grand-Place diagonal extrados I beads, Grand-Place wear patch apron I studs, Grand-Place gully drip I dots, Grand-Place crosswalk stripe cavetto I pins, Grand-Place chain scotia I beads, Grand-Place tactile astragal I pins, Grand-Place junction box arris I dots, Grand-Place ramp chamfer I beads, Grand-Place plaza rebate I studs, Grand-Place rose fillet I dot', () => {
  for (const s of ['Grand-Place cobble row gold ovolo I pins', 'Grand-Place kerb north gold quirk I beads', 'Grand-Place kerb south gold nib I beads', 'Grand-Place mouth fan gold keel I studs', 'Grand-Place plaque gold toe I pins', 'Grand-Place sign board gold heel I dots', 'Grand-Place glare shield gold verge I beads', 'Grand-Place Town Hall forecourt gold brow I pins', 'Grand-Place Broodhuis forecourt gold soffit I pins', 'Grand-Place star outer gold intrados I dots', 'Grand-Place diagonal gold extrados I beads', 'Grand-Place wear patch gold apron I studs', 'Grand-Place gully gold drip I dots', 'Grand-Place crosswalk stripe gold cavetto I pins', 'Grand-Place chain gold scotia I beads', 'Grand-Place tactile gold astragal I pins', 'Grand-Place junction box gold arris I dots', 'Grand-Place ramp gold chamfer I beads', 'Grand-Place plaza gold rebate I studs', 'Grand-Place rose gold fillet I dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3101-3120: guild-house set S5-2 —  arch I quirk pins,  lintel I nib beads,  keystone I keel dots,  pier I toe studs,  awning I heel beads,  valance I verge pins,  door I brow dots,  fanlight I soffit pins,  window hood I intrados beads,  window sill I extrados studs,  shutter I apron pins,  cornice I drip dots,  modillion I cavetto beads,  gable I scotia pins,  attic I astragal dots,  oculus I arris studs,  pediment I chamfer pins,  chimney I rebate beads,  roof ridge I fillet pins,  plinth I ovolo studs', () => {
  for (const s of [' arch I quirk pins', ' lintel gold I nib beads', ' keystone gold I keel dots', ' pier gold I toe studs', ' awning gold I heel beads', ' valance gold I verge pins', ' door gold I brow dots', ' fanlight gold I soffit pins', ' window hood gold I intrados beads', ' window sill gold I extrados studs', ' shutter gold I apron pins', ' cornice gold I drip dots', ' modillion gold I cavetto beads', ' gable gold I scotia pins', ' attic gold I astragal dots', ' oculus gold I arris studs', ' pediment gold I chamfer pins', ' chimney gold I rebate beads', ' roof ridge gold I fillet pins', ' plinth gold I ovolo studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3121-3140: Town Hall batch S5-2 — Lancet tracery I nib pins, Lancet glass I keel dots, Buttress I toe studs, Wing arcade arch I heel beads, Wing window hood I verge pins, Balcony coping I brow beads, Merlon I soffit pins, Tower string I intrados dots, Belfry louver I extrados beads, Lantern I apron pins, Spire I drip studs, Dragon wing I cavetto dots, Halo I scotia pins, Portal step I astragal beads, Portal arch I arris pins, Tower shaft corner I chamfer dots, Wing cornice fascia I rebate beads, Facade niche I fillet pins, Parapet coping I ovolo dots, Eave gutter I quirk pins', () => {
  for (const s of ['Lancet tracery gold I nib pins', 'Lancet glass gold I keel dots', 'Buttress gold I toe studs', 'Wing arcade arch gold I heel beads', 'Wing window hood gold I verge pins', 'Balcony coping gold I brow beads', 'Merlon gold I soffit pins', 'Tower string gold I intrados dots', 'Belfry louver gold I extrados beads', 'Lantern gold I apron pins', 'Spire gold I drip studs', 'Dragon wing gold I cavetto dots', 'Halo gold I scotia pins', 'Portal step gold I astragal beads', 'Portal arch gold I arris pins', 'Tower shaft corner gold I chamfer dots', 'Wing cornice fascia gold I rebate beads', 'Facade niche gold I fillet pins', 'Parapet coping gold I ovolo dots', 'Eave gutter gold I quirk pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3141-3160: Broodhuis batch S5-2 — King’s House arch I keel studs, King’s House pier I toe beads, King’s House I heel pins, King’s House canopy I verge dots, King’s House I brow pins, King’s House string I soffit beads, King’s House dentil I intrados dots, King’s House gable step I extrados pins, King’s House clock bezel I apron beads, King’s House shaft I drip dots, King’s House octagon I cavetto pins, King’s House dome I scotia dots, King’s House dormer hood I astragal studs, King’s House ridge I arris beads, King’s House bearer standard I chamfer pins, King’s House plinth I rebate dots, King’s House gallery arch I fillet beads, King’s House crossbar I ovolo studs, King’s House parapet I quirk dots, King’s House facade I nib bead', () => {
  for (const s of ['King’s House arch gold I keel studs', 'King’s House pier gold I toe beads', 'King’s House gold I heel pins', 'King’s House canopy gold I verge dots', 'King’s House gold I brow pins', 'King’s House string gold I soffit beads', 'King’s House dentil gold I intrados dots', 'King’s House gable step gold I extrados pins', 'King’s House clock bezel gold I apron beads', 'King’s House shaft gold I drip dots', 'King’s House octagon gold I cavetto pins', 'King’s House dome gold I scotia dots', 'King’s House dormer hood gold I astragal studs', 'King’s House ridge gold I arris beads', 'King’s House bearer standard gold I chamfer pins', 'King’s House plinth gold I rebate dots', 'King’s House gallery arch gold I fillet beads', 'King’s House crossbar gold I ovolo studs', 'King’s House parapet gold I quirk dots', 'King’s House facade gold I nib bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3161-3180: Grand-Place square batch S5-3 — Grand-Place cobble row I toe pins, Grand-Place kerb north I heel beads, Grand-Place kerb south I verge beads, Grand-Place mouth fan I brow studs, Grand-Place plaque I soffit pins, Grand-Place sign board I intrados dots, Grand-Place glare shield I extrados beads, Grand-Place Town Hall forecourt I apron pins, Grand-Place Broodhuis forecourt I drip pins, Grand-Place star outer I cavetto dots, Grand-Place diagonal I scotia beads, Grand-Place wear patch I astragal studs, Grand-Place gully I arris dots, Grand-Place crosswalk stripe I chamfer pins, Grand-Place chain I rebate beads, Grand-Place tactile I fillet pins, Grand-Place junction box I ovolo dots, Grand-Place ramp I quirk beads, Grand-Place plaza I nib studs, Grand-Place rose I keel dot', () => {
  for (const s of ['Grand-Place cobble row gold I toe pins', 'Grand-Place kerb north gold I heel beads', 'Grand-Place kerb south gold I verge beads', 'Grand-Place mouth fan gold I brow studs', 'Grand-Place plaque gold I soffit pins', 'Grand-Place sign board gold I intrados dots', 'Grand-Place glare shield gold I extrados beads', 'Grand-Place Town Hall forecourt gold I apron pins', 'Grand-Place Broodhuis forecourt gold I drip pins', 'Grand-Place star outer gold I cavetto dots', 'Grand-Place diagonal gold I scotia beads', 'Grand-Place wear patch gold I astragal studs', 'Grand-Place gully gold I arris dots', 'Grand-Place crosswalk stripe gold I chamfer pins', 'Grand-Place chain gold I rebate beads', 'Grand-Place tactile gold I fillet pins', 'Grand-Place junction box gold I ovolo dots', 'Grand-Place ramp gold I quirk beads', 'Grand-Place plaza gold I nib studs', 'Grand-Place rose gold I keel dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3181-3200: guild-house set S5-3 —  arch I heel pins,  lintel I verge beads,  keystone I brow dots,  pier I soffit studs,  awning I intrados beads,  valance I extrados pins,  door I apron dots,  fanlight I drip pins,  window hood I cavetto beads,  window sill I scotia studs,  shutter I astragal pins,  cornice I arris dots,  modillion I chamfer beads,  gable I rebate pins,  attic I fillet dots,  oculus I ovolo studs,  pediment I quirk pins,  chimney I nib beads,  roof ridge I keel pins,  plinth I toe studs', () => {
  for (const s of [' arch I heel pins', ' lintel gold I verge beads', ' keystone gold I brow dots', ' pier gold I soffit studs', ' awning gold I intrados beads', ' valance gold I extrados pins', ' door gold I apron dots', ' fanlight gold I drip pins', ' window hood gold I cavetto beads', ' window sill gold I scotia studs', ' shutter gold I astragal pins', ' cornice gold I arris dots', ' modillion gold I chamfer beads', ' gable gold I rebate pins', ' attic gold I fillet dots', ' oculus gold I ovolo studs', ' pediment gold I quirk pins', ' chimney gold I nib beads', ' roof ridge gold I keel pins', ' plinth gold I toe studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3201-3220: Town Hall batch S5-3 — Lancet tracery I verge pins, Lancet glass I brow dots, Buttress I soffit studs, Wing arcade arch I intrados beads, Wing window hood I extrados pins, Balcony coping I apron beads, Merlon I drip pins, Tower string I cavetto dots, Belfry louver I scotia beads, Lantern I astragal pins, Spire I arris studs, Dragon wing I chamfer dots, Halo I rebate pins, Portal step I fillet beads, Portal arch I ovolo pins, Tower shaft corner I quirk dots, Wing cornice fascia I nib beads, Facade niche I keel pins, Parapet coping I toe dots, Eave gutter I heel pins', () => {
  for (const s of ['Lancet tracery gold I verge pins', 'Lancet glass gold I brow dots', 'Buttress gold I soffit studs', 'Wing arcade arch gold I intrados beads', 'Wing window hood gold I extrados pins', 'Balcony coping gold I apron beads', 'Merlon gold I drip pins', 'Tower string gold I cavetto dots', 'Belfry louver gold I scotia beads', 'Lantern gold I astragal pins', 'Spire gold I arris studs', 'Dragon wing gold I chamfer dots', 'Halo gold I rebate pins', 'Portal step gold I fillet beads', 'Portal arch gold I ovolo pins', 'Tower shaft corner gold I quirk dots', 'Wing cornice fascia gold I nib beads', 'Facade niche gold I keel pins', 'Parapet coping gold I toe dots', 'Eave gutter gold I heel pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3221-3240: Broodhuis batch S5-3 — King’s House arch I brow studs, King’s House pier I soffit beads, King’s House I intrados pins, King’s House canopy I extrados dots, King’s House I apron pins, King’s House string I drip beads, King’s House dentil I cavetto dots, King’s House gable step I scotia pins, King’s House clock bezel I astragal beads, King’s House shaft I arris dots, King’s House octagon I chamfer pins, King’s House dome I rebate dots, King’s House dormer hood I fillet studs, King’s House ridge I ovolo beads, King’s House bearer standard I quirk pins, King’s House plinth I nib dots, King’s House gallery arch I keel beads, King’s House crossbar I toe studs, King’s House parapet I heel dots, King’s House facade I verge bead', () => {
  for (const s of ['King’s House arch gold I brow studs', 'King’s House pier gold I soffit beads', 'King’s House gold I intrados pins', 'King’s House canopy gold I extrados dots', 'King’s House gold I apron pins', 'King’s House string gold I drip beads', 'King’s House dentil gold I cavetto dots', 'King’s House gable step gold I scotia pins', 'King’s House clock bezel gold I astragal beads', 'King’s House shaft gold I arris dots', 'King’s House octagon gold I chamfer pins', 'King’s House dome gold I rebate dots', 'King’s House dormer hood gold I fillet studs', 'King’s House ridge gold I ovolo beads', 'King’s House bearer standard gold I quirk pins', 'King’s House plinth gold I nib dots', 'King’s House gallery arch gold I keel beads', 'King’s House crossbar gold I toe studs', 'King’s House parapet gold I heel dots', 'King’s House facade gold I verge bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3241-3260: Grand-Place square batch S5-4 — Grand-Place cobble row I soffit pins, Grand-Place kerb north I intrados beads, Grand-Place kerb south I extrados beads, Grand-Place mouth fan I apron studs, Grand-Place plaque I drip pins, Grand-Place sign board I cavetto dots, Grand-Place glare shield I scotia beads, Grand-Place Town Hall forecourt I astragal pins, Grand-Place Broodhuis forecourt I arris pins, Grand-Place star outer I chamfer dots, Grand-Place diagonal I rebate beads, Grand-Place wear patch I fillet studs, Grand-Place gully I ovolo dots, Grand-Place crosswalk stripe I quirk pins, Grand-Place chain I nib beads, Grand-Place tactile I keel pins, Grand-Place junction box I toe dots, Grand-Place ramp I heel beads, Grand-Place plaza I verge studs, Grand-Place rose I brow dot', () => {
  for (const s of ['Grand-Place cobble row gold I soffit pins', 'Grand-Place kerb north gold I intrados beads', 'Grand-Place kerb south gold I extrados beads', 'Grand-Place mouth fan gold I apron studs', 'Grand-Place plaque gold I drip pins', 'Grand-Place sign board gold I cavetto dots', 'Grand-Place glare shield gold I scotia beads', 'Grand-Place Town Hall forecourt gold I astragal pins', 'Grand-Place Broodhuis forecourt gold I arris pins', 'Grand-Place star outer gold I chamfer dots', 'Grand-Place diagonal gold I rebate beads', 'Grand-Place wear patch gold I fillet studs', 'Grand-Place gully gold I ovolo dots', 'Grand-Place crosswalk stripe gold I quirk pins', 'Grand-Place chain gold I nib beads', 'Grand-Place tactile gold I keel pins', 'Grand-Place junction box gold I toe dots', 'Grand-Place ramp gold I heel beads', 'Grand-Place plaza gold I verge studs', 'Grand-Place rose gold I brow dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3261-3280: guild-house set S5-4 —  arch I intrados pins,  lintel I extrados beads,  keystone I apron dots,  pier I drip studs,  awning I cavetto beads,  valance I scotia pins,  door I astragal dots,  fanlight I arris pins,  window hood I chamfer beads,  window sill I rebate studs,  shutter I fillet pins,  cornice I ovolo dots,  modillion I quirk beads,  gable I nib pins,  attic I keel dots,  oculus I toe studs,  pediment I heel pins,  chimney I verge beads,  roof ridge I brow pins,  plinth I soffit studs', () => {
  for (const s of [' arch I intrados pins', ' lintel gold I extrados beads', ' keystone gold I apron dots', ' pier gold I drip studs', ' awning gold I cavetto beads', ' valance gold I scotia pins', ' door gold I astragal dots', ' fanlight gold I arris pins', ' window hood gold I chamfer beads', ' window sill gold I rebate studs', ' shutter gold I fillet pins', ' cornice gold I ovolo dots', ' modillion gold I quirk beads', ' gable gold I nib pins', ' attic gold I keel dots', ' oculus gold I toe studs', ' pediment gold I heel pins', ' chimney gold I verge beads', ' roof ridge gold I brow pins', ' plinth gold I soffit studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3281-3300: Town Hall batch S5-4 — Lancet tracery I extrados pins, Lancet glass I apron dots, Buttress I drip studs, Wing arcade arch I cavetto beads, Wing window hood I scotia pins, Balcony coping I astragal beads, Merlon I arris pins, Tower string I chamfer dots, Belfry louver I rebate beads, Lantern I fillet pins, Spire I ovolo studs, Dragon wing I quirk dots, Halo I nib pins, Portal step I keel beads, Portal arch I toe pins, Tower shaft corner I heel dots, Wing cornice fascia I verge beads, Facade niche I brow pins, Parapet coping I soffit dots, Eave gutter I intrados pins', () => {
  for (const s of ['Lancet tracery gold I extrados pins', 'Lancet glass gold I apron dots', 'Buttress gold I drip studs', 'Wing arcade arch gold I cavetto beads', 'Wing window hood gold I scotia pins', 'Balcony coping gold I astragal beads', 'Merlon gold I arris pins', 'Tower string gold I chamfer dots', 'Belfry louver gold I rebate beads', 'Lantern gold I fillet pins', 'Spire gold I ovolo studs', 'Dragon wing gold I quirk dots', 'Halo gold I nib pins', 'Portal step gold I keel beads', 'Portal arch gold I toe pins', 'Tower shaft corner gold I heel dots', 'Wing cornice fascia gold I verge beads', 'Facade niche gold I brow pins', 'Parapet coping gold I soffit dots', 'Eave gutter gold I intrados pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3301-3320: Broodhuis batch S5-4 — King’s House arch I apron studs, King’s House pier I drip beads, King’s House I cavetto pins, King’s House canopy I scotia dots, King’s House I astragal pins, King’s House string I arris beads, King’s House dentil I chamfer dots, King’s House gable step I rebate pins, King’s House clock bezel I fillet beads, King’s House shaft I ovolo dots, King’s House octagon I quirk pins, King’s House dome I nib dots, King’s House dormer hood I keel studs, King’s House ridge I toe beads, King’s House bearer standard I heel pins, King’s House plinth I verge dots, King’s House gallery arch I brow beads, King’s House crossbar I soffit studs, King’s House parapet I intrados dots, King’s House facade I extrados bead', () => {
  for (const s of ['King’s House arch gold I apron studs', 'King’s House pier gold I drip beads', 'King’s House gold I cavetto pins', 'King’s House canopy gold I scotia dots', 'King’s House gold I astragal pins', 'King’s House string gold I arris beads', 'King’s House dentil gold I chamfer dots', 'King’s House gable step gold I rebate pins', 'King’s House clock bezel gold I fillet beads', 'King’s House shaft gold I ovolo dots', 'King’s House octagon gold I quirk pins', 'King’s House dome gold I nib dots', 'King’s House dormer hood gold I keel studs', 'King’s House ridge gold I toe beads', 'King’s House bearer standard gold I heel pins', 'King’s House plinth gold I verge dots', 'King’s House gallery arch gold I brow beads', 'King’s House crossbar gold I soffit studs', 'King’s House parapet gold I intrados dots', 'King’s House facade gold I extrados bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3321-3340: Grand-Place square batch S5-5 — Grand-Place cobble row I drip pins, Grand-Place kerb north I cavetto beads, Grand-Place kerb south I scotia beads, Grand-Place mouth fan I astragal studs, Grand-Place plaque I arris pins, Grand-Place sign board I chamfer dots, Grand-Place glare shield I rebate beads, Grand-Place Town Hall forecourt I fillet pins, Grand-Place Broodhuis forecourt I ovolo pins, Grand-Place star outer I quirk dots, Grand-Place diagonal I nib beads, Grand-Place wear patch I keel studs, Grand-Place gully I toe dots, Grand-Place crosswalk stripe I heel pins, Grand-Place chain I verge beads, Grand-Place tactile I brow pins, Grand-Place junction box I soffit dots, Grand-Place ramp I intrados beads, Grand-Place plaza I extrados studs, Grand-Place rose I apron dot', () => {
  for (const s of ['Grand-Place cobble row gold I drip pins', 'Grand-Place kerb north gold I cavetto beads', 'Grand-Place kerb south gold I scotia beads', 'Grand-Place mouth fan gold I astragal studs', 'Grand-Place plaque gold I arris pins', 'Grand-Place sign board gold I chamfer dots', 'Grand-Place glare shield gold I rebate beads', 'Grand-Place Town Hall forecourt gold I fillet pins', 'Grand-Place Broodhuis forecourt gold I ovolo pins', 'Grand-Place star outer gold I quirk dots', 'Grand-Place diagonal gold I nib beads', 'Grand-Place wear patch gold I keel studs', 'Grand-Place gully gold I toe dots', 'Grand-Place crosswalk stripe gold I heel pins', 'Grand-Place chain gold I verge beads', 'Grand-Place tactile gold I brow pins', 'Grand-Place junction box gold I soffit dots', 'Grand-Place ramp gold I intrados beads', 'Grand-Place plaza gold I extrados studs', 'Grand-Place rose gold I apron dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3341-3360: guild-house set S5-5 —  arch I cavetto pins,  lintel I scotia beads,  keystone I astragal dots,  pier I arris studs,  awning I chamfer beads,  valance I rebate pins,  door I fillet dots,  fanlight I ovolo pins,  window hood I quirk beads,  window sill I nib studs,  shutter I keel pins,  cornice I toe dots,  modillion I heel beads,  gable I verge pins,  attic I brow dots,  oculus I soffit studs,  pediment I intrados pins,  chimney I extrados beads,  roof ridge I apron pins,  plinth I drip studs', () => {
  for (const s of [' arch I cavetto pins', ' lintel gold I scotia beads', ' keystone gold I astragal dots', ' pier gold I arris studs', ' awning gold I chamfer beads', ' valance gold I rebate pins', ' door gold I fillet dots', ' fanlight gold I ovolo pins', ' window hood gold I quirk beads', ' window sill gold I nib studs', ' shutter gold I keel pins', ' cornice gold I toe dots', ' modillion gold I heel beads', ' gable gold I verge pins', ' attic gold I brow dots', ' oculus gold I soffit studs', ' pediment gold I intrados pins', ' chimney gold I extrados beads', ' roof ridge gold I apron pins', ' plinth gold I drip studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3361-3380: Town Hall batch S5-5 — Lancet tracery I scotia pins, Lancet glass I astragal dots, Buttress I arris studs, Wing arcade arch I chamfer beads, Wing window hood I rebate pins, Balcony coping I fillet beads, Merlon I ovolo pins, Tower string I quirk dots, Belfry louver I nib beads, Lantern I keel pins, Spire I toe studs, Dragon wing I heel dots, Halo I verge pins, Portal step I brow beads, Portal arch I soffit pins, Tower shaft corner I intrados dots, Wing cornice fascia I extrados beads, Facade niche I apron pins, Parapet coping I drip dots, Eave gutter I cavetto pins', () => {
  for (const s of ['Lancet tracery gold I scotia pins', 'Lancet glass gold I astragal dots', 'Buttress gold I arris studs', 'Wing arcade arch gold I chamfer beads', 'Wing window hood gold I rebate pins', 'Balcony coping gold I fillet beads', 'Merlon gold I ovolo pins', 'Tower string gold I quirk dots', 'Belfry louver gold I nib beads', 'Lantern gold I keel pins', 'Spire gold I toe studs', 'Dragon wing gold I heel dots', 'Halo gold I verge pins', 'Portal step gold I brow beads', 'Portal arch gold I soffit pins', 'Tower shaft corner gold I intrados dots', 'Wing cornice fascia gold I extrados beads', 'Facade niche gold I apron pins', 'Parapet coping gold I drip dots', 'Eave gutter gold I cavetto pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3381-3400: Broodhuis batch S5-5 — King’s House arch I astragal studs, King’s House pier I arris beads, King’s House I chamfer pins, King’s House canopy I rebate dots, King’s House I fillet pins, King’s House string I ovolo beads, King’s House dentil I quirk dots, King’s House gable step I nib pins, King’s House clock bezel I keel beads, King’s House shaft I toe dots, King’s House octagon I heel pins, King’s House dome I verge dots, King’s House dormer hood I brow studs, King’s House ridge I soffit beads, King’s House bearer standard I intrados pins, King’s House plinth I extrados dots, King’s House gallery arch I apron beads, King’s House crossbar I drip studs, King’s House parapet I cavetto dots, King’s House facade I scotia bead', () => {
  for (const s of ['King’s House arch gold I astragal studs', 'King’s House pier gold I arris beads', 'King’s House gold I chamfer pins', 'King’s House canopy gold I rebate dots', 'King’s House gold I fillet pins', 'King’s House string gold I ovolo beads', 'King’s House dentil gold I quirk dots', 'King’s House gable step gold I nib pins', 'King’s House clock bezel gold I keel beads', 'King’s House shaft gold I toe dots', 'King’s House octagon gold I heel pins', 'King’s House dome gold I verge dots', 'King’s House dormer hood gold I brow studs', 'King’s House ridge gold I soffit beads', 'King’s House bearer standard gold I intrados pins', 'King’s House plinth gold I extrados dots', 'King’s House gallery arch gold I apron beads', 'King’s House crossbar gold I drip studs', 'King’s House parapet gold I cavetto dots', 'King’s House facade gold I scotia bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3401-3420: Grand-Place square batch S5-6 — Grand-Place cobble row I arris pins, Grand-Place kerb north I chamfer beads, Grand-Place kerb south I rebate beads, Grand-Place mouth fan I fillet studs, Grand-Place plaque I ovolo pins, Grand-Place sign board I quirk dots, Grand-Place glare shield I nib beads, Grand-Place Town Hall forecourt I keel pins, Grand-Place Broodhuis forecourt I toe pins, Grand-Place star outer I heel dots, Grand-Place diagonal I verge beads, Grand-Place wear patch I brow studs, Grand-Place gully I soffit dots, Grand-Place crosswalk stripe I intrados pins, Grand-Place chain I extrados beads, Grand-Place tactile I apron pins, Grand-Place junction box I drip dots, Grand-Place ramp I cavetto beads, Grand-Place plaza I scotia studs, Grand-Place rose I astragal dot', () => {
  for (const s of ['Grand-Place cobble row gold I arris pins', 'Grand-Place kerb north gold I chamfer beads', 'Grand-Place kerb south gold I rebate beads', 'Grand-Place mouth fan gold I fillet studs', 'Grand-Place plaque gold I ovolo pins', 'Grand-Place sign board gold I quirk dots', 'Grand-Place glare shield gold I nib beads', 'Grand-Place Town Hall forecourt gold I keel pins', 'Grand-Place Broodhuis forecourt gold I toe pins', 'Grand-Place star outer gold I heel dots', 'Grand-Place diagonal gold I verge beads', 'Grand-Place wear patch gold I brow studs', 'Grand-Place gully gold I soffit dots', 'Grand-Place crosswalk stripe gold I intrados pins', 'Grand-Place chain gold I extrados beads', 'Grand-Place tactile gold I apron pins', 'Grand-Place junction box gold I drip dots', 'Grand-Place ramp gold I cavetto beads', 'Grand-Place plaza gold I scotia studs', 'Grand-Place rose gold I astragal dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3421-3440: guild-house set S5-6 —  arch I chamfer pins,  lintel I rebate beads,  keystone I fillet dots,  pier I ovolo studs,  awning I quirk beads,  valance I nib pins,  door I keel dots,  fanlight I toe pins,  window hood I heel beads,  window sill I verge studs,  shutter I brow pins,  cornice I soffit dots,  modillion I intrados beads,  gable I extrados pins,  attic I apron dots,  oculus I drip studs,  pediment I cavetto pins,  chimney I scotia beads,  roof ridge I astragal pins,  plinth I arris studs', () => {
  for (const s of [' arch I chamfer pins', ' lintel gold I rebate beads', ' keystone gold I fillet dots', ' pier gold I ovolo studs', ' awning gold I quirk beads', ' valance gold I nib pins', ' door gold I keel dots', ' fanlight gold I toe pins', ' window hood gold I heel beads', ' window sill gold I verge studs', ' shutter gold I brow pins', ' cornice gold I soffit dots', ' modillion gold I intrados beads', ' gable gold I extrados pins', ' attic gold I apron dots', ' oculus gold I drip studs', ' pediment gold I cavetto pins', ' chimney gold I scotia beads', ' roof ridge gold I astragal pins', ' plinth gold I arris studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3441-3460: Town Hall batch S5-6 — Lancet tracery I rebate pins, Lancet glass I fillet dots, Buttress I ovolo studs, Wing arcade arch I quirk beads, Wing window hood I nib pins, Balcony coping I keel beads, Merlon I toe pins, Tower string I heel dots, Belfry louver I verge beads, Lantern I brow pins, Spire I soffit studs, Dragon wing I intrados dots, Halo I extrados pins, Portal step I apron beads, Portal arch I drip pins, Tower shaft corner I cavetto dots, Wing cornice fascia I scotia beads, Facade niche I astragal pins, Parapet coping I arris dots, Eave gutter I chamfer pins', () => {
  for (const s of ['Lancet tracery gold I rebate pins', 'Lancet glass gold I fillet dots', 'Buttress gold I ovolo studs', 'Wing arcade arch gold I quirk beads', 'Wing window hood gold I nib pins', 'Balcony coping gold I keel beads', 'Merlon gold I toe pins', 'Tower string gold I heel dots', 'Belfry louver gold I verge beads', 'Lantern gold I brow pins', 'Spire gold I soffit studs', 'Dragon wing gold I intrados dots', 'Halo gold I extrados pins', 'Portal step gold I apron beads', 'Portal arch gold I drip pins', 'Tower shaft corner gold I cavetto dots', 'Wing cornice fascia gold I scotia beads', 'Facade niche gold I astragal pins', 'Parapet coping gold I arris dots', 'Eave gutter gold I chamfer pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3461-3480: Broodhuis batch S5-6 — King’s House arch I fillet studs, King’s House pier I ovolo beads, King’s House I quirk pins, King’s House canopy I nib dots, King’s House I keel pins, King’s House string I toe beads, King’s House dentil I heel dots, King’s House gable step I verge pins, King’s House clock bezel I brow beads, King’s House shaft I soffit dots, King’s House octagon I intrados pins, King’s House dome I extrados dots, King’s House dormer hood I apron studs, King’s House ridge I drip beads, King’s House bearer standard I cavetto pins, King’s House plinth I scotia dots, King’s House gallery arch I astragal beads, King’s House crossbar I arris studs, King’s House parapet I chamfer dots, King’s House facade I rebate bead', () => {
  for (const s of ['King’s House arch gold I fillet studs', 'King’s House pier gold I ovolo beads', 'King’s House gold I quirk pins', 'King’s House canopy gold I nib dots', 'King’s House gold I keel pins', 'King’s House string gold I toe beads', 'King’s House dentil gold I heel dots', 'King’s House gable step gold I verge pins', 'King’s House clock bezel gold I brow beads', 'King’s House shaft gold I soffit dots', 'King’s House octagon gold I intrados pins', 'King’s House dome gold I extrados dots', 'King’s House dormer hood gold I apron studs', 'King’s House ridge gold I drip beads', 'King’s House bearer standard gold I cavetto pins', 'King’s House plinth gold I scotia dots', 'King’s House gallery arch gold I astragal beads', 'King’s House crossbar gold I arris studs', 'King’s House parapet gold I chamfer dots', 'King’s House facade gold I rebate bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3481-3500: Grand-Place square batch S5-7 — Grand-Place cobble row I ovolo pins, Grand-Place kerb north I quirk beads, Grand-Place kerb south I nib beads, Grand-Place mouth fan I keel studs, Grand-Place plaque I toe pins, Grand-Place sign board I heel dots, Grand-Place glare shield I verge beads, Grand-Place Town Hall forecourt I brow pins, Grand-Place Broodhuis forecourt I soffit pins, Grand-Place star outer I intrados dots, Grand-Place diagonal I extrados beads, Grand-Place wear patch I apron studs, Grand-Place gully I drip dots, Grand-Place crosswalk stripe I cavetto pins, Grand-Place chain I scotia beads, Grand-Place tactile I astragal pins, Grand-Place junction box I arris dots, Grand-Place ramp I chamfer beads, Grand-Place plaza I rebate studs, Grand-Place rose I fillet dot', () => {
  for (const s of ['Grand-Place cobble row gold I ovolo pins', 'Grand-Place kerb north gold I quirk beads', 'Grand-Place kerb south gold I nib beads', 'Grand-Place mouth fan gold I keel studs', 'Grand-Place plaque gold I toe pins', 'Grand-Place sign board gold I heel dots', 'Grand-Place glare shield gold I verge beads', 'Grand-Place Town Hall forecourt gold I brow pins', 'Grand-Place Broodhuis forecourt gold I soffit pins', 'Grand-Place star outer gold I intrados dots', 'Grand-Place diagonal gold I extrados beads', 'Grand-Place wear patch gold I apron studs', 'Grand-Place gully gold I drip dots', 'Grand-Place crosswalk stripe gold I cavetto pins', 'Grand-Place chain gold I scotia beads', 'Grand-Place tactile gold I astragal pins', 'Grand-Place junction box gold I arris dots', 'Grand-Place ramp gold I chamfer beads', 'Grand-Place plaza gold I rebate studs', 'Grand-Place rose gold I fillet dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3501-3520: guild-house set S5-7 —  arch I quirk I pins,  lintel I nib I beads,  keystone I keel I dots,  pier I toe I studs,  awning I heel I beads,  valance I verge I pins,  door I brow I dots,  fanlight I soffit I pins,  window hood I intrados I beads,  window sill I extrados I studs,  shutter I apron I pins,  cornice I drip I dots,  modillion I cavetto I beads,  gable I scotia I pins,  attic I astragal I dots,  oculus I arris I studs,  pediment I chamfer I pins,  chimney I rebate I beads,  roof ridge I fillet I pins,  plinth I ovolo I studs', () => {
  for (const s of [' arch I quirk I pins', ' lintel gold I nib I beads', ' keystone gold I keel I dots', ' pier gold I toe I studs', ' awning gold I heel I beads', ' valance gold I verge I pins', ' door gold I brow I dots', ' fanlight gold I soffit I pins', ' window hood gold I intrados I beads', ' window sill gold I extrados I studs', ' shutter gold I apron I pins', ' cornice gold I drip I dots', ' modillion gold I cavetto I beads', ' gable gold I scotia I pins', ' attic gold I astragal I dots', ' oculus gold I arris I studs', ' pediment gold I chamfer I pins', ' chimney gold I rebate I beads', ' roof ridge gold I fillet I pins', ' plinth gold I ovolo I studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3521-3540: Town Hall batch S5-7 — Lancet tracery I nib I pins, Lancet glass I keel I dots, Buttress I toe I studs, Wing arcade arch I heel I beads, Wing window hood I verge I pins, Balcony coping I brow I beads, Merlon I soffit I pins, Tower string I intrados I dots, Belfry louver I extrados I beads, Lantern I apron I pins, Spire I drip I studs, Dragon wing I cavetto I dots, Halo I scotia I pins, Portal step I astragal I beads, Portal arch I arris I pins, Tower shaft corner I chamfer I dots, Wing cornice fascia I rebate I beads, Facade niche I fillet I pins, Parapet coping I ovolo I dots, Eave gutter I quirk I pins', () => {
  for (const s of ['Lancet tracery gold I nib I pins', 'Lancet glass gold I keel I dots', 'Buttress gold I toe I studs', 'Wing arcade arch gold I heel I beads', 'Wing window hood gold I verge I pins', 'Balcony coping gold I brow I beads', 'Merlon gold I soffit I pins', 'Tower string gold I intrados I dots', 'Belfry louver gold I extrados I beads', 'Lantern gold I apron I pins', 'Spire gold I drip I studs', 'Dragon wing gold I cavetto I dots', 'Halo gold I scotia I pins', 'Portal step gold I astragal I beads', 'Portal arch gold I arris I pins', 'Tower shaft corner gold I chamfer I dots', 'Wing cornice fascia gold I rebate I beads', 'Facade niche gold I fillet I pins', 'Parapet coping gold I ovolo I dots', 'Eave gutter gold I quirk I pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3541-3560: Broodhuis batch S5-7 — King’s House arch I keel I studs, King’s House pier I toe I beads, King’s House I heel I pins, King’s House canopy I verge I dots, King’s House I brow I pins, King’s House string I soffit I beads, King’s House dentil I intrados I dots, King’s House gable step I extrados I pins, King’s House clock bezel I apron I beads, King’s House shaft I drip I dots, King’s House octagon I cavetto I pins, King’s House dome I scotia I dots, King’s House dormer hood I astragal I studs, King’s House ridge I arris I beads, King’s House bearer standard I chamfer I pins, King’s House plinth I rebate I dots, King’s House gallery arch I fillet I beads, King’s House crossbar I ovolo I studs, King’s House parapet I quirk I dots, King’s House facade I nib I bead', () => {
  for (const s of ['King’s House arch gold I keel I studs', 'King’s House pier gold I toe I beads', 'King’s House gold I heel I pins', 'King’s House canopy gold I verge I dots', 'King’s House gold I brow I pins', 'King’s House string gold I soffit I beads', 'King’s House dentil gold I intrados I dots', 'King’s House gable step gold I extrados I pins', 'King’s House clock bezel gold I apron I beads', 'King’s House shaft gold I drip I dots', 'King’s House octagon gold I cavetto I pins', 'King’s House dome gold I scotia I dots', 'King’s House dormer hood gold I astragal I studs', 'King’s House ridge gold I arris I beads', 'King’s House bearer standard gold I chamfer I pins', 'King’s House plinth gold I rebate I dots', 'King’s House gallery arch gold I fillet I beads', 'King’s House crossbar gold I ovolo I studs', 'King’s House parapet gold I quirk I dots', 'King’s House facade gold I nib I bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3561-3580: Grand-Place square batch S5-8 — Grand-Place cobble row I toe I pins, Grand-Place kerb north I heel I beads, Grand-Place kerb south I verge I beads, Grand-Place mouth fan I brow I studs, Grand-Place plaque I soffit I pins, Grand-Place sign board I intrados I dots, Grand-Place glare shield I extrados I beads, Grand-Place Town Hall forecourt I apron I pins, Grand-Place Broodhuis forecourt I drip I pins, Grand-Place star outer I cavetto I dots, Grand-Place diagonal I scotia I beads, Grand-Place wear patch I astragal I studs, Grand-Place gully I arris I dots, Grand-Place crosswalk stripe I chamfer I pins, Grand-Place chain I rebate I beads, Grand-Place tactile I fillet I pins, Grand-Place junction box I ovolo I dots, Grand-Place ramp I quirk I beads, Grand-Place plaza I nib I studs, Grand-Place rose I keel I dot', () => {
  for (const s of ['Grand-Place cobble row gold I toe I pins', 'Grand-Place kerb north gold I heel I beads', 'Grand-Place kerb south gold I verge I beads', 'Grand-Place mouth fan gold I brow I studs', 'Grand-Place plaque gold I soffit I pins', 'Grand-Place sign board gold I intrados I dots', 'Grand-Place glare shield gold I extrados I beads', 'Grand-Place Town Hall forecourt gold I apron I pins', 'Grand-Place Broodhuis forecourt gold I drip I pins', 'Grand-Place star outer gold I cavetto I dots', 'Grand-Place diagonal gold I scotia I beads', 'Grand-Place wear patch gold I astragal I studs', 'Grand-Place gully gold I arris I dots', 'Grand-Place crosswalk stripe gold I chamfer I pins', 'Grand-Place chain gold I rebate I beads', 'Grand-Place tactile gold I fillet I pins', 'Grand-Place junction box gold I ovolo I dots', 'Grand-Place ramp gold I quirk I beads', 'Grand-Place plaza gold I nib I studs', 'Grand-Place rose gold I keel I dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3581-3600: guild-house set S5-8 —  arch I I heel pins,  lintel I I verge beads,  keystone I I brow dots,  pier I I soffit studs,  awning I I intrados beads,  valance I I extrados pins,  door I I apron dots,  fanlight I I drip pins,  window hood I I cavetto beads,  window sill I I scotia studs,  shutter I I astragal pins,  cornice I I arris dots,  modillion I I chamfer beads,  gable I I rebate pins,  attic I I fillet dots,  oculus I I ovolo studs,  pediment I I quirk pins,  chimney I I nib beads,  roof ridge I I keel pins,  plinth I I toe studs', () => {
  for (const s of [' arch I I heel pins', ' lintel gold I I verge beads', ' keystone gold I I brow dots', ' pier gold I I soffit studs', ' awning gold I I intrados beads', ' valance gold I I extrados pins', ' door gold I I apron dots', ' fanlight gold I I drip pins', ' window hood gold I I cavetto beads', ' window sill gold I I scotia studs', ' shutter gold I I astragal pins', ' cornice gold I I arris dots', ' modillion gold I I chamfer beads', ' gable gold I I rebate pins', ' attic gold I I fillet dots', ' oculus gold I I ovolo studs', ' pediment gold I I quirk pins', ' chimney gold I I nib beads', ' roof ridge gold I I keel pins', ' plinth gold I I toe studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3601-3620: Town Hall batch S5-8 — Lancet tracery I I verge pins, Lancet glass I I brow dots, Buttress I I soffit studs, Wing arcade arch I I intrados beads, Wing window hood I I extrados pins, Balcony coping I I apron beads, Merlon I I drip pins, Tower string I I cavetto dots, Belfry louver I I scotia beads, Lantern I I astragal pins, Spire I I arris studs, Dragon wing I I chamfer dots, Halo I I rebate pins, Portal step I I fillet beads, Portal arch I I ovolo pins, Tower shaft corner I I quirk dots, Wing cornice fascia I I nib beads, Facade niche I I keel pins, Parapet coping I I toe dots, Eave gutter I I heel pins', () => {
  for (const s of ['Lancet tracery gold I I verge pins', 'Lancet glass gold I I brow dots', 'Buttress gold I I soffit studs', 'Wing arcade arch gold I I intrados beads', 'Wing window hood gold I I extrados pins', 'Balcony coping gold I I apron beads', 'Merlon gold I I drip pins', 'Tower string gold I I cavetto dots', 'Belfry louver gold I I scotia beads', 'Lantern gold I I astragal pins', 'Spire gold I I arris studs', 'Dragon wing gold I I chamfer dots', 'Halo gold I I rebate pins', 'Portal step gold I I fillet beads', 'Portal arch gold I I ovolo pins', 'Tower shaft corner gold I I quirk dots', 'Wing cornice fascia gold I I nib beads', 'Facade niche gold I I keel pins', 'Parapet coping gold I I toe dots', 'Eave gutter gold I I heel pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3621-3640: Broodhuis batch S5-8 — King’s House arch I I brow studs, King’s House pier I I soffit beads, King’s House I I intrados pins, King’s House canopy I I extrados dots, King’s House I I apron pins, King’s House string I I drip beads, King’s House dentil I I cavetto dots, King’s House gable step I I scotia pins, King’s House clock bezel I I astragal beads, King’s House shaft I I arris dots, King’s House octagon I I chamfer pins, King’s House dome I I rebate dots, King’s House dormer hood I I fillet studs, King’s House ridge I I ovolo beads, King’s House bearer standard I I quirk pins, King’s House plinth I I nib dots, King’s House gallery arch I I keel beads, King’s House crossbar I I toe studs, King’s House parapet I I heel dots, King’s House facade I I verge bead', () => {
  for (const s of ['King’s House arch gold I I brow studs', 'King’s House pier gold I I soffit beads', 'King’s House gold I I intrados pins', 'King’s House canopy gold I I extrados dots', 'King’s House gold I I apron pins', 'King’s House string gold I I drip beads', 'King’s House dentil gold I I cavetto dots', 'King’s House gable step gold I I scotia pins', 'King’s House clock bezel gold I I astragal beads', 'King’s House shaft gold I I arris dots', 'King’s House octagon gold I I chamfer pins', 'King’s House dome gold I I rebate dots', 'King’s House dormer hood gold I I fillet studs', 'King’s House ridge gold I I ovolo beads', 'King’s House bearer standard gold I I quirk pins', 'King’s House plinth gold I I nib dots', 'King’s House gallery arch gold I I keel beads', 'King’s House crossbar gold I I toe studs', 'King’s House parapet gold I I heel dots', 'King’s House facade gold I I verge bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3641-3660: Grand-Place square batch S5-9 — Grand-Place cobble row I I soffit pins, Grand-Place kerb north I I intrados beads, Grand-Place kerb south I I extrados beads, Grand-Place mouth fan I I apron studs, Grand-Place plaque I I drip pins, Grand-Place sign board I I cavetto dots, Grand-Place glare shield I I scotia beads, Grand-Place Town Hall forecourt I I astragal pins, Grand-Place Broodhuis forecourt I I arris pins, Grand-Place star outer I I chamfer dots, Grand-Place diagonal I I rebate beads, Grand-Place wear patch I I fillet studs, Grand-Place gully I I ovolo dots, Grand-Place crosswalk stripe I I quirk pins, Grand-Place chain I I nib beads, Grand-Place tactile I I keel pins, Grand-Place junction box I I toe dots, Grand-Place ramp I I heel beads, Grand-Place plaza I I verge studs, Grand-Place rose I I brow dot', () => {
  for (const s of ['Grand-Place cobble row gold I I soffit pins', 'Grand-Place kerb north gold I I intrados beads', 'Grand-Place kerb south gold I I extrados beads', 'Grand-Place mouth fan gold I I apron studs', 'Grand-Place plaque gold I I drip pins', 'Grand-Place sign board gold I I cavetto dots', 'Grand-Place glare shield gold I I scotia beads', 'Grand-Place Town Hall forecourt gold I I astragal pins', 'Grand-Place Broodhuis forecourt gold I I arris pins', 'Grand-Place star outer gold I I chamfer dots', 'Grand-Place diagonal gold I I rebate beads', 'Grand-Place wear patch gold I I fillet studs', 'Grand-Place gully gold I I ovolo dots', 'Grand-Place crosswalk stripe gold I I quirk pins', 'Grand-Place chain gold I I nib beads', 'Grand-Place tactile gold I I keel pins', 'Grand-Place junction box gold I I toe dots', 'Grand-Place ramp gold I I heel beads', 'Grand-Place plaza gold I I verge studs', 'Grand-Place rose gold I I brow dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3661-3680: guild-house set S5-9 —  arch I I intrados pins,  lintel I I extrados beads,  keystone I I apron dots,  pier I I drip studs,  awning I I cavetto beads,  valance I I scotia pins,  door I I astragal dots,  fanlight I I arris pins,  window hood I I chamfer beads,  window sill I I rebate studs,  shutter I I fillet pins,  cornice I I ovolo dots,  modillion I I quirk beads,  gable I I nib pins,  attic I I keel dots,  oculus I I toe studs,  pediment I I heel pins,  chimney I I verge beads,  roof ridge I I brow pins,  plinth I I soffit studs', () => {
  for (const s of [' arch I I intrados pins', ' lintel gold I I extrados beads', ' keystone gold I I apron dots', ' pier gold I I drip studs', ' awning gold I I cavetto beads', ' valance gold I I scotia pins', ' door gold I I astragal dots', ' fanlight gold I I arris pins', ' window hood gold I I chamfer beads', ' window sill gold I I rebate studs', ' shutter gold I I fillet pins', ' cornice gold I I ovolo dots', ' modillion gold I I quirk beads', ' gable gold I I nib pins', ' attic gold I I keel dots', ' oculus gold I I toe studs', ' pediment gold I I heel pins', ' chimney gold I I verge beads', ' roof ridge gold I I brow pins', ' plinth gold I I soffit studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3681-3700: Town Hall batch S5-9 — Lancet tracery I I extrados pins, Lancet glass I I apron dots, Buttress I I drip studs, Wing arcade arch I I cavetto beads, Wing window hood I I scotia pins, Balcony coping I I astragal beads, Merlon I I arris pins, Tower string I I chamfer dots, Belfry louver I I rebate beads, Lantern I I fillet pins, Spire I I ovolo studs, Dragon wing I I quirk dots, Halo I I nib pins, Portal step I I keel beads, Portal arch I I toe pins, Tower shaft corner I I heel dots, Wing cornice fascia I I verge beads, Facade niche I I brow pins, Parapet coping I I soffit dots, Eave gutter I I intrados pins', () => {
  for (const s of ['Lancet tracery gold I I extrados pins', 'Lancet glass gold I I apron dots', 'Buttress gold I I drip studs', 'Wing arcade arch gold I I cavetto beads', 'Wing window hood gold I I scotia pins', 'Balcony coping gold I I astragal beads', 'Merlon gold I I arris pins', 'Tower string gold I I chamfer dots', 'Belfry louver gold I I rebate beads', 'Lantern gold I I fillet pins', 'Spire gold I I ovolo studs', 'Dragon wing gold I I quirk dots', 'Halo gold I I nib pins', 'Portal step gold I I keel beads', 'Portal arch gold I I toe pins', 'Tower shaft corner gold I I heel dots', 'Wing cornice fascia gold I I verge beads', 'Facade niche gold I I brow pins', 'Parapet coping gold I I soffit dots', 'Eave gutter gold I I intrados pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3701-3720: Broodhuis batch S5-9 — King’s House arch I I apron studs, King’s House pier I I drip beads, King’s House I I cavetto pins, King’s House canopy I I scotia dots, King’s House I I astragal pins, King’s House string I I arris beads, King’s House dentil I I chamfer dots, King’s House gable step I I rebate pins, King’s House clock bezel I I fillet beads, King’s House shaft I I ovolo dots, King’s House octagon I I quirk pins, King’s House dome I I nib dots, King’s House dormer hood I I keel studs, King’s House ridge I I toe beads, King’s House bearer standard I I heel pins, King’s House plinth I I verge dots, King’s House gallery arch I I brow beads, King’s House crossbar I I soffit studs, King’s House parapet I I intrados dots, King’s House facade I I extrados bead', () => {
  for (const s of ['King’s House arch gold I I apron studs', 'King’s House pier gold I I drip beads', 'King’s House gold I I cavetto pins', 'King’s House canopy gold I I scotia dots', 'King’s House gold I I astragal pins', 'King’s House string gold I I arris beads', 'King’s House dentil gold I I chamfer dots', 'King’s House gable step gold I I rebate pins', 'King’s House clock bezel gold I I fillet beads', 'King’s House shaft gold I I ovolo dots', 'King’s House octagon gold I I quirk pins', 'King’s House dome gold I I nib dots', 'King’s House dormer hood gold I I keel studs', 'King’s House ridge gold I I toe beads', 'King’s House bearer standard gold I I heel pins', 'King’s House plinth gold I I verge dots', 'King’s House gallery arch gold I I brow beads', 'King’s House crossbar gold I I soffit studs', 'King’s House parapet gold I I intrados dots', 'King’s House facade gold I I extrados bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3721-3740: Grand-Place square batch S5-10 — Grand-Place cobble row I I drip pins, Grand-Place kerb north I I cavetto beads, Grand-Place kerb south I I scotia beads, Grand-Place mouth fan I I astragal studs, Grand-Place plaque I I arris pins, Grand-Place sign board I I chamfer dots, Grand-Place glare shield I I rebate beads, Grand-Place Town Hall forecourt I I fillet pins, Grand-Place Broodhuis forecourt I I ovolo pins, Grand-Place star outer I I quirk dots, Grand-Place diagonal I I nib beads, Grand-Place wear patch I I keel studs, Grand-Place gully I I toe dots, Grand-Place crosswalk stripe I I heel pins, Grand-Place chain I I verge beads, Grand-Place tactile I I brow pins, Grand-Place junction box I I soffit dots, Grand-Place ramp I I intrados beads, Grand-Place plaza I I extrados studs, Grand-Place rose I I apron dot', () => {
  for (const s of ['Grand-Place cobble row gold I I drip pins', 'Grand-Place kerb north gold I I cavetto beads', 'Grand-Place kerb south gold I I scotia beads', 'Grand-Place mouth fan gold I I astragal studs', 'Grand-Place plaque gold I I arris pins', 'Grand-Place sign board gold I I chamfer dots', 'Grand-Place glare shield gold I I rebate beads', 'Grand-Place Town Hall forecourt gold I I fillet pins', 'Grand-Place Broodhuis forecourt gold I I ovolo pins', 'Grand-Place star outer gold I I quirk dots', 'Grand-Place diagonal gold I I nib beads', 'Grand-Place wear patch gold I I keel studs', 'Grand-Place gully gold I I toe dots', 'Grand-Place crosswalk stripe gold I I heel pins', 'Grand-Place chain gold I I verge beads', 'Grand-Place tactile gold I I brow pins', 'Grand-Place junction box gold I I soffit dots', 'Grand-Place ramp gold I I intrados beads', 'Grand-Place plaza gold I I extrados studs', 'Grand-Place rose gold I I apron dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3741-3760: guild-house set S5-10 —  arch I I cavetto pins,  lintel I I scotia beads,  keystone I I astragal dots,  pier I I arris studs,  awning I I chamfer beads,  valance I I rebate pins,  door I I fillet dots,  fanlight I I ovolo pins,  window hood I I quirk beads,  window sill I I nib studs,  shutter I I keel pins,  cornice I I toe dots,  modillion I I heel beads,  gable I I verge pins,  attic I I brow dots,  oculus I I soffit studs,  pediment I I intrados pins,  chimney I I extrados beads,  roof ridge I I apron pins,  plinth I I drip studs', () => {
  for (const s of [' arch I I cavetto pins', ' lintel gold I I scotia beads', ' keystone gold I I astragal dots', ' pier gold I I arris studs', ' awning gold I I chamfer beads', ' valance gold I I rebate pins', ' door gold I I fillet dots', ' fanlight gold I I ovolo pins', ' window hood gold I I quirk beads', ' window sill gold I I nib studs', ' shutter gold I I keel pins', ' cornice gold I I toe dots', ' modillion gold I I heel beads', ' gable gold I I verge pins', ' attic gold I I brow dots', ' oculus gold I I soffit studs', ' pediment gold I I intrados pins', ' chimney gold I I extrados beads', ' roof ridge gold I I apron pins', ' plinth gold I I drip studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3761-3780: Town Hall batch S5-10 — Lancet tracery I I scotia pins, Lancet glass I I astragal dots, Buttress I I arris studs, Wing arcade arch I I chamfer beads, Wing window hood I I rebate pins, Balcony coping I I fillet beads, Merlon I I ovolo pins, Tower string I I quirk dots, Belfry louver I I nib beads, Lantern I I keel pins, Spire I I toe studs, Dragon wing I I heel dots, Halo I I verge pins, Portal step I I brow beads, Portal arch I I soffit pins, Tower shaft corner I I intrados dots, Wing cornice fascia I I extrados beads, Facade niche I I apron pins, Parapet coping I I drip dots, Eave gutter I I cavetto pins', () => {
  for (const s of ['Lancet tracery gold I I scotia pins', 'Lancet glass gold I I astragal dots', 'Buttress gold I I arris studs', 'Wing arcade arch gold I I chamfer beads', 'Wing window hood gold I I rebate pins', 'Balcony coping gold I I fillet beads', 'Merlon gold I I ovolo pins', 'Tower string gold I I quirk dots', 'Belfry louver gold I I nib beads', 'Lantern gold I I keel pins', 'Spire gold I I toe studs', 'Dragon wing gold I I heel dots', 'Halo gold I I verge pins', 'Portal step gold I I brow beads', 'Portal arch gold I I soffit pins', 'Tower shaft corner gold I I intrados dots', 'Wing cornice fascia gold I I extrados beads', 'Facade niche gold I I apron pins', 'Parapet coping gold I I drip dots', 'Eave gutter gold I I cavetto pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3781-3800: Broodhuis batch S5-10 — King’s House arch I I astragal studs, King’s House pier I I arris beads, King’s House I I chamfer pins, King’s House canopy I I rebate dots, King’s House I I fillet pins, King’s House string I I ovolo beads, King’s House dentil I I quirk dots, King’s House gable step I I nib pins, King’s House clock bezel I I keel beads, King’s House shaft I I toe dots, King’s House octagon I I heel pins, King’s House dome I I verge dots, King’s House dormer hood I I brow studs, King’s House ridge I I soffit beads, King’s House bearer standard I I intrados pins, King’s House plinth I I extrados dots, King’s House gallery arch I I apron beads, King’s House crossbar I I drip studs, King’s House parapet I I cavetto dots, King’s House facade I I scotia bead', () => {
  for (const s of ['King’s House arch gold I I astragal studs', 'King’s House pier gold I I arris beads', 'King’s House gold I I chamfer pins', 'King’s House canopy gold I I rebate dots', 'King’s House gold I I fillet pins', 'King’s House string gold I I ovolo beads', 'King’s House dentil gold I I quirk dots', 'King’s House gable step gold I I nib pins', 'King’s House clock bezel gold I I keel beads', 'King’s House shaft gold I I toe dots', 'King’s House octagon gold I I heel pins', 'King’s House dome gold I I verge dots', 'King’s House dormer hood gold I I brow studs', 'King’s House ridge gold I I soffit beads', 'King’s House bearer standard gold I I intrados pins', 'King’s House plinth gold I I extrados dots', 'King’s House gallery arch gold I I apron beads', 'King’s House crossbar gold I I drip studs', 'King’s House parapet gold I I cavetto dots', 'King’s House facade gold I I scotia bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3801-3820: Grand-Place square batch S5-11 — Grand-Place cobble row I I arris pins, Grand-Place kerb north I I chamfer beads, Grand-Place kerb south I I rebate beads, Grand-Place mouth fan I I fillet studs, Grand-Place plaque I I ovolo pins, Grand-Place sign board I I quirk dots, Grand-Place glare shield I I nib beads, Grand-Place Town Hall forecourt I I keel pins, Grand-Place Broodhuis forecourt I I toe pins, Grand-Place star outer I I heel dots, Grand-Place diagonal I I verge beads, Grand-Place wear patch I I brow studs, Grand-Place gully I I soffit dots, Grand-Place crosswalk stripe I I intrados pins, Grand-Place chain I I extrados beads, Grand-Place tactile I I apron pins, Grand-Place junction box I I drip dots, Grand-Place ramp I I cavetto beads, Grand-Place plaza I I scotia studs, Grand-Place rose I I astragal dot', () => {
  for (const s of ['Grand-Place cobble row gold I I arris pins', 'Grand-Place kerb north gold I I chamfer beads', 'Grand-Place kerb south gold I I rebate beads', 'Grand-Place mouth fan gold I I fillet studs', 'Grand-Place plaque gold I I ovolo pins', 'Grand-Place sign board gold I I quirk dots', 'Grand-Place glare shield gold I I nib beads', 'Grand-Place Town Hall forecourt gold I I keel pins', 'Grand-Place Broodhuis forecourt gold I I toe pins', 'Grand-Place star outer gold I I heel dots', 'Grand-Place diagonal gold I I verge beads', 'Grand-Place wear patch gold I I brow studs', 'Grand-Place gully gold I I soffit dots', 'Grand-Place crosswalk stripe gold I I intrados pins', 'Grand-Place chain gold I I extrados beads', 'Grand-Place tactile gold I I apron pins', 'Grand-Place junction box gold I I drip dots', 'Grand-Place ramp gold I I cavetto beads', 'Grand-Place plaza gold I I scotia studs', 'Grand-Place rose gold I I astragal dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3821-3840: guild-house set S5-11 —  arch I I chamfer pins,  lintel I I rebate beads,  keystone I I fillet dots,  pier I I ovolo studs,  awning I I quirk beads,  valance I I nib pins,  door I I keel dots,  fanlight I I toe pins,  window hood I I heel beads,  window sill I I verge studs,  shutter I I brow pins,  cornice I I soffit dots,  modillion I I intrados beads,  gable I I extrados pins,  attic I I apron dots,  oculus I I drip studs,  pediment I I cavetto pins,  chimney I I scotia beads,  roof ridge I I astragal pins,  plinth I I arris studs', () => {
  for (const s of [' arch I I chamfer pins', ' lintel gold I I rebate beads', ' keystone gold I I fillet dots', ' pier gold I I ovolo studs', ' awning gold I I quirk beads', ' valance gold I I nib pins', ' door gold I I keel dots', ' fanlight gold I I toe pins', ' window hood gold I I heel beads', ' window sill gold I I verge studs', ' shutter gold I I brow pins', ' cornice gold I I soffit dots', ' modillion gold I I intrados beads', ' gable gold I I extrados pins', ' attic gold I I apron dots', ' oculus gold I I drip studs', ' pediment gold I I cavetto pins', ' chimney gold I I scotia beads', ' roof ridge gold I I astragal pins', ' plinth gold I I arris studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3841-3860: Town Hall batch S5-11 — Lancet tracery I I rebate pins, Lancet glass I I fillet dots, Buttress I I ovolo studs, Wing arcade arch I I quirk beads, Wing window hood I I nib pins, Balcony coping I I keel beads, Merlon I I toe pins, Tower string I I heel dots, Belfry louver I I verge beads, Lantern I I brow pins, Spire I I soffit studs, Dragon wing I I intrados dots, Halo I I extrados pins, Portal step I I apron beads, Portal arch I I drip pins, Tower shaft corner I I cavetto dots, Wing cornice fascia I I scotia beads, Facade niche I I astragal pins, Parapet coping I I arris dots, Eave gutter I I chamfer pins', () => {
  for (const s of ['Lancet tracery gold I I rebate pins', 'Lancet glass gold I I fillet dots', 'Buttress gold I I ovolo studs', 'Wing arcade arch gold I I quirk beads', 'Wing window hood gold I I nib pins', 'Balcony coping gold I I keel beads', 'Merlon gold I I toe pins', 'Tower string gold I I heel dots', 'Belfry louver gold I I verge beads', 'Lantern gold I I brow pins', 'Spire gold I I soffit studs', 'Dragon wing gold I I intrados dots', 'Halo gold I I extrados pins', 'Portal step gold I I apron beads', 'Portal arch gold I I drip pins', 'Tower shaft corner gold I I cavetto dots', 'Wing cornice fascia gold I I scotia beads', 'Facade niche gold I I astragal pins', 'Parapet coping gold I I arris dots', 'Eave gutter gold I I chamfer pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3861-3880: Broodhuis batch S5-11 — King’s House arch I I fillet studs, King’s House pier I I ovolo beads, King’s House I I quirk pins, King’s House canopy I I nib dots, King’s House I I keel pins, King’s House string I I toe beads, King’s House dentil I I heel dots, King’s House gable step I I verge pins, King’s House clock bezel I I brow beads, King’s House shaft I I soffit dots, King’s House octagon I I intrados pins, King’s House dome I I extrados dots, King’s House dormer hood I I apron studs, King’s House ridge I I drip beads, King’s House bearer standard I I cavetto pins, King’s House plinth I I scotia dots, King’s House gallery arch I I astragal beads, King’s House crossbar I I arris studs, King’s House parapet I I chamfer dots, King’s House facade I I rebate bead', () => {
  for (const s of ['King’s House arch gold I I fillet studs', 'King’s House pier gold I I ovolo beads', 'King’s House gold I I quirk pins', 'King’s House canopy gold I I nib dots', 'King’s House gold I I keel pins', 'King’s House string gold I I toe beads', 'King’s House dentil gold I I heel dots', 'King’s House gable step gold I I verge pins', 'King’s House clock bezel gold I I brow beads', 'King’s House shaft gold I I soffit dots', 'King’s House octagon gold I I intrados pins', 'King’s House dome gold I I extrados dots', 'King’s House dormer hood gold I I apron studs', 'King’s House ridge gold I I drip beads', 'King’s House bearer standard gold I I cavetto pins', 'King’s House plinth gold I I scotia dots', 'King’s House gallery arch gold I I astragal beads', 'King’s House crossbar gold I I arris studs', 'King’s House parapet gold I I chamfer dots', 'King’s House facade gold I I rebate bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3881-3900: Grand-Place square batch S5-12 — Grand-Place cobble row I I ovolo pins, Grand-Place kerb north I I quirk beads, Grand-Place kerb south I I nib beads, Grand-Place mouth fan I I keel studs, Grand-Place plaque I I toe pins, Grand-Place sign board I I heel dots, Grand-Place glare shield I I verge beads, Grand-Place Town Hall forecourt I I brow pins, Grand-Place Broodhuis forecourt I I soffit pins, Grand-Place star outer I I intrados dots, Grand-Place diagonal I I extrados beads, Grand-Place wear patch I I apron studs, Grand-Place gully I I drip dots, Grand-Place crosswalk stripe I I cavetto pins, Grand-Place chain I I scotia beads, Grand-Place tactile I I astragal pins, Grand-Place junction box I I arris dots, Grand-Place ramp I I chamfer beads, Grand-Place plaza I I rebate studs, Grand-Place rose I I fillet dot', () => {
  for (const s of ['Grand-Place cobble row gold I I ovolo pins', 'Grand-Place kerb north gold I I quirk beads', 'Grand-Place kerb south gold I I nib beads', 'Grand-Place mouth fan gold I I keel studs', 'Grand-Place plaque gold I I toe pins', 'Grand-Place sign board gold I I heel dots', 'Grand-Place glare shield gold I I verge beads', 'Grand-Place Town Hall forecourt gold I I brow pins', 'Grand-Place Broodhuis forecourt gold I I soffit pins', 'Grand-Place star outer gold I I intrados dots', 'Grand-Place diagonal gold I I extrados beads', 'Grand-Place wear patch gold I I apron studs', 'Grand-Place gully gold I I drip dots', 'Grand-Place crosswalk stripe gold I I cavetto pins', 'Grand-Place chain gold I I scotia beads', 'Grand-Place tactile gold I I astragal pins', 'Grand-Place junction box gold I I arris dots', 'Grand-Place ramp gold I I chamfer beads', 'Grand-Place plaza gold I I rebate studs', 'Grand-Place rose gold I I fillet dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3901-3920: guild-house set S5-12 —  arch I I quirk pins,  lintel I I nib beads,  keystone I I keel dots,  pier I I toe studs,  awning I I heel beads,  valance I I verge pins,  door I I brow dots,  fanlight I I soffit pins,  window hood I I intrados beads,  window sill I I extrados studs,  shutter I I apron pins,  cornice I I drip dots,  modillion I I cavetto beads,  gable I I scotia pins,  attic I I astragal dots,  oculus I I arris studs,  pediment I I chamfer pins,  chimney I I rebate beads,  roof ridge I I fillet pins,  plinth I I ovolo studs', () => {
  for (const s of [' arch I I quirk pins', ' lintel gold I I nib beads', ' keystone gold I I keel dots', ' pier gold I I toe studs', ' awning gold I I heel beads', ' valance gold I I verge pins', ' door gold I I brow dots', ' fanlight gold I I soffit pins', ' window hood gold I I intrados beads', ' window sill gold I I extrados studs', ' shutter gold I I apron pins', ' cornice gold I I drip dots', ' modillion gold I I cavetto beads', ' gable gold I I scotia pins', ' attic gold I I astragal dots', ' oculus gold I I arris studs', ' pediment gold I I chamfer pins', ' chimney gold I I rebate beads', ' roof ridge gold I I fillet pins', ' plinth gold I I ovolo studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3921-3940: Town Hall batch S5-12 — Lancet tracery I I nib pins, Lancet glass I I keel dots, Buttress I I toe studs, Wing arcade arch I I heel beads, Wing window hood I I verge pins, Balcony coping I I brow beads, Merlon I I soffit pins, Tower string I I intrados dots, Belfry louver I I extrados beads, Lantern I I apron pins, Spire I I drip studs, Dragon wing I I cavetto dots, Halo I I scotia pins, Portal step I I astragal beads, Portal arch I I arris pins, Tower shaft corner I I chamfer dots, Wing cornice fascia I I rebate beads, Facade niche I I fillet pins, Parapet coping I I ovolo dots, Eave gutter I I quirk pins', () => {
  for (const s of ['Lancet tracery gold I I nib pins', 'Lancet glass gold I I keel dots', 'Buttress gold I I toe studs', 'Wing arcade arch gold I I heel beads', 'Wing window hood gold I I verge pins', 'Balcony coping gold I I brow beads', 'Merlon gold I I soffit pins', 'Tower string gold I I intrados dots', 'Belfry louver gold I I extrados beads', 'Lantern gold I I apron pins', 'Spire gold I I drip studs', 'Dragon wing gold I I cavetto dots', 'Halo gold I I scotia pins', 'Portal step gold I I astragal beads', 'Portal arch gold I I arris pins', 'Tower shaft corner gold I I chamfer dots', 'Wing cornice fascia gold I I rebate beads', 'Facade niche gold I I fillet pins', 'Parapet coping gold I I ovolo dots', 'Eave gutter gold I I quirk pins']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3941-3960: Broodhuis batch S5-12 — King’s House arch I I keel studs, King’s House pier I I toe beads, King’s House I I heel pins, King’s House canopy I I verge dots, King’s House I I brow pins, King’s House string I I soffit beads, King’s House dentil I I intrados dots, King’s House gable step I I extrados pins, King’s House clock bezel I I apron beads, King’s House shaft I I drip dots, King’s House octagon I I cavetto pins, King’s House dome I I scotia dots, King’s House dormer hood I I astragal studs, King’s House ridge I I arris beads, King’s House bearer standard I I chamfer pins, King’s House plinth I I rebate dots, King’s House gallery arch I I fillet beads, King’s House crossbar I I ovolo studs, King’s House parapet I I quirk dots, King’s House facade I I nib bead', () => {
  for (const s of ['King’s House arch gold I I keel studs', 'King’s House pier gold I I toe beads', 'King’s House gold I I heel pins', 'King’s House canopy gold I I verge dots', 'King’s House gold I I brow pins', 'King’s House string gold I I soffit beads', 'King’s House dentil gold I I intrados dots', 'King’s House gable step gold I I extrados pins', 'King’s House clock bezel gold I I apron beads', 'King’s House shaft gold I I drip dots', 'King’s House octagon gold I I cavetto pins', 'King’s House dome gold I I scotia dots', 'King’s House dormer hood gold I I astragal studs', 'King’s House ridge gold I I arris beads', 'King’s House bearer standard gold I I chamfer pins', 'King’s House plinth gold I I rebate dots', 'King’s House gallery arch gold I I fillet beads', 'King’s House crossbar gold I I ovolo studs', 'King’s House parapet gold I I quirk dots', 'King’s House facade gold I I nib bead']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3961-3980: Grand-Place square batch S5-13 — Grand-Place cobble row I I toe pins, Grand-Place kerb north I I heel beads, Grand-Place kerb south I I verge beads, Grand-Place mouth fan I I brow studs, Grand-Place plaque I I soffit pins, Grand-Place sign board I I intrados dots, Grand-Place glare shield I I extrados beads, Grand-Place Town Hall forecourt I I apron pins, Grand-Place Broodhuis forecourt I I drip pins, Grand-Place star outer I I cavetto dots, Grand-Place diagonal I I scotia beads, Grand-Place wear patch I I astragal studs, Grand-Place gully I I arris dots, Grand-Place crosswalk stripe I I chamfer pins, Grand-Place chain I I rebate beads, Grand-Place tactile I I fillet pins, Grand-Place junction box I I ovolo dots, Grand-Place ramp I I quirk beads, Grand-Place plaza I I nib studs, Grand-Place rose I I keel dot', () => {
  for (const s of ['Grand-Place cobble row gold I I toe pins', 'Grand-Place kerb north gold I I heel beads', 'Grand-Place kerb south gold I I verge beads', 'Grand-Place mouth fan gold I I brow studs', 'Grand-Place plaque gold I I soffit pins', 'Grand-Place sign board gold I I intrados dots', 'Grand-Place glare shield gold I I extrados beads', 'Grand-Place Town Hall forecourt gold I I apron pins', 'Grand-Place Broodhuis forecourt gold I I drip pins', 'Grand-Place star outer gold I I cavetto dots', 'Grand-Place diagonal gold I I scotia beads', 'Grand-Place wear patch gold I I astragal studs', 'Grand-Place gully gold I I arris dots', 'Grand-Place crosswalk stripe gold I I chamfer pins', 'Grand-Place chain gold I I rebate beads', 'Grand-Place tactile gold I I fillet pins', 'Grand-Place junction box gold I I ovolo dots', 'Grand-Place ramp gold I I quirk beads', 'Grand-Place plaza gold I I nib studs', 'Grand-Place rose gold I I keel dot']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});

test('rounds 3981-4000: guild-house set S5-13 —  arch I I heel I pins,  lintel I I verge I beads,  keystone I I brow I dots,  pier I I soffit I studs,  awning I I intrados I beads,  valance I I extrados I pins,  door I I apron I dots,  fanlight I I drip I pins,  window hood I I cavetto I beads,  window sill I I scotia I studs,  shutter I I astragal I pins,  cornice I I arris I dots,  modillion I I chamfer I beads,  gable I I rebate I pins,  attic I I fillet I dots,  oculus I I ovolo I studs,  pediment I I quirk I pins,  chimney I I nib I beads,  roof ridge I I keel I pins,  plinth I I toe I studs', () => {
  for (const s of [' arch I I heel I pins', ' lintel gold I I verge I beads', ' keystone gold I I brow I dots', ' pier gold I I soffit I studs', ' awning gold I I intrados I beads', ' valance gold I I extrados I pins', ' door gold I I apron I dots', ' fanlight gold I I drip I pins', ' window hood gold I I cavetto I beads', ' window sill gold I I scotia I studs', ' shutter gold I I astragal I pins', ' cornice gold I I arris I dots', ' modillion gold I I chamfer I beads', ' gable gold I I rebate I pins', ' attic gold I I fillet I dots', ' oculus gold I I ovolo I studs', ' pediment gold I I quirk I pins', ' chimney gold I I nib I beads', ' roof ridge gold I I keel I pins', ' plinth gold I I toe I studs']) {
    assert.ok(square.includes(s), 'missing ' + s);
  }
});
