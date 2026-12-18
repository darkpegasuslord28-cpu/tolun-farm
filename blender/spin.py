# STATION 09 — CAM 07 'SPINS SLOWLY IN THE CHAIR': Operatör masada sırtı kameraya oturur; ayakla itmeden, motor gibi
# sabit ve fazla yavaş hızla sandalyeyle birlikte döner (~170°), yüzsüz kapüşonla kameraya bakar halde durur, minik bir
# seğirme; KESME: sandalye boş, hâlâ dönüyor. Yüz YOK (oda figürü fig_chair: düz kapüşon siluet). room4.blend.
# blender -b -P spin.py -- <out_dir> <samples> [kareler "0,40" | "a-b"; ya da SHOTS]   8 fps, 112 kare = 14 sn
import bpy, math, os, subprocess, sys
A = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
OUT, SAMPLES = A[0], int(A[1]); SEL = (A[2] if len(A) > 2 else "") or os.environ.get("SHOTS") or "0-111"
BLEND = os.environ.get("BLEND", "/tmp/room4.blend")
if not os.path.exists(BLEND):   # çiftlikte: hazır oda sahnesi artgen-cache dalından
    subprocess.run("git fetch -q --depth 1 origin artgen-cache && git show FETCH_HEAD:blender/room4/room.blend > " + BLEND, shell=True, check=True)
os.makedirs(OUT, exist_ok=True); bpy.ops.wm.open_mainfile(filepath=BLEND)
sc = bpy.context.scene; O = bpy.data.objects; FPS = 8
for o in O:
    if o.name.startswith("fig_"): o.hide_render = True
O["door"].rotation_euler.z = math.radians(-8)
sc.camera = O["cam07_back"]; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4; sc.render.resolution_x, sc.render.resolution_y = 960, 540; sc.render.use_persistent_data = True

# sandalye ekseni (room.py CH) etrafında dönen boş; oturan figür ve sandalye parçaları ona bağlı
from mathutils import Vector
_s = O["seat"]; _bb = [_s.matrix_world @ Vector(c) for c in _s.bound_box]   # .blend'de konum ağa gömülü olabilir → geometri merkezi
AX = (sum(v.x for v in _bb) / 8, sum(v.y for v in _bb) / 8, 0.0); print("pivot", AX, flush=True)
piv = bpy.data.objects.new("spin_pivot", None); sc.collection.objects.link(piv); piv.location = AX
bpy.context.view_layer.update()
FIG = O["fig_chair"]; FIG.hide_render = False
for n in ("seat", "back", "post", "fig_chair"):
    o = O[n]; o.rotation_euler.z = 0.0; mw = o.matrix_world.copy(); o.parent = piv; o.matrix_world = mw
BASEZ = FIG.location.z

ease = lambda t: t * t * (3 - 2 * t)
def seg(t, a, b): return ease(min(1, max(0, (t - a) / (b - a))))
def state(t):
    """dönüş açısı (derece), figür görünür mü, seğirme (m)"""
    if t < 2.5: return 0.0, True, 0.0                                            # sırtı kameraya, kıpırtısız
    if t < 9.5:                                                                   # sabit hız (ivme yok = insan değil)
        return 170.0 * (t - 2.5) / 7.0, True, 0.0
    if t < 12.2:                                                                  # kameraya bakar halde durur
        tw = 0.025 if 10.9 < t < 11.05 else 0.0                                   # tek kare seğirme
        return 170.0, True, tw
    return 170.0 + 9.0 * (t - 12.2), False, 0.0                                   # KESME: boş sandalye dönmeye devam
def pose(t):
    a, vis, tw = state(t)
    piv.rotation_euler.z = math.radians(-a); FIG.hide_render = not vis; FIG.location.z = BASEZ + tw

if "-" in SEL: a, b = map(int, SEL.split("-")); F = range(a, b + 1)
else: F = [int(x) for x in SEL.split(",")]
for f in F:
    fp = os.path.join(OUT, f"{f:04d}.png")
    if os.path.exists(fp): continue
    pose(f / FPS); sc.render.filepath = fp; bpy.ops.render.render(write_still=True); print("OK", f, flush=True)
