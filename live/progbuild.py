#!/usr/bin/env python3
"""Garip TV yayınları (Channel 9) — senaryo partisi + seslendirmeler + canlı kütüphane klipleri → programs/<id>.mp4
python3 progbuild.py <batch.json> <tts_dir> <livelib_dir> [id ...]
Biçimler: ad, weather, psa, news, doc, kids, cook, bulletin, emergency, talk (her biri kendi grafik dili ve renk ayarıyla)."""
import json, os, random, subprocess, sys
B = json.load(open(sys.argv[1])); TTS = sys.argv[2]; LIBD = sys.argv[3]; ONLY = set(sys.argv[4:])
J = json.load(open(os.path.join(LIBD, "library.json")))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
W, H, FPS = 1280, 720, 25
os.makedirs(os.path.join(LIBD, "programs"), exist_ok=True)

def dur(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout or 0)
def esc(t): return t.replace("\\", "").replace(":", "\\:").replace("'", "’").replace("%", "")

LOOK = {   # renk/doku: TV'nin kendi "kanalı"
 "ad": "eq=saturation=1.35:contrast=1.05:brightness=0.03,colorbalance=rs=0.08:bs=-0.05",
 "weather": "eq=saturation=0.8,colorbalance=bs=0.12:rs=-0.05",
 "psa": "hue=s=0.25,eq=contrast=1.1",
 "news": "eq=saturation=0.9:contrast=1.05",
 "doc": "eq=saturation=0.7:contrast=1.15,colorbalance=rs=0.05:gs=0.03",
 "kids": "eq=saturation=1.6:brightness=0.04,colorbalance=rs=0.1:gs=0.05",
 "cook": "eq=saturation=1.2,colorbalance=rs=0.12:bs=-0.08",
 "bulletin": "hue=s=0,eq=contrast=1.2",
 "emergency": "hue=s=0,eq=contrast=1.3:brightness=-0.05",
 "talk": "eq=saturation=0.85,colorbalance=rs=0.06",
 "archive": "",
 "signal": "noise=alls=14:allf=t,eq=contrast=1.05",
 "missing": "hue=s=0.35,eq=contrast=1.1,colorbalance=rs=0.04:bs=-0.03",
}

