# STATION 09 — gözlemci odası (Blender, Cycles CPU). blender -b -P room.py -- <out_dir> [samples]
# Dokular/modeller: Poly Haven (CC0). Ekran görüntüleri: inputs/room/*.jpg (kendi kliplerimiz).
import bpy, bmesh, sys, os, json, math, urllib.request, random
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "/tmp/room"
SAMPLES = int(argv[1]) if len(argv) > 1 else 96
os.makedirs(OUT, exist_ok=True)
CACHE = "/tmp/ph"; os.makedirs(CACHE, exist_ok=True)
UA = {"User-Agent": "tolun-farm-station09"}
random.seed(9)

def get(url, path=None):
    path = path or os.path.join(CACHE, url.split("/")[-1].split("?")[0])
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
            open(path, "wb").write(r.read())
    return path

def getj(url): return json.load(open(get(url, os.path.join(CACHE, url.replace("/", "_").replace(":", "")[-90:] + ".json"))))

CREDITS = []
ASSETS = {}
def assets(t):
    if t not in ASSETS: ASSETS[t] = getj(f"https://api.polyhaven.com/assets?t={t}")
    return ASSETS[t]

def pick(t, want, avoid=()):
    A = assets(t); best = None
    for i, a in A.items():
        s = (i + " " + a.get("name", "") + " " + " ".join(a.get("tags", [])) + " " + " ".join(a.get("categories", []))).lower()
        if any(x in s for x in avoid): continue
        sc = sum(3 if w in i.lower() else 1 for w in want if w in s)
        if sc and (best is None or sc > best[0] or (sc == best[0] and i < best[1])): best = (sc, i)
    if best: CREDITS.append(f"{best[1]} (Poly Haven, CC0)")
    return best[1] if best else None

# ---------- sahne temizliği ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6
sc.render.resolution_x, sc.render.resolution_y = 1280, 720
try: sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"
except Exception: sc.view_settings.view_transform = "Filmic"
sc.view_settings.exposure = 0.0
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.004, 0.006, 0.01, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.3

# ---------- malzemeler ----------
def pbr(name, tid, scale=1.0, tint=None, rough_mul=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links; b = N["Principled BSDF"]
    if not tid:
        b.inputs["Base Color"].default_value = tint or (0.2, 0.2, 0.2, 1); return m
    F = getj(f"https://api.polyhaven.com/files/{tid}")
    tc = N.new("ShaderNodeTexCoord"); mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale)
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    def tex(key, col=True):
        if key not in F: return None
        r = F[key].get("1k") or F[key].get("2k"); u = r["jpg"]["url"] if "jpg" in r else r["png"]["url"]
        t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(get(u, os.path.join(CACHE, tid + "_" + u.split("/")[-1])))
        t.projection = "BOX"; t.projection_blend = 0.3
        if not col: t.image.colorspace_settings.name = "Non-Color"
        L.new(mp.outputs["Vector"], t.inputs["Vector"]); return t
    d = tex("Diffuse")
    if d:
        if tint:
            mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = 1
            L.new(d.outputs["Color"], mix.inputs[6]); mix.inputs[7].default_value = tint; L.new(mix.outputs[2], b.inputs["Base Color"])
        else: L.new(d.outputs["Color"], b.inputs["Base Color"])
    r = tex("Rough", False)
    if r:
        mt = N.new("ShaderNodeMath"); mt.operation = "MULTIPLY"; mt.inputs[1].default_value = rough_mul
        L.new(r.outputs["Color"], mt.inputs[0]); L.new(mt.outputs[0], b.inputs["Roughness"])
    n = tex("nor_gl", False)
    if n:
        nm = N.new("ShaderNodeNormalMap"); L.new(n.outputs["Color"], nm.inputs["Color"]); L.new(nm.outputs["Normal"], b.inputs["Normal"])
    return m

