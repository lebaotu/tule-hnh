// UI bindings for the inline application. Credentials never enter a draft.
const secretId='xuong-sang-kien/gemini';
const secret=$('#secret'), remember=$('#remember'), model=$('#model');
let running=null, lastFailure=null;
secret.value=sessionStorage.getItem(secretId)||localStorage.getItem(secretId)||'';
remember.checked=!!localStorage.getItem(secretId);
model.value=localStorage.getItem('xuong-model')||model.options[0].value;
model.onchange=()=>localStorage.setItem('xuong-model',model.value);
function networkHint(){
 $('#noKey').hidden=!!secret.value.trim();
 $('#oneStatus').textContent=!navigator.onLine?'Đang ngoại tuyến. Cần mạng để viết bằng AI. Vẫn có thể dán, sửa và xuất bài.':
  secret.value.trim()?'Gemini viết từng mục và tự lưu trên máy. Có thể dừng và tiếp tục.':'Chọn nhập khoá hoặc dùng cách dán bên dưới.';
}
networkHint();
window.addEventListener('online',networkHint);
window.addEventListener('offline',networkHint);
secret.oninput=remember.onchange=()=>{
 sessionStorage.removeItem(secretId);
 localStorage.removeItem(secretId);
 const value=secret.value.trim();
 if(value)(remember.checked?localStorage:sessionStorage).setItem(secretId,value);
 $('#keyStatus').textContent='';
 networkHint();
};
$('#reveal').onclick=()=>{
 secret.type=secret.type==='password'?'text':'password';
 $('#reveal').textContent=secret.type==='text'?'Ẩn':'Hiện';
};
$('#forget').onclick=()=>{
 running?.abort();
 secret.value='';
 remember.checked=false;
 secret.oninput();
 if(secret.type==='text')$('#reveal').click();
 $('#keyStatus').textContent='Đã xoá khoá.';
};
function openAI(e){
 e?.stopPropagation();
 toggleSettings(true);
 $('#settingsPop').scrollTop=0;
 secret.focus();
}
$('#openAI').onclick=openAI;
function request(signal,notify){
 const options={signal,notify,key:secret.value.trim(),model:model.value};
 return (prompt,valid)=>gemini(options,prompt,valid);
}
$('#verify').onclick=async()=>{
 const notify=s=>$('#keyStatus').textContent=s;
 $('#verify').disabled=true;
 notify('Đang kiểm tra…');
 try{
  await request(new AbortController().signal,notify)('Chỉ trả JSON {"ok":true}',v=>v?.ok===true);
  notify('Khoá dùng được với mô hình này.');
 }catch(e){notify(e.message)}
 finally{$('#verify').disabled=false}
};
function fromForm(){
 const value=id=>$('#'+id).value.trim();
 const names=[value('author'),...value('others').split(';').map(s=>s.trim()).filter(Boolean)];
 return blankArticle({
  deTai:{ten:value('oneTitle'),linhVuc:value('subject')},
  phamVi:{namHoc:value('year')},
  tacGia:names.map((hoTen,i)=>({hoTen,noiCongTac:value('school'),chucVu:i?unknown:value('role')})),
  phongVan:[{id:6,traLoi:value('date')}]
 },{grade:value('grade'),notes:value('notes'),date:value('date')});
}
function ready(){
 if($('#oneTitle').value.trim())return true;
 $('#oneStatus').textContent='Nhập tên đề tài sáng kiến.';
 $('#oneTitle').focus();
 return false;
}
$('#copyFull').onclick=async()=>{
 if(!ready())return;
 const text=fullPrompt(fromForm());
 try{
  await navigator.clipboard.writeText(text);
  $('#pasteStatus').textContent='Đã chép. Dán vào ChatGPT hoặc Gemini, rồi dán nối tất cả các phần trả lời bên dưới.';
 }catch{
  const box=$('#manualCopy');
  box.hidden=false;box.value=text;box.select();
  $('#pasteStatus').textContent='Chọn Sao chép để lấy yêu cầu.';
 }
};
const previousId='xuong-sang-kien/v1/truoc';
$('#previousDraft').hidden=!localStorage.getItem(previousId);
$('#previousDraft').onclick=()=>download(new Blob([localStorage.getItem(previousId)],{type:'application/json'}),'ban-truoc.json');
function startDraft(d){
 if(draft&&hasRealDraft()){
  localStorage.setItem(previousId,exportJson(draft));
  $('#previousDraft').hidden=false;
 }
 lastFailure=null;
 fillForm(d);
 enterApp(3);
}
$('#build').onclick=()=>{
 if(!ready())return;
 try{
  const d=parseArticle(fromForm(),$('#pasted').value);
  if(!jobs(d).some(j=>parts(d,j).length))throw Error();
  startDraft(normalizeDraft(d));
  $('#exportWord').click();
 }catch{$('#pasteStatus').textContent='Chưa đọc được bài. Kiểm tra tiêu đề dạng ## 6.1. Cơ sở và các dòng bảng.'}
};
$('#oneForm').onsubmit=e=>{
 e.preventDefault();
 if(!secret.value.trim()){
  $('#oneStatus').textContent='Nhập khoá Gemini hoặc chọn cách dán qua ChatGPT/Gemini.';
  $('#pasteArea').open=true;
  openAI(e);return;
 }
 if(!ready())return;
 startDraft(fromForm());
 runWriter();
};
function showProgress(){
 const {totals,items,measures,missing}=report(draft);
 const pasted=hasPastedContent(draft);
 // Older pasted drafts may have a stale finished flag.
 if(missing)draft.writer.finished=false;
 const completed=items.filter(j=>j.count).length;
 const failures=items.filter(j=>j.issue);
 const total=totals.at(-1);
 const minimum=items.filter(j=>!j.bp).length+measures.count+measures.missing;
 $('#meter').max=minimum;
 $('#meter').value=completed;
 $('#total').textContent='Mẫu 03 · '+total.count.toLocaleString('vi-VN')+' / 9.310 từ · '+completed+
  (measures.planned?'/'+items.length:'')+' phần viết · Chi tiết';
 const rows=[...totals.filter(t=>!groups.includes(t.id)||t.min),
  ...items.filter(j=>j.bp||j.id==='PL').map(j=>({id:j.key,min:j.bp?320:0,count:j.count}))];
 $('#counts').innerHTML=rows.map(r=>'<span class="'+(r.count<r.min?'short':'')+'">'+r.id+' · '+(r.count?'Đã viết '+r.count:'Chưa viết')+(r.min?' / '+r.min:'')+' từ</span>').join('');
 const range=measures.overflow?'Mục 7.3 vượt quá 7 biện pháp. Cần rà lại số thứ tự trong phạm vi 5–7 biện pháp. ':measures.planned?'':'Mục 7.3 có '+measures.count+' biện pháp. Cần 5–7 biện pháp, chưa có dàn ý xác định số lượng.'+
  (measures.missing?' Còn thiếu ít nhất '+measures.missing+' biện pháp.':'')+' ';
 const short=totals.filter(t=>t.min&&t.count&&t.count<t.min&&!failures.some(j=>j.key===t.id));
 const warnings=[...failures,...short.map(t=>({key:t.id,issue:'còn ngắn'}))];
 const note=running?'Đã lưu từng phần trên máy. Có thể dừng để xem và sửa.':
  (warnings.length?'Cần rà lại — '+warnings.map(j=>j.key+' ('+j.issue+')').join(' · '):missing||measures.overflow?'':'Đã đạt mức từ. Kiểm tra dữ kiện, bảng và chữ đỏ trước khi duyệt.');
 $('#notice').textContent=range+note;
 $('#resume').textContent=pasted&&missing?'Viết tiếp các mục còn thiếu':'Tiếp tục viết';
 $('#stop').hidden=!running;
 $('#resume').hidden=!!running||draft.writer.finished;
 $('#retry').hidden=!!running||!lastFailure;
 $('#getWord').hidden=$('#getJson').hidden=!!running;
}
async function runWriter(only,instruction){
 if(running)return;
 if(!secret.value.trim()){openAI();return}
 running=new AbortController();
 lastFailure=null;
 document.body.classList.add('writing');
 $('#goHome').disabled=true;
 $('#breakdown').open=true;
 window.scrollTo(0,0);
 let phase='',message='';
 const status=s=>{phase=s;$('#stage').textContent=s};
 const notify=s=>$('#stage').textContent=phase+' · '+s;
 showProgress();
 try{
  await writeArticle(draft,{ask:request(running.signal,notify),status,only,instruction,
   save(){saveLocalDraft(draft);showProgress()}});
  message=only?'Đã viết lại '+only:draft.writer.finished?'Đã viết và rà soát bản thảo':'Bản thảo còn thiếu mục';
 }catch(e){
  lastFailure={only,instruction};
  message=phase+' · '+(running.signal.aborted?'Đã dừng.':e.name==='QuotaExceededError'?'Bộ nhớ đầy. Hãy tải JSON.':e.message);
 }finally{
  running=null;
  document.body.classList.remove('writing');
  $('#goHome').disabled=false;
  $('#breakdown').open=false;
  renderDraft();
  status(message);
 }
}
$('#stop').onclick=()=>running?.abort();
$('#resume').onclick=e=>secret.value.trim()?runWriter():openAI(e);
$('#retry').onclick=e=>secret.value.trim()?runWriter(lastFailure.only,lastFailure.instruction):openAI(e);
$('#getWord').onclick=()=>$('#exportWord').click();
$('#getJson').onclick=()=>$('#exportJson').click();

