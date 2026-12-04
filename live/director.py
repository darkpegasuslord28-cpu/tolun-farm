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


def pick(cat):
    c = random.choice(LIB["clips"][cat]); return P(c["path"]), c.get("dur", 10)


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


def shot_single(dur, t_air, anomaly):
    cat = "anomaly" if anomaly else random.choice(LIB["feed_cats"])
    p, d = pick(cat); cam = random.randint(1, 6)
    args = inp(p, d, dur)
    lab = LIB["cams"][str(cam)]
    dist = random.choice(["12.8", "10.4", "08.1", "06.3", "04.2"]) if anomaly else f"{random.uniform(14, 30):.1f}"
    fc = [f"[0:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0.15,eq=contrast=1.2,"
          f"{VHS},drawtext=text='CAM {cam:02d}  ·  {lab}':x=28:y=24:{F},"
          f"drawtext=text='DISTANCE TO CABIN\\: {dist} M':x=28:y=h-th-24:{F.replace('white@0.85','0xff5050') if anomaly else F},{clock(t_air)}[v]"]
    return args, fc, 1


def shot_room(dur, t_air, anomaly):
    p, d = pick("room_anomaly" if anomaly and LIB["clips"].get("room_anomaly") else "room")
    args = inp(p, d, dur)
    fc = [f"[0:v]fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,hue=s=0,eq=contrast=1.15,"
          f"{VHS},drawtext=text='CAM 07  ·  OBSERVER ROOM':x=28:y=24:{F},{clock(t_air)}[v]"]
    return args, fc, 1


def render(i, t, dur):
    t_air = EPOCH + t
    anomaly = random.random() < danger(t_air)
    r = random.random()
    kind = "room" if (anomaly and r < 0.3) or r < 0.08 else ("single" if r < 0.45 else "grid")
    args, fc, nv = {"grid": shot_grid, "single": shot_single, "room": shot_room}[kind](dur, t_air, anomaly)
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
