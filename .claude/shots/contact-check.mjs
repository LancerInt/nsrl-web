import { chromium } from "playwright";
const B = "http://localhost:3100";
const mode = process.argv[2] ?? "draft";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const p = await ctx.newPage();
p.on("pageerror", (e) => console.log("PAGEERROR", e));

// 1. Context from a division page link
await p.goto(B + "/research/microbiology", { waitUntil: "networkidle" });
const cta = p.getByRole("link", { name: /Discuss a microbiology study/i });
console.log("division CTA href:", await cta.getAttribute("href"));
await cta.click();
await p.waitForURL(/contact/); await p.waitForTimeout(600);
const v = async (n) => p.locator(`[name=${n}]`).inputValue();
console.log("prefilled division:", await v("division"), "| sector:", JSON.stringify(await v("sector")), "| method:", JSON.stringify(await v("method")));
console.log("carried note:", await p.locator("text=Carried over").first().textContent().catch(() => "none"));

// 2. Capability-group link carries method
await p.goto(B + "/research/microbiology", { waitUntil: "networkidle" });
const g = p.getByRole("link", { name: /^Discuss endotoxin/i }).first();
const gh = await g.getAttribute("href").catch(() => null); console.log("group discuss href:", gh);
// 3. Home form GET carries sector+division
await p.goto(B + "/", { waitUntil: "networkidle" });
await p.locator("label:has-text('Agrochemical') input[name=sector]").check();
await p.locator("label:has-text('Entomology') input[name=division]").check();
await p.getByRole("button", { name: "Continue to the enquiry form" }).click();
await p.waitForURL(/contact/); await p.waitForTimeout(600);
console.log("home->contact url:", p.url().replace(B, ""), "| division:", await v("division"), "| sector:", await v("sector"));

// 4. Tampered context is dropped
await p.goto(B + "/contact?division=evil<script>&sector=agrochemical&method=" + "x".repeat(300), { waitUntil: "networkidle" }); await p.waitForTimeout(400);
console.log("tampered: division", JSON.stringify(await v("division")), "sector", await v("sector"), "method len", (await v("method")).length);

// 5. Validation
await p.goto(B + "/contact?division=toxicology#enquiry", { waitUntil: "networkidle" }); await p.waitForTimeout(400);
const submit = p.locator("form button[type=submit]");
console.log("submit label:", await submit.innerText(), "| mode notice:", await p.locator("text=Online submission is not connected yet").count());
await submit.click(); await p.waitForTimeout(200);
console.log("validation status:", await p.locator("[role=status]").innerText(), "| focused:", await p.evaluate(() => document.activeElement?.getAttribute("name")), "| invalid:", await p.locator("[aria-invalid=true]").count());
await p.locator("form").screenshot({ path: `.claude/shots/upgrade/after/after-contact-validation-${mode}.png` });

// 6. Fill & submit
await p.fill("[name=name]", "Test Sponsor");
await p.fill("[name=email]", "sponsor@example.com");
await p.fill("[name=message]", mode === "fail" ? "SIMULATE-FAILURE please — acute oral toxicity study needed." : "We need an acute oral toxicity study for an agrochemical active.");
if (mode === "draft") {
  await submit.click(); await p.waitForTimeout(400);
  console.log("draft status:", (await p.locator("[role=status]").innerText()).slice(0, 120));
} else {
  await submit.click();
  await p.waitForTimeout(250);
  console.log("during submit: label", JSON.stringify(await submit.innerText()), "disabled", await submit.isDisabled(), "aria-busy", await p.locator("form").getAttribute("aria-busy"));
  await p.locator("form").screenshot({ path: `.claude/shots/upgrade/after/after-contact-sending.png` }).catch(() => {});
  await p.waitForTimeout(2500);
  const s = await p.locator("[role=status]").first().innerText();
  console.log("outcome:", s.replace(/\n+/g, " | ").slice(0, 260));
  console.log("values kept:", await p.locator("[name=name]").inputValue().catch(() => "(form replaced)"));
  await p.locator("#enquiry").screenshot({ path: `.claude/shots/upgrade/after/after-contact-${mode}.png` });
}
// 7. API directly
const r = await p.request.post(B + "/api/enquiry", { data: { name: "A", email: "bad", message: "short" } });
console.log("API invalid ->", r.status(), JSON.stringify(await r.json()));
const r2 = await p.request.post(B + "/api/enquiry", { data: { name: "API Test", email: "a@b.co", message: "A sufficiently long message for the test.", division: "toxicology" } });
console.log("API valid ->", r2.status(), JSON.stringify(await r2.json()));
const r3 = await p.request.post(B + "/api/enquiry", { data: { website: "spam", name: "x" } });
console.log("API honeypot ->", r3.status(), JSON.stringify(await r3.json()));
await b.close();