def flat(name, col, rough=0.5, metal=0.0, emit=None, es=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = col; b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = emit; b.inputs["Emission Strength"].default_value = es
    return m

T_WALL = pick("textures", ["plaster", "painted", "wall"], ("brick", "stone", "tiles"))
T_FLOOR = pick("textures", ["floor", "worn", "laminate", "linoleum"], ("tiles", "grass", "rock", "ground"))
T_WOOD = pick("textures", ["wood", "table", "veneer"], ("floor", "planks", "bark", "log"))
T_CEIL = pick("textures", ["ceiling", "acoustic"], ()) or T_WALL
M_WALL = pbr("wall", T_WALL, 0.6, (0.55, 0.58, 0.52, 1))
M_FLOOR = pbr("floor", T_FLOOR, 0.5, (0.5, 0.48, 0.45, 1))
M_WOOD = pbr("wood", T_WOOD, 1.2, (0.55, 0.42, 0.3, 1), 1.1)
M_CEIL = pbr("ceil", T_CEIL, 0.8, (0.6, 0.6, 0.6, 1))
M_PLAS = flat("plastic", (0.16, 0.15, 0.13, 1), 0.55)
M_BEIGE = flat("beige", (0.2, 0.18, 0.14, 1), 0.55)
M_METAL = flat("metal", (0.25, 0.25, 0.25, 1), 0.35, 0.8)

def box(name, loc, size, mat, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mo = o.modifiers.new("b", "BEVEL"); mo.width = bevel; mo.segments = 3
    o.data.materials.append(mat); return o

# ---------- oda (x: sağ, y: ileri, z: yukarı) — 4.6 x 4.2 x 2.55 ----------
RW, RD, RH = 4.6, 4.2, 2.55
box("floor", (0, 0, -0.05), (RW, RD, 0.1), M_FLOOR)
box("ceil", (0, 0, RH + 0.05), (RW, RD, 0.1), M_CEIL)
box("wall_f", (0, RD / 2 + 0.05, RH / 2), (RW, 0.1, RH), M_WALL)
box("wall_b", (0, -RD / 2 - 0.05, RH / 2), (RW, 0.1, RH), M_WALL)
box("wall_r", (RW / 2 + 0.05, 0, RH / 2), (0.1, RD, RH), M_WALL)
# sol duvar: pencere boşluğu (y -0.2..1.2, z 1.0..2.0)
WY0, WY1, WZ0, WZ1 = -0.3, 1.3, 1.0, 2.0
for nm, cy, sy, cz, sz in [("wl_a", (-RD / 2 + WY0) / 2, WY0 + RD / 2, RH / 2, RH), ("wl_b", (WY1 + RD / 2) / 2, RD / 2 - WY1, RH / 2, RH),
                           ("wl_c", (WY0 + WY1) / 2, WY1 - WY0, WZ0 / 2, WZ0), ("wl_d", (WY0 + WY1) / 2, WY1 - WY0, (WZ1 + RH) / 2, RH - WZ1)]:
    box(nm, (-RW / 2 - 0.05, cy, cz), (0.1, sy, sz), M_WALL)
# pencere çerçevesi + kirli cam + dışarıda sis (soğuk mavi ışık)
for nm, loc, s in [("wf1", (-RW / 2, (WY0 + WY1) / 2, WZ0), (0.14, WY1 - WY0, 0.05)), ("wf2", (-RW / 2, (WY0 + WY1) / 2, WZ1), (0.14, WY1 - WY0, 0.05)),
                   ("wf3", (-RW / 2, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2), (0.1, WY1 - WY0, 0.03)), ("wf4", (-RW / 2, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2), (0.1, 0.03, WZ1 - WZ0))]:
    box(nm, loc, s, M_BEIGE)
glass = bpy.data.materials.new("glass"); glass.use_nodes = True; gb = glass.node_tree.nodes["Principled BSDF"]
gb.inputs["Transmission Weight"].default_value = 0.85; gb.inputs["Roughness"].default_value = 0.35; gb.inputs["Base Color"].default_value = (0.6, 0.65, 0.62, 1)
box("glass", (-RW / 2 - 0.02, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2), (0.01, WY1 - WY0, WZ1 - WZ0), glass)
fog = flat("fogout", (0, 0, 0, 1), 1, 0, (0.32, 0.42, 0.55, 1), 0.9)
box("outside", (-RW / 2 - 1.2, (WY0 + WY1) / 2, 1.4), (0.05, 4, 3), fog)
bpy.ops.object.light_add(type="AREA", location=(-RW / 2 - 0.3, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2), rotation=(0, math.radians(90), 0))
L = bpy.context.object; L.data.energy = 55; L.data.size = 1.4; L.data.color = (0.55, 0.68, 0.9)

# arka duvarda kapı (CAM 07 için) — biraz aralık
box("door_frame_l", (1.2, -RD / 2 + 0.02, 1.02), (0.07, 0.12, 2.04), M_BEIGE)
box("door_frame_r", (2.12, -RD / 2 + 0.02, 1.02), (0.07, 0.12, 2.04), M_BEIGE)
box("door_frame_t", (1.66, -RD / 2 + 0.02, 2.06), (1.0, 0.12, 0.07), M_BEIGE)
door = box("door", (1.66, -RD / 2 + 0.06, 1.01), (0.86, 0.045, 2.0), pbr("doorm", T_WOOD, 1.0, (0.35, 0.3, 0.25, 1)))
door.rotation_euler.z = math.radians(-8)
box("dark_beyond", (1.66, -RD / 2 - 0.4, 1.0), (1.0, 0.05, 2.0), flat("void", (0.005, 0.005, 0.005, 1), 1))
box("knob", (2.0, -RD / 2 + 0.12, 1.0), (0.05, 0.06, 0.05), M_METAL)

# ---------- masa (ön duvar boyunca) ----------
DY = RD / 2 - 0.45
box("desk_top", (0, DY, 0.76), (3.8, 0.8, 0.05), M_WOOD, 0.01)
for x in (-1.85, -0.6, 0.6, 1.85): box(f"desk_leg{x}", (x, DY, 0.37), (0.06, 0.7, 0.74), M_METAL)
box("shelf", (0, RD / 2 - 0.22, 1.24), (3.8, 0.38, 0.04), M_WOOD, 0.01)
for x in (-1.88, 1.88): box(f"shelf_s{x}", (x, RD / 2 - 0.22, 1.0), (0.04, 0.38, 0.48), M_WOOD)

# ---------- CRT monitörler: ekran = kendi kliplerimizden kare ----------
SCR = sorted(f for f in os.listdir(os.environ.get("SCREENS", "/tmp/screens")) if f.endswith(".jpg")) if os.path.isdir(os.environ.get("SCREENS", "/tmp/screens")) else []
def screen_mat(i):
    m = bpy.data.materials.new(f"scr{i}"); m.use_nodes = True; N, Lk = m.node_tree.nodes, m.node_tree.links
    N.remove(N["Principled BSDF"]); out = N["Material Output"]
    em = N.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 0.45
    if SCR:
        t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(os.path.join(os.environ.get("SCREENS", "/tmp/screens"), SCR[i % len(SCR)]))
        hsv = N.new("ShaderNodeHueSaturation"); hsv.inputs["Saturation"].default_value = 0.35
        Lk.new(t.outputs["Color"], hsv.inputs["Color"]); Lk.new(hsv.outputs["Color"], em.inputs["Color"])
    else: em.inputs["Color"].default_value = (0.35, 0.5, 0.6, 1)
    gl = N.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.12
    ad = N.new("ShaderNodeAddShader"); Lk.new(em.outputs[0], ad.inputs[0]); Lk.new(gl.outputs[0], ad.inputs[1]); Lk.new(ad.outputs[0], out.inputs[0])
    return m

def crt(i, x, y, z, s=1.0, body=M_BEIGE):
    W, H, D = 0.42 * s, 0.36 * s, 0.4 * s
    box(f"crt{i}_body", (x, y + D * 0.1, z + H / 2), (W, D, H), body, 0.02 * s)
    box(f"crt{i}_back", (x, y + D * 0.55, z + H / 2), (W * 0.7, D * 0.5, H * 0.75), body, 0.03 * s)
    bezel = box(f"crt{i}_bezel", (x, y - D * 0.4 + 0.004, z + H / 2), (W * 0.86, 0.01, H * 0.8), M_PLAS)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y - D * 0.4 - 0.004, z + H / 2), rotation=(math.radians(90), 0, 0))
    p = bpy.context.object; p.name = f"crt{i}_screen"; p.scale = (W * 0.74, H * 0.66, 1); bpy.ops.object.transform_apply(scale=True)
    p.data.materials.append(screen_mat(i))
    bpy.ops.object.light_add(type="AREA", location=(x, y - D * 0.4 - 0.03, z + H / 2), rotation=(math.radians(90), 0, 0))
    l = bpy.context.object; l.data.energy = 2.5 * s; l.data.size = W * 0.7; l.data.color = (0.6, 0.75, 0.85)

