import { build } from "esbuild";
import { mkdir, cp, readFile, writeFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
await mkdir("public", { recursive: true });
await cp("styles", "public/styles", { recursive: true });
for (const name of ["favicon.svg", "icon.svg", "icon-192.png", "icon-512.png"])
    await cp(name, "public/" + name);
const manifest = JSON.parse(await readFile("manifest.json", "utf8"));
manifest.start_url = "/";
manifest.scope = "/";
manifest.id = "/";
await writeFile("public/manifest.json", JSON.stringify(manifest, null, 2));
await build({
    entryPoints: ["v15/runtime/entry.ts"],
    bundle: true,
    platform: "browser",
    format: "iife",
    target: ["es2022"],
    jsx: "automatic",
    minify: true,
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    outfile: "public/yas-runtime.js",
    legalComments: "linked",
});
const styles = (await readdir("styles"))
    .filter((x) => x.endsWith(".css"))
    .map((x) => "/styles/" + x);
const files = [
    "/yas-runtime.js",
    "/manifest.json",
    "/favicon.svg",
    "/icon.svg",
    "/icon-192.png",
    "/icon-512.png",
    ...styles,
];
const hash = createHash("sha256");
for (const file of files) hash.update(await readFile("public" + file));
hash.update(process.env.VERCEL_GIT_COMMIT_SHA || "local");
const cache = "yawm-sunnah-v15-" + hash.digest("hex").slice(0, 12);
const worker = `const CACHE=${JSON.stringify(cache)},CORE=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);const response=await fetch('/',{cache:'reload'});if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw Error('Unable to cache application shell');const html=await response.clone().text();const urls=[...new Set([...html.matchAll(/\\/_next\\/static\\/[A-Za-z0-9_./%~+@-]+\\.(?:js|css)/g)].map(m=>m[0]))];await c.addAll([...CORE,...urls]);await c.put('/',response);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('yawm-sunnah-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const url=new URL(e.request.url);if(e.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/legacy/')||url.pathname.startsWith('/api/'))return;const path=url.pathname;const root=e.request.mode==='navigate'&&(path==='/'||path==='/index.html');const asset=CORE.includes(path)||path.startsWith('/_next/static/');if(!root&&!asset)return;e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request);if(r.ok&&!r.redirected&&(!root||(!url.search&&r.headers.get('content-type')?.includes('text/html'))))await c.put(root?'/':e.request,r.clone());return r}catch{return (await c.match(root?'/':e.request))||(asset?await c.match(path):null)||Response.error()}})())});
`;
await writeFile("public/sw.js", worker);
