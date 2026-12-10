# STATION 09 — CAM 07: Operatör odada yürür (insanı taklit eden, hafif yanlış yürüyüş). Yüz yok: kapüşon içi karanlık.
# blender -b -P walk.py -- <out_dir> <samples> [kareler "0,40" | "a-b"; ya da SHOTS]   8 fps, 112 kare = 14 sn
import bpy, math, os, subprocess, sys
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
OUT, SAMPLES = A[0], int(A[1]); SEL = (A[2] if len(A) > 2 else "") or os.environ.get("SHOTS") or "0-111"
BLEND = os.environ.get("BLEND", "/tmp/room4.blend")
if not os.path.exists(BLEND):   # çiftlikte: hazır oda sahnesi artgen-cache dalından
    subprocess.run("git fetch -q --depth 1 origin artgen-cache && git show FETCH_HEAD:blender/room4/room.blend > " + BLEND, shell=True, check=True)
os.makedirs(OUT, exist_ok=True); bpy.ops.wm.open_mainfile(filepath=BLEND)
sc = bpy.context.scene; O = bpy.data.objects; FPS = 8
for o in O:
    if o.name.startswith("fig_"): o.hide_render = True
for n in ("seat", "back", "post"): O[n].hide_render = False; O[n].rotation_euler.z = math.radians(35)   # az önce kalkılmış
O["door"].rotation_euler.z = math.radians(-8)   # .blend açık kapıyla kayıtlı; kapat
sc.camera = O["cam07_back"]; sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4; sc.render.resolution_x, sc.render.resolution_y = 960, 540; sc.render.use_persistent_data = True

cloth = bpy.data.materials["hood"]
mb = bpy.data.metaballs.new("walker"); mb.resolution = 0.03; mb.render_resolution = 0.016; mb.threshold = 0.5
ob = bpy.data.objects.new("walker", mb); sc.collection.objects.link(ob); mb.materials.append(cloth)
def limb(a, b, r0, r1, n):
    for k in range(n):
        t = k / (n - 1); e = mb.elements.new(type="BALL"); e.co = a.lerp(b, t); e.radius = (r0 + (r1 - r0) * t) * 1.75
def ball(c, r, s=(1, 1, 1)):
    e = mb.elements.new(type="ELLIPSOID"); e.co = c; e.radius = r * 1.6; e.size_x, e.size_y, e.size_z = s
def leg(hip, swing, knee):   # x: ileri; açılar rad
    k = hip + Vector((math.sin(swing) * 0.44, 0, -math.cos(swing) * 0.44)); s = swing - knee
    f = k + Vector((math.sin(s) * 0.44, 0, -math.cos(s) * 0.44)); return k, f
ease = lambda t: t * t * (3 - 2 * t)
def seg(t, a, b): return ease(min(1, max(0, (t - a) / (b - a))))

P0, P1, P2 = Vector((1.35, -0.35)), Vector((0.05, -0.05)), Vector((-1.45, 0.45))
def state(t):
    """konum, yön, adım fazı, donma-dizi, baş eğimi"""
    a, b = seg(t, 1.2, 5.6), seg(t, 8.2, 12.2)
    p = P0.lerp(P1, a) if t < 8 else P1.lerp(P2, b)
    d = (P1 - P0) if t < 8 else (P2 - P1); yaw = math.atan2(d.y, d.x)
    steps = a * 2.5 + b * 3.5                       # 5,6–8,2 sn: tek bacağı havada donar
    tilt = 0.62 * seg(t, 6.2, 6.6) * (1 - seg(t, 8.0, 8.3)) + 0.4 * seg(t, 13.0, 13.2)
    return p, yaw, steps * math.pi, tilt, seg(t, 0.8, 1.2) * (1 - seg(t, 12.2, 12.8))
def pose(t):
    while mb.elements: mb.elements.remove(mb.elements[0])
    p, yaw, ph, tilt, amp = state(t)
    s = math.sin(ph); H = []
    for sd, y in ((1, 0.1), (-1, -0.1)):
        sw = (0.42 * s * sd + 0.3 * max(0, s * sd)) * amp; kn = (0.12 + 1.15 * max(0, s * sd)) * amp   # diz fazla yükselir
        hip = Vector((0, y, 0)); k, f = leg(hip, sw, kn); H.append((hip, k, f))
    z = -min(f.z for _, _, f in H) + 0.05; up = Vector((0, 0, z))
    for hip, k, f in H:
        limb(hip + up, k + up, 0.092, 0.07, 8); limb(k + up, f + up, 0.07, 0.055, 8); limb(f + up, f + up + Vector((0.15, 0, -0.01)), 0.06, 0.045, 4)
    lean = 0.10 * amp; ch = Vector((lean * 0.9, 0, 0.47)) + up
    limb(up + Vector((0, 0, -0.12)), ch, 0.14, 0.15, 8)                                    # gövde (uzun mont)
    limb(ch + Vector((0, -0.19, 0.02)), ch + Vector((0, 0.19, 0.02)), 0.1, 0.1, 7)           # omuz
    for sd, y in ((1, 0.25), (-1, -0.25)):                                                # kollar bacakla AYNI yönde (yanlış)
        a = 0.5 * s * sd * amp; sh = ch + Vector((0, y, 0)); el = sh + Vector((math.sin(a) * 0.3, 0.02 * sd, -math.cos(a) * 0.3))
        limb(sh, el, 0.075, 0.062, 6); limb(el, el + Vector((math.sin(a + 0.1) * 0.33, 0, -math.cos(a + 0.1) * 0.33)), 0.06, 0.042, 7)   # kollar biraz uzun
    nk = ch + Vector((0.02, 0, 0.1)); hd = nk + Vector((0.05, math.sin(tilt) * 0.2, math.cos(tilt) * 0.2)); limb(nk, hd, 0.08, 0.1, 4); ball(hd, 0.135, (1.0, 0.85, 1.1))
    ob.location = (p.x, p.y, 0); ob.rotation_euler = (0, 0, yaw)

if "-" in SEL: a, b = map(int, SEL.split("-")); F = range(a, b + 1)
else: F = [int(x) for x in SEL.split(",")]
for f in F:
    fp = os.path.join(OUT, f"{f:04d}.png")
    if os.path.exists(fp): continue
    pose(f / FPS); sc.render.filepath = fp; bpy.ops.render.render(write_still=True); print("OK", f, flush=True)
