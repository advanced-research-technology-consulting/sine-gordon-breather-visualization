import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const preset = process.argv[2] || null;
const out = process.argv[3] || "/workspace/screenshots/gl-capture.png";

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
if (preset) {
  await page.getByRole("button", { name: preset, exact: true }).click();
  await page.waitForTimeout(800);
} else {
  await page.waitForTimeout(1600);
}
const dataUrl = await page.evaluate(() => {
  const c = document.querySelectorAll("canvas")[0];
  return c.toDataURL("image/png");
});
writeFileSync(out, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
console.log("wrote", out);
await browser.close();
