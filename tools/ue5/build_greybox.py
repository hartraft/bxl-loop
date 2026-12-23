# tools/ue5/build_greybox.py — builds a bxl-loop greybox scene (bxl-ue5-greybox v1 JSON) in the
# current UE5 editor level: buildings as oriented cubes, road segments as flat strips, parks /
# plazas / water as flat slabs, plus a PlayerStart at the area anchor.
# Usage: see tools/README-ue5-greybox.md. Runs inside the editor's Python (console or -ExecCmds),
# not with an external python. Tested API surface is UE5 editor scripting; version differences are
# handled with the fallbacks below.
import json
import math
import sys

import unreal

# Edge length of /Engine/BasicShapes/Cube in cm. If the boxes come out too large or too small,
# measure the cube in your engine build and adjust this constant (actor scales derive from it).
CUBE_SIZE_CM = 100.0
ROAD_THICKNESS_CM = 2.0
INCLUDE_TUNNELS = False
# Used when the script is run without a command-line argument, e.g. from the Python console:
JSON_PATH = r""  # r"C:/bxl/dist/ue5/grandPlace.greybox.json"


def load_cube_mesh():
    path = "/Engine/BasicShapes/Cube.Cube"
    loaders = [
        lambda: unreal.load_object(path),
        lambda: unreal.load_asset(path),
        lambda: unreal.EditorAssetLibrary.load_asset(path),
    ]
    for loader in loaders:
        try:
            mesh = loader()
        except Exception:
            continue
        if mesh:
            return mesh
    raise RuntimeError("could not load /Engine/BasicShapes/Cube on this UE5 version")


def static_mesh_component(actor):
    try:
        return actor.get_component_by_class(unreal.StaticMeshComponent)
    except Exception:
        return actor.get_editor_property("static_mesh_component")


def spawn_box(mesh, label, position, yaw_deg, extents):
    actor = unreal.EditorLevelLibrary.spawn_actor_from_class(
        unreal.StaticMeshActor,
        unreal.Vector(float(position[0]), float(position[1]), float(position[2])),
        unreal.Rotator(0.0, float(yaw_deg), 0.0),
    )
    actor.set_actor_label(label)
    static_mesh_component(actor).set_static_mesh(mesh)
    actor.set_actor_scale3d(unreal.Vector(
        float(extents[0]) / CUBE_SIZE_CM,
        float(extents[1]) / CUBE_SIZE_CM,
        max(float(extents[2]), 1.0) / CUBE_SIZE_CM,
    ))
    return actor


def build_scene(scene, mesh):
    counts = {"buildings": 0, "roadSegments": 0, "areas": 0}
    for i, b in enumerate(scene.get("buildings", [])):
        box = b["box"]
        spawn_box(mesh, "bxl_building_{}_{}".format(b.get("kind", "other"), b.get("name") or i),
                  box["position"], box["yaw"], box["extents"])
        counts["buildings"] += 1
    for r in scene.get("roads", []):
        if r.get("tunnel") and not INCLUDE_TUNNELS:
            continue
        width = max(float(r.get("width", 600)), 100.0)
        for line in r.get("lines", []):
            for a, b in zip(line, line[1:]):
                dx, dy = b[0] - a[0], b[1] - a[1]
                length = math.hypot(dx, dy)
                if length < 1.0:
                    continue
                mid = [(a[0] + b[0]) / 2.0, (a[1] + b[1]) / 2.0, ROAD_THICKNESS_CM / 2.0]
                spawn_box(mesh, "bxl_road_{}".format(r.get("kind", "road")), mid,
                          math.degrees(math.atan2(dy, dx)), [length, width, ROAD_THICKNESS_CM])
                counts["roadSegments"] += 1
    for key in ("parks", "plazas", "water"):
        for p in scene.get(key, []):
            box = p["box"]
            spawn_box(mesh, "bxl_{}_{}".format(key, p.get("kind", "")),
                      box["position"], box["yaw"], box["extents"])
            counts["areas"] += 1
    start = scene.get("playerStart")
    if start:
        unreal.EditorLevelLibrary.spawn_actor_from_class(
            unreal.PlayerStart,
            unreal.Vector(*[float(v) for v in start["position"]]),
            unreal.Rotator(0.0, float(start.get("yaw", 0.0)), 0.0),
        )
    return counts


def main(json_path):
    with open(json_path, "r", encoding="utf-8") as f:
        scene = json.load(f)
    if scene.get("format") != "bxl-ue5-greybox":
        raise RuntimeError("not a bxl-ue5-greybox scene: " + json_path)
    counts = build_scene(scene, load_cube_mesh())
    unreal.log("[bxl] {}: {}".format(scene.get("area", {}).get("name", json_path), counts))


if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else JSON_PATH
    if not path:
        raise RuntimeError("pass a .greybox.json path (argv, or JSON_PATH at the top of this script)")
    main(path)
