import { describe, it, expect } from "vitest";
import { cities, cityLocation } from "./locations";
import { calculate, clockState, classify, type Times } from "./prayer";
import { buildJourney, journeyReady, visibleJourney } from "./journey";
import type { ClockState } from "./prayer";
import type { Plan } from "./journey";
// Scheduling placeholders only: do not claim that recitation content has migrated.
function previewPlans(s: ClockState): Plan[] {
    const out: Plan[] = [];
    const add = (id: string, title: string, key: string) =>
        out.push({ id, title, key, kind: "Remembrance" });
    if (s.current)
        add(
            "post",
            "After " +
                (s.current === "Dhuhr" && s.weekday === "Friday" ? "Jumuʿah / Dhuhr" : s.current) +
                " Salah",
            s.date + "|post-" + s.current,
        );
    if (["Fajr", "Sunrise", "Duha"].includes(s.stage))
        add("morning", "Morning adhkar", s.date + "|morning");
    if (["Asr", "Maghrib"].includes(s.stage)) add("evening", "Evening adhkar", s.date + "|evening");
    if (["Isha", "Tahajjud", "Night worship"].includes(s.stage))
        add("witr", "After Witr", s.nightKey + "|after-witr");
    return out;
}

const times: Times = {
    Fajr: 300,
    Sunrise: 390,
    Dhuhr: 720,
    Asr: 930,
    Maghrib: 1080,
    Isha: 1200,
    valid: true,
};
describe("typed scheduling", () => {
    it("prioritises fard and does not pulse post-prayer before completion", () => {
        const s = classify("2026-12-04", 320, times, times, times);
        const i = buildJourney(
            s,
            previewPlans(s),
            () => ({ left: 1, total: 1 }),
            () => ({ done: false }),
        );
        expect(
            visibleJourney(i).secondary.some((x) => !x.optional) ||
                !visibleJourney(i).primary?.optional,
        ).toBe(true);
        expect(
            journeyReady(
                i.find((x) => x.plan?.id === "post"),
                i,
            ),
        ).toBe(false);
    });
    it("does not suggest bedtime at night", () => {
        const s = classify("2026-12-04", 270, times, times, times);
        expect(
            buildJourney(
                s,
                previewPlans(s),
                () => ({ left: 1, total: 1 }),
                () => ({ done: false }),
            ).some((x) => x.plan?.id === "bedtime"),
        ).toBe(false);
    });
    it("respects sunrise restriction", () =>
        expect(classify("2026-12-04", 395, times, times, times).stage).toBe("Sunrise"));
    it("validates all city winter timetables", () => {
        for (const city of Object.keys(cities))
            expect(calculate("2026-12-04", cityLocation(city)).valid, city).toBe(true);
    });
    it("uses saved manual overrides", () => {
        const p = cityLocation("Dubai");
        p.manual = { "2026-12-04": { Fajr: "05:30" } };
        expect(clockState("2026-12-04", 330, p).t.Fajr).toBe(330);
    });
});

