"""Jinhe school. Run with bpy 5.3.1 in a fresh process, passing an empty output directory."""
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector

out = Path(sys.argv[-1]).resolve()
out.mkdir(parents=True, exist_ok=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Jinhe | Xugou"
scene.unit_settings.system = 'METRIC'
assert scene.unit_settings.scale_length == 1
storey = 3.72
top = storey * 4
materials = {}
for key, hexcode in {
    "clay": 0xb04d44, "facade": 0xece8df, "spine": 0x7b929a, "trim": 0xe2e7e6,
    "joint": 0x4b5b65, "granite": 0x666564, "steel": 0x99a3a6, "skylight": 0xb9d2d7,
    "blue": 0x387f96, "plaster": 0xeeeae0, "tile": 0xc2bbae, "roof": 0x717371,
    "window": 0x446579, "lite": 0xaed9df, "handrail": 0x71422f, "black": 0x373b3f
}.items():
    mat = bpy.data.materials.new(key)
    mat.diffuse_color = [((hexcode >> shift & 255)/255)**2.2 for shift in (16, 8, 0)] + [1]
    mat.roughness = .24 if key in ("window", "skylight", "lite") else .67
    mat.metallic = .62 if key in ("steel", "joint") else .04
    materials[key] = mat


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
                mesh.materials.append(materials[key])
            uv = mesh.uv_layers.new()
            for face, key in zip(mesh.polygons, self.keys):
                face.material_index = slots.index(key)
                scale = {"clay": 2.1, "facade": 2.42, "tile": 2.47, "roof": 3.1}.get(key, 2)
                axis = max(range(3), key=lambda i: abs(face.normal[i]))
                for li in face.loop_indices:
                    a, b, c = mesh.vertices[mesh.loops[li].vertex_index].co
                    uv.data[li].uv = ((a if axis else b)/scale, (b if axis == 2 else c)/scale)
        obj = bpy.data.objects.new(self.name, self.mesh)
        obj.location = xyz(x, y, z)
        obj.rotation_euler.z = yaw
        scene.collection.objects.link(obj)


def sash(unit, x, bottom, width, height, columns, glass):
    box = unit.box
    box(x, bottom+height/2, -.16, width-.012, height-.022, .024, glass)
    for i in range(columns+1):
        box(x+width*(i/columns-.5), bottom+height/2, -.152, .062, height-.016, .148, "trim")
    for y in (bottom+.026, bottom+height-.026, bottom+height*.705):
        box(x, y, -.144, width+.05, .062, .15, "trim")
    box(x, bottom-.031, -.122, width+.19, .076, .425, "facade")


def bay(name, width, open_glass=False, center=False):
    module = Module(name)
    box = module.box
    n = 1 if center else 3
    aperture = width-1.36 if center else width/3*.65625
    sill = .93
    head = 3.07
    finish = "facade" if center else "clay"
    box(0, sill/2, -.145, width, sill, .29, finish)
    box(0, (storey+head)/2, -.145, width, storey-head, .29, finish)
    gap = width/n-aperture
    for i in range(n+1):
        side = 1 if i == 0 else -1 if i == n else 0
        box((i/n-.5)*width+side*gap/4, (sill+head)/2, -.145,
            gap/2 if side else gap, head-sill, .29, finish)
    for i in range(n):
        x = ((i+.5)/n-.5)*width
        sash(module, x, sill, aperture, head-sill, 9 if center else 2,
             "lite" if open_glass else "window")
    box(0, .086, .129, width-.063, .172, .258, "spine")
    box(0, .176, .155, width-.084, .032, .286, "trim")
    box(0, .022, .264, width-.109, .038, .038, "joint")
    return module


# Three recessed windows per teaching bay, four tiers, light central bay above a recessed door.
front = bay("South classroom", 9.6, True)
middle = bay("South landing", 9.6, True, True)
closed = bay("Classroom bay", 9.6)
east = bay("End bay", 7.2)
end = Module("Blind end")
end.box(0, top/2, -.145, 9.31, top, .29, "clay")
end.box(0, .245, .023, 9.31, .49, .046, "granite")
pier = Module("Vertical fins")
pier.box(0, top/2, .244, .412, top+.023, .488, "spine")
pier.box(-.169, top/2, .497, .059, top-.018, .026, "trim")
pier.box(.156, top/2, .491, .092, top-.035, .014, "joint")
for row in range(4):
    for i in range(-3, 4):
        closed.place(i*9.6, row*storey, -20.4, math.pi)
        if i:
            (front if abs(i) == 1 else closed).place(i*9.6, row*storey, 20.4)
        elif row:
            middle.place(0, row*storey, 20.875)
    for sign in (-1, 1):
        for i in range(-1, 2):
            east.place(sign*33.6, row*storey, i*7.2, sign*math.pi/2)
for sign in (-1, 1):
    for i in (-1, 1):
        end.place(sign*33.6, 0, i*15.455, sign*math.pi/2)
    for j in range(8):
        pier.place(9.6*(j-3.5), 0, sign*20.4, 0 if sign > 0 else math.pi)
    for j in range(4):
        pier.place(sign*33.6, 0, (j-1.5)*7.2, sign*math.pi/2)

entrance = Module("South portico")
box = entrance.box
box(0, 3.465, 20.857, 10.44, .492, 2.334, "spine")
box(0, 3.188, 21.692, 10.52, .068, .724, "trim")
box(0, 3.104, 20.256, 9.6, .236, .288, "facade")
for sign in (-1, 1):
    box(sign*4.622, 1.612, 20.777, .37, 3.241, 1.298, "spine")
    box(sign*4.58, (top+storey)/2, 20.633, .296, top-storey+.032, .412, "spine")
    box(sign*3.866, 1.493, 20.252, 1.14, 2.986, .296, "facade")
    box(sign*2.373, 1.493, 20.204, 1.846, 2.953, .018, "lite")
    for x in (1.449, 2.37, 3.292):
        box(sign*x, 1.493, 20.217, .075, 3.002, .121, "steel")
    for y in (.16, 1.135):
        box(sign*2.362, y, 20.226, 1.838, .087, .124, "steel")
    # Open leaves extend into the lobby.
    box(sign*1.415, 1.211, 19.494, .032, 2.34, 1.366, "lite")
    for y in (.162, 1.11, 2.345):
        box(sign*1.415, y, 19.494, .099, .089, 1.387, "steel")
    box(sign*1.415, 1.207, 18.823, .092, 2.351, .062, "steel")
    box(sign*1.332, 1.1, 18.958, .086, .515, .044, "handrail")
box(0, 2.675, 20.199, 2.894, .622, .025, "lite")
box(0, 2.392, 20.244, 6.65, .087, .133, "steel")
box(0, -.068, 21.13, 9.65, .136, 1.944, "granite")
box(0, -.109, 22.278, 9.78, .07, .352, "granite")
entrance.place()

# Copings, rooflight well, paired headhouses and the east rain canopy.
roof = Module("Parapets")
box = roof.box
for d in (-1, 1):
    box(0, top+.551, d*20.416, 67.81, 1.102, .667, "facade")
    box(0, top+1.141, d*20.432, 67.92, .078, .755, "spine")
    box(d*33.496, top+.551, 0, .72, 1.102, 40.165, "facade")
    box(d*33.496, top+1.141, 0, .81, .078, 40.109, "spine")
    box(0, top-.101, d*14.09, 66.626, .238, 12.18, "roof")
    roof.keys[-6] = "plaster"
    box(d*24.76, top-.101, 0, 17.12, .238, 16, "roof")
    roof.keys[-6] = "plaster"
    for side in (-1, 1):
        box(d*28.67, top+1.15, side*9.124, 7.66, 2.30, 3.52, "clay")
        box(d*28.67, top+2.4, side*9.124, 7.95, .2, 3.86, "facade")
        box(d*28.67, top+2.532, side*9.124, 7.56, .064, 3.467, "roof")
        box(d*32.514, top+1.13, side*9.124, .028, .979, 1.261, "window")
        for i in range(6):
            box(d*32.566, top+.78+.143*i, side*9.124, .084, .048, 1.236, "steel")
box(34.806, 3.854, 0, 2.947, .17, 15.83, "blue")
for i in range(-3, 4):
    roof.beam((33.595, 4.93, i*2.4), (35.98, 3.891, i*2.4), .046, .046, "steel")
roof.place()


vault = Module("Cambered rooflight")
# A circular segment, 16.4 m chord, 3.3 m rise. Ribs are concentric with the glazing.
radius = (8.2**2+3.3**2)/6.6
half = math.asin(8.2/radius)
center = top + .61 + 3.3 - radius
angles = [(i/12-1)*half for i in range(25)]


def arc(x, width, r0, r1, key):
    base = len(vault.vertices)
    for t in angles:
        foot = .085 if key=="trim" and t in (angles[0],angles[-1]) else 0
        vault.vertices.extend(xyz(x+d*width/2, center+r*math.cos(t)-foot, r*math.sin(t))
                              for d, r in ((-1,r0), (1,r0), (1,r1), (-1,r1)))
    vault.faces.append(tuple(range(base+3, base-1, -1)))
    for i in range(len(angles)-1):
        start = base+4*i
        for j in range(4):
            u, v = start+j, start+(j+1)%4
            vault.faces.append((u,v,v+4,u+4))
    end = base+4*(len(angles)-1)
    vault.faces.append(tuple(range(end,end+4)))
    vault.keys.extend([key]*(4*(len(angles)-1)+2))


for d in (-1, 1):
    vault.box(0, top+.31, d*8.13, 32.79, .62, .27, "facade")
    vault.box(d*16.258, top+.31, 0, .23, .62, 15.99, "facade")
    for a, b in zip(angles, angles[1:]):
        panel = [xyz(d*16.25, center+radius*math.cos(t), radius*math.sin(t)) for t in (a,b)]
        panel.extend(xyz(d*16.25, top+.55, radius*math.sin(t)) for t in (b,a))
        vault.prism(panel, xyz(d*.05,0,0), "lite")
arc(0, 32.52, radius-.027, radius+.027, "skylight")
for i in range(-9, 10):
    x = i*1.8
    arc(x, .132 if i % 3 == 0 else .069, radius-(.244 if i % 3 == 0 else .091), radius+.064, "trim")
    if i % 3:
        continue
    vault.box(x, top+.464, 0, .094, .13, 16.3, "steel")
    for a in angles[3:-2:3]:
        h = center + (radius-.09)*math.cos(a)-(top+.464)
        vault.box(x, top+.464+h/2, (radius-.17)*math.sin(a), .033, h, .037, "steel")
for a in angles[2:-1:2]:
    vault.box(0, center+radius*math.cos(a), radius*math.sin(a), 32.61, .093, .098, "steel")
vault.place()

# Stacked ring slabs. The east end is cut for a double-flight stair.
floors = Module("Ring slab")
for d in (-1, 1):
    floors.box(0, -.121, d*14.055, 66.66, .242, 12.11, "tile")
    floors.box(24.765, -.105, d*5.02, 17.13, .21, 5.96, "tile")
    floors.box(0, -.296, d*8.14, 32.4, .172, .298, "plaster")
    floors.box(d*16.342, -.296, 0, .284, .172, 16, "plaster")
floors.box(-24.765, -.105, 0, 17.13, .21, 16, "tile")
floors.box(18.1, -.105, 0, 3.8, .21, 4.08, "tile")
floors.box(29.265, -.105, 0, 8.13, .21, 4.08, "tile")
ground = Module("Terrazzo floor")
ground.box(0, -.065, 0, 66.68, .13, 40.4, "tile")
ground.place()

guards = Module("Gallery balustrade")
for d in (-1, 1):
    for w, z, name in [(.127,.096,"plaster"), (.063,1.045,"handrail"), (.034,.853,"steel")]:
        guards.box(0, z, d*8.13, 32.29, w, w, name)
        guards.box(d*16.174, z, 0, w, w, 16.18, name)
    for i in range(-15,16):
        guards.box(i*1.054, .515, d*8.13, .046, 1.03, .057, "spine")
    for i in range(-7,8):
        guards.box(d*16.174, .514, i*1.064, .057, 1.028, .046, "spine")
    guards.box(0, .482, d*8.13, 32.32, .711, .023, "lite")
    guards.box(d*16.174, .482, 0, .02, .709, 16.172, "lite")
for level in range(1,4):
    floors.place(y=level*storey)
    guards.place(y=level*storey)

columns = Module("Gallery columns")
for d in (-1,1):
    for i in range(-2,3):
        if d > 0 and i == 0:
            columns.box(0, (top+storey)/2, 8.364, .405, top-storey, .42, "plaster")
            columns.box(0, storey-.512, 8.407, 15.721, .619, .537, "plaster")
            continue
        columns.box(i*7.86, top/2, d*8.364, .405, top, .42, "plaster")
        columns.box(i*7.86, .181, d*8.364, .459, .35, .479, "granite")
    for z in (-5.53, 0, 5.53):
        columns.box(d*16.51, top/2, z, .424, top, .395, "plaster")
columns.place()

stair = Module("Return stair")
rise = storey/22
for d in (-1, 1):
    for i in range(11):
        x = 20 + .30*(i+.5)
        h = storey/2 + d*(i-10.5)*rise
        stair.box(x, h-.121, d*1.02, .30, .242, 1.926, "tile")
        stair.box(x-.115*d, h+.004, d*1.02, .029, .008, 1.863, "granite")
    stair.beam((19.964, storey/2-d*storey/2-.176, d*1.02),
               (23.366, storey/2-.176, d*1.02), 1.902, .216, "plaster")
    for r in (.164, 1.864):
        stair.beam((20, storey/2-d*storey/2+.976, d*r),
                   (23.3, storey/2+.976, d*r), .07, .074, "handrail")
        for i in (0, 3, 7, 10):
            x = 20 + .30*(i+.5)
            h = storey/2 + d*(i-10.5)*rise
            stair.box(x, h+.473, d*r, .044, .98, .041, "steel")
        stair.beam((20, storey/2-d*storey/2+.454, d*r),
                   (23.3, storey/2+.454, d*r), .031, .029, "steel")
stair.box(24.25, storey/2-.121, 0, 1.9, .242, 4.08, "tile")
stair.box(23.30, storey/2+.976, 0, .085, .078, .336, "handrail")
for level in range(3):
    stair.place(y=level*storey)

steel = Module("Letter supports")
for i in (-3,-1,1,3):
    x = i*5.46
    for d in (-1, 1):
        steel.box(x+d*1.277, top+2.654, 20.28, .041, 3.058, .05, "joint")
        steel.beam((x+d*1.277, top+3.64, 20.267), (x+d*1.277, top, 17.997), .045, .049, "joint")
        steel.box(x, top+2.681+d*1.484, 20.252, 2.589, .052, .048, "joint")
steel.place()

bpy.context.view_layer.update()
assert all(min(o.dimensions) > 0 for o in scene.objects)
assert bpy.ops.wm.save_as_mainfile(filepath=str(out/"jinhe.blend"), compress=True) == {"FINISHED"}
assert bpy.ops.export_scene.gltf(filepath=str(out/"jinhe.glb"), export_format='GLB',
                                 export_yup=True, export_cameras=False, export_lights=False) == {"FINISHED"}
print("Blender", bpy.app.version_string, len(scene.objects), "modules",
      sum(len(o.data.polygons)*2 for o in scene.objects), "triangles")