MON = [(-1.3, DY + 0.05, 0.785, 1.0), (-0.45, DY + 0.05, 0.785, 1.05), (0.45, DY + 0.05, 0.785, 1.05), (1.3, DY + 0.05, 0.785, 1.0),
       (-0.9, RD / 2 - 0.25, 1.265, 0.8), (0.0, RD / 2 - 0.25, 1.265, 0.8), (0.9, RD / 2 - 0.25, 1.265, 0.8)]
for i, (x, y, z, s) in enumerate(MON):
    crt(i, x, y, z, s, M_BEIGE if i % 3 else M_PLAS)

# klavye, kâğıt, kahve, telefon, masa lambası
for x in (-0.45, 0.45): box(f"kb{x}", (x, DY - 0.28, 0.795), (0.44, 0.15, 0.025), M_BEIGE, 0.005)
paper = flat("paper", (0.38, 0.36, 0.31, 1), 0.85)
for k in range(5):
    o = box(f"paper{k}", (random.uniform(-1.6, 1.6), DY - 0.25 + random.uniform(-0.05, 0.08), 0.787 + k * 0.001), (0.21, 0.297, 0.001), paper); o.rotation_euler.z = random.uniform(-0.5, 0.5)
bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=0.1, location=(1.0, DY - 0.2, 0.835)); bpy.context.object.data.materials.append(flat("mug", (0.5, 0.48, 0.44, 1), 0.3))
box("phone", (-1.05, DY - 0.2, 0.815), (0.2, 0.22, 0.07), M_PLAS, 0.01)
box("lamp_base", (1.65, DY - 0.05, 0.8), (0.14, 0.14, 0.03), M_METAL)
box("lamp_arm", (1.62, DY - 0.05, 1.0), (0.02, 0.02, 0.4), M_METAL)
bpy.ops.object.light_add(type="SPOT", location=(1.5, DY - 0.1, 1.2), rotation=(math.radians(25), 0, math.radians(30)))
l = bpy.context.object; l.data.energy = 25; l.data.spot_size = math.radians(70); l.data.color = (1.0, 0.72, 0.45); l.data.shadow_soft_size = 0.05

