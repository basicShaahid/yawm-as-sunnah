import { describe, it, expect } from "vitest";
import { db, refs, dua, post, morn, eve, sleep } from "../../src/data/recitations";
import { extendRecitations } from "../../src/data/extended-recitations";
import { prayerGuides, phrases, steps } from "../../src/data/prayer-guide";
describe("religious data schema", () => {
    it("keeps unique source-linked recitation identifiers and valid counts", () => {
        expect(new Set(db.map((d) => d.id)).size).toBe(db.length);
        for (const d of db) {
            expect(d.arab.length).toBeGreaterThan(0);
            expect(d.translation.length).toBeGreaterThan(0);
            expect(refs[d.book]).toBeTruthy();
            expect(d.n === null || (Number.isInteger(d.n) && d.n > 0)).toBe(true);
        }
    });
    it("keeps every default collection reference resolvable", () => {
        const ids = new Set(db.map((d) => d.id));
        for (const id of [...post, ...morn, ...eve, ...sleep]) expect(ids.has(id), id).toBe(true);
    });
    it("retains all 124 source records, including optional collections", () => {
        extendRecitations(db, dua);
        expect(db.length).toBe(124);
        expect(new Set(db.map((d) => d.id)).size).toBe(db.length);
    });
    it("keeps the extended collections idempotent", () => {
        extendRecitations(db, dua);
        expect(extendRecitations(db, dua)).toBe(0);
    });
    it("resolves each prayer-guide phrase index", () => {
        for (const [, , indices] of steps) for (const i of indices) expect(phrases[i]).toBeTruthy();
        expect(Object.keys(prayerGuides).length).toBeGreaterThan(10);
    });
});
