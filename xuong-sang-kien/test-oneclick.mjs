
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const script=html.match(/<script[^>]*>([\s\S]*)<\/script>/)[1];
const prefix=script.slice(0,script.indexOf('const STEP_NAMES='));
new Function(script);
const run=new Function(prefix+';return {makeOneClickDraft,docxBlob,exportJson,importJson};')();
const titles=[
'Biện pháp bồi dưỡng lập trình Python bằng công cụ Soạn đề Tin học trẻ Bảng A',
'Dạy học lập trình Scratch qua trò chơi',
'Giáo dục an toàn số ở tiểu học',
'Bồi dưỡng tư duy Toán Logic Tin học trẻ Bảng M1',
'Quản lý phòng Tin học khi mất mạng',
'Khám phá phương pháp chưa biết'
];
assert.match(html, /id="oneForm"/);
assert.match(script, /startDraft\(fromForm\(\)\);\s*runWriter\(\);/);
assert.match(script, /docxBlob\(currentDraft\(\)\)/);
for(const title of titles){
 const r=run.makeOneClickDraft(title);
 const d=r.draft;
 assert.equal(d.schema,'xuong-sang-kien/v1');
 assert.equal(d.deTai.ten,title);
 assert.equal(d.banMoTa.muc.length,34);
 assert.equal(d.banMoTa.muc.filter(s=>/^\d+$/.test(s.so)).length,11);
 assert.equal(d.banMoTa.muc.flatMap(s=>s.khoi).filter(k=>k.loai==='bang'&&k.soBang).length,6);
 assert.ok(d.thongKeNhan.canSoLieu>0&&d.thongKeNhan.minhChungBoSung>0);
 const paragraphs=d.banMoTa.muc.flatMap(s=>s.khoi).filter(k=>k.loai==='doan').map(k=>k.text);
 assert.ok(!paragraphs.some(t=>/^Gợi ý(?: biện pháp| mục tiêu)?:|^Hãy nêu/i.test(t)));
 const text=paragraphs.join(' '),words=text.trim().split(/\s+/).length;
 const zip=new Uint8Array(await run.docxBlob(d).arrayBuffer());
 assert.equal(String.fromCharCode(...zip.slice(0,2)),'PK');
 const data=new DataView(zip.buffer);
 const files=new Map();let pos=0;
 while(data.getUint32(pos,true)===0x04034b50){const size=data.getUint32(pos+18,true),nameLen=data.getUint16(pos+26,true),extra=data.getUint16(pos+28,true);const start=pos+30+nameLen+extra;
 const name=new TextDecoder().decode(zip.slice(pos+30,pos+30+nameLen));files.set(name,new TextDecoder().decode(zip.slice(start,start+size)));pos=start+size;}
 const xml=files.get('word/document.xml');
 assert.ok(xml.includes('Mẫu số 01')&&xml.includes('Mẫu số 03')&&xml.includes('w:top="1134"')&&xml.includes('w:left="1701"'));
 assert.ok(xml.includes('[CẦN SỐ LIỆU]')&&xml.includes('w:highlight w:val="yellow"'));
 assert.equal(run.importJson(run.exportJson(d)).deTai.ten,title);
 if(title.includes('Bảng A')&&process.argv[2])writeFileSync(process.argv[2],zip);
 console.log(title,'|',r.topic,'|',r.matched,'|',words,'từ văn xuôi |',zip.length,'byte');
}
