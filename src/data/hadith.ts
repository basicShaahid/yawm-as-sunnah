// Curated references: original English summaries, not copied translations.
// Only Sahih al-Bukhari IDs cross-checked against Sunnah.com are included.
export type Teaching = {
    n: number;
    title: string;
    summary: string;
    stages: string[];
    tags: string;
};
export const teachings: Teaching[] = [
    {
        n: 1145,
        title: "The final third of the night",
        summary:
            "The Prophet ﷺ described the last third of the night as a special opportunity for supplication, asking Allah and seeking forgiveness.",
        stages: ["Tahajjud"],
        tags: "night prayer dua forgiveness",
    },
    {
        n: 6306,
        title: "The master supplication for forgiveness",
        summary:
            "The Prophet ﷺ taught Sayyid al-Istighfar and described its virtue when said with sincere conviction during the day or night.",
        stages: ["Fajr", "Sunrise", "Duha", "Asr", "Maghrib"],
        tags: "morning evening repentance istighfar",
    },
    {
        n: 1178,
        title: "The practice of Duha prayer",
        summary:
            "Abu Hurayrah reported that the Prophet ﷺ advised him to observe Duha, fast three days each month and pray Witr before sleeping.",
        stages: ["Duha"],
        tags: "morning duha voluntary salah",
    },
    {
        n: 5009,
        title: "Two verses for the night",
        summary:
            "The Prophet ﷺ taught that reciting the final two verses of Al-Baqarah at night suffices the reciter.",
        stages: ["Maghrib", "Isha", "Night worship", "Tahajjud"],
        tags: "night quran protection baqarah",
    },
    {
        n: 6311,
        title: "Prepare for sleep with wudu",
        summary:
            "The Prophet ﷺ taught Al-Baraʾ ibn Azib to perform ablution before sleeping, lie on his right side and supplicate to Allah.",
        stages: ["Isha", "Night worship"],
        tags: "bedtime sleep ablution",
    },
    {
        n: 6464,
        title: "Small deeds, consistently",
        summary:
            "The Prophet ﷺ encouraged sincere, balanced worship and taught that Allah loves consistent deeds, even when small.",
        stages: [],
        tags: "knowledge consistency habits deeds",
    },
    {
        n: 5376,
        title: "The etiquette of eating",
        summary:
            "The Prophet ﷺ instructed a young companion to mention Allah's name, eat using his right hand and eat from the food nearest him.",
        stages: [],
        tags: "food meal eating sunnah",
    },
    {
        n: 6405,
        title: "Two beloved phrases of remembrance",
        summary:
            "The Prophet ﷺ described two phrases of glorification as easy to say, weighty on the scales and beloved to Allah.",
        stages: [],
        tags: "dhikr tasbih praise knowledge",
    },
];

// The public dataset provides Arabic on demand; no random API selection or invented grades.
// Validate the collection's numbered record and render as text, never external HTML.
const base = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari/";
const cache = new Map<number, string>();
export async function fetchArabicHadith(n: number): Promise<string> {
    if (!teachings.some((h) => h.n === n)) throw new Error("Unknown reference");
    const cached = cache.get(n);
    if (cached !== undefined) return cached;
    for (const suffix of [".json", ".min.json"]) {
        const controller = new AbortController(),
            timer = setTimeout(() => controller.abort(), 6500);
        try {
            const response = await fetch(base + n + suffix, {
                signal: controller.signal,
                credentials: "omit",
                referrerPolicy: "no-referrer",
                redirect: "error",
            });
            if (!response.ok) continue;
            const raw = await response.text();
            if (raw.length > 100000) continue;
            const data: unknown = JSON.parse(raw);
            if (
                !data ||
                typeof data !== "object" ||
                !("hadiths" in data) ||
                !Array.isArray(data.hadiths)
            )
                continue;
            const item = data.hadiths.find(
                (h: unknown): h is { hadithnumber: number | string; text: string } =>
                    !!h &&
                    typeof h === "object" &&
                    "hadithnumber" in h &&
                    "text" in h &&
                    (typeof h.hadithnumber === "number" || typeof h.hadithnumber === "string") &&
                    Number(h.hadithnumber) === n &&
                    typeof h.text === "string",
            );
            if (item?.text && item.text.length < 20000) {
                cache.set(n, item.text);
                return item.text;
            }
        } catch {
        } finally {
            clearTimeout(timer);
        }
    }
    throw new Error("Hadith text unavailable");
}
export function orderedTeachings(stage: string, search = false) {
    return [...teachings]
        .filter((h) => search || !h.stages.length || h.stages.includes(stage))
        .sort((a, b) => Number(b.stages.includes(stage)) - Number(a.stages.includes(stage)));
}
