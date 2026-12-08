import { calculate, dateParts, addDay, classify } from "../v15/domain/prayer";
import { cities, cityLabel, cityOptions, regionalMethod, locationSchema } from "../v15/domain/locations";
import { providerZone } from "../v15/domain/provider-zones";
import { validProviderTimes } from "../v15/domain/provider-timetable";
import { createElement } from "react";
import { buildDailyRecitations, referenceMorning, referenceEvening } from "./data/daily-recitations";
import { dailyWindows, priorityCircles, timeTestPresets } from "../v15/domain/daily-windows";
import { sunnahGuides } from "../v15/domain/sunnah-guides";
import { JourneyHome } from "../v15/components/journey-home";
import { httpsLink, validTimezone, safeRoute } from "../v15/domain/security";
import { readingPreferences, tapCounter } from "../v15/domain/accessibility";
import { fitRecitation, releaseRecitationFit } from "./ui/recitation-fit.js";
import { renderDock, renderPage } from "../v15/runtime/react-mount";

("use strict");
import {
    buildJourney,
    visibleJourney,
    occasionChoices,
    nearPrayerBoundary,
} from "../v15/domain/journey";
import { prayerGuideHTML } from "./ui/prayer-guide.js";
import { localProof } from "./data/proof-library.ts";
import { extendRecitations } from "./data/extended-recitations.ts";
import { renderSettings } from "./ui/settings.js";
import { libraryBody, exploreItems, exploreBody, exploreDetail } from "./ui/discovery.js";
import { fetchArabicHadith } from "./data/hadith.ts";
import { evidenceFor } from "./data/evidence.ts";
import { refs, db, dua, quran, getDua, ids, post, morn, eve, sleep } from "./data/recitations.ts";
import { priorityFor, renderWorshipHome } from "./ui/worship-home.js";
const $ = (s) => document.querySelector(s),
    escapeHtml = (s) =>
        String(s ?? "").replace(
            /[&<>"']/g,
            (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
        );
let previewTime = null;
let apiPreview = null,
    apiPreviewRequest = 0,
    apiPreviewStatus = "Choose a mapped city to load provider prayer times.";
const store = {
    get(k, f) {
        try {
            return JSON.parse(localStorage.getItem(k)) ?? f;
        } catch {
            return f;
        }
    },
    set(k, v) {
        if (previewTime) return;
        try {
            localStorage.setItem(k, JSON.stringify(v));
        } catch {}
    },
};
const defaults = {
    city: "Custom",
    lat: null,
    lon: null,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    locationMode: "unset",
    method: "MWL",
    asr: 1,
    dark: true,
    translit: true,
    translation: true,
    font: 42,
    mode: "simple",
    homeView: "timeline",
    readingLayout: "scroll",
    visualEffects: false,
    priorityPulse: true,
    skyClock: true,
    skyMotion: true,
    ambientBackground: true,
    beadStyle: true,
    prayerArt: true,
    geometricPattern: true,
    keepAwake: false,
    idleReminder: false,
    developerMode: false,
    readerHand: "right",
    readerCounter: "slide",
    readerNav: "buttons",
    gestureSensitivity: "normal",
    tasbihVariant: "100",
    reminders: true,
    reminderMinutes: 15,
    hijriOffset: 0,
    manual: {},
};
let prefs = { ...defaults, ...store.get("yas-prefs", {}) },
    done = store.get("yas-done", {}),
    counts = store.get("yas-counts", {}),
    page = "Today",
    category = "All",
    query = "",
    selectedPrayer = "Fajr",
    focusStage = null,
    readerState = null,
    returnFocus = null;
// One accessible reading experience for all users; migrate old display preferences once.
if (!prefs.accessibleReaderV1) {
    prefs.visualEffects = false;
    prefs.idleReminder = false;
    prefs.accessibleReaderV1 = true;
}
delete prefs.easyMode;
prefs.font = readingPreferences(prefs).font;
// Restore the original bead experience once; retain future explicit choices.
if (!prefs.tasbeehV17) {
    prefs.readerCounter = "slide";
    prefs.tasbeehV17 = true;
}
if (!["slide", "tap"].includes(prefs.readerCounter)) prefs.readerCounter = "slide";
prefs.readerNav = "buttons";
// Asr calculation is independent of jurisprudential guidance.
delete prefs.madhhab;
// Old releases saved Melbourne even before a user selected a location. Do not silently reuse that default.
const previousLocation = store.get("yas-prefs", {});
// Migrate the old generic UAE automatic default once; explicit future method choices remain intact.
if (!prefs.uaeRegionalDefaultV1) {
    if (prefs.locationMode === "auto" && prefs.tz === "Asia/Dubai" && prefs.method === "MWL")
        prefs.method = "UAE";
    prefs.uaeRegionalDefaultV1 = true;
}
if (!prefs.malaysiaRegionalDefaultV1) {
    if (
        prefs.locationMode === "auto" &&
        ["Asia/Kuala_Lumpur", "Asia/Kuching"].includes(prefs.tz) &&
        prefs.method === "MWL"
    )
        prefs.method = "Malaysia";
    prefs.malaysiaRegionalDefaultV1 = true;
}
if (!previousLocation.locationMode) {
    const legacyDefault =
        previousLocation.city === "Melbourne" &&
        previousLocation.lat === -37.8136 &&
        previousLocation.lon === 144.9631 &&
        previousLocation.tz === "Australia/Melbourne" &&
        !Object.keys(previousLocation.manual || {}).length;
    if (
        Number.isFinite(previousLocation.lat) &&
        Number.isFinite(previousLocation.lon) &&
        !legacyDefault
    )
        prefs.locationMode = "manual";
    else
        prefs = {
            ...prefs,
            city: "Custom",
            lat: null,
            lon: null,
            tz: defaults.tz,
            locationMode: "unset",
            manual: {},
        };
}
prefs.tz = validTimezone(prefs.tz, defaults.tz);
if (!["auto", "manual", "unset"].includes(prefs.locationMode)) prefs.locationMode = "unset";
// Saudi evening Isha uses the Hijri date after sunset; moon-sighting differences can be overridden.
function calc(date, p) {
    const invalid = {
        Fajr: NaN,
        Sunrise: NaN,
        Dhuhr: NaN,
        Asr: NaN,
        Maghrib: NaN,
        Isha: NaN,
        valid: false,
        approximate: false,
    };
    if (p.locationMode === "unset" || !Number.isFinite(p.lat) || !Number.isFinite(p.lon))
        return invalid;
    const checked = locationSchema.safeParse({
        city: p.city,
        lat: p.lat,
        lon: p.lon,
        tz: p.tz,
        method: p.method,
        asr: Number(p.asr),
        mode: p.locationMode,
        hijriOffset: Number(p.hijriOffset || 0),
        manual: p.manual || {},
    });
    if (!checked.success) return invalid;
    try {
        return { ...calculate(date, checked.data), approximate: Math.abs(p.lat) > 48 };
    } catch {
        return invalid;
    }
}
function fmt(m) {
    if (!Number.isFinite(m)) return "—";
    m = ((Math.round(m) % 1440) + 1440) % 1440;
    let h = Math.floor(m / 60);
    return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
function clock(m) {
    return fmt(m).split(" ")[0] + " " + fmt(m).split(" ")[1];
}
function hijri(date) {
    try {
        const x = new Date(addDay(date, +prefs.hijriOffset) + "T12:00:00Z");
        return new Intl.DateTimeFormat("en-u-ca-islamic-civil", {
            timeZone: "UTC",
            day: "numeric",
            month: "long",
            year: "numeric",
        }).format(x);
    } catch {
        return "Hijri date unavailable";
    }
}
function state(now = new Date()) {
    let l = dateParts(now, prefs.tz);
    if (previewTime && arguments.length === 0) {
        l = {
            date: previewTime.date,
            min: previewTime.min,
            weekday: new Date(previewTime.date + "T12:00:00Z").toLocaleDateString("en-GB", {
                weekday: "long",
                timeZone: "UTC",
            }),
        };
    }
    const published =
        previewTime && apiPreview?.city === prefs.city && apiPreview?.date === l.date
            ? apiPreview
            : null;
    const t = published?.days[l.date] || calc(l.date, prefs),
        prev = published?.days[addDay(l.date, -1)] || calc(addDay(l.date, -1), prefs),
        next = published?.days[addDay(l.date, 1)] || calc(addDay(l.date, 1), prefs),
        m = l.min;
    const core = classify(l.date, m, t, prev, next);
    const last = prev.Maghrib - 1440 + ((1440 - prev.Maghrib + t.Fajr) * 2) / 3,
        tonight = t.Maghrib + ((1440 - t.Maghrib + next.Fajr) * 2) / 3,
        friday =
            (l.weekday === "Friday" && m < t.Maghrib) ||
            (l.weekday === "Thursday" && m >= t.Maghrib);
    return {
        ...core,
        ...l,
        t,
        prev,
        next,
        last,
        tonight,
        friday,
        timetableSource: published?.source || "Calculated estimates",
        hijriDate: hijri(m >= t.Maghrib ? addDay(l.date, 1) : l.date),
    };
}
const source = (book, num) => {
    if (book === "quran") return '<span class="source">Qur’an ' + escapeHtml(num) + "</span>";
    const url =
        book === "ahmad" || book === "nasaikubra"
            ? db.find((d) => d.book === book && d.num === num)?.sourceUrl
            : "https://sunnah.com/" + encodeURIComponent(book) + ":" + encodeURIComponent(num);
    return (
        '<a class="source" href="' +
        escapeHtml(httpsLink(url)) +
        '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml((refs[book] || book) + " " + num) +
        " ↗</a>"
    );
};
const task = (id, title, desc, kind, items = [], ref = null, night = false) => ({
    id,
    title,
    desc,
    kind,
    items,
    ref,
    night,
});
const raw = {
    Fajr: "2 before",
    Dhuhr: "2 or 4 before; 2 after",
    Asr: "Voluntary before (details differ)",
    Maghrib: "2 after",
    Isha: "2 after",
};
const fard = { Fajr: 2, Dhuhr: 4, Asr: 4, Maghrib: 3, Isha: 4 };
function basePrayerTasks(p, s) {
    const j = p === "Dhuhr" && s.weekday === "Friday";
    return [
        task(
            p + "-adhan",
            "When the Adhan is heard",
            "Respond to the call; read the supplication after it.",
            "Recommended",
            ["adhan"],
        ),
        ...(p === "Fajr" || p === "Dhuhr"
            ? [
                  task(
                      p + "-before",
                      p === "Fajr" ? "2 Sunnah rakʿahs before Fajr" : "Sunnah before Dhuhr",
                      j ? "Jumuʿah arrangements differ; see Friday guidance." : raw[p],
                      "Recommended",
                      [],
                      ["muslim", "728a"],
                  ),
              ]
            : []),
        task(
            p + "-fard",
            j ? "Jumuʿah / Dhuhr" : p + " prayer",
            j
                ? "Attend Jumuʿah if required of you; otherwise pray Dhuhr."
                : `${fard[p]} obligatory rakʿahs. Pray within its time; do not delay unnecessarily.`,
            "Obligatory when applicable",
            [],
            ["bukhari", "46"],
        ),
        task(
            p + "-post",
            "Post-" + p + " adhkar",
            "After completing the obligatory prayer, not merely when its time starts.",
            "Recommended",
            post,
        ),
        ...(["Dhuhr", "Maghrib", "Isha"].includes(p)
            ? [
                  task(
                      p + "-after",
                      "Sunnah after " + p,
                      j
                          ? "Follow your Jumuʿah guidance."
                          : "2 rakʿahs; other reported variations exist.",
                      "Recommended",
                      [],
                      ["muslim", "728a"],
                  ),
              ]
            : []),
    ];
}
function nightTasks(s) {
    return [
        task(
            "night-wake",
            "Dua upon waking",
            "When you wake from sleep.",
            "Situational",
            ["wake", "nightAwake"],
            null,
            true,
        ),
        task(
            "night-prayer",
            "Tahajjud / night prayer",
            "Pray voluntary night prayer in pairs. The final third is particularly virtuous.",
            "Recommended",
            [],
            ["bukhari", "1145"],
            true,
        ),
        task(
            "witr",
            "Witr prayer",
            "After Isha and before Fajr. If already prayed tonight, do not repeat it.",
            "Recommended",
            [],
            ["muslim", "755a"],
            true,
        ),
        task(
            "after-witr",
            "After Witr",
            "Only after actually completing Witr.",
            "Recommended",
            ["afterWitr"],
            null,
            true,
        ),
    ];
}
function stageTasks(stage, s) {
    if (stage === "Tahajjud" || stage === "Night worship") return nightTasks(s);
    if (stage === "Sunrise" || stage === "Midday")
        return [
            task(
                "restricted-" + stage,
                "Remember Allah",
                "This is a restricted time for ordinary voluntary Salah. Details differ by school; consult your teacher.",
                "Guidance",
                [],
            ),
        ];
    if (stage === "Duha")
        return [
            task(
                "duha",
                "Duha prayer",
                "Begin after the sun has risen sufficiently; finish before midday. At least two rakʿahs.",
                "Recommended",
                [],
                ["muslim", "720"],
            ),
            task(
                "morning",
                "Morning adhkar",
                "If still appropriate according to your teacher’s guidance.",
                "Recommended",
                morn,
            ),
            task("food", "Before eating", "Only when you are about to eat.", "Situational", [
                "food",
            ]),
        ];
    if (stage === "Bedtime")
        return [
            task(
                "sleep",
                "Bedtime adhkar",
                "When preparing for sleep.",
                "Recommended",
                [...sleep, "unseen"],
                null,
                true,
            ),
            task(
                "ayatkursi",
                "Ayat al-Kursi",
                "Recite Qur’an 2:255 before sleeping.",
                "Recommended",
                ["kursi"],
                ["bukhari", "2311"],
                true,
            ),
            task(
                "threequls",
                "Al-Ikhlas, Al-Falaq and An-Nas",
                "Recite the three surahs, blow into your cupped hands and wipe the body as described in the source.",
                "Recommended",
                ["ikhlas", "falaq", "nas"],
                ["bukhari", "5017"],
                true,
            ),
            task(
                "lastbaqarah",
                "Last two verses of Al-Baqarah",
                "Recite Qur’an 2:285–286 at night.",
                "Recommended",
                ["baqarah285", "baqarah286"],
                ["bukhari", "5009"],
                true,
            ),
            task(
                "sleep-final",
                "Final supplication before sleep",
                "After other bedtime recitations.",
                "Recommended",
                ["sleepSubmit"],
                null,
                true,
            ),
        ];
    if (fard[stage]) {
        let a = prayerTasks(stage, s);
        if (stage === "Fajr")
            a.push(
                task(
                    "fajr-provision",
                    "Dua after Fajr",
                    "After the obligatory Fajr prayer.",
                    "Recommended",
                    ["fajrProvision"],
                ),
                task(
                    "morning",
                    "Morning adhkar",
                    "Established morning remembrance; recite at your own pace.",
                    "Recommended",
                    morn,
                ),
            );
        if (stage === "Asr" || stage === "Maghrib")
            a.push(
                task(
                    "evening",
                    "Evening adhkar",
                    "The exact preferred window differs among scholars.",
                    "Recommended",
                    eve,
                ),
            );
        if (stage === "Isha") a.push(...nightTasks(s).slice(2), ...stageTasks("Bedtime", s));
        return a;
    }
    return [];
}
function taskKey(t, s) {
    return (t.night || t.id.startsWith("Isha-") ? s.nightKey : s.date) + "|" + t.id;
}
function oldTasksHTML(tasks, s) {
    return tasks.length
        ? tasks
              .map(
                  (t) =>
                      `<div class="task">${prefs.homeView === "checklist" ? `<button class="check ${done[taskKey(t, s)] ? "done" : ""}" data-check="${escapeHtml(taskKey(t, s))}" aria-label="${done[taskKey(t, s)] ? "Unmark" : "Mark complete"} ${escapeHtml(t.title)}">${done[taskKey(t, s)] ? "✓" : "○"}</button>` : ""}<div class="info"><button class="open" data-task="${escapeHtml(t.id)}"><div class="tag">${escapeHtml(t.kind)}</div><h3>${escapeHtml(t.title)}</h3><div class="small">${escapeHtml(t.desc)}</div></button>${t.ref ? source(...t.ref) : ""}</div>${t.items.length ? `<button type="button" class="primary start-reader" data-task="${t.id}" aria-label="Start reciting — ${escapeHtml(t.title)}"><svg class="cta-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1Z M12 6v14"/></svg><span class="cta-label"><span class="cta-main">Start reciting</span><span class="cta-sub">Open guided reader</span></span><span aria-hidden="true">›</span></button>` : ""}</div>`,
              )
              .join("")
        : '<div class="empty">No time-based recommendations available. Check Settings.</div>';
}
function timeline(s) {
    let t = s.t;
    return [
        ["Tahajjud", s.last],
        ["Fajr", t.Fajr],
        ["Sunrise", t.Sunrise],
        ["Duha", t.Sunrise + 20],
        ["Dhuhr", t.Dhuhr],
        ["Asr", t.Asr],
        ["Maghrib", t.Maghrib],
        ["Isha", t.Isha],
        ["Bedtime", NaN],
    ];
}
function fridayTasks(s) {
    let a = [
        task(
            "friday-salawat",
            "Increase salawat",
            "There is no fixed Friday repetition count in this report.",
            "Recommended",
            ["salawat"],
        ),
        task(
            "friday-ghusl",
            "Prepare for Jumuʿah",
            "Ghusl, cleanliness and attending the mosque early; see the report.",
            "Friday guidance",
            [],
            ["bukhari", "883"],
        ),
        task(
            "friday-dua",
            "Seek the hour of acceptance",
            s.weekday === "Friday" && s.stage === "Asr"
                ? "Increase personal supplication after Asr, especially in the final part before sunset. Scholars differ about the precise hour; no particular dua or count is required."
                : "Make sincere personal supplications on Friday. The precise hour is disputed.",
            "Recommended",
            [],
            s.weekday === "Friday" && s.stage === "Asr" ? ["abudawud", "1048"] : ["bukhari", "935"],
        ),
    ];
    return a;
}
delete prefs.depth;
let favorites = store.get("yas-favorites", {}),
    feedCounts = {},
    compactFeed = prefs.readingLayout === "compact";
let visibleTasks = [];
const sectionState = new Map();
let sectionScope = "";
function setTasks(t) {
    visibleTasks = t;
    return tasksHTML(t, state());
}
function duration(m) {
    m = Math.max(0, Math.ceil(m));
    return `${m >= 60 ? Math.floor(m / 60) + "h " : ""}${m % 60}m`;
}
function prayerWindow(s) {
    if (!s.t.valid) return null;
    let t = s.t,
        m = s.min,
        p = s.current,
        end,
        start,
        preferred = null;
    if (m < t.Fajr) {
        if (!s.prev.valid) return null;
        p = "Isha";
        start = s.prev.Isha - 1440;
        end = t.Fajr;
        preferred = s.prev.Maghrib - 1440 + (1440 - s.prev.Maghrib + t.Fajr) / 3;
    } else if (p === "Isha") {
        if (!s.next.valid) return null;
        start = t.Isha;
        end = 1440 + s.next.Fajr;
        preferred = t.Maghrib + (end - t.Maghrib) / 3;
    } else if (p) {
        start = t[p];
        end = t[{ Fajr: "Sunrise", Dhuhr: "Asr", Asr: "Maghrib", Maghrib: "Isha" }[p]];
    } else return null;
    return { p, start, end, preferred };
}
function viewSwitch() {
    return `<div class="view-switch" role="group" aria-label="Home view"><button data-view="timeline" aria-pressed="${prefs.homeView === "timeline"}">Timeline</button><button data-view="checklist" aria-pressed="${prefs.homeView === "checklist"}">Checklist</button></div>`;
}
function windowHTML(s) {
    let w = prayerWindow(s);
    if (!w)
        return `<div class="panel window-card"><h3>${s.t.valid ? "No current obligatory prayer window" : "Prayer times unavailable"}</h3><p class="small">${s.t.valid ? "Next prayer: " + s.upcoming + " at " + fmt(s.upcomingMin) : "Confirm your local mosque timetable in Settings."}</p></div>`;
    let left = w.end - s.min;
    return `<div class="panel window-card"><div class="row between"><div><div class="eyebrow">Current prayer window</div><h2>${w.p === "Dhuhr" && s.weekday === "Friday" ? "Dhuhr / Jumuʿah" : w.p}</h2><div class="small">${fmt(w.start)} – ${fmt(w.end)}${w.end >= 1440 ? " tomorrow" : ""}</div></div><div class="window-left"><strong>${duration(left)}</strong><div class="small">remaining</div></div></div><div class="progress"><div style="width:${Math.max(0, Math.min(100, ((s.min - w.start) / (w.end - w.start)) * 100))}%"></div></div><p class="small">${false ? `Shafiʿi: preferred time ends around ${fmt(w.preferred)}${w.preferred >= 1440 ? " tomorrow" : ""}. ${s.min >= w.preferred ? "The later permissible window remains. " : ""}Pray promptly; other schools differ. <a href="https://seekersguidance.org/answers/prayer-shafii-fiqh/when-does-the-time-for-isha-end/" target="_blank" rel="noopener">Fiqh source ↗</a>` : w.p === "Isha" ? "Pray promptly. The preferred and necessity windows differ by madhhab; follow local scholarly guidance." : w.p === "Asr" ? "Pray before the sun turns pale; do not wait until sunset." : "If you have not prayed, pray within the window without unnecessary delay."} ${source("muslim", "612d")}</p></div>`;
}
function generalTasks(stage) {
    if (
        !["Fajr", "Duha", "Dhuhr", "Asr", "Maghrib", "Isha", "Tahajjud", "Night worship"].includes(
            stage,
        )
    )
        return [];
    return [
        task(
            "quran-general",
            "Read any portion of the Qur’an",
            "General Qur’an recitation, not a prescribed surah for this particular time.",
            "General worship",
        ),
        task(
            "dhikr-general",
            "Remember Allah and make dua",
            "Make personal supplications, seek forgiveness or recite general dhikr. No special time-specific count is assigned.",
            "General worship",
        ),
    ];
}
function basePeriodTasks(stage, s) {
    let a = stageTasks(stage, s);
    if (stage === "Night worship" || stage === "Tahajjud") {
        a = [
            ...prayerTasks("Isha", s)
                .filter(
                    (t) => t.id === "Isha-fard" || t.id === "Isha-post" || t.id === "Isha-after",
                )
                .map((t) => ({
                    ...t,
                    night: true,
                    desc:
                        "If you have not yet prayed Isha, prioritise it before Fajr. " +
                        (t.id === "Isha-fard" ? "" : "This follows actually praying Isha."),
                })),
            ...a,
        ];
    }
    if (stage === "Isha") {
        a = a.filter(
            (t) =>
                !["sleep", "ayatkursi", "threequls", "lastbaqarah", "sleep-final"].includes(t.id),
        );
    }
    if (stage === "Maghrib" || stage === "Isha")
        a.push(
            task(
                "lastbaqarah",
                "Last two verses of Al-Baqarah",
                "Qur’an 2:285–286 may be recited at night; not specifically tied to this prayer.",
                "Night recitation",
                ["baqarah285", "baqarah286"],
                ["bukhari", "5009"],
                true,
            ),
        );
    return [...a, ...generalTasks(stage)];
}
const periodNames = {
    Tahajjud: "Tahajjud",
    Fajr: "Fajr",
    Sunrise: "Sunrise",
    Duha: "Duha",
    Midday: "Midday pause",
    Dhuhr: "Dhuhr",
    Asr: "Asr",
    Maghrib: "Maghrib",
    Isha: "Isha",
    Bedtime: "Bedtime",
    "Night worship": "Night worship",
};
const periodIcons = {
    Tahajjud: "☾",
    Fajr: "◐",
    Sunrise: "☀",
    Duha: "☀",
    Midday: "◷",
    Dhuhr: "☀",
    Asr: "◑",
    Maghrib: "◒",
    Isha: "☾",
    Bedtime: "✧",
    "Night worship": "☾",
};
function periodLabel(stage, s) {
    return stage === "Dhuhr" && s.weekday === "Friday"
        ? "Jumuʿah / Dhuhr"
        : periodNames[stage] || stage;
}
function dashboard(s) {
    let stages = timeline(s);
    if (s.stage === "Night worship") stages.unshift(["Night worship", NaN]);
    if (s.stage === "Midday")
        stages.splice(
            stages.findIndex((x) => x[0] === "Dhuhr"),
            0,
            ["Midday", s.t.Dhuhr - 10],
        );
    let selected = focusStage || s.stage,
        current = stages.findIndex((x) => x[0] === s.stage);
    if (!stages.some((x) => x[0] === selected)) selected = s.stage;
    let isNow = selected === s.stage;
    let tasks = s.t.valid ? periodTasks(selected, s) : [];
    if (isNow && s.t.valid) {
        if (s.friday)
            tasks.push(
                ...fridayTasks(s).filter(
                    (t) => t.id !== "friday-ghusl" || (s.weekday === "Friday" && s.min < s.t.Dhuhr),
                ),
            );
        if (["Monday", "Thursday"].includes(s.weekday) && s.min < s.t.Maghrib && !prohibitedFast(s))
            tasks.push(
                task(
                    "fast",
                    "Monday / Thursday fasting",
                    "Voluntary fasting if eligible and not a prohibited fasting day.",
                    "Recommended",
                    [],
                    ["tirmidhi", "747"],
                ),
            );
    }
    tasks = filterIntent(tasks, selected);
    visibleTasks = tasks;
    sectionScope = "Today|" + selected;
    let tiles = stages
        .map(
            ([stage, m], i) =>
                `<button class="period-tile ${stage === s.stage ? "tile-live" : ""} ${stage === selected ? "tile-selected" : ""} ${i < current ? "tile-past" : ""}" data-stage="${stage}" aria-pressed="${stage === selected}" ${stage === s.stage ? 'aria-current="time"' : ""}><span class="tile-top"><span aria-hidden="true">${periodIcons[stage]}</span>${stage === s.stage ? '<span class="tile-now">● NOW</span>' : i < current ? '<span class="tile-status">Earlier</span>' : '<span class="tile-status">' + (stage === "Bedtime" ? "At sleep" : i === current + 1 ? "Next" : "Upcoming") + "</span>"}</span><strong>${periodLabel(stage, s)}</strong><span class="tile-time">${Number.isFinite(m) && s.t.valid ? fmt(m) : stage === "Bedtime" ? "When ready" : "Before Fajr"}</span></button>`,
        )
        .join("");
    let chosen = stages.find((x) => x[0] === selected);
    return `<section class="hero"><div><div class="live-pill"><span></span> LIVE · YOU ARE HERE</div><div class="eyebrow">${escapeHtml(s.weekday)} · ${escapeHtml(s.hijriDate)}</div><h1>${s.stage === "Unavailable" ? "Set your prayer times" : periodLabel(s.stage, s) + " · your day"}</h1><div class="small">${escapeHtml(prefs.city)} · ${s.t.valid ? "Next: " + s.upcoming + " at " + fmt(s.upcomingMin) : "Confirm your local mosque timetable"}</div></div><div class="hero-right"><div class="arab" lang="ar">بِسْمِ اللَّهِ</div><div class="clock" id="clock">${clock(s.min)}</div><div class="small">${escapeHtml(s.date)}</div></div></section><div class="home-toolbar"><div><h2>Your daily ${prefs.homeView === "checklist" ? "checklist" : "timeline"}</h2><div class="small">All worship in one routine · ${prefs.homeView === "checklist" ? "Private completion marks" : "No tracking"}</div></div></div><div class="window-grid">${windowHTML(s)}<div class="panel next-card"><div><div class="eyebrow">Up next</div><h3>${s.t.valid ? s.upcoming + " · " + fmt(s.upcomingMin) : "Unavailable"}</h3></div><strong>${s.t.valid && Number.isFinite(s.upcomingMin) ? duration(s.upcomingMin - s.min) : "—"}</strong></div></div><div class="sectionhead day-title" id="day-overview"><div><h2>Explore your day</h2><div class="small">Select a prayer period, or scroll through the current guide.</div></div></div>${s.t.valid ? `<div class="period-picker" role="group" aria-label="Daily worship periods">${tiles}</div><section id="period-guide" class="period-guide ${isNow ? "guide-live" : ""}"><div class="guide-header"><div><div class="eyebrow">${isNow ? "● YOU ARE HERE · CURRENT PERIOD" : "EXPLORING · NOT THE CURRENT PERIOD"}</div><h2>${periodLabel(selected, s)}</h2><div class="small">${chosen && Number.isFinite(chosen[1]) ? "Starts " + fmt(chosen[1]) : "When applicable"}</div></div>${!isNow ? '<button class="back-now" data-live>Back to now</button>' : '<a class="back-now" href="#day-overview">All periods</a>'}</div><div class="guide-body"><div class="feed-livebar"><div><span class="live-dot"></span> ${escapeHtml(periodLabel(s.stage, s))} · <span class="live-status">Live now</span>${isNow ? "" : " · Viewing " + escapeHtml(periodLabel(selected, s))}</div><span id="feed-live-clock">${escapeHtml(s.upcoming)} in ${duration(s.upcomingMin - s.min)}</span><span class="live-reading" id="live-reading" aria-hidden="true"></span></div><p class="small guide-intro">${isNow ? "Scroll to read and recite. Optional acts are not obligations." : "Review this period in advance. These practices are not necessarily due now."}</p><div class="feed-options"><span class="small">${compactFeed ? "Expand a section to read" : "Scroll to the next recitation · no menus required"}</span></div>${intentHTML(selected, s)}${tasksHTML(tasks, s)}</div></section>` : '<div class="notice">Set valid local prayer times to use the timeline.</div>'}<div class="notice">Prayer times are estimates. Post-Salah adhkar follow actual prayer completion. Witr is once per night. General worship is not a prescribed routine for this particular hour.</div>`;
}

function updateReminder(s) {
    const el = $("#prayerReminder");
    if (!prefs.reminders || !s.t.valid || !Number.isFinite(s.upcomingMin)) {
        el.hidden = true;
        return;
    }
    const w = prayerWindow(s),
        left = s.upcomingMin - s.min;
    let title = "",
        body = "",
        key = "";
    if (w && s.min - w.start < 5) {
        title = w.p + " time has begun";
        body = "Prayer window ends at " + fmt(w.end) + ".";
        key = s.date + "|start|" + w.p;
    } else if (left <= prefs.reminderMinutes && left > 0) {
        title = s.upcoming + " is approaching";
        body = duration(left) + " until " + s.upcoming + " · " + fmt(s.upcomingMin);
        key = s.date + "|soon|" + s.upcoming;
    } else if (w && w.end - s.min <= prefs.reminderMinutes) {
        title = w.p + " window is ending";
        body = duration(w.end - s.min) + " remaining · " + fmt(w.end);
        key = s.date + "|end|" + w.p;
    }
    if (!key || key === dismissedReminder) {
        el.hidden = true;
        return;
    }
    if (el.dataset.key !== key) {
        el.dataset.key = key;
        el.querySelector("strong").textContent = title;
    }
    el.querySelector(".reminder-body").textContent = body;
    el.hidden = false;
}
let dismissedReminder = "";
function heading(title, sub) {
    return `<div class="page-title"><h1>${title}</h1><div class="small">${sub}</div></div>`;
}
function salah(s) {
    let p = selectedPrayer;
    sectionScope = "Salah|" + p;
    visibleTasks = periodTasks(p, s);
    return (
        heading(
            "Salah",
            "Prayer times, preparation, post-prayer remembrance and voluntary worship.",
        ) +
        `<div class="chips">${Object.keys(fard)
            .map(
                (x) =>
                    `<button class="chip ${p === x ? "on" : ""}" data-prayer="${x}">${x}</button>`,
            )
            .join(
                "",
            )}</div><section class="panel"><div class="row between"><h2>${p === "Dhuhr" && s.weekday === "Friday" ? "Jumuʿah / Dhuhr" : p}</h2><span class="small">${fmt(s.t[p])} · ${fard[p]} fard rakʿahs (regular prayer)</span></div>${tasksHTML(visibleTasks, s)}</section>`
    );
}
const normalize = (s) =>
    String(s)
        .normalize("NFKD")
        .replace(/\p{M}/gu, "")
        .replace(/[ʿʾ’‘'\-]/g, "")
        .toLowerCase();
function library() {
    let cats = ["All", "Saved", ...new Set(db.map((d) => d.cat))],
        q = normalize(query).trim();
    let list = db.filter(
        (d) =>
            (category === "All" ||
                (category === "Saved" ? !!favorites[d.id] : d.cat === category)) &&
            (!q ||
                normalize(
                    [d.title, d.arab, d.latin, d.translation, d.cat, refs[d.book], d.num].join(" "),
                ).includes(q)),
    );
    return (
        heading("Dua library", "Find a remembrance by its occasion, wording or reference.") +
        `<input type="search" class="search" id="query" placeholder="Search duas, Arabic, reference…" value="${escapeHtml(query)}" aria-label="Search duas"><div class="chips">${cats.map((c) => `<button class="chip ${category === c ? "on" : ""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}</div><div id="results" class="library-feed">${libraryItems(list)}</div>`
    );
}
function oldLibraryItems(list) {
    return list.length
        ? list
              .map(
                  (d) =>
                      `<button class="library-item" data-dua="${d.id}"><div class="tag">${escapeHtml(d.cat)}</div><h3>${escapeHtml(d.title)}</h3><div class="arab" lang="ar" style="font-size:23px;line-height:1.8;max-height:85px;overflow:hidden">${escapeHtml(d.arab)}</div><div class="small">${escapeHtml(refs[d.book] + " " + d.num)}${d.n ? " · " + d.n + " repetitions" : ""}</div></button>`,
              )
              .join("")
        : '<div class="empty">No matching supplications.</div>';
}
function calendar(s) {
    let d = new Date(s.date + "T12:00:00Z");
    let days = Array.from({ length: 7 }, (_, i) => {
        let k = addDay(s.date, i),
            day = new Date(k + "T12:00:00Z").toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "short",
                timeZone: "UTC",
            });
        return `<div class="panel"><div class="row between"><h3>${day}</h3><span class="small">${i === 0 ? "Today" : ""}</span></div><div class="small">${escapeHtml(hijri(k))}</div><p style="margin-bottom:0">${day.startsWith("Friday") ? "Jumuʿah, salawat and Friday supplication" : day.startsWith("Monday") || day.startsWith("Thursday") ? "Daily routine + optional fasting, if eligible" : "Regular daily Sunnah routine"}</p></div>`;
    }).join("");
    return (
        heading("Calendar", "A week of worship, with estimated Hijri dates.") +
        `<div class="banner">Islamic dates begin at sunset. Calendar estimates may differ from local moon sighting. Adjust in Settings.</div><div class="calendar-list">${days}</div><section class="panel"><h2>Special occasions</h2><p class="small">The Ramadan, Eid, Arafah, Ashura and white-days content modules are not yet reviewed or implemented. Use your local Islamic authority for dates and applicable worship.</p></section>`
    );
}
function settings(s) {
    const opt = (v, l, sel) =>
        `<option value="${escapeHtml(v)}" ${String(sel) === String(v) ? "selected" : ""}>${escapeHtml(l)}</option>`;
    return (
        heading("Settings", "Make your companion comfortable to use.") +
        `<section class="panel"><h2>Worship preferences</h2><div class="field"><label>Home view</label><p class="small">Timeline is the default. Checklist adds private completion marks. Switching views preserves your checklist history.</p>${viewSwitch()}</div></section><section class="panel" style="margin-top:14px"><h2>Prayer times</h2><form id="settings"><div class="field"><label for="city">Location</label><select id="city">${Object.keys(
            cities,
        )
            .map((c) => opt(c, c, prefs.city))
            .join(
                "",
            )}${opt("Custom", "Custom location", prefs.city)}</select></div><div class="grid"><div class="field"><label for="lat">Latitude</label><input id="lat" type="number" min="-89.9" max="89.9" step="any" value="${prefs.lat}" required></div><div class="field"><label for="lon">Longitude</label><input id="lon" type="number" min="-180" max="180" step="any" value="${prefs.lon}" required></div></div><div class="field"><label for="tz">Timezone (IANA)</label><input id="tz" value="${escapeHtml(prefs.tz)}" required placeholder="Australia/Melbourne"></div><div class="field"><label for="method">Calculation method</label><select id="method">${[
            ["MWL", "Muslim World League"],
            ["ISNA", "ISNA (15°/15°)"],
            ["Egypt", "Egyptian General Authority"],
            ["Karachi", "University of Islamic Sciences, Karachi"],
            ["Makkah", "Umm al-Qura approximation"],
        ]
            .map(([v, l]) => opt(v, l, prefs.method))
            .join(
                "",
            )}</select></div><div class="field"><label for="asr">Asr prayer calculation</label><select id="asr">${opt(1, "Standard (rest of the world)", prefs.asr)}${opt(2, "Hanafi", prefs.asr)}</select></div><div class="field"><label for="hijriOffset">Hijri date correction</label><select id="hijriOffset">${[-2, -1, 0, 1, 2].map((n) => opt(n, n === 0 ? "No adjustment" : (n > 0 ? "+" : "") + n + " day(s)", prefs.hijriOffset)).join("")}</select></div><button class="primary" type="submit">Save location and prayer settings</button><p class="small" id="settingsMsg" role="status"></p></form></section><section class="panel" style="margin-top:14px"><h2>Local mosque overrides</h2><p class="small">Enter the exact start times for ${s.date} only, in 24-hour time. Leave blank to use calculations. Not a substitute for the mosque’s congregational timetable.</p><form id="manual"><div class="grid">${["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"].map((k) => `<div class="field"><label for="override${k}">${k}</label><input type="time" id="override${k}" value="${escapeHtml(prefs.manual?.[s.date]?.[k] || "")}"></div>`).join("")}</div><button type="submit" class="primary">Save today's times</button><p class="small" id="manualMsg" role="status"></p></form></section><section class="panel" style="margin-top:14px"><h2>Prayer reminders</h2><div class="field"><label><input type="checkbox" id="reminders" ${prefs.reminders ? "checked" : ""}> Show in-app prayer reminders</label></div><div class="field"><label for="reminderMinutes">Remind me before prayer time</label><select id="reminderMinutes">${[5, 10, 15, 30].map((n) => opt(n, n + " minutes", prefs.reminderMinutes)).join("")}</select></div><p class="small">Reminders work while the website is open, not when it is closed.</p></section><section class="panel" style="margin-top:14px"><h2>Reading preferences</h2><div class="field"><label for="readingLayout">Reading layout</label><select id="readingLayout">${opt("scroll", "Continuous scrolling (default)", prefs.readingLayout)}${opt("compact", "Compact expandable sections", prefs.readingLayout)}</select></div><div class="field"><label for="tasbihVariant">Post-Salah Tasbih</label><select id="tasbihVariant">${opt("100", "33 + 33 + 33 + declaration of oneness", prefs.tasbihVariant)}${opt("34", "33 + 33 + 34", prefs.tasbihVariant)}</select><p class="small">Both are reported in Sahih Muslim (597 and 596). Choose one form, not both as a required sequence.</p></div><div class="field"><label><input type="checkbox" id="visualEffects" ${prefs.visualEffects ? "checked" : ""}> Subtle reading focus and motion</label></div><div class="field"><label><input type="checkbox" id="translit" ${prefs.translit ? "checked" : ""}> Show transliteration</label></div><div class="field"><label><input type="checkbox" id="translation" ${prefs.translation ? "checked" : ""}> Show English meaning</label></div><div class="field"><label for="font">Arabic text size: ${prefs.font}px</label><input type="range" id="font" min="24" max="48" value="${prefs.font}"></div><div class="arab" lang="ar">سُبْحَانَ اللَّهِ</div><div class="field"><label><input type="checkbox" id="dark" ${prefs.dark ? "checked" : ""}> Dark mode</label></div></section><section class="panel" style="margin-top:14px"><h2>About this edition</h2><p>Private completion marks and counters are stored on this device only. No account is required.</p><p class="small">Development edition. Every religious entry is marked pending qualified review. Prayer calculations are approximate; high-latitude cases may need local overrides. In-app reminders only; no background push, cloud sync or verified audio in this edition.</p><button class="secondary" id="clearData">Clear private worship history</button></section>`
    );
}
function save() {
    store.set("yas-prefs", prefs);
    document.body.classList.toggle("dark", prefs.dark);
    document.body.classList.toggle("quiet-motion", !prefs.visualEffects);
    document.documentElement.style.setProperty("--arab", readingPreferences(prefs).font + "px");
}
function render() {
    document
        .querySelectorAll("[data-group-key]")
        .forEach((el) => sectionState.set(el.dataset.groupKey, el.open));
    save();
    const s = state();
    visibleTasks = [];
    renderDock($("#nav"), page);
    renderPage(
        $("#app"),
        page === "Today"
            ? dashboard(s)
            : page === "Salah"
              ? salah(s)
              : page === "Duas"
                ? library()
                : page === "Calendar"
                  ? calendar(s)
                  : page === "Explore"
                    ? explore()
                    : page === "Saved"
                      ? savedPage()
                      : settings(s),
    );
    updateReminder(s);
    queueReadingFocus();
    const picker = $(".period-picker"),
        tile = $(".tile-selected");
    if (picker && tile && picker.scrollWidth > picker.clientWidth)
        picker.scrollLeft = Math.max(
            0,
            tile.offsetLeft - picker.offsetLeft - (picker.clientWidth - tile.offsetWidth) / 2,
        );
}
function showReader(items, context, title, completionKey = null) {
    returnFocus = document.activeElement;
    readerState = {
        items: items.map((id) => db.find((d) => d.id === id)).filter(Boolean),
        context,
        title,
        index: 0,
        completionKey: prefs.homeView === "checklist" ? completionKey : null,
        sessionCounts: feedCounts,
    };
    if (!readerState.items.length) return;
    $("#reader").hidden = false;
    drawReader();
    $("#closeReader").focus();
    ensureAwake();
}
function closeReader() {
    stopSpeech();
    releaseAwake();
    document.body.classList.remove("focus-mode");
    $("#reader").hidden = true;
    readerState = null;
    const obj = prefs.homeView === "checklist" ? counts : feedCounts;
    document.querySelectorAll("[data-recite]").forEach((el) => {
        let n = obj[el.dataset.recite] || 0,
            limit = +el.dataset.limit;
        el.disabled = n >= limit;
        el.style.setProperty("--count-progress", Math.min(100, (n / limit) * 100) + "%");
        el.textContent =
            (el.disabled ? "Count complete" : "Tap after reciting") + " · " + n + " / " + limit;
    });
    returnFocus?.focus({ preventScroll: true });
}
function activeCounts() {
    return prefs.homeView === "checklist" ? counts : readerState.sessionCounts;
}
function countKey(d) {
    return (
        (d.cat === "Daily dhikr" ? state().date + "|daily-dhikr" : readerState.context) + "|" + d.id
    );
}
function drawReader() {
    let r = readerState,
        d = r.items[r.index],
        n = activeCounts()[countKey(d)] || 0;
    $("#readerContent").innerHTML =
        `<div class="row between"><div class="eyebrow">${escapeHtml(r.title)} · ${r.index + 1} / ${r.items.length}</div><button class="secondary" id="closeReader" aria-label="Close reader">Close</button></div><div class="progress"><div style="width:${(100 * (r.index + 1)) / r.items.length}%"></div></div><h2>${escapeHtml(d.title)}</h2><div class="small">${escapeHtml(d.note)}</div><div class="arab" lang="ar">${escapeHtml(d.arab)}</div>${prefs.translit ? `<p>${escapeHtml(d.latin)}</p>` : ""}${prefs.translation ? `<p class="translation">${escapeHtml(d.translation)}</p>` : ""}<p class="source">${source(d.book, d.num)} · ${escapeHtml(d.grade)}</p><p class="small">Source-linked draft · Scholarly review pending</p><div class="focus-tools"></div>${d.n ? `${ringHTML(n, d.n)}<button class="count" id="increment" ${n >= d.n ? "disabled" : ""}>${n >= d.n ? "Completed" : "Tap after each recitation"} · ${n} / ${d.n}</button><button class="secondary" id="resetCount">Reset counter</button>` : '<p class="small">No fixed repetition counter assigned.</p>'}<div class="row between" style="margin-top:22px"><button class="secondary" id="prevDua" ${r.index === 0 ? "disabled" : ""}>Previous</button><button class="primary" id="nextDua">${r.index === r.items.length - 1 ? "Finish" : "Next dua"}</button></div>`;
}
function openTask(t) {
    if (!t) return;
    if (t.items.length) showReader(t.items, taskKey(t, state()), t.title, taskKey(t, state()));
    else {
        const s = state();
        const target = taskKey(t, s);
        returnFocus = document.activeElement;
        readerState = null;
        $("#reader").hidden = false;
        $("#readerContent").innerHTML =
            `<div class="row between"><span class="tag">${escapeHtml(t.kind)}</span><button class="secondary" id="closeReader">Close</button></div><h2>${escapeHtml(t.title)}</h2><p>${escapeHtml(t.desc)}</p>${t.ref ? source(...t.ref) : ""}${["quran-general", "quran-extra"].includes(t.id) ? '<p><a href="https://quran.com" target="_blank" rel="noopener">Open the Qur’an ↗</a></p>' : t.id === "ayatkursi" ? '<p><a href="https://quran.com/2/255" target="_blank" rel="noopener">Read Ayat al-Kursi ↗</a></p>' : t.id === "threequls" ? '<p><a href="https://quran.com/112" target="_blank" rel="noopener">Al-Ikhlas</a> · <a href="https://quran.com/113" target="_blank" rel="noopener">Al-Falaq</a> · <a href="https://quran.com/114" target="_blank" rel="noopener">An-Nas</a></p>' : t.id === "lastbaqarah" ? '<p><a href="https://quran.com/2/285-286" target="_blank" rel="noopener">Read the last two verses ↗</a></p>' : ""}<p class="small">Source-linked draft; scholarly review pending.</p>${prefs.homeView === "checklist" ? `<button class="primary" data-finish="${escapeHtml(target)}">${done[target] ? "Already marked complete" : "Mark as completed"}</button>` : '<button class="primary" id="closeGuidance">Close guidance</button>'}`;
        $("#closeReader").focus();
    }
}
document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.jump) {
        document
            .getElementById("feed-" + d.jump)
            ?.scrollIntoView({
                block: "start",
                behavior:
                    !prefs.visualEffects || matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "instant"
                        : "smooth",
            });
    } else if (d.favorite) {
        favorites[d.favorite] = !favorites[d.favorite];
        store.set("yas-favorites", favorites);
        document.querySelectorAll("[data-favorite]").forEach((el) => {
            if (el.dataset.favorite === d.favorite) {
                el.textContent = favorites[d.favorite] ? "★ Saved" : "☆ Save";
                el.setAttribute("aria-pressed", !!favorites[d.favorite]);
            }
        });
        if (
            (page === "Saved" || (page === "Duas" && category === "Saved")) &&
            !favorites[d.favorite]
        )
            render();
    } else if (d.recite || d.resetRecite) {
        const k = d.recite || d.resetRecite;
        const obj = prefs.homeView === "checklist" ? counts : feedCounts;
        obj[k] = d.resetRecite ? 0 : Math.min(+d.limit, (obj[k] || 0) + 1);
        if (prefs.homeView === "checklist") store.set("yas-counts", counts);
        document.querySelectorAll("[data-recite]").forEach((el) => {
            if (el.dataset.recite === k) {
                const limit = +el.dataset.limit;
                el.disabled = obj[k] >= limit;
                el.style.setProperty(
                    "--count-progress",
                    Math.min(100, (obj[k] / limit) * 100) + "%",
                );
                el.textContent =
                    (el.disabled ? "Count complete" : "Tap after reciting") +
                    " · " +
                    obj[k] +
                    " / " +
                    limit;
            }
        });
    } else if (d.view) {
        prefs.homeView = d.view;
        render();
    } else if (b.id === "dismissReminder") {
        dismissedReminder = $("#prayerReminder").dataset.key;
        $("#prayerReminder").hidden = true;
    } else if (d.nav) {
        rememberReading();
        stopSpeech();
        page = d.nav;
        focusStage = null;
        worshipIntent = "all";
        render();
        window.scrollTo(0, 0);
    } else if (d.prayer) {
        if (d.prayer === "Sunrise") {
            page = "Today";
            focusStage = "Sunrise";
        } else {
            selectedPrayer = d.prayer;
            page = "Salah";
        }
        render();
        window.scrollTo(0, 0);
    } else if (d.stage) {
        rememberReading();
        worshipIntent = "all";
        focusStage = d.stage === state().stage ? null : d.stage;
        render();
        document
            .getElementById("period-guide")
            ?.scrollIntoView({ block: "start", behavior: "instant" });
    } else if ("live" in d) {
        worshipIntent = "all";
        focusStage = null;
        render();
        document
            .getElementById("period-guide")
            ?.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (d.check) {
        done[d.check] = !done[d.check];
        store.set("yas-done", done);
        render();
    } else if (d.task) {
        openTask(visibleTasks.find((t) => t.id === d.task));
    } else if (d.dua) {
        showReader([d.dua], state().date + "|library", "Dua library");
    } else if (d.cat) {
        category = d.cat;
        render();
    } else if (d.finish) {
        done[d.finish] = true;
        store.set("yas-done", done);
        closeReader();
        render();
    } else if (b.id === "closeReader" || b.id === "closeGuidance") {
        closeReader();
    } else if (b.id === "increment" && readerState) {
        let x = readerState.items[readerState.index],
            k = countKey(x);
        let c = activeCounts();
        c[k] = Math.min(x.n, (c[k] || 0) + 1);
        if (prefs.homeView === "checklist") store.set("yas-counts", counts);
        drawReader();
        $("#increment")?.focus();
    } else if (b.id === "resetCount" && readerState) {
        activeCounts()[countKey(readerState.items[readerState.index])] = 0;
        if (prefs.homeView === "checklist") store.set("yas-counts", counts);
        drawReader();
    } else if (b.id === "prevDua" && readerState) {
        readerState.index--;
        drawReader();
    } else if (b.id === "nextDua" && readerState) {
        if (readerState.index < readerState.items.length - 1) {
            readerState.index++;
            drawReader();
            $("#nextDua").focus();
        } else {
            if (
                readerState.completionKey &&
                readerState.items.every((x) => !x.n || (counts[countKey(x)] || 0) >= x.n)
            ) {
                done[readerState.completionKey] = true;
                store.set("yas-done", done);
            }
            closeReader();
            render();
        }
    } else if (
        b.id === "clearData" &&
        confirm("Clear all private completion marks and counters on this device?")
    ) {
        done = {};
        counts = {};
        store.set("yas-done", done);
        store.set("yas-counts", counts);
        render();
    }
});
document.addEventListener("input", (e) => {
    if (e.target.id === "query") {
        query = e.target.value;
        let q = normalize(query).trim();
        $("#results").innerHTML = libraryItems(
            db.filter(
                (d) =>
                    (category === "All" ||
                        (category === "Saved" ? !!favorites[d.id] : d.cat === category)) &&
                    (!q ||
                        normalize(
                            [
                                d.title,
                                d.arab,
                                d.latin,
                                d.translation,
                                d.cat,
                                refs[d.book],
                                d.num,
                            ].join(" "),
                        ).includes(q)),
            ),
        );
    }
    if (e.target.id === "font") {
        prefs.font = +e.target.value;
        save();
        e.target.previousElementSibling.textContent = "Arabic text size: " + prefs.font + "px";
    }
});
document.addEventListener("change", (e) => {
    let id = e.target.id;
    if (id === "readingLayout") {
        prefs.readingLayout = e.target.value;
        compactFeed = prefs.readingLayout === "compact";
        save();
        return;
    }
    if (id === "tasbihVariant") {
        prefs.tasbihVariant = e.target.value;
        save();
        return;
    }
    if (id === "priorityPulse") {
        prefs.priorityPulse = e.target.checked;
        save();
        return;
    }
    if (id === "visualEffects") {
        prefs.visualEffects = e.target.checked;
        save();
        return;
    }
    if (id === "city" && cities[e.target.value]) {
        let [a, b, c] = cities[e.target.value];
        $("#lat").value = a;
        $("#lon").value = b;
        $("#tz").value = c;
        $("#method").value = regionalMethod(c);
    }
    if (id === "reminderMinutes") {
        prefs.reminderMinutes = +e.target.value;
        save();
        updateReminder(state());
    }
    if (["translit", "translation", "dark", "reminders"].includes(id)) {
        prefs[id] = e.target.checked;
        save();
        updateReminder(state());
    }
});
document.addEventListener("submit", (e) => {
    e.preventDefault();
    if (e.target.id === "settings") {
        try {
            let tz = $("#tz").value.trim();
            new Intl.DateTimeFormat("en", { timeZone: tz }).format();
            let lat = +$("#lat").value,
                lon = +$("#lon").value,
                city = $("#city").value;
            if (
                !$("#lat").value.trim() ||
                !$("#lon").value.trim() ||
                !Number.isFinite(lat) ||
                !Number.isFinite(lon) ||
                Math.abs(lat) > 89.9 ||
                Math.abs(lon) > 180
            )
                throw Error("Invalid coordinates");
            if (
                city !== "Custom" &&
                (lat !== cities[city][0] || lon !== cities[city][1] || tz !== cities[city][2])
            )
                city = "Custom";
            const changed = lat !== prefs.lat || lon !== prefs.lon || tz !== prefs.tz;
            const keepAuto = prefs.locationMode === "auto" && !changed;
            locationRequest++;
            locationPending = false;
            prefs = {
                ...prefs,
                city,
                lat,
                lon,
                tz,
                locationMode: keepAuto ? "auto" : "manual",
                manual: changed ? {} : prefs.manual,
                method: $("#method").value,
                asr: +$("#asr").value,
                hijriOffset: +$("#hijriOffset").value,
            };
            locationMessage = "";
            save();
            render();
            $("#settingsMsg").textContent = "Saved.";
        } catch {
            $("#settingsMsg").textContent =
                "Enter valid coordinates and a timezone, such as Australia/Melbourne.";
        }
    } else if (e.target.id === "manual") {
        let s = state(),
            o = {};
        for (let k of ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]) {
            let v = $("#override" + k).value;
            if (v) o[k] = v;
        }
        let newPrefs = { ...prefs, manual: { ...prefs.manual, [s.date]: o } };
        if (!calc(s.date, newPrefs).valid) {
            $("#manualMsg").textContent = "Times must be valid and in chronological order.";
            return;
        }
        prefs = newPrefs;
        save();
        render();
        $("#manualMsg").textContent = "Saved for " + s.date + ".";
    }
});
document.addEventListener("keydown", (e) => {
    if (!$("#reader").hidden && !$("#idlePrompt")?.open) {
        if (e.key === "Escape") closeReader();
        if (e.key === "Tab") {
            let a = [
                ...$("#readerContent").querySelectorAll("button:not(:disabled),a[href]"),
            ].filter((el) => el.getClientRects().length);
            if (e.shiftKey && document.activeElement === a[0]) {
                e.preventDefault();
                a.at(-1).focus();
            } else if (!e.shiftKey && document.activeElement === a.at(-1)) {
                e.preventDefault();
                a[0].focus();
            }
        }
    }
});

