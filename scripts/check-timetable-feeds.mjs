// Read-only checks of the four-country production API.
// Usage: node scripts/check-timetable-feeds.mjs 2027-01-01
const date = process.argv[2] || new Date().toISOString().slice(0, 10);
if (!/^20\d{2}-\d{2}-\d{2}$/.test(date)) throw Error("Use YYYY-MM-DD");
const cities = [
    "Melbourne", "Sydney", "Brisbane", "Perth", "Adelaide", "Hobart", "Darwin", "Canberra",
    "Broken Hill", "Lord Howe Island", "Eucla",
    "Colombo", "Jaffna", "Vavuniya", "Mannar", "Anuradhapura", "Kurunegala", "Kandy",
    "Batticaloa", "Trincomalee", "Badulla", "Ratnapura", "Galle", "Hambantota",
    "Riyadh", "Makkah", "Madinah", "Buraydah", "Dammam", "Abha", "Tabuk",
    "Hail", "Arar", "Jazan", "Najran", "Al Bahah", "Sakaka",
    "Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah",
];
const base = process.env.TIMETABLE_BASE_URL || "https://yawm-as-sunnah.vercel.app";
const fields = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
let failed = 0;
for (const city of cities) {
    try {
        const url = new URL("/api/prayer-timetables", base);
        url.search = new URLSearchParams({ city, date }).toString();
        const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
        if (!res.ok) throw Error("HTTP " + res.status);
        const row = await res.json();
        const values = fields.map((key) => row.times?.[key]);
        if (
            row.city !== city || row.date !== date || row.provisional !== false ||
            row.times?.valid !== true ||
            !values.every((value, i) => Number.isInteger(value) && value >= 0 &&
                value < 1440 && (i === 0 || value > values[i - 1]))
        ) throw Error("Invalid response");
        console.log(city, "PASS", row.source);
    } catch (error) {
        failed++;
        console.error(city, "FAIL", error.message);
    }
}
console.log(cities.length - failed + "/" + cities.length, "structurally valid; local accuracy and reuse approval not implied.");
if (failed) process.exitCode = 1;
