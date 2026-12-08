import { test, expect } from "@playwright/test";
test("V16 setup, occasion navigation and simulator", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Set your prayer location")).toBeVisible();
    await page.getByText("Choose a city instead", { exact: true }).click();
    await expect(page.locator('#v16City option[value="Dubai"]')).toHaveText("UAE - Dubai");
    await page.locator("#v16City").selectOption("Dubai");
    await page.getByRole("button", { name: "Use this city" }).click();
    await expect(page.getByRole("region", { name: "Current worship period" })).toBeVisible();
    await expect(page.locator("body")).toHaveClass(/quiet-motion/);
    await expect(page.locator("html")).toHaveCSS("--arab", "42px");
    await expect(page.locator("#timeLab")).toBeHidden();
    await expect(page.locator("[data-v17-collection]")).toHaveCount(15);
    await expect(page.locator(".v17-orbit [data-v17-collection]")).toHaveCount(3);
    await expect(page.locator(".v17-rest [data-v17-collection]:enabled")).toHaveCount(12);
    await expect(page.locator(".v17-tomorrow [data-v17-tomorrow]:enabled")).toHaveCount(15);
    await expect(page.getByText("Everyday duas", { exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByText("About & religious sources", { exact: true }).click();
    await page.getByText("Developer tools", { exact: true }).click();
    await page.getByRole("button", { name: "Open time testing" }).click();
    await expect(page.locator("#timeLab")).toBeVisible();
    await page.locator("#timeLabRange").fill("330");
    await expect(page.locator(".lab-banner")).toBeVisible();
    const before = await page.evaluate(() => ({
        done: localStorage.getItem("yas-done"),
        counts: localStorage.getItem("yas-counts"),
        saved: localStorage.getItem("yas-favorites"),
        session: sessionStorage.getItem("yas-v13-session"),
    }));
    // The preview has independent progress; confirm a suggested prayer, if present.
    await page.locator("#timeLabToggle").click();
    const available = page.locator(".v17-orbit .is-available").first();
    if (await available.isVisible()) {
        await available.click();
        if (await page.locator("#v18SunnahGuide").isVisible()) await page.locator("#v18SunnahRead").click();
        await expect(page.locator("#grDuaTitle")).toBeVisible();
        await page.locator("#closeReader").click();
    }
    expect(
        await page.evaluate(() => ({
            done: localStorage.getItem("yas-done"),
            counts: localStorage.getItem("yas-counts"),
            saved: localStorage.getItem("yas-favorites"),
            session: sessionStorage.getItem("yas-v13-session"),
        })),
    ).toEqual(before);
    await page.locator("#timeLabToggle").click();
    await page.locator("#timeLabReset").click();
    await expect(page.locator(".lab-banner")).toHaveCount(0);
});

test("location simulator preserves the saved location and worship data", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Choose a city instead", { exact: true }).click();
    await page.locator("#v16City").selectOption("Dubai");
    await page.getByRole("button", { name: "Use this city" }).click();
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByText("About & religious sources", { exact: true }).click();
    await page.getByText("Developer tools", { exact: true }).click();
    await page.getByRole("button", { name: "Open time testing" }).click();
    const saved = await page.evaluate(() => localStorage.getItem("yas-prefs"));
    await expect(page.locator('#timeLabCity option[value="Riyadh"]')).toHaveText(
        "Saudi Arabia - Riyadh",
    );
    await page.locator("#timeLabCity").selectOption("Riyadh");
    await expect(page.locator("#timeLabZone")).toContainText("Asia/Riyadh");
    await expect(page.locator(".lab-banner")).toBeVisible();
    await page.locator("#timeLabCity").selectOption("Colombo");
    await expect(page.locator("#timeLabZone")).toContainText("Asia/Colombo");
    await expect(page.locator("#timeLabTimes")).toContainText("Fajr");
    await page.locator("#timeLabCity").selectOption("Adelaide");
    await expect(page.locator("#timeLabZone")).toContainText("Australia/Adelaide");
    expect(await page.evaluate(() => localStorage.getItem("yas-prefs"))).toBe(saved);
    await page.locator("#timeLabReset").click();
    await expect(page.locator("#timeLabZone")).toContainText("Asia/Dubai");
    await expect(page.locator(".lab-banner")).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("yas-prefs"))).toBe(saved);
});