function worshipControls() {
    return "";
}
function inlineDua(d, context = "library") {
    if (!d) return "";
    const k = (d.cat === "Daily dhikr" ? state().date + "|daily-dhikr" : context) + "|" + d.id;
    const n = (prefs.homeView === "checklist" ? counts : feedCounts)[k] || 0;
    return `<article class="dua-inline" data-reading-id="${escapeHtml(k)}"><div class="dua-label">${escapeHtml(d.title)}${d.n ? ` <span class="repeat-label">${d.n}×</span>` : ""}</div><div class="arab" lang="ar" dir="rtl">${escapeHtml(d.arab)}</div>${prefs.translit ? `<div class="read-label">Transliteration</div><p class="latin">${escapeHtml(d.latin)}</p>` : ""}${prefs.translation ? `<div class="read-label">English meaning</div><p class="meaning">${escapeHtml(d.translation)}</p>` : ""}<div class="auth-line"><b>Authenticity</b> · ${escapeHtml(refs[d.book] + " " + d.num)} · ${escapeHtml(d.grade)}</div><p class="small dua-note">${escapeHtml(d.note)} · Scholarly review pending</p>${learningHTML(d)}<div class="recite-actions">${d.n ? `<button class="recite-count" data-recite="${escapeHtml(k)}" data-limit="${d.n}" style="--count-progress:${Math.min(100, (n / d.n) * 100)}%" ${n >= d.n ? "disabled" : ""} aria-label="Count recitation: ${escapeHtml(d.title)}">${n >= d.n ? "Count complete" : "Tap after reciting"} · ${n} / ${d.n}</button><button class="quiet" data-reset-recite="${escapeHtml(k)}">Reset</button>` : ""}<button class="quiet save-dua" data-favorite="${d.id}" aria-pressed="${!!favorites[d.id]}">${favorites[d.id] ? "★ Saved" : "☆ Save"}</button><button class="quiet" data-focus-dua="${d.id}" data-context="${escapeHtml(context)}">Focus</button><button class="quiet" data-correction="${d.id}">Report correction</button></div></article>`;
}
function taskCards(tasks, s) {
    return tasks.length
        ? tasks
              .map(
                  (t) =>
                      `<article class="inline-task"><div class="task">${prefs.homeView === "checklist" ? `<button class="check ${done[taskKey(t, s)] ? "done" : ""}" data-check="${escapeHtml(taskKey(t, s))}" aria-label="${done[taskKey(t, s)] ? "Unmark" : "Mark complete"} ${escapeHtml(t.title)}">${done[taskKey(t, s)] ? "✓" : "○"}</button>` : ""}<div class="info"><div class="tag">${escapeHtml(t.kind)}</div><h3>${escapeHtml(t.title)}</h3><div class="small">${escapeHtml(t.desc)}</div>${t.ref ? `<div class="auth-line">Evidence · ${escapeHtml(refs[t.ref[0]] + " " + t.ref[1])}${["bukhari", "muslim"].includes(t.ref[0]) ? " · Sahih" : ""}</div>` : ""}</div>${t.items.length ? `<button type="button" class="primary start-reader" data-task="${escapeHtml(t.id)}" aria-label="Start reciting — ${escapeHtml(t.title)}"><svg class="cta-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1Z M12 6v14"/></svg><span class="cta-label"><span class="cta-main">Start reciting</span><span class="cta-sub">Open guided reader</span></span><span aria-hidden="true">›</span></button>` : ""}</div>${t.items
                          .map((id) =>
                              inlineDua(
                                  db.find((d) => d.id === id),
                                  taskKey(t, s),
                              ),
                          )
                          .join("")}</article>`,
              )
              .join("")
        : '<div class="empty">No recommendations for this period.</div>';
}
function groupTasks(tasks) {
    const groups = [
        [
            "before",
            "Before Salah",
            "Adhan and voluntary prayers before the obligatory prayer",
            "01",
        ],
        ["fard", "Obligatory Salah", "Prioritise the prescribed prayer", "02"],
        [
            "post",
            "After Salah · dhikr & duas",
            "Recite only after completing the obligatory prayer",
            "03",
        ],
        ["after", "After Salah · Sunnah prayers", "Voluntary rakʿahs and alternatives", "04"],
        [
            "night",
            "Night prayer & Witr",
            "Tahajjud, night prayer and Witr within their windows",
            "☾",
        ],
        [
            "timed",
            "Time-specific adhkar & duas",
            "Morning, evening and other established occasions",
            "✦",
        ],
        ["nafl", "Other voluntary prayers", "Only within the applicable prayer window", "＋"],
        ["sleep", "Bedtime & daily situations", "When the relevant situation occurs", "◇"],
        ["weekly", "Weekly practices", "Applicable Friday or fasting guidance", "◷"],
        ["quran", "Qur’an recitation", "Night-specific recitations and general reading", "▤"],
        [
            "dhikr",
            "General dhikr",
            "Remembrance throughout the day; daily counts are not per Salah",
            "↻",
        ],
        ["dua", "General duas", "Choose any; no fixed time or count is prescribed", "♡"],
        ["guidance", "Other guidance", "Important timing and practice notes", "i"],
    ];
    const classify = (t) => {
        let id = t.id;
        if (/-(adhan|before|wudu)$/.test(id) || ["asr-extra", "maghrib-extra"].includes(id))
            return "before";
        if (id.endsWith("-fard")) return "fard";
        if (id.endsWith("-post") || id === "fajr-provision") return "post";
        if (id.endsWith("-after") || id === "dhuhr-extra") return "after";
        if (["night-prayer", "night-extra", "witr", "after-witr"].includes(id)) return "night";
        if (["morning", "evening", "juwayriyah-extra"].includes(id)) return "timed";
        if (["duha", "duha-extra"].includes(id)) return "nafl";
        if (["night-wake", "food", "sleep", "ayatkursi", "threequls", "sleep-final"].includes(id))
            return "sleep";
        if (id.startsWith("friday-") || id === "fast") return "weekly";
        if (["lastbaqarah", "quran-extra"].includes(id)) return "quran";
        if (["general-extra", "daily-dhikr"].includes(id)) return "dhikr";
        if (id === "dua-extra") return "dua";
        return "guidance";
    };
    return groups
        .map(([id, title, sub, icon]) => ({
            id,
            title,
            sub,
            icon,
            tasks: tasks.filter((t) => classify(t) === id),
        }))
        .filter((g) => g.tasks.length);
}
function tasksHTML(tasks, s) {
    const groups = groupTasks(tasks);
    if ((page === "Today" || page === "Salah") && !compactFeed) return feedHTML(groups, s);
    if (!groups.length) return '<div class="empty">No recommendations for this period.</div>';
    return `<div class="guide-groups">${groups
        .map((g, i) => {
            let key = sectionScope + "|" + g.id;
            let expanded = sectionState.has(key)
                ? sectionState.get(key)
                : page === "Today" && groups.some((x) => x.id === "post")
                  ? g.id === "post"
                  : g.id === "fard" || (!groups.some((x) => x.id === "fard") && i === 0);
            let recitations = g.tasks.reduce((n, t) => n + t.items.length, 0);
            return `<details class="guide-group group-${g.id}" data-group-key="${escapeHtml(key)}" ${expanded ? "open" : ""}><summary><span class="group-icon" aria-hidden="true">${g.icon}</span><span class="group-label"><strong>${g.title}</strong><span class="small">${g.sub}</span></span><span class="group-count">${g.tasks.length} ${g.tasks.length === 1 ? "activity" : "activities"}${recitations ? " · " + recitations + " recitations" : ""}</span><span class="chevron" aria-hidden="true">⌄</span></summary><div class="group-content">${taskCards(g.tasks, s)}</div></details>`;
        })
        .join("")}</div>`;
}

function libraryItems(list) {
    return list.length
        ? list
              .map(
                  (d) =>
                      `<div class="library-item"><div class="tag">${escapeHtml(d.cat)}</div>${inlineDua(d, state().date + "|library")}<button class="secondary" data-dua="${d.id}">Begin reciting</button></div>`,
              )
              .join("")
        : '<div class="empty">No matching supplications.</div>';
}
function prayerTasks(p, s) {
    let a = basePrayerTasks(p, s);
    const postTask = a.find((t) => t.id === p + "-post");
    postTask.items =
        prefs.tasbihVariant === "34"
            ? [...post.slice(0, 4), "subhan34set", "hamd34set", "takbir34set", ...post.slice(8)]
            : [...post];
    if (p === "Fajr") postTask.items.splice(2, 0, "fajrTen");
    if (p === "Maghrib") postTask.items.splice(2, 0, "maghribTen");
    a.splice(
        1,
        0,
        task(
            p + "-wudu",
            "After wudu",
            "Only if you have just completed ablution; not tied to the clock.",
            "Situational",
            ["wuduWitness"],
        ),
    );
    postTask.desc +=
        " Choose one Tasbih form in Settings; the sequence shown is a selection, not an obligatory ordering.";
    const friday = p === "Dhuhr" && s.weekday === "Friday";
    if (p === "Dhuhr" && !friday) {
        let before = a.find((t) => t.id === "Dhuhr-before");
        before.desc = "Two or four rakʿahs are reported; follow the details of your school.";
    }
    return a;
}
function periodTasks(stage, s) {
    let a = basePeriodTasks(stage, s).filter(
        (t) => !["quran-general", "dhikr-general"].includes(t.id),
    );
    for (let t of a) {
        if (t.id === "witr") {
            t.kind = "Witr · scholarly differences";
            t.desc =
                "After Isha, before Fajr. Scholars differ on its legal status and form; follow qualified local guidance. If already prayed tonight, do not repeat.";
        }
    }
    {
        const add = (t) => a.push(t);
        if (["Fajr", "Duha"].includes(stage))
            add(
                task(
                    "juwayriyah-extra",
                    "Additional morning remembrance",
                    "Morning practice reported after Fajr.",
                    "Recommended",
                    ["juwayriyah"],
                ),
            );
        if (stage === "Asr")
            add(
                task(
                    "asr-extra",
                    "Four voluntary rakʿahs before Asr",
                    "Only before actually praying Asr; do not pray ordinary nafl after Asr. The report is graded Hasan by al-Tirmidhi.",
                    "Voluntary",
                    [],
                    ["tirmidhi", "430"],
                ),
            );
        if (stage === "Dhuhr" && s.weekday !== "Friday")
            add(
                task(
                    "dhuhr-extra",
                    "Four rakʿahs after Dhuhr",
                    "The report describes four before and four after Dhuhr. The four after include the usual two; do not count them as four additional rakʿahs. Sahih (al-Albani).",
                    "Voluntary",
                    [],
                    ["abudawud", "1269"],
                ),
            );
        if (stage === "Maghrib")
            add(
                task(
                    "maghrib-extra",
                    "Two voluntary rakʿahs before Maghrib",
                    "Only before the obligatory prayer, if time permits. Scholars differ on this practice; do not delay the congregation.",
                    "Voluntary",
                    [],
                    ["bukhari", "1183"],
                ),
            );
        if (stage === "Isha")
            add(
                task(
                    "night-extra",
                    "Additional night prayer",
                    "Pray in pairs after Isha and before Fajr, without repeating Witr.",
                    "Voluntary",
                    [],
                    ["bukhari", "990"],
                    true,
                ),
            );
        add(
            task(
                "quran-extra",
                "Read Qur’an",
                "Read from the Qur’an as general worship. No special surah or count is assigned to this period.",
                "General worship",
            ),
        );
        add(
            task(
                "general-extra",
                "Additional remembrance",
                "General dhikr, permitted throughout the day; not tied to this hour.",
                "General worship",
                ["fourwords", "hawqala", "twoWords"],
            ),
        );
        add(
            task(
                "dua-extra",
                "Additional duas",
                "Choose any of these general supplications. No particular hour or repetition count is prescribed.",
                "General supplication",
                [
                    "guidance",
                    "anxiety",
                    "goodBoth",
                    "yunus",
                    "knowledge",
                    "steadfast",
                    "parents",
                    "trustAllah",
                    "fireGeneral",
                ],
            ),
        );
        if (
            ["Fajr", "Sunrise", "Duha", "Midday", "Dhuhr", "Asr", "Maghrib", "Isha"].includes(stage)
        )
            add(
                task(
                    "daily-dhikr",
                    "Daily dhikr goals",
                    "These counts are for the whole day, not for each prayer.",
                    "Daily remembrance",
                    ["dailyTawhid", "dailyRepent"],
                ),
            );
        if (stage === "Duha")
            add(
                task(
                    "duha-extra",
                    "Extend Duha prayer",
                    "If you wish, pray four or more rakʿahs within the Duha window; follow your school’s limits.",
                    "Voluntary",
                    [],
                    ["muslim", "719a"],
                ),
            );
    }
    return a;
}

