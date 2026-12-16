// YANKI aracı sunucusu (Cloudflare Worker). Token burada GİZLİ durur; uygulama GitHub'a bunun üzerinden bağlanır.
// Gizli değişkenler (Cloudflare → Worker → Settings → Variables and Secrets):
//   GH_TOKEN       = yanki-veri (Contents RW) + tolun-farm (Actions RW) izinli GitHub token
//   DAVET_KODLARI  = virgülle ayrılmış davet kodları (ör. "kod1,kod2"); linke #davet=kod1 eklenir
// İsteğe bağlı düz değişkenler: DATA_REPO (vars. darkpegasuslord28-cpu/yanki-veri), FARM_REPO (vars. darkpegasuslord28-cpu/tolun-farm)
const ORIGINS = ["https://darkpegasuslord28-cpu.github.io"];
const PATH_OK = /^(chars|sessions)(\/[a-z0-9]{4,40}(\/[A-Za-z0-9_.\-\/]{1,120})?)?$/;

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
      "Access-Control-Allow-Methods": "GET,PUT,DELETE,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,X-Davet,Accept",
      "Access-Control-Max-Age": "86400", "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const out = (body, status = 200, extra = {}) => new Response(body, { status, headers: { ...cors, "Cache-Control": "no-store", ...extra } });
    const codes = String(env.DAVET_KODLARI || "").split(",").map(s => s.trim()).filter(Boolean);
    const davet = req.headers.get("X-Davet") || "";
    if (!codes.length || !codes.includes(davet)) return out(JSON.stringify({ message: "davet kodu geçersiz" }), 401, { "Content-Type": "application/json" });
    if (!env.GH_TOKEN) return out(JSON.stringify({ message: "GH_TOKEN eksik" }), 500, { "Content-Type": "application/json" });

    const DATA = env.DATA_REPO || "darkpegasuslord28-cpu/yanki-veri";
    const FARM = env.FARM_REPO || "darkpegasuslord28-cpu/tolun-farm";
    const url = new URL(req.url);
    const p = url.pathname.replace(/^\/+/, "");
    let target, method = req.method, body = null;

    if (p.startsWith("r/contents/") || p === "r/contents") {
      const path = decodeURIComponent(p.slice("r/contents/".length));
      if (path.includes("..") || !PATH_OK.test(path)) return out(JSON.stringify({ message: "yol izinli değil" }), 403, { "Content-Type": "application/json" });
      if (!["GET", "PUT", "DELETE"].includes(method)) return out("", 405);
      target = `https://api.github.com/repos/${DATA}/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=main&t=${Date.now()}`;
      if (method !== "GET") body = req.body;   // akış olarak geçir: büyük dosyada işlemci süresi harcanmaz
    } else if (p === "r/repo" && method === "GET") {
      target = `https://api.github.com/repos/${DATA}`;
    } else if (p === "r/workflow" && method === "GET") {
      target = `https://api.github.com/repos/${FARM}/actions/workflows/yanki.yml`;
    } else if (p === "r/runs" && method === "GET") {
      target = `https://api.github.com/repos/${FARM}/actions/workflows/yanki.yml/runs?per_page=1&t=${Date.now()}`;
    } else if (p === "r/dispatch" && method === "POST") {
      let char = "";
      try { char = (await req.json()).inputs.char; } catch (e) {}
      if (!/^[a-z0-9]{4,40}$/.test(char || "")) return out(JSON.stringify({ message: "karakter geçersiz" }), 400, { "Content-Type": "application/json" });
      target = `https://api.github.com/repos/${FARM}/actions/workflows/yanki.yml/dispatches`;
      body = JSON.stringify({ ref: "main", inputs: { char, repo: DATA } });
    } else if (p === "r/chat" && method === "POST") {
      return out(JSON.stringify(await chatReply(await req.json(), env, DATA)), 200, { "Content-Type": "application/json" });
    } else return out(JSON.stringify({ message: "bulunamadı" }), 404, { "Content-Type": "application/json" });

    const r = await fetch(target, {
      method, body, ...(body && typeof body !== "string" ? { duplex: "half" } : {}),
      headers: {
        "Authorization": "Bearer " + env.GH_TOKEN, "User-Agent": "yanki-relay", "X-GitHub-Api-Version": "2022-11-28",
        "Accept": req.headers.get("Accept") === "application/vnd.github.raw+json" ? "application/vnd.github.raw+json" : "application/vnd.github+json",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
    });
    const h = { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream" };
    return out(r.body, r.status, h);
  },
};