# sandalye (boş; POV'de görünmez, CAM 07'de görünür)
CH = (0.0, DY - 1.05, 0)
box("seat", (CH[0], CH[1], 0.48), (0.5, 0.48, 0.07), M_PLAS, 0.02)
o = box("back", (CH[0], CH[1] - 0.25, 0.85), (0.46, 0.06, 0.6), M_PLAS, 0.03); o.rotation_euler.x = math.radians(-8)
box("post", (CH[0], CH[1], 0.25), (0.05, 0.05, 0.42), M_METAL)

# tavan floresanı (kapalı) + dosya dolabı + panolar
box("fluo", (0, 0.2, RH - 0.04), (1.2, 0.25, 0.06), flat("fluo", (0.7, 0.7, 0.68, 1), 0.4))
box("cabinet", (RW / 2 - 0.3, 0.2, 0.65), (0.5, 0.6, 1.3), flat("cabm", (0.32, 0.34, 0.3, 1), 0.45, 0.6), 0.01)
board = flat("cork", (0.4, 0.3, 0.2, 1), 0.9)
box("board", (RW / 2 - 0.01, 1.2, 1.55), (0.02, 1.0, 0.7), board)
for k in range(6):
    o = box(f"note{k}", (RW / 2 - 0.025, 1.2 + random.uniform(-0.4, 0.4), 1.55 + random.uniform(-0.25, 0.25)), (0.005, 0.15, 0.2), paper); o.rotation_euler.x = random.uniform(-0.2, 0.2)

