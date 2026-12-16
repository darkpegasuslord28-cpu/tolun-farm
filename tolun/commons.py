"""Wikimedia Commons'tan açık lisanslı görsel indirir (sunum/kanal için). Kullanım: python3 tools/commons_images.py <istek.json> <çıktı_klasörü>
istek.json: {"anahtar": "arama sorgusu", ...} → <çıktı>/<anahtar>.jpg + credits.json (yazar, lisans, kaynak)."""
import sys, json, os, urllib.request, urllib.parse, re
req = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
UA = {"User-Agent": "onemapaday-research/1.0 (github.com/darkpegasuslord28-cpu)"}
def get(u): return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read())
OK = re.compile(r"^(CC BY(-SA)? [0-9.]+|CC0|Public domain|PD|CC BY-SA [0-9.]+ .*|CC BY [0-9.]+ .*)", re.I)
import time
WIDTH = int(req.pop("_width", 1600)); MINW = int(req.pop("_min_w", 1400)); VERT = bool(req.pop("_dikey_ok", False))
cred = json.load(open(f"{out}/credits.json")) if os.path.exists(f"{out}/credits.json") else {}
for key, q in req.items():
    if os.path.exists(f"{out}/{key}.jpg"): continue
    time.sleep(4)
    p = {"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrsearch": q + " filetype:bitmap", "gsrlimit": 30,
         "prop": "imageinfo", "iiprop": "url|extmetadata|size|mime", "iiurlwidth": WIDTH}
    try: d = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p))
    except Exception as e: print("hata", key, e); continue
    pages = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 99))
    for pg in pages:
        ii = (pg.get("imageinfo") or [{}])[0]; m = ii.get("extmetadata", {})
        lic = m.get("LicenseShortName", {}).get("value", ""); w = ii.get("width", 0); h = ii.get("height", 0)
        if ii.get("mime") != "image/jpeg" or w < MINW or (w < h and not VERT) or not OK.match(lic): continue
        try:
            urllib.request.urlretrieve(ii["thumburl"], f"{out}/{key}.jpg") if False else open(f"{out}/{key}.jpg", "wb").write(urllib.request.urlopen(urllib.request.Request(ii["thumburl"], headers=UA), timeout=90).read())
        except Exception as e: print("indirme", key, e); continue
        art = re.sub("<[^>]+>", "", m.get("Artist", {}).get("value", "")).strip()[:80]
        cred[key] = {"title": pg["title"], "artist": art, "license": lic, "source": ii.get("descriptionurl")}; print("ok", key, pg["title"], lic); break
json.dump(cred, open(f"{out}/credits.json", "w"), ensure_ascii=False, indent=1)
