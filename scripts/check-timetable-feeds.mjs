// Read-only connectivity/shape audit; not a licence or local accuracy approval.
const countries = ["QA", "MY", "SG", "ID", "SA", "AE", "LK", "BN", "BA", "TR", "AL"];
const fields = ["fajr", "syuruk", "dhuhr", "asr", "maghrib", "isha"];
const month = process.argv[2] || new Date().toISOString().slice(0, 7);
if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) throw Error("Use YYYY-MM");
const [year, m] = month.split("-").map(Number);
const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
const expected = Array.from(
    { length: days },
    (_, i) => month + "-" + String(i + 1).padStart(2, "0"),
);
let failed = false;
for (const country of countries) {
    try {
        const res = await fetch(
            "https://simplesolat-data.netlify.app/prayer-times/" + country + "/" + month + ".json",
            { signal: AbortSignal.timeout(20000) },
        );
        if (!res.ok) throw Error("HTTP " + res.status);
        const data = await res.json();
        const zones = Object.entries(data);
        if (!zones.length) throw Error("No zones");
        let provisional = 0;
        for (const [zone, rows] of zones) {
            if (
                !Array.isArray(rows) ||
                rows.length !== days ||
                new Set(rows.map((r) => r.date)).size !== days ||
                !expected.every((d) => rows.some((r) => r.date === d))
            )
                throw Error(zone + ": incomplete or duplicate dates");
            for (const r of rows) {
                if (r.provisional) provisional++;
                const times = fields.map((k) => {
                    const s = r[k];
                    if (typeof s !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) return NaN;
                    const [h, m] = s.split(":").map(Number);
                    return h * 60 + m;
                });
                if (!times.every((v, i) => Number.isFinite(v) && (i === 0 || v > times[i - 1])))
                    throw Error(zone + " " + r.date + ": invalid prayer order");
            }
        }
        console.log(
            country,
            "PASS shape:",
            zones.length,
            "zones;",
            provisional,
            "provisional days; permissions and accuracy still pending",
        );
    } catch (e) {
        failed = true;
        console.error(country, "FAIL:", e.message);
    }
}
if (failed) process.exitCode = 1;
