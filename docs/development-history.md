# Yawm as-Sunnah — V10 development edition

Mobile-first daily worship companion. Open `index.html` directly for the standalone reading experience. For PWA installation and offline caching, host the full directory over HTTPS (or localhost in a normal development environment). For example, extract the ZIP, change into the extracted project folder and run `python -m http.server 8000`, then open http://localhost:8000 in your browser. Browser installation support varies.

## What's new in V10 — gesture-first reader
- Full-screen recitation reader, with fixed bottom navigation, compact count controls and natural scrolling for long duas. Swipe up/down on the reading area to move to the next/previous dua when at the corresponding text boundary; buttons remain available. On desktop use the mouse wheel or arrow keys.
- Slide down on the separate digital bead track to add exactly one count, slide up to undo. Counts are bounded; crossing the track does not navigate. Short counts use the corresponding number of beads; longer counts use a rolling track. No counter is displayed when no count is established.
- Settings → Reader & gestures: hand preference, sliding/tapping/hidden counter, vertical swipe/buttons-only navigation, sensitivity. Reduced-motion and vibration preferences remain in Settings. Finishing the reader never requires a count; checklist completion retains the existing explicit-finish behaviour.
- Chromium checks passed for eight viewport sizes including landscape, emulated touch navigation and bead gestures, long-text boundary protection, count bounds, settings, keyboard and focus restoration. Physical phones, Safari and real-device haptics remain untested. All 94 religious entries remain unchanged and await qualified scholarly review.

## Earlier changes
- All persistent preferences are in Settings only. Removed the header theme toggle, redundant reading-settings shortcut and per-reader screen-awake toggle. Screen awake is now an opt-in setting that applies during the dedicated reader session on supported devices; it releases when the reader closes. Contextual worship navigation, counters, bookmarks, playback and correction reporting remain in place.
- V8.2 Chromium checks: settings-only controls, dark mode, simulated wake-lock lifecycle and preference storage, 94 retained entries, contextual feed and Settings at 320/390/768/1280px. Physical device wake lock and actual storage reload remain unverified.
- Continuous scrolling is the default. Compact mode is available in Settings. Timeline / Checklist and the four madhhab selections are now available exclusively in Settings → Worship preferences. Existing preferences and checklist history are retained.
- Five-tab bottom navigation: Today, Explore, Duas, Saved, Settings. Explore also links to the weekly calendar and Salah guides.
- Optional contextual shortcuts: preparing to pray, just prayed, remembrance, or all worship. Shortcuts do not record whether a prayer was performed.
- Per-dua Focus Mode with ring counter and optional screen wake lock. Counters are shared with the feed; Checklist mode persists them locally.
- Swipe the prayer guide header horizontally to explore the previous/next worship period. Scroll reading focus and resume position are available; saved reading position is distinct from worship completion.
- Dynamic green/gold accents, optional motion and gentle vibration (device support required).
- 94 source-linked recitation records, including variants, with Arabic, transliteration, English meaning and evidence; 20 new entries include Qur'anic supplications, hardship, bedtime, leaving home, rain, pain and Laylat al-Qadr. Some existing records remain flagged for review. Recitation text is kept in the HTML and does not require external websites.
- Explore topics for emotions and situations, a saved library and expandable occasion/meaning/evidence sections. Selected reflections are editorial, not revelation; only selected virtues are provided.
- Seasonal calendar rules for estimated Ramadan, last ten nights, Eid, Dhul Hijjah, Arafah, Ashura and white days; local date confirmation is necessary. Not a comprehensive seasonal fiqh guide.
- Optional synthetic Arabic device speech. Requires an Arabic voice and user confirmation. Not verified reciter audio, not a tajwid teaching tool; no licensed recordings included.
- Local correction reports and exports of the content database and private data. Reports are never submitted to a server. No scholar approval is implied.
- Updated manifest, PNG app icons, versioned service worker and app-shell cache. Offline reading and installation require supported hosting/browser conditions. Background push is not implemented.

