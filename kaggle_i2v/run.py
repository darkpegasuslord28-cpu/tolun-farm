"""KAGGLE GPU İŞİ (tolun-farm i2v): job.json'daki her sabit görseli GERÇEK hareketli klibe çevirir (görüntü→video).
Modeller: "ltx" = Lightricks LTX-Video (diffusers LTXImageToVideoPipeline) · "wan" = Wan2.2-TI2V-5B (Apache-2.0, diffusers).
Çıktı: /kaggle/working/out/<id>.mp4 (+ log.json, hareket ölçüsü). Görseller tolun-farm artgen-cache'ten. Kişisel bilgi/anahtar YOK."""
import json, os, sys, time, subprocess, urllib.request, io, shutil
def torch_cuda_n():
    import torch; return torch.cuda.device_count()
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "job.json")))
# --- HIZLANDIRMA (19 Kas): hazır ortam + tek oturumda çok iş ---------------------------------------------
if os.environ.get("SUBJOB"): J = json.load(open(os.environ["SUBJOB"]))
OUT_ROOT = os.environ.get("OUT_ROOT", "/kaggle/working/out")
def _find_env():   # Kaggle çekirdek çıktısını farklı yollara bağlayabiliyor: /kaggle/input altında 'whisper' klasörü olan dizini ara
    for root, dirs, _ in os.walk("/kaggle/input"):
        if root.count(os.sep) > 6: dirs[:] = []; continue
        if "whisper" in dirs and "models" in dirs: return root
    return None
def M(rid):   # hazır ortamda yerel kopya varsa onu kullan, yoksa HF kimliği
    d = os.path.join(os.environ.get("MODELS_DIR", "/nonexistent"), rid.replace("/", "__"))
    return d if os.path.isdir(d) else rid
ENV = _find_env() if os.path.isdir("/kaggle/input") and not os.environ.get("ENV_READY") else None
if os.path.isdir("/kaggle/input") and not ENV and not os.environ.get("ENV_READY"): print("hazır ortam yok; /kaggle/input:", os.listdir("/kaggle/input"), flush=True)
if ENV and not os.environ.get("ENV_READY"):   # model önbelleği: salt-okunur girdiden sembolik bağ ağacı (kilit dosyaları yazılabilsin)
    t0 = time.time()
    if os.path.isdir(ENV + "/models"): os.environ["MODELS_DIR"] = ENV + "/models"   # model klasörleri (sembolik bağsız, Kaggle çıktısı bağları korumaz)
    if os.path.isdir(ENV + "/whisper"): os.environ["WHISPER_ROOT"] = ENV + "/whisper"
    os.environ["ENV_READY"] = "1"; print("hazır ortam bağlandı", ENV, round(time.time() - t0, 1), "sn", flush=True)
if J.get("mode") == "env":   # HAZIR ORTAM ÇEKİRDEĞİ: ağırlıkları bir kez indir → çıktısı sonraki işlerde kernel_sources ile girdi olur
    W = "/kaggle/working"; t0 = time.time()
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "huggingface_hub", "openai-whisper"], check=False)
    from huggingface_hub import snapshot_download
    for rid in J.get("hf", []):
        try: snapshot_download(rid, allow_patterns=J.get("patterns", {}).get(rid), local_dir=f"{W}/models/" + rid.replace("/", "__")); print("indi", rid, round(time.time() - t0), flush=True)
        except Exception as e: print("inemedi", rid, repr(e)[:200], flush=True)
    import whisper; whisper._download(whisper._MODELS[J.get("asr", "large-v3-turbo")], W + "/whisper", False); print("whisper indi", flush=True)
    subprocess.run("du -sh /kaggle/working/models/* /kaggle/working/whisper", shell=True); sys.exit(0)
if J.get("jobs"):   # TEK OTURUM, ÇOK İŞ: alt işler sırayla (ya da "parallel": GPU başına bir iş, T4×2)
    import torch; ng = max(1, torch.cuda.device_count()) if J.get("parallel") else 1; subs = J["jobs"]; running = []
    if ng > 1:   # paralel alt işler aynı anda pip'e yazmasın: paketleri önce bir kez kur
        t0 = time.time(); subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "voxcpm", "openai-whisper", "jiwer", "librosa", "diffusers>=0.35", "transformers", "accelerate", "sentencepiece", "ftfy", "imageio[ffmpeg]"], check=False); print("paketler", round(time.time() - t0), "sn", flush=True)
    for k, sub in enumerate(subs):
        jp = f"/kaggle/working/sub_{k}.json"; json.dump(sub, open(jp, "w"))
        env = dict(os.environ, SUBJOB=jp, OUT_ROOT=f"/kaggle/working/out/{sub['name']}")
        if ng > 1: env["CUDA_VISIBLE_DEVICES"] = str(k % ng)
        while len(running) >= ng: running = [p for p in running if p.poll() is None]; time.sleep(5)
        print("alt iş", sub["name"], "GPU", env.get("CUDA_VISIBLE_DEVICES", "hepsi"), flush=True)
        running.append(subprocess.Popen([sys.executable, os.path.abspath(__file__)], env=env))
        if ng == 1: running[-1].wait()
    for p in running: p.wait()
    sys.exit(0)
