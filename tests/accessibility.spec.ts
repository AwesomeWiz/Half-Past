import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
test("WCAG A and AA automated checks on both pages and the mobile navigation", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Run the automated accessibility scanner once per layout.",
  );
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/find-us"]) {
      await page.goto(path);
      await page.locator("h1").waitFor();
      await page.evaluate(() => document.fonts.ready);
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        result.violations.map((v) => ({
          id: v.id,
          elements: v.nodes.map((n) => n.target),
        })),
      ).toEqual([]);
    }
  }
  await page.getByRole("button", { name: /^Menu/ }).click();
  const open = await new AxeBuilder({ page }).include("#mobile-nav").analyze();
  expect(open.violations).toEqual([]);
});
