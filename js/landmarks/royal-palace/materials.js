import * as THREE from 'three/webgpu';

// Shared PBR material library for the Royal Palace of Brussels.
// The palace is built of white Euville limestone ("pierre blanche d'Euville")
// over a dark Belgian slate roof, with gilded ironwork for the garden railings.

export function createPalaceMaterials() {
  const base = {
    // Palace stone — white Euville limestone
    stone: new THREE.MeshStandardMaterial({ color: 0xece4d3, roughness: 0.88, name: 'palaceStone' }),
    ashlar: new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.9, name: 'palaceAshlar' }),
    moulding: new THREE.MeshStandardMaterial({ color: 0xf2ead9, roughness: 0.84, name: 'palaceMoulding' }),

    // Roofing
    roof: new THREE.MeshStandardMaterial({ color: 0x4b555e, roughness: 0.92, name: 'palaceRoof' }),
    roofEdge: new THREE.MeshStandardMaterial({ color: 0x2c3338, roughness: 0.9, name: 'palaceRoofEdge' }),

    // Glass and metal
    glass: new THREE.MeshStandardMaterial({ color: 0x273b43, roughness: 0.34, metalness: 0.12, name: 'palaceGlass' }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x74664d, metalness: 0.48, roughness: 0.58, name: 'palaceBronze' }),
    gilded: new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.75, roughness: 0.35, name: 'palaceGilded' }),
    shadow: new THREE.MeshStandardMaterial({ color: 0x303638, roughness: 0.84, name: 'palaceShadow' }),

    // Garden
    lawn: new THREE.MeshStandardMaterial({ color: 0x5f7f52, roughness: 0.96, name: 'palaceLawn' }),
    flower: new THREE.MeshStandardMaterial({ color: 0xb06a5a, roughness: 0.95, name: 'palaceFlower' }),
    pot: new THREE.MeshStandardMaterial({ color: 0x9a5b3c, roughness: 0.9, name: 'palacePot' }),

    // Park and surroundings
    parkLawn: new THREE.MeshStandardMaterial({ color: 0x64815c, roughness: 0.96, name: 'parkLawn' }),
    parkWater: new THREE.MeshStandardMaterial({ color: 0x3d6b7a, roughness: 0.25, metalness: 0.1, name: 'parkWater' }),
    paleStone: new THREE.MeshStandardMaterial({ color: 0xd8c9ad, roughness: 0.82, name: 'paleStone' }),
    warmStone: new THREE.MeshStandardMaterial({ color: 0x9f8060, roughness: 0.86, name: 'warmStone' }),
    plaster: new THREE.MeshStandardMaterial({ color: 0xe9e0cb, roughness: 0.9, name: 'plaster' }),
    green: new THREE.MeshStandardMaterial({ color: 0x70936a, roughness: 0.92, name: 'green' }),
    dark: new THREE.MeshStandardMaterial({ color: 0x4a4035, roughness: 0.92, name: 'dark' }),

    // Paving
    pavingA: new THREE.MeshStandardMaterial({ color: 0x77756d, roughness: 0.96, name: 'pavingA' }),
    pavingB: new THREE.MeshStandardMaterial({ color: 0x89857a, roughness: 0.96, name: 'pavingB' }),
    pavingEdge: new THREE.MeshStandardMaterial({ color: 0x55534d, roughness: 0.96, name: 'pavingEdge' }),

    // Belgian flag
    flagBlack: new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.9, name: 'flagBlack' }),
    flagYellow: new THREE.MeshStandardMaterial({ color: 0xf2d02e, roughness: 0.9, name: 'flagYellow' }),
    flagRed: new THREE.MeshStandardMaterial({ color: 0xe12b2b, roughness: 0.9, name: 'flagRed' }),
  };

  // Night-glow clones
  const glowGlass = base.glass.clone();
  glowGlass.name = 'palaceGlowGlass';
  glowGlass.emissive = new THREE.Color(0x000000);

  const glowWater = base.parkWater.clone();
  glowWater.name = 'palaceGlowWater';
  glowWater.emissive = new THREE.Color(0x000000);

  // Facade materials for night floodlight wash
  const facadeWashKeys = ['stone', 'ashlar', 'moulding', 'paleStone', 'warmStone', 'plaster', 'gilded', 'bronze'];
  const nightFacadeMats = {};
  for (const key of facadeWashKeys) {
    const mat = base[key].clone();
    mat.name = key + '_night';
    mat.emissive = new THREE.Color(0x000000);
    nightFacadeMats[key] = mat;
  }

  return {
    ...base,
    glowGlass,
    glowWater,
    nightFacadeMats,
    facadeWashMats: Object.values(nightFacadeMats),
    nightGlowMats: [glowGlass, glowWater],
  };
}

export function applyPalaceNightLevel(materials, level) {
  const t = Math.max(0, Math.min(1, Number(level) || 0));

  for (const m of materials.nightGlowMats) {
    m.emissive.setHex(0xffb45a);
    m.emissiveIntensity = t * 0.85;
  }

  for (const m of materials.facadeWashMats) {
    m.emissive.setHex(0xffd9a0);
    m.emissiveIntensity = t * 0.16;
  }
}
