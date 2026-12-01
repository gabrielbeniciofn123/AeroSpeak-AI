import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

await mkdir("artifacts", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
for (const [name, route] of [
  ["landing", "/"],
  ["dashboard", "/demo/dashboard/"],
  ["examiner", "/demo/dashboard/examiner/"],
]) {
  await page.goto(`http://127.0.0.1:3000${route}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: `artifacts/${name}-desktop.png`, fullPage: name === "dashboard" });
  console.log(
    JSON.stringify({
      name,
      title: await page.title(),
      overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
    }),
  );
}
await browser.close();
console.log(JSON.stringify({ errors }));
