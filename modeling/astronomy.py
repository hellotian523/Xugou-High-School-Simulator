"""Original planetarium fittings and refractor. The sizes are inferred, in metres."""
from math import sin, cos, pi, tau
from pathlib import Path
import sys
import bpy
from modules import Part, surface, finish

out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Xugou | Astronomy"
scene.unit_settings.system = 'METRIC'
for key, color in {
    "enamel": 0xeee8da, "steel": 0xbfc9cf, "brass": 0xdcb16b, "frame": 0x334156,
    "rubber": 0x14171d, "optic": 0x338099, "canvas": 0x465f82, "seam": 0x627189, "headrest": 0x8593a9,
    "padding": 0x2a3a50, "knob": 0xb74c2e
}.items():
    surface(key, color)


def pier(p, y, radius):
    p.lathe(0, 0, 0, [(0, .391), (.035, .391), (.08, .34), (.099, .248)], "frame", 32)
    p.lathe(0, 0, 0, [(.097, .239), (.148, .216), (y-.14, radius), (y-.1, radius+.016)], "enamel")
    p.lathe(0, y, 0, [(-.105, radius+.033), (-.067, radius+.033), (-.066, radius),
                       (-.021, radius), (0, radius-.023)], "frame")
    p.lathe(0, y, 0, [(-.057, radius+.004), (-.036, radius+.004)], "brass")
    for i in range(6):
        p.lathe(.305*cos(i*pi/3), 0, .305*sin(i*pi/3), [(.083, .019), (.101, .019)], "steel", 6)


def projector():
    p = Part("StarProjector")
    pier(p, .794, .19)
    p.lathe(0, .79, 0, [(0, .167), (.081, .198), (.13, .275)], "rubber")
    p.board(0, .947, 0, .876, .311, .088, .049, "frame")
    for d in (-1, 1):
        p.beam((d*.358, .974, 0), (d*.401, 1.398, 0), .142, .091, "frame")
        p.lathe(0, 1.391, 0, [(.271, .044), (.351, .044), (.358, .096), (.451, .096),
                               (.467, .074)], "steel", 20, (d, 0, 0))
        p.tube((d*.464, 1.391, 0), (d*.48, 1.391, 0), .056, "brass", 16)
    p.lathe(0, 1.391, 0, [(.295*sin(i*pi/16), .295*cos(i*pi/16)) for i in range(-7, 8)], "frame", 32)
    p.lathe(0, 1.391, 0, [(-.008, .297), (.008, .297)], "brass", 32)
    for row, count in [(-.69, 7), (-.25, 9), (.29, 10), (.8, 7), (1.35, 3)]:
        for i in range(count):
            a = i*tau/count+row
            axis = cos(a)*cos(row), sin(row), sin(a)*cos(row)
            p.lathe(0, 1.391, 0, [(.282, .048), (.318, .048), (.338, .04)], "rubber", 10, axis)
            p.lathe(0, 1.391, 0, [(.335, .043), (.348, .043)], "brass", 10, axis)
            p.lathe(0, 1.391, 0, [(.347, .034), (.353, .03)], "optic", 10, axis)
    p.place()


