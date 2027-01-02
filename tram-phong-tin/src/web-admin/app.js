(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const btn=(text,fn,cls="secondary")=>{const b=node("button",text,cls);b.type="button";b.onclick=fn;return b};
const label=(title,control)=>{const l=node("label",title);l.append(control);return l};
const select=(options,value)=>{const s=node("select");for(const [id,name] of options){const o=node("option",name);o.value=String(id);s.append(o)}s.value=String(value??options[0]?.[0]??"");return s};
const metric=(name,value)=>{const b=node("div",undefined,"metric");b.append(node("b",value===null?"—":String(value)),node("span",name));return b};
const metrics=(items)=>{const b=node("div",undefined,"kpis");for(const [n,v] of items)b.append(metric(n,v));return b};
const heading=(t)=>node("h3",t,"subheading");
const pretty={open:"Chờ xử lý",working:"Đang xử lý",closed:"Đã đóng",mcq_single:"Một đáp án",mcq_multi:"Nhiều đáp án",true_false:"Đúng / sai",short_exact:"Trả lời ngắn",no_packet:"Chưa có gói từ trạm LAN",not_accepted:"Gói chưa được GV xác nhận",stale_source:"Gói đã nhận không còn là bản xuất mới nhất",invalid:"Gói nguồn không toàn vẹn",conflict:"Xung đột phiên bản nguồn",ready:"Gói mới đã được xác nhận ở trạm LAN",already_imported:"Đã nhận đúng phiên bản này"};
let token=null,state=null,tab="schedule",epoch=0,preview=null,bankGrade="",bankTopic="",selection=new Set(),bankVersion=0,busy=false;
const paletteNames={indigo:"Lam mực",jade:"Ngọc lá",terracotta:"Đất nung"};
const preferences=()=>{const names=Object.keys(paletteNames);try{const saved=JSON.parse(localStorage.getItem("tram-web-theme")||"{}");if(names.includes(saved.palette))root.dataset.palette=saved.palette;if(["light","dark"].includes(saved.theme))root.dataset.theme=saved.theme}catch{}const params=new URLSearchParams(location.search);if(names.includes(params.get("palette")))root.dataset.palette=params.get("palette");if(["light","dark"].includes(params.get("theme")))root.dataset.theme=params.get("theme");themeLabels()};
function themeLabels(){const p=$("#themePalette"),m=$("#themeMode");p.title="Chủ đề: "+paletteNames[root.dataset.palette];p.setAttribute("aria-label",p.title+" · đổi màu");m.setAttribute("aria-pressed",String(root.dataset.theme==="dark"));m.title=root.dataset.theme==="dark"?"Đang tối · đổi sáng":"Đang sáng · đổi tối"}
function saveTheme(){themeLabels();try{localStorage.setItem("tram-web-theme",JSON.stringify({palette:root.dataset.palette,theme:root.dataset.theme}))}catch{}}
$("#themePalette").onclick=()=>{const all=Object.keys(paletteNames);root.dataset.palette=all[(all.indexOf(root.dataset.palette)+1)%all.length];saveTheme()};
$("#themeMode").onclick=()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";saveTheme()};preferences();
async function api(path,body=null,publicCall=false){
 const headers={Accept:"application/json"};if(!publicCall&&token)headers.Authorization="Bearer "+token;
 if(body!==null)headers["Content-Type"]="application/json";
 const r=await fetch(path,{method:body===null?"GET":"POST",headers,body:body===null?undefined:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Object.assign(Error(d.error||"Web thử chưa đáp ứng."),{status:r.status});return d
}
function status(t,bad=false){$("#status").textContent=t;$("#status").classList.toggle("bad",bad)}
function loginStatus(t,bad=false){$("#loginStatus").textContent=t;$("#loginStatus").classList.toggle("bad",bad)}
function dropPreview(){preview=null;$("#confirmPanel").hidden=true;$("#confirmCheck").checked=false;$("#confirmBtn").disabled=true}
function clear(){epoch++;token=null;state=null;selection.clear();bankGrade="";bankTopic="";tab="schedule";busy=false;dropPreview();$("#panel").replaceChildren();$("#status").textContent="";$("#actor").textContent="";$("#app").hidden=true;$("#access").hidden=false;$("#password").value=""}
async function refresh({resetSelection=true}={}){
 if(!token)return;const g=epoch;
 try{const d=await api("/web/state");if(g!==epoch)return;state=d;if(resetSelection)selection=new Set(state.selected_ids);$("#actor").textContent=state.actor.role==="admin"?"Quản trị mẫu":"Giáo viên mẫu · "+state.actor.teacher_id.toUpperCase();render();status("Đã đọc kho Web mẫu · phiên bản "+state.revision+".")}
 catch(e){if(g!==epoch)return;if(e.status===401){clear();loginStatus(e.message,true)}else status(e.message,true)}
}
$("#loginForm").onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;$("#loginButton").disabled=true;const g=++epoch;try{const d=await api("/web/login",{username:$("#username").value,password:$("#password").value},true);if(g!==epoch)return;token=d.token;$("#password").value="";$("#access").hidden=true;$("#app").hidden=false;await refresh()}catch(e){if(g===epoch)loginStatus(e.message,true)}finally{if(g===epoch){busy=false;$("#loginButton").disabled=false}}};
$("#logout").onclick=async()=>{const t=token;if(t)try{await api("/web/logout",{})}catch{}clear();loginStatus("Đã rời sổ Web mẫu.")};
$("#refresh").onclick=()=>{dropPreview();refresh()};
$$("[data-tab]").forEach(b=>b.onclick=()=>{if(!state)return;tab=b.dataset.tab;dropPreview();render()});
function render(){
 if(!state)return;
 $$("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tab===tab)));
 const box=$("#panel");box.replaceChildren();box.classList.remove("panel-enter");requestAnimationFrame(()=>box.classList.add("panel-enter"));
 if(tab==="schedule")renderSchedule(box);else if(tab==="rooms")renderRooms(box);else if(tab==="bank")renderBank(box);else renderReports(box);
}
const name=(list,id)=>list.find(x=>x.id===id)?.label||"Không rõ";
function renderSchedule(box){
 box.append(node("div","01 · LỊCH PHÒNG","eyebrow"),node("h2","Tuần học có chỗ, có giờ"),node("p",state.week_label+" · Lịch minh họa độc lập, không lịch trường thật.","hint"),metrics([["Tiết đã đặt",state.schedule.length],["Phòng mẫu",state.rooms.length],["Lớp mẫu",state.classes.length]]));
 const form=node("div",undefined,"form-grid");
 const day=select(state.days.map((d,i)=>[i,d])),period=select(state.periods.map(i=>[i,"Tiết "+i])),room=select(state.rooms.map(x=>[x.id,x.label])),cls=select(state.classes.map(x=>[x.id,x.label])),teacher=select(state.teachers.map(x=>[x.id,x.label]),state.actor.teacher_id||"gv-a");
 teacher.disabled=state.actor.role!=="admin";
 form.append(label("Ngày",day),label("Tiết",period),label("Phòng",room),label("Lớp",cls),label("Giáo viên",teacher),btn("Xem trước đặt lịch",()=>prepare({action:"schedule_add",day:Number(day.value),period:Number(period.value),room_id:room.value,class_id:cls.value,teacher_id:teacher.value}),"primary"));
 box.append(heading("Đặt một tiết mẫu"),form,heading("Lịch tuần"));
 const grid=node("div",undefined,"week-grid");
 for(let d=0;d<state.days.length;d++){const day=node("section",undefined,"day");day.append(node("h3",state.days[d]));
  const slots=state.schedule.filter(x=>x.day===d).sort((a,b)=>a.period-b.period||a.room_id.localeCompare(b.room_id));
  for(const s of slots){const block=node("div",undefined,"slot");block.dataset.slot=s.id;block.append(node("strong","Tiết "+s.period),node("p",name(state.classes,s.class_id)),node("small",name(state.rooms,s.room_id)),node("small",name(state.teachers,s.teacher_id)));const remove=btn("Hủy tiết mẫu",()=>prepare({action:"schedule_remove",id:s.id}));remove.disabled=state.actor.role!=="admin"&&s.teacher_id!==state.actor.teacher_id;block.append(remove);day.append(block)}
  if(!slots.length)day.append(node("p","Chưa có lịch mẫu.","hint"));grid.append(day)
 }
 box.append(grid);
}
function renderRooms(box){
 box.append(node("div","02 · THIẾT BỊ & BẢO TRÌ","eyebrow"),node("h2","Phòng máy ở góc nhìn quản trị"),node("p","Hai phòng dưới đây là dữ liệu minh họa, không phải kiểm kê thật. Số liệu từ LAN chỉ hiển thị trong trang tổng hợp đã nhập.","hint"));
 const grid=node("div",undefined,"cards");for(const r of state.rooms){const card=node("article",undefined,"slot"),tickets=state.tickets.filter(t=>t.room_id===r.id);card.append(node("h3",r.label),metrics([["Sức chứa mẫu",r.capacity],["Phiếu còn mở",tickets.filter(t=>t.status!=="closed").length]]));grid.append(card)}box.append(grid,heading("Phiếu bảo trì mẫu"));
 for(const t of state.tickets){const card=node("article",undefined,"ticket");card.dataset.ticket=t.id;card.append(node("h3",name(state.rooms,t.room_id)+" · "+name(state.categories,t.category)),node("span",pretty[t.status],"chip"),node("p","Trạng thái hồ sơ mẫu, không điều khiển thiết bị.","hint"));if(state.actor.role==="admin"&&t.status!=="closed")card.append(btn(t.status==="open"?"Tiếp nhận phiếu mẫu":"Đóng phiếu mẫu",()=>prepare({action:"ticket_advance",id:t.id})));box.append(card)}
 if(state.actor.role!=="admin")box.append(node("p","GV xem trạng thái; quản trị mới được thay đổi phiếu mẫu.","hint"));
}
function renderBank(box){
 const version=++bankVersion;box.append(node("div","03 · HỌC LIỆU","eyebrow"),node("h2","Kho câu hỏi mẫu"),node("p","Nguồn "+state.bank.version+" · "+state.bank.total+" câu giả, chưa phải ma trận/đề chính thức. Lưu danh sách đọc, không phát đề.","hint"));
 const filters=node("div",undefined,"form-grid"),grade=select([["","Tất cả khối"],...state.bank.grades.map(g=>[g,"Khối "+g])],bankGrade),topic=select([["","Tất cả chủ đề"],...state.bank.topics.map(t=>[t,t])],bankTopic);
 grade.onchange=()=>{bankGrade=grade.value;render()};topic.onchange=()=>{bankTopic=topic.value;render()};filters.append(label("Khối",grade),label("Chủ đề",topic));box.append(filters);
 const selected=node("p",selection.size+" câu trong danh sách đọc","chip"),save=btn("Xem trước lưu danh sách",()=>prepare({action:"bank_select",ids:[...selection]}),"primary"),tools=node("div",undefined,"actions");tools.append(selected,save,btn("Bỏ chọn tất cả",()=>{selection.clear();render()}));box.append(tools);
 const grid=node("div",undefined,"cards");box.append(grid);grid.append(node("p","Đang đọc câu mẫu…"));
 const g=epoch;api("/web/bank",{grade:bankGrade===""?null:Number(bankGrade),topic:bankTopic||null}).then(result=>{
  if(g!==epoch||tab!=="bank"||version!==bankVersion||!grid.isConnected)return;grid.replaceChildren();
  for(const q of result.questions){const card=node("article",undefined,"question");card.dataset.question=q.id;card.append(node("small",q.id+" · Khối "+q.grade+" · "+pretty[q.type]),node("h3",q.question),node("p",q.topic+" · "+q.level,"hint"));
   const det=node("details"),sum=node("summary","Xem nội dung và đáp án mẫu");det.append(sum);
   if(q.choices.length){const opts=node("ul");for(const c of q.choices)opts.append(node("li",c));det.append(opts)}
   const answer=q.type==="mcq_single"?q.choices[q.answer]:q.type==="mcq_multi"?q.answer.map(i=>q.choices[i]).join("; "):q.type==="true_false"?(q.answer?"Đúng":"Sai"):q.answer.join(" / ");
   det.append(node("p","Đáp án: "+answer),node("p",q.explanation));card.append(det);
   const choose=btn(selection.has(q.id)?"Đã chọn · bỏ chọn":"Chọn để đọc",()=>{if(selection.has(q.id))selection.delete(q.id);else selection.add(q.id);choose.textContent=selection.has(q.id)?"Đã chọn · bỏ chọn":"Chọn để đọc";choose.setAttribute("aria-pressed",String(selection.has(q.id)));selected.textContent=selection.size+" câu trong danh sách đọc"});choose.setAttribute("aria-pressed",String(selection.has(q.id)));card.append(choose);grid.append(card)
  }if(!result.questions.length)grid.append(node("p","Không có câu mẫu phù hợp."))
 }).catch(e=>{if(g===epoch&&grid.isConnected)grid.replaceChildren(node("p",e.message,"status bad"))})
}
function renderReports(box){
 box.append(node("div","04 · TỔNG HỢP MỘT CHIỀU","eyebrow"),node("h2","Số liệu đã được xác nhận"),node("p","Web chỉ đọc số lượng từ gói tổng hợp mẫu; không nhận tên máy, bài làm, điểm cá nhân, tài khoản hoặc quyền điều khiển LAN.","hint"));
 const s=state.source;box.append(node("span",pretty[s.status]||"Không rõ","chip"));
 if(s.packet){box.append(node("p","Nguồn phiên bản "+s.packet.seq+" · "+(s.packet.payload.scope==="exam_summary"?"Tổng hợp phiên kiểm tra":"Tổng hợp phòng")));if(s.status==="ready")box.append(btn("Xem trước nhận gói",()=>prepare({action:"aggregate_import",seq:s.packet.seq,checksum_sha256:s.packet.checksum_sha256}),"primary"))}
 box.append(heading("Bản tổng hợp lưu ở Web mẫu"));
 if(!state.aggregate){box.append(node("p","Chưa nhận bản tổng hợp nào. Không tự suy ra số liệu 0.","hint"));return}
 const p=state.aggregate.payload,c=p.connectivity,o=p.operations;box.append(node("span","Phiên bản "+state.aggregate.seq,"chip"),node("p","Ảnh chụp tổng hợp đã xác nhận, không phải trạng thái máy trực tiếp.","hint"),metrics([["Tổng máy giả",c.total],["Đang kết nối lúc xuất",c.online],["Mất kết nối lúc xuất",c.offline],["Thiết bị có sự cố",o.devices_with_incidents],["Phiếu sự cố mở",o.open_incidents]]));
 if(p.assessment){const a=p.assessment;box.append(heading("Kiểm tra số"),metrics([["Máy trong đề",a.target_count],["Nộp lý thuyết",a.theory_submitted],["Nộp thực hành",a.practice_submitted],["Tổng điểm đã duyệt",a.combined_approved],["Còn chưa đủ điểm",a.combined_pending]]))}else box.append(node("p","Gói phòng không chứa số liệu phiên thi.","hint"))
 const det=node("details");det.append(node("summary","Mã toàn vẹn gói đã lưu"),node("p",state.aggregate.checksum_sha256,"status"));box.append(det)
}
async function prepare(action){
 if(busy||!token)return;dropPreview();busy=true;const g=epoch,startTab=tab;
 try{const v=await api("/web/preview",action);if(g!==epoch||tab!==startTab)return;preview=v;$("#confirmTitle").textContent=v.label;$("#confirmDetail").textContent="Phiên bản kho trước khi thay đổi: "+v.revision+". Chỉ thay đổi dữ liệu mô phỏng.";$("#confirmPanel").hidden=false;$("#confirmCheck").checked=false;$("#confirmBtn").disabled=true;$("#confirmPanel").scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});status("Đã xem trước, chưa lưu.")}
 catch(e){if(g===epoch)status(e.message,true)}finally{if(g===epoch)busy=false}
}
$("#confirmCheck").onchange=()=>{$("#confirmBtn").disabled=!preview||!$("#confirmCheck").checked||busy};
$("#cancelBtn").onclick=()=>{dropPreview();status("Đã bỏ qua; chưa lưu.")};
$("#confirmBtn").onclick=async()=>{
 if(busy||!preview||!$("#confirmCheck").checked)return;busy=true;$("#confirmBtn").disabled=true;const v=preview,g=epoch;
 try{const r=await api("/web/confirm",{action:v.action,revision:v.revision,preview_sha256:v.preview_sha256,confirm:true});if(g!==epoch)return;dropPreview();await refresh();if(g===epoch)status(r.deduplicated?"Đã lưu trước đó; không nhân đôi.":"Đã lưu thay đổi mẫu · phiên bản "+r.revision+".")}
 catch(e){if(g===epoch){dropPreview();status(e.message,true)}}finally{if(g===epoch)busy=false}
};
api("/web/health",null,true).then(h=>{if(h.mode!=="independent_local_web_mock"||h.dataset_kind!=="synthetic"||h.network_control!==false||h.google_connected!==false)throw Error("Sai chế độ");$("#health").textContent="Đã xác minh chế độ thử";$("#loginButton").disabled=false}).catch(()=>{$("#health").textContent="Chưa nối Web thử";$("#loginButton").disabled=true;loginStatus("Không có dữ liệu giả tự tạo khi máy chủ vắng.",true)});
})();
