// Official MUIS open dataset. Data from 2026 onward uses 24-hour local times.
import { names, type Times } from "./prayer";
const columns = ["Subuh", "Syuruk", "Zohor", "Asar", "Maghrib", "Isyak"] as const;
export const muisDataset = "d_a6a206cba471fe04b62dd886ef5eaf22";
export function parseMuisRow(row: Record<string, unknown>, date: string): Times | null {
    if (row.Date !== date || date < "2026-01-01") return null;
    const values = columns.map((k) => {
        const v = row[k];
        if (typeof v !== "string" || !/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(v)) return NaN;
        const [h, m, s = 0] = v.split(":").map(Number);
        return s === 0 ? h * 60 + m : NaN;
    });
    if (!values.every((v, i) => Number.isFinite(v) && (i === 0 || v > values[i - 1]))) return null;
    return { ...Object.fromEntries(names.map((k, i) => [k, values[i]])), valid: true } as Times;
}
