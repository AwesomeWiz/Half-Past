import { expect, test } from "@playwright/test";
import { story } from "../src/data/story";

test("anchor clicks keep aria-current and release the hover underline", async ({
  page,
}) => {
  await page.goto("/");
  const link = page.locator(".bar").getByRole("link", { name: "The Story" });
  await link.hover();
  const ink = () =>
    link.evaluate(
      (el) => new DOMMatrix(getComputedStyle(el, "::after").transform).a,
    );
  await expect.poll(ink).toBe(1);
  await link.click();
  await page.mouse.move(0, 0);
  await expect(link).toHaveAttribute("aria-current", "location");
  await expect.poll(ink).toBe(0);
  await page.keyboard.press("Tab");
  expect(
    await page.evaluate(() =>
      document.activeElement?.matches(":focus-visible"),
    ),
  ).toBe(true);
});

test("photographic panels stay contiguous while interrupted on both axes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/#menu");
    const group = page.getByRole("tablist");
    await group.waitFor();
    const samples = await group.evaluate(async (list) => {
      const tabs = Array.from(list.querySelectorAll("button"));
      const vertical = list.getAttribute("aria-orientation") === "vertical";
      const start = vertical ? "top" : "left",
        end = vertical ? "bottom" : "right";
      const initial = list.getBoundingClientRect();
      let maxError = 0;
      const widths = new Set<string>();
      tabs[4].click();
      for (let i = 0; i < 28; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        if (i === 8) tabs[1].click();
        if (i === 17) tabs[3].click();
        const rects = tabs.map((tab) => tab.getBoundingClientRect());
        const bounds = list.getBoundingClientRect();
        widths.add(rects.map((r) => Math.round(r[end] - r[start])).join(","));
        maxError = Math.max(
          maxError,
          Math.abs(initial.width - bounds.width),
          Math.abs(initial.height - bounds.height),
          Math.abs(rects[0][start] - bounds[start]),
          Math.abs(rects.at(-1)![end] - bounds[end]),
          ...rects.slice(1).map((r, i) => Math.abs(r[start] - rects[i][end])),
        );
      }
      return { maxError, frames: widths.size };
    });
    expect(samples.maxError).toBeLessThan(1);
    expect(samples.frames).toBeGreaterThan(1);
    await expect(page.getByRole("tab", { selected: true })).toHaveCount(1);
    await expect(page.getByRole("tabpanel").getByRole("heading")).toHaveText(
      "Pasta & Salads",
    );
  }
});

test("story words follow scroll in reading order and release animation state on navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".splash")).toHaveCount(0);
  const words = page.locator(".story-word"),
    color = (i: number) =>
      words.nth(i).evaluate((el) => getComputedStyle(el).color);
  await expect.poll(() => color(0)).toBe("rgb(162, 166, 152)");
  await page.evaluate(() => {
    const s = document.querySelector("#story")!;
    scrollTo(
      0,
      s.getBoundingClientRect().top +
        scrollY +
        s.clientHeight / 2 -
        innerHeight * 0.68,
    );
  });
  await expect.poll(() => color(0)).toBe("rgb(243, 239, 230)");
  await expect.poll(() => color(-1)).toBe("rgb(162, 166, 152)");
  await page.locator("#menu").evaluate((el) => el.scrollIntoView());
  await expect.poll(() => color(-1)).toBe("rgb(243, 239, 230)");
  const old = await words.first().elementHandle();
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(() => color(0)).toBe("rgb(162, 166, 152)");
  await page.locator(".bar").getByRole("link", { name: "Find Us" }).click();
  await expect(page).toHaveTitle("Find Us — HALF PAST.");
  expect(await old!.evaluate((el) => [el.isConnected, el.style.color])).toEqual(
    [false, ""],
  );
  await page.locator(".bar").getByRole("link", { name: "The Story" }).click();
  await expect(page.locator(".story-copy p")).toHaveText([...story]);
  await expect.poll(() => color(0)).toBe("rgb(243, 239, 230)");
});

test("reduced motion and plain text retain the full story", async ({
  page,
  browser,
}) => {
  await page.goto("/#story");
  await expect(page.locator(".story-copy p")).toHaveText([...story]);
  expect(
    await page
      .locator(".story-word")
      .evaluateAll((nodes) =>
        nodes.every(
          (el) => getComputedStyle(el).color === "rgb(243, 239, 230)",
        ),
      ),
  ).toBe(true);
  const copy = await page
    .locator(".story-copy p")
    .first()
    .evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.toString();
    });
  expect(copy).toBe(story[0]);
  const plain = await browser.newContext({ javaScriptEnabled: false });
  try {
    const p = await plain.newPage();
    await p.goto(new URL("/", page.url()).href);
    await expect(p.locator(".story-copy p")).toHaveText([...story]);
  } finally {
    await plain.close();
  }
});
