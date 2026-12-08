import { sunnahGuides } from "./sunnah-guides";
import { describe, expect, it } from "vitest";
import { dailyOrderV17, dailyWindows, priorityCircles, timeTestPresets } from "./daily-windows";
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

describe("V17 priority circles", () => {
    const view = (m: number, done: string[] = [], alternate = 0) => {
        const s = classify("2026-12-08", m, t, t, t);
        return priorityCircles(s, dailyWindows(s).map(p => ({ ...p, complete: done.includes(p.id) })), alternate);
    };
    it("keeps three featured circles and all twelve remaining steps", () => {
        for (const m of [0, 330, 419, 420, 450, 770, 780, 960, 1140, 1210]) {
            const v = view(m);
            expect(v.main).toHaveLength(3);
            expect(v.rest).toHaveLength(12);
            expect(new Set([...v.main, ...v.rest].map(p => p.id)).size).toBe(15);
        }
    });
    it("promotes the unfinished priority and respects prayer deadlines", () => {
        expect(view(330).priority).toBe("fajr-sunnah");
        expect(view(330, ["fajr-sunnah"]).priority).toBe("fajr");
        expect(view(415).priority).toBe("fajr");
        expect(view(1140).priority).toBe("maghrib");
        expect(view(1140).main.some(p => p.id === "evening" && p.active)).toBe(true);
    });
    it("does not pulse when all available recitations are complete", () => {
        expect(view(970, ["asr", "evening"]).priority).toBeNull();
    });
    it("allows another eligible night collection to occupy the third circle", () => {
        expect(view(1210).alternatives).toBe(1);
        expect(view(1210, [], 1).main.map(p => p.id)).toContain("tahajjud");
    });
});

describe("V17 time tester checkpoints", () => {
    it("uses selected timetable boundaries rather than fixed clock times", () => {
        const s = classify("2026-12-08", 600, t, t, t);
        const presets = timeTestPresets(s);
        expect(presets).toHaveLength(12);
        expect(presets.find(p => p.label === "Isha boundary")?.minute).toBe(t.Isha);
        expect(presets.find(p => p.label === "Last minute of evening adhkar")?.minute).toBe(t.Isha - 1);
        expect(presets.find(p => p.label.startsWith("Asr /"))?.minute).toBe(t.Asr);
        expect(presets.every(p => p.minute >= 0 && p.minute < 1440)).toBe(true);
        expect(timeTestPresets({...s, t: {...t, valid: false}})).toEqual([]);
    });
});

describe("V18 daily remembrance content", () => {
    it("distinguishes post-prayer dhikr from the Sunnah prayers", () => {
        const rows = at(960);
        for (const id of ["fajr", "dhuhr", "asr", "maghrib", "isha"]) {
            expect(rows.find(row => row.id === id)?.title).toMatch(/^After .* Dhikr$/);
        }
        expect(rows.find(row => row.id === "dhuhr-before")?.title).toBe("Before Dhuhr Sunnah");
        expect(rows.find(row => row.id === "dhuhr-after")?.title).toBe("After Dhuhr Sunnah");
    });
    it("links every Sunnah guide to sources and avoids invented fixed Isha recitation", () => {
        expect(Object.keys(sunnahGuides)).toHaveLength(8);
        for (const guide of Object.values(sunnahGuides)) {
            expect(guide?.rakats.length).toBeGreaterThan(0);
            expect(guide?.links.every(link => link.url.startsWith("https://"))).toBe(true);
        }
        expect(sunnahGuides["isha-after"]?.practice.join(" ")).toContain("No particular surah");
    });
});
