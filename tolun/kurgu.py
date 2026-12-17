"""TOLUN günlük şarkı kurgusu: tek şarkı + görseller → short.mp4 (1080x1920, ~30 sn kanca) + long.mp4 (1920x1080, tam şarkı).
Kurgu: vuruşa oturan kesmeler, her kesimde farklı geçiş, yumuşak kamera (titreme yok), 2.5B derinlik (varsa), parçacık, gren, vinyet.
Kullanım: python3 tolun/kurgu.py <sarki.ogg|mp3> <gorsel_klasoru> <meta.json> <cikti_klasoru>"""
import json, os, sys, random, subprocess, textwrap, re, glob
import numpy as np, cv2

W, H, FPS = 1080, 1920, 30
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; FS = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
TMP = '/tmp/kurgu'; os.makedirs(TMP, exist_ok=True)

def esc(t):   # drawtext metni dosyadan okunur; burada yalnız sarma
    return t

def tf(n, t, w=30):
    p = f'{TMP}/{n}.txt'; open(p, 'w').write(t.replace('\n', ' ').strip()); return p

def audio_env(path, st, L):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', str(st), '-t', str(L), '-i', path, '-ac', '1', '-ar', '11025', '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; hop = 256
    if len(x) < 4096: return [], (np.array([0, L]), np.array([0, 0]))
    fr = np.lib.stride_tricks.sliding_window_view(np.pad(x, (0, 1024)), 1024)[::hop] * np.hanning(1024)
    sp = np.abs(np.fft.rfft(fr, axis=1)); low = sp[:, 1:40].sum(1)
    flux = np.maximum(0, np.diff(np.log1p(sp), axis=0)).sum(1); flux = np.convolve(flux, np.ones(3) / 3, 'same')
    t = np.arange(len(flux)) * hop / 11025
    pk = [i for i in range(2, len(flux) - 2) if flux[i] == flux[i - 2:i + 3].max() and flux[i] > np.percentile(flux, 75)]
    bass = low[:len(t)] / (low.max() + 1e-9)
    return [float(t[i]) for i in pk], (t, bass)

def hook(path, L=26.0):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32); sr = 8000; w = int(L * sr); hop = sr // 2
    e = np.array([np.sqrt(np.mean(x[i:i + w] ** 2)) for i in range(0, max(1, len(x) - w), hop)]); n = len(e)
    a, b = int(n * 0.25), max(int(n * 0.25) + 1, int(n * 0.75))
    return (a + int(np.argmax(e[a:b]))) * hop / sr, len(x) / sr

def cover(path, z=1.16):
    im = cv2.imread(path)
    if im is None: return None
    h, w = im.shape[:2]; sc = max(W / w, H / h) * z
    return cv2.resize(im, (int(w * sc + .5), int(h * sc + .5)), interpolation=cv2.INTER_LANCZOS4)

