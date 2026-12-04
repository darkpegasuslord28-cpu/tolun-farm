#!/usr/bin/env python3
"""Canlı kütüphaneyi büyütür: footage klasörlerinden yeni klipleri 1280x720/25fps'e çevirip live-lib'e ekler.
Kullanım: python3 live/grow.py <live-lib klonu> <footage kökü> [<footage kökü> ...]
Kategori klasör adından: park/coast/urban/interior/forest/anomaly (bilinmeyen → urban). Gündüz/çok parlak klipler elenir.
Kullanılmış kaynaklar library.json içindeki "sources" listesinde tutulur (tekrar eklenmez)."""
import json, os, subprocess, sys, glob

LIB, ROOTS = sys.argv[1], sys.argv[2:]
J = json.load(open(os.path.join(LIB, "library.json")))
J.setdefault("sources", [])
CAT = [("anomaly", ["figure", "silhouette", "flashlight", "lantern", "night-vision", "trail-camera", "eyes"]),
       ("coast", ["coast", "sea", "pier", "harbor", "lighthouse", "ferry", "beach", "shore"]),
       ("park", ["park", "lamp", "streetlight", "playground", "cemetery"]),
       ("forest", ["forest", "bosque", "wald", "trees", "woods", "trail"]),
       ("interior", ["hospital", "corridor", "stairwell", "elevator", "motel", "mall", "factory", "garage", "tunnel", "pool", "hallway", "廃墟", "터널", "fabrik", "estacionamiento"]),
       ("urban", [""])]


def cat_of(folder):
    f = folder.lower()
    for c, keys in CAT:
        if any(k and k in f for k in keys): return c
    return "urban"


def luma(p):   # ortalama parlaklık (0-255); gündüz klipleri ele
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", "2", "-i", p, "-frames:v", "1", "-vf", "scale=64:36,format=gray", "-f", "rawvideo", "-"], capture_output=True)
    return sum(r.stdout) / max(1, len(r.stdout))


n = 0
for root in ROOTS:
    for p in sorted(glob.glob(os.path.join(root, "*", "*.mp4"))):
        key = os.path.relpath(p, root)
        if key in J["sources"]: continue
        J["sources"].append(key)
        if luma(p) > 95: continue
        c = cat_of(os.path.basename(os.path.dirname(p)))
        out = f"clips/{c}_{len(J['sources']):04d}.mp4"
        r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", p, "-an", "-t", "25", "-vf",
                            "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=25", "-c:v", "libx264",
                            "-preset", "medium", "-crf", "27", "-pix_fmt", "yuv420p", os.path.join(LIB, out)])
        if r.returncode: continue
        d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(LIB, out)],
                                 capture_output=True, text=True).stdout or 10)
        J["clips"].setdefault(c, []).append({"path": out, "dur": d}); n += 1
J["feed_cats"] = [c for c in ("park", "coast", "forest", "interior", "urban") if J["clips"].get(c)]
json.dump(J, open(os.path.join(LIB, "library.json"), "w"), indent=1)
print("eklendi", n, {k: len(v) for k, v in J["clips"].items()})
