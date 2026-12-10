"""SANATÇI ATÖLYESİ — her sanatçı her gün kendi dalında daha iyi şarkı yazmaya çalışır.

Üç aşama (atolye.yml zamanlar):
  yaz          : bugünün sanatçıları 5 söz taslağı yazar → kendi eleştirmeni puanlar → en iyi 2 söz × 2 çekim müziğe gider
  topla        : müzikler hazırsa Kaggle'da kendi ses rengine çevrilir + otomatik test (sözler anlaşılıyor mu, ses kendisi mi)
  degerlendir  : puanlar okunur, en iyi çekim seçilir, hafızaya ne işe yaradığı yazılır, günlük rapor çıkar

Söz yazımı: GitHub Models (ücretsiz, Actions içindeki GITHUB_TOKEN ile). Anahtar gerekmez.
"""
import json, os, sys, datetime, urllib.request, re, random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, "atolye")
REPO = "darkpegasuslord28-cpu/tolun-farm"
RAW = f"https://raw.githubusercontent.com/{REPO}"
TOKEN = os.environ.get("GITHUB_TOKEN", "")
MODEL = os.environ.get("ATOLYE_MODEL", "openai/gpt-4.1")
TODAY = os.environ.get("ATOLYE_GUN") or datetime.date.today().isoformat()
PER_DAY = int(os.environ.get("ATOLYE_KISI", "2"))

def J(p, d=None):
    try: return json.load(open(p))
    except Exception: return d
def W(p, o):
    os.makedirs(os.path.dirname(p), exist_ok=True); json.dump(o, open(p, "w"), ensure_ascii=False, indent=1)

CARDS = J(os.path.join(ROOT, "characters/characters.json"))["characters"]
ROSTER = ["katip", "guvercin", "golge", "kirmizi", "mihenk", "bozkir", "kivrak", "efehan", "sureyya", "neyzade", "murekkep", "pasaj", "lal", "nova", "frekans", "kul"]
# sanatçının ses rengi referansı (Seed-VC hedefi) ve ACE-Step tarz referansı (kendi ses örneği)
VREF = {a: f"{RAW}/i2v-cache/i2v/{'tolun-sesrengi1' if a in ('katip','guvercin','bozkir','kul') else 'tolun-gece-ses1'}/ref_{a}.wav" for a in ROSTER}
SREF = {a: f"{RAW}/music-cache/music/tolun-ses-{a}/ses_{a}.ogg" for a in ROSTER}

KURAL = """Türkçe şarkı sözü yazım kuralları (TOLUN):
- Bölüm etiketleri YALNIZ düz İngilizce: [Verse 1] [Pre-Chorus] [Chorus] [Verse 2] [Bridge] [Outro]. Etikete açıklama, Türkçe kelime, parantez YAZMA (model okur, şarkıya karışır).
- Yapı: [Verse 1] 4 satır, [Pre-Chorus] 2 satır, [Chorus] 4 satır, [Verse 2] 4 satır, [Chorus] 4 satır, [Bridge] 2-4 satır, [Chorus] 4 satır.
- Satır başına 7–11 hece; nakarat satırları kısa ve söylenebilir, ilk nakarat satırı şarkının adı (kanca).
- Somut imge: nesne, yer, saat, renk, koku. Soyut laf kalabalığı yok.
- Yasak klişeler: "kalbim kırık", "gözyaşlarım sel oldu", "seni çok seviyorum", "sensiz yapamam", "aşk acısı", "yalan dünya", "hayat zor".
- Gerçek kişi, marka, şarkıcı adı, başka şarkıdan satır YOK. Tamamen özgün.
- Sanatçının kendi dünyası ve kelime dağarcığı hissedilmeli; başka sanatçıya benzemesin."""