## Verification and release blockers
All entries remain pending qualified scholarly review. This project contains a starter collection, not every authenticated dua or complete four-school jurisprudence. Shared Arabic/transliteration/English wording, grades, counts, occasions, school-specific rules and reported virtues require review. General worship is labelled separately from time-specific practices. Prayer calculations are estimates, with manual local overrides; confirm with a local mosque, especially at high latitudes. Do not publish as an approved religious reference until reviewed. Example new source references: Muslim 2730a, 2720, 2712, 2202; Abu Dawud 5095; Bukhari 1032; Ibn Majah 3850; Qur'an 20:25–28, 28:24, 25:74, 7:23, 2:250, 27:19, 14:40–41, 18:10, 3:173, 21:83, 2:156. Translations are original draft renderings.

## Testing
Chromium simulated browser test passed at widths 320, 360, 390, 430, 768, 1280 and 1920 px. Verified the contextual feed, 13 Maghrib post-prayer records, Focus Mode count, favourites, Explore topic selection, compact/scroll switching, reading-position storage and no horizontal page overflow. Storage in this test is simulated. A real localhost reload/offline-cache test was attempted but navigation was blocked by the browser's administrator policy; actual installation, offline reload, physical mobile devices, Safari, audio and wake lock need further tests.

## Future infrastructure
Licensed human reciter audio, comprehensive reviewed content and four-school fiqh, cloud accounts/sync, a real reviewer CMS, server-backed correction submissions, background notifications and full multilingual support are not implemented. The project is static HTML/CSS/JavaScript, with no build step or mandatory account.


## V9 — Living prayer sky

- A responsive SVG prayer clock shows an illustrative sun/day and moon/night journey based on calculated local sunrise and sunset, with five prayer-time labels. It is not a map of astronomical elevation or the lunar phase. Updates use the existing clock engine.
- Dawn, day, dusk and night colour palettes, drifting clouds, twinkling stars and subtle geometric ornament. Animations pause when the sky is outside the viewport or the tab is hidden.
- Digital Tasbih bead counter in the dedicated reader, with smaller bead indicators inline. Uses existing repetition counts and state.
- Dismissible illustrated prayer-start announcements, soft card reveals, compact sticky reading indicator, bookmark/count feedback and page fades. No animation changes religious timing or worship content.
- Settings → Live visuals contains all new visual preferences. The existing visual-effects preference and system reduced-motion setting suppress motion.
- Browser checks: Chromium widths 320, 360, 390, 430, 768, 1280 and 1920px; simulated sky phases, prayer-start reminders, bead counting/reset, settings storage, reduced motion, V8.2 settings-only controls and simulated wake lock. All 94 records remain unchanged.
- Physical-device/Safari, actual reload and offline-cache validation, accurate local prayer times and qualified scholarly review remain pending.

## V10.1 — Olive theme and progressive scrolling

- Dark is the default for new installations. Explicitly saved theme choices are preserved.
- Light mode uses olive/sage backgrounds and matching controls, including the full-screen gesture reader and Read & Recite button.
- The homepage scrolling guide progressively reveals three activity/recitation units at a time using an intersection observer and scroll fallback. Previous units remain accessible; section shortcuts and Resume reading reveal their targets. Offscreen dua cards use browser content-visibility where supported. This is progressive display, not network pagination.
- Settings → Scrolling performance can disable progressive reveal. Compact mode is unchanged.
- The hero has animated clouds, stars and ambient light. Animations pause outside the viewport or when hidden, and respect reduced-motion and existing sky/animation preferences. The sun/moon path is still illustrative.
- PWA cache version and launch background updated. All 94 recitation records preserved; no religious or prayer calculation changes.
- Chromium tests: initial dark theme; olive reader and homepage; progressive scroll, previous units, section jumps, setting off; sky motion and reduced motion; V10 gesture reader regression and eight screen widths including landscape. Storage was simulated; physical mobile/Safari testing and scholarly review remain pending.

## V11 — Feed-first home and morning/evening adhkar

