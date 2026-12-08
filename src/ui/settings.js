import { cityOptions } from "../../v15/domain/locations";

// Settings presentation only. Keep existing field IDs and form IDs so the
// application's established validation, save handlers and private storage still work.
const icons = {
    prayer: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    reading: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14"/>',
    beads: '<circle cx="12" cy="5" r="2.5"/><circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="19" r="2.5"/><path d="M12 7.5v2m0 5v2"/>',
    appearance:
        '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
    reminders: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    privacy: '<path d="M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM9 12l2 2 4-4"/>',
    review: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
};
export function renderSettings({
    prefs: p,
    cities,
    date,
    escape: e,
    entryCount,
    reportCount,
    expanded,
    locationLabel = "",
    locationMessage = "",
}) {
    const opt = (v, label, current) =>
        '<option value="' +
        e(v) +
        '" ' +
        (String(v) === String(current) ? "selected" : "") +
        ">" +
        e(label) +
        "</option>";
    const field = (id, title, options, help = "") =>
        '<div class="setting-field"><label for="' +
        id +
        '">' +
        e(title) +
        "</label>" +
        (help ? '<p class="setting-help">' + e(help) + "</p>" : "") +
        '<select id="' +
        id +
        '">' +
        options.map(([v, l]) => opt(v, l, p[id])).join("") +
        "</select></div>";
    const toggle = (id, title, help = "", defaultValue = false) =>
        '<label class="setting-toggle" for="' +
        id +
        '"><span><strong>' +
        e(title) +
        "</strong>" +
        (help ? '<span class="setting-help">' + e(help) + "</span>" : "") +
        '</span><input type="checkbox" id="' +
        id +
        '" ' +
        ((p[id] ?? defaultValue) ? "checked" : "") +
        '><span class="setting-switch" aria-hidden="true"></span></label>';
    const section = (id, title, sub, body) =>
        '<details class="settings-group" data-settings-group="' +
        id +
        '" ' +
        (expanded.has(id) ? "open" : "") +
        '><summary><span class="settings-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        icons[id] +
        '</svg></span><span class="settings-group-name"><strong>' +
        e(title) +
        "</strong><span>" +
        e(sub) +
        '</span></span><span class="settings-chevron" aria-hidden="true">⌄</span></summary><div class="settings-content">' +
        body +
        "</div></details>";
    const location =
        '<form id="settings"><div class="settings-form-note">Save these settings together to recalculate your daily prayer times.</div><p class="setting-help">' +
        e(locationLabel) +
        '</p><button type="button" class="secondary settings-save" data-use-location>Use my current location</button><p class="setting-help" data-location-status role="status">' +
        e(locationMessage) +
        '</p><p class="setting-help">Automatic location requests permission on both phone and computer. If blocked, enable Location in browser site settings and try again. Manual city selection disables automatic updates.</p>' +
        field("city", "Location", [
            ...cityOptions.filter(([city]) => Object.hasOwn(cities, city)),
            ["Custom", "Custom location"],
        ]) +
        '<details class="settings-advanced"><summary>Advanced prayer settings</summary><h3>Coordinates and timezone</h3><div class="settings-pair"><div class="setting-field"><label for="lat">Latitude</label><input id="lat" type="number" min="-89.9" max="89.9" step="any" value="' +
        e(p.lat) +
        '" required></div><div class="setting-field"><label for="lon">Longitude</label><input id="lon" type="number" min="-180" max="180" step="any" value="' +
        e(p.lon) +
        '" required></div></div><div class="setting-field"><label for="tz">Timezone (IANA)</label><input id="tz" value="' +
        e(p.tz) +
        '" required placeholder="Australia/Melbourne"></div>' +
        field(
            "method",
            "Prayer calculation method",
            [
                ["MWL", "Muslim World League"],
                ["ISNA", "ISNA (15°/15°)"],
                ["Egypt", "Egyptian General Authority"],
                ["Karachi", "University of Islamic Sciences, Karachi"],
                ["Makkah", "Umm al-Qura approximation"],
                ["UAE", "UAE / Dubai estimate (18.2°/18.2°)"],
            ],
            "Use the method recommended by your local mosque. UAE and Saudi times are calculated estimates; Sri Lanka uses MWL, not the official ACJU timetable.",
        ) +
        '<p class="setting-help">Compare with <a href="https://www.awqaf.gov.ae/" target="_blank" rel="noopener">UAE Awqaf</a>, <a href="https://www.ummulqura.org.sa/en/prayer-times" target="_blank" rel="noopener">Umm al-Qura</a> or <a href="https://www.acju.lk/prayer-times/" target="_blank" rel="noopener">Sri Lanka ACJU district timetables</a>. For Australia compare with your local mosque. AlAdhan is calculated, not a national authority timetable. Use the mosque overrides below if needed.</p>' +
        field(
            "asr",
            "Asr prayer timing",
            [
                [1, "Standard (Shafi‘i, Maliki, Hanbali)"],
                [2, "Hanafi"],
            ],
            "Changes the Asr calculation only.",
        ) +
        field(
            "hijriOffset",
            "Hijri date adjustment",
            [-2, -1, 0, 1, 2].map((n) => [
                n,
                n === 0 ? "No adjustment" : (n > 0 ? "+" : "") + n + " day(s)",
            ]),
            "Adjust to match your local Islamic calendar.",
        ) +
        '</details><button type="submit" class="primary settings-save">Save prayer settings</button><p id="settingsMsg" class="small" role="status"></p></form>' +
        '<details class="settings-advanced"><summary>Local mosque timetable overrides</summary><p class="setting-help">For ' +
        e(date) +
        ' only. Enter exact prayer start times in 24-hour format. Leave a field blank to use the calculated time.</p><form id="manual"><div class="settings-pair">' +
        ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]
            .map(
                (k) =>
                    '<div class="setting-field"><label for="override' +
                    k +
                    '">' +
                    k +
                    '</label><input type="time" id="override' +
                    k +
                    '" value="' +
                    e(p.manual?.[date]?.[k] || "") +
                    '"></div>',
            )
            .join("") +
        '</div><button class="primary settings-save" type="submit">Save today’s times</button><p id="manualMsg" class="small" role="status"></p></form></details>';
    const reading =
        toggle("translit", "Transliteration", "Show the pronunciation in Latin letters.") +
        toggle("translation", "English meaning", "Show the meaning below the Arabic text.") +
        '<div class="setting-field"><label for="font">Arabic text size: ' +
        e(p.font) +
        'px</label><input type="range" id="font" min="42" max="48" value="' +
        e(p.font) +
        '"><div class="arab settings-arab-preview" lang="ar" dir="rtl">سُبْحَانَ اللَّهِ</div></div>' +
        toggle(
            "keepAwake",
            "Keep screen awake",
            "Prevent the screen locking while the reader is open, where supported.",
        );
    const beads =
        field("readerCounter", "Recitation counter", [
            ["slide", "Sliding Tasbeeh beads"],
            ["tap", "Simple tap counter"],
        ]) +
        field("readerHand", "Bead position", [
            ["right", "Right-handed"],
            ["left", "Left-handed"],
        ]) +
        field(
            "tasbihVariant",
            "Post-Salah tasbih form",
            [
                ["100", "33 + 33 + 33 + declaration of oneness"],
                ["34", "33 + 33 + 34"],
            ],
            "Both forms are reported in Sahih Muslim (597 and 596). Choose one form.",
        ) +
        toggle(
            "gentleVibration",
            "Gentle vibration",
            "Vibrate when reaching a count on supported devices.",
        ) +
        '<div class="settings-form-note">Tap or slide down after reciting; slide up to undo. You can switch to the simple tap counter. The counts are personal collection targets, not obligations.</div>' +
        '<details class="settings-advanced"><summary>Other reader and prayer-guide preferences</summary>' +
        field("readingLayout", "Prayer-guide reading layout", [
            ["scroll", "Continuous scrolling"],
            ["compact", "Compact expandable sections"],
        ]) +
        '<div class="setting-field"><label>Optional checklist mode</label><p class="setting-help">Changes completion marks in supporting prayer guides; the Home circles remain the same.</p><div class="view-switch" role="group" aria-label="Prayer-guide completion mode"><button type="button" data-view="timeline" aria-pressed="' +
        (p.homeView === "timeline") +
        '">Reading only</button><button type="button" data-view="checklist" aria-pressed="' +
        (p.homeView === "checklist") +
        '">Checklist</button></div></div>' +
        toggle(
            "beadStyle",
            "Inline digital beads",
            "Show bead indicators in supporting reading lists.",
        ) +
        toggle(
            "progressiveFeed",
            "Progressive reading lists",
            "Reveal longer supporting guides in batches.",
            true,
        ) +
        "</details>";
    const appearance =
        toggle("dark", "Dark mode", "Off uses the sage and cream light theme.") +
        toggle(
            "ambientBackground",
            "Time-aware background",
            "Gradually change colours throughout the day.",
            true,
        ) +
        toggle("priorityPulse", "Pulse recommended circle", "Gently highlight the highest-priority recitation on Home. Device reduced-motion settings apply.", true) +
        toggle(
            "visualEffects",
            "Animations and reading focus",
            "Controls decorative movement and scroll transitions. Device reduced-motion preferences also apply.",
        ) +
        toggle(
            "periodTheme",
            "Prayer-period accents",
            "Change accent colours with the current worship period.",
            true,
        ) +
        '<details class="settings-advanced"><summary>Decorative prayer-guide visuals</summary>' +
        toggle("skyClock", "Illustrated sun and night clock") +
        toggle("skyMotion", "Moving clouds and stars") +
        toggle("geometricPattern", "Geometric patterns") +
        toggle("prayerArt", "Illustrated prayer announcements") +
        "</details>";
    const reminders =
        toggle(
            "reminders",
            "Prayer reminders",
            "Show upcoming prayer notices while the website is open.",
        ) +
        field(
            "reminderMinutes",
            "Remind me before prayer time",
            [5, 10, 15, 30].map((n) => [n, n + " minutes"]),
        ) +
        toggle(
            "idleReminder",
            "Inactivity reminder",
            "A gentle reminder after two minutes without activity, while Home or the reader is visible.",
            true,
        ) +
        '<p class="setting-help">These are in-app reminders, not background push notifications.</p>';
    const privacy =
        '<p class="setting-help">Preferences, saved duas and recorded worship stay on this device. Guided session progress is private to the browser tab. No account is required.</p><div class="settings-actions"><button class="secondary" data-install>Install app</button><button class="secondary" data-export>Export private data</button></div><p class="setting-help">Offline reading is available after a successful cache on supported browsers. Export files may contain your saved location and worship history. Keep them private.</p><div class="settings-danger"><strong>Clear recorded checklist history</strong><p class="setting-help">Removes stored checklist marks and counters. Does not remove saved duas or settings.</p><button class="secondary" id="clearData">Clear private worship history</button></div>';
    const developer =
        toggle(
            "developerMode",
            "Show location and time testing on Home",
            "Test different cities, local dates and prayer periods without changing your saved location. Simulated worship is never saved.",
        ) +
        '<button type="button" class="secondary settings-save" data-v16-test>Open time testing</button>';
    const review =
        '<p class="setting-help">' +
        e(entryCount) +
        ' source-linked recitation records. References are provided for verification; independent qualified scholarly review is pending. Prayer times are estimates.</p><div class="settings-actions"><button class="secondary" data-reports>Export corrections (' +
        e(reportCount) +
        ')</button><button class="secondary" data-content-export>Export review database</button></div><p class="setting-help">Correction reports remain local until you export and share them.</p><p class="setting-help">Yawm as-Sunnah · Development edition V17 preview</p>';
    return (
        '<div class="settings-page"><div class="page-title"><h1>Settings</h1><p class="small">Choose a section to change your preferences. Most settings save automatically.</p></div><div class="settings-list">' +
        section(
            "prayer",
            "Prayer times & location",
            "Location, calculation, Asr and mosque times",
            location,
        ) +
        section(
            "reading",
            "Reading & accessibility",
            "Arabic size, transliteration, meaning and screen lock",
            reading,
        ) +
        section(
            "beads",
            "Tasbih & reading",
            "Recitation counts and prayer-guide preferences",
            beads,
        ) +
        section(
            "appearance",
            "Appearance & animations",
            "Dark or light theme, colours and motion",
            appearance,
        ) +
        section("reminders", "Reminders", "Prayer notices and inactivity prompts", reminders) +
        section("privacy", "Offline & privacy", "Install, export or clear local history", privacy) +
        section(
            "review",
            "About & religious sources",
            "Content review, corrections and edition information",
            review +
                '<details class="settings-advanced"><summary>Developer tools</summary>' +
                developer +
                "</details>",
        ) +
        '</div><p class="settings-footer small">Most preferences save automatically. Prayer calculations and mosque overrides have separate Save buttons.</p></div>'
    );
}
