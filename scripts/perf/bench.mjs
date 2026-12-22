// Speed bench for the Rap Gospel landing. Node 24 + headless Chrome over CDP.
// Usage: BASE=http://localhost:3111 OUT=/tmp/perf node scripts/perf/bench.mjs <label> [runs=5] [profile=none|fast4g]
// Prints medians and writes the raw runs to $OUT/<label>-<profile>.json (default: the current folder).
// TRACK and ARTIST pick the detail pages; ONLY=tracks,home->tracks limits the scenarios; WITH_SW=1 keeps the service worker.
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = process.env.OUT || process.cwd();
const [label = "run", runsArg = "5", profile = "none"] = process.argv.slice(2);
const RUNS = Number(runsArg);
const BASE = process.env.BASE || "http://localhost:3111";
const TRACK = process.env.TRACK || "happier-lynn";
const ARTIST = process.env.ARTIST || "lynn";
const PORT = 9400 + Math.floor(Math.random() * 300);
// Chrome DevTools "Fast 4G" preset.
const FAST4G = { offline: false, latency: 165, downloadThroughput: (9e6 / 8) * 0.9, uploadThroughput: (1.5e6 / 8) * 0.9 };

// "Real content visible" per page: a selector that only matches once data is on screen.
const CONTENT = {
  home: `.now, a[href^="/tracks/"]`,
  tracks: `main ol li button`,
  artists: `main a[href^="/artists/"]:not([href="/artists/recommend"]) img`,
  track: `main h1`,
  artist: `main h1`,
};
const PAGES = [
  ["home", "/"],
  ["tracks", "/tracks"],
  ["artists", "/artists"],
  ["track", `/tracks/${TRACK}`],
  ["artist", `/artists/${ARTIST}`],
];
// [name, start path, start content, link selector, destination path prefix, destination content]
const NAVS = [
  ["home->tracks", "/", "home", `a[href="/tracks"]`, "/tracks", "tracks"],
  ["home->track", "/", "home", `a[href^="/tracks/"]`, "/tracks/", "track"],
  ["artists->artist", "/artists", "artists", `main a[href="/artists/${ARTIST}"]`, "/artists/", "artist"],
  ["tracks->artists", "/tracks", "tracks", `a[href="/artists"]`, "/artists", "artists"],
];

const userDir = mkdtempSync(join(tmpdir(), "rg-bench-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${PORT}`, "--autoplay-policy=no-user-gesture-required", "--window-size=1280,900", `--user-data-dir=${userDir}`, "about:blank"], { stdio: "ignore" });
let version;
for (let i = 0; i < 50 && !version; i++) {
  await sleep(200);
  version = await fetch(`http://127.0.0.1:${PORT}/json/version`).then((r) => r.json()).catch(() => null);
}
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pend = new Map();
const listeners = new Set();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result ?? m.error); pend.delete(m.id); return; }
  for (const l of listeners) l(m);
};
// A call Chrome never answers (machine went to sleep, tab crashed) gives up after 30 s instead of hanging the run.
const send = (method, params = {}, sessionId) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); setTimeout(() => { if (pend.delete(i)) r({}); }, 30000); });
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// Runs before any page script: records paints, LCP, and when the content selector first shows.
const PROBE = (selector) => `(() => {
  const m = (window.__rg = { fcp: null, lcp: null, content: null, lcpEl: null });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "first-contentful-paint") m.fcp = e.startTime; }).observe({ type: "paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { m.lcp = e.startTime; m.lcpEl = (e.element?.tagName || "") + " " + (e.url || "").slice(-60); } }).observe({ type: "largest-contentful-paint", buffered: true });
  window.__rgVisible = (sel) => !document.querySelector(".rg-loader") && [...document.querySelectorAll(sel)].some((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; });
  const tick = () => { if (m.content === null && window.__rgVisible(${JSON.stringify(selector)})) { m.content = performance.now(); return; } requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})()`;

