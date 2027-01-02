"use strict";
// Synthetic-only practical assessment bridge. Reuses Hub authenticated package,
// receipt and exam APIs. No user-selected path, upload, executable or school data.
const {WORD_PROMPT,wordVariants,wordEvidence,validWord,instruction}=require("./m61-word");
const {SCRATCH_PROMPT,scratchVariants,scratchEvidence,validScratch,scratchInstruction}=require("./m62-scratch");
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {writeFileDurableSync}=require("../src/server/store");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const PROMPT=Buffer.from("PHIẾU THỰC HÀNH MẪU · KHÔNG DÙNG DỮ LIỆU THẬT\nChọn tiêu đề Thư viện, sắp xếp ba sách An, Bình, Chi theo ABC, chọn tên tệp thu-vien.txt.\n");
const options={title:["Thư viện","Sân trường"],order:["An, Bình, Chi","Chi, Bình, An"],name:["thu-vien.txt","bai-tap.txt"]};
const makeAnswer=b=>Buffer.from("Tiêu đề: "+b.title+"\nThứ tự: "+b.order+"\nTên tệp: "+b.name+"\n");
const candidates=new Set(options.title.flatMap(title=>options.order.flatMap(order=>options.name.map(name=>makeAnswer({title,order,name}).toString("base64")))));
const validId=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const maxima=[3,2,2];
function createPractice({hub,root,ROOM,BASE,call,send,body,validDevice}){
 const file=path.join(root,"practice-ledger.json");let ledger={assignments:{},reviews:{}};
 if(fs.existsSync(file))ledger=JSON.parse(fs.readFileSync(file,"utf8"));
 const isWord=a=>a.kind==="word",isScratch=a=>a.kind==="scratch",hasVariants=a=>isWord(a)||isScratch(a);
 const promptFor=a=>isWord(a)?WORD_PROMPT:isScratch(a)?SCRATCH_PROMPT:PROMPT;
 const variantMap=a=>isWord(a)?wordVariants:scratchVariants;
 const names=a=>isWord(a)?{title:"Thực hành mẫu · Word",format:"docx",prompt:"phieu-word.docx",answer:"bai-word.docx"}:isScratch(a)?{title:"Thực hành mẫu · Scratch",format:"sb3",prompt:"phieu-scratch.sb3",answer:"bai-scratch.sb3"}:{title:"Thực hành mẫu · Thư viện",format:"txt",prompt:"phieu-thu-vien.txt",answer:"bai-thu-vien.txt"};
 const validBytes=(a,bytes)=>isWord(a)?validWord(bytes):isScratch(a)?validScratch(bytes):candidates.has(bytes.toString("base64"));
 const persist=()=>writeFileDurableSync(file,JSON.stringify(ledger,null,2));
 const fail=(res,status,error)=>send(res,status,{error});
 const publicRecord=(a,room,student)=>({package_id:a.package_id,exam_id:a.exam_id,session_id:a.session_id,kind:a.kind||"txt",filename:names(a).prompt,checksum_sha256:sha(promptFor(a)),...(student?{own_receipt:room.submissionsList.find(r=>r.package_id===a.package_id&&r.device_id===student)||null}:{targets:a.targets,deliveries:[...(room.deliveries.get(a.package_id)?.values()||[])].map(d=>hasVariants(a)?{...d,checksum_verified:!!a.explicit_acks?.[d.device_id]&&d.checksum_verified}:d),receipts:room.submissionsList.filter(r=>r.package_id===a.package_id),reviews:Object.values(ledger.reviews).filter(r=>r.package_id===a.package_id)})});
 return async function practice(req,res,p,method,token,auth){
  if(!p.startsWith("/m53/"))return false;
  const check=hub.auth.authenticateBearer(auth),pr=check.principal,room=hub.store.getRoom(ROOM);
  if(!check.ok){fail(res,check.status||401,"Chưa xác thực.");return true}
  const staff=["teacher","admin"].includes(pr.role),student=pr.role==="student"&&pr.room_id===ROOM&&pr.runtime_mode==="simulated_load_client"&&validDevice(pr.device_id);
  if(!staff&&!student){fail(res,403,"Vai trò không hợp lệ.");return true}
  // Staff permission/room/session must also be validated by actual Hub.
  if(staff){const r=await call("GET",BASE+"/state",token);if(r.status!==200){send(res,r.status,r.data);return true}}
  const active=room.session.active,session=room.session.session_id;
  const allowed=Object.values(ledger.assignments).filter(a=>a.session_id===session&&(staff||a.targets.includes(pr.device_id)));
  if(p==="/m53/practice"&&method==="GET"){
   send(res,200,{assignments:allowed.map(a=>publicRecord(a,room,student?pr.device_id:null)),active});return true;
  }
  if(p==="/m53/practice"&&method==="POST"){
   if(!staff){fail(res,403,"Chỉ GV phát phiếu.");return true}
   if(!active){fail(res,409,"Phiên đã đóng.");return true}
   const b=await body(req),ids=b.device_ids,kind=b.kind??"txt";
   if(!["txt","word","scratch"].includes(kind)){fail(res,400,"Loại phiếu không hợp lệ.");return true}
   if(!validId(b.exam_id)||!Array.isArray(ids)||!ids.length||ids.length>40||new Set(ids).size!==ids.length||ids.some(x=>!validDevice(x))){fail(res,400,"Phạm vi hoặc mã phiên không hợp lệ.");return true}
   const ex=await call("GET",BASE+"/exams/"+b.exam_id,token);
   if(ex.status!==200||ex.data.session_id!==session||ex.data.dataset_kind!=="synthetic"||ex.data.source_ref!=="synthetic:demo-v1"||ex.data.max_score!==3||ids.some(id=>!ex.data.attempts.some(a=>a.device_id===id))){fail(res,409,"Phiếu cần gắn đúng phiên thi mẫu và máy trong phạm vi.");return true}
   const state=await call("GET",BASE+"/state",token);
   if(state.status!==200||ids.some(id=>!state.data.devices.some(d=>d.device_id===id&&d.simulated&&d.registered&&!d.revoked&&d.status==="online"))){fail(res,409,"Máy không còn đủ điều kiện.");return true}
   if(allowed.some(a=>a.exam_id===b.exam_id&&ids.some(id=>a.targets.includes(id)))){fail(res,409,"Máy đã có phiếu trong phiên thi này.");return true}
   const prompt=promptFor({kind}),n=names({kind});
   const r=await call("POST",BASE+"/packages",token,{title:n.title,format:n.format,filename:n.prompt,checksum_sha256:sha(prompt),content_base64:prompt.toString("base64"),target_scope:{mode:"single",device_ids:ids}});
   if(r.status!==201){send(res,r.status,r.data);return true}
   const a={package_id:r.data.package_id,exam_id:b.exam_id,session_id:session,targets:r.data.target_device_ids,kind,explicit_acks:{}};
   ledger.assignments[a.package_id]=a;persist();send(res,201,publicRecord(a,room,false));return true;
  }
  const m=/^\/m53\/practice\/([A-Za-z0-9_-]+)\/(download|ack|variants|submit|review|export|preview)$/.exec(p);
  if(!m){fail(res,404,"Không có chức năng.");return true}
  const a=allowed.find(x=>x.package_id===m[1]);
  if(!a){fail(res,404,"Phiếu không thuộc phạm vi hoặc phiên.");return true}
  const base=BASE+"/packages/"+a.package_id,operation=m[2];
  if(operation==="download"&&method==="GET"){
   if(!student||!active){fail(res,403,"Chỉ HS trong phiên đang mở.");return true}
   const read=hub.store.readPackageContent(ROOM,a.package_id);
   if(!read.ok||!read.bytes.equals(promptFor(a))){fail(res,500,"Phiếu chưa xác minh được.");return true}
   send(res,200,{...publicRecord(a,room,pr.device_id),content_base64:read.bytes.toString("base64"),...(hasVariants(a)?{instruction:isWord(a)?instruction:scratchInstruction}: {})});return true;
  }
  if(operation==="ack"&&method==="POST"){
   if(!student||!active){fail(res,403,"Chỉ HS trong phiên đang mở.");return true}
   const b=await body(req);
   if(b.checksum_sha256!==sha(promptFor(a))){fail(res,400,"SHA-256 phiếu không khớp.");return true}
   const r=await call("POST",base+"/ack",token,{verified:true,checksum_sha256:b.checksum_sha256,session_id:session});if(r.status===200&&r.data.checksum_verified&&hasVariants(a)){a.explicit_acks??={};a.explicit_acks[pr.device_id]=true;persist()}send(res,r.status,r.data);return true;
  }
  if(operation==="variants"&&method==="GET"){
   if(!student||!active||!hasVariants(a)||!a.explicit_acks?.[pr.device_id]){fail(res,403,"Cần xác nhận đã nhận phiếu mẫu.");return true}
   send(res,200,{variants:[...variantMap(a).values()]});return true;
  }
  if(operation==="submit"&&method==="POST"){
   if(!student||!active){fail(res,403,"Chỉ HS trong phiên đang mở.");return true}
   if(!room.deliveries.get(a.package_id)?.get(pr.device_id)?.checksum_verified||hasVariants(a)&&!a.explicit_acks?.[pr.device_id]){fail(res,409,"Cần nhận và xác minh phiếu trước.");return true}
   const b=await body(req);
   if(typeof b.content_base64!=="string"||!(hasVariants(a)?variantMap(a).has(b.content_base64):candidates.has(b.content_base64))||b.checksum_sha256!==sha(Buffer.from(b.content_base64,"base64"))||!Number.isInteger(b.offline_retry_count)||b.offline_retry_count<0||b.offline_retry_count>20){fail(res,400,"Chỉ nhận bytes bài mẫu hợp lệ, SHA-256 đúng.");return true}
   const r=await call("POST",BASE+"/submissions",token,{client_submission_id:"m53-"+a.package_id+"-"+pr.device_id,package_id:a.package_id,session_id:session,filename:names(a).answer,content_base64:b.content_base64,checksum_sha256:b.checksum_sha256,offline_retry_count:b.offline_retry_count});
   send(res,r.status,r.data);return true;
  }
  const receipts=room.submissionsList.filter(r=>r.package_id===a.package_id&&r.session_id===session);
  if(!staff){fail(res,403,"Chỉ GV được xem/chấm/xuất.");return true}
  if(operation==="preview"&&method==="GET"){
   const files=[];for(const r of receipts){const read=hub.store.readSubmissionContent(ROOM,r.receipt_id);if(!read.ok||!validBytes(a,read.bytes)){fail(res,500,"Tệp chưa xác minh được.");return true}files.push({receipt:r,...(hasVariants(a)?{...(isWord(a)?wordEvidence:scratchEvidence)(variantMap(a).get(read.bytes.toString("base64"))),content_base64:read.bytes.toString("base64")}: {text:read.bytes.toString("utf8")}),verified_on_disk:true})}
   send(res,200,{files});return true;
  }
  if(operation==="review"&&method==="POST"){
   const b=await body(req),r=receipts.find(x=>x.receipt_id===b.receipt_id);
   if(!r||!Array.isArray(b.points)||b.points.length!==3||b.points.some((x,i)=>!Number.isInteger(x)||x<0||x>maxima[i])){fail(res,400,"Điểm hoặc biên nhận không hợp lệ.");return true}
   const read=hub.store.readSubmissionContent(ROOM,r.receipt_id);if(!read.ok||!validBytes(a,read.bytes)){fail(res,500,"Tệp chưa xác minh được.");return true}
   const exam=await call("GET",BASE+"/exams/"+a.exam_id,token),attempt=exam.data?.attempts?.find(x=>x.device_id===r.device_id);
   if(exam.status!==200||!attempt?.receipt_id||attempt.review_status!=="approved"||!Number.isFinite(attempt.final_score)||attempt.max_score!==3){fail(res,409,"GV cần duyệt bài lý thuyết trước.");return true}
   const prev=ledger.reviews[r.receipt_id],points=b.points.reduce((x,y)=>x+y,0);
   // Explicit final approval; identical repeat is idempotent, edits require later reviewed workflow.
   if(prev){if(JSON.stringify(prev.rubric_points)!==JSON.stringify(b.points)){fail(res,409,"Phiếu điểm đã duyệt; không ghi đè.");return true}send(res,200,prev);return true}
   const result={package_id:a.package_id,exam_id:a.exam_id,device_id:r.device_id,practical_receipt:r.receipt_id,theory_receipt:attempt.receipt_id,rubric_points:b.points,theory:attempt.final_score,practical:points,total:Math.round((attempt.final_score+points)*100)/100,approved_by:pr.actor_id,approved_at:new Date().toISOString(),status:"approved"};
   ledger.reviews[r.receipt_id]=result;persist();hub.audit.record({roomId:ROOM,sessionId:session,actorRole:pr.role,actorId:pr.actor_id,action:"practice:approve",targets:[r.device_id],outcome:"allowed",adapterMode:"CORE_LAN",detail:"Phiếu điểm mẫu được duyệt: "+r.receipt_id});send(res,201,result);return true;
  }
  if(operation==="export"&&method==="GET"){
   const rows=Object.values(ledger.reviews).filter(r=>r.package_id===a.package_id&&r.status==="approved");
   const exam=await call("GET",BASE+"/exams/"+a.exam_id,token);
   if(exam.status!==200||rows.some(r=>!exam.data.attempts.some(t=>t.device_id===r.device_id&&t.receipt_id===r.theory_receipt&&t.review_status==="approved"&&t.final_score===r.theory))){fail(res,409,"Điểm lý thuyết thay đổi; cần đối chiếu.");return true}
   for(const r of rows){const read=hub.store.readSubmissionContent(ROOM,r.practical_receipt);if(!read.ok||!validBytes(a,read.bytes)){fail(res,500,"Tệp bài nộp không toàn vẹn.");return true}}
   send(res,200,{rows,csv:["Ma may,Ly thuyet,Thuc hanh,Tong,Bien nhan LT,Bien nhan TH",...rows.map(r=>[r.device_id,r.theory,r.practical,r.total,r.theory_receipt,r.practical_receipt].join(","))].join("\n")+"\n"});return true;
  }
  fail(res,405,"Phương thức không hỗ trợ.");return true;
 };
}
module.exports={createPractice,PROMPT,makeAnswer,sha};
