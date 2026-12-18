#!/usr/bin/env python3
"""STATION 09 — THE OBSERVER'S DESK · canlı yönetmen.
Her 20–40 sn'de bir çekim seçer (6 monitör / tek kamera / oda-CAM 7 / anomali), ffmpeg ile o an üretir,
zaman damgası sürekli MPEG-TS parçalarını bir boruya (FIFO) yazar. Ayrı bir ffmpeg boruyu -c copy ile YouTube'a iter.
Saat: gerçek ABD Doğu saati (yayına çıkış anına göre). Anomali sıklığı ET saatine bağlı (03:00 en yoğun).
Kullanım: python3 director.py <library.json> <çıktı: fifo ya da dosya> [toplam_sn] [--epoch N]
"""
import json, os, random, subprocess, sys, time, datetime
from zoneinfo import ZoneInfo

W, H, FPS = 1280, 720, 25
ET = ZoneInfo("America/New_York")
LIB = json.load(open(sys.argv[1])); OUT = sys.argv[2]
TOTAL = float(sys.argv[3]) if len(sys.argv) > 3 and not sys.argv[3].startswith("--") else 1e12
EPOCH = float(sys.argv[sys.argv.index("--epoch") + 1]) if "--epoch" in sys.argv else time.time() + 20
ROOT = os.path.dirname(os.path.abspath(sys.argv[1]))
P = lambda p: p if os.path.isabs(p) else os.path.join(ROOT, p)
ENC = ["-c:v", "libx264", "-preset", "veryfast", "-tune", "zerolatency", "-b:v", "2800k", "-maxrate", "2800k", "-bufsize", "5600k",
       "-g", str(FPS * 2), "-keyint_min", str(FPS * 2), "-sc_threshold", "0", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "2", "-f", "mpegts", "-muxdelay", "0", "-muxpreload", "0"]
FEED = "hue=s=0,eq=contrast=1.35:brightness=0.08,gblur=sigma=0.5,drawgrid=w=0:h=3:t=1:c=black@0.35"
VHS = "noise=alls=7:allf=t,vignette=PI/4.5"
F = "fontcolor=white@0.85:fontsize=20:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"


def clock(t0):   # yayındaki gerçek ET saati (pts'e göre akar)
    return f"drawtext=text='%{{pts\\:localtime\\:{int(t0)}\\:%m-%d-%Y  %H\\\\\\:%M\\\\\\:%S}}':x=w-tw-28:y=h-th-24:{F}"


def danger(t_air):   # ET saatine göre anomali olasılığı
    h = datetime.datetime.fromtimestamp(t_air, ET).hour
    return {3: 0.45, 2: 0.35, 4: 0.35, 1: 0.25, 0: 0.2, 23: 0.15}.get(h, 0.06)


