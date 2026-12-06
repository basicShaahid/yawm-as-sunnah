import { describe, it, expect } from "vitest";
import { httpsLink, validTimezone, safeRoute } from "./security";
describe("security boundaries", () => {
    it("accepts HTTPS evidence links", () =>
        expect(httpsLink("https://sunnah.com/bukhari:1")).toBe("https://sunnah.com/bukhari:1"));
    it("rejects active or invalid link schemes", () => {
        for (const value of [
            "javascript:alert(1)",
            "data:text/html,test",
            "http://example.com",
            "//example.com",
            null,
        ])
            expect(httpsLink(value)).toBe("#");
    });
    it("rejects credential-bearing URLs", () =>
        expect(httpsLink("https://user:pass@example.com")).toBe("#"));
    it("handles corrupted saved timezones", () =>
        expect(validTimezone("not-a-timezone", "UTC")).toBe("UTC"));
    it("preserves valid timezones", () =>
        expect(validTimezone("Asia/Dubai", "UTC")).toBe("Asia/Dubai"));
    it("rejects inherited route properties", () => {
        const routes = { home: "Today", duas: "Duas" };
        for (const hash of ["#constructor", "#__proto__", "#toString", "#unknown"])
            expect(safeRoute(routes, hash, "Today")).toBe("Today");
        expect(safeRoute(routes, "#duas", "Today")).toBe("Duas");
    });
});