test.describe("isolated published timetable fixture", () => {
    test.use({ serviceWorkers: "block" });
    test("published API timings can drive the isolated simulator", async ({ page, context }) => {
        await context.route("**/api/prayer-timetables?*", async (route) => {
            const url = new URL(route.request().url()),
                date = url.searchParams.get("date");
            await route.fulfill({
                json: {
                    city: "Colombo",
                    date,
                    zone: "LK01",
                    timezone: "Asia/Colombo",
                    source: "ACJU test fixture",
                    official: false,
                    provisional: false,
                    times: {
                        Fajr: 330,
                        Sunrise: 420,
                        Dhuhr: 780,
                        Asr: 960,
                        Maghrib: 1140,
                        Isha: 1210,
                        valid: true,
                    },
                },
            });
        });
        await page.goto("/");
        await page.getByRole("button", { name: "Settings", exact: true }).click();
        await page.getByText("About & religious sources", { exact: true }).click();
        await page.getByText("Developer tools", { exact: true }).click();
        await page.getByRole("button", { name: "Open time testing" }).click();
        await page.locator("#timeLabCity").selectOption("Colombo");
        await page.locator("#timeLabApi").click();
        await expect(page.locator("#timeLabApiStatus")).toContainText("applied to TEST");
        await expect(page.locator("#timeLabTimes")).toContainText("Fajr 5:30 AM");
        await expect(page.locator("#timeLabZone")).toContainText("ACJU test fixture");
        await page.locator("#timeLabReset").click();
        await expect(page.locator("#timeLabZone")).not.toContainText("ACJU test fixture");
    });
});

test.describe("V17 daily adhkar windows and restored Tasbeeh", () => {
    test.use({ serviceWorkers: "block" });
    test("evening stays open through Maghrib, uses 24 entries and closes at Isha", async ({ page, context }) => {
        await context.route("**/api/prayer-timetables?*", async (route) => {
            const date = new URL(route.request().url()).searchParams.get("date");
            await route.fulfill({ json: {
                city: "Colombo", date, zone: "LK01", timezone: "Asia/Colombo",
                source: "ACJU fixture", official: false, provisional: false,
                times: { Fajr: 330, Sunrise: 420, Dhuhr: 780, Asr: 960, Maghrib: 1140, Isha: 1210, valid: true },
            } });
        });
        await page.goto("/");
        await page.getByRole("button", { name: "Settings", exact: true }).click();
        await page.getByText("About & religious sources", { exact: true }).click();
        await page.getByText("Developer tools", { exact: true }).click();
        await page.getByRole("button", { name: "Open time testing" }).click();
        await page.locator("#timeLabCity").selectOption("Colombo");
        await page.locator("#timeLabApi").click();
        await expect(page.locator("#timeLabApiStatus")).toContainText("applied to TEST");
        await page.locator("#timeLabRange").fill("970");
        const evening = page.locator('[data-v17-collection="evening"]');
        await expect(evening).toBeEnabled();
        await expect(page.locator('[data-v17-collection="asr"]')).toHaveClass(/is-priority/);
        await page.locator("#timeLabToggle").click();
        await evening.click();
        await expect(page.locator(".gr-index")).toContainText("24");
        await expect(page.locator("#grBeadZone")).toBeVisible();
        // Exercise the actual bead surface and layout in both orientations.
        await page.setViewportSize({ width: 390, height: 844 });
        await expect(page.locator("#grBeadZone")).toBeVisible();
        await page.locator("#grBeadZone").click();
        await expect(page.locator("#grCountLabel")).toContainText("1");
        await page.locator("#grMinus").click();
        await page.setViewportSize({ width: 844, height: 390 });
        await expect(page.locator("#grBeadZone")).toBeVisible();
        await expect(page.locator("#grPlus")).toBeVisible();
        await page.locator("#grPlus").click();
        await expect(page.locator("#grCountLabel")).toContainText("1");
        await page.locator("#grMinus").click();
        await expect(page.locator("#grCountLabel")).toContainText("0");
        await page.locator("#closeReader").click();
        await page.setViewportSize({ width: 390, height: 844 });
        await page.locator("#timeLabToggle").click();
        await page.locator("#timeLabRange").fill("1150");
        await expect(evening).toBeEnabled();
        await page.locator("#timeLabRange").fill("1210");
        await expect(evening).toBeEnabled();
        await expect(evening).toContainText("Outside window");
    });
});

