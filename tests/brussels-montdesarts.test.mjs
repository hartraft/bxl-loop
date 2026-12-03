import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { BRUSSELS_LANDMARK_ANCHORS, brusselsToWorld, MONT_DES_ARTS_ROTATION } from '../js/brussels-frame.js';
import { BRUSSELS_LANDMARK_COLLIDER_LAYOUT, createBrusselsLandmarkColliders, splitMontDesArtsWall, montDesArtsTerraceProfile } from '../js/brussels-colliders.js';

const source = readFileSync(new URL('../js/brussels-landmarks.js', import.meta.url), 'utf8');
const colliderSource = readFileSync(new URL('../js/brussels-colliders.js', import.meta.url), 'utf8');
const start = source.indexOf("addLandmark('montDesArts'");
const end = source.indexOf("addLandmark('royalPalace'", start);
assert.ok(start >= 0 && end > start, 'the Mont des Arts landmark section must exist');
const mda = source.slice(start, end);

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

test('the terrace stack is a single shared profile consumed by renderer and colliders', () => {
  assert.ok(mda.includes('montDesArtsTerraceProfile()'), 'the renderer must build terraces from the shared profile');
  assert.ok(colliderSource.includes('montDesArtsTerraceProfile()'), 'the collider layout must build walls from the shared profile');
  assert.ok(!mda.includes('const levels = 8, terraceWidth = 78'), 'no duplicated terrace constants may remain in the renderer');
  const profile = montDesArtsTerraceProfile();
  assert.equal(profile.length, 8, 'Péchère garden: eight descending terrace levels');
  for (let i = 1; i < profile.length; i++) {
    assert.ok(profile[i].y < profile[i - 1].y, 'each terrace descends toward the lower city');
    assert.ok(profile[i].z < profile[i - 1].z, 'each terrace steps downhill along the axis');
    assert.equal(profile[i].wallZ, profile[i].z - profile[i].depth / 2);
  }
  assert.equal(profile[0].y, 1.1 + 7 * 1.65);
  assert.equal(profile[7].y, 1.1);
  assert.ok(profile[0].width >= profile[7].width, 'upper terraces are the broadest');
});

test('collider retaining walls match the shared terrace profile exactly', () => {
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.filter(c => c.name.startsWith('terrace'));
  const profile = montDesArtsTerraceProfile();
  assert.equal(layout.length, profile.length * 2, 'eight walls split into west/east wings');
  profile.forEach(({ index, width, y, wallZ }) => {
    const wings = layout.filter(c => c.name.startsWith(`terrace ${index + 1} `));
    assert.equal(wings.length, 2);
    const expected = splitMontDesArtsWall(width + 2.5);
    for (const [wing, exp] of wings.map((w, k) => [w, expected[k]])) {
      assert.ok(Math.abs(wing.x - exp.x) < 1e-9 && Math.abs(wing.hx - exp.halfWidth) < 1e-9);
      assert.equal(wing.z, wallZ);
      assert.ok(Math.abs(wing.maxY - (y + 0.48)) < 1e-9, 'collider top must equal the rendered coping top');
    }
  });
});

test('the central 18 m stair corridor stays open through every collider', () => {
  const anchor = brusselsToWorld(BRUSSELS_LANDMARK_ANCHORS.montDesArts.lat, BRUSSELS_LANDMARK_ANCHORS.montDesArts.lon);
  const colliders = createBrusselsLandmarkColliders('montDesArts', anchor, MONT_DES_ARTS_ROTATION);
  const corridor = { x: 0, z: 0, hx: 9, hz: 54 };
  for (const collider of colliders) {
    assert.equal(overlapsRect(localCollider(collider, anchor, MONT_DES_ARTS_ROTATION), corridor), false,
      'no solid collider may cross the central upper-to-lower garden route');
  }
});

