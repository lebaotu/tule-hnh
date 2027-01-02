"use strict";
// Teaching cards + learner-initiated help. Synthetic loopback only; no screen
// sharing, capture, OS control, free text, external URL or arbitrary file upload.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {canonicalJson}=require("../src/common/schema"),{writeFileDurableSync}=require("../src/modules/store-utils");
const hash=o=>crypto.createHash("sha256").update(canonicalJson(o)).digest("hex");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const keys=(o,k)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).sort().join("|")===k.slice().sort().join("|");
const cards=Object.freeze([
 {id:"sequence",title:"Dòng lệnh theo thứ tự",subject:"Scratch · tuần tự",steps:["Khi bấm cờ xanh, đặt tọa độ x = 0 và hướng sang phải (90°).","Di chuyển 10 bước hai lần.","Dự đoán: x tăng 20. Nếu đặt x = 0 sau khi di chuyển, x lại về 0."],question:"Nếu chỉ di chuyển một lần, x tăng bao nhiêu?"},
 {id:"loop",title:"Vòng lặp có điểm dừng",subject:"Python · vòng lặp",steps:["Bắt đầu tổng = 0.","Lặp i lần lượt là 1, 2, 3; mỗi lần thực hiện tổng = tổng + i.","Sau ba lần, tổng = 6; vòng lặp kết thúc."],question:"Nếu cộng thêm 4, tổng mới là bao nhiêu?"},
 {id:"folder",title:"Cất bài đúng thư mục",subject:"Tệp và thư mục",steps:["Chọn thư mục Bài tập mẫu.","Đặt tên tệp bai-tap.txt.","Kiểm tra tên rồi lưu; mở lại để kiểm chứng."],question:"Tại sao cần mở lại tệp sau khi lưu?"}
]);
const categories=Object.freeze([{id:"step",label:"Em chưa hiểu bước làm"},{id:"check",label:"Em muốn kiểm tra kết quả"},{id:"save",label:"Em cần hướng dẫn lưu bài"},{id:"read",label:"Em chưa đọc rõ yêu cầu"}]);
const bytes=c=>Buffer.from(c.title+"\n"+c.subject+"\n"+c.steps.map((s,i)=>(i+1)+". "+s).join("\n")+"\n"+c.question+"\n","utf8");
const nextState={waiting:"working",working:"resolved"};
const validId=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const hex=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
function createLearning({hub,root,ROOM,BASE,call,send,body,validDevice}){
 const file=path.join(root,"learning-ledger.json");
 let ledger={presentations:[],tickets:[]};const previews=new Map(),reads=new Set();
 const save=next=>{writeFileDurableSync(file,JSON.stringify(next,null,2));ledger=next};
 const err=(res,s,error)=>send(res,s,{error});
 const eligible=d=>d?.registered&&d?.simulated&&d?.status==="online"&&!d.revoked;
 const revision=t=>hash({id:t.id,history:t.history,status:t.status});
 const ticket=t=>({id:t.id,device_id:t.device_id,category_id:t.category_id,status:t.status,history:t.history,revision:revision(t)});
 function current(room){return ledger.presentations.filter(p=>p.session_id===room.session.session_id)}
 function tickets(room){return ledger.tickets.filter(t=>t.session_id===room.session.session_id)}
 function publicPresentation(p,room,student){
  const c=cards.find(c=>c.id===p.card_id),delivery=room.deliveries.get(p.package_id);
  const mini=id=>({device_id:id,verified:delivery?.get(id)?.checksum_verified===true,acked:delivery?.get(id)?.checksum_verified===true&&p.explicit_acks.includes(id)});
  return {package_id:p.package_id,card_id:p.card_id,title:c.title,subject:c.subject,checksum_sha256:sha(bytes(c)),...(student?{acked:mini(student).acked,verified:mini(student).verified}:{targets:p.targets,receipts:p.targets.map(mini)})}
 }
 function audit(room,pr,action,targets,detail){hub.audit.record({roomId:ROOM,sessionId:room.session.session_id,actorRole:pr.role,actorId:pr.actor_id,action,targets,outcome:"allowed",adapterMode:"CORE_LAN",detail})}
 function preview(room,c,ids){
  const data={session_id:room.session.session_id,stage:room.session.stage,card_id:c.id,device_ids:[...ids].sort(),checksum_sha256:sha(bytes(c))};
  return {...data,preview_sha256:hash(data)};
 }
 const idsOK=ids=>Array.isArray(ids)&&ids.length>0&&ids.length<=40&&new Set(ids).size===ids.length&&ids.every(validDevice);
 return async function learning(req,res,p,method,token,auth){
  const check=hub.auth.authenticateBearer(auth),pr=check.principal;
  if(!check.ok){err(res,check.status||401,"Chưa xác thực.");return true}
  const staff=["teacher","admin"].includes(pr.role),student=pr.role==="student"&&pr.room_id===ROOM&&pr.runtime_mode==="simulated_load_client"&&validDevice(pr.device_id);
  if(!staff&&!student){err(res,403,"Vai trò không hợp lệ.");return true}
  if(staff){const state=await call("GET",BASE+"/state",token);if(state.status!==200){send(res,state.status,state.data);return true}if(state.data.dataset_kind!=="synthetic"||!state.data.adapter?.simulated||state.data.real_os_failsafe_verified){err(res,403,"Chỉ phòng thử.");return true}}
  const room=hub.store.getRoom(ROOM);
  if(!room||hub.store.datasetKind!=="synthetic"||!hub.adapter.describe().simulated||hub.realOsFailsafeVerified){err(res,403,"Chỉ phòng thử cô lập.");return true}
  const session=room.session.session_id,own=student?pr.device_id:null;
  if(student&&!eligible(room.devices.get(own))){err(res,409,"Máy chưa nối Hub hoặc không còn đủ điều kiện.");return true}
  const scope=()=>current(room).filter(p=>staff||p.targets.includes(own)),help=()=>tickets(room).filter(t=>staff||t.device_id===own);
  if(p==="/m57/learning"&&method==="GET"){
   send(res,200,{mode:"synthetic_learning_cards_only",active:room.session.active,session_id:session,categories,...(staff?{cards,devices:[...room.devices.values()].map(d=>({device_id:d.device_id,eligible:eligible(d)}))}:{}),presentations:scope().map(x=>publicPresentation(x,room,own)),tickets:help().map(ticket)});return true
  }
  if(!room.session.active){err(res,409,"Tiết đã kết thúc.");return true}
  if(["/m57/publish-preview","/m57/publish"].includes(p)&&method==="POST"){
   if(!staff){err(res,403,"Chỉ GV phát học liệu.");return true}
   const b=await body(req),c=cards.find(c=>c.id===b.card_id),ids=b.device_ids,create=p==="/m57/publish";
   if(!keys(b,create?["card_id","device_ids","preview_sha256","confirm"]:["card_id","device_ids"])||!c||!idsOK(ids)||create&&(!hex(b.preview_sha256)||b.confirm!==true)){err(res,400,"Chọn học liệu mẫu, máy cụ thể và xác nhận.");return true}
   if(room.session.session_id!==session||!room.session.active||ids.some(id=>!eligible(room.devices.get(id)))){err(res,409,"Phạm vi hoặc tiết đã đổi; chọn lại.");return true}
   const prev=preview(room,c,ids);
   if(!create){previews.set(pr.actor_id,{digest:prev.preview_sha256,expires:Date.now()+300000});for(const [k,v] of previews)if(v.expires<Date.now()||previews.size>100)previews.delete(k);send(res,200,prev);return true}
   const issued=previews.get(pr.actor_id);
   if(prev.preview_sha256!==b.preview_sha256||issued?.digest!==b.preview_sha256||issued.expires<Date.now()){err(res,409,"Cần xem trước lại đúng phạm vi.");return true}
   const duplicate=current(room).find(x=>x.card_id===c.id&&x.targets.join("|")===prev.device_ids.join("|"));
   if(duplicate){send(res,200,{presentation:publicPresentation(duplicate,room,null),deduplicated:true});return true}
   if(current(room).length>=40){err(res,409,"Đã đạt giới hạn 40 phiếu trong tiết mẫu.");return true}
   const content=bytes(c);
   const r=await call("POST",BASE+"/packages",token,{title:c.title,format:"txt",filename:"huong-dan-"+c.id+".txt",checksum_sha256:sha(content),content_base64:content.toString("base64"),target_scope:{mode:"single",device_ids:prev.device_ids}});
   if(r.status!==201){send(res,r.status,r.data);return true}
   const record={package_id:r.data.package_id,session_id:session,card_id:c.id,targets:r.data.target_device_ids.slice().sort(),explicit_acks:[]};
   save({...ledger,presentations:[...ledger.presentations,record]});
   audit(room,pr,"learning:publish",record.targets,"Học liệu mẫu "+c.id);
   send(res,201,{presentation:publicPresentation(record,room,null),deduplicated:false});return true
  }
  const match=/^\/m57\/card\/([A-Za-z0-9_-]+)\/(read|ack)$/.exec(p);
  if(match){
   if(!student){err(res,403,"Chỉ HS nhận học liệu được giao.");return true}
   const row=scope().find(x=>x.package_id===match[1]);if(!row){err(res,404,"Không có học liệu cho máy này.");return true}
   const c=cards.find(c=>c.id===row.card_id),content=bytes(c),key=session+":"+row.package_id+":"+own;
   const disk=hub.store.readPackageContent(ROOM,row.package_id);if(!disk.ok||!disk.bytes.equals(content)){err(res,409,"Học liệu chưa xác minh.");return true}
   if(match[2]==="read"&&method==="GET"){reads.add(key);send(res,200,{card:c,content_base64:disk.bytes.toString("base64"),checksum_sha256:sha(content)});return true}
   if(match[2]==="ack"&&method==="POST"){
    const b=await body(req);if(!keys(b,["checksum_sha256","confirm"])||b.confirm!==true||b.checksum_sha256!==sha(content)){err(res,400,"Xác nhận mã học liệu chính xác.");return true}
    if(!reads.has(key)){err(res,409,"Em cần mở học liệu trước.");return true}
    if(row.explicit_acks.includes(own)&&room.deliveries.get(row.package_id)?.get(own)?.checksum_verified){send(res,200,{checksum_verified:true,explicit_ack:true,deduplicated:true});return true}
    const r=await call("POST",BASE+"/packages/"+row.package_id+"/ack",token,{verified:true,checksum_sha256:b.checksum_sha256,session_id:session});
    if(r.status!==200||!r.data.checksum_verified){send(res,r.status,r.data);return true}
    const latest=ledger.presentations.find(x=>x.package_id===row.package_id);
    save({...ledger,presentations:ledger.presentations.map(x=>x.package_id===row.package_id?{...x,explicit_acks:[...new Set([...latest.explicit_acks,own])]}:x)});
    audit(room,pr,"learning:explicit_ack",[own],row.card_id);
    send(res,200,{...r.data,explicit_ack:true,deduplicated:false});return true
   }
  }
  if(p==="/m57/help"&&method==="POST"){
   if(!student){err(res,403,"Chỉ HS tự gửi yêu cầu hỗ trợ.");return true}
   const b=await body(req);
   if(!keys(b,["category_id","client_id","confirm"])||b.confirm!==true||!categories.some(c=>c.id===b.category_id)||!validId(b.client_id)){err(res,400,"Chọn nhu cầu hỗ trợ mẫu và xác nhận.");return true}
   if(room.session.session_id!==session||!room.session.active||!eligible(room.devices.get(own))){err(res,409,"Tiết hoặc kết nối đã thay đổi.");return true}
   const prior=help().find(t=>t.client_id===b.client_id);
   if(prior){if(prior.category_id!==b.category_id){err(res,409,"Mã gửi lại không khớp.");return true}send(res,200,{ticket:ticket(prior),deduplicated:true});return true}
   if(help().some(t=>t.status!=="resolved")){err(res,409,"Em đã có yêu cầu đang chờ hoặc đang hỗ trợ.");return true}
   if(help().length>=20){err(res,409,"Đã đạt giới hạn phiếu của máy trong tiết thử.");return true}
   const t={id:"HELP-"+crypto.randomBytes(10).toString("hex"),session_id:session,device_id:own,category_id:b.category_id,client_id:b.client_id,status:"waiting",history:[{at:new Date().toISOString(),status:"waiting"}]};
   save({...ledger,tickets:[...ledger.tickets,t]});audit(room,pr,"learning:help_request",[own],b.category_id);
   send(res,201,{ticket:ticket(t),deduplicated:false});return true
  }
  if(p==="/m57/help/advance"&&method==="POST"){
   if(!staff){err(res,403,"Chỉ GV xử lý yêu cầu.");return true}
   const b=await body(req);
   if(!keys(b,["id","revision","status","confirm"])||b.confirm!==true||!validId(b.id)||!hex(b.revision)||!["working","resolved"].includes(b.status)){err(res,400,"Xác nhận bước hỗ trợ tiếp theo.");return true}
   if(room.session.session_id!==session||!room.session.active){err(res,409,"Tiết vừa đổi.");return true}
   const t=help().find(t=>t.id===b.id);
   if(!t){err(res,404,"Yêu cầu không thuộc tiết hiện tại.");return true}
   if(revision(t)!==b.revision||nextState[t.status]!==b.status){err(res,409,"Yêu cầu đã thay đổi hoặc sai bước; làm mới.");return true}
   const updated={...t,status:b.status,history:[...t.history,{at:new Date().toISOString(),status:b.status}]};
   save({...ledger,tickets:ledger.tickets.map(x=>x.id===t.id?updated:x)});audit(room,pr,"learning:help_"+b.status,[t.device_id],t.category_id);
   send(res,200,{ticket:ticket(updated)});return true
  }
  err(res,405,"Không có thao tác học liệu này.");return true
 }
}
module.exports={createLearning,cards,bytes,sha};
