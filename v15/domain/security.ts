// Validate navigation targets and stored data at trust boundaries.
export function httpsLink(value: unknown): string {
    if (typeof value !== "string") return "#";
    try {
        const url = new URL(value);
        return url.protocol === "https:" && !url.username && !url.password ? url.href : "#";
    } catch {
        return "#";
    }
}
export function validTimezone(value: unknown, fallback: string): string {
    if (typeof value !== "string" || value.length > 100) return fallback;
    try {
        new Intl.DateTimeFormat("en", { timeZone: value });
        return value;
    } catch {
        return fallback;
    }
}
export function safeRoute<T extends string>(
    routes: Record<string, T>,
    hash: string,
    fallback: T,
): T {
    const key = hash.replace(/^#/, "");
    return Object.hasOwn(routes, key) ? routes[key] : fallback;
}
