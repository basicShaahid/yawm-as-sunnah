import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
// Print only dependency metadata, not environment variables or full process output.
const productionOnly = process.argv.includes("--production");
const gate = process.argv.includes("--gate");
const args = [
    "audit",
    "--json",
    "--registry=https://registry.npmjs.org/",
    "--prefer-online",
    ...(productionOnly ? ["--omit=dev"] : []),
];
const result = spawnSync("npm", args, {
    encoding: "utf8",
    timeout: 90000,
    maxBuffer: 8 * 1024 * 1024,
});
let report;
try {
    report = JSON.parse(result.stdout);
} catch {
    console.error("SECURITY AUDIT UNAVAILABLE: npm returned no usable report.");
    process.exit(gate ? 1 : 0);
}
if (report.error || !report.metadata?.vulnerabilities || result.error || result.status === null) {
    console.error("SECURITY AUDIT UNAVAILABLE: registry did not return advisory metadata.");
    process.exit(gate ? 1 : 0);
}
console.log(
    "SECURITY AUDIT " +
        (productionOnly ? "production" : "all") +
        ": " +
        JSON.stringify(report.metadata.vulnerabilities),
);
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
for (const [name, v] of Object.entries(report.vulnerabilities || {})) {
    const versions = (v.nodes || []).map((n) => lock.packages?.[n]?.version).filter(Boolean);
    console.log(
        "SECURITY FINDING " +
            JSON.stringify({
                name,
                severity: v.severity,
                versions,
                range: v.range,
                direct: v.isDirect,
                via: v.via.map((a) =>
                    typeof a === "string"
                        ? a
                        : { title: a.title, url: a.url, range: a.range, severity: a.severity },
                ),
                fix: v.fixAvailable,
            }),
    );
}
if (gate && (report.metadata.vulnerabilities.critical || report.metadata.vulnerabilities.high))
    process.exitCode = 1;
// A nonzero audit status with no reported findings is an operational error.
if (gate && result.status !== 0 && !report.metadata.vulnerabilities.total) process.exitCode = 1;
