"""Check saved Blender meshes, then import the GLBs in empty scenes."""
from pathlib import Path
import sys
import bpy

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent/".agents/skills/blender-asset-qa/scripts"))
import qa_check

for source in ([Path(p) for p in sys.argv[1:]] or sorted(here.glob("*.blend"))):
    print(source)
    assert bpy.ops.wm.open_mainfile(filepath=str(source.resolve()), load_ui=False) == {"FINISHED"}
    meshes = [o.name for o in bpy.context.scene.objects if o.type == 'MESH']
    check = qa_check.run(objects=meshes, profile="game")
    for key in ("errors", "warnings", "skipped"):
        print(key, len(check[key]), check[key][:2])
    assert meshes and check["ok"] and check["pass"] and not check["skipped"], check["errors"]
    count = sum(item["tris"] for item in check["objects"].values())
    assert bpy.context.scene.unit_settings.scale_length == 1
    colors = {m.name: tuple(m.diffuse_color) for m in bpy.data.materials} if source.stem in ("campus", "arts", "fixtures", "astronomy", "living") else {}
    bpy.ops.wm.read_factory_settings(use_empty=True)
    assert bpy.ops.import_scene.gltf(filepath=str(source.resolve().with_suffix(".glb"))) == {"FINISHED"}
    geometry = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    assert len(meshes) == len(geometry)
    assert count == sum(len(o.data.polygons) for o in geometry)
    assert all(o.data.uv_layers.active is not None for o in geometry)
    for key, expected in colors.items():
        shader = bpy.data.materials[key].node_tree.nodes.get("Principled BSDF")
        actual = shader.inputs["Base Color"].default_value
        assert max(abs(a-b) for a, b in zip(actual, expected)) < .001, (key, tuple(actual), expected)
    print("PASS", len(geometry), "mesh placements,", count, "triangles")
