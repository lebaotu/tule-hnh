"use strict";
// Isolated Web management model. No Hub methods, device routes, external accounts or network.
const fs=require("node:fs"),path=require("node:path");
const {canonicalJson}=require("../common/schema"),{sha256Hex}=require("../common/crypto"),{writeFileDurableSync,LESSON_STAGES}=require("../server/store");
const {SYNTHETIC_BANK_V1}=require("../data/synthetic-bank");
const hash=x=>sha256Hex(canonicalJson(x)),exact=(x,ks)=>x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).sort().join("|")===ks.slice().sort().join("|");
const hex=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const count=(x,max=100000)=>Number.isInteger(x)&&x>=0&&x<=max;
const fail=(status,message)=>{throw Object.assign(Error(message),{status})};
const rooms=[{id:"lab-a",label:"Phòng mẫu A",capacity:40},{id:"lab-b",label:"Phòng mẫu B (dự phòng)",capacity:20}];
const classes=[{id:"3a",label:"Khối 3 · lớp mẫu A"},{id:"4a",label:"Khối 4 · lớp mẫu A"},{id:"5a",label:"Khối 5 · lớp mẫu A"}];
const teachers=[{id:"gv-a",label:"Giáo viên mẫu A"},{id:"gv-b",label:"Giáo viên mẫu B"}];
const days=["Thứ hai","Thứ ba","Thứ tư","Thứ năm","Thứ sáu"];
const periods=[1,2,3,4,5,6];
const categories=[{id:"hardware",label:"Thiết bị"},{id:"software",label:"Phần mềm"},{id:"network",label:"Kết nối"},{id:"projector",label:"Máy chiếu"}];
const questionBank=SYNTHETIC_BANK_V1.cauHoi.map(q=>({id:q.id,grade:q.lop,topic:q.chuDe,lesson:q.bai,level:q.mucDo,type:q.type,question:q.cauHoi,choices:q.luaChon,explanation:q.giaiThich,answer:q.dapAn}));
if(SYNTHETIC_BANK_V1.dataset_kind!=="synthetic"||new Set(questionBank.map(q=>q.id)).size!==questionBank.length)throw Error("Ngân hàng mẫu không hợp lệ.");
const initial=()=>({revision:0,schedule:[{id:"s-1",day:0,period:1,room_id:"lab-a",class_id:"3a",teacher_id:"gv-a"}, {id:"s-2",day:1,period:2,room_id:"lab-a",class_id:"4a",teacher_id:"gv-b"},{id:"s-3",day:3,period:3,room_id:"lab-b",class_id:"5a",teacher_id:"gv-a"}],tickets:[{id:"t-1",room_id:"lab-a",category:"hardware",status:"open"},{id:"t-2",room_id:"lab-b",category:"network",status:"working"}],selections:{"gv-a":[],"gv-b":[],"admin":[]},aggregate:null,last_change:null});
const actorKey=a=>a.role==="admin"?"admin":a.teacher_id;
function validAggregate(packet){
 if(!exact(packet,["schema","version","seq","created_at","payload_sha256","payload","checksum_sha256"]))return false;
 const {checksum_sha256,...header}=packet,p=header.payload;
 if(header.schema!=="tram-phong-tin-web-aggregate"||header.version!==1||!Number.isSafeInteger(header.seq)||header.seq<1||typeof header.created_at!=="string"||!Number.isFinite(Date.parse(header.created_at))||!hex(checksum_sha256)||!hex(header.payload_sha256)||hash(header)!==checksum_sha256||hash(p)!==header.payload_sha256)return false;
 if(!exact(p,["dataset_kind","mode","scope","room_label","school_year","stage","session_active","connectivity","operations","assessment"])||p.dataset_kind!=="synthetic"||p.mode!=="room_aggregate_only"||p.room_label!=="Phòng thử nghiệm"||p.school_year!=="2026-2027"||!LESSON_STAGES.some(s=>s.id===p.stage)||typeof p.session_active!=="boolean"||!["room_overview","exam_summary"].includes(p.scope))return false;
 const c=p.connectivity,ops=p.operations;
 if(!exact(c,["total","online","offline","error","revoked","unregistered","unknown"])||!Object.values(c).every(x=>count(x,40))||c.total!==40||c.online+c.offline+c.error+c.revoked+c.unregistered+c.unknown!==c.total)return false;
 if(!exact(ops,["open_incidents","devices_with_incidents","unsaved_risk","active_exams","active_games"])||!Object.values(ops).every(x=>count(x))||ops.devices_with_incidents>40||ops.unsaved_risk>40)return false;
 if(p.scope==="room_overview")return p.assessment===null;
 const a=p.assessment;
 if(!exact(a,["target_count","theory_submitted","theory_approved","theory_pending","theory_missing","practice_issued","practice_verified","practice_submitted","combined_approved","combined_pending","invalid_records"])||!Object.values(a).every(x=>count(x,40))||a.invalid_records!==0||a.target_count<1)return false;
 return a.target_count<=c.total&&a.theory_submitted+a.theory_missing===a.target_count&&a.theory_approved+a.theory_pending===a.theory_submitted&&a.practice_issued<=a.target_count&&a.practice_verified<=a.practice_issued&&a.practice_submitted<=a.practice_issued&&a.combined_approved<=Math.min(a.theory_approved,a.practice_submitted)&&a.combined_approved+a.combined_pending===a.target_count;
}
function createModel({root,bridgeFile}){
 const file=path.join(root,"web-admin-state.json");let state=initial();
 if(fs.existsSync(file)){const stored=JSON.parse(fs.readFileSync(file,"utf8"));if(!exact(stored,["data","checksum"])||hash(stored.data)!==stored.checksum)fail(500,"Kho Web thử không toàn vẹn.");state=stored.data}
 function save(next){writeFileDurableSync(file,JSON.stringify({data:next,checksum:hash(next)},null,2));state=next}
 function incoming(){
  if(!bridgeFile||!fs.existsSync(bridgeFile))return {status:"no_packet",packet:null};
  try{
   const source=JSON.parse(fs.readFileSync(bridgeFile,"utf8")),packet=source.accepted;
   if(!packet||!source.last_packet)return {status:"not_accepted",packet:null};
   if(!validAggregate(packet)||!validAggregate(source.last_packet)||!Number.isSafeInteger(source.last_seq)||source.last_seq!==source.last_packet.seq)return {status:"invalid",packet:null};
   if(canonicalJson(packet)!==canonicalJson(source.last_packet))return {status:"stale_source",packet:null};
   if(state.aggregate&&packet.seq<state.aggregate.seq)return {status:"stale_source",packet:null};
   if(state.aggregate&&packet.seq===state.aggregate.seq&&packet.checksum_sha256!==state.aggregate.checksum_sha256)return {status:"conflict",packet:null};
   return {status:state.aggregate?.checksum_sha256===packet.checksum_sha256?"already_imported":"ready",packet};
  }catch{return {status:"invalid",packet:null}}
 }
 const enforce=a=>{if(!a||!(a.role==="admin"||a.role==="teacher"&&teachers.some(t=>t.id===a.teacher_id)))fail(403,"Chỉ giáo viên/quản trị Web mẫu.")};
 const data=a=>{enforce(a);const inb=incoming();return{dataset_kind:"synthetic",mode:"independent_local_web_mock",actor:{role:a.role,teacher_id:a.teacher_id||null},week_label:"Tuần mô phỏng · 04–08/01/2027",revision:state.revision,rooms,classes,teachers,days,periods,categories,schedule:state.schedule,tickets:state.tickets,bank:{version:SYNTHETIC_BANK_V1.phienBan,total:questionBank.length,grades:[3,4,5],topics:[...new Set(questionBank.map(q=>q.topic))]},selected_ids:state.selections[actorKey(a)]||[],aggregate:state.aggregate,source:{status:inb.status,packet:inb.packet}}};
 function bank(a,{grade=null,topic=null}={}){
  enforce(a);if(grade!==null&&![3,4,5].includes(grade)||topic!==null&&!questionBank.some(q=>q.topic===topic))fail(400,"Chọn khối/chủ đề mẫu.");
  const questions=questionBank.filter(q=>(grade===null||q.grade===grade)&&(topic===null||q.topic===topic));
  return{dataset_kind:"synthetic",total:questions.length,questions};
 }
 function compute(a,op){
  enforce(a);const next=structuredClone(state),action=op?.action;let label;
  if(action==="schedule_add"){
   if(!exact(op,["action","day","period","room_id","class_id","teacher_id"])||!count(op.day,4)||!periods.includes(op.period)||!rooms.some(x=>x.id===op.room_id)||!classes.some(x=>x.id===op.class_id)||!teachers.some(x=>x.id===op.teacher_id))fail(400,"Chọn đúng các mục lịch giả.");
   if(a.role!=="admin"&&op.teacher_id!==a.teacher_id)fail(403,"GV chỉ đặt lịch cho mình.");
   const conflicts=state.schedule.filter(r=>r.day===op.day&&r.period===op.period&&(r.room_id===op.room_id||r.class_id===op.class_id||r.teacher_id===op.teacher_id));
   if(conflicts.length)fail(409,"Trùng phòng, lớp hoặc giáo viên trong cùng tiết.");
   const {action:_,...fields}=op;const entry={id:"s-"+(state.revision+4),...fields};next.schedule.push(entry);label="Thêm tiết mẫu "+days[op.day]+" · tiết "+op.period;
  }else if(action==="schedule_remove"){
   if(!exact(op,["action","id"]))fail(400,"Chọn lịch cần hủy.");
   const slot=state.schedule.find(s=>s.id===op.id);if(!slot)fail(404,"Không tìm thấy tiết mẫu.");
   if(a.role!=="admin"&&slot.teacher_id!==a.teacher_id)fail(403,"GV chỉ hủy lịch của mình.");
   next.schedule=state.schedule.filter(s=>s.id!==op.id);label="Hủy tiết mẫu "+days[slot.day]+" · tiết "+slot.period;
  }else if(action==="ticket_advance"){
   if(!exact(op,["action","id"]))fail(400,"Chọn phiếu mẫu.");
   if(a.role!=="admin")fail(403,"Chỉ quản trị được đổi trạng thái phiếu thử.");
   const t=next.tickets.find(t=>t.id===op.id);if(!t)fail(404,"Phiếu mẫu không tồn tại.");
   if(t.status==="closed")fail(409,"Phiếu đã đóng.");t.status=t.status==="open"?"working":"closed";label="Đổi trạng thái phiếu mẫu "+t.id+" → "+t.status;
  }else if(action==="bank_select"){
   if(!exact(op,["action","ids"])||!Array.isArray(op.ids)||op.ids.length>questionBank.length||new Set(op.ids).size!==op.ids.length||op.ids.some(id=>!questionBank.some(q=>q.id===id)))fail(400,"Chỉ chọn mã câu hỏi mẫu không trùng.");
   next.selections[actorKey(a)]=op.ids.slice().sort();label="Lưu danh sách đọc "+op.ids.length+" câu mẫu (không phát đề)";
  }else if(action==="aggregate_import"){
   if(!exact(op,["action","seq","checksum_sha256"])||!Number.isSafeInteger(op.seq)||!hex(op.checksum_sha256))fail(400,"Chọn gói tổng hợp đã xác nhận.");
   const inb=incoming();if(inb.status!=="ready"||inb.packet.seq!==op.seq||inb.packet.checksum_sha256!==op.checksum_sha256)fail(409,"Gói chưa được xác nhận, trùng, cũ hoặc lỗi.");
   next.aggregate=structuredClone(inb.packet);label="Nhận tổng hợp phiên bản "+op.seq+" (chỉ số lượng)";
  }else fail(400,"Không có tác vụ Web này.");
  next.revision=state.revision+1;return{next,label};
 }
 function preview(a,op){const {label}=compute(a,op);return{action:op,revision:state.revision,label,preview_sha256:hash({actor:actorKey(a),revision:state.revision,op,label})}}
 function confirm(a,b){
  enforce(a);
  if(!exact(b,["action","revision","preview_sha256","confirm"])||!count(b.revision)||!hex(b.preview_sha256)||b.confirm!==true)fail(400,"Cần xác nhận bản xem trước.");
  const prev=state.last_change;if(prev&&prev.actor===actorKey(a)&&prev.preview_sha256===b.preview_sha256&&prev.revision===b.revision&&canonicalJson(prev.action)===canonicalJson(b.action))return{revision:state.revision,label:prev.label,deduplicated:true};
  if(b.revision!==state.revision)fail(409,"Kho Web đã thay đổi; xem trước lại.");
  const v=preview(a,b.action);if(v.preview_sha256!==b.preview_sha256)fail(409,"Bản xem trước không khớp.");
  const {next,label}=compute(a,b.action);
  next.last_change={actor:actorKey(a),preview_sha256:v.preview_sha256,revision:v.revision,action:b.action,label};save(next);return{revision:next.revision,label,deduplicated:false};
 }
 return{view:data,bank,preview,confirm};
}
module.exports={createModel,validAggregate};
