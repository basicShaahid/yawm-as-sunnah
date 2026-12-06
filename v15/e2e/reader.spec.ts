import { test, expect } from "@playwright/test";
test("search, counted recitation, bookmark and reload", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Duas", exact: true }).click();
    const search = page.getByRole("searchbox", { name: "Search duas" });
    await search.fill("Subhanallah");
    await expect(page.locator(".catalog-entry").first()).toBeVisible();
    // Use the known counted recitation ID, independent of display text or ordering.
    await search.fill("");
    await page.getByRole("button", { name: /After Salah.*recitations/i }).click();
    await page.locator('[data-dua="subhan"]').click();
    await expect(page.locator("#grDuaTitle")).toBeVisible();
    await expect(page.locator("#grCountLabel")).toContainText("0");
    await page.locator("#grPlus").click();
    await expect(page.locator("#grCountLabel")).toContainText("1");
    await page.locator("#grMinus").click();
    await expect(page.locator("#grCountLabel")).toContainText("0");
    await page.locator("#grPlus").click();
    await page.locator("#grReset").click();
    await expect(page.locator("#grCountLabel")).toContainText("0");
    await page.locator("#grSave").click();
    await expect(page.locator("#grSave")).toHaveAttribute("aria-pressed", "true");
    await page.locator("#closeReader").click();
    await page.getByRole("button", { name: "Saved", exact: true }).click();
    await expect(page.locator('[data-dua="subhan"]')).toBeVisible();
    await page.reload();
    await expect(page.locator('[data-dua="subhan"]')).toBeVisible();
});