def llm(messages, temp=0.9, max_tokens=3500):
    body = json.dumps({"model": MODEL, "messages": messages, "temperature": temp, "max_tokens": max_tokens}).encode()
    req = urllib.request.Request("https://models.github.ai/inference/chat/completions", data=body,
                                 headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"})
    try: raw = urllib.request.urlopen(req, timeout=180).read()
    except urllib.error.HTTPError as e: raise RuntimeError(f"LLM HTTP {e.code}: {e.read()[:300]}")
    try: out = json.loads(raw)
    except Exception: raise RuntimeError(f"LLM cevabı JSON değil: {raw[:300]}")
    c = out["choices"][0]["message"]["content"]
    if not c: raise RuntimeError(f"LLM boş: {str(out)[:300]}")
    return c

def jparse(t):
    t = t.strip(); t = re.sub(r"^```(json)?|```$", "", t, flags=re.M).strip()
    m = re.search(r"[\[{].*[\]}]", t, re.S); return json.loads(m.group(0) if m else t)

def gh(method, path, data=None):
    req = urllib.request.Request(f"https://api.github.com/repos/{REPO}/{path}", method=method,
                                 data=json.dumps(data).encode() if data is not None else None,
                                 headers={"Authorization": f"Bearer {TOKEN}", "Accept": "application/vnd.github+json"})
    try: r = urllib.request.urlopen(req, timeout=60); t = r.read(); return json.loads(t) if t else {}
    except urllib.error.HTTPError as e: print("gh hata", path, e.code, e.read()[:300]); return None

def url_ok(u):
    try: urllib.request.urlopen(urllib.request.Request(u, method="HEAD"), timeout=30); return True
    except Exception: return False

def hafiza(a): return J(f"{A}/hafiza/{a}.json", {"sarkilar": [], "dersler": [], "geri_bildirim": []})

def profil(a):
    c = CARDS[a]; v = c.get("vokal", {})
    return (f"SANATÇI: {c['name']} — {c.get('nick','')}\nTür: {c.get('genre','')}\nHikâye: {c.get('story','')}\n"
            f"Ses: {v.get('aralik','')}, {v.get('tini','')}; okuyuş: {v.get('teslim','')}; tempo {v.get('ton_bpm','')}\n"
            f"Hedef kitle: {c.get('hedef_kitle','')}")

def sira():
    s = J(f"{A}/sira.json", {"i": 0}); i = s["i"]
    bugun = [ROSTER[(i + k) % len(ROSTER)] for k in range(PER_DAY)]
    s["i"] = (i + PER_DAY) % len(ROSTER); W(f"{A}/sira.json", s); return bugun

# ---------------- 1a) BRİF: yazar için bugünün sanatçıları + hafızaları (söz yazarı: Claude zamanlanmış görevi) ----------------
def brif():
    out = [f"# Atölye brifi · {TODAY}\n\n{KURAL}\n"]
    for a in sira():
        H = hafiza(a)
        out.append(f"\n## {a}\n{profil(a)}\nGeçmiş: " + ("; ".join(f"{s['baslik']} ({s.get('puan','?')})" for s in H['sarkilar'][-6:]) or "yok")
                   + "\nDersler:\n" + ("\n".join('- ' + d for d in H['dersler'][-10:]) or "- yok")
                   + "\nGeri bildirim:\n" + ("\n".join('- ' + d for d in H['geri_bildirim'][-8:]) or "- yok"))
    open(f"{A}/brif.md", "w").write("\n".join(out)); print("\n".join(out))

# ---------------- 1b) İSTEK: atolye/gun/<gün>.json (taslaklar + eleştiri + seçilen) → müzik istekleri ----------------
def istek():
    g = J(f"{A}/gun/{TODAY}.json")
    for a, v in g["sanatcilar"].items():
        c = CARDS[a]; vv = c.get("vokal", {}); n_ = re.findall(r"\d+", vv.get("ton_bpm", "90")); bpm = int(n_[0]) if n_ else 90
        cap = vv.get("caption", "") + ", natural human vocal performance, expressive, emotional, intimate breathing, not robotic"
        v["istekler"] = []
        for n, i in enumerate(v["secilen"][:2]):
            t = v["taslaklar"][i]; rid = f"atolye-{TODAY}-{a}-{n+1}"
            tracks = [{"id": f"at_{a}_{TODAY.replace('-','')}_{n+1}{s_}", "title": t["baslik"], "bpm": t.get("bpm", bpm) + (0 if s_ == "a" else random.randint(-5, 5)),
                       "keyscale": t.get("ton", "A minor"), "caption": cap, "lyrics": "[Intro]\n\n" + t["soz"].strip() + "\n\n[Outro]", "duration": 95, "steps": 24, "lang": "tr",
                       "seed": random.randint(1, 99999), **({"ref": SREF[a]} if s_ == "b" else {})} for s_ in "ab"]
            W(f"{ROOT}/requests/music/{rid}.json", {"name": rid, "lang": "tr", "tracks": tracks}); v["istekler"].append(rid)
        e = v.get("elestiri", {}); H = hafiza(a)
        if e.get("ders"): H["dersler"] = (H["dersler"] + [f"{TODAY}: {e['ders']}"])[-20:]; W(f"{A}/hafiza/{a}.json", H)
    W(f"{A}/gun/{TODAY}.json", g); print(" ".join(r for v in g["sanatcilar"].values() for r in v["istekler"]))

# ---------------- 1) YAZ (yedek: GitHub Models — Aralık 2026'da kapandı, kullanılmıyor) ----------------
def yaz():
    gun = {"gun": TODAY, "sanatcilar": {}}
    for a in sira():
        H = hafiza(a); c = CARDS[a]
        gecmis = "\n".join(f"- '{s['baslik']}' puan {s.get('puan','?')}: {s.get('not','')}" for s in H["sarkilar"][-6:]) or "- (henüz şarkı yok)"
        ders = "\n".join("- " + d for d in H["dersler"][-10:]) or "- (henüz ders yok)"
        fb = "\n".join("- " + d for d in H["geri_bildirim"][-8:]) or "- (yok)"
        sys_m = f"Sen {c['name']} adlı kurgusal, maskeli bir Türk sanatçısın. Kendi dalında Türkiye'nin en iyi şarkı sözü yazarı olmaya çalışıyorsun. Bir canlı yarışmada birinci olmak istiyorsun.\n{profil(a)}\n\n{KURAL}"
        usr = (f"Geçmiş şarkıların:\n{gecmis}\n\nÖğrendiğin dersler:\n{ders}\n\nYapımcının ve seyircinin geri bildirimi:\n{fb}\n\n"
               "Bugün 5 FARKLI yeni şarkı taslağı yaz (her biri farklı konu/açı). Sadece JSON döndür: "
               '[{"baslik": "...", "konu": "tek cümle", "soz": "[Verse 1]\\n...tam sözler..."}]')
        raw = ""
        try: raw = llm([{"role": "system", "content": sys_m}, {"role": "user", "content": usr}]); taslak = jparse(raw)
        except Exception as e: print("yazım hatası", a, e, "| ham:", raw[:400]); continue
        # eleştirmen: ayrı bakış, sert
        kr = ("Sert ama adil bir Türk müzik yapımcısı ve söz eleştirmenisin. Taslakları 1-10 puanla: imge (somut mu), ozgunluk (klişe var mı), "
              "soylenebilirlik (hece/nefes/etiket kurallarına uyum), kanca (nakarat akılda kalır mı), kimlik (bu sanatçıya özgü mü). "
              f"Kurallar:\n{KURAL}\nSadece JSON: " '{"puanlar": [{"i": 0, "imge": 7, "ozgunluk": 6, "soylenebilirlik": 8, "kanca": 7, "kimlik": 8, "not": "kısa gerekçe"}], "en_iyi": [i, j], "ders": "bu sanatçının yazımı için bir genel ders"}')
        try:
            k = jparse(llm([{"role": "system", "content": kr}, {"role": "user", "content": profil(a) + "\n\nTASLAKLAR:\n" + json.dumps(taslak, ensure_ascii=False)}], temp=0.2, max_tokens=1500))
        except Exception as e: print("eleştiri hatası", a, e); k = {"puanlar": [], "en_iyi": [0, 1], "ders": ""}
        sec = [i for i in k.get("en_iyi", [0, 1]) if isinstance(i, int) and i < len(taslak)][:2] or [0]
        v = c.get("vokal", {}); bpm = int(re.findall(r"\d+", v.get("ton_bpm", "90"))[0]) if re.findall(r"\d+", v.get("ton_bpm", "")) else 90
        cap = v.get("caption", "") + ", natural human vocal performance, expressive, emotional, intimate breathing, not robotic"
        istekler = []
        for n, i in enumerate(sec):
            t = taslak[i]; rid = f"atolye-{TODAY}-{a}-{n+1}"
            tracks = [{"id": f"at_{a}_{TODAY.replace('-','')}_{n+1}{s}", "title": t["baslik"], "bpm": bpm + random.randint(-6, 6), "keyscale": "A minor",
                       "caption": cap, "lyrics": "[Intro]\n\n" + t["soz"].strip() + "\n\n[Outro]", "duration": 95, "steps": 24, "lang": "tr",
                       "seed": random.randint(1, 99999), **({"ref": SREF[a]} if s == "b" and url_ok(SREF[a]) else {})} for s in "ab"]
            W(f"{ROOT}/requests/music/{rid}.json", {"name": rid, "lang": "tr", "tracks": tracks}); istekler.append(rid)
        gun["sanatcilar"][a] = {"taslaklar": taslak, "elestiri": k, "secilen": sec, "istekler": istekler}
        if k.get("ders"): H["dersler"] = (H["dersler"] + [f"{TODAY}: {k['ders']}"])[-20:]; W(f"{A}/hafiza/{a}.json", H)
    W(f"{A}/gun/{TODAY}.json", gun)
    print(json.dumps({a: v["istekler"] for a, v in gun["sanatcilar"].items()}, ensure_ascii=False))

def dispatch_music():
    g = J(f"{A}/gun/{TODAY}.json", {});
    for a, v in g.get("sanatcilar", {}).items():
        for rid in v["istekler"]:
            gh("POST", "actions/workflows/music.yml/dispatches", {"ref": "main", "inputs": {"req": f"requests/music/{rid}.json"}})

# ---------------- 2) TOPLA → Kaggle ses rengi + test ----------------
def topla():
    g = J(f"{A}/gun/{TODAY}.json")
    if not g: print("bugün yazım yok"); return
    songs, voices = [], {}
    for a, v in g["sanatcilar"].items():
        for rid in v["istekler"]:
            r = J(f"{ROOT}/requests/music/{rid}.json")
            for t in r["tracks"]:
                u = f"{RAW}/music-cache/music/{rid}/{t['id']}.ogg"
                if url_ok(u): songs.append({"id": t["id"], "url": u, "voices": [a], "lyrics": t["lyrics"], "artist": a})
        voices[a] = {"ref_url": VREF[a]}
    if not songs: print("müzik henüz yok"); return
    rid = f"atolye-test-{TODAY}"
    W(f"{ROOT}/requests/i2v/{rid}.json", {"name": f"tolun-{rid}", "mode": "svc", "score": True, "vc_steps": 25, "vc_cfg": 0.7, "voices": voices, "songs": songs})
    g["test"] = rid; W(f"{A}/gun/{TODAY}.json", g); print("test isteği", rid, len(songs), "çekim")

def dispatch_test():
    g = J(f"{A}/gun/{TODAY}.json", {})
    if g.get("test"): gh("POST", "actions/workflows/i2v.yml/dispatches", {"ref": "main", "inputs": {"req": f"requests/i2v/{g['test']}.json"}})

# ---------------- 3) DEĞERLENDİR ----------------
def degerlendir():
    g = J(f"{A}/gun/{TODAY}.json")
    if not g or not g.get("test"): print("test yok"); return
    base = f"{RAW}/i2v-cache/i2v/tolun-{g['test']}"
    try: sc = json.load(urllib.request.urlopen(f"{base}/scores.json", timeout=60))
    except Exception: print("puanlar henüz yok"); return
    rapor = [f"# Atölye raporu · {TODAY}\n"]
    for a, v in g["sanatcilar"].items():
        mine = [s for s in sc if s.get("artist") == a]
        if not mine: continue
        best = max(mine, key=lambda s: s["puan"]); H = hafiza(a)
        t = next(t for rid in v["istekler"] for t in J(f"{ROOT}/requests/music/{rid}.json")["tracks"] if t["id"] == best["id"])
        H["sarkilar"].append({"gun": TODAY, "baslik": t["title"], "id": best["id"], "puan": round(best["puan"], 2),
                              "anlasilirlik": best.get("anlasilirlik"), "ses_benzerligi": best.get("ses"), "mp3": f"{base}/{best['id']}__{a}.mp3",
                              "not": f"anlaşılırlık {best.get('anlasilirlik')}, ses {best.get('ses')}"})
        # ders: ölçümden çıkan somut gözlem
        if best.get("anlasilirlik", 1) < 0.6: H["dersler"].append(f"{TODAY}: sözler zor anlaşıldı — daha kısa satır, net ünlüler, nakaratta tekrar")
        H["sarkilar"] = H["sarkilar"][-30:]; H["dersler"] = H["dersler"][-20:]; W(f"{A}/hafiza/{a}.json", H)
        e = v["elestiri"]; ders = e.get("ders", "")
        rapor.append(f"## {CARDS[a]['name']} — “{t['title']}”\n- Toplam puan: **{best['puan']:.2f}** (anlaşılırlık {best.get('anlasilirlik')}, kendi sesine benzerlik {best.get('ses')})\n"
                     f"- Dinle: {base}/{best['id']}__{a}.mp3\n- Eleştirmenin dersi: {ders}\n- Denenen çekim: {len(mine)}\n")
    os.makedirs(f"{A}/rapor", exist_ok=True); open(f"{A}/rapor/{TODAY}.md", "w").write("\n".join(rapor)); print("\n".join(rapor))

if __name__ == "__main__":
    {"brif": brif, "istek": istek, "yaz": yaz, "dispatch_music": dispatch_music, "topla": topla, "dispatch_test": dispatch_test, "degerlendir": degerlendir}[sys.argv[1]]()
