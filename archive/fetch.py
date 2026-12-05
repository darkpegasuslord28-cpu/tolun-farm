"""archive.org (Prelinger, kamu malı) → kısa sessiz klipler. ARCH_Q="civil defense;safety film" ARCH_N=4 python3 archive/fetch.py
Yalnız lisansı publicdomain / CC0 / CC-BY olan kayıtlar alınır; her klibin kaynağı out/sources.json'da (atıf için)."""
import json, os, random, subprocess, urllib.parse, urllib.request
OUT = "out/archive"; os.makedirs(OUT, exist_ok=True); random.seed(9)
S = json.load(open(f"{OUT}/sources.json")) if os.path.exists(f"{OUT}/sources.json") else []
seen = {s["id"] for s in S}
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "tolun-farm"}), timeout=60))
OK = ("publicdomain", "/zero/", "/by/")
for q in [x.strip() for x in os.environ["ARCH_Q"].split(";") if x.strip()]:
    qs = f'collection:prelinger AND ({q}) AND mediatype:movies'
    u = "https://archive.org/advancedsearch.php?" + urllib.parse.urlencode({"q": qs, "fl[]": ["identifier", "title", "licenseurl", "year"], "rows": 40, "output": "json", "sort[]": "downloads desc"}, doseq=True)
    docs = [d for d in get(u)["response"]["docs"] if any(k in str(d.get("licenseurl", "")) for k in OK) and d["identifier"] not in seen][: int(os.environ.get("ARCH_N", 4))]
    for d in docs:
        md = get(f"https://archive.org/metadata/{d['identifier']}")
        fs = [f for f in md.get("files", []) if f["name"].endswith(".mp4")]
        if not fs: continue
        f = sorted(fs, key=lambda f: int(f.get("size", 1e12)))[len(fs) // 2]
        src = f"/tmp/{d['identifier']}.mp4"
        try: urllib.request.urlretrieve(f"https://archive.org/download/{d['identifier']}/{urllib.parse.quote(f['name'])}", src)
        except Exception as e: print("indirilemedi", d["identifier"], e); continue
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout or 0)
        for k in range(min(4, max(1, int(dur // 90)))):
            ss = random.uniform(10, max(11, dur - 30)); name = f"{d['identifier'][:40]}_{k}.mp4"
            r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{ss:.1f}", "-i", src, "-t", "22", "-an", "-vf",
                                "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=25,setsar=1",
                                "-c:v", "libx264", "-preset", "medium", "-crf", "27", f"{OUT}/{name}"])
            if not r.returncode: S.append({"id": d["identifier"], "file": name, "title": d.get("title"), "year": d.get("year"), "license": d.get("licenseurl"), "query": q, "ss": round(ss, 1)})
        seen.add(d["identifier"]); os.remove(src); print("OK", d["identifier"], d.get("title"))
json.dump(S, open(f"{OUT}/sources.json", "w"), indent=1)