function feedHTML(groups, s) {
    if (!groups.length) return '<div class="empty">No recommendations for this period.</div>';
    return `<div class="reading-status" aria-label="Reading position"><span id="reading-position">Reading guide</span><span class="reading-track" aria-hidden="true"><span id="reading-fill"></span></span></div>${page === "Today" ? "" : `<div class="feed-jumps" aria-label="Jump to worship section">${groups.map((g) => `<button class="feed-chip" data-jump="${g.id}">${escapeHtml(g.title)}</button>`).join("")}</div>`}<div class="worship-feed">${groups.map((g, i) => `<section class="feed-section" id="feed-${g.id}" data-feed-group="${g.id}"><div class="feed-heading"><span class="feed-number">${String(i + 1).padStart(2, "0")}</span><div><h3>${escapeHtml(g.title)}</h3><p>${escapeHtml(g.sub)}</p></div></div>${taskCards(g.tasks, s)}</section>`).join("")}</div><div class="feed-end"><strong>End of this period’s guide</strong><p class="small">There is no need to complete every optional practice. Return whenever you wish.</p><button class="secondary" data-live>Return to current period</button></div>`;
}
function refreshClock(s) {
    const c = $("#clock");
    if (c) c.textContent = clock(s.min);
    const w = $(".window-grid");
    if (w)
        w.innerHTML =
            windowHTML(s) +
            `<div class="panel next-card"><div><div class="eyebrow">Up next</div><h3>${s.t.valid ? s.upcoming + " · " + fmt(s.upcomingMin) : "Unavailable"}</h3></div><strong>${s.t.valid && Number.isFinite(s.upcomingMin) ? duration(s.upcomingMin - s.min) : "—"}</strong></div>`;
    const live = $("#feed-live-clock");
    if (live) live.textContent = s.upcoming + " in " + duration(s.upcomingMin - s.min);
}
let focusFrame = 0;
function queueReadingFocus() {
    if (focusFrame) return;
    focusFrame = requestAnimationFrame(() => {
        focusFrame = 0;
        const feed = $(".worship-feed");
        if (!feed) return;
        const cards = [...feed.querySelectorAll(".dua-inline")];
        const sections = [...feed.querySelectorAll(".feed-section")];
        const y = innerHeight * 0.44;
        const visible = cards.filter((c) => {
            const r = c.getBoundingClientRect();
            return r.bottom > 80 && r.top < innerHeight - 64;
        });
        const current =
            visible.find((c) => {
                const r = c.getBoundingClientRect();
                return r.top <= y && r.bottom >= y;
            }) ||
            visible.reduce(
                (a, c) =>
                    !a ||
                    Math.abs(c.getBoundingClientRect().top - y) <
                        Math.abs(a.getBoundingClientRect().top - y)
                        ? c
                        : a,
                null,
            );
        feed.querySelectorAll(".reading-focus").forEach((c) => {
            if (c !== current) c.classList.remove("reading-focus");
        });
        if (current && prefs.visualEffects) current.classList.add("reading-focus");
        const sec =
            current?.closest(".feed-section") ||
            sections.find((c) => c.getBoundingClientRect().bottom > 100);
        document.querySelectorAll(".feed-chip").forEach((b) => {
            const active = sec?.dataset.feedGroup === b.dataset.jump;
            b.classList.toggle("chip-current", active);
            if (active) b.setAttribute("aria-current", "location");
            else b.removeAttribute("aria-current");
        });
        const label = $("#live-reading");
        if (label)
            label.textContent = current
                ? (sec?.querySelector("h3")?.textContent || "") +
                  " · " +
                  (cards.indexOf(current) + 1) +
                  " / " +
                  cards.length
                : "";
        const pos = $("#reading-position"),
            fill = $("#reading-fill");
        if (pos)
            pos.textContent = current
                ? `Reading ${cards.indexOf(current) + 1} of ${cards.length} recitations`
                : "Explore this worship period";
        if (fill) {
            const r = feed.getBoundingClientRect();
            fill.style.width =
                Math.min(
                    100,
                    Math.max(0, ((innerHeight * 0.55 - r.top) / Math.max(1, r.height)) * 100),
                ) + "%";
        }
    });
}
window.addEventListener("scroll", queueReadingFocus, { passive: true });
window.addEventListener("resize", queueReadingFocus, { passive: true });

/* V8 extensions */
let worshipIntent = "all",
    awakeLock = null,
    speech = null,
    pendingInstall = null,
    exploreTopic = "All";
const basePeriodV8 = periodTasks,
    baseSettingsV8 = settings,
    baseCalendarV8 = calendar,
    baseDrawV8 = drawReader,
    baseRenderV8 = render;
const topicMap = {
    Anxiety: ["anxiety", "distress", "sufficient", "musaEase"],
    "Sadness & hardship": ["distress", "ayub", "calamity", "yunus"],
    Gratitude: ["gratitude", "hamd", "fourwords"],
    Uncertainty: ["guidance", "mercy", "sufficient", "lifeRectify"],
    Forgiveness: ["sayyid", "adam", "forgive", "laylatPardon"],
    Family: ["family", "parents", "ibrahimPrayer", "forgiveFamily"],
    Provision: ["musaProvision", "fajrProvision", "lifeRectify"],
    "Health & protection": ["painName", "painRefuge", "protection", "wellbeing"],
    "Patience & hope": ["patience", "yunus", "ayub", "goodBoth"],
    "Everyday life": ["leaveHome", "rain", "mosquein", "mosqueout", "food"],
    "Night & sleep": ["bedName", "sleepSubmit", "sleepPraise", "nightAwake", "kursi"],
    Ramadan: ["laylatPardon", "adam", "goodBoth"],
};
const insight = {
    forgive: [
        "Seeking forgiveness after prayer acknowledges our shortcomings even after an act of worship.",
        "What can I improve in my next prayer?",
    ],
    peace: [
        "This remembrance directs our longing for peace to Allah.",
        "What worries can I entrust to Allah?",
    ],
    sufficient: [
        "These words express reliance on Allah.",
        "What am I finding difficult to entrust to Allah?",
    ],
    musaProvision: [
        "Musa’s supplication recognises our dependence on Allah for goodness.",
        "What lawful provision do I need to ask for?",
    ],
    gratitude: [
        "Gratitude includes using blessings in ways that please Allah.",
        "Which blessing can I use well today?",
    ],
    adam: [
        "The supplication combines acknowledging wrongdoing with asking for mercy.",
        "What do I need to repent for?",
    ],
    family: [
        "This supplication asks for goodness in family life and righteous example.",
        "How can I model good character at home?",
    ],
    laylatPardon: [
        "Ask Allah for pardon during the last ten nights of Ramadan.",
        "What do I hope Allah will forgive?",
    ],
    juwayriyah: [
        "The wording expresses praise on a vast scale.",
        "Consider the greatness of Allah’s creation.",
    ],
    dailyTawhid: [
        "The remembrance affirms Allah’s oneness and sovereignty.",
        "What helps me keep worship sincere?",
    ],
};
const virtues = {
    twoWords:
        "The narration describes these two phrases as light on the tongue, heavy on the scale and beloved to the Most Merciful (Bukhari 6406).",
    dailyTawhid:
        "The narration describes forgiveness-related reward and protection from Satan for the day (Bukhari 3293; verify full wording in the source).",
    kursi: "The narration reports protection during the night when recited before sleep (Bukhari 2311).",
    sayyid: "The narration describes a virtue for reciting with certainty and dying during the relevant day or night (Bukhari 6306).",
};
// Local Arabic sources retain reference numbers; missing records are explicit.
// English explanations are the app's existing summaries, not full translations.
function proofHTML(book, num, d = null) {
    const p = localProof(book, num);
    if (p)
        return (
            '<details class="proof-record"><summary>Read original Arabic narration</summary><div class="proof-arab" lang="ar" dir="rtl">' +
            escapeHtml(p.arab) +
            '</div><p class="small">Arabic: Hadith API v1 · ' +
            escapeHtml(refs[book] + " " + num) +
            " · dataset record " +
            escapeHtml(p.id) +
            '</p><p class="small">English context is separate; consult the cited source for a complete translation.</p></details>'
        );
    if (book === "quran" && d)
        return (
            '<div class="proof-verse"><strong>Qur’anic evidence · ' +
            escapeHtml(num) +
            '</strong><div class="proof-arab" lang="ar" dir="rtl">' +
            escapeHtml(d.arab) +
            "</div><p>" +
            escapeHtml(d.translation) +
            '</p><p class="small">Local supplication or verse excerpt; not necessarily the entire verse.</p></div>'
        );
    return '<p class="small">Full Arabic text is not yet included for this reference. See the original source for verification.</p>';
}
function learningHTML(d) {
    const e = evidenceFor(d);
    return (
        '<details class="learn-more"><summary>Meaning, occasion & evidence</summary><p class="small"><b>When:</b> ' +
        escapeHtml(d.note) +
        "</p>" +
        (e.note ? "<p><b>Published evidence summary:</b> " + escapeHtml(e.note) + "</p>" : "") +
        "<p>" +
        source(d.book, d.num) +
        "</p>" +
        proofHTML(d.book, d.num, d) +
        '<div class="evidence-links">' +
        e.links
            .map(
                (l) =>
                    '<p><a href="' +
                    escapeHtml(httpsLink(l.url)) +
                    '" target="_blank" rel="noopener">' +
                    escapeHtml(l.label) +
                    " ↗</a></p>",
            )
            .join("") +
        '</div><p class="small">' +
        (e.checked
            ? "Reference cross-checked in V13.4."
            : "Further entry-level source checking pending.") +
        " Linked publications are not an endorsement or scholarly approval of this application.</p></details>"
    );
}
function intentHTML() {
    return "";
}
function filterIntent(tasks) {
    return tasks;
}
function hijriParts(s) {
    try {
        let dt = addDay(
            s.date,
            (s.t.valid && s.min >= s.t.Maghrib ? 1 : 0) + Number(prefs.hijriOffset || 0),
        );
        let x = new Intl.DateTimeFormat("en-u-ca-islamic-civil", {
            month: "numeric",
            day: "numeric",
            timeZone: "UTC",
        }).formatToParts(new Date(dt + "T12:00:00Z"));
        return Object.fromEntries(x.map((v) => [v.type, Number(v.value)]));
    } catch {
        return {};
    }
}
function prohibitedFast(s) {
    let h = hijriParts(s);
    return (
        (h.month === 10 && h.day === 1) ||
        (h.month === 12 && h.day >= 10 && h.day <= 13) ||
        h.month === 9
    );
}
function seasonal(s) {
    let h = hijriParts(s),
        a = [];
    const t = (id, title, desc, items = [], ref = null) =>
        task(id, title, desc, "Calendar guidance", items, ref);
    if (h.month === 9) {
        a.push(
            t(
                "friday-season-ramadan",
                "Ramadan",
                "Observe obligatory fasting if eligible. Confirm dates locally. Qur’an 2:183–185.",
                [],
                ["quran", "2:183–185"],
            ),
        );
        if (h.day >= 21 && (s.min >= s.t.Maghrib || s.min < s.t.Fajr))
            a.push(
                t(
                    "friday-season-qadr",
                    "Last ten nights of Ramadan",
                    "Seek Laylat al-Qadr in the last ten nights; do not assume a fixed date.",
                    ["laylatPardon"],
                    ["bukhari", "2017"],
                ),
            );
    }
    if ((h.month === 10 && h.day === 1) || (h.month === 12 && h.day === 10))
        a.push(
            t(
                "friday-season-eid",
                "Eid",
                "Confirm local moon sighting; fasting on Eid is prohibited.",
                [],
                ["bukhari", "1990"],
            ),
        );
    if (h.month === 12 && h.day <= 10)
        a.push(
            t(
                "friday-season-dhul",
                "First ten days of Dhul Hijjah",
                "Increase righteous deeds. No fixed additional dhikr count is assigned.",
                [],
                ["bukhari", "969"],
            ),
        );
    if (h.month === 12 && h.day === 9)
        a.push(
            t(
                "friday-season-arafah",
                "Day of Arafah",
                "Voluntary fasting for eligible non-pilgrims; confirm date and local guidance.",
                [],
                ["muslim", "1162a"],
            ),
        );
    if (h.month === 1 && (h.day === 9 || h.day === 10))
        a.push(
            t(
                "friday-season-ashura",
                "Ashura",
                "Voluntary fasting on the tenth, with the ninth as recommended by scholars.",
                [],
                ["muslim", "1134a"],
            ),
        );
    if ([13, 14, 15].includes(h.day) && !(h.month === 12 && h.day === 13) && h.month !== 9)
        a.push(
            t(
                "friday-season-white",
                "White days",
                "Optional fasting on the 13th, 14th and 15th where eligible.",
                [],
                ["tirmidhi", "761"],
            ),
        );
    return a;
}
periodTasks = function (stage, s) {
    let a = basePeriodV8(stage, s);
    let q = a.find((t) => t.id === "dua-extra");
    if (q)
        q.items.push(
            "lifeRectify",
            "musaEase",
            "musaProvision",
            "adam",
            "sufficient",
            "gratitude",
            "family",
            "mercy",
        );
    if (stage === "Tahajjud" || stage === "Night worship")
        a.push(
            task(
                "night-reflection",
                "Night-time supplication",
                "Ask Allah for forgiveness and your needs; the last third is especially virtuous. These are general Qur’anic and Prophetic supplications.",
                "General supplication",
                ["adam", "lifeRectify", "mercy"],
                ["bukhari", "1145"],
                true,
            ),
        );
    if (stage === "Fajr" || stage === "Duha")
        a.push(
            task(
                "leave-home",
                "When leaving home",
                "Recite when actually leaving home.",
                "Situational",
                ["leaveHome"],
            ),
        );
    if (stage === "Bedtime" && !a.some((t) => t.items.includes("bedName")))
        a.push(
            task(
                "bed-extra",
                "When going to bed",
                "A recorded bedtime supplication.",
                "Recommended",
                ["bedName"],
                null,
                true,
            ),
        );
    if (stage === s.stage) a.push(...seasonal(s));
    return a;
};
function explore() {
    let list =
        exploreTopic === "All" ? [] : (topicMap[exploreTopic] || []).map(getDua).filter(Boolean);
    return (
        heading(
            "Explore",
            "Find supplications for your circumstances, without assigning them a new prescribed time.",
        ) +
        `<div class="topic-grid">${Object.keys(topicMap)
            .map(
                (x, i) =>
                    `<button class="panel topic ${exploreTopic === x ? "on" : ""}" data-topic="${escapeHtml(x)}"><span class="topic-icon">${["◌", "☾", "✧", "◇"][i % 4]}</span><strong>${escapeHtml(x)}</strong><span class="small">${topicMap[x].length} selections</span></button>`,
            )
            .join(
                "",
            )}</div>${exploreTopic !== "All" ? `<h2 class="sectionhead">${escapeHtml(exploreTopic)}</h2>${libraryItems(list)}` : ""}<div class="panel sectionhead"><div><h2>Islamic calendar</h2><p class="small">Weekly and seasonal worship guidance.</p></div><button class="secondary" data-nav="Calendar">View calendar</button></div><div class="panel sectionhead"><div><h2>Prayer guides</h2><p class="small">Browse the five prayers without changing your live feed.</p></div><button class="secondary" data-nav="Salah">Browse Salah</button></div>`
    );
}
function savedPage() {
    return (
        heading("Saved duas", "Your private bookmarks, available on this device.") +
        libraryItems(db.filter((d) => favorites[d.id]))
    );
}
calendar = function (s) {
    return baseCalendarV8(s).replace(
        /<section class="panel"><h2>Special occasions<\/h2>.*?<\/section>/s,
        `<section class="panel"><h2>Special occasions</h2><p class="small">Estimated Hijri dates; confirm with your local authority.</p>${
            seasonal(s)
                .map(
                    (t) =>
                        `<h3>${escapeHtml(t.title)}</h3><p>${escapeHtml(t.desc)}</p>${t.items.map((id) => inlineDua(getDua(id), "calendar")).join("")}`,
                )
                .join("") || "<p>No special calendar guidance for the current estimated date.</p>"
        }<p class="small">Ramadan, last ten nights, Eid, Dhul Hijjah, Arafah, Ashura and white days are recognised.</p></section>`,
    );
};
function downloadJSON(name, obj) {
    let u = URL.createObjectURL(
        new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }),
    );
    let a = document.createElement("a");
    a.href = u;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
}
function showStatus(text) {
    let x = $("#v8-status");
    if (!x) {
        x = document.createElement("div");
        x.id = "v8-status";
        x.setAttribute("role", "status");
        document.body.append(x);
    }
    x.textContent = text;
    clearTimeout(showStatus.timer);
    showStatus.timer = setTimeout(() => (x.textContent = ""), 4500);
}
function stopSpeech() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    speech = null;
}
function playSpeech(id) {
    let d = getDua(id);
    if (!d) return;
    if (!("speechSynthesis" in window)) {
        showStatus("Device speech playback is not supported.");
        return;
    }
    let voices = speechSynthesis.getVoices().filter((v) => /^ar(-|_)/i.test(v.lang));
    if (!voices.length) {
        showStatus(
            "No Arabic device voice is available. Install an Arabic voice in device settings.",
        );
        return;
    }
    if (
        !confirm(
            "Play synthetic Arabic speech? This is not a verified reciter or a pronunciation reference.",
        )
    )
        return;
    stopSpeech();
    let u = new SpeechSynthesisUtterance(d.arab);
    u.lang = voices[0].lang;
    u.voice = voices[0];
    u.rate = Number(prefs.speechRate || 0.85);
    u.onerror = () => showStatus("Arabic speech playback was unavailable.");
    speech = u;
    speechSynthesis.speak(u);
}
async function releaseAwake() {
    if (awakeLock) {
        try {
            await awakeLock.release();
        } catch {}
        awakeLock = null;
    }
}
let awakePending = false;
async function ensureAwake() {
    if (
        !prefs.keepAwake ||
        !readerState ||
        document.hidden ||
        awakePending ||
        (awakeLock && !awakeLock.released) ||
        !navigator.wakeLock
    )
        return;
    awakePending = true;
    try {
        const lock = await navigator.wakeLock.request("screen");
        if (!prefs.keepAwake || !readerState || document.hidden) {
            await lock.release();
            return;
        }
        awakeLock = lock;
        lock.addEventListener("release", () => {
            if (awakeLock === lock) awakeLock = null;
        });
    } catch {
    } finally {
        awakePending = false;
    }
}
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) ensureAwake();
});
function ringHTML(n, max) {
    return `<div class="focus-ring" role="img" aria-label="${n} of ${max} recitations" style="--ring:${(360 * n) / max}deg"><div><b>${n}</b><span>of ${max}</span></div></div>`;
}
function rememberReading() {
    let c = $(".reading-focus");
    if (page === "Today" && c && c.dataset.readingId)
        store.set("yas-reading", {
            date: state().date,
            stage: focusStage || state().stage,
            id: c.dataset.readingId,
        });
}
function resumeReading() {
    let r = store.get("yas-reading", null);
    if (!r || r.date !== state().date) {
        showStatus("No reading position saved for today.");
        return;
    }
    page = "Today";
    focusStage = r.stage === state().stage ? null : r.stage;
    worshipIntent = "all";
    render();
    let x = [...document.querySelectorAll("[data-reading-id]")].find(
        (x) => x.dataset.readingId === r.id,
    );
    if (x) x.scrollIntoView({ block: "center" });
    else showStatus("Saved item is not available in this layout.");
}
let readingSaveTimer;
window.addEventListener(
    "scroll",
    () => {
        clearTimeout(readingSaveTimer);
        readingSaveTimer = setTimeout(rememberReading, 350);
    },
    { passive: true },
);
function reportCorrection(id) {
    let d = getDua(id);
    if (!d) return;
    let message = prompt(
        "Describe the issue with this recitation or reference. Your report stays on this device until exported.",
    );
    if (!message?.trim()) return;
    let list = store.get("yas-reports", []);
    list.push({
        id,
        reference: d.book + " " + d.num,
        message: message.trim(),
        at: new Date().toISOString(),
        status: "pending",
    });
    store.set("yas-reports", list);
    showStatus("Correction saved locally. Export it from Settings.");
}
settings = function (s) {
    return (
        baseSettingsV8(s).replace(
            "In-app reminders only; no background push, cloud sync or verified audio in this edition.",
            "In-app reminders only. No background push, cloud sync or verified reciter audio in this edition.",
        ) +
        `<section class="panel extra-settings"><h2>Focus & accessibility</h2><label class="field"><span><input type="checkbox" id="keepAwake" ${prefs.keepAwake ? "checked" : ""}> Keep screen awake while reading a dua</span></label><p class="small">Off by default. Applies to the dedicated dua reader on supported devices; the screen lock is released when the reader closes.</p><label class="field"><span><input type="checkbox" id="periodTheme" ${prefs.periodTheme !== false ? "checked" : ""}> Dynamic prayer-period accents</span></label><label class="field"><span><input type="checkbox" id="gentleVibration" ${prefs.gentleVibration ? "checked" : ""}> Gentle vibration on reaching a count (supported devices)</span></label></section><section class="panel extra-settings"><h2>Offline & privacy</h2><p class="small">Install on supported browsers using HTTPS or localhost. Text remains available after the first successful offline cache. Notifications when closed require future infrastructure.</p><button class="secondary" data-install>Install app</button> <button class="secondary" data-export>Export private data</button><p class="small">Optional local export contains preferences, favourites and any recorded worship. Keep it private.</p></section><section class="panel extra-settings"><h2>Content review</h2><p class="small">${db.length} source-linked entries. Qualified review pending. Corrections are stored locally; no report is sent automatically.</p><button class="secondary" data-reports>Export correction reports (${store.get("yas-reports", []).length})</button> <button class="secondary" data-content-export>Export review database</button></section>`
    );
};
window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    pendingInstall = e;
});
render = function () {
    baseRenderV8();
    let s = state();
    document.body.dataset.period =
        prefs.periodTheme === false ? "none" : s.stage.toLowerCase().replaceAll(" ", "-");
    if (page === "Today" && store.get("yas-reading", null)) {
        let bar = $(".home-toolbar");
        if (bar && !$("#resumeReading")) {
            let b = document.createElement("button");
            b.id = "resumeReading";
            b.className = "quiet resume-reading";
            b.textContent = "Resume reading";
            bar.insertAdjacentElement("afterend", b);
        }
    }
};
// New controls are isolated from the original event delegation.
document.addEventListener("click", async (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    let d = b.dataset;
    if (d.intent) {
        worshipIntent = d.intent;
        render();
        $("#period-guide")?.scrollIntoView({ block: "start" });
    } else if (d.topic) {
        exploreTopic = d.topic;
        render();
    } else if (d.focusDua) {
        showReader([d.focusDua], d.context, "Focus mode");
        document.body.classList.add("focus-mode");
    } else if (d.audioDua) playSpeech(d.audioDua);
    else if ("stopAudio" in d) stopSpeech();
    else if (d.correction) reportCorrection(d.correction);
    else if (b.id === "resumeReading") resumeReading();
    else if ("install" in d) {
        if (pendingInstall) {
            await pendingInstall.prompt();
            pendingInstall = null;
        } else
            showStatus("Use your browser menu: Add to Home Screen or Install app (if supported).");
    } else if ("export" in d)
        downloadJSON("yas-private-backup.json", { prefs, done, counts, favorites });
    else if ("reports" in d)
        downloadJSON("yas-correction-reports.json", store.get("yas-reports", []));
    else if ("contentExport" in d) downloadJSON("yas-review-content.json", db);
    if (
        prefs.gentleVibration &&
        ((d.recite && b.disabled) || (b.id === "increment" && $("#increment")?.disabled))
    )
        navigator.vibrate?.(25);
});
document.addEventListener("change", (e) => {
    if (["periodTheme", "gentleVibration", "keepAwake"].includes(e.target.id)) {
        prefs[e.target.id] = e.target.checked;
        save();
        if (e.target.id === "periodTheme")
            document.body.dataset.period =
                prefs.periodTheme === false
                    ? "none"
                    : state().stage.toLowerCase().replaceAll(" ", "-");
        if (e.target.id === "keepAwake" && !prefs.keepAwake) releaseAwake();
    }
    if (e.target.id === "speechRate") {
        prefs.speechRate = +e.target.value;
        save();
    }
});
let swipeStart = null;
document.addEventListener(
    "touchstart",
    (e) => {
        if (e.target.closest(".guide-header") && e.touches.length === 1)
            swipeStart = [e.touches[0].clientX, e.touches[0].clientY];
        else swipeStart = null;
    },
    { passive: true },
);
document.addEventListener(
    "touchend",
    (e) => {
        if (!swipeStart) return;
        let x = e.changedTouches[0].clientX - swipeStart[0],
            y = e.changedTouches[0].clientY - swipeStart[1];
        swipeStart = null;
        if (Math.abs(x) < 70 || Math.abs(y) > 40 || page !== "Today") return;
        let tiles = [...document.querySelectorAll("[data-stage]")],
            i = tiles.findIndex((t) => t.getAttribute("aria-pressed") === "true");
        tiles[i + (x < 0 ? 1 : -1)]?.click();
    },
    { passive: true },
);

// V9: decorative, time-aware UI. No religious data or time formula changes.
const motionAllowed = () =>
    prefs.visualEffects && !matchMedia("(prefers-reduced-motion: reduce)").matches;
const skyNames = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
function skyModel(s) {
    if (!s.t.valid) return null;
    let t = s.t,
        m = s.min;
    const day = m >= t.Sunrise && m < t.Maghrib;
    let start, end, progress, phase, kind;
    if (day) {
        start = t.Sunrise;
        end = t.Maghrib;
        kind = "sun";
        phase = "day";
    } else if (m < t.Sunrise) {
        if (!s.prev.valid) return null;
        start = s.prev.Maghrib - 1440;
        end = t.Sunrise;
        kind = "moon";
        phase = m >= t.Fajr ? "dawn" : "night";
    } else {
        if (!s.next.valid) return null;
        start = t.Maghrib;
        end = 1440 + s.next.Sunrise;
        kind = "moon";
        phase = m < t.Isha ? "dusk" : "night";
    }
    progress = Math.max(0, Math.min(1, (m - start) / (end - start)));
    return {
        phase,
        kind,
        x: 24 + 352 * progress,
        y: 102 - 304 * progress * (1 - progress),
        start,
        end,
        progress,
    };
}
function skyHTML(s) {
    let v = skyModel(s);
    if (!v || !prefs.skyClock) return "";
    const stars = Array.from(
        { length: 14 },
        (_, i) =>
            `<circle class="sky-star" cx="${18 + ((i * 83) % 365)}" cy="${10 + ((i * 37) % 62)}" r="${i % 4 === 0 ? 1.5 : 0.85}" fill="#f8e7b1" style="--delay:${-(i % 7)}s"/>`,
    ).join("");
    return `<section class="sky-clock" id="skyClock" data-phase="${v.phase}" aria-label="Illustrative sun and night prayer clock"><div class="sky-visual"><div class="sky-pattern" aria-hidden="true"></div><div class="sky-header"><span>Journey through your day</span><span id="skyPhase">${v.kind === "sun" ? "Daylight" : "Night journey"} · live</span></div><svg viewBox="0 0 400 122" aria-hidden="true"><defs><radialGradient id="skyGlow"><stop offset="0" stop-color="#ffe6a2" stop-opacity=".35"/><stop offset="1" stop-color="#ffe6a2" stop-opacity="0"/></radialGradient></defs><g class="sky-stars">${stars}</g><g class="sky-cloud" fill="none" stroke="#f5e8c2" stroke-opacity=".19" stroke-width="2" stroke-linecap="round"><path d="M36 53q14-7 28 0h23m205 15q12-6 24 0h23"/></g><path d="M24 102 Q200 -50 376 102" fill="none" stroke="#e9d6a4" stroke-opacity=".65" stroke-width="1.2" stroke-dasharray="3 5"/><path d="M0 109Q45 98 90 109T180 109T270 109T400 109V122H0Z" fill="#123a30" opacity=".8"/><path d="M0 113Q100 104 200 115T400 112V122H0Z" fill="#102f28"/><g id="skyOrb" class="sky-orb" data-kind="${v.kind}" style="transform:translate(${v.x}px,${v.y}px)"><circle r="27" fill="url(#skyGlow)"/><circle class="sun-shape" r="9" fill="#ffe1a0"/><path class="moon-shape" d="M3 -12A12 12 0 1 0 10 8A10 10 0 0 1 3 -12Z" fill="#ffe1a0"/></g><circle cx="24" cy="102" r="2.5" fill="#d8c28a"/><circle cx="376" cy="102" r="2.5" fill="#d8c28a"/></svg></div><div class="sky-foot"><div class="sky-times" id="skyTimes">${skyTimesHTML(s)}</div><p class="sky-caption" id="skyCaption">${skyCaption(v)}</p></div></section>`;
}
function skyTimesHTML(s) {
    let active = prayerWindow(s)?.p;
    return skyNames
        .map(
            (n) =>
                `<div class="sky-time ${active === n ? "active" : ""}" ${active === n ? 'aria-current="time"' : ""}><b>${n}</b>${fmt(s.t[n])}</div>`,
        )
        .join("");
}
function skyCaption(v) {
    return `${v.kind === "sun" ? "Sunrise to sunset" : "Sunset to sunrise"} · ${fmt(v.start)}–${fmt(v.end)} · illustrative path, not astronomical elevation`;
}
function refreshSky(s) {
    const el = $("#skyClock");
    if (!el) return;
    let v = skyModel(s);
    if (!v) {
        el.hidden = true;
        return;
    }
    el.hidden = false;
    el.dataset.phase = v.phase;
    let orb = $("#skyOrb");
    orb.dataset.kind = v.kind;
    orb.style.transform = `translate(${v.x}px,${v.y}px)`;
    $("#skyPhase").textContent = (v.kind === "sun" ? "Daylight" : "Night journey") + " · live";
    $("#skyCaption").textContent = skyCaption(v);
    let times = skyTimesHTML(s);
    if ($("#skyTimes").innerHTML !== times) $("#skyTimes").innerHTML = times;
}
const oldDash9 = dashboard;
dashboard = function (s) {
    return oldDash9(s)
        .replace('class="hero"', 'class="hero v9-hero"')
        .replace(
            '</div></section><div class="home-toolbar">',
            "</div>" + skyHTML(s) + '</section><div class="home-toolbar">',
        );
};
const oldSave9 = save;
save = function () {
    oldSave9();
    document.body.classList.toggle("v9-motion", motionAllowed());
    document.body.classList.toggle("v9-no-sky", !prefs.skyMotion);
    document.body.classList.toggle("v9-no-pattern", !prefs.geometricPattern);
};
const oldSettings9 = settings;
settings = function (s) {
    return (
        oldSettings9(s) +
        `<section class="panel extra-settings"><h2>Live visuals</h2><p class="small">All effects are optional. Device reduced-motion preferences override animations. The prayer clock is illustrative; prayer times remain estimates.</p>${[
            ["skyClock", "Show live sun and night prayer clock"],
            ["skyMotion", "Animate sky, clouds and stars"],
            ["ambientBackground", "Time-aware page background (olive, green and gold)"],
            ["geometricPattern", "Show subtle geometric patterns"],
            ["beadStyle", "Digital Tasbih beads (instead of the circular counter)"],
            ["prayerArt", "Illustrated prayer-start announcements"],
        ]
            .map(
                ([id, label]) =>
                    `<label class="field"><span><input type="checkbox" id="${id}" ${prefs[id] ? "checked" : ""}> ${label}</span></label>`,
            )
            .join("")}</section>`
    );
};
const oldRing9 = ringHTML;
ringHTML = function (n, max) {
    if (!prefs.beadStyle) return oldRing9(n, max);
    let dots = Array.from({ length: max }, (_, i) => {
        const a = (2 * Math.PI * i) / max - Math.PI / 2;
        return `<circle class="bead ${i < n ? "filled" : i === n ? "next" : ""}" data-bead-index="${i}" cx="${120 + 95 * Math.cos(a)}" cy="${120 + 95 * Math.sin(a)}" r="${Math.min(7.8, Math.max(2.1, ((95 * Math.PI) / max) * 0.71))}"/>`;
    }).join("");
    return `<svg class="bead-counter" viewBox="0 0 240 240" role="img" aria-label="${n} of ${max} recitations"><circle class="bead-track" cx="120" cy="120" r="95"/>${dots}<text x="120" y="118" font-size="43" font-weight="600" text-anchor="middle">${n}</text><text x="120" y="141" font-size="13" text-anchor="middle">of ${max}</text></svg>`;
};
function syncBeads() {
    if (!prefs.beadStyle) return;
    document.querySelectorAll("[data-recite]").forEach((b) => {
        const limit = +b.dataset.limit;
        if (!limit) return;
        const k = b.dataset.recite,
            n = (prefs.homeView === "checklist" ? counts : feedCounts)[k] || 0;
        let bar = b.parentElement.querySelector(".inline-beads");
        if (!bar) {
            bar = document.createElement("div");
            bar.className = "inline-beads";
            bar.setAttribute("aria-hidden", "true");
            b.parentElement.prepend(bar);
            const segments = Math.min(33, limit);
            bar.style.setProperty("--segments", segments);
            for (let i = 0; i < segments; i++) bar.append(document.createElement("i"));
        }
        const dots = [...bar.children],
            filled = Math.floor(Math.min(1, n / limit) * dots.length);
        dots.forEach((dot, i) => dot.classList.toggle("filled", i < filled));
    });
}
let skyObserver = null,
    revealObserver = null,
    lastVisualPage = "";
