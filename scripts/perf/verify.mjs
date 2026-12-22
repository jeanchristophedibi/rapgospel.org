// Behaviour checks for the Rap Gospel landing (not timings). Node 24 + headless Chrome over CDP.
// Usage, from the repo root: BASE=http://localhost:3111 node scripts/perf/verify.mjs   (API URL and key are read from .env.local)
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE || "http://localhost:3111";
const REPO = process.env.REPO || process.cwd(); // run from the repo root
const env = Object.fromEntries(readFileSync(join(REPO, ".env.local"), "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]));
const api = (path) => fetch(env.RAPGOSPEL_API_URL + path, { headers: { "X-Listener-Key": env.LISTENER_KEY, Accept: "application/json" } }).then((r) => r.json());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };
const decode = (html) => html.replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');

// ---- 1. Server-rendered HTML carries the real data (no JavaScript needed) ----
const tracks = (await api("/tracks?per_page=24&page=1")).data;
const artists = (await api("/artists?per_page=24")).data;
const html = async (path, init) => { const r = await fetch(BASE + path, { redirect: "manual", ...init }); return { status: r.status, text: decode(await r.text()), headers: r.headers }; };
const tracksPage = await html("/tracks");
check("/tracks HTML lists every track title of the API's first page", tracks.every((t) => tracksPage.text.includes(t.title)), `${tracks.length} titles`);
const artistsPage = await html("/artists");
check("/artists HTML lists every artist name", artists.every((a) => artistsPage.text.includes(a.full_name || a.name)), `${artists.length} names`);
const t0 = tracks[0];
const trackPage = await html(`/tracks/${t0.slug}`);
check("track page HTML has the title in <h1> and in <title>", new RegExp(`<h1[^>]*>[^<]*${t0.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(trackPage.text) && /<title>[^<]*rapgospel\.org<\/title>/.test(trackPage.text) && trackPage.text.includes(`<title>${t0.title}`), t0.title);
check("track page keeps canonical + og:type music.song", trackPage.text.includes(`rel="canonical" href="https://rapgospel.org/tracks/${t0.slug}"`) && trackPage.text.includes('property="og:type" content="music.song"'));
const artistSlug = process.env.ARTIST || "lynn";
const artistPage = await html(`/artists/${artistSlug}`);
check("artist page HTML has an <h1> and og:type profile", /<h1/.test(artistPage.text) && artistPage.text.includes('property="og:type" content="profile"'));
for (const path of ["/playlists", "/releases", "/albums"]) { const p = await html(path); check(`${path} answers 200 with server HTML`, p.status === 200 && /<h1/.test(p.text)); }

// ---- 2. Unknown addresses answer a real 404 ----
for (const path of ["/tracks/does-not-exist-xyz", "/artists/does-not-exist-xyz", "/releases/does-not-exist-xyz", "/playlists/does-not-exist-xyz", "/albums/does-not-exist-xyz", "/does-not-exist-xyz/nope"]) {
  const p = await html(path);
  check(`${path} -> HTTP 404 with the not-found page`, p.status === 404 && /404|introuvable|not found/i.test(p.text), `status ${p.status}`);
}

// ---- 3. Security headers, cache headers, secret key ----
check("security headers still set", tracksPage.headers.get("x-frame-options") === "DENY" && (tracksPage.headers.get("content-security-policy") || "").includes("frame-ancestors 'none'") && tracksPage.headers.get("x-content-type-options") === "nosniff" && !!tracksPage.headers.get("strict-transport-security"));
check("pages are not stored by shared caches (they carry the session-aware layout)", /private|no-store/.test(tracksPage.headers.get("cache-control") || ""), tracksPage.headers.get("cache-control"));
const key = env.LISTENER_KEY;
const leakedIn = [];
for (const [name, body] of [["/tracks", tracksPage.text], ["track", trackPage.text], ["/artists", artistsPage.text]]) if (body.includes(key)) leakedIn.push(name);
const rsc = await fetch(BASE + "/tracks", { headers: { RSC: "1" } }).then((r) => r.text());
if (rsc.includes(key)) leakedIn.push("rsc");
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk(join(REPO, ".next/static"))) if (/\.(js|css|json)$/.test(f) && readFileSync(f, "utf8").includes(key)) leakedIn.push(f);
check("the listener key is in no HTML, RSC payload or browser bundle", leakedIn.length === 0, leakedIn.join(", "));
const anon = await fetch(BASE + "/api/backend/tracks?per_page=3");
const authed = await fetch(BASE + "/api/backend/tracks?per_page=3", { headers: { cookie: "rg_backend_token=fake-token" } });
check("proxy: anonymous read keeps the API's public cache policy", /public/.test(anon.headers.get("cache-control") || ""), anon.headers.get("cache-control"));
check("proxy: a request with a session token is never cached", (authed.headers.get("cache-control") || "") === "private, no-store" || authed.status === 401, `${authed.status} ${authed.headers.get("cache-control")}`);
const sitemap = await html("/sitemap.xml");
check("sitemap lists tracks and artists", sitemap.status === 200 && sitemap.text.includes(`/tracks/${t0.slug}`) && sitemap.text.includes("/artists/"));
const en = await html("/tracks", { headers: { cookie: "rg-lang=en; rg-theme=light" } });
check("saved language/theme are rendered by the server (en, light)", /<html[^>]*lang="en"/.test(en.text) && !/<html[^>]*class="dark"/.test(en.text) && en.text.includes("Play all"));
check("default stays French and dark", /<html[^>]*lang="fr"/.test(tracksPage.text) && /<html[^>]*class="dark"/.test(tracksPage.text) && tracksPage.text.includes("Tout écouter"));

// ---- 4. In the browser: player survives navigation, prefetch rules, no console errors ----
const PORT = 9700 + Math.floor(Math.random() * 200);
const userDir = mkdtempSync(join(tmpdir(), "rg-verify-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${PORT}`, "--autoplay-policy=no-user-gesture-required", "--window-size=1280,900", `--user-data-dir=${userDir}`, "about:blank"], { stdio: "ignore" });
let version;
for (let i = 0; i < 50 && !version; i++) { await sleep(200); version = await fetch(`http://127.0.0.1:${PORT}/json/version`).then((r) => r.json()).catch(() => null); }
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const listeners = new Set();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result ?? m.error); pend.delete(m.id); return; } for (const l of listeners) l(m); };
const send = (method, params = {}, sessionId) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });

async function open({ saveData = false } = {}) {
  const { browserContextId } = await send("Target.createBrowserContext");
  const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (method, params) => send(method, params, sessionId);
  const log = { errors: [], requests: [] };
  const listener = (m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === "Network.requestWillBeSent") log.requests.push({ url: m.params.request.url.replace(BASE, ""), method: m.params.request.method, prefetch: m.params.request.headers["Next-Router-Prefetch"] || m.params.request.headers["next-router-prefetch"] });
    if (m.method === "Runtime.exceptionThrown") log.errors.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300));
    if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning")) log.errors.push(m.params.type + " " + m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300));
  };
  listeners.add(listener);
  await s("Runtime.enable"); await s("Network.enable"); await s("Page.enable");
  if (saveData) await s("Page.addScriptToEvaluateOnNewDocument", { source: `Object.defineProperty(Navigator.prototype, "connection", { get: () => ({ saveData: true, effectiveType: "4g" }) })` });
  await s("Page.addScriptToEvaluateOnNewDocument", { source: `window.__m=[];addEventListener("message",e=>{if(/youtube|spotify/.test(e.origin))window.__m.push(String(typeof e.data==="string"?e.data:JSON.stringify(e.data)).slice(0,200))})` });
  const ev = async (expression) => (await s("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
  const waitFor = async (expression, timeout = 15000) => { const t = Date.now(); while (Date.now() - t < timeout) { if (await ev(expression)) return true; await sleep(100); } return false; };
  const clickLink = async (selector) => {
    const box = await ev(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find((e) => { if (!e.getBoundingClientRect().width) return false; e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, href: el.getAttribute("href") }; })()`);
    if (!box) return null;
    await s("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
    await sleep(200);
    await s("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
    await s("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
    return box.href;
  };
  return { s, ev, waitFor, clickLink, log, goto: (path) => s("Page.navigate", { url: BASE + path }) };
}

// 4a. Player keeps playing across client-side navigations.
{
  const p = await open();
  await p.goto("/tracks");
  await p.waitFor(`document.querySelectorAll("main ol li button").length > 0`);
  await sleep(2500);
  await p.ev(`window.__sameDocument = true`);
  const label = await p.ev(`(() => { const b = document.querySelector("main ol li button"); b.click(); return b.getAttribute("aria-label"); })()`);
  const hasEmbed = await p.waitFor(`!!document.querySelector("iframe[src*='spotify'], iframe[src*='youtube']") || (document.querySelector("audio")?.currentSrc || "") !== ""`, 20000);
  await sleep(6000);
  await p.ev(`(() => { const f = document.querySelector("iframe[src*='spotify'], iframe[src*='youtube']"); if (f) f.__keep = true; window.__msgBefore = window.__m.length; })()`);
  const state = () => p.ev(`JSON.stringify({ path: location.pathname, sameDocument: window.__sameDocument === true, iframeKept: !!document.querySelector("iframe[src*='spotify'], iframe[src*='youtube']")?.__keep, pauseButton: [...document.querySelectorAll("button[aria-label]")].some((b) => /^(pause|mettre en pause)/i.test(b.getAttribute("aria-label"))), msgs: window.__m.length, audio: (() => { const a = document.querySelector("audio"); return a ? { paused: a.paused, t: a.currentTime } : null; })() })`).then(JSON.parse);
  const before = await state();
  console.log("      play clicked:", label, "| embed:", hasEmbed, "| state:", JSON.stringify(before), "| last embed msgs:", JSON.stringify(await p.ev(`window.__m.slice(-2)`)));
  const playing = before.pauseButton || before.msgs > 0 || (before.audio && !before.audio.paused);
  check("a track starts in the global player", hasEmbed && playing);
  const hops = [[`a[href="/artists"]`, "/artists", `main a[href^="/artists/"] img`], [`main a[href^="/artists/"]:not([href="/artists/recommend"])`, "/artists/", `main h1`], [`a[href="/tracks"]`, "/tracks", `main ol li button`]];
  let allOk = true;
  for (const [sel, prefix, content] of hops) {
    const href = await p.clickLink(sel);
    const arrived = await p.waitFor(`location.pathname.startsWith(${JSON.stringify(prefix)}) && !!document.querySelector(${JSON.stringify(content)})`);
    await sleep(2500);
    const st = await state();
    const ok = arrived && st.sameDocument && (!before.iframeKept || st.iframeKept) && (st.msgs > before.msgs || st.pauseButton || (st.audio && !st.audio.paused));
    console.log(`      -> ${href}: arrived=${arrived} ${JSON.stringify(st)}`);
    allOk &&= ok;
  }
  await p.ev(`history.back()`); await sleep(1500);
  const afterBack = await state();
  allOk &&= afterBack.sameDocument && (!before.iframeKept || afterBack.iframeKept);
  check("the player keeps playing through 3 navigations and a back (same document, same embed iframe, state messages keep coming)", allOk, JSON.stringify(afterBack));
  check("no console error or warning while playing and navigating", p.log.errors.length === 0, p.log.errors.slice(0, 4).join(" | "));
}

// 4b. What gets prefetched: only public catalogue GETs; nothing when Save-Data is on.
{
  const p = await open();
  await p.goto("/");
  await p.waitFor(`document.readyState === "complete"`); await sleep(5000);
  const pre = p.log.requests.filter((r) => r.url.includes("_rsc="));
  const bad = pre.filter((r) => r.method !== "GET" || !/^\/(tracks|artists|playlists|releases|albums|articles|about|search)?(\/[^/?]+)?\?/.test(r.url) || /\/(new|recommend)\?/.test(r.url));
  check("idle warm-up fetches public catalogue pages only (GET)", pre.length > 0 && bad.length === 0, `${pre.length} prefetches; ${bad.map((r) => r.url).join(", ")}`);
  console.log("      warmed:", [...new Set(pre.map((r) => r.url.split("?")[0]))].join(" "));
  check("no /api/ call is made by prefetching", !p.log.requests.some((r) => r.url.startsWith("/api/") && !/\/api\/backend\/player\/bootstrap/.test(r.url)), p.log.requests.filter((r) => r.url.startsWith("/api/")).map((r) => r.url).join(", "));
  check("home page: no console error or hydration warning", p.log.errors.length === 0, p.log.errors.slice(0, 3).join(" | "));

  const q = await open({ saveData: true });
  await q.goto("/");
  await q.waitFor(`document.readyState === "complete"`); await sleep(5000);
  await q.clickLink(`a[href="/artists"]`);
  await q.waitFor(`location.pathname === "/artists"`);
  const full = q.log.requests.filter((r) => r.url.includes("_rsc=") && r.prefetch);
  console.log("      save-data rsc requests:", q.log.requests.filter((r) => r.url.includes("_rsc=")).map((r) => r.url.split("?")[0] + (r.prefetch ? "(prefetch)" : "")).join(" "));
  // /releases is only ever fetched ahead by our warm-up (no link to it on the home page): it must be absent here.
  check("Save-Data: our warm-up and hover prefetch stay off (only Next's own small link prefetches remain), the click still navigates", await q.ev(`location.pathname`) === "/artists" && !full.some((r) => /^\/releases\?/.test(r.url)) && pre.some((r) => /^\/releases\?/.test(r.url)));
}

// 4c. Pages render the same after hydration (no error) in English + light.
{
  const p = await open();
  await p.s("Network.setCookie", { name: "rg-lang", value: "en", url: BASE });
  await p.goto("/artists");
  await p.ev(`localStorage.setItem("rg-lang", "en")`);
  await p.goto(`/tracks/${t0.slug}`);
  await p.waitFor(`!!document.querySelector("main h1")`); await sleep(2500);
  check("English visitor: track page hydrates without error", p.log.errors.length === 0 && (await p.ev(`document.documentElement.lang`)) === "en", p.log.errors.slice(0, 3).join(" | "));
}

// 4d. Hydration keeps the server's DOM (no re-render) for a visitor west of UTC, where dates could differ from the server's.
{
  const p = await open();
  await p.s("Emulation.setTimezoneOverride", { timezoneId: "America/Los_Angeles" });
  await p.s("Page.addScriptToEvaluateOnNewDocument", { source: `document.addEventListener("readystatechange", () => { if (document.readyState === "interactive") window.__ssr = [...document.querySelectorAll("main *")]; })` });
  const lost = [];
  const release = (await api("/releases?per_page=1")).data[0]?.slug;
  for (const path of ["/", "/tracks", "/artists", `/tracks/${t0.slug}`, `/artists/${artistSlug}`, "/releases", `/releases/${release}`, "/playlists", "/albums"]) {
    await p.goto(path); await sleep(3000);
    const r = JSON.parse(await p.ev(`JSON.stringify({ n: window.__ssr?.length ?? 0, kept: (window.__ssr ?? []).filter((x) => x.isConnected).length })`));
    if (!r.n || r.kept !== r.n) lost.push(`${path} ${r.kept}/${r.n}`);
  }
  check("hydration keeps every server-rendered node on 9 pages (Los Angeles time zone), no console error", lost.length === 0 && p.log.errors.length === 0, [...lost, ...p.log.errors.slice(0, 2)].join(" | "));
}

ws.close(); chrome.kill(); await sleep(500); try { rmSync(userDir, { recursive: true, force: true }); } catch {}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