if J.get("mode") == "svc":   # SANATÇI SES RENGİ (GPU): ACE-Step şarkısı → Demucs vokal ayır → Seed-VC (MIT) şarkı ses dönüşümü → sanatçının kendi tınısı → yeniden miks
    OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []; W = "/tmp/svc"; os.makedirs(W, exist_ok=True); t0 = time.time()
    def L_(d): log.append(d); json.dump(log, open(f"{OUT}/log.json", "w"), indent=1, ensure_ascii=False); print(d, flush=True)
    try:
        SV = W + "/seed-vc"
        if not os.path.isdir(SV): subprocess.run(["git", "clone", "-q", "--depth", "1", "https://github.com/Plachtaa/seed-vc", SV], check=True)
        bg = SV + "/modules/bigvgan/bigvgan.py"   # yeni huggingface_hub: proxies/resume_download artık verilmiyor → varsayılan ver, iletme
        if os.path.exists(bg):
            t = open(bg).read().replace("proxies: Optional[Dict],", "proxies: Optional[Dict] = None,").replace("resume_download: bool,", "resume_download: bool = False,")
            t = t.replace("proxies=proxies,", "").replace("resume_download=resume_download,", ""); open(bg, "w").write(t)
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "demucs", "munch", "einops", "descript-audio-codec", "pydub", "hydra-core", "voxcpm", "soundfile", "librosa"], check=False)
        L_({"adim": "kurulum", "sn": round(time.time() - t0)})
        import soundfile as sf, torch
        REFS = {}
        need = {v: V for v, V in J["voices"].items() if V.get("design") and not V.get("ref_url")}
        for v, V in J["voices"].items():
            if V.get("ref_url"): rp = f"{W}/ref_{v}.wav"; urllib.request.urlretrieve(V["ref_url"], rp); REFS[v] = rp
        if need:   # tını referansı: VoxCPM2 ses tasarımı (bize ait, taklit değil), 15–20 sn konuşma
            from voxcpm import VoxCPM
            m = VoxCPM.from_pretrained(M("openbmb/VoxCPM2"), load_denoiser=False); SR = m.tts_model.sample_rate
            TXT = "Akşam olmuştu ve şehrin uzun sokakları yavaş yavaş sessizleşiyordu. Kimse ne olacağını bilmiyordu, ama herkes bir şeylerin değişmek üzere olduğunu hissediyordu. Ben de o gece ilk kez kendi sesimi duydum."
            for v, V in need.items():
                w = m.generate(text=f"({V['design']})" + TXT, cfg_value=V.get("cfg", 2.0), inference_timesteps=J.get("steps", 16))
                fn = f"{OUT}/ref_{v}.wav"; sf.write(fn, w, SR); REFS[v] = fn; L_({"ref": v, "sn": round(len(w) / SR, 1)})
            del m; torch.cuda.empty_cache()
        SC = []
        for S in J["songs"]:
            sid = S["id"]; src = f"{W}/{sid}.wav"; t1 = time.time()
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", S["url"], "-ar", "44100", "-ac", "2", src], check=True)
            subprocess.run([sys.executable, "-m", "demucs", "--two-stems=vocals", "-n", "htdemucs", "-o", f"{W}/sep", src], check=True)
            sep = f"{W}/sep/htdemucs/{sid}"; voc, inst = f"{sep}/vocals.wav", f"{sep}/no_vocals.wav"
            for v in S["voices"]:
                od = f"{W}/vc_{sid}_{v}"; shutil.rmtree(od, ignore_errors=True)
                r = subprocess.run([sys.executable, "inference.py", "--source", voc, "--target", REFS[v], "--output", od, "--diffusion-steps", str(J.get("vc_steps", 40)),
                                    "--length-adjust", "1.0", "--inference-cfg-rate", str(J.get("vc_cfg", 0.7)), "--f0-condition", "True", "--auto-f0-adjust", "False",
                                    "--semi-tone-shift", str(S.get("shift", {}).get(v, 0)), "--fp16", "True"], cwd=SV, capture_output=True, text=True)
                outs = [os.path.join(od, f) for f in os.listdir(od) if f.endswith(".wav")] if os.path.isdir(od) else []
                if not outs: L_({"hata": f"{sid}/{v}", "log": (r.stdout + r.stderr)[-1500:]}); continue
                vc = outs[0]
                subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", inst, "-i", vc, "-filter_complex",
                                "[1:a]aresample=44100,highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,volume=1.15[v];[0:a][v]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[o]",
                                "-map", "[o]", "-b:a", "192k", f"{OUT}/{sid}__{v}.mp3"], check=True)
                L_({"tamam": f"{sid}__{v}", "sn": round(time.time() - t1)})
                if J.get("score"):   # ATÖLYE testi: sözler anlaşılıyor mu + ses sanatçının kendisi mi
                    try:
                        global _WH, _VE
                        if "_WH" not in globals():
                            subprocess.run([sys.executable, "-m", "pip", "install", "-q", "resemblyzer"], check=False)
                            from resemblyzer import VoiceEncoder; from transformers import pipeline as _pl; import torch as _t
                            _WH = _pl("automatic-speech-recognition", model=M("openai/whisper-large-v3-turbo"), torch_dtype=_t.float16, device=0); _VE = VoiceEncoder()
                        from resemblyzer import preprocess_wav; import numpy as np, re as _re
                        import librosa as _lr; _au, _ = _lr.load(vc, sr=16000, mono=True)   # PyAV sürüm çakışmasına karşı numpy ile ver
                        hyp = _WH({"raw": _au, "sampling_rate": 16000}, chunk_length_s=30, batch_size=4, generate_kwargs={"language": "turkish", "task": "transcribe"})["text"].lower()
                        norm = lambda t: _re.findall(r"[a-zçğıöşüâî]+", t.lower())
                        lw = set(norm(_re.sub(r"\[[^\]]*\]", " ", S.get("lyrics", "")))); hw = norm(hyp)
                        anl = round(sum(w in lw for w in hw) / max(1, len(hw)), 3) if hw else 0.0
                        e1 = _VE.embed_utterance(preprocess_wav(vc)); e2 = _VE.embed_utterance(preprocess_wav(REFS[v]))
                        cos = float(np.dot(e1, e2) / (np.linalg.norm(e1) * np.linalg.norm(e2)))
                        ses = round(max(0.0, min(1.0, (cos - 0.5) / 0.4)), 3)
                        SC.append({"id": sid, "artist": S.get("artist", v), "anlasilirlik": anl, "ses": ses, "kelime": len(hw), "puan": round(0.55 * anl + 0.45 * ses, 3), "duyulan": hyp[:300]})
                        json.dump(SC, open(f"{OUT}/scores.json", "w"), ensure_ascii=False, indent=1)
                    except Exception as e: L_({"puan_hata": repr(e)[:300]})
            if not J.get("score"): subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", src, "-af", "loudnorm=I=-14:TP=-1.5", "-b:a", "192k", f"{OUT}/{sid}__orijinal.mp3"], check=False)
    except Exception as e:
        import traceback; L_({"hata": repr(e)[:400], "iz": traceback.format_exc()[-1500:]})
    L_({"bitti": round(time.time() - t0)}); sys.exit(0)
