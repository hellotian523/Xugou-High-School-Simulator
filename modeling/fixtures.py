"""Furniture and equipment for Xugou's classrooms and sports centre, in metres."""
import math
import sys
from pathlib import Path
import bpy
from modules import Part, surface, finish, xyz

out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Xugou | Campus interiors"
scene.unit_settings.system = 'METRIC'
for key, color in {
    "steel": 0xbfc9cf, "black": 0x25272b, "rubber": 0x262427, "enamel": 0xece8db,
    "benchTop": 0x23665d, "ice": 0xd2e3e4, "porcelain": 0xfff8dd, "vent": 0x816441,
    "cushion": 0xe5551b, "wheel": 0xfbb21e, "tub": 0x278966, "valve": 0x096bc1,
    "tray": 0xbac4cc, "denim": 0x59799c, "linen": 0xe7e5d2, "pipe": 0x757e88,
    "clockGreen": 0x124640, "clockRim": 0x9b8158, "head": 0xf4f8ff,
    "curtain": 0x173e76, "tieback": 0x112b52, "salmon": 0xd48b74,
    "jade": 0x75adab, "paper": 0xf6edda, "ocean": 0x446587,
}.items():
    surface(key, color)
for name, metal, rough in [("tray", .81, .25), ("benchTop", .14, .27),
                           ("tub", .04, .32), ("pipe", .58, .31)]:
    mat = bpy.data.materials[name]
    shader = mat.node_tree.nodes.get("Principled BSDF")
    mat.metallic = shader.inputs["Metallic"].default_value = metal
    mat.roughness = shader.inputs["Roughness"].default_value = rough


def chemistry():
    # Open knee space under the counter. Leave the actual basin open at its rim.
    p = Part("WetBench")
    for x in (-1.59, 1.59, -.243, .243):
        p.box(x, .408, 0, .028, .816, .74, "enamel")
    for x in (-.92, .92):
        p.box(x, .796, 0, 1.36, .046, .8, "benchTop")
        p.box(x, .61, .011, 1.336, .025, .688, "enamel")
        p.box(x, .532, -.348, 1.33, .49, .018, "enamel")
    p.box(0, .411, .297, .458, .72, .025, "ice")
    p.box(0, .696, .32, .152, .019, .025, "pipe")
    p.box(0, .796, -.32, .48, .046, .16, "benchTop")
    p.box(0, .796, .336, .48, .046, .128, "benchTop")
    p.box(0, .646, .015, .468, .018, .522, "porcelain")
    for d in (-1, 1):
        p.box(.231*d, .737, .016, .021, .191, .521, "porcelain")
        p.box(0, .737, .016+.256*d, .445, .191, .022, "porcelain")
    p.lathe(0, .655, 0, [(0, .034), (.004, .034)], "steel", 12)
    p.box(0, .876, -.387, 3.21, .113, .026, "ice")
    p.lathe(0, .819, -.296, [(0, .038), (.021, .035), (.028, .016), (.484, .016)], "steel", 12)
    for i in range(10):
        def point(a):
            return (0, 1.3+.139*math.sin(a), -.157-.139*math.cos(a))
        p.tube(point(math.pi*i/10), point(math.pi*(i+1)/10), .014, "steel", 8)
    p.tube((0, 1.3, -.018), (0, 1.212, -.018), .016, "steel")
    p.tube((-.15, .898, -.296), (.15, .898, -.296), .013, "steel")
    for d in (-1, 1):
        p.lathe(d*.147, .896, -.296, [(-.019, .024), (.014, .02), (.035, .028)], "valve", 10)
    for x in (-1.324, -.535, .535, 1.324):
        p.lathe(x, .819, -.16, [(0, .103), (.015, .1), (.031, .062), (.159, .061)], "porcelain", 16)
        p.lathe(x, .966, -.16, [(-.04, .036), (.012, .065), (.126, .066), (.181, .123),
                                 (.193, .122)], "porcelain", 18, (0, -.42, 1))
        p.lathe(x, .966, -.16, [(.194, .067), (.196, .068)], "vent", 16, (0, -.42, 1))
    p.place(-4, 0, -1.8)
    p = Part("LabStool")
    p.lathe(0, 0, 0, [(0, .161), (.025, .156), (.056, .052), (.403, .036), (.428, .108)], "pipe", 12)
    p.lathe(0, .424, 0, [(0, .149), (.01, .163), (.033, .163), (.043, .151)], "enamel", 18)
    p.place(-4.77, 0, -1.14)


