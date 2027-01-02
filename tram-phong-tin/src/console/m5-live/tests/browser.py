"""Independent browser regression: launch the exact local M5.2 gateway and test it.
No user sessions, external web sites, schools, or real devices are used.
"""
from pathlib import Path
import json, os, re, subprocess, time, urllib.request
from playwright.sync_api import sync_playwright, expect
base=Path(__file__).resolve().parents[4]
out=Path(os.environ.get("M52_EVIDENCE_DIR","/tmp/m52-browser-evidence"));out.mkdir(parents=True,exist_ok=True)
env=dict(os.environ,M52_PORT="4189",M52_PASSWORD="m52-browser-only#2027")
proc=subprocess.Popen(["node","scripts/m5-loopback.js"],cwd=base,env=env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
url="http://127.0.0.1:4189"
checks=[];errors=[];external=[]
def ck(n,val,detail=""):
    assert val,(n,detail)
    checks.append({"name":n,"status":"PASS","detail":detail});print("PASS",n,detail,flush=True)
def wait_text(page,sel,part):
    expect(page.locator(sel)).to_contain_text(part,timeout=15000)
def staff_login(page):
    page.goto(url+"/m5-live/index.html?theme=dark&perf=light")
    wait_text(page,"#authStatus","Đã xác minh")
    page.locator("#staffUser").fill("gv-thu-nghiem")
    page.locator("#staffPassword").fill(env["M52_PASSWORD"])
    page.locator("#staffForm button").click()
    expect(page.locator("#teacher")).to_be_visible(timeout=15000)
    expect(page.locator("#map .device")).to_have_count(40,timeout=15000)
def pair_staff(page,id):
    page.locator('[data-device="'+id+'"]').click()
    page.locator("#pairBtn").click()
    expect(page.locator("#pairOutput")).to_contain_text("dùng một lần",timeout=15000)
    return page.locator("#pairOutput").inner_text().split(" · ")[1]
def learner_pair(page,id,code):
    page.goto(url+"/m5-live/index.html?theme=light")
    wait_text(page,"#authStatus","Đã xác minh")
    page.locator("#roleStudent").click()
    page.locator("#deviceId").fill(id);page.locator("#pairCode").fill(code)
    page.locator("#studentForm button").click()
    expect(page.locator("#student")).to_be_visible(timeout=15000)
    wait_text(page,"#netBadge",id)
def guard_page(page):
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda r:external.append(r.url) if r.url.startswith(("http:","https:")) and not r.url.startswith(url+"/") else None)
try:
    for i in range(80):
        if proc.poll() is not None:raise RuntimeError(proc.stderr.read())
        try:
            with urllib.request.urlopen(url+"/api/v1/health",timeout=.3) as res:
                if res.status==200:break
        except Exception:time.sleep(.15)
    else:raise RuntimeError("gateway did not start")
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
        cv=b.new_context(viewport={"width":1366,"height":768})
        gv=cv.new_page();guard_page(gv);staff_login(gv)
        wait_text(gv,"#kpiConnected","36/40")
        ck("GV real 40/36 eligible",gv.locator(".device").count()==40 and gv.locator("#kpiSupport").inner_text()=="4")
        ck("font offline",gv.evaluate("document.fonts.check('600 16px \"Baloo 2\"','Huỳnh Ngọc Huệ')"))
        geom=gv.locator("#map").bounding_box();ck("map 40 in compact desktop",geom["y"]+geom["height"]<=768+1,geom)
        for d in ["M22","M27","M35","M36"]:
            gv.locator(f'[data-device="{d}"]').click();ck(d+" blocked notice",gv.locator("#ackBtn").is_disabled())
        gv.locator("#selectAll").click();ck("all 40 selected",gv.locator(".device.selected").count()==40)
        gv.locator("#ackBtn").click();wait_text(gv,"#ackState","ACK Hub: 36/36");ck("ACK from Hub not UI timer",True)
        gv.screenshot(path=str(out/"gv-40-ack.jpg"),type="jpeg",quality=88)
        gv.locator('[data-device="M01"]').click();gv.locator("#ackBtn").click();gv.locator('[data-device="M22"]').click()
        wait_text(gv,"#ackState","Phạm vi mới");ck("stale ACK not shown new scope",gv.locator("#ackBtn").is_disabled())
        code=pair_staff(gv,"M01")
        ch=b.new_context(viewport={"width":390,"height":844})
        hs=ch.new_page();guard_page(hs);learner_pair(hs,"M01",code)
        ck("learner role cannot see teacher",not hs.locator("#teacher").is_visible() and hs.locator('[data-module="01"]').is_disabled())
        # M01 now owned by browser; explicit human ACK only.
        gv.locator("#noticeText").fill("Lời nhắc UI thử nghiệm")
        gv.locator("#ackBtn").click()
        wait_text(gv,"#ackState","ACK Hub: 0/1");wait_text(hs,"#studentNoticeBox","Lời nhắc UI thử nghiệm")
        hs.get_by_role("button",name="Xác nhận đã đọc").last.click();wait_text(gv,"#ackState","ACK Hub: 1/1");ck("explicit learner ACK",True)
        gv.locator('[data-stage="thuc_hanh"]').click();expect(gv.locator('[data-stage="thuc_hanh"]')).to_have_class(re.compile("current"),timeout=15000)
        gv.locator("#createExam").click();wait_text(gv,"#teacherExam","Mã phiên:");wait_text(gv,"#teacherExam","Mã thi:")
        t=gv.locator("#teacherExam").inner_text();eid=re.search(r"Mã phiên: ([^\s]+)",t).group(1);ec=re.search(r"Mã thi: ([^\s]+)",t).group(1)
        hs.locator("#examId").fill(eid);hs.locator("#examCode").fill(ec);hs.locator("#joinExam button").click()
        expect(hs.locator("#questions .question-block")).to_have_count(3,timeout=15000)
        ck("three authentic student questions",hs.locator("#submitBtn").is_disabled())
        for i in range(3):hs.locator("#questions .question-block").nth(i).locator(".choice").first.click()
        ck("three chosen",hs.locator("#submitBtn").is_enabled())
        hs.locator("#offlineBtn").click();ck("offline no submit/receipt",hs.locator("#submitBtn").is_disabled() and not hs.locator("#receipt").is_visible())
        hs.locator("#questions .question-block").last.locator(".choice").nth(1).click();ck("offline draft retained", "cục bộ" in hs.locator("#draftState").inner_text())
        hs.locator("#offlineBtn").click();expect(hs.locator("#saveDraft")).to_be_enabled(timeout=15000);hs.locator("#saveDraft").click();wait_text(hs,"#draftState","Hub xác nhận nháp")
        hs.locator("#submitBtn").click();expect(hs.locator("#receipt")).to_be_visible(timeout=15000);receipt=hs.locator("#receiptId").inner_text()
        ck("durable receipt & locked answers",bool(receipt) and hs.locator("#receiptStatus").inner_text().startswith("Hub đã ghi bền vững") and hs.locator("#submitBtn").is_disabled() and hs.locator("#questions .choice:enabled").count()==0)
        hs.screenshot(path=str(out/"hs-mobile-receipt.jpg"),type="jpeg",quality=88,full_page=True)
        wait_text(gv,"#teacherExam","Chờ GV duyệt: 1")
        gv.get_by_role("button",name="Duyệt điểm mẫu M01").click();wait_text(gv,"#teacherExam","1 duyệt");ck("teacher approves authentic result",True)
        gv.locator("#createGame").click();wait_text(gv,"#teacherGame","Mã phiên:")
        gid=re.search(r"Mã phiên: ([^\s]+)",gv.locator("#teacherGame").inner_text()).group(1)
        hs.locator('[data-screen="game"]').click();hs.locator("#gameId").fill(gid);hs.locator("#joinGame button").click();expect(hs.locator("#gamePlay")).to_be_visible()
        gv.locator("#startGame").click();hs.locator("#gameRefresh").click()
        expect(hs.locator("#gameChoices .choice")).to_have_count(4,timeout=15000)
        hs.locator("#gameChoices .choice").first.click();hs.locator("#gameSend").click();wait_text(hs,"#gameSend","Đã gửi");ck("game score/lock server-owned",hs.locator("#gameSend").is_disabled())
        gv.locator("#nextGame").click();hs.locator("#gameRefresh").click();wait_text(hs,"#gameBadge","Vòng 2/3")
        ck("next round teacher only",hs.get_by_role("button",name="Chuyển vòng từ máy HS").is_disabled())
        gv.locator("#finishGame").click();hs.locator("#gameRefresh").click();wait_text(hs,"#gameBadge","finished")
        hs.screenshot(path=str(out/"game-mobile-finished.jpg"),type="jpeg",quality=88,full_page=True)
        # Layout check on real signed-in browser, all 3 palettes and 2 modes.
        for width,height in [(390,844),(820,1180),(1280,900),(1366,768),(1920,1080)]:
            gv.set_viewport_size({"width":width,"height":height})
            for palette in ["ubuntu","fluent","leaf"]:
                for mode in ["light","dark"]:
                    gv.locator("#paletteBtn").click();gv.locator(f'[data-palette-choice="{palette}"]').click();gv.locator("#paletteBtn").click()
                    for _ in range(3):
                        if gv.locator("html").get_attribute("data-theme")==mode:break
                        gv.locator("#modeBtn").click()
                    sw=gv.evaluate("document.documentElement.scrollWidth");ck("layout "+str(width)+" "+palette+" "+mode,sw<=width+1,(sw,width))
        ck("no external requests or page errors",not errors and not external,{"errors":errors,"external":external})
        cv.close();ch.close();b.close()
finally:
    proc.terminate()
    try:proc.wait(timeout=8)
    except subprocess.TimeoutExpired:proc.kill();proc.wait()
    (out/"report.json").write_text(json.dumps({"checks":checks,"errors":errors,"external":external},ensure_ascii=False,indent=2))
