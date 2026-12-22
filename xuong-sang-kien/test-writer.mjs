import assert from 'node:assert/strict';
import {blankArticle,fullPrompt,parseArticle,gemini,writeArticle,report} from './writer.mjs';
import {createDraft,exportJson,importJson,loadLocalDraft,saveLocalDraft} from './draft.mjs';
import {buildDocx} from './word.mjs';

const token=crypto.randomUUID();
const savedFetch=globalThis.fetch;
const options={key:token,model:'gemini-3.8-flash',signal:new AbortController().signal,notify:()=>{}};
const originalTimer=globalThis.setTimeout;
try{
 const waits=[];
 globalThis.setTimeout=(fn,ms)=>{waits.push(ms);queueMicrotask(fn)};
 for(const [code,pattern,n] of [[400,/Khoá/,1],[402,/thanh toán/,1],[403,/Khoá/,1],[404,/mô hình/,1],[429,/giới hạn/,3],[503,/đang bận/,3]]){
  let calls=0;
  globalThis.fetch=async()=>{calls++;return new Response('',{status:code})};
  await assert.rejects(gemini(options,'test',()=>true),pattern);
  assert.equal(calls,n);
 }
 assert.deepEqual(waits,[2000,4000,2000,4000]);
 let count=0;
 globalThis.fetch=async(url,o)=>{
  assert.ok(!url.includes(token)&&!o.body.includes(token)&&o.headers['x-goog-api-key']===token);
  count++;
  return Response.json({candidates:[{finishReason:count===1?'MAX_TOKENS':'STOP',
   content:{parts:[{text:count===2?'{':'{"ok":true}'}]}}]});
 };
 await gemini(options,'test',p=>p.ok);
 assert.equal(count,3);
}finally{globalThis.fetch=savedFetch;globalThis.setTimeout=originalTimer}