def refractor():
    p = Part("Refractor")
    pier(p, 1.208, .142)
    p.lathe(0, 1.205, 0, [(0, .119), (.089, .119), (.146, .093)], "frame")
    p.tube((0, 1.288, 0), (-.191, 1.595, 0), .109, "frame", 24)
    p.lathe(0, 1.595, 0, [(-.326, .11), (-.3, .132), (-.075, .132), (-.04, .077),
                           (.051, .077), (.073, .123), (.133, .123)], "enamel", 32, (1, 0, 0))
    p.tube((-.597, 1.595, 0), (-.314, 1.595, 0), .028, "steel", 16)
    for x in (-.548, -.461, -.204):
        p.lathe(x, 1.595, 0, [(0, .13), (.008, .143), (.061, .143), (.067, .13)], "frame", 24, (1, 0, 0))
        p.tube((x+.033, 1.718, 0), (x+.033, 1.757, 0), .016, "brass")
    # Optical axis points north at 44 degrees in the mounting frame.
    s, c = sin(44*pi/180), cos(44*pi/180)
    axis = (0, s, -c)

    def point(t, up=0, x=.239):
        return x, 1.595+t*s+up*c, -t*c+up*s

    def lens(t, profile, mat, up=0, n=32):
        p.lathe(*point(t, up), profile, mat, n, axis)

    lens(0, [(-.77, .102), (-.713, .128), (.716, .128), (.76, .134)], "enamel")
    lens(.718, [(0, .138), (.032, .149), (.319, .149), (.336, .144)], "enamel")
    lens(1.05, [(0, .146), (.023, .146), (.028, .13)], "frame")
    lens(1.077, [(0, .125), (.005, .122)], "rubber")
    lens(1.081, [(0, .111), (.005, .10)], "optic")
    for t in (-.707, .694):
        lens(t, [(-.012, .132), (.012, .132)], "brass")
    for t in (-.256, .236):
        lens(t, [(-.038, .131), (-.031, .147), (.031, .147), (.038, .131)], "frame")
        p.tube(point(t, .131), point(t, .169), .023, "steel")
    p.beam(point(-.35, 0, .108), point(.33, 0, .108), .088, .065, "frame")
    # Finder, diagonal, eyecup and both sides of the rack focuser.
    for t in (-.614, -.402):
        p.tube(point(t, .122), point(t, .211), .016, "frame")
        lens(t, [(-.012, .047), (.012, .047)], "frame", .211, 16)
    lens(-.776, [(0, .025), (.061, .025), (.089, .036), (.43, .036), (.442, .042), (.514, .042)], "enamel", .211, 20)
    lens(-.263, [(0, .037), (.004, .037)], "optic", .211, 20)
    lens(-.861, [(0, .059), (.038, .085), (.11, .102)], "frame")
    lens(-1.058, [(0, .042), (.167, .042), (.205, .058)], "steel")
    lens(-1.138, [(0, .051), (.081, .051), (.124, .046)], "rubber")
    p.lathe(*point(-1.086), [(0, .045), (.076, .045), (.077, .032), (.12, .032),
                             (.124, .041), (.148, .041)], "frame", 20, (0, c, s))
    p.tube(point(-.821, -.047, .074), point(-.821, -.047, .404), .012, "steel")
    for x in (.071, .384):
        p.tube(point(-.821, -.047, x), point(-.821, -.047, x+.023), .039, "brass", 16)
    p.board(0, .934, .188, .154, .105, .181, .022, "frame")
    for d in (-1, 1):
        p.tube((.031*d, .957, .238), (.031*d, .957, .251), .018, "knob" if d > 0 else "rubber")
    p.place(x=1.81)


def recliner():
    p = Part("DomeSeat")
    p.board(0, .024, 0, .371, .419, .048, .045, "frame")
    p.box(0, .193, .013, .175, .297, .196, "frame")
    p.board(0, .354, 0, .464, .442, .082, .054, "padding")
    p.board(0, .431, -.025, .482, .507, .103, .077, "canvas")
    p.beam((0, .378, .166), (0, 1.058, .433), .477, .081, "padding")
    p.beam((0, .438, .116), (0, .932, .31), .456, .081, "canvas")
    p.beam((0, .93, .292), (0, 1.058, .342), .392, .103, "headrest")
    for d in (-1, 1):
        p.box(.25*d, .464, .058, .039, .241, .304, "frame")
        p.board(.25*d, .593, .017, .071, .472, .053, .022, "padding")
        p.tube((.205*d, .491, .091), (.205*d, .918, .259), .006, "seam", 6)
    p.place(x=-1.64)


projector()
refractor()
recliner()
finish(out, "astronomy")
