"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {ExamEngine}=require("../src/modules/exam-engine");
const {LanGameEngine}=require("../src/modules/game-engine");
const {LanHubServer}=require("../src/server/lan-hub");
const {StudentAgent}=require("../src/agent/student-agent");
const {ensureInternalTlsMaterial}=require("../src/common/tls");
const https=require("node:https");
const common={roomId:"R",sessionId:"S",createdBy:"GV"};

test("D-M3-01: strictly ordered drafts, exact duplicate is safe; late and malformed data do not replace known draft",()=>{
  const e=new ExamEngine();
  const x=e.createExam({...common,targetDeviceIds:["M01"],questionIds:["SYN-L3-001"],shuffleQuestions:false,shuffleOptions:false,durationSec:60,graceSec:30}).exam;
  const p={roomId:"R",examId:x.exam_id,deviceId:"M01"};
  assert.equal(e.joinExam({...p,examCode:x.exam_code}).status,200);
  const newer={"SYN-L3-001":0},old={"SYN-L3-001":1};
  assert.equal(e.saveDraft({...p,answers:newer,draftSeq:2}).status,200);
  assert.equal(e.saveDraft({...p,answers:old,draftSeq:1}).stale_draft_ignored,true);
  assert.equal(e.saveDraft({...p,answers:newer,draftSeq:2}).deduplicated,true);
  assert.equal(e.saveDraft({...p,answers:old,draftSeq:2}).status,409);
  for (const seq of [null,-1,1.2,"3",Number.MAX_SAFE_INTEGER+1])assert.equal(e.saveDraft({...p,answers:old,draftSeq:seq}).status,400);
  x.ends_at=x.attempts.get("M01").draft_saved_at;
  assert.equal(e.saveDraft({...p,answers:old,draftSeq:3}).status,409);
  assert.deepEqual(x.attempts.get("M01").draft_answers,newer);
  const grace=e.submitExam({...p,answers:newer,clientSubmissionId:"grace",savedLocallyAt:"1990-01-01T00:00:00Z"});
  assert.equal(grace.status,201);assert.equal(grace.receipt.timing_status,"grace_verified_hub_draft");
  x.grace_ends_at=new Date(Date.now()-500).toISOString();
  assert.equal(e.submitExam({...p,answers:newer,clientSubmissionId:"grace"}).receipt.deduplicated,true);
  assert.equal(e.submitExam({...p,answers:old,clientSubmissionId:"grace"}).status,409);
});

test("D-M3-02: Hub deadline survives restart; forged local timestamps are advisory; grace unverified, late blocked",()=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"d-m3-deadline-"));
  try{
    let e=new ExamEngine({storageDir:tmp});
    const x=e.createExam({...common,targetDeviceIds:["M01","M02"],questionIds:["SYN-L3-001"],durationSec:30,graceSec:30}).exam;
    const p={roomId:"R",examId:x.exam_id},a={...p,deviceId:"M01"},b={...p,deviceId:"M02"};
    e.joinExam({...a,examCode:x.exam_code});e.joinExam({...b,examCode:x.exam_code});
    x.ends_at=new Date(Date.now()-10000).toISOString();e._persistExam(x);
    e=new ExamEngine({storageDir:tmp});
    const grace=e.submitExam({...a,answers:{"SYN-L3-001":1},clientSubmissionId:"x",savedLocallyAt:"1990-01-01T00:00:00Z"});
    assert.equal(grace.status,201);assert.equal(grace.receipt.timing_status,"grace_unverified_teacher_review");
    assert.equal(grace.receipt.review_status,"pending_teacher_review");
    const current=e.getExam("R",x.exam_id);current.grace_ends_at=new Date(Date.now()-1000).toISOString();e._persistExam(current);
    e=new ExamEngine({storageDir:tmp});
    const late=e.submitExam({...b,answers:{"SYN-L3-001":0},clientSubmissionId:"late",savedLocallyAt:"1990-01-01T00:00:00Z"});
    assert.equal(late.status,409);assert.equal(late.error_code,"EXAM_DEADLINE_PASSED");
    assert.equal(e.getExam("R",x.exam_id).attempts.get("M02").status,"in_progress");
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}
});

