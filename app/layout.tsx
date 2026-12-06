import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
    title: "Yawm as-Sunnah — Your daily companion",
    description: "A day following the Sunnah",
    manifest: "/manifest.json",
    icons: {
        icon: [
            { url: "/favicon.svg", type: "image/svg+xml" },
            { url: "/icon-192.png", type: "image/png" },
        ],
        apple: "/icon-192.png",
    },
};
export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: "#183e32",
};
const styles = [
    "app",
    "home",
    "home.desktop",
    "home.mobile",
    "polish",
    "discovery",
    "settings",
    "experience",
    "explore",
    "navigation",
    "journey",
];
export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                {styles.map((name) => (
                    <link key={name} rel="stylesheet" href={"/styles/" + name + ".css"} />
                ))}
            </head>
            <body className="dark">{children}</body>
        </html>
    );
}
