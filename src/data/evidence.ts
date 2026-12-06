// Published reference links and original short summaries, not a certification of this app.
// Only the entries below have been individually cross-checked in this update.
const base = "https://lifewithallah.com/dhikr-dua/main-adhkar/";
const after = base + "after-salah/",
    morning = base + "morning/",
    evening = base + "evening/";
const timing =
    "https://lifewithallah.com/articles/morning-evening/what-are-the-morning-and-evening-adhkar/";
const checked: Record<string, readonly [string, string, string]> = {
    forgive: [
        "After Salah",
        after,
        "Thawban reports seeking forgiveness three times after prayer (Muslim 591).",
    ],
    peace: [
        "After Salah",
        after,
        "The same report follows the forgiveness with this supplication (Muslim 591).",
    ],
    noWithholder: [
        "After Salah",
        after,
        "Al-Mughirah reports this remembrance following obligatory prayer (Bukhari 844).",
    ],
    sayyid: [
        "Morning adhkar",
        morning,
        "Bukhari 6306 describes this supplication during the day and night, with sincere conviction.",
    ],
    subhan34set: [
        "After Salah",
        after,
        "Muslim 596 reports 33 tasbih, 33 tahmid and 34 takbir after obligatory prayer.",
    ],
    hamd34set: ["After Salah", after, "Muslim 596 reports the 33/33/34 form."],
    takbir34set: ["After Salah", after, "Muslim 596 reports the 33/33/34 form."],
    knowledge: [
        "Qur’an 20:114",
        "https://quran.com/20/114",
        "A Qur’anic request for increased knowledge; no specific exam-time count is assigned.",
    ],
};
export type EvidenceInput = { id: string; book: string; num: string; cat: string };
export function evidenceFor(d: EvidenceInput) {
    const links: { label: string; url: string }[] = [],
        item = Object.hasOwn(checked, d.id) ? checked[d.id] : undefined;
    if (item) links.push({ label: item[0], url: item[1] });
    if (d.book === "quran" && /^\d+:\d+(?:[–-]\d+)?$/.test(d.num))
        links.push({
            label: "Read verse and tafsir on Quran.com",
            url: "https://quran.com/" + d.num.replace(":", "/").replace("–", "-"),
        });
    if (d.cat === "Morning / evening" || d.cat === "Morning" || d.cat === "Evening") {
        if (d.cat !== "Evening")
            links.push({ label: "Life With Allah · morning collection", url: morning });
        if (d.cat !== "Morning")
            links.push({ label: "Life With Allah · evening collection", url: evening });
        links.push({ label: "Published guidance on adhkar timing", url: timing });
    } else if (d.cat === "After Salah")
        links.push({ label: "Life With Allah · after Salah collection", url: after });
    if (!links.length)
        links.push({
            label: "Life With Allah · dhikr and dua library",
            url: "https://lifewithallah.com/dhikr-dua/",
        });
    return {
        note: item?.[2] || "",
        links: [...new Map(links.map((l) => [l.url, l])).values()],
        checked: !!item,
    };
}
