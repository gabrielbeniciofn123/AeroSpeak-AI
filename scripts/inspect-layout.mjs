import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://127.0.0.1:3000" + (process.argv[2] ?? "/"), { waitUntil: "networkidle" });
console.log(
  JSON.stringify(
    await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.documentElement.scrollWidth,
      offenders: [...document.body.querySelectorAll("*")]
        .map((element) => ({
          tag: element.tagName,
          class: typeof element.className === "string" ? element.className : "svg",
          left: element.getBoundingClientRect().left,
          right: element.getBoundingClientRect().right,
          width: element.getBoundingClientRect().width,
          text: element.textContent?.slice(0, 80),
        }))
        .filter((item) => item.right > innerWidth + 2 && item.width > 0),
    })),
    null,
    2,
  ),
);
await page.screenshot({ path: "artifacts/layout-mobile.png", fullPage: true });
await browser.close();