function mountVisuals() {
    skyObserver?.disconnect();
    revealObserver?.disconnect();
    const sky = $("#skyClock");
    if (sky) {
        if ("IntersectionObserver" in window) {
            skyObserver = new IntersectionObserver((es) =>
                es.forEach((e) => e.target.classList.toggle("in-view", e.isIntersecting)),
            );
            skyObserver.observe(sky);
        } else sky.classList.add("in-view");
    }
    syncBeads();
    if (motionAllowed() && "IntersectionObserver" in window) {
        revealObserver = new IntersectionObserver(
            (es) =>
                es.forEach((e) => {
                    if (e.isIntersecting) {
                        e.target.classList.add("v9-enter");
                        revealObserver.unobserve(e.target);
                    }
                }),
            { threshold: 0.12 },
        );
        document
            .querySelectorAll(".worship-feed .dua-inline")
            .forEach((el) => revealObserver.observe(el));
    }
    if (lastVisualPage !== page && motionAllowed()) {
        let app = $("#app");
        app.classList.remove("v9-page");
        void app.offsetWidth;
        app.classList.add("v9-page");
    }
    lastVisualPage = page;
}
const oldRender9 = render;
render = function () {
    oldRender9();
    mountVisuals();
};
const oldClock9 = refreshClock;
refreshClock = function (s) {
    oldClock9(s);
    refreshSky(s);
};
const oldReminder9 = updateReminder;
updateReminder = function (s) {
    const el = $("#prayerReminder");
    let lastKey = el.dataset.key,
        wasHidden = el.hidden;
    oldReminder9(s);
    const arrival = !el.hidden && prefs.prayerArt && el.dataset.key.includes("|start|");
    el.classList.toggle("v9-arrival", arrival);
    if (arrival && !el.querySelector(".reminder-art"))
        el.insertAdjacentHTML(
            "afterbegin",
            '<svg class="reminder-art" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#ffffff0d"/><path d="M26 5A13 13 0 1 0 36 23A12 12 0 0 1 26 5Z" fill="currentColor"/><path d="M8 40V27H12V23L15 18L18 23V29H20Q24 21 28 29H30V23L33 18L36 23V27H40V40Z" fill="#245b48" stroke="currentColor" stroke-width=".8"/></svg>',
        );
    if (arrival && (lastKey !== el.dataset.key || wasHidden)) {
        el.classList.remove("v9-new");
        void el.offsetWidth;
        el.classList.add("v9-new");
    } else if (!arrival) el.classList.remove("v9-new");
};
document.addEventListener("change", (e) => {
    const id = e.target.id;
    if (
        [
            "skyClock",
            "skyMotion",
            "ambientBackground",
            "beadStyle",
            "prayerArt",
            "geometricPattern",
        ].includes(id)
    ) {
        prefs[id] = e.target.checked;
        save();
        updateReminder(state());
    }
});
document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (
        b.dataset.recite ||
        b.dataset.resetRecite ||
        b.id === "increment" ||
        b.id === "resetCount" ||
        b.id === "closeReader"
    ) {
        syncBeads();
        if (motionAllowed() && (b.dataset.recite || b.id === "increment")) {
            let btn = b.id === "increment" ? $("#increment") : b;
            btn?.classList.remove("count-flash");
            if (btn) {
                void btn.offsetWidth;
                btn.classList.add("count-flash");
            }
            let dot =
                b.id === "increment"
                    ? $(".bead-counter .bead.filled:last-of-type")
                    : b.parentElement.querySelector(".inline-beads .filled:last-child");
            const filled =
                b.id === "increment"
                    ? [...document.querySelectorAll(".bead-counter .bead.filled")]
                    : [...b.parentElement.querySelectorAll(".inline-beads .filled")];
            dot = filled.at(-1) || dot;
            dot?.classList.add("pulse");
            setTimeout(() => dot?.classList.remove("pulse"), 450);
        }
    }
    if (b.dataset.favorite && b.getAttribute("aria-pressed") === "true" && motionAllowed()) {
        b.classList.remove("saved-flash");
        void b.offsetWidth;
        b.classList.add("saved-flash");
    }
});
let compactFrame = 0;
window.addEventListener(
    "scroll",
    () => {
        if (compactFrame) return;
        compactFrame = requestAnimationFrame(() => {
            compactFrame = 0;
            let bar = $(".feed-livebar");
            if (bar) bar.classList.toggle("v9-scrolled", bar.getBoundingClientRect().top <= 2);
        });
    },
    { passive: true },
);
matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", () => save());
document.addEventListener("visibilitychange", () => {
    const sky = $("#skyClock");
    if (document.hidden) sky?.classList.remove("in-view");
    else if (sky) {
        const r = sky.getBoundingClientRect();
        sky.classList.toggle("in-view", r.bottom > 0 && r.top < innerHeight);
        refreshSky(state());
    }
});

// V10: reader-only presentation and gestures. Shared recitation data and counts are unchanged.
const oldSettings10 = settings;
settings = function (s) {
    return (
        oldSettings10(s) +
        `<section class="panel extra-settings"><h2>Reader & gestures</h2><p class="small">Guided Home collections use sliding beads and require the displayed count before continuing. Other library readers can use the optional counter setting.</p>${[
            [
                "readerHand",
                "Dominant hand",
                [
                    ["right", "Right"],
                    ["left", "Left"],
                ],
            ],
            [
                "readerCounter",
                "Library recitation counter",
                [
                    ["slide", "Sliding beads (default)"],
                    ["tap", "Tap counter"],
                    ["hidden", "Hidden"],
                ],
            ],
            [
                "readerNav",
                "Reader navigation",
                [
                    ["swipe", "Vertical swipe and buttons"],
                    ["buttons", "Buttons only"],
                ],
            ],
            [
                "gestureSensitivity",
                "Gesture sensitivity",
                [
                    ["low", "Low"],
                    ["normal", "Normal"],
                    ["high", "High"],
                ],
            ],
        ]
            .map(
                ([id, label, opts]) =>
                    `<label class="field">${label}<select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${prefs[id] === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>`,
            )
            .join("")}</section>`
    );
};
document.addEventListener("change", (e) => {
    if (["readerHand", "readerCounter", "readerNav", "gestureSensitivity"].includes(e.target.id)) {
        prefs[e.target.id] = e.target.value;
        save();
    }
});
const oldShow10 = showReader,
    oldClose10 = closeReader;
function setReaderLock(on) {
    document.body.classList.toggle("reader-open", on);
    $(".shell").inert = on;
    $(".nav").inert = on;
    $("#reader").classList.toggle("gesture-reader", on);
}
showReader = function (...args) {
    if (!args[0].some((id) => db.some((d) => d.id === id))) return;
    const opener = document.activeElement;
    oldShow10(...args);
    setReaderLock(true);
    returnFocus = opener;
};
closeReader = function () {
    setReaderLock(false);
    oldClose10();
    syncBeads();
};
function grCurrent() {
    return readerState?.items[readerState.index];
}
function grCount() {
    let d = grCurrent();
    return d ? Math.min(d.n || 0, Math.max(0, activeCounts()[countKey(d)] || 0)) : 0;
}
function grBeadSVG(n, max) {
    let short = max <= 5,
        number = short ? max : 5;
    let dots = Array.from({ length: number }, (_, i) => {
        let bead = short ? number - i : n + 3 - i,
            filled = bead > 0 && bead <= n;
        let y = short ? 55 + (i - (number - 1) / 2) * 23 : 9 + i * 23;
        let color = filled ? "#d8c28a" : "#49705a";
        return `<ellipse cx="35" cy="${y}" rx="19" ry="9" fill="${color}" stroke="#b39753" stroke-width=".9"/><ellipse cx="30" cy="${y - 3}" rx="7" ry="2" fill="#fff" opacity=".15"/>`;
    }).join("");
    return `<svg viewBox="0 0 70 110" aria-hidden="true"><path d="M35 -10V120" stroke="#b39753" stroke-width="1.5"/><g class="gr-track">${dots}</g><rect x="12" y="43" width="46" height="24" rx="12" stroke="#efd99e" stroke-width="1.4" fill="none" stroke-dasharray="3 3"/></svg>`;
}
function grCounterHTML(d, n) {
    if (!d.n || prefs.readerCounter === "hidden") return "";
    let slide = prefs.readerCounter !== "tap",
        complete = n >= d.n;
    return `<div class="gr-count ${slide ? "" : "tap"} ${slide && prefs.readerHand === "left" ? "left" : ""} ${complete ? "complete" : ""}" id="grCount"><div class="gr-countinfo"><div class="gr-countnum" id="grCountLabel" role="status" aria-live="polite">${n} <small>/ ${d.n}</small></div><div class="gr-mini-progress" aria-hidden="true"><i style="width:${(n / d.n) * 100}%"></i></div><p class="gr-hint">${complete ? "Recitation count reached" : slide ? "Slide down to count · up to undo" : "Tap after reciting"}</p>${slide ? '<div class="gr-count-actions"><button id="grMinus" aria-label="Undo one count" ' + (n === 0 ? "disabled" : "") + '>−</button><button id="grPlus" aria-label="Count one recitation" ' + (complete ? "disabled" : "") + '>+</button><button id="grReset" aria-label="Reset counter">↺</button></div>' : `<button class="gr-tap" id="grPlus" ${complete ? "disabled" : ""}>${complete ? "Count complete" : "Tap to count"}</button><div class="gr-count-actions"><button id="grMinus" aria-label="Undo one count" ${n === 0 ? "disabled" : ""}>−</button><button id="grReset" aria-label="Reset counter">↺</button></div>`}</div>${slide ? `<div id="grBeadZone" class="gr-beadzone ${complete ? "complete" : ""}" role="button" tabindex="0" aria-label="Tap or slide down to count one recitation, slide up to undo. Buttons provide the same actions.">${grBeadSVG(n, d.n)}<span class="gr-slidearrow" aria-hidden="true">${complete ? "✓" : "↓"}</span></div>` : ""}</div>`;
}
function grUpdateCount(delta, reset = false) {
    let d = grCurrent();
    if (!d?.n) return;
    let prev = grCount(),
        n = reset ? 0 : Math.max(0, Math.min(d.n, prev + delta));
    if (prev === n) return;
    activeCounts()[countKey(d)] = n;
    if (prefs.homeView === "checklist") store.set("yas-counts", counts);
    let a = document.activeElement?.id;
    $("#grCount").outerHTML = grCounterHTML(d, n);
    grBindBeads();
    if (a === "grBeadZone") $("#grBeadZone")?.focus({ preventScroll: true });
    if (a && ["grPlus", "grMinus", "grReset"].includes(a))
        ($("#" + a)?.disabled ? $("#grReset") : $("#" + a))?.focus({ preventScroll: true });
    if (motionAllowed()) {
        let c = $("#grCount");
        c.classList.add("gr-flash");
        const track = c.querySelector(".gr-track");
        if (track?.animate)
            track.animate(
                [
                    { transform: `translateY(${n > prev ? -23 : 23}px)` },
                    { transform: "translateY(0)" },
                ],
                { duration: 180, easing: "ease-out" },
            );
        setTimeout(() => c.classList.remove("gr-flash"), 400);
    }
    if (prefs.gentleVibration && n > prev)
        try {
            navigator.vibrate?.(n === d.n ? [18, 35, 18] : 10);
        } catch {}
}
let grDirection = 0;
drawReader = function () {
    let r = readerState,
        d = grCurrent(),
        n = grCount();
    if (!d) return;
    const inner = $("#readerContent");
    inner.classList.remove("gr-enter-next", "gr-enter-prev");
    inner.innerHTML = `<header class="gr-top"><div class="gr-header"><button class="gr-icon" id="closeReader" aria-label="Back to worship feed">←</button><div><div class="gr-title">${escapeHtml(r.title)}</div><div class="gr-index">${r.index + 1} / ${r.items.length} · Reading position</div></div><button class="gr-icon" id="grSave" aria-label="Save dua" aria-pressed="${!!favorites[d.id]}">${favorites[d.id] ? "★" : "☆"}</button></div><div class="gr-progress" aria-hidden="true">${r.items.map((_, i) => `<i class="${i <= r.index ? "on" : ""}"></i>`).join("")}</div></header><div class="gr-scroll" id="grScroll"><article class="gr-reading"><h2 id="grDuaTitle" tabindex="-1">${escapeHtml(d.title)}</h2><p class="gr-note">${escapeHtml(d.note)}</p><div class="arab" lang="ar" dir="rtl">${escapeHtml(d.arab)}</div>${prefs.translit ? `<p class="gr-latin">${escapeHtml(d.latin)}</p>` : ""}${prefs.translation ? `<p class="gr-meaning">${escapeHtml(d.translation)}</p>` : ""}<p class="gr-source">${source(d.book, d.num)} · ${escapeHtml(d.grade)}</p><p class="gr-review">Scholarly review pending</p><div class="gr-tools"><button id="grInfo" aria-expanded="false">Evidence & notes</button></div><div class="gr-info" id="grInfoBody" hidden>${learningHTML(d).replace('<details class="learn-more"><summary>Meaning, occasion & evidence</summary>', "").replace("</details>", "")}<button data-correction="${d.id}" class="quiet">Report correction</button></div></article></div><footer class="gr-bottom">${grCounterHTML(d, n)}<div class="gr-nav"><button id="grPrev" ${r.index === 0 ? "disabled" : ""}>‹ Previous</button><button id="grNext">${r.index === r.items.length - 1 ? "Finish" : "Next dua ›"}</button></div>${prefs.readerNav === "swipe" && r.items.length > 1 ? '<p class="gr-swipehint">Swipe ↑ next · ↓ previous · on the reading area</p>' : ""}</footer>`;
    if (grDirection && motionAllowed()) {
        inner.classList.add(grDirection > 0 ? "gr-enter-next" : "gr-enter-prev");
    }
    grDirection = 0;
    grBindBeads();
    grBindNavigation();
};
function grMove(dir) {
    if (!readerState) return;
    let next = readerState.index + dir;
    if (next < 0 || next >= readerState.items.length) return;
    stopSpeech();
    readerState.index = next;
    grDirection = dir;
    drawReader();
    $("#grDuaTitle")?.focus({ preventScroll: true });
}
function grFinish() {
    let r = readerState;
    if (!r) return;
    if (r.completionKey && r.items.every((x) => !x.n || (counts[countKey(x)] || 0) >= x.n)) {
        done[r.completionKey] = true;
        store.set("yas-done", done);
        closeReader();
        render();
    } else closeReader();
}
function grThreshold() {
    return { low: 75, normal: 45, high: 25 }[prefs.gestureSensitivity] || 45;
}
function grBindBeads() {
    let z = $("#grBeadZone");
    if (!z) return;
    let start = null;
    z.addEventListener("pointerdown", (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        start = { id: e.pointerId, x: e.clientX, y: e.clientY };
        z.setPointerCapture(e.pointerId);
        z.classList.add("dragging");
    });
    z.addEventListener("pointermove", (e) => {
        if (start?.id !== e.pointerId) return;
        z.style.setProperty(
            "--drag",
            Math.max(-23, Math.min(23, (e.clientY - start.y) * 0.45)) + "px",
        );
    });
    function end(e, cancel = false) {
        if (start?.id !== e.pointerId) return;
        let dx = e.clientX - start.x,
            dy = e.clientY - start.y;
        start = null;
        z.classList.remove("dragging");
        z.style.setProperty("--drag", "0px");
        if (!cancel && Math.abs(dy) >= grThreshold() * 0.65 && Math.abs(dy) > Math.abs(dx) * 1.2)
            grUpdateCount(dy > 0 ? 1 : -1);
    }
    z.addEventListener("pointerup", (e) => end(e));
    z.addEventListener("pointercancel", (e) => end(e, true));
    z.addEventListener("lostpointercapture", (e) => end(e, true));
}
function grBindNavigation() {
    const a = $("#grScroll");
    if (!a || prefs.readerNav !== "swipe") return;
    let t = null,
        wheel = 0,
        wheelAt = 0;
    const boundary = () => ({
        top: a.scrollTop <= 2,
        bottom: a.scrollTop + a.clientHeight >= a.scrollHeight - 3,
    });
    a.addEventListener(
        "touchstart",
        (e) => {
            if (e.touches.length !== 1 || e.target.closest("button,a,summary,input")) {
                t = null;
                return;
            }
            let p = e.touches[0];
            t = { x: p.clientX, y: p.clientY, ...boundary() };
        },
        { passive: true },
    );
    a.addEventListener("touchcancel", () => (t = null), { passive: true });
    a.addEventListener(
        "touchend",
        (e) => {
            if (!t) return;
            let p = e.changedTouches[0],
                dx = p.clientX - t.x,
                dy = p.clientY - t.y,
                old = t;
            t = null;
            if (Math.abs(dy) < grThreshold() || Math.abs(dy) < Math.abs(dx) * 1.3) return;
            if (dy < 0 && old.bottom) grMove(1);
            if (dy > 0 && old.top) grMove(-1);
        },
        { passive: true },
    );
    a.addEventListener(
        "wheel",
        (e) => {
            if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
            let b = boundary(),
                dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? a.clientHeight : 1);
            if (!((dy > 0 && b.bottom) || (dy < 0 && b.top))) {
                wheel = 0;
                return;
            }
            let now = Date.now();
            if (now - grLastWheel < 650) {
                e.preventDefault();
                return;
            }
            if (now - wheelAt > 220 || Math.sign(wheel) !== Math.sign(dy)) wheel = 0;
            wheelAt = now;
            wheel += dy;
            if (Math.abs(wheel) >= grThreshold() * 1.5) {
                e.preventDefault();
                grLastWheel = now;
                grMove(wheel > 0 ? 1 : -1);
            }
        },
        { passive: false },
    );
}
let grLastWheel = 0;
document.addEventListener("click", (e) => {
    if (!readerState) return;
    let b = e.target.closest("button");
    if (!b) return;
    switch (b.id) {
        case "grPlus":
            grUpdateCount(1);
            break;
        case "grMinus":
            grUpdateCount(-1);
            break;
        case "grReset":
            grUpdateCount(0, true);
            break;
        case "grPrev":
            grMove(-1);
            break;
        case "grNext":
            readerState.index === readerState.items.length - 1 ? grFinish() : grMove(1);
            break;
        case "grSave": {
            let d = grCurrent();
            favorites[d.id] = !favorites[d.id];
            store.set("yas-favorites", favorites);
            b.textContent = favorites[d.id] ? "★" : "☆";
            b.setAttribute("aria-pressed", !!favorites[d.id]);
            document.querySelectorAll("[data-favorite]").forEach((el) => {
                if (el.dataset.favorite === d.id) {
                    el.textContent = favorites[d.id] ? "★ Saved" : "☆ Save";
                    el.setAttribute("aria-pressed", !!favorites[d.id]);
                }
            });
            break;
        }
        case "grInfo": {
            let a = $("#grInfoBody");
            a.hidden = !a.hidden;
            b.setAttribute("aria-expanded", !a.hidden);
            break;
        }
    }
});
document.addEventListener("keydown", (e) => {
    if (
        !readerState ||
        $("#idlePrompt")?.open ||
        e.defaultPrevented ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target.closest("input,textarea,select")
    )
        return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        grMove(e.key === "ArrowRight" ? 1 : -1);
    } else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !e.target.closest("button,a")) {
        let a = $("#grScroll"),
            atEnd = a.scrollTop + a.clientHeight >= a.scrollHeight - 3,
            atStart = a.scrollTop <= 2;
        if ((e.key === "ArrowDown" && atEnd) || (e.key === "ArrowUp" && atStart)) {
            e.preventDefault();
            grMove(e.key === "ArrowDown" ? 1 : -1);
        }
    }
});

// V10.1 — progressively disclose reading units without losing previous content.
let progressiveObserver = null,
    atmoObserver = null,
    progressiveFeed = null;
const shownByGuide = new Map();
function revealThrough(index) {
    let f = progressiveFeed;
    if (!f) return;
    let n = Math.min(f.units.length, Math.max(f.shown, index));
    if (n === f.shown) return;
    f.shown = n;
    shownByGuide.set(f.key, n);
    f.units.forEach((u, i) => {
        u.el.hidden = i >= n;
    });
    f.tasks.forEach((t) => {
        t.hidden = t.querySelector(".task").hidden;
    });
    f.sections.forEach((g) => {
        g.hidden = [...g.querySelectorAll(".inline-task")].every((t) => t.hidden);
    });
    f.more.hidden = n >= f.units.length;
    f.end.hidden = n < f.units.length;
    if (f.more.hidden) progressiveObserver?.disconnect();
    queueReadingFocus();
}
function mountProgressive() {
    progressiveObserver?.disconnect();
    progressiveFeed = null;
    if (page !== "Today" || compactFeed || prefs.progressiveFeed === false) return;
    let feed = $(".worship-feed");
    if (!feed) return;
    let sections = [...feed.querySelectorAll(".feed-section")],
        tasks = [...feed.querySelectorAll(".inline-task")],
        units = [];
    tasks.forEach((t) => {
        units.push({ el: t.querySelector(".task") });
        t.querySelectorAll(".dua-inline").forEach((el) => units.push({ el }));
    });
    if (units.length < 4) return;
    let more = document.createElement("div");
    more.className = "feed-more";
    more.innerHTML = '<button type="button" id="feedLoadMore">Continue reading ↓</button>';
    feed.after(more);
    let end = $(".feed-end");
    let key = state().date + "|" + sectionScope + "|" + worshipIntent;
    progressiveFeed = { units, tasks, sections, more, end, key, shown: 0 };
    revealThrough(Math.min(units.length, Math.max(3, shownByGuide.get(key) || 0)));
    more.querySelector("button").addEventListener("click", () =>
        revealThrough(progressiveFeed.shown + 3),
    );
    if ("IntersectionObserver" in window) {
        progressiveObserver = new IntersectionObserver(
            (entries) => {
                if (
                    entries.some((e) => e.isIntersecting) &&
                    progressiveFeed?.more === more &&
                    $("#reader").hidden
                )
                    revealThrough(progressiveFeed.shown + 3);
            },
            { rootMargin: "0px 0px 180px 0px" },
        );
        if (!more.hidden) progressiveObserver.observe(more);
    }
}
let lazyScrollFrame = 0;
window.addEventListener(
    "scroll",
    () => {
        if (lazyScrollFrame) return;
        lazyScrollFrame = requestAnimationFrame(() => {
            lazyScrollFrame = 0;
            let f = progressiveFeed;
            if (!f || f.more.hidden || !$("#reader").hidden) return;
            let r = f.more.getBoundingClientRect();
            if (r.top < innerHeight + 120 && r.bottom > 0) revealThrough(f.shown + 3);
        });
    },
    { passive: true },
);
function revealTarget(el) {
    let f = progressiveFeed;
    if (!f || !el) return;
    let index = f.units.findIndex((u) => u.el === el || el.contains(u.el));
    if (index >= 0) revealThrough(index + 1);
}
document.addEventListener(
    "click",
    (e) => {
        let b = e.target.closest("[data-jump]");
        if (b) {
            let target = document.getElementById("feed-" + b.dataset.jump);
            revealTarget(target);
            let first = target?.querySelector(".dua-inline");
            if (first) revealTarget(first);
        }
    },
    true,
);
const resume11 = resumeReading;
resumeReading = function () {
    let r = store.get("yas-reading", null);
    if (!r || r.date !== state().date) {
        resume11();
        return;
    }
    page = "Today";
    focusStage = r.stage === state().stage ? null : r.stage;
    worshipIntent = "all";
    render();
    let x = [...document.querySelectorAll("[data-reading-id]")].find(
        (x) => x.dataset.readingId === r.id,
    );
    if (x) {
        revealTarget(x);
        x.scrollIntoView({ block: "center" });
    } else showStatus("Saved item is not available in this layout.");
};
function atmosphereHTML(s) {
    let v = skyModel(s);
    if (!v || !prefs.skyClock) return "";
    let stars = Array.from(
        { length: 25 },
        (_, i) =>
            `<circle class="atmo-star" cx="${(i * 137 + 38) % 760}" cy="${(i * 59 + 9) % 180}" r="${i % 4 === 0 ? 1.7 : 1}" fill="#f4dc9c" style="--delay:${-i % 7}s"/>`,
    ).join("");
    return `<div class="hero-atmosphere" data-phase="${v.phase}" aria-hidden="true"><svg viewBox="0 0 760 300" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="atmoGlow"><stop offset="0" stop-color="#e6c877" stop-opacity=".32"/><stop offset="1" stop-color="#e6c877" stop-opacity="0"/></radialGradient></defs><ellipse class="atmo-light" cx="600" cy="70" rx="290" ry="170" fill="url(#atmoGlow)"/><g class="atmo-stars">${stars}</g></svg><div class="atmo-cloud-track cloud-a"><svg viewBox="0 0 200 64"><path d="M5 57 C5 47 16 40 30 40 C34 23 51 14 67 17 C82 3 109 3 126 22 C143 17 163 26 169 40 C185 40 195 47 195 57 Q195 60 188 60 H12 Q5 60 5 57Z"/></svg></div><div class="atmo-cloud-track cloud-b"><svg viewBox="0 0 200 64"><path d="M5 57 C5 47 16 40 30 40 C34 23 51 14 67 17 C82 3 109 3 126 22 C143 17 163 26 169 40 C185 40 195 47 195 57 Q195 60 188 60 H12 Q5 60 5 57Z"/></svg></div><div class="atmo-cloud-track cloud-c"><svg viewBox="0 0 200 64"><path d="M5 57 C5 47 16 40 30 40 C34 23 51 14 67 17 C82 3 109 3 126 22 C143 17 163 26 169 40 C185 40 195 47 195 57 Q195 60 188 60 H12 Q5 60 5 57Z"/></svg></div></div>`;
}
const dash11 = dashboard;
dashboard = function (s) {
    return dash11(s).replace(
        '<section class="hero v9-hero">',
        '<section class="hero v9-hero">' + atmosphereHTML(s),
    );
};
const render11 = render;
render = function () {
    render11();
    mountProgressive();
    atmoObserver?.disconnect();
    let a = $(".hero-atmosphere");
    if (a) {
        if ("IntersectionObserver" in window) {
            atmoObserver = new IntersectionObserver((es) =>
                es.forEach((e) =>
                    e.target.classList.toggle("in-view", e.isIntersecting && !document.hidden),
                ),
            );
            atmoObserver.observe(a);
        } else a.classList.add("in-view");
    }
};
const clock11 = refreshClock;
refreshClock = function (s) {
    clock11(s);
    let a = $(".hero-atmosphere"),
        v = skyModel(s);
    if (a && v) a.dataset.phase = v.phase;
};
document.addEventListener("visibilitychange", () => {
    let a = $(".hero-atmosphere");
    if (a) {
        let r = a.getBoundingClientRect();
        a.classList.toggle("in-view", !document.hidden && r.bottom > 0 && r.top < innerHeight);
    }
});
const settings11 = settings;
settings = function (s) {
    return (
        settings11(s) +
        `<section class="panel extra-settings"><h2>Scrolling performance</h2><label class="field"><span><input type="checkbox" id="progressiveFeed" ${prefs.progressiveFeed !== false ? "checked" : ""}> Reveal more worship as you scroll</span></label><p class="small">Load the visible guide in small batches. Scroll back to previous recitations at any time. Turn this off to display the whole guide at once.</p></section>`
    );
};
document.addEventListener("change", (e) => {
    if (e.target.id === "progressiveFeed") {
        prefs.progressiveFeed = e.target.checked;
        save();
    }
});

