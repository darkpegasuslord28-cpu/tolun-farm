#!/usr/bin/env python3
"""YouTube canlı sohbet okuyucu (anahtarsız, yalnız okuma) — bakımsız chat-downloader'ın yerine.
info() → {"id","title","viewers"}; messages(vid) → (ad, mesaj) üretir. python3 ytchat.py --probe"""
import json, re, sys, time, urllib.request
CH = "UC5s6BZe3oIGd1iFXx8A5ASQ"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9"}

def get(url, data=None):
    h = dict(UA, **({"Content-Type": "application/json"} if data else {}))
    return urllib.request.urlopen(urllib.request.Request(url, data=json.dumps(data).encode() if data else None, headers=h), timeout=25).read().decode("utf8", "replace")

def blob(html, name):   # "name = {...}" → dict (süslü parantezi JSON çözücü kapatır)
    for m in re.finditer(re.escape(name) + r"[\"'\]]*\s*=\s*(?=\{)", html):
        try: return json.JSONDecoder().raw_decode(html[m.end():])[0]
        except ValueError: pass
    return {}

def walk(o, key):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == key: yield v
            yield from walk(v, key)
    elif isinstance(o, list):
        for v in o: yield from walk(v, key)

def info():
    h = get(f"https://www.youtube.com/channel/{CH}/live")
    d = blob(h, "ytInitialData")
    m = re.search(r'<link rel="canonical" href="https://www\.youtube\.com/watch\?v=([\w-]{11})"', h)
    vid = m.group(1) if m else next((e.get("videoId") for e in walk(d, "currentVideoEndpoint") for e in walk(e, "watchEndpoint")), None)
    t = next(walk(d, "videoPrimaryInfoRenderer"), {})
    title = "".join(r.get("text", "") for r in t.get("title", {}).get("runs", []))
    v = next(walk(t, "videoViewCountRenderer"), {})
    s = json.dumps(v.get("viewCount", {})); n = re.search(r"([\d,.]+)", s)
    return {"id": vid, "title": title, "live": bool(v.get("isLive")), "viewers": int(re.sub(r"\D", "", n.group(1))) if n and v.get("isLive") else None}

def messages(vid, once=False):
    h = get(f"https://www.youtube.com/live_chat?is_popout=1&v={vid}")
    key = re.search(r'"INNERTUBE_API_KEY":"([^"]+)"', h); ver = re.search(r'"INNERTUBE_CLIENT_VERSION":"([^"]+)"', h)
    d = blob(h, "ytInitialData"); lc = next(walk(d, "liveChatRenderer"), None)
    if not (lc and key and ver): raise RuntimeError("sohbet sayfası çözülemedi")
    first = True
    while True:
        for a in lc.get("actions", []):
            r = next(walk(a, "liveChatTextMessageRenderer"), None)
            if r and not first:   # ilk sayfa geçmiş mesajlardır; bunlara cevap verme
                yield r.get("authorName", {}).get("simpleText", "someone").lstrip("@"), "".join(x.get("text", "") for x in r.get("message", {}).get("runs", []))
        first = False
        c = next((x for k in ("invalidationContinuationData", "timedContinuationData", "reloadContinuationData") for x in walk(lc.get("continuations", []), k)), None)
        if once: yield ("_ok", "devam anahtarı var" if c else "devam anahtarı YOK"); return
        if not c: raise RuntimeError("sohbet bitti")
        time.sleep(min(10, max(3, c.get("timeoutMs", 5000) / 1000)))
        j = json.loads(get(f"https://www.youtube.com/youtubei/v1/live_chat/get_live_chat?key={key.group(1)}&prettyPrint=false",
                           {"context": {"client": {"clientName": "WEB", "clientVersion": ver.group(1), "hl": "en"}}, "continuation": c["continuation"]}))
        lc = j.get("continuationContents", {}).get("liveChatContinuation") or {}

if __name__ == "__main__":
    i = info(); print(json.dumps(i, ensure_ascii=False))
    if "--probe" in sys.argv and i["id"]:
        try:
            for x in messages(i["id"], once=True): print(x)
        except Exception as e: print("sohbet:", e)
