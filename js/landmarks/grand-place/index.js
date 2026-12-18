import * as THREE from 'three/webgpu';
import { createMaterials, applyNightLevel } from './materials.js';
import { buildGuildHouse } from './guild-house.js';
import { GUILD_HOUSES, FRONTAGES, STREET_ENTRANCES } from './guild-houses-data.js';
import { buildTownHall } from './town-hall.js';
import { buildBroodhuis } from './broodhuis.js';
import { buildSquare, buildUNESCOPlaque, buildStreetSign, SQUARE_WIDTH, SQUARE_DEPTH } from './square.js';
import { mergeStaticGeometry } from '../../landmark-merge.mjs';
import { box, cylinder, sphere } from './geometry-utils.js';

// Grand-Place orchestrator.
// Assembles the full square from modular components with LOD support.
//
// LOD levels:
//   0 (high):   0-80m   — full architectural detail
//   1 (medium): 80-250m — massing + roofline + window bands
//   2 (low):    250m+   — simple massing blocks
//
// Usage:
//   const gp = buildGrandPlace(scene, { world, lod: 0 });
//   gp.group       — THREE.Group containing the entire square
//   gp.colliders   — array of collider objects
//   gp.update(dt, camera, night) — LOD switching + night lighting
//   gp.setNight(t) — set night level (0-1)

const LOD_DISTANCES = [80, 250]; // meters: [LOD0→LOD1, LOD1→LOD2]

