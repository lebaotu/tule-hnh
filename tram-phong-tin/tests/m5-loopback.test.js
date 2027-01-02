"use strict";
const assert=require("node:assert/strict"),test=require("node:test"),fs=require("node:fs");
const {startM52}=require("../scripts/m5-loopback");
const delay=ms=>new Promise(r=>setTimeout(r,ms));
test("M5.2 gateway + 40 synthetic clients, TLS/Auth, real ACK, exam and game",async()=>{
 const password="m52-test-only#2027",x=await startM52({password});
 let checks=0;
 const ck=(v,msg)=>{checks++;assert.ok(v,msg)},eq=(a,b,msg)=>{checks++;assert.deepEqual(a,b,msg)};
 const R=x.BASE;
 const records=[],roles=new Map();
 const capture=process.env.M52_CAPTURE_REPLAY;
 function redact(v,k=""){if(["token","device_secret","enrollment_code","password","access_token","refresh_token"].includes(k))return "[synthetic-fixture-redacted]";if(Array.isArray(v))return v.map(x=>redact(x));if(v&&typeof v==="object")return Object.fromEntries(Object.entries(v).map(([a,b])=>[a,redact(b,a)]));return v}
 async function req(p,{method="GET",token=null,body=null,extra={}}={}){
  const headers={Accept:"application/json",...extra};if(token)headers.Authorization="Bearer "+token;if(body!==null)headers["Content-Type"]="application/json";
  const r=await fetch(x.url+p,{method,headers,body:body===null?undefined:JSON.stringify(body)});let data;
  try{data=await r.json()}catch{data=null}
  if(capture){
   if(data?.token&&r.ok)roles.set(data.token,p.endsWith("/login")?"teacher":"student");
   records.push({path:p,method,role:roles.get(token)||"anonymous",status:r.status,data:redact(data)});
  }
  return {status:r.status,data};
 }
 const post=(p,t,b)=>req(p,{method:"POST",token:t,body:b});
 const good=(r,status=200)=>{eq(r.status,status,JSON.stringify(r.data));return r.data};
 try{
  const health=good(await req("/api/v1/health"));eq(health.dataset_kind,"synthetic");eq(health.bind_host,"127.0.0.1");ck(health.real_auth_enabled);ck(health.tls.tls_enabled);eq(health.real_os_control_enabled,false);
  eq((await req(R+"/state")).status,401);
  eq((await post("/api/v1/auth/teacher-session",null,{})).status,403);
  eq((await req("/api/v1/health",{extra:{Origin:"https://evil.invalid"}})).status,403);
  eq((await req("/api/v1/health?ignored=x")).status,403);
  eq((await post("/api/v1/auth/login",null,{username:"gv-thu-nghiem",password:"wrong"})).status,401);
  const login=good(await post("/api/v1/auth/login",null,{username:"gv-thu-nghiem",password})),T=login.token;
  eq(login.role,"teacher");
  await delay(3600);
  let s=good(await req(R+"/state",{token:T}));eq(s.devices.length,40);
  const eligible=s.devices.filter(d=>d.registered&&d.simulated&&!d.revoked&&d.status==="online").map(d=>d.device_id);
  eq(eligible.length,36);eq(s.devices.find(d=>d.device_id==="M35").revoked,true);eq(s.devices.find(d=>d.device_id==="M36").status,"error");
  eq(s.devices.find(d=>d.device_id==="M22").status,"offline");eq(s.devices.find(d=>d.device_id==="M27").status,"offline");
  eq((await post(R+"/commands",T,{action:"lock",target_scope:{device_ids:["M01"]}})).status,403);
  eq((await post(R+"/network-config",T,{bind_host:"0.0.0.0"})).status,403);
  eq((await post(R+"/commands",T,{action:"notice",target_scope:{device_ids:["M35"]},params:{message:"test"}})).status,409);
  eq((await post(R+"/commands",T,{action:"notice",target_scope:{device_ids:["M01","M01"]},params:{message:"test"}})).status,400);
  let n=good(await post(R+"/commands",T,{action:"notice",target_scope:{device_ids:eligible},params:{message:"Lời nhắc thử nghiệm, không OS"}}));eq(n.targets.length,36);ck(n.simulated);eq(Boolean(n.real_os_control),false);
  let a;for(let i=0;i<16;i++){a=good(await req("/m52/notices/"+n.command_id,{token:T}));if(a.entries.every(z=>z.acked))break;await delay(180)}
  eq(a.entries.length,36);ck(a.entries.every(z=>z.acked&&z.acked_at),"36 explicit matching ACK");
  // one-time enrollment, replaces only the synthetic M01 agent.
  const pair=good(await post("/api/v1/auth/enrollment-code",T,{device_id:"M01"}),201);
  const student=good(await post("/api/v1/devices/register",null,{device_id:"M01",enrollment_code:pair.enrollment_code}),201),S=student.token;
  eq(student.device_id,"M01");eq((await post("/api/v1/devices/register",null,{device_id:"M01",enrollment_code:pair.enrollment_code})).status,401);
  eq((await req(R+"/state",{token:S})).status,403);
  eq((await req("/m52/student-notices?x=1",{token:S})).status,403);
  eq((await req("/m52/student-notices",{token:T})).status,403);
  eq((await post("/m52/student-notices/ack",S,{command_id:"not-assigned"})).status,404);
  eq((await post(R+"/devices/M01/heartbeat",x.agents.find(z=>z.deviceId==="M01").token,{heartbeat_seq:999})).status,401);
  eq((await post(R+"/commands",S,{action:"notice",target_scope:{device_ids:["M02"]},params:{message:"no"}})).status,403);
  eq((await req("/m52/notices/"+n.command_id,{token:S})).status,403);
  good(await post(R+"/devices/M01/heartbeat",S,{heartbeat_seq:1}));
  eq((await post(R+"/devices/M02/heartbeat",S,{heartbeat_seq:1})).status,403);
  const n2=good(await post(R+"/commands",T,{action:"notice",target_scope:{device_ids:["M01"]},params:{message:"Đọc lời nhắc"}}));
  const own=good(await req("/m52/student-notices",{token:S}));ck(own.notices.some(z=>z.command_id===n2.command_id&&!z.acked));
  eq(good(await req("/m52/notices/"+n2.command_id,{token:T})).entries[0].acked,false);
  good(await post("/m52/student-notices/ack",S,{command_id:n2.command_id}));
  eq(good(await req("/m52/notices/"+n2.command_id,{token:T})).entries[0].acked,true);
  ck(good(await req("/m52/student-notices",{token:S})).notices.find(z=>z.command_id===n2.command_id).acked);
  // Reconnect one stopped synthetic agent: its genuine heartbeat updates status.
  const recovered=x.agents.find(z=>z.deviceId==="M22");
  recovered.setNetworkOffline(false);await recovered.sendHeartbeat();
  s=good(await req(R+"/state",{token:T}));eq(s.devices.find(d=>d.device_id==="M22").status,"online");
  ck(s.devices.find(d=>d.device_id==="M27").status==="offline");
  good(await post(R+"/session/stage",T,{stage:"thuc_hanh"}));
  const ex=good(await post(R+"/exams",T,{target_scope:{device_ids:["M01"]},exam_code:"123456"}),201);
  const E=R+"/exams/"+ex.exam_id;
  ck(ex.question_count===3);eq((await post(E+"/join",S,{exam_code:"000000"})).status,403);
  const paper=good(await post(E+"/join",S,{exam_code:"123456"}));eq(paper.questions.length,3);
  ck(!JSON.stringify(paper.questions).includes("answer_key"));ck(paper.clock.remaining_ms>0);
  const answers=Object.fromEntries(paper.questions.map(q=>[q.id,0]));
  const draft=good(await post(E+"/autosave",S,{answers,draft_seq:1}));eq(draft.draft_seq,1);
  const conf=await post(E+"/autosave",S,{answers:{[paper.questions[0].id]:1},draft_seq:1});eq(conf.status,409);
  const newer={...answers,[paper.questions[0].id]:2};
  const saved=good(await post(E+"/autosave",S,{answers:newer,draft_seq:2}));eq(saved.draft_seq,2);
  const stale=good(await post(E+"/autosave",S,{answers,draft_seq:1}));ck(stale.stale_draft_ignored);eq(stale.draft_seq,2);
  const rejoin=good(await post(E+"/join",S,{exam_code:"123456"}));eq(rejoin.draft_answers,newer);eq(rejoin.draft_seq,2);
  let rec=good(await post(E+"/submit",S,{answers,client_submission_id:"m52-case-one"}),201);
  ck(rec.receipt_id);ck(rec.durable);eq(good(await post(E+"/submit",S,{answers,client_submission_id:"m52-case-one"})).receipt_id,rec.receipt_id);
  const summary=good(await req(E,{token:T}));eq(summary.summary.submitted_count,1);eq(summary.attempts[0].review_status,"pending_teacher_review");
  eq((await post(E+"/review/M01",S,{review_status:"approved"})).status,403);
  good(await post(E+"/review/M01",T,{review_status:"approved"}));eq(good(await req(E,{token:T})).summary.approved_count,1);
  const g=good(await post(R+"/games",T,{target_scope:{device_ids:["M01"]}}),201);const G=R+"/games/"+g.game_id;
  good(await post(G+"/join",S,{}));eq((await post(G+"/start",S,{})).status,403);good(await post(G+"/start",T,{}));
  let me=good(await req(G+"/me",{token:S}));ck(!JSON.stringify(me.current_round.question).includes("answer_key"));
  const round=me.current_round;
  const got=await post(G+"/answer",S,{answer:0,round_index:round.round_index,phase:round.phase,client_answer_id:"m52-ga-one"});
  ck([200,201].includes(got.status),JSON.stringify(got.data));
  me=good(await req(G+"/me",{token:S}));ck(me.current_round.already_answered);ck(Number.isFinite(me.player.score));
  eq((await post(G+"/next-round",S,{})).status,403);
  for(let i=1;i<3;i++){
   good(await post(G+"/next-round",T,{}));let step=good(await req(G+"/me",{token:S}));eq(step.current_round.round_index,i);ck(!step.current_round.already_answered);
   const response=await post(G+"/answer",S,{answer:0,round_index:step.current_round.round_index,phase:step.current_round.phase,client_answer_id:"m52-ga-"+i});ck([200,201].includes(response.status));
   const done=good(await req(G+"/me",{token:S}));ck(done.current_round.already_answered);
  }
  good(await post(G+"/finish",T,{}));
  eq(good(await req(G,{token:T})).status,"finished");
  good(await post(R+"/session/stage",T,{stage:"ket_thuc"}));
  eq((await post(R+"/commands",T,{action:"notice",target_scope:{device_ids:["M01"]},params:{message:"late"}})).status,409);
  eq((await req("/m52/student-notices",{token:S})).status,409);
  const log=fs.readFileSync(x.root+"/audit.jsonl","utf8");ck(!log.includes(password));ck(!log.includes(T));ck(!log.includes(S));ck(!log.includes(pair.enrollment_code));
  if(capture)fs.writeFileSync(capture,JSON.stringify({format:"m52-synthetic-response-replay-v1",fixture_only:true,records},null,2),{mode:0o600});
  console.log(JSON.stringify({status:"PASS",checks,devices:40,eligible:36,explicitAcks:36,examReceipt:true,teacherReview:true,game:true,synthetic:true}));
 }finally{await x.close()}
});
