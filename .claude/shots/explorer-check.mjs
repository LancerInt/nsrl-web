import { chromium } from "playwright";
const b = await chromium.launch();
for (const [name, vp] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: name === "mobile", reducedMotion: "reduce" });
  const p = await ctx.newPage();
  await p.goto("http://localhost:3100/", { waitUntil: "networkidle" });
  const first = p.getByRole("tab").first();
  await first.focus();
  await p.keyboard.press("ArrowRight");
  await p.keyboard.press("ArrowRight");
  const sel = await p.evaluate(() => [document.activeElement?.textContent, document.querySelector('[role=tab][aria-selected=true]')?.textContent, [...document.querySelectorAll('[role=tabpanel]')].filter(x=>!x.hidden).map(x=>x.querySelector('h3').textContent)]);
  console.log(name, "after 2x ArrowRight:", JSON.stringify(sel));
  await p.keyboard.press("End");
  console.log(name, "End ->", await p.evaluate(() => document.querySelector('[role=tab][aria-selected=true]')?.textContent));
  await p.keyboard.press("Home");
  if (name === "mobile") await p.getByRole("tab", { name: "Microbiology" }).tap();
  else await p.keyboard.press("ArrowRight");
  const sec = p.locator("section[aria-labelledby=capability]");
  await sec.screenshot({ path: `.claude/shots/upgrade/after/after-explorer-${name}.png` });
  await ctx.close();
}
await b.close();
