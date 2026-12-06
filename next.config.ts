import type { NextConfig } from "next";

// HTML receives a per-request nonce from proxy.ts; static resources use their own headers.
const production = process.env.NODE_ENV === "production";
const config: NextConfig = {
    reactStrictMode: true,
    poweredByHeader: false,
    async headers() {
        return [
            {
                source: "/:path*",
                headers: [
                    { key: "X-Content-Type-Options", value: "nosniff" },
                    { key: "X-Frame-Options", value: "DENY" },
                    { key: "Referrer-Policy", value: "no-referrer" },
                    {
                        key: "Permissions-Policy",
                        value: "geolocation=(self), camera=(), microphone=(), payment=(), usb=()",
                    },
                    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
                    ...(production
                        ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
                        : []),
                ],
            },
            {
                source: "/sw.js",
                headers: [
                    { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
                    {
                        key: "Content-Security-Policy",
                        value: "default-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'",
                    },
                ],
            },
        ];
    },
    async redirects() {
        return [
            { source: "/index.html", destination: "/", permanent: false },
            { source: "/legacy/index.html", destination: "/", permanent: false },
        ];
    },
};
export default config;
