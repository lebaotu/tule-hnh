"use strict";
// Limited room-scoped synthetic archive; intentionally NEVER calls the M4
// administrator restore API (which can change live room, RBAC and exam records).
const fs=require("node:fs"),path=require("node:path");
const {canonicalJson}=require("../src/common/schema"),{sha256Hex}=require("../src/common/crypto");
const {writeFileDurableSync}=require("../src/modules/store-utils");
const hash=x=>sha256Hex(canonicalJson(x));
const keys=(o,k)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).sort().join("|")===k.slice().sort().join("|");
const hex=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const categories=new Set(["Chuột","Bàn phím","Màn hình","Tai nghe","Mạng","Phần mềm"]);
function createSettings({hub,root,ROOM,BASE,call,send,body,validDevice,report}){
 const file=path.join(root,"m56-shadow-archive.json"),fail=(res,status,error)=>send(res,status,{error});
 let ledger={seq:0,packet:null,shadow:null};
 const previews=new Map();
 function issue(kind,actor,digest){const key=kind+":"+actor;previews.set(key,{digest,expires:Date.now()+5*60*1000});for(const [k,v] of previews)if(v.expires<Date.now()||previews.size>100)previews.delete(k)}
 function verified(kind,actor,digest){const key=kind+":"+actor,v=previews.get(key);return v?.digest===digest&&v.expires>=Date.now()}
 const save=next=>{writeFileDurableSync(file,JSON.stringify(next,null,2));ledger=next};
 const mode="synthetic_shadow_only";
 function snapshot(state,examId){
  const v=report.snapshot(state,examId),a=v.local.assessment;
  if(a?.invalid_records)throw Object.assign(Error("Có biên nhận không hợp lệ, không sao lưu."),{status:409});
  const incidents=hub.maintenance.listIncidents(ROOM).filter(i=>i.dataset_kind==="synthetic"&&validDevice(i.device_id)&&categories.has(i.type)).map(i=>({device_id:i.device_id,type:i.type,status:i.status,history:i.history.map(h=>({at:h.at,from_status:h.from_status,to_status:h.to_status}))}));
  // No names, credentials, keys, drafts, answers, files, receipt identifiers or free text.
  const payload={dataset_kind:"synthetic",room_id:ROOM,school_year:"2026-2027",session_id:state.session.session_id,exam_id:examId,stage:v.local.stage,assessment:a,operations:v.local.operations,incidents};
  return {payload,preview_sha256:hash({session_id:state.session.session_id,exam_id:examId,payload})};
 }
 function validPacket(packet){
  if(!keys(packet,["schema","version","seq","payload","checksum_sha256"])||packet.schema!=="tram-phong-tin-shadow-archive"||packet.version!==1||!Number.isSafeInteger(packet.seq)||!hex(packet.checksum_sha256))return false;
  const {checksum_sha256,...header}=packet;
  return hash(header)===checksum_sha256&&packet.payload?.dataset_kind==="synthetic"&&packet.payload?.room_id===ROOM;
 }
 function restorePreview(packet){
  // Only exact, latest issuance by THIS sandbox. Self-computed checksum is not authorization.
  if(!validPacket(packet)||!ledger.packet||canonicalJson(packet)!==canonicalJson(ledger.packet))return null;
  const before=ledger.shadow?.payload||null,after=packet.payload;
  return {before,after,seq:packet.seq,preview_sha256:hash({packet:packet.checksum_sha256,shadow:ledger.shadow?.checksum_sha256||null}),mode};
 }
 return async function settings(req,res,p,m,token,auth){
  const u=hub.auth.authenticateBearer(auth);
  if(!u.ok){fail(res,u.status||401,"Chưa xác thực.");return true}
  if(!["teacher","admin"].includes(u.principal.role)){fail(res,403,"Chỉ GV được xem kho sao lưu phòng thử.");return true}
  const state=await call("GET",BASE+"/state",token);
  if(state.status!==200){send(res,state.status,state.data);return true}
  if(state.data.dataset_kind!=="synthetic"||!state.data.adapter?.simulated||state.data.real_os_failsafe_verified){fail(res,403,"Chỉ phòng thử cô lập.");return true}
  if(p==="/m56/settings"&&m==="GET"){
   send(res,200,{mode,room_id:ROOM,role:u.principal.role,capacity:state.data.devices.length,permissions:{view_room:true,archive_aggregate:true,restore_shadow:true,change_roles:false,restore_live:false,device_control:false},packet:ledger.packet,shadow:ledger.shadow});return true
  }
  if(p==="/m56/archive-preview"&&m==="POST"){
   const b=await body(req);if(!keys(b,["exam_id"])){fail(res,400,"Chỉ chọn phiên kiểm tra.");return true}
   const snap=snapshot(state.data,b.exam_id);issue("archive",u.principal.actor_id,snap.preview_sha256);send(res,200,snap);return true
  }
  if(p==="/m56/archive"&&m==="POST"){
   const b=await body(req);if(!keys(b,["exam_id","preview_sha256","confirm"])||!hex(b.preview_sha256)||b.confirm!==true){fail(res,400,"Cần xác nhận bản xem trước.");return true}
   const snap=snapshot(state.data,b.exam_id);
   if(snap.preview_sha256!==b.preview_sha256||!verified("archive",u.principal.actor_id,b.preview_sha256)){fail(res,409,"Dữ liệu đã thay đổi; xem trước lại.");return true}
   if(ledger.packet&&hash(ledger.packet.payload)===hash(snap.payload)){send(res,200,{packet:ledger.packet,deduplicated:true});return true}
   const header={schema:"tram-phong-tin-shadow-archive",version:1,seq:ledger.seq+1,payload:snap.payload};
   const packet={...header,checksum_sha256:hash(header)};
   save({...ledger,seq:packet.seq,packet});
   hub.audit.record({roomId:ROOM,sessionId:state.data.session.session_id,actorRole:u.principal.role,actorId:u.principal.actor_id,action:"settings:archive_synthetic",targets:[],outcome:"allowed",adapterMode:"CORE_LAN",detail:"Bản sao dữ liệu tổng hợp seq "+packet.seq});
   send(res,201,{packet,deduplicated:false});return true
  }
  if(p==="/m56/restore-preview"&&m==="POST"){
   const b=await body(req);if(!keys(b,["packet"])){fail(res,400,"Chỉ nhận bản sao mẫu.");return true}
   const out=restorePreview(b.packet);if(!out){fail(res,409,"Bản sao hỏng, cũ hoặc không do phòng thử này tạo.");return true}
   issue("restore",u.principal.actor_id,out.preview_sha256);send(res,200,out);return true
  }
  if(p==="/m56/restore"&&m==="POST"){
   const b=await body(req);if(!keys(b,["packet","preview_sha256","confirm"])||!hex(b.preview_sha256)||b.confirm!==true){fail(res,400,"Cần xác nhận khôi phục kho thử riêng.");return true}
   const out=restorePreview(b.packet);
   if(!out||out.preview_sha256!==b.preview_sha256||!verified("restore",u.principal.actor_id,b.preview_sha256)){fail(res,409,"Bản sao hoặc kho thử đã đổi; xem trước lại.");return true}
   if(ledger.shadow?.checksum_sha256===b.packet.checksum_sha256){send(res,200,{shadow:ledger.shadow,deduplicated:true,mode});return true}
   save({...ledger,shadow:structuredClone(b.packet)});
   hub.audit.record({roomId:ROOM,sessionId:state.data.session.session_id,actorRole:u.principal.role,actorId:u.principal.actor_id,action:"settings:restore_shadow",targets:[],outcome:"allowed",adapterMode:"CORE_LAN",detail:"Khôi phục kho thử tách biệt seq "+b.packet.seq});
   send(res,201,{shadow:ledger.shadow,deduplicated:false,mode});return true
  }
  fail(res,405,"Không có thao tác này.");return true
 }
}
module.exports={createSettings,hash};
