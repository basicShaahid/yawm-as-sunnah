import { NextResponse, type NextRequest } from "next/server";
export function proxy(request: NextRequest) {
    const nonce = crypto.randomUUID().replaceAll("-", "");
    const dev = process.env.NODE_ENV !== "production";
    const policy = [
        "default-src 'self'",
        "script-src 'self' 'nonce-" + nonce + "'" + (dev ? " 'unsafe-eval'" : ""),
        "script-src-attr 'none'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob:",
        "font-src 'self' data:",
        "connect-src 'self' https://cdn.jsdelivr.net" + (dev ? " ws: wss:" : ""),
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "frame-src 'none'",
        "worker-src 'self'",
        "manifest-src 'self'",
    ].join("; ");
    const headers = new Headers(request.headers);
    headers.set("x-nonce", nonce);
    headers.set("Content-Security-Policy", policy);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set("Content-Security-Policy", policy);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
}
export const config = { matcher: ["/"] };