def workstation():
    p = Part("ITBench")
    for x in (-.857, .857, .181):
        p.box(x, .371, 0, .027, .742, .694, "enamel")
    p.box(0, .73, 0, 1.79, .042, .763, "black")
    p.board(0, .753, 0, 1.785, .76, .012, .022, "ice")
    p.box(0, .426, -.296, 1.714, .584, .025, "ice")
    p.box(-.339, .589, 0, 1, .021, .646, "ice")
    p.box(.516, .063, 0, .663, .024, .64, "ice")
    p.box(.387, .292, .067, .198, .44, .415, "black")
    for y in (.432, .471):
        p.box(.387, y, .277, .171, .027, .014, "pipe")
    p.box(.516, .617, .09, .662, .021, .7, "enamel")
    p.box(.524, .641, .324, .448, .028, .158, "rubber")
    for i in range(5):
        p.box(.507, .655, .267+.027*i, .389, .008, .018, "pipe")
    p.lathe(.509, .759, -.043, [(0, .146), (.016, .147), (.029, .07), (.159, .039)], "black", 16)
    p.box(.509, 1.049, -.04, .433, .355, .054, "black")
    p.box(.509, 1.04, -.08, .276, .229, .041, "rubber")
    for i in range(5):
        p.box(.509, 1.108+.009*i, -.103, .241, .003, .008, "pipe")
    p.tube((.524, .964, -.099), (.58, .762, -.182), .005, "rubber", 6)
    p.lathe(.691, .759, .245, [(0, .033), (.014, .032), (.027, .021)], "black", 10)
    p.place(-.5, 0, -1.8)


def cycle(dark):
    p = Part("SpinBike" if dark else "AirBike")
    color = "black" if dark else "enamel"
    for z in (-.44, .417):
        p.tube((-.29, .035, z), (.29, .035, z), .03, "pipe")
        for d in (-1, 1):
            p.tube((d*.239, .035, z), (d*.311, .035, z), .036, "rubber")
    p.tube((0, .067, -.448), (0, .067, .428), .037, color)
    p.tube((0, .061, .131), (0, .79, .316), .045, color)
    p.tube((0, .739, .302), (0, .924, .353), .028, "steel")
    p.tube((0, .062, -.289), (0, 1.04, -.43), .031, color)
    p.tube((0, .28, -.314), (0, .383, .213), .044, color)
    p.board(0, .936, .344, .263, .211, .065, .078, "rubber")
    p.board(0, .921, .212, .121, .219, .051, .044, "rubber")
    p.lathe(0, .331, -.226, [(-.106, .217), (-.096, .26), (.096, .26), (.106, .217)], color, 32, (1, 0, 0))
    p.lathe(0, .328, .105, [(-.108, .128), (.108, .128)], "black", 20, (1, 0, 0))
    p.tube((-.235, 1.011, -.419), (.235, 1.011, -.419), .018, "steel")
    p.box(0, 1.063, -.423, .167, .102, .126, "black")
    for d in (-1, 1):
        p.lathe(0, .331, -.226, [(.106, .201), (.119, .189), (.124, .071)],
                "pipe" if dark else "wheel", 24, (d, 0, 0))
        p.tube((d*.106, .328, .105), (d*.149, .328+d*.163, .105), .014, "steel")
        p.box(d*.191, .328+d*.163, .105, .102, .037, .083, "rubber")
        p.tube((d*.223, 1.011, -.419), (d*.189, 1.238, -.355), .018, "steel")
        p.tube((d*.19, 1.223, -.361), (d*.169, 1.256, -.123), .023, "rubber")
    p.place(1.5+dark*1.2, 0, -1.8)


