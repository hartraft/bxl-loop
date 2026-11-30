// Local Grand-Place quality policy: skip expensive effects that add little value on its stone square.
export function isWithinGrandPlacePerformanceZone(x, z, centerX, centerZ, radius = 82) {
  const dx = x - centerX;
  const dz = z - centerZ;
  return dx * dx + dz * dz <= radius * radius;
}

// The guild-house silhouettes still cast shadows, while the hundreds of tiny ornaments do not
// each become extra shadow-map casters. Small details also do not need to sample shadow maps.
// This rule now applies to every landmark, so a palace view does not submit thousands of tiny
// shadow casters to the sun cascades either.
export function landmarkShadowFlags(isInstanced, maxExtent) {
  return {
    castShadow: !isInstanced && maxExtent >= 8,
    receiveShadow: maxExtent >= 2.5
  };
}

// Grand-Place policy kept as an alias of the general landmark rule.
export function grandPlaceShadowFlags(isInstanced, maxExtent) {
  return landmarkShadowFlags(isInstanced, maxExtent);
}
