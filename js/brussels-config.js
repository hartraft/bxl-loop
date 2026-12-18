// Brussels world queries, landmarks and street-level teleports.
import { GEO } from './brx-geodata.js';
import { createWorldQueries } from './brussels-world.js';
import { loadBrusselsTerrain, createTerrainSurface } from './brussels-terrain.js';
import { BRUSSELS_FRAME, BRUSSELS_WORLD_BOUNDS, BRUSSELS_LANDMARK_ANCHORS, brusselsToWorld } from './brussels-frame.js';

export { GEO };
export const WORLD_BOUNDS = BRUSSELS_WORLD_BOUNDS;
// The DTM is an optional generated asset. The app remains playable on flat ground if it is not installed.
const TERRAIN = await loadBrusselsTerrain().catch((error) => {
  console.warn('[Brussels terrain] DTM grid unavailable; using the current flat-ground fallback.', error);
  return null;
});
// DTM heights are Belgian zero-D; normalize them to the scene's Grand-Place Y=0 datum.
// The 250 m edge fade prevents a hard terrain cliff where the regional export ends.
export const TERRAIN_SURFACE = createTerrainSurface(TERRAIN, { referenceX: 0, referenceZ: 0, edgeBlend: 250 });

// Surface a visible warning when running without terrain data so the flat-world
// fallback is obvious to players and reviewers rather than silently wrong.
export const TERRAIN_AVAILABLE = TERRAIN !== null;
if (!TERRAIN_AVAILABLE && typeof document !== 'undefined') {
  const warn = () => {
    const el = document.createElement('div');
    el.id = 'terrain-warning';
    el.textContent = '⚠ Terrain data not loaded — running on flat ground. Run tools/download-brussels-dtm.py + tools/prepare-brussels-terrain.py to enable elevation.';
    el.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);padding:6px 14px;background:#7a2e2e;color:#fff;font:12px system-ui; border-radius:4px;z-index:9999;pointer-events:none;';
    document.body.appendChild(el);
  };
  if (document.body) warn();
  else addEventListener('DOMContentLoaded', warn);
}

export const WORLD = createWorldQueries(GEO, { terrain: TERRAIN, terrainSurface: TERRAIN_SURFACE });
export const ROADS = GEO.roads;

const landmarkMeta = [
  ['grandPlace', 'Grand-Place / Grote Markt', 'Grand-Place', 'Pentagon', 95],
  ['mannekenPis', 'Manneken Pis', 'Manneken Pis', 'Pentagon', 35],
  ['montDesArts', 'Mont des Arts / Kunstberg', 'Mont des Arts', 'Pentagon', 70],
  ['royalPalace', 'Royal Palace of Brussels', 'Royal Palace', 'Royal Quarter', 100],
  ['cathedral', 'St Michael and St Gudula Cathedral', 'Cathedral', 'Pentagon', 70],
  ['palaisDeJustice', 'Palace of Justice / Palais de Justice', 'Palace of Justice', 'Marolles', 110],
  ['cinquantenaire', 'Parc du Cinquantenaire / Jubelpark', 'Cinquantenaire', 'European Quarter', 150],
  ['europeanParliament', 'European Parliament', 'European Parliament', 'European Quarter', 100],
  ['koekelbergBasilica', 'National Basilica of the Sacred Heart', 'Koekelberg Basilica', 'Koekelberg', 130],
  ['bourse', 'Palais de la Bourse / Beurspaleis', 'Bourse', 'Pentagon', 95],
  ['gareDuNord', 'Gare du Nord / Noordstation', 'Gare du Nord', 'Quartier Nord', 180]
];

export const BRUSSELS_LANDMARKS = landmarkMeta.map(([id, name, short, district, r]) => {
  const a = BRUSSELS_LANDMARK_ANCHORS[id];
  const p = brusselsToWorld(a.lat, a.lon);
  return { id, name, short, district, r, x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10 };
});
const teleports = [
  ['grandPlace', 'Grand-Place', 'Grote Markt', 50.84725, 4.35315],
  ['bourse', 'Palais de la Bourse / Beurspaleis', 'Place de la Bourse', 50.84859, 4.34903],
  ['mannekenPis', 'Manneken Pis', 'Rue de l’Étuve', 50.84478, 4.34985],
  ['montDesArts', 'Mont des Arts', 'Kunstberg', 50.84280, 4.35765],
  ['royalPalace', 'Royal Palace', 'Place des Palais', 50.84175, 4.36315],
  ['cathedral', 'St Michael and St Gudula Cathedral', 'Parvis Sainte-Gudule', 50.84645, 4.36025],
  ['palaisDeJustice', 'Palace of Justice', 'Place Poelaert', 50.83665, 4.35175],
  ['cinquantenaire', 'Cinquantenaire Park', 'Avenue de la Joyeuse Entrée', 50.84130, 4.39180],
  ['europeanParliament', 'European Parliament', 'Place du Luxembourg', 50.83870, 4.37480],
  ['koekelbergBasilica', 'Koekelberg Basilica', 'Parvis de la Basilique', 50.86670, 4.31635],
  ['gareDuNord', 'Gare du Nord / Noordstation', 'Place du Nord', 50.85820, 4.36080]
];

export const TELEPORT_LOCATIONS = Object.fromEntries(teleports.map(([id, name, sub, lat, lon]) => {
  const target = brusselsToWorld(lat, lon);
  const anchor = BRUSSELS_LANDMARK_ANCHORS[id];
  const hit = WORLD.nearestRoad(target.x, target.z, {
    kinds: ['primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street'],
    maxDist: 300
  }) || WORLD.nearestRoad(target.x, target.z, {
    kinds: 'drive', maxDist: 400,
    filter: (road) => !['service', 'motorway', 'trunk'].includes(road.kind) && !road.tunnel
  }) || WORLD.nearestRoad(target.x, target.z, { kinds: 'walk', maxDist: 300 });
  let x = target.x, z = target.z, heading = 0;
  if (hit) {
    heading = hit.heading;
    if (hit.road.oneway === -1) heading += Math.PI;
    // Belgium drives on the right: offset to the right side of the road's travel direction.
    const off = Math.max(1, hit.road.w * 0.22);
    x = hit.x - Math.cos(heading) * off;
    z = hit.z + Math.sin(heading) * off;
    // Landmark teleports arrive facing the landmark, not along the road.
    if (anchor) {
      const face = brusselsToWorld(anchor.lat, anchor.lon);
      heading = Math.atan2(face.x - x, face.z - z);
    }
  }
  return [id, { id, name, sub, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, heading: Math.round(heading * 1000) / 1000 }];
}));

export function getLocationLabel(x, z) {
  const landmark = BRUSSELS_LANDMARKS.find((l) => Math.hypot(x - l.x, z - l.z) < l.r);
  const street = WORLD.streetName(x, z);
  const district = WORLD.districtAt(x, z);
  let primary = landmark?.name || (WORLD.isWater(x, z) ? 'Brussels canal' : street || district || 'Brussels');
  let secondary = landmark ? street || landmark.district : district;
  if (secondary === primary) secondary = '';
  return { primary, secondary, text: secondary ? `${primary} · ${secondary}` : primary };
}
export const getLocationText = (x, z) => getLocationLabel(x, z).text;

export function isTypingInField(e) {
  return !!(e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' ||
    e.target.tagName === 'TEXTAREA' || e.target.isContentEditable === true));
}