// V11 — feed-first ordering. No engagement algorithm or forced completion.
const oldTasks11 = periodTasks;
periodTasks = function (stage, s) {
    let a = oldTasks11(stage, s);
    if (stage === "Sunrise" && !a.some((t) => t.id === "morning"))
        a.push(
            task(
                "morning",
                "Morning adhkar",
                "Continue morning remembrance; voluntary Salah is restricted at sunrise.",
                "Recommended",
                morn,
            ),
        );
    for (const t of a) {
        if (t.id === "morning" || t.id === "evening") {
            let list = t.id === "morning" ? morn : eve;
            const lead =
                t.id === "morning"
                    ? ["dominionMorning", "byMorning", "sayyid"]
                    : ["dominionEvening", "byEvening", "sayyid"];
            t.items = [...new Set([...lead, ...list])];
            t.desc =
                t.id === "morning"
                    ? "Morning remembrance. Prefer early morning; exact limits differ among scholars."
                    : "Evening remembrance. Commonly recited from Asr or around sunset; scholars differ on the preferred window.";
        }
    }
    return a;
};
topicMap["Morning adhkar"] = [...morn];
topicMap["Evening adhkar"] = [...eve];
// General discovery is a finite, labelled continuation; do not recycle time-specific items.
const ffGroups = groupTasks;
groupTasks = function (tasks) {
    let gs = ffGroups(tasks);
    let stage = focusStage || state().stage;
    const prayer = Object.keys(fard).find((p) => tasks.some((t) => t.id === p + "-post"));
    if (prayer) {
        for (const g of gs) {
            if (g.id === "post") {
                g.title = "After " + prayer + " Salah · dhikr & duas";
                g.sub =
                    "Immediately after praying " +
                    prayer +
                    ". " +
                    (prayer === "Fajr"
                        ? "Available here until sunrise."
                        : "Available throughout this prayer period.");
            }
            if (g.id === "timed" && ["Fajr", "Asr", "Maghrib"].includes(prayer)) {
                g.title = prayer === "Fajr" ? "Morning adhkar" : "Evening adhkar";
                g.sub = "Separate time-specific remembrance, not the post-Salah collection.";
            }
        }
    }
    if (page !== "Today") return gs;
    let order = fard[stage]
        ? [
              "post",
              "timed",
              "fard",
              "before",
              "after",
              "night",
              "nafl",
              "sleep",
              "weekly",
              "quran",
              "dhikr",
              "dua",
              "guidance",
          ]
        : stage === "Sunrise" || stage === "Duha"
          ? [
                "timed",
                "post",
                "fard",
                "before",
                "after",
                "night",
                "nafl",
                "sleep",
                "weekly",
                "quran",
                "dhikr",
                "dua",
                "guidance",
            ]
          : stage === "Tahajjud" || stage === "Night worship"
            ? [
                  "night",
                  "post",
                  "fard",
                  "after",
                  "sleep",
                  "quran",
                  "timed",
                  "weekly",
                  "dhikr",
                  "dua",
                  "guidance",
                  "before",
              ]
            : stage === "Bedtime"
              ? ["sleep", "quran", "dhikr", "dua", "guidance"]
              : [
                    "post",
                    "timed",
                    "fard",
                    "before",
                    "after",
                    "night",
                    "nafl",
                    "sleep",
                    "weekly",
                    "quran",
                    "dhikr",
                    "dua",
                    "guidance",
                ];
    return gs.sort(
        (a, b) =>
            (order.indexOf(a.id) < 0 ? 99 : order.indexOf(a.id)) -
            (order.indexOf(b.id) < 0 ? 99 : order.indexOf(b.id)),
    );
};
const ffDashboard = dashboard;
let displayedGuide = null;
dashboard = function (s) {
    let raw = ffDashboard(s);
    if (compactFeed || !s.t.valid) return raw;
    let wrap = document.createElement("div");
    wrap.innerHTML = raw;
    let hero = wrap.querySelector(".hero"),
        guide = wrap.querySelector("#period-guide");
    if (!hero || !guide) return raw;
    let selected = focusStage || s.stage;
    displayedGuide = { stage: selected, date: s.date, nightKey: s.nightKey, liveStage: s.stage };
    let details = document.createElement("section");
    details.className = "ff-day";
    details.id = "day-overview";
    details.setAttribute("aria-labelledby", "day-overview-title");
    let sum = document.createElement("h2");
    sum.id = "day-overview-title";
    sum.className = "day-overview-title";
    sum.textContent = "Explore your day · prayer times & collections";
    details.append(sum);
    let picker = wrap.querySelector(".period-picker"),
        windowGrid = wrap.querySelector(".window-grid"),
        sky = hero.querySelector(".sky-clock"),
        intent = guide.querySelector(".intent");
    for (let el of [windowGrid, sky, picker, intent]) if (el) details.append(el);
    wrap.querySelector(".home-toolbar")?.remove();
    wrap.querySelector(".day-title")?.remove();
    hero.after(details);
    let hdr = guide.querySelector(".guide-header");
    if (!focusStage) hdr?.classList.add("ff-live-header");
    guide.querySelector(".guide-intro")?.remove();
    guide.querySelector(".feed-options")?.remove();
    if (fard[selected]) {
        let quick = document.createElement("div");
        quick.className = "fajr-quick";
        quick.setAttribute("aria-label", selected + " collection shortcuts");
        for (const [id, label] of [
            ["post", "After " + selected + " Salah"],
            ["timed", selected === "Fajr" ? "Morning adhkar" : "Evening adhkar"],
            ["before", "Before " + selected],
        ]) {
            if (guide.querySelector("#feed-" + id)) {
                let b = document.createElement("button");
                b.type = "button";
                b.className = "feed-chip";
                b.dataset.jump = id;
                b.textContent = label;
                quick.append(b);
            }
        }
        if (quick.children.length) guide.querySelector(".feed-livebar")?.after(quick);
    }
    let firstTask = guide.querySelector(".worship-feed .inline-task .task");
    if (firstTask && firstTask.querySelector("h3")?.textContent.startsWith("Post-")) {
        let info = firstTask.querySelector(".info .small");
        if (info)
            info.textContent =
                selected === "Fajr"
                    ? "Recite immediately after actually praying Fajr. This collection stays available until sunrise; morning adhkar follow separately."
                    : "After actually completing Salah. Follow your selected Tasbih sequence.";
    }
    let w = prayerWindow(s),
        priority = document.createElement("div");
    priority.className = "ff-priority";
    priority.id = "ff-priority";
    priority.innerHTML = ffPriority(s);
    details.after(priority);
    let bar = guide.querySelector(".feed-livebar");
    if (bar)
        bar.innerHTML = `<div id="ff-live-text"><span class="live-dot"></span> ${escapeHtml(periodLabel(s.stage, s))} · <span class="live-status">Live now</span>${selected !== s.stage ? " · Viewing " + escapeHtml(periodLabel(selected, s)) : ""}</div><span id="feed-live-clock">${escapeHtml(s.upcoming)} in ${duration(s.upcomingMin - s.min)}</span><span class="live-reading" id="live-reading" aria-hidden="true"></span>`;
    let all = visibleTasks;
    let used = new Set(all.flatMap((t) => t.items));
    let extra = db
        .filter(
            (d) =>
                !used.has(d.id) && ["Additional dua", "Additional dhikr"].includes(d.cat) && !d.n,
        )
        .map((d) => d.id);
    if (worshipIntent === "all" && extra.length) {
        let t = task(
            "discovery-v11",
            "Continue remembering Allah",
            "General supplications and remembrance, not prescribed for this particular time. No fixed sequence or completion required.",
            "General worship",
            extra,
        );
        all.push(t);
        let sec = document.createElement("section");
        sec.className = "feed-section";
        sec.id = "feed-discovery";
        sec.dataset.feedGroup = "discovery";
        sec.innerHTML = `<div class="feed-heading"><span class="feed-number">✦</span><div><h3>Continue remembering Allah</h3><p>General discovery · not a time-specific Sunnah</p></div></div>${taskCards([t], s)}`;
        guide.querySelector(".worship-feed")?.append(sec);
    }
    let end = guide.querySelector(".feed-end");
    if (end)
        end.innerHTML =
            '<strong>You have reached the end of this guide.</strong><p class="small">Continue with personal remembrance or return to the current period. No completion is required.</p><button class="secondary" data-live>Return to current worship</button>';
    let update = document.createElement("aside");
    update.id = "ff-update";
    update.className = "ff-update";
    update.hidden = true;
    update.setAttribute("role", "status");
    wrap.append(update);
    return '<div class="feed-first">' + wrap.innerHTML + "</div>";
};
function ffPriority(s) {
    let w = prayerWindow(s);
    if (w?.p === "Fajr")
        return `<span><strong>Fajr prayer</strong> · ${duration(w.end - s.min)} until sunrise (${fmt(w.end)}). If you have not prayed, prioritise Salah. After praying, recite the post-Fajr dhikr below.</span>`;
    return w
        ? `<span><strong>${escapeHtml(w.p)} prayer</strong> · ${duration(w.end - s.min)} until the calculated window ends. If you have not prayed, prioritise Salah.</span>`
        : `<span><strong>${escapeHtml(periodLabel(s.stage, s))}</strong> · ${escapeHtml(s.upcoming)} at ${fmt(s.upcomingMin)}. Remember Allah within the applicable guidance.</span>`;
}
const ffClock = refreshClock;
refreshClock = function (s) {
    ffClock(s);
    let p = $("#ff-priority");
    if (p) p.innerHTML = ffPriority(s);
    if ($(".feed-first")) {
        let h = $(".feed-first .hero h1"),
            sub = $(".feed-first .hero > div:not(.hero-atmosphere) .small"),
            date = $(".feed-first .hero .eyebrow");
        if (h) h.textContent = periodLabel(s.stage, s) + " · your day";
        if (sub)
            sub.textContent = prefs.city + " · Next: " + s.upcoming + " at " + fmt(s.upcomingMin);
        if (date) date.textContent = s.weekday + " · " + s.hijriDate;
    }
    let text = $("#ff-live-text");
    if (text)
        text.innerHTML = `<span class="live-dot"></span> ${escapeHtml(periodLabel(s.stage, s))} · <span class="live-status">Live now</span>${displayedGuide && displayedGuide.stage !== s.stage ? " · Reading " + escapeHtml(displayedGuide.stage) : ""}`;
    let a = $("#ff-update");
    if (a && displayedGuide) {
        let changed = displayedGuide.liveStage !== s.stage || displayedGuide.date !== s.date;
        a.hidden = !changed;
        if (changed)
            a.innerHTML = `<span><strong>${escapeHtml(periodLabel(s.stage, s))} is now current.</strong> Your reading is still here.</span><button type="button" data-live>Go to now</button>`;
    }
};
const ffRemember = rememberReading;
rememberReading = function () {
    let c = $(".reading-focus");
    if (page === "Today" && displayedGuide && $(".feed-first") && c?.dataset.readingId) {
        store.set("yas-reading", {
            date: displayedGuide.date,
            stage: displayedGuide.stage,
            id: c.dataset.readingId,
        });
    } else ffRemember();
};
// Show the first reading unit immediately, and keep manual controls usable.
const ffOpenTask = openTask;
openTask = function (t) {
    if (t?.items.length && page === "Today" && $(".feed-first") && displayedGuide) {
        let key = taskKey(t, displayedGuide);
        showReader(t.items, key, t.title, key);
        return;
    }
    ffOpenTask(t);
};
const ffMount = mountProgressive;
mountProgressive = function () {
    ffMount();
    if (progressiveFeed && $(".feed-first")) {
        let i = progressiveFeed.units.findIndex((u) => u.el.classList.contains("dua-inline"));
        if (i >= 0) revealThrough(Math.max(3, i + 1));
    }
};

// V11.1 development-only time preview. Never changes the actual device clock.
let labSnapshot = null,
    labOpen = false,
    labFrame = 0,
    labLeaving = false;
const labCities = cities;
let v17TesterEnabled = false;
const lab = document.createElement("aside");
lab.id = "timeLab";
lab.setAttribute("aria-label", "Developer time simulator");
lab.innerHTML = `<button id="timeLabToggle" type="button" aria-controls="timeLabBody">Time test ↕</button><div id="timeLabBody"><div class="lab-label" id="timeLabMode">Live clock</div><output id="timeLabClock" for="timeLabRange"></output><div id="timeLabStage"></div><label for="timeLabCity">Test location</label><select id="timeLabCity"><option value="">Saved location</option>${cityOptions
    .map(([city, label]) => `<option value="${escapeHtml(city)}">${escapeHtml(label)}</option>`)
    .join(
        "",
    )}</select><div id="timeLabZone" class="lab-meta"></div><div id="timeLabTimes" class="lab-meta"></div><button id="timeLabApi" type="button">Load provider API times</button><div id="timeLabApiStatus" class="lab-meta" role="status"></div><div id="timeLabComparison" class="lab-meta"></div><label for="timeLabDate">Preview date</label><input type="date" id="timeLabDate"><label for="timeLabPreset">Jump to worship period</label><select id="timeLabPreset"><option value="">Choose a period</option></select><label for="timeLabExact">Exact local time</label><input id="timeLabExact" type="time" step="60"><div id="timeLabTrack"><input id="timeLabRange" type="range" min="0" max="1439" step="1" aria-label="Preview time of day"><div id="timeLabTicks" aria-hidden="true"></div></div><button id="timeLabClear" type="button">Clear test recitation progress</button><button id="timeLabReset" type="button">Return to live</button><div id="timeLabHelp">Choose a city, date or time. Return to live restores your saved location.</div></div>`;
lab.hidden = true;
document.body.append(lab);
function labClone(o) {
    return JSON.parse(JSON.stringify(o));
}
function labStart(date, min) {
    if (!previewTime) {
        y13Test = {};
        labSnapshot = {
            prefs,
            done,
            counts,
            favorites,
            feedCounts,
            dismissedReminder,
            shown: [...shownByGuide],
            sections: [...sectionState],
            reading: store.get("yas-reading", null),
        };
        prefs = labClone(prefs);
        done = labClone(done);
        counts = labClone(counts);
        favorites = labClone(favorites);
        feedCounts = labClone(feedCounts);
        shownByGuide.clear();
        sectionState.clear();
    }
    previewTime = { date, min };
    dismissedReminder = "";
    document.body.classList.add("lab-active");
}
function labReset(redraw = true) {
    apiPreviewRequest++;
    apiPreview = null;
    apiPreviewStatus = "Choose a mapped city to load provider prayer times.";
    if (labFrame) {
        cancelAnimationFrame(labFrame);
        labFrame = 0;
    }
    if (!previewTime) return;
    previewTime = null;
    ({ prefs, done, counts, favorites, feedCounts, dismissedReminder } = labSnapshot);
    y13Test = {};
    shownByGuide.clear();
    labSnapshot.shown.forEach(([k, v]) => shownByGuide.set(k, v));
    sectionState.clear();
    labSnapshot.sections.forEach(([k, v]) => sectionState.set(k, v));
    labSnapshot = null;
    $("#prayerReminder").dataset.key = "";
    document.body.classList.remove("lab-active");
    focusStage = null;
    worshipIntent = "all";
    let real = state();
    lastRender = real.date + "|" + real.min;
    lastStage = real.stage;
    lastDate = real.date;
    lastJourneyUrgent = nearPrayerBoundary(real);
    if (redraw) {
        render();
        window.scrollTo(0, 0);
        refreshDeviceLocation();
    }
}
function labApply() {
    labFrame = 0;
    let date = $("#timeLabDate").value || dateParts(new Date(), prefs.tz).date,
        min = +$("#timeLabRange").value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(min) || min < 0 || min > 1439) return;
    if (!state().t.valid) {
        showStatus("Set a valid location before testing prayer times.");
        labUpdate();
        return;
    }
    if (apiPreview?.date !== date) {
        apiPreviewRequest++;
        apiPreview = null;
        apiPreviewStatus = "Load the timetable for this test date.";
    }
    labStart(date, min);
    y14View = "home";
    focusStage = null;
    worshipIntent = "all";
    let st = state();
    lastRender = st.date + "|" + st.min;
    lastStage = st.stage;
    lastDate = st.date;
    lastJourneyUrgent = nearPrayerBoundary(st);
    render();
    window.scrollTo(0, 0);
}
function labChooseCity() {
    apiPreviewRequest++;
    apiPreview = null;
    apiPreviewStatus = "Load the published timetable for this test city.";
    const city = $("#timeLabCity").value;
    if (!city) {
        labReset();
        return;
    }
    if (!Object.hasOwn(labCities, city)) return;
    if (labFrame) {
        cancelAnimationFrame(labFrame);
        labFrame = 0;
    }
    const [lat, lon, tz] = labCities[city],
        local = dateParts(new Date(), tz);
    labStart(local.date, local.min);
    locationRequest++;
    locationPending = false;
    Object.assign(prefs, {
        city,
        lat,
        lon,
        tz,
        locationMode: "manual",
        method: regionalMethod(tz),
        manual: {},
    });
    y13Test = {};
    y14View = "home";
    focusStage = null;
    worshipIntent = "all";
    const st = state();
    lastRender = st.date + "|" + st.min;
    lastStage = st.stage;
    lastDate = st.date;
    lastJourneyUrgent = nearPrayerBoundary(st);
    render();
    window.scrollTo(0, 0);
}
async function labLoadPublished() {
    if (!previewTime) return;
    const city = prefs.city,
        date = previewTime.date,
        zone = providerZone(city);
    if (!zone) return;
    const request = ++apiPreviewRequest;
    apiPreview = null;
    apiPreviewStatus = "Loading previous, current and next day from the provider…";
    labUpdate();
    try {
        const dates = [addDay(date, -1), date, addDay(date, 1)];
        const result = await Promise.all(
            dates.map(async (day) => {
                const res = await fetch(
                    "/api/prayer-timetables?" +
                        new URLSearchParams({
                            city,
                            date: day,
                            school: Number(prefs.asr) === 2 ? "1" : "0",
                        }),
                    { signal: AbortSignal.timeout(12000) },
                );
                if (!res.ok) throw Error("Timetable unavailable for " + day);
                const row = await res.json();
                if (
                    row.city !== city ||
                    row.date !== day ||
                    row.zone !== zone.zone ||
                    row.timezone !== zone.timezone ||
                    row.provisional !== false ||
                    !validProviderTimes(row.times)
                )
                    throw Error("Unverified or provisional timetable for " + day);
                return row;
            }),
        );
        if (
            request !== apiPreviewRequest ||
            !previewTime ||
            prefs.city !== city ||
            previewTime.date !== date
        )
            return;
        const base = calc(date, prefs);
        const comparison = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]
            .map((k) => {
                const delta = result[1].times[k] - base[k];
                return (
                    k + " " + (Number.isFinite(delta) ? (delta > 0 ? "+" : "") + delta + "m" : "—")
                );
            })
            .join(" · ");
        apiPreview = {
            city,
            date,
            days: Object.fromEntries(result.map((r) => [r.date, r.times])),
            source: result[1].source,
            comparison: "API minus calculation: " + comparison,
        };
        apiPreviewStatus =
            "Provider timetable applied to TEST timeline only. Check source and Asr convention; local approval pending.";
        y13Test = {};
        focusStage = null;
        render();
    } catch (e) {
        if (request !== apiPreviewRequest || !previewTime) return;
        apiPreviewStatus = "API unavailable or rejected. Showing calculated estimates only.";
        render();
    }
}
function labQueue() {
    let m = +$("#timeLabRange").value;
    $("#timeLabClock").textContent = fmt(m);
    if (!labFrame) labFrame = requestAnimationFrame(labApply);
}
function labUpdate() {
    lab.hidden = page !== "Today" || (!prefs.developerMode && !previewTime && !v17TesterEnabled);
    lab.classList.toggle("lab-open", labOpen);
    document.body.classList.toggle("lab-expanded", page === "Today" && labOpen && !lab.hidden);
    $("#timeLabBody").hidden = !labOpen;
    $("#timeLabToggle").setAttribute("aria-expanded", String(labOpen));
    const st = state();
    $("#timeLabMode").textContent = previewTime ? "TEST MODE" : "Live clock";
    $("#timeLabToggle").textContent = previewTime ? "Test mode ↕" : "Time test ↕";
    $("#timeLabClock").textContent = fmt(st.min);
    $("#timeLabStage").textContent = periodLabel(st.stage, st);
    $("#timeLabCity").value = previewTime && Object.hasOwn(labCities, prefs.city) ? prefs.city : "";
    $("#timeLabZone").textContent = prefs.tz + " · " + st.timetableSource;
    $("#timeLabApi").disabled = !previewTime || !providerZone(prefs.city);
    $("#timeLabApiStatus").textContent = apiPreviewStatus;
    $("#timeLabComparison").textContent =
        apiPreview && apiPreview.city === prefs.city && apiPreview.date === st.date
            ? apiPreview.comparison
            : "";
    $("#timeLabTimes").textContent = st.t.valid
        ? ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]
              .map((k) => k + " " + fmt(st.t[k]))
              .join(" · ")
        : "Times unavailable";
    $("#timeLabDate").value = st.date;
    $("#timeLabRange").value = st.min;
    $("#timeLabExact").value = String(Math.floor(st.min / 60)).padStart(2, "0") + ":" + String(st.min % 60).padStart(2, "0");
    $("#timeLabExact").disabled = !st.t.valid;
    $("#timeLabPreset").disabled = !st.t.valid;
    $("#timeLabPreset").innerHTML = '<option value="">Choose a period</option>' + timeTestPresets(st).map(({ label, minute }) =>
        '<option value="' + minute + '">' + escapeHtml(label + " · " + fmt(minute)) + '</option>'
    ).join("");
    $("#timeLabClear").disabled = !previewTime;
    $("#timeLabRange").setAttribute(
        "aria-valuetext",
        fmt(st.min) + " · " + periodLabel(st.stage, st),
    );
    $("#timeLabReset").disabled = !previewTime;
    $("#timeLabRange").disabled = !st.t.valid;
    $("#timeLabDate").disabled = !st.t.valid;
    let ticks = [
        ["00:00", 0],
        ...["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].map((k) => [k, st.t[k]]),
        ["23:59", 1439],
    ]
        .filter((x) => Number.isFinite(x[1]))
        .sort((a, b) => a[1] - b[1]);
    let prev = -100;
    $("#timeLabTicks").innerHTML = ticks
        .map(([n, m]) => {
            let pos = Math.max((m / 1439) * 100, prev + 7);
            pos = Math.min(pos, 100);
            prev = pos;
            return `<span style="top:${pos}%">${n}</span>`;
        })
        .join("");
}
function labLabel() {
    if (!previewTime || page !== "Today") return;
    let app = $("#app");
    if (!app.querySelector(".lab-banner"))
        app.insertAdjacentHTML(
            "afterbegin",
            '<div class="lab-banner" role="status">TEST PREVIEW · Simulated location and time. Check the source in the test panel. Worship actions are not saved.</div>',
        );
    let pill = app.querySelector(".live-pill");
    if (pill) pill.innerHTML = "<span></span> PREVIEW · YOU ARE HERE";
    let live = app.querySelector("#ff-live-text");
    if (live) {
        let status = live.querySelector(".live-status");
        if (status) status.textContent = "Preview time";
        else live.innerHTML = live.innerHTML.replace("Live now", "Preview time");
    } else {
        let status = app.querySelector(".live-status");
        if (status) status.textContent = "Preview time";
    }
    let tile = app.querySelector(".tile-now");
    if (tile) tile.textContent = "● TEST";
    let reminder = $("#prayerReminder");
    if (!reminder.hidden) {
        let strong = reminder.querySelector("strong");
        if (strong && !strong.textContent.startsWith("TEST · "))
            strong.textContent = "TEST · " + strong.textContent;
    }
}
$("#timeLabApi").addEventListener("click", labLoadPublished);
$("#timeLabCity").addEventListener("change", labChooseCity);
$("#timeLabToggle").addEventListener("click", () => {
    labOpen = !labOpen;
    labUpdate();
});
$("#timeLabRange").addEventListener("input", labQueue);
$("#timeLabDate").addEventListener("change", labQueue);
$("#timeLabPreset").addEventListener("change", () => {
    const value = $("#timeLabPreset").value;
    if (!value) return;
    $("#timeLabRange").value = value;
    // Collapse the panel so every featured circle stays accessible on phones.
    labOpen = false;
    labApply();
});
$("#timeLabExact").addEventListener("change", () => {
    const value = $("#timeLabExact").value;
    if (!/^\d{2}:\d{2}$/.test(value)) return;
    const [h, m] = value.split(":").map(Number);
    if (h > 23 || m > 59) return;
    $("#timeLabRange").value = String(h * 60 + m);
    labOpen = false;
    labApply();
});
$("#timeLabClear").addEventListener("click", () => {
    if (!previewTime) return;
    y13Test = {};
    render();
});
$("#timeLabReset").addEventListener("click", () => {
    if (v17TesterEnabled) {
        v17TesterEnabled = false;
        labOpen = false;
    }
    labReset();
    labUpdate();
});
// Exit test mode before any other page opens. Real preference changes remain persistent.
document.addEventListener(
    "click",
    (e) => {
        let b = e.target.closest("[data-nav],[data-prayer]");
        if (b && previewTime && (b.dataset.nav !== "Today" || b.dataset.prayer)) {
            labLeaving = true;
            labReset(false);
            queueMicrotask(() => (labLeaving = false));
        }
    },
    true,
);
const labRemember = rememberReading;
rememberReading = function () {
    if (!previewTime && !labLeaving) labRemember();
};
const labRender = render;
render = function () {
    if (page !== "Today" && previewTime) labReset(false);
    labRender();
    labUpdate();
    labLabel();
};
const labRefresh = refreshClock;
refreshClock = function (st) {
    labRefresh(st);
    labUpdate();
    labLabel();
};
const labReminder = updateReminder;
updateReminder = function (st) {
    labReminder(st);
    if (previewTime) {
        let r = $("#prayerReminder"),
            strong = r.querySelector("strong");
        if (!r.hidden && strong && !strong.textContent.startsWith("TEST · "))
            strong.textContent = "TEST · " + strong.textContent;
    }
};
const labReaderOpen = showReader;
showReader = function (...args) {
    labReaderOpen(...args);
    if (readerState) document.body.classList.add("lab-reader-open");
};
const labReaderClose = closeReader;
closeReader = function (...args) {
    labReaderClose(...args);
    document.body.classList.remove("lab-reader-open");
};

// V11.4 — native modal, no worship records or reading navigation changed.
const idleDialog = document.createElement("dialog");
idleDialog.id = "idlePrompt";
idleDialog.setAttribute("aria-labelledby", "idleTitle");
idleDialog.setAttribute("aria-describedby", "idleMessage");
idleDialog.innerHTML = `<div class="idle-symbol" aria-hidden="true">☾</div><div class="eyebrow">A gentle reminder</div><h2 id="idleTitle">Return to your remembrance</h2><p id="idleMessage">When you are ready, come back and continue your adhkar. Take your time; there is no requirement to finish the collection.</p><button type="button" class="idle-continue" id="idleContinue" autofocus>Continue reading</button><button type="button" class="idle-later" id="idleLater">Not now</button>`;
document.body.append(idleDialog);
const idleDelay = 120000;
let idleTimer = 0,
    idleLast = Date.now(),
    idleSnoozeUntil = 0,
    idleFocus = null;
function idleEligible() {
    return (
        prefs.idleReminder === true &&
        !document.hidden &&
        !document.querySelector(".v12-share-dialog[open]") &&
        (page === "Today" || !!readerState)
    );
}
function idleSchedule() {
    clearTimeout(idleTimer);
    if (!idleEligible() || idleDialog.open) return;
    let due = Math.max(idleLast + idleDelay, idleSnoozeUntil);
    idleTimer = setTimeout(idleCheck, Math.max(1, due - Date.now()));
}
function idleCheck() {
    if (!idleEligible() || idleDialog.open) return;
    if (Date.now() < Math.max(idleLast + idleDelay, idleSnoozeUntil)) {
        idleSchedule();
        return;
    }
    idleFocus = document.activeElement;
    idleDialog.showModal();
}
function idleActivity() {
    if (idleDialog.open) return;
    idleLast = Date.now();
    idleSchedule();
}
function idleDismiss(later = false) {
    idleSnoozeUntil = later ? Date.now() + 600000 : 0;
    idleDialog.close();
}
$("#idleContinue").addEventListener("click", () => idleDismiss());
$("#idleLater").addEventListener("click", () => idleDismiss(true));
idleDialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    idleDismiss(true);
});
idleDialog.addEventListener("close", () => {
    idleLast = Date.now();
    idleFocus?.focus({ preventScroll: true });
    idleFocus = null;
    idleSchedule();
});
for (const type of [
    "pointermove",
    "pointerdown",
    "touchstart",
    "touchmove",
    "keydown",
    "wheel",
    "scroll",
    "input",
])
    document.addEventListener(type, idleActivity, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => {
    clearTimeout(idleTimer);
    if (document.hidden) {
        if (idleDialog.open) idleDialog.close();
    } else idleActivity();
});
const idleSettings = settings;
settings = function (st) {
    return (
        idleSettings(st) +
        `<section class="panel extra-settings"><h2>Inactivity reminder</h2><label class="field"><span><input type="checkbox" id="idleReminder" ${prefs.idleReminder !== false ? "checked" : ""}> Gentle reminder after two minutes without activity</span></label><p class="small">Shown on Today and in the reader while the page is visible. Not now snoozes the reminder for ten minutes. Your reading position and counts are preserved.</p></section>`
    );
};
document.addEventListener("change", (e) => {
    if (e.target.id === "idleReminder") {
        prefs.idleReminder = e.target.checked;
        save();
        idleActivity();
    }
});
// Re-arm on page/reader navigation, but never on a clock refresh.
const idleRender = render;
render = function () {
    idleRender();
    idleSchedule();
};
const idleReaderOpen = showReader;
showReader = function (...args) {
    idleReaderOpen(...args);
    idleActivity();
};
const idleReaderClose = closeReader;
closeReader = function (...args) {
    idleReaderClose(...args);
    idleActivity();
};

// V11.5: smoothly blend the background with the actual local/preview prayer clock.
// This is a decorative palette, not an additional calculation of prayer times.
const ambientPalettes = {
    dark: {
        night: ["#102c27", "#172e27", "#101d18"],
        dawn: ["#283f39", "#3d4430", "#15251e"],
        morning: ["#29483d", "#344a33", "#1b2c23"],
        day: ["#2c493b", "#404a30", "#1e3026"],
        afternoon: ["#304b38", "#444b2f", "#203125"],
        dusk: ["#394331", "#51442e", "#202c24"],
    },
    light: {
        night: ["#a8b9aa", "#bcc8b3", "#c5cebb"],
        dawn: ["#b4c2ad", "#d0c29c", "#c5cebb"],
        morning: ["#afc3ac", "#c8cbb1", "#cbd4c0"],
        day: ["#b6c8ae", "#d4cba9", "#cbd4c0"],
        afternoon: ["#b5c2a9", "#cec19e", "#c7d1ba"],
        dusk: ["#abbda8", "#c9b38c", "#c5cebb"],
    },
};
function ambientMix(a, b, t) {
    const rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
    const aa = rgb(a),
        bb = rgb(b);
    return (
        "#" +
        aa
            .map((v, i) =>
                Math.round(v + (bb[i] - v) * t)
                    .toString(16)
                    .padStart(2, "0"),
            )
            .join("")
    );
}
function ambientColors(s, dark = prefs.dark) {
    if (!s?.t?.valid) return null;
    const t = s.t,
        p = ambientPalettes[dark ? "dark" : "light"];
    let anchors = [
        [0, "night"],
        [t.Fajr, "night"],
        [t.Sunrise, "dawn"],
        [t.Sunrise + (t.Dhuhr - t.Sunrise) * 0.36, "morning"],
        [t.Dhuhr, "day"],
        [t.Asr, "afternoon"],
        [t.Maghrib, "dusk"],
        [t.Isha, "night"],
        [1440, "night"],
    ];
    if (
        anchors.some(([m]) => !Number.isFinite(m)) ||
        anchors.some(([m], i) => i && m < anchors[i - 1][0])
    )
        return null;
    let m = Math.max(0, Math.min(1439, s.min)),
        i = anchors.findIndex(([v]) => v > m);
    if (i < 1) i = anchors.length - 1;
    let [lo, a] = anchors[i - 1],
        [hi, b] = anchors[i];
    let f = Math.max(0, Math.min(1, (m - lo) / Math.max(1, hi - lo)));
    f = f * f * (3 - 2 * f);
    return p[a].map((v, j) => ambientMix(v, p[b][j], f));
}
function applyAmbient(s) {
    const colors = prefs.ambientBackground !== false ? ambientColors(s) : null;
    document.body.classList.toggle("ambient-page", !!colors);
    if (!colors) return;
    ["top", "middle", "bottom"].forEach((k, i) =>
        document.body.style.setProperty("--ambient-" + k, colors[i]),
    );
}
const ambientRender = render;
render = function () {
    ambientRender();
    applyAmbient(state());
};
const ambientReminder = updateReminder;
updateReminder = function (s) {
    ambientReminder(s);
    applyAmbient(s);
};
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) applyAmbient(state());
});

// V12: independently sourced general Qur'anic duas; excerpts, not timed prescriptions.
for (const [id, title, arab, latin, meaning, ref] of [
    [
        "v12mercy",
        "Ask for forgiveness and mercy",
        "رَبِّ اغْفِرْ وَارْحَمْ وَأَنْتَ خَيْرُ الرَّاحِمِينَ",
        "Rabbi ighfir warḥam wa anta khayrur-rāḥimīn.",
        "My Lord, forgive me and show me mercy. You are the best of those who show mercy.",
        "23:118",
    ],
    [
        "v12wisdom",
        "Ask for wisdom and righteous company",
        "رَبِّ هَبْ لِي حُكْمًا وَأَلْحِقْنِي بِالصَّالِحِينَ",
        "Rabbi hab lī ḥukman wa alḥiqnī biṣ-ṣāliḥīn.",
        "My Lord, grant me sound judgment and unite me with the righteous.",
        "26:83",
    ],
    [
        "v12steadfast",
        "Ask for forgiveness and firm steps",
        "رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِي أَمْرِنَا وَثَبِّتْ أَقْدَامَنَا وَانْصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ",
        "Rabbanā ighfir lanā dhunūbanā wa isrāfanā fī amrinā wa thabbit aqdāmanā wanṣurnā ʿalal-qawmil-kāfirīn.",
        "Our Lord, forgive our sins and excesses in our affairs, make our feet firm, and help us against the disbelieving people.",
        "3:147",
    ],
    [
        "v12patience",
        "Ask for patience and a faithful end",
        "رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا مُسْلِمِينَ",
        "Rabbanā afrigh ʿalaynā ṣabran wa tawaffanā muslimīn.",
        "Our Lord, pour patience upon us and let us die as Muslims.",
        "7:126",
    ],
    [
        "v12reliance",
        "Turn to Allah in trust",
        "رَبَّنَا عَلَيْكَ تَوَكَّلْنَا وَإِلَيْكَ أَنَبْنَا وَإِلَيْكَ الْمَصِيرُ",
        "Rabbanā ʿalayka tawakkalnā wa ilayka anabnā wa ilaykal-maṣīr.",
        "Our Lord, upon You we rely, to You we turn in repentance, and to You is the return.",
        "60:4",
    ],
    [
        "v12musaForgive",
        "Musa’s supplication for forgiveness",
        "رَبِّ إِنِّي ظَلَمْتُ نَفْسِي فَاغْفِرْ لِي",
        "Rabbi innī ẓalamtu nafsī faghfir lī.",
        "My Lord, I have wronged myself, so forgive me.",
        "28:16",
    ],
])
    if (!db.some((d) => d.num === ref && d.book === "quran"))
        dua(
            id,
            title,
            "Additional dua",
            arab,
            latin,
            meaning,
            "quran",
            ref,
            null,
            "Qur’anic supplication (excerpt where applicable). General dua; no fixed hour or repetition count assigned.",
            "Qur’an",
        );
