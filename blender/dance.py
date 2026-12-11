# STATION 09 — CAM 07: Operatör odanın ortasında garip, sert, ritimsiz dans eder; birden donar, başı yana düşer. Yüz yok: kapüşon içi karanlık.
# blender -b -P dance.py -- <out_dir> <samples> [kareler "0,40" | "a-b"; ya da SHOTS]   8 fps, 112 kare = 14 sn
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

C = Vector((0.15, -0.1))
step = lambda t, n: math.floor(t * n) / n          # kesik kesik zaman: kukla gibi
def pose(t):
    while mb.elements: mb.elements.remove(mb.elements[0])
    on = seg(t, 1.4, 1.8) * (1 - seg(t, 10.0, 10.1))     # 10,0 sn: bıçak gibi donar
    tq = step(t, 3) if t < 6 else t                        # önce kesik, sonra akıcı (daha kötü)
    s = math.sin(tq * 5.2) * on; c = math.cos(tq * 2.6) * on
    yaw = math.radians(-160) + step(min(max(t - 1.4, 0), 8.6), 1.5) * 0.35   # kesik kesik kendi etrafında döner
    H = []
    for sd, y in ((1, 0.12), (-1, -0.12)):
        kn = 0.9 * max(0, s * sd) * on; sw = 0.25 * max(0, s * sd) * on   # sırayla diz kaldırır (tören adımı gibi)
        hip = Vector((0, y, 0)); k, f = leg(hip, sw, kn); H.append((hip, k, f))
    z = -min(f.z for _, _, f in H) + 0.05; up = Vector((0, 0, z))
    for hip, k, f in H:
        limb(hip + up, k + up, 0.092, 0.07, 8); limb(k + up, f + up, 0.07, 0.055, 8); limb(f + up, f + up + Vector((0.15, 0, -0.01)), 0.06, 0.045, 4)
    sway = 0.13 * c; ch = Vector((0.02, sway, 0.47)) + up
    limb(up + Vector((0, 0, -0.12)), ch, 0.14, 0.15, 8)
    limb(ch + Vector((0, -0.19, 0.02)), ch + Vector((0, 0.19, 0.02)), 0.1, 0.1, 7)
    for sd, y in ((1, 0.25), (-1, -0.25)):
        # kollar dirsekten bükülmeden yukarı-aşağı kalkar, iki kol aynı anda (yanlış)
        a = (1.2 + 1.0 * math.sin(tq * 2.6 + (0.0 if sd > 0 else 0.4))) * on
        sh = ch + Vector((0, y, 0)); d = Vector((0, 0.35 * sd * math.sin(a * 0.5), -math.cos(a))); d.normalize()
        el = sh + d * 0.3; limb(sh, el, 0.075, 0.062, 6); limb(el, el + d * 0.34, 0.06, 0.042, 7)
    tilt = 0.25 * math.sin(step(t, 2) * 3.1) * on + (1.05 * seg(t, 10.2, 10.35) if t >= 10 else 0)   # sonda baş omza düşer
    nk = ch + Vector((0.02, 0, 0.1)); hd = nk + Vector((0.05, math.sin(tilt) * 0.2, math.cos(tilt) * 0.2)); limb(nk, hd, 0.08, 0.1, 4); ball(hd, 0.135, (1.0, 0.85, 1.1))
    ob.location = (C.x, C.y, 0); ob.rotation_euler = (0, 0, yaw)

if "-" in SEL: a, b = map(int, SEL.split("-")); F = range(a, b + 1)
else: F = [int(x) for x in SEL.split(",")]
for f in F:
    fp = os.path.join(OUT, f"{f:04d}.png")
    if os.path.exists(fp): continue
    pose(f / FPS); sc.render.filepath = fp; bpy.ops.render.render(write_still=True); print("OK", f, flush=True)
