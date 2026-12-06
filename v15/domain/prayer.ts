import { Coordinates, CalculationMethod, PrayerTimes, Madhab, HighLatitudeRule } from "adhan";
import type { Location } from "./locations";
export const names = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type PrayerName = (typeof names)[number];
export type Fard = Exclude<PrayerName, "Sunrise">;
export type Times = Record<PrayerName, number> & { valid: boolean };
export type ClockState = {
    date: string;
    min: number;
    weekday: string;
    t: Times;
    stage: string;
    current: Fard | null;
    nightKey: string;
    upcoming: Fard;
    upcomingMin: number;
};
export function dateParts(now: Date, tz: string) {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: tz,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        weekday: "long",
    }).formatToParts(now);
    const get = (type: string) => parts.find((x) => x.type === type)?.value || "";
    return {
        date: get("year") + "-" + get("month") + "-" + get("day"),
        min: Number(get("hour")) * 60 + Number(get("minute")),
        weekday: get("weekday"),
    };
}
export function addDay(date: string, n: number) {
    const d = new Date(date + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
}
function ramadan(date: string, offset: number) {
    const d = new Date(addDay(date, 1 + offset) + "T12:00:00Z");
    const month = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        timeZone: "UTC",
        month: "numeric",
    })
        .formatToParts(d)
        .find((x) => x.type === "month");
    return Number(month?.value) === 9;
}
export function calculate(date: string, p: Location): Times {
    const [y, m, d] = date.split("-").map(Number);
    const method = {
        MWL: CalculationMethod.MuslimWorldLeague,
        ISNA: CalculationMethod.NorthAmerica,
        Egypt: CalculationMethod.Egyptian,
        Karachi: CalculationMethod.Karachi,
        Makkah: CalculationMethod.UmmAlQura,
        UAE: CalculationMethod.Dubai,
        Indonesia: CalculationMethod.Singapore,
        Malaysia: CalculationMethod.Karachi,
    }[p.method]();
    method.madhab = p.asr === 2 ? Madhab.Hanafi : Madhab.Shafi;
    method.highLatitudeRule = HighLatitudeRule.SeventhOfTheNight;
    if (p.method === "Makkah" && ramadan(date, p.hijriOffset)) method.ishaInterval = 120;
    const result = new PrayerTimes(
        new Coordinates(p.lat, p.lon),
        new Date(y, m - 1, d, 12),
        method,
    );
    const values = [
        result.fajr,
        result.sunrise,
        result.dhuhr,
        result.asr,
        result.maghrib,
        result.isha,
    ];
    const times = Object.fromEntries(
        names.map((k, i) => {
            const val = values[i];
            let minute = NaN;
            if (Number.isFinite(val.getTime())) {
                const local = dateParts(val, p.tz);
                const dayOffset =
                    (Date.parse(local.date + "T00:00:00Z") - Date.parse(date + "T00:00:00Z")) /
                    86400000;
                minute = local.min + dayOffset * 1440;
            }
            const override = p.manual[date]?.[k];
            if (override && /^([01]\d|2[0-3]):[0-5]\d$/.test(override)) {
                const [h, m] = override.split(":").map(Number);
                minute = h * 60 + m;
            }
            return [k, minute];
        }),
    ) as Record<PrayerName, number>;
    const order = names.map((k) => times[k]);
    return {
        ...times,
        valid:
            order.every((v, i) => Number.isFinite(v) && (i === 0 || v > order[i - 1])) &&
            times.Fajr >= 0 &&
            times.Isha < 1440,
    };
}
export function classify(
    date: string,
    min: number,
    t: Times,
    prev: Times,
    next: Times,
): ClockState {
    const weekday = new Date(date + "T12:00:00Z").toLocaleDateString("en-GB", {
        weekday: "long",
        timeZone: "UTC",
    });
    const last = prev.Maghrib - 1440 + ((1440 - prev.Maghrib + t.Fajr) * 2) / 3;
    const stage = !t.valid
        ? "Unavailable"
        : min < t.Fajr
          ? min >= last
              ? "Tahajjud"
              : "Night worship"
          : min < t.Sunrise
            ? "Fajr"
            : min < t.Sunrise + 20
              ? "Sunrise"
              : min < t.Dhuhr - 10
                ? "Duha"
                : min < t.Dhuhr
                  ? "Midday"
                  : min < t.Asr
                    ? "Dhuhr"
                    : min < t.Maghrib
                      ? "Asr"
                      : min < t.Isha
                        ? "Maghrib"
                        : "Isha";
    const fards: Fard[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
    const current = fards.includes(stage as Fard) ? (stage as Fard) : null;
    const upcoming = fards.find((k) => t[k] > min) || "Fajr";
    const upcomingMin = upcoming === "Fajr" && min >= t.Isha ? 1440 + next.Fajr : t[upcoming];
    return {
        date,
        min,
        weekday,
        t,
        stage,
        current,
        nightKey: min < t.Fajr ? addDay(date, -1) : date,
        upcoming,
        upcomingMin,
    };
}
export function clockState(date: string, min: number, p: Location) {
    return classify(
        date,
        min,
        calculate(date, p),
        calculate(addDay(date, -1), p),
        calculate(addDay(date, 1), p),
    );
}
export function fmt(min: number) {
    if (!Number.isFinite(min)) return "—";
    const m = ((min % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
}
