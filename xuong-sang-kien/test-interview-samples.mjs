
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {interviewSamples,sectionSamples,sampleContext,quickAppend} from './interview-samples.mjs';
import {createDraft,normalizeDraft,updateDraft,importJson,exportJson,SHORT_QUESTION_IDS} from './draft.mjs';
import {docxBlob} from './word.mjs';
const titles=['Bồi dưỡng Python Bảng A','Dạy học Scratch qua trò chơi','Giáo dục an toàn số ở tiểu học','Ứng dụng bảng tính trong giờ Tin học','Đề tài chưa khớp nhóm'];
assert.deepEqual(SHORT_QUESTION_IDS,[2,5,6,8]);
for(const title of titles){
  const answers=Array.from({length:10},(_,i)=>({id:i+1,traLoi:interviewSamples(title,i+1)[0]}));
  assert.ok(answers.every(a=>interviewSamples(title,a.id).length===3));
  assert.ok(answers.every(a=>a.traLoi.startsWith('Mẫu dự kiến: ')));
  const d=normalizeDraft(createDraft({deTai:{ten:title},phongVan:answers}));
  const inserted=d.banMoTa.muc.flatMap(m=>m.khoi).filter(k=>k.text?.includes('Mẫu dự kiến:'));
  assert.ok(inserted.length>0&&inserted.every(k=>k.nguon==='may-sinh'&&!k.daDuyet));
  assert.ok(d.thongKeNhan.canSoLieu>0&&d.thongKeNhan.minhChungBoSung>0&&d.thongKeNhan.chuaXacNhan>0);
  const old=importJson(exportJson(d));
  const sec=old.banMoTa.muc.find(m=>m.so==='7.3');
  sec.khoi.unshift({loai:'doan',text:'Nội dung sửa tay không bị ghi đè.',nguon:'tu-nhap',daDuyet:false});
  const next=updateDraft({...old,phongVan:answers.map(a=>a.id===5?{...a,traLoi:quickAppend(a.traLoi,'Thầy chỉnh thêm.')}:a)},old);
  assert.ok(next.banMoTa.muc.find(m=>m.so==='7.3').khoi.some(k=>k.text==='Nội dung sửa tay không bị ghi đè.'));
  assert.equal(quickAppend('Giữ nguyên phần sửa tay','Mẫu dự kiến: mới'),'Giữ nguyên phần sửa tay\nMẫu dự kiến: mới');
  assert.equal(quickAppend('Mẫu dự kiến: mới','Mẫu dự kiến: mới'),'Mẫu dự kiến: mới');
  const bytes=new Uint8Array(await docxBlob(next).arrayBuffer());assert.equal(String.fromCharCode(...bytes.slice(0,2)),'PK');
  assert.ok(sectionSamples(title,'7.3').length>=2);
  console.log(title,sampleContext(title).p?.id||'fallback', inserted.length+' khối chưa duyệt',bytes.length+' bytes');
}
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
new Function(html.match(/<script[^>]*>([\s\S]*)<\/script>/)[1]);
assert.ok(html.includes('data-qsample')&&html.includes('data-ssample')&&html.includes('data-edittext')&&html.includes('data-review-section'));
const editedSample=normalizeDraft(createDraft({deTai:{ten:'Bảng A Python'},phongVan:[{id:2,traLoi:'Nội dung đã chỉnh, bỏ tiền tố',mauDeXuat:true}]}));
const persisted=importJson(exportJson(editedSample));
assert.equal(persisted.phongVan.find(x=>x.id===2).mauDeXuat,true);
assert.ok(persisted.banMoTa.muc.flatMap(m=>m.khoi).filter(k=>k.text?.includes('Nội dung đã chỉnh')).every(k=>k.nguon==='may-sinh'&&!k.daDuyet));
console.log('OK: 10/4 câu, 3 mẫu, provenance chưa duyệt kể cả bỏ tiền tố, giữ sửa tay, JSON và Word hợp lệ; cú pháp HTML JS.');
