import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await page.goto("http://127.0.0.1:8080/", { waitUntil: "networkidle" });
await page.waitForTimeout(4000);
const result = await page.evaluate(() => {
  const c = document.querySelectorAll("canvas")[0];
  const gl = c.getContext("webgl2") || c.getContext("webgl");
  let stats = null;
  if (gl) {
    const data = new Uint8Array(c.width * c.height * 4);
    gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, data);
    let lit = 0;
    let max = 0;
    for (let i = 0; i < data.length; i += 4) {
      const m = Math.max(data[i], data[i + 1], data[i + 2]);
      if (m > 20) lit++;
      if (m > max) max = m;
    }
    stats = { lit, max, total: c.width * c.height };
  }
  return {
    frames: window.__frames ?? null,
    debug: window.__debug ?? null,
    stats,
  };
});
console.log(JSON.stringify(result, null, 2));
await browser.close();
