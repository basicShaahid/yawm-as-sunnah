import { describe, expect, it } from "vitest";
import { dailyOrderV17, dailyWindows } from "./daily-windows";
import { classify, type Times } from "./prayer";
import { buildDailyRecitations, referenceEvening, referenceMorning } from "../../src/data/daily-recitations";
import { db } from "../../src/data/recitations";
const t: Times = { Fajr: 330, Sunrise: 420, Dhuhr: 780, Asr: 960, Maghrib: 1140, Isha: 1210, valid: true };
const at = (m: number) => dailyWindows(classify("2026-12-08", m, t, t, t));
describe("V17 daily sequence", () => {
    it("keeps exactly the requested order", () => expect(at(500).map(x => x.id)).toEqual(dailyOrderV17));
    it("keeps evening from Asr through Maghrib, but not Isha", () => {
        for (const [m, active] of [[959,false],[960,true],[1140,true],[1209,true],[1210,false]] as const)
            expect(at(m).find(x => x.id === "evening")?.active).toBe(active);
    });
    it("keeps Duha outside sunrise and midday buffers", () => {
        expect(at(439).find(x => x.id === "duha")?.active).toBe(false);
        expect(at(440).find(x => x.id === "duha")?.active).toBe(true);
        expect(at(770).find(x => x.id === "duha")?.active).toBe(false);
    });
    it("resolves every reference item and keeps both collections at 24 unique items", () => {
        const records = buildDailyRecitations(db);
        for (const ids of [referenceMorning, referenceEvening]) {
            expect(ids).toHaveLength(24);
            expect(new Set(ids).size).toBe(24);
            for (const id of ids) {
                const d = records.find(x => x.id === id);
                expect(d?.arab.length, id).toBeGreaterThan(0);
                expect(d?.translation.length, id).toBeGreaterThan(0);
                expect(d?.sourceUrl, id).toMatch(/^https:/);
                expect(d?.n, id).toBeGreaterThan(0);
            }
        }
        expect(records.find(x => x.id === "v17-e-tahlil")?.n).toBe(10);
        expect(records.find(x => x.id === "v17-m-tahlil")?.n).toBe(100);
        expect(records.find(x => x.id === "v17-e-baqarah-end")?.n).toBe(1);
        expect(records.find(x => x.id === "v17-e-ushhiduka")?.grade).toContain("weak");
        expect(new Set(records.map(x => x.id)).size).toBe(records.length);
    });
});