def multi_gym():
    p = Part("WeightStation")
    for z in (-.61, .561):
        p.box(0, .041, z, 1.181, .082, .126, "pipe")
    p.box(0, .086, 0, .109, .1, 1.513, "pipe")
    for d in (-1, 1):
        x = d*.245
        p.tube((d*.164, .08, -.526), (d*.164, 2.159, -.526), .021, "steel")
        p.beam((x, .08, -.378), (x, 2.187, -.156), .081, .09, "pipe")
        p.beam((x, 1.31, -.239), (d*.563, 1.31, -.241), .074, .064, "black")
        p.tube((d*.526, 1.316, -.226), (d*.526, 1.271, .37), .028, "steel")
        p.tube((d*.526, 1.33, .37), (d*.526, 1.038, .37), .039, "rubber")
        p.tube((d*.505, 1.862, .486), (d*.777, 1.719, .486), .027, "rubber")
        p.tube((0, .295, .623), (d*.309, .295, .623), .078, "rubber", 16)
    p.box(0, 2.146, -.344, .597, .092, .598, "pipe")
    p.box(0, 2.17, .108, .092, .122, .968, "pipe")
    for i in range(16):
        p.box(0, .164+i*.052, -.527, .436, .046, .208, "black")
    p.tube((0, .936, -.527), (0, 2.227, -.527), .009, "rubber", 6)
    p.tube((0, 2.227, -.527), (0, 2.227, .486), .009, "rubber", 6)
    p.tube((0, 2.227, .486), (0, 1.862, .486), .009, "rubber", 6)
    p.tube((-.52, 1.862, .486), (.52, 1.862, .486), .021, "steel")
    p.beam((0, .537, -.056), (0, 1.413, -.131), .374, .12, "rubber")
    for y, z in [(.68, -.23), (1.283, -.188)]:
        p.box(0, y, z, .522, .065, .222, "pipe")
    p.board(0, .486, .209, .378, .492, .091, .08, "rubber")
    p.box(0, .295, .217, .092, .319, .091, "pipe")
    p.box(0, .262, .623, .087, .277, .087, "pipe")
    p.place(4, 0, -1.8)


def seating():
    p = Part("PressBench")
    for z, h in [(-.658, .568), (.638, .242)]:
        p.tube((-.287, .037, z), (.287, .037, z), .032, "pipe")
        p.tube((0, .042, z), (0, h, z), .032, "pipe")
        for d in (-1, 1):
            p.tube((.227*d, .037, z), (.313*d, .037, z), .037, "rubber")
    p.beam((0, .611, -.781), (0, .235, .723), .082, .078, "black")
    for i in range(7):
        s = (i-3)*.195
        p.beam((0, .518-s*.25, s-.092), (0, .472-s*.25, s+.092), .39, .082, "cushion")
    p.tube((0, .517, -.646), (0, .864, -.742), .034, "steel")
    for d in (-1, 1):
        p.tube((d*.03, .842, -.739), (d*.262, .842, -.739), .064, "rubber")
    p.place(-3, 0, .8)
    p = Part("MouldedSeat")
    p.board(0, .42, 0, .466, .432, .048, .051, "tub")
    p.beam((0, .407, -.178), (0, .493, -.222), .46, .045, "tub")
    p.beam((0, .479, -.218), (0, .797, -.279), .451, .038, "tub")
    for d in (-1, 1):
        p.box(d*.152, .36, 0, .036, .086, .382, "black")
    p.place(-1, 0, .8)
    p = Part("Swivel")
    p.lathe(0, 0, 0, [(.061, .044), (.212, .044), (.214, .029), (.436, .029)], "steel", 12)
    for i in range(5):
        x, z = .291*math.sin(math.tau*i/5), .291*math.cos(math.tau*i/5)
        p.beam((0, .144, 0), (x, .066, z), .042, .043, "black")
        p.lathe(x, .036, z, [(-.027, .036), (.027, .036)], "rubber", 12, (z, 0, -x))
    p.board(0, .451, 0, .493, .473, .09, .081, "black")
    p.beam((0, .426, .214), (0, .698, .268), .059, .046, "pipe")
    p.beam((0, .59, .234), (0, 1.039, .302), .447, .068, "black")
    for d in (-1, 1):
        p.box(.251*d, .536, .07, .03, .226, .045, "pipe")
        p.board(.251*d, .649, .041, .052, .32, .037, .019, "rubber")
    p.place(0, 0, .8)


