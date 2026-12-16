"""YANKI SOHBET OTURUMU (Kaggle GPU): bir karakterle sesli sohbet.
Modeller tek kez yüklenir, sonra gizli veri reposundaki (yanki-veri) gelen kutusu birkaç saniyede bir okunur:
  ses → Whisper large-v3-turbo (yazıya) → Qwen3-8B (karakterin ağzından cevap) → VoxCPM2 (karakterin klon sesi) → giden kutusu.
Veri yerleşimi (yanki-veri, main):
  chars/<cid>/meta.json · chars/<cid>/samples/s<i>_<duygu>.<uzantı> · chars/<cid>/wa.txt · chars/<cid>/persona.json (bu betik yazar)
  sessions/<cid>/status.json · sessions/<cid>/inbox/<mid>.json (+ ses) · sessions/<cid>/outbox/<mid>.json + <mid>.mp3
Kişisel veri yalnız gizli repoda ve bu özel çekirdekte; tolun-farm'a hiçbir şey yazılmaz."""
import json, os, sys, time, base64, subprocess, re, random, urllib.request, urllib.error, urllib.parse, traceback, inspect, unicodedata
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "job.json")))
TOK, REPO, CID = J["token"], J["repo"], J["char"]
MAX_MIN, IDLE_MIN = J.get("max_min", 60), J.get("idle_min", 12)
LM_ID = J.get("llm", "Qwen/Qwen3-8B")
API = "https://api.github.com/repos/" + REPO
CPU = os.environ.get("YANKI_MODE") == "cpu"   # GitHub Actions yedeği: ekran kartı yok, kayıtlar herkese açık → içerik yazdırılmaz
W = "/tmp/yanki" if CPU else "/kaggle/working/yanki"; os.makedirs(W, exist_ok=True)
MOODS = {"gunluk": "Günlük", "saskin": "Şaşırmış", "gergin": "Gergin", "simarik": "Şımarık", "kapanis": "Kapanış", "mutlu": "Mutlu", "uzgun": "Üzgün", "sinirli": "Sinirli"}
T0 = time.time()
DBG = []
def log(*a):
    line = f"[{round(time.time() - T0)}s] " + " ".join(str(x) for x in a); DBG.append(line[:5000])
    print(line[:48] if CPU else line, flush=True)

# ---------- GitHub (contents API) ----------
def gh(method, path, data=None, raw=False, tries=4):
    for k in range(tries):
        req = urllib.request.Request(API + path, method=method, data=json.dumps(data).encode() if data is not None else None,
            headers={"Authorization": "Bearer " + TOK, "Accept": "application/vnd.github.raw+json" if raw else "application/vnd.github+json",
                     "User-Agent": "yanki", "X-GitHub-Api-Version": "2022-11-28", "Cache-Control": "no-cache"})
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                b = r.read(); return b if raw else (json.loads(b) if b else {})
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            if e.code in (409, 422, 500, 502, 503) and k < tries - 1: time.sleep(1.5 * (k + 1)); continue
            raise RuntimeError(f"GitHub {method} {path} → {e.code} {e.read()[:200]}")
        except Exception:
            if k < tries - 1: time.sleep(2 * (k + 1)); continue
            raise
q = lambda p: urllib.parse.quote(p)
def ls(d): r = gh("GET", f"/contents/{q(d)}?ref=main&t={time.time()}"); return r if isinstance(r, list) else []
def get(p): return gh("GET", f"/contents/{q(p)}?ref=main&t={time.time()}", raw=True)
def sha_of(p): r = gh("GET", f"/contents/{q(p)}?ref=main&t={time.time()}"); return r.get("sha") if isinstance(r, dict) else None
def put(p, b, msg="yanki"):
    if isinstance(b, str): b = b.encode()
    for k in range(4):
        d = {"message": msg, "content": base64.b64encode(b).decode(), "branch": "main"}; s = sha_of(p)
        if s: d["sha"] = s
        try: return gh("PUT", f"/contents/{q(p)}", d, tries=1)
        except Exception as e:
            if k == 3: raise
            time.sleep(1.5 * (k + 1))
def rm(p):
    s = sha_of(p)
    if s:
        try: gh("DELETE", f"/contents/{q(p)}", {"message": "yanki: işlendi", "sha": s, "branch": "main"})
        except Exception as e: log("silinemedi", p, repr(e)[:120])
