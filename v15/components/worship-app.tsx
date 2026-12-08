"use client";
import Script from "next/script";
import { timetableCountries } from "../domain/timetable-countries";
export default function WorshipApp({ nonce }: { nonce?: string }) {
    return (
        <>
            <div className="welcome-splash" role="region" aria-label="Welcome to Yawm as-Sunnah">
                <div>
                    <img src="/favicon.svg" alt="" />
                    <p lang="ar" dir="rtl">
                        السَّلَامُ عَلَيْكُمْ
                    </p>
                    <strong>Welcome to Yawm as-Sunnah</strong>
                    <div className="welcome-countries">
                        <span className="welcome-countries-label">
                            Prayer timetable coverage in testing
                        </span>
                        <div className="welcome-country-line">
                            {timetableCountries.map((country, i) => (
                                <span key={country.code} className="welcome-country">
                                    {i > 0 && (
                                        <span className="welcome-country-dot" aria-hidden="true">
                                            ·
                                        </span>
                                    )}
                                    {country.name}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <div className="shell">
                <header>
                    <div className="brand">
                        <div className="mark" aria-hidden="true">
                            ☾
                        </div>
                        <div>
                            <b>Yawm as-Sunnah</b>
                            <div className="eyebrow" style={{ letterSpacing: "1.2px" }}>
                                A day following the Sunnah
                            </div>
                        </div>
                    </div>
                </header>
                <aside id="prayerReminder" className="prayer-reminder" hidden>
                    <div role="status">
                        <strong></strong>
                        <div className="reminder-body small"></div>
                    </div>
                    <button
                        className="secondary"
                        id="dismissReminder"
                        aria-label="Dismiss prayer reminder"
                    >
                        ×
                    </button>
                </aside>
                <div className="route-strip">
                    <button type="button" id="routeBack" hidden>
                        ‹ Home
                    </button>
                    <span id="routeLabel">Home</span>
                </div>
                <main id="app">
                    <noscript>Enable JavaScript to use the worship companion.</noscript>
                </main>
                {/* Source and timing limitations are retained in Settings and the timing source label. */}
            </div>
            <nav className="nav" aria-label="Main navigation">
                <div className="nav-inner" id="nav"></div>
            </nav>
            <div
                className="reader"
                id="reader"
                role="dialog"
                aria-modal="true"
                aria-label="Dua reader"
                hidden
            >
                <div className="reader-inner" id="readerContent"></div>
            </div>
            <dialog id="exploreViewer" aria-label="Explore reading view">
                <div className="explore-viewer-top">
                    <button type="button" className="secondary" id="exploreClose">
                        ‹ Explore
                    </button>
                    <strong>Read &amp; discover</strong>
                    <span id="exploreViewerIndex" className="small">
                        1 / 1
                    </span>
                </div>
                <div
                    id="exploreViewerScroll"
                    tabIndex={0}
                    aria-label="Read the current Explore item"
                ></div>
                <div className="explore-viewer-bottom">
                    <button type="button" className="secondary" id="explorePrev">
                        ‹ Previous
                    </button>
                    <span>Swipe at the end</span>
                    <button type="button" className="secondary" id="exploreNext">
                        Next ›
                    </button>
                </div>
            </dialog>
            <dialog id="v18SunnahGuide" aria-labelledby="v18SunnahTitle">
                <div className="explore-viewer-top">
                    <button type="button" className="secondary" id="v18SunnahClose">‹ Home</button>
                    <strong id="v18SunnahTitle"></strong>
                    <span></span>
                </div>
                <div id="v18SunnahBody"></div>
                <div className="v18-guide-actions">
                    <button type="button" className="primary" id="v18SunnahRead">Open duas &amp; dhikr</button>
                </div>
            </dialog>
            <dialog id="journeyGuide" aria-label="Learn the prayer">
                <div className="explore-viewer-top">
                    <button className="secondary" type="button" id="journeyGuideClose">
                        ‹ Home
                    </button>
                    <strong>Learn before Salah</strong>
                    <span></span>
                </div>
                <div id="journeyGuideBody"></div>
            </dialog>
            <div id="yas-runtime-error" role="alert" hidden>
                Could not load the app. Please <a href="/">reload the application</a>.
            </div>
            <Script
                nonce={nonce}
                src="/yas-runtime.js"
                strategy="afterInteractive"
                onError={() => {
                    document.querySelector(".welcome-splash")?.remove();
                    document.getElementById("yas-runtime-error")?.removeAttribute("hidden");
                }}
            />
        </>
    );
}
