import { chromium } from "playwright";
const BASE = process.argv[2] ?? "http://localhost:3100";
const pages = ["/", "/research", "/research/toxicology", "/services", "/downloads", "/about", "/facilities", "/contact"];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
for (const p of pages) {
  await page.goto(BASE + p, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  const out = await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const H = document.documentElement.scrollHeight;
    const hits = { text: new Set(), img: new Set() };
    // fast fling: big jumps every 40ms, sample after each
    for (let y = 0; y < H; y += window.innerHeight * 1.6) {
      window.scrollTo(0, y);
      await wait(40);
      for (const el of document.querySelectorAll("[data-reveal], .page-enter")) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const o = parseFloat(getComputedStyle(el).opacity);
        if (o < 0.9) hits.text.add(`${el.tagName} op=${o.toFixed(2)} armed=${el.hasAttribute("data-armed")} "${el.textContent.trim().slice(0, 30)}"`);
      }
      for (const img of document.images) {
        const r = img.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight || r.width < 50) continue;
        if (!img.complete || img.naturalWidth === 0) hits.img.add(img.currentSrc.split("url=")[1]?.slice(0, 50) ?? img.src.slice(-40));
      }
    }
    return { text: [...hits.text].slice(0, 8), textN: hits.text.size, img: [...hits.img].slice(0, 6), imgN: hits.img.size };
  });
  console.log(p, JSON.stringify(out));
}
await browser.close();