def graphics(style, brand, cards, T, cut):
    """cards: sırayla beliren yazılar; cut: [(t0,t1)] kart zamanları."""
    b = esc(brand); g = []
    def card(i, **kw): return (esc(cards[i]), cut[i][0], cut[i][1])
    if style in ("ad", "kids", "cook"):
        col = {"ad": "0xffd23f", "kids": "0xff5fa2", "cook": "0xffa040"}[style]
        g.append(f"drawbox=x=0:y=0:w=iw:h=54:c=black@0.55:t=fill,drawtext=fontfile={FONT}:text='{b}':x=24:y=14:fontsize=26:fontcolor={col}")
        for i in range(len(cards)):
            t, a, z = card(i); yy = "h*0.62+12*sin(t*6)" if style == "kids" else "h*0.64"
            g.append(f"drawtext=fontfile={FONT}:text='{t}':x=(w-tw)/2:y={yy}:fontsize=58:fontcolor=white:borderw=4:bordercolor={col}:box=1:boxcolor=black@0.35:boxborderw=18:enable='between(t,{a:.2f},{z:.2f})'")
    elif style == "weather":
        g.append(f"drawbox=x=0:y=0:w=iw:h=60:c=0x0b2a55@0.85:t=fill,drawtext=fontfile={FONT}:text='{b}':x=24:y=16:fontsize=28:fontcolor=white")
        g.append(f"drawbox=x=iw-470:y=110:w=440:h={90*len(cards)+30}:c=0x0b2a55@0.7:t=fill")
        for i in range(len(cards)):
            t, a, z = card(i)
            g.append(f"drawtext=fontfile={FONT}:text='{t}':x=w-450:y={130+90*i}:fontsize=36:fontcolor=white:enable='gte(t,{a:.2f})'")
    elif style in ("news", "talk"):
        g.append(f"drawbox=x=0:y=ih-150:w=iw:h=78:c=0x8a0d12@0.9:t=fill,drawbox=x=0:y=ih-72:w=iw:h=40:c=black@0.85:t=fill")
        g.append(f"drawtext=fontfile={FONT}:text='{b}':x=24:y=h-138:fontsize=24:fontcolor=white")
        for i in range(len(cards)):
            t, a, z = card(i)
            g.append(f"drawtext=fontfile={FONT}:text='{t}':x=24:y=h-108:fontsize=30:fontcolor=white:enable='between(t,{a:.2f},{z:.2f})'")
        tick = esc("   ·   ".join(cards + [brand, "STAY INSIDE", "THE LIST HAS BEEN UPDATED"]))
        g.append(f"drawtext=fontfile={MONO}:text='{tick}   ·   {tick}':x=w-mod(t*140\\,(tw+w)):y=h-64:fontsize=22:fontcolor=0xffd23f")
        g.append(f"drawtext=fontfile={FONT}:text='LIVE':x=w-110:y=24:fontsize=26:fontcolor=white:box=1:boxcolor=0xc81e1e:boxborderw=8")
    elif style == "doc":
        g.append("drawbox=x=0:y=0:w=iw:h=80:c=black:t=fill,drawbox=x=0:y=ih-80:w=iw:h=80:c=black:t=fill")
        for i in range(len(cards)):
            t, a, z = card(i)
            g.append(f"drawtext=fontfile={SERIF}:text='{t}':x=(w-tw)/2:y=h*0.45:fontsize=46:fontcolor=white@0.9:enable='between(t,{a:.2f},{z:.2f})'")
        g.append(f"drawtext=fontfile={SERIF}:text='{b}':x=w-tw-30:y=h-58:fontsize=22:fontcolor=white@0.6")
    elif style in ("psa", "bulletin"):
        g.append(f"drawtext=fontfile={MONO}:text='{b}':x=(w-tw)/2:y=40:fontsize=26:fontcolor=white@0.8")
        for i in range(len(cards)):
            t, a, z = card(i)
            g.append(f"drawtext=fontfile={MONO}:text='{t}':x=(w-tw)/2:y=h*0.72:fontsize=44:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=14:enable='between(t,{a:.2f},{z:.2f})'")
    elif style == "signal":
        for i in range(len(cards)):
            t, a, z = card(i)
            g.append(f"drawtext=fontfile={MONO}:text='{t}':x=(w-tw)/2:y=h*0.80:fontsize=40:fontcolor=white:box=1:boxcolor=black@0.85:boxborderw=12:enable='between(t,{a:.2f},{z:.2f})'")
    elif style == "missing":
        g.append(f"drawbox=x=0:y=0:w=iw:h=56:c=0x2b0d0d@0.9:t=fill,drawtext=fontfile={MONO}:text='{b}':x=24:y=16:fontsize=26:fontcolor=white")
        for i in range(len(cards)):
            t, a, z = card(i)
            g.append(f"drawtext=fontfile={MONO}:text='{t}':x=w*0.5:y={170+70*i}:fontsize=34:fontcolor=0xe8e2d0:enable='gte(t,{a:.2f})'")
    elif style == "emergency":
        g.append(f"drawbox=x=0:y=0:w=iw:h=ih:c=0xa00000@0.35:t=fill:enable='lt(mod(t,2),1)'")
        g.append(f"drawtext=fontfile={FONT}:text='{b}':x=(w-tw)/2:y=50:fontsize=40:fontcolor=white:box=1:boxcolor=0xa00000:boxborderw=12")
        for i in range(len(cards)):
            t, a, z = card(i)
            g.append(f"drawtext=fontfile={FONT}:text='{t}':x=(w-tw)/2:y=h*0.5:fontsize=52:fontcolor=white:borderw=3:bordercolor=black:enable='between(t,{a:.2f},{z:.2f})'")
    return ",".join(g)