class Shot:
    def __init__(s, path, rnd, depth_dir=None):
        s.im = cover(path); h, w = s.im.shape[:2]; s.h, s.w = h, w; s.depth = None
        dp = os.path.join(depth_dir or '', os.path.basename(path).rsplit('.', 1)[0] + '_depth.png')
        if depth_dir and os.path.exists(dp):
            s.depth = cv2.resize(cv2.imread(dp, 0), (w, h)).astype(np.float32) / 255
            s.gx, s.gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
        s.move = rnd.choice(['push', 'pull', 'panl', 'panr', 'rise'] + (['para', 'para'] if s.depth is not None else []))
    def frame(s, u, pulse):
        e = u * u * (3 - 2 * u); z, ox, oy, par = 1.0, 0.0, 0.0, 0.0
        if s.move == 'push': z = 1.0 + 0.10 * e
        elif s.move == 'pull': z = 1.10 - 0.10 * e
        elif s.move == 'panl': ox = 0.05 - 0.10 * e; z = 1.04
        elif s.move == 'panr': ox = -0.05 + 0.10 * e; z = 1.04
        elif s.move == 'rise': oy = 0.04 - 0.08 * e; z = 1.04
        elif s.move == 'para': z = 1.02 + 0.04 * e; par = (e - 0.5) * 0.045
        z *= 1 + 0.025 * pulse; im = s.im
        if par and s.depth is not None:
            im = cv2.remap(s.im, s.gx - (s.depth - 0.5) * par * s.w, s.gy - (s.depth - 0.5) * par * 0.35 * s.h, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        sc = max(W / s.w, H / s.h) * z; cx = s.w / 2 + ox * s.w; cy = s.h / 2 + oy * s.h
        M = np.float32([[sc, 0, W / 2 - cx * sc], [0, sc, H / 2 - cy * sc]])
        return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

class Particles:
    def __init__(s, kind, rnd):
        s.k = kind; n = {'rain': 260, 'ember': 140, 'dust': 160, 'sparkle': 120, 'feather': 40, 'snow': 220}.get(kind, 0)
        s.p = np.array([[rnd.random() * W, rnd.random() * H, rnd.random(), rnd.random()] for _ in range(n)], np.float32)
    def draw(s, img, t, amp):
        if not len(s.p): return img
        lay = np.zeros_like(img); k = W / 1080
        for x, y, a, b in s.p:
            if s.k == 'rain':
                yy = (y + t * (1400 + 600 * a) * k) % H; xx = (x - t * 180) % W; cv2.line(lay, (int(xx), int(yy)), (int(xx - 6), int(yy + 34 * k)), (200, 200, 210), 1, cv2.LINE_AA)
            elif s.k == 'ember':
                yy = (y - t * (60 + 120 * a)) % H; xx = (x + 30 * np.sin(t * 1.5 + b * 6)) % W
                cv2.circle(lay, (int(xx), int(yy)), 1 + int(a * 2.5), (60, 140 + int(80 * b), 255), -1, cv2.LINE_AA)
            elif s.k == 'dust':
                yy = (y - t * 12 * a) % H; xx = (x + t * 20 * (b - 0.5)) % W; v = int(120 + 100 * a)
                cv2.circle(lay, (int(xx), int(yy)), 1 + int(a * 1.5), (v, v, v), -1, cv2.LINE_AA)
            elif s.k == 'sparkle':
                tw = max(0, np.sin(t * (2 + 3 * a) + b * 6.28)); v = int(255 * tw * (0.5 + amp))
                if v > 30: cv2.circle(lay, (int(x), int((y - t * 15) % H)), 1 + int(2 * tw), (v, v, v), -1, cv2.LINE_AA)
            elif s.k == 'snow':
                yy = (y + t * (35 + 70 * a) * k) % H; xx = (x + 25 * k * np.sin(t * (0.6 + a) + b * 6)) % W; v = int(170 + 85 * a)
                cv2.circle(lay, (int(xx), int(yy)), 1 + int(a * 3 * k), (v, v, v), -1, cv2.LINE_AA)
            elif s.k == 'feather':
                yy = (y + t * (40 + 50 * a)) % H; xx = (x + 60 * np.sin(t * 0.8 + b * 6)) % W
                cv2.ellipse(lay, (int(xx), int(yy)), (9, 3), (t * 60 + b * 360) % 360, 0, 360, (235, 235, 240), -1, cv2.LINE_AA)
        return cv2.add(img, cv2.GaussianBlur(lay, (0, 0), 1.2 if s.k != 'sparkle' else 2.0))

class Grade:
    def __init__(s):
        yy, xx = np.mgrid[0:H, 0:W]; d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
        v = np.clip(255 * (1.15 - 0.55 * d ** 2), 70, 255).astype(np.uint8); s.vig = cv2.merge([v, v, v]); s.rs = np.random.RandomState(1); s.gr = None
    def __call__(s, img):
        img = cv2.multiply(img, s.vig, dtype=cv2.CV_8U, scale=1 / 255)
        if s.gr is None or s.rs.rand() < 0.34:
            g = cv2.GaussianBlur(s.rs.standard_normal((H // 3, W // 3)).astype(np.float32), (0, 0), 0.8) * 3.0
            s.gr = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR).astype(np.int16)
        return np.clip(img.astype(np.int16) + s.gr[..., None], 0, 255).astype(np.uint8)

def transition(kind, a, b, x):
    if kind == 'fade': return cv2.addWeighted(b, x, a, 1 - x, 0)
    if kind == 'flash':
        m = b if x > 0.5 else a; w = 1 - abs(x - 0.5) * 2; return cv2.addWeighted(m, 1 - w * 0.85, np.full_like(m, 255), w * 0.85, 0)
    if kind == 'whip':
        sh = int((x * x * (3 - 2 * x)) * W); out = np.concatenate([a, b], 1)[:, sh:sh + W]
        return cv2.blur(out, (int(9 + 60 * (1 - abs(x - 0.5) * 2)), 1))
    if kind == 'zoom':
        M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, 1 + 0.35 * (1 - x)); bb = cv2.warpAffine(b, M, (W, H), borderMode=cv2.BORDER_REFLECT)
        return cv2.addWeighted(bb, min(1, x * 2.2), a, 1 - min(1, x * 2.2), 0)
    if kind == 'glitch':
        m = b if x > 0.4 else a; o = int(18 * (1 - abs(x - 0.5) * 2)) + 2; bl, g, r = cv2.split(m)
        return cv2.merge([np.roll(bl, -o, 1), g, np.roll(r, o, 1)])
    return b

def render(audio, imgs, depth_dir, meta, out, st, L, END, vertical, seed=7):
    global W, H
    W, H = (1080, 1920) if vertical else (1920, 1080)
    rnd = random.Random(seed); LL = L + END
    bts, (bt, bass) = audio_env(audio, st, L)
    lo, hi = (1.6, 3.2) if vertical else (3.0, 5.5)
    cuts = [0.0]; last = 0
    for b in bts:
        if b - last >= rnd.uniform(lo, hi) and L - b > 1.5: cuts.append(b); last = b
    cuts.append(L); n = len(cuts) - 1
    pool = imgs[:]; rnd.shuffle(pool)
    first = meta.get('_hook_img') if vertical and meta.get('_hook_img') in imgs else None
    seq = []
    while len(seq) < n:
        for p in pool:
            if not seq or p != seq[-1]: seq.append(p)
    seq = seq[:n]
    if first: seq[0] = first
    shots = {}
    def shot(i):
        if i not in shots:
            if len(shots) > 3: shots.pop(min(shots))
            shots[i] = Shot(seq[i], rnd, depth_dir)
        return shots[i]
    choices = ['whip', 'flash', 'zoom', 'glitch', 'fade', 'whip', 'zoom'] if vertical else ['fade', 'fade', 'zoom', 'whip', 'flash', 'fade']
    trans = [rnd.choice(choices) for _ in range(n)]
    TD = {'whip': 0.24, 'flash': 0.18, 'zoom': 0.3, 'glitch': 0.16, 'fade': 0.45 if vertical else 0.8}
    part = Particles(meta.get('particle', 'dust'), rnd); grade = Grade(); pulse_t = np.array(bts)
    title = meta['title_latin']; place = meta['country_en']
    fsz = int(max(44, min(88, 860 / (0.62 * max(1, len(title))))))   # tek satır (runner ffmpeg'de satır sonu kutu çiziyor)
    if vertical:
        dt = [f"drawtext=fontfile={FB}:textfile={tf('t1', title, 0)}:fontsize={fsz}:fontcolor=white:x=(w-text_w)/2:y=300:box=1:boxcolor=black@0.4:boxborderw=24:enable='lt(t,2.2)'",
              f"drawtext=fontfile={FS}:textfile={tf('t2', place, 0)}:fontsize=46:fontcolor=0xF3E2B8:x=(w-text_w)/2:y=h-300:shadowcolor=black:shadowx=2:shadowy=2:enable='lt(t,{L:.2f})'",
              f"drawtext=fontfile={FB}:text='TOLUN':fontsize=34:fontcolor=white@0.8:x=w-text_w-40:y=60",
              f"drawtext=fontfile={FB}:textfile={tf('t3', title, 0)}:fontsize={int(fsz*0.92)}:fontcolor=0xF3E2B8:x=(w-text_w)/2:y=700:shadowcolor=black:shadowx=4:shadowy=4:enable='gte(t,{L:.2f})'",
              f"drawtext=fontfile={FB}:text='Full song on YouTube':fontsize=58:fontcolor=0xC9A052:x=(w-text_w)/2:y=1000:box=1:boxcolor=black@0.5:boxborderw=18:enable='gte(t,{L:.2f})'",
              f"drawtext=fontfile={FS}:text='A new country every day':fontsize=40:fontcolor=0xE8DCC4:x=(w-text_w)/2:y=1160:enable='gte(t,{L:.2f})'"]
    else:
        dt = [f"drawtext=fontfile={FB}:textfile={tf('t1', title, 0)}:fontsize={int(min(96, 1700 / (0.56 * max(1, len(title)))))}:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2-40:shadowcolor=black:shadowx=4:shadowy=4:alpha='if(lt(t,0.6),t/0.6,if(lt(t,4.5),1,max(0,1-(t-4.5)/0.8)))':enable='lt(t,5.4)'",
              f"drawtext=fontfile={FS}:textfile={tf('t2', place, 0)}:fontsize=44:fontcolor=0xF3E2B8:x=(w-text_w)/2:y=h/2+90:alpha='if(lt(t,0.8),0,if(lt(t,4.5),1,max(0,1-(t-4.5)/0.8)))':enable='lt(t,5.4)'",
              f"drawtext=fontfile={FS}:textfile={tf('t4', title + '  ·  ' + place, 0)}:fontsize=30:fontcolor=white@0.85:x=50:y=h-70:shadowcolor=black:shadowx=2:shadowy=2:enable='between(t,6,{L:.2f})'",
              f"drawtext=fontfile={FB}:text='TOLUN':fontsize=34:fontcolor=white@0.8:x=w-text_w-50:y=40",
              f"drawtext=fontfile={FB}:text='A new song from a new country, every day':fontsize=56:fontcolor=0xF3E2B8:x=(w-text_w)/2:y=h/2-60:enable='gte(t,{L:.2f})'",
              f"drawtext=fontfile={FS}:text='Subscribe · TOLUN':fontsize=42:fontcolor=0xC9A052:x=(w-text_w)/2:y=h/2+30:enable='gte(t,{L:.2f})'"]
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(st), '-t', str(LL), '-i', audio, '-af', f'afade=t=in:d=0.1,afade=t=out:st={max(0, LL - 2.6)}:d=2.6,loudnorm=I=-14:TP=-1.5', '-ar', '44100', '-ac', '2', f'{TMP}/a.m4a'], check=True)
    p = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', f'{TMP}/a.m4a',
                          '-vf', ','.join(dt) + ',format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-maxrate', '9M' if vertical else '12M', '-bufsize', '20M',
                          '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    endimg = fr0 = None
    for f in range(int(LL * FPS)):
        t = f / FPS
        if t >= L:
            if endimg is None: endimg = cv2.convertScaleAbs(fr0, alpha=0.4)
            p.stdin.write(grade(part.draw(endimg, t, 0.3)).tobytes()); continue
        i = max(j for j in range(n) if cuts[j] <= t); tl = t - cuts[i]; dur = cuts[i + 1] - cuts[i]
        m = pulse_t[pulse_t <= t + 1e-3]; pulse = float(np.exp(-((t - m[-1]) ** 2) / 0.006)) * (1 if vertical else 0.5) if len(m) else 0
        amp = float(np.interp(t, bt, bass)) if len(bt) else 0
        fr = shot(i).frame(min(1, tl / dur), pulse); td = TD[trans[i]]
        if i > 0 and tl < td: fr = transition(trans[i], shot(i - 1).frame(1.0, 0), fr, tl / td)
        fr = part.draw(fr, t, amp); fr0 = fr; p.stdin.write(grade(fr).tobytes())
    p.stdin.close(); p.wait()
    if p.returncode: raise SystemExit(f'ffmpeg hata {p.returncode}')
    print('ok', out, n, 'kesme', flush=True)

if __name__ == '__main__':
    audio, imgdir, metaf, outdir = sys.argv[1:5]; os.makedirs(outdir, exist_ok=True)
    meta = json.load(open(metaf))
    t = meta['title']; m = re.search(r'\(([^)]+)\)', t); meta['title_latin'] = m.group(1) if m else t
    imgs = sorted(p for p in glob.glob(f'{imgdir}/*.jpg') + glob.glob(f'{imgdir}/*.png') if '_depth' not in p)
    ai = [p for p in imgs if os.path.basename(p).startswith('ai_')]
    meta['_hook_img'] = ai[0] if ai else (imgs[0] if imgs else None)
    st, dur = hook(audio)
    if 'short' in meta.get('_only', 'short,long'): render(audio, imgs, imgdir, meta, f'{outdir}/short.mp4', st, 26.0, 3.0, True)
    if 'long' in meta.get('_only', 'short,long'): render(audio, imgs, imgdir, meta, f'{outdir}/long.mp4', 0.0, dur - 0.5, 5.0, False)
