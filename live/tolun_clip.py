"""TOLUN STUDIO hikâye klibi: sahne kareleri + şarkı + zamanlanmış sözler.
kullanım: tolun_clip.py <plan.json> <ses.ogg> <lrc.json|-> <out.mp4> <W> <H> [--preview SANIYE]
plan.json: {"title","artists","scenes":{id:path}, "intro":id, "outro":id, "line_scenes":[id per söz satırı], "focus":{id:0..1}}"""
import cv2, numpy as np, subprocess, sys, json, math, random
from PIL import Image, ImageDraw, ImageFont
P, AU, LRC, OUT, W, H = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6])
PREV = float(sys.argv[sys.argv.index('--preview') + 1]) if '--preview' in sys.argv else 0
WS = float(sys.argv[sys.argv.index('--start') + 1]) if '--start' in sys.argv else None
WE = float(sys.argv[sys.argv.index('--end') + 1]) if '--end' in sys.argv else None
FPS = 25
plan = json.load(open(P))
FS = '/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/'
FA = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', AU], capture_output=True, text=True).stdout)
lines = json.load(open(LRC))['lines'] if LRC != '-' else []
# eksik zamanları komşulardan doldur
for i, l in enumerate(lines):
    if l['start'] is None:
        prev = next((lines[j]['end'] for j in range(i - 1, -1, -1) if lines[j]['end']), 8.0)
        nxt = next((lines[j]['start'] for j in range(i + 1, len(lines)) if lines[j]['start']), prev + 4)
        l['start'], l['end'] = prev + 0.3, min(nxt - 0.2, prev + 4)
# sahne zaman çizelgesi
first = lines[0]['start'] if lines else 6.0
last = lines[-1]['end'] if lines else dur - 8
tl = [(0, first * 0.4, plan.get('intro0', plan['intro'])), (first * 0.4, first, plan['intro'])] if plan.get('intro0') else [(0, first, plan['intro'])]
for i, l in enumerate(lines):
    sid = plan['line_scenes'][i]; a = l['start']; b = lines[i + 1]['start'] if i + 1 < len(lines) else last + 1.5
    parts = sid.split('|'); seg = (b - a) / len(parts)
    for q, ps in enumerate(parts):
        aa, bb = a + q * seg, a + (q + 1) * seg
        if tl[-1][2] == ps: tl[-1] = (tl[-1][0], bb, ps)
        else: tl.append((aa, bb, ps))
tl.append((last + 1.5, dur, plan['outro']))
cache = {}
def scene(sid):
    if sid not in cache:
        im = cv2.imread(plan['scenes'][sid]); h0, w0 = im.shape[:2]
        s = max(W / w0, H / h0) * 1.12
        im = cv2.resize(im, (int(w0 * s), int(h0 * s)), interpolation=cv2.INTER_CUBIC)
        cache[sid] = im.astype(np.float32) / 255
    return cache[sid]
def view(sid, u, k):
    im = scene(sid); h, w = im.shape[:2]
    z = 1.0 + 0.08 * u; fx = plan.get('focus', {}).get(sid, 0.5)
    cw, ch = W / z * (w / (W * 1.12 * max(1, w / W / 1.12))) if False else W, H
    # kırpma penceresi: odak etrafında yavaş kayma
    sw, sh = int(W / z * (1)), int(H / z)
    sc = min(w / sw, h / sh) * 0.999
    sw, sh = int(sw * min(1, sc)), int(sh * min(1, sc))
    pan = (u - 0.5) * 0.06 * (1 if k % 2 else -1)
    cx = np.clip(fx + pan, sw / w / 2, 1 - sw / w / 2) * w; cy = h / 2
    x0, y0 = int(cx - sw / 2), int(cy - sh / 2)
    return cv2.resize(im[y0:y0 + sh, x0:x0 + sw], (W, H), interpolation=cv2.INTER_LINEAR)
paper = cv2.GaussianBlur(np.random.RandomState(1).normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.2)
paper = (paper - paper.mean()) / paper.std() * 0.025
fsz = int(W * (0.052 if W < H else 0.034))
fl = ImageFont.truetype(FS + 'CrimsonText-SemiBoldItalic.ttf', fsz)
def text_layer(lines_txt, fonts, ys, glow=True):
    t = Image.new('L', (W, H)); d = ImageDraw.Draw(t)
    for tx, f, y in zip(lines_txt, fonts, ys):
        wrap = []; cur = ''
        for wd in tx.split():
            if d.textlength(cur + ' ' + wd, font=f) > W * 0.86 and cur: wrap.append(cur); cur = wd
            else: cur = (cur + ' ' + wd).strip()
        wrap.append(cur)
        for j, ln in enumerate(wrap):
            d.text(((W - d.textlength(ln, font=f)) / 2, y + j * f.size * 1.15), ln, font=f, fill=255)
    a = np.asarray(t).astype(np.float32) / 255
    return a, np.clip(cv2.GaussianBlur(cv2.dilate(a, np.ones((9, 9), np.uint8)), (0, 0), 14) * 1.6, 0, 1)
