import * as THREE from 'three/webgpu';

// Shared PBR material library for the Brussels Bourse (Stock Exchange).
// Built 1868-1873 by Leon-Pierre Suys in neo-Renaissance style.
// White stone (pierre blanche) over a blue-stone (petit granit) socle.

export function createBourseMaterials() {
  const base = {
    paleStone: new THREE.MeshStandardMaterial({ color: 0xd8c9ad, roughness: 0.82, name: 'boursePaleStone' }),
    warmStone: new THREE.MeshStandardMaterial({ color: 0x9f8060, roughness: 0.86, name: 'bourseWarmStone' }),
    blueStone: new THREE.MeshStandardMaterial({ color: 0x55606e, roughness: 0.72, name: 'bourseBlueStone' }),
    roof: new THREE.MeshStandardMaterial({ color: 0x4b555e, roughness: 0.92, name: 'bourseRoof' }),
    glass: new THREE.MeshStandardMaterial({ color: 0x273b43, roughness: 0.34, metalness: 0.12, name: 'bourseGlass' }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc69a42, roughness: 0.48, metalness: 0.42, name: 'bourseGold' }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x7a6238, roughness: 0.5, metalness: 0.55, name: 'bourseBronze' }),
    dark: new THREE.MeshStandardMaterial({ color: 0x4a4035, roughness: 0.92, name: 'bourseDark' }),
    green: new THREE.MeshStandardMaterial({ color: 0x70936a, roughness: 0.92, name: 'bourseGreen' }),
    ochre: new THREE.MeshStandardMaterial({ color: 0xc9a05e, roughness: 0.85, name: 'bourseOchre' }),
    pavingA: new THREE.MeshStandardMaterial({ color: 0x77756d, roughness: 0.96, name: 'boursePavingA' }),
    pavingEdge: new THREE.MeshStandardMaterial({ color: 0x55534d, roughness: 0.96, name: 'boursePavingEdge' }),
    plaster: new THREE.MeshStandardMaterial({ color: 0xe9e0cb, roughness: 0.9, name: 'boursePlaster' }),
  };

  const glowGlass = base.glass.clone();
  glowGlass.name = 'bourseGlowGlass';
  glowGlass.emissive = new THREE.Color(0x000000);

  const facadeWashKeys = ['paleStone', 'warmStone', 'blueStone', 'gold', 'bronze', 'plaster'];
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
    nightFacadeMats,
    facadeWashMats: Object.values(nightFacadeMats),
    nightGlowMats: [glowGlass],
  };
}

export function applyBourseNightLevel(materials, level) {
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
