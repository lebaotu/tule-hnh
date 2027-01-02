"use strict";
// Teacher-only synthetic class reconciliation. No answers, aliases, credentials or
// artefact content returned. Phase times are a lesson plan, not a simulated clock.
const fs=require("node:fs"),path=require("node:path");
const {hash}=require("./m54-report"),{sha,makeAnswer,PROMPT}=require("./m53-practice");
const {validWord,WORD_PROMPT}=require("./m61-word"),{validScratch,SCRATCH_PROMPT}=require("./m62-scratch");
const {writeFileDurableSync}=require("../src/server/store");
const txtVariants=new Set(["Thư viện","Sân trường"].flatMap(title=>["An, Bình, Chi","Chi, Bình, An"].flatMap(order=>["thu-vien.txt","bai-tap.txt"].map(name=>makeAnswer({title,order,name}).toString("base64")))));
const kindOf=a=>a.kind||"txt";
const prompt=a=>kindOf(a)==="word"?WORD_PROMPT:kindOf(a)==="scratch"?SCRATCH_PROMPT:PROMPT;
const valid=(a,b)=>kindOf(a)==="word"?validWord(b):kindOf(a)==="scratch"?validScratch(b):txtVariants.has(b.toString("base64"));
const id=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const score=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max;
const fail=(status,message)=>{throw Object.assign(Error(message),{status})};
const PHASES=[{minutes:"0–5",label:"Chuẩn bị",goal:"Kiểm phạm vi máy, ghép phiên và phát đề."},{minutes:"5–15",label:"Lý thuyết",goal:"Làm bài, lưu nháp và đối chiếu biên nhận."},{minutes:"15–30",label:"Thực hành",goal:"Nhận phiếu, làm bài và nộp tệp."},{minutes:"30–35",label:"Đối chiếu",goal:"Kiểm biên nhận, ghi nhận thiếu và kết thúc tiết."},{minutes:"Sau tiết",label:"Duyệt & xuất điểm",goal:"Chấm bằng tiêu chí, xuất duy nhất hồ sơ đã duyệt."}];
function createClass({hub,root,ROOM,BASE,call,send,body}){
 const practiceFile=path.join(root,"practice-ledger.json"),exportFile=path.join(root,"class-export-ledger.json");
 function snapshot(examId,sessionId){
  const room=hub.store.getRoom(ROOM),state=hub.store.getRoomSnapshot(ROOM,hub.adapter.describe(),[]);
  if(state.dataset_kind!=="synthetic"||!state.adapter?.simulated||hub.realOsFailsafeVerified)fail(403,"Chỉ dữ liệu thử cô lập.");
  if(state.session.session_id!==sessionId)fail(409,"Phiên vừa thay đổi.");
  if(!id(examId))fail(400,"Mã phiên không hợp lệ.");
  const original=hub.exams.getExam(ROOM,examId),exam=original&&hub.exams.summarizeExamForTeacher(original);
  if(!exam||exam.session_id!==sessionId||exam.dataset_kind!=="synthetic"||exam.source_ref!=="synthetic:demo-v1"||exam.max_score!==3)fail(409,"Không phải phiên thử của tiết hiện tại.");
  const attempts=new Map(exam.attempts.map(a=>[a.device_id,a]));
  if(attempts.size!==exam.summary.target_count)fail(409,"Danh sách máy trùng.");
  const ledger=fs.existsSync(practiceFile)?JSON.parse(fs.readFileSync(practiceFile,"utf8")):{assignments:{},reviews:{}};
  const assignments=Object.values(ledger.assignments).filter(a=>a.exam_id===examId&&a.session_id===sessionId),byDevice=new Map(),invalid=new Set(),reviewsByDevice=new Map();
  for(const a of assignments){
   if(!["txt","word","scratch"].includes(kindOf(a)))fail(409,"Loại phiếu không hợp lệ.");
   const read=hub.store.readPackageContent(ROOM,a.package_id);
   const promptOK=read.ok&&read.bytes.equals(prompt(a));
   const recs=room.submissionsList.filter(z=>z.package_id===a.package_id&&z.session_id===sessionId);
   if(recs.some(z=>!a.targets.includes(z.device_id)))fail(409,"Bài nộp ngoài phạm vi.");
   for(const device of a.targets){
    if(!attempts.has(device)||byDevice.has(device))fail(409,"Phạm vi thực hành trùng hoặc sai.");
    const copies=recs.filter(z=>z.device_id===device),rec=copies[0]||null;
    const delivery=room.deliveries.get(a.package_id)?.get(device),transport=!!delivery?.checksum_verified,explicit=transport&&!!a.explicit_acks?.[device];
    if(!promptOK||copies.length>1)invalid.add(device);
    if(rec){const got=hub.store.readSubmissionContent(ROOM,rec.receipt_id);if(!id(rec.receipt_id)||!got.ok||!valid(a,got.bytes)||!rec.durable||rec.checksum_sha256!==sha(got.bytes)||!transport||kindOf(a)!=="txt"&&!explicit)invalid.add(device)}
    byDevice.set(device,{a,rec,transport,explicit});
   }
   for(const r of Object.values(ledger.reviews).filter(z=>z.package_id===a.package_id)){
    if(!a.targets.includes(r.device_id)||reviewsByDevice.has(r.device_id))fail(409,"Phiếu điểm trùng hoặc ngoài phạm vi.");
    reviewsByDevice.set(r.device_id,r);
   }
  }
  const rows=state.devices.map(d=>{
   const t=attempts.get(d.device_id),p=byDevice.get(d.device_id),r=reviewsByDevice.get(d.device_id);
   let theory=!t?"outside":t.receipt_id?(t.review_status==="approved"?"approved":t.review_status==="needs_followup"?"followup":"submitted"):t.status==="in_progress"?"draft":"not_joined";
   if(t?.receipt_id){const raw=original.attempts.get(d.device_id);if(!id(t.receipt_id)||!raw?.receipt?.durable||raw.receipt.receipt_id!==t.receipt_id||raw.receipt.device_id!==d.device_id||raw.receipt.session_id!==sessionId||raw.receipt.exam_id!==examId||theory==="approved"&&!score(t.final_score,3))invalid.add(d.device_id)}
   let practice=!t?"outside":!p?"unissued":p.rec?"submitted":p.explicit?"acknowledged":p.transport?"transport_only":"awaiting_ack";
   let grade=null;
   if(r){
    const max=[3,2,2],rubric=r.rubric_points;
    if(r.status!=="approved"||r.exam_id!==examId||!p?.rec||r.practical_receipt!==p.rec.receipt_id||theory!=="approved"||r.theory_receipt!==t.receipt_id||r.theory!==t.final_score||!Array.isArray(rubric)||rubric.length!==3||rubric.some((x,i)=>!Number.isInteger(x)||!score(x,max[i]))||r.practical!==rubric.reduce((a,b)=>a+b,0)||!score(r.total,10)||r.total!==Math.round((r.theory+r.practical)*100)/100)invalid.add(d.device_id);
    else if(!invalid.has(d.device_id)){grade={theory:r.theory,practice:r.practical,total:r.total,theory_receipt:r.theory_receipt,practice_receipt:r.practical_receipt};practice="approved"}
   }
   const bad=invalid.has(d.device_id);if(bad){practice="invalid";grade=null}
   return {device_id:d.device_id,connection:d.revoked?"revoked":!d.registered?"unregistered":d.status,eligible:!!(d.simulated&&d.registered&&!d.revoked&&d.status==="online"),target:!!t,theory,theory_receipt:t?.receipt_id||null,theory_timing:t?.timing_status||null,practice,kind:p?kindOf(p.a):null,transport:!!p?.transport,explicit_ack:!!p?.explicit,practice_receipt:p?.rec?.receipt_id||null,complete:!!(t?.receipt_id&&p?.rec&&!bad),invalid:bad,grade};
  });
  if(rows.filter(r=>r.target).length!==attempts.size)fail(409,"Máy thiếu trong bản đồ.");
  const target=rows.filter(r=>r.target),approved=target.filter(r=>r.grade),counts={room:rows.length,target:target.length,outside:rows.length-target.length,online:target.filter(r=>r.eligible).length,theory_received:target.filter(r=>r.theory_receipt).length,practice_received:target.filter(r=>r.practice_receipt&&!r.invalid).length,both_received:target.filter(r=>r.complete).length,missing_receipt:target.filter(r=>!r.complete&&!r.invalid).length,invalid:target.filter(r=>r.invalid).length,approved:approved.length,pending:target.length-approved.length,zero:approved.filter(r=>r.grade.total===0).length};
  const result={dataset_kind:"synthetic",room_id:ROOM,session_id:sessionId,exam_id:examId,exam_status:exam.status,session_active:state.session.active,stage:state.session.stage,phase_plan:PHASES,clock_mode:"lesson_plan_only",counts,rows};
  // Volatile heartbeat timestamps and exam countdown are intentionally omitted.
  return {...result,preview_sha256:hash(result)};
 }
 return async function run(req,res,p,method,token,auth){
  const check=hub.auth.authenticateBearer(auth);
  if(!check.ok){send(res,check.status||401,{error:"Chưa xác thực."});return}
  if(!["teacher","admin"].includes(check.principal.role)){send(res,403,{error:"Chỉ GV đối chiếu lớp."});return}
  if(method!=="POST"||!["/m63/class","/m63/export"].includes(p))return send(res,405,{error:"Chức năng không hỗ trợ."});
  const b=await body(req),keys=Object.keys(b).sort().join(",");
  if(keys!==(p==="/m63/class"?"exam_id":"confirm,exam_id,preview_sha256")||!id(b.exam_id))return send(res,400,{error:"Chọn đúng phiên thi mẫu."});
  const state=await call("GET",BASE+"/state",token);if(state.status!==200)return send(res,state.status,state.data);
  const v=snapshot(b.exam_id,state.data.session.session_id);
  if(p==="/m63/class")return send(res,200,v);
  if(b.confirm!==true||b.preview_sha256!==v.preview_sha256)return send(res,409,{error:"Cần xác nhận bản xem trước không thay đổi."});
  if(v.counts.invalid)return send(res,409,{error:"Có hồ sơ không toàn vẹn; chưa xuất."});
  if(v.session_active||v.exam_status!=="closed")return send(res,409,{error:"Kết thúc tiết thử trước khi xuất sổ điểm."});
  const rows=v.rows.filter(x=>x.grade).map(x=>({device_id:x.device_id,kind:x.kind,...x.grade}));
  if(!rows.length)return send(res,409,{error:"Chưa có hồ sơ đã duyệt."});
  const csv=["Ma may,Loai,Ly thuyet,Thuc hanh,Tong,Bien nhan LT,Bien nhan TH",...rows.map(r=>[r.device_id,r.kind,r.theory,r.practice,r.total,r.theory_receipt,r.practice_receipt].join(","))].join("\n")+"\n";
  let exports=fs.existsSync(exportFile)?JSON.parse(fs.readFileSync(exportFile,"utf8")):{};
  const key=v.session_id+":"+v.exam_id,previous=exports[key];
  if(previous?.preview_sha256===v.preview_sha256&&previous.csv_sha256===sha(Buffer.from(csv))&&previous.csv===csv)return send(res,200,{...previous,deduplicated:true});
  const result={room_id:ROOM,session_id:v.session_id,exam_id:v.exam_id,preview_sha256:v.preview_sha256,rows,csv,csv_sha256:sha(Buffer.from(csv)),issued_at:new Date().toISOString(),deduplicated:false};
  exports[key]=result;writeFileDurableSync(exportFile,JSON.stringify(exports,null,2));
  hub.audit.record({roomId:ROOM,sessionId:v.session_id,actorRole:check.principal.role,actorId:check.principal.actor_id,action:"class:export_approved",targets:rows.map(r=>r.device_id),outcome:"allowed",adapterMode:"CORE_LAN",detail:"Sổ điểm mẫu nội bộ, "+rows.length+" hồ sơ đã duyệt; SHA "+result.csv_sha256});
  return send(res,201,result);
 };
}
module.exports={createClass,PHASES};
