# STATION 09 — CAM 07 'WAVES AT THE CAMERA TOO LONG': figür pencere önünde kameraya dönük (yüz yok: kapüşonlu düz siluet),
# kolunu fazla yavaş kaldırır, metronom gibi değişmeyen ritimle ~8 sn el sallar; el havada birden durur, öbür kol da aynı
# pozisyona kalkar (taklit), baş omza düşer; tek karede yok olur. walk.py/still.py figürü.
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


P_STAND = Vector((-1.45, 0.45))
CAM = O["cam07_back"].matrix_world.translation
YAW = math.atan2(CAM.y - P_STAND.y, CAM.x - P_STAND.x)   # tam kameraya dönük (kol sallaması görüntüde yana açılır)
def arm(sh, sd, r, w):
    """r: kalkış 0..1, w: sallama açısı (rad); sd: taraf"""
    up = Vector((0, sd * 0.9, 0.45)).normalized(); down = Vector((0, 0.05 * sd, -1)).normalized()
    du = down.lerp(up, r).normalized(); el = sh + du * 0.32
    fr = Vector((0, sd * math.sin(w), math.cos(w))); df = down.lerp(fr, r).normalized()
    limb(sh, el, 0.075, 0.062, 6); limb(el, el + df * 0.4, 0.06, 0.042, 7)
def state(t):
    """görünür mü, sallayan kol kalkışı, sallama açısı, öbür kol kalkışı, baş eğimi"""
    if t >= 12.6: return False, 0, 0, 0, 0                                # KESME: yok
    r = seg(t, 1.5, 3.6)                                                    # fazla yavaş kalkış
    w = 0.7 * math.sin(2 * math.pi * 0.9 * (min(t, 10.5) - 3.6)) if t > 3.6 else 0.0   # metronom; 10.5'te havada donar
    r2 = seg(t, 11.2, 11.7)                                                 # öbür kol aynı pozisyona (taklit)
    return True, r, w, r2, 0.75 * seg(t, 7.0, 10.0)
def pose(t):
    while mb.elements: mb.elements.remove(mb.elements[0])
    vis, r, w, r2, tilt = state(t); H = []
    for sd, y in ((1, 0.1), (-1, -0.1)):
        hip = Vector((0, y, 0)); k, f = leg(hip, 0.0, 0.0); H.append((hip, k, f))
    z = -min(f.z for _, _, f in H) + 0.05; up = Vector((0, 0, z))
    for hip, k, f in H:
        limb(hip + up, k + up, 0.092, 0.07, 8); limb(k + up, f + up, 0.07, 0.055, 8); limb(f + up, f + up + Vector((0.15, 0, -0.01)), 0.06, 0.045, 4)
    ch = Vector((0, 0, 0.47)) + up
    limb(up + Vector((0, 0, -0.12)), ch, 0.14, 0.15, 8)                                    # gövde (uzun mont)
    limb(ch + Vector((0, -0.19, 0.02)), ch + Vector((0, 0.19, 0.02)), 0.1, 0.1, 7)           # omuz
    arm(ch + Vector((0, 0.25, 0)), 1, r, w)                                               # sallayan kol (görüntüde aydınlık masaların önünde)
    arm(ch + Vector((0, -0.25, 0)), -1, r2, -0.7 if r2 > 0 else 0)                          # taklit eden kol
    nk = ch + Vector((0.02, 0, 0.1)); hd = nk + Vector((0.0, math.sin(tilt) * 0.2, math.cos(tilt) * 0.2)); limb(nk, hd, 0.08, 0.1, 4); ball(hd, 0.135, (1.0, 0.85, 1.1))
    ob.location = (P_STAND.x, P_STAND.y, 0); ob.rotation_euler = (0, 0, YAW); ob.hide_render = not vis

if "-" in SEL: a, b = map(int, SEL.split("-")); F = range(a, b + 1)
else: F = [int(x) for x in SEL.split(",")]
for f in F:
    fp = os.path.join(OUT, f"{f:04d}.png")
    if os.path.exists(fp): continue
    pose(f / FPS); sc.render.filepath = fp; bpy.ops.render.render(write_still=True); print("OK", f, flush=True)
