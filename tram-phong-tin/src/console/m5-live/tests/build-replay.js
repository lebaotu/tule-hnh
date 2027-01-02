"use strict";
// Reproducible temporary UI-only static harness. The gateway never serves this.
const fs=require("node:fs"),path=require("node:path");
const [fixturePath,outPath]=process.argv.slice(2);
if(!fixturePath||!outPath)throw Error("Usage: node build-replay.js <recorded synthetic JSON> <new temp directory>");
const fixture=JSON.parse(fs.readFileSync(fixturePath,"utf8"));
if(fixture.format!=="m52-synthetic-response-replay-v1"||fixture.fixture_only!==true)throw Error("Synthetic fixture only");
const scrub=v=>Array.isArray(v)?v.map(scrub):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,/jti|token|password|device_secret|enrollment_code/i.test(k)?"[synthetic-redacted]":scrub(x)])):v;
const dir=path.resolve(outPath),dest=path.join(dir,"dist","m5-live");
fs.mkdirSync(dest,{recursive:true});
fs.mkdirSync(path.join(dir,".openai"),{recursive:true});
fs.writeFileSync(path.join(dir,".openai","hosting.json"),JSON.stringify({static:{directory:"dist"}}));
let h=require("../build").renderShell().replace(/Dùng API Hub thật trong môi trường loopback cô lập, thiết bị và dữ liệu giả\. OS thật và WAN bị khóa\./g,"Phát lại phản hồi Hub đã ghi trong kiểm thử giả lập; không kết nối Hub ở trang này.").replace('<script src="/m5-live/live.js" defer>','<script src="/m5-live/fixture.js"></script><script src="/m5-live/replay.js"></script><script src="/m5-live/live.js" defer>');
h=h.replace("Trạm thử nghiệm M5.2 · API Hub loopback · Không điều khiển máy thật.","Kiểm giao diện M5.2 · Phát lại dữ liệu giả · Không kết nối Hub.");
fs.writeFileSync(path.join(dest,"index.html"),h);
fs.writeFileSync(path.join(dest,"fixture.js"),"window.M52_REPLAY="+JSON.stringify(scrub(fixture))+";");
for(const n of ["live.css","live.js"])fs.copyFileSync(path.join(__dirname,"..",n),path.join(dest,n));
fs.copyFileSync(path.join(__dirname,"replay.js"),path.join(dest,"replay.js"));
fs.copyFileSync(path.join(__dirname,"replay-harness.html"),path.join(dir,"dist","index.html"));