def build(P):
    pid = P["id"]; vo = [os.path.join(TTS, f"{pid}_{k}.wav") for k in range(len(P["lines"]))]
    vo = [v for v in vo if os.path.exists(v)]
    if len(vo) != len(P["lines"]): print("eksik ses", pid); return None
    ID = 1.6
    head, gap, tail = (2.4 if P["style"] == "emergency" else 1.2), 0.55, 2.2
    starts, t = [], head
    for v in vo: starts.append(t); t += dur(v) + gap
    T = t - gap + tail; TT = T + ID
    n = len(P["cards"]); cut = [(T * i / n + 0.3, T * (i + 1) / n - 0.2) for i in range(n)]
    segs = P.get("segs") or ["clip:" + c for c in P["clips"]]
    seg = T / len(segs); args = []; fc = []
    for i, sg in enumerate(segs):
        kind, _, val = sg.partition(":")
        if kind == "bars":
            args += ["-f", "lavfi", "-t", f"{seg:.2f}", "-i", f"smptehdbars=s={W}x{H}:r={FPS}"]
            fc.append(f"[{i}:v]format=yuv420p,eq=saturation=0.75:brightness=-0.05,setsar=1[c{i}]")
        elif kind == "photo":
            args += ["-loop", "1", "-t", f"{seg:.2f}", "-i", os.path.join(LIBD, val)]
            fc.append(f"color=0x17150f:s={W}x{H}:r={FPS}:d={seg:.2f}[pb{i}];[{i}:v]scale=-2:560,format=rgba,hue=s=0.3,eq=contrast=1.1[ph{i}];"
                      f"[pb{i}][ph{i}]overlay=110:80,zoompan=z='1+0.04*on/{seg*FPS:.0f}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},format=yuv420p,setsar=1[c{i}]")
        else:
            if kind == "cam": x = {"path": val, "dur": 16.0}
            else:
                L = [x for x in J["clips"].get(val, []) if x.get("shift", 0) < 0.5] or J["clips"].get(val, []); x = random.choice(L)
            ss = 0 if kind == "cam" else max(0, random.uniform(0, max(0, x["dur"] - seg - 0.3)))
            lift = ",eq=gamma=1.7" if val.startswith("room3d/") and P["style"] in ("bulletin", "psa") else ""   # bu iki renk ayarı oda kamerasını karartıyor
            args += ["-ss", f"{ss:.2f}", "-stream_loop", "-1", "-t", f"{seg:.2f}", "-i", os.path.join(LIBD, x["path"])]
            fc.append(f"[{i}:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1{lift},format=yuv420p[c{i}]")
    clips = segs
    nv = len(clips)
    fc.append("".join(f"[c{i}]" for i in range(nv)) + f"concat=n={nv}:v=1:a=0,{LOOK[P['style']]},{graphics(P['style'], P['brand'], P['cards'], T, cut)},"
              f"drawtext=fontfile={MONO}:text='S09 NETWORK':x=w-tw-22:y=h-th-18:fontsize=16:fontcolor=white@0.55,"
              f"noise=alls=6:allf=t,fade=t=out:st={T-0.5:.2f}:d=0.5[body]")
    # ağ kimliği: 1.6 sn siyah ekran, sarı lamba noktası, "09", üç kısa ton (her yayının başında aynı)
    fc.append(f"color=black:s={W}x{H}:r={FPS}:d={ID},format=yuv420p,drawtext=fontfile={MONO}:text='09':x=(w-tw)/2:y=(h-th)/2:fontsize=90:fontcolor=white@0.85,"
              f"drawbox=x=iw/2-7:y=ih/2+70:w=14:h=14:c=0xffc83a:t=fill,noise=alls=10:allf=t[id]")
    fc.append("[id][body]concat=n=2:v=1:a=0[v]")
    ai = nv; mix = ""
    for k, v in enumerate(vo):
        args += ["-i", v]; d = int(starts[k] * 1000)
        fc.append(f"[{ai}:a]aformat=sample_rates=44100:channel_layouts=stereo,highpass=f=180,lowpass=f=5500,volume=1.6,adelay={d}|{d}[v{k}]"); mix += f"[v{k}]"; ai += 1
    if P.get("music") == "none":   # test yayını: müzik yok, ince 1 kHz referans tonu
        args += ["-f", "lavfi", "-i", "sine=f=1000:r=44100"]; mv = 0.03
    else:
        mus = J["audio"]["music"].get(P.get("music", "calm")) or J["audio"]["music"]["calm"]
        args += ["-stream_loop", "-1", "-i", os.path.join(LIBD, random.choice(mus))]
        mv = 0.16 if P["style"] != "emergency" else 0.1
    fc.append(f"[{ai}:a]atrim=0:{T:.2f},aformat=sample_rates=44100:channel_layouts=stereo,volume={mv},afade=t=in:d=1,afade=t=out:st={T-1.5:.2f}:d=1.5[mu]"); mix += "[mu]"; ai += 1
    if P["style"] == "emergency":   # alarm tonu
        args += ["-f", "lavfi", "-t", "2.2", "-i", "sine=f=853:r=44100", "-f", "lavfi", "-t", "2.2", "-i", "sine=f=960:r=44100"]
        fc.append(f"[{ai}:a][{ai+1}:a]amix=2,volume=0.35,aformat=sample_rates=44100:channel_layouts=stereo[eas]"); mix += "[eas]"; ai += 2
    args += ["-f", "lavfi", "-t", f"{ID}", "-i", "aevalsrc='0.25*sin(2*PI*1000*t)*lt(mod(t,0.4),0.12)*lt(t,1.2)':s=44100"]
    fc.append(f"[{ai}:a]aformat=sample_rates=44100:channel_layouts=stereo[tones]")
    fc.append(f"{mix}amix=inputs={mix.count('[')}:duration=longest:normalize=0,atrim=0:{T:.2f}[body_a]")
    fc.append("[tones][body_a]concat=n=2:v=0:a=1[a]")
    out = os.path.join(LIBD, "programs", pid + ".mp4")
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *args, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-t", f"{TT:.2f}",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-maxrate", "5M", "-bufsize", "10M", "-c:a", "aac", "-b:a", "128k", out], capture_output=True, text=True)
    if r.returncode: print("HATA", pid, r.stderr[-600:]); return None
    return {"id": pid, "path": f"programs/{pid}.mp4", "dur": round(TT, 2), "title": P["brand"], "style": P["style"], "hook": P.get("hook") or P["lines"][-1][1]}

progs = [p for p in J.get("programs", []) if p.get("style")]   # yalnız garip-TV yayınları (eski kendi Shorts'larımız çıkarıldı)
for P in B["programs"]:
    if ONLY and P["id"] not in ONLY: continue
    e = build(P)
    if e:
        progs = [x for x in progs if x["id"] != e["id"]] + [e]; print("OK", e["id"], e["dur"])
for k, p in enumerate(progs, 1): p["num"] = k
J["programs"] = progs
json.dump(J, open(os.path.join(LIBD, "library.json"), "w"), indent=1)