const v12Notes = [
    [
        "Name of Allah",
        "Ar-Raḥmān",
        "الرَّحْمَٰنُ",
        "The Most Merciful. Reflect on Allah’s mercy and ask Him for mercy.",
        "quran",
        "59:22",
        "Reflection: How can I show mercy to others today?",
    ],
    [
        "Name of Allah",
        "Al-Malik",
        "الْمَلِكُ",
        "The Sovereign. All dominion belongs to Allah.",
        "quran",
        "59:23",
        "Reflection: What am I trying to control that I should entrust to Allah?",
    ],
    [
        "Name of Allah",
        "As-Salām",
        "السَّلَامُ",
        "The One free of imperfection, the source of peace.",
        "quran",
        "59:23",
        "Reflection: Ask Allah for peace and well-being.",
    ],
    [
        "Prophetic teaching",
        "Small, consistent deeds",
        "",
        "The Prophet ﷺ taught that Allah loves deeds maintained consistently, even when they are few.",
        "bukhari",
        "6464",
        "Reflection: Choose a small act of worship you can sustain.",
    ],
    [
        "Prophetic teaching",
        "Care for others",
        "",
        "The Prophet ﷺ taught believers to want for their fellow believer what they want for themselves.",
        "bukhari",
        "13",
        "Reflection: Make a sincere dua for someone else today.",
    ],
];
function v12Icon(kind) {
    const icons = {
        post: '<path d="M15 12h18v25H15z M19 18h10 M19 23h10 M19 28h7"/>',
        timed: '<path d="M10 31h28 M14 27a10 10 0 0 1 20 0 M24 10v5 M10 17l4 3 M38 17l-4 3"/>',
        night: '<path d="M29 10a15 15 0 1 0 9 22A14 14 0 0 1 29 10Z"/>',
        weekly: '<path d="M12 36V23l5-4 3 3V19q4-7 10-9 6 2 10 9v17H12 M25 36v-7q5-6 10 0v7"/>',
        discovery: '<path d="m24 11 3 10 10 3-10 3-3 10-3-10-10-3 10-3z"/>',
        learning: '<path d="M11 15q7-3 13 4 6-7 13-4v19q-7-3-13 3-6-6-13-3Z M24 19v18"/>',
    };
    return `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 2 30 8 40 8 40 18 46 24 40 30 40 40 30 40 24 46 18 40 8 40 8 30 2 24 8 18 8 8 18 8Z" opacity=".55"/>${icons[kind] || icons.discovery}</svg>`;
}
function v12Landscape() {
    return `<svg class="v12-landscape" viewBox="0 0 900 160" preserveAspectRatio="none" aria-hidden="true"><ellipse class="land-light" cx="650" cy="56" rx="180" ry="56"/><path class="land-far" d="M0 128Q95 68 180 114T360 110T540 115T720 96T900 112V160H0Z"/><path class="land-mid" d="M0 143Q115 100 235 130T440 122T620 128T900 123V160H0Z"/><path class="land-mosque" d="M735 140V105h7V82l5-9 5 9v23h7v35h9v-25q19-28 38 0v25h9v-35h7V82l5-9 5 9v23h7v35Z"/><path class="land-near" d="M0 148Q160 124 320 150T650 145T900 143V160H0Z"/></svg>`;
}
const v12Dashboard = dashboard;
dashboard = function (s) {
    const html = v12Dashboard(s);
    let wrap = document.createElement("div");
    wrap.innerHTML = html;
    const feed = wrap.querySelector(".worship-feed");
    if (feed) {
        if (prefs.v12Discovery !== false) {
            const sec = document.createElement("section");
            sec.id = "feed-learning";
            sec.className = "feed-section v12-learning";
            sec.dataset.feedGroup = "learning";
            sec.innerHTML = `<div class="feed-heading"><span class="feed-number">✦</span><div><h3>Pause and reflect</h3><p>General learning · not a prescribed daily recitation</p></div></div>${v12Notes.map(([kind, title, arab, meaning, book, num, reflection]) => `<article class="inline-task"><div class="task"><div class="tag">${kind}</div><h3>${title}</h3>${arab ? `<div class="arab" lang="ar" dir="rtl">${arab}</div>` : ""}<p>${meaning}</p><p class="small">${reflection}</p><div class="auth-line">${source(book, num)} · ${book === "quran" ? "Qur’an" : "Sahih collection"} · Editorial reflection, review pending</div></div></article>`).join("")}`;
            feed.append(sec);
        }
        for (const sec of feed.querySelectorAll(".feed-section")) {
            let head = sec.querySelector(".feed-heading");
            if (!head) continue;
            head.querySelector(".feed-number")?.remove();
            let ornament = document.createElement("span");
            ornament.className = "v12-ornament";
            ornament.innerHTML = v12Icon(sec.dataset.feedGroup);
            head.prepend(ornament);
        }
    }
    if (s.friday && wrap.querySelector("#day-overview")) {
        let banner = document.createElement("div");
        banner.className = "v12-friday";
        banner.innerHTML = `<svg viewBox="0 0 76 60" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 55h70 M9 55V23l5-8 5 8v32 M57 55V23l5-8 5 8v32 M24 55V34q14-22 28 0v21 M33 55V43q5-7 10 0v12 M38 12v8"/><circle cx="38" cy="10" r="3"/></svg><div><div class="eyebrow">Yawm al-Jumuʿah · Friday</div><strong>Make time for Friday worship</strong><p class="small">Increase Salawat, prepare for Jumuʿah when applicable, and make personal duas. Many scholars recommend reading Surah Al-Kahf on Friday; the supporting reports have disputed gradings. <a href="https://muftiperlis.gov.my/index.php/fatwa-insights/worship/1395-specifying-the-recitation-of-surah-al-kahf-on-friday" target="_blank" rel="noopener">Evidence and differences ↗</a>.</p></div>`;
        wrap.querySelector("#day-overview").append(banner);
    }
    if (prefs.v12Landscape !== false)
        wrap.querySelector(".sky-visual")?.insertAdjacentHTML("afterbegin", v12Landscape());
    return wrap.innerHTML;
};
const v12Inline = inlineDua;
inlineDua = function (d, context) {
    const raw = v12Inline(d, context);
    if (!d) return raw;
    return raw.replace(
        "</div></article>",
        `<button class="quiet" data-v12-share="${escapeHtml(d.id)}">Share</button></div></article>`,
    );
};
const v12Floating = document.createElement("aside");
v12Floating.className = "v12-float";
v12Floating.hidden = true;
v12Floating.setAttribute("aria-label", "Current worship and reading position");
document.body.append(v12Floating);
let v12FloatKey = "",
    v12LastY = 0,
    v12ScrollRAF = 0,
    v12SectionObserver = null;
function v12Update() {
    let today = page === "Today",
        visible = today && $("#reader").hidden && !$("#idlePrompt")?.open;
    let bar = $(".feed-livebar"),
        feed = $(".worship-feed");
    let r = bar?.getBoundingClientRect();
    let active = visible && feed && r && r.bottom < 0; // Sticky bars may remain on screen: only create a fallback when actually offscreen.
    v12Floating.hidden = !active;
    if (active) {
        let s = state(),
            reading = $("#live-reading")?.textContent || "Current worship",
            key = [s.stage, s.min, !!previewTime, reading].join("|");
        if (key !== v12FloatKey) {
            v12FloatKey = key;
            v12Floating.classList.toggle("is-preview", !!previewTime);
            v12Floating.innerHTML = `<div><span class="live-dot"></span>${escapeHtml(periodLabel(s.stage, s))} · <span class="live-status">${previewTime ? "Preview" : "Live now"}</span> · ${escapeHtml(s.upcoming)} in ${duration(s.upcomingMin - s.min)}</div><button type="button" data-v12-now>Go to now</button><div class="v12-reading">${escapeHtml(reading)}</div><div class="v12-track"><i></i></div>`;
        }
        v12Floating.querySelector("i").style.width = $("#reading-fill")?.style.width || "0%";
    }
    document.body.classList.remove("v12-nav-hidden");
}
function v12Queue() {
    if (!v12ScrollRAF)
        v12ScrollRAF = requestAnimationFrame(() => {
            v12ScrollRAF = 0;
            v12Update();
        });
}
window.addEventListener("scroll", v12Queue, { passive: true });
window.addEventListener("resize", v12Queue, { passive: true });
function v12Mount() {
    document.body.classList.toggle("v12-today", page === "Today");
    document.body.classList.remove("v12-nav-hidden");
    document.documentElement.classList.toggle(
        "v12-snap",
        page === "Today" &&
            prefs.v12Snap !== false &&
            !compactFeed &&
            prefs.visualEffects &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    v12SectionObserver?.disconnect();
    if (page === "Today" && "IntersectionObserver" in window) {
        v12SectionObserver = new IntersectionObserver((entries) =>
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add("v12-arrived");
                    if (!e.target.classList.contains("sky-visual"))
                        v12SectionObserver.unobserve(e.target);
                } else if (e.target.classList.contains("sky-visual"))
                    e.target.classList.remove("v12-arrived");
            }),
        );
        document
            .querySelectorAll(".feed-heading,.sky-visual")
            .forEach((h) => v12SectionObserver.observe(h));
    }
    document.querySelectorAll(".worship-feed .dua-inline").forEach((el) => {
        const d = db.find((d) => el.dataset.readingId?.endsWith("|" + d.id));
        if (d && d.arab.length < 75 && d.translation.length < 100 && d.latin.length < 100)
            el.classList.add("v12-short");
    });
    let bar = $(".feed-livebar");
    if (page === "Today" && bar && !bar.querySelector("[data-v12-now]")) {
        let b = document.createElement("button");
        b.type = "button";
        b.className = "quiet v12-return";
        b.dataset.v12Now = "";
        b.textContent = "↑ Now";
        b.setAttribute("aria-label", "Return to current worship and prayer overview");
        bar.append(b);
    }
    v12LastY = window.scrollY;
    v12Queue();
}
const v12Render = render;
render = function () {
    v12Render();
    v12Mount();
};
const v12Clock = refreshClock;
refreshClock = function (s) {
    let old = $("#clock")?.textContent,
        oldProgress = $(".window-card .progress>div")?.style.width;
    v12Clock(s);
    let progress = $(".window-card .progress>div");
    if (
        progress &&
        oldProgress &&
        oldProgress !== progress.style.width &&
        prefs.visualEffects &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
        let target = progress.style.width;
        progress.style.width = oldProgress;
        void progress.offsetWidth;
        progress.style.width = target;
    }
    let c = $("#clock");
    if (c && old !== c.textContent) {
        c.classList.remove("v12-tick");
        void c.offsetWidth;
        c.classList.add("v12-tick");
    }
    v12Queue();
};
const v12Settings = settings;
settings = function (s) {
    return (
        v12Settings(s) +
        `<section class="panel extra-settings"><h2>Homepage experience</h2>${[
            ["v12Landscape", "Illustrated prayer landscape", true],
            ["v12AutoNav", "Hide mobile navigation while scrolling down", true],
            ["v12Discovery", "Include general learning and reflections after the guide", true],
            ["v12Snap", "One-thumb reading flow (enlarged cards and gentle scroll snapping)", true],
        ]
            .map(
                ([id, label, def]) =>
                    `<label class="field"><span><input type="checkbox" id="${id}" ${(prefs[id] ?? def) ? "checked" : ""}> ${label}</span></label>`,
            )
            .join(
                "",
            )}<p class="small">Long duas remain freely scrollable. Swipe or scroll to move between cards; turn off one-thumb reading flow for the original layout. Scroll upwards to bring the navigation back. All religious content remains source-linked and pending review.</p></section>`
    );
};
document.addEventListener("change", (e) => {
    if (["v12Landscape", "v12AutoNav", "v12Discovery", "v12Snap"].includes(e.target.id)) {
        prefs[e.target.id] = e.target.checked;
        save();
    }
});
// Sharing exports original content and references; no third-party network calls.
const v12Share = document.createElement("dialog");
v12Share.className = "v12-share-dialog";
v12Share.setAttribute("aria-labelledby", "v12ShareTitle");
v12Share.innerHTML =
    '<h2 id="v12ShareTitle">Share remembrance</h2><p class="small">Arabic, transliteration, English meaning and source. Draft content, scholarly review pending.</p><div class="v12-share-menu"><button id="v12Copy" type="button">Copy text</button><button id="v12Image" type="button">Save image</button><button id="v12ShareClose" type="button">Close</button></div><p class="small" role="status" id="v12ShareStatus"></p>';
document.body.append(v12Share);
v12Share.addEventListener("close", idleActivity);
let v12Shared = null;
function v12ShareText(d) {
    return `${d.title}\n\n${d.arab}\n\n${d.latin}\n\n${d.translation}\n\n${refs[d.book]} ${d.num} · ${d.grade}\nSource-linked draft · scholarly review pending\nYawm as-Sunnah`;
}
$("#v12ShareClose").onclick = () => v12Share.close();
$("#v12Copy").onclick = async () => {
    try {
        await navigator.clipboard.writeText(v12ShareText(v12Shared));
        $("#v12ShareStatus").textContent = "Copied.";
    } catch {
        let a = document.createElement("textarea");
        a.value = v12ShareText(v12Shared);
        v12Share.append(a);
        a.select();
        let ok = false;
        try {
            ok = document.execCommand("copy");
        } catch {}
        if (ok) {
            a.remove();
            $("#v12ShareStatus").textContent = "Copied.";
        } else $("#v12ShareStatus").textContent = "Select and copy the text below.";
    }
};
$("#v12Image").onclick = () => {
    let d = v12Shared;
    if (!d) return;
    let c = document.createElement("canvas"),
        ctx = c.getContext("2d");
    const W = 1080,
        pad = 90,
        blocks = [
            ["YAWM AS-SUNNAH", "bold 25px Arial", "#d8c28a", "ltr"],
            [d.title, "bold 40px Georgia", "#ffffff", "ltr"],
            [d.arab, "50px Arial", "#f3dda7", "rtl"],
            [d.latin, "29px Arial", "#d7e6db", "ltr"],
            [d.translation, "32px Arial", "#ffffff", "ltr"],
            [`${refs[d.book]} ${d.num} · ${d.grade}`, "24px Arial", "#d8c28a", "ltr"],
            ["Source-linked draft · Scholarly review pending", "22px Arial", "#d7e6db", "ltr"],
        ];
    function lines(text, font) {
        ctx.font = font;
        let arr = [],
            line = "";
        for (let word of text.split(/\s+/)) {
            if (line && ctx.measureText(line + " " + word).width > W - 2 * pad) {
                arr.push(line);
                line = word;
            } else line += (line ? " " : "") + word;
        }
        if (line) arr.push(line);
        return arr;
    }
    let groups = blocks.map(([txt, font, color, dir]) => ({
        lines: lines(txt, font),
        font,
        color,
        dir,
        step: Number(font.match(/(\d+)px/)[1]) * 1.55,
    }));
    c.width = W;
    c.height = Math.ceil(2 * pad + groups.reduce((h, g) => h + g.lines.length * g.step + 30, 0));
    ctx.fillStyle = "#142d24";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#bda063";
    ctx.lineWidth = 2;
    ctx.strokeRect(35, 35, c.width - 70, c.height - 70);
    let y = pad;
    for (const g of groups) {
        ctx.font = g.font;
        ctx.fillStyle = g.color;
        ctx.textAlign = "center";
        ctx.direction = g.dir;
        ctx.textBaseline = "top";
        for (const line of g.lines) {
            ctx.fillText(line, W / 2, y, W - 2 * pad);
            y += g.step;
        }
        y += 30;
    }
    c.toBlob((blob) => {
        if (!blob) {
            $("#v12ShareStatus").textContent = "Image export unavailable.";
            return;
        }
        let url = URL.createObjectURL(blob),
            a = document.createElement("a");
        a.href = url;
        a.download = "yawm-as-sunnah-" + d.id + ".png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        $("#v12ShareStatus").textContent = "Image prepared.";
    }, "image/png");
};
document.addEventListener("click", (e) => {
    let b = e.target.closest("[data-v12-share],[data-v12-now]");
    if (!b) return;
    if (b.hasAttribute("data-v12-share")) {
        v12Shared = db.find((d) => d.id === b.dataset.v12Share);
        if (v12Shared) {
            $("#v12ShareStatus").textContent = "";
            v12Share.showModal();
        }
    } else {
        focusStage = null;
        render();
        window.scrollTo({
            top: 0,
            behavior:
                prefs.visualEffects && !matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? "smooth"
                    : "auto",
        });
    }
});

/* V12.2: size the reading viewport around the existing live and bottom bars.
   Native scrolling only; tall cards are not snap targets, and no recitation is marked complete by a swipe. */
let yas122Observer = null,
    yas122Frame = 0;
function yas122Measure() {
    yas122Frame = 0;
    if (page !== "Today" || !document.documentElement.classList.contains("v12-snap")) return;
    const bar = $(".feed-livebar"),
        nav = $(".nav");
    const top = Math.ceil(Math.max(64, bar?.offsetHeight || 0) + 14),
        bottom = Math.ceil((nav?.offsetHeight || 60) + 8);
    const root = document.documentElement;
    root.style.setProperty("--yas122-top", top + "px");
    root.style.setProperty("--yas122-bottom", bottom + "px");
    const room = Math.max(0, (window.visualViewport?.height || innerHeight) - top - bottom);
    for (const card of document.querySelectorAll(".worship-feed .dua-inline:not([hidden])")) {
        if (!card.getClientRects().length) continue;
        card.classList.toggle("yas122-tall", card.offsetHeight > room + 8);
    }
}
function yas122Queue() {
    if (!yas122Frame) yas122Frame = requestAnimationFrame(yas122Measure);
}
function yas122Mount() {
    yas122Observer?.disconnect();
    if (
        page === "Today" &&
        document.documentElement.classList.contains("v12-snap") &&
        "ResizeObserver" in window
    ) {
        yas122Observer = new ResizeObserver(yas122Queue);
        for (const el of document.querySelectorAll(".feed-livebar,.nav,.worship-feed .dua-inline"))
            yas122Observer.observe(el);
    }
    yas122Queue();
}
const yas122Render = render;
render = function () {
    yas122Render();
    yas122Mount();
};
window.addEventListener("resize", yas122Queue, { passive: true });
window.visualViewport?.addEventListener("resize", yas122Queue, { passive: true });

/* V13 — session-only progress, distinct from prayer completion or acceptance of worship.
   Use the existing source-linked collections; no new timings or prescribed counts. */
let y13Live = {},
    y13Test = {},
    y13Active = null,
    y13Filter = "All",
    y13HomePlans = [];
