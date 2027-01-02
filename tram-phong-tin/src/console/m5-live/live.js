'use strict';
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const R='/api/v1/rooms/ROOM-DEMO-01';
const stages=[['vao_lop','Vào lớp','3 phút'],['huong_dan','Hướng dẫn','5 phút'],['thuc_hanh','Thực hành','15 phút'],['ho_tro','Hỗ trợ','5 phút'],['nop_bai','Nộp bài','5 phút'],['ket_thuc','Kết thúc','2 phút']];
const modules=[['Tiết học',[['01','Tổng quan & Bản đồ'],['02','Điều hành lớp'],['03','Trình chiếu & Hỗ trợ'],['04','Giao & Thu bài'],['05','Kiểm tra & Thi'],['06','Trò chơi LAN']]],['Vận hành',[['07','Internet tùy chọn'],['08','Bảo trì'],['09','Báo cáo & Liên thông'],['10','Cài đặt & Phân quyền']]]];
let generation=0,token=null,role=null,device=null,safe=false,net=false,offline=false,inflight=false,staff=null,selected=new Set(),anchor=null,notice=null,scopeRevision=0,teacherExamId=null,teacherGameId=null,teacherExamBusy=false,teacherGameBusy=false;
let mapSignature=null,stageSignature=null,examSignature=null,studentNoticeSignature=null,gameSignature=null;
let paper=null,answers={},draftSeq=0,receipt=null,clockEnd=0,clockKnown=false,examBusy=false,submissionId=null,localSaved=false,draftConflict=null,game=null,gameChoice=null,gameBusy=false,gameAnswerId=null,hbSeq=0,studentNotices=[],examJoining=false,gameJoining=false;
const node=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const text=(id,s)=>{$('#'+id).textContent=String(s??'—')};
const setStatus=(id,s,bad=false)=>{const n=$('#'+id);n.textContent=s;n.classList.toggle('bad',bad)};
const button=(label,fn,cls='btn')=>{const b=node('button',label,cls);b.type='button';b.onclick=fn;return b};
const err=e=>e?.message||'Không liên lạc được Hub';
function newId(prefix){return prefix+'-'+Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(2)).join('-')}
function offlineErr(){return Error('Mất LAN mô phỏng; không gửi yêu cầu, không có biên nhận.')}
async function api(p,method='GET',body=null,{publicCall=false}={}){
 if(!safe&&p!=='/api/v1/health')throw Error('Chưa xác minh cổng an toàn.');
 if(offline&&role==='student')throw offlineErr();
 const g=generation,h={Accept:'application/json'};
 if(!publicCall&&token)h.Authorization='Bearer '+token;
 if(body!==null)h['Content-Type']='application/json';
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4500);
 try{
  const res=await fetch(p,{method,headers:h,body:body===null?undefined:JSON.stringify(body),cache:'no-store',signal:ctrl.signal,credentials:'omit',redirect:'error'});
  const data=await res.json();if(g!==generation)throw Error('Phiên đã đổi.');
  // HTTP response proves network connectivity, NOT successful auth/action.
  net=true;
  if(!res.ok){const e=Error(data.error||'Hub từ chối HTTP '+res.status);e.status=res.status;e.code=data.error_code;throw e}
  return data;
 }catch(e){if(g===generation&&!e.status)net=false;throw e.name==='AbortError'?Error('Hub quá thời gian; kiểm trạng thái trước khi thử lại.'):e}
 finally{clearTimeout(timer)}
}
// Two branch groups share the same work session; roles and unfinished modules stay explicit.
const routeSpecs={
 '01':{teacher:{screen:'teacher',anchor:'mapBranch',label:'Bản đồ lớp học'}},
 '02':{teacher:{screen:'teacher',anchor:'noticeBranch',label:'Dòng tiết & lời nhắc'}},
 '03':{teacher:{screen:'learning',anchor:'learningBranch',label:'Gửi học liệu & hỗ trợ'},student:{screen:'learning',anchor:'learningBranch',label:'Nhận hướng dẫn & nhờ giúp'}},
 '04':{teacher:{screen:'practice',anchor:'practiceBranch',label:'Phát phiếu & chấm thực hành'},student:{screen:'practice',anchor:'practiceBranch',label:'Nhận phiếu & nộp tệp'}},
 '05':{teacher:{screen:'teacher',anchor:'examBranch',label:'Mở kiểm tra & duyệt bài'},student:{screen:'student',label:'Vào thi, nháp & biên nhận'}},
 '07':{teacher:{screen:'policy',anchor:'policyBranch',label:'Mô hình Internet tùy chọn'},student:{screen:'policy',anchor:'policyBranch',label:'Thử tình huống học tập'}},
 '08':{teacher:{screen:'maintenance',anchor:'maintenanceBranch',label:'Thiết bị & phiếu sự cố'}},
 '10':{teacher:{screen:'settings',anchor:'settingsBranch',label:'Quyền & kho lưu thử'}},
 '09':{teacher:{screen:'report',anchor:'reportBranch',label:'Tổng hợp & Web mẫu'}},
 '06':{teacher:{screen:'teacher',anchor:'gameBranch',label:'Điều hành trò chơi'},student:{screen:'game',label:'Vòng chơi & điểm'}}
};
let currentRoute=null;
const canRoute=id=>routeSpecs[id]?.[role]||null;
const branchName=id=>modules.find(([,children])=>children.some(([n])=>n===id))?.[0]||'';
const routeTitle=id=>modules.flatMap(([,children])=>children).find(([n])=>n===id)?.[1]||'';
const routeNav=node('nav',undefined,'route-crumb');routeNav.id='routeCrumb';routeNav.setAttribute('aria-label','Đường dẫn chức năng');
$('.hero').after(routeNav);
function updateRoutes(){
 $$('.module').forEach(b=>{const id=b.dataset.module,rt=canRoute(id);b.disabled=!rt;b.classList.toggle('active',id===currentRoute);if(id===currentRoute)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');b.title=rt?rt.label:'Chưa cấp vai trò hoặc chưa tích hợp';const hint=b.querySelector('small');if(hint)hint.textContent=rt?rt.label:role?'Chưa mở ở vai trò này':'Chọn vai trò trước'});
 routeNav.replaceChildren(node('span','Trạm chính'));
 if(currentRoute){routeNav.append(node('span','›'),node('b',branchName(currentRoute)),node('span','›'),node('b',routeTitle(currentRoute)));if(role==='teacher'&&currentRoute!=='01')routeNav.append(button('Về bản đồ',()=>openRoute('01',true),'btn route-return'))}
 if(role==='teacher'){
  const quick=node('div',undefined,'route-quick');for(const id of ['01','02','03','04','05','06','07','08','09','10']){const b=button({'01':'Bản đồ','02':'Nhắc lớp','03':'Hỗ trợ','04':'Giao/thu','05':'Thi LAN','06':'Trò chơi','07':'Internet mẫu','08':'Bảo trì','09':'Báo cáo','10':'Sao lưu'}[id],()=>openRoute(id,true),'btn');b.setAttribute('aria-pressed',String(currentRoute===id));quick.append(b)}routeNav.append(quick)
 }
}
function show(screen,route=null){
 if(['practice','learning','policy'].includes(screen)&&!role||['report','maintenance','settings'].includes(screen)&&role!=='teacher')screen='access';
 if(screen==='teacher'&&role!=='teacher'||['student','game'].includes(screen)&&role!=='student')screen='access';
 const titles={access:['Kết nối Trạm Phòng Tin','Thử nghiệm có xác thực · dữ liệu và máy giả'],teacher:['Tổng quan điều hành giáo viên','Chỉ hiện trạng thái có thật từ Hub vòng lặp.'],student:['Kiểm tra và nhận biên nhận','Mã vào thi do GV cấp.'],policy:['Internet tùy chọn','Chỉ mô phỏng quy tắc; không thay đổi mạng thật'],learning:['Hướng dẫn & Hỗ trợ','Học liệu cố định, yêu cầu trợ giúp chủ động'],settings:['Phân quyền & Sao lưu','Kho dữ liệu thử tách biệt; không thay đổi lớp đang học'],maintenance:['Hồ sơ & Bảo trì','Theo dõi kết nối, sự cố và lịch sử xử lý mẫu'],report:['Báo cáo & Liên thông','Bản tin điều hành & gói tổng hợp Web mẫu'],practice:['Giao & Thu bài','Kiểm tra thực hành số · biên nhận thật trong Hub thử'],game:['Trò chơi LAN · Tiếp sức đồng đội','Hub quản lý vòng, kết quả và giờ.']};
 currentRoute=route||(screen==='teacher'?'01':screen==='student'?'05':screen==='game'?'06':null);
 $$('.screen').forEach(n=>n.classList.toggle('active',n.id===screen));
 $$('.tab').forEach(b=>{b.hidden=role==='teacher'?b.dataset.screen!=='teacher':role==='student'?b.dataset.screen==='teacher':true;b.disabled=role===null;b.setAttribute('aria-selected',String(b.dataset.screen===screen))});
 text('heroTitle',titles[screen][0]);text('heroText',titles[screen][1]);updateRoutes();if(screen==='practice')refreshPractice();if(screen==='report')refreshReport();if(screen==='maintenance')refreshMaintenance();if(screen==='settings')refreshSettings();if(screen==='learning')refreshLearning();if(screen==='policy')refreshPolicy();
}
function openRoute(id,jump=false){const rt=canRoute(id);if(!rt)return;show(rt.screen,id);
 if(jump){const anchor=rt.anchor?$('#'+rt.anchor):$('#'+rt.screen);if(anchor){anchor.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches||root.dataset.perf==='light'?'auto':'smooth'});if(rt.anchor)anchor.focus({preventScroll:true})}}
}
const nav=$('#modules');nav.replaceChildren();
for(const [i,[name,children]] of modules.entries()){
 const section=node('section',undefined,'nav-branch'),group=button(name,()=>{const b=group.getAttribute('aria-expanded')==='true';group.setAttribute('aria-expanded',String(!b));items.hidden=b;group.querySelector('i').textContent=b?'+':'−'},'branch-toggle');
 const items=node('div',undefined,'branch-children');items.id='branch-'+i;group.setAttribute('aria-controls',items.id);group.setAttribute('aria-expanded',String(i===0));group.prepend(node('i',i===0?'−':'+'));items.hidden=i!==0;
 for(const [id,title] of children){const b=button(undefined,()=>openRoute(id,true),'module');b.dataset.module=id;const copy=node('span',title);copy.append(node('small','Chọn vai trò trước'));b.append(node('b',id),copy);items.append(b)}
 section.append(group,items);nav.append(section);
}
$$('.tab').forEach(b=>b.onclick=()=>show(b.dataset.screen));
$$('[data-route-return]').forEach(b=>b.onclick=()=>openRoute('01',true));
$('#roleTeacher').onclick=()=>{$('#staffForm').hidden=false;$('#studentForm').hidden=true;$('#roleTeacher').classList.add('primary');$('#roleStudent').classList.remove('primary')};
$('#roleStudent').onclick=()=>{$('#staffForm').hidden=true;$('#studentForm').hidden=false;$('#roleTeacher').classList.remove('primary');$('#roleStudent').classList.add('primary')};
function resetSession(){
 generation++;$('#policyContent').replaceChildren();policyView=null;policyPreview=null;policyResult=null;policyTargets.clear();policyProfile='lan_only';policyDuration=5;policyDevice=null;policyCase=null;$('#learningContent').replaceChildren();learningView=null;learningPreview=null;learningRead=null;learningChosen=null;learningTargets.clear();learningHelp=null;learningClient=null;$('#settingsContent').replaceChildren();settingsData=null;settingsPreview=null;restoreView=null;settingsExam=null;$('#maintenanceContent').replaceChildren();maintenanceView=null;maintenanceDevice=null;maintenanceFilter='all';maintenanceScope='selected';maintenancePreview=null;maintenanceExport=null;$('#practiceContent').replaceChildren();$('#reportContent').replaceChildren();reportView=null;reportPacket=null;reportAccepted=null;reportExamId=null;reportExams=[];practiceLoaded=null;token=null;role=null;device=null;staff=null;mapSignature=null;stageSignature=null;examSignature=null;studentNoticeSignature=null;gameSignature=null;selected.clear();anchor=null;notice=null;scopeRevision++;teacherExamId=null;teacherGameId=null;teacherExamBusy=false;teacherGameBusy=false;
 paper=null;answers={};draftSeq=0;receipt=null;draftConflict=null;examBusy=false;gameBusy=false;examJoining=false;gameJoining=false;localSaved=false;net=false;clockKnown=false;clockEnd=0;submissionId=null;game=null;gameChoice=null;gameAnswerId=null;hbSeq=0;offline=false;studentNotices=[];
 $('#staffPassword').value='';$('#pairCode').value='';$('#examId').value='';$('#examCode').value='';$('#gameId').value='';$('#offlineBtn').textContent='Mô phỏng mất LAN';$('#draftConflict').hidden=true;$('#draftConflict').replaceChildren();setStatus('draftState','Chưa vào kiểm tra.');setStatus('gameAlert','Chưa vào trò chơi.');text('netBadge','Chưa ghép máy');$('#pairOutput').textContent='';$('#paper').hidden=true;$('#receipt').hidden=true;$('#gamePlay').hidden=true;$('#questions').replaceChildren();$('#gameChoices').replaceChildren();$('#map').replaceChildren();$('#detailBody').replaceChildren();$('#teacherExam').replaceChildren();$('#teacherGame').replaceChildren();$('#audit').replaceChildren();$('#studentNoticeBox')?.remove();text('hubCount','Chưa đăng nhập');text('authStatus','Đã rời vai trò. Đăng nhập lại để dùng Hub.');
 $('.avatar').textContent='—';$('.avatar').setAttribute('aria-label','Chọn vai trò');show('access');
}
$('.avatar').onclick=()=>{if(role)resetSession();else show('access')};
$('.avatar').textContent='—';$('.avatar').setAttribute('aria-label','Chọn vai trò');show('access');
(async()=>{
 try{const h=await api('/api/v1/health','GET',null,{publicCall:true});
  safe=h.ok&&h.bind_host==='127.0.0.1'&&h.dataset_kind==='synthetic'&&h.real_auth_enabled===true&&h.real_os_control_enabled===false&&h.adapter?.simulated===true&&h.tls?.tls_enabled===true&&!h.lan_opt_in_confirmed;
  text('authStatus',safe?'Đã xác minh Hub HTTPS TLS, mock, chỉ loopback. Chọn vai trò.':'Cổng an toàn không đạt; khóa kết nối.');
 }catch(e){text('authStatus','Không kết nối được cổng thử. Không có trạng thái giả.')}
 $$('#staffForm button,#studentForm button').forEach(b=>b.disabled=!safe);
})();
$('#staffForm').onsubmit=async e=>{
 e.preventDefault();const b=e.submitter;if(!safe||role)return;b.disabled=true;
 try{const r=await api('/api/v1/auth/login','POST',{username:$('#staffUser').value,password:$('#staffPassword').value},{publicCall:true});
  if(!['teacher','admin'].includes(r.role)||r.dataset_kind!=='synthetic')throw Error('Không đúng vai trò thử.');
  generation++;token=r.token;role='teacher';$('#staffPassword').value='';$('.avatar').textContent='GV';$('.avatar').setAttribute('aria-label','Thoát vai trò giáo viên');show('teacher');await refreshTeacher();
 }catch(e){setStatus('authStatus','Chưa đăng nhập · '+err(e),true)}finally{b.disabled=false}
};
$('#studentForm').onsubmit=async e=>{
 e.preventDefault();const b=e.submitter;if(!safe||role)return;b.disabled=true;
 try{const id=$('#deviceId').value.trim().toUpperCase(),r=await api('/api/v1/devices/register','POST',{device_id:id,enrollment_code:$('#pairCode').value.trim()},{publicCall:true});
  if(!r.token||r.device_id!==id)throw Error('Hub không xác nhận mã máy.');
  generation++;token=r.token;role='student';device=id;$('#pairCode').value='';$('.avatar').textContent=id;$('.avatar').setAttribute('aria-label','Thoát vai trò học sinh');show('student');await heartbeat();
 }catch(e){setStatus('authStatus','Chưa ghép máy · '+err(e),true)}finally{b.disabled=false}
};
function kind(d){if(d.revoked)return ['revoked','Thu hồi'];if(!d.registered)return ['offline','Chưa ghép'];if(d.status==='error')return['error','Lỗi'];if(d.status!=='online')return['offline','Mất LAN'];if(d.sync_status==='pending_ack')return['pending','Chờ ACK'];if(d.submitted_count>0)return['online','Đã nộp'];return['online','Đang nối']}
function eligible(d){return d?.registered&&d?.simulated&&d.status==='online'&&!d.revoked}
function selectedRows(){return staff?.devices.filter(d=>selected.has(d.device_id))||[]}
function targetIds(){return selectedRows().filter(eligible).map(d=>d.device_id)}
function scope(ids){scopeRevision++;notice=null;selected=new Set(ids);$('#pairOutput').textContent='';setStatus('ackState','Phạm vi mới · chưa gửi nhắc.');renderMap();renderDetail()}
function renderMap(){
 if(!staff)return;const sig=JSON.stringify(staff.devices.map(d=>[d.device_id,kind(d),selected.has(d.device_id)]));if(sig===mapSignature)return;mapSignature=sig;const m=$('#map'),focus=document.activeElement?.dataset?.device;
 m.replaceChildren();
 for(let i=0;i<5;i++){
  const col=node('div',undefined,'rowcol');col.append(node('div','DÃY '+(i+1),'rowlabel'));
  staff.devices.slice(i*8,i*8+8).forEach(d=>{const [k,l]=kind(d),b=button(undefined,()=>{anchor=d.device_id;scope([d.device_id]);$('#map [data-device="'+d.device_id+'"]')?.focus({preventScroll:true})},'device '+k+(selected.has(d.device_id)?' selected':''));b.dataset.device=d.device_id;b.setAttribute('aria-pressed',String(selected.has(d.device_id)));b.append(node('b',d.device_id),node('small',l));col.append(b)});
  m.append(col);if(i===0||i===2){const a=node('div',undefined,'aisle');a.setAttribute('aria-hidden','true');a.append(node('span','LỐI ĐI'));m.append(a)}
 }
 if(focus)m.querySelector('[data-device="'+focus+'"]')?.focus({preventScroll:true});
}
function kv(parent,k,v){const x=node('div',undefined,'kv');x.append(node('span',k),node('b',v));parent.append(x)}
function renderDetail(){
 const rows=selectedRows(),ok=targetIds(),d=rows[0],p=$('#detailBody');p.replaceChildren();
 text('scope',rows.length+' máy');text('examScope','Phạm vi hiện tại: '+ok.length+'/'+rows.length+' máy đủ điều kiện');text('gameScope','Phạm vi hiện tại: '+ok.length+'/'+rows.length+' máy đủ điều kiện');text('detailTitle',rows.length===1?d.device_id+' · Dãy '+Math.ceil(Number(d.device_id.slice(1))/8):'Phạm vi '+rows.length+' máy');
 kv(p,'Đủ điều kiện',ok.length+'/'+rows.length);
 kv(p,'Mất LAN / thu hồi / lỗi',String(rows.length-ok.length));
 if(d&&rows.length===1){kv(p,'Trạng thái',kind(d)[1]);kv(p,'Đồng bộ',({synced:'Đã đồng bộ',pending_ack:'Chờ ACK',stale:'Chưa cập nhật'})[d.sync_status]||d.sync_status||'—');kv(p,'Bài nộp',d.submitted_count||0);kv(p,'Thấy lần cuối',d.last_seen?new Date(d.last_seen).toLocaleString('vi-VN'):'—')}
 kv(p,'Adapter','MOCK · máy giả');
 const can=net&&staff?.session.active;
 $('#ackBtn').disabled=!can||!ok.length||Boolean(notice?.pending);
 $('#pairBtn').disabled=!can||rows.length!==1;
 $('#createExam').disabled=!can||!ok.length||teacherExamBusy;$('#createGame').disabled=!can||!ok.length||teacherGameBusy;
 $('#selectRow').disabled=!anchor;$('#selectAll').disabled=!staff;
}
function renderStages(){
 const t=$('#timeline'),sig=JSON.stringify([staff.session.stage,staff.session.active,net]);if(sig===stageSignature)return;stageSignature=sig;const focus=document.activeElement?.dataset?.stage;t.replaceChildren();let current=stages.findIndex(s=>s[0]===staff.session.stage);
 stages.forEach(([id,label,time],i)=>{const b=button(undefined,()=>changeStage(id),'stage '+(i<current?'done':i===current?'current':''));b.dataset.stage=id;b.disabled=!net||!staff.session.active||i<current||i===current;b.append(node('i','0'+(i+1)),node('b',label),node('small',time+(i===current?' · đang diễn ra':i<current?' · đã xong':'')));t.append(b)});if(focus)t.querySelector('[data-stage="'+focus+'"]')?.focus({preventScroll:true});
}
async function refreshTeacher(){
 if(role!=='teacher')return;
 const g=generation;
 try{
  const s=await api(R+'/state');
  if(g!==generation||role!=='teacher')return;
  if(s.dataset_kind!=='synthetic'||!s.adapter?.simulated||s.real_os_failsafe_verified)throw Error('Cổng an toàn thay đổi.');
  const sessionChanged=staff&&staff.session.session_id!==s.session.session_id;
  staff=s;
  if(sessionChanged||!s.session.active){notice=null;scopeRevision++}
  if(!selected.size&&staff.devices.length){anchor=staff.devices[0].device_id;selected.add(anchor)}
  const on=staff.devices.filter(eligible).length;
  text('hubCount','Hub '+on+'/'+staff.devices.length);text('kpiConnected',on+'/'+staff.devices.length);text('kpiReceipt',staff.devices.filter(d=>d.submitted_count>0).length);text('kpiSupport',staff.devices.length-on);
  renderMap();renderDetail();renderStages();
  const a=$('#audit');a.replaceChildren();(s.recent_audit||[]).slice(0,12).forEach(e=>a.append(node('p',(e.time||'').slice(11,19)+' · '+e.action+' · '+e.outcome+' · '+e.detail)));
  if(teacherExamId)await readTeacherExam();
  if(teacherGameId)await readTeacherGame();
  if(notice?.id)await readNotice();
 }catch(e){if(g!==generation)return;net=false;text('hubCount','Mất kết nối / xác thực');setStatus('ackState','Không xác minh được trạng thái mới · '+err(e),true);renderDetail();if(staff)renderStages()}
}
$('#selectAll').onclick=()=>{if(staff)scope(staff.devices.map(d=>d.device_id))};
$('#selectRow').onclick=()=>{if(anchor&&staff){let r=Math.floor((Number(anchor.slice(1))-1)/8);scope(staff.devices.slice(r*8,r*8+8).map(d=>d.device_id))}};
async function changeStage(id){
 if(id==='ket_thuc'&&!confirm('Kết thúc tiết mô phỏng? Hub sẽ chốt phiên và hoạt động đang chạy.'))return;
 try{await api(R+'/session/stage','POST',{stage:id});await refreshTeacher()}catch(e){setStatus('ackState',err(e),true)}
}
$('#ackBtn').onclick=async()=>{
 const ids=targetIds(),message=$('#noticeText').value.trim(),rev=scopeRevision,g=generation;
 if(!ids.length||!message||notice?.pending)return;
 notice={pending:true,rev,ids};renderDetail();setStatus('ackState','Đang gửi '+ids.length+' máy đủ điều kiện…');
 try{const r=await api(R+'/commands','POST',{action:'notice',target_scope:{mode:'single',device_ids:ids},params:{message}});
  if(g!==generation||rev!==scopeRevision)return;
  if(!r.ok||r.simulated!==true||r.real_os_control)throw Error('Hub không xác nhận lời nhắc mock.');
  notice={id:r.command_id,ids:r.targets,rev,created:Date.now()};await readNotice();
 }catch(e){if(g===generation&&rev===scopeRevision){notice=null;setStatus('ackState','Chưa xác nhận gửi · '+err(e),true)}}finally{renderDetail()}
};
async function readNotice(){
 const n=notice,g=generation;if(!n?.id)return;
 try{const r=await api('/m52/notices/'+encodeURIComponent(n.id));if(g!==generation||notice!==n||n.rev!==scopeRevision)return;
  const received=r.entries.filter(x=>x.acked).length,lost=r.entries.filter(x=>!x.acked&&x.status!=='online').length;
  setStatus('ackState','ACK Hub: '+received+'/'+r.entries.length+' · '+lost+' mất kết nối chưa ACK'+(received===r.entries.length?' · đủ biên nhận':Date.now()-n.created>8000?' · còn chờ, không tự ghi thành công':' · đang chờ'),received!==r.entries.length&&Date.now()-n.created>8000);
 }catch(e){if(g===generation&&notice===n)setStatus('ackState','Chưa xác minh ACK: '+err(e),true)}
}
$('#pairBtn').onclick=async()=>{
 const rows=selectedRows();if(rows.length!==1||!net)return;
 const id=rows[0].device_id,g=generation,rev=scopeRevision;
 try{const r=await api('/api/v1/auth/enrollment-code','POST',{device_id:id});if(g===generation&&scopeRevision===rev)text('pairOutput',id+' · '+r.enrollment_code+' · dùng một lần')}catch(e){text('pairOutput',err(e))}
};
$('#createExam').onclick=async()=>{
 if(!targetIds().length||teacherExamBusy)return;const b=$('#createExam'),g=generation;teacherExamBusy=true;b.disabled=true;
 const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
 try{const r=await api(R+'/exams','POST',{target_scope:{device_ids:targetIds()},exam_code:code});teacherExamId=r.exam_id;await readTeacherExam()}catch(e){if(g===generation)text('teacherExam',err(e))}finally{if(g===generation){teacherExamBusy=false;renderDetail()}}
};
async function readTeacherExam(){
 const id=teacherExamId,r=await api(R+'/exams/'+encodeURIComponent(id));if(id!==teacherExamId)return;const sig=JSON.stringify([r.exam_id,r.summary,r.attempts.map(a=>[a.device_id,a.receipt_id,a.review_status,a.auto_score])]);if(sig===examSignature)return;examSignature=sig;const el=$('#teacherExam');el.replaceChildren(node('p','Mã phiên: '+r.exam_id),node('p','Mã thi: '+r.exam_code),node('p',r.summary.joined_count+'/'+r.summary.target_count+' đã vào · '+r.summary.submitted_count+' nộp · '+r.summary.approved_count+' duyệt'),node('p','Chờ GV duyệt: '+r.attempts.filter(a=>a.review_status==='pending_teacher_review').length));
 const rows=r.attempts.filter(a=>a.receipt_id);rows.slice(0,40).forEach(a=>{kv(el,a.device_id,a.receipt_id+' · '+(a.review_status==='approved'?'Đã duyệt':a.review_status==='needs_followup'?'Cần hỗ trợ':'Chờ GV duyệt'));kv(el,'Điểm quy tắc',a.auto_score===null?'—':a.auto_score+'/'+a.max_score);if(a.review_status!=='approved'){const b=button('Duyệt điểm mẫu '+a.device_id,async()=>{b.disabled=true;try{await api(R+'/exams/'+encodeURIComponent(r.exam_id)+'/review/'+a.device_id,'POST',{review_status:'approved'});await readTeacherExam()}catch(e){el.append(node('p',err(e),'alert bad'))}finally{b.disabled=false}});el.append(b)}});
}
$('#createGame').onclick=async()=>{
 if(!targetIds().length||teacherGameBusy)return;const b=$('#createGame'),g=generation;teacherGameBusy=true;b.disabled=true;
 try{const r=await api(R+'/games','POST',{target_scope:{device_ids:targetIds()}});teacherGameId=r.game_id;await readTeacherGame()}catch(e){if(g===generation)text('teacherGame',err(e))}finally{if(g===generation){teacherGameBusy=false;renderDetail()}}
};
async function readTeacherGame(){
 const r=await api(R+'/games/'+encodeURIComponent(teacherGameId)),el=$('#teacherGame');el.replaceChildren(node('p','Mã phiên: '+r.game_id),node('p',r.joined_count+'/'+r.target_count+' máy đã vào · trạng thái '+r.status),node('p','Vòng '+Math.max(0,r.current_round_index+1)+'/'+r.total_rounds+' · '+(r.current_round?.phase||'Chưa mở')));
 (r.team_standings||[]).forEach(t=>kv(el,t.label||t.team_id,t.score+' điểm'+(t.is_tied?' · đồng hạng':'')));
 $('#startGame').disabled=!net||r.status!=='lobby';$('#nextGame').disabled=!net||r.status!=='running';$('#finishGame').disabled=!net||r.status==='finished';
}
for(const [id,action] of [['startGame','start'],['nextGame','next-round'],['finishGame','finish']])$('#'+id).onclick=async()=>{if(!teacherGameId)return;try{await api(R+'/games/'+encodeURIComponent(teacherGameId)+'/'+action,'POST',{});await readTeacherGame()}catch(e){setStatus('teacherGame',err(e),true)}};
for(const id of ['startGame','nextGame','finishGame'])$('#'+id).disabled=true;

