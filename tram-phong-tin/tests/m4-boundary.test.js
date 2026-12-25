"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {InternetPolicyEngine}=require("../src/modules/internet-policy");
const {MaintenanceOpsEngine,compareSemver}=require("../src/modules/maintenance-ops");
const {MachNgocSyncEngine}=require("../src/modules/mach-ngoc-sync");
const {inspectAM1D1SourceFile,loadQuestionsFromReference}=require("../src/modules/question-bank-ref");
const {LanHubServer}=require("../src/server/lan-hub");
const {sha256Hex}=require("../src/common/crypto");
const {canonicalJson}=require("../src/common/schema");
function temp(t){const d=fs.mkdtempSync(path.join(os.tmpdir(),"tpt-d-m4-"));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));return d;}
function room(){return {room_id:"ROOM-R1",devices:new Map([["M01",{agent_version:"0.3.0"}],["M02",{agent_version:"0.5.0"}],["M03",{agent_version:"0.3.0"}],["M04",{agent_version:"0.3.0",revoked:true}]])};}
function packageFor(m,version="0.4.0"){const r=m.registerSimulatedUpdatePackage({version});assert.equal(r.status,201);return r.package;}
function start(m,r,p,ids=["M01"]){const x=m.startCanaryRollout({room:r,packageId:p.package_id,pilotDeviceIds:ids});assert.equal(x.status,201);return x.rollout.rollout_id;}
function verify(m,r,p,id,deviceId="M01"){return m.verifyCanaryDevice({room:r,rolloutId:id,deviceId,reportedSha256:p.sha256,reportedVersion:p.version});}
test("D-M4-01: policy is active-session scoped and URL segment/origin bound",t=>{
 const d=temp(t);let e=new InternetPolicyEngine({storageDir:d});
 assert.equal(e.updateRoomPolicy({roomId:"R",sessionId:"S1",internetAvailable:true,focusProfile:"allowlist_only",allowedResources:["https://example.invalid/lesson"]}).status,200);
 for(const url of ["https://example.invalid/lesson","https://example.invalid/lesson/3"]) assert.equal(e.evaluateResourceAccess({roomId:"R",sessionId:"S1",url}).allowed,true);
 for(const url of ["https://example.invalid/lesson-other","http://example.invalid/lesson","https://example.invalid:8443/lesson","https://name@example.invalid/lesson","https://example.invalid/lesson/%2fthing"]) assert.equal(e.evaluateResourceAccess({roomId:"R",sessionId:"S1",url}).allowed,false,url);
 e=new InternetPolicyEngine({storageDir:d});
 for(const sessionId of ["S2",null]) assert.equal(e.evaluateResourceAccess({roomId:"R",sessionId,url:"https://example.invalid/lesson"}).allowed,false);
 assert.equal(e.evaluateResourceAccess({roomId:"OTHER",sessionId:"S1",url:"https://example.invalid/lesson"}).allowed,false);
});
test("D-M4-02: connector modes and receipts are room-local, durable",t=>{
 const d=temp(t);let e=new InternetPolicyEngine({storageDir:d});
 assert.equal(e.setConnectorMode({roomId:"A",connectorId:"google_drive_sim",mode:"online"}).status,200);
 const info={packageId:"sim-id",checksum:"c",summary:{}};
 assert.equal(e.simulateDeliver("google_drive_sim",{...info,roomId:"A"}).ok,true);
 assert.equal(e.simulateDeliver("google_drive_sim",{...info,roomId:"B"}).ok,false);
 e=new InternetPolicyEngine({storageDir:d});
 assert.equal(e.getConnectorPublic("A","google_drive_sim").delivered_count,1);
 assert.equal(e.getConnectorPublic("B","google_drive_sim").delivered_count,0);
 assert.equal(e.simulateDeliver("google_drive_sim",{...info,roomId:"A"}).deduplicated,true);
});
test("D-M4-03: canary wave rejects downgrade, revoked, missing, empty and leaves every target unchanged",()=>{
 const m=new MaintenanceOpsEngine(),r=room(),p=packageFor(m),id=start(m,r,p);
 assert.equal(verify(m,r,p,id).status,200);
 for(const ids of [["M03","M02"],["M03","M04"],["M03","X"],["M01"]]){
   assert.equal(m.promoteCanaryRollout({room:r,rolloutId:id,waveDeviceIds:ids,confirm:true}).ok,false);
   assert.equal(r.devices.get("M03").agent_version,"0.3.0");
 }
 assert.equal(m.promoteCanaryRollout({room:r,rolloutId:id,waveDeviceIds:["M03"],confirm:"false"}).ok,false);
 assert.equal(m.promoteCanaryRollout({room:r,rolloutId:id,waveDeviceIds:["M03"],confirm:true}).status,200);
 assert.equal(r.devices.get("M02").agent_version,"0.5.0");
});
test("D-M4-04: rollback does not revive staged verification or override a newer rollout",()=>{
 const m=new MaintenanceOpsEngine(),r=room(),p=packageFor(m),a=start(m,r,p);
 assert.equal(verify(m,r,p,a).status,200);
 const q=packageFor(m,"0.6.0"),b=start(m,r,q);
 assert.equal(verify(m,r,q,b).status,200);
 const back=m.rollbackCanaryRollout({room:r,rolloutId:a});
 assert.equal(back.status,200);assert.deepEqual(back.skipped_devices,["M01"]);assert.equal(r.devices.get("M01").agent_version,"0.6.0");
 assert.equal(verify(m,r,p,a).ok,false);
 assert.equal(m.rollbackCanaryRollout({room:r,rolloutId:a}).ok,false);
 assert.equal(compareSemver("1.0.0-rc.10","1.0.0-rc.2"),1);
});
test("D-M4-05: verification fails if device version changes during staging",()=>{
 const m=new MaintenanceOpsEngine(),r=room(),p=packageFor(m),id=start(m,r,p);
 r.devices.get("M01").agent_version="0.8.0";
 assert.equal(verify(m,r,p,id).error_code,"CANARY_BASE_CHANGED");
 assert.equal(r.devices.get("M01").agent_version,"0.8.0");
});
const roomId="ROOM-SIM";
function obs(score10,rev=1,day=20,student_key="M01",assessment_id="X"){return {student_key,assessment_id,observed_at:`2026-12-${day}T00:00:00Z`,observation_revision:rev,score10};}
function enq(e,k,observations,target="mach_ngoc_sim"){return e.enqueuePackage({roomId,sessionId:"S",idempotencyKey:k,observations,target});}
function preview(e,item,clear=false,actor="GV"){return e.previewOutboxItem({roomId,itemId:item.item_id,confirmClearScores:clear,actorId:actor});}
function confirm(e,item,p,clear=false,actor="GV"){return e.confirmOutboxItem({roomId,itemId:item.item_id,confirm:true,expectedChecksum:item.checksum_sha256,previewToken:p?.preview_token,confirmClearScores:clear,actorId:actor});}
function apply(e,key,observations){const item=enq(e,key,observations).item;assert.equal(confirm(e,item,preview(e,item)).status,200);assert.equal(e.flushOutbox({roomId}).flushed_count,1);return item;}
test("D-M4-06: idempotency conflicts across targets, duplicate observations rejected, keys unambiguous",()=>{
 const e=new MachNgocSyncEngine();
 const first=enq(e,"key-1",[obs(5)]);
 assert.equal(first.status,201);assert.equal(enq(e,"key-1",[obs(5)]).deduplicated,true);
 assert.equal(enq(e,"key-1",[obs(5)],"google_drive_sim").error_code,"SYNC_IDEMPOTENCY_CONFLICT");
 assert.equal(enq(e,"key-2",[obs(5),obs(9)]).error_code,"DUPLICATE_OBSERVATION");
 assert.equal(enq(e,"key-3",[{...obs(3),exempt:true}]).error_code,"INVALID_OBSERVATION_SCORE");
 assert.equal(enq(e,"key-4",[null]).status,400);
 apply(e,"keys-A",[obs(5,1,20,"A|B","C"),obs(6,1,20,"A","B|C")]);
 assert.equal(e.listLedger(roomId).length,2);
});
test("D-M4-07: preview binds checksum, actor and clear-score option, not only contents",()=>{
 const e=new MachNgocSyncEngine();apply(e,"seed-01",[obs(9)]);
 const item=enq(e,"blank-1",[obs(null,2,21)]).item;
 assert.equal(confirm(e,item,null).error_code,"SYNC_PREVIEW_REQUIRED_OR_STALE");
 const p=preview(e,item,false);assert.equal(p.counts.will_preserve_existing_score,1);
 assert.equal(confirm(e,item,p,true).error_code,"SYNC_PREVIEW_REQUIRED_OR_STALE");
 assert.equal(confirm(e,item,p,false,"OTHER").error_code,"SYNC_PREVIEW_REQUIRED_OR_STALE");
 assert.equal(confirm(e,item,p).status,200);
 assert.equal(e.flushOutbox({roomId}).flushed_count,1);
 assert.equal(e.listLedger(roomId)[0].score10,9);
});
test("D-M4-08: ledger changes invalidate preview/confirmation, newer score not cleared",async()=>{
 const e=new MachNgocSyncEngine();apply(e,"seed-01",[obs(7)]);
 const stale=enq(e,"blank-2",[obs(null,3,23)]).item;
 const oldPreview=preview(e,stale,true);
 apply(e,"new-1",[obs(9,2,22)]);
 assert.equal(confirm(e,stale,oldPreview,true).error_code,"SYNC_PREVIEW_REQUIRED_OR_STALE");
 // Two independently reviewed items share a baseline; newer score is queued first.
 const newer=enq(e,"new-2",[obs(10,4,24)]).item;
 await new Promise(resolve=>setTimeout(resolve,5));
 const laterBlank=enq(e,"blank-3",[obs(null,5,25)]).item;
 assert.equal(confirm(e,newer,preview(e,newer)).status,200);
 assert.equal(confirm(e,laterBlank,preview(e,laterBlank,true),true).status,200);
 const flushed=e.flushOutbox({roomId});
 assert.equal(flushed.flushed_count,1);assert.equal(flushed.preview_required_count,1);
 assert.equal(e.listLedger(roomId)[0].score10,10);
});
test("D-M4-09: scheduled retry waits, explicit manual retry can resume after restart",t=>{
 const d=temp(t);let e=new MachNgocSyncEngine({storageDir:d});let i=new InternetPolicyEngine({storageDir:d});
 const item=enq(e,"offline1",[obs(0)],"google_drive_sim").item;confirm(e,item,preview(e,item));
 assert.equal(e.flushOutbox({roomId,internetPolicy:i}).retry_scheduled_count,1);
 assert.equal(e.flushOutbox({roomId,internetPolicy:i}).retry_waiting_count,1);
 e=new MachNgocSyncEngine({storageDir:d});i=new InternetPolicyEngine({storageDir:d});
 i.setConnectorMode({roomId,connectorId:"google_drive_sim",mode:"online"});
 assert.equal(e.flushOutbox({roomId,internetPolicy:i,forceRetry:true}).flushed_count,1);
 assert.equal(e.flushOutbox({roomId,internetPolicy:i}).flushed_count,0);
 assert.equal(e.listLedger(roomId)[0].score10,0);
});
test("D-M4-10: canonical source root rejects outside symlink, accepts synthetic file in root",t=>{
 const d=temp(t),root=path.join(d,"src");fs.mkdirSync(root);
 const dummy={pack_kind:"A",ungDung:"tht-a",phienBan:"1.0-sim",dataset_kind:"synthetic",problems:[{id:"SYN-X",cauHoi:"Mẫu?",luaChon:["A","B"],dapAn:0,lop:5,mucDo:"A1"}]};
 const outside=path.join(d,"outside.json"),inside=path.join(root,"inside.json"),link=path.join(root,"link.json");
 fs.writeFileSync(outside,JSON.stringify(dummy));fs.writeFileSync(inside,JSON.stringify(dummy));fs.symlinkSync(outside,link);
 assert.equal(inspectAM1D1SourceFile(inside,{expectedKind:"A",allowedRoot:root}).status,200);
 assert.equal(inspectAM1D1SourceFile(link,{expectedKind:"A",allowedRoot:root}).status,403);
 assert.throws(()=>loadQuestionsFromReference({sourceRef:"ref:a-m1-d1:a",sourceFilePath:link,expectedKind:"A",allowedRoot:root}),{error_code:"PATH_OUTSIDE_ALLOWED_ROOT"});
});
function hub(d){return new LanHubServer({host:"127.0.0.1",port:0,storageDir:d,datasetKind:"synthetic"});}
function components(h){return {store:h.store,auth:h.auth,maintenance:h.maintenance,exams:h.exams,games:h.games,internetPolicy:h.internetPolicy,machNgocSync:h.machNgocSync};}
function restore(h,b,p,actorId="admin",opts={}){return h.backups.restoreBackup({backupId:b.backup_id,confirm:true,expectedChecksum:b.checksum_sha256,previewToken:p?.preview_token,actorId,components:components(h),...opts});}
test("D-M4-11: restore archived exam/game files exact after restart; active work protected",t=>{
 const d=temp(t);let h=hub(d);const b=h.backups.createBackup({components:components(h)});
 const r=h.store.getRoom("ROOM-DEMO-01"),p={roomId:r.room_id,sessionId:r.session.session_id,createdBy:"GV"};
 const ex=h.exams.createExam({...p,targetDeviceIds:["M01"],questionCount:2}).exam;
 const ga=h.games.createGame({...p,targetDevices:[{device_id:"M01",group_id:"G"}],roundCount:2}).game;
 assert.equal(h.backups.previewRestore({backupId:b.backup_id,components:components(h)}).error_code,"RESTORE_ACTIVE_WORK");
 h.exams.closeExam({roomId:r.room_id,examId:ex.exam_id});h.games.finishGame({roomId:r.room_id,gameId:ga.game_id});
 const fault=h.backups.previewRestore({backupId:b.backup_id,simulateApplyFailure:true,components:components(h)});
 assert.equal(fault.status,200);
 const failed=restore(h,b,fault,"admin",{simulateApplyFailure:true});
 assert.equal(failed.rolled_back,true);
 h=hub(d);assert.equal(h.exams.exams.get(ex.exam_id).status,"closed");assert.equal(h.games.games.get(ga.game_id).status,"finished");
 const prev=h.backups.previewRestore({backupId:b.backup_id,components:components(h)});assert.equal(prev.status,200);
 const applied=restore(h,b,prev);assert.equal(applied.status,200,JSON.stringify(applied));
 h=hub(d);assert.equal(h.exams.exams.size,0);assert.equal(h.games.games.size,0);
 const rb=h.backups.previewRestore({backupId:applied.rollback_backup_id,components:components(h)});assert.equal(rb.status,200);
 assert.equal(h.backups.rollbackToSnapshot({rollbackBackupId:applied.rollback_backup_id,confirm:true,previewToken:rb.preview_token,expectedChecksum:rb.checksum_sha256,components:components(h)}).status,200);
 h=hub(d);assert.equal(h.exams.exams.get(ex.exam_id).status,"closed");assert.equal(h.games.games.get(ga.game_id).status,"finished");
});
test("D-M4-12: restore binds preview actor/options/live state, rejects traversal and tampered ID",t=>{
 const h=hub(temp(t)),b=h.backups.createBackup({components:components(h)});
 assert.equal(restore(h,b,null).error_code,"BACKUP_PREVIEW_REQUIRED_OR_STALE");
 const p=h.backups.previewRestore({backupId:b.backup_id,components:components(h)});
 assert.equal(restore(h,b,p,"other").error_code,"BACKUP_PREVIEW_REQUIRED_OR_STALE");
 assert.equal(restore(h,b,p,"admin",{simulateApplyFailure:true}).error_code,"BACKUP_PREVIEW_REQUIRED_OR_STALE");
 h.store.updateRoomConfig("ROOM-DEMO-01",{name:"Tên mới"});
 assert.equal(restore(h,b,p).error_code,"BACKUP_PREVIEW_REQUIRED_OR_STALE");
 assert.equal(h.backups.resolveBackupObject({backupId:"../outside"}).status,400);
 const tampered=structuredClone(b);tampered.payload.rooms[0].room_id="../outside";tampered.checksum_sha256=sha256Hex(canonicalJson(tampered.payload));
 assert.equal(h.backups.previewRestore({backupData:tampered,components:components(h)}).status,422);
 const now=h.backups.previewRestore({backupId:b.backup_id,components:components(h)});
 assert.equal(restore(h,b,now,"admin",{confirm:"false"}).status,400);
 assert.equal(restore(h,b,now).status,200);
});

test("D-M4-13: protect current synced observations and pending package on restore",t=>{
 const h=hub(temp(t)), b=h.backups.createBackup({components:components(h)});
 const e=h.machNgocSync;apply(e,"backup-seed",[obs(9)]);
 assert.equal(h.backups.previewRestore({backupId:b.backup_id,components:components(h)}).error_code,"RESTORE_SYNC_LEDGER_PROTECTED");
 const next=h.backups.createBackup({components:components(h)});
 assert.equal(enq(e,"backup-pending",[obs(10,2,21)]).status,201);
 assert.equal(h.backups.previewRestore({backupId:next.backup_id,components:components(h)}).error_code,"RESTORE_SYNC_OUTBOX_PROTECTED");
});

test("D-M4-14: canary also rejects persistent revoked credential after Hub restart",()=>{
 const m=new MaintenanceOpsEngine({isDeviceRevoked:(rid,did)=>did==="M03"}),r=room(),p=packageFor(m),id=start(m,r,p);
 assert.equal(verify(m,r,p,id).status,200);
 assert.equal(m.promoteCanaryRollout({room:r,rolloutId:id,waveDeviceIds:["M03"],confirm:true}).ok,false);
 assert.equal(r.devices.get("M03").agent_version,"0.3.0");
});
