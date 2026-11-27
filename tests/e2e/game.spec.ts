import { expect, test } from "@playwright/test";

test("a player can interrogate, contradict, and reach the deduction board", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Four suspects",
  );

  await page.getByRole("button", { name: /Begin investigation/i }).click();
  await page.waitForURL(/\/play\//);
  await expect(page.getByText("Interview log")).toBeVisible();

  // Close the opening brief.
  const back = page.getByRole("button", { name: /Back to the interview/i });
  if (await back.count()) await back.click();

  // Switch to Dr. Vane and ask his alibi.
  await page.getByRole("button", { name: /Dr. Julian Vane/i }).first().click();
  await page.getByRole("button", { name: /Where were you at 11:30/i }).first().click();
  await expect(page.locator('[aria-live="polite"]')).toContainText(/east wing|study|11:30/i);

  // Present the appointment page: authored contradiction + secret.
  await page.getByRole("button", { name: /Appointment Book Page/i }).first().click();
  await page.getByRole("button", { name: /^Present$/i }).first().click();
  await expect(page.locator('[aria-live="polite"]')).toContainText(/contradiction/i);
  await expect(page.locator('[aria-live="polite"]')).toContainText(/secret unlocked/i);

  // Deduction board opens and fits the viewport.
  await page.getByRole("button", { name: /Make your case|Accuse/i }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const box = await page.locator('[role="dialog"] > div').boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);

  expect(errors).toEqual([]);
});

test("the landing page has no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  const sizes = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.inner + 1);
});