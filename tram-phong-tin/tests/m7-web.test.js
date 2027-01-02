"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {startM52}=require("../scripts/m5-loopback"),{startWebAdmin}=require("../scripts/m7-web"),{validAggregate,createModel}=require("../src/web-admin/model"),{hash}=require("../scripts/m54-report"),{PROMPT,makeAnswer,sha}=require("../scripts/m53-practice");
test("M7 separate Web server: role, conflict, read-only bank, one-way verified aggregate, restart",async()=>{
 const x=await startM52({password:"m7-lan-test-only",edgeCases:false}),root=path.join(x.root,"m7-state"),users=[{username:"gv-web-a",password:"m7-teacher-a-only",role:"teacher",teacher_id:"gv-a"},{username:"gv-web-b",password:"m7-teacher-b-only",role:"teacher",teacher_id:"gv-b"},{username:"admin-web",password:"m7-admin-test-only",role:"admin"}];let w=null,checks=0,clock=Date.now();
 const eq=(a,b,m)=>{checks++;assert.deepEqual(a,b,m)},ck=(v,m)=>{checks++;assert.ok(v,m)},good=(r,s=200)=>{eq(r.status,s,JSON.stringify(r.data));return r.data};
 const records=[],roles=new Map();
 async function request(url,p,t=null,b=null,extra={}){
  const headers={Accept:"application/json",...extra};if(t)headers.Authorization="Bearer "+t;if(b!==null)headers["Content-Type"]="application/json";
  const r=await fetch(url+p,{method:b===null?"GET":"POST",headers,body:b===null?undefined:JSON.stringify(b)});const data=await r.json();
  if(url===w?.url){if(r.ok&&p==="/web/login")roles.set(data.token,b.username);
   if(process.env.M7_CAPTURE_REPLAY){records.push({path:p,method:b===null?"GET":"POST",actor:roles.get(t)||"anonymous",request:p==="/web/login"?{username:b.username}:b,status:r.status,data:p==="/web/login"&&r.ok?{...data,token:"[synthetic-redacted]"}:data})}}
  return{status:r.status,data};
 }
 const W=(p,t=null,b=null,extra={})=>request(w.url,p,t,b,extra),L=(p,t=null,b=null)=>request(x.url,p,t,b),B="/m54/",R=x.BASE,P="/m53/practice";
 const preview=async(t,action)=>good(await W("/web/preview",t,action)),confirm=async(t,v,s=201)=>good(await W("/web/confirm",t,{action:v.action,revision:v.revision,preview_sha256:v.preview_sha256,confirm:true}),s);
 const login=async u=>good(await W("/web/login",null,{username:u.username,password:u.password})).token;
 try{
  w=await startWebAdmin({root,bridgeRoot:x.root,users,now:()=>clock});
  const shell=await fetch(w.url+"/"),markup=await shell.text();eq(shell.status,200);ck(shell.headers.get("content-security-policy").includes("connect-src 'self'"));const logo=fs.readFileSync(path.join(__dirname,"../src/console/m5-preview/index.html"),"utf8").match(/<img class="logo-img"[^>]+>/)[0];ck(markup.includes(logo));eq((await fetch(w.url+"/web-admin.css")).status,200);eq((await fetch(w.url+"/web-admin.js")).status,200);
  const health=good(await W("/web/health"));eq(health,{mode:"independent_local_web_mock",dataset_kind:"synthetic",network_control:false,google_connected:false});
  eq((await W("/web/state")).status,401);eq((await W("/web/login",null,{username:"student",password:"fake-password-xxx"})).status,401);eq((await W("/web/login",null,{username:"gv-web-a",password:"wrong-password-xxx"})).status,401);
  const A=await login(users[0]),C=await login(users[1]),D=await login(users[2]);const teacher=good(await L("/api/v1/auth/login",null,{username:"gv-thu-nghiem",password:"m7-lan-test-only"})).token,S=x.agents[0].token;
  eq((await W("/web/state",teacher)).status,401);eq((await W("/web/state",S)).status,401);eq((await L(R+"/state",A)).status,401);
  eq((await W(R+"/state",A)).status,404);eq((await W(R+"/commands",A,{action:"notice"})).status,404);eq((await W("/web/state",A,null,{Origin:"https://invalid.example"})).status,403);
  const initial=good(await W("/web/state",A));eq(initial.mode,"independent_local_web_mock");eq(initial.schedule.length,3);eq(initial.source.status,"no_packet");eq(initial.aggregate,null);eq(initial.bank.total,16);eq(initial.actor.teacher_id,"gv-a");
  const add={action:"schedule_add",day:2,period:4,room_id:"lab-a",class_id:"5a",teacher_id:"gv-a"};
  const conflict={action:"schedule_add",day:0,period:1,room_id:"lab-a",class_id:"3a",teacher_id:"gv-a"};
  eq((await W("/web/preview",A,conflict)).status,409);
  eq((await W("/web/preview",D,{...conflict,room_id:"lab-b",class_id:"5a"})).status,409); // teacher conflict
  eq((await W("/web/preview",D,{...conflict,room_id:"lab-b",teacher_id:"gv-b"})).status,409); // class conflict
  eq((await W("/web/preview",D,{...conflict,class_id:"5a",teacher_id:"gv-b"})).status,409); // room conflict
  eq((await W("/web/preview",A,{...add,day:5})).status,400);eq((await W("/web/preview",A,{...add,teacher_id:"gv-b"})).status,403);eq((await W("/web/preview",A,{...add,room_id:"outside"})).status,400);eq((await W("/web/preview",A,{...add,system_command:"anything"})).status,400);
  eq((await W("/web/preview",A,{action:"schedule_remove",id:"s-2"})).status,403);eq((await W("/web/preview",A,{action:"ticket_advance",id:"t-1"})).status,403);
  const pa=await preview(A,add),stale=await preview(D,{...add,day:4,period:6,teacher_id:"gv-b"});
  eq((await W("/web/confirm",A,{...pa,confirm:true})).status,400); // cannot pass extra label
  eq((await W("/web/confirm",A,{action:pa.action,revision:pa.revision,preview_sha256:pa.preview_sha256,confirm:false})).status,400);
  eq((await W("/web/confirm",C,{action:pa.action,revision:pa.revision,preview_sha256:pa.preview_sha256,confirm:true})).status,403);
  eq(good(await W("/web/state",A)).schedule.length,3);const added=await confirm(A,pa);eq(added.revision,1);eq(added.deduplicated,false);ck((await confirm(A,pa,200)).deduplicated);
  eq((await W("/web/confirm",D,{action:stale.action,revision:stale.revision,preview_sha256:stale.preview_sha256,confirm:true})).status,409);
  const afterAdd=good(await W("/web/state",A));eq(afterAdd.schedule.length,4);eq(afterAdd.schedule.find(s=>s.id==="s-4").period,4);
  const all=good(await W("/web/bank",A,{grade:null,topic:null}));eq(all.total,16);ck(all.questions.every(q=>q.id.startsWith("SYN-")));
  const q3=good(await W("/web/bank",A,{grade:3,topic:null}));eq(q3.total,5);ck(q3.questions.every(q=>q.grade===3));eq(good(await W("/web/bank",A,{grade:4,topic:null})).total,5);eq(good(await W("/web/bank",A,{grade:5,topic:null})).total,6);
  const topic=q3.questions[0].topic,byTopic=good(await W("/web/bank",A,{grade:3,topic}));ck(byTopic.questions.every(q=>q.topic===topic&&q.grade===3));
  eq((await W("/web/bank",A,{grade:2,topic:null})).status,400);eq((await W("/web/bank",A,{grade:null,topic:"unknown"})).status,400);
  const pick={action:"bank_select",ids:["SYN-L3-001"]};eq((await W("/web/preview",A,{action:"bank_select",ids:["SYN-L3-001","SYN-L3-001"]})).status,400);eq((await W("/web/preview",A,{action:"bank_select",ids:["real-question"]})).status,400);
  const select=await preview(A,pick);eq((await confirm(A,select)).revision,2);
  const afterBank=good(await W("/web/state",A));eq(afterBank.selected_ids,pick.ids);eq(good(await W("/web/state",C)).selected_ids,[]);eq(good(await W("/web/bank",A,{grade:null,topic:null})),all);
  // Generate accepted M54 report from actual isolated Hub; Web is unable to import before LAN teacher accepts.
  const room=good(await L(B+"report",teacher,{exam_id:null})),p1=good(await L(B+"export",teacher,{exam_id:null,preview_sha256:room.preview_sha256,confirm:true}),201).packet;
  ck(validAggregate(p1));eq(good(await W("/web/state",A)).source.status,"not_accepted");
  const import1={action:"aggregate_import",seq:p1.seq,checksum_sha256:p1.checksum_sha256};
  eq((await W("/web/preview",A,import1)).status,409);good(await L(B+"web-preview",teacher,{packet:p1,confirm:true}),201);
  const sourceReady=good(await W("/web/state",A));eq(sourceReady.source.status,"ready");eq(sourceReady.source.packet,p1);eq(sourceReady.aggregate,null);
  eq((await W("/web/preview",A,{...import1,checksum_sha256:"0".repeat(64)})).status,409);
  const importPreview=await preview(A,import1);eq((await confirm(A,importPreview)).revision,3);ck((await confirm(A,importPreview,200)).deduplicated);
  const imported=good(await W("/web/state",A));eq(imported.source.status,"already_imported");eq(imported.aggregate,p1);eq(imported.aggregate.payload.assessment,null);
  eq((await W("/web/preview",A,import1)).status,409);
  // Second actual M54 report from a graded synthetic pupil (zero is not personal data in export).
  const ex=good(await L(R+"/exams",teacher,{target_scope:{device_ids:["M01","M02"]},exam_code:"123456"}),201),E=R+"/exams/"+ex.exam_id;
  const assignment=good(await L(P,teacher,{exam_id:ex.exam_id,device_ids:["M01","M02"]}),201),Q=P+"/"+assignment.package_id;
  good(await L(Q+"/download",S));good(await L(Q+"/ack",S,{checksum_sha256:sha(PROMPT)}));
  const answer=makeAnswer({title:"Sân trường",order:"Chi, Bình, An",name:"bai-tap.txt"});
  const rec=good(await L(Q+"/submit",S,{content_base64:answer.toString("base64"),checksum_sha256:sha(answer),offline_retry_count:0}),201);
  const join=good(await L(E+"/join",S,{exam_code:"123456"}));good(await L(E+"/submit",S,{answers:Object.fromEntries(join.questions.map(q=>[q.id,3])),client_submission_id:"m7-test-zero"}),201);
  good(await L(E+"/review/M01",teacher,{review_status:"approved"}));eq(good(await L(Q+"/review",teacher,{receipt_id:rec.receipt_id,points:[0,0,0]}),201).total,0);
  const report=good(await L(B+"report",teacher,{exam_id:ex.exam_id}));eq(report.local.assessment.zero_score_count_local,1);
  const p2=good(await L(B+"export",teacher,{exam_id:ex.exam_id,preview_sha256:report.preview_sha256,confirm:true}),201).packet;ck(validAggregate(p2));eq(p2.seq,2);
  const staleSource=good(await W("/web/state",A));eq(staleSource.source.status,"stale_source");eq(staleSource.aggregate,p1);
  good(await L(B+"web-preview",teacher,{packet:p2,confirm:true}),201);
  const state2=good(await W("/web/state",A));eq(state2.source.status,"ready");eq(state2.source.packet.payload.assessment.combined_approved,1);
  const p2act={action:"aggregate_import",seq:p2.seq,checksum_sha256:p2.checksum_sha256},p2v=await preview(A,p2act);
  const bridge=path.join(x.root,"report-bridge.json"),original=fs.readFileSync(bridge);
  // Forged but rehashed packet with disallowed field is blocked even if local source is tampered.
  const {checksum_sha256:_,...head}=p2;const badPayload={...p2.payload,device_id:"M01"},badHead={...head,payload:badPayload,payload_sha256:hash(badPayload)},badPacket={...badHead,checksum_sha256:hash(badHead)};
  ck(!validAggregate(badPacket));fs.writeFileSync(bridge,JSON.stringify({last_seq:2,last_packet:badPacket,accepted:badPacket}));eq(good(await W("/web/state",A)).source.status,"invalid");
  eq((await W("/web/confirm",A,{action:p2v.action,revision:p2v.revision,preview_sha256:p2v.preview_sha256,confirm:true})).status,409);fs.writeFileSync(bridge,original);
  eq((await confirm(A,p2v)).revision,4);
  const final=good(await W("/web/state",A));eq(final.aggregate,p2);eq(final.aggregate.payload.assessment.combined_approved,1);eq(final.aggregate.payload.assessment.combined_pending,1);
  const json=JSON.stringify(final.aggregate);for(const forbidden of ["M01",ex.exam_id,rec.receipt_id,"zero_score_count_local","mean_score_local","Sân trường","content_base64","student_alias"])ck(!json.includes(forbidden),forbidden);
  // Revert source to authentic earlier packet, cannot roll back.
  fs.writeFileSync(bridge,JSON.stringify({last_seq:1,last_packet:p1,accepted:p1}));const old=good(await W("/web/state",A));eq(old.source.status,"stale_source");eq(old.aggregate,p2);fs.writeFileSync(bridge,original);
  // Admin-only ticket transitions, exact own schedule cancellation, save & restart.
  good(await W("/web/state",D));const t1=await preview(D,{action:"ticket_advance",id:"t-1"});eq((await confirm(D,t1)).revision,5);good(await W("/web/state",D));
  const t2=await preview(D,{action:"ticket_advance",id:"t-1"});eq((await confirm(D,t2)).revision,6);good(await W("/web/state",D));
  eq((await W("/web/preview",D,{action:"ticket_advance",id:"t-1"})).status,409);
  const rm=await preview(A,{action:"schedule_remove",id:"s-4"});eq((await confirm(A,rm)).revision,7);
  const beforeRestart=good(await W("/web/state",A));eq(beforeRestart.schedule.length,3);eq(beforeRestart.tickets[0].status,"closed");
  await w.close();w=await startWebAdmin({root,bridgeRoot:x.root,users,now:()=>clock});
  eq((await W("/web/state",A)).status,401);const newA=await login(users[0]);const restarted=good(await W("/web/state",newA));eq(restarted,beforeRestart);
  const stateFile=path.join(root,"web-admin-state.json"),save=fs.readFileSync(stateFile);fs.writeFileSync(stateFile,JSON.stringify({data:restarted,checksum:"0".repeat(64)}));assert.throws(()=>createModel({root,bridgeFile:bridge}),/không toàn vẹn/);checks++;fs.writeFileSync(stateFile,save);
  good(await W("/web/logout",newA,{}));eq((await W("/web/state",newA)).status,401);
  const exp=await login(users[0]);clock+=31*60000;eq((await W("/web/state",exp)).status,401);
  // Web never writes Hub data or source, no outward calls. Original bridge exact.
  eq(fs.readFileSync(bridge),original);
  if(process.env.M7_CAPTURE_REPLAY)fs.writeFileSync(process.env.M7_CAPTURE_REPLAY,JSON.stringify({format:"m7-web-response-replay-v1",fixture_only:true,records},null,2),{mode:0o600});
  console.log(JSON.stringify({status:"PASS",checks,questions:all.total,scheduleConflictTypes:3,roomPacket:p1.seq,examPacket:p2.seq,webRestart:true,isolated:true}));
 }finally{if(w)await w.close();await x.close()}
});