try {
    let saved = JSON.parse(sessionStorage.getItem("yas-v13-session") || "{}");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) y13Live = saved;
} catch {}
function y13Save() {
    if (!previewTime)
        try {
            sessionStorage.setItem("yas-v13-session", JSON.stringify(y13Live));
        } catch {}
}
function y13Plans(s) {
    if (!s.t.valid) return [];
    const tasks = periodTasks(s.stage, s),
        out = [];
    function add(id, title, desc, items, key, conditional = false, kind = "Remembrance") {
        const ids = [...new Set(items)].filter((id) => db.some((d) => d.id === id));
        if (ids.length)
            out.push({ id, title, desc, ids, key: key + "|" + ids.join(","), conditional, kind });
    }
    const p = s.current || (["Tahajjud", "Night worship"].includes(s.stage) ? "Isha" : null);
    if (p) {
        let t = tasks.find((t) => t.id === p + "-post");
        if (t)
            add(
                "post",
                "After " +
                    (p === "Dhuhr" && s.weekday === "Friday" ? "Jumuʿah / Dhuhr" : p) +
                    " Salah",
                "Recite after actually completing the applicable obligatory prayer. If you have not prayed, prioritise Salah first.",
                [
                    ...t.items,
                    ...(p === "Fajr"
                        ? tasks.find((x) => x.id === "fajr-provision")?.items || []
                        : []),
                ],
                (p === "Isha" ? s.nightKey : s.date) + "|post-" + p,
                p !== s.current,
                "Post-Salah dhikr & duas",
            );
    }
    for (const id of ["morning", "evening"]) {
        let t = tasks.find((t) => t.id === id);
        if (id === "morning" && s.stage === "Sunrise")
            t = {
                title: "Morning adhkar",
                desc: "Morning remembrance; no voluntary Salah during sunrise.",
                items: morn,
            };
        if (t) add(id, t.title, t.desc, t.items, s.date + "|" + id, false, "Time-specific adhkar");
    }
    if (["Isha", "Tahajjud", "Night worship"].includes(s.stage)) {
        if (s.stage !== "Isha") {
            let t = tasks.find((t) => t.id === "night-wake");
            if (t)
                add(
                    "wake",
                    "Dua upon waking",
                    "Only if you have just woken from sleep.",
                    t.items,
                    s.nightKey + "|wake",
                    true,
                    "Night-time remembrance",
                );
        }
        let w = tasks.find((t) => t.id === "after-witr");
        if (w)
            add(
                "witr",
                "After Witr",
                "Only after actually completing Witr. Do not repeat Witr if already prayed tonight.",
                w.items,
                s.nightKey + "|after-witr",
                true,
                "Occasion-specific remembrance",
            );
        const bt = periodTasks("Bedtime", s).filter((t) =>
            ["sleep", "ayatkursi", "threequls", "sleep-final"].includes(t.id),
        );
        add(
            "bedtime",
            "Bedtime adhkar",
            "Only when you are preparing to sleep. Follow each recitation’s instructions.",
            bt.flatMap((t) => t.items),
            s.nightKey + "|bedtime",
            true,
            "Occasion-specific remembrance",
        );
    }
    return out;
}
// Test-clock sessions use a separate in-memory store; real session progress stays private.
function y13Record(plan) {
    let bag = previewTime ? y13Test : y13Live;
    let r = bag[plan.key];
    if (!r || !Array.isArray(r.done) || !r.counts || typeof r.counts !== "object")
        r = bag[plan.key] = { done: [], counts: {}, started: false };
    return r;
}
// Count only confirmed entries in this collection. A partial tasbih count is not a finished entry.
function y13Stats(plan, r = y13Record(plan)) {
    const finished = plan.ids.filter((id) => r.done.includes(id)).length;
    return { finished, left: plan.ids.length - finished, total: plan.ids.length };
}
function y13Meter(n, total) {
    return (
        '<span class="y13-meter" role="progressbar" aria-label="Recitation collection progress" aria-valuemin="0" aria-valuemax="' +
        total +
        '" aria-valuenow="' +
        n +
        '"><i style="width:' +
        Math.round((100 * n) / Math.max(1, total)) +
        '%"></i></span>'
    );
}
function y13Choice(plan, first = false) {
    const r = y13Record(plan),
        v = y13Stats(plan, r),
        complete = v.left === 0;
    const button = complete
        ? "Review collection"
        : r.started
          ? "Resume reciting"
          : plan.id === "post"
            ? "I have prayed — start dhikr"
            : plan.id === "witr"
              ? "I have prayed Witr — start"
              : plan.id === "bedtime"
                ? "I am preparing for sleep — start"
                : plan.id === "wake"
                  ? "I have woken up — start"
                  : "Start " + plan.title.toLowerCase();
    return (
        '<article class="y13-choice ' +
        (first && !complete ? "is-first" : "") +
        '"><div class="eyebrow">' +
        escapeHtml(plan.kind) +
        "</div><h2>" +
        escapeHtml(plan.title) +
        "</h2><p>" +
        escapeHtml(plan.desc) +
        '</p><div class="y13-status"><span>' +
        (complete ? "Collection reviewed" : v.finished + " of " + v.total + " recitations") +
        "</span><span>" +
        v.left +
        " remaining</span></div>" +
        y13Meter(v.finished, v.total) +
        '<button class="y13-btn ' +
        (first && !complete ? "" : "secondary") +
        '" data-y13-start="' +
        plan.id +
        '">' +
        escapeHtml(button) +
        ' <span aria-hidden="true">›</span></button></article>'
    );
}
function y13Home(s) {
    focusStage = null;
    displayedGuide = null;
    visibleTasks = [];
    sectionScope = "Today|" + s.stage;
    const plans = (y13HomePlans = y13Plans(s));
    const core = plans.filter((p) => !p.conditional),
        occasion = plans.filter((p) => p.conditional);
    const allDone = core.length > 0 && core.every((p) => y13Stats(p).left === 0);
    const next = core.find((p) => y13Stats(p).left > 0),
        started = core.some((p) => y13Record(p).started);
    const prayer = core.find((p) => p.id === "post");
    const intro = !s.t.valid
        ? "Set your local prayer times to begin."
        : allDone
          ? "Alhamdulillah. You have reached the end of your selected time-specific collections."
          : next && started
            ? "Continue with " + next.title.toLowerCase() + "."
            : prayer
              ? "We will guide you through the dhikr and duas after " +
                (s.stage === "Dhuhr" && s.weekday === "Friday" ? "Jumuʿah / Dhuhr" : s.stage) +
                "."
              : next
                ? "We will guide you through " + next.title.toLowerCase() + "."
                : ["Tahajjud", "Night worship"].includes(s.stage)
                  ? "It is night-time. Choose the remembrance appropriate to your situation below."
                  : "Take a moment to remember Allah. Choose an optional practice below.";
    const clockLabel = s.t.valid
        ? escapeHtml(periodLabel(s.stage, s)) + " · " + (previewTime ? "Preview time" : "Live now")
        : "Prayer times unavailable";
    const choices = core.length
        ? '<div class="y13-choices" id="period-guide">' +
          [...core]
              .sort((a, b) => Number(y13Stats(a).left === 0) - Number(y13Stats(b).left === 0))
              .map((p, i) => y13Choice(p, i === 0))
              .join("") +
          "</div>"
        : "";
    const conditional = occasion.length
        ? '<section class="y13-choices"><h2>When applicable</h2>' +
          occasion.map((p) => y13Choice(p)).join("") +
          "</section>"
        : "";
    const extra =
        '<section class="y13-extra"><h2>' +
        (allDone ? "Continue with optional worship" : "More worship") +
        "</h2><p>" +
        (allDone
            ? "Your selected collections are complete for this session. If you wish, explore more duas and Sunnah actions. There is no requirement to continue."
            : "Explore additional duas and Sunnah actions whenever appropriate. Prioritise the prescribed prayer.") +
        '</p><button class="y13-btn secondary" data-y13-explore="All">Explore duas &amp; Sunnah <span aria-hidden="true">›</span></button><button class="y13-btn secondary" data-y13-explore="Sunnah actions">See Sunnah actions <span aria-hidden="true">›</span></button></section>';
    const times = s.t.valid
        ? '<section class="y13-times" id="day-overview"><h2>Today’s prayer times</h2><p id="y13Next">' +
          escapeHtml(s.upcoming) +
          " at " +
          fmt(s.upcomingMin) +
          " · " +
          duration(s.upcomingMin - s.min) +
          ' remaining</p><div class="y13-timegrid">' +
          ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]
              .map(
                  (p) =>
                      '<div class="' +
                      (p === s.stage ? "current" : "") +
                      '">' +
                      p +
                      "<strong>" +
                      fmt(s.t[p]) +
                      "</strong></div>",
              )
              .join("") +
          '</div><button class="y13-quiet-link" data-nav="Salah">View prayer and Sunnah guidance</button></section>'
        : '<button class="y13-btn" data-nav="Settings">Set local prayer times ›</button>';
    return (
        '<div class="y13-home"><section class="y13-welcome"><div class="y13-time"><span><span class="live-dot"></span><span id="y13Live">' +
        clockLabel +
        '</span></span><b id="clock">' +
        clock(s.min) +
        '</b></div><p class="y13-arabic" lang="ar" dir="rtl">السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ</p><h1>Assalamu alaykum</h1><p>' +
        escapeHtml(intro) +
        '</p><p class="small">' +
        escapeHtml(prefs.city) +
        " · " +
        escapeHtml(s.weekday) +
        " · " +
        escapeHtml(s.hijriDate) +
        "</p></section>" +
        choices +
        conditional +
        extra +
        times +
        '<p class="y13-foot">Prayer times are estimates. Adhkar timing details differ among scholars. This is an optional reading guide, not a measure of faith. Source-linked content; scholarly review pending. Progress is private to this browser tab.</p></div>'
    );
}
dashboard = y13Home;
// Reader uses the existing slide-down tasbih and swipe navigation. No progress is inferred from scroll position.
const y13Counts = activeCounts;
activeCounts = function () {
    return y13Active ? y13Active.record.counts : y13Counts();
};
const y13CountKey = countKey;
countKey = function (d) {
    return y13Active ? y13Active.plan.key + "|" + d.id : y13CountKey(d);
};
function y13Mark(d, yes) {
    if (!y13Active || !d) return;
    let r = y13Active.record;
    if (yes && !r.done.includes(d.id)) r.done.push(d.id);
    if (!yes) r.done = r.done.filter((id) => id !== d.id);
    y13Save();
}
function y13ConfirmCurrent() {
    let d = grCurrent();
    if (!y13Active || !d) return;
    if (!d.n || grCount() >= d.n) y13Mark(d, true);
}
function y13ReaderProgress() {
    if (!y13Active || !readerState) return;
    const v = y13Stats(y13Active.plan, y13Active.record),
        d = grCurrent(),
        n = grCount(),
        last = readerState.index === readerState.items.length - 1;
    let ix = $(".gr-index"),
        meter = $(".gr-progress"),
        btn = $("#grNext");
    if (ix)
        ix.textContent =
            readerState.index + 1 + " of " + v.total + " · " + v.left + " remaining in collection";
    if (meter) {
        meter.removeAttribute("aria-hidden");
        meter.setAttribute("role", "progressbar");
        meter.setAttribute("aria-label", "Collection progress");
        meter.setAttribute("aria-valuemin", "0");
        meter.setAttribute("aria-valuemax", String(v.total));
        meter.setAttribute("aria-valuenow", String(v.finished));
        meter.innerHTML =
            '<i style="width:' + (100 * v.finished) / Math.max(1, v.total) + '%"></i>';
    }
    if (btn)
        btn.textContent =
            d?.n && prefs.readerCounter !== "hidden" && n < d.n
                ? last
                    ? "Finish for now"
                    : "Skip for now ›"
                : last
                  ? "Finish collection"
                  : "Next recitation ›";
    if (d?.n && prefs.readerCounter !== "hidden") {
        let hint = $(".gr-hint");
        if (hint)
            hint.textContent =
                n >= d.n
                    ? "Count reached · continue when ready"
                    : d.n -
                      n +
                      " remaining · " +
                      (prefs.readerCounter === "tap"
                          ? "Tap to count"
                          : "Slide bead down · slide up to undo");
    }
}
const y13Draw = drawReader;
drawReader = function () {
    y13Draw();
    if (y13Active?.plan?.key.includes("|v17|")) {
        const d = grCurrent();
        $(".gr-review")?.remove();
        $(".gr-tools")?.remove();
        $("#grInfoBody")?.remove();
        const skip = document.createElement("button");
        skip.id = "grSkip";
        skip.type = "button";
        skip.textContent = "Skip";
        skip.setAttribute("aria-label", "Skip this recitation without completing it");
        $("#grNext")?.before(skip);
        skip.addEventListener("click", () => {
            if (!y13Active || !readerState) return;
            // Bypass the normal confirmation path. A skip never marks the item done.
            if (readerState.index === readerState.items.length - 1) closeReader();
            else y13Move(1);
        });
        const evidence = $(".gr-source");
        if (evidence && d.sourceUrl) {
            evidence.innerHTML = '<a href="' + escapeHtml(httpsLink(d.sourceUrl)) +
                '" target="_blank" rel="noopener noreferrer">' + escapeHtml((refs[d.book] || d.book) + " " + d.num) +
                '</a> · ' + escapeHtml(d.grade);
        }
    }
    y13ReaderProgress();
    if (y13Active?.plan?.key.includes("|v17|")) fitRecitation($("#readerContent"), readingPreferences(prefs).font);
};
const y13UpdateCount = grUpdateCount;
grUpdateCount = function (delta, reset = false) {
    let d = grCurrent();
    y13UpdateCount(delta, reset);
    if (y13Active && d?.n) {
        y13Mark(d, grCount() >= d.n);
        y13ReaderProgress();
    }
};
const y13Close = closeReader;
closeReader = function () {
    let guided = !!y13Active;
    releaseRecitationFit();
    y13Close();
    y13Active = null;
    $("#reader").classList.remove("y13-guided");
    if (guided) {
        y13Save();
        if (page === "Today") {
            render();
            window.scrollTo(0, 0);
        }
    }
};
const y13Finish = grFinish;
grFinish = function () {
    if (!y13Active) return y13Finish();
    y13ConfirmCurrent();
    closeReader();
};
const y13Move = grMove;
grMove = function (dir) {
    if (y13Active && dir > 0) {
        y13ConfirmCurrent();
        if (readerState.index === readerState.items.length - 1) return grFinish();
    }
    return y13Move(dir);
};
function y13Start(id) {
    const s = state(),
        plan = y13Plans(s).find((p) => p.id === id);
    if (!plan) {
        render();
        showStatus("The prayer period has changed. Choose the current remembrance.");
        return;
    }
    startRecitationPlan(plan);
}
function startRecitationPlan(plan) {
    const record = plan.readOnly ? { done: [], counts: {}, started: false } : y13Record(plan);
    record.started = true;
    if (!plan.readOnly) y13Save();
    y13Active = { plan, record };
    $("#reader").classList.add("y13-guided");
    showReader(plan.ids, plan.key, plan.title, null);
    if (!readerState) {
        y13Active = null;
        $("#reader").classList.remove("y13-guided");
        return;
    }
    const first = plan.ids.findIndex((i) => !record.done.includes(i));
    if (first > 0) {
        readerState.index = first;
        drawReader();
    }
}
// Bead appearance and count cues: string of polished beads, still the original manual slide gesture.
const y13Beads = grBeadSVG;
grBeadSVG = function (n, max) {
    if (!y13Active) return y13Beads(n, max);
    let count = Math.min(max, 5),
        dots = Array.from({ length: count }, (_, i) => {
            const k = max <= 5 ? count - i : n + 3 - i,
                filled = k > 0 && k <= n,
                y = max <= 5 ? 55 + (i - (count - 1) / 2) * 23 : 9 + i * 23;
            return (
                '<ellipse cx="35" cy="' +
                y +
                '" rx="19" ry="9" fill="url(#' +
                (filled ? "yas13gold" : "yas13jade") +
                ')" stroke="#bd9e58" stroke-width=".9"/><ellipse cx="30" cy="' +
                (y - 3) +
                '" rx="7" ry="2" fill="#fff" opacity=".23"/>'
            );
        }).join("");
    return (
        '<svg viewBox="0 0 70 110" aria-hidden="true"><defs><radialGradient id="yas13gold" cx=".3" cy=".25" r=".8"><stop stop-color="#fff0ba"/><stop offset=".55" stop-color="#d8b771"/><stop offset="1" stop-color="#9c7738"/></radialGradient><radialGradient id="yas13jade" cx=".3" cy=".25" r=".8"><stop stop-color="#a1c6ad"/><stop offset=".55" stop-color="#497e68"/><stop offset="1" stop-color="#21483c"/></radialGradient></defs><path d="M35 -10V120" stroke="#b39753" stroke-width="2"/><g class="gr-track">' +
        dots +
        '</g><rect x="12" y="43" width="46" height="24" rx="12" stroke="#efd99e" stroke-width="1.4" fill="none" stroke-dasharray="3 3"/></svg>'
    );
};
topicMap["Study & exams"] = [
    "knowledge",
    "musaEase",
    "guidance",
    "steadfast",
    "v12wisdom",
    "v12reliance",
];
function y13Shuffle(list) {
    let a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
function y13Actions(s) {
    const tasks = s.t.valid ? periodTasks(s.stage, s) : [];
    const allowed = tasks.filter(
        (t) =>
            t.id === "quran-extra" ||
            t.id === "duha" ||
            t.id === "duha-extra" ||
            t.id === "night-prayer" ||
            t.id === "witr" ||
            t.id === "night-extra" ||
            t.id.endsWith("-before") ||
            t.id.endsWith("-after") ||
            ["asr-extra", "dhuhr-extra", "maghrib-extra", "juwayriyah-extra"].includes(t.id),
    );
    if (s.friday)
        allowed.push(
            ...fridayTasks(s).filter(
                (t) => t.id !== "friday-ghusl" || (s.weekday === "Friday" && s.min < s.t.Dhuhr),
            ),
        );
    allowed.push(
        task(
            "y13-food",
            "Remember Allah before eating",
            "When you are about to eat.",
            "Situational",
            ["food"],
        ),
        task("y13-home", "Dua when leaving home", "When leaving your home.", "Situational", [
            "leaveHome",
        ]),
        task(
            "y13-mosque",
            "Dua when entering the mosque",
            "When entering the mosque.",
            "Situational",
            ["mosquein"],
        ),
    );
    return allowed.filter((t) => t.items.length || t.ref || t.id === "quran-extra");
}
function y13Explore() {
    const s = state(),
        actions = y13Actions(s);
    visibleTasks = actions;
    const general = new Set(
        db
            .filter((d) => ["Additional dua", "Additional dhikr", "Daily dhikr"].includes(d.cat))
            .map((d) => d.id),
    );
    for (const k of [
        "Anxiety",
        "Sadness & hardship",
        "Gratitude",
        "Uncertainty",
        "Forgiveness",
        "Family",
        "Provision",
        "Health & protection",
        "Patience & hope",
        "Study & exams",
    ])
        for (const id of topicMap[k] || []) general.add(id);
    const chosen =
        y13Filter === "All"
            ? [...general]
            : y13Filter === "Sunnah actions"
              ? []
              : topicMap[y13Filter] || [];
    const ds = [...new Set(chosen)]
        .map(getDua)
        .filter((d) => d && ["Additional dua", "Additional dhikr", "Daily dhikr"].includes(d.cat))
        .map((d) => ({ type: "dua", d }));
    const acts = (["All", "Sunnah actions"].includes(y13Filter) ? actions : []).map((t) => ({
        type: "action",
        t,
    }));
    const tiles = y13Shuffle([...ds, ...acts])
        .slice(0, 5)
        .map((x) => {
            if (x.type === "action") {
                let t = x.t;
                return (
                    '<button class="y13-tile" data-task="' +
                    escapeHtml(t.id) +
                    '"><span class="tag">Sunnah / worship guidance</span><span class="y13-symbol" aria-hidden="true">◇</span><strong>' +
                    escapeHtml(t.title) +
                    '</strong><span class="small">' +
                    escapeHtml(t.desc) +
                    '</span><span class="y13-open">Read guidance ›</span></button>'
                );
            }
            let d = x.d,
                cat = d.cat === "Daily dhikr" ? "Daily remembrance" : "Dua & remembrance";
            return (
                '<button class="y13-tile" data-y13-dua="' +
                escapeHtml(d.id) +
                '"><span class="tag">' +
                cat +
                '</span><span class="y13-symbol" aria-hidden="true">✧</span><strong>' +
                escapeHtml(d.title) +
                '</strong><span class="small">' +
                escapeHtml(refs[d.book] + " " + d.num) +
                '</span><span class="y13-open">Read dua ›</span></button>'
            );
        })
        .join("");
    const topics = [
        "All",
        "Sunnah actions",
        "Study & exams",
        "Anxiety",
        "Sadness & hardship",
        "Forgiveness",
        "Gratitude",
        "Uncertainty",
        "Family",
        "Provision",
        "Health & protection",
        "Patience & hope",
    ];
    return (
        '<div class="y13-explore">' +
        heading(
            "Explore",
            "A small selection of up to five recommendations, refreshed each visit. Browse the full library for more.",
        ) +
        '<div class="y13-filters" role="group" aria-label="Explore categories">' +
        topics
            .map(
                (t) =>
                    '<button class="chip ' +
                    (y13Filter === t ? "on" : "") +
                    '" aria-pressed="' +
                    (y13Filter === t) +
                    '" data-y13-filter="' +
                    escapeHtml(t) +
                    '">' +
                    escapeHtml(t) +
                    "</button>",
            )
            .join("") +
        '</div><div class="y13-explore-grid">' +
        (tiles || "<p>No entries in this collection.</p>") +
        '</div><div class="y13-explore-foot"><button class="y13-btn secondary" data-y13-filter="' +
        escapeHtml(y13Filter) +
        '">Shuffle again <span aria-hidden="true">↻</span></button><button class="y13-btn secondary" data-nav="Duas">Full dua library ›</button><button class="y13-btn secondary" data-nav="Salah">Prayer guides ›</button><button class="y13-btn secondary" data-nav="Calendar">Islamic calendar ›</button></div><p class="y13-foot">General duas, including study and exam selections, are not specific prescriptions for exams. Observe each action’s actual conditions. Scholarly review pending.</p></div>'
    );
}
explore = y13Explore;
document.addEventListener("click", (e) => {
    const b = e.target.closest(
        "[data-y13-start],[data-y13-explore],[data-y13-filter],[data-y13-dua]",
    );
    if (!b) return;
    if (b.dataset.y13Start) y13Start(b.dataset.y13Start);
    else if (b.dataset.y13Explore) {
        y13Filter = b.dataset.y13Explore;
        page = "Explore";
        render();
        window.scrollTo(0, 0);
    } else if (b.dataset.y13Filter) {
        y13Filter = b.dataset.y13Filter;
        render();
        window.scrollTo(0, 0);
    } else if (b.dataset.y13Dua) {
        let d = getDua(b.dataset.y13Dua);
        if (d) showReader([d.id], state().date + "|explore", "Explore · " + d.title);
    }
});
document.addEventListener(
    "click",
    (e) => {
        let b = e.target.closest('[data-nav="Explore"]');
        if (b) y13Filter = "All";
    },
    true,
);
const y13Render = render;
render = function () {
    y13Render();
    document.documentElement.classList.remove("v12-snap");
    document.body.classList.remove("v12-nav-hidden");
};
const y13Clock = refreshClock;
refreshClock = function (s) {
    y13Clock(s);
    let n = $("#y13Next");
    if (n)
        n.textContent =
            s.upcoming +
            " at " +
            fmt(s.upcomingMin) +
            " · " +
            duration(s.upcomingMin - s.min) +
            " remaining";
};
settings = v12Settings;

/* V13.1: prioritize the available collection, retain distinct occasion conditions. */
let y14View = "home";
// Keep one shared state model across desktop and mobile. Layout changes never reset counts.
// The key triggers the entrance animation only when the period or priority changes.
let lastOrbitKey = "";
function y14Home(s) {
    focusStage = null;
    displayedGuide = null;
    visibleTasks = [];
    sectionScope = "Today|" + s.stage;
    // Derive presentation from the existing religious collections; do not duplicate timing rules.
    const plans = (y13HomePlans = y13Plans(s));
    const priority = priorityFor(
        plans.find((p) => p.id === "post"),
        plans.find((p) => p.id === "morning" || p.id === "evening"),
        (p) => y13Stats(p).left,
        !!s.current,
    );
    const key = [s.stage, priority, !!previewTime].join("|"),
        animate = key !== lastOrbitKey && motionAllowed();
    lastOrbitKey = key;
    return renderWorshipHome({
        s,
        plans,
        stats: y13Stats,
        record: y13Record,
        escape: escapeHtml,
        periodLabel,
        fmt,
        clock,
        duration,
        preview: !!previewTime,
        animate,
    });
}
function y14Extras(s) {
    focusStage = null;
    displayedGuide = null;
    sectionScope = "Today|" + s.stage;
    const plans = (y13HomePlans = y13Plans(s));
    const occasions = plans.filter((p) => ["wake", "witr", "bedtime"].includes(p.id));
    const tasks = s.t.valid ? periodTasks(s.stage, s) : [];
    const contextual = tasks.filter(
        (t) =>
            t.id === "night-prayer" ||
            t.id === "witr" ||
            t.id === "night-extra" ||
            t.id === "duha" ||
            t.id === "duha-extra" ||
            t.id === "lastbaqarah" ||
            t.id === "juwayriyah-extra" ||
            t.id === "asr-extra" ||
            t.id === "dhuhr-extra" ||
            t.id === "maghrib-extra" ||
            t.id.endsWith("-before") ||
            t.id.endsWith("-after") ||
            t.id.endsWith("-adhan") ||
            t.id.endsWith("-wudu"),
    );
    if (
        s.t.valid &&
        ["Night worship", "Tahajjud"].includes(s.stage) &&
        !contextual.some((t) => t.id === "lastbaqarah")
    ) {
        const night = periodTasks("Bedtime", s).find((t) => t.id === "lastbaqarah");
        if (night) contextual.push(night);
    }
    if (s.t.valid && s.friday)
        contextual.push(
            ...fridayTasks(s).filter(
                (t) => t.id !== "friday-ghusl" || (s.weekday === "Friday" && s.min < s.t.Dhuhr),
            ),
        );
    const general = tasks.filter((t) =>
        ["general-extra", "dua-extra", "daily-dhikr", "quran-extra"].includes(t.id),
    );
    visibleTasks = [...contextual, ...general];
    function action(t) {
        return (
            '<article class="y14-action"><span class="tag">' +
            escapeHtml(t.kind) +
            "</span><h3>" +
            escapeHtml(t.title) +
            "</h3><p>" +
            escapeHtml(t.desc) +
            "</p>" +
            (t.ref ? '<div class="small">' + source(...t.ref) + "</div>" : "") +
            '<button class="y13-btn secondary" data-task="' +
            escapeHtml(t.id) +
            '">' +
            (t.items.length ? "Read & recite" : "Read guidance") +
            " ›</button></article>"
        );
    }
    return (
        '<div class="y14-more"><button class="y14-back" data-y14-home="1">‹ Back to worship choices</button><div><div class="eyebrow">' +
        escapeHtml(s.t.valid ? periodLabel(s.stage, s) : "General worship") +
        '</div><h1>Additional Sunnah & duas</h1><p class="small">Choose only the practices that apply to your situation. These are separate from the post-Salah and morning/evening collections.</p></div><h2>For this part of your day</h2>' +
        (contextual.length || occasions.length
            ? contextual.map(action).join("") + occasions.map((p) => y13Choice(p)).join("")
            : '<p class="small">No additional time-specific collection is assigned here. You can still remember Allah and make personal dua.</p>') +
        '<h2>General remembrance · anytime</h2><p class="small">Not prescribed specifically for this hour.</p>' +
        general.map(action).join("") +
        '<button class="y13-btn secondary" data-y13-explore="All">Explore more duas & Sunnah ›</button><p class="y13-foot">Source-linked guidance; scholarly review pending. Do not delay obligatory Salah for optional practices.</p></div>'
    );
}
dashboard = function (s) {
    return y14View === "more" ? y14Extras(s) : y14Home(s);
};
document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-y14-more],[data-y14-home]");
    if (!b) return;
    y14View = b.hasAttribute("data-y14-more") ? "more" : "home";
    render();
    window.scrollTo(0, 0);
    $("#app h1")?.setAttribute("tabindex", "-1");
    $("#app h1")?.focus({ preventScroll: true });
});
document.addEventListener(
    "click",
    (e) => {
        if (e.target.closest("[data-nav],[data-y13-explore]")) y14View = "home";
    },
    true,
);

// V13.4 — guided tasbih: a larger bead surface and explicit progression.
// The counter remains manually controlled; swiping the reading area cannot skip a required count.
// The single reader counter uses explicit taps and the existing count guards.
const v17OriginalBeads = grCounterHTML;
grCounterHTML = function (d, n) {
    return prefs.readerCounter === "slide" ? v17OriginalBeads(d, n) : tapCounter(d.n, n);
};
// Wrap the existing drag binding. Only a genuine short tap adds a count;
// a drag is handled by the original listener, avoiding a double increment.
const v134Bind = grBindBeads;
grBindBeads = function () {
    v134Bind();
    const z = $("#grBeadZone");
    if (!z) return;
    let tap = null;
    z.addEventListener("pointerdown", (e) => {
        if (e.isPrimary && e.button === 0) tap = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    z.addEventListener("pointerup", (e) => {
        const t = tap;
        tap = null;
        if (t && t.id === e.pointerId && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 8)
            grUpdateCount(1);
    });
    z.addEventListener("pointercancel", () => (tap = null));
    z.addEventListener("keydown", (e) => {
        if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            grUpdateCount(e.key === "ArrowUp" ? -1 : 1);
            $("#grBeadZone")?.focus({ preventScroll: true });
        }
    });
};
function v134CanAdvance() {
    const d = grCurrent();
    return !y13Active || !d?.n || grCount() >= d.n;
}
const v134Progress = y13ReaderProgress;
y13ReaderProgress = function () {
    v134Progress();
    if (!y13Active || !readerState) return;
    const btn = $("#grNext");
    if (btn) {
        btn.disabled = !v134CanAdvance();
        btn.textContent = btn.disabled
            ? "Complete the count first"
            : readerState.index === readerState.items.length - 1
              ? "Finish collection"
              : "Next recitation ›";
    }
    const hint = $(".gr-hint");
    if (hint && grCurrent()?.n)
        hint.textContent = v134CanAdvance()
            ? "Count reached"
            : grCurrent().n - grCount() + " remaining · " +
                (prefs.readerCounter === "slide" ? "Tap / slide down · slide up to undo" : "Tap to count");
};
const v134Move = grMove;
grMove = function (dir) {
    if (dir > 0 && !v134CanAdvance()) return;
    return v134Move(dir);
};
const v134Finish = grFinish;
grFinish = function () {
    if (!v134CanAdvance()) return;
    return v134Finish();
};
// The guided counter always uses beads; preserve the selected library counter preference.

// V13.5: independent catalog and relevant discovery views. Existing reader and worship state remain shared.
let v135Catalog = "",
    v135LibraryQuery = "",
    v135ExploreQuery = "",
    v135Observer = null,
    v137Seed = (Math.random() * 4294967296) >>> 0,
    v138Items = [];
function v135LibraryBody() {
    return libraryBody({
        db,
        selected: v135Catalog,
        query: v135LibraryQuery,
        escape: escapeHtml,
        normalize,
        refs,
    });
}
library = function () {
    return (
        '<div class="catalog-page">' +
        heading("Duas", "Browse remembrance by occasion and category.") +
        '<input class="search" type="search" id="v135LibrarySearch" aria-label="Search duas" placeholder="Search duas, Arabic, occasion or reference…" value="' +
        escapeHtml(v135LibraryQuery) +
        '"><div id="v135LibraryResults">' +
        v135LibraryBody() +
        "</div></div>"
    );
};
function v135ExploreBody() {
    const s = state(),
        plans = y13Plans(s),
        actions = y13Actions(s);
    // Include before-bed actions only when applicable; do not equate night time with going to sleep.
    if (s.t.valid && ["Isha", "Night worship", "Tahajjud"].includes(s.stage)) {
        const extras = periodTasks("Bedtime", s).filter((t) =>
            ["sleep", "lastbaqarah", "ayatkursi", "threequls", "sleep-final"].includes(t.id),
        );
        for (const t of extras)
            if (!actions.some((a) => a.id === t.id))
                actions.push({
                    ...t,
                    desc: t.id === "lastbaqarah" ? t.desc : "When preparing to sleep: " + t.desc,
                });
    }
    visibleTasks = actions;
    v138Items = exploreItems({
        db,
        plans,
        actions,
        stage: s.stage,
        query: v135ExploreQuery,
        normalize,
        refs,
        topicMap,
        seed: v137Seed,
    });
    return exploreBody({ items: v138Items, escape: escapeHtml, refs });
}
explore = function () {
    const s = state();
    return (
        '<div class="y13-explore discovery-page">' +
        heading(
            "Explore",
            "Remembrance, Sunnah and authentic teachings for " +
                escapeHtml(s.t.valid ? periodLabel(s.stage, s) : "your day") +
                ".",
        ) +
        '<input class="search" type="search" id="v135ExploreSearch" aria-label="Search Explore" placeholder="Search duas, Sunnah or hadith…" value="' +
        escapeHtml(v135ExploreQuery) +
        '"><div class="reel-toolbar"><span>Tap a tile to read & swipe</span><button type="button" class="secondary" data-v137-refresh>Refresh feed ↻</button></div><div id="v135ExploreResults">' +
        v135ExploreBody() +
        '</div><p class="y13-foot">Hadith cards are summaries of cited narrations. Arabic is loaded from the public Hadith API on request. General learning is not a prescription for a particular hour. Source-linked content; qualified review pending.</p></div>'
    );
};
function v135MountDiscovery() {
    v135Observer?.disconnect();
    if (!motionAllowed() || !("IntersectionObserver" in window)) return;
    // Reveal only after an item enters the viewport; no hidden content if JS or motion is disabled.
    v135Observer = new IntersectionObserver(
        (entries) =>
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add("discovery-enter");
                    v135Observer.unobserve(e.target);
                }
            }),
        { threshold: 0.1 },
    );
    document.querySelectorAll(".discovery-tile").forEach((el) => v135Observer.observe(el));
}
const v135Render = render;
render = function () {
    v135Render();
    v135MountDiscovery();
};
document.addEventListener("input", (e) => {
    if (e.target.id === "v135ExploreSearch") {
        v135ExploreQuery = e.target.value;
        $("#v135ExploreResults").innerHTML = v135ExploreBody();
        v135MountDiscovery();
    }
    if (e.target.id === "v135LibrarySearch") {
        v135LibraryQuery = e.target.value;
        v135Catalog = "";
        $("#v135LibraryResults").innerHTML = v135LibraryBody();
    }
});
document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-v135-category],[data-v135-dua],[data-v135-hadith]");
    if (!b) return;
    if (b.hasAttribute("data-v135-category")) {
        v135Catalog = b.dataset.v135Category;
        v135LibraryQuery = "";
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (b.dataset.v135Dua) {
        const d = getDua(b.dataset.v135Dua);
        if (d) showReader([d.id], state().date + "|explore", "Explore · " + d.title);
        return;
    }
    if (b.dataset.v135Hadith) {
        const n = Number(b.dataset.v135Hadith),
            box = b.parentElement.querySelector("[data-hadith-text]");
        if (!box) return;
        if (!box.hidden && box.dataset.loaded === "1") {
            box.hidden = true;
            b.textContent = "Read Arabic hadith ›";
            return;
        }
        if (box.dataset.loaded === "1") {
            box.hidden = false;
            b.textContent = "Hide Arabic hadith";
            return;
        }
        box.hidden = false;
        box.textContent = "Loading Arabic narration…";
        b.disabled = true;
        fetchArabicHadith(n)
            .then((text) => {
                box.textContent = text;
                box.lang = "ar";
                box.dir = "rtl";
                box.dataset.loaded = "1";
                b.textContent = "Hide Arabic hadith";
            })
            .catch(() => {
                box.textContent =
                    "Arabic text is unavailable right now. Use the full narration link above.";
            })
            .finally(() => {
                b.disabled = false;
            });
    }
});
document.addEventListener(
    "click",
    (e) => {
        const b = e.target.closest("[data-nav]");
        if (b?.dataset.nav === "Duas") {
            v135Catalog = "";
            v135LibraryQuery = "";
        }
        if (b?.dataset.nav === "Explore") {
            v135ExploreQuery = "";
            v137Seed = (Math.random() * 4294967296) >>> 0;
        }
    },
    true,
);

// Retain expanded sections across form saves; no change to the underlying preferences.
let settingsExpanded = new Set(["prayer"]);
settings = function (s) {
    const existing = [...document.querySelectorAll(".settings-group")];
    if (existing.length)
        settingsExpanded = new Set(
            existing.filter((el) => el.open).map((el) => el.dataset.settingsGroup),
        );
    return renderSettings({
        prefs,
        cities,
        date: s.date,
        escape: escapeHtml,
        entryCount: db.length,
        reportCount: store.get("yas-reports", []).length,
        expanded: settingsExpanded,
        locationLabel: locationLabel(),
        locationMessage,
    });
};
// The mosque save rebuilds the view. Reopen its advanced panel so its status is visible.
document.addEventListener("submit", (e) => {
    if (e.target.id === "manual") {
        const msg = $("#manualMsg");
        if (msg) msg.closest("details").open = true;
    }
});
document.addEventListener(
    "invalid",
    (e) => {
        if (e.target.closest(".settings-page")) {
            let node = e.target.parentElement;
            while (node) {
                if (node.tagName === "DETAILS") node.open = true;
                node = node.parentElement;
            }
        }
    },
    true,
);
// Register additional optional duas once; no modification of Home's ordered collections.
extendRecitations(db, dua);
refs.adab = "Al-Adab Al-Mufrad";
refs.reference = "Reference collection";
db.push(...buildDailyRecitations(db));
document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-v137-refresh]")) return;
    v137Seed = (Math.random() * 4294967296) >>> 0;
    const result = $("#v135ExploreResults");
    if (result) {
        result.innerHTML = v135ExploreBody();
        v135MountDiscovery();
        result.scrollIntoView({ block: "start", behavior: "auto" });
    }
});
// Explore viewer is independent of the worship Reader. Snapshot the grid order
// at opening; scrolling never reshuffles, counts, or completes a recitation.
let v138Index = 0,
    v138Snapshot = [],
    v138Trigger = null,
    v138Frame = 0,
    v138Restore = -1;
const v138Dialog = () => $("#exploreViewer");
const v138Scroll = () => $("#exploreViewerScroll");
function v138Update() {
    $("#exploreViewerIndex").textContent = v138Index + 1 + " / " + v138Snapshot.length;
    $("#explorePrev").disabled = v138Index === 0;
    $("#exploreNext").disabled = v138Index === v138Snapshot.length - 1;
}
function v138Jump(index, animate = false) {
    const sc = v138Scroll(),
        item = v138Snapshot[index];
    if (!sc || !item) return;
    v138Index = index;
    sc.innerHTML = exploreDetail({
        item,
        index,
        total: v138Snapshot.length,
        escape: escapeHtml,
        source,
        learningHTML,
        getDua,
        prefs,
        proofHTML,
    });
    sc.scrollTop = 0;
    v138Update();
    if (animate && motionAllowed()) sc.firstElementChild?.classList.add("explore-item-enter");
}
function v138Open(index, trigger = null, items = v138Items) {
    const dialog = v138Dialog(),
        sc = v138Scroll();
    if (!dialog || !sc || !items[index]) return;
    v138Snapshot = [...items];
    v138Trigger = trigger || v138Trigger;
    v139ResetGesture();
    document.body.classList.add("explore-viewing");
    if (!dialog.open) dialog.showModal();
    v138Jump(index);
    $("#exploreClose").focus({ preventScroll: true });
}
function v138Close() {
    const dialog = v138Dialog();
    if (dialog?.open) dialog.close();
    document.body.classList.remove("explore-viewing");
}
// One gesture advances one card. Long content scrolls normally first.
// A wheel burst that starts inside a long card cannot advance at its end.
let v139At = -Infinity,
    v139Mode = "",
    v139Amount = 0,
    v139Dir = 0,
    v139Touch = null;
function v139ResetGesture() {
    v139At = -Infinity;
    v139Mode = "";
    v139Amount = 0;
    v139Touch = null;
}
function v139Boundary(sc, dir) {
    return dir > 0 ? sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 3 : sc.scrollTop <= 3;
}
function v139Step(dir) {
    const next = v138Index + dir;
    if (next >= 0 && next < v138Snapshot.length) v138Jump(next, true);
}
const v139Surface = v138Scroll();
v139Surface?.addEventListener(
    "wheel",
    (e) => {
        if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
        const dir = Math.sign(e.deltaY),
            now = performance.now();
        if (now - v139At > 240) {
            v139Mode = v139Boundary(v139Surface, dir) ? "advance" : "read";
            v139Amount = 0;
            v139Dir = dir;
        }
        v139At = now;
        if (v139Mode === "read") return;
        e.preventDefault();
        if (v139Mode === "used" || dir !== v139Dir) return;
        v139Amount +=
            Math.abs(e.deltaY) *
            (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? v139Surface.clientHeight : 1);
        if (v139Amount >= 28) {
            v139Mode = "used";
            v139Step(dir);
        }
    },
    { passive: false },
);
v139Surface?.addEventListener(
    "touchstart",
    (e) => {
        if (e.touches.length !== 1 || e.target.closest("button,a,summary,input,select")) {
            v139Touch = null;
            return;
        }
        const t = e.touches[0];
        v139Touch = {
            x: t.clientX,
            y: t.clientY,
            top: v139Boundary(v139Surface, -1),
            bottom: v139Boundary(v139Surface, 1),
        };
    },
    { passive: true },
);
v139Surface?.addEventListener("touchcancel", () => (v139Touch = null), { passive: true });
v139Surface?.addEventListener(
    "touchend",
    (e) => {
        const t = v139Touch;
        v139Touch = null;
        if (!t) return;
        const p = e.changedTouches[0],
            dy = p.clientY - t.y,
            dx = p.clientX - t.x;
        if (Math.abs(dy) < 45 || Math.abs(dy) < Math.abs(dx) * 1.3) return;
        if (dy < 0 && t.bottom) v139Step(1);
        else if (dy > 0 && t.top) v139Step(-1);
    },
    { passive: true },
);
v138Dialog()?.addEventListener("close", () => {
    // Do not clear the underlying grid, its seed, search, or scroll position.
    if (!v138Dialog().open) document.body.classList.remove("explore-viewing");
    if (v138Restore < 0 && $("#reader").hidden) v138Trigger?.focus({ preventScroll: true });
});
v138Dialog()?.addEventListener("keydown", (e) => {
    if (e.target.closest("button,a,summary,input")) return;
    if (e.key === "ArrowDown" && (e.altKey || v139Boundary(v138Scroll(), 1))) {
        e.preventDefault();
        v138Jump(Math.min(v138Snapshot.length - 1, v138Index + 1), true);
    }
    if (e.key === "ArrowUp" && (e.altKey || v139Boundary(v138Scroll(), -1))) {
        e.preventDefault();
        v138Jump(Math.max(0, v138Index - 1), true);
    }
});
document.addEventListener("click", (e) => {
    const b = e.target.closest(
        "[data-explore-index],[data-explore-reader],#exploreClose,#explorePrev,#exploreNext",
    );
    if (!b) return;
    if (b.hasAttribute("data-explore-index")) {
        v138Restore = -1;
        v138Open(Number(b.dataset.exploreIndex), b);
        return;
    }
    if (b.id === "exploreClose") {
        v138Restore = -1;
        v138Close();
        return;
    }
    if (b.id === "explorePrev" || b.id === "exploreNext") {
        v138Jump(v138Index + (b.id === "explorePrev" ? -1 : 1), true);
        return;
    }
    if (b.hasAttribute("data-explore-reader")) {
        const i = Number(b.dataset.exploreReader),
            x = v138Snapshot[i];
        if (!x) return;
        v138Restore = i;
        v138Close();
        if (x.type === "dua")
            showReader([x.d.id], state().date + "|explore", "Explore · " + x.d.title);
        else if (x.type === "action") openTask(x.t);
    }
});
const v138CloseReader = closeReader;
closeReader = function () {
    const restore = v138Restore;
    v138Restore = -1;
    v138CloseReader();
    if (restore >= 0 && page === "Explore") v138Open(restore, v138Trigger, v138Snapshot);
};

// Stable main-page routes and browser history. Existing internal route keys
// and prayer state remain unchanged. Reading overlays retain their own Back.
const navRoutes = {
    Today: "home",
    Explore: "explore",
    Duas: "duas",
    Saved: "saved",
    Settings: "settings",
    Salah: "prayer-guide",
    Calendar: "calendar",
};
const navPages = Object.fromEntries(Object.entries(navRoutes).map(([k, v]) => [v, k]));
const routePage = () => safeRoute(navPages, location.hash, "Today");
let navCurrent = null,
    navRestoring = false,
    navScroll = {};
page = routePage();
const v139Render = render;
render = function () {
    const previous = navCurrent,
        changed = previous !== page;
    if (changed && previous) navScroll[previous] = window.scrollY;
    v139Render();
    if (changed) {
        const hash = "#" + (navRoutes[page] || "home");
        if (location.hash !== hash) {
            if (previous && !navRestoring && !history.state?.yasNested)
                history.pushState(null, "", hash);
            else history.replaceState(null, "", hash);
        }
        navCurrent = page;
        const active = $('#nav button[aria-current="page"]');
        if (active && motionAllowed()) active.classList.add("nav-arrive");
    }
    const label = $("#routeLabel");
    if (label)
        label.textContent = page === "Today" ? "Home" : page === "Salah" ? "Prayer guide" : page;
    const back = $("#routeBack");
    if (back) back.hidden = !["Salah", "Calendar"].includes(page);
};
window.addEventListener("popstate", () => {
    if (handleNestedPop()) return;
    journeyClose();
    v138Restore = -1;
    if (v138Dialog()?.open) v138Close();
    if (!$("#reader").hidden) closeReader();
    navRestoring = true;
    page = routePage();
    focusStage = null;
    render();
    navRestoring = false;
    window.scrollTo(0, navScroll[page] || 0);
});
$("#routeBack")?.addEventListener("click", () => {
    page = "Today";
    focusStage = null;
    render();
    window.scrollTo(0, 0);
});
// Integrate pure scheduling with existing private session/preview stores.
let journeyAnimationKey = "",
    journeySelected = null;