export function buildGrandPlace(scene, opts = {}) {
  const materials = createMaterials();
  const group = new THREE.Group();
  group.name = 'GrandPlace';

  const colliders = [];
  const lodGroups = [[], [], []]; // meshes per LOD level

  // Position at world origin (Grand-Place is the world origin in the Brussels frame)
  const anchor = opts.anchor || { x: 0, z: 0 };
  group.position.set(anchor.x, opts.world?.groundHeight?.(anchor.x, anchor.z) || 0, anchor.z);

  // ---------------------------------------------------------------------------
  // Build all three LOD levels
  // ---------------------------------------------------------------------------

  for (let lod = 0; lod <= 2; lod++) {
    const lodGroup = new THREE.Group();
    lodGroup.name = `GrandPlace_LOD${lod}`;
    lodGroup.visible = lod === 0; // only LOD0 visible initially
    group.add(lodGroup);
    lodGroups[lod] = lodGroup;

    buildSquareLevel(lodGroup, materials, lod, colliders);
  }

  // ---------------------------------------------------------------------------
  // Merge static geometry per LOD level
  // ---------------------------------------------------------------------------

  const mergeStats = [];
  for (let lod = 0; lod <= 2; lod++) {
    const stats = mergeStaticGeometry(lodGroups[lod], {
      shadowFlags: lod === 0 ? (maxExtent) => ({
        castShadow: maxExtent >= 8,
        receiveShadow: maxExtent >= 2.5,
      }) : null,
    });
    mergeStats.push(stats);
  }

  // ---------------------------------------------------------------------------
  // LOD switching
  // ---------------------------------------------------------------------------

  let currentLOD = 0;
  const cameraPos = new THREE.Vector3();

  function updateLOD(camera) {
    if (!camera) return;
    camera.getWorldPosition(cameraPos);
    const dx = cameraPos.x - group.position.x;
    const dz = cameraPos.z - group.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    let newLOD = 0;
    if (dist > LOD_DISTANCES[1]) newLOD = 2;
    else if (dist > LOD_DISTANCES[0]) newLOD = 1;

    if (newLOD !== currentLOD) {
      lodGroups[currentLOD].visible = false;
      lodGroups[newLOD].visible = true;
      currentLOD = newLOD;
    }
  }

  // ---------------------------------------------------------------------------
  // Night lighting
  // ---------------------------------------------------------------------------

  function setNight(level) {
    applyNightLevel(materials, level);
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  if (scene) scene.add(group);
  group.updateMatrixWorld(true);

  return {
    group,
    colliders,
    materials,
    mergeStats,
    landmarks: { grandPlace: { group, anchor: opts.anchor || { lat: 50.84673, lon: 4.35247 } } },
    update(dt, camera, night) {
      updateLOD(camera);
      if (typeof night === 'number') setNight(night);
    },
    setNight,
    get currentLOD() { return currentLOD; },
    get drawCalls() {
      let count = 0;
      lodGroups[currentLOD].traverse((o) => { if (o.isMesh) count++; });
      return count;
    },
  };
}

// ---------------------------------------------------------------------------
// Square assembly (called once per LOD level)
// ---------------------------------------------------------------------------

function buildSquareLevel(parent, m, lod, colliders) {
  // --- Square paving ---
  buildSquare(parent, m, lod);

  // --- Four frontages ---
  for (const [side, frontage] of Object.entries(FRONTAGES)) {
    const frontageGroup = new THREE.Group();
    frontageGroup.name = frontage.name;
    frontageGroup.position.set(...frontage.position);
    frontageGroup.rotation.y = frontage.rotation;
    parent.add(frontageGroup);

    // Build the landmark building for this side
    if (side === 'south') {
      buildTownHall(frontageGroup, m, lod);
      addColliders(colliders, 'townHall', frontage, lod);
    } else if (side === 'north') {
      buildBroodhuis(frontageGroup, m, lod);
      addColliders(colliders, 'broodhuis', frontage, lod);
    }

    // Build guild houses on this frontage
    const houses = GUILD_HOUSES[side] || [];
    for (const houseSpec of houses) {
      const spec = resolveSpec(houseSpec, m);
      buildGuildHouse(frontageGroup, spec, m, lod);
      addColliders(colliders, 'guildHouse', frontage, lod, houseSpec);
    }

    // Street entrances: UNESCO plaques + street signs (LOD0 only)
    if (lod === 0) {
      for (const entrance of STREET_ENTRANCES) {
        if (entrance.frontage === side) {
          buildUNESCOPlaque(frontageGroup, entrance.x, entrance.street, m);
          buildStreetSign(frontageGroup, entrance.x + 3, entrance.street, m);
        }
      }
    }
  }

  // --- 't Serclaes memorial plaque on L'Étoile (south side) ---
  if (lod === 0) {
    const southGroup = parent.getObjectByName('South frontage');
    if (southGroup) {
      box(southGroup, 0.5, 0.7, 0.08, -30, 3.2, 0.14, m.bronze, 'Everard \'t Serclaes memorial plaque');
      // Bronze frame
      box(southGroup, 0.06, 0.82, 0.05, -30.32, 3.2, 0.18, m.bronze, 'Serclaes plaque frame');
      box(southGroup, 0.06, 0.82, 0.05, -29.68, 3.2, 0.18, m.bronze, 'Serclaes plaque frame');
      box(southGroup, 0.7, 0.06, 0.05, -30, 3.62, 0.18, m.bronze, 'Serclaes plaque frame');
      box(southGroup, 0.7, 0.06, 0.05, -30, 2.78, 0.18, m.bronze, 'Serclaes plaque frame');
    }
  }
}

// Resolve material name strings to actual material objects.
function resolveSpec(spec, m) {
  return {
    ...spec,
    stone: typeof spec.stone === 'string' ? m[spec.stone] : spec.stone,
    roof: typeof spec.roof === 'string' ? m[spec.roof] : spec.roof,
  };
}

// Generate colliders for a building.
// Simple AABB colliders based on building footprint.
function addColliders(colliders, type, frontage, lod, houseSpec = null) {
  if (lod > 0) return; // only LOD0 needs precise colliders

  const cos = Math.cos(frontage.rotation);
  const sin = Math.sin(frontage.rotation);
  const [fx, , fz] = frontage.position;

  if (type === 'townHall') {
    // Town Hall: 47m wide x 14m deep, centered at x=-4 in frontage space
    addBoxCollider(colliders, fx, fz, cos, sin, -4, 7, 24, 8, 96); // includes tower height
  } else if (type === 'broodhuis') {
    // Broodhuis: 31m wide x 13m deep, centered at x=0
    addBoxCollider(colliders, fx, fz, cos, sin, 0, 6.5, 16, 7, 38.49);
  } else if (type === 'guildHouse' && houseSpec) {
    const { x = 0, width = 10, depth = 11, height = 22 } = houseSpec;
    addBoxCollider(colliders, fx, fz, cos, sin, x, depth / 2, width / 2, depth / 2, height);
  }
}

function addBoxCollider(colliders, fx, fz, cos, sin, localX, localZ, hx, hz, maxY) {
  // Transform local frontage coords to world coords
  const cx = fx + localX * cos + localZ * sin;
  const cz = fz - localX * sin + localZ * cos;
  const ex = Math.abs(cos) * hx + Math.abs(sin) * hz;
  const ez = Math.abs(sin) * hx + Math.abs(cos) * hz;

  colliders.push({
    minX: cx - ex,
    maxX: cx + ex,
    minZ: cz - ez,
    maxZ: cz + ez,
    maxY,
    obb: { cx, cz, hx, hz, cs: cos, sn: sin },
  });
}
