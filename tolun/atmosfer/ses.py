# Atmosfer sesleri: Wikimedia Commons'tan açık lisanslı doğa sesleri (ogg). Kullanım: python3 ses.py <çıktı>
import sys, json, os, re, time, urllib.request, urllib.parse
out = sys.argv[1]; os.makedirs(out, exist_ok=True); UA = {"User-Agent": "tolun-farm/1.0 (github.com/darkpegasuslord28-cpu)"}
import urllib.error
def cek(u, timeout=120):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=timeout).read()
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or i == 3: raise
            ra = e.headers.get("Retry-After", ""); time.sleep(min(300, max(int(ra) if ra.isdigit() else 0, 30 * 2 ** i)))
Q = {'plaj': 'ocean waves beach sound', 'orman': 'forest birds ambience', 'dag': 'mountain wind sound', 'yagmur': 'rain sound city', 'gece': 'crickets night ambience', 'kar': 'fireplace crackling'}
OK = re.compile(r"^(CC BY(-SA)? [0-9.]+|CC0|Public domain|PD)", re.I); cred = {}
for k, q in Q.items():
    time.sleep(3); p = {"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrsearch": q + " filetype:audio", "gsrlimit": 30, "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime|mediatype"}
    d = json.loads(cek("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)))
    print("ham", k, len(d.get("query", {}).get("pages", {})), str(d)[:160] if "query" not in d else [(x["title"][:40], (x.get("imageinfo") or [{}])[0].get("extmetadata", {}).get("LicenseShortName", {}).get("value")) for x in list(d["query"]["pages"].values())[:4]])
    best = None
    for pg in d.get("query", {}).get("pages", {}).values():
        ii = (pg.get("imageinfo") or [{}])[0]; m = ii.get("extmetadata", {}); lic = m.get("LicenseShortName", {}).get("value", "")
        dur = float(ii.get("duration", 0) or 0) if "duration" in ii else 0
        if not OK.match(lic) or not ii.get("url", "").lower().endswith((".ogg", ".oga", ".wav", ".mp3", ".flac")): continue
        if best is None or ii.get("size", 0) > best[1].get("size", 0): best = (pg, ii, lic, m)
    if not best: print("yok", k); continue
    pg, ii, lic, m = best; ext = ii["url"].rsplit(".", 1)[1].lower()
    open(f"{out}/{k}.{ext}", "wb").write(cek(ii["url"]))
    cred[k] = {"title": pg["title"], "artist": re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", ""))[:80], "license": lic, "source": ii.get("descriptionurl")}; print("ok", k, pg["title"], lic)
json.dump(cred, open(f"{out}/credits.json", "w"), ensure_ascii=False, indent=1)