if J.get("mode") == "heartmula":   # ŞARKI (GPU): HeartMuLa-oss-3B (Apache-2.0) — etiket + söz → tam şarkı; mula cuda:0 fp16, codec cuda:1 fp32
    OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []; W = "/tmp/hm"; t0 = time.time()
    def L_(d): log.append(d); json.dump(log, open(f"{OUT}/log.json", "w"), indent=1, ensure_ascii=False); print(d, flush=True)
    try:
        subprocess.run(f"rm -rf {W} && git clone -q --depth 1 https://github.com/HeartMuLa/heartlib {W} && cd {W} && pip -q install -e . && pip -q install -U 'huggingface_hub[cli]'", shell=True, check=True)
        for a, b in [("./ckpt", "HeartMuLa/HeartMuLaGen"), ("./ckpt/HeartMuLa-oss-3B", "HeartMuLa/HeartMuLa-oss-3B-happy-new-year"), ("./ckpt/HeartCodec-oss", "HeartMuLa/HeartCodec-oss-20260123")]:
            subprocess.run(f"cd {W} && hf download --local-dir '{a}' '{b}'", shell=True, check=True)
        L_({"kurulum_sn": round(time.time() - t0)})
        ng = int(subprocess.run("nvidia-smi -L | wc -l", shell=True, capture_output=True, text=True).stdout.strip() or 1)
        for it in J["tracks"]:
            t1 = time.time(); tid = it["id"]
            open(f"{W}/l_{tid}.txt", "w").write(it["lyrics"]); open(f"{W}/t_{tid}.txt", "w").write(it["tags"])
            for dt in (it.get("dtype", "fp16"), "fp32"):
                cmd = (f"cd {W} && python ./examples/run_music_generation.py --model_path=./ckpt --version=3B --lyrics l_{tid}.txt --tags t_{tid}.txt "
                       f"--save_path {OUT}/{tid}.mp3 --max_audio_length_ms {int(it.get('duration', 180) * 1000)} --cfg_scale {it.get('cfg', 1.5)} --temperature {it.get('temp', 1.0)} --topk {it.get('topk', 50)} "
                       f"--mula_device cuda:0 --codec_device {'cuda:1' if ng > 1 else 'cuda:0'} --mula_dtype {dt} --codec_dtype fp32")
                r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
                ok = r.returncode == 0 and os.path.exists(f"{OUT}/{tid}.mp3")
                L_({"id": tid, "dtype": dt, "ok": ok, "sn": round(time.time() - t1), "hata": (r.stderr or "")[-1500:] if not ok else ""})
                if ok: break
    except Exception as e:
        L_({"HATA": repr(e)[:1500]})
    sys.exit(0)

if J.get("mode") == "musepose":   # KARAKTER HAREKETİ (GPU): MusePose (TMElyralab) — stok videodaki insan hareketi → onaylı karakter görseli. Poz: rtmlib (DWPose, onnx)
    OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []; W = "/tmp/mp"; os.makedirs(W, exist_ok=True); MP = W + "/MusePose"; t0 = time.time()   # /kaggle/working 20 GB sınırı → ağırlıklar /tmp
    def L_(d): log.append(d); json.dump(log, open(f"{OUT}/log.json", "w"), indent=1, ensure_ascii=False); print(d, flush=True)
    try:
        if not os.path.isdir(MP): subprocess.run(["git", "clone", "-q", "--depth", "1", "https://github.com/TMElyralab/MusePose", MP], check=True)
        subprocess.run([sys.executable, "-m", "pip", "install", "-q", "diffusers==0.27.2", "transformers==4.38.2", "huggingface_hub==0.25.2", "accelerate==0.29.3",
                        "omegaconf", "einops", "av", "decord", "imageio[ffmpeg]", "rtmlib", "onnxruntime-gpu", "opencv-python-headless"], check=False)
        subprocess.run([sys.executable, "-m", "pip", "uninstall", "-y", "-q", "peft"], check=False)
        subprocess.run(["sed", "-i", "s/src_fps = src_fps \\/\\/ (args.skip + 1)/src_fps = int(float(src_fps)) \\/\\/ (args.skip + 1)/", MP + "/test_stage_2.py"], check=False)   # yeni av: fps Rational   # hazır peft, eski accelerate ile çakışıyor (diffusers 0.27 için gereksiz)
        from huggingface_hub import snapshot_download, hf_hub_download
        PW = MP + "/pretrained_weights"; os.makedirs(PW + "/MusePose", exist_ok=True)
        # Tüm ağırlıklar tek aynada (jhj0517/MusePose: MusePose/, image_encoder/, sd-image-variations-diffusers/, sd-vae-ft-mse/) — lambdalabs deposu kaldırılmış
        snapshot_download("jhj0517/MusePose", allow_patterns=["MusePose/*.pth", "image_encoder/*", "sd-image-variations-diffusers/*", "sd-image-variations-diffusers/unet/*", "sd-vae-ft-mse/*"],
                          ignore_patterns=["*.safetensors"], local_dir=PW)
        subprocess.run("df -h /tmp /kaggle/working | tail -2; du -sh /tmp/mp/MusePose/pretrained_weights/*", shell=True)
        L_({"adim": "agirliklar", "sn": round(time.time() - t0), "musepose": sorted(os.listdir(PW + "/MusePose"))})
        import numpy as np, cv2
        from rtmlib import Wholebody, draw_skeleton
        wb = Wholebody(mode="performance", backend="onnxruntime", device="cuda", to_openpose=True)
        def kp(img):
            k, s = wb(img); i = int(np.argmax([(ss[:18] > 0.3).sum() for ss in s])) if len(k) else 0
            return (k[i:i + 1], s[i:i + 1]) if len(k) else (None, None)
        def body_box(k, s):   # gövde noktalarının (0–17) kutusu
            m = s[0][:18] > 0.3; p = k[0][:18][m]; return p.min(0), p.max(0)
        cases = {}
        for it in J["items"]:
            tid = it["id"]; ti = time.time()
            try:
                rp = f"{W}/{tid}_ref.png"; vp = f"{W}/{tid}_drive.mp4"
                urllib.request.urlretrieve(it["ref"] if it["ref"].startswith("http") else "https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/i2v-cache/" + it["ref"], rp)
                if not os.path.exists(vp): urllib.request.urlretrieve(it["drive"], vp)
                ref = cv2.imread(rp); RH, RW = ref.shape[:2]
                rk, rs = kp(ref); assert rk is not None, "referansta insan bulunamadı"
                r0, r1 = body_box(rk, rs)
                cap = cv2.VideoCapture(vp); fps = cap.get(cv2.CAP_PROP_FPS) or 25
                cap.set(cv2.CAP_PROP_POS_MSEC, 1000 * it.get("start", 0)); frames = []
                while len(frames) < int(fps * it.get("dur", 4)):
                    ok, fr = cap.read()
                    if not ok: break
                    frames.append(fr)
                assert frames, "sürücü videodan kare okunamadı"
                dk, ds = kp(frames[0]); assert dk is not None, "sürücü videoda insan yok"
                d0, d1 = body_box(dk, ds)
                sc = float((r1 - r0)[1] / max(1.0, (d1 - d0)[1]))   # boy oranı
                off = ((r0 + r1) / 2) - ((d0 + d1) / 2) * sc
                pp = f"{W}/{tid}_kps.mp4"; vw = cv2.VideoWriter(pp, cv2.VideoWriter_fourcc(*"mp4v"), fps, (RW, RH))
                last = (dk, ds)
                for fr in frames:
                    k, s = kp(fr)
                    if k is None: k, s = last
                    last = (k, s); k2 = k.copy(); k2[..., :2] = k2[..., :2] * sc + off
                    canvas = np.zeros((RH, RW, 3), np.uint8)
                    vw.write(draw_skeleton(canvas, k2, s, openpose_skeleton=True, kpt_thr=0.3))
                vw.release()
                cases[rp] = [pp]; L_({"id": tid, "adim": "poz", "kare": len(frames), "olcek": round(sc, 3), "sn": round(time.time() - ti)})
            except Exception as e:
                L_({"id": tid, "ok": False, "adim": "poz", "err": repr(e)[:400]})
        if cases:
            import yaml
            cfg = yaml.safe_load(open(MP + "/configs/test_stage_2.yaml")); cfg["test_cases"] = cases
            yaml.safe_dump(cfg, open(MP + "/configs/tolun.yaml", "w"), allow_unicode=True)
            w, h = J.get("size", [384, 576])
            r = subprocess.run([sys.executable, "test_stage_2.py", "--config", "./configs/tolun.yaml", "-W", str(w), "-H", str(h), "-L", str(J.get("L", 96)),
                                "-S", str(J.get("S", 32)), "--steps", str(J.get("steps", 20)), "--skip", str(J.get("skip", 1)), "--cfg", str(J.get("cfg", 3.5))],
                               cwd=MP, capture_output=True, text=True)
            print(r.stdout[-3000:], r.stderr[-3000:], flush=True)
            got = []
            for root, _, fs in os.walk(MP + "/output"):
                for f in fs:
                    if f.endswith(".mp4"):
                        tid = os.path.basename(f).split("_ref")[0]; kind = "grid" if f.count("_") > 6 else "anim"
                        dst = f"{OUT}/{tid}_{kind}.mp4"; shutil.copy(os.path.join(root, f), dst); got.append(os.path.basename(dst))
            L_({"adim": "uretim", "ok": r.returncode == 0 and bool(got), "dosyalar": got, "sn": round(time.time() - t0), "err": r.stderr[-600:] if r.returncode else ""})
    except Exception as e:
        L_({"ok": False, "adim": "kurulum", "err": repr(e)[:600]})
    sys.exit(0)
