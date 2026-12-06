import cv2, numpy as np, subprocess, sys, math
# kullanım: mix.py bank.mp4 sokak.mp4 out.mp4  (Yoruldum ses: ../y.ogg)
W, H, FPS, DUR, T0 = 720, 1280, 25, 20.0, 94.0
A, B, OUT = sys.argv[1:4]

def sprite(n, hgt):
    im = cv2.imread(f'{n}.png'); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    m = (g < 200).astype(np.uint8)
    k, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = (lab == big).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    x, y, w, h = cv2.boundingRect(m); im, m = im[y:y + h, x:x + w], m[y:y + h, x:x + w]
    s = hgt / h; im = cv2.resize(im, (int(w * s), hgt), interpolation=cv2.INTER_AREA); m = cv2.resize(m.astype(np.float32), (int(w * s), hgt))
    edge = cv2.dilate(m, np.ones((5, 5), np.uint8)) - m  # ince beyaz "kesik kâğıt" kenarı
    return im.astype(np.float32) / 255, np.clip(m, 0, 1), np.clip(edge, 0, 1)

def toon(fr):
    f = cv2.bilateralFilter(fr, 7, 60, 60)
    q = (f // 40) * 40 + 20
    e = cv2.adaptiveThreshold(cv2.medianBlur(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY), 5), 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 9, 3)
    out = cv2.addWeighted(f, 0.55, q.astype(np.uint8), 0.45, 0)
    out = (out.astype(np.float32) * (0.55 + 0.45 * e[..., None] / 255)) / 255
    return out * np.array([1.05, 0.95, 0.85], np.float32)  # serin gece tonu

def reader(p):
    pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-stream_loop', '-1', '-i', p, '-vf', f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    while True: yield np.frombuffer(pr.stdout.read(W * H * 3), np.uint8).reshape(H, W, 3)

SP = {n: sprite(n, 420 if n != 'p_sit' else 330) for n in ['p_sit', 'p_stand', 'p_walk1', 'p_walk2', 'p_look']}
ra, rb = reader(A), reader(B)
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-ss', str(T0), '-t', str(DUR), '-i', '../y.ogg',
                      '-filter_complex', '[1:a]afade=t=in:d=1,afade=t=out:st=17.5:d=2.5[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
                      '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', OUT], stdin=subprocess.PIPE)
for i in range(int(DUR * FPS)):
    s = i / FPS; step = int(s * 8) % 2  # 8 fps stop-motion
    if s < 9:
        bg = toon(next(ra)); next(rb)
        n = 'p_sit' if s < 6 else ('p_look' if s < 7.5 else 'p_stand'); cx, foot = 380, 1060
    else:
        bg = toon(next(rb)); next(ra)
        n = 'p_walk1' if step else 'p_walk2'; cx, foot = 600 - (s - 9) * 34, 1100
    im, m, ed = SP[n]; h, w = m.shape
    jit = (np.random.randint(-1, 2), np.random.randint(-1, 2))  # stop-motion titremesi
    x0, y0 = int(cx - w / 2) + jit[0], int(foot - h) + jit[1]
    # gölge
    sh = np.zeros((H, W), np.float32); cv2.ellipse(sh, (int(cx), foot), (int(w * 0.45), 16), 0, 0, 360, 1, -1); sh = cv2.GaussianBlur(sh, (0, 0), 9)
    bg *= (1 - 0.55 * sh)[..., None]
    xa, ya, xb, yb = max(0, x0), max(0, y0), min(W, x0 + w), min(H, y0 + h)
    sx, sy = xa - x0, ya - y0
    reg = bg[ya:yb, xa:xb]; mm = m[sy:sy + yb - ya, sx:sx + xb - xa, None]; ee = ed[sy:sy + yb - ya, sx:sx + xb - xa, None]
    reg[:] = reg * (1 - mm) + im[sy:sy + yb - ya, sx:sx + xb - xa] * mm
    reg[:] = reg * (1 - ee * 0.9) + 0.95 * ee * 0.9
    # yağmur
    rn = np.zeros((H, W), np.float32); rs = np.random.RandomState(i)
    for _ in range(110):
        x, y = rs.uniform(0, W), rs.uniform(0, H); cv2.line(rn, (int(x), int(y)), (int(x - 5), int(y + 30)), 0.3, 1)
    bg += rn[..., None]
    bg += np.random.normal(0, 0.02, (H, W, 1)).astype(np.float32)
    a = np.clip(min(1, s / 0.6, (DUR - s) / 1.0), 0, 1)
    p.stdin.write((np.clip(bg * a, 0, 1) * 255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
