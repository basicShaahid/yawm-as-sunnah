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
        ["fajr", "Fajr Salah", fajr, s.date, "After Salah"],
        ["morning", "Morning adhkar", between(t.Fajr, t.Dhuhr), s.date, "24 recitations"],
        ["duha", "Duha Salah", between(t.Sunrise + 20, t.Dhuhr - 10), s.date, "After Duha"],
        ["dhuhr-before", "Dhuhr Sunnah", dhuhr, s.date, "Before Dhuhr"],
        ["dhuhr", s.weekday === "Friday" ? "Jumuʿah / Dhuhr Salah" : "Dhuhr Salah", dhuhr, s.date, "After Salah"],
        ["dhuhr-after", "Dhuhr Sunnah", dhuhr, s.date, "After Dhuhr"],
        ["asr", "Asr Salah", asr, s.date, "After Salah"],
        ["evening", "Evening adhkar", between(t.Asr, t.Isha), s.date, "24 recitations · until Isha"],
        ["maghrib", "Maghrib Salah", maghrib, s.date, "After Salah"],
        ["maghrib-after", "Maghrib Sunnah", maghrib, s.date, "After Maghrib"],
        ["isha", "Isha Salah", m >= t.Isha, s.date, "After Salah"],
        ["isha-after", "Isha Sunnah", m >= t.Isha, s.date, "After Isha"],
        ["witr", "Witr", night, s.nightKey, "Qunut and after Witr"],
    ];
    return rows.map(([id, title, active, date, label]) => ({ id, title, active, date, label }));
}