test("V17 homepage exposes an isolated time tester and exact local time", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Choose a city instead", { exact: true }).click();
    await page.locator("#v16City").selectOption("Dubai");
    await page.getByRole("button", { name: "Use this city" }).click();
    const saved = await page.evaluate(() => localStorage.getItem("yas-prefs"));
    await page.getByRole("button", { name: "Open time tester" }).click();
    await expect(page.locator("#timeLabBody")).toBeVisible();
    await expect(page.locator("#timeLabPreset option")).toHaveCount(13);
    const asr = await page.locator("#timeLabPreset option").filter({ hasText: "Asr / evening adhkar" }).getAttribute("value");
    await page.locator("#timeLabPreset").selectOption(asr!);
    await expect(page.locator("#timeLabBody")).toBeHidden();
    await expect(page.locator(".lab-banner")).toBeVisible();
    await expect(page.locator('[data-v17-collection="evening"]')).toBeEnabled();
    await page.getByRole("button", { name: "Adjust test time" }).click();
    const isha = await page.locator("#timeLabPreset option").filter({ hasText: "Isha boundary" }).getAttribute("value");
    await page.locator("#timeLabPreset").selectOption(isha!);
    await expect(page.locator('[data-v17-collection="evening"]')).toContainText("Outside window");
    await page.getByRole("button", { name: "Adjust test time" }).click();
    await page.locator("#timeLabExact").fill("03:00");
    await expect(page.locator("#timeLabBody")).toBeHidden();
    await page.getByRole("button", { name: "Adjust test time" }).click();
    await expect(page.locator("#timeLabExact")).toHaveValue("03:00");
    await page.locator("#timeLabClear").click();
    await page.locator("#timeLabReset").click();
    await expect(page.locator(".lab-banner")).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("yas-prefs"))).toBe(saved);
});

test("guided reading fits the viewport with paging for very long recitations", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Choose a city instead", { exact: true }).click();
    await page.locator("#v16City").selectOption("Dubai");
    await page.getByRole("button", { name: "Use this city" }).click();
    await page.getByRole("button", { name: "Open time tester" }).click();
    const asr = await page.locator("#timeLabPreset option").filter({ hasText: "Asr / evening adhkar" }).getAttribute("value");
    await page.locator("#timeLabPreset").selectOption(asr!);
    await page.locator('[data-v17-collection="evening"]').click();
    await expect(page.locator("#readerContent")).toHaveClass(/v17-fit/);
    // Verify both portrait and landscape at the longest Quran / supplication passages.
    for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
        await page.setViewportSize(viewport);
        if (viewport.width > viewport.height) {
            // The recitation has its own full-width row, not a right-hand sidebar.
            await expect.poll(async () => page.locator("#readerContent").evaluate(root => {
                const reading = root.querySelector(".gr-scroll")!.getBoundingClientRect();
                const footer = root.querySelector(".gr-bottom")!.getBoundingClientRect();
                const header = root.querySelector(".gr-top")!.getBoundingClientRect();
                const frame = root.getBoundingClientRect();
                return reading.width >= frame.width - 2 &&
                    reading.top >= header.bottom - 1 &&
                    footer.top >= reading.bottom - 1 &&
                    footer.bottom <= frame.bottom + 1 &&
                    reading.height > frame.height / 2;
            })).toBe(true);
        }
        for (let i = 0; i < 5; i++) {
            await expect.poll(async () => page.locator("#grScroll").evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(2);
            await expect(page.locator("#grBeadZone")).toBeVisible();
            await expect(page.locator("#grNext")).toBeVisible();
            const readingNext = page.getByRole("button", { name: "Next reading page", exact: true });
            let pages = 0;
            while (await readingNext.isVisible() && await readingNext.isEnabled() && pages++ < 20) {
                await readingNext.click();
                await expect.poll(async () => page.locator("#grScroll").evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(2);
            }
            const plus = page.locator("#grPlus");
            let counts = 0;
            while (await plus.isVisible() && await plus.isEnabled() && counts++ < 10) await plus.click();
            if (await page.locator("#grNext").isEnabled()) await page.locator("#grNext").click();
        }
    }
});

