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
      if (method !== "GET") body = await req.text();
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
    } else return out(JSON.stringify({ message: "bulunamadı" }), 404, { "Content-Type": "application/json" });

    const r = await fetch(target, {
      method, body,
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
