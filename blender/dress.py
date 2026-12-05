# STATION 09 odası — giydirme + varyant renderları. room.py sonunda çalışır; yerelde: bpy ile room.blend aç → exec.
# Çıktı: OUT/<shot>.png (+ kare dizileri OUT/<shot>/####.png) ve OUT/boxes.json (canlı yayın ekran kutuları).
import bpy, math, os, json, random
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

OUT = globals().get("OUT", "/tmp/room"); os.makedirs(OUT, exist_ok=True)
SAMPLES = globals().get("SAMPLES", 64)
RES = (1280, 720)
sc = bpy.context.scene; O = bpy.data.objects
random.seed(21)
RW, RD, RH = 4.6, 4.2, 2.55; DY = RD / 2 - 0.45

def flat(name, col, rough=0.5, metal=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = col; b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    return m
def box(name, loc, size, mat, rot=(0, 0, 0), bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object; o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2); bpy.ops.object.transform_apply(scale=True)
    if bevel: m = o.modifiers.new("b", "BEVEL"); m.width = bevel; m.segments = 2
    o.data.materials.append(mat); return o

# ---------- ışık düzeltmeleri ----------
for o in O:
    if o.type == "LIGHT" and o.data.type == "AREA" and o.location.z < 2 and o.rotation_euler.x > 1: o.rotation_euler.x = math.radians(-90)
    if o.type == "LIGHT" and o.data.type == "SPOT": o.data.energy = 60
sc.world.node_tree.nodes["Background"].inputs[1].default_value = 1.0
if "fill" not in O:
    bpy.ops.object.light_add(type="POINT", location=(0.3, -1.2, 2.2)); f = bpy.context.object; f.name = "fill"
    f.data.energy = 8; f.data.color = (0.6, 0.7, 0.85); f.data.shadow_soft_size = 1.0

# ---------- duvar/zemin kiri: dokuya gürültüyle lekeler ----------
for mn in ("wall", "ceil", "floor"):
    m = bpy.data.materials.get(mn)
    if not m or m.get("grimed"): continue
    N, L = m.node_tree.nodes, m.node_tree.links; b = N["Principled BSDF"]
    src = b.inputs["Base Color"].links[0].from_socket if b.inputs["Base Color"].links else None
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 7; nz.inputs["Detail"].default_value = 8
    ramp = N.new("ShaderNodeValToRGB"); ramp.color_ramp.elements[0].position = 0.45; ramp.color_ramp.elements[1].position = 0.7
    ramp.color_ramp.elements[0].color = (0.62, 0.58, 0.5, 1); ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    L.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = 1
    if src: L.new(src, mix.inputs[6])
    else: mix.inputs[6].default_value = b.inputs["Base Color"].default_value
    L.new(ramp.outputs["Color"], mix.inputs[7]); L.new(mix.outputs[2], b.inputs["Base Color"]); m["grimed"] = 1

# ---------- masa dağınıklığı ----------
if "dressed" not in sc:
    sc["dressed"] = 1
    paper = flat("paper", (0.38, 0.36, 0.31, 1), 0.85); yel = flat("sticky", (0.45, 0.4, 0.12, 1), 0.8)
    blk = flat("cable", (0.02, 0.02, 0.02, 1), 0.4); tape = flat("vhs", (0.03, 0.03, 0.03, 1), 0.35)
    lab = flat("label", (0.55, 0.52, 0.45, 1), 0.8)
    binders = [flat(f"bind{i}", c, 0.6) for i, c in enumerate([(0.12, 0.1, 0.25, 1), (0.25, 0.08, 0.06, 1), (0.08, 0.16, 0.1, 1), (0.3, 0.28, 0.22, 1)])]
    # kâğıt yığınları
    for k, (x, y) in enumerate([(-1.7, DY - 0.1), (0.0, DY - 0.22), (-0.9, DY - 0.3)]):
        for j in range(random.randint(6, 14)):
            box(f"pile{k}_{j}", (x + random.uniform(-0.02, 0.02), y + random.uniform(-0.02, 0.02), 0.79 + j * 0.0025), (0.21, 0.297, 0.002), paper, (0, 0, random.uniform(-0.25, 0.25)))
    # VHS kasetleri (masa + raf)
    for k in range(7):
        box(f"vhs{k}", (-1.65 + k * 0.035, RD / 2 - 0.3, 1.32), (0.025, 0.19, 0.105), tape, (0, 0, 0), 0.002)
        box(f"vhsl{k}", (-1.65 + k * 0.035, RD / 2 - 0.3 - 0.096, 1.32), (0.02, 0.002, 0.06), lab)
    for k in range(3):
        box(f"vhsd{k}", (0.35 + k * 0.03, DY - 0.32, 0.8 + k * 0.026), (0.19, 0.105, 0.025), tape, (0, 0, random.uniform(-0.3, 0.3)), 0.002)
    # klasörler
    for k in range(8):
        box(f"binder{k}", (1.25 + k * 0.065, RD / 2 - 0.25, 1.4), (0.06, 0.28, 0.31), binders[k % 4], (0, random.uniform(-0.05, 0.12), 0), 0.004)
    # monitörlerde yapışkan notlar
    for o in [o for o in O if o.name.endswith("_bezel")]:
        if random.random() < 0.6:
            p = o.location; box(o.name + "_note", (p.x + random.uniform(-0.15, 0.15), p.y - 0.01, p.z + random.choice([-0.13, 0.13])), (0.07, 0.002, 0.07), yel, (0, 0, 0))
    # kablolar: monitör arkasından masa altına
    for o in [o for o in O if o.name.endswith("_back") and o.location.z < 1.1]:
        p = o.location
        cu = bpy.data.curves.new(o.name + "_cab", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.006; cu.bevel_resolution = 2
        sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
        pts = [Vector((p.x, p.y + 0.1, p.z - 0.05)), Vector((p.x + random.uniform(-0.1, 0.1), RD / 2 - 0.06, 0.55)), Vector((p.x * 0.6, RD / 2 - 0.1, 0.02))]
        for bp, v in zip(sp.bezier_points, pts): bp.co = v; bp.handle_left_type = bp.handle_right_type = "VECTOR"
        ob = bpy.data.objects.new(o.name + "_cab", cu); sc.collection.objects.link(ob); cu.materials.append(blk)
    # kahve halkası lekeleri
    st = flat("stain", (0.08, 0.05, 0.03, 1), 0.3)
    for k in range(3):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.04, minor_radius=0.003, location=(random.uniform(-1.5, 1.5), DY - 0.2 + random.uniform(-0.1, 0.1), 0.786))
        bpy.context.object.scale.z = 0.05; bpy.context.object.data.materials.append(st)
    # pus biraz daha
    hz = bpy.data.materials.get("haze")
    if hz: hz.node_tree.nodes["Principled Volume"].inputs["Density"].default_value = 0.05

    # ---------- figürler (anomali; normalde gizli) ----------
    cloth = flat("hood", (0.012, 0.012, 0.014, 1), 0.95)
    def figure(name, loc, sit=False, rotz=0.0, slump=0.0):
        mb = bpy.data.metaballs.new(name); mb.resolution = 0.025; mb.render_resolution = 0.012; mb.threshold = 0.6
        def el(t, co, r, size=(1, 1, 1), rot=None):
            e = mb.elements.new(type=t); e.co = co; e.radius = r
            if t in ("ELLIPSOID", "CAPSULE"): e.size_x, e.size_y, e.size_z = size
            if rot: e.rotation = rot
        hz = 0.0
        el("ELLIPSOID", (0, 0.03 + slump, hz), 0.26, (0.85, 0.95, 1.05))          # başlık (kapüşon)
        el("ELLIPSOID", (0, 0.0, hz - 0.22), 0.3, (1.55, 0.75, 0.6))              # omuzlar
        el("ELLIPSOID", (0, 0.0, hz - 0.5), 0.34, (1.15, 0.7, 1.2))               # gövde
        for sx in (-0.24, 0.24):
            el("ELLIPSOID", (sx, 0.04 + (0.12 if sit else 0), hz - 0.52), 0.15, (0.6, 0.6 + (0.6 if sit else 0), 1.7))  # kollar
        if sit:
            el("ELLIPSOID", (0, 0.18, hz - 0.82), 0.3, (1.1, 1.4, 0.55))           # kucak
        else:
            for sx in (-0.1, 0.1): el("ELLIPSOID", (sx, 0, hz - 1.2), 0.17, (0.75, 0.75, 3.2))
        f = bpy.data.objects.new(name, mb); sc.collection.objects.link(f); mb.materials.append(cloth)
        f.location = loc; f.rotation_euler.z = rotz; f.hide_render = True; return f
    figure("fig_door", (1.66, -RD / 2 - 0.2, 1.62), rotz=math.radians(180))
    figure("fig_chair", (0.0, DY - 1.1, 1.22), sit=True, slump=0.05)
    figure("fig_window", (-RW / 2 - 0.6, 0.5, 1.68), rotz=math.radians(-90))
    figure("fig_corner", (RW / 2 - 0.4, -RD / 2 + 0.45, 1.62), rotz=math.radians(220))
    # sandalye: koyu kumaş
    fab = flat("chairfab", (0.025, 0.025, 0.028, 1), 0.85)
    for n in ("seat", "back"): O[n].data.materials.clear(); O[n].data.materials.append(fab)
    # arka duvara kapı boşluğu + karanlık koridor
    wm = O["wall_b"].data.materials[0]; bpy.data.objects.remove(O["wall_b"])
    X0, X1, Z1 = 1.23, 2.09, 2.04; yb = -RD / 2 - 0.05
    box("wb_l", ((-RW / 2 + X0) / 2, yb, RH / 2), (X0 + RW / 2, 0.1, RH), wm)
    box("wb_r", ((X1 + RW / 2) / 2, yb, RH / 2), (RW / 2 - X1, 0.1, RH), wm)
    box("wb_t", ((X0 + X1) / 2, yb, (Z1 + RH) / 2), (X1 - X0, 0.1, RH - Z1), wm)
    if "dark_beyond" in O: bpy.data.objects.remove(O["dark_beyond"])
    cor = flat("corridor", (0.05, 0.05, 0.045, 1), 0.8)
    box("cor_floor", ((X0 + X1) / 2, -RD / 2 - 2.6, -0.05), (1.6, 5, 0.1), O["floor"].data.materials[0])
    box("cor_l", (X0 - 0.4, -RD / 2 - 2.6, 1.2), (0.1, 5, 2.4), cor); box("cor_r", (X1 + 0.4, -RD / 2 - 2.6, 1.2), (0.1, 5, 2.4), cor)
    box("cor_c", ((X0 + X1) / 2, -RD / 2 - 2.6, 2.4), (1.6, 5, 0.1), cor); box("cor_e", ((X0 + X1) / 2, -RD / 2 - 5.1, 1.2), (1.6, 0.1, 2.4), cor)
    bpy.ops.object.light_add(type="POINT", location=((X0 + X1) / 2, -RD / 2 - 4.3, 2.1)); cl = bpy.context.object; cl.name = "cor_light"
    cl.data.energy = 30; cl.data.color = (0.85, 0.9, 0.7); cl.data.shadow_soft_size = 0.1
    # kapı menteşeden dönsün
    d = O["door"]; hinge = Vector((1.66 - 0.43, d.location.y, d.location.z))
    rz = d.rotation_euler.z; d.rotation_euler.z = 0; bpy.context.view_layer.update()
    d.data.transform(__import__("mathutils").Matrix.Translation(d.location - hinge)); d.location = hinge
    for k in [k for k in O if k.name == "knob"]: k.parent = d; k.matrix_parent_inverse = d.matrix_world.inverted()

# ---------- kameralar ----------
def cam(name, loc, target, lens):
    c = O.get(name)
    if not c: bpy.ops.object.camera_add(); c = bpy.context.object; c.name = name
    c.location = loc; c.data.lens = lens; c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return c
cam("pov_desk", (0.0, -0.1, 1.25), (0, 2.1, 0.95), 17)
cam("pov_left", (0.0, -0.1, 1.25), (-RW / 2, 0.5, 1.35), 20)
cam("pov_back", (0.0, -0.05, 1.25), (1.2, -RD / 2, 1.05), 18)
cam("cam07_back", (-RW / 2 + 0.25, -RD / 2 + 0.25, RH - 0.15), (0.2, DY - 0.6, 0.8), 16)
cam("cam08_door", (RW / 2 - 0.25, RD / 2 - 0.3, RH - 0.15), (1.2, -RD / 2, 1.0), 15)

def state(door=8, lamp=True, chair=0.0, figs=(), screens=True, flicker=1.0):
    O["door"].rotation_euler.z = math.radians(-door)
    for o in O:
        if o.type == "LIGHT" and o.data.type == "SPOT": o.hide_render = not lamp
        if o.name.startswith("fig_"): o.hide_render = o.name not in figs
    for n in ("seat", "back", "post"): O[n].rotation_euler.z = math.radians(chair)
    for m in bpy.data.materials:
        if m.name.startswith("scr") and m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type == "EMISSION": n.inputs["Strength"].default_value = (0.45 if screens else 0.0) * flicker

def render(name, camname, chair_vis=None, samples=None, res=RES, frame_dir=None):
    c = O[camname]; sc.camera = c
    vis = chair_vis if chair_vis is not None else not camname.startswith("pov")
    for n in ("seat", "back", "post"): O[n].hide_render = not vis
    sc.cycles.samples = samples or SAMPLES; sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.filepath = os.path.join(OUT, (frame_dir + "/" if frame_dir else "") + name + ".png")
    bpy.ops.render.render(write_still=True); print("OK", name, flush=True)

def screen_boxes(camname):
    c = O[camname]; B = []
    for o in sorted([o for o in O if o.name.endswith("_screen")], key=lambda o: o.name):
        pts = [world_to_camera_view(sc, c, o.matrix_world @ Vector(v.co)) for v in o.data.vertices]
        xs = [p.x * RES[0] for p in pts]; ys = [(1 - p.y) * RES[1] for p in pts]
        if min(p.z for p in pts) > 0 and max(xs) > 0 and min(xs) < RES[0]:
            B.append([round(min(xs)), round(min(ys)), round(max(xs) - min(xs)), round(max(ys) - min(ys))])
    return B

JOBS = os.environ.get("JOBS", "plates,cam07,anim").split(",")
sc.render.resolution_x, sc.render.resolution_y = RES
if "plates" in JOBS:
    state(); render("desk_live", "pov_desk")                       # canlı yayın masa plakası (ekranlar kliple doldurulacak)
    json.dump({"pov_desk": screen_boxes("pov_desk")}, open(os.path.join(OUT, "boxes.json"), "w"))
    state(screens=False); render("desk_dark", "pov_desk")          # ekranlar kapalı (elektrik kesintisi anı)
    state(lamp=False); render("desk_lampoff", "pov_desk")
    state(); render("left_window", "pov_left"); render("back_door", "pov_back")
    state(door=75); render("back_door_open", "pov_back")
    state(door=75, figs=("fig_door",)); render("back_door_figure", "pov_back")
    state(figs=("fig_window",)); render("left_window_figure", "pov_left")
if "cam07" in JOBS:
    for nm, kw in [("cam07_base", {}), ("cam07_sitting", {"figs": ("fig_chair",)}), ("cam07_two", {"figs": ("fig_chair", "fig_corner")}),
                   ("cam07_door", {"door": 45, "figs": ("fig_chair", "fig_door")}), ("cam07_empty_turned", {"chair": 160}),
                   ("cam07_lampoff", {"lamp": False, "figs": ("fig_chair",)}), ("cam07_dark", {"lamp": False, "screens": False})]:
        state(**kw); render(nm, "cam07_back", res=(960, 540))
    for nm, kw in [("cam08_base", {}), ("cam08_open", {"door": 75}), ("cam08_figure", {"door": 75, "figs": ("fig_door",)})]:
        state(**kw); render(nm, "cam08_door", res=(960, 540))
if "anim" in JOBS:                                                  # kapı yavaşça açılıyor (CAM 07), 4 sn @ 12 fps
    for f in range(48):
        state(door=8 + 37 * (0.5 - 0.5 * math.cos(math.pi * f / 47)), figs=("fig_chair",)); render(f"{f:04d}", "cam07_back", samples=24, res=(960, 540), frame_dir="anim_door")
if "operator" in JOBS:   # OPERATÖR: masadaki monitörlerin ışığında, yüzsüz kapüşonlu figür (sol alt köşe penceresi için)
    cam("operator_cam", (0.25, DY - 0.42, 1.12), (0.0, DY - 1.12, 1.15), 40)
    for k, (dz, lamp) in enumerate([(0.0, True), (0.03, False), (-0.02, True)]):
        O["operator_cam"].location.z = 1.12 + dz
        state(figs=("fig_chair",), lamp=lamp); render(f"operator_{k}", "operator_cam", chair_vis=True, res=(640, 480))
