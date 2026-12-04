import type { NextConfig } from "next";
const config: NextConfig={reactStrictMode:true,async redirects(){return [{source:"/index.html",destination:"/",permanent:false},{source:"/legacy/index.html",destination:"/",permanent:false}]}};
export default config;
