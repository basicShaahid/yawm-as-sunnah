import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
    testDir: "./v15/e2e",
    timeout: 60000,
    fullyParallel: true,
    retries: process.env.CI ? 1 : 0,
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        baseURL: "http://127.0.0.1:3000",
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
        serviceWorkers: "allow",
    },
    webServer: {
        command: "npm run start -- --hostname 127.0.0.1",
        url: "http://127.0.0.1:3000",
        reuseExistingServer: !process.env.CI,
        timeout: 90000,
    },
    projects: [
        { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "desktop-firefox", use: { ...devices["Desktop Firefox"] } },
        { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
        { name: "mobile-webkit", use: { ...devices["iPhone 13"] } },
    ],
});
