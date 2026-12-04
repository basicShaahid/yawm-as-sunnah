import {spawnSync} from "node:child_process";
import {existsSync,readFileSync,writeFileSync,mkdtempSync,copyFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createHash} from "node:crypto";
const registry="--registry=https://registry.npmjs.org/";
function run(args,cwd=process.cwd()){
 const r=spawnSync("npm",[...args,registry,"--prefer-online"],{cwd,encoding:"utf8",timeout:180000,maxBuffer:12*1024*1024});
 if(r.status!==0){console.error("Dependency installation failed: "+args[0]+" ("+String(r.status)+")");console.error((r.stderr||"").slice(-3000));process.exit(1);}
 return r.stdout;
}
// First run only: resolve in a clean directory so the lock includes optional
// packages for every supported platform, not only the current cached machine.
if(!existsSync("package-lock.json")){
 const tmp=mkdtempSync(join(tmpdir(),"yas-lock-"));
 try{copyFileSync("package.json",join(tmp,"package.json"));run(["install","--package-lock-only","--ignore-scripts","--no-audit"],tmp);copyFileSync(join(tmp,"package-lock.json"),"package-lock.json");}
 finally{rmSync(tmp,{recursive:true,force:true});}
}
const lock=JSON.parse(readFileSync("package-lock.json","utf8"));
if(lock.lockfileVersion!==3||!lock.packages?.[""])throw new Error("Expected npm v3 lockfile");
for(const [name,p] of Object.entries(lock.packages)){
 if(!name)continue;
 // npm marks dependencies bundled inside a parent tarball as inBundle.
 // Those bytes are covered by the integrity of the nearest downloaded parent.
 let checked=p,parent=name;
 if(p.inBundle===true&&!p.resolved&&!p.integrity){
  while(checked?.inBundle===true&&parent.includes("/node_modules/")){
   parent=parent.slice(0,parent.lastIndexOf("/node_modules/"));checked=lock.packages[parent];
  }
 }
 if(!checked?.resolved||!checked.integrity||!/^https:\/\/registry\.npmjs\.org\//.test(checked.resolved)||p.link)throw new Error("Non-registry or unverified package: "+name);
 const u=new URL(checked.resolved);if(u.username||u.password||u.search||u.hash)throw new Error("Unexpected registry URL");
}
const out=run(["ci","--json"]);
try{const result=JSON.parse(out);console.log("INSTALL AUDIT "+JSON.stringify(result.audit?.metadata?.vulnerabilities||result.audit?.vulnerabilities||result.vulnerabilities||null));}catch{console.log("Install completed; no structured installation audit summary.");}
if(process.env.YAS_CAPTURE_LOCK==="1"){
 const value=JSON.stringify(lock);
 const parts=value.match(/[\s\S]{1,3500}/g)||[];
 console.log("YAS_LOCK_META "+JSON.stringify({parts:parts.length,length:value.length,sha256:createHash("sha256").update(value).digest("hex")}));
 for(let i=0;i<parts.length;i++)console.log("YAS_LOCK_PART "+String(i).padStart(3,"0")+" "+JSON.stringify(parts[i]));
}