ly_cache = {}
def lyric(i):
    if i not in ly_cache:
        y = H * (0.66 if W < H else 0.84)  # IG/Reels alt arayüz alanından uzak
        ly_cache[i] = text_layer([lines[i]['line']], [fl], [y])
    return ly_cache[i]
artists = plan['artists']
card = text_layer(['SIRADAKİ SES', artists, plan['title']],
                  [ImageFont.truetype(FA, int(fsz * 0.7)), ImageFont.truetype(FS + 'CrimsonText-Bold.ttf', int(fsz * 1.5)), ImageFont.truetype(FS + 'CrimsonText-Italic.ttf', int(fsz * 1.1))],
                  [H * 0.36, H * 0.42, H * 0.52])
brand = text_layer(['TOLUN STUDIO'], [ImageFont.truetype(FA, int(fsz * 1.6))], [H * 0.42])
bug = text_layer(['TOLUN STUDIO'], [ImageFont.truetype(FA, int(fsz * 0.55))], [H * (0.15 if W < H else 0.035)])
T = (WE - WS) if WS is not None else (PREV or dur)
t0 = WS if WS is not None else (0 if not PREV else max(0, first - 3))
endc = text_layer(['Tamamı yakında YouTube’da', 'TOLUN STUDIO'], [ImageFont.truetype(FS + 'CrimsonText-SemiBoldItalic.ttf', int(fsz * 1.0)), ImageFont.truetype(FA, int(fsz * 1.4))], [H * 0.40, H * 0.47])
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-ss', str(t0), '-t', str(T), '-i', AU,
                      '-filter_complex', f'[1:a]afade=t=in:d=0.5,afade=t=out:st={T - 2.5}:d=2.5[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22',
                      '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', OUT], stdin=subprocess.PIPE)
warm = np.array([0.85, 0.93, 1.0], np.float32)
snow = [(random.uniform(0, W), random.uniform(0, H), random.uniform(0.5, 1.6)) for _ in range(70)]
for f in range(int(T * FPS)):
    s = t0 + f / FPS
    k = next(i for i, x in enumerate(tl) if x[0] <= s < x[1]) if s < tl[-1][1] else len(tl) - 1
    a, b, sid = tl[k]; u = (s - a) / max(0.1, b - a)
    fr = view(sid, u, k)
    if k > 0 and s - a < 0.8:  # yumuşak geçiş
        pa, pb, ps = tl[k - 1]; m = (s - a) / 0.8
        fr = fr * m + view(ps, min(1, (s - pa) / max(0.1, pb - pa)), k - 1) * (1 - m)
    fr = fr * (1 + paper[..., None])
    # hafif kar/toz
    sn = np.zeros((H, W), np.float32)
    for (x, y, r) in snow:
        cv2.circle(sn, (int((x + s * 8 * r) % W), int((y + s * 22 * r) % H)), max(1, int(r * W / 720)), 0.5, -1)
    fr += cv2.GaussianBlur(sn, (0, 0), 1.2)[..., None]
    # söz
    li = next((i for i, l in enumerate(lines) if l['start'] - 0.2 <= s <= max(l['end'] + 0.6, (lines[i + 1]['start'] - 0.1) if i + 1 < len(lines) and lines[i + 1]['start'] - l['end'] < 1.5 else l['end'] + 0.6)), None)
    if li is not None:
        l = lines[li]; al = min(1, (s - l['start'] + 0.2) / 0.35, (l['end'] + 0.6 - s) / 0.4 + 1)
        tx, gl = lyric(li); al = max(0, min(1, al))
        fr = fr * (1 - gl[..., None] * 0.85 * al) + (tx[..., None] * warm * al)
    cs, ce = (t0, t0 + 2.2) if WS is not None else (0, first - 0.3)
    if cs <= s < ce:  # başlık kartı
        al = max(0, min(1, (s - cs) / 0.4 if WS is None else 1, (ce - s) / 0.5))
        tx, gl = card; fr = fr * (1 - 0.45 * al) * (1 - gl[..., None] * 0.4 * al) + tx[..., None] * warm * al
    if WS is not None and s > t0 + T - 2.6:
        al = max(0, min(1, (s - (t0 + T - 2.6)) / 0.5)); tx, gl = endc
        fr = fr * (1 - 0.55 * al) + (tx + gl * 0.6)[..., None] * np.array([0.6, 0.82, 1.0], np.float32) * al
    elif s > last + 2:
        al = max(0, min(1, (s - last - 2) / 1.2)); tx, gl = brand
        fr = fr * (1 - 0.4 * al) + (tx + gl * 0.8)[..., None] * np.array([0.55, 0.8, 1.0], np.float32) * al
    tx, gl = bug; fr += (tx * 0.55 + gl * 0.3)[..., None] * warm * 0.8
    yy = np.linspace(-1, 1, H)[:, None]; xx = np.linspace(-1, 1, W)[None]
    fr *= (1 - 0.22 * (xx ** 2 + yy ** 2))[..., None]
    fa = max(0, min(1, (f / FPS) / 0.6, (T - f / FPS) / 1.2))
    p.stdin.write((np.clip(fr * fa, 0, 1) * 255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
print('tl', [(round(a, 1), round(b, 1), c) for a, b, c in tl])
