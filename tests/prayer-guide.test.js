import { describe, it, expect } from "vitest";
import { prayerGuides } from "../src/data/prayer-guide.ts";
import { prayerGuideHTML } from "../src/ui/prayer-guide.js";
describe("prayer guide source content", () => {
    for (const id of Object.keys(prayerGuides))
        it("renders " + id, () => {
            const html = prayerGuideHTML(
                { id, guide: id, kind: "Prayer" },
                {
                    escape: String,
                    source: (...x) => x.join(" "),
                    proofHTML: () => "",
                    prefs: { translit: true, translation: true },
                },
            );
            expect(html).toContain("When to pray");
            expect(html).toContain("التَّحِيَّاتُ");
        });
});
