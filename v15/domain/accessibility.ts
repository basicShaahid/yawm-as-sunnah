export type ReadingPreferences = { font?: number; visualEffects?: boolean };
export function readingPreferences(p: ReadingPreferences) {
    const font =
        typeof p.font === "number" && Number.isFinite(p.font)
            ? Math.min(48, Math.max(42, p.font))
            : 42;
    return { font, animate: p.visualEffects === true };
}
// The same explicit-count handlers and completion guards are used in both modes.
export function tapCounter(target: number | null | undefined, count: number): string {
    if (!target || !Number.isInteger(target) || target < 1) return "";
    const n = Math.max(0, Math.min(target, Math.floor(Number.isFinite(count) ? count : 0))),
        complete = n >= target;
    return (
        '<div class="gr-count tap tap-count ' +
        (complete ? "complete" : "") +
        '" id="grCount"><div class="gr-countinfo"><div id="grCountLabel" class="gr-countnum" role="status" aria-live="polite">' +
        n +
        " <small>/ " +
        target +
        '</small></div><div class="gr-mini-progress" aria-hidden="true"><i style="width:' +
        (100 * n) / target +
        '%"></i></div><p class="gr-hint">' +
        (complete ? "Count reached" : "Recite, then tap once") +
        '</p><button class="gr-tap" id="grPlus" ' +
        (complete ? "disabled" : "") +
        ">" +
        (complete ? "Count complete" : "Tap to count") +
        '</button><div class="gr-count-actions"><button id="grMinus" aria-label="Undo one count" ' +
        (n === 0 ? "disabled" : "") +
        '>Undo</button><button id="grReset" aria-label="Reset counter">Reset</button></div></div></div>'
    );
}
