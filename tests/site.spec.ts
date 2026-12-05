import { expect, test } from "@playwright/test";
import { menu, priceLabel } from "../src/data/menu";
import { readFile } from "node:fs/promises";
test("all categories, prices, keyboard, wraparound and printable download", async ({
  page,
}, info) => {
  await page.goto("/#menu");
  const tabs = page.getByRole("tab");
  for (const [i, category] of menu.entries()) {
    await tabs.nth(i).click();
    await expect(page.getByRole("tab", { selected: true })).toHaveCount(1);
    const panel = page.getByRole("tabpanel");
    await expect(panel.getByRole("heading")).toHaveText(category.name);
    for (const item of category.items)
      await expect(
        panel.getByRole("listitem").filter({ hasText: item.name }),
      ).toContainText(priceLabel(item.price));
  }
  await page.getByRole("button", { name: "Next menu category" }).click();
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await tabs.first().press("ArrowLeft");
  await expect(tabs.last()).toBeFocused();
  await tabs.last().press("Home");
  await expect(tabs.first()).toBeFocused();
  const pending = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download Menu" }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("Half-Past-Menu.pdf");
  const file = info.outputPath(download.suggestedFilename());
  await download.saveAs(file);
  expect((await readFile(file)).subarray(0, 5).toString()).toBe("%PDF-");
});
test("direct route, metadata, anchors, browser history, contacts and assets", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/find-us");
  await page.reload();
  await expect(page).toHaveTitle("Find Us — HALF PAST.");
  await expect(
    page.getByRole("link", { name: "Get Directions ↗" }),
  ).toHaveAttribute("href", /Bastian\+Street/);
  await expect(page.locator('[href^="tel:"]')).toHaveCount(0);
  await expect(page.getByText("Closed on Sunday.")).toBeVisible();
  for (const [name, id] of [
    ["The Story", "story"],
    ["The Menu", "menu"],
    ["Our Space", "space"],
  ]) {
    await page
      .getByRole("navigation", { name: "Main navigation", exact: true })
      .getByRole("link", { name, exact: true })
      .click();
    await expect(page.locator("#" + id)).toBeInViewport();
    await expect(page).toHaveURL(new RegExp("/#" + id + "$"));
    await page.goBack();
    await expect(page).toHaveTitle("Find Us — HALF PAST.");
  }
  await page.goForward();
  await expect(page.locator("#space")).toBeInViewport();
  await page.locator(".home-logo").click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: "See Menu", exact: true }).click();
  await expect(page.locator("#menu")).toBeInViewport();
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images, (img) => {
        img.loading = "eager";
        return img.decode();
      }),
    );
  });
  expect(errors).toEqual([]);
});
test("responsive layouts, mobile navigation, focus and menu", async ({
  page,
}) => {
  for (const route of ["/find-us", "/"]) {
    await page.goto(route);
    await page.locator("h1").waitFor();
    for (const width of [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320]) {
      await page.setViewportSize({ width, height: 850 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  }
  await page.getByRole("button", { name: /^Menu/ }).click();
  await expect(page.locator("#mobile-nav a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /^Menu/ })).toBeFocused();
  await page.getByRole("button", { name: /^Menu/ }).click();
  await page
    .locator("#mobile-nav")
    .getByRole("link", { name: "Find Us" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "It's about time we met.",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByRole("button", { name: /^Menu/ }).click();
  await page
    .locator("#mobile-nav")
    .getByRole("link", { name: "The Menu" })
    .click();
  for (const c of menu) {
    await page.getByRole("tab", { name: c.name, exact: true }).click();
    await expect(page.getByRole("tabpanel").getByRole("heading")).toHaveText(
      c.name,
    );
  }
  await page.getByRole("tab").last().press("ArrowDown");
  await expect(page.getByRole("tab").first()).toBeFocused();
});
test("animated entry, interruption, repeated navigation and repeat visit", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".splash")).toBeVisible();
  await expect(page.locator(".splash")).toHaveCount(0);
  await page.getByRole("link", { name: "See Menu" }).click();
  await page.evaluate(() => {
    const tabs = document.querySelectorAll<HTMLButtonElement>("[role=tab]");
    for (const i of [3, 1, 4, 2]) tabs[i].click();
  });
  await expect(page.getByRole("tab", { selected: true })).toHaveText(
    "Sandwiches & Toasties",
  );
  await expect(page.getByRole("tabpanel")).toBeVisible();
  await page.locator(".bar").getByRole("link", { name: "Find Us" }).click();
  await page.locator(".home-logo").click();
  await page.locator(".bar").getByRole("link", { name: "Find Us" }).click();
  await expect(page.locator(".find-photo img")).toBeVisible();
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-intro", "");
  await expect(page.locator(".splash")).toHaveCount(0);
});