def model(want, loc, rotz=0.0, height=None, avoid=()):
    try:
        mid = pick("models", want, avoid)
        if not mid: return None
        g = getj(f"https://api.polyhaven.com/files/{mid}")["gltf"]["1k"]["gltf"]
        d = os.path.join(CACHE, mid); fp = get(g["url"], os.path.join(d, g["url"].split("/")[-1]))
        for rel, inc in g.get("include", {}).items(): get(inc["url"], os.path.join(d, rel))
        before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=fp)
        new = [o for o in bpy.data.objects if o not in before]
        root = bpy.data.objects.new(mid, None); bpy.context.scene.collection.objects.link(root)
        for o in new:
            if o.parent is None: o.parent = root
        bpy.context.view_layer.update()
        zs = [(o.matrix_world @ Vector(c)).z for o in new if o.type == "MESH" for c in o.bound_box]
        if height and zs: k = height / max(1e-3, max(zs) - min(zs)); root.scale = (k, k, k)
        bpy.context.view_layer.update()
        zs = [(o.matrix_world @ Vector(c)).z for o in new if o.type == "MESH" for c in o.bound_box]
        root.location = (loc[0], loc[1], loc[2] - (min(zs) if zs else 0)); root.rotation_euler.z = rotz
        print("MODEL", mid, flush=True); return root
    except Exception as e:
        print("MODEL FAIL", want, e, flush=True); return None

model(["desk", "lamp"], (1.65, DY - 0.05, 0.785), math.radians(200), 0.45, ("floor", "street", "ceiling", "chandelier"))
model(["cardboard", "box"], (-1.9, -1.2, 0), 0.3, 0.45)
model(["cardboard", "box"], (-1.75, -1.6, 0), 1.1, 0.35)
model(["bin", "trash"], (0.9, DY - 0.6, 0), 0, 0.4)
model(["office", "chair"], (-1.4, -0.9, 0), math.radians(140), 0.95)
model(["fire", "extinguisher"], (RW / 2 - 0.15, -1.6, 0), 0, 0.55)
model(["clock", "wall"], (RW / 2 - 0.05, -0.2, 1.95), math.radians(-90), 0.3)

# hafif hacimsel pus
vol = bpy.data.materials.new("haze"); vol.use_nodes = True; N = vol.node_tree.nodes; N.remove(N["Principled BSDF"])
pv = N.new("ShaderNodeVolumePrincipled"); pv.inputs["Density"].default_value = 0.035; vol.node_tree.links.new(pv.outputs[0], N["Material Output"].inputs["Volume"])
hz = box("haze", (0, 0, RH / 2), (RW - 0.05, RD - 0.05, RH - 0.05), vol); hz.visible_shadow = False

# ---------- kameralar ----------
def cam(name, loc, target, lens=24):
    bpy.ops.object.camera_add(location=loc); c = bpy.context.object; c.name = name; c.data.lens = lens
    d = Vector(target) - Vector(loc); c.rotation_euler = d.to_track_quat("-Z", "Y").to_euler(); return c

SHOTS = {
    "pov_desk": cam("pov_desk", (0.05, DY - 1.45, 1.22), (0.0, RD / 2, 1.0), 24),
    "pov_left": cam("pov_left", (0.0, DY - 1.0, 1.18), (-RW / 2, 0.5, 1.3), 22),
    "cam07_back": cam("cam07_back", (-RW / 2 + 0.25, -RD / 2 + 0.25, RH - 0.15), (0.2, DY - 0.6, 0.8), 16),
    "door_view": cam("door_view", (-0.6, DY - 1.2, 1.2), (1.66, -RD / 2, 1.05), 26),
}
only = os.environ.get("SHOTS")
for n, c in SHOTS.items():
    if only and n not in only.split(","): continue
    for o in ("seat", "back", "post"): bpy.data.objects[o].hide_render = not n.startswith("cam07")
    sc.camera = c; sc.render.filepath = os.path.join(OUT, n + ".png")
    bpy.ops.render.render(write_still=True); print("OK", n, flush=True)
open(os.path.join(OUT, "CREDITS.txt"), "w").write("\n".join(sorted(set(CREDITS))) + "\n")
try: bpy.ops.file.pack_all()
except Exception as e: print("pack", e)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "room.blend"), compress=True)
