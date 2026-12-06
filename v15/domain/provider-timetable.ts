import { names, type Times } from "./prayer";
const fields = ["fajr", "syuruk", "dhuhr", "asr", "maghrib", "isha"] as const;
export function parseProviderDay(
    value: unknown,
    date: string,
): { times: Times; provisional: boolean } | null {
    if (!Array.isArray(value)) return null;
    const rows = value.filter((r) => r && typeof r === "object" && r.date === date);
    if (rows.length !== 1) return null;
    const row = rows[0];
    if (row.provisional !== undefined && typeof row.provisional !== "boolean") return null;
    const values = fields.map((k) => {
        const s = row[k];
        if (typeof s !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) return NaN;
        const [h, m] = s.split(":").map(Number);
        return h * 60 + m;
    });
    if (!values.every((v, i) => Number.isFinite(v) && (i === 0 || v > values[i - 1]))) return null;
    return {
        times: { ...Object.fromEntries(names.map((k, i) => [k, values[i]])), valid: true } as Times,
        provisional: row.provisional === true,
    };
}
export function validProviderTimes(value: unknown): value is Times {
    if (!value || typeof value !== "object") return false;
    const t = value as Times;
    return (
        t.valid === true &&
        names.every(
            (k, i) =>
                Number.isInteger(t[k]) &&
                t[k] >= 0 &&
                t[k] < 1440 &&
                (i === 0 || t[k] > t[names[i - 1]]),
        )
    );
}
