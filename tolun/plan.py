"""Günün şarkısını seçer (tolun/sarkilar.json, tarih = TR günü ya da TOLUN_DATE) ve üretim isteklerini yazar:
/tmp/gs/music.json (acemusic), /tmp/gs/art.json (artgen, 4 yapay zekâ sahnesi, yatay), /tmp/gs/commons.json, /tmp/gs/meta.json.
GITHUB_OUTPUT'a has=1/0 ve day=YYYY-MM-DD yazar."""
import json, os, datetime as dt, re
day = os.environ.get("TOLUN_DATE") or (dt.datetime.utcnow() + dt.timedelta(hours=3)).strftime("%Y-%m-%d")
S = json.load(open("tolun/sarkilar.json", encoding="utf-8")); s = next((x for x in S if x["date"] == day), None)
out = os.environ.get("GITHUB_OUTPUT", "/dev/null")
if not s:
    open(out, "a").write(f"has=0\nday={day}\n"); print("bugün için şarkı yok:", day); raise SystemExit(0)
os.makedirs("/tmp/gs", exist_ok=True); nm = f"gs-{day}"
json.dump({"name": nm, "lang": s["lang"], "tracks": [{"id": "song", "title": s["title"], "bpm": s["bpm"], "keyscale": s["key"], "caption": s["caption"],
           "lyrics": s["lyrics"], "duration": s.get("duration", 185), "steps": 32, "lang": s["lang"], "seed": int(day.replace("-", "")) % 9973}]},
          open("/tmp/gs/music.json", "w"), ensure_ascii=False, indent=1)
ST = "cinematic travel film still, breathtaking, golden hour light, anamorphic, 35mm, photorealistic, high detail, vibrant but natural colors"
json.dump({"name": nm, "model": "SG161222/RealVisXL_V5.0", "style": "", "width": 1024, "height": 576, "steps": 6, "cfg": 1.5,
           "negative": "visible face, close-up face, text, letters, logo, watermark, cartoon, anime, childish, illustration, deformed, blurry, lowres",
           "shots": [{"id": f"ai_{i + 1}", "prompt": f"{p}, {ST}", "seed": 700 + i * 31} for i, p in enumerate(s["ai"])]},
          open("/tmp/gs/art.json", "w"), ensure_ascii=False, indent=1)
json.dump({"_width": 1920, "_min_w": 1400, **{f"ph_{i + 1}": q for i, q in enumerate(s["wiki"])}}, open("/tmp/gs/commons.json", "w"), ensure_ascii=False)
m = re.search(r"\(([^)]+)\)", s["title"]); latin = m.group(1) if m else s["title"]
place = s["country_en"]; flag = s.get("flag", "")
tags = ["TOLUN", "songs of the world", "AI music", place.split(" · ")[0], *(place.split(" · ")[1:]), latin, "new music", "travel"]
lyr = re.sub(r"\[[^\]]+\]\n?", "", s["lyrics"]).strip()
meta = {"date": day, "title": s["title"], "lang": s["lang"], "country": s["country"], "country_en": place, "flag": flag, "particle": s.get("particle", "dust"),
        "tags": tags,
        "yt_long_title": f"{s['title']} | {place} {flag} | TOLUN",
        "yt_long_desc": f"{s['title']} — a song from {place} {flag}\nA new song from a new country, every day. Music & visuals created with AI (TOLUN).\n\nLYRICS\n{lyr}\n\n#TOLUN #songsoftheworld #{re.sub(r'[^A-Za-z]', '', place.split(' · ')[0])}",
        "yt_short_title": f"{latin} {flag} — {place} #shorts",
        "yt_short_desc": f"A new country, a new song, every day {flag}\nAI-made music & visuals · TOLUN\n#shorts #music #{re.sub(r'[^A-Za-z]', '', place.split(' · ')[0])}",
        "ig_caption": f"{latin} {flag} {place}\nA new country, a new song, every day 🌍\nFull song on YouTube — link in bio ▶\nAI-made music & visuals.\n\n#music #travel #aimusic #newmusic #songsoftheworld #tolun"}
json.dump(meta, open("/tmp/gs/meta.json", "w"), ensure_ascii=False, indent=1)
open(out, "a").write(f"has=1\nday={day}\n"); print("plan:", day, s["title"])
