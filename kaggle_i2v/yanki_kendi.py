"""YANKI kendiliğinden mesaj (GitHub Actions, CPU, saatte bir tetiklenir): karakter ara sıra kendisi yazar.
Her çalışmada her karakter için zar atılır (gündüz ~%20, gece ~%5; son mesajdan en az 70 dk geçmiş olmalı).
Yazı üretir (Qwen3-4B GGUF, llama.cpp); bazen Wikimedia Commons'tan açık lisanslı bir yer fotoğrafı ekler (atıflı).
Çıktı (gizli yanki-veri): sessions/<id>/gelen/<mid>.json (+ <mid>.jpg). Uygulama bunları okuyup gösterir. Son 40 mesaj tutulur.
Kayıtlar herkese açık: içerik yazdırılmaz."""
import json, os, sys, time, base64, re, random, subprocess, urllib.request, urllib.error, urllib.parse, unicodedata, traceback
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "job.json")))
TOK, REPO, FORCE = J["token"], J["repo"], J.get("force", "")
API = "https://api.github.com/repos/" + REPO
def log(*a): print(" ".join(str(x) for x in a)[:70], flush=True)
def gh(method, path, data=None, raw=False, tries=4):
    for k in range(tries):
        req = urllib.request.Request(API + path, method=method, data=json.dumps(data).encode() if data is not None else None,
            headers={"Authorization": "Bearer " + TOK, "Accept": "application/vnd.github.raw+json" if raw else "application/vnd.github+json", "User-Agent": "yanki", "X-GitHub-Api-Version": "2022-11-28"})
        try:
            with urllib.request.urlopen(req, timeout=90) as r: b = r.read(); return b if raw else (json.loads(b) if b else {})
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            if e.code in (409, 422, 500, 502, 503) and k < tries - 1: time.sleep(2 * (k + 1)); continue
            raise RuntimeError(f"GitHub {method} → {e.code}")
q = lambda p: urllib.parse.quote(p)
def ls(d): r = gh("GET", f"/contents/{q(d)}?ref=main&t={time.time()}"); return r if isinstance(r, list) else []
def get(p): return gh("GET", f"/contents/{q(p)}?ref=main&t={time.time()}", raw=True)
def put(p, b, msg):
    if isinstance(b, str): b = b.encode()
    for k in range(4):
        r = gh("GET", f"/contents/{q(p)}?ref=main&t={time.time()}"); d = {"message": msg, "content": base64.b64encode(b).decode(), "branch": "main"}
        if isinstance(r, dict) and r.get("sha"): d["sha"] = r["sha"]
        try: return gh("PUT", f"/contents/{q(p)}", d, tries=1)
        except Exception:
            if k == 3: raise
            time.sleep(2 * (k + 1))
def rm(p):
    r = gh("GET", f"/contents/{q(p)}?ref=main&t={time.time()}")
    if isinstance(r, dict) and r.get("sha"):
        try: gh("DELETE", f"/contents/{q(p)}", {"message": "yanki: eski gelen", "sha": r["sha"], "branch": "main"})
        except Exception: pass
def norm(t): t = unicodedata.normalize("NFC", (t or "").lower()); return re.sub(r"[^\wçğıöşü ]", " ", t).split()
def as_json(s):
    m = re.search(r"\{[\s\S]*\}", s or "")
    if m:
        try: return json.loads(m.group(0))
        except Exception: pass
    return {}

# --- kime yazılacak? (model yüklemeden önce zar at) ---
hour = (time.gmtime().tm_hour + 3) % 24   # İstanbul
night = hour >= 1 and hour < 9
todo = []
for d in ls("chars"):
    if d.get("type") != "dir": continue
    cid = d["name"]
    if FORCE and cid != FORCE: continue
    items = sorted(x["name"] for x in ls(f"sessions/{cid}/gelen") if x["name"].endswith(".json"))
    last = int(items[-1].split("_")[0]) if items and items[-1].split("_")[0].isdigit() else 0
    if not FORCE:
        if time.time() - last < 70 * 60: continue
        if random.random() > (0.05 if night else 0.2): continue
    todo.append((cid, items))
log("yazacak karakter sayısı:", len(todo))
if not todo: sys.exit(0)

subprocess.run([sys.executable, "-m", "pip", "install", "-q", "huggingface_hub", "llama-cpp-python", "--prefer-binary", "--extra-index-url", "https://abetlen.github.io/llama-cpp-python/whl/cpu"], check=False)
from llama_cpp import Llama
from huggingface_hub import hf_hub_download
ll = Llama(model_path=hf_hub_download("unsloth/Qwen3-4B-Instruct-2507-GGUF", "Qwen3-4B-Instruct-2507-Q4_K_M.gguf"), n_ctx=6144, n_threads=os.cpu_count() or 4, verbose=False)
def chat(msgs, max_new=220, temp=1.0):
    r = ll.create_chat_completion(messages=msgs, max_tokens=max_new, temperature=temp, top_p=0.92, repeat_penalty=1.08)
    return re.sub(r"<think>.*?</think>", "", r["choices"][0]["message"]["content"] or "", flags=re.S).strip()

