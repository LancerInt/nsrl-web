import { chromium } from "playwright";
const BASE = process.argv[2] ?? "http://localhost:3100";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
// 1. opacity of the page wrapper right after a client-side navigation
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.click('a[href="/research"] >> nth=0').catch(()=>{});
await page.goto(BASE + "/", { waitUntil: "networkidle" });
const samples = await page.evaluate(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const a = document.querySelector('main a[href="/research"]');
  a.click();
  const out = [];
  for (let t = 0; t < 8; t++) {
    await wait(60);
    const w = document.querySelector(".page-enter");
    out.push(`${t * 60}ms ${location.pathname} op=${w ? (+getComputedStyle(w).opacity).toFixed(2) : "?"}`);
  }
  return out;
});
console.log("client nav:", samples.join(" | "));
// 2. Back restores scroll position?
await page.goto(BASE + "/research", { waitUntil: "networkidle" });
await page.evaluate(() => window.scrollTo(0, 2200));
await page.waitForTimeout(300);
await page.evaluate(() => document.querySelector('a[href^="/research/"]:not([href="/research"])')?.scrollIntoView());
const y0 = await page.evaluate(() => scrollY);
await page.evaluate(() => document.querySelectorAll('main a[href^="/research/"]')[3].click());
await page.waitForURL(/research\/.+/);
await page.waitForTimeout(600);
await page.goBack();
await page.waitForTimeout(800);
console.log("scroll before:", y0, "after Back:", await page.evaluate(() => scrollY));
await browser.close();