const journeyMark = (key) => {
    const r = y13Record({ key });
    return { done: r.done.includes("prayed"), skipped: r.skipped === true };
};
const journeyItems = (s) => buildJourney(s, y13Plans(s), y13Stats, journeyMark);
function journeyFind(id) {
    return journeyItems(state()).find((x) => x.id === id);
}
function journeySet(item, skip = false) {
    const r = y13Record({ key: item.key });
    if (skip) {
        if (!item.optional) return;
        r.skipped = true;
    } else {
        r.done = ["prayed"];
        r.skipped = false;
        r.started = true;
    }
    y13Save();
}
function journeyClose() {
    const dlg = $("#journeyGuide");
    if (dlg?.open) dlg.close();
    journeySelected = null;
}
function journeyOpen(item) {
    if (!item?.guide) return;
    journeySelected = item;
    $("#journeyGuideBody").innerHTML = prayerGuideHTML(item, {
        escape: escapeHtml,
        source,
        proofHTML,
        prefs,
    });
    const dlg = $("#journeyGuide");
    if (!dlg.open) dlg.showModal();
    $("#journeyGuideBody").scrollTop = 0;
    $("#journeyGuideClose").focus({ preventScroll: true });
}
// V17 Home: the user's exact daily sequence; no beginner lesson or unrelated suggestions.
const commonSunnahDuas = ["v17-ruku", "v17-sujud", "v17-before-salam"];
function v17Plans(s) {
    const postIds = prefs.tasbihVariant === "34"
        ? [...post.slice(0, 4), "subhan34set", "hamd34set", "takbir34set", ...post.slice(8)]
        : [...post];
    const ids = {
        tahajjud: ["nightAwake", "v17-tahajjud-opening", "v17-before-salam"],
        "fajr-sunnah": ["v17-fajr-kafirun", "v17-fajr-ikhlas", "v17-before-salam"],
        fajr: [...postIds, "fajrProvision"],
        morning: referenceMorning,
        duha: ["v17-duha-forgiveness"],
        "dhuhr-before": commonSunnahDuas,
        dhuhr: postIds,
        "dhuhr-after": commonSunnahDuas,
        asr: postIds,
        evening: referenceEvening,
        maghrib: postIds,
        "maghrib-after": commonSunnahDuas,
        isha: postIds,
        "isha-after": commonSunnahDuas,
        witr: ["v17-witr-qunut", "afterWitr"],
    };
    return dailyWindows(s).map((w) => {
        const recitations = ids[w.id];
        return {
            ...w,
            ids: recitations,
            key: w.date + "|v17|" + w.id + "|" + recitations.join(","),
            kind: "Dhikr & dua",
            desc: w.label,
            conditional: false,
        };
    });
}
function v18WindowLabel(id, t) {
    if (!t?.valid) return "";
    const range = (start, end) => fmt(start) + " – " + fmt(end);
    if (["tahajjud", "isha", "isha-after", "witr"].includes(id)) return "Isha → Fajr";
    if (["fajr-sunnah", "fajr"].includes(id)) return range(t.Fajr, t.Sunrise);
    if (id === "morning") return range(t.Fajr, t.Dhuhr);
    if (id === "duha") return range(t.Sunrise + 20, t.Dhuhr - 10);
    if (["dhuhr-before", "dhuhr", "dhuhr-after"].includes(id)) return range(t.Dhuhr, t.Asr);
    if (id === "asr") return range(t.Asr, t.Maghrib);
    if (id === "evening") return range(t.Asr, t.Isha);
    if (["maghrib", "maghrib-after"].includes(id)) return range(t.Maghrib, t.Isha);
    return "";
}
let v18GuidePlan = null;
function v18OpenPlan(plan) {
    const guide = sunnahGuides[plan.id];
    if (!guide) return startRecitationPlan(plan);
    const dialog = $("#v18SunnahGuide");
    v18GuidePlan = plan;
    $("#v18SunnahTitle").textContent = plan.title;
    $("#v18SunnahBody").innerHTML =
        '<div class="v18-rakats">' + escapeHtml(guide.rakats) + '</div>' +
        '<p>' + escapeHtml(guide.when) + '</p>' +
        (plan.readOnly ? '<p class="small">Reading preview · no daily progress recorded.</p>' : '') +
        guide.practice.map(p => '<p>' + escapeHtml(p) + '</p>').join("") +
        '<div class="v18-source-links">' + guide.links.map(link =>
            '<a target="_blank" rel="noopener noreferrer" href="' + escapeHtml(httpsLink(link.url)) + '">' + escapeHtml(link.label) + '</a>'
        ).join("") + '</div>';
    dialog.showModal();
}
let v17CircleAlternate = 0;
let v17CirclePeriod = "";
dashboard = function (s) {
    focusStage = null;
    displayedGuide = null;
    visibleTasks = [];
    sectionScope = "Today|" + s.stage;
    const testerButton = '<button type="button" class="v17-test-launch" data-v17-time-test>' +
        (previewTime ? "Adjust test time" : "Open time tester") + '</button>';
    if (!s.t.valid) {
        return '<section class="home-timetable location-setup v16-setup">' + testerButton +
            '<h2>Set your prayer location</h2><button type="button" class="primary" data-use-location>Use my current location</button>' +
            '<p class="small" data-location-status role="status">' + escapeHtml(locationMessage) + '</p>' +
            '<details class="journey-fold"><summary>Choose a city instead</summary><label for="v16City">City</label>' +
            '<select id="v16City"><option value="">Select a city</option>' +
            cityOptions.map(([city, label]) => '<option value="' + escapeHtml(city) + '">' + escapeHtml(label) + '</option>').join("") +
            '</select><button type="button" class="primary" data-v16-city disabled>Use this city</button>' +
            '<button type="button" class="secondary" data-nav="Settings">Other location options</button></details></section>';
    }
    const period = s.date + "|" + s.stage + "|" + !!previewTime;
    if (period !== v17CirclePeriod) {
        v17CirclePeriod = period;
        v17CircleAlternate = 0;
    }
    const plans = v17Plans(s).map((p) => {
        const stats = y13Stats(p);
        return { ...p, stats, complete: stats.left === 0 };
    });
    const { main, rest, priority, alternatives } = priorityCircles(s, plans, v17CircleAlternate);
    const circle = (p, mainSlot = -1, tomorrow = false) => {
        const featured = !tomorrow && mainSlot >= 0;
        const enabled = true;
        const first = featured && mainSlot === 0;
        const pulse = featured && p.active && p.id === priority && prefs.priorityPulse !== false;
        const progress = Math.round(100 * p.stats.finished / Math.max(1, p.stats.total));
        const status = tomorrow ? "Next in queue" : p.complete ? "Complete" : !p.active ? "Outside window" :
            !featured ? "Next in queue" : p.stats.finished + " / " + p.stats.total;
        const time = v18WindowLabel(p.id, tomorrow ? s.next : s.t);
        const name = p.title + (p.id === "dhuhr-before" ? " (before)" : p.id === "dhuhr-after" ? " (after)" : "");
        return '<button type="button" class="v17-orb ' +
            (first ? "v17-orb-primary " : featured ? "v17-orb-secondary " : "v17-orb-mini ") +
            (featured && p.active ? "is-available " : "is-queued ") + (p.complete ? "is-complete " : "") +
            (pulse ? "v17-pulse " : "") + (!tomorrow && p.id === priority ? "is-priority" : "") +
            (tomorrow ? '" data-v17-tomorrow="' : '" data-v17-collection="') + escapeHtml(p.id) + '" aria-label="' +
            escapeHtml(name + " · " + status + (!tomorrow && p.id === priority ? " · Recommended now" : "")) +
            '"' + (enabled ? "" : " disabled") + '>' +
            '<svg class="v17-orb-ring" viewBox="0 0 100 100" aria-hidden="true">' +
            '<circle class="v17-orb-track" cx="50" cy="50" r="47"/>' +
            '<circle class="v17-orb-progress" cx="50" cy="50" r="47" pathLength="100" stroke-dasharray="' +
            progress + ' 100"/></svg><span class="v17-orb-copy">' +
            (!tomorrow && p.id === priority ? '<span class="v17-now">Recommended now</span>' : "") +
            '<strong>' + escapeHtml(p.title) + '</strong>' +
            '<small>' + escapeHtml(p.id === "dhuhr-before" ? "Before Dhuhr · " + status : p.id === "dhuhr-after" ? "After Dhuhr · " + status : status) +
            '</small>' + (time ? '<small class="v18-window">' + escapeHtml(time) + '</small>' : "") + '</span></button>';
    };
    const nextDate = addDay(s.date, 1);
    // Tomorrow is a read-only plan; do not create or copy progress records.
    const nextWeekday = new Date(nextDate + "T12:00:00Z").getUTCDay();
    const tomorrow = plans.map((p) => ({
        ...p,
        date: nextDate,
        title: p.id === "dhuhr" ? (nextWeekday === 5 ? "After Jumuʿah / Dhuhr Dhikr" : "After Dhuhr Dhikr") : p.title,
        active: false,
        complete: false,
        stats: { finished: 0, left: p.ids.length, total: p.ids.length },
    }));
    const tomorrowLabel = new Date(nextDate + "T12:00:00Z").toLocaleDateString("en-GB", {
        weekday: "long", day: "numeric", month: "long", timeZone: "UTC",
    });
    return '<div class="v17-home">' + testerButton + '<section class="v16-current v17-current" aria-label="Current worship period">' +
        '<div><span class="v16-overline">' + (previewTime ? "Test preview" : "Daily remembrance") +
        '</span><h2>' + escapeHtml(periodLabel(s.stage, s)) + '</h2><p>' + escapeHtml(locationLabel()) +
        '</p></div><div class="v16-current-clock"><b id="clock">' + clock(s.min) + '</b></div></section>' +
        '<h3 class="v17-priority-heading">Priority now</h3><section class="v17-orbit" aria-label="Current recitation collections">' +
        '<div class="v17-orbit-main">' + (main[0] ? circle(main[0], 0) : "") + '</div>' +
        '<div class="v17-orbit-companions">' + main.slice(1).map((p, i) => circle(p, i + 1)).join("") +
        '</div>' + (alternatives ? '<button class="v17-alternate" type="button" data-v17-alternate>Next available circle</button>' : "") +
        '</section><section class="v17-rest" aria-label="Remaining daily recitation collections">' +
        '<h3>Today · remaining schedule</h3><ol class="v17-mini-grid">' +
        rest.map((p) => '<li>' + circle(p) + '</li>').join("") +
        '</ol></section><section class="v17-rest v17-tomorrow" aria-label="Tomorrow’s schedule">' +
        '<h3>Tomorrow <small>' + escapeHtml(tomorrowLabel) + '</small></h3><ol class="v17-mini-grid">' +
        tomorrow.map((p) => '<li>' + circle(p, -1, true) + '</li>').join("") +
        '</ol></section></div>';
};
document.addEventListener("click", (e) => {
    if (e.target.closest("[data-v17-time-test]")) {
        v17TesterEnabled = true;
        labOpen = true;
        const st = state();
        if (!previewTime && st.t.valid) labStart(st.date, st.min);
        render();
        $("#timeLabToggle").focus({ preventScroll: true });
        return;
    }
    if (e.target.closest("[data-v17-alternate]")) {
        v17CircleAlternate++;
        render();
        document.querySelector("[data-v17-alternate]")?.focus({ preventScroll: true });
        return;
    }
    if (e.target.closest("#v18SunnahClose")) {
        $("#v18SunnahGuide").close();
        v18GuidePlan = null;
        return;
    }
    if (e.target.closest("#v18SunnahRead")) {
        const plan = v18GuidePlan;
        $("#v18SunnahGuide").close();
        v18GuidePlan = null;
        if (plan) startRecitationPlan(plan);
        return;
    }
    const button = e.target.closest("[data-v17-collection],[data-v17-tomorrow]");
    if (!button || button.disabled) return;
    const tomorrow = button.hasAttribute("data-v17-tomorrow");
    const st = state();
    const plan = v17Plans(st).find((p) => p.id === (button.dataset.v17Collection || button.dataset.v17Tomorrow));
    if (!plan) return;
    if (tomorrow) {
        plan.readOnly = true;
        plan.title += " · Tomorrow preview";
        plan.key = addDay(st.date, 1) + "|v17|preview|" + plan.id;
    } else if (!plan.active) {
        plan.readOnly = true;
        plan.title += " · Outside window";
    }
    if (previewTime && labOpen) {
        labOpen = false;
        labUpdate();
    }
    v18OpenPlan(plan);
});
$("#journeyGuide")?.addEventListener("close", () => {
    journeySelected = null;
});
document.addEventListener("click", (e) => {
    const b = e.target.closest(
        "[data-journey-occasion],[data-journey-prayer],[data-journey-plan],[data-journey-done],[data-journey-skip],[data-journey-confirm],#journeyGuideClose",
    );
    if (!b) return;
    if (b.id === "journeyGuideClose") {
        journeyClose();
        return;
    }
    if (b.dataset.journeyOccasion) {
        const plan = y13Plans(state()).find(
            (p) => p.id === b.dataset.journeyOccasion && ["wake", "bedtime"].includes(p.id),
        );
        if (
            plan &&
            window.confirm(
                plan.id === "bedtime"
                    ? "Are you preparing to sleep now?"
                    : "Have you just woken from sleep?",
            )
        )
            y13Start(plan.id);
        return;
    }
    const id =
        b.dataset.journeyPrayer ||
        b.dataset.journeyPlan ||
        b.dataset.journeyDone ||
        b.dataset.journeySkip ||
        b.dataset.journeyConfirm;
    const item = journeyFind(id);
    // Never record a different prayer period from a stale dialog.
    if (!item || (b.dataset.journeyConfirm && journeySelected?.key !== item.key)) {
        journeyClose();
        render();
        showStatus("The prayer period changed. Choose the current step.");
        return;
    }
    if (b.dataset.journeyPrayer) {
        if (
            item.id.endsWith("-before") &&
            !item.done &&
            journeyItems(state()).find((x) => !x.optional)?.done
        ) {
            showStatus(
                "The obligatory prayer is already recorded. Review earlier Sunnah guidance in Prayer guide.",
            );
            return;
        }
        if (
            item.id.endsWith("-after") &&
            !item.done &&
            !journeyItems(state()).find((x) => !x.optional)?.done &&
            !window.confirm("Have you actually completed the applicable obligatory prayer?")
        )
            return;
        journeyOpen(item);
        return;
    }
    if (b.dataset.journeyPlan) {
        if (["post", "witr"].includes(item.plan.id) && !item.done) {
            const related = journeyItems(state()).find((x) =>
                item.plan.id === "post" ? !x.optional : x.guide === "witr",
            );
            if (!related?.done) {
                if (
                    !window.confirm(
                        item.plan.id === "post"
                            ? "Have you completed the applicable obligatory prayer?"
                            : "Have you completed Witr?",
                    )
                )
                    return;
                if (related) journeySet(related);
            }
        }
        if (item.plan.id === "bedtime" && !window.confirm("Are you preparing to sleep?")) return;
        if (item.plan.id === "wake" && !window.confirm("Have you just woken from sleep?")) return;
        y13Start(item.plan.id);
        return;
    }
    if (b.dataset.journeySkip) {
        journeySet(item, true);
        render();
        return;
    }
    if (b.dataset.journeyDone || b.dataset.journeyConfirm) {
        if (!item.done) journeySet(item);
        journeyClose();
        render();
        window.scrollTo(0, 0);
    }
});

// Context-aware navigation. A same-route history entry protects open readings
// from native browser Back gestures; only the topmost reading layer closes.
let nestedSyncQueued = false,
    nestedReturning = false;
function nestedKind() {
    if (!$("#reader").hidden) return "reader";
    if (v138Dialog()?.open) return "explore";
    if ($("#journeyGuide")?.open) return "guide";
    if (page === "Duas" && v135Catalog) return "category";
    if (page === "Duas" && v135LibraryQuery) return "search";
    if (page === "Today" && y14View === "more") return "more";
    return "";
}
function nestedBack() {
    switch (nestedKind()) {
        case "reader":
            closeReader();
            return true;
        case "explore":
            v138Restore = -1;
            v138Close();
            return true;
        case "guide":
            journeyClose();
            return true;
        case "category":
        case "search":
            v135Catalog = "";
            v135LibraryQuery = "";
            render();
            window.scrollTo(0, 0);
            return true;
        case "more":
            y14View = "home";
            focusStage = null;
            render();
            window.scrollTo(0, 0);
            return true;
    }
    return false;
}
function syncNested() {
    if (nestedSyncQueued) return;
    nestedSyncQueued = true;
    queueMicrotask(() => {
        nestedSyncQueued = false;
        if (nestedReturning || navRestoring) return;
        const nested = !!nestedKind(),
            marked = history.state?.yasNested === true;
        if (nested && !marked) history.pushState({ yasNested: true }, "", location.href);
        else if (!nested && marked) {
            nestedReturning = true;
            history.back();
        }
    });
}
function handleNestedPop() {
    if (nestedReturning) {
        nestedReturning = false;
        syncNested();
        return true;
    }
    if (routePage() === page && nestedKind()) {
        nestedBack();
        syncNested();
        return true;
    }
    return false;
}
// A reload of a nested URL starts at the root instead of creating a phantom layer.
if (history.state?.yasNested) history.replaceState(null, "", location.href);
const gestureRender = render;
render = function () {
    const oldPage = navCurrent;
    gestureRender();
    if (oldPage !== page) resetDock();
    syncNested();
};
const gestureShowReader = showReader;
showReader = function (...args) {
    gestureShowReader(...args);
    syncNested();
};
const gestureCloseReader = closeReader;
closeReader = function (...args) {
    gestureCloseReader(...args);
    syncNested();
};
const gestureExploreOpen = v138Open;
v138Open = function (...args) {
    gestureExploreOpen(...args);
    syncNested();
};
const gestureExploreClose = v138Close;
v138Close = function (...args) {
    gestureExploreClose(...args);
    syncNested();
};
const gestureGuideOpen = journeyOpen;
journeyOpen = function (...args) {
    gestureGuideOpen(...args);
    syncNested();
};
const gestureGuideClose = journeyClose;
journeyClose = function (...args) {
    gestureGuideClose(...args);
    syncNested();
};
v138Dialog()?.addEventListener("close", syncNested);
$("#journeyGuide")?.addEventListener("close", syncNested);
document.addEventListener("input", (e) => {
    if (e.target.id === "v135LibrarySearch") syncNested();
});
function swipeAction({ dx, dy, x, width, nested, settings, blocked }) {
    if (Math.abs(dx) < 65 || Math.abs(dx) < Math.abs(dy) * 1.6) return "";
    const edge = (x <= 34 && dx > 0) || (x >= width - 34 && dx < 0);
    if (nested) return edge ? "back" : "";
    if (settings && edge) return "settings-back";
    if (edge || blocked) return "";
    return dx < 0 ? "next-tab" : "prev-tab";
}
let gestureTouch = null;
document.addEventListener(
    "touchstart",
    (e) => {
        gestureTouch = null;
        if (e.touches.length !== 1) return;
        const t = e.touches[0],
            target = e.target;
        if (
            target.closest(
                "input,select,textarea,button,a,summary,[contenteditable],#grBeadZone,#timeLab,.guide-header,.period-picker,.chips",
            )
        )
            return;
        const setting = page === "Settings" ? target.closest("details[open]") : null;
        gestureTouch = {
            id: t.identifier,
            x: t.clientX,
            y: t.clientY,
            width: innerWidth,
            nested: !!nestedKind(),
            settings: setting,
            blocked: !!target.closest("dialog,#reader,.nav,[role=slider]"),
            page,
            handled: false,
        };
    },
    { capture: true, passive: true },
);
document.addEventListener(
    "touchmove",
    (e) => {
        const g = gestureTouch;
        if (!g || e.touches.length !== 1) {
            gestureTouch = null;
            return;
        }
        const t = e.touches[0];
        if (t.identifier !== g.id) return;
        const dx = t.clientX - g.x,
            dy = t.clientY - g.y;
        if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx)) {
            gestureTouch = null;
            return;
        }
        if (
            Math.abs(dx) > 12 &&
            Math.abs(dx) > Math.abs(dy) * 1.6 &&
            (((g.nested || g.settings) &&
                ((g.x <= 34 && dx > 0) || (g.x >= g.width - 34 && dx < 0))) ||
                (!g.nested && !g.blocked && g.x > 34 && g.x < g.width - 34))
        ) {
            if (e.cancelable) e.preventDefault();
        }
    },
    { capture: true, passive: false },
);
document.addEventListener(
    "touchcancel",
    () => {
        gestureTouch = null;
    },
    { capture: true, passive: true },
);
document.addEventListener(
    "touchend",
    (e) => {
        const g = gestureTouch;
        gestureTouch = null;
        if (!g || g.page !== page || g.nested !== !!nestedKind()) return;
        const t = [...e.changedTouches].find((x) => x.identifier === g.id);
        if (!t) return;
        const action = swipeAction({ ...g, dx: t.clientX - g.x, dy: t.clientY - g.y });
        if (action === "back") {
            if (nestedBack() && e.cancelable) e.preventDefault();
            return;
        }
        if (action === "settings-back") {
            if (g.settings?.open) {
                g.settings.open = false;
                g.settings.querySelector("summary")?.focus({ preventScroll: true });
                if (e.cancelable) e.preventDefault();
            }
            return;
        }
        const tabs = ["Today", "Explore", "Duas", "Saved", "Settings"],
            i = tabs.indexOf(page);
        if (i < 0 || !action) return;
        const next = tabs[i + (action === "next-tab" ? 1 : -1)];
        if (next) {
            $('#nav button[data-nav="' + next + '"]')?.click();
            if (e.cancelable) e.preventDefault();
        }
    },
    { capture: true, passive: false },
);
// Compact dock is a mobile-only reading aid; icons keep their accessible names.
let dockY = 0,
    dockTravel = 0,
    dockDirection = 0,
    dockFrame = 0;
function resetDock() {
    dockY = Math.max(0, window.scrollY);
    dockTravel = 0;
    dockDirection = 0;
    document.body.classList.remove("nav-compact");
}
function dockScroll() {
    const y = Math.max(0, window.scrollY),
        delta = y - dockY;
    dockY = y;
    if (
        !matchMedia("(max-width: 859px)").matches ||
        prefs.v12AutoNav === false ||
        !$("#reader").hidden ||
        v138Dialog()?.open ||
        $("#journeyGuide")?.open ||
        y < 80 ||
        $(".nav button:focus-visible")
    ) {
        resetDock();
        return;
    }
    if (!delta) return;
    const dir = Math.sign(delta);
    if (dir !== dockDirection) {
        dockDirection = dir;
        dockTravel = 0;
    }
    dockTravel += Math.abs(delta);
    if (dir > 0 && dockTravel >= 32) document.body.classList.add("nav-compact");
    if (dir < 0 && dockTravel >= 18) document.body.classList.remove("nav-compact");
}
window.addEventListener(
    "scroll",
    () => {
        if (!dockFrame)
            dockFrame = requestAnimationFrame(() => {
                dockFrame = 0;
                dockScroll();
            });
    },
    { passive: true },
);
window.addEventListener("resize", resetDock, { passive: true });
$("#nav")?.addEventListener("focusin", resetDock);
$("#nav")?.addEventListener("click", resetDock);
document.addEventListener("change", (e) => {
    if (e.target.id === "visualEffects" || e.target.id === "v12AutoNav") resetDock();
});

// Location is computed locally with permission. Never infer coordinates from a timezone alone.
let locationRequest = 0,
    locationMessage = "",
    lastLocationAttempt = 0,
    locationPending = false,
    locationPermission = null;
function locationLabel() {
    if (prefs.locationMode === "unset") return "Location not set";
    return (
        (prefs.locationMode === "auto"
            ? "Device location"
            : prefs.city === "Custom"
              ? "Custom location"
              : cityLabel(prefs.city)) +
        " · " +
        prefs.tz.replaceAll("_", " ") +
        " · " +
        ({
            UAE: "UAE estimate",
            Makkah: "Umm al-Qura estimate",
            Malaysia: "Malaysia estimate",
            MWL: "MWL",
        }[prefs.method] || prefs.method) +
        " · " +
        (Number(prefs.asr) === 2 ? "Hanafi Asr" : "Standard Asr")
    );
}
function updateLocationUI(message) {
    locationMessage = message;
    document.querySelectorAll("[data-location-status]").forEach((el) => (el.textContent = message));
    document.querySelectorAll("[data-use-location]").forEach((el) => {
        el.disabled = locationPending;
        el.setAttribute("aria-busy", String(locationPending));
    });
}
function useDeviceLocation(interactive = false) {
    if (locationPending && !interactive) return;
    if (previewTime) {
        if (!interactive) return;
        labReset();
    }
    const request = ++locationRequest;
    lastLocationAttempt = Date.now();
    if (!navigator.geolocation || !window.isSecureContext) {
        locationPending = false;
        updateLocationUI("Automatic location is unavailable here. Choose a city in Settings.");
        return;
    }
    locationPending = true;
    updateLocationUI(
        "Allow location access in your browser to calculate prayer times for where you are.",
    );
    const failed = (error) => {
        if (request !== locationRequest) return;
        locationPending = false;
        const reason =
            error?.code === 1
                ? "Location access was blocked. Enable it in your browser’s site permissions, then choose Use my location."
                : error?.code === 3
                  ? "Location detection timed out. Choose Use my location to retry."
                  : "Your device could not determine its location. Choose Use my location to retry.";
        updateLocationUI(
            reason +
                (prefs.locationMode === "auto"
                    ? " Showing your last saved location; verify it before relying on the timetable."
                    : " You can also choose a city manually in Settings."),
        );
    };
    try {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                if (request !== locationRequest) return;
                locationPending = false;
                if (previewTime) {
                    updateLocationUI("Location will refresh when you return to live mode.");
                    return;
                }
                const { latitude: lat, longitude: lon } = position.coords,
                    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
                if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
                    failed({ code: 2 });
                    return;
                }
                const same =
                    prefs.locationMode === "auto" &&
                    prefs.tz === tz &&
                    Math.abs(lat - prefs.lat) < 0.02 &&
                    Math.abs(lon - prefs.lon) < 0.02;
                if (!same) {
                    const retainMethod = prefs.locationMode === "auto" && prefs.tz === tz;
                    prefs = {
                        ...prefs,
                        city: "Custom",
                        lat,
                        lon,
                        tz,
                        locationMode: "auto",
                        method: retainMethod ? prefs.method : regionalMethod(tz),
                        manual: {},
                    };
                    save();
                }
                updateLocationUI(
                    "Device location detected. Check the timezone and calculation method against your mosque.",
                );
                if ($("#reader").hidden && !$("#journeyGuide")?.open && !v138Dialog()?.open)
                    render();
            },
            failed,
            { enableHighAccuracy: false, timeout: 20000, maximumAge: 0 },
        );
    } catch {
        failed({ code: 2 });
    }
}
// Request immediately on every normal load unless the user explicitly selected a manual location.
// Browsers may suppress repeated prompts; the visible retry button invokes the same API from a user gesture.
function startLocation() {
    if (prefs.locationMode !== "manual") useDeviceLocation();
    if (navigator.permissions?.query) {
        navigator.permissions
            .query({ name: "geolocation" })
            .then((permission) => {
                locationPermission = permission;
                const onChange = () => {
                    if (
                        permission.state === "granted" &&
                        prefs.locationMode !== "manual" &&
                        !locationPending &&
                        !previewTime
                    )
                        useDeviceLocation();
                };
                if (permission.addEventListener) permission.addEventListener("change", onChange);
                else permission.onchange = onChange;
            })
            .catch(() => {});
    }
}
document.addEventListener("click", (e) => {
    if (e.target.closest("[data-use-location]")) useDeviceLocation(true);
});
function refreshDeviceLocation() {
    if (
        document.querySelector("#settings:focus-within") ||
        document.querySelector("#manual:focus-within")
    )
        return;
    if (
        prefs.locationMode === "manual" ||
        locationPending ||
        previewTime ||
        document.visibilityState !== "visible" ||
        !$("#reader").hidden ||
        $("#journeyGuide")?.open ||
        v138Dialog()?.open
    )
        return;
    const tzChanged =
        prefs.locationMode === "auto" &&
        prefs.tz !== (Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    if (locationPermission?.state === "denied") return;
    if (
        (prefs.locationMode === "auto" || locationPermission?.state === "granted") &&
        (tzChanged || Date.now() - lastLocationAttempt > 300000)
    )
        useDeviceLocation();
}
window.addEventListener("focus", refreshDeviceLocation);
window.addEventListener("pageshow", refreshDeviceLocation);
document.addEventListener("visibilitychange", refreshDeviceLocation);

/* V16: presentation preferences never modify underlying worship content or counts. */
document.addEventListener("change", (e) => {
    const id = e.target.id;
    if (id !== "developerMode") return;
    prefs.developerMode = e.target.checked;
    save();
    labOpen = false;
    render();
    document.getElementById(id)?.focus({ preventScroll: true });
});
document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-v16-city],[data-v16-occasion],[data-v16-test]");
    if (!b) return;
    if (b.hasAttribute("data-v16-test")) {
        if (previewTime) labReset(false);
        prefs.developerMode = true;
        save();
        labOpen = true;
        page = "Today";
        y14View = "home";
        render();
        window.scrollTo(0, 0);
        return;
    }
    if (b.hasAttribute("data-v16-city")) {
        const city = document.getElementById("v16City")?.value;
        if (!city || !Object.hasOwn(cities, city)) return;
        if (previewTime) labReset(false);
        const [lat, lon, tz] = cities[city];
        locationRequest++;
        locationPending = false;
        const changed = lat !== prefs.lat || lon !== prefs.lon || tz !== prefs.tz;
        const next = {
            ...prefs,
            city,
            lat,
            lon,
            tz,
            method: changed ? regionalMethod(tz) : prefs.method,
            locationMode: "manual",
            manual: changed ? {} : prefs.manual,
        };
        if (!calc(dateParts(new Date(), tz).date, next).valid) {
            showStatus(
                "Prayer times need local verification. Open Settings to adjust the timetable.",
            );
            return;
        }
        prefs = next;
        locationMessage = "Location saved. Check prayer times against your local mosque.";
        save();
        render();
        return;
    }
    if (b.hasAttribute("data-v16-occasion")) {
        if (previewTime) labReset(false);
        page = "Duas";
        v135Catalog = b.dataset.v16Occasion;
        v135LibraryQuery = "";
        y14View = "home";
        focusStage = null;
        render();
        window.scrollTo(0, 0);
    }
});
document.addEventListener("change", (e) => {
    if (e.target.id === "v16City") {
        const b = document.querySelector("[data-v16-city]");
        if (b) b.disabled = !e.target.value;
    }
});

// Redraw when a prayer deadline approaches, even if the named period has not changed.
let lastJourneyUrgent = nearPrayerBoundary(state());
let lastRender = "",
    lastStage = state().stage,
    lastDate = state().date;
setInterval(() => {
    let s = state(),
        key = s.date + "|" + s.min;
    updateReminder(s);
    if (key !== lastRender && page === "Today" && $("#reader").hidden) {
        lastRender = key;
        let previousStage = lastStage;
        let urgent = nearPrayerBoundary(s),
            changed =
                previousStage !== s.stage || lastDate !== s.date || urgent !== lastJourneyUrgent;
        lastJourneyUrgent = urgent;
        lastStage = s.stage;
        lastDate = s.date;
        if (changed) {
            if ($(".feed-first") && displayedGuide && (window.scrollY > 100 || focusStage)) {
                refreshClock(s);
            } else {
                focusStage = null;
                render();
            }
        } else {
            refreshClock(s);
            const next = $("#journeyNext");
            if (next && s.t.valid)
                next.textContent =
                    s.stage === "Fajr"
                        ? "Sunrise · " +
                          fmt(s.t.Sunrise) +
                          " · " +
                          duration(Math.max(0, s.t.Sunrise - s.min)) +
                          " remaining"
                        : s.upcoming +
                          " · " +
                          fmt(s.upcomingMin) +
                          " · " +
                          duration(Math.max(0, s.upcomingMin - s.min)) +
                          " remaining";
        }
    }
}, 15000);
setInterval(refreshDeviceLocation, 60000);
render();
startLocation();
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
    navigator.serviceWorker.register("/sw.js").catch(() => {});
