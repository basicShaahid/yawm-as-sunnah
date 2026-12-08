import type { ClockState } from "./prayer";

// Display order and access windows are interface policy, not new fiqh rulings.
export const dailyOrderV17 = [
    "tahajjud", "fajr-sunnah", "fajr", "morning", "duha", "dhuhr-before", "dhuhr",
    "dhuhr-after", "asr", "evening", "maghrib", "maghrib-after", "isha", "isha-after", "witr",
] as const;
export type DailyId = (typeof dailyOrderV17)[number];
export type DailyWindow = { id: DailyId; title: string; active: boolean; date: string; label: string };
export function dailyWindows(s: ClockState): DailyWindow[] {
    if (!s.t.valid) return [];
    const t = s.t, m = s.min;
    const between = (a: number, b: number) => m >= a && m < b;
    const night = m >= t.Isha || m < t.Fajr;
    const fajr = between(t.Fajr, t.Sunrise);
    const dhuhr = between(t.Dhuhr, t.Asr);
    const asr = between(t.Asr, t.Maghrib);
    const maghrib = between(t.Maghrib, t.Isha);
    const rows: [DailyId, string, boolean, string, string][] = [
        ["tahajjud", "Tahajjud", night, s.nightKey, "Night prayer duas"],
        ["fajr-sunnah", "Fajr Sunnah", fajr, s.date, "Before Fajr fard"],
        ["fajr", "After Fajr Dhikr", fajr, s.date, "After Salah"],
        ["morning", "Morning adhkar", between(t.Fajr, t.Dhuhr), s.date, "24 recitations"],
        ["duha", "Duha Salah", between(t.Sunrise + 20, t.Dhuhr - 10), s.date, "After Duha"],
        ["dhuhr-before", "Before Dhuhr Sunnah", dhuhr, s.date, "Before Dhuhr"],
        ["dhuhr", s.weekday === "Friday" ? "After Jumuʿah / Dhuhr Dhikr" : "After Dhuhr Dhikr", dhuhr, s.date, "After Salah"],
        ["dhuhr-after", "After Dhuhr Sunnah", dhuhr, s.date, "After Dhuhr"],
        ["asr", "After Asr Dhikr", asr, s.date, "After Salah"],
        ["evening", "Evening adhkar", between(t.Asr, t.Isha), s.date, "24 recitations · until Isha"],
        ["maghrib", "After Maghrib Dhikr", maghrib, s.date, "After Salah"],
        ["maghrib-after", "Maghrib Sunnah", maghrib, s.date, "After Maghrib"],
        ["isha", "After Isha Dhikr", night, s.nightKey, "After Salah"],
        ["isha-after", "Isha Sunnah", night, s.nightKey, "After Isha"],
        ["witr", "Witr", night, s.nightKey, "Qunut and after Witr"],
    ];
    return rows.map(([id, title, active, date, label]) => ({ id, title, active, date, label }));
}

// Priority is a UI recommendation only: completing a collection does not mark Salah as prayed.
export type CirclePlan = DailyWindow & { complete: boolean };
export function priorityCircles<T extends CirclePlan>(s: ClockState, plans: T[], alternate = 0) {
    const unfinished = plans.filter((p) => p.active && !p.complete);
    const complete = plans.filter((p) => p.active && p.complete);
    const order: DailyId[] =
        s.stage === "Fajr" ? (s.t.Sunrise - s.min <= 10
            ? ["fajr", "fajr-sunnah", "morning"] : ["fajr-sunnah", "fajr", "morning"])
        : s.stage === "Dhuhr" ? (s.t.Asr - s.min <= 10
            ? ["dhuhr", "dhuhr-before", "dhuhr-after"] : ["dhuhr-before", "dhuhr", "dhuhr-after"])
        : s.stage === "Asr" ? ["asr", "evening"]
        : s.stage === "Maghrib" ? ["maghrib", "maghrib-after", "evening"]
        : s.stage === "Duha" || s.stage === "Sunrise" || s.stage === "Midday" ? ["morning", "duha"]
        : s.stage === "Tahajjud" ? ["tahajjud", "witr", "isha", "isha-after"]
        : ["isha", "isha-after", "witr", "tahajjud"];
    const rank = (p: T) => {
        const i = order.indexOf(p.id);
        return i === -1 ? 100 + dailyOrderV17.indexOf(p.id) : i;
    };
    unfinished.sort((a, b) => rank(a) - rank(b));
    complete.sort((a, b) => rank(a) - rank(b));
    const active = [...unfinished, ...complete];
    const main = active.slice(0, 2);
    const companions = active.slice(2);
    if (companions.length) main.push(companions[alternate % companions.length]);
    // At quiet boundaries, use upcoming locked circles rather than inventing extra content.
    const start = plans.findIndex((p) => p.active);
    const upcoming = [...plans.slice(Math.max(0, start)), ...plans.slice(0, Math.max(0, start))]
        .filter((p) => !p.active);
    for (const p of upcoming) {
        if (main.length === 3) break;
        main.push(p);
    }
    const ids = new Set(main.map((p) => p.id));
    return {
        main,
        rest: plans.filter((p) => !ids.has(p.id)),
        priority: unfinished[0]?.id ?? null,
        alternatives: Math.max(0, companions.length - 1),
    };
}

// Test-only checkpoints derived from the selected city's timetable.
export function timeTestPresets(s: ClockState): { label: string; minute: number }[] {
    const t = s.t;
    if (!t.valid) return [];
    const rows = [
        { label: "Tahajjud / Witr", minute: Math.max(0, t.Fajr - 30) },
        { label: "Fajr Sunnah / Fajr / morning adhkar", minute: t.Fajr },
        { label: "Fajr closing window", minute: Math.max(t.Fajr, t.Sunrise - 5) },
        { label: "Sunrise", minute: t.Sunrise },
        { label: "Duha / morning adhkar", minute: t.Sunrise + 20 },
        { label: "Before Dhuhr", minute: Math.max(t.Sunrise, t.Dhuhr - 5) },
        { label: "Dhuhr and both Sunnah prayers", minute: t.Dhuhr },
        { label: "Asr / evening adhkar", minute: t.Asr },
        { label: "Maghrib / evening adhkar", minute: t.Maghrib },
        { label: "Last minute of evening adhkar", minute: t.Isha - 1 },
        { label: "Isha boundary", minute: t.Isha },
        { label: "Isha Sunnah / Witr", minute: Math.min(t.Isha + 5, 1439) },
    ];
    return rows.filter((row) => Number.isInteger(row.minute) && row.minute >= 0 && row.minute < 1440);
}
