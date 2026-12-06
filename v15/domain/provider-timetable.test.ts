import { describe, it, expect } from "vitest";
import { parseProviderDay, validProviderTimes } from "./provider-timetable";
import { providerZone } from "./provider-zones";
const date = "2026-12-07",
    row = {
        date,
        fajr: "05:30",
        syuruk: "06:55",
        dhuhr: "13:00",
        asr: "16:20",
        maghrib: "19:00",
        isha: "20:15",
    };
describe("published prayer timetable", () => {
    it("maps six local times and validates the full order", () => {
        const r = parseProviderDay([row], date);
        expect(r?.times.Fajr).toBe(330);
        expect(validProviderTimes(r?.times)).toBe(true);
    });
    it("rejects wrong dates, duplicates, malformed or reversed entries", () => {
        expect(parseProviderDay([row], "2026-12-08")).toBeNull();
        expect(parseProviderDay([row, row], date)).toBeNull();
        expect(parseProviderDay([{ ...row, isha: "01:00" }], date)).toBeNull();
        expect(parseProviderDay([{ ...row, fajr: "5:30" }], date)).toBeNull();
    });
    it("preserves provisional flags and rejects invalid flags", () => {
        expect(parseProviderDay([{ ...row, provisional: true }], date)?.provisional).toBe(true);
        expect(parseProviderDay([{ ...row, provisional: "false" }], date)).toBeNull();
    });
    it("maps only explicit city zones", () => {
        expect(providerZone("Dubai")?.zone).toBe("AE32");
        expect(providerZone("Singapore")).toBeNull();
        expect(providerZone("Shah Alam")).toBeNull();
        expect(providerZone("__proto__")).toBeNull();
    });
});

it("covers the four target countries and all their regions", () => {
    expect(providerZone("Melbourne")?.country).toBe("AU");
    expect(providerZone("Eucla")?.timezone).toBe("Australia/Eucla");
    expect(providerZone("Broken Hill")?.timezone).toBe("Australia/Broken_Hill");
    expect(providerZone("Puttalam")?.zone).toBe("LK04");
    expect(providerZone("Riyadh")?.zone).toBe("SA1001");
    expect(providerZone("Fujairah")?.zone).toBe("AE52");
});
