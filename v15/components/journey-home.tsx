import { motion } from "motion/react";
import {
    MapPin,
    Clock,
    BedDouble,
    Sunrise,
    Utensils,
    Plane,
    House,
    Droplets,
    HeartHandshake,
    DoorOpen,
} from "lucide-react";
import {
    dailyOrder,
    visibleJourney,
    journeyReady,
    type JourneyItem,
    type Plan,
} from "../domain/journey";
import { names, type ClockState } from "../domain/prayer";
import { cityLabel } from "../domain/locations";
type Props = {
    s: ClockState;
    items: JourneyItem[];
    occasions?: { id: string; title: string; desc: string; plan: Plan; done: boolean }[];
    periodLabel: (stage: string, s: ClockState) => string;
    fmt: (n: number) => string;
    clock: (n: number) => string;
    duration: (n: number) => string;
    preview: boolean;
    animate: boolean;
    locationLabel?: string;
    locationMessage?: string;
    cityNames?: string[];
};
export function JourneyHome({
    s,
    items,
    occasions = [],
    periodLabel,
    fmt,
    clock,
    duration,
    preview,
    animate,
    locationLabel = "",
    locationMessage = "",
    cityNames = [],
}: Props) {
    const { primary, secondary, more, review } = visibleJourney(items);
    const upcoming =
        Number.isFinite(s.upcomingMin) && Number.isFinite(s.min)
            ? duration(Math.max(0, s.upcomingMin - s.min))
            : "";
    const isNight = ["Night worship", "Tahajjud"].includes(s.stage);
    const extra: JourneyItem = {
        id: "extra",
        key: "extra",
        title: "Additional Sunnah & duas",
        kind: "Optional remembrance",
        optional: true,
        done: false,
    };
    const focus = primary || extra,
        companions = secondary.slice();
    for (const item of review
        .filter((x) => x.done)
        .slice()
        .reverse()) {
        if (companions.length >= 2) break;
        companions.push(item);
    }
    if (companions.length < 2 && focus !== extra) companions.push(extra);
    const reviews = review.filter((x) => !companions.some((c) => c.id === x.id));
    const circle = (x: JourneyItem, large = false) => {
        const additional = x.id === "extra",
            ready = journeyReady(x, items),
            desc = x.done
                ? "Completed"
                : x.skipped
                  ? "Not selected"
                  : !additional && !ready
                    ? "After prayer"
                    : x.remaining !== undefined
                      ? x.remaining + " remaining"
                      : x.kind;
        const percent = x.done
            ? 100
            : x.plan
              ? Math.round(
                    (100 * ((x.total || 0) - (x.remaining || 0))) / Math.max(1, x.total || 0),
                )
              : 0;
        const glyph = additional
            ? "extra"
            : x.done
              ? "complete"
              : x.plan
                ? "dhikr"
                : ["night", "witr"].includes(x.guide || "")
                  ? "night"
                  : "prayer";
        return (
            <button
                key={x.key}
                type="button"
                className={
                    "journey-orb " +
                    (large ? "orb-main" : "orb-small") +
                    (x.done
                        ? " orb-complete"
                        : ready
                          ? " orb-ready"
                          : additional
                            ? " orb-extra"
                            : " orb-waiting")
                }
                {...(additional
                    ? { "data-y14-more": "1" }
                    : x.plan
                      ? { "data-journey-plan": x.id }
                      : { "data-journey-prayer": x.id })}
                aria-label={x.title + " · " + (ready ? "Available now" : desc)}
            >
                <svg className="orb-ring" viewBox="0 0 100 100" aria-hidden="true">
                    <circle cx="50" cy="50" r="47" className="orb-track" />
                    {percent > 0 && (
                        <circle
                            cx="50"
                            cy="50"
                            r="47"
                            className="orb-fill"
                            pathLength="100"
                            strokeDasharray={percent + " 100"}
                        />
                    )}
                </svg>
                <span className="orb-copy">
                    <svg
                        className="orb-icon"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        {glyph === "complete" ? (
                            <path d="m4 12 5 5L20 6" />
                        ) : glyph === "night" ? (
                            <path d="M15 2a10 10 0 1 0 7 15A10 10 0 0 1 15 2z" />
                        ) : glyph === "prayer" ? (
                            <path d="M4 22V9l8-7 8 7v13zM9 22v-8l3-3 3 3v8" />
                        ) : glyph === "dhikr" ? (
                            <>
                                <circle
                                    cx="12"
                                    cy="10"
                                    r="7"
                                    strokeDasharray="1 3"
                                    strokeWidth="3"
                                />
                                <path d="M12 17v5" />
                            </>
                        ) : (
                            <path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7z" />
                        )}
                    </svg>
                    <strong>{x.title}</strong>
                    <span className="orb-description">{desc}</span>
                    <span className="orb-link">
                        {additional
                            ? "Explore ›"
                            : x.done
                              ? "Review ›"
                              : !ready
                                ? "When you have prayed ›"
                                : x.plan
                                  ? "Read & recite ›"
                                  : "Learn & pray ›"}
                    </span>
                </span>
            </button>
        );
    };
    const row = (x: JourneyItem) => (
        <button
            key={x.key}
            type="button"
            className={"orb-list-row " + (x.done ? "orb-row-complete" : "")}
            {...(x.plan ? { "data-journey-plan": x.id } : { "data-journey-prayer": x.id })}
        >
            <span>
                <strong>{x.title}</strong>
                <small>{x.done ? "Completed" : x.skipped ? "Not selected" : x.kind}</small>
            </span>
            <span aria-hidden="true">›</span>
        </button>
    );
    const intro = !s.t.valid
        ? "Set your location to begin."
        : isNight
          ? "A quiet time for night worship. Prepare for Fajr when its time arrives."
          : primary
            ? "Continue your worship journey, one step at a time."
            : "Alhamdulillah. Continue with optional remembrance if you wish.";
    const occasionsQuick = [
        { label: "Before sleep", category: "Before sleep", Icon: BedDouble },
        { label: "Waking up", category: "Waking up", Icon: Sunrise },
        { label: "Food & drink", category: "Food & drink", Icon: Utensils },
        { label: "Travelling", category: "Travel", Icon: Plane },
        { label: "Leaving home", category: "Home", Icon: House },
        { label: "Wudu & lavatory", category: "Lavatory & wudu", Icon: Droplets },
        { label: "Hardship & ease", category: "Hardship & ease", Icon: HeartHandshake },
        { label: "At the mosque", category: "Adhan & mosque", Icon: DoorOpen },
    ];
    return (
        <div className="journey-home worship-home y14-home v16-home">
            <section className="y14-greet">
                <p className="y14-salam" lang="ar" dir="rtl">
                    السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
                </p>
                <h1>Yawm as-Sunnah</h1>
                <p>{intro}</p>
            </section>
            {s.t.valid ? (
                <section className="v16-current" aria-label="Current worship period">
                    <div>
                        <span className="v16-overline">
                            <span className="live-dot"></span>
                            {preview ? "Test preview" : "Current worship period"}
                        </span>
                        <h2>{periodLabel(s.stage, s)}</h2>
                        <p id="journeyNext">
                            {s.stage === "Fajr"
                                ? "Sunrise · " +
                                  fmt(s.t.Sunrise) +
                                  " · " +
                                  duration(Math.max(0, s.t.Sunrise - s.min)) +
                                  " remaining"
                                : s.upcoming +
                                  " · " +
                                  fmt(s.upcomingMin) +
                                  " · " +
                                  upcoming +
                                  " remaining"}
                        </p>
                    </div>
                    <div className="v16-current-clock">
                        <Clock aria-hidden="true" size={23} />
                        <b id="clock">{clock(s.min)}</b>
                    </div>
                </section>
            ) : (
                <section className="home-timetable location-setup v16-setup">
                    <MapPin aria-hidden="true" size={27} />
                    <h2>Set your prayer location</h2>
                    <p>Prayer times follow your location. No account is needed.</p>
                    <button type="button" className="primary" data-use-location="">
                        Use my current location
                    </button>
                    <p className="small" data-location-status="" role="status">
                        {locationMessage}
                    </p>
                    <details className="journey-fold">
                        <summary>Choose a city instead</summary>
                        <label htmlFor="v16City">City</label>
                        <select id="v16City" defaultValue="">
                            <option value="">Select a city</option>
                            {cityNames.map((city) => (
                                <option key={city} value={city}>
                                    {cityLabel(city)}
                                </option>
                            ))}
                        </select>
                        <button type="button" className="primary" data-v16-city="" disabled>
                            Use this city
                        </button>
                        <button type="button" className="secondary" data-nav="Settings">
                            Other location options
                        </button>
                    </details>
                </section>
            )}
            <div className="journey-layout">
                <div className="journey-main-column">
                    {s.t.valid && (
                        <motion.section
                            className="journey-now"
                            initial={animate ? { opacity: 0.65, y: 8 } : false}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: animate ? 0.25 : 0 }}
                        >
                            <div className="journey-section-heading">
                                <h2>{primary ? "Your next step" : "Continue remembering Allah"}</h2>
                            </div>
                            <div className="journey-orbit">
                                <div className="orb-primary-slot">
                                    {circle(focus, true)}
                                    {primary && !primary.plan && !primary.done && (
                                        <div className="orb-actions">
                                            <button
                                                type="button"
                                                className="primary"
                                                data-journey-done={primary.id}
                                            >
                                                I have prayed
                                            </button>
                                            {primary.optional && (
                                                <button
                                                    type="button"
                                                    className="secondary"
                                                    data-journey-skip={primary.id}
                                                >
                                                    Not now
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div className="orb-companions">
                                    {companions.map((x) => circle(x))}
                                </div>
                            </div>
                            {more.length > 0 && (
                                <details className="journey-fold">
                                    <summary>More for this period ({more.length})</summary>
                                    {more.map(row)}
                                </details>
                            )}
                            {reviews.length > 0 && (
                                <details className="journey-fold">
                                    <summary>
                                        Review completed or skipped ({reviews.length})
                                    </summary>
                                    {reviews.map(row)}
                                </details>
                            )}
                        </motion.section>
                    )}
                    {s.t.valid && (
                        <>
                            {isNight && (
                                <p className="journey-upcoming">
                                    Fajr Sunnah begins after true dawn, before Fajr Salah.
                                </p>
                            )}
                        </>
                    )}
                    {occasions.length > 0 && (
                        <details className="journey-fold">
                            <summary>When it applies to you</summary>
                            {occasions.map((x) => (
                                <button
                                    key={x.id}
                                    type="button"
                                    className="orb-list-row"
                                    data-journey-occasion={x.id}
                                >
                                    <span>
                                        <strong>{x.title}</strong>
                                        <small>{x.desc}</small>
                                    </span>
                                    <span>›</span>
                                </button>
                            ))}
                        </details>
                    )}
                </div>
                <details className="journey-fold journey-day">
                    <summary>Daily Sunnah timeline</summary>
                    {dailyOrder.map(([period, ...tasks]) => (
                        <div className="journey-period" key={period}>
                            <strong>{period}</strong>
                            <p>{tasks.join(" · ")}</p>
                        </div>
                    ))}
                    <p className="small">
                        Overview only. Optional worship is never a prerequisite to obligatory Salah.
                    </p>
                </details>
            </div>
            <details className="journey-fold v16-quick">
                <summary>Everyday duas</summary>
                <p className="small">Choose the occasion that applies to you.</p>
                <div className="v16-occasion-grid">
                    {occasionsQuick.map(({ label, category, Icon }) => (
                        <button type="button" key={category} data-v16-occasion={category}>
                            <Icon aria-hidden="true" size={23} />
                            <span>{label}</span>
                        </button>
                    ))}
                </div>
            </details>
            {s.t.valid && (
                <details className="journey-fold v16-times">
                    <summary>Today’s prayer times</summary>
                    <div className="home-times-heading">
                        <span className="home-location-label">{locationLabel}</span>
                        <button type="button" className="home-times-link" data-use-location="">
                            Refresh location
                        </button>
                        <button type="button" className="home-times-link" data-nav="Salah">
                            Prayer guide ›
                        </button>
                    </div>
                    <div className="home-times-grid">
                        {names.map((p) => (
                            <div
                                key={p}
                                className={"home-time " + (s.stage === p ? "current" : "")}
                            >
                                <span>{p}</span>
                                <strong>{fmt(s.t[p])}</strong>
                            </div>
                        ))}
                    </div>
                    <p className="location-status small" data-location-status="" role="status">
                        {locationMessage}
                    </p>
                </details>
            )}
            <p className="y13-foot">
                Study before prayer. Prayer times are estimates; qualified scholarly review pending.
            </p>
        </div>
    );
}
