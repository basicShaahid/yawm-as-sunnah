// Original decorative category illustrations; the text label remains accessible.
const shapes = {
    "Morning adhkar": '<path d="M3 21h26M7 17a9 9 0 0 1 18 0M16 3v4M4 8l4 4m20-4-4 4"/>',
    "Evening adhkar": '<path d="M3 21h26M7 17a9 9 0 0 1 18 0M16 3v9m-4-4 4 4 4-4"/>',
    "After Salah": '<path d="M7 28V13l9-9 9 9v15zM12 28V15l4-4 4 4v13M4 28h24"/>',
    "Before sleep": '<path d="M20 3a12 12 0 1 0 9 19A12 12 0 0 1 20 3zM26 3v6m-3-3h6"/>',
    "Night worship & Tahajjud":
        '<path d="M20 3a10 10 0 1 0 8 15A10 10 0 0 1 20 3zM8 29h16M11 29v-7l5-4 5 4v7"/>',
    "Praises of Allah":
        '<circle cx="16" cy="14" r="10" stroke-dasharray="1 5" stroke-width="4"/><path d="M16 24v6m-2 0h4"/>',
    "Qur’anic duas":
        '<path d="M16 7C11 3 7 3 3 5v20c5-2 9-1 13 3 4-4 8-5 13-3V5c-4-2-8-2-13 2zm0 0v21M7 10l5 1M20 11l5-1"/>',
    "Sunnah duas": '<path d="M6 4h20v24H6zM10 9h12M10 14h12M10 19h7m3 5 2 2 5-6"/>',
    Forgiveness: '<path d="M16 27 5 16C-2 5 11 1 16 10 21 1 34 5 27 16zM12 18l3 3 6-7"/>',
    "Friday & salawat":
        '<path d="M3 29h26M7 29V16l9-7 9 7v13M16 3v6M13 29v-9h6v9M4 9v20M28 9v20"/>',
    "Waking up": '<circle cx="16" cy="17" r="10"/><path d="M16 10v7l4 3M4 3l5 4M28 3l-5 4"/>',
    "Lavatory & wudu":
        '<path d="M16 3S6 15 6 21a10 10 0 0 0 20 0C26 15 16 3 16 3zM11 22c0 3 2 5 5 5"/>',
    Home: '<path d="m3 15 13-11 13 11M7 13v15h18V13M13 28V18h6v10"/>',
    "Adhan & mosque": '<path d="M3 29h26M7 29V14l9-8 9 8v15M13 29v-9h6v9M16 1v5M3 9v20M29 9v20"/>',
    "Food & drink": '<path d="M4 3v9c0 5 8 5 8 0V3M8 3v26M23 3c-5 5-6 11-4 16h6V3zM25 19v10"/>',
    Travel: '<path d="m3 17 12-3L20 3l4 1-2 10 7 4v3l-10-2-5 10-3-1 2-10-10 2z"/>',
    Sneezing:
        '<path d="M7 26c0-6 3-8 7-11 3-2 5-5 5-10M19 15l7-3M20 20h8M18 25l6 4"/><circle cx="7" cy="8" r="3"/>',
    "Health & protection":
        '<path d="M16 3l12 5v9c0 6-6 11-12 13C10 28 4 23 4 17V8zM16 10v12m-6-6h12"/>',
    "Hardship & ease": '<path d="m3 26 9-14 7 10 5-7 5 11zM24 3v7M20 6h8"/>',
    Family: '<circle cx="11" cy="9" r="4"/><circle cx="23" cy="10" r="3"/><path d="M3 28v-5c0-9 16-9 16 0v5M20 28v-5c0-6 9-6 9 0v5"/>',
    Nature: '<path d="M5 23C4 9 14 5 28 4 28 18 20 27 5 23zM4 29 22 11M12 21v-8M18 15h7"/>',
    Ramadan: '<path d="M18 3a11 11 0 1 0 9 18A11 11 0 0 1 18 3zM24 4v6m-3-3h6M7 29h18"/>',
    "Other supplications": '<path d="M4 12h24v16H4zM4 12l12-8 12 8M10 18h12M10 23h8"/>',
    "Entries awaiting verification":
        '<circle cx="14" cy="14" r="9"/><path d="m21 21 8 8M14 9v5m0 4h.1"/>',
};
export function categoryIcon(title) {
    return (
        '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        (shapes[title] || shapes["Other supplications"]) +
        "</svg>"
    );
}
