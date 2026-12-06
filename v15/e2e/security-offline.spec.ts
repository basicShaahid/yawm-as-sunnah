import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function setup(page: Page) {
    await page.goto("/");
    await expect(page.getByText("Set your prayer location")).toBeVisible();
    await page.getByText("Choose a city instead", { exact: true }).click();
    await page.locator("#v16City").selectOption("Dubai");
    await page.getByRole("button", { name: "Use this city" }).click();
    await expect(page.getByRole("region", { name: "Current worship period" })).toBeVisible();
}
test("production response uses unique nonces and blocks inline injection", async ({
    page,
    request,
}) => {
    const first = await request.get("/"),
        second = await request.get("/");
    const one = first.headers()["content-security-policy"],
        two = second.headers()["content-security-policy"];
    expect(one).toContain("script-src 'self' 'nonce-");
    const directives = new Map(
        one
            .split(";")
            .map((value) => value.trim().split(/\s+/))
            .filter((parts) => parts[0])
            .map(([name, ...values]) => [name, values] as const),
    );
    const scripts = directives.get("script-src");
    expect(scripts).toBeDefined();
    expect(scripts).not.toContain("'unsafe-inline'");
    expect(scripts).not.toContain("'unsafe-eval'");
    expect(directives.get("script-src-attr")).toEqual(["'none'"]);
    expect(one).not.toBe(two);
    expect(first.headers()["x-frame-options"]).toBe("DENY");
    expect(first.headers()["x-content-type-options"]).toBe("nosniff");
    expect(first.headers()["referrer-policy"]).toBe("no-referrer");
    const nonce = one.match(/'nonce-([^']+)'/)?.[1];
    expect(nonce).toBeTruthy();
    expect(await first.text()).toContain('nonce="' + nonce + '"');
    await setup(page);
    // Confirm a correctly nonced script executes, so a missing marker cannot
    // accidentally pass if the browser is not executing scripts at all.
    await page.evaluate(() => {
        const nonce = document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce;
        if (!nonce) throw new Error("Missing document nonce");
        const script = document.createElement("script");
        script.nonce = nonce;
        script.textContent = "window.__yasNonceControl = true";
        document.head.append(script);
    });
    expect(await page.evaluate(() => Reflect.get(window, "__yasNonceControl"))).toBe(true);
    await page.evaluate(() => {
        Reflect.set(window, "__yasCspViolations", []);
        document.addEventListener("securitypolicyviolation", (event) => {
            if (event.blockedURI === "inline")
                Reflect.get(window, "__yasCspViolations").push(event.effectiveDirective);
        });
        const script = document.createElement("script");
        script.textContent = "window.__yasUnsafeInlineExecuted = true";
        document.head.append(script);
    });
    await expect
        .poll(() => page.evaluate(() => Reflect.get(window, "__yasCspViolations")))
        .toContain("script-src-elem");
    expect(
        await page.evaluate(() => Reflect.get(window, "__yasUnsafeInlineExecuted")),
    ).toBeUndefined();
});
test("local prayer location and dua library survive offline reload", async ({
    page,
    context,
    browserName,
}) => {
    test.skip(
        browserName === "webkit",
        "Playwright offline service worker emulation differs from real iOS; test separately on device",
    );
    await setup(page);
    await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
    });
    await expect
        .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), {
            timeout: 30000,
        })
        .toBe(true);
    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByRole("region", { name: "Current worship period" })).toBeVisible();
    await page.getByRole("button", { name: "Duas", exact: true }).click();
    await expect(page.locator(".catalog-category").first()).toBeVisible();
    await page.locator(".catalog-category").first().click();
    await page.locator(".catalog-entry").first().click();
    await expect(page.locator("#grDuaTitle")).toBeVisible();
    await context.setOffline(false);
});
test("accessibility scan and keyboard navigation", async ({ page }, info) => {
    await setup(page);
    await page.getByRole("button", { name: "Duas", exact: true }).focus();
    await expect(page.getByRole("button", { name: "Duas", exact: true })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator(".catalog-category").first()).toBeVisible();
    const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
    await info.attach("axe-results", {
        body: JSON.stringify(result.violations, null, 2),
        contentType: "application/json",
    });
    expect(result.violations.filter((v) => v.impact === "critical")).toEqual([]);
});