if J.get("mode") == "sfx":   # GERÇEKÇİ EFEKT/ORTAM SESİ (GPU): AudioLDM2 (cvssp, açık) — metinden ses
    OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "diffusers==0.31.0", "transformers==4.46.3", "scipy"], check=False)
    import torch, scipy.io.wavfile as wf
    from diffusers import AudioLDM2Pipeline
    pipe = AudioLDM2Pipeline.from_pretrained(J.get("sfx_model", "cvssp/audioldm2-large"), torch_dtype=torch.float16).to("cuda")
    for it in J["items"]:
        for k in range(it.get("takes", J.get("takes", 2))):
            t0 = time.time(); oid = f"{it['id']}_t{k}"
            try:
                g = torch.Generator("cuda").manual_seed(it.get("seed", 5) + k)
                a = pipe(it["prompt"], negative_prompt=J.get("negative", "low quality, music, distorted"), num_inference_steps=J.get("steps", 150), audio_length_in_s=it.get("sec", 8), generator=g).audios[0]
                wf.write(f"{OUT}/{oid}.wav", 16000, (a * 32767).clip(-32768, 32767).astype("int16")); log.append({"id": oid, "ok": True, "sec": round(time.time() - t0)})
            except Exception as e:
                log.append({"id": oid, "ok": False, "err": repr(e)[:400]})
            json.dump(log, open(f"{OUT}/log.json", "w"), indent=1); print(log[-1], flush=True)
    sys.exit(0)
if J.get("mode") == "mmaudio":   # VİDEOYA SENKRON SES (GPU): MMAudio (hkchengrex, MIT) — görüntüye bakıp adım/kapı/ortam sesini senkron üretir
    OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []; W = "/kaggle/working/mma"
    if not os.path.isdir(W): subprocess.run(["git", "clone", "-q", "--depth", "1", "https://github.com/hkchengrex/MMAudio.git", W], check=False)
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-e", W], check=False)
    os.makedirs("/kaggle/working/vin", exist_ok=True)
    for it in J["items"]:
        src = it["video"]
        url = src if src.startswith("http") else ("https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/" + ("inputs/" + src if src.startswith("inputs/") else "i2v-cache/" + src))
        vp = f"/kaggle/working/vin/{it['id']}.mp4"
        try: urllib.request.urlretrieve(url, vp)
        except Exception as e: log.append({"id": it["id"], "ok": False, "err": "indirilemedi " + repr(e)[:200]}); continue
        for k in range(it.get("takes", J.get("takes", 2))):
            t0 = time.time(); oid = f"{it['id']}_t{k}"; od = f"/kaggle/working/mo/{oid}"
            r = subprocess.run([sys.executable, "demo.py", "--variant", J.get("variant", "large_44k_v2"), "--video", vp, "--prompt", it.get("prompt", ""),
                                "--negative_prompt", it.get("negative", J.get("negative", "music, speech, voice")), "--duration", str(it.get("sec", 8)),
                                "--seed", str(it.get("seed", 7) + k), "--output", od], cwd=W, capture_output=True, text=True)
            fl = [f for f in (os.listdir(od) if os.path.isdir(od) else []) if f.endswith((".flac", ".wav"))]
            if fl: shutil.copy(f"{od}/{fl[0]}", f"{OUT}/{oid}.flac"); log.append({"id": oid, "ok": True, "sec": round(time.time() - t0)})
            else: log.append({"id": oid, "ok": False, "err": (r.stderr or r.stdout)[-600:]})
            json.dump(log, open(f"{OUT}/log.json", "w"), indent=1); print(log[-1], flush=True)
    sys.exit(0)
