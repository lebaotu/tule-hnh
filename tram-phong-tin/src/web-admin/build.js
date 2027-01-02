"use strict";
const fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"../console/m5-preview/index.html"),"utf8");
const logo=source.match(/<img class="logo-img"[^>]+>/)?.[0];
const font=source.match(/@font-face\s*\{[^}]+\}/)?.[0];
if(!logo||!font)throw Error("Thiếu tài nguyên nhận diện gốc.");
function renderShell(){return fs.readFileSync(path.join(__dirname,"index.html"),"utf8").replace("<!--HNH_LOGO-->",logo)}
module.exports={renderShell,font};