RECENT = []
def pick(cat):
    pool = [c for c in LIB["clips"][cat] if c["path"] not in RECENT] or LIB["clips"][cat]
    c = random.choice(pool); RECENT.append(c["path"]); del RECENT[:-max(4, len(LIB["clips"][cat]) // 2)]
    return P(c["path"]), c.get("dur", 10)


DESC = {"d": "the island cameras"}
INFO = {}
OPS = {"recent": [], "last_t": -999, "after_prog": False, "late_hr": None}
def choose_op(spec, kind, anomaly, t, t_air, dur):
    """OPERATÖR (yorgun bekçi sesi): duruma göre replik seçer → (yol, süre, başlangıç sn) ya da None."""
    L = LIB.get("operator") or {}
    if not L: return None
    hr = datetime.datetime.fromtimestamp(t_air, ET).hour
    cat, at = None, 1.0
    if kind == "song": OPS["after_prog"] = False; return None
    if kind == "program": cat, at = "pre_program", 0.2
    elif OPS["after_prog"]: cat = "post_program"
    elif spec.get("phase") == "silence": cat = "silence"
    elif str(spec.get("phase", "")).startswith("story") and spec is not None and spec.get("first"): cat = "story"
    elif anomaly and random.random() < 0.5: cat, at = "anomaly", dur * 0.72
    elif kind == "zap" and random.random() < 0.5: cat, at = "zap", 0.6
    elif hr == 3 and OPS["late_hr"] != int(t_air // 3600): cat = "late"; OPS["late_hr"] = int(t_air // 3600)
    elif os.environ.get("OP_BRAIN") == "1": cat = None   # canlı beyin varken boş-zaman konuşmalarını o yapar
    elif t - OPS["last_t"] > 70 and random.random() < 0.45: cat = "lonely" if random.random() < 0.15 else "idle"
    OPS["after_prog"] = kind == "program"
    if not cat or not L.get(cat): return None
    cand = [x for x in L[cat] if cat != "pre_program" or x["dur"] <= 4.2] or L[cat]   # yayının kendi sesi 4.6 sn'de başlar
    pool = [x for x in cand if x["path"] not in OPS["recent"]] or cand
    x = random.choice(pool); OPS["recent"] = (OPS["recent"] + [x["path"]])[-30:]
    if at + x["dur"] > dur - 0.3: at = max(0.2, dur - x["dur"] - 0.4)
    if at + x["dur"] > dur - 0.2: return None
    OPS["last_t"] = t
    return P(x["path"]), x["dur"], at


FORCE = {}  # hikâye adımı: belirli klip/kamera/mesafe/efekt
CAMCAT = {1: "forest", 2: "park", 3: "coast", 4: "park", 5: "forest", 6: "coast", 7: "cam07", 8: "cam08", 9: "interior"}
CAMNAME = {7: "OBSERVER ROOM", 8: "CORRIDOR DOOR", 9: "SERVICE TUNNEL"}
CAMS = {}   # kamera → (klip, süre, başlangıç anı): her kamera AYNI yeri gösterir, zaman akar
def cam_pool(k):
    c = CAMCAT[k]
    if c in ("cam07", "cam08"):
        L = [x for x in LIB["clips"].get("room", []) if os.path.basename(x["path"]).startswith(c)]
    else:
        L = [x for x in LIB["clips"].get(c, []) if x.get("shift", 0) < 0.5] or LIB["clips"].get(c, [])
    return L or [x for cc in LIB["feed_cats"] for x in LIB["clips"][cc]]
def cam_assign(k, t_air):
    used = {v[0] for v in CAMS.values()}; L = [x for x in cam_pool(k) if P(x["path"]) not in used] or cam_pool(k)
    x = random.choice(L); CAMS[k] = (P(x["path"]), x.get("dur", 10), t_air)
def cam_feed(k, t_air, need):
    if k not in CAMS or t_air - CAMS[k][2] > CAMS[k][1] * 2.5: cam_assign(k, t_air)   # aynı klip ~1 dk'dan fazla dönmesin
    p, d, t0 = CAMS[k]
    return p, d, (t_air - t0) % max(1.0, d - need - 0.2) if d > need + 0.5 else 0.0
def cam_label(k): return LIB["cams"].get(str(k)) or CAMNAME.get(k, "PERIMETER")
MUS = {}    # süren müzik parçası (yol, konum)
LAST = []   # son grid/dvr çekiminde her kutunun (yol, süre, ss)
def inp(path, dur, need, ss=None):   # klipten rastgele bir pencere
    if ss is None: ss = max(0.0, random.uniform(0, max(0.0, dur - need - 0.5)))
    LAST.append((path, dur, ss))
    return ["-ss", f"{ss:.2f}", "-stream_loop", "-1", "-t", f"{need:.2f}", "-i", path]


def audio_args(dur, events):
    """Ses: sürekli oda uğultusu + düşük deniz/rüzgâr + olay sesleri (anomalide)."""
    a, fl = [], []
    bed = [random.choice(LIB["audio"]["hum"]), random.choice(LIB["audio"]["bed"])]
    for i, s in enumerate(bed):
        a += ["-stream_loop", "-1", "-t", f"{dur:.2f}", "-i", P(s)]
    return a, bed, events


def shot_grid(dur, t_air, anomaly):
    DESC["d"] = "the desk with seven monitors showing the island cameras"
    D = LIB["desk"]; bg = P(D["image"]); boxes = list(D["boxes"])
    feeds = [cam_feed(i + 1, t_air, dur) for i in range(len(boxes))]
    if anomaly:
        k = random.randrange(len(feeds)); feeds[k] = (*pick("anomaly"), None)
        alt = next((a for a in D.get("alts", []) if a["image"] == FORCE.get("alt")), None) if FORCE.get("alt") else random.choice(D.get("alts", [None]) + [None])   # oda anomalisi: lamba söner / tüm ekranlar kararır
        if alt:
            bg = P(alt["image"])
            if alt.get("screens_off"): boxes, feeds = [boxes[k]], [feeds[k]]   # tek bir ekran kendi kendine açık kalır
    args = ["-loop", "1", "-t", f"{dur:.2f}", "-i", bg]
    LAST.clear()
    for p, d, ss in feeds: args += inp(p, d, dur, ss=ss)
    fc = [f"[0]fps={FPS},scale={W}:{H},format=yuv420p,setsar=1[b0]"]
    sx, sy = W / D["w"], H / D["h"]
    for i, (x, y, w, h) in enumerate(boxes):
        fc.append(f"[{i+1}:v]fps={FPS},scale={int(w*sx)}:{int(h*sy)},{FEED},setsar=1[f{i}]")
        fc.append(f"[b{i}][f{i}]overlay={int(x*sx)}:{int(y*sy)}:shortest=1[b{i+1}]")
    n = len(boxes)
    drift = f"zoompan=z='1.02+0.012*sin(on/{FPS*7})':x='iw/2-(iw/zoom/2)+6*sin(on/{FPS*5})':y='ih/2-(ih/zoom/2)+4*sin(on/{FPS*6})':d=1:s={W}x{H}:fps={FPS}"
    fc.append(f"[b{n}]{drift},{VHS},drawtext=text='STATION 09  ·  OBSERVER DESK':x=28:y=24:{F},{clock(t_air)}[v]")
    return args, fc, len(feeds) + 1


FX = {   # ad: (ffmpeg süzgeci, OSD satırı) — t: çekim içi zaman
 "FREEZE":      ("tpad=0,select='lt(t\\,{a})+gte(t\\,{b})',setpts=N/{fps}/TB", "SIGNAL HOLD"),
 "LAMP_PULSE":  ("eq=brightness='if(between(t\\,{a}\\,{b})\\,0.25*sin(t*40)\\,0)':eval=frame", "LUMINANCE IRREGULAR"),
 "NO_SIGNAL":   ("drawbox=t=fill:c=black:enable='between(t\\,{a}\\,{b})',drawtext=text='NO SIGNAL':x=(w-tw)/2:y=(h-th)/2:fontsize=40:fontcolor=white@0.8:enable='between(t\\,{a}\\,{b})'", "LINK LOST"),
 "NEGATIVE":    ("negate=enable='between(t\\,{a}\\,{a}+0.25)'", "SENSOR FAULT"),
 "GHOST":       ("tmix=frames=12:weights='1 1 1 1 1 1 1 1 1 1 1 4':enable='between(t\\,{a}\\,{b})'", "RESIDUAL IMAGE"),
 "REVERSE":     ("reverse", "TIMECODE RUNNING BACKWARD"),
 "WRONG_LABEL": ("null", "CAM 07 · OBSERVER ROOM"),
 "PERSONNEL":   ("null", "PERSONNEL PRESENT  2"),
 "TIME_SKIP":   ("null", "TIME DISCREPANCY  +7 MIN"),
 "WHITE_FLASH": ("eq=brightness=0.9:enable='between(t\\,{a}\\,{a}+0.12)'", "OVEREXPOSURE"),
 "SLOW":        ("setpts=1.6*PTS", "FRAME RATE DROP"),
 "CHROMA":      ("rgbashift=rh=-8:bh=8:gv=3:enable='between(t\\,{a}\\,{b})'", "SIGNAL DESYNC"),
 "STUTTER":     ("loop=loop=4:size=10:start={af}", "BUFFER REPEAT"),
 "REDACTED":    ("drawbox=x=iw*0.38:y=ih*0.3:w=iw*0.22:h=ih*0.4:t=fill:c=black:enable='gte(t\\,{a})',drawtext=text='[REDACTED]':x=w*0.40:y=h*0.48:fontsize=22:fontcolor=white@0.7:enable='gte(t\\,{a})'", "CONTENT WITHHELD"),
 "SHAKE":       ("crop=w=iw-24:h=ih-24:x='12+10*sin(t*37)*between(t\\,{a}\\,{b})':y='12+8*sin(t*29)*between(t\\,{a}\\,{b})',scale=1280:720", "MOUNT VIBRATION"),
 "DIM":         ("eq=brightness='-0.35*between(t\\,{a}\\,{b})':eval=frame", "LOW LIGHT"),
 "ZOOM_IN":     ("zoompan=z='1+0.8*on/({dur}*{fps})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1280x720:fps={fps}", "AUTO-TRACK ENGAGED"),
}


def shot_single(dur, t_air, anomaly):
    cam = FORCE.get("cam") or random.randint(1, 6)
    if anomaly or FORCE.get("cat"): p, d = pick(FORCE.get("cat") or "anomaly"); ss = None
    else: p, d, ss = cam_feed(cam, t_air, dur)
    args = inp(p, d, dur, ss=ss)
    lab = cam_label(cam)
    DESC["d"] = f"camera {cam}, {lab.lower()}" + (", something is wrong on it" if anomaly else ", quiet")
    dist = FORCE.get("dist") or (random.choice(["12.8", "10.4", "08.1", "06.3", "04.2"]) if anomaly else f"{random.uniform(14, 30):.1f}")
    fx, note = "", ""
    if anomaly:
        k = FORCE.get("fx") or random.choice(list(FX)); a = round(random.uniform(dur * 0.3, dur * 0.55), 2); b = round(a + random.uniform(1.5, 4), 2)
        fx = "," + FX[k][0].format(a=a, b=b, af=int(a * FPS), fps=FPS, dur=dur); note = FX[k][1]
        if k == "WRONG_LABEL": lab = "OBSERVER ROOM"; cam = 7
        print(f"   anomali: {k}", file=sys.stderr, flush=True)
    fc = [f"[0:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0.15,eq=contrast=1.2{fx},"
          f"{VHS},drawtext=text='CAM {cam:02d}  ·  {lab}':x=28:y=24:{F},"
          + (f"drawtext=text='{note}':x=28:y=56:{F.replace('white@0.85','0xff5050')}:enable='gte(t,{dur*0.3:.1f})'," if note else "") +
          f"drawtext=text='DISTANCE TO CABIN\\: {dist} M':x=28:y=h-th-24:{F.replace('white@0.85','0xff5050') if anomaly else F},{clock(t_air)}[v]"]
    return args, fc, 1


def shot_room(dur, t_air, anomaly):
    if FORCE.get("clip") and os.path.exists(P(FORCE["clip"])): p, d = P(FORCE["clip"]), 16.0
    else: p, d = pick("room_anomaly" if anomaly and LIB["clips"].get("room_anomaly") else "room")
    args = inp(p, d, dur, ss=0.0 if FORCE.get("clip") else None)
    b = os.path.basename(p)
    DESC["d"] = "camera seven, the observer room, the operator's own room" + (" — there is someone in it" if anomaly else "")
    lab = "" if b.startswith(("left_", "back_")) else ("CAM 08  ·  CORRIDOR DOOR" if b.startswith("cam08") else "CAM 07  ·  OBSERVER ROOM")
    note = FORCE.get("note", "")
    fc = [f"[0:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0,eq=contrast=1.15,{VHS},"
          + (f"drawtext=text='{lab}':x=28:y=24:{F}," if lab else "")
          + (f"drawtext=text='{note}':x=28:y=56:{F.replace('white@0.85','0xff5050')}:enable='gte(t,{dur*0.4:.1f})'," if note else "")
          + f"{clock(t_air)}[v]"]
    return args, fc, 1


PROG = {"i": 0}
def shot_program(dur, t_air, anomaly):
    """YAYIN: masadaki ekrana 'INCOMING TRANSMISSION' düşer → yaklaşılır → bizim ürettiğimiz video kendi sesiyle tam ekran (CRT) → parazitle geri dönülür."""
    pr = FORCE["prog"]; T1 = 3.0
    DESC["d"] = f"a broadcast on the S09 NETWORK channel called {pr['title']}, ending with the line: {pr.get('hook', '')}"
    D = LIB["desk"]; x, y, w, h = D["boxes"][1]; sx, sy = W / D["w"], H / D["h"]
    cx, cy = (x + w / 2) * sx, (y + h / 2) * sy; zmax = min(W / (w * sx), H / (h * sy)) * 0.95
    args = ["-loop", "1", "-t", f"{T1:.2f}", "-i", P(D["image"]), "-t", f"{dur - T1:.2f}", "-i", P(pr["path"])]
    stat = f"color=0x303030:s={int(w*sx)}x{int(h*sy)}:r={FPS}:d={T1},noise=alls=70:allf=t,hue=s=0"
    fc = [f"{stat},drawtext=text='INCOMING':x=(w-tw)/2:y=h/2-14:fontsize=12:fontcolor=white:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf[st]",
          f"[0]fps={FPS},scale={W}:{H},format=yuv420p,setsar=1[bg]",
          f"[bg][st]overlay={int(x*sx)}:{int(y*sy)}:shortest=1,zoompan=z='1+({zmax:.2f}-1)*pow(on/{T1*FPS:.0f},2)':x='{cx:.0f}-(iw/zoom/2)':y='{cy:.0f}-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},{VHS}[in]",
          f"[1:v]fps={FPS},scale={W}:{H},setsar=1,eq=contrast=1.1:saturation=0.85,drawgrid=w=0:h=3:t=1:c=black@0.3,vignette=PI/3.5,noise=alls=5:allf=t,"
          f"fade=t=out:st={dur-T1-0.6:.2f}:d=0.6:color=white,"
          f"drawtext=text='CH 09  ·  TRANSMISSION {pr.get('num', 1):04d}':x=28:y=24:{F},drawtext=text='{pr['title']}':x=28:y=h-th-24:{F}:enable='lt(t,6)',{clock(t_air + T1)}[pv]",
          f"[in][pv]concat=n=2:v=1:a=0,format=yuv420p[v]",
          f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={int(T1*1000)}|{int(T1*1000)},volume=1.0,apad[pa]"]
    return args, fc, 2


def shot_zap(dur, t_air, anomaly):
    """KANAL KAYMASI: hızlı zapping (karlı geçişlerle 4-6 kanal), sonunda bir kanalda kalınır — tam ekran dev klip."""
    DESC["d"] = "someone flipping through TV channels, landing on an old film"
    pool = [c for c in ("archive", "anomaly", "urban", "interior", "coast", "forest", "park") if LIB["clips"].get(c)]
    n = random.randint(4, 6); zs = [random.uniform(0.6, 1.4) for _ in range(n)]; last = max(4.0, dur - sum(zs) - 0.25 * n)
    args, fc, parts = [], [], []
    for i in range(n + 1):
        cat = random.choice(["anomaly"] if (anomaly and i == n) else pool)
        p, d = pick(cat); need = zs[i] if i < n else last
        args += inp(p, d, need)
        ch = random.randint(2, 99)
        fc.append(f"[{i}:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0.4,eq=contrast=1.15,trim=0:{need:.2f},setpts=PTS-STARTPTS,"
                  f"drawtext=text='CH {ch:02d}':x=w-tw-40:y=34:fontsize=46:fontcolor=0x7CFF7C:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf:enable='lt(t,2.5)',format=yuv420p[z{i}]")
        parts.append(f"[z{i}]")
        if i < n:
            fc.append(f"color=0x404040:s={W}x{H}:r={FPS}:d=0.25,noise=alls=90:allf=t,hue=s=0,format=yuv420p[sn{i}]"); parts.append(f"[sn{i}]")
    fc.append("".join(parts) + f"concat=n={len(parts)}:v=1:a=0,{VHS},{clock(t_air)}[v]")
    return args, fc, n + 1


def shot_split(dur, t_air, anomaly):
    """KARŞILAŞTIRMA: aynı kamera, iki zaman — sol 'şimdi', sağ 'dün'; anomalide sağda fazladan biri belirir."""
    cam = random.randint(1, 6); p, d, ss = cam_feed(cam, t_air, dur)
    DESC["d"] = f"a split screen comparing camera {cam} now and 24 hours ago"
    args = inp(p, d, dur, ss=ss)
    q, dq = pick("anomaly") if anomaly else (p, d); args += inp(q, dq, dur, ss=None if anomaly else max(0.0, (ss or 0) + 3))
    hw = W // 2
    fc = [f"[0:v]fps={FPS},scale={hw}:{H}:force_original_aspect_ratio=increase,crop={hw}:{H},setsar=1,hue=s=0.1[l]",
          f"[1:v]fps={FPS},scale={hw}:{H}:force_original_aspect_ratio=increase,crop={hw}:{H},setsar=1,hue=s=0.1,eq=brightness=-0.04[r]",
          f"[l][r]hstack,drawbox=x={hw-2}:y=0:w=4:h=ih:c=black:t=fill,{VHS},"
          f"drawtext=text='CAM {cam:02d}  NOW':x=28:y=24:{F},drawtext=text='CAM {cam:02d}  24H AGO':x={hw+28}:y=24:{F},"
          + (f"drawtext=text='DIFFERENCE DETECTED':x={hw+28}:y=56:{F.replace('white@0.85','0xff5050')}:enable='gte(t,{dur*0.5:.1f})'," if anomaly else "")
          + f"{clock(t_air)}[v]"]
    return args, fc, 2


SONG = {"i": 0}
def shot_song(dur, t_air, anomaly):
    """THE OPERATOR SINGS: sakin oda/masa görüntüsü, şarkının adı ve sözleri; ses render'da eklenir ([pa])."""
    sg = FORCE["song"]; DESC["d"] = f"the operator singing his own song called {sg['title']}"
    room = [x for x in LIB["clips"].get("room", []) if os.path.basename(x["path"]).startswith("cam07")] or LIB["clips"]["room"]
    x = random.choice(room); args = inp(P(x["path"]), x["dur"], dur, ss=0.0)
    lines = [l.strip() for l in sg.get("lyrics", "").split("\n") if l.strip() and not l.startswith("[")]
    t0, step = 8.0, (dur - 12) / max(1, len(lines))
    txt = ",".join(f"drawtext=text='{l.replace(chr(39), chr(8217)).replace(':', ' ')}':x=(w-tw)/2:y=h*0.78:fontsize=30:fontcolor=white@0.92:borderw=3:bordercolor=black:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:enable='between(t,{t0+i*step:.1f},{t0+(i+1)*step-0.3:.1f})'" for i, l in enumerate(lines))
    title = sg["title"].replace("'", "\u2019")
    fc = [f"[0:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0,eq=contrast=1.1:brightness=0.03,{VHS},"
          f"drawtext=text='THE OPERATOR SINGS':x=(w-tw)/2:y=40:fontsize=26:fontcolor=0xffc83a:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf,"
          f"drawtext=text='{title}':x=(w-tw)/2:y=80:fontsize=40:fontcolor=white:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:enable='lt(t,10)',"
          + (txt + "," if txt else "") + f"{clock(t_air)}[v]"]
    args += ["-i", P(sg["path"])]
    fc.append(f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=1.0,apad[pa]")
    return args, fc, 2


def shot_focus(dur, t_air, anomaly):
    """6 monitör → kamera bir ekrana yaklaşır → ekran görüntüsü tam ekrana açılır (VHS bozulmasıyla) → anomalide REPLAY x0.5 + donma + yakınlaşma."""
    args, fc, nv = shot_grid(dur, t_air, False)
    D = LIB["desk"]; sx, sy = W / D["w"], H / D["h"]
    k = random.randrange(len(D["boxes"])); x, y, w, h = D["boxes"][k]
    cx, cy = (x + w / 2) * sx, (y + h / 2) * sy
    zmax = min(W / (w * sx), H / (h * sy)) * 0.95
    T1 = 2.2   # yaklaşma süresi
    fc[-1] = fc[-1].replace("[v]", "[g]")
    zoom = (f"[g]zoompan=z='if(lt(on,{int(T1*FPS)}),1+({zmax:.2f}-1)*pow(on/{T1*FPS:.0f},2),{zmax:.2f})'"
            f":x='{cx:.0f}-(iw/zoom/2)':y='{cy:.0f}-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS}[gz]")
    fc.append(zoom)
    p, d, ss0 = LAST[k]   # yaklaşılan ekrandaki AYNI görüntü, kaldığı yerden devam
    need = dur - T1
    args += inp(p, d, need, ss=ss0 + T1); vi = nv
    cam = k + 1
    full = (f"[{vi}:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0.1,eq=contrast=1.25")
    if anomaly:   # yavaş tekrar: ilk yarı normal, ikinci yarı x0.5 ve donup yakınlaşma
        full += (f",split[n][r];[r]setpts=2*PTS,trim=0:{need/2:.2f},setpts=PTS-STARTPTS,"
                 f"zoompan=z='1+0.6*on/{need*FPS/2:.0f}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},"
                 f"drawtext=text='REPLAY  x0.5':x=w-tw-28:y=24:{F.replace('white@0.85','0xff5050')}[rr];"
                 f"[n]trim=0:{need/2:.2f},setpts=PTS-STARTPTS[nn];[nn][rr]concat=n=2:v=1:a=0")
    full += (f",{VHS},drawtext=text='CAM {cam:02d}  ·  {cam_label(cam)}':x=28:y=24:{F},"
             f"setpts=PTS+{T1}/TB,format=yuva420p,fade=t=in:st={T1}:d=0.35:alpha=1[fz]")
    fc.append(full)
    fc.append(f"[gz][fz]overlay=0:0:eof_action=pass,noise=alls=40:allf=t:enable='between(t,{T1-0.2},{T1+0.3})',{clock(t_air)}[v]")
    return args, fc, nv + 1


def shot_dvr(dur, t_air, anomaly):
    DESC["d"] = "the multi-camera DVR screen with nine cameras, some with no signal"
    """Güvenlik kayıt cihazı: tek büyük ekranda 3x3 kamera ızgarası, bazıları kapalı (NO SIGNAL).
    Yarısında bir hücreye yaklaşılır; kapalı hücreye gidilirse karlı ekran + garip ses (anomali)."""
    cw, ch = W // 3, H // 3
    off = random.sample(range(9), random.choice([1, 1, 2]))
    target = random.choice(off) if anomaly else random.choice([i for i in range(9) if i not in off])
    LAST.clear(); args = []; fc = []; ghost = None
    for i in range(9):
        if i in off:
            args += ["-f", "lavfi", "-t", f"{dur:.2f}", "-i", f"color=0x202020:s={cw}x{ch}:r={FPS}"]; LAST.append(None)
            if anomaly and i == target and LIB["clips"].get("anomaly"):   # karın içinden beliren figür (girdisi döngüden sonra)
                fc.append(f"[{i}:v]noise=alls=60:allf=t,hue=s=0,format=gbrp[n{i}]"); ghost = i
            else:
                fc.append(f"[{i}:v]noise=alls=60:allf=t,hue=s=0,drawtext=text='NO SIGNAL':x=(w-tw)/2:y=(h-th)/2:{F},setsar=1[c{i}]")
        else:
            p, d, ss = cam_feed(i + 1, t_air, dur); args += inp(p, d, dur, ss=ss)
            fc.append(f"[{i}:v]fps={FPS},scale={cw}:{ch}:force_original_aspect_ratio=increase,crop={cw}:{ch},setsar=1,hue=s=0.1,eq=contrast=1.2:brightness=0.04[c{i}]")
        fc[-1] = fc[-1].replace(f"[c{i}]", f",drawtext=text='CAM {i+1:02d} {cam_label(i+1)}':x=8:y=6:fontsize=14:fontcolor=white@0.85:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf[c{i}]")
    if ghost is not None:
        ap, ad = pick("anomaly"); gi = 9; args += inp(ap, ad, dur); LAST.pop()
        fc.append(f"[{gi}:v]fps={FPS},scale={cw}:{ch}:force_original_aspect_ratio=increase,crop={cw}:{ch},hue=s=0,eq=contrast=1.6,format=gbrp[g]")
        fc.append(f"[n{ghost}][g]blend=all_expr='A+B*if(gt(T,{dur*0.62:.1f}),0.5*abs(sin(T*3)),0)',format=yuv420p,"
                  f"drawtext=text='NO SIGNAL':x=(w-tw)/2:y=(h-th)/2:{F}:enable='lt(t,{dur*0.62:.1f})',setsar=1,"
                  f"drawtext=text='CAM {ghost+1:02d}':x=8:y=6:fontsize=16:fontcolor=white@0.85:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf[c{ghost}]")
    fc.append("".join(f"[c{i}]" for i in range(9)) + f"xstack=inputs=9:layout=0_0|w0_0|w0+w1_0|0_h0|w0_h0|w0+w1_h0|0_h0+h1|w0_h0+h1|w0+w1_h0+h1,format=yuv420p[mx]")
    T0, T1 = dur * 0.45, 2.0
    cx, cy = (target % 3) * cw + cw / 2, (target // 3) * ch + ch / 2
    fc.append(f"[mx]zoompan=z='if(lt(on,{int(T0*FPS)}),1,min(3,1+2*pow((on-{int(T0*FPS)})/{T1*FPS:.0f},2)))'"
              f":x='{cx:.0f}-(iw/zoom/2)':y='{cy:.0f}-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},{VHS},"
              f"drawtext=text='DVR MULTIVIEW':x=w-tw-28:y=24:{F},{clock(t_air)}[v]")
    return args, fc, len([a for a in args if a == "-i"])


def render(i, t, dur, spec=None):
    spec = spec or {}; FORCE.clear(); FORCE.update(spec)
    for _ in range(2):   # her çekimde 1-2 kamera yeni görüntüye geçer
        if CAMS and random.random() < 0.6: cam_assign(random.choice([1, 2, 3, 4, 5, 6, 9]), EPOCH + t)
    t_air = EPOCH + t
    anomaly = spec["anomaly"] if "anomaly" in spec else random.random() < danger(t_air) * spec.get("pmul", 1.0)
    r = random.random()
    nroom = len(LIB["clips"].get("room", []))
    proom = min(0.15, 0.03 * nroom)
    kind = "room" if (anomaly and r < proom * 1.5) or r < proom * 0.5 else ("dvr" if r < 0.35 else ("focus" if r < 0.65 else ("single" if r < 0.8 else "grid")))
    if "kind" not in spec and random.random() < 0.12: kind = random.choice(["zap", "split"])   # özgürlük: kanal kayması / karşılaştırma
    kind = spec.get("kind", kind)
    args, fc, nv = {"grid": shot_grid, "single": shot_single, "room": shot_room, "focus": shot_focus, "dvr": shot_dvr, "program": shot_program, "zap": shot_zap, "split": shot_split, "song": shot_song}[kind](dur, t_air, anomaly)
    a, bed, _ = audio_args(dur, [])
    args += a
    ai = [nv, nv + 1]
    vol_hum = "0.12" if kind in ("program", "song") else "0.5" if not anomaly else f"'if(lt(t,{dur*0.5}),0.5,0.05)'"
    fc.append(f"[{ai[0]}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume={vol_hum}:eval=frame[h]")
    fc.append(f"[{ai[1]}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume={0.08 if kind in ('program', 'song') else 0.35},lowpass=f=4000[s]")
    mix = "[h][s]"; n = 2
    if kind in ("program", "song"): mix += "[pa]"; n += 1
    music = spec.get("music", "normal")
    op = choose_op(spec, kind, anomaly, t, t_air, dur)   # Operatör konuşacaksa diğer sesler onunla çakışmaz
    if op:
        oi = len([x for x in args if x == "-i"]); args += ["-i", op[0]]; od = int(op[2] * 1000)
        fc.append(f"[{oi}:a]aformat=sample_rates=44100:channel_layouts=stereo,highpass=f=170,lowpass=f=5200,acompressor=threshold=0.2:ratio=3,volume=1.5,asplit=2[opa][opw0]")
        fc.append(f"[opa]adelay={od}|{od},apad[op]"); mix += "[op]"; n += 1
    if music != "off" and not op and (anomaly or random.random() < 0.3) and LIB["audio"].get("event"):   # sakin anlarda da uzak, kısık olaylar
        ei = len([x for x in args if x == "-i"]); args += ["-i", P(random.choice(LIB["audio"]["event"]))]
        dl = int(dur * (0.55 if anomaly else random.uniform(0.15, 0.8)) * 1000)
        fc.append(f"[{ei}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume={1.2 if anomaly else 0.3},{"" if anomaly else "lowpass=f=1800,aecho=0.8:0.7:300:0.4,"}adelay={dl}|{dl},apad[e]"); mix += "[e]"; n += 1
    if anomaly and not op and LIB["audio"].get("voice") and random.random() < 0.4:   # radyo parazitinin içinden fısıltı
        vi = len([x for x in args if x == "-i"]); args += ["-i", P(random.choice(LIB["audio"]["voice"]))]
        dv = int(dur * random.uniform(0.35, 0.7) * 1000)
        fc.append(f"[{vi}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.55,adelay={dv}|{dv},apad[vo]"); mix += "[vo]"; n += 1
    mus = LIB["audio"].get("music", {})
    hr = datetime.datetime.fromtimestamp(t_air, ET).hour
    mood = "dread" if 2 <= hr <= 4 and mus.get("dread") else ("night" if (hr >= 22 or hr <= 5) and mus.get("night") else "calm")
    if mus.get(mood) and music != "off":   # TEK sürekli müzik: parça çekimler arasında kaldığı yerden devam eder, bitince ya da saat değişince yenisi
        if MUS.get("mood") != mood or MUS.get("pos", 0) + dur > MUS.get("len", 0) - 1:
            pool = [m for m in mus[mood] if m not in MUS.setdefault("recent", [])] or mus[mood]
            m = random.choice(pool); MUS["recent"] = (MUS["recent"] + [m])[-max(3, len(mus[mood]) // 2):]
            ln = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", P(m)], capture_output=True, text=True).stdout.strip() or 60)
            MUS.update(mood=mood, path=m, pos=0.0, len=ln, fresh=True)
        mi = len([x for x in args if x == "-i"])
        args += ["-i", P(MUS["path"])]
        mv = {"calm": 0.22, "night": 0.28, "dread": 0.32}[mood] * (0.4 if anomaly else 1) * (0.5 if music == "low" else 1) * (0.55 if op else 1)
        fin = "afade=t=in:d=3," if MUS.pop("fresh", False) else ""
        fc.append(f"[{mi}:a]atrim=start={MUS['pos']:.3f}:duration={dur:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,{fin}"
                  f"volume={mv:.2f},apad[m]"); mix += "[m]"; n += 1
        MUS["pos"] += dur
    fc.append(f"{mix}amix=inputs={n}:duration=first:normalize=0,afade=t=in:d=0.04,afade=t=out:st={dur-0.04:.2f}:d=0.04[a]")
    if LIB.get("operator_img"):   # sol alt: OPERATÖR penceresi (hep orada; konuşurken ON AIR + ses dalgası)
        for k in range(len(fc) - 1, -1, -1):
            if fc[k].endswith("[v]"): fc[k] = fc[k][:-3] + "[v0]"; break
        ii = len([x for x in args if x == "-i"]); args += ["-loop", "1", "-t", f"{dur:.2f}", "-i", P(random.choice(LIB["operator_img"]))]
        bw, bh, bx, by = 232, 174, 22, H - 174 - 70
        on = "1" if kind == "song" else (f"between(t,{op[2]:.2f},{op[2]+op[1]:.2f})" if op else "0")
        fc.append(f"[{ii}:v]fps={FPS},scale={bw}:{bh},setsar=1,hue=s=0.3,noise=alls=10:allf=t,eq=brightness='0.04*sin(t*1.7)':eval=frame,"
                  f"drawbox=x=0:y=0:w=iw:h=ih:c=black@0.9:t=3,drawtext=text='OPERATOR':x=8:y=6:fontsize=13:fontcolor=white@0.8:fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf,"
                  f"drawbox=x=iw-20:y=8:w=10:h=10:c=0xff3030:t=fill:enable='{on}',format=yuv420p[opv]")
        fc.append(f"[v0][opv]overlay={bx}:{by}:shortest=1[v1]")
        if op:
            od = op[2]
            fc.append(f"[opw0]showwaves=s={bw-16}x28:mode=line:colors=0x9fe6a0:rate={FPS},format=yuva420p,setpts=PTS+{od:.2f}/TB[opw]")
            fc.append(f"[v1][opw]overlay={bx+8}:{by+bh-34}:eof_action=pass[v]")
        else: fc[-1] = fc[-1][:-4] + "[v]"
    elif op: fc.append("[opw0]anullsink")
    cmd = ["ffmpeg", "-loglevel", "error", "-y", *args, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
           "-t", f"{dur:.2f}", "-output_ts_offset", f"{t:.3f}", *ENC, "pipe:1"]
    print(f"[{i}] {spec.get('phase', '')} {kind}{' ANOMALY' if anomaly else ''} {dur:.0f}s @ET {datetime.datetime.fromtimestamp(t_air, ET):%H:%M:%S}", file=sys.stderr, flush=True)
    INFO.clear(); INFO.update(kind=kind, dur=dur, desc=DESC["d"], op_at=op[2] if op else None, op_dur=op[1] if op else 0)
    try:   # bekçi: takılan bir render yayını aç bırakmasın
        return subprocess.run(cmd, capture_output=True, env={**os.environ, "TZ": "America/New_York"}, timeout=max(45, dur * 2.5))
    except subprocess.TimeoutExpired:
        return subprocess.CompletedProcess(cmd, 124, b"", f"ZAMAN AŞIMI {kind}".encode())


STORIES = [   # kendi kurguladığımız olay dizileri: aynı oda, aynı kameralar, mesafe gerçekten azalır
 ("APPROACH", [{"kind": "single", "anomaly": False, "cam": 5, "dist": "21.4", "cat": "forest"},
               {"kind": "single", "anomaly": True, "cam": 5, "dist": "11.7", "fx": "GHOST"},
               {"kind": "grid", "anomaly": True},
               {"kind": "single", "anomaly": True, "cam": 5, "dist": "03.2", "fx": "NO_SIGNAL"},
               {"kind": "room", "clip": "room3d/back_door_figure.mp4", "note": "DOOR SENSOR  OPEN"}]),
 ("SEATED", [{"kind": "room", "clip": "room3d/cam07_base.mp4"},
             {"kind": "grid", "anomaly": False},
             {"kind": "room", "clip": "room3d/cam07_sitting.mp4", "note": "OBSERVER STATUS  SEATED"},
             {"kind": "grid", "anomaly": True, "alt": "desk_dark.png"},
             {"kind": "room", "clip": "room3d/cam07_two.mp4", "note": "PERSONNEL PRESENT  2"}]),
 ("WINDOW", [{"kind": "room", "clip": "room3d/left_window.mp4"},
             {"kind": "dvr", "anomaly": True},
             {"kind": "room", "clip": "room3d/left_window_figure.mp4"},
             {"kind": "grid", "anomaly": True, "alt": "desk_lampoff.png"}]),
 ("CORRIDOR", [{"kind": "room", "clip": "room3d/cam08_base.mp4"},
               {"kind": "single", "anomaly": True, "fx": "STUTTER"},
               {"kind": "room", "clip": "room3d/cam07_door_anim.mp4", "note": "DOOR SENSOR  OPEN"},
               {"kind": "room", "clip": "room3d/cam08_figure.mp4"},
               {"kind": "room", "clip": "room3d/cam07_dark.mp4", "note": "POWER LOSS"}]),
 ("WALK", [{"kind": "room", "clip": "room3d/cam07_sitting.mp4", "note": "OBSERVER STATUS  SEATED"},   # Operatör kalkar, yürümeyi dener, hiçbir şey olmamış gibi
           {"kind": "grid", "anomaly": False},
           {"kind": "room", "clip": "room3d/cam07_walk.mp4", "note": "OBSERVER STATUS  WALKING"},
           {"kind": "room", "clip": "room3d/left_window.mp4"},
           {"kind": "room", "clip": "room3d/cam07_sitting.mp4", "note": "OBSERVER STATUS  NEVER LEFT"}]),
 ("DANCE", [{"kind": "room", "clip": "room3d/cam07_base.mp4", "note": "ROOM AUDIO  SILENT"},   # 12-11: müzik yokken garip dans, birden donar
            {"kind": "grid", "anomaly": False},
            {"kind": "room", "clip": "room3d/cam07_dance.mp4", "note": "MOVEMENT  RHYTHMIC  AUDIO  NONE"},
            {"kind": "grid", "anomaly": True},
            {"kind": "room", "clip": "room3d/cam07_sitting.mp4", "note": "OBSERVER STATUS  SEATED  ALL NIGHT"}]),
 ("WALKIN", [{"kind": "room", "clip": "room3d/cam07_sitting.mp4", "note": "OBSERVER STATUS  SEATED"},   # 12-12: Operatör masada; CAM 08'de koridordan biri içeri yürür, bakar, yok olur
             {"kind": "grid", "anomaly": False},
             {"kind": "room", "clip": "room3d/cam08_walkin.mp4", "note": "CAM 08  CORRIDOR  MOTION"},
             {"kind": "grid", "anomaly": True, "alt": "desk_dark.png"},
             {"kind": "room", "clip": "room3d/cam07_two.mp4", "note": "PERSONNEL PRESENT  2"}]),
 ("STILL", [{"kind": "room", "clip": "room3d/cam07_base.mp4", "note": "OBSERVER STATUS  AWAY FROM DESK"},   # 12-13: duvara dönük kıpırtısız; bir kesmede odanın öbür ucunda, sonra yok
            {"kind": "grid", "anomaly": False},
            {"kind": "room", "clip": "room3d/cam07_still.mp4", "note": "MOVEMENT  NONE  41 MIN"},
            {"kind": "grid", "anomaly": True, "alt": "desk_lampoff.png"},
            {"kind": "room", "clip": "room3d/cam07_sitting.mp4", "note": "OBSERVER STATUS  SEATED"}]),
 ("WAVE", [{"kind": "room", "clip": "room3d/cam07_base.mp4", "note": "OBSERVER STATUS  AWAY FROM DESK"},   # 12-17: kameraya fazla uzun el sallar, el havada donar, öbür kol taklit eder, yok olur
           {"kind": "grid", "anomaly": False},
           {"kind": "room", "clip": "room3d/cam07_wave.mp4", "note": "SUBJECT WAVING  DO NOT WAVE BACK"},
           {"kind": "grid", "anomaly": True, "alt": "desk_dark.png"},
           {"kind": "room", "clip": "room3d/cam07_sitting.mp4", "note": "OBSERVER STATUS  SEATED  WAVED  NO"}]), ("SPIN", [{"kind": "room", "clip": "room3d/cam07_sitting.mp4", "note": "OBSERVER STATUS  SEATED"},   # 12-18: sandalye ayaksız, sabit hızla döner; yüzsüz kapüşon kameraya bakar; boş sandalye dönmeye devam
           {"kind": "grid", "anomaly": False},
           {"kind": "room", "clip": "room3d/cam07_spin.mp4", "note": "CHAIR ROTATION  FEET  NOT MOVING"},
           {"kind": "grid", "anomaly": True, "alt": "desk_lampoff.png"},
           {"kind": "room", "clip": "room3d/cam07_empty_turned.mp4", "note": "OBSERVER STATUS  FACING YOU"}]),
]


def plan():
    """Akış: (açılışta hemen bir yayın) SAKİN (araya Kanal 9 yayınları) → TEDİRGİN → OLAY (kurgulu dizi) → SESSİZLİK → YAYIN → ..."""
    last = None
    def prog():
        pr = LIB["programs"][PROG["i"] % len(LIB["programs"])]; PROG["i"] += 1
        return pr["dur"] + 3.0, {"phase": "program", "kind": "program", "music": "off", "anomaly": False, "prog": pr}
    if LIB.get("programs"): PROG["i"] = random.randrange(len(LIB["programs"]))
    if LIB.get("songs"): SONG["i"] = random.randrange(len(LIB["songs"]))
    first = True
    while True:
        if LIB.get("programs") and first: yield prog()
        first = False
        for k in range(random.randint(6, 10)):
            yield random.uniform(35, 65), {"phase": "calm", "pmul": 0.2}
            if LIB.get("programs") and k % 4 == 3: yield prog()   # sakin bölümde de kanal arada "yayın" alır
        for _ in range(random.randint(3, 6)): yield random.uniform(14, 24), {"phase": "unease", "pmul": 0.9, "music": "low"}
        name, steps = random.choice([x for x in STORIES if x[0] != last]); last = name
        for j, st in enumerate(steps):
            if st.get("clip") and not os.path.exists(P(st["clip"])): continue
            yield random.uniform(12, 20), {"phase": "story:" + name, "music": "low", "first": j == 0, **st}
        yield random.uniform(30, 55), {"phase": "silence", "music": "off", "anomaly": False, "kind": random.choice(["grid", "room"])}
        if LIB.get("programs"): yield prog()
        hr = datetime.datetime.fromtimestamp(time.time(), ET).hour
        if LIB.get("songs") and random.random() < (0.6 if hr >= 22 or hr <= 5 else 0.35):   # Operatör şarkı söyler
            sg = LIB["songs"][SONG["i"] % len(LIB["songs"])]; SONG["i"] += 1
            yield sg["dur"], {"phase": "song", "kind": "song", "music": "off", "anomaly": False, "song": sg}


def main():
    """Üretici önde koşar: parçalar kuyruğa (en fazla 4), yazıcı iş parçacığı gerçek zamanlı tüketen boruya yazar → yayın aç kalmaz."""
    import queue, threading
    out = open(OUT, "wb", buffering=0); Q = queue.Queue(maxsize=4)
    def writer():
        while True:
            it = Q.get()
            if it is None: return
            b, info = it
            try: json.dump({**info, "t0": time.time()}, open("/tmp/nowplaying.json", "w"))
            except Exception: pass
            out.write(b)
    th = threading.Thread(target=writer, daemon=True); th.start()
    t, i = 0.0, 0
    for d, spec in plan():
        if t >= TOTAL: break
        dur = min(d, TOTAL - t)
        r = render(i, t, dur, spec)
        if r.returncode or not r.stdout:
            print("HATA", r.stderr.decode()[-800:], file=sys.stderr, flush=True)
            if Q.qsize() == 0:   # kuyruk boşsa güvenli dolgu: basit masa çekimi, yayın asla durmasın
                r = render(i, t, min(dur, 20), {"kind": "grid", "anomaly": False, "phase": "fill"})
                if r.returncode == 0 and r.stdout: Q.put((r.stdout, dict(INFO))); t += min(dur, 20); i += 1
            continue
        Q.put((r.stdout, dict(INFO))); t += dur; i += 1
    Q.put(None); th.join()


if __name__ == "__main__":
    main()
