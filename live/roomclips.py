# Blender oda renderlarını (artgen-cache blender/<ad>/) canlı kütüphaneye çevirir.
# python3 roomclips.py <blender_out_dir> <livelib_dir>
import json, os, subprocess, sys, random
SRC, LIBD = sys.argv[1], sys.argv[2]
J = json.load(open(os.path.join(LIBD, "library.json")))
os.makedirs(os.path.join(LIBD, "room3d"), exist_ok=True)
random.seed(7)

def ff(*a): subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *a], check=True)
def still_clip(png, out, dur=16, flick=0.03):
    # sabit güvenlik kamerası: canlı gren, hafif lamba titremesi, ara sıra mikro sarsıntı
    ff("-loop", "1", "-t", str(dur), "-i", png, "-vf",
       f"scale=1280:720,fps=25,eq=gamma=1.45:contrast=1.05,eq=brightness='{flick}*sin(t*2.3)*sin(t*0.7)+0.015*sin(t*17)*gt(sin(t*0.9)\\,0.97)':eval=frame,"
       "noise=alls=9:allf=t,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", out)

C = J["clips"]
C["room"] = []; C["room_anomaly"] = []          # oda artık tek kaynak: Blender sahnesi (tutarlılık)
def add(cat, rel, dur): C[cat].append({"path": rel, "dur": float(dur)})

NORMAL = ["left_window", "back_door", "cam07_base", "cam07_lampoff", "cam07_empty_turned", "cam08_base", "cam08_open"]
ANOM = ["cam07_sitting", "cam07_two", "cam07_door", "cam07_dark", "cam08_figure", "back_door_figure", "left_window_figure", "back_door_open"]
for n in NORMAL + ANOM:
    png = os.path.join(SRC, n + ".png")
    if not os.path.exists(png): continue
    rel = f"room3d/{n}.mp4"; still_clip(png, os.path.join(LIBD, rel))
    add("room_anomaly" if n in ANOM else "room", rel, 16)
ad = os.path.join(SRC, "anim_door")
if os.path.isdir(ad):
    rel = "room3d/cam07_door_anim.mp4"
    ff("-framerate", "12", "-i", os.path.join(ad, "%04d.png"), "-vf",
       "scale=1280:720,fps=25,eq=gamma=1.45:contrast=1.05,tpad=start_mode=clone:start_duration=5:stop_mode=clone:stop_duration=7,noise=alls=9:allf=t,format=yuv420p",
       "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", os.path.join(LIBD, rel))
    add("room_anomaly", rel, 16)

# masa plakası + anomali varyantları
import shutil
ff("-i", os.path.join(SRC, "desk_live.png"), "-vf", "eq=gamma=1.35", os.path.join(LIBD, "desk.png"))
B = json.load(open(os.path.join(SRC, "boxes.json")))["pov_desk"]
alts = []
for n, off in (("desk_lampoff", False), ("desk_dark", True)):
    if os.path.exists(os.path.join(SRC, n + ".png")):
        ff("-i", os.path.join(SRC, n + ".png"), "-vf", "eq=gamma=1.35", os.path.join(LIBD, n + ".png")); alts.append({"image": n + ".png", "screens_off": off})
J["desk"] = {"image": "desk.png", "w": 1280, "h": 720, "boxes": B, "alts": alts}
json.dump(J, open(os.path.join(LIBD, "library.json"), "w"), indent=1)
print("room", len(C["room"]), "room_anomaly", len(C["room_anomaly"]), "boxes", len(B))
