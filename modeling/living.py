"""Original common-area components in metres. Run with bpy or Blender --python."""
from pathlib import Path
from tempfile import TemporaryDirectory
import math
import sys
import bpy

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here))
from modules import Part, surface, finish

bpy.ops.wm.read_factory_settings(use_empty=True)
for key, rgb in dict(steel=0xA7B2AE, bunkFrame=0x47656A, slip=0xF3F1E8,
                     bedding=0xC3DBD5, quilt=0x5B7A70, drawer=0x9AAFAD,
                     tile=0xD9D7CA, dark=0x2E4548, porcelain=0xF5F7F7,
                     glass=0x47657A, amber=0xF1BF64, walnut=0xA57551,
                     pot=0xAB5944, green=0x557849, leafLight=0x84A35B).items():
    surface(key, rgb)


def bunk():
    bed = Part("SteelBunk")
    for s in (-1, 1):
        for t in (-1, 1):
            x, z = s*.444, t*.971
            bed.box(x, 1.047, z, .042, 2.034, .042, "bunkFrame")
            bed.box(x, .024, z, .057, .048, .057, "dark")
            bed.box(x, 2.074, z, .045, .025, .045, "steel")
        bed.box(s*.391, .171, -.061, .042, .306, 1.717, "drawer")
    bed.box(0, .175, 0, .77, .26, 1.79, "drawer")
    for z in (-.83, .83):
        bed.box(.407, .176, z*.52, .039, .247, .82, "bunkFrame")
        bed.box(.438, .217, z*.52, .028, .031, .19, "steel")
    for h in (.38, 1.57):
        bed.box(0, h, 0, .907, .084, 1.928, "bunkFrame")
        bed.board(0, h+.089, 0, .858, 1.881, .108, .042, "bedding")
        bed.board(0, h+.19, -.694, .604, .352, .098, .063, "slip")
        for n in range(3):
            bed.board(0, h+.186+n*.086, .637, .727-n*.018, .434, .086, .041, "quilt")
        for s in (-1, 1):
            bed.box(0, h+.32, s*.971, .847, .036, .041, "bunkFrame")
            for i in (-1, 0, 1):
                bed.box(i*.206, h+.16, s*.971, .024, .31, .025, "bunkFrame")
    for s in (-1, 1):
        for z in (-.862, -.397, .184):
            bed.box(s*.443, 1.812, z, .023, .443, .031, "bunkFrame")
        for y in (1.869, 2.025):
            bed.box(s*.443, y, -.339, .03, .036, 1.057, "bunkFrame")
    for z in (.393, .713):
        bed.box(.468, .949, z, .034, 1.424, .04, "steel")
    for n in range(5):
        bed.box(.465, .316+.276*n, .553, .037, .03, .34, "steel")
    bed.place(-4, 0, 0)


def locker():
    unit = Part("LockerPair")
    unit.box(0, .899, 0, .882, 1.795, .489, "drawer")
    for s in (-1, 1):
        x = s*.218
        unit.box(x, .915, .253, .425, 1.703, .021, "porcelain")
        unit.box(x-s*.148, .955, .278, .035, .194, .037, "bunkFrame")
        for i in range(3):
            for y in (.196, 1.545):
                unit.box(x, y+i*.043, .266, .224, .016, .009, "dark")
        unit.box(x, 1.345, .269, .172, .091, .014, "steel")
        unit.box(x, 1.345, .28, .155, .074, .011, "slip")
    unit.place(-2, 0, 0)


def laundry():
    washer = Part("LaundryDrum")
    washer.board(0, .426, 0, .685, .66, .852, .048, "porcelain")
    washer.board(0, .871, 0, .713, .691, .049, .037, "drawer")
    washer.box(0, .755, .336, .617, .114, .022, "bunkFrame")
    washer.box(-.184, .757, .356, .152, .064, .023, "glass")
    washer.lathe(0, .379, .337, [(0,.246),(.023,.263),(.069,.255),(.082,.236)], "steel", 22, (0,0,1))
    washer.lathe(0, .379, .417, [(0,.213),(.028,.191),(.038,.129)], "glass", 22, (0,0,1))
    washer.lathe(.16,.759,.342,[(0,.042),(.042,.042)], "drawer", 12,(0,0,1))
    for n in range(3):
        washer.box(-.045+n*.039,.761,.35,.017,.012,.009,"amber")
    washer.place(0, 0, 0)


def trough():
    unit = Part("WashStation")
    unit.box(0, .716, 0, 1.769, .107, .635, "porcelain")
    for s in (-1,1):
        unit.box(0, .824, s*.292, 1.755, .168, .053, "tile")
        unit.box(s*.847, .824, 0, .058, .168, .571, "porcelain")
        unit.box(s*.736, .347, 0, .122, .687, .544, "tile")
        x=s*.428
        unit.lathe(x,.011,.017,[(0,.036),(.651,.036),(.674,.059)],"steel",10)
        unit.tube((x,.872,-.252),(x,1.143,-.252),.022,"steel")
        unit.tube((x,1.143,-.252),(x,1.143,-.027),.023,"steel")
        unit.tube((x,1.143,-.025),(x,1.101,-.025),.024,"steel")
        unit.box(x,1.173,-.241,.112,.029,.061,"drawer")
        unit.lathe(x,.768,.012,[(0,.049),(.007,.048)],"dark",12)
    unit.place(2, 0, 0)


def plant():
    unit = Part("NurseryPot")
    unit.lathe(0,0,0,[(0,.124),(.194,.164),(.208,.184),(.238,.184)],"pot",12)
    unit.lathe(0,.235,0,[(0,.159),(.008,.159)],"walnut",12)
    for i in range(8):
        a=i*math.tau/8
        r=.14+(i%3)*.04
        x,z=math.cos(a)*r,math.sin(a)*r
        y=.37+(i%3)*.054
        unit.beam((0,.237,0),(x*.41,y,z*.41),.012,.01,"green")
        unit.beam((x*.38,y,z*.38),(x,y+.103,z),.087,.014,"green" if i%2 else "leafLight")
    unit.place(4,0,0)


bunk()
locker()
laundry()
trough()
plant()
with TemporaryDirectory(dir=here) as scratch:
    staged = Path(scratch)
    finish(staged, "living")
    for ext in ("blend","glb"):
        src = staged/("living."+ext)
        assert src.stat().st_size > 4096
        (here/src.name).hardlink_to(src)

