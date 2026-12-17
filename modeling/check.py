"""Reopen the saved school and compare the exported, independently imported shell."""
from pathlib import Path
import sys
import bpy

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[1]/".agents/skills/blender-asset-qa/scripts"))
import qa_check

assert bpy.ops.wm.open_mainfile(filepath=str(here/"jinhe.blend"), load_ui=False) == {"FINISHED"}
meshes = [o.name for o in bpy.context.scene.objects if o.type == 'MESH']
check = qa_check.run(objects=meshes, profile="game")
for key in ("errors", "warnings", "skipped"):
    print(key, len(check[key]), check[key][:2])
assert check["ok"] and check["pass"] and not check["skipped"], check["errors"]
count = sum(item["tris"] for item in check["objects"].values())
assert bpy.context.scene.unit_settings.scale_length == 1
bpy.ops.wm.read_factory_settings(use_empty=True)
assert bpy.ops.import_scene.gltf(filepath=str(here/"jinhe.glb")) == {"FINISHED"}
geometry = [o for o in bpy.context.scene.objects if o.type == 'MESH']
assert len(meshes) == len(geometry)
assert count == sum(len(o.data.polygons) for o in geometry)
assert all(o.data.uv_layers.active is not None for o in geometry)
print("PASS", len(geometry), "mesh placements,", count, "triangles")
