import { expect, test } from "@playwright/test";

test("a development preview account opens the appropriate empty state", async ({ page }, testInfo) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Use Dev01 Tester" }).click();
  if (testInfo.project.name === "mobile-chromium") {
    await expect(page.getByRole("button", { name: "Preview test inbox" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Start a conversation" })).toBeHidden();
    return;
  }
  await expect(page.getByRole("heading", { name: "Start a conversation" })).toBeVisible();
});

test("the development inbox is usable at desktop and mobile widths", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Use Dev01 Tester" }).click();
  await page.getByRole("button", { name: "Preview test inbox" }).click();
  await expect(page.getByText("Preview inbox — no data is saved")).toBeVisible();
  await page.getByRole("button", { name: /Amina Hassan/ }).click();
  const preview = page.getByRole("region", { name: "Development conversation preview" });
  await expect(preview).toBeVisible();
  await expect(preview.getByText("Amina Hassan")).toBeVisible();
  await expect(preview.getByLabel("Disabled message composer preview")).toBeInViewport();
});