async function openPage(selector) {
  const { browserContextId } = await send("Target.createBrowserContext");
  const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (method, params) => send(method, params, sessionId);
  const net = { requests: 0, bytes: 0, jsBytes: 0, rscBytes: 0, rscCount: 0, rsc: new Map(), types: new Map(), errors: [], urls: [] };
  const listener = (m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === "Network.requestWillBeSent") { net.requests++; net.types.set(m.params.requestId, m.params.type); net.urls.push(m.params.request.url); if (m.params.request.url.includes("_rsc=")) { net.rscCount++; net.rsc.set(m.params.requestId, m.params.request.url.replace(BASE, "").split("?")[0]); } }
    if (m.method === "Network.requestServedFromCache") net.requests--; // memory-cache hit, not a network request
    if (m.method === "Network.loadingFinished") { net.bytes += m.params.encodedDataLength; if (net.types.get(m.params.requestId) === "Script") net.jsBytes += m.params.encodedDataLength; if (net.rsc.has(m.params.requestId)) { net.rscBytes += m.params.encodedDataLength; if (process.env.DEBUG) console.log("  rsc", net.rsc.get(m.params.requestId), Math.round(m.params.encodedDataLength)); } }
    if (m.method === "Runtime.exceptionThrown") net.errors.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300));
    if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning")) net.errors.push(m.params.type + " " + m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300));
  };
  listeners.add(listener);
  await s("Runtime.enable"); await s("Network.enable"); await s("Page.enable");
  await s("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  // The site's service worker would answer outside the throttled connection: keep it out so every request pays the same network.
  if (!process.env.WITH_SW) await s("Network.setBypassServiceWorker", { bypass: true });
  if (profile === "fast4g") await s("Network.emulateNetworkConditions", FAST4G);
  await s("Page.addScriptToEvaluateOnNewDocument", { source: PROBE(selector) });
  const ev = async (expression) => (await s("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
  const waitFor = async (expression, timeout = 30000) => { const t0 = Date.now(); while (Date.now() - t0 < timeout) { if (await ev(expression)) return true; await sleep(50); } return false; };
  const close = async () => { listeners.delete(listener); await send("Target.closeTarget", { targetId }); await send("Target.disposeBrowserContext", { browserContextId }); };
  return { s, ev, waitFor, net, close };
}

async function coldLoad(name, path) {
  const p = await openPage(CONTENT[name]);
  await p.s("Page.navigate", { url: BASE + path });
  const ok = await p.waitFor(`window.__rg && window.__rg.content !== null`);
  // "First load" = everything the page itself asks for, up to 0.8 s after the load event (the idle warm-up starts later).
  await p.waitFor(`document.readyState === "complete"`);
  await sleep(800);
  const atContent = { requests: p.net.requests, jsBytes: p.net.jsBytes, bytes: p.net.bytes };
  if (process.env.URLS) console.log(p.net.urls.map((u) => u.replace(BASE, "").replace(/_rsc=.*/, "_rsc").slice(0, 100)).join("\n"));
  await sleep(profile === "fast4g" ? 6000 : 3500); // settle: late LCP candidates, idle prefetches
  const r = await p.ev(`(() => { const n = performance.getEntriesByType("navigation")[0]; return { ttfb: n.responseStart, fcp: __rg.fcp, lcp: __rg.lcp, content: __rg.content, lcpEl: __rg.lcpEl, status: n.responseStatus }; })()`);
  const out = { ...r, ok, jsKB: atContent.jsBytes / 1024, requests: atContent.requests, totalKB: atContent.bytes / 1024, settledRequests: p.net.requests, settledKB: p.net.bytes / 1024, settledJsKB: p.net.jsBytes / 1024, prefetches: p.net.rscCount, prefetchKB: p.net.rscBytes / 1024, errors: p.net.errors };
  await p.close();
  return out;
}

async function navigation([name, start, startContent, linkSel, destPrefix, destContent]) {
  const p = await openPage(CONTENT[startContent]);
  await p.s("Page.navigate", { url: BASE + start });
  await p.waitFor(`window.__rg && window.__rg.content !== null`);
  await sleep(profile === "fast4g" ? 5000 : 3000); // the visitor looks at the page before clicking
  const box = await p.ev(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(linkSel)})].find((e) => { if (!e.getBoundingClientRect().width) return false; e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, href: el.getAttribute("href") }; })()`);
  if (process.env.DEBUG) console.log(name, 'box', JSON.stringify(box), await p.ev(`location.href + ' ' + document.elementFromPoint(${box?.x}, ${box?.y})?.outerHTML.slice(0, 200)`));
  if (!box) { await p.close(); return { error: "link not found " + linkSel }; }
  // Arms a timer that starts on the click and stops when the destination content is on screen.
  await p.ev(`(() => { window.__nav = { t0: null, t1: null }; addEventListener("click", () => { __nav.t0 = performance.now(); const tick = () => { if (location.pathname.startsWith(${JSON.stringify(destPrefix)}) && location.pathname !== ${JSON.stringify(start)} && __rgVisible(${JSON.stringify(CONTENT[destContent])})) { __nav.t1 = performance.now(); return; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }, { capture: true, once: true }); })()`);
  const before = p.net.requests;
  await p.s("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x - 40, y: box.y - 30 });
  await p.s("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
  await sleep(150); // hover-to-click delay of a quick visitor
  await p.s("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", clickCount: 1 });
  await p.s("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", clickCount: 1 });
  const ok = await p.waitFor(`window.__nav && __nav.t1 !== null`, 20000);
  const forward = await p.ev(`__nav.t1 - __nav.t0`);
  const softNav = await p.ev(`!!window.__nav`); // still the same document: no hard navigation
  await sleep(800);
  // Back: time until the start page content is visible again.
  await p.ev(`(() => { window.__back = { t0: performance.now(), t1: null }; const tick = () => { if (location.pathname === ${JSON.stringify(start)} && __rgVisible(${JSON.stringify(CONTENT[startContent])})) { __back.t1 = performance.now(); return; } requestAnimationFrame(tick); }; history.back(); requestAnimationFrame(tick); })()`);
  const okBack = await p.waitFor(`window.__back && __back.t1 !== null`, 20000);
  const back = await p.ev(`__back.t1 - __back.t0`);
  if (process.env.DEBUG) console.log(name, await p.ev(`JSON.stringify({nav: window.__nav, back: window.__back, path: location.pathname, loader: !!document.querySelector(".rg-loader"), h1: document.querySelector("h1")?.innerText})`), p.net.urls.slice(before).map((u) => u.replace(BASE, "").slice(0, 110)));
  const out = { href: box.href, ok: ok && okBack, softNav, forward, back, requestsDuringNav: p.net.requests - before, errors: p.net.errors };
  await p.close();
  return out;
}

const median = (xs) => { const a = xs.filter((x) => typeof x === "number" && !Number.isNaN(x)).sort((x, y) => x - y); if (!a.length) return null; const h = Math.floor(a.length / 2); return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2; };
const raw = { label, profile, base: BASE, runs: RUNS, date: new Date().toISOString(), cold: {}, nav: {} };
// One throwaway request per page so the server's own caches are warm for every run alike.
for (const [, path] of PAGES) await fetch(BASE + path).then((r) => r.text()).catch(() => null);

const ONLY = process.env.ONLY;
for (const [name, path] of PAGES) {
  if (ONLY && !ONLY.split(",").includes(name)) continue;
  raw.cold[name] = [];
  for (let i = 0; i < RUNS; i++) raw.cold[name].push(await coldLoad(name, path));
}
for (const nav of NAVS) {
  if (ONLY && !ONLY.split(",").includes(nav[0])) continue;
  raw.nav[nav[0]] = [];
  for (let i = 0; i < RUNS; i++) raw.nav[nav[0]].push(await navigation(nav));
}

const r0 = (x) => (x === null ? "-" : Math.round(x));
const summary = { cold: {}, nav: {} };
console.log(`\n== ${label} / ${profile} / ${RUNS} runs (medians, ms) ==`);
console.log("page   status  ttfb   fcp   lcp content | first load: jsKB req totalKB | after idle: jsKB req totalKB | _rsc fetches: n KB");
for (const [name] of PAGES) {
  if (!raw.cold[name]) continue;
  const rs = raw.cold[name];
  const m = (k) => median(rs.map((r) => r[k]));
  summary.cold[name] = { status: rs[0].status, ttfb: m("ttfb"), fcp: m("fcp"), lcp: m("lcp"), content: m("content"), jsKB: m("jsKB"), requests: m("requests"), totalKB: m("totalKB"), settledRequests: m("settledRequests"), settledKB: m("settledKB"), settledJsKB: m("settledJsKB"), prefetches: m("prefetches"), prefetchKB: m("prefetchKB"), lcpEl: rs[0].lcpEl };
  const s = summary.cold[name];
  const c = (v, w) => String(r0(v)).padStart(w);
  console.log(`${name.padEnd(9)} ${s.status} ${c(s.ttfb, 5)} ${c(s.fcp, 5)} ${c(s.lcp, 5)} ${c(s.content, 7)} | ${c(s.jsKB, 5)} ${c(s.requests, 4)} ${c(s.totalKB, 6)} | ${c(s.settledJsKB, 5)} ${c(s.settledRequests, 4)} ${c(s.settledKB, 6)} | ${c(s.prefetches, 3)} ${c(s.prefetchKB, 4)}   LCP=${s.lcpEl}`);
}
console.log("\nnavigation         click->content   back->content  soft  requests");
for (const [name] of NAVS) {
  if (!raw.nav[name]) continue;
  const rs = raw.nav[name];
  summary.nav[name] = { forward: median(rs.map((r) => r.forward)), back: median(rs.map((r) => r.back)), soft: rs.every((r) => r.softNav), ok: rs.every((r) => r.ok), requests: median(rs.map((r) => r.requestsDuringNav)), href: rs[0].href };
  const s = summary.nav[name];
  console.log(`${name.padEnd(18)} ${String(r0(s.forward)).padStart(8)} ${String(r0(s.back)).padStart(15)}   ${s.soft && s.ok ? "yes" : "NO"}  ${r0(s.requests)}  (${s.href})`);
}
const errors = [...new Set([...Object.values(raw.cold), ...Object.values(raw.nav)].flat().flatMap((r) => r.errors || []))];
console.log("\nconsole errors/warnings:", errors.length ? errors : "none");
raw.summary = summary;
writeFileSync(join(here, `${label}-${profile}.json`), JSON.stringify(raw, null, 1));
ws.close(); chrome.kill(); await sleep(500); try { rmSync(userDir, { recursive: true, force: true }); } catch {}
process.exit(0);
