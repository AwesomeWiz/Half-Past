import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { menu } from "../src/data/menu.ts";
const dir = process.env.CAPTURE_DIR || "artifacts";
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
  async function travel(selector, offset = 0, duration = 750) {
    await animated.evaluate(
      async ({ selector, offset, duration }) => {
        const start = scrollY,
          el = document.querySelector(selector);
        const distance = el.getBoundingClientRect().top - offset;
        const time = performance.now();
        await new Promise((resolve) => {
          function frame(now) {
            const t = Math.min(1, (now - time) / duration);
            scrollTo(0, start + distance * (t * t * (3 - 2 * t)));
            if (t < 1) requestAnimationFrame(frame);
            else resolve();
          }
          requestAnimationFrame(frame);
        });
      },
      { selector, offset, duration },
    );
  }
  const storyLink = animated
    .locator(".bar")
    .getByRole("link", { name: "The Story" });
  await storyLink.hover();
  await animated.waitForTimeout(350);
  await storyLink.click();
  await travel(".story", 650);
  await travel(".story", 160, 1500);
  await animated.waitForTimeout(240);
  await animated.screenshot({ path: dir + "/story-reading.png" });
  await travel("#menu", 75);
  await animated.waitForTimeout(650);
  for (const index of [1, 3, 4]) {
    await animated.getByRole("tab").nth(index).click();
    await animated.waitForTimeout(810);
  }
  await travel("#space", 65, 900);
  await animated.waitForTimeout(450);
  await travel(".space-three", 190, 1050);
  await animated.waitForTimeout(550);
  await travel(".guests", 70, 850);
  await animated.waitForTimeout(600);
  await travel(".wordmark", 580, 950);
  await animated.waitForTimeout(900);
  await animated
    .locator(".footer nav")
    .getByRole("link", { name: "Find Us" })
    .click();
  await animated.waitForTimeout(1150);
  const video = animated.video();
  await animated.close();
  await video.saveAs(dir + "/editorial-walkthrough.webm");
  await video.delete();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(base + "/#menu");
  await ready();
  await page.getByRole("tab").nth(1).click();
  await page.waitForTimeout(290);
  await page
    .locator(".categories")
    .screenshot({ path: dir + "/carousel-mid-transition.png" });
} finally {
  await browser.close();
}
