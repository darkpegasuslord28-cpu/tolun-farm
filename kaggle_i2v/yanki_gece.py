"""YANKI GECE BANKASI (Kaggle GPU, her gece): her karakter için yeni örnek sohbetler üretir, kendine puanlatır, iyileri bankaya ekler.
Akış (karakter başına): konu listesi → her konu için arkadaş mesajı + 2 aday cevap → hakem puanı (doğallık, kişilik, zekâ, kopyasızlık) → ≥7 olan en iyi aday bankaya.
Sonunda o gecenin örneklerinden kısa "stil notları" çıkarır ve kişilik kartının sonundaki gece bölümünü yeniler.
Çıktı (gizli yanki-veri): chars/<id>/bank.json (en fazla 1500 örnek), chars/<id>/persona.json (gece stil notları), chars/<id>/gece.log
Sohbet oturumu (yanki.py) bankayı tarz örneği olarak kullanır; kayıtlardaki cümleler yine yasaktır."""
import json, os, sys, time, base64, re, random, subprocess, urllib.request, urllib.error, urllib.parse, unicodedata, traceback
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "job.json")))
TOK, REPO = J["token"], J["repo"]
BUDGET = J.get("minutes", 40) * 60; PER_CHAR = J.get("per_char", 40)
LM_ID = J.get("llm", "Qwen/Qwen3-8B")
API = "https://api.github.com/repos/" + REPO
T0 = time.time(); LOG = []
def log(*a): line = f"[{round(time.time() - T0)}s] " + " ".join(str(x) for x in a); LOG.append(line[:400]); print(line[:60], flush=True)
def gh(method, path, data=None, raw=False, tries=4):
    for k in range(tries):
        req = urllib.request.Request(API + path, method=method, data=json.dumps(data).encode() if data is not None else None,
            headers={"Authorization": "Bearer " + TOK, "Accept": "application/vnd.github.raw+json" if raw else "application/vnd.github+json", "User-Agent": "yanki", "X-GitHub-Api-Version": "2022-11-28"})
        try:
            with urllib.request.urlopen(req, timeout=90) as r: b = r.read(); return b if raw else (json.loads(b) if b else {})
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            if e.code in (409, 422, 500, 502, 503) and k < tries - 1: time.sleep(2 * (k + 1)); continue
            raise RuntimeError(f"GitHub {method} {path} → {e.code}")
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
def norm(t): t = unicodedata.normalize("NFC", (t or "").lower()); return re.sub(r"[^\wçğıöşü ]", " ", t).split()
def as_json(s):
    m = re.search(r"[\[{][\s\S]*[\]}]", s or "")
    if m:
        try: return json.loads(m.group(0))
        except Exception: pass
    return None

subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "bitsandbytes", "accelerate", "transformers"], check=False)
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
tok = AutoTokenizer.from_pretrained(LM_ID)
lm = AutoModelForCausalLM.from_pretrained(LM_ID, device_map="auto", torch_dtype=torch.float16,
    quantization_config=BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16))
log("LLM hazır", LM_ID)
def chat(msgs, max_new=300, temp=0.9):
    try: ids = tok.apply_chat_template(msgs, add_generation_prompt=True, return_tensors="pt", enable_thinking=False)
    except TypeError: ids = tok.apply_chat_template(msgs, add_generation_prompt=True, return_tensors="pt")
    ids = ids.to(lm.device)
    with torch.no_grad(): out = lm.generate(ids, max_new_tokens=max_new, do_sample=True, temperature=temp, top_p=0.92, repetition_penalty=1.07, pad_token_id=tok.eos_token_id)
    return re.sub(r"<think>.*?</think>", "", tok.decode(out[0][ids.shape[1]:], skip_special_tokens=True), flags=re.S).strip()

SEED_TOPICS = ["iş yerinde biri seni sinirlendirdi", "hafta sonu planı", "yeni bir dizi önerisi", "kripto/borsa almak mantıklı mı", "spor salonuna başlamak", "kahve mi çay mı",
    "eski bir arkadaştan haber", "taşınma / ev bakma", "bir uygulama fikri", "yapay zeka işimizi elimizden alır mı", "doğum günü hediyesi", "uykusuzluk", "bir film çıkışı",
    "telefon değiştirmek", "tatil nereye", "ailevi bir tartışma", "yeni bir hobi", "biri sana yalan söyledi gibi", "para biriktirmek", "cilt bakımı rutini",
    "trafik ve İstanbul", "oyun oynamak (Mobile Legends vb.)", "bir kararsızlık: iki seçenek arasında kalmak", "sağlıklı beslenme denemesi", "bugün çok yoruldum"]