def status(state, **kw): put(f"sessions/{CID}/status.json", json.dumps({"state": state, "ts": int(time.time() * 1000), **kw}, ensure_ascii=False), "yanki: durum " + state)

SID = J.get("sid") or str(int(time.time()))
LOCK = f"sessions/{CID}/lock.json"
def take_lock():   # aynı karakter için tek oturum: ilk gelen kilidi alır; kalp atışı 5 dk kesilirse kilit devralınır
    body = json.dumps({"sid": SID, "ts": int(time.time()), "mode": "cpu" if CPU else "gpu"})
    try:
        gh("PUT", f"/contents/{q(LOCK)}", {"message": "yanki: kilit", "content": base64.b64encode(body.encode()).decode(), "branch": "main"}, tries=1); return True
    except Exception:
        old = json.loads(get(LOCK) or b"{}")
        if old.get("sid") == SID: return True
        if time.time() - old.get("ts", 0) > 300: put(LOCK, body, "yanki: eski kilit devralındı"); return True
        return False
def beat_lock(): put(LOCK, json.dumps({"sid": SID, "ts": int(time.time()), "mode": "cpu" if CPU else "gpu"}), "yanki: kilit")
def dbg():
    try: put(f"sessions/{CID}/debug.log", "\n".join(DBG[-400:]), "yanki: kayıt")
    except Exception: pass
def live_other():
    try: c = json.loads(get(f"sessions/{CID}/status.json") or b"{}")
    except Exception: return False
    return c.get("state") in ("kuruluyor", "hazir", "yaziyor") and time.time() * 1000 - c.get("ts", 0) < 180000
