# UE5 greybox export (Grand-Place & Cinquantenaire)

Exports the baked Brussels geodata as **Unreal Engine 5 greybox scenes**: one JSON document per
area plus an editor Python script that builds the level from cubes. Built for evaluating a
Brussels arena level (e.g. for Project Tournament) without touching the game runtime.

## Areas

| Area id | Anchor (js/geo-frame.js) | Half-size | Covers |
|---|---|---|---|
| `grandPlace` | Grand-Place (world origin) | 180 m | the square, Bourse, St Nicholas, the approaching streets |
| `cinquantenaire` | Parc du Cinquantenaire | 350 m | the park, the arcades, the esplanade and surrounding blocks |

Both are 1:1 scale from OpenStreetMap. Each area is centred on the UE origin, with a
`PlayerStart` at the anchor ("starting from the Grand-Place").

## Export

```bash
# once, if data/brussels-build/ does not exist yet (downloads nothing itself; needs the PBF):
node --max-old-space-size=6144 tools/build-brussels-geodata.mjs

node tools/export-ue5-greybox.mjs                     # both areas -> dist/ue5/
node tools/export-ue5-greybox.mjs --area grandPlace   # one area
node tools/export-ue5-greybox.mjs --out /tmp/ue5      # custom output dir
```

Output (generated, `dist/` is gitignored):

- `<area>.greybox.json` — the scene document (`bxl-ue5-greybox` v1): buildings (oriented box +
  exact footprint ring), roads (clipped centrelines + width), parks/plazas/water (box + ring),
  player start, counts, attribution.
- `build_greybox.py` — the editor builder (copy of `tools/ue5/build_greybox.py`).
- `README-ue5-greybox.md` — this file.

## Build the level in UE5

1. Create a blank UE5 project (or open the target game's editor project once its map SDK is
   available) and a new empty level.
2. Run the builder on a scene file, either from the editor's Python console:
   ```python
   import sys; sys.argv = ["build_greybox.py", "C:/bxl/dist/ue5/grandPlace.greybox.json"]
   exec(open("C:/bxl/dist/ue5/build_greybox.py").read())
   ```
   or from the command line:
   ```bash
   UnrealEditor-Cmd.exe YourProject.uproject -ExecCmds="py C:/bxl/dist/ue5/build_greybox.py C:/bxl/dist/ue5/grandPlace.greybox.json"
   ```
   (Alternatively set `JSON_PATH` at the top of the script and run it with no argument.)
3. If the boxes are uniformly too large/small, adjust `CUBE_SIZE_CM` in the script to the edge
   length of `/Engine/BasicShapes/Cube` in your build and re-run on a fresh level.
4. Save the level. Actors are labelled `bxl_building_<kind>_<name>`, `bxl_road_<kind>`,
   `bxl_parks_/plazas_/water_<kind>` so they can be selected in bulk for material assignment.

The script uses only editor-side APIs (spawning `StaticMeshActor`s of the engine cube, scaled and
rotated); it imports no mesh assets. Tunnels are skipped by default (`INCLUDE_TUNNELS`).

## Coordinates

- Source: bxl-loop world frame — x east, z south, y up, **metres**, origin Grand-Place
  (`js/geo-frame.js`).
- Scene: Unreal — **X east, Y north, Z up, centimetres**, area centred on the origin.
  `scene.area.centerWorld` gives the anchor in the world frame for georeferencing.
- Yaws are Unreal rotator degrees (positive turns +X toward +Y). Building boxes are the
  minimum-area rectangle of each footprint; the exact footprint rings are included in the JSON
  (UE cm) for generating true meshes later.

## Next steps towards a playable arena

- Replace cube boxes with extruded meshes from the `footprint`/`ring` polygons (editor script or
  offline glTF/FBX generation).
- Gameplay layout: spawn points, cover, vertical routes, pickup placement — the 1:1 data is a
  greybox, not an arena design.
- For Project Tournament specifically: wait for / request Trygentic's community-map SDK
  (roadmap: "WebAssembly modding … community-built maps") and port the finished level.

Map data © OpenStreetMap contributors (ODbL) — keep the attribution with any derived level.