# The high school classroom in the 2026 SDU visit photos has suspended
# louvres and a round green clock. Hands share the campus timetable in game.
def teaching():
    p = Part("LouvreLight")
    p.board(0, .041, 0, 1.247, .282, .064, .016, "enamel")
    p.box(0, -.004, 0, 1.204, .029, .247, "head")
    for d in (-1, 1):
        p.box(0, -.002, d*.132, 1.236, .038, .012, "enamel")
        p.box(d*.609, -.002, 0, .015, .039, .251, "enamel")
        p.box(0, -.011, d*.041, 1.212, .028, .006, "steel")
        p.tube((.493*d, .071, 0), (.493*d, .353, 0), .007, "pipe", 8)
        p.lathe(.493*d, .337, 0, [(0, .034), (.018, .041)], "enamel", 10)
    for i in range(-9, 10):
        p.box(i*.061, -.0125, 0, .006, .019, .258, "steel")
    p.place(3.8, 2.52, -1.38)
    p = Part("WallClock")
    p.lathe(0, 0, 0, [(0, .212), (.044, .218), (.058, .211)], "clockRim", 48, (0, 0, 1))
    p.lathe(0, 0, 0, [(.057, .197), (.061, .197)], "clockGreen", 48, (0, 0, 1))
    for i in range(12):
        a = math.tau*i/12
        d = (.15 if i % 3 == 0 else .163)
        p.tube((d*math.sin(a), d*math.cos(a), .063),
               (.183*math.sin(a), .183*math.cos(a), .063), .004, "linen", 6)
    p.lathe(0, 0, 0, [(.061, .009), (.082, .009)], "clockRim", 12, (0, 0, 1))
    p.place(4.94, 2, -1.38)


def study():
    p = Part("Bookends")
    p.box(0, .006, 0, .216, .012, .184, "ocean")
    for d in (-1, 1):
        p.box(d*.099, .071, 0, .009, .136, .142, "ocean")
    for i, key in enumerate(["jade", "salmon", "ocean", "linen", "jade", "denim", "salmon"]):
        x = (i-3)*.026
        h, d = .204+(i*37 % 73)/1000, .151+.011*(i % 3)
        p.box(x, h/2+.01, 0, .024, h, d, key)
        p.box(x, h+.008, 0, .019, .009, d-.009, "paper")
        p.box(x, h-.048, d/2, .015, .057, .003, "paper")
    p.place(-.71, 0, 2.35)

    p = Part("PenCup")
    p.lathe(0, 0, 0, [(0, .039), (.102, .047), (.112, .044)], "jade", 12)
    p.lathe(0, 0, 0, [(.111, .041), (.114, .041)], "rubber", 12)
    for i, key in enumerate(["ocean", "salmon", "valve", "linen", "black", "denim"]):
        x, z = .031*math.cos(i*math.pi/3), .031*math.sin(i*math.pi/3)
        p.tube((x*.81, .106, z*.81), (x*1.47, .162+.013*(i*3 % 5), z*1.47), .005, key, 6)
    p.place(-.36, 0, 2.35)

    p = Part("DeskFan")
    p.lathe(0, 0, 0, [(0, .082), (.018, .077), (.028, .039)], "enamel", 16)
    p.box(0, .11, -.026, .026, .176, .023, "pipe")
    p.lathe(0, .199, 0, [(-.054, .074), (-.036, .108), (.015, .108),
                         (.016, .101), (.018, .099)], "ocean", 24, (0, 0, 1))
    p.lathe(0, .199, 0, [(.012, .11), (.03, .106), (.031, .101), (.009, .097)], "enamel", 24, (0, 0, 1))
    for i in range(24):
        a = i*math.tau/24
        p.beam((.018*math.sin(a), .199+.018*math.cos(a), .045),
               (.104*math.sin(a), .199+.104*math.cos(a), .028), .003, .003, "enamel")
    p.tube((0, .199, .016), (0, .199, .051), .022, "pipe", 12)
    p.place(.07, 0, 2.35)