def run_char(cid, deadline):
    P = json.loads(get(f"chars/{cid}/persona.json") or b"{}")
    meta = json.loads(get(f"chars/{cid}/meta.json") or b"{}"); NAME = meta.get("name", "Karakter")
    if not P.get("kart"): log(cid, "kişilik kartı yok, atlandı"); return
    sents = [x.strip() for s in P.get("samples", []) for x in re.split(r"(?<=[.!?…])\s+", s.get("text", "")) if len(norm(x)) >= 3]
    BAN = {tuple(w[i:i + 4]) for x in sents for w in [norm(x)] for i in range(max(0, len(w) - 3))}
    copies = lambda t: (lambda w: any(tuple(w[i:i + 4]) in BAN for i in range(max(0, len(w) - 3))))(norm(t))
    kart = "\n".join(l for l in P["kart"].split("\n## Gece stil notları")[0].splitlines() if not copies(l))
    bank = json.loads(get(f"chars/{cid}/bank.json") or b"[]")
    seen = {" ".join(norm(x["a"])[:6]) for x in bank}
    t_list = as_json(chat([{"role": "user", "content": f"Aşağıdaki kişiyle bir arkadaşının WhatsApp'ta konuşabileceği {PER_CHAR} farklı, gündelik ve çeşitli konu yaz (iş, ilişki, para, eğlence, dertleşme, fikir tartışması, şaka...). "
        f"Kısa başlıklar, sadece JSON dizi döndür.\n\nKİŞİ:\n{kart[:3000]}"}], max_new=700, temp=0.95)) or []
    topics = [t for t in t_list if isinstance(t, str)][:PER_CHAR] or []
    topics += random.sample(SEED_TOPICS, min(len(SEED_TOPICS), max(0, PER_CHAR - len(topics))))
    SYS = (f"Sen {NAME}'sın. Arkadaşınla WhatsApp'ta konuşuyorsun (sesli mesaj gibi). KİŞİLİK KARTIN:\n{kart}\n\n"
           "Kurallar: konuşur gibi doğal yaz (duraklama, 'hmm', 'yani', yarım cümle olabilir), emoji yok; 1-4 cümle; sadece cevap verip susma, fikrini söyle, gerekirse itiraz et, soru sor; "
           "kalıp sözleri nadiren kullan; ses kayıtlarındaki cümleleri tekrar etme; bilmediğini biliyormuş gibi yapma. Sadece söyleyeceğin metni yaz.")
    added = []
    for topic in topics:
        if time.time() > deadline: break
        try:
            msg = chat([{"role": "user", "content": f"Bir arkadaşın {NAME}'a şu konuda WhatsApp'tan yazıyor: '{topic}'. Arkadaşın gerçekçi, gündelik, kısa ilk mesajını yaz (Türkçe, samimi, 1-2 cümle). Sadece mesajı yaz."}], max_new=80, temp=1.0).strip().strip('"')
            cands = [chat([{"role": "system", "content": SYS}, {"role": "user", "content": msg}], max_new=160, temp=t) for t in (0.85, 1.05)]
            cands = [c.strip().strip('"') for c in cands if c and not copies(c) and " ".join(norm(c)[:6]) not in seen]
            if not cands: continue
            judge = as_json(chat([{"role": "user", "content": f"Sen sert bir diyalog editörüsün. {NAME}'ın kişilik kartı:\n{kart[:2500]}\n\nArkadaş: {msg}\n\n" +
                "\n".join(f"Aday {i + 1}: {c}" for i, c in enumerate(cands)) +
                "\n\nHer adayı 1-10 puanla: gerçek bir insan sesli mesajı kadar doğal mı, kişiliğe uyuyor mu, düşünen/sorgulayan bir zekâ var mı, klişe ve tekrar yok mu. "
                'Sadece JSON: {"puanlar":[..],"en_iyi":1}'}], max_new=60, temp=0.2)) or {}
            sc = judge.get("puanlar") or []; bi = int(judge.get("en_iyi", 1)) - 1
            if not (0 <= bi < len(cands)): bi = 0
            score = float(sc[bi]) if bi < len(sc) and isinstance(sc[bi], (int, float)) else 0
            if score >= 7:
                a = cands[bi]; added.append({"q": msg, "a": a, "konu": topic, "puan": score, "tarih": time.strftime("%Y-%m-%d")}); seen.add(" ".join(norm(a)[:6]))
        except Exception as e: log(cid, "konu hatası", repr(e)[:120])
    bank = (bank + added)
    if len(bank) > 1500: bank = sorted(bank, key=lambda x: (x.get("puan", 0), x.get("tarih", "")), reverse=True)[:1500]
    put(f"chars/{cid}/bank.json", json.dumps(bank, ensure_ascii=False, indent=0), f"yanki gece: {len(added)} yeni örnek")
    log(cid, "eklendi", len(added), "/", len(topics), "banka", len(bank))
    if len(added) >= 5:   # kendi kendine değerlendirme → kısa stil notları (kartın gece bölümü yenilenir)
        notes = chat([{"role": "user", "content": f"{NAME} adlı karakterin bu geceki en iyi örnek cevapları:\n" + "\n".join("- " + x["a"] for x in added[:25]) +
            f"\n\nKişilik kartı:\n{kart[:2000]}\n\nBu örneklerden yola çıkarak {NAME}'ın daha doğal ve daha kendine özgü konuşması için 5-7 maddelik kısa, somut stil notu yaz "
            "(nasıl tepki verir, nasıl soru sorar, nasıl itiraz eder, hangi tekrarlardan kaçınmalı). Kayıtlardaki cümleleri ve örnek cümleleri aynen yazma. Sadece maddeleri yaz."}], max_new=350, temp=0.6)
        notes = "\n".join(l for l in notes.splitlines() if l.strip() and not copies(l))[:1500]
        P2 = json.loads(get(f"chars/{cid}/persona.json") or b"{}")
        if P2.get("kart"):
            P2["kart"] = P2["kart"].split("\n## Gece stil notları")[0].rstrip() + f"\n\n## Gece stil notları ({time.strftime('%Y-%m-%d')})\n" + notes
            put(f"chars/{cid}/persona.json", json.dumps(P2, ensure_ascii=False, indent=1), "yanki gece: stil notları")

try:
    chars = [d["name"] for d in ls("chars") if d.get("type") == "dir"]
    log("karakterler", len(chars))
    for i, cid in enumerate(chars):
        left = BUDGET - (time.time() - T0)
        if left < 180: break
        try: run_char(cid, time.time() + left / (len(chars) - i))
        except Exception: log(cid, "HATA", traceback.format_exc()[-400:])
        try: put(f"chars/{cid}/gece.log", "\n".join(LOG[-200:]), "yanki gece: kayıt")
        except Exception: pass
except Exception:
    log("GECE HATASI", traceback.format_exc()[-600:]); raise