describe("preserved scheduling regressions", () => {
    const state = (stage: string): ClockState => ({
        t: times,
        stage,
        current: (["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].includes(stage)
            ? stage
            : null) as ClockState["current"],
        date: "2026-11-29",
        nightKey: "2026-11-28",
        weekday: "Sunday",
        min: 0,
        upcoming: "Fajr",
        upcomingMin: 1440,
    });
    const plans: Plan[] = ["post", "morning", "evening", "witr", "wake", "bedtime"].map((id) => ({
        id,
        key: id,
        title: id,
        kind: "Remembrance",
    }));
    const progress = () => ({ left: 1, total: 1 }),
        empty = () => ({ done: false });
    const items = (stage: string) => buildJourney(state(stage), plans, progress, empty);
    const expected = {
        Fajr: "Fajr-before,Fajr-fard,recite-post,recite-morning",
        Dhuhr: "Dhuhr-before,Dhuhr-fard,recite-post,Dhuhr-after",
        Asr: "Asr-before,Asr-fard,recite-post,recite-evening",
        Maghrib: "Maghrib-before,Maghrib-fard,recite-post,Maghrib-after,recite-evening",
        Isha: "Isha-fard,recite-post,Isha-after",
    };
    for (const [stage, ids] of Object.entries(expected))
        it("preserves " + stage + " order", () =>
            expect(
                items(stage)
                    .map((x) => x.id)
                    .join(),
            ).toBe(ids),
        );
    it("skips optional before prayer without blocking fard", () => {
        const result = buildJourney(state("Fajr"), plans, progress, (k) => ({
            done: false,
            skipped: k.endsWith("Fajr-before"),
        }));
        expect(visibleJourney(result).primary?.id).toBe("Fajr-fard");
    });
    it("unlocks post-prayer dhikr only after fard", () => {
        const result = buildJourney(state("Fajr"), plans, progress, (k) => ({
            done: k.endsWith("Fajr-fard"),
            skipped: k.endsWith("Fajr-before"),
        }));
        expect(visibleJourney(result).primary?.id).toBe("recite-post");
        expect(result.find((x) => x.id === "Fajr-before")?.skipped).toBe(true);
        expect(
            journeyReady(
                result.find((x) => x.id === "recite-post"),
                result,
            ),
        ).toBe(true);
    });
    it("preserves night and Duha guides", () => {
        expect(items("Tahajjud")[0].guide).toBe("night");
        expect(items("Duha").some((x) => x.guide === "duha")).toBe(true);
    });
    it("does not suggest a Dhuhr-before action on Friday", () =>
        expect(
            buildJourney({ ...state("Dhuhr"), weekday: "Friday" }, plans, progress, empty).some(
                (x) => x.id === "Dhuhr-before",
            ),
        ).toBe(false));
    it("keeps waking and bedtime conditional", () => {
        for (const stage of ["Tahajjud", "Night worship", "Isha"])
            expect(items(stage).some((x) => ["recite-bedtime", "recite-wake"].includes(x.id))).toBe(
                false,
            );
        expect(items("Tahajjud").some((x) => x.id === "recite-witr")).toBe(false);
    });
    it("prioritises fard near its deadline and excludes Duha at sunrise", () => {
        expect(buildJourney({ ...state("Fajr"), min: 385 }, plans, progress, empty)[0].id).toBe(
            "Fajr-fard",
        );
        expect(items("Sunrise").some((x) => x.guide === "duha")).toBe(false);
    });
    it("marks ready and dependent circles accurately", () => {
        const active = items("Dhuhr");
        expect(
            journeyReady(
                active.find((x) => x.id === "Dhuhr-before"),
                active,
            ),
        ).toBe(true);
        expect(
            journeyReady(
                active.find((x) => x.id === "Dhuhr-fard"),
                active,
            ),
        ).toBe(true);
        expect(
            journeyReady(
                active.find((x) => x.id === "recite-post"),
                active,
            ),
        ).toBe(false);
        const prayed = buildJourney(state("Dhuhr"), plans, progress, (k) => ({
            done: k.endsWith("Dhuhr-fard"),
        }));
        expect(
            journeyReady(
                prayed.find((x) => x.id === "recite-post"),
                prayed,
            ),
        ).toBe(true);
        expect(
            journeyReady(
                prayed.find((x) => x.id === "Dhuhr-after"),
                prayed,
            ),
        ).toBe(true);
        expect(
            journeyReady(
                prayed.find((x) => x.id === "Dhuhr-fard"),
                prayed,
            ),
        ).toBe(false);
        const f = visibleJourney(items("Fajr"));
        expect(f.primary?.id).toBe("Fajr-before");
        expect(f.secondary.map((x) => x.id)).toEqual(["Fajr-fard", "recite-morning"]);
    });
});