- The scrolling homepage leads with relevant recitations, a compact animated live header, and a conditional obligatory-prayer reminder. Full prayer clock, daily period navigation, collection jumps and optional worship shortcuts sit inside Explore your day. Compact mode remains available in Settings.
- Morning collection: 14 entries; evening: 15 entries; 98 total recitation records. Added morning/evening Tawhid (Abu Dawud 5077), supplication taught to Fatimah (al-Nasa’i al-Sunan al-Kubra 10405; al-Albani 227), and morning/evening fitrah wordings (Ahmad 15363; related report 21144; evening wording is an explicitly labelled adaptation). Sources: https://sunnah.com/abudawud:5077 ; https://dorar.net/h/CRWdWiqR?osoul=1 ; https://dorar.net/h/HZGfjICU?osoul=1 . All entries remain pending qualified review.
- Morning adhkar are available in the Fajr, Sunrise and Duha guides; evening adhkar in Asr and Maghrib. These are practical display windows, not exclusive fiqh rulings. Both collections are also in Explore.
- The scrolling feed continues into separately labelled general remembrance/discovery without imposing time-specific counts or forced completion. Finite collection; no engagement-based ranking.
- During a prayer transition while scrolling, the reading remains in place and a live prompt offers Go to now. Current clock and priority are refreshed. Navigation, optional checklist, themes, and reader gestures are retained.
- Chromium simulated tests: 98 records, collection membership, first visible recitation, progressive reveal, eight viewport sizes, live-period change prompt, gesture reader navigation, olive palette, and no runtime errors. Actual reload/offline/physical device testing and scholarly review are pending.

## V11.1 — Development time simulator

A right-hand vertical time slider on Today previews local times from 00:00 to 23:59 using the selected city, calculation method and madhhab. A date selector allows weekday, Friday and seasonal preview. On mobile, tap the Time test tab to expand/collapse the controls; on desktop they start expanded. Preview is labelled and frozen until changed, and in-app reminders are labelled TEST. Return to live restores real time. Navigating away exits test mode; preview storage writes are blocked and private counts, checklist marks and favourites are restored. This is a development tool, not a live prayer-time authority; remove before public release.

Chromium tests: six prayer periods including Tahajjud, date switch, pointer slider, storage isolation, reset, and mobile/desktop width checks. Physical device and Safari testing pending. No religious content changed.

## V11.2 — Fajr feed ordering

- Throughout the calculated Fajr window (Fajr start up to sunrise), the scrolling homepage opens with the post-Fajr dhikr and duas, ahead of the morning adhkar collection. A reminder prioritises actual Salah if not yet performed. The post-prayer adhkar are best recited immediately after prayer; sunrise is a display boundary, not a newly prescribed dhikr deadline.
- Direct shortcuts for After Fajr Salah, Morning adhkar and Before Fajr are available above the feed; section jumps reveal their first recitation when progressive rendering is enabled. The Fajr-specific Tahlil and provision dua are preserved. At sunrise the current guide switches to morning remembrance.
- Chromium regression tests: Fajr start, 04:30 preview, final minute before sunrise, sunrise transition, both collection shortcuts, Reader content, five Fajr-specific viewport checks and existing six-period simulator regression. Section shortcut events were tested programmatically. All 98 religious records retained unchanged. No new scholarly verification or physical-device testing.

## V11.3 — Permanent daily overview and post-Salah priority

