// tools/ue5-greybox.mjs — exports baked Brussels geodata as UE5 greybox scenes (JSON documents).
// Pure functions over the decoded GEO shape from js/brx-geodata.js (decodeGeo); the CLI is
// tools/export-ue5-greybox.mjs and the editor-side builder is tools/ue5/build_greybox.py.
//
// World frame (js/geo-frame.js): x east, z south, y up, metres, origin Grand-Place.
// UE5 frame: X east, Y north, Z up, centimetres. Each area is centred on the UE origin so the
// player start sits at the area anchor; scene.area.centerWorld georeferences it back to the world
// frame. Scene boxes are minimum-area rectangles of the exact footprints, which are also included
// (UE cm) so exact meshes can be generated later without re-reading the bake.
import { toWorld, LANDMARK_ANCHORS } from '../js/geo-frame.js';
import { clipPolyline, clipRing, convexHull, centroid } from './geo-brussels-util.mjs';

export const UE5_SCENE_FORMAT = 'bxl-ue5-greybox';
export const UE5_SCENE_VERSION = 1;

/** Area = square of half-size `radius` metres around a landmark anchor (js/geo-frame.js). */
export const UE5_AREAS = {
  grandPlace: { name: 'Grand-Place / Grote Markt', anchor: 'grandPlace', radius: 180 },
  cinquantenaire: { name: 'Parc du Cinquantenaire / Jubelpark', anchor: 'cinquantenaire', radius: 350 }
};

export function areaBounds(areaId) {
  const area = UE5_AREAS[areaId];
  if (!area) throw new Error(`unknown UE5 area "${areaId}" (expected one of: ${Object.keys(UE5_AREAS).join(', ')})`);
  const anchor = LANDMARK_ANCHORS[area.anchor];
  const w = toWorld(anchor.lat, anchor.lon);
  const center = { x: zero(w.x), z: zero(w.z) };
  return {
    id: areaId,
    name: area.name,
    radius: area.radius,
    center,
    bounds: {
      minX: center.x - area.radius, maxX: center.x + area.radius,
      minZ: center.z - area.radius, maxZ: center.z + area.radius
    }
  };
}

/** normalise -0 so strict equality and JSON output stay clean */
const zero = (v) => (v === 0 ? 0 : v);
const cm = (v) => zero(Math.round(v * 100));

/** world (x east, z south, y up, metres) -> UE [X east, Y north, Z up] cm, relative to `origin` */
export function worldToUe(x, z, y = 0, origin = { x: 0, z: 0 }) {
  return [cm(x - origin.x), cm(-(z - origin.z)), cm(y)];
}

/** world yaw (atan2(dz, dx) of a direction in the x/z plane, radians) -> UE rotator yaw degrees.
 *  UE yaw t maps +X to (cos t, sin t); world (dx, dz) maps to UE (dx, -dz), hence the negation. */
export function worldYawToUe(yaw) {
  return zero(-yaw * 180 / Math.PI);
}

/** flat [x0,z0,x1,z1,...] (any indexable, e.g. Float32Array) -> [[x,z],...] */
export function pairs(flat) {
  const out = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
}

/** Minimum-area rectangle of a ring (rotating calipers over the convex hull).
 *  Returns { cx, cz, yaw, halfX, halfZ } in world metres; yaw = atan2(dz, dx) of the box local +X.
 *  The box axes are unoriented, so yaw is only defined modulo PI/2 swaps of halfX/halfZ. */
export function orientedBox(ring) {
  const hull = convexHull(ring);
  if (hull.length < 3) {
    const c = centroid(ring);
    return { cx: c[0], cz: c[1], yaw: 0, halfX: 0.5, halfZ: 0.5 };
  }
  let best = null;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length];
    const yaw = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const cos = Math.cos(-yaw), sin = Math.sin(-yaw);
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of hull) {
      const rx = p[0] * cos - p[1] * sin;
      const rz = p[0] * sin + p[1] * cos;
      if (rx < minX) minX = rx;
      if (rx > maxX) maxX = rx;
      if (rz < minZ) minZ = rz;
      if (rz > maxZ) maxZ = rz;
    }
    const area = (maxX - minX) * (maxZ - minZ);
    if (!best || area < best.area) best = { area, yaw, minX, maxX, minZ, maxZ };
  }
  const cos = Math.cos(best.yaw), sin = Math.sin(best.yaw);
  const lx = (best.minX + best.maxX) / 2, lz = (best.minZ + best.maxZ) / 2;
  return {
    cx: lx * cos - lz * sin,
    cz: lx * sin + lz * cos,
    yaw: best.yaw,
    halfX: (best.maxX - best.minX) / 2,
    halfZ: (best.maxZ - best.minZ) / 2
  };
}

/**
 * Extract one area from decoded GEO. Buildings are selected by footprint centroid inside the area
 * square (footprints stay whole); roads, parks, plazas and water are clipped to the square.
 * options.buildingKinds: enum table (BUILDING_KINDS from js/brx-geodata.js) for kind names.
 */