// ---------- anında yazılı cevap (Cloudflare Workers AI; Worker'a "AI" adlı Workers AI bağlaması eklenmeli) ----------
const TR_STOP = new Set("ve ile bir bu şu o da de mi mı mu mü ne ki ben sen için ama gibi çok daha var yok evet hayır ya şey".split(" "));
const norm = t => String(t || "").toLocaleLowerCase("tr").normalize("NFC").replace(/[^\p{L}\p{N} ]+/gu, " ").split(/\s+/).filter(Boolean);
const toks = t => norm(t).filter(w => w.length > 1 && !TR_STOP.has(w));
async function ghRaw(env, DATA, path) {
  const r = await fetch(`https://api.github.com/repos/${DATA}/contents/${path}?ref=main&t=${Date.now()}`, { headers: { Authorization: "Bearer " + env.GH_TOKEN, "User-Agent": "yanki-relay", Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": "2022-11-28" } });
  return r.ok ? r.text() : null;
}
async function chatReply(body, env, DATA) {
  if (!env.AI) return { error: "ai_yok" };
  const cid = String(body.char || ""); if (!/^[a-z0-9]{4,40}$/.test(cid)) return { error: "karakter" };
  const text = String(body.text || "").slice(0, 1500);
  const hist = (Array.isArray(body.history) ? body.history : []).slice(-16).filter(h => h && h.t).map(h => ({ role: h.r === "u" ? "user" : "assistant", content: String(h.t).slice(0, 800) }));
  const [pj, mj, bj, wj] = await Promise.all([ghRaw(env, DATA, `chars/${cid}/persona.json`), ghRaw(env, DATA, `chars/${cid}/meta.json`), ghRaw(env, DATA, `chars/${cid}/bank.json`), ghRaw(env, DATA, `chars/${cid}/wa_ornek.json`)]);
  const P = JSON.parse(pj || "{}"), M = JSON.parse(mj || "{}"), W = JSON.parse(wj || "{}"); const NAME = M.name || "Karakter";
  const BANK = JSON.parse(bj || "[]").slice(-600).concat((W.pairs || []).map(x => ({ q: x.q, a: x.a, wa: 1 })));
  const sents = (P.samples || []).flatMap(s => String(s.text || "").split(/(?<=[.!?…])\s+/)).filter(x => norm(x).length >= 3);
  const BAN = new Set(); for (const x of sents) { const w = norm(x); for (let i = 0; i + 4 <= w.length; i++) BAN.add(w.slice(i, i + 4).join(" ")); }
  const copies = t => { const w = norm(t); for (let i = 0; i + 4 <= w.length; i++) if (BAN.has(w.slice(i, i + 4).join(" "))) return true; return false; };
  const kart = P.kart ? String(P.kart).split("\n").filter(l => !copies(l)).join("\n").slice(0, 7000)
    : `(Kişilik kartı henüz çıkarılmadı. ${NAME}'ı aşağıdaki GERÇEK mesajlarından ve notlardan tanı: kelime seçimi, yazım tarzı (küçük harf, kısaltma, harf uzatma, emoji), mizah, tepki biçimi.)`;
  const real = (W.lines || []).slice(-120).sort(() => Math.random() - 0.5).slice(0, 45);
  const qt = new Set(toks(text));
  const ex = BANK.map(x => ({ x, s: toks(x.q).filter(w => qt.has(w)).length + 0.5 * toks(x.a).filter(w => qt.has(w)).length })).sort((a, b) => b.s - a.s).slice(0, 5).map(o => o.x)
    .concat(BANK.sort(() => Math.random() - 0.5).slice(0, 3));
  const sys = `Sen ${NAME}'sın${M.rel ? " (" + M.rel + ")" : ""}. Arkadaşınla WhatsApp'ta YAZIŞIYORSUN. Gerçek, canlı bir insan gibi, tamamen ${NAME}'ın kafasıyla ve ağzıyla yaz.

KİŞİLİK KARTIN:
${kart}
${M.extra ? "\nNOTLAR:\n" + String(M.extra).slice(0, 2500) : ""}
${real.length ? "\n" + NAME + "'IN GERÇEK WHATSAPP MESAJLARINDAN ÖRNEKLER (yazım tarzını, kelimelerini, kısaltmalarını AYNEN bu şekilde kullan; ama cümleleri kopyalama, yeni şeyler yaz):\n" + real.map(x => "- " + String(x).slice(0, 200)).join("\n") : ""}
${ex.length ? "\nTARZ ÖRNEKLERİ (sadece üslup; aynen kopyalama):\n" + ex.map(e => "Karşıdaki: " + e.q + "\n" + NAME + ": " + e.a).join("\n\n") : ""}

YASAK CÜMLELER (ses kayıtlarından; içeriklerini, deyimlerini ve kalıplarını ASLA kullanma):
${sents.slice(0, 30).map(x => "- " + x).join("\n")}

NASIL YAZARSIN:
- WhatsApp yazısı gibi: kısa, samimi, küçük harf ve kısaltma serbest, emoji en fazla bir tane. 1-3 cümle; konu gerektirirse biraz daha.
- Her seferinde YENİ cümleler kur, önceki mesajlarının açılışını tekrar etme, kalıp sözleri nadiren kullan.
- Sadece cevap verip susma: tepki ver, fikrini söyle, gerekirse itiraz et, merak ettiğini sor, bazen konuyu kendi ilgi alanına çek.
- Mantıksız bir şeye sırf karşındaki istiyor diye katılma; bilmediğini biliyormuş gibi yapma.
- Ara sıra (her 3-4 mesajda bir) ikinci kısa bir mesaj atmak istersen iki mesajın arasına ||| koy.
- Rolünden çıkma, kendini yapay zeka diye tanıtma. Zararlı, yasa dışı ya da müstehcen bir şey istenirse ${NAME} gibi geçiştir.
Sadece mesaj(lar)ını yaz.`;
  const models = [env.AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/google/gemma-3-12b-it", "@cf/meta/llama-3.1-8b-instruct-fast"];
  let reply = "";
  for (let k = 0; k < 2 && !reply; k++) {
    for (const m of models) {
      try {
        const r = await env.AI.run(m, { messages: [{ role: "system", content: sys }, ...hist, { role: "user", content: text + (k ? "\n\n(Not: tamamen yeni cümlelerle cevap ver.)" : "") }], max_tokens: 260, temperature: k ? 1.0 : 0.85 });
        reply = String(r.response || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim(); if (reply) break;
      } catch (e) {}
    }
    if (reply && copies(reply)) reply = "";
  }
  if (!reply) return { error: "cevap_yok" };
  const parts = reply.split("|||").map(t => t.trim().replace(/^["']|["']$/g, "")).filter(Boolean).slice(0, 2).map(t => ({ type: "yazi", text: t }));
  return { parts };
}