const topic={deTai:{ten:'Phân loại âm thanh'}};
const d=blankArticle(topic,{});
const counts=new Map();
const ask=async(prompt,valid)=>{
 let result;
 if(prompt.includes('Lập dàn ý JSON')){
  result={approach:'Nghe',tables:[],facts:[],measures:[...'ABCDEF'].map(name=>({name,idea:'Thử'}))};
 }else if(prompt.includes('"fixes"'))result={fixes:[{key:'7.2',reason:'Sai đối tượng'}]};
 else{
  const key=prompt.match(/Chỉ viết mục (\S+)/)[1];
  const calls=(counts.get(key)||0)+1;
  counts.set(key,calls);
  const text=key==='2'||(key==='1'&&calls===1)?'Ngắn':Array(900).fill('âm'+String.fromCharCode(65+Array.from(counts.keys()).indexOf(key))).join(' ');
  const paragraphs=key.startsWith('7.3.')?['a) Ý tưởng','b) '+text,'c) Sản phẩm','d) Minh hoạ']:
    key==='6.2'?['**Ghi** '+text,'**Nghe**','**So sánh**','**Phân loại**']:[text];
  if(key==='6.1')paragraphs.push('Tăng 87,5% từ ngày 02/03/2030, theo công văn số 97/QĐ-ABC.');
  if(key==='6.3'&&calls===1)paragraphs.push('Game');
  if(['7.4','7.5'].includes(key)&&calls===1)paragraphs.push('Câu này xuất hiện trong hai phần của bản thảo.');
  const width={'8.3':4,'9.1':4,'9.2':5,'9.3':5}[key]||3;
  result={paragraphs,figure:'Sản phẩm',rows:Array.from({length:4},()=>Array(width).fill('Mẫu'))};
 }
 assert.ok(valid(result));
 return result;
};
const run={ask,save(){},status(){}};
await writeArticle(d,run);
for(const key of ['1','6.3','7.2','7.5'])assert.equal(counts.get(key),2,key);
assert.equal(counts.get('2'),3);
assert.match(report(d).items.find(j=>j.key==='2').issue,/còn ngắn/);
assert.ok(report(d).totals.at(-1).count>=9310);
const copy=importJson(exportJson(d));
assert.equal(copy.writer.plan.measures.length,6);
assert.equal(copy.banMoTa.muc.length,34);
assert.ok(copy.banMoTa.muc.filter(m=>m.khoi.some(k=>k.hang)).length>=9);
const xml=new TextDecoder().decode(buildDocx(copy));
assert.doesNotMatch(xml,/87,5%|2030|97\/QĐ-ABC/);
const others=copy.banMoTa.muc.find(m=>m.so==='7.3').khoi.filter(k=>k.bp!==3);
await writeArticle(copy,{...run,only:'7.3.3',instruction:'Viết rõ hơn'});
assert.deepEqual(copy.banMoTa.muc.find(m=>m.so==='7.3').khoi.filter(k=>k.bp!==3),others);
assert.equal(counts.get('7.3.3'),2);
const legacy=createDraft({...topic,phongVan:[{id:2,traLoi:'Mẫu',mauDeXuat:true}]});
const storage={setItem(k,v){this[k]=v},getItem(k){return this[k]}};
saveLocalDraft(legacy,storage);
assert.equal(loadLocalDraft(storage).phongVan[1].mauDeXuat,true);
const pasted=blankArticle(topic,{});
assert.match(fullPrompt(pasted),/## 10.4/);
parseArticle(pasted,'## 1. Tên\nGiới thiệu\n## 6.4. Bảng\n|A|B|C|\n|---|---|---|\n|Đo|42%|Phiếu|\n## 7.3. Các biện pháp\n* Biện pháp 1. Nghe\nHình 4. Thẻ\n## Phụ lục\nPhiếu phản hồi');
assert.equal(pasted.writer.appendix[0].text,'Phiếu phản hồi');
assert.equal(pasted.banMoTa.muc.find(m=>m.so==='6.4').khoi[0].hang[0][1],'[CẦN SỐ LIỆU]');
assert.equal(pasted.banMoTa.muc.find(m=>m.so==='7.3').khoi[1].soHinh,1);
console.log('OK: retries, validation, audit, limits, figures, paste, v1 and Word');

function filtered(line){
 return parseArticle(blankArticle(topic,{}),'## 1. Tên\n'+line).banMoTa.muc[0].khoi[0].text;
}
for(const line of [
 'Tôi chia 4 nhóm, mỗi nhóm 5 em, trong 2 tiết với 3 bước.',
 'Theo GDPT 2018, tôi hướng dẫn lớp 4 dùng Scratch 3 và phiên bản 3.1.12.',
 'Tôi áp dụng chương trình GDPT 2018 trong 2 tiết.',
 'Tôi lập kế hoạch 2 tiết để khảo sát 4 nhóm, mỗi nhóm 5 em.',
 'Học sinh mở Scratch 3.0 để tạo 5 nhân vật.',
 'Tôi dùng 3 bước. [CHƯA XÁC NHẬN: số hiệu, ngày ban hành]'
])assert.equal(filtered(line),line);
for(const line of [
 'Tôi áp dụng từ năm học 2028–2029 tại lớp 4.',
 'Ngày 02/03/2030, lớp dùng Scratch 3.',
 'Theo Thông tư số 32/2018/TT-ABC, tôi tổ chức 4 nhóm.',
 'Triển khai ngày 15 tháng 8 năm 2028.'
]){
 const text=filtered(line);
 assert.doesNotMatch(text,/2028|2029|2030|32\/2018/);
 assert.equal(text.indexOf('[CHƯA XÁC NHẬN]'),text.length-'[CHƯA XÁC NHẬN]'.length);
}
assert.equal(filtered('Khảo sát cho thấy 23/35 học sinh hoàn thành, đạt 65,7%.'),
 'Khảo sát cho thấy [CẦN SỐ LIỆU] học sinh hoàn thành, đạt [CẦN SỐ LIỆU].');

const four=[1,2,3,4].map(n=>'* Biện pháp '+n+'. Việc '+n+'\na) Nội dung đã nhập '+n);
const withMeasures=lines=>parseArticle(blankArticle(topic,{}),
 '## 7.2. Mục đích\nĐoạn đã sửa.\n## 7.3. Các biện pháp\n'+lines.join('\n'));
const partial=withMeasures(four);
assert.equal(partial.writer.finished,false);
assert.equal(report(partial).measures.planned,undefined);
assert.equal(report(partial).measures.missing,1);
assert.equal(report(withMeasures([...four,'* Biện pháp 5. Thử'])).measures.missing,0);
const gap=report(withMeasures([...four,'* Biện pháp 6. Thử']));
assert.equal(gap.measures.missing,1);
assert.equal(gap.items.find(j=>j.key==='7.3.5').issue,'thiếu');
counts.clear();
await writeArticle(partial,{...run,ask(prompt,valid){
 if(prompt.includes('Lập dàn ý JSON')){
  assert.match(prompt,/Việc 4/);
  assert.match(prompt,/Nội dung đã nhập 1/);
 }
 return ask(prompt,valid);
}});
assert.ok(partial.writer.finished);
assert.equal(partial.writer.plan.measures[3].name,'Việc 4');
assert.ok(counts.has('7.3.5')&&counts.has('7.3.6'));
assert.ok(!counts.has('7.2')&&!counts.has('7.3.1'));
assert.equal(report(partial).missing,false);
console.log('OK: numerical context, incomplete paste, measure range and protected sections');

const fullPaste=lines=>parseArticle(blankArticle(topic,{}),
 report(partial).items.filter(j=>!j.bp).map(j=>'## '+(j.id==='PL'?'Phụ lục':j.id+'. Mục')+'\nNội dung').join('\n')+
 '\n## 7.3. Biện pháp\n'+lines.join('\n'));
assert.equal(fullPaste(four).writer.finished,false);
for(const n of [5,6,7,8]){
 const article=fullPaste(Array.from({length:n},(_,i)=>'* Biện pháp '+(i+1)+'. Mẫu'));
 assert.equal(report(article).measures.overflow,n===8);
 if(n<=7)assert.ok(article.writer.finished);
}