export function extractArea(geo, areaId, options = {}) {
  const area = areaBounds(areaId);
  const b = area.bounds;
  const kinds = options.buildingKinds || [];
  const inside = (x, z) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;

  const buildings = [];
  const B = geo.buildings;
  for (let i = 0; i < B.count; i++) {
    const ring = [];
    for (let p = B.ringStart[i]; p < B.ringStart[i + 1]; p++) ring.push([B.xz[p * 2], B.xz[p * 2 + 1]]);
    if (ring.length < 3) continue;
    const c = centroid(ring);
    if (!inside(c[0], c[1])) continue;
    buildings.push({
      name: (B.nameIdx[i] >= 0 && geo.names[B.nameIdx[i]]) || '',
      kind: kinds[B.kind[i]] || 'other',
      landmark: !!B.landmark[i],
      footprint: ring,
      height: B.height[i],
      minHeight: B.minHeight[i]
    });
  }

  const roads = [];
  for (const r of geo.roads) {
    const lines = clipPolyline(pairs(r.pts), b);
    if (!lines.length) continue;
    roads.push({ name: r.name, kind: r.kind, width: r.w, bridge: !!r.bridge, tunnel: !!r.tunnel, lines });
  }

  const clipPolys = (list, kindOf) => {
    const out = [];
    for (const p of list) {
      const ring = clipRing(pairs(p.pts), b);
      if (!ring || ring.length < 3) continue;
      out.push({
        name: p.name,
        kind: kindOf(p),
        ring,
        holes: (p.holes || []).map((h) => clipRing(pairs(h), b)).filter((h) => h && h.length >= 3)
      });
    }
    return out;
  };

  return {
    area,
    buildings,
    roads,
    parks: clipPolys(geo.parks, (p) => p.kind),
    plazas: clipPolys(geo.plazas, () => 'plaza'),
    water: clipPolys(geo.water, (p) => p.kind)
  };
}

const round2 = (v) => Math.round(v * 100) / 100;
const round1m = (v) => Math.round(v * 10) / 10;

/** Build the UE5 greybox scene document for one area (JSON-serialisable, deterministic key order). */
export function buildScene(geo, areaId, options = {}) {
  const { area, buildings, roads, parks, plazas, water } = extractArea(geo, areaId, options);
  const origin = area.center;
  const ue2 = (x, z) => worldToUe(x, z, 0, origin).slice(0, 2);
  const ueRing = (ring) => ring.map((p) => ue2(p[0], p[1]));

  const boxOf = (ring, zCenterM, zSizeM) => {
    const box = orientedBox(ring);
    return {
      position: worldToUe(box.cx, box.cz, zCenterM, origin),
      yaw: round2(worldYawToUe(box.yaw)),
      extents: [cm(box.halfX * 2), cm(box.halfZ * 2), cm(zSizeM)]
    };
  };

  const flat = (list) => list.map((p) => ({
    name: p.name,
    kind: p.kind,
    box: boxOf(p.ring, 0.01, 0.02),
    ring: ueRing(p.ring),
    holes: p.holes.map(ueRing)
  }));

  const sceneBuildings = buildings.map((b) => {
    const h = Math.max(b.height - b.minHeight, 0.5);
    return {
      name: b.name,
      kind: b.kind,
      landmark: b.landmark,
      height: b.height,
      minHeight: b.minHeight,
      box: boxOf(b.footprint, b.minHeight + h / 2, h),
      footprint: ueRing(b.footprint)
    };
  });

  return {
    format: UE5_SCENE_FORMAT,
    version: UE5_SCENE_VERSION,
    generator: 'tools/export-ue5-greybox.mjs',
    area: {
      id: area.id,
      name: area.name,
      radius: area.radius,
      centerWorld: { x: round1m(origin.x), z: round1m(origin.z) }
    },
    frame: {
      world: 'bxl-loop world frame: x east, z south, y up, metres, origin Grand-Place (js/geo-frame.js)',
      ue: 'Unreal: X east, Y north, Z up, centimetres; area centred on the origin',
      yaw: 'degrees, Unreal rotator yaw (positive turns +X toward +Y)'
    },
    source: geo.source || 'Map data © OpenStreetMap contributors (ODbL)',
    playerStart: { position: [0, 0, 100], yaw: 0 },
    counts: {
      buildings: sceneBuildings.length,
      roads: roads.length,
      parks: parks.length,
      plazas: plazas.length,
      water: water.length
    },
    buildings: sceneBuildings,
    roads: roads.map((r) => ({
      name: r.name,
      kind: r.kind,
      width: cm(r.width),
      bridge: r.bridge,
      tunnel: r.tunnel,
      lines: r.lines.map((line) => line.map((p) => ue2(p[0], p[1])))
    })),
    parks: flat(parks),
    plazas: flat(plazas),
    water: flat(water)
  };
}
