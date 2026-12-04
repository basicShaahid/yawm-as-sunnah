import type { NextConfig } from "next";

// The statically rendered Next.js shell uses inline hydration scripts.
// Keep inline compatibility for now; prohibit eval and third-party scripts in production.
const production=process.env.NODE_ENV==="production";
const policy=[
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'"+(production?"":" 'unsafe-eval'"),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://cdn.jsdelivr.net"+(production?"":" ws: wss:"),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'none'",
  "worker-src 'self'",
  "manifest-src 'self'"
].join("; ");
const config:NextConfig={
  reactStrictMode:true,
  poweredByHeader:false,
  async headers(){return [
    {source:"/:path*",headers:[
      {key:"Content-Security-Policy",value:policy},
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Referrer-Policy",value:"no-referrer"},
      {key:"Permissions-Policy",value:"geolocation=(self), camera=(), microphone=(), payment=(), usb=()"},
      {key:"Cross-Origin-Opener-Policy",value:"same-origin"},
      ...(production?[{key:"Strict-Transport-Security",value:"max-age=31536000"}]:[])
    ]},
    {source:"/sw.js",headers:[{key:"Cache-Control",value:"no-cache, no-store, must-revalidate"}]}
  ]},
  async redirects(){return [{source:"/index.html",destination:"/",permanent:false},{source:"/legacy/index.html",destination:"/",permanent:false}]}
};
export default config;
