"use strict";
const crypto=require("node:crypto"),fixture=require("./fixtures/m62-scratch.json");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const read=v=>{const b=Buffer.from(v.content_base64,"base64");if(sha(b)!==v.checksum_sha256)throw Error("Fixture Scratch sai toàn vẹn.");return b};
const SCRATCH_PROMPT=read(fixture.prompt);
const scratchVariants=new Map(fixture.variants.map(v=>{read(v);return [v.content_base64,v]}));
function scratchEvidence(v){
 const repeat=Number(v.repeat),steps=Number(v.steps),angle=Number(v.angle);
 const trace=Array.from({length:repeat+1},(_,i)=>({x:-120+i*steps,y:0,direction:90}));
 trace.push({x:trace.at(-1).x,y:0,direction:90+angle});
 return {text:"Lặp: "+repeat+" lần\nBước: "+steps+"\nQuay phải: "+angle+"°\nKết thúc: x = "+trace.at(-1).x+", y = 0, hướng "+(90+angle)+"°",evidence:[v.repeat,v.steps,v.angle],trace,suggested_points:[repeat===4?3:0,steps===20?2:0,angle===90?2:0]};
}
function validScratch(bytes){return scratchVariants.has(bytes.toString("base64"))}
module.exports={SCRATCH_PROMPT,scratchVariants,scratchEvidence,validScratch,scratchInstruction:fixture.instruction};
