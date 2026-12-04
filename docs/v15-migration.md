# V15 production compatibility migration

The complete V14.11 worship workflow runs at the Next.js root, not at a separate preview URL. React owns the shell, main worship circles and dock. Strict TypeScript owns the prayer calculations and scheduling. Adhan and Zod validate the local timetable; Motion and Lucide power the React components; Zustand tracks the dock selection. Tailwind utilities are available without resetting the existing CSS design.

The original reader, recitation data, prayer guides, Explore, Saved, settings, local records, gesture handlers and time simulator are bundled with esbuild and attached after React hydration. These are deliberately retained compatibility modules, not a fully native React rewrite. Existing localStorage/sessionStorage keys remain unchanged. The previous V14.11 release is preserved in the `archive/v14.11` branch and Git history; duplicate deployed files were removed in V15.2. Old legacy bookmarks redirect to the current app. No database or account system was added.

Build: Node.js 22, npm install, npm run build. npm run dev starts local development. The runtime build generates the public bundle and a service worker that precaches the root and its Next.js scripts and assets. npm test runs domain tests; npm run e2e runs browser tests after Playwright installation.

Adhan's regional adjustments can change prayer estimates by several minutes. Confirm official local times and overrides. Review the full workflow on physical phones, browser Back, test-state isolation, offline reload and PWA upgrade. Migrate remaining compatibility renderers and state to strict TypeScript/React in subsequent refactors. A reproducible package lock and comprehensive browser regression suite are still pending.

## V15.2 maintenance

Removed unused preview components, duplicate schedule and city definitions, obsolete static shell/cache files and duplicate legacy public assets. Retained all active compatibility modules. Regression tests run through Vitest and gate Vercel builds. Strict TypeScript checks apply to typed modules; legacy JavaScript is not strict-typechecked. Do not add dependencies without a clear need. Preserve source-linked religious data and browser storage keys. A lockfile could not be generated in the current editing environment due to npm registry network access; generate and review one in a network-enabled environment before switching to npm ci.
