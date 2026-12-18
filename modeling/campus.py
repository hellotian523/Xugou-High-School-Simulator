"""Build the south entrance and shared furniture with Blender 5.3.1, in metres."""
import math
import random
import sys
from pathlib import Path
import bpy
import bmesh
from modules import Module, xyz, finish

font_file = Path(sys.argv[1]).resolve(strict=True)
out = Path(sys.argv[2]).resolve()
out.mkdir(parents=True, exist_ok=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Xugou | South entrance and furnishings"
scene.unit_settings.system = 'METRIC'

for key, color in {
    "limestone": 0xe2d9cc, "granite": 0x716c65, "seam": 0xa29688, "coping": 0xf6f0df,
    "glass": 0x577080, "steel": 0xa7acac, "frame": 0x65767d, "black": 0x2e3032,
    "light": 0xffe7c0, "enamel": 0xbd121f, "slats": 0xb5794d, "desk": 0xdfb888,
    "edge": 0x996442, "clayPot": 0xae573a, "soil": 0x443529,
    "sage": 0x4a7a2c, "newLeaf": 0x83a036, "deepLeaf": 0x285322,
    "scarlet": 0xd02526, "coral": 0xff6041,
    "strata": 0xd5cabc, "patina": 0x433d35,
    "satin": 0xbfc6c6, "trim": 0xf5f4ef, "gold": 0xc9a066,
    "canvas": 0x354960, "denim": 0x415872, "webbing": 0x1a283b, "flask": 0x517d92, "leather": 0xc58c54,
}.items():
    mat = bpy.data.materials.new(key)
    mat.diffuse_color = [((color >> shift & 255)/255)**2.2 for shift in (16, 8, 0)] + [1]
    mat.metallic = {"steel": .76, "frame": .43, "enamel": .33, "glass": .54}.get(key, 0)
    mat.roughness = {"steel": .27, "enamel": .28, "glass": .12, "frame": .42}.get(key, .62)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = mat.diffuse_color
    bsdf.inputs["Metallic"].default_value = mat.metallic
    bsdf.inputs["Roughness"].default_value = mat.roughness
    mat.use_backface_culling = key not in ("sage", "newLeaf", "deepLeaf", "scarlet", "coral")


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
        if self.name in ("Desk", "Chair", "Bench"):
            edges = [e for e in bm.edges if e.calc_face_angle(0) > 1 and
                     obj.data.materials[e.link_faces[0].material_index].name in ("desk", "slats")]
            bmesh.ops.bevel(bm, geom=edges, offset=.0035, segments=2, affect='EDGES')
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
        for edge in bm.edges:
            edge.smooth = edge.calc_face_angle(math.pi) < .72
        for face in bm.faces:
            face.smooth = True
        bm.to_mesh(obj.data)
        bm.free()
        return obj


def entrance():
    gate = Part("Gate")
    box = gate.box

    def low(x):
        return 5.34-.35*(x/11.86)**2

    def high(x):
        return 7.08-.96*(x/11.86)**2

    # The fascia is a single skin from the soffit to the cap. Only the wings are slotted.
    def course(a, b, bottom, top, half_depth, key):
        gate.prism([xyz(x, y(x), -half_depth) for x, y in
                    [(a, bottom), (b, bottom), (b, top), (a, top)]], xyz(0, 0, 2*half_depth), key)

    for left, right, count in [(-11.86, -5.36, 7), (-5.36, 5.36, 12), (5.36, 11.86, 7)]:
        for j in range(count):
            a = left + (right-left)*j/count
            b = left + (right-left)*(j+1)/count
            def band(bottom, top, depth, key):
                gap = .004 if key == "coping" else .008
                course(a+gap, b-gap, bottom, top, depth, key)
                if j:
                    course(a-gap-.002, a+gap+.002, lambda x: bottom(x)+.008,
                           lambda x: top(x)-.008, depth-.013, "seam")
            band(low, lambda x: low(x)+.095, 1.103, "coping")
            band(lambda x: low(x)+.083, lambda x: high(x)-.068 if count == 12 else low(x)+.577,
                 .99, "limestone")
            if count != 12:
                band(lambda x: high(x)-.55, lambda x: high(x)-.064, .995, "limestone")
            band(lambda x: high(x)-.088, high, 1.069, "coping")
            band(lambda x: high(x)-.013, lambda x: high(x)+.044, 1.103, "limestone")
    for i in (-4, -2, 0, 2, 4):
        for d in (-1, 1):
            gate.lathe(i, low(i), .656*d, [(-.035, .127), (-.025, .148), (.023, .148)], "frame", 16)
            gate.lathe(i, low(i), .656*d, [(-.042, .097), (-.026, .107)], "light", 16)

    for d in (-1, 1):
        for x, height, r in [(5.36*d, 7.76, .465), (11.23*d, 7.17, .429)]:
            def ring(start, stop, radius, material):
                gate.lathe(x, 0, .79, [(start, radius), (stop, radius)], material, 36)
            gate.lathe(x, 0, .79, [(0, r+.051), (.162, r+.051), (.213, r+.011)], "granite", 36)
            ring(.18, height-.021, r-.02, "seam")
            for j in range(5):
                a, b = [.199+(height-.31)*k/5 for k in (j, j+1)]
                gate.lathe(x, 0, .79, [(a, r-.011), (a+.01, r), (b-.022, r), (b-.012, r-.01)],
                           "limestone", 36)
            ring(height-.133, height-.056, r+.012, "coping")
            ring(height-.071, height, r+.023, "limestone")

        # Outer pylon and guardroom. The street elevation is stone, the returns look into campus.
        box(d*9.76, 3.84, -.18, .58, 7.24, 2.86, "limestone")
        box(d*9.76, .166, -.18, .651, .332, 2.924, "granite")
        box(d*9.76, 7.448, -.18, .62, .091, 2.91, "coping")
        box(d*8.096, 2.01, .037, 2.843, 3.66, 1.647, "seam")
        for i in range(3):
            for j in range(4):
                box(d*(7.148+i*.934), .575+j*.929, .871, .925, .921, .098, "limestone")
        box(d*8.08, .121, .045, 2.918, .222, 1.81, "granite")
        box(d*8.083, 3.857, .046, 2.913, .096, 1.827, "coping")
        box(d*8.44, 2.198, -1.39, 3.07, 3.996, 3.05, "limestone")
        box(d*8.44, .148, -1.39, 3.143, .256, 3.12, "granite")
        box(d*8.44, 4.158, -1.39, 3.227, .123, 3.294, "seam")
        box(d*8.44, 4.256, -1.39, 3.45, .136, 3.48, "coping")
        for end in (False, True):
            def sash(u, y, v, w, h, depth, key):
                if end:
                    box(d*(8.44+u), y, -2.915-v, w, h, depth, key)
                else:
                    box(d*(6.905-v), y, -1.84+u, depth, h, w, key)
            L = 2.582 if end else 1.732
            sash(0, 2.51, .017, L+.12, 1.671, .055, "black")
            sash(0, 2.51, .052, L, 1.59, .036, "glass")
            sash(0, 1.675, .067, L+.264, .077, .277, "coping")
            for y in (1.728, 2.934, 3.298):
                sash(0, y, .073, L+.067, .052, .132, "steel")
            for i in range(4):
                sash((i/3-.5)*L, 2.51, .064, .052, 1.602, .107, "frame")
            for j in range(5):
                sash(0, 3.014+j*.049, .085, L-.021, .024, .052, "frame")
        for x in (7.141, 8.081, 9.021):
            box(d*x, 3.711, -2.948, .61, .361, .111, "frame")
            for j in range(6):
                box(d*x, 3.581+j*.052, -3.011, .538, .016, .067, "steel")
    gate.place()


def folding_gate():
    unit = Part("Concertina")
    box = unit.box
    box(.016, .849, 0, .264, 1.405, .624, "steel")
    unit.board(.016, 1.555, 0, .308, .673, .076, .052, "frame")
    box(.016, .211, 0, .306, .149, .668, "black")
    for side in (-1, 1):
        box(.016, .908, side*.316, .222, 1.166, .036, "frame")
        box(.016, 1.169, side*.336, .201, .426, .021, "black")
        for j in range(3):
            box(.016, 1.107+.052*j, side*.35, .154-.033*abs(j-1), .02, .011, "enamel")
        for j in range(5):
            box(.016, .457+.058*j, side*.339, .146, .018, .028, "steel")
    for j in range(14):
        x = .164+j*.205
        box(x, 1.412, 0, .055, .057, .437, "steel")
        box(x, .273, 0, .053, .045, .408, "frame")
        for d in (-1, 1):
            box(x, .807, d*.191, .043, 1.253, .048, "steel")
            box(x, 1.284, d*.216, .049, .178, .024, "frame")
            if not j % 2:
                unit.tube((x, .115, d*.159), (x, .115, d*.263), .094, "black", 12)
                unit.tube((x, .115, d*.244), (x, .115, d*.273), .054, "steel", 12)
            if j > 1:
                for up in (-1, 1):
                    z = d*(.251+.014*up)
                    unit.beam((x-.41, .756-.442*up, z), (x, .756+.442*up, z), .023, .031, "steel")
                unit.tube((x-.205, .756, d*.193), (x-.205, .756, d*.294), .028, "frame", 8)
            for y in (.304, 1.204):
                unit.tube((x, y, d*.193), (x, y, d*.289), .023, "frame", 8)
    unit.place(4, 0, 3)

def classroom():
    desk, chair = Part("Desk"), Part("Chair")
    desk.board(0, .776, 0, .664, .448, .031, .024, "desk")
    desk.board(0, .755, 0, .646, .43, .016, .02, "edge")
    # Folded sheet steel leaves a real opening for books on the student's side.
    desk.box(0, .585, -.011, .571, .014, .38, "frame")
    desk.box(0, .667, -.196, .568, .174, .018, "frame")
    desk.box(0, .593, .176, .555, .021, .015, "steel")
    desk.tube((-.29, .232, -.014), (.29, .232, -.014), .013, "frame")
    chair.board(0, .455, 0, .411, .373, .039, .043, "desk")
    chair.board(0, .431, 0, .391, .353, .015, .035, "edge")
    chair.tube((-.173, .418, -.093), (.173, .418, -.093), .012, "frame")
    # A curved, pressed plywood back, sloping away from the shoulders.
    sections = []
    for j in range(13):
        x = (j-6)*.034
        z = .188-1.02*x*x
        r = .014 if j in (0, 12) else 0
        sections.append([xyz(x, .696+r, z-.017), xyz(x, .887-r, z+.007)])
    chair.prism([p[0] for p in sections]+[p[1] for p in reversed(sections)], xyz(0, 0, .021), "desk")
    for d in (-1, 1):
        desk.box(.282*d, .673, -.009, .014, .171, .381, "frame")
        desk.box(.299*d, .681, 0, .032, .144, .066, "frame")
        desk.tube((.296*d, .048, 0), (.296*d, .619, 0), .022, "frame", 12)
        desk.tube((.296*d, .452, 0), (.296*d, .586, 0), .025, "steel", 12)
        desk.tube((.296*d, .585, 0), (.296*d, .606, 0), .028, "black", 12)
        for y in (.642, .716):
            desk.tube((d*.308, y, 0), (d*.32, y, 0), .009, "steel", 8)
        chair.tube((.169*d, .043, .021), (.169*d, .421, .021), .018, "frame")
        chair.tube((.169*d, .412, -.144), (.169*d, .412, .173), .018, "frame")
        chair.tube((.169*d, .401, .153), (.169*d, .831, .206), .016, "frame")
        chair.tube((.169*d, .791, .147), (.169*d, .791, .217), .011, "steel")
        for item, x, length in [(chair, .169*d, .173), (desk, .296*d, .196)]:
            item.tube((x, .029, -length), (x, .029, length), .021, "frame")
            for s in (-1, 1):
                item.tube((x, .028, s*(length-.04)), (x, .028, s*(length+.008)), .028, "black", 8)
    desk.place(-2, 0, 3.5)
    chair.place(-2, 0, 3.965)


def bench():
    unit = Part("Bench")
    for i in range(5):
        unit.board(0, .455, .11*i-.22, 2.02, .096, .049, .012, "slats")
    for j in range(3):
        y, z = .643+.128*j, -.244-j*.02
        unit.prism([xyz(x, y+v, z-.158*v-.024) for x, v in
                    [(-1.01, -.052), (1.01, -.052), (1.01, .052), (-1.01, .052)]],
                   xyz(0, .007, .047), "slats")
    for x in (-.795, .795):
        unit.box(x, .411, 0, .069, .057, .516, "black")
        unit.beam((x, .204, -.208), (x, .938, -.331), .05, .043, "black")
        for s in (-1, 1):
            unit.beam((x, .018, s*.221), (x, .398, s*.154), .066, .069, "black")
            unit.board(x, .023, .211*s, .149, .141, .046, .018, "black")
            unit.beam((x, .22, s*.188), (x, .399, 0), .04, .044, "black")
        for i in range(5):
            unit.tube((x, .477, .11*i-.22), (x, .483, .11*i-.22), .009, "steel", 8)
        for j in range(3):
            y, z = .643+.128*j, -.244-j*.02
            unit.tube((x, y, z-.05), (x, y, z+.029), .011, "steel", 8)
    unit.place(0, 0, 3.77)


def pot():
    unit = Part("Pot")
    unit.lathe(0, 0, 0, [(0, .146), (.016, .159), (.041, .159), (.049, .151),
                         (.284, .222), (.304, .225), (.309, .246), (.326, .249),
                         (.334, .245), (.368, .253), (.383, .248), (.383, .224),
                         (.372, .218), (.324, .216), (.075, .139)], "clayPot", 32)
    unit.lathe(0, 0, 0, [(.321, .219), (.349, .222), (.362, .191)], "soil", 24)
    unit.place(-3, 0, 3.5)
    rng = random.Random(431)
    leaves = Part("Foliage")
    flowers = Part("Flowers")

    def blade(part, origin, angle, length, rise, width, droop, key):
        direction = xyz(math.cos(angle), 0, math.sin(angle))
        across = xyz(-math.sin(angle), 0, math.cos(angle))
        start = len(part.vertices)
        for j in range(5):
            t = j/4
            radius = (.02+.98*math.sin(math.pi*t)**.76)*width
            mid = origin + length*t*direction + xyz(0, t*(rise-t*droop), 0)
            for k in (-1, 0, 1):
                part.vertices.append(mid + radius*k*across + xyz(0, abs(k)*radius*.37, 0))
            if j:
                for a in (start+3*j, start+3*j+1):
                    part.faces.append((a-3, a-2, a+1, a))
                    part.keys.append(key)

    for i in range(77):
        a = i*2.39996
        dist = rng.uniform(.01, .16)
        origin = xyz(dist*math.cos(a), -.024, dist*math.sin(a))
        t = i/76
        blade(leaves, origin, a+rng.uniform(-.55, .55), .118+.147*t, rng.uniform(.43, .64),
              rng.uniform(.028, .053), .109+.589*t, ["sage", "newLeaf", "deepLeaf"][i % 3])
    for i in range(11):
        a = i*2.39996
        x, z = .048*math.sqrt(i)*math.cos(a), .048*math.sqrt(i)*math.sin(a)
        height = rng.uniform(.353, .554)
        flowers.tube((x, -.042, z), (1.56*x, height, 1.56*z), .005, "sage", 6)
        for j in range(7):
            t = .59+j*.061
            radius = 1+.56*(height*t+.042)/(height+.042)
            for side in (0, math.pi):
                base = xyz(x*radius, height*t+(.003 if side else 0), z*radius)
                blade(flowers, base, a+1.39*j+side, .058-j*.006, .086-j*.006, .017-j*.001,
                      .038-j*.004, "scarlet" if j < 5 else "coral")
    leaves.place(-3, .362, 3.5)
    flowers.place(-3, .362, 3.5)


def monument():
    from mathutils.noise import noise
    from math import cos, sin, tau

    block = Part("Monument")
    n = 120

    def strip(a, b, count):
        for i in range(count):
            j = (i+1) % count
            block.faces.append((a+i, a+j, b+j, b+i))

    # Follow the sediment instead of projecting parallel stripes onto a box.
    floors = 44
    for k in range(floors+1):
        t = k/floors
        for i in range(n):
            angle = tau*i/n
            u, v = sin(angle), cos(angle)
            factor = (abs(u)**6+abs(v)**6)**(-1/6)
            x = 2.596*u*factor
            z = .976*v*factor
            vein = noise((x*1.16, z, t*1.87))
            layer = noise((x*.94, z, 12.73*t))
            rough = noise((x*4.3, z*4, 33.27*t))
            taper = 1-.155*t**1.31-.035*t**13
            r = taper + .038*layer+.026*rough+.018*vein
            h = 1.96*t + min(1, 7*t)*(.128*vein+.067*sin(x*2.5+2*t)+.079*cos(x*1.7-t))
            # A dressed strip receives the eight enamel characters.
            inset = max(0, min(1, (v-.23)*6, (2.055-abs(x*r))*4, (.429-abs(h-1.16))*6.3))
            edge = .027*sin(89*t+vein*5.78+rough)+.048*rough+.022*layer
            block.vertices.append(xyz(x*r, h, z*(r+edge)*(1-inset)+(.875+.013*rough)*inset))
        if k:
            strip(n*(k-1), n*k, n)
    block.faces.append(tuple(reversed(range(n))))
    for k in range(1, 7):
        a = len(block.vertices)
        for p in block.vertices[n*floors:n*(floors+1)]:
            scale = 1-k/7
            h = p.z*(1-k/7)+2.141*(k/7)+.115*noise((p.x*scale*2, p.y*scale*3, k/2))
            block.vertices.append(xyz(p.x*scale, h, -p.y*scale))
        strip(a-n, a, n)
    top = len(block.vertices)
    block.vertices.append(xyz(0, 2.156, 0))
    for i in range(n):
        block.faces.append((top-n+i, top-n+(i+1) % n, top))
    block.keys = ["strata"]*len(block.faces)

    def path(t):
        return xyz(1.522*sin(t), 2.49+.778*sin(2*t)-.372*sin(t)-.217*cos(2*t), .389*cos(t))

    start = len(block.vertices)
    steps = 144
    for i in range(steps):
        t = tau*i/steps
        tangent = (path(t+.001)-path(t-.001)).normalized()
        normal = tangent.cross(xyz(0, 0, 1)).normalized()
        angle = t+1.62
        u = cos(angle)*normal + sin(angle)*tangent.cross(normal)
        v = tangent.cross(u)
        for x, y in [(-.222, -.073), (.222, -.073), (.233, -.062), (.233, .062),
                     (.222, .073), (-.222, .073), (-.233, .062), (-.233, -.062)]:
            block.vertices.append(path(t)+1.21*x*u+1.32*y*v)
        strip(start+8*i, start+8*((i+1) % steps), 8)
    block.keys.extend(["patina"]*(8*steps))
    block.place(0, 0, -7)


def facade_parts():
    sash = Part("Sash")
    # Original glass ribbons are divided into thirds with a high transom.
    for d in (-1, 1):
        sash.box(.5667*d, 0, .025, .063, 2.089, .102, "satin")
        sash.box(.5667*d, 0, .073, .033, 2.068, .023, "trim")
    sash.box(0, .573, .034, 3.388, .053, .127, "satin")
    sash.box(0, 1.009, .022, 3.387, .079, .074, "satin")
    sash.box(0, -1.014, .062, 3.391, .052, .183, "trim")
    sash.place(8, 1.045, 4)

    unit = Part("Condenser")
    unit.board(0, 0, 0, .893, .387, .544, .033, "trim")
    unit.board(0, .271, 0, .907, .401, .027, .034, "satin")
    unit.tube((-.129, .009, .184), (-.129, .009, .212), .234, "frame", 28)
    unit.tube((-.129, .009, .208), (-.129, .009, .219), .218, "black", 28)
    unit.tube((-.129, .009, .217), (-.129, .009, .242), .058, "satin", 16)
    for i in range(13):
        y = (i-6)*.035
        width = 2*math.sqrt(.225**2-y*y)
        unit.box(-.129, y+.009, .224, width, .009, .018, "satin")
    for i in (-1, 1):
        unit.box(-.129+i*.096, .009, .233, .012, .407, .016, "satin")
        x = i*.297
        unit.box(x, -.29, -.026, .046, .045, .457, "frame")
        unit.box(x, -.163, -.245, .057, .64, .041, "frame")
        unit.beam((x, -.457, -.245), (x, -.299, .124), .032, .027, "steel")
    for i in range(6):
        unit.box(.267, -.156+i*.026, .198, .147, .009, .018, "frame")
    unit.box(.243, .143, .196, .196, .068, .017, "satin")
    unit.box(.239, .151, .205, .161, .019, .009, "frame")
    unit.tube((.422, -.137, 0), (.532, -.137, 0), .028, "satin", 8)
    unit.tube((.516, -.137, 0), (.516, -.31, -.268), .025, "satin", 8)
    unit.place(4, .481, 5)


def streetlight(formal):
    h = 8.33 if formal else 5.12
    post = Part("GlobeCluster" if formal else "TwinLamp")
    accent = "gold" if formal else "frame"
    shaft = "trim" if formal else "steel"
    r = .232 if formal else .159
    count = 6 if formal else 2
    post.lathe(0, 0, 0, [(0, r+.068), (.073, r+.068), (.106, r+.046), (.11, r),
                         (.631, r-.021), (.701, r-.05), (.746, r-.05)], "frame", 16)
    post.lathe(0, 0, 0, [(.696, r-.039), (.773, r-.039), (.814, r-.063)], accent, 16)
    post.lathe(0, 0, 0, [(.791, r-.077), (h-.22, r*.38)], shaft, 16)
    post.box(0, .387, r-.014, .126, .31, .034, "satin")
    post.box(0, .444, r+.004, .081, .054, .012, "black")
    post.lathe(0, 0, 0, [(h-.58, .079), (h-.527, .136), (h-.258, .131), (h-.182, .107),
                         (h-.14, .106)], accent, 14)
    if formal:
        post.lathe(0, 0, 0, [(h-.153, .096), (h+.416, .093), (h+.539, .165)], "gold", 12)
    for i in range(count+int(formal)):
        a = i*math.tau/count
        radius = .91 if formal else .77
        x, z = radius*math.cos(a), radius*math.sin(a)
        centre = i == count
        y = h+.484
        if centre:
            x, z, y = 0, 0, h+.791
        else:
            post.tube((.079*x, h-.456, .079*z), (.753*x, h+.21, .753*z), .04, accent, 8)
            post.tube((.705*x, h+.184, .705*z), (x, h+.216, z), .038, accent, 8)
        post.lathe(x, y, z, [(-.323, .069), (-.296, .098), (-.253, .101),
                             (-.199, .155), (-.164, .157), (-.142, .139)], accent, 12)
        width = .231 if formal else .183
        height = .321 if formal else .201
        post.lathe(x, y, z, [(height*math.sin(t*.31), width*math.cos(t*.31))
                            for t in range(-4, 6)], "light", 12 if formal else 10)
    post.place(-8 if formal else -6, 0, 4)


def backpack():
    # Cross sections from the reinforced floor to the crown of the bag.
    bag = Part("Satchel")
    n = 32

    def shell(rows, z, key):
        for j, (h, w, depth) in enumerate(rows):
            a = len(bag.vertices)
            for i in range(n):
                u, v = math.sin(math.tau*i/n), math.cos(math.tau*i/n)
                r = (abs(u)**3.7+abs(v)**3.7)**(-1/3.7)
                crease = .0017*math.cos(i*2.19+h*23)*math.sin(h*77+u*2)
                bag.vertices.append(xyz(u*w*r, h, z+v*(depth*r+crease)))
            if j:
                for i in range(n):
                    b, c = a+i, a+(i+1) % n
                    bag.faces.append((b-n, c-n, c, b))
                    bag.keys.append(key)
            else:
                bag.faces.append(tuple(reversed(range(a, a+n))))
                bag.keys.append(key)
        bag.faces.append(tuple(range(a, a+n)))
        bag.keys.append(key)

    shell([(0, .114, .068), (.014, .153, .085), (.038, .162, .095), (.067, .166, .097),
           (.094, .163, .094), (.152, .158, .094), (.214, .161, .098), (.251, .159, .096),
           (.321, .156, .097), (.375, .151, .091), (.406, .144, .086), (.435, .118, .067),
           (.451, .076, .046), (.456, .036, .021)], -.176, "canvas")
    shell([(.041, .099, .017), (.057, .129, .032), (.096, .139, .037), (.134, .138, .04),
           (.174, .139, .039), (.198, .136, .038), (.214, .131, .036), (.236, .122, .029),
           (.248, .086, .021)], -.276, "denim")
    shell([(-.004, .112, .069), (.004, .143, .084), (.019, .158, .093), (.054, .165, .099)],
          -.176, "webbing")
    shell([(.278, .039, .005), (.284, .047, .009), (.337, .046, .009), (.343, .039, .005)],
          -.272, "leather")
    for d in (-1, 1):
        bag.beam((d*.027, .321, -.283), (d*.026, .303, -.283), .004, .006, "webbing")
        bag.beam((d*.026, .303, -.281), (0, .291, -.281), .005, .006, "webbing")
        bag.beam((d*.063, .428, -.193), (d*.052, .48, -.19), .022, .014, "webbing")
        bag.beam((d*.127, .381, -.166), (d*.132, .476, -.136), .042, .031, "webbing")
        bag.box(.122*d, .423, -.189, .043, .021, .019, "black")
        # The zip follows the opening, with fabric piping and a hanging pull on both sides.
        path = [(.162, .128), (.163, .227), (.157, .332), (.151, .389),
                (.142, .408), (.119, .434), (.076, .451), (0, .457)]
        for (x, y), (u, v) in zip(path, path[1:]):
            bag.tube((d*x, y, -.182), (d*u, v, -.182), .006, "webbing", 6)
        bag.tube((d*.097, .195, -.316), (d*.126, .195, -.305), .006, "webbing", 8)
        bag.box(d*.09, .194, -.317, .017, .017, .012, "steel")
        bag.beam((d*.089, .189, -.32), (d*.082, .146, -.328), .011, .007,
                 "leather" if d == 1 else "steel")
    bag.tube((-.057, .478, -.19), (.057, .478, -.19), .013, "webbing")
    bag.tube((-.102, .195, -.315), (.102, .195, -.315), .006, "webbing")
    bag.box(.051, .096, -.314, .077, .029, .006, "coping")
    bag.lathe(-.164, 0, -.184, [(.142, .038), (.235, .038), (.249, .03)], "flask", 16)
    bag.lathe(-.164, 0, -.184, [(.246, .035), (.268, .035), (.272, .027)], "steel", 16)
    bag.lathe(-.164, 0, -.184, [(.031, .032), (.058, .045), (.154, .043)], "denim", 16)
    bag.lathe(-.164, 0, -.184, [(.148, .047), (.163, .047)], "webbing", 16)
    bag.place(-4, .004, 3.5)


def letters():
    font = bpy.data.fonts.load(str(font_file))
    for i, char in enumerate("徐沟中学金河厚德笃志博敏思"):
        curve = bpy.data.curves.new("Brush", "FONT")
        curve.font, curve.body = font, char
        curve.resolution_u = 2
        curve.extrude = .06
        obj = bpy.data.objects.new("Brush", curve)
        scene.collection.objects.link(obj)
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
        assert len(bm.verts) > 32 and min(right-left, high-low) > .3, char
        for v in bm.verts:
            x, y, z = v.co
            part.vertices.append(xyz((x-left)/(right-left)-.5, (y-low)/(high-low)-.5, z+.06))
        part.faces = [tuple(v.index for v in f.verts) for f in bm.faces]
        part.keys = ["enamel"]*len(bm.faces)
        bm.free()
        if i < 4:
            part.place((i-1.5)*1.61, 6.205, .982)
        else:
            part.place((8-i)*1.105, 6.205, -.982, math.pi)
    bpy.data.fonts.remove(font)


entrance()
folding_gate()
classroom()
bench()
pot()
monument()
facade_parts()
streetlight(False)
streetlight(True)
backpack()
letters()
finish(out, "campus")
