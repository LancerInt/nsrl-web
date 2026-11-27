import { chromium } from "playwright";
const B = "http://localhost:3100";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.goto(B + "/research", { waitUntil: "networkidle" });
const input = p.getByLabel("Search divisions, methods and guidelines");
await input.fill("earthworm");
await p.waitForTimeout(300);
console.log("URL after typing:", p.url());
console.log("status:", await p.locator("[aria-live=polite] .label-mono").first().textContent());
const firstMatch = p.locator("[aria-live=polite] ul ul a").first();
console.log("first matched item:", (await firstMatch.innerText()).replace(/\n/g, " | "), "->", await firstMatch.getAttribute("href"));
console.log("clear buttons:", await p.getByRole("button", { name: "Clear search" }).count());
await p.screenshot({ path: ".claude/shots/upgrade/after/after-research-search.png" });
await p.evaluate(() => window.scrollTo(0, 420));
await p.waitForTimeout(200);
const yBefore = await p.evaluate(() => scrollY);
await firstMatch.click();
await p.waitForURL(/research\/.+#/);
await p.waitForTimeout(700);
const target = await p.evaluate(() => { const t = document.getElementById(location.hash.slice(1)); const r = t?.getBoundingClientRect(); return { hash: location.hash, top: Math.round(r?.top ?? -1), targetStyle: t ? getComputedStyle(t).boxShadow.slice(0, 40) : null, open: t?.querySelector("[aria-expanded]")?.getAttribute("aria-expanded") ?? "n/a (ruled)" }; });
console.log("landed:", JSON.stringify(target));
await p.screenshot({ path: ".claude/shots/upgrade/after/after-search-landing.png" });
await p.goBack();
await p.waitForTimeout(900);
console.log("after Back: url", p.url(), "| query:", await input.inputValue(), "| scrollY", await p.evaluate(() => scrollY), "(was", yBefore + ")");
// Escape clears, single control, focus stays
await input.focus(); await p.keyboard.press("Escape"); await p.waitForTimeout(150);
console.log("after Escape: value=", JSON.stringify(await input.inputValue()), "url", p.url());
// webkit cancel button hidden?
console.log("native cancel appearance:", await input.evaluate((el) => getComputedStyle(el, "::-webkit-search-cancel-button").appearance));
// guideline query
await input.fill("OECD 203"); await p.waitForTimeout(300);
console.log("OECD 203:", (await p.locator("[aria-live=polite] ul ul a").first().innerText()).replace(/\n/g, " | "), "->", await p.locator("[aria-live=polite] ul ul a").first().getAttribute("href"));
// test a disclosure-mode division
await input.fill("endotoxin"); await p.waitForTimeout(300);
const m = p.locator("[aria-live=polite] ul ul a").first();
console.log("endotoxin:", await m.getAttribute("href"));
await m.click(); await p.waitForURL(/#/); await p.waitForTimeout(700);
console.log("landed open?", await p.evaluate(() => document.getElementById(location.hash.slice(1))?.querySelector("[aria-expanded]")?.getAttribute("aria-expanded")));
await b.close();