if not CPU and not take_lock(): log("bu karakter için başka oturum açık, çıkılıyor"); sys.exit(0)
if CPU and live_other(): log("Kaggle oturumu zaten açık, yedek çıkıyor"); sys.exit(0)
try:
    if CPU: status("sirada", msg="Yedek sunucu hazırlanıyor")
    else: status("kuruluyor", msg="Modeller yükleniyor")
    # ---------- ortam (tolun-env: VoxCPM2 + Whisper önbelleği) ----------
    def _find_env():
        for root, dirs, _ in os.walk("/kaggle/input"):
            if root.count(os.sep) > 6: dirs[:] = []; continue
            if "whisper" in dirs and "models" in dirs: return root
    ENV = _find_env() if os.path.isdir("/kaggle/input") else None
    MODELS = (ENV + "/models") if ENV else "/nonexistent"
    def M(rid): d = os.path.join(MODELS, rid.replace("/", "__")); return d if os.path.isdir(d) else rid
    t = time.time()
    if CPU:
        def pip(*a):
            r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", *a], capture_output=True, text=True)
            log("pip", r.returncode, " ".join(a)[:60], ((r.stderr or "") + (r.stdout or ""))[-300:].replace("\n", " | "))
        pip("torch==2.8.0", "torchaudio==2.8.0", "voxcpm", "faster-whisper", "jiwer", "resemblyzer", "huggingface_hub", "soundfile", "--extra-index-url", "https://download.pytorch.org/whl/cpu")
        r = subprocess.run([sys.executable, "-m", "pip", "list"], capture_output=True, text=True); log("sürümler", " ".join(l.split()[0] + "=" + l.split()[1] for l in r.stdout.splitlines() if l.lower().startswith(("torch", "voxcpm", "transformers", "numpy")) and len(l.split()) > 1))
        pip("llama-cpp-python", "--prefer-binary", "--extra-index-url", "https://abetlen.github.io/llama-cpp-python/whl/cpu")
    else:
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "voxcpm", "openai-whisper", "jiwer", "bitsandbytes", "accelerate", "transformers", "resemblyzer"], check=False)
    log("paketler", round(time.time() - t), "sn · ortam:", ENV)
    if CPU: log("python", sys.executable, sys.version.split()[0]); import importlib; importlib.invalidate_caches()
    import torch, numpy as np, soundfile as sf, jiwer
    NG = torch.cuda.device_count(); D0 = "cuda:0" if NG else "cpu"; D1 = ("cuda:1" if NG > 1 else D0)
    if CPU: torch.set_num_threads(os.cpu_count() or 4)
    from voxcpm import VoxCPM
    _kw = {"load_denoiser": False}
    if CPU and "device" in inspect.signature(VoxCPM.from_pretrained).parameters: _kw["device"] = "cpu"
    tts = VoxCPM.from_pretrained(M("openbmb/VoxCPM2"), **_kw); SR = tts.tts_model.sample_rate
    GSIG = set(inspect.signature(tts.generate).parameters)
    log("VoxCPM2 hazır", SR, sorted(GSIG))
    if CPU:
        from faster_whisper import WhisperModel
        try: _fw = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 4)
        except Exception as e: log("turbo yok", repr(e)[:80]); _fw = WhisperModel("small", device="cpu", compute_type="int8")
        def transcribe(p): segs, _ = _fw.transcribe(p, language="tr", beam_size=1, vad_filter=True); return " ".join(x.text for x in segs).strip()
    else:
        import whisper
        asr = whisper.load_model("large-v3-turbo", download_root=(ENV + "/whisper") if ENV else None, device=D0)
        def transcribe(p): return asr.transcribe(p, language="tr", fp16=True)["text"].strip()
    log("Whisper hazır")
    try:
        from resemblyzer import VoiceEncoder, preprocess_wav; VE = VoiceEncoder(device="cpu")
    except Exception as e: VE = None; log("resemblyzer yok", repr(e)[:100])
    if not CPU: status("kuruluyor", msg="Beyin yükleniyor")
    if CPU:
        from llama_cpp import Llama
        from huggingface_hub import hf_hub_download
        _gg = hf_hub_download(J.get("gguf_repo", "unsloth/Qwen3-4B-Instruct-2507-GGUF"), J.get("gguf_file", "Qwen3-4B-Instruct-2507-Q4_K_M.gguf"))
        _ll = Llama(model_path=_gg, n_ctx=8192, n_threads=os.cpu_count() or 4, verbose=False)
        log("LLM hazır (CPU)")
        def chat(msgs, max_new=300, temp=0.85):
            r = _ll.create_chat_completion(messages=msgs, max_tokens=max_new, temperature=temp, top_p=0.9, repeat_penalty=1.07)
            return re.sub(r"<think>.*?</think>", "", r["choices"][0]["message"]["content"] or "", flags=re.S).strip()
    if not CPU:
      from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
      tok = AutoTokenizer.from_pretrained(LM_ID)
      lm = AutoModelForCausalLM.from_pretrained(LM_ID, device_map={"": D1}, torch_dtype=torch.float16,
          quantization_config=BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float16))
      log("LLM hazır", LM_ID)

      def chat(msgs, max_new=300, temp=0.85):
          try: ids = tok.apply_chat_template(msgs, add_generation_prompt=True, return_tensors="pt", enable_thinking=False)
          except TypeError: ids = tok.apply_chat_template(msgs, add_generation_prompt=True, return_tensors="pt")
          ids = ids.to(lm.device)
          with torch.no_grad(): out = lm.generate(ids, max_new_tokens=max_new, do_sample=True, temperature=temp, top_p=0.9, repetition_penalty=1.07, pad_token_id=tok.eos_token_id)
          s = tok.decode(out[0][ids.shape[1]:], skip_special_tokens=True)
          return re.sub(r"<think>.*?</think>", "", s, flags=re.S).strip()
    def as_json(s):
        m = re.search(r"\{[\s\S]*\}", s)
        if m:
            try: return json.loads(m.group(0))
            except Exception: pass
        return {}

    if CPU:
        if live_other() or not take_lock(): log("Kaggle oturumu önce açıldı, yedek çıkıyor"); sys.exit(0)
    # ---------- karakter ----------
    status("kuruluyor", msg="Karakter hazırlanıyor" + (" (yedek sunucu)" if CPU else ""))
    meta = json.loads(get(f"chars/{CID}/meta.json") or b"{}"); NAME = meta.get("name", "Karakter")
    samples = []
    for f in sorted(ls(f"chars/{CID}/samples"), key=lambda x: x["name"]):
        raw = get(f["path"]); src = f"{W}/{f['name']}"; open(src, "wb").write(raw)
        wav = re.sub(r"\.[^.]+$", ".wav", src) if not src.endswith(".wav") else src.replace(".wav", "_m.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", "24000", wav], check=False)
        mood = (re.match(r"s\d+_([a-z]+)", f["name"]) or [None, "gunluk"])[1]
        samples.append({"file": wav, "name": f["name"], "mood": mood if mood in MOODS else "gunluk"})
    if not samples: raise RuntimeError("Ses örneği yok (chars/<id>/samples boş).")
    P = json.loads(get(f"chars/{CID}/persona.json") or b"{}")
    tr_cache = P.get("transcripts", {})
    for s in samples:
        s["text"] = tr_cache.get(s["name"]) or transcribe(s["file"])
        tr_cache[s["name"]] = s["text"]
        if VE: s["emb"] = VE.embed_utterance(preprocess_wav(s["file"]))
    log("örnekler", [(s["mood"], s["text"][:40]) for s in samples])
    # WhatsApp dökümü → karakterin mesajları + örnek konuşma çiftleri
    WA_RE = re.compile(r"^‎?\[?(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}[:.]\d{2}(?:[:.]\d{2})?)\]?\s*(?:-\s*)?([^:]{1,40}?):\s?(.*)$")
    SKIP = re.compile(r"(medya dahil edilmedi|media omitted|bu mesaj silindi|this message was deleted|dahil edilmedi|uçtan uca şifreli|end-to-end encrypted|\(dosya eklendi\))", re.I)
    wa_raw = get(f"chars/{CID}/wa.txt"); msgs = []
    if wa_raw:
        for l in wa_raw.decode("utf-8", "ignore").replace("\r", "").split("\n"):
            l = re.sub(r"[‎‏‪-‮]", "", l); m = WA_RE.match(l)
            if m: msgs.append([m.group(3).strip(), m.group(4)])
            elif msgs and l.strip(): msgs[-1][1] += "\n" + l
        msgs = [x for x in msgs if x[1] and not SKIP.search(x[1])]
    ME = meta.get("waName") or NAME
    mine = [t for w, t in msgs if w == ME]
    PAIRS, qb, ab = [], [], []
    for w, t in msgs:
        if w == ME: ab.append(t)
        else:
            if ab: PAIRS.append({"q": "\n".join(qb)[-400:], "a": "\n".join(ab)[:500]}); qb, ab = [], []
            qb.append(t); qb = qb[-4:]
    if ab: PAIRS.append({"q": "\n".join(qb)[-400:], "a": "\n".join(ab)[:500]})
    try:
        BANK = json.loads(get(f"chars/{CID}/bank.json") or b"[]"); PAIRS += [{"q": x["q"], "a": x["a"]} for x in BANK if x.get("q") and x.get("a")]
    except Exception as e: BANK = []; log("banka okunamadı", repr(e)[:80])
    log("WhatsApp:", len(msgs), "mesaj,", len(mine), "karakterin,", len(PAIRS), "çift (banka", len(BANK), ")")

    if not P.get("kart"):
        status("kuruluyor", msg="Kişilik çıkarılıyor")
        sysP = ("Sen bir karakter analistisin. Verilen gerçek ses kaydı dökümleri ve WhatsApp mesajlarından, bir yapay zekanın bu kişiyi birebir taklit edebilmesi için "
                "Türkçe ve ayrıntılı bir KİŞİLİK KARTI yaz. Uydurma, sadece veriden çıkar. Başlıklar: Genel enerji; Konuşma ritmi ve dolgu sesleri; Sık kelimeler, kalıplar ve hitaplar (tırnak içinde); "
                "Yazım/konuşma tarzı; Mizah ve tepkiler; Ruh hallerine göre konuşma (şaşkın, gergin, şımarık, günlük, vedalaşırken); İlgi alanları; Asla yapmadıkları; 8-12 örnek replik.")
        inp = (f"KİŞİ: {NAME}" + (f" (kullanıcıya göre: {meta['rel']})" if meta.get("rel") else "") + "\n\nSES KAYITLARI:\n" +
               "\n".join(f"[{MOODS[s['mood']]}] {s['text']}" for s in samples) +
               (("\n\nWHATSAPP MESAJLARI (" + NAME + " yazdı):\n" + "\n".join(mine[-300:])[-12000:]) if mine else "") +
               (("\n\nKULLANICI NOTLARI:\n" + meta["extra"]) if meta.get("extra") else ""))
        kart = chat([{"role": "system", "content": sysP}, {"role": "user", "content": inp}], max_new=1100, temp=0.6)
        oz = chat([{"role": "user", "content": "Bu kişilik kartını tek cümleyle özetle, sadece cümleyi yaz:\n" + kart}], max_new=60, temp=0.5)
        P = {"kart": kart + (("\n\nEk notlar: " + meta["extra"]) if meta.get("extra") else ""), "ozet": oz.split("\n")[0][:200]}
    P["transcripts"] = tr_cache; P["samples"] = [{"name": s["name"], "mood": s["mood"], "text": s["text"]} for s in samples]
    put(f"chars/{CID}/persona.json", json.dumps(P, ensure_ascii=False, indent=1), "yanki: kişilik kartı")
    log("kişilik hazır:", P.get("ozet"))

    # ---------- ses üretimi ----------
    def ref_for(mood):
        c = [s for s in samples if s["mood"] == mood] or [s for s in samples if s["mood"] == "gunluk"] or samples
        return max(c, key=lambda s: len(s["text"]))
    def norm(t): t = unicodedata.normalize("NFC", t.lower()); return re.sub(r"[^\wçğıöşü ]", " ", t).split()
    def speak(text, mood, out_mp3):
        r = ref_for(mood); best = None
        clean = re.sub(r"\[[^\]]{1,24}\]", "", text); clean = re.sub(r"[^\w\sçğıöşüÇĞİÖŞÜ.,!?'’…-]", "", clean).strip() or "Hı hı."
        TAKES = 1 if CPU else J.get("takes", 3)
        for k in range(TAKES):
            kw = dict(text=clean, cfg_value=J.get("cfg", 1.8), inference_timesteps=J.get("steps", 8 if CPU else 10))
            ANY = "kwargs" in GSIG   # VoxCPM2.generate(*args, **kwargs): adlar imzada görünmüyor → ikisini de ver
            if (ANY or ("prompt_wav_path" in GSIG and "prompt_text" in GSIG)) and r["text"]: kw.update(prompt_wav_path=r["file"], prompt_text=r["text"])
            if ANY or "reference_wav_path" in GSIG: kw["reference_wav_path"] = r["file"]
            try: w = tts.generate(**kw)
            except Exception as e:
                log("tts: prompt+referans olmadı", repr(e)[:200]); kw.pop("prompt_wav_path", None); kw.pop("prompt_text", None)
                try: w = tts.generate(**kw)
                except Exception as e2:
                    log("tts: referans olmadı", repr(e2)[:200]); kw.pop("reference_wav_path", None); kw.update(prompt_wav_path=r["file"], prompt_text=r["text"]); w = tts.generate(**kw)
            log("tts kw", sorted(k for k in kw if k.endswith(("path", "text")) and k != "text"))
            fn = f"{W}/take{k}.wav"; sf.write(fn, w, SR)
            if TAKES > 1: hyp = transcribe(fn); er = jiwer.cer(" ".join(norm(clean)) or "-", " ".join(norm(hyp)) or "-")
            else: er = 0.0
            sim = 0.0
            if VE and r.get("emb") is not None:
                try: sim = float(np.dot(VE.embed_utterance(preprocess_wav(fn)), r["emb"]))
                except Exception: pass
            ex = 0.0
            if TAKES > 1:
                try:   # ifade gücü: perde + enerji değişkenliği (düz, robotik okumayı cezalandır)
                    import librosa; y16 = librosa.resample(np.asarray(w, dtype=np.float32), orig_sr=SR, target_sr=16000)
                    f0, _, _ = librosa.pyin(y16, fmin=70, fmax=500, sr=16000); f0 = f0[~np.isnan(f0)]; rms = librosa.feature.rms(y=y16)[0]
                    ex = (np.std(np.log(f0)) if len(f0) > 10 else 0) * 4 + np.std(rms) / (np.mean(rms) + 1e-6) * 0.5
                except Exception: pass
            sc = er - 0.6 * sim - 0.05 * min(1.5, ex)
            if best is None or sc < best[0]: best = (sc, fn, round(len(w) / SR, 2), round(er, 3), round(sim, 3))
            if er < 0.05 and sim > 0.85: break
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", best[1], "-af", "loudnorm=I=-16:TP=-1.5", "-c:a", "libmp3lame", "-b:a", "96k", out_mp3], check=False)
        return {"dur": best[2], "cer": best[3], "sim": best[4], "ref": r["name"]}

    TR_STOP = set("ve ile bir bu şu o da de mi mı mu mü ne ki ben sen için ama gibi çok daha var yok evet hayır ya şey".split())
    def toks(s): return [w for w in re.sub(r"[^a-zçğıöşü0-9 ]+", " ", (s or "").lower()).split() if len(w) > 1 and w not in TR_STOP]
    def retrieve(query, k=8):
        if not PAIRS: return []
        qt = set(toks(query)); sc = []
        for p in PAIRS: sc.append((sum(1 for w in toks(p["q"]) if w in qt) + 0.5 * sum(1 for w in toks(p["a"]) if w in qt), p))
        top = [p for s, p in sorted(sc, key=lambda x: -x[0]) if s > 0][: k - 3]
        rest = [p for p in PAIRS if p not in top]; random.shuffle(rest)
        return top + rest[: k - len(top)]
    # kayıtlardaki cümleler yalnız SES RENGİ için: içerikleri yasak (5'li kelime dizisi bile kopyalanmasın)
    SAMPLE_SENT = [x.strip() for s_ in samples for x in re.split(r"(?<=[.!?…])\s+", s_["text"]) if len(norm(x)) >= 3]
    BAN = {tuple(w[i:i + 4]) for x in SAMPLE_SENT for w in [norm(x)] for i in range(max(0, len(w) - 3))}
    def copies(t): w = norm(t); return any(tuple(w[i:i + 4]) in BAN for i in range(max(0, len(w) - 3)))
    def system_prompt(ex):
        return (f"Sen {NAME}'sın" + (f" ({meta['rel']})" if meta.get("rel") else "") + ". Karşındaki kişiyle WhatsApp'ta mesajlaşıyorsun; çoğu zaman SESLİ mesaj, bazen yazı. "
                f"Gerçek, canlı bir insan gibi, tamamen {NAME}'ın kafasıyla ve ağzıyla konuş.\n\nKİŞİLİK KARTIN:\n" + "\n".join(l for l in P["kart"].splitlines() if not copies(l)) + "\n\n" +
                (("TARZ ÖRNEKLERİ (sadece üslup için; aynen kopyalama):\n" + "\n\n".join(
                    "Karşıdaki: " + p["q"].replace("\n", " / ") + f"\n{NAME}: " + p["a"].replace("\n", " / ") for p in ex) + "\n\n") if ex else "") +
                "YASAK CÜMLELER (ses kayıtlarından; sadece sesin için kullanıldılar, içeriklerini ASLA tekrar etme, benzerini bile kurma):\n" +
                "\n".join("- " + x for x in SAMPLE_SENT[:30]) + "\n\n"
                "NASIL KONUŞURSUN:\n"
                "- Konuşur gibi yaz: doğal duraklamalar için virgül ve üç nokta, kısa-uzun karışık cümleler, yer yer \"hmm\", \"yani\", \"şey\", \"of\", \"haa\", yarım kalıp toparlanan cümleler. Emoji yazma.\n"
                "- Her seferinde YENİ cümleler kur; kalıp sözleri nadiren ve değiştirerek kullan. Önceki cevaplarının açılışını tekrar etme.\n"
                "- Sadece soruya cevap verip susma: tepki ver, kendi fikrini söyle, gerekirse itiraz et, bazen konuyu kendi ilgi alanına çek, kısa bir anı/gözlem anlat, merak ettiğini sor.\n"
                "- Mantıksız bir şeye sırf karşındaki istiyor diye katılma; bilmediğini biliyormuş gibi yapma.\n"
                "- Mesaj türü: duyguyu, tonu taşıyan şeyleri \"ses\" ile; çok kısa tepkileri, link/isim/liste gibi şeyleri ya da araya laf atmayı \"yazi\" ile gönder. Çoğu cevap tek mesajdır; ara sıra (her 3-4 cevapta bir) ikinci kısa bir mesaj ekle (\"bu arada…\", ani bir düşünce, konu değişimi).\n"
                "- Sesli mesaj 1-4 cümle; yazı mesajı kısa, WhatsApp gibi (küçük harf, kısaltma serbest).\n"
                f"- Rolünden çıkma, kendini yapay zeka diye tanıtma. Zararlı, yasa dışı ya da müstehcen bir şey istenirse {NAME} gibi geçiştir.\n"
                "- Sesli mesajda sayıları okunduğu gibi yaz (\"saat beş\").\n"
                'Sadece JSON döndür: {"mesajlar":[{"tur":"ses|yazi","metin":"..."}],"duygu":"gunluk|saskin|gergin|simarik|kapanis|mutlu|uzgun|sinirli"}')
    def parse_reply(out):
        ms = [x for x in (out.get("mesajlar") or []) if isinstance(x, dict) and (x.get("metin") or "").strip()]
        if not ms and out.get("metin"): ms = [{"tur": "ses", "metin": out["metin"]}]
        ms = [{"tur": "yazi" if x.get("tur") == "yazi" else "ses", "metin": x["metin"].strip()} for x in ms][:2]
        if ms and not any(x["tur"] == "ses" for x in ms) and random.random() < 0.6: ms[0]["tur"] = "ses"
        if CPU:   # yedek sunucuda tek sesli parça (her ses dakikalar sürüyor)
            seen = False
            for x in ms:
                if x["tur"] == "ses":
                    if seen: x["tur"] = "yazi"
                    seen = True
        return ms, (out.get("duygu") if out.get("duygu") in MOODS else "gunluk")

    # ---------- sohbet döngüsü ----------
    status("hazir", msg=f"{NAME} çevrimiçi", ozet=P.get("ozet", "")); beat_lock(); dbg()
    last, beat = time.time(), time.time()
    IN, OUT = f"sessions/{CID}/inbox", f"sessions/{CID}/outbox"
    while True:
        now = time.time()
        if now - T0 > MAX_MIN * 60: log("süre doldu"); break
        if now - last > IDLE_MIN * 60: log("boşta kaldı"); break
        items = ls(IN); names = {x["name"]: x for x in items}
        if "stop.json" in names: rm(names["stop.json"]["path"]); log("durdur"); break
        jobs = sorted(n for n in names if n.endswith(".json"))
        for jn in jobs:
            mid = jn[:-5]; t = time.time(); m = {}
            try:
                m = json.loads(get(names[jn]["path"]) or b"{}")
                status("yaziyor", mid=mid, msg=f"{NAME} yazıyor")
                heard = m.get("text", "")
                if m.get("audio") and m["audio"] in names:
                    raw = get(names[m["audio"]]["path"]); src = f"{W}/in_{m['audio']}"; open(src, "wb").write(raw)
                    heard = transcribe(src) or "(anlaşılamadı)"
                try: P["kart"] = json.loads(get(f"chars/{CID}/persona.json") or b"{}").get("kart") or P["kart"]   # düzenlenen kart anında geçerli
                except Exception: pass
                hist = [{"role": "user" if h.get("r") == "u" else "assistant", "content": h.get("t", "")} for h in (m.get("history") or [])[-20:] if h.get("t")]
                SYS = system_prompt(retrieve(heard))
                parts, mood = parse_reply(as_json(chat([{"role": "system", "content": SYS}] + hist + [{"role": "user", "content": heard}])))
                prev = [h["content"] for h in hist if h["role"] == "assistant"][-4:]
                head = lambda x: " ".join(norm(x)[:4])
                for _ in range(2):   # aynı açılış, aynı cümle ya da ses kaydından kopya → yeniden yaz
                    bad = (not parts) or any(copies(x["metin"]) for x in parts) or any(head(parts[0]["metin"]) == head(p_) or parts[0]["metin"][:40] == p_[:40] for p_ in prev)
                    if not bad: break
                    log("tekrar/kopya yakalandı, yeniden yazılıyor")
                    p2, m2 = parse_reply(as_json(chat([{"role": "system", "content": SYS}] + hist + [{"role": "user", "content": heard + "\n\n(Not: tamamen yeni cümlelerle, önceki cevaplarından ve ses kayıtlarındaki cümlelerden farklı bir şekilde cevap ver.)"}], temp=1.0)))
                    if p2: parts, mood = p2, m2
                if not parts: parts = [{"tur": "ses", "metin": chat([{"role": "system", "content": SYS}] + hist + [{"role": "user", "content": heard + "\n(Sadece söyleyeceğin cümleleri yaz.)"}], max_new=120)}]
                # ses yalnız istenince: "ses at", "sesli", "sesini duyayım", "konuş" vb.
                want_voice = bool(re.search(r"\bses\s*(at|gönder|kayd|yolla)|\bsesli\b|\bsesini\b|\bsesinle\b|\bsesle\b|konuşarak", heard.lower()))
                for k_, x in enumerate(parts): x["tur"] = "ses" if (want_voice and k_ == 0) else "yazi"
                outp, info = [], {}
                if want_voice:   # önce gerçek insan gibi kısa bir "birazdan atıyorum" yazısı, ses arkadan gelsin
                    ex = chat([{"role": "system", "content": SYS}] + hist + [{"role": "user", "content": heard + "\n\n(Şu an sesli mesajı HEMEN atamıyorsun. Kişiliğine uygun, gerçekçi ve her seferinde farklı bir bahaneyle birazdan atacağını söyleyen ÇOK kısa bir WhatsApp yazısı yaz (ör. yoldayım, elim dolu, kalabalıktayım, bi saniye). Sadece mesajı yaz, JSON yok.)"}], max_new=40, temp=1.05)
                    ex = re.sub(r"^[\s\"'{]+|[\s\"'}]+$", "", ex.split("\n")[0])[:160] or "bi dk, atıyorum birazdan"
                    put(f"{OUT}/{mid}.json", json.dumps({"id": mid, "heard": heard, "parts": [{"type": "yazi", "text": ex}], "text": ex, "mood": mood, "follow": mid + "b"}, ensure_ascii=False), "yanki: kısa cevap")
                    log("bahane gönderildi", round(time.time() - t, 1), "sn")
                    mid_out, heard_out = mid + "b", ""
                else: mid_out, heard_out = mid, heard
                for i, x in enumerate(parts):
                    if x["tur"] == "ses":
                        status("yaziyor", mid=mid, msg=f"{NAME} ses kaydediyor")
                        fn = f"{mid_out}_{i}.mp3"; info = speak(x["metin"], mood, f"{W}/{fn}")
                        put(f"{OUT}/{fn}", open(f"{W}/{fn}", "rb").read(), "yanki: cevap sesi")
                        outp.append({"type": "ses", "text": x["metin"], "audio": fn, "dur": info.get("dur")})
                    else: outp.append({"type": "yazi", "text": x["metin"]})
                first_audio = next((o["audio"] for o in outp if o.get("audio")), None)
                put(f"{OUT}/{mid_out}.json", json.dumps({"id": mid_out, "heard": heard_out, "parts": outp, "text": " ".join(o["text"] for o in outp), "mood": mood, "audio": first_audio, "sec": round(time.time() - t, 1), **info}, ensure_ascii=False), "yanki: cevap")
                log("cevap", mid, round(time.time() - t, 1), "sn", [o["type"] for o in outp], info, outp[0]["text"][:60])
            except Exception as e:
                log("mesaj hatası", mid, traceback.format_exc()[-600:])
                put(f"{OUT}/{mid}.json", json.dumps({"id": mid, "error": repr(e)[:300]}, ensure_ascii=False), "yanki: hata")
            rm(names[jn]["path"])
            if m.get("audio") and m["audio"] in names: rm(names[m["audio"]]["path"])
            last = time.time(); status("hazir", msg=f"{NAME} çevrimiçi", ozet=P.get("ozet", "")); beat_lock(); dbg(); beat = time.time()
        if time.time() - beat > 90: status("hazir", msg=f"{NAME} çevrimiçi", ozet=P.get("ozet", "")); beat_lock(); beat = time.time()
        time.sleep(J.get("poll", 3))
    status("kapandi", msg=f"{NAME} çevrimdışı oldu")
    dbg(); rm(LOCK)
except Exception as e:
    log("OTURUM HATASI", traceback.format_exc())
    try: status("hata", msg=repr(e)[:300]); dbg(); rm(LOCK)
    except Exception: pass
    raise
