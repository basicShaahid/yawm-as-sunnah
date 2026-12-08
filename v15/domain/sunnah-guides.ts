import type { DailyId } from "./daily-windows";

type Link = { label: string; url: string };
type Guide = { rakats: string; when: string; practice: string[]; links: Link[] };
const hadith = (label: string, path: string): Link => ({ label, url: "https://sunnah.com/" + path });
const quran = (label: string, path: string): Link => ({ label, url: "https://quran.com/" + path });
const freeRecitation = "After Al-Fatihah, choose Qur'an you know. No particular surah is established as a fixed prescription for this prayer in the sources checked.";
const rawatib = hadith("Bukhari 1180", "bukhari:1180");
const twelve = hadith("Tirmidhi 415", "tirmidhi:415");

export const sunnahGuides: Partial<Record<DailyId, Guide>> = {
    tahajjud: {
        rakats: "2 rak'ahs at a time",
        when: "After Isha and sleep, before Fajr; the last third of the night is especially virtuous.",
        practice: [
            "Pray in pairs. Choose Qur'an you can recite with concentration; there is no fixed surah for each pair.",
            "In one reported night prayer the Prophet ﷺ recited Al-Baqarah, An-Nisa and Al-Imran at a measured pace. This is an example, not a required sequence.",
            "Use the reported opening supplication and make dua in sujud. Finish with Witr if you have not already prayed it.",
        ],
        links: [hadith("Bukhari 1137", "bukhari:1137"), hadith("Muslim 772", "muslim:772"), hadith("Bukhari 1120", "bukhari:1120"), hadith("Bukhari 1145", "bukhari:1145"), hadith("Muslim 755a", "muslim:755a")],
    },
    "fajr-sunnah": {
        rakats: "2 rak'ahs",
        when: "After Fajr enters, before the obligatory Fajr prayer.",
        practice: [
            "Keep the two rak'ahs brief. A reported recitation is Al-Kafirun after Al-Fatihah in the first, and Al-Ikhlas after Al-Fatihah in the second.",
            "Another reported option is Qur'an 2:136 in the first and 3:52 or 3:64 in the second. These are alternatives, not additions to the first pair of surahs.",
        ],
        links: [hadith("Muslim 726", "muslim:726"), hadith("Muslim 727a", "muslim:727a"), hadith("Muslim 727b", "muslim:727b"), quran("Al-Kafirun", "109"), quran("Al-Ikhlas", "112"), quran("2:136", "2/136"), quran("3:52", "3/52"), quran("3:64", "3/64")],
    },
    duha: {
        rakats: "2 rak'ahs minimum; 4 is also reported",
        when: "After the sun has risen sufficiently until before midday; the later part of the morning is preferred.",
        practice: [
            freeRecitation,
            "Aishah reported four rak'ahs and additional rak'ahs as Allah willed. Two suffice for the reported charity of the joints.",
            "After Duha, the forgiveness supplication repeated one hundred times is reported in Al-Adab Al-Mufrad 619, graded sahih by Al-Albani. It is voluntary.",
        ],
        links: [hadith("Muslim 720", "muslim:720"), hadith("Muslim 719a", "muslim:719a"), hadith("Muslim 748", "muslim:748"), hadith("Al-Adab Al-Mufrad 619", "adab:619")],
    },
    "dhuhr-before": {
        rakats: "2 rak'ahs; 4 recommended for the 12-rawatib practice",
        when: "After Dhuhr enters, before the obligatory prayer. Friday/Jumu'ah practice has separate details.",
        practice: [freeRecitation, "Both two and four before Dhuhr are reported. For four, the Shafi'i practice is two pairs."],
        links: [rawatib, hadith("Bukhari 1182", "bukhari:1182"), twelve],
    },
    "dhuhr-after": {
        rakats: "2 rak'ahs",
        when: "After obligatory Dhuhr, before Asr. Friday/Jumu'ah practice has separate details.",
        practice: [freeRecitation, "Two after Dhuhr are part of the regular Sunnah prayers."],
        links: [rawatib, twelve],
    },
    "maghrib-after": {
        rakats: "2 rak'ahs",
        when: "After obligatory Maghrib, before Isha.",
        practice: [
            "The Prophet ﷺ prayed these two rak'ahs at home.",
            "Al-Kafirun then Al-Ikhlas are reported in Tirmidhi 431; the chain is described as gharib there, and Ibn Majah 1166 is graded weak by Darussalam. Reciting these surahs is permissible, but the app does not claim an undisputed fixed Sunnah for Maghrib.",
        ],
        links: [rawatib, hadith("Tirmidhi 431", "tirmidhi:431"), hadith("Ibn Majah 1166 (weak)", "ibnmajah:1166"), quran("Al-Kafirun", "109"), quran("Al-Ikhlas", "112")],
    },
    "isha-after": {
        rakats: "2 rak'ahs",
        when: "After obligatory Isha, before Fajr.",
        practice: ["The Prophet ﷺ prayed these two rak'ahs at home.", freeRecitation],
        links: [rawatib, twelve],
    },
    witr: {
        rakats: "1 rak'ah minimum (Shafi'i); 3 is a reported form",
        when: "After Isha until Fajr. Prefer the end of the night if confident of waking.",
        practice: [
            "For three rak'ahs, a reported recitation is Al-A'la, Al-Kafirun and Al-Ikhlas respectively after Al-Fatihah. In Shafi'i practice, two followed by one is a preferred form.",
            "The Shafi'i school recommends Qunut after rising from ruku in the last rak'ah during the second half of Ramadan; other schools differ.",
            "After Witr, recite Subhanal-Malikil-Quddus three times, lengthening the third.",
        ],
        links: [hadith("Bukhari 1137", "bukhari:1137"), hadith("Muslim 755a", "muslim:755a"), hadith("Nasa'i 1702", "nasai:1702"), hadith("Nasa'i 1699", "nasai:1699"), {label:"Shafi'i Qunut",url:"https://seekersguidance.org/answers/prayer-shafii-fiqh/what-can-i-read-in-the-qunut-of-witr-if-i-do-not-know-the-dua-that-the-prophet-allah-bless-him-and-give-him-peace-said/"}, quran("Al-A'la","87"), quran("Al-Kafirun","109"), quran("Al-Ikhlas","112")],
    },
};
