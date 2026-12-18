"""Shared modelling primitives for campus assets. Coordinates follow the game in metres."""
import bpy
from mathutils import Vector


def finish(out, name):
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    assert all(min(o.dimensions) > 0 for o in scene.objects)
    assert bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+".blend")), compress=True) == {"FINISHED"}
    assert bpy.ops.export_scene.gltf(filepath=str(out/(name+".glb")), export_format='GLB',
                                     export_yup=True, export_cameras=False, export_lights=False) == {"FINISHED"}
    print("Blender", bpy.app.version_string, len(scene.objects), "modules",
          sum(len(o.data.loop_triangles) for o in scene.objects), "triangles")


def xyz(x, y, z):
    return Vector((x, -z, y))


class Module:
    # Use metres and the same axes as the walkable model. Blender's up axis is +Z.
    def __init__(self, name):
        self.name = name
        self.vertices, self.faces, self.keys = [], [], []
        self.mesh = None

    def prism(self, points, vector, key):
        n, a = len(points), len(self.vertices)
        if (points[1]-points[0]).cross(points[2]-points[0]).dot(vector) < 0:
            points.reverse()
        self.vertices.extend(points)
        self.vertices.extend(p + vector for p in points)
        self.faces += [tuple(reversed(range(a, a+n))), tuple(range(a+n, a+n+n))]
        for i in range(n):
            u, v = a+i, a+(i+1) % n
            self.faces.append((u, v, v+n, u+n))
        self.keys.extend([key]*(n+2))

    def box(self, x, y, z, w, h, d, key):
        assert min(w, h, d) > 0
        self.prism([xyz(x+i*w/2, y-h/2, z+j*d/2)
                    for i, j in [(-1,-1), (1,-1), (1,1), (-1,1)]], xyz(0, h, 0), key)

    def beam(self, a, b, width, depth, key):
        u, v = xyz(*a), xyz(*b)
        axis = v-u
        side = axis.cross(Vector((0,0,1)))
        if side.length < .0001:
            side = Vector((1,0,0))
        side = side.normalized()
        up = axis.normalized().cross(side)
        self.prism([u+side*(width*i/2)+up*(depth*j/2)
                    for i, j in [(-1,-1), (1,-1), (1,1), (-1,1)]], axis, key)

    def place(self, x=0, y=0, z=0, yaw=0):
        if self.mesh is None:
            mesh = self.mesh = bpy.data.meshes.new(self.name)
            mesh.from_pydata(self.vertices, [], self.faces)
            assert not mesh.validate(), self.name
            mesh.update()
            slots = list(dict.fromkeys(self.keys))
            for key in slots:
                mesh.materials.append(bpy.data.materials[key])
            uv = mesh.uv_layers.new()
            for face, key in zip(mesh.polygons, self.keys):
                face.material_index = slots.index(key)
                scale = {"clay": 2.1, "facade": 2.42, "tile": 2.47, "roof": 3.1,
                         "desk": .71, "slats": 1.9, "limestone": 1.76, "granite": 1.3,
                         "canvas": .19, "denim": .19}.get(key, 2)
                axis = max(range(3), key=lambda i: abs(face.normal[i]))
                for li in face.loop_indices:
                    a, b, c = mesh.vertices[mesh.loops[li].vertex_index].co
                    uv.data[li].uv = ((a if axis else b)/scale, (b if axis == 2 else c)/scale)
        obj = bpy.data.objects.new(self.name, self.mesh)
        obj.location = xyz(x, y, z)
        obj.rotation_euler.z = yaw
        bpy.context.scene.collection.objects.link(obj)
        return obj