test("D-M3-03: game uses Hub receive time; late rounds rejected, frozen server time proves exact tie, replay cannot enter next phase",t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"d-m3-game-"));
  const start=Date.now();let now=start;t.mock.method(Date,"now",()=>now);
  try{
    let g=new LanGameEngine({storageDir:tmp});
    const game=g.createGame({...common,targetDevices:["M01","M02","M03"].map(device_id=>({device_id,group_id:"G"})),questionIds:["SYN-L3-001","SYN-L3-002"],roundCount:2,roundDurationSec:5}).game;
    const p={roomId:"R",gameId:game.game_id};
    g.startGame(p);now+=2000;
    const a={...p,deviceId:"M01",roundIndex:0,phase:"active",clientAnswerId:"id-1",answer:0};
    const b={...a,deviceId:"M02",clientAnswerId:"id-2"};
    const one=g.submitAnswer({...a,responseMs:1}),two=g.submitAnswer({...b,responseMs:4999});
    assert.equal(one.status,201);assert.equal(two.status,201);
    assert.equal(one.result.response_ms,2000);assert.equal(two.result.response_ms,2000);
    assert.equal(one.result.points_awarded,130);assert.equal(two.result.points_awarded,130);
    const standings=g.computeIndividualStandings(game);assert.equal(standings[0].rank,1);assert.equal(standings[1].rank,1);assert.equal(standings[0].is_tied,true);assert.equal(standings[1].is_tied,true);
    now=start+5000;
    const late=g.submitAnswer({...a,deviceId:"M03",clientAnswerId:"late",responseMs:1});
    assert.equal(late.status,409);assert.equal(late.error_code,"GAME_ROUND_EXPIRED");
    assert.equal(g.submitAnswer(a).status,200); // receipt only
    g.advanceRound(p);
    g=new LanGameEngine({storageDir:tmp});
    assert.equal(g.submitAnswer(a).result.deduplicated,true);
    assert.equal(g.submitAnswer({...a,roundIndex:1}).error_code,"GAME_ANSWER_REPLAY_CONFLICT");
    assert.equal(g.submitAnswer({...a,clientAnswerId:"fresh-stale"}).error_code,"GAME_ROUND_STALE");
    assert.equal(g.submitAnswer({...a,roundIndex:undefined}).status,400);
    assert.equal(Object.keys(g.getGame("R",game.game_id).rounds[1].answers).length,0);
    now+=1000;
    assert.equal(g.submitAnswer({...a,roundIndex:1,clientAnswerId:"fresh",answer:1}).status,201);
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}
});

test("D-M3-04: same-index rescue phase rejects stale answers and duplicate keys",()=>{
 const g=new LanGameEngine();const game=g.createGame({...common,mode:"class_quest",targetDevices:["M01","M02"].map(device_id=>({device_id,group_id:"G"})),questionIds:["SYN-L3-001","SYN-L3-002"],roundCount:1,classShields:1}).game;
 const p={roomId:"R",gameId:game.game_id},a={...p,deviceId:"M01",roundIndex:0,phase:"active",clientAnswerId:"a",answer:3};
 g.startGame(p);assert.equal(g.submitAnswer(a).status,201);
 assert.equal(g.advanceRound({...p,onlineDeviceIds:["M01","M02"]}).transition,"rescue_round_started");
 assert.equal(g.submitAnswer({...a,clientAnswerId:"new"}).error_code,"GAME_ROUND_STALE");
 assert.equal(g.submitAnswer({...a,phase:"rescue_active"}).error_code,"GAME_ANSWER_REPLAY_CONFLICT");
 assert.equal(g.submitAnswer({...a,phase:"rescue_active",clientAnswerId:"rescue",answer:1}).status,201);
});