// Student session: no token or credentials are persisted; only isolated synthetic draft keyed by exam and device.
async function heartbeat(){
 if(role!=='student')return;
 try{
  const r=await api(R+'/devices/'+device+'/heartbeat','POST',{heartbeat_seq:++hbSeq});
  if(!r.session_active){clockKnown=false;setStatus('draftState','Tiết đã kết thúc, nháp cục bộ giữ lại.');}
  text('netBadge',device+' · Hub đang nối');$('#netBadge').classList.remove('bad');text('hubCount','Máy '+device+' đã ghép');
  await readStudentNotices();
 }catch(e){text('netBadge',offline?'Mất LAN mô phỏng':'Không xác minh kết nối');$('#netBadge').classList.add('bad');text('hubCount','Chưa kết nối');if(!offline&&e.status===401)setStatus('draftState','Token đã bị thu hồi/hết hạn; ghép lại.',true)}
 renderExamState();
}
async function readStudentNotices(){
 const r=await api('/m52/student-notices');studentNotices=r.notices;const sig=JSON.stringify([studentNotices,offline]);if(sig===studentNoticeSignature)return;studentNoticeSignature=sig;
 let box=$('#studentNoticeBox');
 if(!box){box=node('div',undefined,'card');box.id='studentNoticeBox';$('#student .student-grid aside').prepend(box)}
 box.replaceChildren(node('h3','Lời nhắc từ GV'));
 if(!studentNotices.length)box.append(node('p','Chưa có lời nhắc.'));
 for(const n of studentNotices){const card=node('div',undefined,'kv');card.append(node('span',n.message));const b=button(n.acked?'Đã đọc':'Xác nhận đã đọc',async()=>{try{await api('/m52/student-notices/ack','POST',{command_id:n.command_id});await readStudentNotices()}catch(e){setStatus('draftState',err(e),true)}});b.disabled=n.acked||offline;card.append(b);box.append(card)}
}
function draftKey(){return paper?'tram-m52-synthetic:'+device+':'+paper.exam_id:null}
function persistDraft(){if(draftConflict)return;try{localStorage.setItem(draftKey(),JSON.stringify({answers,draftSeq,submissionId}));localSaved=true}catch{localSaved=false}}
function equalAnswers(a,b){return JSON.stringify(Object.entries(a).sort())===JSON.stringify(Object.entries(b).sort())}
function readLocalDraft(){
 const k=draftKey();if(!k)return null;
 try{const d=JSON.parse(localStorage.getItem(k)||'null'),allowed=new Map(paper.questions.map(q=>[q.id,q.options?.length||0]));
  if(!d||!Number.isInteger(d.draftSeq)||d.draftSeq<0||!d.answers||typeof d.answers!=='object'||Array.isArray(d.answers))return null;
  if(!Object.entries(d.answers).every(([id,v])=>allowed.has(id)&&Number.isInteger(v)&&v>=0&&v<allowed.get(id)))return null;
  return {answers:d.answers,draftSeq:d.draftSeq,submissionId:typeof d.submissionId==='string'?d.submissionId:null};
 }catch{return null}
}
function loadDraft(){
 draftConflict=null;const d=readLocalDraft();if(!d)return;
 if(d.draftSeq>draftSeq||equalAnswers(d.answers,answers)&&d.draftSeq===draftSeq){answers=d.answers;draftSeq=d.draftSeq;submissionId=d.submissionId;localSaved=true;return}
 if(!equalAnswers(d.answers,answers)||d.submissionId)draftConflict={local:d,hub:{answers:{...answers},draftSeq},pending:Boolean(d.submissionId)};
}
function renderConflict(){
 const p=$('#draftConflict');p.replaceChildren();p.hidden=!draftConflict;if(!draftConflict)return;
 const c=draftConflict;p.append(node('p','Nháp máy #'+c.local.draftSeq+' khác nháp Hub #'+c.hub.draftSeq+'. Hai bản vẫn được giữ; chưa nộp.'));
 if(c.rejoin){p.append(node('p','Vào lại đúng phiên để đọc bản nháp thực trên Hub trước khi chọn.'));return}
 if(c.pending){p.append(node('p','Máy có lần nộp chưa xác nhận. Vào lại đúng phiên để lấy biên nhận, hoặc nhờ GV đối chiếu. Không tự xóa mã gửi.'));return}
 for(const [label,takeLocal] of [['Giữ nháp máy',true],['Dùng nháp Hub',false]])p.append(button(label,()=>{
  if(!draftConflict||!confirm(label+'? Chỉ dùng cho phiên thử hiện tại.'))return;
  const d=takeLocal?c.local:c.hub;
  answers={...d.answers};draftSeq=takeLocal?Math.max(c.local.draftSeq,c.hub.draftSeq)+1:c.hub.draftSeq;submissionId=null;draftConflict=null;persistDraft();renderConflict();renderExamState();setStatus('draftState','Đã chọn '+(takeLocal?'nháp máy · cần đồng bộ':'nháp Hub')+'.');
 }));
}
function updateClock(c){clockKnown=Number.isFinite(c?.remaining_ms);clockEnd=clockKnown?performance.now()+Math.max(0,c.remaining_ms):0}
function clockLeft(){return clockKnown?Math.max(0,Math.ceil((clockEnd-performance.now())/1000)):null}
function renderExam(){
 $('#paper').hidden=!paper;if(!paper)return;
 text('examTitle',paper.title+' · '+paper.variant_code);const panel=$('#questions');panel.replaceChildren();
 paper.questions.forEach((q,i)=>{
  const item=node('section',undefined,'question-block');item.append(node('p',(i+1)+'. '+q.prompt));const choices=node('div',undefined,'choices');
  if(q.type!=='mcq_single'){item.append(node('p','Loại câu chưa hỗ trợ trong mẫu 3 câu; không tự chấm.','reason'))}
  else q.options.forEach((v,j)=>{const b=button(String.fromCharCode(65+j)+'. '+v,()=>{if(receipt||submissionId||draftConflict||clockLeft()===0||!clockKnown||examBusy)return;answers[q.id]=j;draftSeq++;persistDraft();renderExamState();setStatus('draftState',localSaved?'Đã giữ nháp cục bộ · #'+draftSeq:'Nháp trong phiên này, trình duyệt không lưu được.',!localSaved)},'choice');b.dataset.q=q.id;b.dataset.opt=j;choices.append(b)});
  item.append(choices);panel.append(item)
 });
 renderConflict();renderExamState();
}
function renderExamState(){
 if(role!=='student'||!paper)return;const sec=clockLeft(),lock=receipt||draftConflict||!clockKnown||sec===0;
 text('hubClock',sec===null?'—':String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'));
 $$('#questions .choice').forEach(b=>{b.disabled=Boolean(lock||examBusy||submissionId);const sel=answers[b.dataset.q]===Number(b.dataset.opt);b.classList.toggle('selected',sel);b.setAttribute('aria-pressed',String(sel))});
 $('#saveDraft').disabled=Boolean(lock||examBusy||offline||!net||submissionId||draftSeq<=0);
 $('#submitBtn').disabled=Boolean(lock||examBusy||offline||!net||Object.keys(answers).length!==paper.questions.length);
 $('#submitBtn').textContent=receipt?'Đã nộp · khóa sửa':lock?'Chưa thể nộp':submissionId?'Thử lại cùng bài':'Nộp bài';
 $('#receipt').hidden=!receipt;if(receipt){text('receiptId',receipt.receipt_id);text('receiptStatus',receipt.durable?'Hub đã ghi bền vững · chờ GV duyệt':'Hub trả về biên nhận chưa xác nhận bền vững')}
}
$('#joinExam').onsubmit=async e=>{
 e.preventDefault();if(role!=='student'||offline||examBusy||examJoining)return;const b=e.submitter,g=generation;examJoining=true;b.disabled=true;
 try{const id=$('#examId').value.trim();const r=await api(R+'/exams/'+encodeURIComponent(id)+'/join','POST',{exam_code:$('#examCode').value.trim()});
  paper=r;answers={...r.draft_answers};draftSeq=r.draft_seq;receipt=r.receipt||null;submissionId=receipt?.client_submission_id||null;draftConflict=null;if(!receipt)loadDraft();updateClock(r.clock);
  renderExam();setStatus('draftState',receipt?'Hub đã có biên nhận.':draftConflict?'Có hai bản nháp cần đối chiếu.':submissionId?'Có lần nộp chưa xác nhận · thử lại cùng mã.':'Đã vào bài · nháp Hub #'+r.draft_seq,Boolean(draftConflict));
 }catch(e){if(g===generation)setStatus('draftState',err(e),true)}finally{if(g===generation){examJoining=false;b.disabled=false}}
};
async function syncClock(){if(!paper||offline)return;try{const id=paper.exam_id,c=await api(R+'/exams/'+encodeURIComponent(id)+'/clock');if(paper?.exam_id!==id)return;updateClock(c);renderExamState()}catch(e){clockKnown=false;renderExamState();setStatus('draftState','Mất đồng hồ Hub · '+err(e),true)}}
$('#syncClock').onclick=syncClock;
$('#offlineBtn').onclick=async()=>{offline=!offline;net=false;$('#offlineBtn').textContent=offline?'Mô phỏng nối lại LAN':'Mô phỏng mất LAN';if(offline){text('netBadge','Mất LAN mô phỏng');setStatus('draftState','Giữ nháp cục bộ. Không cấp biên nhận.');renderExamState()}else{await heartbeat();await syncClock();setStatus('draftState',net?'Đã thử kết nối; kiểm tra và đồng bộ nháp trước khi nộp.':'Chưa xác minh nối lại; vẫn giữ nháp.',!net)}renderGame()};
$('#saveDraft').onclick=async()=>{
 if(!paper||offline||receipt||draftConflict||examBusy)return;examBusy=true;renderExamState();
 try{const r=await api(R+'/exams/'+encodeURIComponent(paper.exam_id)+'/autosave','POST',{answers,draft_seq:draftSeq,saved_locally_at:new Date().toISOString()});updateClock(r.clock);if(r.stale_draft_ignored){setStatus('draftState','Hub có nháp mới hơn; bản máy vẫn giữ. Vào lại phiên để đối chiếu.',true);draftConflict={local:readLocalDraft()||{answers:{...answers},draftSeq},hub:{answers:{},draftSeq:r.draft_seq},rejoin:true};renderConflict();}else setStatus('draftState','Hub xác nhận nháp #'+r.draft_seq+(r.deduplicated?' · gửi lặp':''));
 }catch(e){setStatus('draftState','Nháp chưa được Hub xác nhận; không xóa bản cục bộ · '+err(e),true);if(e.code==='EXAM_DRAFT_SEQ_CONFLICT'||e.status===409){draftConflict={local:readLocalDraft()||{answers:{...answers},draftSeq},hub:{answers:{},draftSeq},rejoin:true};renderConflict();}}finally{examBusy=false;renderExamState()}
};
$('#submitBtn').onclick=async()=>{
 if(!paper||offline||receipt||draftConflict||examBusy||Object.keys(answers).length!==paper.questions.length)return;
 examBusy=true;submissionId=submissionId||newId('m52-sub');persistDraft();renderExamState();
 try{
  const r=await api(R+'/exams/'+encodeURIComponent(paper.exam_id)+'/submit','POST',{answers,client_submission_id:submissionId,saved_locally_at:new Date().toISOString(),offline_retry_count:0});
  if(!r.receipt_id||r.durable!==true)throw Error('Chưa có biên nhận bền vững.');
  receipt=r;setStatus('draftState','Hub đã chốt bài; điểm chờ GV duyệt.');
 }catch(e){setStatus('draftState','Chưa xác nhận nộp. Giữ mã gửi để thử lại (không tạo trùng). '+err(e),true)}finally{examBusy=false;renderExamState()}
};

// Student game submits the current round identity. The teacher, not this screen, controls next round.
function renderGame(){
 $('#gamePlay').hidden=!game;if(!game)return;
 const r=game.current_round,index=game.current_round_index,total=game.total_rounds;
 const signature=JSON.stringify([game.game_id,game.status,index,r?.phase,r?.question,r?.already_answered,r?.clock?.remaining_ms===0,gameChoice,gameAnswerId,gameBusy,net,offline,game.player]);if(signature===gameSignature)return;gameSignature=signature;
 text('gameBadge','Vòng '+Math.max(0,index+1)+'/'+total+' · '+game.status);
 const pct=Math.round((game.status==='finished'?total:Math.max(0,index))/total*100);
 $('#gameProgress').setAttribute('aria-valuenow',pct);$('#gameProgress i').style.width=pct+'%';
 const sts=$('#gameStations');sts.replaceChildren();for(let i=0;i<total;i++)sts.append(node('div','Trạm '+(i+1)+(i<index||game.status==='finished'?' ✓':''),'station '+(i<index||game.status==='finished'?'done':i===index?'current':'')));
 text('gameQuestion',r?.question?.prompt||'Chờ GV mở vòng tiếp.');
 const p=$('#gameChoices'),focused=document.activeElement?.dataset?.gameOption;p.replaceChildren();(r?.question?.options||[]).forEach((v,j)=>{const b=button(String.fromCharCode(65+j)+'. '+v,()=>{if(gameAnswerId)return;gameChoice=j;renderGame()},'choice'+(gameChoice===j?' selected':''));b.dataset.gameOption=j;b.disabled=Boolean(r.already_answered||!net||offline||gameBusy||gameAnswerId||r.clock?.remaining_ms===0);b.setAttribute('aria-pressed',String(gameChoice===j));p.append(b)});if(focused!==undefined)p.querySelector('[data-game-option="'+focused+'"]')?.focus({preventScroll:true});
 $('#gameSend').disabled=Boolean(!r||r.already_answered||r.clock?.remaining_ms===0||gameChoice===null||gameBusy||offline||!net);$('#gameSend').textContent=r?.already_answered?'Đã gửi · khóa lượt':gameAnswerId?'Thử gửi lại cùng đáp án':'Gửi đáp án';
 const a=$('#teams');a.replaceChildren();if(game.player){kv(a,'Tổ',game.player.team_id||'—');kv(a,'Điểm Hub',game.player.score);kv(a,'Số đúng',game.player.correct_count)}
}
function applyGame(r){const old=game?.current_round,g=r.current_round;if(!old||!g||old.round_index!==g.round_index||old.phase!==g.phase){gameChoice=null;gameAnswerId=null}game=r;renderGame()}
$('#joinGame').onsubmit=async e=>{e.preventDefault();if(role!=='student'||offline||gameBusy||gameJoining)return;const g=generation;gameJoining=true;try{const x=await api(R+'/games/'+encodeURIComponent($('#gameId').value.trim())+'/join','POST',{});applyGame(x);setStatus('gameAlert','Đã vào phiên; chờ GV mở vòng hoặc chọn đáp án.')}catch(e){if(g===generation)setStatus('gameAlert',err(e),true)}finally{if(g===generation)gameJoining=false}};
$('#gameRefresh').onclick=async()=>{if(!game||offline)return;try{applyGame(await api(R+'/games/'+encodeURIComponent(game.game_id)+'/me'));setStatus('gameAlert','Đã cập nhật vòng từ Hub.')}catch(e){setStatus('gameAlert',err(e),true)}};
$('#gameSend').onclick=async()=>{
 const r=game?.current_round;if(!r||r.already_answered||gameChoice===null||gameBusy||offline)return;gameBusy=true;gameAnswerId=gameAnswerId||newId('m52-ga');renderGame();
 try{const res=await api(R+'/games/'+encodeURIComponent(game.game_id)+'/answer','POST',{answer:gameChoice,round_index:r.round_index,phase:r.phase,client_answer_id:gameAnswerId});
  setStatus('gameAlert','Hub đã nhận đáp án vòng '+(res.round_index+1)+'; điểm do Hub tính.');applyGame(await api(R+'/games/'+encodeURIComponent(game.game_id)+'/me'));
 }catch(e){setStatus('gameAlert','Chưa xác nhận kết quả · '+err(e),true)}finally{gameBusy=false;renderGame()}
};
setInterval(async()=>{
 if(inflight||!role)return;inflight=true;try{if(role==='teacher')await refreshTeacher();else if(!offline){await heartbeat();if(paper&&!receipt)await syncClock();if(game&&!gameBusy)try{applyGame(await api(R+'/games/'+encodeURIComponent(game.game_id)+'/me'))}catch{}}}finally{inflight=false}
},2200);
setInterval(()=>{renderExamState();if(role==='teacher')text('hubClockGv',staff?.session?.started_at?new Date(staff.session.started_at).toLocaleTimeString('vi-VN'):'—')},400);

// Preserve approved M5.1 three palettes/backgrounds/speeds and reduced-motion behavior.
const paletteBtn=$('#paletteBtn'),themePanel=$('#themePanel'),modeBtn=$('#modeBtn'),prefOptions={palette:['ubuntu','fluent','leaf'],bg:['grid','ruler','telecom'],mode:['light','dark','auto'],perf:['light','balanced','high']};
function savePrefs(){try{localStorage.setItem('tram-phong-tin-v2',JSON.stringify(Object.fromEntries(Object.keys(prefOptions).map(k=>[k,root.dataset[k]]))))}catch{}}
function syncPressed(){$$('[data-palette-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.paletteChoice===root.dataset.palette)));$$('[data-bg-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bgChoice===root.dataset.bg)));$$('[data-perf-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.perfChoice===root.dataset.perf)));text('modeText',root.dataset.mode==='auto'?'Tự động':root.dataset.mode==='dark'?'Tối':'Sáng')}
function applyMode(){root.dataset.theme=root.dataset.mode==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):root.dataset.mode;syncPressed()}
try{const p=JSON.parse(localStorage.getItem('tram-phong-tin-v2')||'{}');Object.keys(prefOptions).forEach(k=>{if(prefOptions[k].includes(p[k]))root.dataset[k]=p[k]})}catch{}
paletteBtn.onclick=e=>{e.stopPropagation();themePanel.hidden=!themePanel.hidden;paletteBtn.setAttribute('aria-expanded',String(!themePanel.hidden))};themePanel.onclick=e=>e.stopPropagation();document.addEventListener('click',()=>{themePanel.hidden=true;paletteBtn.setAttribute('aria-expanded','false')});
$$('[data-palette-choice]').forEach(b=>b.onclick=()=>{root.dataset.palette=b.dataset.paletteChoice;syncPressed();savePrefs()});
$$('[data-bg-choice]').forEach(b=>b.onclick=()=>{root.dataset.bg=b.dataset.bgChoice;syncPressed();savePrefs()});
$$('[data-perf-choice]').forEach(b=>b.onclick=()=>{root.dataset.perf=b.dataset.perfChoice;syncPressed();savePrefs()});
modeBtn.onclick=()=>{root.dataset.mode=root.dataset.mode==='light'?'dark':root.dataset.mode==='dark'?'auto':'light';applyMode();savePrefs()};
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyMode);applyMode();
const q=new URLSearchParams(location.search);Object.entries(prefOptions).forEach(([k,v])=>{const x=q.get(k==='mode'?'theme':k);if(v.includes(x))root.dataset[k]=x});applyMode();
const mapToggle=$('#mapToggle'),detailToggle=$('#detailToggle');function syncMap(){mapToggle.setAttribute('aria-pressed',String(document.body.classList.contains('map-compact')));text('mapToggle',document.body.classList.contains('map-compact')?'Bản đồ gọn · đang bật':'Bản đồ gọn')}
if(innerWidth>=1181)document.body.classList.add('map-compact');syncMap();
mapToggle.onclick=()=>{document.body.classList.toggle('map-compact');syncMap()};detailToggle.onclick=()=>{const cl=document.body.classList.toggle('detail-closed');detailToggle.setAttribute('aria-expanded',String(!cl));text('detailToggle',cl?'Mở chi tiết':'Thu chi tiết')};

