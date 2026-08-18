import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const logs = [];
page.on("console", (m) => logs.push(`${m.type()}: ${m.text()}`));
page.on("pageerror", (e) => logs.push(`PAGEERROR: ${e.message}`));
await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
const info = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll("canvas")];
  const canvases = nodes.map((c) => ({
    w: c.width,
    h: c.height,
    cw: c.clientWidth,
    ch: c.clientHeight,
    cls: c.className,
    parent: c.parentElement?.className ?? "",
    style: c.getAttribute("style") ?? "",
  }));
  return {
    canvases,
    r3fRoots: document.querySelectorAll("[data-engine]").length,
    htmlCanvases: document.querySelectorAll("canvas").length,
  };
});
console.log(JSON.stringify({ info, logs }, null, 2));
await page.screenshot({ path: "/workspace/screenshots/breather-lab-diag.png", fullPage: false });
await browser.close();
