"""Şarkı sözlerini sese hizala: faster-whisper (tr) kelime zamanları → bilinen söz satırlarına eşle → <out>.json [{line,start,end}]
kullanım: lyrictime.py <ses.ogg> <istek.json> <track_id> <out.json>"""
import sys, json, re, difflib, subprocess, numpy as np
from faster_whisper import WhisperModel
au, rq, tid, out = sys.argv[1:5]
tr = next(t for t in json.load(open(rq))["tracks"] if t["id"] == tid)
lines = [l.strip() for l in tr["lyrics"].splitlines() if l.strip() and not l.strip().startswith("[")]
norm = lambda s: re.sub(r"[^a-zçğıöşü ]", "", s.replace("İ", "i").replace("I", "ı").lower())
m = WhisperModel("small", device="cpu", compute_type="int8")
pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", au, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
segs, _ = m.transcribe(pcm, language=(json.load(open(sys.argv[2])).get("lang") or "tr"), word_timestamps=True, initial_prompt=" ".join(lines[:6]))
W = [(norm(w.word).strip(), w.start, w.end) for s in segs for w in (s.words or []) if norm(w.word).strip()]
res, p = [], 0
for ln in lines:
    lw = norm(ln).split(); n = len(lw); best = (0, None)
    for i in range(p, max(p + 1, len(W) - 1)):
        cand = " ".join(w[0] for w in W[i:i + n])
        r = difflib.SequenceMatcher(None, cand, " ".join(lw)).ratio()
        if r > best[0]: best = (r, i)
        if i > p + 80: break
    if best[1] is not None and best[0] > 0.35:
        i = best[1]; j = min(len(W) - 1, i + n - 1)
        res.append({"line": ln, "start": round(W[i][1], 2), "end": round(W[j][2], 2), "score": round(best[0], 2)}); p = j + 1
    else:
        res.append({"line": ln, "start": None, "end": None, "score": round(best[0], 2)})
json.dump({"words": [[w[0], round(w[1], 2), round(w[2], 2)] for w in W], "lines": res}, open(out, "w"), ensure_ascii=False, indent=1)
print(sum(1 for r in res if r["start"] is not None), "/", len(res), "satır hizalandı")
