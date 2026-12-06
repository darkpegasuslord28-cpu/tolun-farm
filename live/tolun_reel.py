import cv2, numpy as np, subprocess, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS, BPM = 720, 1280, 25, 128
T0, DUR = 80.0, 62.0
FA = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def load(n, cx):
    im = cv2.imread(f'kemal_{n}.png'); d = cv2.imread(f'kemal_{n}_depth.png', 0)
    s = H / im.shape[0]; ww = int(im.shape[1] * s)
    im = cv2.resize(im, (ww, H), interpolation=cv2.INTER_CUBIC); d = cv2.resize(d, (ww, H))
    x0 = int(np.clip(cx * ww - W / 2, 0, ww - W))
    im = im[:, x0:x0 + W].astype(np.float32) / 255; d = cv2.GaussianBlur(d[:, x0:x0 + W].astype(np.float32) / 255, (0, 0), 6)
    return im, d

SC = {k: load(k, c) for k, c in [('stage', 0.56), ('roof', 0.56), ('bus', 0.6), ('street', 0.55)]}
# sahne listesi (sn): sahne ağırlıklı, araya hikâye kareleri
plan = [('stage', 0, 12), ('roof', 12, 19), ('stage', 19, 29), ('bus', 29, 36), ('stage', 36, 46), ('street', 46, 53), ('stage', 53, 62)]

def textimg(lines, size=56, y0=0):
    t = Image.new('L', (W, H)); d = ImageDraw.Draw(t)
    for txt, sz, y in lines:
        f = ImageFont.truetype(FA, sz); tw = d.textlength(txt, font=f); d.text(((W - tw) / 2, y), txt, font=f, fill=255)
    return np.asarray(t).astype(np.float32) / 255, np.asarray(t.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255

brand, brandg = textimg([('TOLUN STUDIO', 64, 70)])
card, cardg = textimg([('SIRADAKİ SES', 40, 470), ('KEMAL "YORGUN"', 86, 525), ('Yoruldum', 50, 640)])
endc, endcg = textimg([('BEĞENDİN Mİ?', 60, 520), ('Sevilen ses sahneye geri döner', 36, 600)])
random.seed(4); phones = [(random.uniform(0, W), random.uniform(H * 0.78, H * 0.98), random.uniform(0, 6)) for _ in range(30)]
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-ss', str(T0), '-t', str(DUR), '-i', 'y.ogg', '-filter_complex', f'[1:a]afade=t=in:d=1,afade=t=out:st={DUR-2.5}:d=2.5[a]',
                      '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
                      '-movflags', '+faststart', '-shortest', 'tolun_yoruldum_reel.mp4'], stdin=subprocess.PIPE)
amber = np.array([0.35, 0.55, 1.0], np.float32)
for i in range(int(DUR * FPS)):
    s = i / FPS; beat = (s * BPM / 60) % 1; pulse = math.exp(-beat * 6)
    k, a0, a1 = next(x for x in plan if x[1] <= s < x[2]) if s < plan[-1][2] else plan[-1]
    img, dep = SC[k]; u = (s - a0) / (a1 - a0)
    fg = np.clip((dep - 0.55) / 0.2, 0, 1); far = np.clip((0.55 - dep) / 0.25, 0, 1)
    zoom = 1.02 + 0.07 * u; dx = 22 * (u - 0.5) * (1 if hash(k) % 2 else -1)
    stage = k == 'stage'
    bob = (3.5 * pulse if stage else 0); br = 0.006 * math.sin(s * 2 * math.pi / 3.4)
    sc = zoom * (1 + br * fg)
    mx = (xx - W / 2) / sc + W / 2 - dx * (dep - 0.3); my = (yy - H * 0.45) / sc + H * 0.45 - bob * fg
    fr = cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    if stage:
        fw = cv2.remap(far, mx, my, cv2.INTER_LINEAR)
        for j, (cx, sp, col) in enumerate([(0.2, 0.5, (0.3, 0.45, 1.0)), (0.85, -0.4, (1.0, 0.5, 0.3))]):
            ang = 0.4 * math.sin(s * sp + j); vx, vy = math.sin(ang), math.cos(ang)
            rx, ry = xx - cx * W, yy + 40; al = rx * vx + ry * vy; pe = np.abs(rx * vy - ry * vx)
            beam = np.clip(1 - pe / (30 + np.maximum(al, 0) * 0.18), 0, 1) * (al > 0) * np.exp(-np.maximum(al, 0) / 1100)
            fr += (beam * (0.12 + 0.1 * pulse) * fw * 0.7 + beam * 0.04)[..., None] * np.array(col, np.float32)
        ph = np.zeros((H, W), np.float32)
        for (px, py, p0) in phones: cv2.circle(ph, (int(px + 6 * math.sin(s * 1.7 + p0)), int(py + 3 * pulse)), 2, 1.0, -1)
        fr += (cv2.GaussianBlur(ph, (0, 0), 2.5) * 3 + ph)[..., None] * np.array([1, .95, .85], np.float32)
        if (20 < s < 29 or 54 < s < 62) and beat < 0.1: fr += 0.15 * (1 - beat / 0.1)
    else:  # hikâye kareleri: yağmur
        rn = np.zeros((H, W), np.float32); random.seed(int(s * 25))
        for _ in range(140):
            x, y = random.uniform(0, W), random.uniform(0, H); cv2.line(rn, (int(x), int(y)), (int(x - 6), int(y + 34)), 0.35, 1)
        fr += rn[..., None] * np.array([0.9, 0.85, 0.8], np.float32); fr *= 0.92
    fl = 0.85 + 0.15 * pulse
    fr += (brand * 0.9 + brandg * 1.2)[..., None] * amber * fl
    if s < 4.0:
        a = min(1, s / 0.5, (4.0 - s) / 0.6); fr = fr * (1 - 0.55 * a) + (card + cardg * 0.8)[..., None] * np.array([0.8, 0.9, 1.0], np.float32) * a
    if s > DUR - 5:
        a = min(1, (s - DUR + 5) / 0.6); fr = fr * (1 - 0.5 * a) + (endc + endcg * 0.8)[..., None] * np.array([0.8, 0.9, 1.0], np.float32) * a
    tr = min((s - a0), (a1 - s)) if 0 < a0 or a1 < DUR else 9
    if tr < 0.25: fr *= 0.3 + 0.7 * tr / 0.25
    fr += np.random.normal(0, 0.018, (H, W, 1)).astype(np.float32)
    fr *= (1 - 0.3 * (((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2) * 2.4)[..., None]
    fa = np.clip(min(1, s / 0.6, (DUR - s) / 1.0), 0, 1)
    p.stdin.write((np.clip(fr * fa, 0, 1) * 255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
