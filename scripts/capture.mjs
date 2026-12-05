import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { menu } from "../src/data/menu.ts";
const dir = "artifacts";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "reduce",
  });
  const base = process.env.PREVIEW_URL || "http://127.0.0.1:4173";
  async function ready() {
    await page.locator("h1").waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images, (img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    });
  }
  async function shot(name, selector) {
    if (selector)
      await page
        .locator(selector)
        .screenshot({ path: dir + "/" + name + ".png" });
    else
      await page.screenshot({
        path: dir + "/" + name + ".png",
        fullPage: true,
      });
  }
  for (const [size, width] of [
    ["desktop", 1280],
    ["mobile", 390],
  ]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(base);
    await ready();
    await shot(size + "-home");
    if (size === "desktop") {
      for (const selector of [
        ".header",
        ".hero",
        ".story",
        ".space",
        ".guests",
        ".footer",
      ])
        await shot(selector.slice(1), selector);
      const rects = await page
        .locator(
          ".header,.hero,.story,.section-row,.categories,.menu-panel:first-child h3,.price-list:first-of-type,.space h2,.space figure,.guest-head,.footer",
        )
        .evaluateAll((nodes) =>
          nodes.map((el) => [
            el.className || el.tagName,
            ...["x", "y", "width", "height"].map((key) =>
              Math.round(
                el.getBoundingClientRect()[key] + (key === "y" ? scrollY : 0),
              ),
            ),
          ]),
        );
      await writeFile(dir + "/geometry.json", JSON.stringify(rects, null, 2));
    } else {
      await page.getByRole("button", { name: /^Menu/ }).click();
      await page.screenshot({ path: dir + "/mobile-navigation.png" });
      await page.keyboard.press("Escape");
    }
    for (const c of menu) {
      await page.getByRole("tab", { name: c.name, exact: true }).click();
      await shot(size + "-menu-" + c.id, "#menu");
    }
    await page.goto(base + "/find-us");
    await ready();
    await shot(size + "-find-us");
  }
  const animated = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    recordVideo: { dir: dir + "/motion", size: { width: 960, height: 675 } },
  });
  await animated.addInitScript(() => {
    window.metrics = { cls: 0 };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        window.metrics.lcp = Math.round(e.startTime);
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!e.hadRecentInput) window.metrics.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await animated.goto(base);
  await animated.waitForTimeout(2200);
  await writeFile(
    dir + "/local-metrics.json",
    JSON.stringify(await animated.evaluate(() => window.metrics)),
  );
  await animated.getByRole("link", { name: "See Menu" }).click();
  await animated.getByRole("tab").nth(2).click();
  await animated.waitForTimeout(900);
  await animated.locator(".bar").getByRole("link", { name: "Find Us" }).click();
  await animated.waitForTimeout(1100);
  await animated.close();
} finally {
  await browser.close();
}
