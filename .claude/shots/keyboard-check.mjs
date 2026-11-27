import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const path of ["/", "/research", "/contact", "/downloads"]) {
  await p.goto("http://localhost:3100" + path, { waitUntil: "networkidle" });
  const stops = []; let noRing = 0;
  for (let i = 0; i < 40; i++) {
    await p.keyboard.press("Tab");
    const info = await p.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      return { t: (el.getAttribute("aria-label") || el.textContent || el.getAttribute("name") || el.tagName).trim().replace(/\s+/g, " ").slice(0, 28), ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0, visible: r.width > 0 && r.height > 0 };
    });
    if (!info) continue;
    if (!info.ring || !info.visible) noRing++;
    stops.push(info.t + (info.ring ? "" : " [NO RING]"));
  }
  console.log(path, "| stops without visible ring:", noRing, "\n  ", stops.slice(0, 22).join(" → "));
}
await b.close();