def commons_photo(query):   # Wikimedia Commons: açık lisanslı fotoğraf + atıf
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": query + " filetype:bitmap", "gsrnamespace": 6, "gsrlimit": 12,
        "prop": "imageinfo", "iiprop": "url|extmetadata|mime", "iiurlwidth": 1080})
    req = urllib.request.Request(u, headers={"User-Agent": "YankiDemo/1.0 (github.com/darkpegasuslord28-cpu/tolun-farm)"})
    pages = list((json.load(urllib.request.urlopen(req, timeout=30)).get("query") or {}).get("pages", {}).values()); random.shuffle(pages)
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata") or {}
        lic = re.sub("<[^>]+>", "", (md.get("LicenseShortName") or {}).get("value", ""))
        if ii.get("mime") not in ("image/jpeg", "image/png") or not re.search(r"CC|Public domain|PD", lic, re.I): continue
        art = re.sub("<[^>]+>", "", (md.get("Artist") or {}).get("value", "bilinmiyor"))[:80].strip()
        try:
            img = urllib.request.urlopen(urllib.request.Request(ii.get("thumburl") or ii["url"], headers={"User-Agent": "YankiDemo/1.0"}), timeout=60).read()
            if 20000 < len(img) < 3_000_000: return img, f"Wikimedia Commons · {art} · {lic}", ii.get("descriptionurl", "")
        except Exception: continue
    return None, None, None

for cid, items in todo:
    try:
        P = json.loads(get(f"chars/{cid}/persona.json") or b"{}"); meta = json.loads(get(f"chars/{cid}/meta.json") or b"{}"); NAME = meta.get("name", "Karakter")
        if not P.get("kart"): log(cid, "kart yok"); continue
        sents = [x for s in P.get("samples", []) for x in re.split(r"(?<=[.!?…])\s+", s.get("text", "")) if len(norm(x)) >= 3]
        BAN = {tuple(w[i:i + 4]) for x in sents for w in [norm(x)] for i in range(max(0, len(w) - 3))}
        copies = lambda t: (lambda w: any(tuple(w[i:i + 4]) in BAN for i in range(max(0, len(w) - 3))))(norm(t))
        kart = "\n".join(l for l in P["kart"].splitlines() if not copies(l))[:5000] + ("\n\nNotlar: " + meta["extra"][:1500] if meta.get("extra") else "")
        recent = []
        for n in items[-6:]:
            try: recent.append(json.loads(get(f"sessions/{cid}/gelen/{n}") or b"{}").get("text", ""))
            except Exception: pass
        kind = random.choices(["konu", "soru", "aklima", "foto", "ani", "ozledim"], [3, 2, 1, 3, 1, 1])[0]
        if night: kind = random.choice(["aklima", "konu", "ozledim"])
        what = {"konu": "aklına gelen ilginç bir şeyi/konuyu aç (ilgi alanlarından)", "soru": "arkadaşına merak ettiğin bir şeyi sor ya da fikrini iste",
                "aklima": "kısa bir 'aklıma geldin / napıyosun' tarzı mesaj at ama klişe olmasın, bir detay ekle",
                "ozledim": "arkadaşını özlediğini, onunla konuşmak ya da sesini duymak istediğini samimi ve doğal bir şekilde söyle (abartmadan, kendi tarzınla; ör. bir sesli mesaj atmasını isteyebilirsin)", "ani": "gününden kısa bir an ya da gözlem anlat",
                "foto": "gitmek istediğin, çok sevdiğin bir yeri gördün; o yerin fotoğrafını atıp 'gitsek mi' tarzı bir şey yazacaksın"}[kind]
        sysm = (f"Sen {NAME}'sın. Arkadaşına WhatsApp'tan KENDİLİĞİNDEN, durduk yere yazıyorsun (o sana yazmadı). Saat {hour}:00. KİŞİLİK KARTIN:\n{kart}\n\n"
                "Kurallar: WhatsApp yazısı gibi kısa (1-3 cümle), samimi, küçük harf ve kısaltma serbest, emoji en fazla bir tane; kendini yapay zeka diye tanıtma; "
                "aşağıdaki son mesajlarına benzeme.\nYASAK (ses kayıtlarındaki cümleler; içeriklerini, deyimlerini ve kalıplarını ASLA kullanma):\n" + "\n".join("- " + x for x in sents[:30]) + "\nSON KENDİLİĞİNDEN MESAJLARIN:\n" + ("\n".join("- " + r for r in recent if r) or "(yok)"))
        if kind == "foto":
            o = as_json(chat([{"role": "system", "content": sysm}, {"role": "user", "content": "Gitmek istediğin gerçek bir yer seç (Türkiye ya da dünyadan; kafe, sahil, şehir, doğa…). Sadece JSON: "
                '{"yer":"yerin adı","arama":"Wikimedia Commons için kısa İngilizce arama, ör. Kuzguncuk Istanbul street","mesaj":"fotoğrafla birlikte atacağın kısa yazı"}'}], max_new=160))
            img, src, link = commons_photo(o.get("arama") or o.get("yer") or "Istanbul Bosphorus") if o else (None, None, None)
            text = (o.get("mesaj") or "").strip()
            if not img or not text: kind = "konu"
        if kind != "foto":
            text = chat([{"role": "system", "content": sysm}, {"role": "user", "content": f"Şimdi {what}. Sadece mesajı yaz."}], max_new=120).strip().strip('"')
            img = None
        if not text or copies(text): log(cid, "boş/kopya, atlandı"); continue
        mid = f"{int(time.time())}_{random.randint(100, 999)}"; parts = []
        if img:
            put(f"sessions/{cid}/gelen/{mid}.jpg", img, "yanki: gelen foto")
            parts.append({"type": "foto", "file": f"{mid}.jpg", "kaynak": src, "link": link})
        parts.append({"type": "yazi", "text": text})
        put(f"sessions/{cid}/gelen/{mid}.json", json.dumps({"id": mid, "ts": int(time.time() * 1000), "kind": kind, "parts": parts, "text": text}, ensure_ascii=False), "yanki: kendiliğinden mesaj")
        log(cid, "gönderildi", kind)
        for n in items[:-39]:   # son 40'ı tut
            rm(f"sessions/{cid}/gelen/{n}"); rm(f"sessions/{cid}/gelen/{n[:-5]}.jpg")
    except Exception: log(cid, "hata", traceback.format_exc()[-200:])
