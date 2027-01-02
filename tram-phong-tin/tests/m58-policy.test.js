"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const {startM52}=require("../scripts/m5-loopback"),{cases,presets,verdict}=require("../scripts/m58-policy");
test("M5.8 isolated category policy, actor/scope/expiry, LAN remains independent",async()=>{
 let tick=Date.now();const password="m58-test-only#2027",x=await startM52({password,edgeCases:true,policyClock:()=>tick});let checks=0;
 const eq=(a,b,msg)=>{checks++;assert.deepEqual(a,b,msg)},ck=(v,msg)=>{checks++;assert.ok(v,msg)};
 const R=x.BASE,W="/m58/",roles=new Map(),records=[];for(const a of x.agents)roles.set(a.token,a.deviceId);
 async function req(p,t=null,b=null){const h={Accept:"application/json"};if(t)h.Authorization="Bearer "+t;if(b!==null)h["Content-Type"]="application/json";const r=await fetch(x.url+p,{method:b===null?"GET":"POST",headers:h,body:b===null?undefined:JSON.stringify(b)}),data=await r.json();
  if(data.token&&r.ok)roles.set(data.token,p.endsWith("/login")?"teacher":data.device_id);
  const scrub=v=>Array.isArray(v)?v.map(scrub):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,/jti|token|password|device_secret|enrollment_code/i.test(k)?"[synthetic-redacted]":scrub(x)])):v;
  if(process.env.M58_CAPTURE_REPLAY)records.push({path:p,method:b===null?"GET":"POST",role:roles.get(t)||"anonymous",status:r.status,data:scrub(data)});
  return {status:r.status,data};
 }
 const good=(r,s=200)=>{eq(r.status,s,JSON.stringify(r.data));return r.data};
 const noNetwork=o=>{eq(o.network_call_made,false);eq(o.real_network_changed,false);eq(o.real_os_firewall_executed,false);eq(o.lan_core_independent,true)};
 try{
  good(await req("/api/v1/health"));const T=good(await req("/api/v1/auth/login",null,{username:"gv-thu-nghiem",password})).token;
  await new Promise(r=>setTimeout(r,3400));
  const room=good(await req(R+"/state",T));eq(room.devices.length,40);
  const pair=good(await req("/api/v1/auth/enrollment-code",T,{device_id:"M01"}),201);
  const S=good(await req("/api/v1/devices/register",null,{device_id:"M01",enrollment_code:pair.enrollment_code}),201).token;
  good(await req(R+"/devices/M01/heartbeat",S,{heartbeat_seq:1}));
  const S2=x.agents[1].token,S3=x.agents[2].token;
  const core=JSON.stringify(x.hub.internetPolicy.exportSnapshotState());
  eq((await req(W+"policy")).status,401);eq((await req(W+"policy",x.agents[34].token)).status,401);eq((await req(W+"policy",x.agents[21].token)).status,409);
  const initial=good(await req(W+"policy",T));noNetwork(initial);eq(initial.model.profile,"lan_only");eq(initial.model.reason,"no_model");eq(initial.devices.length,40);eq(initial.devices.filter(d=>d.eligible).length,36);eq(initial.presets.length,3);eq(initial.cases.length,6);eq(initial.core.read_only,true);
  const initialStudent=good(await req(W+"policy",S));eq(initialStudent.devices,undefined);eq(initialStudent.history,undefined);eq(initialStudent.presets,undefined);eq(initialStudent.model.record,null);
  const b={profile:"allowlist_only",device_ids:["M01","M02"],duration_min:5};
  eq((await req(W+"preview",S,b)).status,403);eq((await req(W+"preview",T,{...b,url:"https://example.invalid"})).status,400);
  eq((await req(W+"preview",T,{...b,device_ids:["M01","M01"]})).status,400);eq((await req(W+"preview",T,{...b,device_ids:["M35"]})).status,409);eq((await req(W+"preview",T,{...b,device_ids:["M36"]})).status,409);
  eq((await req(W+"preview",T,{...b,duration_min:0})).status,400);eq((await req(W+"preview",T,{...b,profile:"unknown"})).status,400);
  eq((await req(W+"evaluate",S,{case_id:"curated",device_id:"M02"})).status,400);eq((await req(W+"evaluate",S,{case_id:"https://example.invalid"})).status,400);
  const p=good(await req(W+"preview",T,b));noNetwork(p);eq(p.device_ids,["M01","M02"]);eq(p.examples.map(x=>x.allowed),[true,true,true,false,false,false]);
  const c={...b,preview_sha256:p.preview_sha256,confirm:true};
  eq((await req(W+"confirm",T,{...c,confirm:false})).status,400);eq((await req(W+"confirm",T,{...c,device_ids:["M02"]})).status,409);
  x.hub.auth.upsertUser({username:"gv-mau-hai",password:"synthetic-other#2027",role:"teacher",allowedRooms:[x.ROOM]});
  const other=good(await req("/api/v1/auth/login",null,{username:"gv-mau-hai",password:"synthetic-other#2027"})).token;
  eq((await req(W+"confirm",other,c)).status,409);
  const saved=good(await req(W+"confirm",T,c),201);noNetwork(saved);eq(saved.model.record.seq,1);eq(saved.model.record.expires_at_ms,tick+300000);
  tick+=1000;const retry=good(await req(W+"confirm",T,c));ck(retry.deduplicated);eq(retry.model.record.expires_at_ms,saved.model.record.expires_at_ms);
  const teacherModel=good(await req(W+"policy",T));eq(teacherModel.history.length,1);eq(teacherModel.model.profile,"allowlist_only");
  const own=good(await req(W+"policy",S));eq(own.model.profile,"allowlist_only");eq(Object.keys(own.model.record).sort(),["expires_at_ms","seq"]);eq(own.history,undefined);
  const outside=good(await req(W+"policy",S3));eq(outside.model.profile,"lan_only");eq(outside.model.reason,"outside_scope");
  const e=good(await req(W+"evaluate",T,{device_id:"M01",case_id:"curated"}));noNetwork(e);eq(e.allowed,true);
  const es=good(await req(W+"evaluate",S,{case_id:"guided"}));eq(es.allowed,false);eq(es.profile,"allowlist_only");
  eq(good(await req(W+"evaluate",S3,{case_id:"curated"})).allowed,false);
  eq(good(await req(W+"evaluate",S,{case_id:"lan"})).allowed,true);
  // Core exam and learning still work while the model is active.
  const ex=good(await req(R+"/exams",T,{target_scope:{device_ids:["M01"]},exam_code:"123456"}),201);
  const paper=good(await req(R+"/exams/"+ex.exam_id+"/join",S,{exam_code:"123456"}));eq(paper.questions.length,3);
  const before=x.hub.exams.getExam(x.ROOM,ex.exam_id);ck(before);const examSnapshot=JSON.stringify({session:before.session_id,status:before.status,attempts:[...before.attempts.entries()]});
  // Teacher preview cannot be reused after another confirmed change or expiry.
  const p2=good(await req(W+"preview",T,{...b,profile:"guided_web"}));const pOther=good(await req(W+"preview",other,{...b,profile:"lan_only"}));
  const second=good(await req(W+"confirm",other,{...b,profile:"lan_only",preview_sha256:pOther.preview_sha256,confirm:true}),201);eq(second.model.record.seq,2);
  eq((await req(W+"confirm",T,{...b,profile:"guided_web",preview_sha256:p2.preview_sha256,confirm:true})).status,409);
  const p3=good(await req(W+"preview",T,{...b,profile:"guided_web"}));tick+=120001;
  eq((await req(W+"confirm",T,{...b,profile:"guided_web",preview_sha256:p3.preview_sha256,confirm:true})).status,409);
  const p4=good(await req(W+"preview",T,{...b,profile:"guided_web",device_ids:initial.devices.filter(x=>x.eligible).map(x=>x.device_id),duration_min:10}));
  const third=good(await req(W+"confirm",T,{profile:p4.profile,device_ids:p4.device_ids,duration_min:p4.duration_min,preview_sha256:p4.preview_sha256,confirm:true}),201);eq(third.model.record.device_ids.length,36);
  const expected={lan_only:[1,1,0,0,0,0],allowlist_only:[1,1,1,0,0,0],guided_web:[1,1,1,1,0,0]};
  for(const p of presets)for(const [i,c] of cases.entries())eq(verdict(p.id,c.id).allowed,Boolean(expected[p.id][i]));
  // Every eligible synthetic device sees only its profile; evaluate fixed internal and unrelated cases.
  const tokens=new Map(x.agents.map(a=>[a.deviceId,a.token]));tokens.set("M01",S);
  good(await req(R+"/devices/M01/heartbeat",S,{heartbeat_seq:2}));
  for(const id of p4.device_ids){const t=tokens.get(id),v=good(await req(W+"policy",t));eq(v.model.profile,"guided_web");eq(v.model.record.device_ids,undefined);eq(good(await req(W+"evaluate",t,{case_id:"lan"})).allowed,true);eq(good(await req(W+"evaluate",t,{case_id:"unknown_file"})).allowed,false)}
  eq(good(await req(W+"evaluate",S,{case_id:"guided"})).allowed,true);
  tick=third.model.record.expires_at_ms;
  const expired=good(await req(W+"policy",T));eq(expired.model.profile,"lan_only");eq(expired.model.reason,"expired");eq(expired.history.length,3);
  const expiredStu=good(await req(W+"policy",S));eq(expiredStu.model.reason,"expired");eq(good(await req(W+"evaluate",S,{case_id:"curated"})).allowed,false);eq(good(await req(W+"evaluate",S,{case_id:"lan"})).allowed,true);
  eq((await req(W+"confirm",T,{profile:p4.profile,device_ids:p4.device_ids,duration_min:p4.duration_min,preview_sha256:p4.preview_sha256,confirm:true})).status,409);
  const after=x.hub.exams.getExam(x.ROOM,ex.exam_id);eq(JSON.stringify({session:after.session_id,status:after.status,attempts:[...after.attempts.entries()]}),examSnapshot);eq(JSON.stringify(x.hub.internetPolicy.exportSnapshotState()),core);
  const file=JSON.parse(fs.readFileSync(path.join(x.root,"policy-demo-ledger.json"),"utf8"));eq(file.records.length,3);eq(file.records[2].seq,3);
  const closedPreview=good(await req(W+"preview",T,b));good(await req(R+"/session/stage",T,{stage:"ket_thuc"}));
  const closed=good(await req(W+"policy",T));eq(closed.model.reason,"session_closed");eq(closed.model.profile,"lan_only");eq((await req(W+"confirm",T,{...b,preview_sha256:closedPreview.preview_sha256,confirm:true})).status,409);
  eq(good(await req(W+"evaluate",S2,{case_id:"lan"})).allowed,true);
  eq(JSON.stringify(x.hub.internetPolicy.exportSnapshotState()),core);
  const audit=fs.readFileSync(path.join(x.root,"audit.jsonl"),"utf8");ck(audit.includes("policy_demo:confirm"));ck(!audit.includes("internet:policy_update"));
  if(process.env.M58_CAPTURE_REPLAY)fs.writeFileSync(process.env.M58_CAPTURE_REPLAY,JSON.stringify({format:"m58-synthetic-response-replay-v1",fixture_only:true,records},null,2),{mode:0o600});
  console.log(JSON.stringify({status:"PASS",checks,devices:40,eligible:36,expiry:true,coreUnchanged:true,synthetic:true}));
 }finally{await x.close()}
});
