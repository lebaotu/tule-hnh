// Run with Playwright and Chromium. No requests leave the page.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const topic='Dùng bản đồ âm thanh để rèn kỹ năng phân loại dữ liệu';
const url=pathToFileURL(__dirname+'/index.html').href;
const output=process.argv[2];
async function main(browser){
 const p=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.setDefaultTimeout(6000);
 await p.addInitScript(()=>{
  const calls=window.calls=[];
  window.fetch=async (url,o)=>{
   const key=o.headers['x-goog-api-key'];
   if(!key||!url.startsWith('https://generativelanguage.googleapis.com/v1beta/models/')||url.includes(key)||o.body.includes(key))throw Error();
   const prompt=JSON.parse(o.body).contents[0].parts[0].text;
   const keyPart=prompt.match(/Chỉ viết mục ([\d.]+|PL) /)?.[1];
   calls.push(keyPart||'other');
   if(keyPart&&keyPart===window.pauseAt)await new Promise((resolve,reject)=>{
    window.unpause=resolve;o.signal.addEventListener('abort',()=>reject());
   });
   if(window.fail===keyPart&&keyPart)throw TypeError();
   if(window.http)return new Response('',{status:window.http});
   let value;
   if(prompt.includes('Lập dàn ý JSON'))value={approach:'Phân loại',measures:Array.from('ABCDE',x=>({name:'Phân loại âm '+x,idea:'Đối chiếu'})),tables:['So sánh'],facts:['Ngày']};
   else if(prompt.includes('"fixes"'))value={fixes:[]};
   else if(!keyPart)value={ok:true};
   else{
    const bp=keyPart.startsWith('7.3.');
    const n=Number(prompt.match(/nên viết (\d+)/)?.[1]||120);
    const word='âm'+Array.from(keyPart,c=>String.fromCharCode(65+c.charCodeAt(0)%26)).join('');
    const prose=Array(n).fill(word).join(' ');
    const width={'9.1':4,'9.2':5,'9.3':5,'8.3':4}[keyPart]||3;
    const intro='Tôi mời học sinh nghe tiếng mưa và tiếng lá xào xạc. Các em đặt thẻ âm thanh vào từng nhóm rồi giải thích tiêu chí mình chọn.';
    value={paragraphs:bp?['a) Ý tưởng','b) '+prose,'c) Sản phẩm','d) Minh hoạ']:
     keyPart==='6.2'?['**Nghe** '+prose,'**Ghi**','**So sánh**','**Chia sẻ**']:keyPart==='1'?[intro,prose]:keyPart==='6.1'?[prose,'Đã đạt 97% ngày 23/04/2030.']:[prose],
     figure:'Thẻ phân loại',rows:Array.from({length:4},()=>Array(width).fill('Đối chiếu'))};
    if(keyPart==='2'&&calls.filter(k=>k==='2').length===1)value.paragraphs=['Ngắn'];
   }
   return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(value)}]}}]});
  };
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}});
 });
 if(process.env.TEST_FILE)await p.goto(url);
 else{
  await p.route('http://localhost/index.html',route=>route.fulfill({path:__dirname+'/index.html'}));
  await p.goto('http://localhost/index.html');
 }
 const click=s=>p.locator(s).first().click();
 const read=s=>p.locator(s).first().innerText();
 const wait=async s=>p.locator(s).first().waitFor();
 const title=()=>p.fill('#oneTitle',topic);
 const download=async s=>{
  const [file]=await Promise.all([p.waitForEvent('download'),click(s)]);
  return fs.readFileSync(await file.path()).toString();
 };
 const check=async()=>{
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.doesNotMatch(await read('body'),/Ubuntu|Yaru/i);
  assert.deepEqual(errors,[]);
 };
 const sizes=[['phone',390,844],['desktop',1440,1000]];
 async function shots(name,locator){
  if(!output)return;
  for(const [device,width,height] of sizes)for(const theme of ['light','dark']){
   await p.setViewportSize({width,height});
   await p.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
   if(locator)await p.locator(locator).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   else await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   await p.waitForTimeout(420);
   await check();
   await p.screenshot({path:output+'/'+name+'-'+device+'-'+theme+'.jpg',quality:82,animations:'disabled'});
  }
 }
 await shots('welcome');
 await title();
 await shots('title','#oneTitle');
 await click('#oneCompose');
 await wait('#settingsPop');
 assert.ok(await p.locator('#secret').evaluate(el=>el===document.activeElement));
 assert.ok(await p.locator('#pasteArea').evaluate(el=>el.open));
 const box=await p.locator('#remember').boundingBox();
 assert.ok(box.width>=44&&box.height>=44);
 await click('label[for=remember]');
 assert.ok(await p.isChecked('#remember'));
 await click('label[for=remember]');
 assert.ok(!await p.isChecked('#remember'));
 await p.keyboard.press('Escape');
 await click('#pasteArea summary');
 for(const [width,height] of [[375,812],[1024,1366],[1366,1024],[1440,1000]]){
  await p.setViewportSize({width,height});await check();
 }
 await click('#paletteBtn');
 assert.equal(await p.locator('[data-accent-btn]').count(),5);
 for(const b of await p.locator('[data-accent-btn]').all()){
  if(!await b.isVisible())await click('#paletteBtn');
  await b.click();
 }
 await click('#settingsBtn');
 await shots('settings');
 const token=crypto.randomUUID();
 await p.fill('#secret',token);
 await click('#verify');
 await p.waitForFunction(()=>document.querySelector('#keyStatus').textContent.includes('dùng được'));
 assert.ok(!JSON.stringify(await p.evaluate(()=>({...localStorage}))).includes(token));
 await p.keyboard.press('Escape');
 await p.evaluate(()=>window.pauseAt='6.2');
 await click('#oneCompose');
 await p.waitForFunction(()=>!!window.unpause);
 await shots('progress');
 await click('#stop');
 await wait('#resume');
 await p.reload();await click('#continueBtn');
 await p.evaluate(()=>window.fail='6.3');
 await click('#resume');await wait('#retry');
 assert.match(await read('#stage'),/Mất kết nối/);
 await p.evaluate(()=>window.fail='');
 await click('#resume');
 await wait('#getWord');
 console.log(await read('#stage'),(await read('#notice')).slice(0,150));
 assert.equal(await p.evaluate(()=>calls.includes('1')),false);
 assert.equal(await p.evaluate(()=>calls.filter(k=>k==='6.2').length),1);
 assert.match(await read('#notice'),/Đã đạt/);
 await shots('article');
 await click('#draft-section-1 .sample-editor summary');
 await p.locator('[data-edittext]').first().fill('Đề tài chỉnh sửa');
 await p.locator('[data-cell="6.4:1:0:0"]').fill('Tiêu chí chỉnh sửa');
 await click('#draft-section-2 .ai summary');
 await click('#draft-section-2 .ai button');
 await wait('#getWord');
 const doc=await download('#getWord'),json=await download('#getJson');
 assert.ok(!doc.includes(token)&&!json.includes(token)&&!JSON.stringify(errors).includes(token));
 for(const text of ['Đề tài chỉnh sửa','Tiêu chí chỉnh sửa','Mẫu số 01','Mẫu số 03','PHỤ LỤC','w:top="1134"','w:left="1701"','Times New Roman','w:val="C00000"','w:highlight w:val="yellow"','w:line="288"','w:val="28"','PAGE','[CẦN SỐ LIỆU]'])assert.ok(doc.includes(text),text);
 assert.doesNotMatch(doc,/97%|2030/);
 await click('#goHome');
 await title();
 await p.evaluate(()=>{window.http=429;calls.length=0});
 await click('#oneCompose');
 await p.locator('#retry').waitFor({timeout:12000});
 assert.match(await read('#stage'),/giới hạn/);
 assert.equal(await p.evaluate(()=>calls.length),3);
 await p.evaluate(()=>window.http=403);
 await click('#retry');await wait('#retry');
 assert.match(await read('#stage'),/Khoá/);
 assert.equal(await p.evaluate(()=>calls.length),4);
 await p.evaluate(()=>window.http=0);
 await click('#retry');await wait('#getWord');
 assert.match(await read('#notice'),/Đã đạt/);
 await click('#goHome');await click('#oneCompose');await wait('#getWord');
 assert.match(await read('#notice'),/Đã đạt/);
 await click('#settingsBtn');await click('#remember');await click('#forget');
 assert.ok(await p.evaluate(()=>![sessionStorage,localStorage].some(s=>s.getItem('xuong-sang-kien/gemini'))));
 await p.keyboard.press('Escape');await click('#goHome');
 await title();await click('#pasteArea summary');await click('#copyFull');
 assert.ok(await p.evaluate(()=>copied.includes('4450')&&copied.includes('## 10.4')));
 await p.context().setOffline(true);
 await p.fill('#pasted','## 1. Tên\nMô tả\n## 6.4. Số liệu\n| Nội dung | Số | Đo |\n|---|---|---|\n| Phân nhóm | [CẦN SỐ LIỆU] | Quan sát |\n## 7.3. Biện pháp\n'+
  [1,2,3,4].map(n=>'* Biện pháp '+n+'. Nghe âm thanh '+n+'\na) Tôi chia 4 nhóm, mỗi nhóm 5 em.').join('\n'));
 assert.match(await download('#build'),/Phân nhóm/);
 assert.match(await read('#notice'),/2 \(thiếu/);
 assert.match(await read('#notice'),/4 biện pháp.*5–7.*thiếu ít nhất 1 biện pháp/);
 await wait('#resume');
 assert.equal(await read('#resume'),'Viết tiếp các mục còn thiếu');
 const before=JSON.parse(await download('#getJson'));
 assert.equal(before.writer.finished,false);
 await p.context().setOffline(false);
 await click('#resume');await wait('#settingsPop');
 await p.fill('#secret',token);
 await p.keyboard.press('Escape');
 await p.evaluate(()=>calls.length=0);
 await click('#resume');await wait('#getWord');
 const after=JSON.parse(await download('#getJson'));
 const written=await p.evaluate(()=>calls.slice());
 assert.ok(written.includes('2')&&written.includes('7.3.5'));
 assert.ok(!written.some(k=>['1','6.4','7.3.1','7.3.2','7.3.3','7.3.4'].includes(k)));
 assert.ok(after.writer.finished);
 assert.ok(await p.locator('#resume').isHidden());
 for(const original of before.banMoTa.muc.filter(m=>m.khoi.length)){
  const current=after.banMoTa.muc.find(m=>m.so===original.so);
  assert.deepEqual(current.khoi.slice(0,original.khoi.length),original.khoi);
 }
 await check();
 const {createDraft,exportJson}=await import('./draft.mjs');
 const legacy=exportJson(createDraft({deTai:{ten:topic},phongVan:[{id:2,traLoi:'Gợi ý cũ',mauDeXuat:true}]}));
 await p.locator('#importJson').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(legacy)});
 await p.waitForFunction(()=>localStorage.getItem('xuong-sang-kien/v1/ban-nhap').includes('Gợi ý cũ'));
 await p.reload();await click('#continueBtn');await click('#steps [data-go="3"]');
 assert.match(await read('#draft'),/Gợi ý cũ/);
 await click('#steps [data-go="5"]');
 assert.match(await download('#exportWord'),/Gợi ý cũ/);
 await check();
 console.log('Browser OK');
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{await main(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
