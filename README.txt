YAWM AS-SUNNAH
Your daily Sunnah companion
Development release: V16.0
================================================================

Website: https://yawm-as-sunnah.vercel.app
Source:  https://github.com/basicShaahid/yawm-as-sunnah

1. WHAT IS YAWM AS-SUNNAH?
----------------------------------------------------------------
Yawm as-Sunnah is a free-to-access, mobile-first web app designed
to help Muslims incorporate daily worship, dhikr, duas and Sunnah
 practices into their routine. Rather than presenting everything
 at once, it uses local prayer times to suggest relevant actions
 throughout the day.

No account or download is required to start. It works in a web
browser on phones and computers and can be installed as a web app
on supported devices.

2. GETTING STARTED
----------------------------------------------------------------
1. Open the website.
2. Allow the browser to access your location when prompted.
3. Check today's prayer times and the calculation method.
4. Select an available circular worship option on Home.
5. Read the guidance, recite the dua or perform the prayer.
6. Confirm completion only after you have actually performed it.
7. Return to Home to see the next relevant action.

If location access is blocked, select Use my location again after
changing your browser permissions, or go to Settings > Prayer
times & location and choose a city or enter coordinates manually.
Save the prayer settings. The app will not offer time-specific
Home recommendations until a valid timetable is available.

3. HOW THE DAILY WORKFLOW WORKS
----------------------------------------------------------------

   Open app
       |
       v
   Detect location / use saved manual location
       |
       v
   Calculate local prayer times and current period
       |
       v
   Show up to three relevant worship circles
       |
       v
   Learn & pray / Read & recite
       |
       v
   Confirm prayer or finish the recitation collection
       |
       v
   Update progress and suggest the next action

The larger circle highlights a next step. Other available actions
may also pulse gently. A completed circle is shown in gold when
space permits. Dependent actions, such as post-Salah dhikr, wait
for the relevant prayer to be confirmed. Additional actions can
be found under More for this period.

Optional worship never prevents access to obligatory Salah.
Near the end of a prayer period the app prioritises the obligatory
prayer. The ten-minute interface margin is not a religious ruling.
The app follows live local time by default. Open Time test on
Home, choose a date and drag the vertical slider to preview a
different time. The panel shows the prayer period and a TEST
PREVIEW label. Test progress is not saved. Select Return to live
or leave Home to exit the preview. A valid location is required.

4. DAILY WORSHIP OVERVIEW
----------------------------------------------------------------
Period          Main practices shown in the daily overview

Night           Night prayer / Tahajjud, Witr
Fajr            2 Sunnah rak'ahs, Fajr Salah, post-Fajr dhikr,
                morning adhkar
After sunrise   Morning adhkar where applicable; Duha Salah
Dhuhr           Sunnah before Dhuhr, Dhuhr Salah, post-Salah
                dhikr and Sunnah after Dhuhr
Asr             Optional prayer before Asr, Asr Salah,
                post-Salah dhikr and evening adhkar
Maghrib         Optional prayer before Maghrib, Maghrib Salah,
                post-Salah dhikr, Sunnah after Maghrib and
                evening adhkar where applicable
Isha            Isha Salah, post-Salah dhikr, Sunnah after Isha,
                night prayer and Witr where applicable

Friday: The app provides Jumu'ah / Dhuhr guidance for the
applicable prayer.

Waking and sleeping: Use When it applies to you on Home.
These adhkar are based on the user's actual occasion, rather than
being automatically suggested just because it is a certain hour.

This is an overview of the app's scheduling, not a comprehensive
fiqh ruling or an exhaustive list of daily Sunnah practices.

5. THE FIVE MAIN TABS
----------------------------------------------------------------
HOME
  Shows the local timetable, live clock, next prayer countdown,
  relevant worship circles and daily Sunnah timeline.
  Learn & pray opens a guide with prayer structure, suggested
  recitations and references. Study the guide before praying.
  I have prayed records self-reported completion; Not now skips
  an optional action. Completed actions can be reviewed.

EXPLORE
  Discover additional duas, Sunnah practices and hadith summaries.
  Search the feed or refresh it for a different selection.
  Open a card to read its details and supporting references.
  General learning is not necessarily prescribed for that hour.

DUAS
  Browse supplications by category or search their wording,
  meaning or reference. Open an entry to read or recite it.
  Content can include Arabic, transliteration, English meaning,
  repetition counts and evidence, depending on the entry.

SAVED
  Return to duas bookmarked using the save control in the reader.

SETTINGS
  Manage prayer times, location, Asr calculation, reading options,
  tasbih preferences, appearance, reminders and local data.
  The optional checklist setting applies to supporting guides;
  the Home circles retain their own guided session progress.

6. READING, TASBIH AND NAVIGATION
----------------------------------------------------------------
- Read & recite opens the dedicated recitation reader.
- Use the separate digital beads to count repetitions. Slide down
  to add a count and up to undo; counts are bounded.
- Guided Home collections require the displayed count before
  advancing. Library reader counter options can be changed.
