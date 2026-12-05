"""Kamera hareketi ölçer: sabit (güvenlik kamerası gibi) mi, elde/kayan çekim mi?
shift(p) → ardışık karelerin faz-korelasyonu kayması (px, 160x90'da medyan). <0.5 ≈ sabit tripod/CCTV."""
import subprocess, numpy as np
def frames(p, n=10, step=0.5, w=160, h=90):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"fps={1/step},scale={w}:{h},format=gray", "-frames:v", str(n), "-f", "rawvideo", "-"], capture_output=True)
    a = np.frombuffer(r.stdout, np.uint8); k = len(a) // (w * h)
    return a[:k * w * h].reshape(k, h, w).astype(np.float32)
def shift(p):
    F = frames(p)
    if len(F) < 3: return 99.0
    win = np.outer(np.hanning(F.shape[1]), np.hanning(F.shape[2])); S = []
    for a, b in zip(F[:-1], F[1:]):
        A = np.fft.fft2((a - a.mean()) * win); B = np.fft.fft2((b - b.mean()) * win)
        R = A * np.conj(B); R /= np.abs(R) + 1e-6; c = np.abs(np.fft.ifft2(R))
        y, x = np.unravel_index(c.argmax(), c.shape)
        y = y - c.shape[0] if y > c.shape[0] // 2 else y; x = x - c.shape[1] if x > c.shape[1] // 2 else x
        S.append((x * x + y * y) ** 0.5)
    return float(np.median(S))
if __name__ == "__main__":
    import sys
    for p in sys.argv[1:]: print(f"{shift(p):6.2f}  {p}")
