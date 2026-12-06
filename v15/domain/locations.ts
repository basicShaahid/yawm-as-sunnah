import { providerZones } from "./provider-zones";
import { z } from "zod";
export const cities: Record<string, readonly [number, number, string]> = Object.fromEntries(
    Object.entries(providerZones).map(([city, zone]) => [
        city,
        [zone.latitude, zone.longitude, zone.timezone] as const,
    ]),
);
export const methods = [
    "MWL",
    "ISNA",
    "Egypt",
    "Karachi",
    "Makkah",
    "UAE",
    "Indonesia",
    "Malaysia",
] as const;
export type Method = (typeof methods)[number];
export const locationSchema = z.object({
    city: z.string(),
    lat: z.number().min(-89.9).max(89.9),
    lon: z.number().min(-180).max(180),
    tz: z.string().refine((t) => {
        try {
            new Intl.DateTimeFormat("en", { timeZone: t });
            return true;
        } catch {
            return false;
        }
    }),
    method: z.enum(methods),
    asr: z.union([z.literal(1), z.literal(2)]),
    mode: z.enum(["auto", "manual"]),
    hijriOffset: z.number().int().min(-2).max(2).default(0),
    manual: z.record(z.string(), z.record(z.string(), z.string())).default({}),
});
export type Location = z.infer<typeof locationSchema>;
export function regionalMethod(tz: string): Method {
    if (tz === "Asia/Dubai") return "UAE";
    if (tz === "Asia/Riyadh") return "Makkah";
    if (["Asia/Kuala_Lumpur", "Asia/Kuching"].includes(tz)) return "Malaysia";
    if (["Asia/Jakarta", "Asia/Pontianak", "Asia/Makassar", "Asia/Jayapura"].includes(tz))
        return "Indonesia";
    if (tz === "Africa/Cairo") return "Egypt";
    if (["Asia/Karachi", "Asia/Dhaka"].includes(tz)) return "Karachi";
    if (tz.startsWith("America/")) return "ISNA";
    return "MWL";
}
export function cityLocation(city: string): Location {
    const [lat, lon, tz] = cities[city];
    return {
        city,
        lat,
        lon,
        tz,
        method: regionalMethod(tz),
        asr: 1,
        mode: "manual",
        hijriOffset: 0,
        manual: {},
    };
}