if J.get("mode") == "chatterbox":   # TÜRKÇE İFADELİ SES (GPU): Chatterbox Multilingual (Resemble AI, MIT) — referans sesten klon + exaggeration/cfg
    OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "chatterbox-tts", "transformers==4.46.3", "diffusers==0.29.0"], check=False)
    import torch, torchaudio
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    m = ChatterboxMultilingualTTS.from_pretrained(device="cuda")
    refs = {}
    for v, src in J.get("refs", {}).items():
        url = src if src.startswith("http") else "https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/i2v-cache/" + src
        refs[v] = f"/kaggle/working/ref_{v}.wav"; urllib.request.urlretrieve(url, refs[v])
    for it in J["lines"]:
        for k in range(J.get("takes", 2)):
            t0 = time.time(); oid = f"{it['id']}_t{k}"
            try:
                torch.manual_seed(J.get("seed", 1) + k)
                wav = m.generate(it["text"], language_id="tr", audio_prompt_path=refs.get(it.get("ref")), exaggeration=it.get("exaggeration", 0.7), cfg_weight=it.get("cfg", 0.3))
                torchaudio.save(f"{OUT}/{oid}.wav", wav.cpu(), m.sr); log.append({"id": oid, "ok": True, "sec": round(time.time() - t0)})
            except Exception as e:
                log.append({"id": oid, "ok": False, "err": repr(e)[:400]})
            json.dump(log, open(f"{OUT}/log.json", "w"), indent=1); print(log[-1], flush=True)
    sys.exit(0)
