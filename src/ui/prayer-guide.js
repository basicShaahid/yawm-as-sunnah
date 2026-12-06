import { prayerGuides, phrases, steps } from "../data/prayer-guide.ts";

export function prayerGuideHTML(item, { escape: e, source, proofHTML, prefs }) {
    const g = prayerGuides[item.guide];
    if (!g) return "";
    const ref = (book, num) =>
        book === "quran"
            ? '<a href="https://quran.com/' +
              e(num.replace(":", "/")) +
              '" target="_blank" rel="noopener">Qur’an ' +
              e(num) +
              "</a>"
            : source(book, num);
    const ph = (i) => {
        const [title, arab, latin, meaning, book, num] = phrases[i];
        return (
            '<div class="guide-phrase"><strong>' +
            e(title) +
            '</strong><div class="guide-arab" lang="ar" dir="rtl">' +
            e(arab) +
            "</div>" +
            (prefs.translit ? '<p class="guide-latin">' + e(latin) + "</p>" : "") +
            (prefs.translation ? "<p>" + e(meaning) + "</p>" : "") +
            '<div class="small">' +
            ref(book, num) +
            "</div></div>"
        );
    };
    const pattern =
        g.count === 1
            ? "Follow your teacher’s Witr form; the common recitations below are for reference, not a complete Witr method."
            : g.count === 2
              ? "Rakʿah 1: standing, rukuʿ and two sujud. Rakʿah 2: repeat, then final sitting and salam."
              : g.count === 3
                ? "First two rakʿahs, first tashahhud, third rakʿah, final sitting and salam."
                : "First two rakʿahs, first tashahhud, third and fourth rakʿahs, final sitting and salam.";
    return (
        '<div class="journey-guide"><div class="journey-guide-intro"><span class="tag">' +
        e(item.kind) +
        "</span><h2>" +
        e(g.title) +
        "</h2><h3>When to pray</h3><p>" +
        e(g.when) +
        "</p><h3>How many rakʿahs?</h3><p>" +
        e(g.units) +
        '</p><p class="guide-note">' +
        e(g.note) +
        '</p><p class="guide-note">Study before performing Salah. This is a common teaching pattern, not a full fiqh manual. Follow your imam or qualified teacher for details and differences.</p></div><section class="guide-structure"><h3>Prayer structure</h3><p>' +
        e(pattern) +
        "</p></section>" +
        (item.guide === "fajr-before"
            ? '<details class="guide-step" open><summary>Reported Sunnah recitations for Fajr</summary><p>After Al-Fatihah in the first rakʿah:</p>' +
              ph(12) +
              "<p>After Al-Fatihah in the second rakʿah:</p>" +
              ph(13) +
              source("muslim", "726") +
              "</details>"
            : "") +
        (item.guide === "night"
            ? '<details class="guide-step"><summary>Special opening dua for night prayer</summary><p>Ibn Abbas reported a longer opening supplication for Tahajjud. It praises Allah, affirms His promises and asks forgiveness. This is optional; the common opening supplication below is another choice.</p>' +
              source("bukhari", "1120") +
              proofHTML("bukhari", "1120") +
              "</details>"
            : "") +
        '<section class="guide-steps"><h3>What to say, step by step</h3>' +
        steps
            .map(
                ([title, instruction, ids], i) =>
                    '<details class="guide-step" ' +
                    (i === 0 ? "open" : "") +
                    '><summary><span class="guide-step-number">' +
                    (i + 1) +
                    "</span>" +
                    e(title) +
                    '</summary><div class="guide-step-body"><p>' +
                    e(instruction) +
                    "</p>" +
                    ids.map(ph).join("") +
                    "</div></details>",
            )
            .join("") +
        '</section><details class="guide-step"><summary>Evidence & references</summary><div class="guide-step-body">' +
        g.refs
            .map(
                ([book, num]) =>
                    "<div><p>" +
                    ref(book, num) +
                    "</p>" +
                    (book !== "quran" ? proofHTML(book, num) : "") +
                    "</div>",
            )
            .join("") +
        '</div></details><p class="small">Only record completion after you actually pray. The app does not certify prayer validity.</p><button class="primary guide-confirm" data-journey-confirm="' +
        e(item.id) +
        '">' +
        (item.done ? "Return to journey" : "I have completed this prayer") +
        "</button></div>"
    );
}
