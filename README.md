# Yawm as-Sunnah

**Your daily Sunnah companion · Development release V16.4**

[Open the web app](https://yawm-as-sunnah.vercel.app) · [Full plain-text guide](README.txt) · [Development history](docs/development-history.md)

Yawm as-Sunnah is a mobile-first, time-aware worship companion that helps Muslims find relevant daily prayers, dhikr, duas and Sunnah practices without overwhelming them with everything at once. No account is required.

## Getting started

1. Open the website and allow location access, or select a location manually in Settings.
2. Check your local prayer timetable and calculation method.
3. Select a suggested worship circle on Home.
4. Choose **Learn & pray** or **Read & recite**.
5. Perform the worship, then explicitly confirm completion or finish the recitation collection.
6. Return to Home for the next relevant action.

## How it works

```mermaid
flowchart TD
 A[Open app] --> B[Detect location or use manual settings]
 B --> C[Calculate local prayer times]
 C --> D[Identify current worship period]
 D --> E[Display relevant worship circles]
 E --> F[Learn and pray]
 E --> G[Read and recite]
 F --> H[Confirm completion]
 G --> H
 H --> D
```

Available actions pulse gently; completed actions can appear in gold. Post-prayer practices depend on confirmation of the applicable prayer. Optional worship never prevents access to obligatory Salah. By default recommendations follow the live local clock. The **Time test** panel on Home lets you simulate a date and time, inspect prayer-period changes and test completion without saving test worship progress. Select **Return to live** to exit; navigating to another main page also exits the preview.

## Daily worship overview

| Period | Main practices |
|---|---|
| Night | Tahajjud / night prayer, Witr |
| Fajr | Two Sunnah rak'ahs, Fajr Salah, post-prayer dhikr, morning adhkar |
| After sunrise | Morning adhkar where applicable; Duha |
| Dhuhr | Sunnah before Dhuhr, Dhuhr Salah, dhikr, Sunnah after |
| Asr | Optional prayer before Asr, Asr Salah, dhikr, evening adhkar |
| Maghrib | Optional prayer before Maghrib, Maghrib Salah, dhikr, Sunnah after, evening adhkar where applicable |
| Isha | Isha Salah, dhikr, Sunnah after, night prayer and Witr where applicable |

Friday guidance covers Jumu'ah / Dhuhr as applicable. Waking and sleeping adhkar are occasion-based and available under **When it applies to you**. This is an app overview, not a comprehensive fiqh ruling.

## Navigation

| Tab | Purpose |
|---|---|
| Home | Local timetable, live worship circles, next prayer countdown and daily timeline |
| Explore | Additional Sunnah practices, duas and hadith summaries |
| Duas | Search and browse supplications by category |
| Saved | Bookmarked duas |
| Settings | Location, prayer calculations, reader, tasbih, appearance, reminders and local data |

The reader includes Arabic, transliteration, English meaning and references where available. Guided collections use a digital tasbih counter. Use the Next and Previous buttons to move between recitations; inward edge swipes return from reading screens. The mobile navigation dock compacts on downward scrolling and expands on upward scrolling. Desktop navigation stays stable.

## Prayer times and locations

Manual presets cover **8 countries and 33 cities**: Australia, United Arab Emirates, Saudi Arabia, Sri Lanka, Malaysia, United States, Indonesia and United Kingdom.

Automatic location and custom coordinates can support other locations where a valid timetable can be calculated. Regional methods, timezone-aware calculations and Standard or Hanafi Asr settings are available. A manually saved location disables automatic updates.

**Prayer times are calculated estimates, not official timetables.** Verify your timezone and calculation method with your local mosque. Exact daily start times can be entered through the local mosque overrides in Settings. High-latitude schedules may require adjustments.

## Privacy and offline access

- No account or mandatory backend.
- Preferences, bookmarks and checklist history are stored locally; guided Home progress uses browser session storage.
- Location is used for local prayer calculations.
- Private data and correction reports can be exported in Settings; correction reports are not automatically submitted.
- PWA installation and offline reading depend on browser support and successful caching. External references and on-demand hadith retrieval may need internet access.
- Reminders work while the app is open; background push and cloud sync are not implemented.

## V16 accessibility

Home prioritises the current period and worship actions. Expand today's prayer times or everyday duas as needed. First-time visitors can select a city directly on Home. The reader uses large Arabic text, a tap counter with undo, and large navigation buttons by default. Decorative motion is off by default and may be enabled independently in Settings. Enable the time simulator from Settings → About & religious sources → Developer tools. Preview worship remains separate from real records.

## Developer guide

Next.js, React and TypeScript with an Adhan prayer engine, typed scheduling, Zod validation, Motion, Lucide and a Zustand-powered dock. The existing reader, Explore, Settings and storage logic run in a bundled compatibility module to retain functionality. Vercel deploys from GitHub main. Install dependencies and build the runtime before serving.

| File or folder | Role |
|---|---|
| `app/` | Next.js routes and metadata |
| `src/app.js` | Compatibility runtime for reader, state, routing and events |
| `v15/domain/` | Typed prayer calculations, locations and worship scheduling |
| `v15/components/` | React home and shell |
| `src/ui/prayer-guide.js` | Prayer guide presentation |
| `src/ui/discovery.js` | Explore and dua library |
| `src/ui/settings.js` | Settings interface |
| `src/data/` | Religious content and evidence |
| `styles/` | Responsive design, themes and navigation |
| `manifest.json` | PWA configuration |
| `scripts/prepare-runtime.mjs` | Bundles runtime, copies assets and generates the service worker |
| `v15/domain/*.test.ts`, `tests/` | Scheduling and prayer guide regression tests |
| `v15/e2e/` | Browser tests |

### Run locally

```bash
git clone https://github.com/basicShaahid/yawm-as-sunnah.git
cd yawm-as-sunnah
npm ci
npm run dev
```

Open http://localhost:3000. Use a modern browser with JavaScript enabled. HTTPS or localhost is recommended for location access and PWA features.

Run scheduling tests with Node.js (22+ recommended):

```bash
npm run check
npx playwright install
npm run e2e
```

Vercel runs unit tests before its Next.js build. Use `npm run audit` to inspect production dependency advisories. The runtime build generates the service worker and cache version from the build assets. Test changes before releasing to main.

See [V15 migration details](docs/v15-migration.md) for the architecture and compatibility boundaries.

## Religious content and limitations

This is a development edition. Source-linked Arabic, translations, transliterations, grades, counts, occasions and school-specific rulings remain subject to independent qualified scholarly review. The app is not a substitute for a qualified scholar or imam or a comprehensive Salah/fiqh manual.

Latest syntax and selected scheduling/gesture logic checks passed. Physical mobile and current visual browser testing remain unverified. See [README.txt](README.txt) for the detailed guide and [development history](docs/development-history.md) for earlier release notes.

---
Designed to make relevant worship easier to find, understand and practise, one step at a time.

See [Security and privacy](SECURITY.md) for local-data risks, reporting and dependency audit commands.

## V16.3 release verification

Production uses per-request script nonces, explicit dependency audits, and a security gate for high/critical advisories in both production and development packages. Source-linked recitation, prayer guide and evidence data are now strict TypeScript modules. The UI compatibility runtime remains JavaScript. The committed lockfile and npm ci make dependency installations reproducible. The GitHub verification workflow tests desktop Chromium and Firefox, mobile Chromium and WebKit, local offline recovery (Chromium/Firefox), navigation, CSP and automated accessibility. Run `npm run build` before `npm run e2e`. Manual physical-device and assistive-technology review remains separate.

## V16.4 verification

Correct the CSP assertion by parsing trimmed directives, verify an authorised nonce executes and a non-nonced inline script triggers a browser policy violation, and extend regression coverage for reader counts, saved duas and simulated progress isolation. Qualified review is reported complete by the project owner; retain existing source-specific qualifications until the reviewed version and scope are documented.
