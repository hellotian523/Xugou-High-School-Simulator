"""Jinhe school. Run with bpy 5.3.1 in a fresh process, passing an empty output directory."""
import math
import sys
from pathlib import Path
import bpy
from modules import Module, xyz, finish

out = Path(sys.argv[-1]).resolve()
out.mkdir(parents=True, exist_ok=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Jinhe | Xugou"
scene.unit_settings.system = 'METRIC'
assert scene.unit_settings.scale_length == 1
storey = 3.72
top = storey * 4
for key, hexcode in {
    "clay": 0x98483f, "facade": 0xece8df, "spine": 0xccc8bd, "trim": 0xe2e7e6,
    "joint": 0x4b5b65, "granite": 0x666564, "steel": 0x99a3a6, "skylight": 0xb9d2d7,
    "blue": 0x387f96, "plaster": 0xeeeae0, "tile": 0xc2bbae, "roof": 0x717371,
    "paving": 0xb2aca2, "porch": 0xa5a29e, "doorGlass": 0x7390a2,
    "window": 0x446579, "lite": 0xaed9df, "handrail": 0x2c3035, "black": 0x373b3f
}.items():
    mat = bpy.data.materials.new(key)
    mat.diffuse_color = [((hexcode >> shift & 255)/255)**2.2 for shift in (16, 8, 0)] + [1]
    mat.roughness = .24 if key in ("window", "skylight", "lite") else .67
    mat.metallic = .62 if key in ("steel", "joint") else .04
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
    n = 2 if center else 3
    aperture = 2.89 if center else width/3*.65625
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
        sash(module, x, sill, aperture, head-sill, 3 if center else 2,
             "lite" if open_glass else "window")
    box(0, .106, .09, width-.063, .212, .18, "spine")
    box(0, .216, .116, width-.084, .042, .209, "trim")
    box(0, .022, .189, width-.109, .038, .031, "joint")
    return module


# Three recessed windows per teaching bay, four tiers, light central bay above a recessed door.
front = bay("South classroom", 9.6, True)
middle = bay("South landing", 9.6, True, True)
closed = bay("Classroom bay", 9.6)
east = bay("End bay", 7.2)
east_window = Module("East three-light bay")
east_window.box(0, .458, -.145, 4.32, .916, .29, "clay")
east_window.box(0, 3.363, -.145, 4.32, .714, .29, "clay")
for s in (-1, 1):
    east_window.box(s*1.854, 1.961, -.145, .612, 2.09, .29, "clay")
sash(east_window, 0, .916, 3.096, 2.09, 3, "window")
east_window.box(0, .061, .079, 4.172, .122, .158, "facade")
end = Module("Blind end")
end.box(0, top/2, -.145, 9.31, top, .29, "clay")
end.box(0, .245, .023, 9.31, .49, .046, "granite")
pier = Module("Vertical fins")
pier.box(0, top/2, .174, .334, top+.023, .348, "spine")
pier.box(-.129, top/2, .357, .059, top-.018, .026, "trim")
pier.box(.117, top/2, .351, .092, top-.035, .014, "joint")
grille = Module("Ground floor grille")
for u in range(-7, 8):
    grille.box(.141*u, 2, .034, .023, 2.094, .031, "trim")
for h in (.963, 1.696, 2.392, 3.04):
    grille.box(0, h, .032, 2.164, .037, .053, "trim")
for row in range(4):
    for i in range(-3, 4):
        closed.place(i*9.6, row*storey, -20.4, math.pi)
        if i:
            (front if abs(i) == 1 else closed).place(i*9.6, row*storey, 20.4)
            if row == 0:
                for k in (-1, 0, 1):
                    grille.place(i*9.6+k*3.2, 0, 20.4)
        elif row:
            middle.place(0, row*storey, 20.875)
    for i in range(-1, 2):
        east.place(-33.6, row*storey, i*7.2, -math.pi/2)
    if row:
        for i in range(-2, 3):
            east_window.place(33.6, row*storey, i*4.32, math.pi/2)
for sign in (-1, 1):
    for i in (-1, 1):
        end.place(sign*33.6, 0, i*15.455, sign*math.pi/2)
    for j in range(8):
        pier.place(9.6*(j-3.5), 0, sign*20.4, 0 if sign > 0 else math.pi)
for j in range(4):
    pier.place(-33.6, 0, (j-1.5)*7.2, -math.pi/2)

east_portal = Module("East entrance")
box = east_portal.box
for j in range(6):
    box(33.756, 2.5*storey, (j-2.5)*4.32, .312, 3*storey+.036, .26, "facade")
for d in (-1, 1):
    box(33.55, 1.86, d*8.15, .5, 3.72, 5.3, "clay")
    box(34.26, top/2, d*15.476, 1.362, top+.012, 9.36, "clay")
    box(34.29, top+.508, d*15.476, 1.476, 1.07, 9.428, "facade")
    box(34.61, .185, d*15.476, .752, .37, 9.378, "granite")
    box(33.72, 1.868, d*5.601, .884, 3.748, .356, "clay")
    for i in range(1, 6):
        u = 1.1*i*d
        box(33.52, 1.574, u, .133, 3.14, .07, "steel")
        if i > 1:
            box(33.49, 1.234, u-.55*d, .035, 2.466, 1.084, "lite")
        if i in (2, 4):
            for t in (-.096, .096):
                box(33.697, 1.194, u+t, .066, .708, .044, "steel")
                for y in (.881, 1.504):
                    box(33.61, y, u+t, .181, .038, .038, "steel")
    box(32.984, 1.233, 1.075*d, 1.039, 2.455, .033, "lite")
    box(32.454, 1.231, 1.075*d, .063, 2.465, .082, "steel")
    box(32.621, 1.202, .989*d, .057, .692, .051, "steel")
    for h in (.916, 1.478):
        box(32.621, h, 1.032*d, .036, .04, .092, "steel")
    box(33.801, 1.56, 7.65*d, .281, 3.135, .328, "clay")
box(33.52, 2.805, 0, .026, .655, 11.0, "lite")
box(33.52, 2.455, 0, .138, .082, 11.15, "steel")
box(33.52, 2.836, 0, .142, .711, .066, "steel")
box(33.55, 3.416, 0, .509, .601, 11.12, "facade")
box(35.015, 3.43, 0, 3.769, .328, 21.822, "facade")
box(36.884, 3.454, 0, .143, .351, 21.952, "spine")
for i in range(-10, 11):
    box(36.963, 3.48, i*1.035, .018, .302, .015, "joint")
def approach(east):
    start, edge, run = (33.33, 36.84, .32) if east else (20.1, 23.74, .34)
    for i in range(4):
        outer = edge - i*run
        span = (14.64 - .48*i) if east else (10.976 - .492*i)
        middle, depth = (outer+start)/2, outer-start
        box(middle if east else 0, -.4725 + .135*i, 0 if east else middle,
            depth if east else span, .135, span if east else depth, "paving")

approach(True)
east_portal.place()

entrance = Module("South portico")
box = entrance.box
box(0, 3.435, 21.325, 10.46, .385, 3.07, "porch")
box(0, 3.657, 21.327, 10.55, .059, 3.149, "trim")
box(0, 3.088, 20.256, 9.6, .313, .288, "porch")
box(0, 2.945, 20.488, 4.59, .097, .164, "joint")
for sign in (-1, 1):
    box(sign*4.622, 1.612, 20.557, .37, 3.241, .856, "porch")
    box(sign*4.57, (top+storey)/2, 20.633, .296, top-storey+.032, .412, "spine")
    box(sign*3.866, 1.46575, 20.252, 1.14, 2.9315, .296, "porch")
    box(sign*2.373, 1.462, 20.204, 1.846, 2.918, .018, "doorGlass")
    for x in (1.449, 2.37, 3.292):
        box(sign*x, 1.462, 20.217, .056, 2.926, .094, "steel")
    for y in (.036, 2.105, 2.886):
        box(sign*2.362, y, 20.226, 1.838, .054, .126, "steel")
    for u in (2.276, 2.468):
        box(sign*u, 1.073, 20.348, .036, .719, .047, "trim")
        for h in (.776, 1.37):
            box(sign*u, h, 20.284, .026, .035, .113, "steel")
    # Open leaves extend into the lobby.
    box(sign*1.415, 1.211, 19.494, .032, 2.34, 1.366, "lite")
    for y in (.162, 1.11, 2.345):
        box(sign*1.415, y, 19.494, .099, .089, 1.387, "steel")
    box(sign*1.415, 1.207, 18.823, .092, 2.351, .062, "steel")
    box(sign*1.332, 1.1, 18.958, .086, .515, .044, "handrail")
approach(False)
entrance.place()

# Copings, rooflight well and paired headhouses.
roof = Module("Parapets")
box = roof.box
for d in (-1, 1):
    box(0, top+.483, d*20.445, 67.81, 1.236, .875, "facade")
    box(0, top+1.141, d*20.432, 67.92, .08, .974, "spine")
    box(0, top-.176, d*20.627, 67.83, .091, .517, "spine")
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
roof.place()


vault = Module("Cambered rooflight")
# A circular segment, 16.4 m chord, 3.3 m rise. Ribs are concentric with the glazing.
radius = (8.2**2+3.3**2)/6.6
half = math.asin(8.2/radius)
spring = top + 1.77
center = spring + 3.3 - radius
angles = [(i/12-1)*half for i in range(25)]


def arc(x, width, r0, r1, key):
    base = len(vault.vertices)
    for t in angles:
        foot = .046 if key == "joint" and t in (angles[0], angles[-1]) else 0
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
    # A band of roof-level windows underneath the barrel vault.
    for y,h in ((top+.248,.496), (spring-.12,.24)):
        vault.box(0, y, d*8.13, 32.79, h, .35, "facade")
        vault.box(d*16.258, y, 0, .23, h, 15.91, "facade")
    for i in range(-6, 7):
        vault.box(2.7*i, top+1.019, d*8.13, .276, 1.073, .329, "facade")
    for i in range(-2, 3):
        vault.box(d*16.258, top+1.019, 2.7*i, .287, 1.073, .296, "facade")
    vault.box(0, top+1.018, d*8.15, 32.44, 1.064, .019, "lite")
    vault.box(d*16.27, top+1.018, 0, .018, 1.064, 15.96, "lite")
    for a, b in zip(angles, angles[1:]):
        panel = [xyz(d*16.25, center+radius*math.cos(t), radius*math.sin(t)) for t in (a,b)]
        panel.extend(xyz(d*16.25, spring-.06, radius*math.sin(t)) for t in (b,a))
        vault.prism(panel, xyz(d*.05,0,0), "lite")
    for a in angles[1:-1]:
        h = center + radius*math.cos(a) - spring
        vault.box(d*16.263, spring+h/2, radius*math.sin(a), .091, h+.027, .032, "joint")
    for i in range(1, 5):
        h = spring + i*.69
        vault.box(d*16.261, h, 0, .097, .034, 2*math.sqrt(radius**2-(h-center)**2), "joint")
arc(0, 32.52, radius-.027, radius+.027, "skylight")
for i in range(-18, 19):
    x = i*.9
    arc(x, .078 if i % 6 == 0 else .042, radius-.065, radius+.044, "joint")
    if i % 6:
        continue
    arc(x, .072, radius-.494, radius-.421, "joint")
    joints = []
    for j, a in enumerate(angles):
        r = radius - (.018 if j % 2 else .458)
        joints.append((x, center+r*math.cos(a), r*math.sin(a)))
    for a, b in zip(joints, joints[1:]):
        vault.beam(a, b, .033, .035, "joint")
    for d in (-1, 1):
        vault.beam((x, spring-.202, d*8.07), (x, spring-.329, d*7.814), .081, .096, "joint")
for a in angles[1:-1]:
    vault.box(0, center+radius*math.cos(a), radius*math.sin(a), 32.61, .046, .043, "joint")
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
ground.box(0, -.335, 0, 67.23, .41, 40.786, "granite")
for d in (-1, 1):
    ground.box(34.24, -.27, d*15.47, 1.448, .54, 9.367, "granite")
ground.place()

guards = Module("Gallery balustrade")
for d in (-1, 1):
    for w, z, name in [(.116,.055,"facade"), (.07,1.061,"handrail"), (.043,.164,"handrail")]:
        guards.box(0, z, d*8.13, 32.29, w, w, name)
        guards.box(d*16.174, z, 0, w, w, 16.18, name)
    for i in range(-104,105):
        post = i % 8 == 0
        guards.box(i*.154, .556 if post else .604, d*8.13, .061 if post else .029,
                   1.013 if post else .894, .054 if post else .032, "handrail")
    for i in range(-52,53):
        post = i % 8 == 0
        guards.box(d*16.174, .556 if post else .604, i*.154, .054 if post else .032,
                   1.013 if post else .894, .061 if post else .029, "handrail")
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
    x = i*7.45
    for d in (-1, 1):
        steel.box(x+d*1.277, top+2.654, 20.28, .041, 3.058, .05, "joint")
        steel.beam((x+d*1.277, top+3.64, 20.267), (x+d*1.277, top, 17.997), .045, .049, "joint")
        steel.box(x, top+2.681+d*1.484, 20.252, 2.589, .052, .048, "joint")
steel.place()

finish(out, "jinhe-r19")
