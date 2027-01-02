"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {startM52}=require("../scripts/m5-loopback"),{PROMPT,makeAnswer,sha}=require("../scripts/m53-practice"),{hash}=require("../scripts/m54-report");
test("M5.4 aggregate report and local-only Web handoff, privacy, integrity, stale and duplicate guards",async()=>{
 const password="m54-test-only#2027",x=await startM52({password,edgeCases:false});let checks=0;
 const eq=(a,b,msg)=>{checks++;assert.deepEqual(a,b,msg)},ck=(v,msg)=>{checks++;assert.ok(v,msg)};
 const R=x.BASE,P="/m53/practice",B="/m54/",roles=new Map(),records=[];
 async function req(p,t=null,b=null){const h={Accept:"application/json"};if(t)h.Authorization="Bearer "+t;if(b!==null)h["Content-Type"]="application/json";const r=await fetch(x.url+p,{method:b===null?"GET":"POST",headers:h,body:b===null?undefined:JSON.stringify(b)}),data=await r.json();
  if(data.token&&r.ok)roles.set(data.token,p.endsWith("/login")?"teacher":data.device_id);
  const scrub=v=>Array.isArray(v)?v.map(scrub):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,/jti|token|password|device_secret|enrollment_code/i.test(k)?"[synthetic-redacted]":scrub(x)])):v;
  if(process.env.M54_CAPTURE_REPLAY)records.push({path:p,method:b===null?"GET":"POST",role:roles.get(t)||"anonymous",status:r.status,data:scrub(data)});
  return {status:r.status,data};
 }
 const good=(r,s=200)=>{eq(r.status,s,JSON.stringify(r.data));return r.data};
 try{
  good(await req("/api/v1/health"));
  const T=good(await req("/api/v1/auth/login",null,{username:"gv-thu-nghiem",password})).token;
  const S=x.agents[0].token,S2=x.agents[1].token;
  good(await req(R+"/state",T));
  eq((await req(B+"report",null,{exam_id:null})).status,401);
  eq((await req(B+"report",S,{exam_id:null})).status,403);
  eq((await req(B+"web-preview",S)).status,403);
  eq((await req(B+"report",T,{exam_id:null,student_list:true})).status,400);
  eq((await req(B+"report",T,{exam_id:"../../wrong"})).status,400);
  const initial=good(await req(B+"report",T,{exam_id:null}));
  eq(initial.local.connectivity,{total:40,online:40,offline:0,error:0,revoked:0,unregistered:0,unknown:0});eq(initial.local.assessment,null);eq(initial.preview_sha256,hash(initial.outbound));ck(!JSON.stringify(initial.outbound).includes("ROOM-DEMO-01"));
  const p1=good(await req(B+"export",T,{exam_id:null,preview_sha256:initial.preview_sha256,confirm:true}),201).packet;eq(p1.seq,1);ck(p1.payload.assessment===null);
  const repeat=good(await req(B+"export",T,{exam_id:null,preview_sha256:initial.preview_sha256,confirm:true}));ck(repeat.deduplicated);eq(repeat.packet,p1);
  eq(good(await req(B+"web-preview",T)).accepted_packet,null);
  eq((await req(B+"web-preview",T,{packet:p1,confirm:false})).status,400);
  eq((await req(B+"web-preview",T,{packet:{checksum_sha256:"a".repeat(64)},confirm:true})).status,400);
  eq((await req(B+"web-preview",T,{packet:{...p1,payload:{...p1.payload,dataset_kind:"production"}},confirm:true})).status,400);
  eq(good(await req(B+"web-preview",T,{packet:p1,confirm:true}),201).accepted_packet,p1);
  ck(good(await req(B+"web-preview",T,{packet:p1,confirm:true})).deduplicated);
  const ex=good(await req(R+"/exams",T,{target_scope:{device_ids:["M01","M02","M03"]},exam_code:"123456"}),201),E=R+"/exams/"+ex.exam_id;
  good(await req(R+"/exams",T));
  const before=good(await req(B+"report",T,{exam_id:ex.exam_id}));eq(before.local.assessment.theory_missing,3);eq(before.local.assessment.combined_pending,3);eq(before.local.assessment.mean_score_local,null);eq(before.local.assessment.zero_score_count_local,0);
  // The state changed after initial preview: export must not silently use old counts.
  eq((await req(B+"export",T,{exam_id:null,preview_sha256:initial.preview_sha256,confirm:true})).status,409);
  const a=good(await req(P,T,{exam_id:ex.exam_id,device_ids:["M01","M02","M03"]}),201),A=P+"/"+a.package_id;
  const b=makeAnswer({title:"Sân trường",order:"Chi, Bình, An",name:"bai-tap.txt"});
  good(await req(A+"/download",S));good(await req(A+"/ack",S,{checksum_sha256:sha(PROMPT)}));
  const pr=good(await req(A+"/submit",S,{content_base64:b.toString("base64"),checksum_sha256:sha(b),offline_retry_count:0}),201);
  const join=good(await req(E+"/join",S,{exam_code:"123456"}));
  const answers=Object.fromEntries(join.questions.map(q=>[q.id,3])); // all deliberately wrong: answer keys 0/1/1
  good(await req(E+"/submit",S,{answers,client_submission_id:"m54-zero"}),201);
  good(await req(E+"/review/M01",T,{review_status:"approved"}));
  const pi=good(await req(A+"/review",T,{receipt_id:pr.receipt_id,points:[0,0,0]}),201);eq(pi.total,0);
  // Second learner has nộp lý thuyết, chưa GV duyệt; no practical score.
  const j2=good(await req(E+"/join",S2,{exam_code:"123456"}));
  good(await req(E+"/submit",S2,{answers:Object.fromEntries(j2.questions.map(q=>[q.id,0])),client_submission_id:"m54-pending"}),201);
  const after=good(await req(B+"report",T,{exam_id:ex.exam_id})),z=after.local.assessment;
  eq(z.target_count,3);eq(z.theory_submitted,2);eq(z.theory_approved,1);eq(z.theory_pending,1);eq(z.theory_missing,1);
  eq(z.practice_issued,3);eq(z.practice_submitted,1);eq(z.combined_approved,1);eq(z.combined_pending,2);eq(z.invalid_records,0);eq(z.mean_score_local,0);eq(z.zero_score_count_local,1);
  ck(!Object.keys(after.outbound.assessment).some(k=>k.endsWith("_local")));ck(!JSON.stringify(after.outbound).includes("M01"));ck(!JSON.stringify(after.outbound).includes(ex.exam_id));ck(!JSON.stringify(after.outbound).includes("rcp-"));ck(!JSON.stringify(after.outbound).includes("Sân trường"));
  eq((await req(B+"export",T,{exam_id:ex.exam_id,preview_sha256:before.preview_sha256,confirm:true})).status,409);
  eq((await req(B+"export",T,{exam_id:ex.exam_id,preview_sha256:after.preview_sha256,confirm:false})).status,400);
  eq((await req(B+"export",S,{exam_id:ex.exam_id,preview_sha256:after.preview_sha256,confirm:true})).status,403);
  const p2=good(await req(B+"export",T,{exam_id:ex.exam_id,preview_sha256:after.preview_sha256,confirm:true}),201).packet;eq(p2.seq,2);ck(p2.payload.assessment.combined_approved===1);
  const {checksum_sha256,...header}=p2;eq(hash(header),checksum_sha256);eq(hash(p2.payload),p2.payload_sha256);
  const malicious={...header,payload:{...p2.payload,device_id:"M01"}};malicious.payload_sha256=hash(malicious.payload);
  eq((await req(B+"web-preview",T,{packet:{...malicious,checksum_sha256:hash(malicious)},confirm:true})).status,409);
  eq(good(await req(B+"web-preview",T,{packet:p2,confirm:true}),201).accepted_packet,p2);
  eq((await req(B+"web-preview",T,{packet:p1,confirm:true})).status,409);
  const view=good(await req(B+"web-preview",T));eq(view.mode,"local_mock_no_google");eq(view.accepted_packet,p2);
  const disk=JSON.parse(fs.readFileSync(path.join(x.root,"report-bridge.json"),"utf8"));eq(disk.accepted,p2);
  // Synthetic corruption: should be shown as invalid, never scored/exported.
  const rec=x.hub.store.getRoom(x.ROOM).submissionsByReceiptId.get(pr.receipt_id),artifact=path.join(x.root,"hub-data",rec.storage_relpath);
  fs.writeFileSync(artifact,"bad");
  const corrupt=good(await req(B+"report",T,{exam_id:ex.exam_id}));eq(corrupt.local.assessment.invalid_records,1);eq(corrupt.local.assessment.combined_approved,0);eq(corrupt.local.assessment.mean_score_local,null);
  eq((await req(B+"export",T,{exam_id:ex.exam_id,preview_sha256:corrupt.preview_sha256,confirm:true})).status,409);fs.writeFileSync(artifact,b);
  if(process.env.M54_CAPTURE_REPLAY)fs.writeFileSync(process.env.M54_CAPTURE_REPLAY,JSON.stringify({format:"m54-synthetic-response-replay-v1",fixture_only:true,records},null,2),{mode:0o600});
  console.log(JSON.stringify({status:"PASS",checks,synthetic:true,zero_kept:true,missing_distinct:true,local_mock:true,version:2}));
 }finally{await x.close()}
});
