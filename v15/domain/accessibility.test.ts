import { describe, it, expect } from "vitest";
import { readingPreferences, tapCounter } from "./accessibility";
describe("V16 accessibility preferences", () => {
    it("uses large text by default and clamps old smaller preferences", () => {
        expect(readingPreferences({ font: 28 })).toEqual({ font: 42, animate: false });
        expect(readingPreferences({})).toEqual({ font: 42, animate: false });
    });
    it("preserves larger text sizes", () => expect(readingPreferences({ font: 48 }).font).toBe(48));
    it("does not invent a count for unnumbered recitations", () =>
        expect(tapCounter(null, 0)).toBe(""));
    it("offers undo and an explicit tap control", () => {
        expect(tapCounter(33, 5)).toContain('id="grPlus"');
        expect(tapCounter(33, 5)).toContain('id="grMinus"');
    });
    it("disables the increment button when the count is reached", () =>
        expect(tapCounter(33, 100)).toContain('id="grPlus" disabled'));
    it("clamps invalid counts and rejects invalid targets", () => {
        expect(tapCounter(33, -4)).toContain(">0 <small>/ 33");
        expect(tapCounter(-1, 0)).toBe("");
    });
});
