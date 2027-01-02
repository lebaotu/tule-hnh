"use strict";
// UI-only playback of genuine M5.3 synthetic responses. Never served by gateway.
const fs=require("node:fs"),path=require("node:path"),[fixture,out]=process.argv.slice(2);
const f=JSON.parse(fs.readFileSync(fixture,"utf8"));
if(f.format!=="m53-synthetic-response-replay-v1"||!f.fixture_only)throw Error("Synthetic fixture only");
const dest=path.join(out,"dist","m5-live");fs.mkdirSync(dest,{recursive:true});fs.mkdirSync(path.join(out,".openai"),{recursive:true});
fs.writeFileSync(path.join(out,".openai","hosting.json"),JSON.stringify({static:{directory:"dist"}}));
const h=require("../build").renderShell().replace("Dùng API Hub thật trong môi trường loopback cô lập, thiết bị và dữ liệu giả. OS thật và WAN bị khóa.","KIỂM GIAO DIỆN · PHÁT LẠI PHẢN HỒI GIẢ LẬP · KHÔNG KẾT NỐI HUB.").replace('<script src="/m5-live/live.js" defer>','<script src="/m5-live/fixture.js"></script><script src="/m5-live/replay53.js"></script><script src="/m5-live/live.js" defer>');
fs.writeFileSync(path.join(dest,"index.html"),h);fs.writeFileSync(path.join(dest,"fixture.js"),"window.M53_FIXTURE="+JSON.stringify(f)+";");
for(const n of ["live.css","live.js"])fs.copyFileSync(path.join(__dirname,"..",n),path.join(dest,n));
fs.copyFileSync(path.join(__dirname,"replay53.js"),path.join(dest,"replay53.js"));fs.copyFileSync(path.join(__dirname,"replay53-harness.html"),path.join(out,"dist","index.html"));