if J.get("mode") == "voxcpm":   # TÜRKÇE SESLENDİRME (GPU): VoxCPM2 (OpenBMB, Apache-2.0) ses tasarımı/klon → her replik N deneme → Whisper ile doğruluk → en iyisi
    OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "voxcpm", "openai-whisper", "jiwer"], check=False)
    import soundfile as sf, whisper, jiwer, re, unicodedata, numpy as np
    from voxcpm import VoxCPM
    m = None
    for mid_ in ([J["tts_model"]] if J.get("tts_model") else []) + ["niobures/Trendyol-TTS", "openbmb/VoxCPM2"] if "rendyol" in J.get("tts_model", "") else [J.get("tts_model", "openbmb/VoxCPM2")]:
        try: m = VoxCPM.from_pretrained(M(mid_), load_denoiser=False); print("model:", mid_, flush=True); break
        except Exception as e: print("model yüklenemedi", mid_, repr(e)[:200], flush=True)
    SR = m.tts_model.sample_rate
    asr = whisper.load_model(J.get("asr", "large-v3-turbo"), download_root=os.environ.get("WHISPER_ROOT"), device="cuda:1" if torch_cuda_n() > 1 else "cuda")
    def norm(t): t = unicodedata.normalize("NFC", t.lower()); return re.sub(r"[^\wçğıöşü ]", " ", t).split()
    REFS = {}
    for v, V in J["voices"].items():
        if V.get("ref_url"): rp = f"/tmp/ref_{v}.wav"; urllib.request.urlretrieve(V["ref_url"], rp); REFS[v] = rp
    REF_EN = "The evening light was fading over the water, and nobody in the crowd knew what the screen would show next. But everyone felt that something strange was about to begin."
    REF_TR = "Akşam olmuştu ve okulun uzun koridorları yavaş yavaş sessizleşiyordu. Kimse ne olacağını bilmiyordu, ama herkes bir şeylerin değişmek üzere olduğunu hissediyordu."
    for v, V in J["voices"].items():          # tasarlanan sesi BİR KEZ üret → tüm repliklerde klon referansı (karakter sesi sabit kalır)
        if v in REFS or not V.get("design"): continue
        bestr = None
        for k in range(4):
            REF = REF_EN if J.get("lang") == "en" else REF_TR; w = m.generate(text=f"({V['design']})" + REF, cfg_value=V.get("cfg", 2.0), inference_timesteps=J.get("steps", 12)); fn = f"{OUT}/ref_{v}_t{k}.wav"; sf.write(fn, w, SR)
            hyp = asr.transcribe(fn, language=J.get("lang", "tr"), fp16=True)["text"]; er = jiwer.cer(" ".join(norm(REF)), " ".join(norm(hyp)) or "-")
            if bestr is None or er < bestr[0]: bestr = (er, fn)
        os.system(f"cp {bestr[1]} {OUT}/ref_{v}.wav"); REFS[v] = f"{OUT}/ref_{v}.wav"; print("ref", v, round(bestr[0], 3), flush=True)
    for L in J["lines"]:
        V = J["voices"][L["voice"]]; t0 = time.time(); best = None
        for k in range(J.get("takes", 3)):
            txt = (f"({V['design']}" + (f", {L['style']}" if L.get("style") else "") + ")" if V.get("design") and L["voice"] not in REFS else (f"({L['style']})" if L.get("style") else "")) + L["text"]
            kw = dict(text=txt, cfg_value=V.get("cfg", 2.0), inference_timesteps=J.get("steps", 12))
            if L["voice"] in REFS: kw["reference_wav_path"] = REFS[L["voice"]]
            try:
                w = m.generate(**kw); fn = f"{OUT}/{L['id']}_t{k}.wav"; sf.write(fn, w, SR)
                hyp = asr.transcribe(fn, language=J.get("lang", "tr"), fp16=True)["text"]; er = jiwer.cer(" ".join(norm(L["text"])), " ".join(norm(hyp)) or "-")
                dur = len(w) / SR; cps = len(L["text"]) / max(dur, 0.1); pen = 0 if 8 <= cps <= 17 else 0.05
                try:                                                  # ifade gücü: perde + enerji değişkenliği (duygulu okuma ödüllendirilir)
                    import librosa; y16 = librosa.resample(np.asarray(w, dtype=np.float32), orig_sr=SR, target_sr=16000)
                    f0, _, _ = librosa.pyin(y16, fmin=60, fmax=500, sr=16000); f0 = f0[~np.isnan(f0)]
                    rms = librosa.feature.rms(y=y16)[0]; ex = (np.std(np.log(f0)) if len(f0) > 10 else 0) * 4 + np.std(rms) / (np.mean(rms) + 1e-6) * 0.5
                    # cümle sonu düşüşü: "." ya da "!" ile biten replikte son perde, cümlenin ilk yarısından ≥2 yarım ton aşağıda olmalı (yoksa "devam edecek gibi")
                    fall = 12 * np.log2(np.median(f0[-12:]) / np.median(f0[:max(1, len(f0) // 2)])) if len(f0) > 24 else -3
                except Exception: ex, fall = 0, -3
                endq = L["text"].rstrip().endswith(("?", "...", "…"))
                sc = er + pen - 0.06 * min(1.5, ex) * (1 if er < 0.12 else 0) + (0 if endq or fall <= -2 else 0.04)
                if best is None or sc < best[0]: best = (sc, fn, hyp, round(dur, 2))
            except Exception as e: print("hata", L["id"], repr(e)[:200], flush=True)
        if best:
            os.system(f"cp {best[1]} {OUT}/{L['id']}.wav")
            try:
                wr = asr.transcribe(best[1], language=J.get("lang", "tr"), fp16=True, word_timestamps=True)
                json.dump([{"w": x["word"].strip(), "s": round(x["start"], 3), "e": round(x["end"], 3)} for sg in wr["segments"] for x in sg.get("words", [])], open(f"{OUT}/{L['id']}.words.json", "w"), ensure_ascii=False)
            except Exception as e: print("kelime zamanı hatası", repr(e)[:150])
        log.append({"id": L["id"], "ok": bool(best), "cer": float(round(float(best[0]), 3)) if best else None, "asr": best[2] if best else "", "dur": best[3] if best else 0, "sec": round(time.time() - t0)})
        print(log[-1], flush=True); json.dump(log, open(f"{OUT}/log.json", "w"), ensure_ascii=False, indent=1)
    sys.exit(0)
if J.get("mode") == "plate":   # FOTOĞRAF PLAKASI → 3B KAMERA (matte painting): görsel + derinlik (Depth Anything V2) → Blender projeksiyon, GPU
    OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "bpy", "imageio-ffmpeg", "transformers"], check=False)
    import imageio_ffmpeg; FF = imageio_ffmpeg.get_ffmpeg_exe()
    sc = "/kaggle/working/plate3d.py"; urllib.request.urlretrieve("https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/main/kaggle_i2v/plate3d.py", sc)
    from transformers import pipeline as _pl; from PIL import Image as _I; import numpy as _np
    dpipe = _pl("depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf", device=0)
    def fetch(src, dst):
        url = src if src.startswith("http") else "https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/i2v-cache/" + src
        urllib.request.urlretrieve(url, dst); return dst
    done = {}
    for it in J["items"]:
        t0 = time.time()
        try:
            img = done.get(it["image"]) or fetch(it["image"], f"/kaggle/working/p_{len(done)}.png")
            dep = img[:-4] + ".depth.png"
            if it.get("depth") and not os.path.exists(dep): fetch(it["depth"], dep)   # hazır/düzeltilmiş derinlik (ör. gökyüzü sabit)
            if not os.path.exists(dep):
                im = _I.open(img).convert("RGB"); d = _np.array(dpipe(im)["predicted_depth"].squeeze().cpu(), dtype=_np.float32)
                d = (d - d.min()) / (d.max() - d.min() + 1e-6); _I.fromarray((d * 65535).astype(_np.uint16)).resize(im.size, _I.BICUBIC).save(dep)
                __import__("shutil").copy(dep, f"{OUT}/{it['id']}.depth.png")
            done[it["image"]] = img
            cmd = [sys.executable, sc, img, dep, f"{OUT}/{it['id']}.mp4", "--move", it.get("move", "push"), "--sec", str(it.get("sec", 5)), "--w", str(J.get("w", 1080)), "--h", str(J.get("h", 1920)), "--amt", str(it.get("amt", 1.0)), "--grid", str(J.get("grid", 600))]
            for k in ("eyes", "blink", "flare"):
                if it.get(k): cmd += ["--" + k, it[k]]
            r = subprocess.run(cmd, env=dict(os.environ, GPU="1", FFMPEG=FF), capture_output=True, text=True)
            log.append({"id": it["id"], "model": "plate", "ok": r.returncode == 0, "sec": round(time.time() - t0), "err": "" if r.returncode == 0 else (r.stdout[-500:] + r.stderr[-800:])})
        except Exception as e:
            log.append({"id": it["id"], "model": "plate", "ok": False, "err": repr(e)[:400]})
        json.dump(log, open(f"{OUT}/log.json", "w"), indent=1); print(log[-1], flush=True)
    sys.exit(0)
if J.get("mode") == "blender":   # 3B ÜRÜN SAHNELERİ (Blender/bpy, Cycles GPU): kaggle_i2v/tolun3d.py — her sahnede aynı ürün
    OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []
    subprocess.run("apt-get install -y -qq libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 libxkbcommon0 libsm6 > /dev/null 2>&1", shell=True)
    subprocess.run([sys.executable, "-m", "pip", "install", "-q", "bpy", "imageio-ffmpeg"], check=False)
    import imageio_ffmpeg; FF = imageio_ffmpeg.get_ffmpeg_exe()
    sc = "/kaggle/working/" + J.get("script", "tolun3d.py")
    urllib.request.urlretrieve("https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/main/kaggle_i2v/" + J.get("script", "tolun3d.py"), sc)
    for it in J["shots"]:
        t0 = time.time(); fr = f"/kaggle/working/fr_{it['id']}"; fps = J.get("fps", 30)
        env = dict(os.environ, HDRI=J.get("hdri", ""), SCENE=it["scene"], W=str(J.get("w", 1080)), H=str(J.get("h", 1920)), SAMPLES=str(it.get("samples", J.get("samples", 48))), GPU="1")
        r = subprocess.run([sys.executable, sc, "anim", fr, str(fps), str(it["sec"])], env=env, capture_output=True, text=True)
        ok = r.returncode == 0 and os.path.exists(fr)
        if ok:
            subprocess.run([FF, "-y", "-v", "error", "-framerate", str(fps), "-i", f"{fr}/f_%04d.png", "-c:v", "libx264", "-crf", "14", "-preset", "slow", "-pix_fmt", "yuv420p", f"{OUT}/{it['id']}.mp4"])
            fs = sorted(os.listdir(fr)); __import__("shutil").copy(os.path.join(fr, fs[len(fs) // 2]), f"{OUT}/{it['id']}.png")
        log.append({"id": it["id"], "model": "blender", "ok": ok, "sec": round(time.time() - t0), "err": "" if ok else (r.stdout[-600:] + r.stderr[-900:])})
        json.dump(log, open(f"{OUT}/log.json", "w"), indent=1); print(log[-1], flush=True)
    sys.exit(0)
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "-U", "diffusers>=0.35", "transformers", "accelerate", "sentencepiece", "ftfy", "imageio[ffmpeg]"], check=False)
import torch, numpy as np
from PIL import Image
from diffusers.utils import export_to_video
OUT = OUT_ROOT; os.makedirs(OUT, exist_ok=True); log = []
RAW = "https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/artgen-cache/artgen/"
NEG = "static, still image, frozen, no motion, worst quality, blurry, jittery, distorted, text, watermark, people, morphing"
PIPES = {}
def pipe_for(kind):
    if kind in PIPES: return PIPES[kind]
    for k in list(PIPES): del PIPES[k]
    for D_ in (T2I, CLIP):   # aynı işte t2i/CLIP yüklendiyse GPU'yu boşalt (Wan iki karta dağıtılırken cihaz karışmasın)
        for k in list(D_): del D_[k]
    import gc; gc.collect(); torch.cuda.empty_cache()
    if kind == "wan":
        from diffusers import WanImageToVideoPipeline, AutoencoderKLWan
        mid = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"
        vae = AutoencoderKLWan.from_pretrained(mid, subfolder="vae", torch_dtype=torch.float32)
        if torch.cuda.device_count() > 1 and not J.get("wan_single"):   # T4 x2: bileşenleri iki karta doğrudan yükle (CPU RAM tepe yükü yok → "Killed" olmaz)
            p = WanImageToVideoPipeline.from_pretrained(mid, vae=vae, torch_dtype=torch.float16, device_map="balanced"); PIPES[kind] = p; return p
        p = WanImageToVideoPipeline.from_pretrained(mid, vae=vae, torch_dtype=torch.float16, low_cpu_mem_usage=True)
    else:
        from diffusers import LTXImageToVideoPipeline
        p = LTXImageToVideoPipeline.from_pretrained(J.get("ltx_model", "Lightricks/LTX-Video"), torch_dtype=torch.float16)
        p.vae.enable_tiling()
    p.enable_model_cpu_offload(); PIPES[kind] = p; return p
T2I = {}
def t2i(it):   # GÖRSEL ÜRETİMİ (GPU): RealVisXL V5 (SDXL, CreativeML OpenRAIL++-M) — fotogerçekçi ürün çekimleri
    if "p" not in T2I:
        for k in list(PIPES): del PIPES[k]
        torch.cuda.empty_cache()
        from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler
        mid = J.get("t2i_model", "SG161222/RealVisXL_V5.0")
        sch = DPMSolverMultistepScheduler(num_train_timesteps=1000, beta_start=0.00085, beta_end=0.012, beta_schedule="scaled_linear", algorithm_type="dpmsolver++", solver_order=2, use_karras_sigmas=True, steps_offset=1, timestep_spacing="leading")
        try: p = StableDiffusionXLPipeline.from_pretrained(M(mid), torch_dtype=torch.float16, variant="fp16", scheduler=sch).to("cuda")
        except Exception as e: print("fp16 varyant yok:", repr(e)[:200], flush=True); p = StableDiffusionXLPipeline.from_pretrained(M(mid), torch_dtype=torch.float16, scheduler=sch).to("cuda")
        p.scheduler = DPMSolverMultistepScheduler(num_train_timesteps=1000, beta_start=0.00085, beta_end=0.012, beta_schedule="scaled_linear", algorithm_type="dpmsolver++", solver_order=2, use_karras_sigmas=True, steps_offset=1, timestep_spacing="leading"); p.vae.enable_tiling()
        if J.get("ip_adapter"):   # karakter tutarlılığı: IP-Adapter Plus Face (h94, Apache-2.0) — referans yüz kartı
            p.load_ip_adapter(M("h94/IP-Adapter"), subfolder="sdxl_models", weight_name="ip-adapter-plus-face_sdxl_vit-h.safetensors", image_encoder_folder="models/image_encoder")
        T2I["p"] = p
    w, h = it.get("size", [832, 1216]); g = torch.Generator("cuda").manual_seed(it.get("seed", 7))
    kw = {}
    if J.get("ip_adapter"):
        from PIL import Image as _I
        if it.get("ref"):
            rp = f"/tmp/ref_{os.path.basename(it['ref'])}"
            if not os.path.exists(rp): urllib.request.urlretrieve("https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/i2v-cache/" + it["ref"], rp)
            kw["ip_adapter_image"] = _I.open(rp).convert("RGB"); T2I["p"].set_ip_adapter_scale(it.get("ip_scale", 0.55))
        else:
            kw["ip_adapter_image"] = _I.new("RGB", (224, 224)); T2I["p"].set_ip_adapter_scale(0.0)
    ims = []
    for ci in range(it.get("cands", 1)):   # SAHNE = REPLİK: birkaç aday üret, CLIP ile replikteki eyleme en çok benzeyeni seç
        g = torch.Generator("cuda").manual_seed(it.get("seed", 7) + ci * 17)
        ims.append(T2I["p"](**kw, prompt=it["prompt"], negative_prompt=it.get("negative", "text, letters, logo, watermark, people, hands, blurry, lowres, deformed, cartoon, illustration, cgi look"),
                  width=w, height=h, num_inference_steps=it.get("steps", 30), guidance_scale=it.get("cfg", 5.0), generator=g).images[0])
    sc = clip_pick(ims, it.get("action") or it["prompt"].split(",")[0]) if len(ims) > 1 else [0.0]
    best = int(np.argmax(sc)); ims[best].save(f"{OUT}/{it['id']}.png"); it["_clip"] = [round(float(x), 3) for x in sc]
    for ci, im_ in enumerate(ims):
        if ci != best: im_.resize((im_.width // 3, im_.height // 3)).save(f"{OUT}/{it['id']}_alt{ci}.jpg")
CLIP = {}
def clip_pick(ims, text):   # openai/clip-vit-large-patch14 (MIT): görüntü ↔ eylem cümlesi benzerliği
    from transformers import CLIPModel, CLIPProcessor
    if "m" not in CLIP: CLIP["m"] = CLIPModel.from_pretrained(M("openai/clip-vit-large-patch14"), torch_dtype=torch.float16).to("cuda"); CLIP["p"] = CLIPProcessor.from_pretrained(M("openai/clip-vit-large-patch14"))
    x = CLIP["p"](text=[text], images=ims, return_tensors="pt", padding=True, truncation=True).to("cuda")
    with torch.no_grad(): o = CLIP["m"](**{k: (v.half() if v.dtype == torch.float32 else v) for k, v in x.items()})
    return o.logits_per_image[:, 0].float().cpu().numpy()
def motion(fr):
    a = np.stack([np.asarray(f.convert("L").resize((128, 128)), np.float32) if hasattr(f, "convert") else np.asarray(Image.fromarray((np.asarray(f) * 255).astype(np.uint8)).convert("L").resize((128, 128)), np.float32) for f in fr])
    return round(float(np.abs(np.diff(a, axis=0)).mean()), 3)
def inpaint(it):   # TUTARLILIK: aynı ana kareyi maske kutularında yeniden boya (RealVisXL, SDXL inpaint) — mekân sabit kalır
    from diffusers import StableDiffusionXLInpaintPipeline
    from PIL import ImageDraw
    if "inp" not in T2I:   # T4 16GB: ayrı yükle + CPU offload (t2i ile paylaşınca OOM oldu)
        for D_ in (T2I, PIPES):
            for k in list(D_): del D_[k]
        import gc; gc.collect(); torch.cuda.empty_cache()
        mid = J.get("t2i_model", "SG161222/RealVisXL_V5.0")
        try: ip = StableDiffusionXLInpaintPipeline.from_pretrained(M(mid), torch_dtype=torch.float16, variant="fp16")
        except Exception: ip = StableDiffusionXLInpaintPipeline.from_pretrained(M(mid), torch_dtype=torch.float16)
        ip.enable_model_cpu_offload(); ip.vae.enable_tiling(); T2I["inp"] = ip
    src = it["image"]
    img = Image.open(f"{OUT}/{src[1:]}.png").convert("RGB") if src.startswith("@") else Image.open(io.BytesIO(urllib.request.urlopen("https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/i2v-cache/" + src, timeout=120).read())).convert("RGB")
    m = Image.new("L", img.size, 0); d = ImageDraw.Draw(m)
    for x, y, w, h in it["mask_boxes"]: d.rectangle([x, y, x + w, y + h], fill=255)
    m = T2I["inp"].mask_processor.blur(m, blur_factor=it.get("blur", 20))
    ims = []
    for ci in range(it.get("cands", 1)):
        g = torch.Generator("cuda").manual_seed(it.get("seed", 7) + ci * 17)
        o = T2I["inp"](prompt=it["prompt"], negative_prompt=it.get("negative", "text, watermark, cartoon, cgi, deformed"), image=img, mask_image=m, width=img.width, height=img.height,
                       strength=it.get("strength", 0.95), num_inference_steps=it.get("steps", 36), guidance_scale=it.get("cfg", 5.5), generator=g).images[0]
        ims.append(Image.composite(o, img, m))   # maske dışı piksel piksel aynı kalsın
    sc = clip_pick(ims, it.get("action") or it["prompt"].split(",")[0]) if len(ims) > 1 else [0.0]
    best = int(np.argmax(sc)); ims[best].save(f"{OUT}/{it['id']}.png"); it["_clip"] = [round(float(x), 3) for x in sc]
    for ci, im_ in enumerate(ims):
        if ci != best: im_.resize((im_.width // 3, im_.height // 3)).save(f"{OUT}/{it['id']}_alt{ci}.jpg")
for it in J["items"]:
    t0 = time.time(); kind = it.get("model", J.get("model", "ltx"))
    if kind in ("t2i", "inpaint"):
        try: (t2i if kind == "t2i" else inpaint)(it); log.append({"id": it["id"], "model": kind, "ok": True, "sec": round(time.time() - t0), "clip": it.get("_clip")})
        except Exception as e: log.append({"id": it["id"], "model": kind, "ok": False, "err": repr(e)[:400]})
        json.dump(log, open(f"{OUT}/log.json", "w"), indent=1); print(log[-1], flush=True); continue
    try:
        src = it["image"]; url = src if src.startswith("http") else ("https://raw.githubusercontent.com/darkpegasuslord28-cpu/tolun-farm/i2v-cache/" + src if src.startswith("i2v/") else RAW + src)
        if src.startswith("@"): img = Image.open(f"{OUT}/{src[1:]}.png").convert("RGB")   # aynı işte t2i ile üretilen görsel
        else: img = Image.open(io.BytesIO(urllib.request.urlopen(url, timeout=120).read())).convert("RGB")
        if it.get("crop"): x_, y_, w_, h_ = it["crop"]; img = img.crop((x_, y_, x_ + w_, y_ + h_))   # aynı ana kareden yakın plan
        w, h = it.get("size", J.get("size", [512, 768])); img = img.resize((w, h), Image.LANCZOS)
        p = pipe_for(kind); g = torch.Generator("cpu").manual_seed(it.get("seed", 7))
        print("GPU sayısı", torch.cuda.device_count(), flush=True)
        kw = dict(image=img, prompt=it["prompt"], negative_prompt=it.get("negative", NEG), width=w, height=h, num_frames=it.get("frames", J.get("frames", 97)),
                  num_inference_steps=it.get("steps", J.get("steps", 40)), guidance_scale=it.get("cfg", 3.0 if kind == "ltx" else 5.0), generator=g)
        if kind == "ltx": kw.update(decode_timestep=0.03, decode_noise_scale=0.025)
        fr = p(**kw).frames[0]
        export_to_video(fr, f"{OUT}/{it['id']}.mp4", fps=it.get("fps", 24)); log.append({"id": it["id"], "model": kind, "ok": True, "sec": round(time.time() - t0), "motion": motion(fr)})
    except Exception as e:
        log.append({"id": it["id"], "model": kind, "ok": False, "err": repr(e)[:400]})
    json.dump(log, open(f"{OUT}/log.json", "w"), indent=1); print(log[-1], flush=True)