test("V17 skip preserves partial recitation progress and tomorrow is read-only", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Choose a city instead", { exact: true }).click();
    await page.locator("#v16City").selectOption("Dubai");
    await page.getByRole("button", { name: "Use this city" }).click();
    await page.getByRole("button", { name: "Open time tester" }).click();
    const asr = await page.locator("#timeLabPreset option").filter({ hasText: "Asr / evening adhkar" }).getAttribute("value");
    await page.locator("#timeLabPreset").selectOption(asr!);
    await expect(page.locator(".v17-orbit [data-v17-collection]")).toHaveCount(3);
    await expect(page.locator(".v17-tomorrow [data-v17-tomorrow]:enabled")).toHaveCount(15);
    await page.locator('[data-v17-collection="evening"]').click();
    await page.locator("#grPlus").click();
    await page.locator("#grNext").click();
    await expect(page.locator(".gr-index")).toContainText("2 of 24");
    await page.locator("#grPlus").click();
    await expect(page.locator("#grCountLabel")).toContainText("1");
    await page.locator("#grSkip").click();
    await expect(page.locator(".gr-index")).toContainText("3 of 24");
    await expect(page.locator(".gr-progress")).toHaveAttribute("aria-valuenow", "1");
    await page.locator("#grPrev").click();
    await expect(page.locator("#grCountLabel")).toContainText("1");
    await page.locator("#closeReader").click();
    await expect(page.locator(".v17-tomorrow [data-v17-tomorrow]:enabled")).toHaveCount(15);
});

test("queued circles open without recording future progress; Isha Sunnah has specific guidance", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Choose a city instead", { exact: true }).click();
    await page.locator("#v16City").selectOption("Dubai");
    await page.getByRole("button", { name: "Use this city" }).click();
    await page.locator('[data-v17-tomorrow="isha-after"]').click();
    await expect(page.locator("#v18SunnahGuide")).toBeVisible();
    await expect(page.locator("#v18SunnahBody")).toContainText("2 rak'ahs");
    await expect(page.locator("#v18SunnahBody")).toContainText("No particular surah");
    await page.locator("#v18SunnahRead").click();
    await expect(page.locator(".gr-title")).toContainText("Tomorrow preview");
    await page.locator("#closeReader").click();
    await page.locator('[data-v17-tomorrow="evening"]').click();
    await expect(page.locator(".gr-index")).toContainText("24");
    await page.locator("#closeReader").click();
    await expect(page.locator(".footer")).toHaveCount(0);
});

test("landscape reader keeps the full-width text above the compact footer on rotation", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Choose a city instead", { exact: true }).click();
    await page.locator("#v16City").selectOption("Dubai");
    await page.getByRole("button", { name: "Use this city" }).click();
    await page.locator('[data-v17-collection="evening"]').click();
    await expect(page.locator("#readerContent")).toHaveClass(/v17-fit/);
    for (const viewport of [
        { width: 844, height: 390 },
        { width: 667, height: 375 },
        { width: 1280, height: 720 },
        { width: 390, height: 844 },
    ]) {
        await page.setViewportSize(viewport);
        await expect.poll(async () => page.locator("#readerContent").evaluate(root => {
            const frame = root.getBoundingClientRect();
            const reading = root.querySelector(".gr-scroll")!.getBoundingClientRect();
            const footer = root.querySelector(".gr-bottom")!.getBoundingClientRect();
            const buttons = [...root.querySelectorAll(".gr-bottom button, #grBeadZone")];
            return reading.width >= frame.width - 2 &&
                reading.height > frame.height / 2 &&
                footer.top >= reading.bottom - 1 &&
                footer.bottom <= frame.bottom + 1 &&
                buttons.every(el => {
                    const rect = el.getBoundingClientRect();
                    return rect.top >= footer.top - 1 && rect.bottom <= footer.bottom + 1 &&
                        rect.left >= frame.left - 1 && rect.right <= frame.right + 1;
                });
        })).toBe(true);
        await expect.poll(async () => page.locator("#grScroll").evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(2);
        await expect(page.locator("#grBeadZone")).toBeVisible();
        await expect(page.locator("#grSkip")).toBeVisible();
        await expect(page.locator("#grNext")).toBeVisible();
    }
    await page.setViewportSize({ width: 844, height: 390 });
    await page.locator("#grPlus").click();
    await expect(page.locator("#grCountLabel")).toContainText("1");
    await page.locator("#grMinus").click();
    await expect(page.locator("#grCountLabel")).toContainText("0");
    await page.locator("#grSkip").click();
    await expect(page.locator(".gr-index")).toContainText("2 of 24");
});
