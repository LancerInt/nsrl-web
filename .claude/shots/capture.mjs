// Usage: node capture.mjs <label> <outDir> [baseUrl]
// Screenshots each page at desktop / tablet / mobile, audits for content
// left hidden while scrolling, and records basic performance numbers.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const [, , label = "before", outDir = "shots", BASE = "http://localhost:3100"] = process.argv;
fs.mkdirSync(outDir, { recursive: true });

const pages = [
  ["home", "/"],
  ["research", "/research"],
  ["division", "/research/toxicology"],
  ["services", "/services"],
  ["sector", "/services/agrochemical"],
  ["downloads", "/downloads"],
  ["contact", "/contact"],
  ["about", "/about"],
  ["facilities", "/facilities"],
  ["products", "/products"],
];

const viewports = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 820, height: 1180 },
  mobile: { width: 390, height: 844 },
};

const browser = await chromium.launch();
const report = { label, pages: {} };

for (const [vpName, viewport] of Object.entries(viewports)) {
  const ctx = await browser.newContext({
    viewport,
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
    hasTouch: vpName !== "desktop",
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  for (const [name, p] of pages) {
    await page.goto(BASE + p, { waitUntil: "networkidle" });
    // Scroll through once so lazy images load before the full-page shot.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    await page.screenshot({ path: path.join(outDir, `${label}-${name}-${vpName}.png`), fullPage: vpName !== "tablet" });
    (report.pages[name] ??= {})[vpName] = { horizontalOverflowPx: overflow };
  }
  if (errors.length) report[`errors-${vpName}`] = [...new Set(errors)];
  await ctx.close();
}

/* Scroll audit, with motion ON: jump through each page and, 120ms after
   each jump, count elements inside the viewport that are still transparent. */
{
  const ctx = await browser.newContext({ viewport: viewports.desktop });
  const page = await ctx.newPage();
  for (const [name, p] of pages) {
    await page.goto(BASE + p, { waitUntil: "networkidle" });
    const result = await page.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const hits = [];
      const step = window.innerHeight * 0.9;
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await wait(120);
        for (const el of document.querySelectorAll("body *")) {
          const r = el.getBoundingClientRect();
          if (r.height < 8 || r.bottom < 0 || r.top > window.innerHeight) continue;
          const o = parseFloat(getComputedStyle(el).opacity);
          if (o < 0.5 && el.textContent.trim().length > 20 && !el.closest("[aria-hidden=true]"))
            hits.push(`${Math.round(y)}: <${el.tagName.toLowerCase()}> opacity ${o.toFixed(2)} "${el.textContent.trim().slice(0, 40)}"`);
        }
      }
      return [...new Set(hits)];
    });
    report.pages[name].hiddenWhileScrolling = result.length;
    if (result.length) report.pages[name].hiddenSamples = result.slice(0, 6);
  }
  await ctx.close();
}

/* Performance, motion on, mobile-ish CPU throttle. */
{
  const ctx = await browser.newContext({ viewport: viewports.desktop });
  for (const [name, p] of pages) {
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      window.__perf = { lcp: 0, cls: 0, longTasks: 0 };
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.__perf.lcp = e.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (!e.hadRecentInput) window.__perf.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) window.__perf.longTasks += Math.max(0, e.duration - 50);
      }).observe({ type: "longtask", buffered: true });
    });
    await page.goto(BASE + p, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const perf = await page.evaluate(() => {
      const res = performance.getEntriesByType("resource");
      const js = res.filter((r) => r.initiatorType === "script" || r.name.endsWith(".js"));
      const nav = performance.getEntriesByType("navigation")[0];
      return {
        lcpMs: Math.round(window.__perf.lcp),
        cls: +window.__perf.cls.toFixed(4),
        tbtMs: Math.round(window.__perf.longTasks),
        jsKB: Math.round(js.reduce((s, r) => s + (r.encodedBodySize || 0), 0) / 1024),
        totalKB: Math.round(
          (res.reduce((s, r) => s + (r.encodedBodySize || 0), 0) + (nav?.encodedBodySize || 0)) / 1024,
        ),
        requests: res.length + 1,
      };
    });
    report.pages[name].perf = perf;
    await page.close();
  }
  await ctx.close();
}

await browser.close();
fs.writeFileSync(path.join(outDir, `${label}-report.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 1));
