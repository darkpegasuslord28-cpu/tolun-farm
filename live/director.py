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


def inp(path, dur, need):   # klipten rastgele bir pencere
    ss = max(0.0, random.uniform(0, max(0.0, dur - need - 0.5)))
    return ["-ss", f"{ss:.2f}", "-stream_loop", "-1", "-t", f"{need:.2f}", "-i", path]


def audio_args(dur, events):
    """Ses: sürekli oda uğultusu + düşük deniz/rüzgâr + olay sesleri (anomalide)."""
    a, fl = [], []
    bed = [random.choice(LIB["audio"]["hum"]), random.choice(LIB["audio"]["bed"])]
    for i, s in enumerate(bed):
        a += ["-stream_loop", "-1", "-t", f"{dur:.2f}", "-i", P(s)]
    return a, bed, events


def shot_grid(dur, t_air, anomaly):
    D = LIB["desk"]; bg = P(D["image"]); boxes = D["boxes"]
    feeds = [pick(random.choice(LIB["feed_cats"])) for _ in boxes]
    if anomaly: feeds[random.randrange(len(feeds))] = pick("anomaly")
    args = ["-loop", "1", "-t", f"{dur:.2f}", "-i", bg]
    for p, d in feeds: args += inp(p, d, dur)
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
 "ZOOM_IN":     ("zoompan=z='1+0.8*on/({dur}*{fps})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1280x720:fps={fps}", "AUTO-TRACK ENGAGED"),
}


def shot_single(dur, t_air, anomaly):
    cat = "anomaly" if anomaly else random.choice(LIB["feed_cats"])
    p, d = pick(cat); cam = random.randint(1, 6)
    args = inp(p, d, dur)
    lab = LIB["cams"][str(cam)]
    dist = random.choice(["12.8", "10.4", "08.1", "06.3", "04.2"]) if anomaly else f"{random.uniform(14, 30):.1f}"
    fx, note = "", ""
    if anomaly:
        k = random.choice(list(FX)); a = round(random.uniform(dur * 0.3, dur * 0.55), 2); b = round(a + random.uniform(1.5, 4), 2)
        fx = "," + FX[k][0].format(a=a, b=b, fps=FPS, dur=dur); note = FX[k][1]
        if k == "WRONG_LABEL": lab = "OBSERVER ROOM"; cam = 7
        print(f"   anomali: {k}", file=sys.stderr, flush=True)
    fc = [f"[0:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0.15,eq=contrast=1.2{fx},"
          f"{VHS},drawtext=text='CAM {cam:02d}  ·  {lab}':x=28:y=24:{F},"
          + (f"drawtext=text='{note}':x=28:y=56:{F.replace('white@0.85','0xff5050')}:enable='gte(t,{dur*0.3:.1f})'," if note else "") +
          f"drawtext=text='DISTANCE TO CABIN\\: {dist} M':x=28:y=h-th-24:{F.replace('white@0.85','0xff5050') if anomaly else F},{clock(t_air)}[v]"]
    return args, fc, 1


def shot_room(dur, t_air, anomaly):
    p, d = pick("room_anomaly" if anomaly and LIB["clips"].get("room_anomaly") else "room")
    args = inp(p, d, dur)
    fc = [f"[0:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0,eq=contrast=1.15,"
          f"{VHS},drawtext=text='CAM 07  ·  OBSERVER ROOM':x=28:y=24:{F},{clock(t_air)}[v]"]
    return args, fc, 1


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
    p, d = pick("anomaly" if anomaly else random.choice(LIB["feed_cats"]))
    need = dur - T1
    args += inp(p, d, need); vi = nv
    cam = random.randint(1, 6)
    full = (f"[{vi}:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0.1,eq=contrast=1.25")
    if anomaly:   # yavaş tekrar: ilk yarı normal, ikinci yarı x0.5 ve donup yakınlaşma
        full += (f",split[n][r];[r]setpts=2*PTS,trim=0:{need/2:.2f},setpts=PTS-STARTPTS,"
                 f"zoompan=z='1+0.6*on/{need*FPS/2:.0f}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},"
                 f"drawtext=text='REPLAY  x0.5':x=w-tw-28:y=24:{F.replace('white@0.85','0xff5050')}[rr];"
                 f"[n]trim=0:{need/2:.2f},setpts=PTS-STARTPTS[nn];[nn][rr]concat=n=2:v=1:a=0")
    full += (f",{VHS},drawtext=text='CAM {cam:02d}  ·  {LIB['cams'][str(cam)]}':x=28:y=24:{F},"
             f"setpts=PTS+{T1}/TB,format=yuva420p,fade=t=in:st={T1}:d=0.35:alpha=1[fz]")
    fc.append(full)
    fc.append(f"[gz][fz]overlay=0:0:eof_action=pass,noise=alls=40:allf=t:enable='between(t,{T1-0.2},{T1+0.3})',{clock(t_air)}[v]")
    return args, fc, nv + 1


def render(i, t, dur):
    t_air = EPOCH + t
    anomaly = random.random() < danger(t_air)
    r = random.random()
    kind = "room" if (anomaly and r < 0.25) or r < 0.08 else ("focus" if r < 0.55 else ("single" if r < 0.7 else "grid"))
    args, fc, nv = {"grid": shot_grid, "single": shot_single, "room": shot_room, "focus": shot_focus}[kind](dur, t_air, anomaly)
    a, bed, _ = audio_args(dur, [])
    args += a
    ai = [nv, nv + 1]
    vol_hum = "0.5" if not anomaly else f"'if(lt(t,{dur*0.5}),0.5,0.05)'"
    fc.append(f"[{ai[0]}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume={vol_hum}:eval=frame[h]")
    fc.append(f"[{ai[1]}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.35,lowpass=f=4000[s]")
    mix = "[h][s]"; n = 2
    if anomaly and LIB["audio"].get("event"):
        args += ["-i", P(random.choice(LIB["audio"]["event"]))]
        dl = int(dur * 0.55 * 1000)
        fc.append(f"[{nv+2}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=1.2,adelay={dl}|{dl},apad[e]"); mix += "[e]"; n = 3
    fc.append(f"{mix}amix=inputs={n}:duration=first:normalize=0,afade=t=in:d=0.3,afade=t=out:st={dur-0.3:.2f}:d=0.3[a]")
    cmd = ["ffmpeg", "-loglevel", "error", "-y", *args, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]",
           "-t", f"{dur:.2f}", "-output_ts_offset", f"{t:.3f}", *ENC, "pipe:1"]
    print(f"[{i}] {kind}{' ANOMALY' if anomaly else ''} {dur:.0f}s @ET {datetime.datetime.fromtimestamp(t_air, ET):%H:%M:%S}", file=sys.stderr, flush=True)
    return subprocess.run(cmd, capture_output=True, env={**os.environ, "TZ": "America/New_York"})


def main():
    out = open(OUT, "wb", buffering=0)
    t, i = 0.0, 0
    while t < TOTAL:
        dur = min(random.uniform(20, 40), TOTAL - t)
        r = render(i, t, dur)
        if r.returncode or not r.stdout:
            print("HATA", r.stderr.decode()[-800:], file=sys.stderr, flush=True); time.sleep(1); continue
        out.write(r.stdout); t += dur; i += 1


if __name__ == "__main__":
    main()