// M5.3 · distinct sub-route. Only the fixed synthetic fixture is accepted.
let practiceLoaded=null,practiceBusy=false;
const P='/m53/practice', PC=()=>$('#practiceContent');
const PRACTICE_CHOICES=[['title','Tiêu đề',['Thư viện','Sân trường']],['order','Thứ tự sách',['An, Bình, Chi','Chi, Bình, An']],['name','Tên tệp',['thu-vien.txt','bai-tap.txt']]];
const WORD_CHOICES=[['title','Tiêu đề',['Góc đọc sách','Góc sân trường']],['style','Định dạng tiêu đề',['Căn giữa · đậm · 16','Căn trái · thường · 12']],['order','Thứ tự ba đoạn',['An, Bình, Chi','Chi, Bình, An']]];
function showWordSheet(box,title,style,order){
 box.replaceChildren();
 const cap=node('p','Xem trước hình thức mẫu (không phải ảnh Word thật)','reason');
 const page=node('div',undefined,'word-sheet'),heading=node('p',title||'Chưa chọn tiêu đề','word-heading');
 if(style==='Căn giữa · đậm · 16')heading.classList.add('word-centered');
 page.append(heading);for(const line of (order?order.split(', '):['Chưa chọn thứ tự']))page.append(node('p',line));
 box.append(cap,page);
}
const SCRATCH_CHOICES=[['repeat','Số lần lặp',['4','3']],['steps','Số bước mỗi lần',['20','10']],['angle','Quay phải (độ)',['90','45']]];
const SB3_MIME='application/zip';
function showScratchStage(box,r,d,a){
 box.replaceChildren();
 const cap=node('p','Sa bàn mô phỏng các khối mẫu · không phải Scratch VM','reason');
 const board=node('div',undefined,'scratch-stage');board.setAttribute('role','img');
 if(!r||!d||!a){board.setAttribute('aria-label','Chọn đủ ba khối để xem đường đi');board.append(node('p','Chọn đủ ba khối để xem đường đi'));box.append(cap,board);return}
 const repeat=Number(r),step=Number(d),angle=Number(a);if(![3,4].includes(repeat)||![10,20].includes(step)||![45,90].includes(angle))return;
 const end=-120+repeat*step;
 const start=node('span','Bắt đầu','scratch-start'),goal=node('span','Đích −40','scratch-goal'),track=node('div',undefined,'scratch-track');
 for(let i=0;i<=repeat;i++){const point=node('span',String(i),'scratch-point');point.style.left=((120+i*step)/480*100)+'%';track.append(point)}
 const robot=node('span','➤','scratch-robot');robot.style.left=((end+240)/480*100)+'%';robot.style.transform='translate(-50%, -50%) rotate('+angle+'deg)';board.setAttribute('aria-label','Robot đi '+repeat+' lần, mỗi lần '+step+' bước. x = '+end+', y = 0, hướng '+(90+angle)+'°');
 board.append(start,goal,track,robot);
 const output=node('div','x = '+end+' · y = 0 · hướng '+(90+angle)+'°','scratch-output');
 const trail=node('div',undefined,'scratch-trail');for(let i=0;i<=repeat;i++)trail.append(node('span',String(-120+i*step)));
 let frame=repeat+1;
 const updateFrame=()=>{const x=-120+Math.min(frame,repeat)*step,dir=frame>repeat?90+angle:90;robot.style.left=((x+240)/480*100)+'%';robot.style.transform='translate(-50%, -50%) rotate('+(dir-90)+'deg)';output.textContent='x = '+x+' · y = 0 · hướng '+dir+'°';board.setAttribute('aria-label','Trạng thái mô phỏng: '+output.textContent);next.disabled=frame===repeat+1;};
 const reset=button('Về đầu đường đi',()=>{frame=0;updateFrame()});
 const next=button('Bước tiếp theo',()=>{if(frame<repeat+1){frame++;updateFrame()}});next.disabled=true;
 const actions=node('div',undefined,'actions');actions.append(reset,next);
 const code=node('div',undefined,'scratch-blocks');for(const [label,cl] of [['Khi bấm cờ xanh','event'],['Đi tới x: −120, y: 0 · hướng 90°','motion'],['Lặp lại '+repeat+' lần','control'],['Di chuyển '+step+' bước','motion'],['Quay phải '+angle+'°','motion']])code.append(node('div',label,'scratch-block '+cl));
 box.append(cap,code,board,trail,output,actions);
}
const DOCX_MIME='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const base64=bytes=>btoa(String.fromCharCode(...bytes));
const bytes64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const checksum=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
const practicePath=(id,action)=>P+'/'+encodeURIComponent(id)+'/'+action;
const practiceStatus=(t,bad=false)=>setStatus('practiceStatus',t,bad);
function practiceStorageKey(id){return 'tram-practice-v1:'+device+':'+id}
function loadPD(id,choices=PRACTICE_CHOICES){
 const fallback={title:'',order:'',name:'',style:'',repeat:'',steps:'',angle:'',tries:0,frozen:false,received:false,receipt:null};
 try{const d=JSON.parse(localStorage.getItem(practiceStorageKey(id))||'null');if(!d||typeof d!=='object')return fallback;
  for(const [k,,opts] of choices)if(d[k]!==''&&!opts.includes(d[k]))return fallback;
  return {...fallback,...d,tries:Number.isInteger(d.tries)?Math.max(0,Math.min(20,d.tries)):0};
 }catch{return fallback}
}
function savePD(id,d){try{localStorage.setItem(practiceStorageKey(id),JSON.stringify(d));return true}catch{return false}}
function downloadText(name,content,type='text/plain;charset=utf-8'){
 const url=URL.createObjectURL(new Blob([content],{type})),a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
async function practiceOp(fn){
 if(practiceBusy)return;const g=generation;practiceBusy=true;
 try{await fn()}catch(e){if(g===generation)practiceStatus(err(e),true)}finally{if(g===generation)practiceBusy=false;else practiceBusy=false}
}
async function refreshPractice(){
 if(role===null||currentRoute!=='04')return;
 const g=generation;
 try{const data=await api(P);if(role==='teacher')data.exams=(await api(R+'/exams')).exams;if(g!==generation||currentRoute!=='04')return;
 practiceLoaded=data;renderPractice(data);practiceStatus(data.active?'Đã đọc trạng thái phiên từ Hub.':'Phiên đã đóng; không nhận bài mới.');
 }catch(e){if(g===generation){practiceStatus(err(e),true);if(offline&&role==='student'&&practiceLoaded)renderPractice(practiceLoaded)}}
}
function renderPractice(data){
 const box=PC();box.replaceChildren();
 const controls=node('div',undefined,'actions');controls.append(button('Làm mới trạng thái',()=>refreshPractice()));
 if(role==='student')controls.append(button(offline?'Mô phỏng nối LAN':'Mô phỏng mất LAN',async()=>{offline=!offline;net=false;$('#offlineBtn').textContent=offline?'Mô phỏng nối lại LAN':'Mô phỏng mất LAN';if(offline){practiceStatus('Mất LAN mô phỏng. Nháp giữ trên máy; không có biên nhận.');renderPractice(data)}else{await heartbeat();await refreshPractice()}}));
 box.append(controls);
 if(role==='teacher'){
  const launch=node('div',undefined,'practice-block');launch.append(node('h3','01 · Phát phiếu theo phòng thi'),node('p','Phạm vi: '+targetIds().join(', ')));
  const label=node('label','Phiên lý thuyết'),examSelect=node('select'),empty=node('option','Chọn phiên kiểm tra');empty.value='';examSelect.append(empty);
  for(const ex of (data.exams||[])){const opt=node('option',(ex.title||'Phiên kiểm tra')+' · '+ex.exam_id);opt.value=ex.exam_id;examSelect.append(opt)}
  examSelect.value=teacherExamId||'';label.append(examSelect);launch.append(label);
  const b=button('Phát phiếu Thư viện',()=>practiceOp(async()=>{await api(P,'POST',{exam_id:examSelect.value,device_ids:targetIds()});await refreshPractice()}),'btn primary');const wordButton=button('Phát phiếu Word mẫu',()=>practiceOp(async()=>{await api(P,'POST',{exam_id:examSelect.value,device_ids:targetIds(),kind:'word'});await refreshPractice()}),'btn primary');const scratchButton=button('Phát phiếu Scratch mẫu',()=>practiceOp(async()=>{await api(P,'POST',{exam_id:examSelect.value,device_ids:targetIds(),kind:'scratch'});await refreshPractice()}),'btn primary');const update=()=>{b.disabled=wordButton.disabled=scratchButton.disabled=!data.active||!examSelect.value||!targetIds().length};examSelect.onchange=update;update();launch.append(b,wordButton,scratchButton,node('p','Word/Scratch: giao thu DOCX/SB3 mẫu cố định; chưa tích hợp trình soạn hay Scratch VM.','reason'),button('Về bản đồ chọn máy',()=>openRoute('01',true)),button('Mở / duyệt lý thuyết',()=>openRoute('05',true)));box.append(launch);
  if(!data.assignments.length)box.append(node('p','Chưa có phiếu thực hành.'));
  for(const a of data.assignments){
   const card=node('div',undefined,'practice-block'),verified=a.deliveries.filter(d=>d.checksum_verified).length;
   card.append(node('h3','02 · '+a.filename),node('p',verified+'/'+a.targets.length+' xác minh phiếu · '+a.receipts.length+' tệp nhận · '+a.reviews.length+' điểm duyệt'),node('p','Phiên: '+a.exam_id,'reason'));
   const files=node('div'),load=button('Xem tệp đã xác minh',()=>practiceOp(async()=>{
    const v=await api(practicePath(a.package_id,'preview'));files.replaceChildren();
    if(!v.files.length)files.append(node('p','Chưa có tệp nộp.'));
    for(const f of v.files){
     const item=node('div',undefined,'practice-file');item.append(node('b',f.receipt.device_id+' · '+f.receipt.filename),node('p','SHA-256 đúng · '+f.receipt.size_bytes+' bytes · '+f.receipt.receipt_id,'reason'),node('pre',f.text));
     if(a.kind==='word'){
      const paper=node('div',undefined,'word-preview');showWordSheet(paper,...f.evidence);item.append(paper);
      item.append(node('p','Bằng chứng mẫu đã đối chiếu SHA-256. GV tự xác nhận điểm; chưa tự động chấm bài Word của HS.','reason'));
      item.append(button('Tải tệp DOCX đã xác minh',()=>downloadText(f.receipt.filename,bytes64(f.content_base64),DOCX_MIME)));
      item.append(node('p','Điểm gợi ý theo mẫu: '+f.suggested_points.join(' + ')+' / 7','reason'));
     }else if(a.kind==='scratch'){
      const stage=node('div',undefined,'scratch-preview');showScratchStage(stage,...f.evidence);item.append(stage);
      item.append(node('p','Đường đi tính theo khối mẫu đã đối chiếu SHA-256. GV duyệt điểm; chưa chạy Scratch VM thật.','reason'),button('Tải tệp SB3 đã xác minh',()=>downloadText(f.receipt.filename,bytes64(f.content_base64),SB3_MIME)),node('p','Điểm gợi ý theo mẫu: '+f.suggested_points.join(' + ')+' / 7','reason'));
     }else item.append(button('Tải tệp TXT',()=>downloadText(f.receipt.filename,f.text)));
     const existing=a.reviews.find(r=>r.practical_receipt===f.receipt.receipt_id);
     if(existing)item.append(node('strong','Đã duyệt: '+existing.theory+' + '+existing.practical+' = '+existing.total+'/10'));
     else{
      const inputs=[];(a.kind==='word'?[['Tiêu đề đúng',3],['Căn giữa, đậm, cỡ 16',2],['Ba đoạn đúng thứ tự',2]]:a.kind==='scratch'?[['Lặp đúng số lần',3],['Đúng số bước mỗi lần',2],['Quay đúng góc',2]]:[['Tiêu đề đúng',3],['Thứ tự đúng',2],['Tên tệp đúng',2]]).forEach(([label,max])=>{const l=node('label',label+' / '+max),input=node('input');input.type='number';input.min='0';input.max=String(max);input.step='1';input.value='0';l.append(input);inputs.push(input);item.append(l)});
      item.append(button('Xác nhận điểm thực hành',()=>practiceOp(async()=>{if(inputs.some(n=>!n.value||!n.checkValidity()))throw Error('Điểm không hợp lệ.');const result=await api(practicePath(a.package_id,'review'),'POST',{receipt_id:f.receipt.receipt_id,points:inputs.map(n=>Number(n.value))});await refreshPractice();practiceStatus('Đã duyệt tổng '+result.total+'/10 cho '+result.device_id+'.')}),'btn primary'));
     }files.append(item)
    }
   }));
   card.append(button('Đối chiếu lý thuyết',()=>{teacherExamId=a.exam_id;examSignature=null;openRoute('05',true);readTeacherExam().catch(e=>setStatus('teacherExam',err(e),true))}),load,files,button('Xuất điểm đã duyệt (CSV)',()=>practiceOp(async()=>{const out=await api(practicePath(a.package_id,'export'));if(!out.rows.length)throw Error('Chưa có điểm được duyệt.');downloadText('ket-qua-mau.csv',out.csv,'text/csv;charset=utf-8');practiceStatus('Đã xuất '+out.rows.length+' dòng được duyệt.')})));box.append(card);
  }
 }else if(role==='student'){
  if(!data.assignments.length)box.append(node('p','Chưa có phiếu GV giao cho máy em.'));
  for(const a of data.assignments){
   const card=node('div',undefined,'practice-block'),word=a.kind==='word',scratch=a.kind==='scratch',binary=word||scratch,choices=word?WORD_CHOICES:scratch?SCRATCH_CHOICES:PRACTICE_CHOICES,d=loadPD(a.package_id,choices);
   if(!offline){if(a.own_receipt?.durable){d.receipt={id:a.own_receipt.receipt_id,checksum:a.own_receipt.checksum_sha256,bytes:a.own_receipt.size_bytes};d.frozen=true;d.received=true;savePD(a.package_id,d)}else d.receipt=null;}
   card.append(node('h3',word?'01 · Phiếu Word mẫu':scratch?'01 · Phiếu Scratch mẫu':'01 · Phiếu Thư viện'),node('p','Phiên: '+a.exam_id,'reason'));
   const receive=button('Nhận và kiểm tra phiếu',()=>practiceOp(async()=>{
    const r=await api(practicePath(a.package_id,'download'));const bytes=bytes64(r.content_base64),hash=await checksum(bytes);
    if(hash!==r.checksum_sha256)throw Error('Tệp phiếu sai SHA-256.');
    const ack=await api(practicePath(a.package_id,'ack'),'POST',{checksum_sha256:hash});
    if(!ack.checksum_verified)throw Error('Hub chưa xác nhận nhận phiếu.');
    if(binary){const variants=await api(practicePath(a.package_id,'variants'));if(!Array.isArray(variants.variants)||variants.variants.length!==8)throw Error('Chưa có đủ tệp mẫu.');for(const v of variants.variants)if(await checksum(bytes64(v.content_base64))!==v.checksum_sha256)throw Error('Tệp mẫu sai SHA-256.');d.variants=variants.variants;d.prompt=r.instruction.join('\n');d.promptBytes=r.content_base64;}
    else d.prompt=new TextDecoder().decode(bytes);
    d.received=true;savePD(a.package_id,d);renderPractice(data);practiceStatus('Đã nhận phiếu, SHA-256 đúng.');
   }),'btn primary');receive.disabled=offline||!data.active;card.append(receive);
   if(d.received){
    card.append(node('pre',d.prompt||'Phiếu đã nhận. Tải lại để xem.'));if(binary&&d.promptBytes)card.append(button(word?'Tải phiếu DOCX':'Tải phiếu SB3',()=>downloadText(word?'phieu-word.docx':'phieu-scratch.sb3',bytes64(d.promptBytes),word?DOCX_MIME:SB3_MIME)));
    card.append(node('h3',word?'02 · Chọn nội dung và định dạng mẫu':scratch?'02 · Điều chỉnh ba khối mẫu':'02 · Tạo bài thực hành'));
    if(word)card.append(node('p','Em chọn 3 thuộc tính của tệp mẫu. Đây là mô phỏng thao tác Word, chưa phải trình soạn văn bản.','reason'));
    if(scratch)card.append(node('p','Em chọn giá trị của ba khối. Sa bàn mô phỏng từ quy tắc cố định; chưa phải Scratch editor.','reason'));
    const paper=binary?node('div',undefined,word?'word-preview':'scratch-preview'):null;
    const draw=()=>{if(paper){if(word)showWordSheet(paper,d.title,d.style,d.order);else showScratchStage(paper,d.repeat,d.steps,d.angle)}};
    for(const [k,label,opts] of choices){const l=node('label',label),select=node('select');const placeholder=node('option','Chọn phương án');placeholder.value='';select.append(placeholder);for(const v of opts){const opt=node('option',v);opt.value=v;select.append(opt)}select.value=d[k];select.disabled=d.frozen||!!d.receipt;select.onchange=()=>{d[k]=select.value;draw();const ok=savePD(a.package_id,d);practiceStatus(ok?'Đã lưu nháp trên máy.':'Chỉ giữ tạm trong màn hình; không lưu được nháp.',!ok)};l.append(select);card.append(l)}
    if(paper){draw();card.append(paper)}
    const submit=button(d.receipt?'Đã nhận biên nhận':d.frozen?'Gửi lại nguyên bài đã lưu':'Nộp tệp thực hành',()=>practiceOp(async()=>{
     if(choices.some(([k,,opts])=>!opts.includes(d[k])))throw Error('Em chọn đủ ba mục trước khi nộp.');
     const variant=binary?d.variants?.find(v=>choices.every(([k])=>v[k]===d[k])):null;
     if(binary&&!variant)throw Error('Em nhận lại phiếu để tải tệp mẫu.');
     const q=binary?bytes64(variant.content_base64):new TextEncoder().encode('Tiêu đề: '+d.title+'\nThứ tự: '+d.order+'\nTên tệp: '+d.name+'\n');
     if(binary&&await checksum(q)!==variant.checksum_sha256)throw Error('Tệp mẫu sai SHA-256; tải lại.');
     if(!d.frozen){d.frozen=true;d.tries=0}else d.tries=Math.min(20,d.tries+1);
     if(!savePD(a.package_id,d))throw Error('Không lưu được bản nộp; chưa gửi.');
     if(offline){renderPractice(data);throw Error('Mất LAN: đã lưu bản nộp, chưa có biên nhận.')}
     try{const r=await api(practicePath(a.package_id,'submit'),'POST',{content_base64:base64(q),checksum_sha256:await checksum(q),offline_retry_count:d.tries});
      if(!r.durable||!r.receipt_id||r.checksum_sha256!==await checksum(q))throw Error('Hub chưa trả biên nhận hợp lệ.');
      d.receipt={id:r.receipt_id,checksum:r.checksum_sha256,bytes:r.size_bytes};savePD(a.package_id,d);a.own_receipt=r;renderPractice(data);practiceStatus('Hub đã lưu tệp và cấp biên nhận.');
     }catch(e){renderPractice(data);throw e}
    }),'btn primary');submit.disabled=!!d.receipt||!data.active;card.append(submit);
    if(d.receipt)card.append(node('div',(offline?'Biên nhận lưu cục bộ từ lần trước':'Biên nhận đã xác nhận từ Hub')+' · '+d.receipt.id+' · '+d.receipt.bytes+' bytes','receipt'));
    else if(d.frozen)card.append(node('p','Bản nộp đã đóng băng để thử lại cùng bytes; chưa có biên nhận.','reason'));
   }
   box.append(card)
  }
 }
}

// M5.4 · reporting is a teacher-only branch, a local Web destination mock.
const B='/m54/',RC=()=>$('#reportContent');
let reportView=null,reportPacket=null,reportAccepted=null,reportBusy=false,reportExams=[],reportExamId=null;
function reportStatus(v,bad=false){setStatus('reportStatus',v,bad)}
async function reportOp(fn){if(reportBusy)return;const g=generation;reportBusy=true;try{await fn()}catch(e){if(g===generation)reportStatus(err(e),true)}finally{reportBusy=false}}
async function refreshReport(){
 if(role!=='teacher'||currentRoute!=='09')return;
 const g=generation;
 try{const e=await api(R+'/exams');reportExams=e.exams||[];
  if(reportExamId&&!reportExams.some(x=>x.exam_id===reportExamId))reportExamId=null;
  const data=await api(B+'report','POST',{exam_id:reportExamId}),web=await api(B+'web-preview');
  if(g!==generation||currentRoute!=='09')return;
  reportView=data;reportAccepted=web.accepted_packet;reportPacket=null;renderReport();reportStatus('Đã đối chiếu số liệu từ Hub. Chưa gửi Web.');
 }catch(e){if(g===generation)reportStatus(err(e),true)}
}
function statTiles(parent,items){const g=node('div',undefined,'report-stats');for(const [name,value] of items){const div=node('div',undefined,'report-stat');div.append(node('strong',value===null?'Chưa có':String(value)),node('span',name));g.append(div)}parent.append(g)}
function renderReport(){
 const box=RC();box.replaceChildren();if(!reportView)return;
 const {local:v,outbound:o}=reportView,controls=node('div',undefined,'report-block');
 controls.append(node('h3','01 · Phạm vi bản tin'),node('p','Số liệu phòng thử nghiệm, từ Hub hiện tại.'));
 const l=node('label','Bài kiểm tra cần đối chiếu'),select=node('select');const option=node('option','Chỉ tình trạng phòng');option.value='';select.append(option);
 for(const ex of reportExams.filter(x=>x.session_id===v.session_id)){const opt=node('option',ex.title+' · '+ex.exam_id);opt.value=ex.exam_id;select.append(opt)}select.value=reportExamId||'';l.append(select);controls.append(l,button('Xem lại báo cáo',()=>{reportExamId=select.value||null;refreshReport()},'btn primary'));box.append(controls);
 const room=node('div',undefined,'report-block');room.append(node('h3','02 · Sức khỏe phòng Tin'),node('p','Thời điểm đối chiếu: chặng '+v.stage+' · '+(v.session_active?'đang mở':'đã đóng')));
 const c=v.connectivity;statTiles(room,[['Tổng máy',c.total],['Đang nối',c.online],['Mất LAN',c.offline],['Lỗi',c.error],['Thu hồi',c.revoked],['Chưa ghép',c.unregistered],['Chưa rõ',c.unknown]]);const op=v.operations;statTiles(room,[['Sự cố mở',op.open_incidents],['Máy có sự cố',op.devices_with_incidents],['Nguy cơ chưa lưu',op.unsaved_risk],['Phiên thi mở',op.active_exams],['Trò chơi mở',op.active_games]]);box.append(room);
 const exam=node('div',undefined,'report-block');exam.append(node('h3','03 · Kiểm tra và thực hành'));
 if(!v.assessment)exam.append(node('p','Chọn một phiên kiểm tra để xem tiến độ.'));
 else{const a=v.assessment;statTiles(exam,[['Máy trong phiên thi',a.target_count],['Nộp lý thuyết',a.theory_submitted],['Lý thuyết đã duyệt',a.theory_approved],['Chờ duyệt lý thuyết',a.theory_pending],['Chưa nộp lý thuyết',a.theory_missing],['Phiếu thực hành đã phát',a.practice_issued],['Phiếu xác minh',a.practice_verified],['Tệp thực hành đã nhận',a.practice_submitted],['Tổng điểm đã duyệt',a.combined_approved],['Còn chưa đủ điểm',a.combined_pending],['Hồ sơ không toàn vẹn',a.invalid_records],['Điểm TB nội bộ /10',a.mean_score_local],['Điểm 0 thật',a.zero_score_count_local]]);exam.append(node('p','Điểm 0 là điểm đã chấm; chưa nộp hoặc chưa duyệt không biến thành điểm 0. Điểm không xuất lên gói tổng hợp.','reason'))}
 box.append(exam);
 if(v.exam_id){const flow=node('div',undefined,'report-block class-flow');flow.id='classFlow';flow.append(node('div','KỊCH BẢN 35 PHÚT','eyebrow'),node('h3','Đối chiếu cả lớp'),node('p','Từ nhận đề đến duyệt điểm, chỉ đếm biên nhận có thật trong trạm thử.'),button('Mở sổ theo dõi 35 phút',()=>loadClassFlow(v.exam_id,flow),'btn primary'));box.append(flow)}
 const bridge=node('div',undefined,'report-block');bridge.append(node('h3','04 · Gói tổng hợp cho Web'),node('p','Chỉ bản thử dữ liệu tổng hợp. Không chuyển Internet, Google Apps Script, tài khoản hay tệp học sinh.'));
 const details=node('details');details.append(node('summary','Xem nội dung JSON trước khi xuất'),node('pre',JSON.stringify(o,null,2)));bridge.append(details);
 const confirmLabel=node('label',undefined,'report-confirm'),check=node('input');check.type='checkbox';confirmLabel.append(check,node('span','Tôi xác nhận xuất đúng bản xem trước tổng hợp.'));bridge.append(confirmLabel);
 const exportBtn=button('Tạo gói JSON',()=>reportOp(async()=>{
  if(!check.checked)throw Error('Cần xác nhận bản xem trước.');
  const response=await api(B+'export','POST',{exam_id:v.exam_id,preview_sha256:reportView.preview_sha256,confirm:true});reportPacket=response.packet;renderReport();reportStatus('Đã tạo gói '+reportPacket.seq+' trong trạm thử; chưa chuyển Web.');
 }),'btn primary');
 exportBtn.disabled=true;check.onchange=()=>exportBtn.disabled=!check.checked||Boolean(v.assessment?.invalid_records);bridge.append(exportBtn);
 if(v.assessment?.invalid_records)bridge.append(node('p','Bị chặn xuất do hồ sơ không toàn vẹn.','alert bad'));
 if(reportPacket){const b=node('div',undefined,'report-transfer');b.append(node('strong','Gói phiên bản '+reportPacket.seq),node('p','SHA-256: '+reportPacket.checksum_sha256,'reason'),button('Tải gói JSON',()=>downloadText('bao-cao-tong-hop-mau-'+reportPacket.seq+'.json',JSON.stringify(reportPacket,null,2),'application/json')));
  const acceptLabel=node('label',undefined,'report-confirm'),acceptCheck=node('input');acceptCheck.type='checkbox';acceptLabel.append(acceptCheck,node('span','Tôi xác nhận nạp gói vào Web mô phỏng cục bộ.'));b.append(acceptLabel);
  const acceptBtn=button('Nạp vào Web mẫu',()=>reportOp(async()=>{
    if(!acceptCheck.checked)throw Error('Cần xác nhận nạp mẫu.');
    const response=await api(B+'web-preview','POST',{packet:reportPacket,confirm:true});reportAccepted=response.accepted_packet;renderReport();reportStatus('Web mẫu đã nhận gói '+reportAccepted.seq+'. Không kết nối Google.');
  }),'btn primary');acceptBtn.disabled=true;acceptCheck.onchange=()=>acceptBtn.disabled=!acceptCheck.checked;b.append(acceptBtn);bridge.append(b)
 }
 box.append(bridge);const web=node('div',undefined,'report-block web-panel');web.append(node('h3','05 · Web quản trị mẫu'),node('p','Chỉ là đối chiếu dữ liệu nhận được ở đích cục bộ; chưa phải Google Apps Script.','reason'));
 if(reportAccepted){const p=reportAccepted.payload;web.append(node('span','Đã nhận phiên bản '+reportAccepted.seq,'badge'),node('p','Phòng thử nghiệm · '+p.school_year));statTiles(web,[['Máy trong phòng',p.connectivity.total],['Đang nối',p.connectivity.online],['Sự cố mở',p.operations.open_incidents],['Tổng điểm đã duyệt',p.assessment?.combined_approved??null]])}
 else web.append(node('p','Chưa có bản tổng hợp được nạp.'));
 box.append(web);
}

// M5.5: one room, explicit fixed synthetic ticket and ordered lifecycle. Never OS controls.
const MA='/m55/maintenance',MC=()=>$('#maintenanceContent');
let maintenanceView=null,maintenanceDevice=null,maintenanceFilter='all',maintenanceScope='selected',maintenancePreview=null,maintenanceExport=null,maintenanceBusy=false;
const maintenanceStatus=(v,bad=false)=>setStatus('maintenanceStatus',v,bad);
const connectNames={online:'Đang nối',offline:'Mất LAN',error:'Lỗi phản hồi',revoked:'Thu hồi',unregistered:'Chưa ghép'};
const incidentNames={cho:'Chờ',dang:'Đang xử lý',xong:'Đã xử lý'};
async function maintenanceOp(fn){if(maintenanceBusy||role!=='teacher')return;const g=generation;maintenanceBusy=true;try{await fn(g)}catch(e){if(g===generation)maintenanceStatus(err(e),true)}finally{maintenanceBusy=false}}
async function refreshMaintenance(){
 if(role!=='teacher'||currentRoute!=='08')return;const g=generation;
 try{const v=await api(MA);if(g!==generation||currentRoute!=='08')return;maintenanceView=v;maintenancePreview=null;maintenanceExport=null;
  if(!maintenanceDevice||!v.devices.some(d=>d.device_id===maintenanceDevice))maintenanceDevice=targetIds()[0]||v.devices[0]?.device_id;
  renderMaintenance();maintenanceStatus('Đã đọc hồ sơ từ Hub thử. Không có lệnh điều khiển máy.');
 }catch(e){if(g===generation)maintenanceStatus(err(e),true)}
}
function confirmedAction(parent,label,buttonLabel,handler,disabled=false){
 const line=node('label',undefined,'maintenance-confirm'),check=node('input');check.type='checkbox';line.append(check,node('span',label));
 const b=button(buttonLabel,()=>{if(check.checked)handler()},'btn primary');b.disabled=true;check.disabled=disabled;check.onchange=()=>b.disabled=disabled||!check.checked;parent.append(line,b);return b;
}
function renderMaintenance(){
 const box=MC();box.replaceChildren();if(!maintenanceView)return;const v=maintenanceView,c=v.counts;
 const top=node('div',undefined,'maintenance-block');top.append(node('h3','01 · Toàn cảnh phòng Tin'),node('p','Kết nối và phiếu sự cố là hai lớp dữ liệu độc lập.'));
 statTiles(top,[['Máy thử',c.total],['Phiếu chờ',c.waiting],['Đang xử lý',c.working],['Đã xử lý',c.closed],['Máy có phiếu mở',c.with_incidents]]);
 top.append(button('Làm mới hồ sơ',()=>refreshMaintenance()));box.append(top);
 const grid=node('div',undefined,'maintenance-grid'),pick=node('div',undefined,'maintenance-block'),profile=node('div',undefined,'maintenance-block');
 pick.append(node('h3','02 · Chọn máy'));const seats=node('div',undefined,'maintenance-seats');
 for(const d of v.devices){
  const b=button(undefined,()=>{maintenanceDevice=d.device_id;maintenancePreview=null;maintenanceExport=null;renderMaintenance();MC().querySelector('[data-mid="'+d.device_id+'"]')?.focus({preventScroll:true})},'maintenance-seat');
  b.dataset.mid=d.device_id;b.setAttribute('aria-pressed',String(d.device_id===maintenanceDevice));b.setAttribute('aria-label',d.device_id+' · '+(connectNames[d.status]||'Chưa rõ')+' · '+d.open_incidents+' phiếu mở');b.append(node('b',d.device_id),node('span',connectNames[d.status]||'Chưa rõ'),node('small',d.open_incidents?d.open_incidents+' phiếu mở':'0 phiếu mở'));
  b.classList.toggle('has-ticket',d.open_incidents>0);seats.append(b);
 }pick.append(seats);grid.append(pick);
 const d=v.devices.find(d=>d.device_id===maintenanceDevice);profile.append(node('h3','03 · Hồ sơ '+maintenanceDevice));
 if(d){kv(profile,'Kết nối',connectNames[d.status]||'Chưa rõ');kv(profile,'Phiếu đang mở',d.open_incidents);kv(profile,'Phiên bản client mẫu',d.software_version||'—');kv(profile,'Hàng đợi chưa đồng bộ',d.offline_queue_depth);kv(profile,'Nguy cơ chưa lưu',d.has_unsaved_work_risk?'Cần lưu ý trong tiết':'Chưa ghi nhận');
  profile.append(node('p','Mất mạng không tự động biến thành phiếu hỏng. Phiếu do GV ghi nhận và xác nhận.','reason'));
  const label=node('label','Tình huống mẫu'),select=node('select'),empty=node('option','Chọn tình huống');empty.value='';select.append(empty);
  for(const p of v.presets){const o=node('option',p.type+' · '+p.level);o.value=p.id;select.append(o)}
  label.append(select);profile.append(label);
  const message=node('p','Chỉ ghi nhận phiếu mẫu, không chẩn đoán hoặc sửa máy.','reason');profile.append(message);
  const createBtn=confirmedAction(profile,'Xác nhận đây là ghi nhận tình huống thử cho '+d.device_id+'.','Lập phiếu sự cố',()=>maintenanceOp(async g=>{
   if(!select.value)throw Error('Chọn tình huống trước khi lập phiếu.');
   const r=await api(MA+'/create','POST',{device_id:d.device_id,preset_id:select.value,confirm:true});
   if(g!==generation)return;await refreshMaintenance();maintenanceStatus(r.deduplicated?'Phiếu đang mở đã tồn tại, không tạo trùng.':'Đã lưu phiếu mới cho '+d.device_id+'.');
  }),!d.eligible);
  select.onchange=()=>{message.textContent=v.presets.find(p=>p.id===select.value)?.description||'Chọn tình huống để xem mô tả.';profile.querySelector('input[type=checkbox]').checked=false;createBtn.disabled=true};
  if(!d.eligible)profile.append(node('p','Máy đã thu hồi hoặc chưa ghép, không lập phiếu mới ở bản thử.','alert bad'));
 }grid.append(profile);box.append(grid);
 const list=node('div',undefined,'maintenance-block');list.append(node('h3','04 · Phiếu và nhật ký xử lý'));
 const filters=node('div',undefined,'maintenance-filters'),scope=node('select'),filter=node('select');
 for(const [value,label] of [['selected','Máy đang chọn'],['all','Cả phòng']]){const o=node('option',label);o.value=value;scope.append(o)}scope.value=maintenanceScope;scope.setAttribute('aria-label','Phạm vi phiếu');scope.onchange=()=>{maintenanceScope=scope.value;renderMaintenance()};
 for(const [value,label] of [['all','Tất cả trạng thái'],['cho','Chờ'],['dang','Đang xử lý'],['xong','Đã xử lý']]){const o=node('option',label);o.value=value;filter.append(o)}filter.value=maintenanceFilter;filter.setAttribute('aria-label','Lọc trạng thái phiếu');filter.onchange=()=>{maintenanceFilter=filter.value;renderMaintenance()};filters.append(scope,filter);list.append(filters);
 const rows=v.incidents.filter(i=>(maintenanceScope==='all'||i.device_id===maintenanceDevice)&&(maintenanceFilter==='all'||i.status===maintenanceFilter));
 if(!rows.length)list.append(node('p','Không có phiếu trong phạm vi đã chọn.'));
 for(const i of rows){
  const item=node('div',undefined,'maintenance-ticket');item.dataset.incident=i.incident_id;
  const head=node('div',undefined,'maintenance-ticket-head');head.append(node('strong',i.device_id+' · '+i.type),node('span',incidentNames[i.status]||'Chưa rõ','badge'));item.append(head,node('p',i.description),node('p','Mức độ: '+i.level,'reason'));
  const details=node('details');details.append(node('summary','Nhật ký '+i.history.length+' mốc'));const steps=node('ol',undefined,'maintenance-history');for(const h of i.history){const step=node('li');step.append(node('b',incidentNames[h.to_status]||h.to_status),node('span',new Date(h.at).toLocaleString('vi-VN')),node('p',h.note));steps.append(step)}details.append(steps);item.append(details);
  const next=i.status==='cho'?'dang':i.status==='dang'?'xong':null;
  if(next)confirmedAction(item,next==='dang'?'Xác nhận tiếp nhận phiếu mẫu.':'Xác nhận đã hoàn thành tình huống thử; không phải sửa máy thật.',next==='dang'?'Bắt đầu xử lý':'Đóng phiếu',()=>maintenanceOp(async g=>{
   await api(MA+'/advance','POST',{incident_id:i.incident_id,revision:i.revision,status:next,confirm:true});
   if(g!==generation)return;await refreshMaintenance();maintenanceStatus(next==='dang'?'Đã ghi nhận tiếp nhận phiếu.':'Đã đóng phiếu mẫu và giữ lịch sử.');
  }));
  list.append(item);
 }
 box.append(list);
 const transfer=node('div',undefined,'maintenance-block');transfer.append(node('h3','05 · Liên thông 001 (chỉ đọc)'),node('p',v.contract.schema_valid?'Đã kiểm cấu trúc nguồn 001; chỉ tải gói mẫu, không cập nhật 001.':'Chưa xác minh nguồn 001, khóa xuất.','reason'));
 const previewBtn=button('Xem trước gói sự cố',()=>maintenanceOp(async g=>{const p=await api(MA+'/export-preview');if(g!==generation)return;maintenancePreview=p;maintenanceExport=null;renderMaintenance();maintenanceStatus('Đã xem trước gói synthetic. Chưa xuất.')}));previewBtn.disabled=!v.contract.schema_valid;transfer.append(previewBtn);
 if(maintenancePreview){const p=maintenancePreview;transfer.append(node('p',p.count+' phiếu · '+p.open+' phiếu mở'),node('p','Mã đối chiếu: '+p.preview_sha256,'reason'));const dt=node('details');dt.append(node('summary','Xem dữ liệu mẫu'),node('pre',JSON.stringify(p.rows,null,2)));transfer.append(dt);
  confirmedAction(transfer,'Xác nhận chỉ tạo tệp tổng hợp synthetic; không nhập vào 001.','Tạo gói JSON 001',()=>maintenanceOp(async g=>{const out=await api(MA+'/export','POST',{preview_sha256:p.preview_sha256,confirm:true});if(g!==generation)return;maintenanceExport=out.envelope;renderMaintenance();maintenanceStatus('Đã tạo gói mẫu; không ghi vào 001.')}))}
 if(maintenanceExport)transfer.append(button('Tải JSON mẫu',()=>downloadText('su-co-001-mau.json',JSON.stringify(maintenanceExport,null,2),'application/json')));
 box.append(transfer);
}

// M5.6. Archive only aggregate records into an isolated shadow workspace.
const BS='/m56/';
let settingsData=null,settingsPreview=null,restoreView=null,settingsExam=null,settingsExams=[],settingsBusy=false;
const ss=(s,b=false)=>setStatus('settingsStatus',s,b);
async function settingsOp(fn){if(settingsBusy||role!=='teacher')return;const g=generation;settingsBusy=true;try{await fn(g)}catch(e){if(g===generation)ss(err(e),true)}finally{settingsBusy=false}}
async function refreshSettings(){if(role!=='teacher'||currentRoute!=='10')return;const g=generation;try{
 const v=await api(BS+'settings'),ex=await api(R+'/exams');
 if(g!==generation||currentRoute!=='10')return;
 settingsData=v;settingsExams=ex.exams||[];settingsPreview=null;restoreView=null;if(settingsExam&&!settingsExams.some(e=>e.exam_id===settingsExam))settingsExam=null;renderSettings();ss('Đã đọc quyền từ Hub; không đổi cấu hình hay lớp đang học.');
 }catch(e){if(g===generation)ss(err(e),true)}}
function archiveStats(parent,p){
 if(!p){parent.append(node('p','Chưa có dữ liệu trong kho thử.'));return}
 const a=p.assessment;
 statTiles(parent,[['Phiếu sự cố',p.incidents.length],['Phiếu mở',p.operations.open_incidents],['Điểm đã duyệt',a?.combined_approved??null],['Điểm 0 thật',a?.zero_score_count_local??null],['Điểm TB /10',a?.mean_score_local??null],['Chưa nộp LT',a?.theory_missing??null]]);
 const d=node('details');d.append(node('summary','Xem dữ liệu tổng hợp'),node('pre',JSON.stringify(p,null,2)));parent.append(d);
}
function renderSettings(){
 const box=$('#settingsContent');box.replaceChildren();if(!settingsData)return;
 const v=settingsData,cap=node('div',undefined,'report-block');
 cap.append(node('h3','01 · Vai trò & phạm vi'),node('p',v.room_id+' · '+v.capacity+' máy thử · '+(v.role==='teacher'?'Giáo viên':'Quản trị')));
 const rights=node('ul',undefined,'settings-rights');for(const [k,label] of Object.entries({view_room:'Xem phòng',archive_aggregate:'Tạo bản sao tổng hợp',restore_shadow:'Thử phục hồi kho riêng',change_roles:'Đổi quyền / tài khoản',restore_live:'Khôi phục vào lớp đang học',device_control:'Điều khiển máy'})){const li=node('li');li.append(node('b',v.permissions[k]?'Được phép':'Không mở'),node('span',label));rights.append(li)}cap.append(rights);box.append(cap);
 const take=node('div',undefined,'report-block');take.append(node('h3','02 · Chuẩn bị bản sao'),node('p','Không chứa bài làm, tệp học sinh, tài khoản hay mật khẩu.'));
 const label=node('label','Phạm vi dữ liệu'),sel=node('select'),first=node('option','Chỉ hoạt động phòng');first.value='';sel.append(first);
 for(const e of settingsExams){const opt=node('option',e.title+' · '+e.exam_id);opt.value=e.exam_id;sel.append(opt)}sel.value=settingsExam||'';label.append(sel);take.append(label);
 sel.onchange=()=>{settingsExam=sel.value||null;settingsPreview=null;restoreView=null;renderSettings()};
 take.append(button('Xem trước bản sao',()=>settingsOp(async g=>{const p=await api(BS+'archive-preview','POST',{exam_id:settingsExam});if(g!==generation)return;settingsPreview=p;renderSettings();ss('Đã xem trước, chưa tạo bản sao.')}),'btn'));
 if(settingsPreview){const p=settingsPreview;archiveStats(take,p.payload);take.append(node('p','SHA đối chiếu: '+p.preview_sha256,'reason'));
 confirmedAction(take,'Xác nhận đúng dữ liệu tổng hợp đã xem trước.','Tạo bản sao mẫu',()=>settingsOp(async g=>{const r=await api(BS+'archive','POST',{exam_id:settingsExam,preview_sha256:p.preview_sha256,confirm:true});if(g!==generation)return;settingsData.packet=r.packet;settingsPreview=null;restoreView=null;renderSettings();ss('Đã lưu bản sao '+r.packet.seq+' vào kho thử.')}))}
 box.append(take);
 const recover=node('div',undefined,'report-block');recover.append(node('h3','03 · Khôi phục vào kho thử'),node('p','Chỉ khôi phục bản sao gần nhất do trạm thử này tạo; tuyệt đối không ghi đè Hub, bài thi hoặc dữ liệu gốc.'));
 if(v.packet){const p=v.packet;recover.append(node('span','Bản sao '+p.seq,'badge'),node('p','SHA-256: '+p.checksum_sha256,'reason'),button('Tải bản sao JSON',()=>downloadText('ban-sao-tong-hop-mau-'+p.seq+'.json',JSON.stringify(p,null,2),'application/json')),button('Xem trước khôi phục',()=>settingsOp(async g=>{const r=await api(BS+'restore-preview','POST',{packet:p});if(g!==generation)return;restoreView=r;renderSettings();ss('Đã đối chiếu bản sao; kho thử chưa thay đổi.')})));
 if(restoreView){const r=restoreView;const diff=node('div',undefined,'settings-diff');for(const [title,payload] of [['Trước',r.before],['Sau (dự kiến)',r.after]]){const c=node('div',undefined,'report-block');c.append(node('h4',title));archiveStats(c,payload);diff.append(c)}recover.append(diff);
 confirmedAction(recover,'Xác nhận chỉ phục hồi vào kho thử tách biệt.','Khôi phục kho thử',()=>settingsOp(async g=>{const out=await api(BS+'restore','POST',{packet:p,preview_sha256:r.preview_sha256,confirm:true});if(g!==generation)return;settingsData.shadow=out.shadow;restoreView=null;renderSettings();ss('Đã khôi phục kho thử. Dữ liệu Hub gốc giữ nguyên.')}))}
 }else recover.append(node('p','Chưa có bản sao.'));
 box.append(recover);
 const shadow=node('div',undefined,'report-block web-panel');shadow.append(node('h3','04 · Kho thử độc lập'));if(v.shadow){shadow.append(node('span','Đã phục hồi phiên bản '+v.shadow.seq,'badge'));archiveStats(shadow,v.shadow.payload)}else shadow.append(node('p','Chưa khôi phục bản sao nào.'));box.append(shadow)
}

// M5.7: no screen sharing or control; explicit learner action only.
const L='/m57/';
let learningView=null,learningPreview=null,learningRead=null,learningChosen=null,learningTargets=new Set(),learningHelp=null,learningClient=null,learningBusy=false,learningVersion=0;
const ls=(s,b=false)=>setStatus('learningStatus',s,b);
async function learningOp(fn){if(learningBusy||!role)return;const g=generation;learningBusy=true;try{await fn(g)}catch(e){if(g===generation)ls(err(e),true)}finally{learningBusy=false}}
async function refreshLearning(){
 if(!role||currentRoute!=='03')return;const g=generation;
 try{const v=await api(L+'learning');if(g!==generation||currentRoute!=='03')return;
  if(learningView?.session_id!==v.session_id){learningPreview=null;learningRead=null;learningClient=null;learningHelp=null;learningChosen=null;learningTargets=new Set(role==='teacher'?targetIds():[])}
  learningView=v;if(role==='teacher'){learningTargets=new Set([...learningTargets].filter(id=>v.devices.some(d=>d.eligible&&d.device_id===id)));if(!learningChosen)learningChosen=v.cards[0]?.id}
  learningPreview=null;learningVersion++;renderLearning();ls(v.active?'Đã đọc trạm trợ giúp.':'Tiết đã kết thúc; chỉ xem lịch sử.');
 }catch(e){if(g===generation)ls(err(e),true)}
}
const helpNames={waiting:'Chờ GV',working:'Đang hỗ trợ',resolved:'Đã hỗ trợ'};
function showHelpHistory(parent,t){
 const line=node('div',undefined,'learning-ticket');line.append(node('strong',t.device_id+' · '+(learningView.categories.find(c=>c.id===t.category_id)?.label||'Yêu cầu')),node('span',helpNames[t.status],'badge'));
 const details=node('details');details.append(node('summary','Nhật ký '+t.history.length+' bước'));const ol=node('ol');for(const h of t.history)ol.append(node('li',helpNames[h.status]+' · '+new Date(h.at).toLocaleTimeString('vi-VN')));details.append(ol);line.append(details);parent.append(line);return line
}
function renderLearning(){
 const box=$('#learningContent');box.replaceChildren();if(!learningView)return;const v=learningView;
 const toolbar=node('div',undefined,'report-block');toolbar.append(node('p',v.active?'Tiết đang mở · học liệu và hỗ trợ tự nguyện.':'Tiết đã đóng.'),button('Làm mới trạm',refreshLearning));box.append(toolbar);
 if(role==='teacher'){
  const chooser=node('div',undefined,'report-block');chooser.append(node('h3','01 · Chọn thẻ hướng dẫn'));
  const cards=node('div',undefined,'learning-cards');
  for(const c of v.cards){const b=button(undefined,()=>{learningChosen=c.id;learningPreview=null;learningVersion++;renderLearning()},'learning-card');b.dataset.card=c.id;b.setAttribute('aria-pressed',String(c.id===learningChosen));b.append(node('span',c.subject,'badge'),node('strong',c.title),node('small',c.steps[0]));cards.append(b)}chooser.append(cards);
  const c=v.cards.find(x=>x.id===learningChosen);if(c){const p=node('ol');for(const s of c.steps)p.append(node('li',s));chooser.append(p,node('p',c.question,'reason'))}
  const targets=node('div',undefined,'learning-targets');chooser.append(node('h3','02 · Chọn máy nhận'),node('p',learningTargets.size+' máy thử được chọn','badge'));
  for(const d of v.devices){const b=button(d.device_id,()=>{if(learningTargets.has(d.device_id))learningTargets.delete(d.device_id);else learningTargets.add(d.device_id);learningPreview=null;learningVersion++;renderLearning()},'btn');b.disabled=!d.eligible||!v.active;b.dataset.target=d.device_id;b.setAttribute('aria-pressed',String(learningTargets.has(d.device_id)));targets.append(b)}
  chooser.append(targets,button('Chọn tất cả máy đủ điều kiện',()=>{learningTargets=new Set(v.devices.filter(x=>x.eligible).map(x=>x.device_id));learningPreview=null;learningVersion++;renderLearning()}),button('Bỏ chọn',()=>{learningTargets.clear();learningPreview=null;learningVersion++;renderLearning()}));
  const previewBtn=button('Xem trước gửi học liệu',()=>learningOp(async g=>{const ver=learningVersion,p=await api(L+'publish-preview','POST',{card_id:learningChosen,device_ids:[...learningTargets]});if(g!==generation||ver!==learningVersion)return;learningPreview=p;renderLearning();ls('Đã xem trước; chưa gửi học liệu.')}));previewBtn.disabled=!v.active||!learningTargets.size||!c;chooser.append(previewBtn);
  if(learningPreview){const p=learningPreview;chooser.append(node('p','Phạm vi xác nhận: '+p.device_ids.join(', '),'reason'));
   confirmedAction(chooser,'Xác nhận gửi thẻ học liệu đã chọn cho đúng máy trên.','Gửi học liệu',()=>learningOp(async g=>{const r=await api(L+'publish','POST',{card_id:p.card_id,device_ids:p.device_ids,preview_sha256:p.preview_sha256,confirm:true});if(g!==generation)return;await refreshLearning();ls(r.deduplicated?'Phiếu đã tồn tại, không gửi trùng.':'Hub đã giao học liệu; chờ HS xác nhận.')}))}
  box.append(chooser);
  const received=node('div',undefined,'report-block');received.append(node('h3','03 · Biên nhận học liệu'));
  if(!v.presentations.length)received.append(node('p','Chưa có học liệu gửi.'));
  for(const p of v.presentations){const d=node('details',undefined,'learning-ticket');d.append(node('summary',p.title+' · '+p.receipts.filter(x=>x.acked).length+'/'+p.targets.length+' xác nhận'));const g=node('div',undefined,'learning-targets');for(const a of p.receipts)g.append(node('span',a.device_id+' · '+(a.acked?'HS xác nhận':a.verified?'Máy đã nhận · chờ HS':'Chờ nhận'),'badge'));d.append(g);received.append(d)}box.append(received);
  const h=node('div',undefined,'report-block');h.append(node('h3','04 · Hàng đợi hỗ trợ'),node('p','Yêu cầu do học sinh chủ động gửi, không suy đoán từ màn hình.'));
  if(!v.tickets.length)h.append(node('p','Chưa có yêu cầu.'));
  for(const t of v.tickets){const line=showHelpHistory(h,t);const next=t.status==='waiting'?'working':t.status==='working'?'resolved':null;
   if(next&&v.active)confirmedAction(line,next==='working'?'Xác nhận GV đã tiếp nhận yêu cầu.':'Xác nhận đã hỗ trợ học sinh.',next==='working'?'Tiếp nhận':'Hoàn tất hỗ trợ',()=>learningOp(async g=>{await api(L+'help/advance','POST',{id:t.id,revision:t.revision,status:next,confirm:true});if(g!==generation)return;await refreshLearning();ls('Đã cập nhật yêu cầu hỗ trợ.')}))}
  box.append(h)
 }else{
  const materials=node('div',undefined,'report-block');materials.append(node('h3','01 · Hướng dẫn của em'));
  if(!v.presentations.length)materials.append(node('p','Chưa có học liệu được gửi cho em.'));
  for(const p of v.presentations){const line=node('div',undefined,'learning-ticket');line.append(node('strong',p.title),node('span',p.acked?'Đã xác nhận':'Chưa xác nhận','badge'));
   if(v.active){line.append(button('Mở học liệu',()=>learningOp(async g=>{const r=await api(L+'card/'+p.package_id+'/read');if(g!==generation)return;const raw=bytes64(r.content_base64);if(await checksum(raw)!==r.checksum_sha256||r.checksum_sha256!==p.checksum_sha256)throw Error('Học liệu sai mã kiểm tra.');learningRead={package_id:p.package_id,data:r.card,sha:r.checksum_sha256,text:new TextDecoder().decode(raw)};renderLearning();ls('Đã kiểm đúng bytes học liệu.')})))}
   if(learningRead?.package_id===p.package_id){const r=learningRead;line.append(node('pre',r.text));if(!p.acked&&v.active)confirmedAction(line,'Em đã mở và đọc hướng dẫn.','Xác nhận đã nhận',()=>learningOp(async g=>{const result=await api(L+'card/'+p.package_id+'/ack','POST',{checksum_sha256:r.sha,confirm:true});if(g!==generation)return;if(!result.checksum_verified||!result.explicit_ack)throw Error('Hub chưa xác nhận.');await refreshLearning();ls('Hub đã ghi nhận em nhận học liệu.')}))}
   materials.append(line)}box.append(materials);
  const h=node('div',undefined,'report-block');h.append(node('h3','02 · Em cần thầy hỗ trợ'));
  const active=v.tickets.find(t=>t.status!=='resolved');
  if(!active&&v.active){
   const sel=node('select');sel.setAttribute('aria-label','Chọn nhu cầu trợ giúp');const first=node('option','Chọn nhu cầu');first.value='';sel.append(first);for(const c of v.categories){const o=node('option',c.label);o.value=c.id;sel.append(o)}sel.value=learningHelp||'';h.append(sel);
   const b=confirmedAction(h,'Em muốn gửi yêu cầu này cho giáo viên.','Gửi yêu cầu hỗ trợ',()=>learningOp(async g=>{if(!learningClient)learningClient=newId('help');await api(L+'help','POST',{category_id:learningHelp,client_id:learningClient,confirm:true});if(g!==generation)return;learningClient=null;learningHelp=null;await refreshLearning();ls('Yêu cầu đã được Hub lưu.')}),!learningHelp);
   sel.onchange=()=>{learningHelp=sel.value||null;learningClient=null;renderLearning()}
  }
  else if(active)h.append(node('p','Em có một yêu cầu đang được theo dõi. Bấm Làm mới trạm để xem phản hồi.','reason'));
  for(const t of v.tickets)showHelpHistory(h,t);box.append(h)
 }
}

// M5.8 category demonstrator: no URL, no real Internet/OS action.
const W='/m58/';
let policyView=null,policyPreview=null,policyResult=null,policyTargets=new Set(),policyProfile='lan_only',policyDuration=5,policyDevice=null,policyCase=null,policyBusy=false,policyVersion=0;
const ps=(s,b=false)=>setStatus('policyStatus',s,b);
const policyNames={lan_only:'LAN thuần',allowlist_only:'Học liệu đã chọn',guided_web:'Tìm hiểu có hướng dẫn'},policyReasons={model_active:'Đang dùng mô hình mẫu',no_model:'Chưa có mô hình',expired:'Mô hình đã hết hạn',session_closed:'Tiết đã kết thúc',outside_scope:'Máy không thuộc phạm vi mô hình'};
async function policyOp(fn){if(policyBusy||!role)return;const g=generation;policyBusy=true;try{await fn(g)}catch(e){if(g===generation)ps(err(e),true)}finally{policyBusy=false}}
async function refreshPolicy(){if(!role||currentRoute!=='07')return;const g=generation;try{
 const v=await api(W+'policy');if(g!==generation||currentRoute!=='07')return;
 if(policyView?.session_id!==v.session_id){policyTargets=new Set(role==='teacher'?targetIds():[]);policyProfile='lan_only';policyDuration=5;policyDevice=null;policyCase=null}
 policyView=v;policyPreview=null;policyResult=null;policyVersion++;
 if(role==='teacher'){policyTargets=new Set([...policyTargets].filter(id=>v.devices.some(d=>d.eligible&&d.device_id===id)));if(!v.devices.some(d=>d.eligible&&d.device_id===policyDevice))policyDevice=v.devices.find(d=>d.eligible)?.device_id||null}
 renderPolicy();ps('Đã đọc mô hình tại Hub thử. Không truy cập Internet.');
 }catch(e){if(g===generation)ps(err(e),true)}}
function renderPolicy(){
 const box=$('#policyContent');box.replaceChildren();if(!policyView)return;const v=policyView,model=v.model;
 const state=node('div',undefined,'report-block');state.append(node('h3','01 · Trạng thái mô hình'),node('span',policyNames[model.profile]||model.profile,'badge'),node('p',policyReasons[model.reason]),node('p','LAN và hoạt động offline luôn độc lập. Không đo tình trạng Internet thực tế.','reason'));
 if(model.record){state.append(node('p','Mô hình '+model.record.seq+' · thời điểm hết hạn: '+new Date(model.record.expires_at_ms).toLocaleTimeString('vi-VN')));if(role==='teacher')state.append(node('p',model.record.device_ids.length+' máy thử trong phạm vi.'))}
 state.append(button('Làm mới mô hình',refreshPolicy));box.append(state);
 if(role==='teacher'){
  const draft=node('div',undefined,'report-block');draft.append(node('h3','02 · Soạn tình huống mẫu'),node('p','Chỉ GV lựa chọn phạm vi và thời hạn của mô hình.'));
  const cards=node('div',undefined,'learning-cards');
  for(const p of v.presets){const b=button(undefined,()=>{policyProfile=p.id;policyPreview=null;policyVersion++;renderPolicy()},'learning-card');b.dataset.profile=p.id;b.setAttribute('aria-pressed',String(p.id===policyProfile));b.append(node('strong',p.label),node('small',p.description));cards.append(b)}draft.append(cards);
  const line=node('label','Thời lượng mô hình'),sel=node('select');sel.setAttribute('aria-label','Thời lượng mô hình');for(const d of v.durations){const o=node('option',d+' phút');o.value=String(d);sel.append(o)}sel.value=String(policyDuration);sel.onchange=()=>{policyDuration=Number(sel.value);policyPreview=null;policyVersion++;renderPolicy()};line.append(sel);draft.append(line,node('p',policyTargets.size+' máy thử được chọn','badge'));
  const grid=node('div',undefined,'learning-targets');for(const d of v.devices){const b=button(d.device_id,()=>{if(policyTargets.has(d.device_id))policyTargets.delete(d.device_id);else policyTargets.add(d.device_id);policyPreview=null;policyVersion++;renderPolicy()});b.dataset.policyTarget=d.device_id;b.disabled=!d.eligible||!v.active;b.setAttribute('aria-pressed',String(policyTargets.has(d.device_id)));grid.append(b)}draft.append(grid);
  draft.append(button('Chọn máy đủ điều kiện',()=>{policyTargets=new Set(v.devices.filter(x=>x.eligible).map(x=>x.device_id));policyPreview=null;policyVersion++;renderPolicy()}),button('Bỏ chọn',()=>{policyTargets.clear();policyPreview=null;policyVersion++;renderPolicy()}));
  const bp=button('Xem trước mô hình',()=>policyOp(async g=>{const version=policyVersion,r=await api(W+'preview','POST',{profile:policyProfile,device_ids:[...policyTargets],duration_min:policyDuration});if(g!==generation||version!==policyVersion)return;policyPreview=r;renderPolicy();ps('Đã xem trước, chưa lưu mô hình.')}));bp.disabled=!v.active||!policyTargets.size;draft.append(bp);
  if(policyPreview){const p=policyPreview;draft.append(node('p',policyNames[p.profile]+' · '+p.duration_min+' phút · '+p.device_ids.join(', '),'reason'));
   const examples=node('div',undefined,'policy-verdicts');for(const r of p.examples){const c=v.cases.find(x=>x.id===r.case_id);const a=node('div',undefined,'learning-ticket');a.append(node('strong',c.label),node('span',r.allowed?'Mô hình cho phép':'Mô hình không cho phép','badge'),node('small',r.reason));examples.append(a)}draft.append(examples);
   confirmedAction(draft,'Xác nhận chỉ lưu quy tắc giả lập cho nhóm máy thử; không đổi mạng.','Lưu mô hình thử',()=>policyOp(async g=>{const r=await api(W+'confirm','POST',{profile:p.profile,device_ids:p.device_ids,duration_min:p.duration_min,preview_sha256:p.preview_sha256,confirm:true});if(g!==generation)return;await refreshPolicy();ps(r.deduplicated?'Đã có mô hình này; không gia hạn.':'Đã lưu mô hình thử; không thay đổi Internet thật.')}))}
  box.append(draft)
 }
 const exercise=node('div',undefined,'report-block');exercise.append(node('h3',role==='teacher'?'03 · Kiểm một tình huống':'02 · Em thử tình huống'),node('p','Kết quả là dự đoán của mô hình, không mở hoặc chặn trang thật.'));
 if(role==='teacher'){const e=node('label','Máy giả cần đối chiếu'),d=node('select');d.setAttribute('aria-label','Máy giả đối chiếu');for(const x of v.devices.filter(x=>x.eligible)){const o=node('option',x.device_id);o.value=x.device_id;d.append(o)}d.value=policyDevice||'';d.onchange=()=>{policyDevice=d.value;policyResult=null;renderPolicy()};e.append(d);exercise.append(e)}
 const cases=node('div',undefined,'learning-cards');for(const c of v.cases){const b=button(undefined,()=>{policyCase=c.id;policyResult=null;renderPolicy()},'learning-card');b.dataset.case=c.id;b.setAttribute('aria-pressed',String(c.id===policyCase));b.append(node('span',c.type,'badge'),node('strong',c.label));cases.append(b)}exercise.append(cases);
 const run=button('Kiểm tình huống mẫu',()=>policyOp(async g=>{const c=policyCase,id=policyDevice,q=role==='teacher'?{case_id:c,device_id:id}:{case_id:c},r=await api(W+'evaluate','POST',q);if(g!==generation||policyCase!==c||role==='teacher'&&policyDevice!==id)return;policyResult=r;renderPolicy();ps('Đã tính kết quả mẫu; không gửi yêu cầu Internet.')}),'btn primary');run.disabled=!policyCase||role==='teacher'&&!policyDevice;exercise.append(run);
 if(policyResult){const r=policyResult,a=node('div',undefined,'learning-ticket policy-result');a.append(node('strong',r.allowed?'Mô hình cho phép':'Mô hình không cho phép'),node('p',policyNames[r.profile]+' · '+r.reason),node('p',policyReasons[r.reason_code]+' · Chỉ mô phỏng, LAN độc lập.','reason'));exercise.append(a)}box.append(exercise);
 if(role==='teacher'){const history=node('div',undefined,'report-block');history.append(node('h3','04 · Nhật ký mô hình'),node('p','Chính sách lõi M4 chỉ đọc: '+(policyNames[v.core.profile]||v.core.profile)+'. Không bị thay đổi bởi mô hình.','reason'));for(const r of v.history.slice().reverse())history.append(node('p','#'+r.seq+' · '+policyNames[r.profile]+' · '+r.device_ids.length+' máy · '+r.duration_min+' phút'));if(!v.history.length)history.append(node('p','Chưa có mô hình đã lưu.'));box.append(history)}
}
// M6.3. Teacher-only class reconciliation under the reporting branch.
const classTheoryNames={outside:'Ngoài phiên',not_joined:'Chưa vào thi',draft:'Có bản nháp',submitted:'Đã nộp · chờ duyệt',approved:'Đã duyệt',followup:'Cần xem lại'};
const classPracticeNames={outside:'Ngoài phiên',unissued:'Chưa phát phiếu',awaiting_ack:'Chờ nhận phiếu',transport_only:'Máy đã nhận · HS chưa xác nhận',acknowledged:'HS đã xác nhận',submitted:'Có tệp · chờ chấm',approved:'Đã duyệt',invalid:'Không toàn vẹn'};
const classConnectionNames={online:'Đang nối',offline:'Mất LAN',error:'Lỗi',revoked:'Thu hồi',unregistered:'Chưa ghép'};
async function loadClassFlow(examId,box){
 const g=generation,active=()=>g===generation&&currentRoute==='09'&&role==='teacher'&&box.isConnected;
 if(!active())return;box.replaceChildren(node('p','Đang đối chiếu biên nhận…'));
 try{const v=await api('/m63/class','POST',{exam_id:examId});if(!active())return;renderClassFlow(v,box,active)}
 catch(e){if(active())box.replaceChildren(node('p',err(e),'alert bad'),button('Thử đối chiếu lại',()=>loadClassFlow(examId,box)))}
}
function renderClassFlow(v,box,active){
 box.replaceChildren(node('div','KỊCH BẢN 35 PHÚT','eyebrow'),node('h3','Sổ theo dõi cả lớp'),node('p','Mốc phút là kế hoạch dạy học, không phải đồng hồ đang chạy. Thời gian thi thật của Hub được quản lý ở nhánh Kiểm tra.','reason'));
 const phases=node('ol',undefined,'class-phases');
 for(const p of v.phase_plan){const li=node('li');li.append(node('strong',p.minutes+' phút'),node('b',p.label),node('span',p.goal));if(p.minutes==='Sau tiết')li.firstChild.textContent=p.minutes;phases.append(li)}
 box.append(phases,node('span',v.session_active?'Tiết đang mở':'Đã kết thúc tiết','badge'),node('span',v.exam_status==='closed'?'Phiên thi đã đóng':'Phiên thi chưa đóng','badge'));
 const c=v.counts;
 statTiles(box,[['Máy trong phiên',c.target],['Ngoài phiên',c.outside],['Có biên nhận lý thuyết',c.theory_received],['Tệp thực hành toàn vẹn',c.practice_received],['Đủ cả 2 biên nhận',c.both_received],['Còn thiếu biên nhận',c.missing_receipt],['Không toàn vẹn',c.invalid],['Điểm đã duyệt',c.approved],['Chưa đủ điểm',c.pending],['Điểm 0 thật',c.zero]]);
 const ctl=node('div',undefined,'class-toolbar'),filter=node('select'),lab=node('label','Lọc hồ sơ');
 for(const [key,val] of [['target','Máy trong phiên'],['missing','Thiếu biên nhận'],['review','Chờ chấm/duyệt'],['done','Đã duyệt'],['invalid','Không toàn vẹn'],['outside','Ngoài phiên'],['all','Tất cả máy']]){const opt=node('option',val);opt.value=key;filter.append(opt)}
 lab.append(filter);ctl.append(lab,button('Đối chiếu lại',()=>loadClassFlow(v.exam_id,box),'btn'),button('Sang kiểm tra lý thuyết',()=>openRoute('05',true),'btn'),button('Sang chấm thực hành',()=>openRoute('04',true),'btn'));box.append(ctl);
 const cards=node('div',undefined,'class-roster');box.append(cards);
 function fill(){cards.replaceChildren();let list=v.rows.filter(r=>({target:r.target,missing:r.target&&!r.complete&&!r.invalid,review:r.target&&r.complete&&!r.grade&&!r.invalid,done:!!r.grade,invalid:r.invalid,outside:!r.target,all:true})[filter.value]);
 for(const r of list){const card=node('article',undefined,'class-seat'+(r.invalid?' invalid':r.grade?' approved':''));
  card.dataset.device=r.device_id;const head=node('div',undefined,'class-seat-head');head.append(node('strong',r.device_id),node('span',classConnectionNames[r.connection]||'Chưa rõ','badge'));card.append(head);
  const lt=node('p','Lý thuyết: '+classTheoryNames[r.theory]);const th=node('p','Thực hành: '+classPracticeNames[r.practice]);card.append(lt,th);
  if(r.theory_timing==='auto_finalized_on_timeout')card.append(node('small','Tự chốt bản nháp khi đóng phiên'));
  if(r.kind)card.append(node('small','Loại: '+({txt:'TXT',word:'Word',scratch:'Scratch'}[r.kind])));
  if(r.complete)card.append(node('small','Đủ hai biên nhận đã kiểm'));
  if(r.theory_receipt||r.practice_receipt){const receipt=node('details');receipt.append(node('summary','Đối chiếu mã biên nhận'));if(r.theory_receipt)receipt.append(node('small','LT: '+r.theory_receipt));if(r.practice_receipt)receipt.append(node('small','TH: '+r.practice_receipt));card.append(receipt)}
  if(r.grade)card.append(node('strong','Điểm: '+r.grade.total+'/10','class-score'));else card.append(node('small','Chưa có điểm tổng'));
  cards.append(card)
 }if(!list.length)cards.append(node('p','Không có hồ sơ trong nhóm này.'))}
 filter.onchange=fill;fill();
 const area=node('div',undefined,'class-export');area.append(node('h4','Xuất sổ điểm nội bộ'),node('p','Chỉ điểm đã duyệt, không điền 0 cho hồ sơ thiếu. Gói tổng hợp Web ở bên dưới không chứa điểm cá nhân.','reason'));
 if(v.session_active||v.exam_status!=='closed')area.append(node('p','Kết thúc tiết trước khi xuất. GV vẫn chấm sau tiết.','reason'));
 if(c.invalid)area.append(node('p','Có hồ sơ không toàn vẹn. Chưa được xuất.','alert bad'));
 const details=node('details');details.append(node('summary','Xem danh sách điểm sẽ xuất ('+c.approved+')'));const list=node('ol');
 for(const r of v.rows.filter(r=>r.grade))list.append(node('li',r.device_id+' · '+r.grade.theory+' + '+r.grade.practice+' = '+r.grade.total));details.append(list);area.append(details);
 const label=node('label',undefined,'report-confirm'),check=node('input');check.type='checkbox';label.append(check,node('span','Tôi đã đối chiếu danh sách và xác nhận xuất đúng bản này.'));area.append(label);
 const status=node('p','');status.setAttribute('role','status');
 const exportBtn=button('Tạo CSV lớp',async()=>{exportBtn.disabled=true;try{const r=await api('/m63/export','POST',{exam_id:v.exam_id,preview_sha256:v.preview_sha256,confirm:true});if(!active())return;downloadText('so-diem-lop-mau.csv',r.csv,'text/csv;charset=utf-8');status.textContent='Đã tạo '+r.rows.length+' dòng điểm; SHA-256: '+r.csv_sha256}catch(e){if(active())status.textContent=err(e)}},'btn primary');
 const disabled=()=>!check.checked||v.session_active||v.exam_status!=='closed'||c.invalid>0||!c.approved;
 exportBtn.disabled=true;check.onchange=()=>exportBtn.disabled=disabled();area.append(exportBtn,status);box.append(area);
}

})();

