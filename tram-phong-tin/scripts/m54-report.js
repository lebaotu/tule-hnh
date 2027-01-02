"use strict";
// Only a classroom summary of the isolated synthetic Hub. This is NOT a Google
// integration: the optional web destination is a local test ledger, no WAN.
const {validWord}=require("./m61-word");
const {validScratch}=require("./m62-scratch");
const fs=require("node:fs"),path=require("node:path"),{canonicalJson}=require("../src/common/schema"),{sha256Hex}=require("../src/common/crypto"),{writeFileDurableSync}=require("../src/server/store");
const hash=x=>sha256Hex(canonicalJson(x));
const id=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const hex=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const round=x=>Math.round(x*100)/100;
const exactKeys=(o,ks)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).sort().join("|")===ks.slice().sort().join("|");
function createReport({hub,root,ROOM,BASE,call,send,body}){
 const file=path.join(root,"report-bridge.json"),practiceFile=path.join(root,"practice-ledger.json");
 let ledger={last_seq:0,last_packet:null,accepted:null};
 if(fs.existsSync(file))ledger=JSON.parse(fs.readFileSync(file,"utf8"));
 const persist=()=>writeFileDurableSync(file,JSON.stringify(ledger,null,2));
 const fail=(res,status,error)=>send(res,status,{error});
 function view(authorizedState,examId){
  // Snapshot the in-memory Hub structures within the same synchronous event-loop turn,
  // after authenticating through /state, so counters cannot mix two heartbeat versions.
  const room=hub.store.getRoom(ROOM),state=hub.store.getRoomSnapshot(ROOM,hub.adapter.describe(),[]);
  state.real_os_failsafe_verified=hub.realOsFailsafeVerified;
  if(!room||state.session.session_id!==authorizedState.session.session_id)throw Object.assign(Error("Phiên vừa thay đổi; làm mới báo cáo."),{status:409});
  if(state.dataset_kind!=="synthetic"||!state.adapter?.simulated||state.real_os_failsafe_verified)throw Object.assign(Error("Chỉ dữ liệu thử cô lập."),{status:403});
  const devices=state.devices,session=state.session;
  const connectivity={total:devices.length,online:0,offline:0,error:0,revoked:0,unregistered:0,unknown:0};
  for(const d of devices){if(d.revoked)connectivity.revoked++;else if(!d.registered)connectivity.unregistered++;else if(["online","offline","error"].includes(d.status))connectivity[d.status]++;else connectivity.unknown++}
  const health=hub.maintenance.buildRoomHealthSummary(room,{exams:hub.exams,games:hub.games});
  const operations={open_incidents:health.counts.open_incidents,devices_with_incidents:health.counts.fault,unsaved_risk:health.counts.unsaved_work_risk,active_exams:health.active_exams_count,active_games:health.active_games_count};
  let assessment=null;
  if(examId!==null){
   if(!id(examId))throw Object.assign(Error("Mã phiên kiểm tra không hợp lệ."),{status:400});
   const original=hub.exams.getExam(ROOM,examId),ex=original?hub.exams.summarizeExamForTeacher(original):null;
   if(!ex||ex.session_id!==session.session_id||ex.dataset_kind!=="synthetic"||ex.source_ref!=="synthetic:demo-v1"||ex.max_score!==3)throw Object.assign(Error("Không có phiên kiểm tra thử trong tiết này."),{status:409});
   const attempts=ex.attempts,targets=new Set(attempts.map(a=>a.device_id));
   if(targets.size!==ex.summary.target_count)throw Object.assign(Error("Phạm vi phiên thi không khớp."),{status:409});
   let p={assignments:{},reviews:{}};if(fs.existsSync(practiceFile))p=JSON.parse(fs.readFileSync(practiceFile,"utf8"));
   const assignments=Object.values(p.assignments).filter(a=>a.exam_id===examId&&a.session_id===session.session_id);
   const issued=new Set(),acks=new Set(),submitted=new Set(),verifiedScores=[],invalid=new Set(),packageIds=new Set(assignments.map(a=>a.package_id));
   for(const a of assignments){
    for(const deviceId of a.targets){if(!targets.has(deviceId)||issued.has(deviceId))throw Object.assign(Error("Phạm vi thực hành trùng hoặc sai."),{status:409});issued.add(deviceId);if(room.deliveries.get(a.package_id)?.get(deviceId)?.checksum_verified&&(!["word","scratch"].includes(a.kind)||a.explicit_acks?.[deviceId]))acks.add(deviceId)}
    for(const rec of room.submissionsList.filter(z=>z.package_id===a.package_id&&z.session_id===session.session_id)){
     if(!a.targets.includes(rec.device_id)||submitted.has(rec.device_id))throw Object.assign(Error("Bài nộp trùng hoặc ngoài phạm vi."),{status:409});submitted.add(rec.device_id);
     const read=hub.store.readSubmissionContent(ROOM,rec.receipt_id);if(!read.ok||a.kind==="word"&&!validWord(read.bytes)||a.kind==="scratch"&&!validScratch(read.bytes))invalid.add(rec.device_id);
    }
   }
   const seenReviews=new Set();
   for(const review of Object.values(p.reviews).filter(v=>packageIds.has(v.package_id)&&v.status==="approved")){
    const attempt=attempts.find(v=>v.device_id===review.device_id);
    const rec=room.submissionsList.find(z=>z.receipt_id===review.practical_receipt&&z.package_id===review.package_id&&z.device_id===review.device_id);
    if(seenReviews.has(review.device_id)||!attempt||!rec||invalid.has(review.device_id)||attempt.review_status!=="approved"||attempt.receipt_id!==review.theory_receipt||attempt.final_score!==review.theory||!Number.isFinite(review.total)||review.total<0||review.total>10||round(review.theory+review.practical)!==review.total){invalid.add(review.device_id);continue}
    seenReviews.add(review.device_id);verifiedScores.push({device_id:review.device_id,score:review.total});
   }
   const scores=verifiedScores.filter(z=>!invalid.has(z.device_id)).map(z=>z.score);
   const theorySubmitted=attempts.filter(a=>a.receipt_id).length,theoryApproved=attempts.filter(a=>a.receipt_id&&a.review_status==="approved"&&Number.isFinite(a.final_score)).length;
   assessment={target_count:targets.size,theory_submitted:theorySubmitted,theory_approved:theoryApproved,theory_pending:theorySubmitted-theoryApproved,theory_missing:targets.size-theorySubmitted,practice_issued:issued.size,practice_verified:acks.size,practice_submitted:submitted.size,combined_approved:scores.length,combined_pending:targets.size-scores.length,invalid_records:invalid.size,mean_score_local:scores.length?round(scores.reduce((a,b)=>a+b,0)/scores.length):null,zero_score_count_local:scores.filter(s=>s===0).length};
  }
  // Local view includes exact synthetic room/exam ID; web data has *only* totals,
  // never identifiers of students/devices/receipts, file bytes, answers or scores.
  const local={room_id:ROOM,session_id:session.session_id,exam_id:examId,stage:session.stage,session_active:session.active,connectivity,operations,assessment};
  const safeAssessment=assessment?Object.fromEntries(Object.entries(assessment).filter(([k])=>!k.endsWith("_local"))):null;
  const outbound={dataset_kind:"synthetic",mode:"room_aggregate_only",scope:assessment?"exam_summary":"room_overview",room_label:"Phòng thử nghiệm",school_year:"2026-2027",stage:session.stage,session_active:session.active,connectivity,operations,assessment:safeAssessment};
  return {local,outbound,preview_sha256:hash(outbound)};
 }
 const handler=async function report(req,res,p,method,token,auth){
  if(!p.startsWith("/m54/"))return false;
  const check=hub.auth.authenticateBearer(auth);if(!check.ok){fail(res,check.status||401,"Chưa xác thực.");return true}
  if(!["teacher","admin"].includes(check.principal.role)){fail(res,403,"Chỉ GV được xem báo cáo.");return true}
  const state=await call("GET",BASE+"/state",token);if(state.status!==200){send(res,state.status,state.data);return true}
  if(p==="/m54/report"&&method==="POST"){
   const b=await body(req);if(!exactKeys(b,["exam_id"])){fail(res,400,"Chỉ chọn phiên kiểm tra.");return true}
   send(res,200,view(state.data,b.exam_id));return true;
  }
  if(p==="/m54/export"&&method==="POST"){
   const b=await body(req);if(!exactKeys(b,["exam_id","preview_sha256","confirm"])||b.confirm!==true||!hex(b.preview_sha256)){fail(res,400,"Cần xác nhận đúng gói xem trước.");return true}
   const v=view(state.data,b.exam_id);
   if(v.preview_sha256!==b.preview_sha256){fail(res,409,"Báo cáo đã thay đổi; xem trước lại.");return true}
   if(v.local.assessment?.invalid_records){fail(res,409,"Có biên nhận/điểm chưa xác minh; không xuất.");return true}
   if(ledger.last_packet?.payload_sha256===v.preview_sha256){send(res,200,{packet:ledger.last_packet,deduplicated:true});return true}
   const header={schema:"tram-phong-tin-web-aggregate",version:1,seq:ledger.last_seq+1,created_at:new Date().toISOString(),payload_sha256:v.preview_sha256,payload:v.outbound};
   const packet={...header,checksum_sha256:hash(header)};
   ledger.last_seq=packet.seq;ledger.last_packet=packet;persist();
   hub.audit.record({roomId:ROOM,sessionId:state.data.session.session_id,actorRole:check.principal.role,actorId:check.principal.actor_id,action:"report:export_aggregate",targets:[],outcome:"allowed",adapterMode:"CORE_LAN",detail:"Xuất gói tổng hợp giả lập seq "+packet.seq+"; không chuyển cloud."});
   send(res,201,{packet,deduplicated:false});return true;
  }
  if(p==="/m54/web-preview"&&method==="GET"){send(res,200,{accepted_packet:ledger.accepted,mode:"local_mock_no_google"});return true}
  if(p==="/m54/web-preview"&&method==="POST"){
   const b=await body(req);if(!exactKeys(b,["packet","confirm"])||!b.packet||b.confirm!==true){fail(res,400,"Cần xác nhận nhập mẫu.");return true}
   const {checksum_sha256,...header}=b.packet;
   if(!exactKeys(b.packet,["schema","version","seq","created_at","payload_sha256","payload","checksum_sha256"])||!Number.isInteger(header.seq)||header.seq<1||!header.payload||typeof header.payload!=="object"||!hex(checksum_sha256)||hash(header)!==checksum_sha256||hash(header.payload)!==header.payload_sha256||header.schema!=="tram-phong-tin-web-aggregate"||header.version!==1||header.payload?.dataset_kind!=="synthetic"){fail(res,400,"Gói hoặc mã toàn vẹn không hợp lệ.");return true}
   if(ledger.accepted&&header.seq<ledger.accepted.seq){fail(res,409,"Gói cũ; không ghi đè Web mẫu.");return true}
   if(ledger.accepted&&header.seq===ledger.accepted.seq){if(checksum_sha256!==ledger.accepted.checksum_sha256){fail(res,409,"Xung đột phiên bản.");return true}send(res,200,{accepted_packet:ledger.accepted,deduplicated:true,mode:"local_mock_no_google"});return true}
   // Only previously issued exact latest packet from this sandbox. No arbitrary self-signed import.
   if(!ledger.last_packet||canonicalJson(b.packet)!==canonicalJson(ledger.last_packet)){fail(res,409,"Không phải bản xuất mới nhất của trạm thử.");return true}
   ledger.accepted=ledger.last_packet;persist();send(res,201,{accepted_packet:ledger.accepted,deduplicated:false,mode:"local_mock_no_google"});return true;
  }
  fail(res,405,"Chức năng báo cáo không hỗ trợ.");return true;
 };
 handler.snapshot=view;return handler;
}
module.exports={createReport,hash};