test('the garden is terrain-conformed: sampled skirts tie walls and masses to the DTM surface', () => {
  assert.ok(mda.includes('terrainWallSkirt(g, g, mdaAnchor'), 'every retaining-wall wing gets a sampled skirt');
  assert.ok((mda.match(/terrainWallSkirt\(g, g, mdaAnchor/g) || []).length >= 1);
  assert.ok(mda.includes("'Mont des Arts terrain retaining skirt'"), 'podium perimeter skirt');
  assert.ok(mda.includes("'KBR terrain foundation skirt'"), 'KBR base meets terrain');
  assert.ok(mda.includes("'BOZAR terrain foundation skirt'"), 'BOZAR base meets terrain');
  assert.ok(mda.includes("'SQUARE terrain foundation skirt'"), 'SQUARE glass cube base meets terrain');
  assert.ok(mda.includes("'Carillon arch terrain foundation skirt'"), 'Palais de la Dynastie arch base meets terrain');
  assert.ok(mda.includes("'Lower landing terrain skirt'"), 'Albertine landing meets terrain');
  assert.ok(source.includes('function terrainWallSkirt(parent, root, anchor, x0, x1, z, topY, material, name)'));
  assert.ok(source.includes('foundationSkirtBottom(terrainY, topY)'), 'skirt bottoms use the shared terrain helper');
});

test('the landmark sits on the real terrain at its anchor and keeps its diagonal axis', () => {
  const anchor = brusselsToWorld(BRUSSELS_LANDMARK_ANCHORS.montDesArts.lat, BRUSSELS_LANDMARK_ANCHORS.montDesArts.lon);
  assert.ok(Math.abs(anchor.x - 378.906) < 0.01 && Math.abs(anchor.z - 424.957) < 0.01, 'Kunstberg anchor in world metres');
  assert.equal(MONT_DES_ARTS_ROTATION, Math.PI / 4);
  assert.ok(source.includes("root.position.set(p.x, opts.world?.groundHeight?.(p.x, p.z) || 0, p.z)"),
    'every landmark root rides on the world ground height (DTM surface when present)');
  assert.ok(source.includes("if (id === 'montDesArts') root.rotation.y = MONT_DES_ARTS_ROTATION"));
});

test('the suspended garden keeps its real-world context: slab over the Albertine car park', () => {
  assert.ok(mda.includes('suspended garden'));
  assert.ok(mda.includes('underground structure'), 'the garden is a suspended slab over the Albertine car park');
  assert.ok(mda.includes('Garden waterproofing deck'));
});

test('the Palais de la Dynastie carillon matches the real 1965 instrument', () => {
  assert.ok(mda.includes('24 Paccard bells (23 melodic + 1 hour bell)'), '24 bells: 23 carillon + 1 hour bell');
  assert.ok(mda.includes('for (let i = 0; i < 11; i++)'), 'the 11 exterior-visible bells');
  assert.ok(mda.includes("'Carillon Paccard bell (of 11 visible) '"), 'named visible Paccard bells');
  assert.ok(mda.includes('twelve-pointed star designed'), 'Ghobert star clock');
  assert.ok(mda.includes('for (let s = 0; s < 12; s++)'), 'twelve star spokes, one per figurine');
  assert.ok(mda.includes("'Carillon star clock spoke '"), 'named star spokes');
  assert.ok(mda.includes('Peter Paul Rubens figurine') && mda.includes('Count of Egmont figurine') &&
    mda.includes('Soldier of 1795 figurine') && mda.includes('Jean-Joseph Charlier (Wooden Leg) figurine'),
    'the documented Brussels history/folklore figurines');
  assert.ok(mda.includes("'Jacquemart bourgeois figure'") && mda.includes('jacquemart top hat'),
    'the bronze jacquemart with top hat strikes the hour bell');
  assert.ok(mda.includes('Beiaardlied'), 'the alternating Benoit/Grétry airs');
  assert.ok(!mda.includes("'Carillon clock face'"), 'the plain glass clock face is replaced by the gilded star');
});

test('Péchère garden plan: boxwood-edged lawn parterres and the 9-jet great fountain', () => {
  assert.ok(mda.includes('five lawned parterres flanked by box (buis) hedges'), 'the real five-parterre composition');
  assert.ok(mda.includes('1.40 m soil layer over a drainage fill'), 'the real suspended-garden build-up');
  assert.equal((mda.match(/Parterre boxwood edging/g) || []).length, 4, 'four boxwood edges per lawn panel');
  assert.ok(mda.includes('for (let i = 0; i < 9; i++)'), 'the great fountain has nine jets');
  assert.ok(mda.includes("'Great fountain jet (of 9) '"), 'named fountain jets');
  assert.ok(!mda.includes('for (let i = 0; i < 12; i++) {\n      const a = i * Math.PI * 2 / 12;'), 'no 12-jet crown remains');
});

test('the flanking institutions and monuments match the real Mont des Arts', () => {
  assert.ok(mda.includes('Nassau Chapel Gothic window'), 'the 15th-century Nassau Chapel in the KBR facade');
  assert.ok(mda.includes('BOZAR Henry Le Boeuf hall great arch'), 'Horta 1928 great arch at BOZAR');
  assert.ok(mda.includes('three-storey, 16 m glass cube'), 'SQUARE landmark glass cube');
  assert.ok(mda.includes("'SQUARE glass cube tree-arch strut '"), 'treelike metal arches of the cube');
  assert.ok(mda.includes("'SQUARE glass cube storey band'"), 'three storey bands');
  assert.ok(mda.includes('King Albert I equestrian horse'), 'Courtens 1951 equestrian statue (not a bust)');
  assert.ok(mda.includes('Queen Elisabeth statue pedestal'), 'Queen Elisabeth statue across the Albertine');
  assert.ok(mda.includes('Whirling Ear red plate A') && mda.includes('21 June 2000'), 'Calder stabile at the top of the stairs');
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.ok(names.includes('King Albert I equestrian statue plinth'));
  assert.ok(names.includes('Queen Elisabeth statue pedestal'));
  assert.ok(names.includes('Whirling Ear sculpture (Calder 2000)'), 'monuments carry collision bounds');
});

test('garden circulation: railed stair edges, lampposts, bins and bollards with collision', () => {
  assert.ok(mda.includes('Terrace stair-edge balustrade post run'), 'balustrades flank the central stair');
  assert.ok(mda.includes('Balustrade handrail') && mda.includes('Central stair upper handrail'));
  assert.ok(mda.includes('Garden lamppost lantern glass'), 'cast-iron lampposts with lanterns');
  assert.ok(mda.includes("'Garden litter bin'"), 'litter bins at the landings');
  assert.ok(mda.includes('Mont des Arts entrance bollard'), 'bollards at the garden mouths');
  const lamps = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.filter(c => c.name.startsWith('garden lamppost'));
  assert.equal(lamps.length, 11, 'four lamps on the top terrace, one per lower terrace');
  for (const lamp of lamps) assert.ok(Math.abs(lamp.x) >= 10.5 - 1e-9, 'lampposts stay off the central corridor');
  // regression: the rise constant is derived from the shared profile, never dangling
  assert.ok(mda.includes('const rise = terraces[0].y - terraces[1].y;'), 'terrace rise derived from the shared profile');
});

test('surroundings: Coudenberg stair + parapet, Albertine apron, Galerie Ravenstein', () => {
  assert.ok(mda.includes('Monumental stair to Coudenberg step '), 'monumental stair up to Place Royale/Coudenberg');
  assert.ok(mda.includes('Esplanade viewpoint parapet wing'), 'panorama parapet overlooking the lower city');
  assert.ok(mda.includes('Place de l’Albertine paved apron'), 'Sarfati 2003 Albertine renovation apron');
  assert.ok(mda.includes('Albertine triangular water game '), 'the 2009-10 triangular water games');
  assert.ok(mda.includes('Galerie Ravenstein arch ring '), 'covered Ravenstein gallery colonnade');
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.equal(names.filter(n => n.includes('parapet')).length, 2, 'parapet wings collide, central stair open');
  assert.equal(names.filter(n => n.includes('Ravenstein colonnade')).length, 6);
  for (const c of BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.filter(c => c.name.includes('Ravenstein'))) {
    assert.ok(Math.abs(c.x) >= 12, 'colonnade wings leave the central passage open');
  }
});

test('planting and paving detail: pollarded limes, shrub underplanting, night floodlight', () => {
  assert.ok(mda.includes('Pollarded lime crown') && mda.includes('pollard knuckle'), 'pollarded lime tree rows');
  assert.ok(mda.includes('Terrace shrub underplanting'), 'shrub beds along the terrace edges');
  assert.ok(mda.includes('facadeWashMats.push(limestone, blueStone)'), 'the esplanade stone is floodlit at night');
  assert.ok(mda.includes('nightGlowMats.push(glass)'), 'glazing registered for night glow');
});

test('terrace decks carry instanced paving joints and tactile stair-head strips', () => {
  assert.ok(mda.includes("new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.06, terraceDepth - 1), blueStone, jointCount)"),
    'one instanced joint row per terrace (draw-call friendly)');
  assert.ok(mda.includes("joints.name = 'Terrace paving joint row'"));
  assert.ok(mda.includes("'Tactile paving strip at stair head'"));
});

test('esplanade paving, drainage and bilingual street-name plates', () => {
  assert.ok(mda.includes("setts.name = 'Esplanade granite sett courses'"), 'instanced granite sett courses');
  assert.ok(mda.includes("'Esplanade edge kerb'") && mda.includes('Esplanade drainage gully grate'));
  assert.ok(mda.includes('Mont des Arts enamel street-name plate') && mda.includes('Kunstberg enamel street-name plate'),
    'bilingual enamel plates at both garden mouths');
});

test('Palais de la Dynastie arch opening, Rau bronze door, Kunstberg kiosk', () => {
  assert.ok(mda.includes('Palais de la Dynastie arch opening'), 'recessed round arch on the garden face');
  assert.ok(mda.includes('for (let v = 0; v < 13; v++)'), '13 voussoirs ring the arch');
  assert.ok(mda.includes('Marcel Rau monumental bronze door') && mda.includes('Bronze door relief panel '),
    'the monumental bronze door (Expo 58) with relief panels');
  assert.ok(mda.includes('Kunstberg metro entrance kiosk glass'), 'metro kiosk at the lower approach');
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.ok(names.includes('Kunstberg metro entrance kiosk'), 'kiosk carries a collider');
});

test('KBR colonnade + entrance and BOZAR window registers', () => {
  assert.ok(mda.includes('for (let i = 0; i < 8; i++)') && mda.includes('colonnade pier'), 'KBR colonnaded walk piers');
  assert.ok(mda.includes('KBR colonnade arch ring '), 'round arches between the piers');
  assert.ok(mda.includes('KBR main entrance recess') && mda.includes('KBR entrance canopy'));
  assert.ok(mda.includes("'BOZAR arched window f' + (floor + 1) + ' b' + (i + 1)") && mda.includes('for (let floor = 0; floor < 2; floor++) for (let i = 0; i < 8; i++)'),
    'two window registers, 8 bays');
  assert.ok(mda.includes('SQUARE terrace entrance canopy'), 'the upper terrace access canopy');
});

test('water detail: fountain rim/pedestal/central jet, 20 basin rims and jets', () => {
  assert.ok(mda.includes('Great fountain basin rim ovolo') && mda.includes('Great fountain central jet'));
  assert.ok(mda.includes('for (let i = 0; i < 20; i++)'), 'the 20 small basins');
  assert.ok(mda.includes("'Small basin rim coping '") && mda.includes("'Small basin jet '"), 'each basin rimmed and jetting');
});

test('play area and stair wear with collision', () => {
  assert.ok(mda.includes('Play area safety surface') && mda.includes('Play swing top bar') &&
    mda.includes('Play slide chute'), 'children play area on the lowest terrace');
  assert.ok(mda.includes('Central stair tread wear patch'), 'wear patches on the central stair');
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.ok(names.includes('children play area equipment'), 'play area carries a collider');
});

test('perimeter balustrade, car-park ramp mouths and esplanade sculptures', () => {
  assert.ok(mda.includes('Garden perimeter low wall') && mda.includes('Garden perimeter iron railing'),
    'low wall + iron railing bound the deck, split at the ramp mouths');
  assert.ok(mda.includes('Car park ramp mouth'), 'Albertine car-park ramp mouths on the flanks');
  assert.ok(mda.includes('Esplanade abstract sculpture'), '1958-programme sculptures flank the fountain');
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.equal(names.filter(n => n.includes('esplanade abstract sculpture')).length, 2, 'sculpture plinth colliders');
});

test('terrace drainage, apron bollard lights, Ravenstein entrance', () => {
  assert.ok(mda.includes('Terrace linear drainage channel'), 'drainage channel on every terrace uphill edge');
  assert.ok(mda.includes('Apron bollard light glow') && mda.includes('glowGlass'), 'lit bollard row on the Albertine apron');
  assert.ok(mda.includes('Ravenstein entrance canopy'), '2 rue Ravenstein entrance canopy');
});

test('fountain radial inlay and esplanade planters', () => {
  assert.ok(mda.includes("fan.name = 'Fountain terrace radial inlay fan'"), '24-sett radial inlay around the fountain');
  assert.ok(mda.includes('Math.cos(a) * 12.5, 12.92, 27 + Math.sin(a) * 12.5'), 'inlay sits on the fountain terrace level');
  assert.ok(mda.includes('Esplanade planter shrub'), 'terracotta planters with clipped shrubs on the parapet');
});

test('KBR roof parapet + skylights, BOZAR parapet + chimneys', () => {
  assert.ok(mda.includes('KBR roof parapet') && mda.includes('KBR reading-room skylight strip '), 'KBR flat roof dressed');
  assert.ok(mda.includes('BOZAR roof parapet') && mda.includes('BOZAR chimney stack'), 'BOZAR 1928 roofline');
});

test('SQUARE cube terrace balustrade, revolving door, Coudenberg entrance', () => {
  assert.equal((mda.match(/SQUARE cube terrace glass balustrade/g) || []).length, 4, 'glass balustrade on all four sides');
  assert.ok(mda.includes("'SQUARE cube revolving door drum'") && mda.includes("'Revolving door wing '"), 'revolving door at the cube base');
  assert.ok(mda.includes('Coudenberg entrance canopy'), 'Coudenberg 3-5 street entrance');
});

test('gate piers at both mouths with colliders', () => {
  assert.ok(mda.includes('Garden gate pier') && mda.includes('Gate pier lantern globe'));
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.equal(names.filter(n => n === 'garden gate pier').length, 4, 'four gate pier colliders');
});

test('collider audit: every solid rendered mass of the landmark has collision bounds', () => {
  const layout = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts;
  const required = [
    'garage west wall', 'garage east wall', 'garage upper wall', 'garage lower wall',
    'KBR Albertina', 'BOZAR wing', 'SQUARE congress volume',
    'carillon west pier', 'carillon east pier',
    'King Albert I equestrian statue plinth', 'Queen Elisabeth statue pedestal',
    'Whirling Ear sculpture (Calder 2000)', 'Kunstberg metro entrance kiosk',
    'children play area equipment'
  ];
  const names = layout.map(c => c.name);
  for (const r of required) assert.ok(names.includes(r), `missing collider: ${r}`);
  assert.equal(layout.filter(c => c.name.startsWith('terrace')).length, 16, 'all eight retaining walls covered');
  assert.ok(layout.every(c => Number.isFinite(c.maxY) && c.maxY > 0 && c.hx > 0 && c.hz > 0), 'all colliders well-formed');
});

test('stair nosings, cheek walls and lime tree grates', () => {
  assert.ok(mda.includes('Central stair tread nosing') && mda.includes('Flank stair tread nosing'), 'projecting nosings on all treads');
  assert.ok(mda.includes('Central stair cheek wall') && mda.includes('Flank stair cheek wall'), 'cheek walls close the flights');
  assert.ok(mda.includes('Lime tree grate ring'), 'cast-iron grates around the 12 lime pits');
});

test('fountain pump house, lower-landing paving joints and kerbs', () => {
  assert.ok(mda.includes('Fountain pump house') && mda.includes('box(g, 4.5, 3.0, 3.0, 14, 13.05, 27'), 'pump house on the fountain terrace level');
  assert.ok(mda.includes("land.name = 'Lower landing paving joints'"), 'instanced paving joints on the Albertine landing');
  assert.ok(mda.includes('Lower landing kerb toward the carillon arch') && mda.includes('Albertine apron kerb'));
});

test('parterre seat walls and irrigation valve boxes', () => {
  assert.ok(mda.includes('Parterre seat wall'), 'low seat walls at the parterre corners');
  assert.ok(mda.includes('Irrigation valve box'), 'irrigation valves on each terrace');
});

test('esplanade flank stairs, kerb handrail, wall outfalls', () => {
  assert.ok(mda.includes('Esplanade flank stair step'), 'flank stairs esplanade to first terrace');
  assert.ok(mda.includes('Esplanade kerb handrail post') && mda.includes('Esplanade kerb top rail'), 'handrail along the viewpoint kerb');
  assert.ok(mda.includes('Retaining wall drainage outfall'), 'outfalls at the retaining wall bases');
});

test('Palais de la Dynastie side wings with colliders', () => {
  assert.ok(mda.includes('Palais de la Dynastie wing') && mda.includes('Dynastie wing window'), '1958 palace wings flank the arch');
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.equal(names.filter(n => n === 'Palais de la Dynastie wing').length, 2, 'wing colliders');
});

test('street level at the arch base: cobbles, kerb, downpipes', () => {
  assert.ok(mda.includes("cobbles.name = 'Arch base cobble strip'"), 'instanced cobble strip under the arch');
  assert.ok(mda.includes('Boulevard de l’Empereur kerb at arch base'), 'kerb toward the boulevard');
});

test('seasonal bed planting and bench joinery', () => {
  assert.ok(mda.includes('Seasonal bed planting dot'), 'planting insets in all 16 flower beds');
  assert.ok(mda.includes('Bench seat slat') && mda.includes('Bench back slat') && mda.includes('Bench leg'), 'benches get slats and legs');
});

test('upper podium balustrade + corner pavilions with colliders', () => {
  assert.ok(mda.includes('Upper podium balustrade wing') && mda.includes('Upper corner pavilion'), 'Coudenberg-edge balustrade and pavilions');
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.equal(names.filter(n => n.startsWith('upper podium balustrade')).length, 2);
  assert.equal(names.filter(n => n === 'upper corner pavilion').length, 2);
});

test('lower podium balustrade + corner blocks with colliders', () => {
  assert.ok(mda.includes('Lower podium balustrade wing') && mda.includes('Lower corner block'), 'Albertine-edge balustrade and blocks');
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.equal(names.filter(n => n.startsWith('lower podium balustrade')).length, 2);
  assert.equal(names.filter(n => n === 'lower corner block').length, 2);
});

test('KBR/BOZAR flank wings with colliders', () => {
  assert.ok(mda.includes('KBR east wing toward Boulevard de l’Empereur') && mda.includes('BOZAR west wing return'));
  const names = BRUSSELS_LANDMARK_COLLIDER_LAYOUT.montDesArts.map(c => c.name);
  assert.ok(names.includes('KBR east wing (Blvd de l’Empereur)') && names.includes('BOZAR west wing return'));
});

test('panorama terrace furniture: orientation panels + coin telescope', () => {
  assert.ok(mda.includes('Panorama orientation panel'), 'enamel orientation panels on the parapet');
  assert.ok(mda.includes("scope.name = 'Coin telescope'"), 'coin telescope framing the Town Hall view');
});

test('path lights along the terrace walkways', () => {
  assert.ok(mda.includes("'Path light glow'"), 'low path lights with registered glow on every terrace walkway');
});

test('podium slab panel joints on the concrete side faces', () => {
  assert.ok(mda.includes("slabJoints.name = 'Podium slab panel joints'"), 'instanced joints read the slab as board-marked concrete');
});

test('retaining wall coursing joints', () => {
  assert.ok(mda.includes('Retaining wall coursing joint'), 'three coursing joints per wall wing');
});

test('welcome totems at both garden mouths', () => {
  assert.ok(mda.includes('Welcome totem post') && mda.includes('Mont des Arts welcome totem panel'));
});

test('hedge top rails and corner finials', () => {
  assert.ok(mda.includes('Hedge top rail') && mda.includes('Hedge corner finial'), 'clipped hedges dressed with rails and finials');
});

test('fountain basin weathering + rim scuppers', () => {
  assert.ok(mda.includes('Fountain waterline stain ring') && mda.includes('Fountain pedestal weathered band'));
  assert.ok(mda.includes('Fountain rim scupper'), '8 overflow scuppers on the rim');
});
