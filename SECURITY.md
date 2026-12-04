# Security and privacy

Please report suspected vulnerabilities privately to the repository owner via GitHub's private vulnerability reporting feature if enabled, rather than publishing exploit details or user records.

The app is designed for anonymous use. It stores coordinates, preferences, saved duas and worship progress in browser storage, not an application database. Browser storage is not encrypted by the app; people with access to the same browser profile may be able to read it. Vercel may process normal hosting request metadata. The optional Arabic hadith lookup contacts cdn.jsdelivr.net without cookies or a referrer. External reference links open separately.

Production security headers restrict framing, cross-origin connections, scripts, devices and referrers. V16.3 serves a dynamically rendered shell with a fresh per-response script nonce. Unrestricted inline scripts and inline event attributes are blocked; inline CSS remains for compatibility. The offline worker explicitly caches the matching HTML and response policy. The app has no custom authenticated API. Preview tools are local simulations, not privileged server administration. Never enter secrets or credentials into the app or commit them to Git.

Run npm run audit:report to inspect all and production dependencies. The deployment and CI run npm run audit:gate for known high/critical findings in both development and production dependencies. Review advisories individually, avoid blind forced major upgrades, and test before release. Weekly Dependabot configuration and a CodeQL workflow are included; repository-level alert, secret scanning, branch protection and private reporting settings require owner verification. The dependency bootstrap generates and validates an npm v3 lockfile and installs it with npm ci. The reviewed generated lockfile must be committed before the bootstrap can be considered fully reproducible across environments.

Security reviews and automated checks reduce risk but cannot guarantee absence of vulnerabilities. Browser, offline and live response header testing remain necessary.
