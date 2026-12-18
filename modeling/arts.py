"""Blender modules for the west entrance, auditorium and rehearsal rooms (metres)."""
import math
import sys
from pathlib import Path
import bpy
from modules import Part, xyz, glyph, surface, finish

font_file = Path(sys.argv[1]).resolve(strict=True)
out = Path(sys.argv[2]).resolve()
out.mkdir(parents=True, exist_ok=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Xugou | Arts centre"
scene.unit_settings.system = 'METRIC'
for key, color in {
    "porcelain": 0xfff7df, "terracotta": 0xab4635, "limestone": 0xe1d8c7, "granite": 0x736963, "spline": 0xa89d90,
    "steel": 0xa1a9b0, "black": 0x28282a, "brass": 0xd6a950, "head": 0xe5f3ff,
    "plush": 0xba283a, "slip": 0xfffdfa, "slats": 0xb56c36, "casing": 0x8e192d,
    "velvet": 0x6e1827, "hem": 0x380a16, "valance": 0x971b2a, "pine": 0x122f28,
    "lacquer": 0x16181d, "ivory": 0xf9f4eb, "maple": 0xb9682f, "rosewood": 0x502a1e,
    "charcoal": 0x131519, "driver": 0x39393c, "paper": 0xf3e6cb,
}.items():
    surface(key, color)


def portico():
    column = Part("ArtsColumn")
    column.lathe(0, 0, 0, [(0, .45), (.17, .45), (.23, .393)], "granite", 36)
    column.lathe(0, 0, 0, [(.206, .361), (11.72, .361)], "spline", 32)
    for i in range(10):
        h = .22 + i*1.14
        column.lathe(0, 0, 0, [(h, .368), (h+.009, .38), (h+1.122, .38), (h+1.131, .368)], "limestone", 36)
    column.lathe(0, 0, 0, [(11.61, .381), (11.65, .414), (11.72, .414), (11.76, .45), (11.96, .45)],
                 "porcelain", 36)
    column.place(-10, 0, -1)
    plaque = Part("ArtsPlaque")
    plaque.box(0, 0, 0, 10.34, 2.18, .28, "terracotta")
    for d in (-1, 1):
        plaque.box(0, d*1.09, .005, 10.41, .044, .319, "granite")
    plaque.place(-2.02, 9, -2.134)
    font = bpy.data.fonts.load(str(font_file))
    for i, c in enumerate("艺术馆"):
        glyph(font, c, "porcelain").place(-4.2+i*2.18, 9, -2)
    bpy.data.fonts.remove(font)


def seating():
    # Local -Z faces the proscenium. One arm is shared by two adjacent seats.
    chair = Part("HouseSeat")
    chair.board(0, .384, -.049, .464, .421, .056, .047, "casing")
    chair.board(0, .448, -.049, .487, .46, .093, .061, "plush")
    chair.beam((-.263, .333, .074), (.263, .333, .074), .072, .059, "black")

    def cushion(rows, key):
        count = 10
        for j, (y, width, depth) in enumerate(rows):
            start = len(chair.vertices)
            for i in range(count):
                t = math.tau*i/count
                c, s = math.cos(t), math.sin(t)
                r = (abs(c)**5+abs(s)**5)**-.2
                u = c*r
                chair.vertices.append(xyz(u*width, y, .145+.137*(y-.42)+depth*s*r-.026*u*u))
            if j:
                for i in range(count):
                    a, b = start+i, start+(i+1) % count
                    chair.faces.append((b-count, a-count, a, b))
                    chair.keys.append(key)
            else:
                chair.faces.append(tuple(range(start, start+count)))
                chair.keys.append(key)
        chair.faces.append(tuple(reversed(range(start, start+count))))
        chair.keys.append(key)

    cushion([(.372, .201, .033), (.459, .237, .063), (.666, .247, .069),
             (.873, .245, .06), (.92, .224, .046)], "plush")
    cushion([(.805, .251, .075), (.821, .253, .074), (.948, .243, .067),
             (.993, .209, .052), (1.012, .126, .039)], "slip")
    chair.place(-3, 0, 3)
    arm = Part("HouseArm")
    arm.box(0, .024, 0, .081, .048, .336, "black")
    arm.box(0, .202, .01, .052, .363, .109, "black")
    arm.prism([xyz(-.033, y, z) for z, y in [(-.211, .316), (-.17, .256), (.121, .265), (.162, .321),
                                             (.143, .618), (-.204, .616), (-.223, .567)]],
              xyz(.066, 0, 0), "casing")
    arm.board(0, .638, -.041, .086, .433, .051, .031, "slats")
    arm.lathe(0, .521, -.118, [(-.038, .034), (.038, .034)], "brass", 10, (1, 0, 0))
    arm.place(-2.719, 0, 3)


def curtain(name, width, height, folds, key, x, z):
    # The lower edge spreads and undulates, the header stays gathered at the track.
    panel = Part(name)
    steps = 10*folds
    n = 2*(steps+1)
    for j, t in enumerate([0, .009, .11, .37, .71, .93, 1]):
        base = len(panel.vertices)
        for back in (False, True):
            for i in range(steps+1):
                u = 1-i/steps if back else i/steps
                phase = u*folds*math.tau + .18*math.sin(12*u+4*t)+.07*math.sin(25*u+2*t)
                wave = .084*math.cos(phase) + .016*math.cos(phase*2+1.17)
                y = height*t + (1-t)**8*(.024+.018*math.sin(phase))
                panel.vertices.append(xyz((u-.5)*width, y, wave*(1.21-.26*t)+.044*math.sin(8*u+3*t)-.022*back))
        if j:
            for i in range(n):
                a, b = base+i, base+(i+1) % n
                panel.faces.append((a-n, b-n, b, a))
                panel.keys.append("hem" if j == 1 else key)
        else:
            bottom = base
    # Cap each fold strip separately to keep the thin, concave profile watertight.
    for i in range(steps):
        for start, reverse in [(bottom, False), (base, True)]:
            a, b = start+i, start+n-1-i
            face = (a, b, b-1, a+1)
            panel.faces.append(face[::-1] if reverse else face)
            panel.keys.append(key)
    panel.box(0, height-.035, 0, width-.014, .081, .086, "charcoal")
    panel.place(x, 0, z)


def stage_equipment():
    speaker = Part("Wedge")
    speaker.prism([xyz(-.344, y, z) for z, y in [(-.221, .033), (-.213, .4), (-.148, .401),
                                                (.234, .095), (.236, .032)]], xyz(.688, 0, 0), "black")
    axis = (0, .78, .625)
    speaker.lathe(-.062, .253, .054, [(-.012, .183), (.011, .183), (.019, .159)], "charcoal", 24, axis)
    speaker.lathe(-.062, .253, .054, [(.014, .145), (.025, .145), (.027, .069)], "driver", 24, axis)
    speaker.lathe(.207, .26, .056, [(-.036, .061), (.018, .058)], "charcoal", 16, axis)
    speaker.box(0, .044, 0, .592, .088, .319, "charcoal")
    speaker.box(0, .116, -.225, .081, .045, .022, "brass")
    speaker.place(1.94, 0, 1)
    mic = Part("StageMic")
    mic.lathe(0, 0, 0, [(0, .178), (.028, .18), (.046, .153), (.062, .041), (.113, .027)], "black", 24)
    mic.tube((0, .091, 0), (0, 1.266, 0), .014, "steel")
    mic.tube((0, .771, 0), (0, .862, 0), .021, "black")
    mic.tube((0, 1.218, 0), (0, 1.446, .15), .011, "black")
    mic.lathe(0, 1.427, .097, [(0, .015), (.132, .023), (.149, .03), (.196, .029), (.207, .017)],
              "charcoal", 16, (0, .34, 1))
    mic.lathe(0, 1.427, .097, [(.153, .033), (.161, .033)], "steel", 16, (0, .34, 1))
    mic.place(0, 0, 1.56)
    light = Part("StageLamp")
    light.box(0, .313, 0, .294, .034, .039, "black")
    for d in (-1, 1):
        light.box(d*.138, .163, 0, .022, .301, .039, "black")
    for key, profile in [("black", [(-.164, .074), (-.126, .108), (.065, .113), (.119, .129)]),
                         ("head", [(.115, .111), (.125, .111)]), ("steel", [(.003, .116), (.023, .117)])]:
        light.lathe(0, 0, 0, profile, key, 16, (0, -.879, .478))
    light.place(0, 6, .91)

def piano():
    p = Part("Upright")
    p.box(0, .582, -.092, 1.457, 1.11, .331, "lacquer")
    p.board(0, 1.178, -.079, 1.531, .392, .082, .024, "lacquer")
    p.box(0, .953, .105, 1.427, .39, .091, "lacquer")
    p.box(0, .082, -.071, 1.476, .113, .386, "lacquer")
    p.board(0, .693, .193, 1.514, .377, .071, .021, "lacquer")
    p.box(0, .808, .158, 1.312, .029, .059, "brass")
    p.box(0, .851, .19, .706, .022, .112, "lacquer")
    for d in (-1, 1):
        x = .707*d
        p.box(x, .761, .23, .091, .091, .275, "lacquer")
        p.box(x, .107, .18, .097, .094, .35, "lacquer")
        p.lathe(x, 0, .298, [(.131, .052), (.207, .048), (.235, .033), (.58, .044),
                              (.603, .049), (.675, .049)], "lacquer", 12)
        for z in (-.19, .295):
            p.lathe(x, 0, z, [(0, .031), (.049, .031), (.071, .041)], "brass", 10)
    # 52 naturals from A0 to C8. No accidentals after B or E.
    for i in range(52):
        x = (i-25.5)*.0249
        p.box(x, .743, .278, .0236, .035, .189, "ivory")
        if i < 51 and i % 7 not in (1, 4):
            p.box(x+.01245, .77, .238, .013, .025, .109, "charcoal")
    for x in (-.067, 0, .067):
        p.board(x, .078, .159, .037, .152, .018, .014, "brass")
    p.place(4.9, 0, .56)
    stool = Part("PianoBench")
    stool.board(0, .473, 0, .749, .347, .078, .042, "charcoal")
    stool.box(0, .41, 0, .718, .073, .327, "lacquer")
    for a in (-1, 1):
        for d in (-1, 1):
            stool.box(.31*a, .195, .118*d, .048, .39, .048, "lacquer")
        stool.lathe(.357*a, .403, 0, [(0, .021), (.056, .023), (.061, .044), (.092, .044)],
                    "brass", 12, (a, 0, 0))
    stool.place(4.9, 0, 1.32)


def studio():
    e = Part("FrenchEasel")
    for d in (-1, 1):
        e.beam((.329*d, .012, .269), (.102*d, 1.548, -.015), .05, .046, "slats")
        e.tube((.26*d, .57, .148), (.261*d, .57, .315), .012, "brass")
    e.beam((0, .016, -.42), (0, 1.48, -.081), .051, .051, "slats")
    e.tube((0, 1.462, -.108), (0, 1.462, .029), .017, "brass")
    e.beam((0, .193, .237), (0, 1.772, -.042), .066, .038, "slats")
    e.box(0, .507, .169, .501, .067, .046, "slats")
    e.box(0, .576, .232, .713, .046, .138, "slats")
    e.box(0, .608, .292, .712, .024, .017, "maple")
    e.box(0, 1.424, .052, .236, .05, .151, "maple")
    e.box(0, 1.497, -.007, .24, .098, .054, "slats")
    e.tube((0, 1.422, .085), (0, 1.422, .142), .016, "brass")
    e.place(8, 0, 1)
    s = Part("ScoreStand")
    for i in range(3):
        angle = math.tau*i/3
        end = (.31*math.cos(angle), .013, .31*math.sin(angle))
        s.tube((0, .26, 0), end, .011, "black")
        s.tube((0, .103, 0), (end[0]*.48, .141, end[2]*.48), .006, "steel", 6)
    s.lathe(0, 0, 0, [(.079, .016), (.66, .016), (.661, .01), (1.088, .01)], "black", 10)
    s.beam((0, .94, .076), (0, 1.286, -.033), .521, .021, "black")
    s.tube((0, 1.073, 0), (0, 1.073, .041), .019, "steel")
    s.box(0, .933, .112, .518, .026, .146, "black")
    s.box(.033, .659, 0, .071, .031, .025, "black")
    s.place(2.31, 0, 3.55)


def cello():
    c = Part("Cello")
    # Arched bouts, a narrow waist, tailpiece, fingerboard, bridge and four pegs.
    half = [(.024, .024), (.157, .037), (.207, .082), (.218, .161), (.194, .264),
            (.164, .316), (.166, .337), (.134, .348), (.116, .399), (.128, .457),
            (.158, .469), (.156, .486), (.177, .57), (.163, .655), (.124, .711),
            (.064, .743), (.018, .747)]
    outline = half + [(-x, y) for x, y in reversed(half)]
    n = len(outline)
    for j, (depth, scale) in enumerate([(-.079, 1.027), (-.067, 1.027), (-.064, 1),
                                        (.064, 1), (.067, 1.027), (.079, 1.027)]):
        c.vertices.extend(xyz(x*scale, .57+(y-.38)*scale, depth) for x, y in outline)
        if j:
            for i in range(n):
                a, b = j*n+i, j*n+(i+1) % n
                c.faces.append((a-n, b-n, b, a))
                c.keys.append("rosewood" if j == 3 else "maple")
    c.faces.extend([tuple(reversed(range(n))), tuple(range(5*n, 6*n))])
    c.keys.extend(["maple", "maple"])
    for d in (-1, 1):
        for y in (.524, .565, .601):
            c.tube((d*.104, y, .08), (d*.097, y+.029, .081), .004, "charcoal", 6)
        for y in (1.246, 1.309):
            c.tube((0, y+.016*d, -.041), (.066*d, y+.016*d, -.041), .008, "rosewood", 8)
            c.lathe(.063*d, y+.016*d, -.041, [(-.008, .017), (.008, .017)], "charcoal", 8, (d, 0, 0))
    c.tube((0, 0, 0), (0, .253, 0), .006, "steel", 8)
    c.beam((0, .85, .01), (0, 1.362, -.058), .039, .048, "maple")
    c.beam((0, .635, .113), (0, 1.221, -.014), .055, .024, "charcoal")
    c.box(0, 1.224, -.007, .046, .013, .04, "ivory")
    c.beam((0, .218, .079), (0, .411, .122), .045, .018, "charcoal")
    c.box(0, .538, .112, .099, .01, .077, "slats")
    for i in (-1.5, -.5, .5, 1.5):
        c.tube((.009*i, .393, .126), (.011*i, .538, .153), .0011, "steel", 4)
        c.tube((.011*i, .538, .153), (.006*i, 1.228, .008), .0011, "steel", 4)
    c.lathe(0, 1.37, -.057, [(-.027, .033), (.027, .033)], "maple", 16, (1, 0, 0))
    c.place(3.33, 0, 3.45)


portico()
seating()
curtain("Drape", 2.08, 7.91, 7, "velvet", 0, -3)
curtain("Leg", 1.57, 7.91, 5, "pine", 2.03, -3)
curtain("Valance", 2.08, 1.79, 7, "valance", 4.04, -3)
stage_equipment()
piano()
studio()
cello()
bpy.data.orphans_purge(do_recursive=True)
finish(out, "arts")
