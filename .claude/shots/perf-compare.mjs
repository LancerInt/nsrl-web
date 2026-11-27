// Interleaved A/B: baseline (3200) vs upgraded (3100), 5 runs per page,
// cold cache, 4x CPU throttle, Fast-4G-ish network. Reports medians.
import { chromium } from "playwright";
const targets = { before: "http://localhost:3200", after: "http://localhost:3100" };
const pages = ["/", "/research", "/research/toxicology", "/services", "/downloads", "/contact"];
const RUNS = 5;
const b = await chromium.launch();
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const out = {};
for (const path of pages) {
  const acc = { before: [], after: [] };
  for (let r = 0; r < RUNS; r++) for (const [k, base] of Object.entries(targets)) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await p.addInitScript(() => {
      window.__m = { lcp: 0, cls: 0, tbt: 0 };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.tbt += Math.max(0, e.duration - 50); }).observe({ type: "longtask", buffered: true });
    });
    await p.goto(base + path, { waitUntil: "networkidle" });
    await p.waitForTimeout(1000);
    const m = await p.evaluate(() => {
      const res = performance.getEntriesByType("resource");
      const nav = performance.getEntriesByType("navigation")[0];
      return { lcp: window.__m.lcp, cls: window.__m.cls, tbt: window.__m.tbt,
        js: res.filter((x) => x.name.endsWith(".js")).reduce((s, x) => s + x.encodedBodySize, 0) / 1024,
        total: (res.reduce((s, x) => s + x.encodedBodySize, 0) + (nav?.encodedBodySize ?? 0)) / 1024,
        dcl: nav.domContentLoadedEventEnd };
    });
    acc[k].push(m);
    await ctx.close();
  }
  out[path] = Object.fromEntries(Object.entries(acc).map(([k, runs]) => [k, {
    lcpMs: Math.round(med(runs.map((x) => x.lcp))), tbtMs: Math.round(med(runs.map((x) => x.tbt))),
    cls: +med(runs.map((x) => x.cls)).toFixed(3), jsKB: Math.round(med(runs.map((x) => x.js))),
    totalKB: Math.round(med(runs.map((x) => x.total))), dclMs: Math.round(med(runs.map((x) => x.dcl))) }]));
  const o = out[path];
  console.log(path.padEnd(22), "LCP", o.before.lcpMs, "→", o.after.lcpMs, "| TBT", o.before.tbtMs, "→", o.after.tbtMs, "| CLS", o.before.cls, "→", o.after.cls, "| JS KB", o.before.jsKB, "→", o.after.jsKB, "| total KB", o.before.totalKB, "→", o.after.totalKB);
}
await b.close();
(await import("node:fs")).writeFileSync(".claude/shots/upgrade/perf-compare.json", JSON.stringify(out, null, 2));
