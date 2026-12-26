"""Shared modelling primitives for campus assets. Coordinates follow the game in metres."""
import math
import bpy
import bmesh
from mathutils import Vector


def surface(key, color):
    mat = bpy.data.materials.new(key)
    mat.diffuse_color = [((color >> shift & 255)/255)**2.2 for shift in (16, 8, 0)] + [1]
    mat.metallic = {"steel": .76, "frame": .43, "enamel": .33, "glass": .54, "brass": .75}.get(key, 0)
    mat.roughness = {"steel": .27, "enamel": .28, "glass": .12, "frame": .42, "lacquer": .19, "brass": .26}.get(key, .62)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = mat.diffuse_color
    bsdf.inputs["Metallic"].default_value = mat.metallic
    bsdf.inputs["Roughness"].default_value = mat.roughness
    mat.use_backface_culling = key not in ("sage", "newLeaf", "deepLeaf", "scarlet", "coral")


def finish(out, name):
    scene = bpy.context.scene
    bpy.context.view_layer.update()
    assert all(min(o.dimensions) > 0 for o in scene.objects)
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type == 'FILE_BROWSER' and space.params:
                    # Blender saves the entire directory buffer, including bytes past the terminator.
                    space.params.directory = b'/' * len(space.params.directory)
                    space.params.directory = b'//'
    assert bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+".blend")), compress=True, relative_remap=False) == {"FINISHED"}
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

    def project_uv(self, mesh):
        uv = mesh.uv_layers.active or mesh.uv_layers.new()
        for face in mesh.polygons:
            key = mesh.materials[face.material_index].name
            scale = {"clay": 2.1, "facade": 2.42, "tile": 2.47, "roof": 3.1,
                     "desk": .71, "slats": 1.9, "limestone": 1.76, "granite": 1.3,
                     "canvas": .19, "denim": .19, "plush": .18, "slip": .18,
                     "velvet": .42, "valance": .42}.get(key, 2)
            axis = max(range(3), key=lambda i: abs(face.normal[i]))
            for li in face.loop_indices:
                a, b, c = mesh.vertices[mesh.loops[li].vertex_index].co
                uv.data[li].uv = ((a if axis else b)/scale, (b if axis == 2 else c)/scale)

    def place(self, x=0, y=0, z=0, yaw=0):
        if self.mesh is None:
            mesh = self.mesh = bpy.data.meshes.new(self.name)
            mesh.from_pydata(self.vertices, [], self.faces)
            assert not mesh.validate(), self.name
            mesh.update()
            slots = list(dict.fromkeys(self.keys))
            for key in slots:
                mesh.materials.append(bpy.data.materials[key])
            for face, key in zip(mesh.polygons, self.keys):
                face.material_index = slots.index(key)
            self.project_uv(mesh)
        obj = bpy.data.objects.new(self.name, self.mesh)
        obj.location = xyz(x, y, z)
        obj.rotation_euler.z = yaw
        bpy.context.scene.collection.objects.link(obj)
        return obj


class Part(Module):
    def lathe(self, x, y, z, profile, key, n=24, axis=(0, 1, 0)):
        # Closed turned profile with an arbitrary axis, for masonry courses, tubes and hubs.
        u = xyz(*axis).normalized()
        v = u.orthogonal().normalized()
        w = u.cross(v)
        centre = xyz(x, y, z)
        ring = [v*math.cos(i*math.tau/n) + w*math.sin(i*math.tau/n) for i in range(n)]
        start = len(self.vertices)
        self.faces.append(tuple(reversed(range(start, start+n))))
        self.keys.append(key)
        for j, (h, radius) in enumerate(profile):
            base = len(self.vertices)
            self.vertices.extend(centre + h*u + radius*r for r in ring)
            if j:
                for i in range(n):
                    a, b = base+i, base+(i+1) % n
                    self.faces.append((a-n, b-n, b, a))
                self.keys.extend([key]*n)
        self.faces.append(tuple(range(base, base+n)))
        self.keys.append(key)

    def tube(self, a, b, r, key, n=10):
        v = xyz(*b) - xyz(*a)
        self.lathe(*a, [(0, r), (v.length, r)], key, n, (v.x, v.z, -v.y))

    def board(self, x, y, z, width, depth, h, radius, key):
        outline = []
        for i, (a, b) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for j in range(4):
                angle = (i+j/3)*math.pi/2
                outline.append(xyz(x+a*(width/2-radius)+radius*math.cos(angle), y-h/2,
                                   z+b*(depth/2-radius)+radius*math.sin(angle)))
        self.prism(outline, xyz(0, h, 0), key)

    def place(self, *args, **kwargs):
        obj = super().place(*args, **kwargs)
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        if self.name in ("Desk", "Chair", "Bench", "DomeSeat"):
            seat = self.name == "DomeSeat"
            surfaces = ("canvas", "padding", "headrest") if seat else ("desk", "slats")
            edges = [e for e in bm.edges if e.calc_face_angle(0) > 1 and
                     obj.data.materials[e.link_faces[0].material_index].name in surfaces]
            bmesh.ops.bevel(bm, geom=edges, offset=.014 if seat else .0035,
                            segments=3 if seat else 2, affect='EDGES')
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
        for edge in bm.edges:
            edge.smooth = edge.calc_face_angle(math.pi) < .72
        for face in bm.faces:
            face.smooth = True
        bm.to_mesh(obj.data)
        bm.free()
        if self.name == "DomeSeat":
            # Upholstery bevels create new side faces on the seams of the fabric UVs.
            self.project_uv(obj.data)
        return obj


def glyph(font, char, key="enamel"):
    curve = bpy.data.curves.new("Brush", "FONT")
    curve.font, curve.body = font, char
    curve.resolution_u = 2
    curve.extrude = .06
    obj = bpy.data.objects.new("Brush", curve)
    bpy.context.scene.collection.objects.link(obj)
    deps = bpy.context.evaluated_depsgraph_get()
    source = bpy.data.meshes.new_from_object(obj.evaluated_get(deps))
    bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.curves.remove(curve)
    bm = bmesh.new()
    bm.from_mesh(source)
    bpy.data.meshes.remove(source)
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.001)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.verts.index_update()
    part = Part("Glyph"+str(ord(char)))
    left, right = min(v.co.x for v in bm.verts), max(v.co.x for v in bm.verts)
    low, high = min(v.co.y for v in bm.verts), max(v.co.y for v in bm.verts)
    if char == "一":
        assert len(bm.verts) >= 8 and right-left > .3 and .025 < high-low < .3, char
    else:
        assert len(bm.verts) > 32 and min(right-left, high-low) > .3, char
    for v in bm.verts:
        x, y, z = v.co
        part.vertices.append(xyz((x-left)/(right-left)-.5, (y-low)/(high-low)-.5, z+.06))
    part.faces = [tuple(v.index for v in f.verts) for f in bm.faces]
    part.keys = [key]*len(bm.faces)
    bm.free()
    return part