function formsPreview(d){
 return d.tacGia.map((a,i)=>{
  const form=a.donMau01||(i===0?d.donMau01:{});
  const fields=[['diaChi','Địa chỉ'],['dienThoai','Điện thoại'],['email','Email']];
  const inputs=fields.map(([key,name])=>'<label>'+name+'<input data-contact="'+i+':'+key+'" value="'+esc(form[key]||unknown)+'"></label>').join('');
  return '<article class="sec ai"><h3>Mẫu số 01 · Đơn yêu cầu công nhận sáng kiến năm học '+esc(d.phamVi.namHoc)+'</h3>'+
   '<p>Kính gửi UBND phường Thanh Khê</p><p>Tôi tên là '+mark(a.hoTen)+' · '+mark(a.chucVu)+' · '+mark(a.noiCongTac)+'</p>'+
   '<details><summary>Thông tin liên hệ (chỉ lưu trên máy và trong tệp xuất)</summary>'+inputs+'</details>'+
   '<p>Là '+(d.tacGia.length>1?'đồng tác giả':'tác giả')+' của sáng kiến '+mark(d.deTai.ten)+'</p>'+
   '<p>Tôi làm đơn này đề nghị UBND phường Thanh Khê xét công nhận tác dụng, ảnh hưởng của sáng kiến nêu trên.</p>'+
   '<p>Kèm theo bản mô tả, quyết định hoặc giấy chứng nhận, văn bản chấp thuận và các tài liệu khác nếu có. '+mark('[MINH CHỨNG BỔ SUNG]')+'</p><p>Người nộp đơn (ký và ghi rõ họ tên)</p></article>';
 }).join('')+'<h3>Mẫu số 03 · Bản mô tả</h3>';
}
function bindArticle(d){
 const tips=$('[data-panel="3"] .quicktips');
 tips.hidden=!!d.writer;
 $$('[data-contact]').forEach(input=>input.oninput=()=>{
  const [i,key]=input.dataset.contact.split(':');
  const a=draft.tacGia[i];
  const form=a.donMau01||(+i===0?draft.donMau01:(a.donMau01={}));
  form[key]=input.value;
  saveLocalDraft(draft);
 });
 $('#writing').hidden=step!==3||!d.writer;
 if(d.writer){
  showProgress();
  $('#stage').textContent=d.writer.finished?'Bản thảo · '+d.deTai.ten:'Bản thảo đang viết';
  const appendix=section(d,'PL');
  $('#draft').insertAdjacentHTML('beforeend','<article class="sec" id="draft-section-PL"><h3>Cam đoan và xác nhận nộp đơn</h3><p>Tôi (chúng tôi) xin cam đoan mọi thông tin nêu là trung thực, đúng sự thật và hoàn toàn chịu trách nhiệm trước pháp luật.</p><p>Xác nhận của đơn vị và chữ ký tác giả để trống.</p><h3>Phụ lục</h3>'+
   appendix.khoi.map((b,i)=>blockHtml(appendix,b,i)).join('')+'</article>');
  const actions=jobs(d);
  actions.push({key:'7.3',id:'7.3'});
  for(const j of actions){
   const container=document.getElementById('draft-section-'+j.id);
   const tools=document.createElement('details');
   tools.className='ai';
   tools.innerHTML='<summary>Viết lại '+(j.bp?'biện pháp '+j.bp:'mục '+j.id)+'</summary><div class="row"><input placeholder="Yêu cầu thêm (tuỳ chọn)" aria-label="Yêu cầu thêm"><button class="btn ghost">Viết lại</button></div>';
   tools.querySelector('button').onclick=e=>secret.value.trim()?runWriter(j.key,tools.querySelector('input').value):openAI(e);
   container.append(tools);
  }
 }
 $$('[data-cell]').forEach(cell=>cell.oninput=()=>{
  const [id,k,r,c]=cell.dataset.cell.split(':');
  const block=section(draft,id).khoi[k];
  block.hang[r][c]=cell.innerText;
  if(block.nguon){block.daDuyet=false;cell.classList.add('machine')}
  if(id==='3'&&+c>0){
   const key=['','hoTen','noiCongTac','chucVu','trinhDo','tiLe','dienThoaiEmail'][c];
   if(draft.tacGia[r])draft.tacGia[r][key]=cell.innerText;
   if(+r===0&&['hoTen','noiCongTac'].includes(key))$('#'+key).value=cell.innerText;
  }
  saveLocalDraft(draft);
  if(draft.writer)showProgress();
 });
}
