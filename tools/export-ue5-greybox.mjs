// tools/export-ue5-greybox.mjs — writes UE5 greybox scenes (JSON + editor builder script) from the
// baked Brussels geodata. Usage:
//   node tools/export-ue5-greybox.mjs [--area grandPlace|cinquantenaire|all] [--out dist/ue5]
// Requires the bake first (needs the Belgium OSM PBF, see README "Rebuilding the map data"):
//   node --max-old-space-size=6144 tools/build-brussels-geodata.mjs
// Output is generated data: dist/ is gitignored. See tools/README-ue5-greybox.md for the UE5 side.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UE5_AREAS, buildScene } from './ue5-greybox.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const opt = (flag, dflt) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};

const areaArg = opt('--area', 'all');
const outDir = path.resolve(ROOT, opt('--out', 'dist/ue5'));
const areaIds = areaArg === 'all' ? Object.keys(UE5_AREAS) : [areaArg];
for (const id of areaIds) {
  if (!UE5_AREAS[id]) throw new Error(`unknown area "${id}" (expected one of: ${Object.keys(UE5_AREAS).join(', ')}, or 'all')`);
}

let GEO, BUILDING_KINDS;
try {
  ({ GEO, BUILDING_KINDS } = await import('../js/brx-geodata.js'));
} catch (e) {
  throw new Error(
    `Cannot load the baked Brussels geodata (data/brussels-build/). Run the bake first:\n` +
    `  node --max-old-space-size=6144 tools/build-brussels-geodata.mjs\n` +
    `(${e.message})`
  );
}

fs.mkdirSync(outDir, { recursive: true });
for (const id of areaIds) {
  const scene = buildScene(GEO, id, { buildingKinds: BUILDING_KINDS });
  const file = path.join(outDir, `${id}.greybox.json`);
  fs.writeFileSync(file, JSON.stringify(scene));
  const c = scene.counts;
  console.log(`[ue5] ${id} (${scene.area.name}): ${c.buildings} buildings, ${c.roads} roads, ` +
    `${c.parks} parks, ${c.plazas} plazas, ${c.water} water -> ${path.relative(ROOT, file)}`);
}
for (const f of ['tools/ue5/build_greybox.py', 'tools/README-ue5-greybox.md']) {
  fs.copyFileSync(path.join(ROOT, f), path.join(outDir, path.basename(f)));
}
console.log(`[ue5] run ${path.relative(ROOT, outDir)}/build_greybox.py inside the UE5 editor on a .greybox.json (see README-ue5-greybox.md)`);
