"""Wikimedia Commons açık lisanslı (CC0/PD/CC-BY/CC-BY-SA) gerçek video → kısa sessiz 720p klipler + atıf.
COMMONS_Q="sorgu1;sorgu2"  COMMONS_N=4  → out/commons/<id>.mp4 + out/commons/sources.json"""
import os, json, re, subprocess, urllib.request, urllib.parse
UA = {"User-Agent": "tolun-farm/1.0 (github.com/darkpegasuslord28-cpu/tolun-farm)"}
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60))
OK = re.compile(r"cc0|public domain|pd|cc[- ]by(-sa)?", re.I)
os.makedirs("out/commons", exist_ok=True); sp = "out/commons/sources.json"
src = json.load(open(sp)) if os.path.exists(sp) else {}
for q in [x.strip() for x in os.environ["COMMONS_Q"].split(";") if x.strip()]:
    n = 0
    r = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "generator": "search", "gsrsearch": f"filetype:video {q}", "gsrnamespace": 6, "gsrlimit": 30,
            "prop": "imageinfo", "iiprop": "url|size|extmetadata|mediatype", "format": "json"}))
    for p in sorted(r.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0)):
        if n >= int(os.environ.get("COMMONS_N", "4")): break
        ii = p.get("imageinfo", [{}])[0]; md = ii.get("extmetadata", {})
        lic = md.get("LicenseShortName", {}).get("value", "")
        if not OK.search(lic) or "nc" in lic.lower() or "nd" in lic.lower(): continue
        if ii.get("size", 0) > 300e6 or ii.get("duration", 99) < 6: continue
        cid = re.sub(r"[^a-z0-9]+", "_", p["title"].lower())[5:55].strip("_")
        if cid in src: continue
        try:
            open("/tmp/v", "wb").write(urllib.request.urlopen(urllib.request.Request(ii["url"], headers=UA), timeout=300).read())
        except Exception as e: print("indirme", e); continue
        d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "/tmp/v"], capture_output=True, text=True).stdout or 0)
        if d < 6: continue
        ss = max(0, d * 0.3); L = min(12, d - ss)
        o = subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{ss}", "-i", "/tmp/v", "-t", f"{L}", "-an", "-vf", "scale=-2:720,fps=25", "-c:v", "libx264", "-crf", "22", "-preset", "veryfast", f"out/commons/{cid}.mp4"])
        if o.returncode: continue
        art = re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", "unknown")).strip()
        src[cid] = {"title": p["title"], "query": q, "license": lic, "artist": art, "url": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(p["title"].replace(" ", "_"))}
        n += 1; print("✓", cid, lic, art[:40])
json.dump(src, open(sp, "w"), indent=1, ensure_ascii=False)
