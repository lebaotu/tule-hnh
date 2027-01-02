"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {startM52}=require("../scripts/m5-loopback"),{sha,makeAnswer}=require("../scripts/m53-practice");
const {wordVariants}=require("../scripts/m61-word"),{scratchVariants}=require("../scripts/m62-scratch");
test("M6.3 35-minute plan, real 40 client workflow, close then grade and verify approved-only class CSV",async()=>{
 const password="m63-test-only#2027",x=await startM52({password,edgeCases:false});let checks=0;
 const eq=(a,b,msg)=>{checks++;assert.deepEqual(a,b,msg)},ck=(v,msg)=>{checks++;assert.ok(v,msg)};
 const R=x.BASE,P="/m53/practice",C="/m63/class",X="/m63/export",records=[],roles=new Map();
 async function req(p,t=null,b=null){const headers={Accept:"application/json"};if(t)headers.Authorization="Bearer "+t;if(b!==null)headers["Content-Type"]="application/json";const r=await fetch(x.url+p,{method:b===null?"GET":"POST",headers,body:b===null?undefined:JSON.stringify(b)}),data=await r.json();if(r.ok&&data.token&&p.endsWith("/login"))roles.set(data.token,"teacher");
 const scrub=v=>Array.isArray(v)?v.map(scrub):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,/jti|token|password|device_secret|enrollment_code/i.test(k)?"[synthetic-redacted]":scrub(x)])):v;
 if(process.env.M63_CAPTURE_REPLAY&&((roles.get(t)==="teacher"||p.endsWith("/login"))&&[C,X,R+"/state",R+"/exams","/m54/report","/m54/web-preview"].includes(p)||p.endsWith("/login")||p==="/api/v1/health"))records.push({path:p,method:b===null?"GET":"POST",role:roles.get(t)||"anonymous",status:r.status,data:scrub(data)});
 return{status:r.status,data}}
 const good=(r,s=200)=>{eq(r.status,s,JSON.stringify(r.data));return r.data};
 try{
  good(await req("/api/v1/health"));
  const T=good(await req("/api/v1/auth/login",null,{username:"gv-thu-nghiem",password})).token,ids=x.agents.map(a=>a.deviceId);
  const S=n=>x.agents[n-1].token,device=n=>ids[n-1];
  good(await req(R+"/state",T));good(await req(R+"/exams",T));
  good(await req("/m54/report",T,{exam_id:null}));good(await req("/m54/web-preview",T));
  const ex=good(await req(R+"/exams",T,{target_scope:{device_ids:ids.slice(0,36)},exam_code:"123456"}),201),E=R+"/exams/"+ex.exam_id;
  const scope={exam_id:ex.exam_id};
  eq((await req(C,null,scope)).status,401);eq((await req(C,S(1),scope)).status,403);eq((await req(C,S(40),scope)).status,403);eq((await req(X,S(1),{...scope,confirm:true,preview_sha256:"x"})).status,403);
  eq((await req(C,T,{exam_id:"unknown"})).status,409);eq((await req(C,T,{...scope,extra:1})).status,400);
  const pre=good(await req(C,T,scope));eq(pre.counts.room,40);eq(pre.counts.target,36);eq(pre.counts.outside,4);eq(pre.clock_mode,"lesson_plan_only");eq(pre.phase_plan.map(x=>x.minutes),["0–5","5–15","15–30","30–35","Sau tiết"]);eq(pre.rows.filter(r=>r.theory==="not_joined").length,36);
  eq((await req(X,T,{...scope,confirm:true,preview_sha256:pre.preview_sha256})).status,409);
  const kinds=["txt","word","scratch"],assign=[];
  for(let k=0;k<3;k++)assign.push(good(await req(P,T,{...scope,device_ids:ids.slice(k*10,k*10+10),kind:kinds[k]}),201));
  const recs=new Map(),papers=new Map(),payloads=new Map();
  for(let n=1;n<=29;n++){
   {const t=S(n),paper=good(await req(E+"/join",t,{exam_code:"123456"}));papers.set(n,paper);
    const answers=Object.fromEntries(paper.questions.map(q=>[q.id,n===1?3:0]));
    if(n<=24){const r=good(await req(E+"/submit",t,{answers,client_submission_id:"m63-theory-"+n}),201);ck(r.durable)}
    else {const r=good(await req(E+"/autosave",t,{answers,draft_seq:1}));ck(r)}
   }
  }
  for(const n of [...Array.from({length:21},(_,i)=>i+1),25]){
   const k=Math.floor((n-1)/10),p=P+"/"+assign[k].package_id,t=S(n);
   const d=good(await req(p+"/download",t));ck(good(await req(p+"/ack",t,{checksum_sha256:d.checksum_sha256})).checksum_verified);
   if(n===21)continue;
   const bytes=k===0?makeAnswer({title:"Thư viện",order:"An, Bình, Chi",name:"thu-vien.txt"}):Buffer.from([...(k===1?wordVariants:scratchVariants).values()][0].content_base64,"base64");
   const payload={content_base64:bytes.toString("base64"),checksum_sha256:sha(bytes),offline_retry_count:n===25?2:0};payloads.set(n,payload);
   if(n===25){x.agents[n-1].setNetworkOffline(true); await new Promise(r=>setTimeout(r,3300));const off=good(await req(C,T,scope));eq(off.rows.find(r=>r.device_id===device(n)).connection,"offline");x.agents[n-1].setNetworkOffline(false);await x.agents[n-1].sendHeartbeat();const on=good(await req(C,T,scope));eq(on.rows.find(r=>r.device_id===device(n)).connection,"online")}
   const r=good(await req(p+"/submit",t,payload),201);ck(r.durable);eq(r.device_id,device(n));eq(r.checksum_sha256,payload.checksum_sha256);recs.set(n,r);
   if(n===25){const again=good(await req(p+"/submit",t,payload));eq(again.receipt_id,r.receipt_id);ck(again.deduplicated)}
  }
  // transport confirmation alone is not a learner acknowledgement
  const a=assign[2],A=P+"/"+a.package_id;
  good(await x.call("POST",R+"/packages/"+a.package_id+"/ack",S(22),{verified:true,checksum_sha256:a.checksum_sha256,session_id:a.session_id}));
  const mid=good(await req(C,T,scope));const row=(v,n)=>v.rows.find(z=>z.device_id===device(n));
  eq(mid.counts.theory_received,24);eq(mid.counts.practice_received,21);eq(mid.counts.both_received,20);eq(mid.counts.missing_receipt,16);eq(mid.counts.approved,0);eq(row(mid,21).practice,"acknowledged");eq(row(mid,22).practice,"transport_only");eq(row(mid,25).theory,"draft");eq(row(mid,31).practice,"unissued");eq(row(mid,37).theory,"outside");
  ck(mid.rows.filter(r=>r.practice_receipt).every(r=>r.explicit_ack));
  ck(!JSON.stringify(mid).includes("student_alias")&&!JSON.stringify(mid).includes("draft_answers")&&!JSON.stringify(mid).includes("content_base64"));
  eq((await req(X,T,{...scope,confirm:true,preview_sha256:pre.preview_sha256})).status,409);
  // close real synthetic Hub session: pending drafts auto-finalized; never joined stays missing.
  good(await req(R+"/session/stage",T,{stage:"ket_thuc"}));
  const closed=good(await req(C,T,scope));
  eq(closed.session_active,false);eq(closed.exam_status,"closed");eq(closed.counts.theory_received,29);eq(closed.counts.both_received,21);eq(row(closed,25).theory_timing,"auto_finalized_on_timeout");eq(row(closed,30).theory,"not_joined");
  eq((await req(A+"/submit",S(25),payloads.get(25))).status,403);eq((await req(E+"/join",S(30),{exam_code:"123456"})).status,409);
  for(const n of [...Array.from({length:15},(_,i)=>i+1),25]){
   const review=good(await req(E+"/review/"+device(n),T,{review_status:"approved"}));
   const k=Math.floor((n-1)/10),result=good(await req(P+"/"+assign[k].package_id+"/review",T,{receipt_id:recs.get(n).receipt_id,points:n===1?[0,0,0]:[3,2,2]}),201);
   eq(result.theory,review.review.final_score);eq(result.total,result.theory+result.practical);
  }
  const ready=good(await req(C,T,scope));eq(ready.counts.approved,16);eq(ready.counts.zero,1);eq(ready.counts.pending,20);eq(row(ready,1).grade.total,0);eq(row(ready,16).grade,null);eq(row(ready,30).grade,null);eq(row(ready,25).grade.practice_receipt,recs.get(25).receipt_id);
  eq((await req(X,T,{...scope,confirm:true,preview_sha256:closed.preview_sha256})).status,409);
  eq((await req(X,T,{...scope,confirm:false,preview_sha256:ready.preview_sha256})).status,409);
  const export1=good(await req(X,T,{...scope,confirm:true,preview_sha256:ready.preview_sha256}),201);
  eq(export1.rows.length,16);eq(new Set(export1.rows.map(r=>r.device_id)).size,16);eq(new Set(export1.rows.map(r=>r.kind)).size,3);eq(export1.csv_sha256,sha(Buffer.from(export1.csv)));eq(export1.csv.trim().split("\n").length,17);ck(export1.csv.includes("M01,txt,0,0,0,"));ck(!export1.csv.includes("M30,"));
  const retry=good(await req(X,T,{...scope,confirm:true,preview_sha256:ready.preview_sha256}));ck(retry.deduplicated);eq(retry.csv,export1.csv);
  // exact real bytes on disk corrupted: no export, even with new matching preview.
  const rec=x.hub.store.getRoom(x.ROOM).submissionsByReceiptId.get(recs.get(25).receipt_id),file=path.join(x.root,"hub-data",rec.storage_relpath),bytes=fs.readFileSync(file);
  fs.writeFileSync(file,"tampered synthetic fixture");
  const invalid=good(await req(C,T,scope));eq(invalid.counts.invalid,1);eq(invalid.counts.approved,15);eq(row(invalid,25).practice,"invalid");
  eq((await req(X,T,{...scope,confirm:true,preview_sha256:invalid.preview_sha256})).status,409);fs.writeFileSync(file,bytes);
  const restored=good(await req(C,T,scope));eq(restored.counts.invalid,0);eq(restored.counts.approved,16);
  good(await req(R+"/state",T));good(await req(R+"/exams",T));good(await req("/m54/report",T,scope));good(await req("/m54/web-preview",T));
  // stale theory review invalidates linked practical total rather than re-exporting outdated grade
  good(await req(E+"/review/M01",T,{review_status:"needs_followup"}));const stale=good(await req(C,T,scope));eq(stale.counts.invalid,1);eq(stale.counts.approved,15);eq((await req(X,T,{...scope,confirm:true,preview_sha256:stale.preview_sha256})).status,409);
  if(process.env.M63_CAPTURE_REPLAY)fs.writeFileSync(process.env.M63_CAPTURE_REPLAY,JSON.stringify({format:"m63-synthetic-response-replay-v1",fixture_only:true,records},null,2),{mode:0o600});
  console.log(JSON.stringify({status:"PASS",checks,devices:40,target:36,approved:16,both:21,zero:1,plan_only:true}));
 }finally{await x.close()}
});
