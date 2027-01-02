"use strict";
// Synthetic-only incident workflow. No device commands, diagnostics, arbitrary
// text/path, power controls or writing to 001. Role and room verified by Hub.
const {canonicalJson,validateEnvelope}=require("../src/common/schema");
const {sha256Hex}=require("../src/common/crypto");
const presets=Object.freeze([
 {id:"mouse",type:"Chuột",level:"Nhẹ",description:"MẪU: chuột không phản hồi trong tình huống thử."},
 {id:"keyboard",type:"Bàn phím",level:"Trung bình",description:"MẪU: phím nhập không phản hồi trong tình huống thử."},
 {id:"display",type:"Màn hình",level:"Nặng — không học được",description:"MẪU: màn hình không hiển thị trong tình huống thử."},
 {id:"audio",type:"Tai nghe",level:"Nhẹ",description:"MẪU: tai nghe không phát âm thanh trong tình huống thử."},
 {id:"network",type:"Mạng",level:"Trung bình",description:"MẪU: giáo viên ghi nhận tình huống mất kết nối."},
 {id:"software",type:"Phần mềm",level:"Trung bình",description:"MẪU: ứng dụng bài học không mở trong tình huống thử."}
]);
const next={cho:"dang",dang:"xong"};
const hash=o=>sha256Hex(canonicalJson(o));
const validId=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const keys=(obj,list)=>obj&&typeof obj==="object"&&!Array.isArray(obj)&&Object.keys(obj).sort().join("|")===list.slice().sort().join("|");
function createMaintenance({hub,ROOM,BASE,call,send,body,validDevice}){
 const route=BASE+"/maintenance",fail=(res,status,error)=>send(res,status,{error});
 const clean=(i)=>({incident_id:i.incident_id,device_id:i.device_id,type:i.type,description:i.description,level:i.level,status:i.status,created_at:i.created_at,updated_at:i.updated_at||null,done_date:i.done_date_001||null,revision:hash({incident_id:i.incident_id,status:i.status,history:i.history}),history:i.history.map(h=>({at:h.at,from_status:h.from_status,to_status:h.to_status,note:h.note}))});
 function readView(state){
  const room=hub.store.getRoom(ROOM),h=hub.maintenance.buildRoomHealthSummary(room,{exams:hub.exams,games:hub.games});
  const devices=h.devices.map(d=>{const current=room.devices.get(d.device_id);return {device_id:d.device_id,status:d.revoked?"revoked":!current?.registered?"unregistered":d.status,open_incidents:d.open_incidents,has_unsaved_work_risk:d.has_unsaved_work_risk,offline_queue_depth:d.offline_queue_depth,software_version:d.software_version,eligible:validDevice(d.device_id)&&Boolean(current?.registered)&&Boolean(current?.simulated)&&!d.revoked}});
  const raw=hub.maintenance.listIncidents(ROOM).filter(i=>i.dataset_kind==="synthetic"&&validDevice(i.device_id));
  const contract=hub.maintenance.inspect001Contract();
  return {devices,incidents:raw.map(clean),presets,contract:{available:contract.available,schema_valid:contract.schema_valid,read_only:true,source_sha256:contract.source_sha256||null},counts:{total:devices.length,open:raw.filter(i=>i.status!=="xong").length,waiting:raw.filter(i=>i.status==="cho").length,working:raw.filter(i=>i.status==="dang").length,closed:raw.filter(i=>i.status==="xong").length,with_incidents:devices.filter(d=>d.open_incidents>0).length},mode:"synthetic_no_device_control",session_id:state.session.session_id};
 }
 function preview(v){
  const rows=v.incidents.map(i=>({incident_id:i.incident_id,device_id:i.device_id,type:i.type,description:i.description,level:i.level,status:i.status,done_date:i.done_date,revision:i.revision}));
  return {count:rows.length,open:v.counts.open,source_sha256:v.contract.source_sha256,preview_sha256:hash({contract:v.contract.source_sha256,rows}),rows};
 }
 return async function maintenance(req,res,p,method,token,auth){
  if(!p.startsWith("/m55/"))return false;
  const check=hub.auth.authenticateBearer(auth);if(!check.ok){fail(res,check.status||401,"Chưa xác thực.");return true}
  if(!["teacher","admin"].includes(check.principal.role)){fail(res,403,"Chỉ giáo viên được quản lý phiếu sự cố.");return true}
  const s=await call("GET",BASE+"/state",token);
  if(s.status!==200){send(res,s.status,s.data);return true}
  if(s.data.dataset_kind!=="synthetic"||!s.data.adapter?.simulated||s.data.real_os_failsafe_verified){fail(res,403,"Chỉ phòng thử cô lập.");return true}
  const v=readView(s.data);
  if(p==="/m55/maintenance"&&method==="GET"){send(res,200,v);return true}
  if(p==="/m55/maintenance/create"&&method==="POST"){
   const b=await body(req),preset=presets.find(x=>x.id===b.preset_id),device=v.devices.find(d=>d.device_id===b.device_id);
   if(!keys(b,["device_id","preset_id","confirm"])||b.confirm!==true||!preset||!validDevice(b.device_id)){fail(res,400,"Chỉ nhận đúng mẫu phiếu và xác nhận.");return true}
   const fresh=hub.store.getRoom(ROOM)?.devices.get(b.device_id);
   if(!device?.eligible||!fresh?.registered||!fresh?.simulated||fresh.revoked){fail(res,409,"Máy chưa ghép hoặc đã thu hồi.");return true}
   // Idempotent open-category creation: duplicate requests cannot multiply open tickets.
   const existing=v.incidents.find(i=>i.device_id===b.device_id&&i.type===preset.type&&i.status!=="xong");
   if(existing){send(res,200,{incident:existing,deduplicated:true});return true}
   const r=await call("POST",route+"/incidents",token,{device_id:b.device_id,type:preset.type,level:preset.level,description:preset.description});
   if(r.status!==201){send(res,r.status,r.data);return true}
   send(res,201,{incident:clean(r.data),deduplicated:false});return true;
  }
  if(p==="/m55/maintenance/advance"&&method==="POST"){
   const b=await body(req);
   if(!keys(b,["incident_id","revision","status","confirm"])||!validId(b.incident_id)||typeof b.revision!=="string"||!/^[a-f0-9]{64}$/.test(b.revision)||!["dang","xong"].includes(b.status)||b.confirm!==true){fail(res,400,"Xác nhận trạng thái tiếp theo cùng phiên bản hiện tại.");return true}
   const old=v.incidents.find(i=>i.incident_id===b.incident_id);
   if(!old){fail(res,404,"Không có phiếu trong phòng thử.");return true}
   if(old.revision!==b.revision){fail(res,409,"Phiếu đã thay đổi; tải lại lịch sử.");return true}
   if(next[old.status]!==b.status){fail(res,409,"Chỉ chuyển Chờ → Đang xử lý → Đã xử lý; không nhảy bước hoặc ghi đè.");return true}
   // Closing is a teacher-confirmed record, not evidence that a physical machine was repaired.
   const r=await call("PATCH",route+"/incidents/"+encodeURIComponent(old.incident_id),token,{status:b.status,note:b.status==="dang"?"MẪU: GV tiếp nhận xử lý phiếu.":"MẪU: GV xác nhận hoàn thành tình huống thử."});
   if(r.status!==200){send(res,r.status,r.data);return true}
   send(res,200,{incident:clean(r.data)});return true;
  }
  if(p==="/m55/maintenance/export-preview"&&method==="GET"){
   if(!v.contract.schema_valid){fail(res,409,"Chưa xác minh được hợp đồng 001 read-only.");return true}
   send(res,200,preview(v));return true;
  }
  if(p==="/m55/maintenance/export"&&method==="POST"){
   const b=await body(req);
   if(!keys(b,["preview_sha256","confirm"])||b.confirm!==true||typeof b.preview_sha256!=="string"){fail(res,400,"Cần xác nhận đúng gói xem trước.");return true}
   if(!v.contract.schema_valid||preview(v).preview_sha256!==b.preview_sha256){fail(res,409,"Phiếu hoặc hợp đồng đã đổi; xem trước lại.");return true}
   const out=await call("GET",route+"/export-001",token);
   if(out.status!==200){send(res,out.status,out.data);return true}
   const e=out.data.envelope;
   if(!validateEnvelope(e).valid||e.dataset_kind!=="synthetic"||e.room_id!==ROOM||e.payload?.contract_001_sha256!==v.contract.source_sha256||e.payload?.read_only_contract_verified!==true||e.payload?.incidents_001?.length!==v.incidents.length||e.payload.incidents_001.some(i=>!validDevice(i.device_id)||!v.incidents.some(x=>x.incident_id===i.id&&x.status===i.status&&x.description===i.desc))){fail(res,500,"Không thể xác minh gói 001 thử.");return true}
   send(res,200,{envelope:e,mode:"download_only_not_imported"});return true;
  }
  fail(res,405,"Không có chức năng bảo trì này.");return true;
 };
}
module.exports={createMaintenance};
