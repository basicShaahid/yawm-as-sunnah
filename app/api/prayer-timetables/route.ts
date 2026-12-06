import { NextResponse } from "next/server";
import { providerZone } from "../../../v15/domain/provider-zones";
import { parseProviderDay } from "../../../v15/domain/provider-timetable";

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const date = params.get("date") || "";
    const city = params.get("city") || "";
    const school = params.get("school") || "0";
    if (
        !/^20\d{2}-\d{2}-\d{2}$/.test(date) ||
        date < "2026-01-01" ||
        !Number.isFinite(Date.parse(date + "T00:00:00Z")) ||
        new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date ||
        !["0", "1"].includes(school)
    ) {
        return NextResponse.json({ error: "Invalid date or Asr school" }, { status: 400 });
    }

    const zone = providerZone(city);
    if (!zone) {
        return NextResponse.json(
            { error: "Location outside the four-country directory" },
            { status: 400 },
        );
    }

    const headers = { "Cache-Control": "public, s-maxage=21600" };
    const read = async (url: string) => {
        const res = await fetch(url, {
            next: { revalidate: 21600 },
            signal: AbortSignal.timeout(6000),
        });
        if (!res.ok) throw Error("Provider unavailable");
        return res.json();
    };

    try {
        if (zone.country === "AU") {
            const [year, month, day] = date.split("-");
            const url = new URL(
                "https://api.aladhan.com/v1/timings/" + day + "-" + month + "-" + year,
            );
            url.search = new URLSearchParams({
                latitude: String(zone.latitude),
                longitude: String(zone.longitude),
                method: "3",
                school,
                timezonestring: zone.timezone,
            }).toString();
            const data = await read(url.toString());
            const t = data?.data?.timings;
            const meta = data?.data?.meta;
            const canonical = (tz: string) =>
                new Intl.DateTimeFormat("en", { timeZone: tz }).resolvedOptions().timeZone;
            if (
                data.code !== 200 ||
                data.data?.date?.gregorian?.date !== day + "-" + month + "-" + year ||
                !t ||
                !meta?.timezone ||
                canonical(meta.timezone) !== canonical(zone.timezone) ||
                meta.method?.id !== 3 ||
                meta.school !== (school === "1" ? "HANAFI" : "STANDARD")
            ) {
                throw Error("Wrong location, date or calculation settings");
            }
            const result = parseProviderDay(
                [
                    {
                        date,
                        fajr: t.Fajr,
                        syuruk: t.Sunrise,
                        dhuhr: t.Dhuhr,
                        asr: t.Asr,
                        maghrib: t.Maghrib,
                        isha: t.Isha,
                    },
                ],
                date,
            );
            if (!result) throw Error("Invalid calculated timetable");
            return NextResponse.json(
                {
                    ...zone,
                    city,
                    date,
                    source: "AlAdhan — MWL calculation (local validation pending)",
                    sourceUrl: url.toString(),
                    official: false,
                    calculated: true,
                    school,
                    ...result,
                },
                { headers },
            );
        }

        if (zone.country === "SA") {
            try {
                const direct = new URL(
                    "https://umqserv.kacst.gov.sa/api/v1/Prayer/GetPrayerByYear",
                );
                direct.search = new URLSearchParams({
                    lang: "en",
                    format: "24",
                    yg: date.slice(0, 4),
                    lat: String(zone.latitude),
                    lon: String(zone.longitude),
                    zone: "3",
                }).toString();
                const payload = await read(direct.toString());
                if (!Array.isArray(payload)) throw Error("Invalid government payload");
                const rows = payload.map((d) => ({
                    date: [
                        d.gregorianDate?.year,
                        String(d.gregorianDate?.month).padStart(2, "0"),
                        String(d.gregorianDate?.day).padStart(2, "0"),
                    ].join("-"),
                    fajr: d.prayerTimes?.fajr,
                    syuruk: d.prayerTimes?.sunrise,
                    dhuhr: d.prayerTimes?.dhuhr,
                    asr: d.prayerTimes?.asr,
                    maghrib: d.prayerTimes?.maghrib,
                    isha: d.prayerTimes?.isha,
                }));
                const result = parseProviderDay(rows, date);
                if (!result) throw Error("Invalid government timetable");
                return NextResponse.json(
                    {
                        ...zone,
                        city,
                        date,
                        source: "KACST / Umm al-Qura",
                        sourceUrl: direct.toString(),
                        official: true,
                        calculated: false,
                        ...result,
                    },
                    { headers },
                );
            } catch {
                // Explicitly labelled authority-source mirror, not a calculated replacement.
            }
        }

        const url =
            "https://simplesolat-data.netlify.app/prayer-times/" +
            zone.country +
            "/" +
            zone.zone +
            "/" +
            date.slice(0, 7) +
            ".json";
        const result = parseProviderDay(await read(url), date);
        if (!result || result.provisional) throw Error("Invalid or provisional timetable");
        return NextResponse.json(
            {
                ...zone,
                city,
                date,
                source: zone.authority + " via SimpleSolat",
                sourceUrl: url,
                official: false,
                calculated: false,
                ...result,
            },
            { headers },
        );
    } catch {
        return NextResponse.json(
            { error: "Provider timetable unavailable for this city and date" },
            { status: 503 },
        );
    }
}