- The expanded Explore your day panel is now a permanent, non-collapsible section on the scrolling homepage, retaining its prayer window, next-prayer countdown, animated solar clock, worship-period tiles, context shortcuts and collection navigation. It scrolls normally with the page rather than occupying the entire viewport as a fixed panel. Compact reading mode retains its existing visible overview and collapsible individual worship groups.
- All five obligatory prayer guides lead with their own post-Salah dhikr and duas, followed by morning/evening adhkar when applicable, with collection shortcuts. Post-Salah remembrance follows actual prayer completion; availability across the calculated prayer window is a display choice, not a new religious deadline. Explicit context shortcuts still filter the feed.
- Friday Asr guidance now highlights personal supplication in the final part before sunset, citing Abu Dawud 1048 (https://sunnah.com/abudawud:1048), without prescribing a fixed dua/count or claiming unanimous agreement about the hour.
- Chromium tests passed at the beginning and final tested minute of each prayer period (Isha tested through 23:59), Fajr sunrise boundary, collection navigation, Friday Asr guidance, contextual filter, permanent overview visibility and seven viewport widths (320–1920px). All 98 recitation records retained; no physical-device or scholarly review completed. Service worker cache updated to V11.3.

## V11.4 — Live indicator and inactivity reminder

- Removed the optional context shortcut row (All worship, Preparing to pray, Just prayed, Remembrance); the full prayer overview and collection navigation remain permanently visible, with the post-Salah-first feed intact.
- The live bar uses a slow red pulse for its dot and Live now text. Preview mode remains static gold; reduced motion and disabled animations leave the red indicator static.
- On Today and in the dedicated reader, a centered native dialog appears after 120 seconds without pointer, touch, keyboard, input or scroll activity while the document is visible. A blurred backdrop isolates the reminder. Continue reading dismisses without modifying counts or reading position; Not now or Escape snoozes for ten minutes. The timer resets on return to a visible tab. Settings contains the optional reminder switch, enabled by default. No reminder is shown on unrelated pages unless the reader is open.
- Chromium tests using an accelerated browser clock: threshold, reset on movement, snooze, disabled preference, scroll position, reader Escape handling, reduced motion, all five prayer previews and five viewport widths. All 98 recitation records retained; no new religious rulings. Physical devices and Safari remain unverified.

## V11.5 — Ambient time-aware backgrounds

- The viewport background now blends three muted olive/green/gold colours derived from local calculated Fajr, sunrise, Dhuhr, Asr, Maghrib and Isha boundaries. Night is deep green in dark mode and muted sage in light mode. Dawn and dusk become warmer; daytime stays olive-green. The palette interpolates continuously between anchors and updates with the existing 15-second clock, date/location settings and the time simulator. Invalid prayer times fall back to the original static background.
- The fixed decorative gradient follows the viewport during scrolling, leaving reading cards, navigation and full-screen Reader surfaces opaque for legibility. No extra animation loop or external assets. CSS colour transitions respect reduced-motion and the existing visual-effects switch; older browsers may update without interpolation animation.
- Settings > Live visuals includes a Time-aware page background toggle (enabled by default). Return to live restores the real-time palette. No religious content or prayer calculation changed.
- Chromium tests passed for both themes, seven preview points each, live reset, toggle, reduced motion and five widths (320–1920px). All 98 records retained. Physical device and Safari testing remain pending. Service worker cache updated to V11.5.

## V11.6 — Homepage cleanup

- Removed the horizontal collection-chip row from Today. Retained the permanent prayer overview, prayer-period tiles, separate prayer-specific shortcuts, and full scrolling content. All 98 records unchanged.
- Chromium tests passed across all five prayer windows and five viewport widths (320–1920px); no JavaScript errors. Physical devices and Safari not tested. Service worker cache updated to V11.6.

## V11.7 — Responsive cloud animation fix

- Replaced the cropped header SVG cloud groups with three independent responsive cloud lanes. Clouds retain their proportions, travel from outside the left edge to outside the right edge, and remain inside the header's vertical bounds. The ambient palette, prayer clock and religious data are unchanged.
- Existing pause-when-offscreen and reduced-motion behavior retained. Chromium DOM-injection tests passed at widths 320, 390, 768, 1440 and 1920px: cloud movement, vertical containment, no horizontal overflow and reduced motion. Direct file navigation was blocked by the testing environment; real-device and Safari testing remain pending. Service worker cache updated to V11.7.

## V12 — Homepage polish and purposeful discovery

- Permanent prayer overview retained, along with the post-Salah-first order, progressive scrolling, time simulator, dark default, olive light mode, cloud animation, gesture Reader, optional checklist and inactivity reminder.
- The sticky live bar now shows a return-to-now control and reading position, with a compact fallback when the sticky bar scrolls out of view. Mobile bottom navigation can hide while scrolling downward and returns on upward scrolling. Optional short-card proximity snapping is off by default; long duas remain scrollable. Settings contains new landscape, auto-hide, learning and snap preferences. Motion preferences are respected.
- New decorative SVG hills and mosque silhouette behind the solar path, subtle animated light, geometric section transitions and responsive Arabic/English typography. Friday banner links to a scholarly discussion of the differing gradings of Friday Al-Kahf narrations (Mufti of Perlis: https://muftiperlis.gov.my/index.php/fatwa-insights/worship/1395-specifying-the-recitation-of-surah-al-kahf-on-friday). Full Surah Al-Kahf is not embedded.
- 104 recitation records (six new Qur'anic supplications, checked against https://quran.com/23/118, /26/83, /3/147, /7/126, /60/4, /28/16). These are general supplications, some excerpts, with original English meanings and no assigned repetition count or specific time. Five separate educational cards reference Qur'an 59:22–23, Bukhari 6464 and Bukhari 13; reflections are clearly editorial. No full scholarly audit or approval has been performed.
- Share buttons open a local dialog for copying text or exporting PNG cards containing Arabic, transliteration, English meaning, source and review status. Canvas export uses device fonts; Arabic typography should be checked on physical devices. No external data submission.
- Chromium DOM-injection tests: 320, 390, 768, 1440 and 1920px, all five obligatory prayer windows, Friday and Friday-night transition, both themes, progressive learning, PNG export, sticky bar, mobile nav hide/show, return to now, reduced motion and settings. No JavaScript errors detected in these tests. Physical iOS/Android, Safari, installed PWA and long-term persistence remain unverified. Prayer calculations remain estimates. Cache version updated to V12.


## V13.2 — Circular worship selector and modular source

The homepage uses three circular, time-aware controls without numbered labels. The primary choice grows to the top; secondary choices stay visible, and unavailable choices are disabled. Collection progress and prayer confirmation remain intact. Animation is CSS-based with a small JavaScript state-change trigger; reduced-motion preferences are respected.

### Source layout

- `index.html`: document shell, metadata and asset entry points.
- `src/app.js`: existing prayer-time calculations, application state, reader, navigation, and settings (legacy logic retained for migration).
- `src/data/recitations.js`: initial source-linked recitation dataset and collection definitions. The existing V12 additions still initialize in the app.
- `src/ui/worship-home.js`: independent home component, priority selection and circular controls; JSDoc types for future TypeScript migration.
- `styles/app.css`: existing design system and other screens.
- `styles/home.css`: adaptive circular selector and animations.
- `sw.js`: offline cache, including all module dependencies and styles.

Native JavaScript ES modules are used with no bundler or build step. Serve through a local HTTP server (`python -m http.server 8000`) rather than opening the HTML with `file://`. TypeScript and a component framework may be introduced incrementally after browser regression tests. The religious content, progress storage and prayer-time calculations are not intentionally changed in this release.


## V13.3 — Desktop and mobile homepage layouts

- `styles/home.css`: shared circle styling, completed-state gold treatment, progress rings, timetable and accessibility.
- `styles/home.desktop.css`: wide layout (860 CSS pixels and above), primary circle in the centre with secondary choices on either side.
- `styles/home.mobile.css`: narrow layout (below 860 CSS pixels), primary circle above two smaller circles, with adjustments for compact phones.
- The same component and state are shared across both layouts; resizing does not reset prayer or recitation progress. Completed circles remain reviewable and have a text/checkmark cue alongside the gold finish.
- Today’s prayer timetable is expanded by default and permanently positioned above the live clock, with six columns on desktop and three columns on mobile. Sunrise is a time boundary, not an additional obligatory prayer.
- The service worker precaches both layout files. No change to source-linked religious content or calculation rules.


## V13.4 — Accessibility and evidence improvements

Home label, compact responsive circle layout, five shuffled Explore recommendations, larger guided tasbih with gesture/tap/keyboard input and count-gated navigation, no synthetic speech controls, independent Standard/Hanafi Asr calculation, sage light palette and reduced-motion-aware welcome animation. `src/data/evidence.js` contains individually cross-checked short summaries and published collection links. Quran.com links are provided for verse references; Life With Allah collection links are supplementary, not a claim of item-level validation for all entries. No qualified scholar has approved the app. A full independent scholarly audit remains necessary.


## V13.5 — Contextual discovery and categorized duas

The welcome uses a foreground-aware three-second timer (2.7s hold plus 0.3s fade), visible on reduced-motion devices with movement suppressed and a Skip control. Explore has a search field, no topic chips or random selection, and a finite mixed grid of relevant duas, conditional Sunnah practices and curated Bukhari teachings. Arabic hadith is fetched on demand from fawazahmed0/hadith-api v1 (jsDelivr), validating the reference and using textContent. English cards are original summaries linked to Sunnah.com, not republished translations. API availability is optional; offline summaries remain. `src/ui/discovery.js` separates library and feed logic, `src/data/hadith.js` contains curated references, `src/ui/welcome.js` controls launch, and `styles/discovery.css` defines responsive layouts. Dua categories are inspired by https://lifewithallah.com/dhikr-dua/ but use the existing dataset and original theme. Categories without local content are not invented. Source checking does not constitute independent scholarly approval. No external API key or paid service is required.


## V13.6 — Organized settings

The welcome remains three seconds and has no Skip control. `src/ui/settings.js` renders seven clearly labelled collapsible sections, with `styles/settings.css` providing accessible switch styles and mobile spacing. Existing preference keys and validation/save handlers are reused. Advanced fields and supporting prayer-guide preferences are nested; no prayer calculation or recitation data has changed. The prayer section is open initially, and expanded sections are preserved on form rerender.


## V13.7 — Explore reading flow and library expansion

Explore uses a finite, full-width vertical feed with native scrolling; items open the existing reader or source/guidance detail. A fresh seed changes the order on entry or Refresh feed; applicable time-specific items are mixed with explicitly general learning. Search preserves the seed. `src/data/extended-recitations.js` adds checked Quranic excerpts and Sahih Bukhari/Muslim everyday supplications, independent of Home collections. `styles/experience.css` contains the floating nav, feed and subdued light palette. No external content is automatically assigned a new religious occasion. Independent scholarly review remains pending.


## V13.8 — Explore grid and reading viewer

Explore returns to compact three-column desktop and two-column mobile tiles. A native dialog opens at the selected item and offers vertical scrolling with gentle snap alignment, Previous/Next and a return to the unchanged grid. The viewer uses a snapshot of the current search/order, does not modify guided worship progress, and restores the selected item when returning from the recitation Reader. Long content remains freely scrollable. Hadith summaries, Arabic-on-demand and source links are unchanged. No religious data added or modified.


## V13.9 — Navigation and embedded evidence

Shared hash routes, browser Back/Forward, Home return, elevated floating dock, original SVG category icons, and single-item Explore gesture navigation. Long entries retain native scrolling. The local proof library includes 13 original Arabic narrations sourced from fawazahmed0/hadith-api v1 (repository Unlicense); Muslim source numbering is mapped separately from sequential dataset IDs. Existing Qur’anic excerpts are labeled as excerpts. Full English translations and third-party commentary are not copied; original links remain for verification. Independent scholarly approval is pending.


## V14 — Progressive daily worship journey

`src/domain/journey.js` is the pure timing/priority policy; `src/data/prayer-guide.js` holds referenced prayer content; `src/ui/journey.js` renders the progressive journey and pre-prayer study guide; `styles/journey.css` handles responsive layouts and motion. Fard is never gated by optional steps. Completion is self-reported, private to the tab, and preview-isolated. Existing recitation collections and settings are reused. Native ES modules avoid a simultaneous framework migration. The legacy app adapter still needs decomposition. Scholarly review and real-device tests remain pending.


## V14.1 — Chronological worship orbit

Bedtime and waking collections are explicit occasion choices, never automatic recommendations. Witr remembrance follows confirmed Witr. Fajr and other obligatory prayers take priority near the end of their time (a 10-minute interface margin, not a fiqh deadline). Sunrise permits remembrance without suggesting ordinary voluntary Salah. The circular selector shows up to three choices with external confirmation controls, progress rings and gold completion. Tests cover the late-night regression.
