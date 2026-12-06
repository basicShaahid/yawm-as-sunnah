import { describe, it, expect } from "vitest";
import { parseMuisRow } from "./muis-timetable";
const date = "2026-12-07";
const row = {
    Date: date,
    Subuh: "05:40",
    Syuruk: "07:00",
    Zohor: "13:05",
    Asar: "16:25",
    Maghrib: "19:05",
    Isyak: "20:20",
};
describe("MUIS timetable parser", () => {
    it("maps official local 24-hour values to timeline minutes", () =>
        expect(parseMuisRow(row, date)).toEqual({
            Fajr: 340,
            Sunrise: 420,
            Dhuhr: 785,
            Asr: 985,
            Maghrib: 1145,
            Isha: 1220,
            valid: true,
        }));
    it("rejects missing and wrong-date rows", () => {
        expect(parseMuisRow({ ...row, Isyak: null }, date)).toBeNull();
        expect(parseMuisRow(row, "2026-12-08")).toBeNull();
    });
    it("rejects reversed, 12-hour, and malformed times", () => {
        expect(parseMuisRow({ ...row, Zohor: "01:05" }, date)).toBeNull();
        expect(parseMuisRow({ ...row, Asar: "25:00" }, date)).toBeNull();
    });
});