- Use Next / Previous, or vertical swipes at the reading boundary
  when swipe navigation is enabled. Long texts scroll normally.
- Swipe inward from a screen edge to go back within reading
  screens or dua categories. Horizontal swipes on main pages
  switch tabs. Back buttons remain available.
- On mobile, scrolling down compacts the bottom dock to icons;
  scrolling up restores labels. Desktop navigation stays stable.
- Dark and light themes, Arabic text size, transliteration,
  translation and reduced-motion support are available.

7. PRAYER TIMES AND SUPPORTED LOCATIONS
----------------------------------------------------------------
The app calculates times from coordinates, timezone, date and
calculation settings. It requests location on mobile and desktop
unless a manual location has been explicitly saved. With permission,
automatic location can refresh while the site is open.

Manual presets: 8 countries, 33 cities.
  Australia, United Arab Emirates, Saudi Arabia, Sri Lanka,
  Malaysia, United States, Indonesia, United Kingdom.

These presets are not a geographical restriction. Automatic
location or custom coordinates support other locations where a
valid timetable can be calculated.

Regional defaults include MWL, UAE approximation, Umm al-Qura
approximation, Malaysia approximation, Indonesia and ISNA for
US locations. Texas daylight saving is handled by its timezone.
The Asr setting selects Standard (Shafi'i, Maliki, Hanbali) or
Hanafi timing; it does not change the entire app's madhhab.

Prayer times are estimates, not official mosque timetables.
Use Settings > Local mosque timetable overrides to enter exact
start times for the selected date. Verify your calculation method,
timezone, Hijri date and prayer times with your local mosque.
High-latitude schedules may need special adjustments.

8. PRIVACY, INSTALLATION AND OFFLINE USE
----------------------------------------------------------------
No account is required. Location is used for local calculations.
Preferences, bookmarks and stored checklist history are kept in
the browser's local storage. Guided Home progress uses session
storage and is private to the browser tab, not cloud-synchronised.

You can export private data and correction reports in Settings.
Correction reports are not automatically submitted to a server.
Clearing browser storage can remove local records.

The app is a Progressive Web App (PWA). On supported browsers,
use Install app or the browser's Add to Home Screen option.
Offline reading depends on a successful initial cache. External
reference links and on-demand Arabic hadith retrieval may require
internet access. Prayer reminders work while the app is open;
background push notifications are not implemented.

9. HOW THE APP IS BUILT (FOR DEVELOPERS)
----------------------------------------------------------------
Technology: Next.js, React, TypeScript, Adhan, Zod, Motion,
            Lucide, Zustand and the existing compatibility runtime.
Hosting:    Vercel (production deploys from GitHub main).
Storage:    Browser localStorage and sessionStorage.
Offline:    Service worker and web app manifest.

There is no mandatory backend or account system. Node.js 22 and
npm dependencies are required for the Next.js build.

File / folder                  Purpose
app/                           Next.js routes and application shell
src/app.js                     Clock, prayer calculations, state,
                               event handling, gestures and routing
v15/domain/                    Typed prayer calculations and scheduling
v15/components/                React home and shell
src/ui/prayer-guide.js         Prayer guide presentation
src/ui/discovery.js            Explore and dua library presentation
src/ui/settings.js             Settings presentation
src/data/                     Recitations, hadith, prayer guidance,
                               and evidence records
styles/                       Responsive layouts, themes, animations
                               and navigation dock
manifest.json                 Installable web app configuration
scripts/prepare-runtime.mjs    Bundles assets and generates offline cache
v15/domain/*.test.ts, tests/   Scheduling and prayer guide tests

To run locally:
  1. Clone or download the GitHub repository.
  2. Open a terminal in the project folder.
  3. Run: npm install, then npm run dev
  4. Visit: http://localhost:3000

Use a modern browser with JavaScript enabled. Serving via localhost
or HTTPS is recommended for ES modules, location and PWA features.
For scheduling tests, run with Node.js (22+ recommended):
  npm run check
  npm run e2e (after installing Playwright browsers)

The build bundles the existing application runtime, copies assets
and generates a versioned service worker. See docs/v15-migration.md.

10. RELIGIOUS CONTENT AND CURRENT LIMITATIONS
----------------------------------------------------------------
The project provides source-linked learning and worship guidance.
Arabic text, transliteration, translations, authenticity labels,
counts, timing and school-specific rulings remain subject to
qualified scholarly review. The app is not a replacement for a
qualified scholar or imam, nor a complete Salah or fiqh manual.

Prayer time calculations should be checked locally. This release
has passed syntax and selected scheduling/gesture logic checks,
but the latest physical iPhone/Android and visual browser testing
remain unverified. Native permission and installation behaviour
varies by browser. There is no cloud sync or background push.

================================================================
Yawm as-Sunnah is designed to make relevant worship easier to
find, understand and practise, one step at a time.
================================================================

V16: Home prioritises current worship. Easy reading mode uses larger
Arabic, larger controls and a tap counter; turn it off to restore prior
preferences. Everyday duas and the timetable are expandable. Enable the
time simulator in Settings > About & religious sources > Developer tools.
