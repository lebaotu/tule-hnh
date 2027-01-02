"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {startM52}=require("../scripts/m5-loopback"),{sha}=require("../scripts/m53-practice"),{SCRATCH_PROMPT:PROMPT,scratchVariants,scratchEvidence}=require("../scripts/m62-scratch");
const [correct,wrong]=[...scratchVariants.values()].map(v=>Buffer.from(v.content_base64,"base64"));;
test("M6.2 synthetic real Hub: practical package, integrity, receipts, rubric, CSV",async()=>{
 const password="m62-test-only#2027",x=await startM52({password,edgeCases:false});let checks=0;
 const eq=(a,b,msg)=>{checks++;assert.deepEqual(a,b,msg)},ck=(v,msg)=>{checks++;assert.ok(v,msg)};
 const R=x.BASE,P="/m53/practice",records=[],roles=new Map();
 async function req(p,token=null,b=null){const headers={Accept:"application/json"};if(token)headers.Authorization="Bearer "+token;if(b!==null)headers["Content-Type"]="application/json";const r=await fetch(x.url+p,{method:b===null?"GET":"POST",headers,body:b===null?undefined:JSON.stringify(b)});const data=await r.json();if(data.token&&r.ok)roles.set(data.token,p.endsWith("/login")?"teacher":data.device_id);
 const scrub=v=>Array.isArray(v)?v.map(scrub):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,/jti|token|password|device_secret|enrollment_code/i.test(k)?"[synthetic-redacted]":scrub(x)])):v;
 if(process.env.M62_CAPTURE_REPLAY)records.push({path:p,method:b===null?"GET":"POST",role:roles.get(token)||"anonymous",status:r.status,data:scrub(data)});
 return {status:r.status,data}}
 const good=(r,status=200)=>{eq(r.status,status,JSON.stringify(r.data));return r.data};
 try{
  good(await req("/api/v1/health"));
  const T=good(await req("/api/v1/auth/login",null,{username:"gv-thu-nghiem",password})).token;
  async function pair(device_id){const c=good(await req("/api/v1/auth/enrollment-code",T,{device_id}),201);const s=good(await req("/api/v1/devices/register",null,{device_id,enrollment_code:c.enrollment_code}),201);good(await req(R+"/devices/"+device_id+"/heartbeat",s.token,{heartbeat_seq:1}));return s.token}
  const S=await pair("M01"),S2=await pair("M02"),Other=await pair("M03");
  good(await req(R+"/state",T));good(await req(P,T));
  const ex=good(await req(R+"/exams",T,{target_scope:{device_ids:["M01","M02"]},exam_code:"123456"}),201);const E=R+"/exams/"+ex.exam_id;
  eq((await req(P)).status,401);eq((await req(P,S,{exam_id:ex.exam_id,device_ids:["M01"]})).status,403);
  eq((await req(P,T,{exam_id:ex.exam_id,device_ids:["M03"]})).status,409);
  eq((await req(P,T,{exam_id:ex.exam_id,device_ids:["M01","M01"]})).status,400);
  const a=good(await req(P,T,{exam_id:ex.exam_id,device_ids:["M01","M02"],kind:"scratch"}),201),A=P+"/"+a.package_id;
  eq(a.targets,["M01","M02"]);good(await req(P,T));good(await req(R+"/exams",T));good(await req(E,T));eq(a.checksum_sha256,sha(PROMPT));eq(a.filename,"phieu-scratch.sb3");eq(a.kind,"scratch");eq(a.deliveries.length,2);
  eq((await req(P,T,{exam_id:ex.exam_id,device_ids:["M01"]})).status,409);eq((await req(P,T,{exam_id:ex.exam_id,device_ids:["M01"],kind:"word"})).status,409);
  eq(good(await req(P,Other)).assignments.length,0);eq((await req(A+"/download",Other)).status,404);eq((await req(A+"/download",T)).status,403);
  const own=good(await req(P,S)).assignments[0];ck(!("receipts" in own));ck(!("targets" in own));eq(own.package_id,a.package_id);
  const download=good(await req(A+"/download",S));eq(Buffer.from(download.content_base64,"base64"),PROMPT);eq(download.checksum_sha256,sha(PROMPT));
  const q=correct;const payload={content_base64:q.toString("base64"),checksum_sha256:sha(q),offline_retry_count:0};
  eq((await req(A+"/submit",S,payload)).status,409);
  eq((await req(A+"/ack",S,{checksum_sha256:"wrong"})).status,400);
  eq((await req(A+"/variants",S)).status,403);
  await x.call("POST",R+"/packages/"+a.package_id+"/ack",S,{verified:true,checksum_sha256:sha(PROMPT),session_id:a.session_id});
  eq((await req(A+"/submit",S,payload)).status,409);
  eq(good(await req(P,T)).assignments[0].deliveries.filter(d=>d.checksum_verified).length,0);
  const ack=good(await req(A+"/ack",S,{checksum_sha256:sha(PROMPT)}));ck(ack.checksum_verified);
  const variants=good(await req(A+"/variants",S)).variants;eq(variants.length,8);
  eq((await req(A+"/variants",T)).status,403);eq((await req(A+"/variants",Other)).status,404);
  eq(good(await req(P,T)).assignments[0].deliveries.filter(d=>d.checksum_verified).length,1);
  eq((await req(A+"/ack",Other,{checksum_sha256:sha(PROMPT)})).status,404);
  eq((await req(A+"/submit",S,{...payload,checksum_sha256:"bad"})).status,400);
  eq((await req(A+"/submit",S,{...payload,content_base64:Buffer.from("unknown").toString("base64"),checksum_sha256:sha(Buffer.from("unknown"))})).status,400);
  const word=[...require("../scripts/m61-word").wordVariants.values()][0];eq((await req(A+"/submit",S,{...payload,content_base64:word.content_base64,checksum_sha256:word.checksum_sha256})).status,400);
  eq((await req(A+"/submit",S,{...payload,offline_retry_count:21})).status,400);
  eq((await req(A+"/submit",T,payload)).status,403);
  const r=good(await req(A+"/submit",S,{...payload,offline_retry_count:1}),201);ck(r.durable);eq(r.device_id,"M01");eq(r.size_bytes,q.length);eq(r.checksum_sha256,sha(q));eq(r.offline_retry_count,1);
  const retry=good(await req(A+"/submit",S,{...payload,offline_retry_count:2}));eq(retry.receipt_id,r.receipt_id);ck(retry.deduplicated);
  const different=wrong;eq((await req(A+"/submit",S,{...payload,content_base64:different.toString("base64"),checksum_sha256:sha(different)})).status,409);
  eq((await req(A+"/preview",S)).status,403);eq((await req(A+"/review",S,{receipt_id:r.receipt_id,points:[3,2,2]})).status,403);
  good(await req(P,T));good(await req(P,S));
  const preview=good(await req(A+"/preview",T));eq(preview.files.length,1);eq(preview.files[0].receipt.filename,"bai-scratch.sb3");eq(Buffer.from(preview.files[0].content_base64,"base64"),q);eq(preview.files[0].suggested_points,[3,2,2]);eq(preview.files[0].trace,[{x:-120,y:0,direction:90},{x:-100,y:0,direction:90},{x:-80,y:0,direction:90},{x:-60,y:0,direction:90},{x:-40,y:0,direction:90},{x:-40,y:0,direction:180}]);ck(preview.files[0].verified_on_disk);
  eq((await req(A+"/review",T,{receipt_id:r.receipt_id,points:[4,2,2]})).status,400);
  eq((await req(A+"/review",T,{receipt_id:r.receipt_id,points:[3,2,2]})).status,409);
  eq(good(await req(A+"/export",T)).rows.length,0);
  const paper=good(await req(E+"/join",S,{exam_code:"123456"}));
  const answers=Object.fromEntries(paper.questions.map(q=>[q.id,0]));
  const lt=good(await req(E+"/submit",S,{answers,client_submission_id:"m53-theory-1"}),201);
  eq((await req(A+"/review",T,{receipt_id:r.receipt_id,points:[3,2,2]})).status,409);
  good(await req(E+"/review/M01",T,{review_status:"approved"}));
  const attempt=good(await req(E,T)).attempts.find(z=>z.device_id==="M01");
  const result=good(await req(A+"/review",T,{receipt_id:r.receipt_id,points:[3,2,2]}),201);
  eq(result.total,attempt.final_score+7);eq(result.theory_receipt,lt.receipt_id);eq(result.practical_receipt,r.receipt_id);
  eq(good(await req(A+"/review",T,{receipt_id:r.receipt_id,points:[3,2,2]})),result);
  eq((await req(A+"/review",T,{receipt_id:r.receipt_id,points:[2,2,2]})).status,409);
  eq((await req(A+"/export",S)).status,403);
  good(await req(P,T));good(await req(R+"/exams",T));good(await req(E,T));
  const report=good(await req("/m54/report",T,{exam_id:ex.exam_id})).local.assessment;
  eq(report.practice_issued,2);eq(report.practice_verified,1);eq(report.practice_submitted,1);eq(report.combined_approved,1);eq(report.combined_pending,1);eq(report.mean_score_local,result.total);
  const exported=good(await req(A+"/export",T));eq(exported.rows,[result]);ck(exported.csv.includes("M01,"+attempt.final_score+",7,"+result.total));ck(!exported.csv.includes("M02"));
  if(process.env.M62_CAPTURE_REPLAY)fs.writeFileSync(process.env.M62_CAPTURE_REPLAY,JSON.stringify({format:"m62-synthetic-response-replay-v1",fixture_only:true,records},null,2),{mode:0o600});
  const ex2=good(await req(R+"/exams",T,{target_scope:{device_ids:["M03"]},exam_code:"654321"}),201);
  const race=await Promise.all([req(P,T,{exam_id:ex2.exam_id,device_ids:["M03"]}),req(P,T,{exam_id:ex2.exam_id,device_ids:["M03"]})]);eq(race.map(r=>r.status).sort(),[201,409]);
  const ledger=JSON.parse(fs.readFileSync(path.join(x.root,"practice-ledger.json"),"utf8"));eq(ledger.reviews[r.receipt_id],result);
  // Corrupt only synthetic test storage; verified reads and exports fail closed.
  const read=x.hub.store.getRoom(x.ROOM).submissionsByReceiptId.get(r.receipt_id);
  const artifact=path.join(x.root,"hub-data",read.storage_relpath);fs.writeFileSync(artifact,"test-corruption");
  eq((await req(A+"/preview",T)).status,500);eq((await req(A+"/export",T)).status,500);fs.writeFileSync(artifact,q);
  good(await x.call("POST","/api/v1/auth/revoke",T,{room_id:x.ROOM,device_id:"M02"}));
  eq((await req(A+"/download",S2)).status,401);eq((await req(A+"/submit",S2,payload)).status,401);
  good(await req(R+"/session/stage",T,{stage:"ket_thuc"}));eq((await req(A+"/submit",S,payload)).status,403);
  console.log(JSON.stringify({status:"PASS",checks,synthetic:true,practicalReceipt:r.receipt_id,theory:attempt.final_score,total:result.total}));
 }finally{await x.close()}
});
test("M6.2 40 synthetic clients: exact package scope and 40 distinct durable receipts",async()=>{
 const password="m62-load-test-only#2027",x=await startM52({password,edgeCases:false});let checks=0;
 const eq=(a,b,msg)=>{checks++;assert.deepEqual(a,b,msg)},ck=(v,msg)=>{checks++;assert.ok(v,msg)};
 async function req(p,t,b=null){const h={Authorization:"Bearer "+t,Accept:"application/json"};if(b!==null)h["Content-Type"]="application/json";const r=await fetch(x.url+p,{method:b===null?"GET":"POST",headers:h,body:b===null?undefined:JSON.stringify(b)});return{status:r.status,data:await r.json()}}
 const good=(r,s=200)=>{eq(r.status,s,JSON.stringify(r.data));return r.data};
 try{
  const T=good(await req("/api/v1/auth/login","",{username:"gv-thu-nghiem",password})).token,ids=x.agents.map(a=>a.deviceId);
  const e=good(await req(x.BASE+"/exams",T,{target_scope:{device_ids:ids},exam_code:"123456"}),201);
  const a=good(await req("/m53/practice",T,{exam_id:e.exam_id,device_ids:ids,kind:"scratch"}),201),p="/m53/practice/"+a.package_id;
  eq(a.targets,ids);eq(a.deliveries.length,40);
  const q=correct,payload={content_base64:q.toString("base64"),checksum_sha256:sha(q),offline_retry_count:0};
  const recs=await Promise.all(x.agents.map(async a=>{
   const download=good(await req(p+"/download",a.token));eq(sha(Buffer.from(download.content_base64,"base64")),download.checksum_sha256);
   ck(good(await req(p+"/ack",a.token,{checksum_sha256:download.checksum_sha256})).checksum_verified);
   const v=[...scratchVariants.values()][(Number(a.deviceId.slice(1))-1)%8],sub={...payload,content_base64:v.content_base64,checksum_sha256:v.checksum_sha256};
   const r=good(await req(p+"/submit",a.token,sub),201);eq(r.device_id,a.deviceId);ck(r.durable);eq(r.checksum_sha256,v.checksum_sha256);return r;
  }));
  eq(new Set(recs.map(r=>r.receipt_id)).size,40);
  const state=good(await req("/m53/practice",T)).assignments[0];eq(state.receipts.length,40);eq(state.deliveries.filter(d=>d.checksum_verified).length,40);
  const repeated=await Promise.all(x.agents.map(a=>{const v=[...scratchVariants.values()][(Number(a.deviceId.slice(1))-1)%8];return req(p+"/submit",a.token,{...payload,content_base64:v.content_base64,checksum_sha256:v.checksum_sha256})}));ck(repeated.every(z=>z.status===200&&z.data.deduplicated));eq(new Set(repeated.map(z=>z.data.receipt_id)).size,40);
  const previews=good(await req(p+"/preview",T));eq(previews.files.length,40);ck(previews.files.every(f=>f.verified_on_disk&&scratchVariants.has(f.content_base64)));
  eq(new Set(previews.files.map(f=>f.content_base64)).size,8);
  for(const f of previews.files)eq(f.suggested_points,scratchEvidence(scratchVariants.get(f.content_base64)).suggested_points);
  eq(good(await req(p+"/export",T)).rows.length,0); // not graded, no accidental exports
  const zero=x.agents[7],Z=x.BASE+"/exams/"+e.exam_id;
  const zrec=recs.find(r=>r.device_id===zero.deviceId);
  const evidence=previews.files.find(f=>f.receipt.receipt_id===zrec.receipt_id);eq(evidence.suggested_points,[0,0,0]);
  const joining=good(await req(Z+"/join",zero.token,{exam_code:"123456"}));
  good(await req(Z+"/submit",zero.token,{answers:Object.fromEntries(joining.questions.map(q=>[q.id,3])),client_submission_id:"m62-zero"}),201);
  good(await req(Z+"/review/"+zero.deviceId,T,{review_status:"approved"}));
  const approved=good(await req(p+"/review",T,{receipt_id:zrec.receipt_id,points:[0,0,0]}),201);eq(approved.total,0);
  const view=good(await req("/m54/report",T,{exam_id:e.exam_id})).local.assessment;
  eq(view.combined_approved,1);eq(view.combined_pending,39);eq(view.zero_score_count_local,1);eq(view.mean_score_local,0);eq(view.practice_submitted,40);
  const out=good(await req(p+"/export",T));eq(out.rows,[approved]);ck(out.csv.includes("M08,0,0,0"));
  const meta=x.hub.store.getRoom(x.ROOM).submissionsByReceiptId.get(zrec.receipt_id);
  const artifact=path.join(x.root,"hub-data",meta.storage_relpath),orig=fs.readFileSync(artifact);
  fs.writeFileSync(artifact,Buffer.from("corrupted Scratch fixture"));
  const corrupt=good(await req("/m54/report",T,{exam_id:e.exam_id}));eq(corrupt.local.assessment.invalid_records,1);eq(corrupt.local.assessment.combined_approved,0);eq(corrupt.local.assessment.mean_score_local,null);
  eq((await req("/m54/export",T,{exam_id:e.exam_id,preview_sha256:corrupt.preview_sha256,confirm:true})).status,409);
  fs.writeFileSync(artifact,orig);
  console.log(JSON.stringify({status:"PASS",checks,synthetic:true,devices:40,verifiedDeliveries:40,uniqueReceipts:40,duplicateRetries:40}));
 }finally{await x.close()}
});
test("M6.2 mixed class: Scratch and Word remain separate, one result per machine",async()=>{
 const password="m62-mixed-only#2027",x=await startM52({password,edgeCases:false});let checks=0;
 const eq=(a,b)=>{checks++;assert.deepEqual(a,b)},ck=v=>{checks++;assert.ok(v)};
 async function req(p,t,b=null){const h={Authorization:"Bearer "+t,Accept:"application/json"};if(b!==null)h["Content-Type"]="application/json";const r=await fetch(x.url+p,{method:b===null?"GET":"POST",headers:h,body:b===null?undefined:JSON.stringify(b)});return{status:r.status,data:await r.json()}}
 const good=(r,s=200)=>{eq(r.status,s);return r.data};
 try{
  const T=good(await req("/api/v1/auth/login","",{username:"gv-thu-nghiem",password})).token,ids=["M01","M02","M03"],S=x.agents[0].token,W=x.agents[1].token;
  const e=good(await req(x.BASE+"/exams",T,{target_scope:{device_ids:ids},exam_code:"123456"}),201),E=x.BASE+"/exams/"+e.exam_id;
  const P="/m53/practice",s=good(await req(P,T,{exam_id:e.exam_id,device_ids:["M01"],kind:"scratch"}),201),w=good(await req(P,T,{exam_id:e.exam_id,device_ids:["M02"],kind:"word"}),201);
  eq((await req(P,T,{exam_id:e.exam_id,device_ids:["M01","M03"],kind:"word"})).status,409);
  eq(good(await req(P,S)).assignments.map(z=>z.kind),["scratch"]);eq(good(await req(P,W)).assignments.map(z=>z.kind),["word"]);
  const wVariant=[...require("../scripts/m61-word").wordVariants.values()][0],sVariant=[...scratchVariants.values()][0];
  for(const [a,t,v,device] of [[s,S,sVariant,"M01"],[w,W,wVariant,"M02"]]){
   const p=P+"/"+a.package_id,d=good(await req(p+"/download",t));eq(d.kind,a.kind);ck(good(await req(p+"/ack",t,{checksum_sha256:d.checksum_sha256})).checksum_verified);
   const rec=good(await req(p+"/submit",t,{content_base64:v.content_base64,checksum_sha256:v.checksum_sha256,offline_retry_count:0}),201);
   const joining=good(await req(E+"/join",t,{exam_code:"123456"}));good(await req(E+"/submit",t,{answers:Object.fromEntries(joining.questions.map(q=>[q.id,0])),client_submission_id:"mixed-"+device}),201);
   good(await req(E+"/review/"+device,T,{review_status:"approved"}));
   const result=good(await req(p+"/review",T,{receipt_id:rec.receipt_id,points:[3,2,2]}),201);eq(result.total,8);
  }
  const a=good(await req("/m54/report",T,{exam_id:e.exam_id})).local.assessment;
  eq(a.target_count,3);eq(a.practice_issued,2);eq(a.practice_verified,2);eq(a.practice_submitted,2);eq(a.combined_approved,2);eq(a.combined_pending,1);eq(a.mean_score_local,8);eq(a.invalid_records,0);
  console.log(JSON.stringify({status:"PASS",checks,mixed:true,approved:2,missing:1}));
 }finally{await x.close()}
});
