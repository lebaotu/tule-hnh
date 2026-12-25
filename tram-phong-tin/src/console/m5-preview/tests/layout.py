from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os
url=(Path(__file__).resolve().parents[1]/'index.html').as_uri()
out=Path(os.environ.get('M5_EVIDENCE_DIR','/tmp/m5-d-layout-exact'));out.mkdir(exist_ok=True)
M="""()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,screen:document.querySelector('.screen.active').id,theme:document.documentElement.dataset.theme,compact:document.body.classList.contains('map-compact'),visibleMachines:[...document.querySelectorAll('.device')].filter(e=>{let r=e.getBoundingClientRect();return r.height&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}).length,deviceTop:document.querySelector('.device').getBoundingClientRect().top,deviceBottom:Math.max(...[...document.querySelectorAll('.device')].map(e=>e.getBoundingClientRect().bottom)),aisles:[...document.querySelectorAll('.aisle')].map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})),clipped:[...document.querySelectorAll('.stage,.device,.device small,.device b,.tab,.module,.kpi')].filter(e=>e.getBoundingClientRect().height&&e.scrollWidth>e.clientWidth+2).map(e=>({t:e.textContent,w:e.clientWidth,scroll:e.scrollWidth})),fonts:[...document.fonts].map(f=>[f.family,f.status]),fontCheck:document.fonts.check('600 16px "Baloo 2"','Trạm Phòng Tin Huỳnh Ngọc Huệ'),perf:document.documentElement.dataset.perf,shine:getComputedStyle(document.querySelector('.device.pending'),':after').animationName,shineOpacity:getComputedStyle(document.querySelector('.device.pending'),':after').opacity})"""
res=[];extra=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 def run(w,h,theme,screen,palette='fluent',perf='balanced',save=False):
  page=b.new_page(viewport={'width':w,'height':h});errors=[];ext=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:ext.append(r.url) if r.url.startswith(('http:','https:')) else None)
  page.goto(f'{url}?screen={screen}&theme={theme}&palette={palette}&perf={perf}');page.evaluate('document.fonts.ready');page.wait_for_timeout(800)
  data=page.evaluate(M)
  if save:page.screenshot(path=str(out/f'{w}-{screen}-{theme}-{palette}-{perf}.png'))
  page.close();return dict(w=w,h=h,screen=screen,theme=theme,palette=palette,perf=perf,errors=errors,external=ext,metrics=data)
 for w,h in [(390,844),(820,1180),(1280,800),(1366,768),(1920,1080)]:
  for theme in ['light','dark']:
   for screen in ['teacher','student','game']:
    v=run(w,h,theme,screen,save=True);res.append(v)
    print(w,theme,screen,v['metrics']['visibleMachines'],v['metrics']['width'],v['errors'],v['metrics']['clipped'][:2],flush=True)
 for palette in ['fluent','ubuntu','leaf']:
  for theme in ['light','dark']:
   for perf in ['light','balanced','high']:
    v=run(1366,768,theme,'teacher',palette,perf,save=perf=='balanced');extra.append(v)
    print('extra',palette,theme,perf,v['metrics']['visibleMachines'],v['metrics']['clipped'][:2],flush=True)
 page=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce');page.goto(url+'?theme=dark');page.evaluate('document.fonts.ready');page.wait_for_timeout(800)
 reduced=page.evaluate(M);page.emulate_media(media='print')
 printdata=page.evaluate("""()=>({reason:getComputedStyle(document.querySelector('.reason')).color,body:getComputedStyle(document.body).backgroundColor,shine:getComputedStyle(document.querySelector('.device.pending'),':after').display,detail:getComputedStyle(document.querySelector('.detail')).display})""")
 page.pdf(path=str(out/'print-dark.pdf'),format='A4')
 b.close()
 (out/'report.json').write_text(json.dumps({'viewports':res,'extra':extra,'reduced':reduced,'print':printdata},ensure_ascii=False,indent=2))
 allrows=res+extra
 assert all(x['metrics']['width']<=x['w'] and x['metrics']['screen']==x['screen'] and not x['errors'] and not x['external'] and x['metrics']['fontCheck'] and any(f[1]=='loaded' for f in x['metrics']['fonts']) and not x['metrics']['clipped'] for x in allrows), 'viewport/font/overflow/error'
 assert all(x['metrics']['visibleMachines']==40 and len(x['metrics']['aisles'])==2 and all(a['w']>0 for a in x['metrics']['aisles']) for x in allrows if x['screen']=='teacher' and x['w']>=1280), 'compact map'
 assert all(x['metrics']['shine']=='none' and x['metrics']['shineOpacity']=='0' for x in extra if x['perf']=='light'), 'light effects'
 assert reduced['shine']=='none' and reduced['shineOpacity']=='0' and printdata['reason']=='rgb(51, 51, 51)' and printdata['body']=='rgb(255, 255, 255)' and printdata['shine']=='none', 'reduced/print'
 print('summary',len(res),sum(x['metrics']['width']<=x['w'] for x in res),'extra40',sum(x['metrics']['visibleMachines']==40 for x in extra),len(extra),printdata,flush=True)
