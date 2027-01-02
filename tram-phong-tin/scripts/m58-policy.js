"use strict";
// A closed categorical teaching demonstrator. No URLs, network evaluation,
// browser control, firewall, DNS, proxy, app launch or InternetPolicyEngine mutation.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {canonicalJson}=require("../src/common/schema"),{writeFileDurableSync}=require("../src/modules/store-utils");
const H=x=>crypto.createHash("sha256").update(canonicalJson(x)).digest("hex");
const keys=(o,k)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).sort().join("|")===k.slice().sort().join("|");
const hex=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const presets=Object.freeze([
 {id:"lan_only",label:"LAN thuần",description:"Chỉ học liệu nội bộ và ứng dụng offline trong tình huống mẫu."},
 {id:"allowlist_only",label:"Học liệu đã chọn",description:"Giả định thêm một tài nguyên đọc đã được GV duyệt."},
 {id:"guided_web",label:"Tìm hiểu có hướng dẫn",description:"Giả định thêm hoạt động tìm hiểu theo đề bài; không cho tải tệp lạ hoặc nội dung ngoài tiết."}
]);
const cases=Object.freeze([
 {id:"lan",label:"Mở phiếu bài tập từ Hub",type:"Nội bộ"},
 {id:"offline",label:"Làm bài Scratch đã có sẵn",type:"Ứng dụng offline"},
 {id:"curated",label:"Đọc học liệu giáo viên đã chọn",type:"Web mẫu"},
 {id:"guided",label:"Tìm thông tin theo câu hỏi của tiết",type:"Web mẫu"},
 {id:"unrelated",label:"Mở nội dung ngoài tiết học",type:"Web mẫu"},
 {id:"unknown_file",label:"Tải tệp không rõ nguồn",type:"Tệp ngoài"}
]);
const durations=[5,10,15];
function verdict(profile,caseId){
 if(caseId==="lan"||caseId==="offline")return {allowed:true,reason:"Giữ hoạt động LAN và ứng dụng offline độc lập với Internet."};
 if(caseId==="unknown_file")return {allowed:false,reason:"Tệp chưa biết nguồn không thuộc tài nguyên mẫu đã duyệt."};
 if(caseId==="unrelated")return {allowed:false,reason:"Nội dung ngoài mục tiêu tiết học."};
 if(profile==="lan_only")return {allowed:false,reason:"Chế độ LAN thuần không cần web ngoài."};
 if(caseId==="curated")return {allowed:true,reason:"Học liệu mẫu đã được giáo viên lựa chọn."};
 return profile==="guided_web"?{allowed:true,reason:"Tình huống tìm hiểu đúng câu hỏi của tiết, dưới hướng dẫn."}:{allowed:false,reason:"Chỉ học liệu đã duyệt, chưa mở tình huống tìm kiếm."};
}
function createPolicy({hub,root,ROOM,BASE,call,send,body,validDevice,now=Date.now}){
 const file=path.join(root,"policy-demo-ledger.json"),previews=new Map();
 let ledger={seq:0,records:[]};
 const save=next=>{writeFileDurableSync(file,JSON.stringify(next,null,2));ledger=next};
 const fail=(res,status,error)=>send(res,status,{error});
 const eligible=d=>d?.registered&&d?.simulated&&d?.status==="online"&&!d.revoked;
 const current=room=>ledger.records.at(-1)?.session_id===room.session.session_id?ledger.records.at(-1):null;
 function status(room,id=null){
  const row=current(room);
  if(!room.session.active||room.session.stage==="ket_thuc")return {profile:"lan_only",reason:"session_closed",record:null};
  if(!row)return {profile:"lan_only",reason:"no_model",record:null};
  if(now()>=row.expires_at_ms)return {profile:"lan_only",reason:"expired",record:null};
  if(id&&!row.device_ids.includes(id))return {profile:"lan_only",reason:"outside_scope",record:null};
  return {profile:row.profile,reason:"model_active",record:id?{seq:row.seq,expires_at_ms:row.expires_at_ms}:row};
 }
 const safe={mode:"synthetic_policy_demonstrator",real_network_changed:false,network_call_made:false,real_os_firewall_executed:false,lan_core_independent:true};
 function preview(room,b){
  const data={session_id:room.session.session_id,stage:room.session.stage,profile:b.profile,device_ids:[...b.device_ids].sort(),duration_min:b.duration_min,base_seq:ledger.seq,base_status:status(room).reason};
  return {...data,preview_sha256:H(data)};
 }
 function issue(actor,p){previews.set(actor,{digest:p.preview_sha256,expires:now()+120000});for(const [k,v] of previews)if(v.expires<=now()||previews.size>100)previews.delete(k)}
 function evaluate(room,id,caseId){
  const st=status(room,id),d=verdict(st.profile,caseId);
  return {...safe,case_id:caseId,profile:st.profile,reason_code:st.reason,...d,model_only:true};
 }
 return async function policy(req,res,p,m,token,auth){
  const check=hub.auth.authenticateBearer(auth),pr=check.principal;
  if(!check.ok){fail(res,check.status||401,"Chưa xác thực.");return true}
  const staff=["teacher","admin"].includes(pr.role),student=pr.role==="student"&&pr.room_id===ROOM&&pr.runtime_mode==="simulated_load_client"&&validDevice(pr.device_id);
  if(!staff&&!student){fail(res,403,"Vai trò không hợp lệ.");return true}
  if(staff){const s=await call("GET",BASE+"/state",token);if(s.status!==200){send(res,s.status,s.data);return true}if(s.data.dataset_kind!=="synthetic"||!s.data.adapter?.simulated||s.data.real_os_failsafe_verified){fail(res,403,"Chỉ phòng thử.");return true}}
  const room=hub.store.getRoom(ROOM);
  if(!room||hub.store.datasetKind!=="synthetic"||!hub.adapter.describe().simulated||hub.realOsFailsafeVerified){fail(res,403,"Chỉ phòng thử cô lập.");return true}
  const own=student?pr.device_id:null,session=room.session.session_id;
  if(student&&!eligible(room.devices.get(own))){fail(res,409,"Máy chưa đủ điều kiện.");return true}
  if(p==="/m58/policy"&&m==="GET"){
   const st=status(room,own);
   send(res,200,{...safe,active:room.session.active,session_id:session,model:st,cases,...(staff?{presets,durations,devices:[...room.devices.values()].map(d=>({device_id:d.device_id,eligible:eligible(d)})),history:ledger.records.filter(r=>r.session_id===session).slice(-20),core:{profile:hub.internetPolicy.getRoomPolicy(ROOM,room.session.active?session:null).focus_profile,read_only:true}}:{})});return true
  }
  if(p==="/m58/evaluate"&&m==="POST"){
   const b=await body(req),c=cases.find(x=>x.id===b.case_id);
   if(!keys(b,staff?["case_id","device_id"]:["case_id"])||!c||staff&&!validDevice(b.device_id)){fail(res,400,"Chỉ chọn tình huống mẫu.");return true}
   if(staff&&!eligible(room.devices.get(b.device_id))){fail(res,409,"Máy không đủ điều kiện.");return true}
   if(student&&!eligible(room.devices.get(own))){fail(res,409,"Máy không đủ điều kiện.");return true}
   send(res,200,evaluate(room,staff?b.device_id:own,c.id));return true
  }
  if(["/m58/preview","/m58/confirm"].includes(p)&&m==="POST"){
   if(!staff){fail(res,403,"Chỉ GV soạn mô hình.");return true}
   const b=await body(req),confirm=p==="/m58/confirm";
   if(!keys(b,confirm?["profile","device_ids","duration_min","preview_sha256","confirm"]:["profile","device_ids","duration_min"])||!presets.some(x=>x.id===b.profile)||!durations.includes(b.duration_min)||!Array.isArray(b.device_ids)||!b.device_ids.length||b.device_ids.length>40||new Set(b.device_ids).size!==b.device_ids.length||b.device_ids.some(x=>!validDevice(x))||confirm&&(!hex(b.preview_sha256)||b.confirm!==true)){fail(res,400,"Chọn cấu hình, thời lượng và máy thử cụ thể.");return true}
   if(room.session.session_id!==session||!room.session.active||room.session.stage==="ket_thuc"||b.device_ids.some(id=>!eligible(room.devices.get(id)))){fail(res,409,"Tiết hoặc phạm vi đã thay đổi.");return true}
   const v=preview(room,b);
   if(!confirm){issue(pr.actor_id,v);send(res,200,{...safe,...v,examples:cases.map(c=>({case_id:c.id,...verdict(v.profile,c.id)}))});return true}
   const issued=previews.get(pr.actor_id);
   // Exact lost-response retry returns the same record, never extends duration.
   const last=current(room);
   if(last?.confirmation_sha256===b.preview_sha256&&last.actor_id===pr.actor_id&&b.profile===last.profile&&b.duration_min===last.duration_min&&[...b.device_ids].sort().join("|")===last.device_ids.join("|")&&status(room).reason==="model_active"&&last.stage===room.session.stage){send(res,200,{...safe,model:status(room),deduplicated:true});return true}
   if(v.preview_sha256!==b.preview_sha256||issued?.digest!==b.preview_sha256||issued.expires<=now()){fail(res,409,"Bản xem trước cũ hoặc không đúng người; xem lại.");return true}
   if(ledger.records.length>=100){fail(res,409,"Kho thử đã đầy; kết thúc mẫu trước khi tiếp tục.");return true}
   const row={seq:ledger.seq+1,session_id:session,stage:room.session.stage,profile:b.profile,device_ids:v.device_ids,duration_min:b.duration_min,issued_at_ms:now(),expires_at_ms:now()+b.duration_min*60000,actor_id:pr.actor_id,confirmation_sha256:b.preview_sha256};
   save({seq:row.seq,records:[...ledger.records,row]});
   previews.delete(pr.actor_id);
   hub.audit.record({roomId:ROOM,sessionId:session,actorRole:pr.role,actorId:pr.actor_id,action:"policy_demo:confirm",targets:row.device_ids,outcome:"allowed",adapterMode:"CORE_LAN",detail:"Chỉ mô hình phân loại "+row.profile+"; không đổi mạng."});
   send(res,201,{...safe,model:status(room),deduplicated:false});return true
  }
  fail(res,405,"Không có thao tác mô hình này.");return true
 }
}
module.exports={createPolicy,presets,cases,durations,verdict};