test("D-M3-05: HTTPS end and switch close exam/game, preserve latest draft, prevent student writes and old-session access",async()=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"d-m3-session-")),rid="ROOM-DEMO-01";
 const tlsConfig=ensureInternalTlsMaterial({tlsDir:path.join(tmp,"tls"),roomId:rid});
 const hub=new LanHubServer({host:"127.0.0.1",port:0,storageDir:path.join(tmp,"hub"),tlsConfig,realAuthEnabled:true,datasetKind:"synthetic"});
 hub.auth.upsertUser({username:"gv-boundary",password:"BoundaryTest#123",role:"admin"});
 const info=await hub.start();const base="/api/v1/rooms/"+rid;
 function req(method,route,token,body){return new Promise((resolve,reject)=>{
   const b=body?Buffer.from(JSON.stringify(body)):null,headers={"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{}),...(b?{"Content-Length":b.length}:{})};
   const req=https.request(info.url+route,{method,headers,ca:tlsConfig.caCertPem,rejectUnauthorized:true},res=>{const chunks=[];res.on("data",d=>chunks.push(d));res.on("end",()=>resolve({status:res.statusCode,data:JSON.parse(Buffer.concat(chunks))}));});req.on("error",reject);if(b)req.write(b);req.end();
 });}
 let ag;
 try{
   let tok=(await req("POST","/api/v1/auth/login",null,{username:"gv-boundary",password:"BoundaryTest#123",room_id:rid})).data.token;
   const en=await req("POST","/api/v1/auth/enrollment-code",tok,{room_id:rid,device_id:"M01"});
   ag=new StudentAgent({hubUrl:info.url,roomId:rid,deviceId:"M01",vaultDir:path.join(tmp,"agent"),caCertPem:tlsConfig.caCertPem});
   await ag.enroll(en.data.enrollment_code);
   const scope={mode:"single",device_ids:["M01"]};
   async function createPair(token){const ex=await req("POST",base+"/exams",token,{question_ids:["SYN-L3-001"],shuffle_questions:false,shuffle_options:false,exam_code:"CHECK",duration_sec:300,target_scope:scope});assert.equal(ex.status,201);
     const ga=await req("POST",base+"/games",token,{round_count:2,target_scope:scope});assert.equal(ga.status,201);
     const eid=ex.data.exam_id,gid=ga.data.game_id;
     assert.equal((await ag.joinExam(eid,"CHECK")).status,200);
     assert.equal((await ag.syncExamDraft(eid,{"SYN-L3-001":0})).status,200);
     assert.equal((await ag.joinGame(gid)).status,200);assert.equal((await req("POST",base+"/games/"+gid+"/start",token,{})).status,200);
     assert.equal((await ag.getGameState(gid)).status,200);return {eid,gid};
   }
   const first=await createPair(tok);
   assert.equal((await req("POST",base+"/session/stage",tok,{stage:"ket_thuc"})).status,200);
   assert.equal((await ag.apiCall("POST",base+"/exams/"+first.eid+"/autosave",{draft_seq:10,answers:{"SYN-L3-001":1}})).status,409);
   assert.equal((await ag.apiCall("POST",base+"/exams/"+first.eid+"/submit",{client_submission_id:"late",answers:{}})).status,409);
   assert.equal((await ag.submitGameAnswer(first.gid,0)).status,409);
   const ex=await req("GET",base+"/exams/"+first.eid,tok);
   assert.equal(ex.data.status,"closed");assert.equal(ex.data.attempts[0].auto_score,1);
   assert.equal((await req("GET",base+"/games/"+first.gid,tok)).data.status,"finished");
   let sw=await req("POST",base+"/session/new",tok,{class_name:"Lớp mẫu",lesson_title:"M3 mẫu"});
   assert.equal(sw.status,200);tok=sw.data.token;
   const second=await createPair(tok);
   assert.equal((await ag.joinExam(first.eid,"CHECK")).status,409);
   assert.equal((await ag.getGameState(first.gid)).status,409);
   sw=await req("POST",base+"/session/new",tok,{class_name:"Lớp mẫu 2",lesson_title:"M3 mẫu 2"});
   assert.equal(sw.status,200);tok=sw.data.token;
   assert.equal((await ag.submitGameAnswer(second.gid,0)).status,409);
   assert.equal((await req("GET",base+"/exams/"+second.eid,tok)).data.status,"closed");
   assert.equal((await req("GET",base+"/games/"+second.gid,tok)).data.status,"finished");
   assert.equal((await req("GET","/api/v1/health",null)).data.real_os_control_enabled,false);
 }finally{ag?.stop();await hub.stop();fs.rmSync(tmp,{recursive:true,force:true});}
});
