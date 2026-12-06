import { expect, test } from "@playwright/test";
import { menu } from "../src/data/menu";

for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  test(
    "menu controls and focus follow every category at " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto("/#menu");
      const back = page.locator(".menu-arrow.previous");
      const next = page.locator(".menu-arrow.next");
      const tabs = page.getByRole("tab");
      async function state(index: number) {
        const name = menu[index].name;
        await expect(page.getByRole("tab", { selected: true })).toHaveText(
          name,
        );
        await expect(
          page.getByRole("tabpanel").getByRole("heading"),
        ).toHaveText(name);
        await expect(page.getByRole("status")).toHaveText(name);
        for (const [button, available] of [
          [back, index > 0],
          [next, index < menu.length - 1],
        ] as const) {
          await expect(button).toBeEnabled({ enabled: available });
          await expect(button).toBeVisible({ visible: available });
          await expect(button).toHaveAttribute(
            "aria-hidden",
            String(!available),
          );
        }
      }
      await state(0);
      for (let i = 1; i < menu.length; i++) {
        await next.focus();
        await page.keyboard.press("Enter");
        await state(i);
      }
      await expect(back).toBeFocused();
      for (let i = menu.length - 2; i >= 0; i--) {
        await back.focus();
        await page.keyboard.press("Space");
        await state(i);
      }
      await expect(next).toBeFocused();
      await tabs.nth(2).click();
      await state(2);
      await tabs.last().click();
      await state(4);
      await tabs.last().press(width < 761 ? "ArrowUp" : "ArrowLeft");
      await state(3);
      const resultGeometry = () =>
        page.locator(".menu-result").evaluate((element) => {
          const rect = element.getBoundingClientRect();
          return [
            rect.x + scrollX,
            rect.y + scrollY,
            rect.width,
            rect.height,
          ].map(Math.round);
        });
      const before = await resultGeometry();
      for (let i = 0; i < 3; i++) {
        await back.click();
        await next.click();
      }
      await state(3);
      const after = await resultGeometry();
      expect(after).toEqual(before);
    },
  );
}

test("desktop hero meets the story at the edge and the last word finishes before the menu", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".splash")).toHaveCount(0);
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1280, 720],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => scrollTo(0, 0));
    const photo = await page.locator(".hero-photo").boundingBox();
    const story = await page.locator(".story").boundingBox();
    expect(photo!.x + photo!.width).toBeCloseTo(width, 0);
    expect(photo!.width / width).toBeCloseTo(0.57, 2);
    expect(photo!.y + photo!.height).toBeCloseTo(story!.y, 0);
    expect(story!.y).toBeGreaterThan(height * 0.9);
    expect(Math.round(story!.height)).toBeGreaterThanOrEqual(height);
    await page
      .locator(".story")
      .evaluate((el) =>
        scrollBy(0, el.getBoundingClientRect().bottom - innerHeight - 1),
      );
    await expect
      .poll(() =>
        page
          .locator(".story-word")
          .last()
          .evaluate((el) => getComputedStyle(el).color),
      )
      .toBe("rgb(243, 239, 230)");
  }
});
