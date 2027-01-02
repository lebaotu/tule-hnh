"use strict";
const crypto=require("node:crypto"),fixture=require("./fixtures/m61-word.json");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const read=v=>{const b=Buffer.from(v.content_base64,"base64");if(sha(b)!==v.checksum_sha256)throw Error("Fixture Word sai toàn vẹn.");return b};
const WORD_PROMPT=read(fixture.prompt);
const wordVariants=new Map(fixture.variants.map(v=>{read(v);return [v.content_base64,v]}));
function wordEvidence(v){return {text:"Tiêu đề: "+v.title+"\nĐịnh dạng: "+v.style+"\nBa đoạn: "+v.order,evidence:[v.title,v.style,v.order],suggested_points:[v.title==="Góc đọc sách"?3:0,v.style==="Căn giữa · đậm · 16"?2:0,v.order==="An, Bình, Chi"?2:0]}}
function validWord(bytes){return wordVariants.has(bytes.toString("base64"))}
module.exports={WORD_PROMPT,wordVariants,wordEvidence,validWord,instruction:fixture.instruction};
