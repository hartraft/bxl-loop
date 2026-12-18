import * as THREE from 'three/webgpu';

// Shared PBR material library for the Grand-Place.
// All materials are MeshStandardMaterial for compatibility with the WebGPU renderer.
// Night-glow materials are clones with emissive that the setNight() function animates.

export function createMaterials() {
  const base = {
    // Historic stone types of the Grand-Place facades
    gobertange: new THREE.MeshStandardMaterial({ color: 0xcbbd9c, roughness: 0.86, name: 'gobertange' }),
    euville: new THREE.MeshStandardMaterial({ color: 0xd9cfb6, roughness: 0.8, name: 'euville' }),
    blueStone: new THREE.MeshStandardMaterial({ color: 0x55606e, roughness: 0.72, name: 'blueStone' }),
    limestone: new THREE.MeshStandardMaterial({ color: 0xbca98c, roughness: 0.88, name: 'limestone' }),
    paleStone: new THREE.MeshStandardMaterial({ color: 0xd8c9ad, roughness: 0.82, name: 'paleStone' }),
    warmStone: new THREE.MeshStandardMaterial({ color: 0x9f8060, roughness: 0.86, name: 'warmStone' }),
    ochre: new THREE.MeshStandardMaterial({ color: 0xc9a05e, roughness: 0.85, name: 'ochre' }),
    plaster: new THREE.MeshStandardMaterial({ color: 0xe9e0cb, roughness: 0.9, name: 'plaster' }),

    // Roofing and metal
    roof: new THREE.MeshStandardMaterial({ color: 0x343d3b, roughness: 0.9, name: 'roof' }),
    slate: new THREE.MeshStandardMaterial({ color: 0x59615c, roughness: 0.9, name: 'slate' }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc69a42, roughness: 0.48, metalness: 0.42, name: 'gold' }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x7a6238, roughness: 0.5, metalness: 0.55, name: 'bronze' }),
    dark: new THREE.MeshStandardMaterial({ color: 0x4a4035, roughness: 0.92, name: 'dark' }),

    // Glass and windows
    glass: new THREE.MeshStandardMaterial({ color: 0x354b50, roughness: 0.35, metalness: 0.12, name: 'glass' }),

    // Paving
    pavingA: new THREE.MeshStandardMaterial({ color: 0x77756d, roughness: 0.96, name: 'pavingA' }),
    pavingB: new THREE.MeshStandardMaterial({ color: 0x89857a, roughness: 0.96, name: 'pavingB' }),
    pavingEdge: new THREE.MeshStandardMaterial({ color: 0x55534d, roughness: 0.96, name: 'pavingEdge' }),

    // Fabric and signage
    canvas: new THREE.MeshStandardMaterial({ color: 0x94402f, roughness: 0.95, name: 'canvas' }),
    enamelBlue: new THREE.MeshStandardMaterial({ color: 0x1d4f91, roughness: 0.45, metalness: 0.15, name: 'enamelBlue' }),
    green: new THREE.MeshStandardMaterial({ color: 0x70936a, roughness: 0.92, name: 'green' }),
  };

  // Night-glow clones: windows, arcades, signs, awnings glow warm after dark.
  const glowGlass = base.glass.clone();
  glowGlass.name = 'glowGlass';
  glowGlass.emissive = new THREE.Color(0x000000);

  const signGlow = base.enamelBlue.clone();
  signGlow.name = 'signGlow';
  signGlow.emissive = new THREE.Color(0x000000);

  const awningGlow = base.canvas.clone();
  awningGlow.name = 'awningGlow';
  awningGlow.emissive = new THREE.Color(0x000000);

  const glowWater = base.glass.clone();
  glowWater.name = 'glowWater';
  glowWater.emissive = new THREE.Color(0x000000);

  // Facade stone gets a faint warm floodlight wash at night.
  // These are the SAME material objects as base (not clones) so daytime is untouched,
  // but we track them for the night wash.
  const facadeWashKeys = ['limestone', 'paleStone', 'warmStone', 'ochre', 'plaster', 'gobertange', 'euville', 'gold', 'bronze', 'pavingA', 'pavingB', 'blueStone'];
  const facadeWashMats = facadeWashKeys.map(k => base[k]);

  // For night wash we need per-material emissive control without affecting daytime.
  // Clone the facade materials so we can set emissive independently.
  const nightFacadeMats = {};
  for (const key of facadeWashKeys) {
    const m = base[key].clone();
    m.name = key + '_night';
    m.emissive = new THREE.Color(0x000000);
    nightFacadeMats[key] = m;
  }

  return {
    ...base,
    glowGlass,
    signGlow,
    awningGlow,
    glowWater,
    nightFacadeMats,
    facadeWashMats: Object.values(nightFacadeMats),
    nightGlowMats: [glowGlass, signGlow, awningGlow, glowWater],
  };
}

// Animation function for night lighting.
// level: 0 = day, 1 = full night.
export function applyNightLevel(materials, level) {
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