def curtain():
    p = Part("WindowDrape")
    # Two layers meet at the hems. The pleats narrow into the tieback at waist height.
    n = 21
    count = n*2
    for y, width, depth in [(0, .162, .037), (.81, .069, .019), (1.26, .149, .03), (2.38, .244, .046)]:
        start = len(p.vertices)
        for side in (1, -1):
            for i in (range(n) if side == 1 else reversed(range(n))):
                t = i/(n-1)
                p.vertices.append(xyz((2*t-1)*width, y, depth*math.sin(t*10*math.pi)+.005*side))
        if start:
            for i in range(count):
                a, b = start+i, start+(i+1) % count
                p.faces.append((a-count, b-count, b, a))
    for i in range(n-1):
        a, b = i, count-1-i
        p.faces.append((a, b, b-1, a+1))
        p.faces.append((start+a, start+a+1, start+b-1, start+b))
    p.keys = ["curtain"]*len(p.faces)
    p.board(0, .81, 0, .166, .065, .074, .018, "tieback")
    p.place(1.38, 0, 2.35)


def accessories():
    p = Part("LunchTin")
    p.board(0, .004, 0, .244, .173, .008, .014, "tray")
    for d in (-1, 1):
        p.beam((0, .004, d*.083), (0, .041, d*.096), .244, .005, "tray")
        p.beam((d*.119, .004, 0), (d*.132, .041, 0), .178, .005, "tray")
        p.box(d*.132, .042, 0, .012, .004, .198, "steel")
        p.box(0, .042, d*.096, .262, .004, .011, "steel")
    p.place(.82, .78, .8)
    p = Part("Thermos")
    p.lathe(0, 0, 0, [(0, .079), (.019, .082), (.287, .082), (.328, .049)], "valve", 20)
    p.lathe(0, 0, 0, [(.322, .05), (.365, .051), (.373, .047)], "enamel", 20)
    p.lathe(0, .139, 0, [(0, .081), (.002, .085), (.016, .085), (.018, .081)], "steel", 20)
    for y in (.088, .278):
        p.box(-.102, y, 0, .072, .023, .031, "enamel")
    p.box(-.13, .18, 0, .02, .194, .036, "enamel")
    p.place(1.32, 0, .8)
    p = Part("Quilt")
    for i in range(3):
        p.board(0, .039+.075*i, .003*(i%2), .611, .431, .081, .059, "denim")
        p.board(0, .04+.075*i, -.161, .603, .112, .042, .038, "linen")
    for d in (-1, 1):
        p.box(d*.163, .231, .002, .013, .003, .412, "linen")
    p.place(2.061, 0, .8)
    p = Part("Fan")
    p.lathe(0, 0, 0, [(0, .088), (.048, .127), (.102, .13), (.143, .063),
                      (.157, .015), (.42, .015), (.48, .072)], "enamel", 16)
    for i in range(3):
        angle = math.tau*i/3
        p.beam((.085*math.cos(angle), .07, .085*math.sin(angle)),
               (.634*math.cos(angle), .055, .634*math.sin(angle)), .128, .014, "enamel")
    p.place(3.75, 2.5, .8)


chemistry()
workstation()
cycle(False)
cycle(True)
multi_gym()
seating()
teaching()
study()
curtain()
accessories()
finish(out, "fixtures")
