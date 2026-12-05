#!/usr/bin/env python3
"""Operatör canlı ses karıştırıcı: gerçek zamanlı PCM (44.1k stereo s16) akışı yazar → yayın ffmpeg'i bunu görüntünün sesine karıştırır.
Sessizken sıfır yazar; /tmp/opspool/*.wav düşünce (beyin üretir) sırayla çalar. Ağır bağımlılık yok: çökmesin diye bilerek basit.
python3 mixer.py <fifo>"""
import os, sys, time, glob, subprocess, json
OUT = open(sys.argv[1], "wb", buffering=0)
SPOOL = "/tmp/opspool"; os.makedirs(SPOOL, exist_ok=True)
SR, CH, CHUNK = 44100, 2, 0.02
N = int(SR * CHUNK) * CH * 2
SIL = b"\0" * N
cur, pos, t0, k = b"", 0, time.monotonic(), 0
while True:
    if pos >= len(cur):
        cur, pos = b"", 0
        L = sorted(glob.glob(f"{SPOOL}/*.wav"))
        if L:
            f = L[0]
            try:
                cur = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "s16le", "-ar", str(SR), "-ac", str(CH), "-"], capture_output=True, timeout=20).stdout
                json.dump({"until": time.time() + len(cur) / (SR * CH * 2), "file": os.path.basename(f)}, open("/tmp/op_busy.json", "w"))
            except Exception: cur = b""
            os.remove(f)
    if cur: b = cur[pos:pos + N]; pos += N; b = b + SIL[len(b):]
    else: b = SIL
    OUT.write(b); k += 1
    d = t0 + k * CHUNK - time.monotonic()   # gerçek zamana kilitli (önden ~0.2 sn tampon)
    if d > 0.2: time.sleep(d - 0.2)
