/* COSPUTER — mô hình tương tác từng nút (chạy offline, không fetch) */
(function(){
"use strict";
function h(tag, cls, html){ var e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }
function fmt(n){ return n.toLocaleString("vi-VN"); }
function slider(label, min, max, val, step, unit){
  var wrap=h("div","ctl");
  var lab=h("label",null,label); var inp=h("input"); inp.type="range";
  inp.min=min; inp.max=max; inp.value=val; inp.step=step||1;
  var out=h("output",null,val+(unit?" "+unit:""));
  inp.addEventListener("input",function(){ out.textContent=inp.value+(unit?" "+unit:""); });
  wrap.appendChild(lab); wrap.appendChild(inp); wrap.appendChild(out);
  return {wrap:wrap, input:inp, out:out};
}
function stats(items){ /* [[value,label],...] returns {el,set(i,v)} */
  var el=h("div","readout"); var vals=[];
  items.forEach(function(it){ var s=h("div","stat"); var b=h("b",null,it[0]); var sp=h("span",null,it[1]);
    s.appendChild(b); s.appendChild(sp); el.appendChild(s); vals.push(b); });
  return {el:el, set:function(i,v){ vals[i].textContent=v; }};
}
function bar(label){
  var wrap=h("div"); var lab=h("div","barlabel","<span>"+label+"</span><span></span>");
  var b=h("div","bar","<i style='width:0%'></i>");
  wrap.appendChild(lab); wrap.appendChild(b);
  return {el:wrap, set:function(pct,txt){ b.firstChild.style.width=Math.min(100,pct)+"%";
    b.className="bar"+(pct>88?" hot":""); lab.lastChild.textContent=txt; }};
}
function seg(options, onPick){
  var el=h("div","seg"); var btns=[];
  options.forEach(function(o,i){ var b=h("button",i===0?"on":"",o);
    b.addEventListener("click",function(){ btns.forEach(function(x){x.className="";}); b.className="on"; onPick(i); });
    btns.push(b); el.appendChild(b); });
  return el;
}
function notice(cls, html){ return h("div","notice "+(cls||""),html); }

var M = {};

/* 2.1 Bit & byte */
M.bits=function(el){
  var stage=h("div","stage"); var bitsEl=h("div","bits"); var state=[0,0,0,0,1,0,1,1];
  var st=stats([["0","Giá trị thập phân"],["8 bit = 1 byte","Độ dài dãy"],["256","Số giá trị đếm được"]]);
  var btns=[];
  function render(){
    var v=0; state.forEach(function(b,i){ v=v*2+b; btns[i].className="bit"+(b?" on":"");
      btns[i].firstChild.textContent=b; });
    st.set(0,fmt(v));
  }
  state.forEach(function(b,i){
    var btn=h("button","bit","<span>"+b+"</span><small>"+Math.pow(2,7-i)+"</small>");
    btn.setAttribute("aria-label","Bit thứ "+(i+1));
    btn.addEventListener("click",function(){ state[i]=state[i]?0:1; render(); });
    btns.push(btn); bitsEl.appendChild(btn);
  });
  stage.appendChild(h("p",null,"<b>Bấm vào từng đèn bit</b> để bật (1) hoặc tắt (0). Số nhỏ dưới đèn là giá trị của vị trí đó."));
  stage.appendChild(bitsEl); stage.appendChild(st.el);
  var ctl=h("div","controls"); var s=slider("Số bit của dãy",1,16,8,1,"bit");
  var note=notice("","8 bit ghép thành <b>1 byte</b> — đơn vị đếm dung lượng quen thuộc nhất.");
  s.input.addEventListener("input",function(){ var n=+s.input.value;
    st.set(1,n+" bit"+(n===8?" = 1 byte":"")); st.set(2,fmt(Math.pow(2,n)));
    note.innerHTML=n!==8?"Dãy đèn vẫn là <b>8 bit mẫu</b> để bấm; thanh kéo cho biết nếu dãy dài <b>"+n+" bit</b> thì đếm được <b>"+fmt(Math.pow(2,n))+"</b> giá trị.":n===8?"8 bit ghép thành <b>1 byte</b> — đơn vị đếm dung lượng quen thuộc nhất.":
      "Với <b>"+n+" bit</b>, đếm được <b>"+fmt(Math.pow(2,n))+"</b> giá trị khác nhau (2<sup>"+n+"</sup>). Thêm 1 bit là gấp đôi!";
  });
  ctl.appendChild(s.wrap); el.appendChild(stage); el.appendChild(ctl); el.appendChild(note); render();
};

/* 2.2 Mã chữ */
M.charcode=function(el){
  var stage=h("div","stage");
  var inp=h("input","txtin"); inp.type="text"; inp.value="Xin chào COSPUTER!"; inp.maxLength=40;
  inp.setAttribute("aria-label","Gõ chữ để xem mã");
  var st=stats([["0","Kí tự"],["0 byte","Dung lượng UTF-8"],["0","Bit"]]);
  var tbl=h("table","codes","<thead><tr><th>Kí tự</th><th>Mã thập phân</th><th>Mã nhị phân</th><th>Byte UTF-8</th></tr></thead><tbody></tbody>");
  function render(){
    var chars=Array.from(inp.value); var bytes=0; var rows="";
    chars.slice(0,24).forEach(function(c){ var cp=c.codePointAt(0);
      var b=cp<128?1:cp<2048?2:cp<65536?3:4; bytes+=b;
      rows+="<tr><td>"+(c===" "?"(dấu cách)":c)+"</td><td>"+cp+"</td><td>"+cp.toString(2)+"</td><td>"+b+"</td></tr>"; });
    chars.slice(24).forEach(function(c){ var cp=c.codePointAt(0); bytes+=cp<128?1:cp<2048?2:cp<65536?3:4; });
    tbl.querySelector("tbody").innerHTML=rows||"<tr><td colspan='4'>Hãy gõ vài chữ…</td></tr>";
    st.set(0,chars.length); st.set(1,bytes+" byte"); st.set(2,fmt(bytes*8));
  }
  inp.addEventListener("input",render);
  stage.appendChild(h("p",null,"<b>Gõ thử một câu</b> (có dấu cũng được) và xem máy tính lưu nó thành những mã số nào:"));
  stage.appendChild(h("div",null,"")).appendChild(inp);
  stage.appendChild(st.el);
  var wrap=h("div","stage"); wrap.appendChild(tbl);
  el.appendChild(stage); el.appendChild(wrap);
  el.appendChild(notice("","Chữ không dấu tốn <b>1 byte</b>, chữ có dấu tiếng Việt thường tốn <b>2 byte</b> trong UTF-8. Đó là lí do tệp tiếng Việt nặng hơn một chút so với tiếng Anh cùng độ dài."));
  render();
};

/* 2.3 Điểm ảnh */
M.pixels=function(el){
  var stage=h("div","stage");
  var cv=h("canvas","pix"); cv.width=480; cv.height=300;
  var st=stats([["0","Điểm ảnh"],["0 KB","Dung lượng ảnh thô"],["0","Màu tối đa"]]);
  var colors=24, res=24;
  function draw(){
    var w=Math.min(res,480), hh=Math.round(w*0.625);
    var off=document.createElement("canvas"); off.width=w; off.height=hh;
    var c=off.getContext("2d");
    for(var y=0;y<hh;y++)for(var x=0;x<w;x++){
      var sky=y<hh*0.62;
      var sun=Math.hypot(x-w*0.78,y-hh*0.24)<w*0.11;
      var hill=y>hh*0.62+Math.sin(x/w*6.28)*hh*0.06;
      var col;
      if(sun)col="#fbbf24"; else if(hill)col=(x+y)%7===0?"#059669":"#10b981";
      else col=y<hh*0.3?"#38bdf8":"#7dd3fc";
      if(colors===1)col=(sun||hill)?"#111827":"#f9fafb";
      else if(colors===8){var pal=["#111827","#ef4444","#f59e0b","#facc15","#22c55e","#06b6d4","#3b82f6","#f9fafb"];
        col=sun?pal[3]:hill?pal[4]:(y<hh*0.3?pal[6]:pal[5]);}
      c.fillStyle=col; c.fillRect(x,y,1,1);
    }
    var ctx=cv.getContext("2d"); ctx.imageSmoothingEnabled=false;
    ctx.clearRect(0,0,480,300); ctx.drawImage(off,0,0,480,300);
    var px=res*Math.round(res*0.625), bytes=px*colors/8;
    st.set(0,fmt(px)+" ("+w+"×"+hh+")");
    st.set(1,bytes>=1048576?(bytes/1048576).toFixed(2)+" MB":Math.max(1,Math.round(bytes/1024))+" KB");
    st.set(2,colors>=24?"16,7 triệu":fmt(Math.pow(2,colors)));
  }
  stage.appendChild(cv); stage.appendChild(st.el);
  var ctl=h("div","controls");
  var s=slider("Chiều rộng ảnh",8,1920,24,8,"điểm ảnh");
  s.out.textContent="24 điểm ảnh";
  s.input.addEventListener("input",function(){ res=+s.input.value; draw(); });
  ctl.appendChild(s.wrap);
  var row=h("div","btnrow"); row.appendChild(h("b",null,"Số màu mỗi điểm ảnh: "));
  row.appendChild(seg(["1 bit (2 màu)","8 bit (256 màu)","24 bit (16,7 triệu màu)"],function(i){
    colors=[1,8,24][i]; draw(); }));
  /* mặc định chọn 24 bit */
  row.querySelectorAll("button")[2].click();
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(row);
  el.appendChild(notice("","Kéo độ phân giải lên <b>1920</b> như ảnh chụp thật: dung lượng thô vọt lên hàng MB. Ảnh JPEG nén lại nhẹ hơn nhiều nhờ bỏ bớt chi tiết mắt khó nhận ra (xem nút 2.5)."));
  draw();
};

/* 2.4 Âm thanh số */
M.audio=function(el){
  var stage=h("div","stage"); var cv=h("canvas","wave"); cv.width=900; cv.height=150;
  var st=stats([["0","Mẫu đo mỗi giây"],["0 MB","Dung lượng bản thu"],["0","Mức âm lượng"]]);
  var rate=8000, secs=30, bits=16, playing=false, timer=null, phase=0;
  function size(){ var b=rate*secs*bits/8*2;
    st.set(0,fmt(rate)); st.set(1,b>=1048576?(b/1048576).toFixed(2)+" MB":Math.round(b/1024)+" KB");
    st.set(2,fmt(Math.pow(2,bits))); }
  function draw(){
    var ctx=cv.getContext("2d"); ctx.clearRect(0,0,900,150);
    var accent=getComputedStyle(document.documentElement).getPropertyValue("--accent")||"#0e9f6e";
    ctx.strokeStyle=accent; ctx.lineWidth=2; ctx.beginPath();
    for(var x=0;x<900;x++){ var t=x/900*Math.PI*10+phase;
      var y=75+Math.sin(t)*52*Math.sin(x/900*Math.PI); x===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }
    ctx.stroke();
    var dots=Math.min(220,Math.round(rate/200));
    ctx.fillStyle="#f59e0b";
    for(var i=0;i<=dots;i++){ var x2=i/dots*900; var t2=x2/900*Math.PI*10+phase;
      var y2=75+Math.sin(t2)*52*Math.sin(x2/900*Math.PI);
      ctx.beginPath(); ctx.arc(x2,y2,3,0,6.29); ctx.fill(); }
  }
  stage.appendChild(h("p",null,"Đường cong là sóng âm thật; <b>chấm vàng</b> là các lần máy đo mẫu. Đo càng dày, dựng lại càng giống thật."));
  stage.appendChild(cv); stage.appendChild(st.el);
  var ctl=h("div","controls");
  var s1=slider("Tần số lấy mẫu",1000,48000,8000,1000,"Hz");
  var s2=slider("Thời lượng thu",5,180,30,5,"giây");
  s1.input.addEventListener("input",function(){ rate=+s1.input.value; size(); draw(); });
  s2.input.addEventListener("input",function(){ secs=+s2.input.value; size(); });
  ctl.appendChild(s1.wrap); ctl.appendChild(s2.wrap);
  var row=h("div","btnrow"); row.appendChild(h("b",null,"Độ sâu bit: "));
  row.appendChild(seg(["8 bit","16 bit (CD)"],function(i){ bits=i?16:8; size(); }));
  row.querySelectorAll("button")[1].click();
  var play=h("button","btn primary","Chạy sóng âm");
  play.addEventListener("click",function(){
    playing=!playing; play.textContent=playing?"Dừng sóng":"Chạy sóng âm";
    if(playing){ timer=setInterval(function(){ phase+=0.25; draw(); },50); }
    else clearInterval(timer);
  });
  row.appendChild(play);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(row);
  el.appendChild(notice("","Đĩa CD lấy mẫu <b>44.100 lần/giây, 16 bit, 2 kênh stereo</b>: bài hát 3 phút nặng khoảng 30 MB chưa nén (mô hình đã nhân 2 kênh). MP3 nén mất dữ liệu xuống còn khoảng 3 MB."));
  size(); draw();
};

/* 2.5 Nén dữ liệu */
M.compress=function(el){
  var stage=h("div","stage");
  var pattern="AAAAAAAAAABBBBBCCCCCCCCDDDDDDDDEEEEFFFFFFFFFF";
  var runs=[]; var cur=pattern[0], cnt=1;
  for(var i=1;i<pattern.length;i++){ if(pattern[i]===cur)cnt++; else {runs.push([cur,cnt]);cur=pattern[i];cnt=1;} }
  runs.push([cur,cnt]);
  var orig=h("p",null,"Dữ liệu gốc ("+pattern.length+" kí tự):<br><b style='word-break:break-all'>"+pattern+"</b>");
  var comp=h("p",null,""); comp.style.marginTop="10px";
  var st=stats([[pattern.length+" kí tự","Gốc"],["—","Sau nén"],["—","Tiết kiệm"]]);
  stage.appendChild(orig); stage.appendChild(comp); stage.appendChild(st.el);
  var btn=h("button","btn primary","Nén bằng cách đếm lần lặp");
  btn.addEventListener("click",function(){
    var packed=runs.map(function(r){return r[1]+r[0];}).join(" ");
    comp.innerHTML="Sau nén (số lần lặp + kí tự):<br><b>"+packed+"</b>";
    var n=runs.length*2; st.set(1,n+" kí tự"); st.set(2,Math.round((1-n/pattern.length)*100)+"%");
    btn.disabled=true; btn.textContent="Đã nén — giải nén ra y hệt gốc";
  });
  var ctl=h("div","controls");
  var s=slider("Chất lượng ảnh JPEG",10,100,80,5,"%");
  var note=notice("","Kéo chất lượng xuống thấp: tệp nhẹ đi nhưng ảnh vỡ hạt dần — phần chi tiết đã bỏ <b>không lấy lại được</b>.");
  var qstat=stats([["800 KB","Ảnh gốc"],["—","Sau nén JPEG"],["—","Chi tiết giữ lại"]]);
  function upd(){ var q=+s.input.value; var kb=Math.min(760,Math.round(760*Math.pow(q/100,1.6))+12);
    qstat.set(1,kb+" KB"); qstat.set(2,q>=90?"Gần như nguyên vẹn":q>=60?"Đủ đẹp để xem":"Vỡ hạt rõ"); }
  s.input.addEventListener("input",upd); upd();
  ctl.appendChild(s.wrap);
  el.appendChild(stage);
  var row=h("div","btnrow"); row.appendChild(btn); el.appendChild(row);
  var stage2=h("div","stage"); stage2.appendChild(h("p",null,"<b>Nén mất dữ liệu (JPEG, MP3):</b> bỏ bớt chi tiết để nhẹ hơn nữa."));
  stage2.appendChild(qstat.el); el.appendChild(stage2); el.appendChild(ctl); el.appendChild(note);
};

/* 2.6 Đơn vị dung lượng */
M.units=function(el){
  var stage=h("div","stage");
  var st=stats([["—","Byte"],["—","KB"],["—","MB / GB"]]);
  var cap=bar("USB trống 2 GB — chứa được bao nhiêu?");
  stage.appendChild(st.el); stage.appendChild(h("div",null,"")).appendChild(cap.el);
  var ctl=h("div","controls");
  var s=slider("Dung lượng tệp",1,4000,500,10,"MB");
  function upd(){ var mb=+s.input.value;
    st.set(0,fmt(mb*1000000)); st.set(1,fmt(mb*1000)); st.set(2,mb+" MB = "+(mb/1000).toFixed(2).replace(".",",")+" GB");
    cap.set(mb/2000*100, mb<=2000?("Vừa, còn dư "+fmt(2000-mb)+" MB"):"Không vừa, thừa "+fmt(mb-2000)+" MB");
  }
  s.input.addEventListener("input",upd); upd();
  ctl.appendChild(s.wrap);
  var presets=h("div","btnrow");
  [["Ảnh chụp (4 MB)",4],["Bài hát MP3 (4 MB)",4],["Video 1 phút (80 MB)",80],["Phim HD (1.500 MB)",1500],["Trò chơi lớn (4.000 MB)",4000]]
  .forEach(function(p){ var b=h("button","btn",p[0]);
    b.addEventListener("click",function(){ s.input.value=p[1]; s.out.textContent=p[1]+" MB"; upd(); });
    presets.appendChild(b); });
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(presets);
  el.appendChild(notice("","Quy ước dễ nhớ cho tiểu học: <b>1 KB ≈ 1.000 byte, 1 MB ≈ 1.000 KB, 1 GB ≈ 1.000 MB, 1 TB ≈ 1.000 GB</b>. Máy tính đếm chính xác theo 1.024, nên USB 16 GB cắm vào thường hiện khoảng 14,9 GB."));
};

/* 3.1 CPU */
M.cpu=function(el){
  var stage=h("div","stage");
  var steps=h("div","stepper");
  ["Lấy lệnh|Đọc lệnh từ RAM","Giải mã|Hiểu lệnh muốn gì","Thực thi|Tính toán, xử lí","Ghi kết quả|Trả về RAM/màn hình"]
  .forEach(function(t){ var p=t.split("|"); steps.appendChild(h("div","step","<b>"+p[0]+"</b>"+p[1])); });
  var st=stats([["—","Nhịp mỗi giây"],["—","Thời gian làm bài toán"],["—","Lệnh xử lí"]]);
  stage.appendChild(h("p",null,"CPU lặp lại chu trình 4 bước này hàng <b>tỉ lần mỗi giây</b>:"));
  stage.appendChild(steps); stage.appendChild(st.el);
  var ctl=h("div","controls");
  var s1=slider("Tốc độ đồng hồ",1,5,3,0.5,"GHz");
  var s2=slider("Bài toán cần",1,30,6,1,"tỉ lệnh");
  var cores=1;
  function upd(){ var ghz=+s1.input.value, task=+s2.input.value;
    st.set(0,(ghz*1e9).toLocaleString("vi-VN"));
    st.set(1,(task/(ghz*cores)).toFixed(2).replace(".",",")+" giây");
    st.set(2,fmt(task)+" tỉ lệnh"); }
  s1.input.addEventListener("input",upd); s2.input.addEventListener("input",upd);
  ctl.appendChild(s1.wrap); ctl.appendChild(s2.wrap);
  var row=h("div","btnrow"); row.appendChild(h("b",null,"Số nhân (lõi): "));
  row.appendChild(seg(["1 nhân","4 nhân","8 nhân"],function(i){ cores=[1,4,8][i]; upd(); }));
  var run=h("button","btn primary","Chạy chu trình");
  var idx=-1, timer=null;
  run.addEventListener("click",function(){
    if(timer){ clearInterval(timer); timer=null; run.textContent="Chạy chu trình"; return; }
    run.textContent="Dừng";
    timer=setInterval(function(){
      var kids=steps.children;
      for(var i=0;i<kids.length;i++) kids[i].className="step"+(i<idx?" done":"");
      idx=(idx+1)%4; kids[idx].className="step active";
    },520);
  });
  row.appendChild(run);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(row);
  el.appendChild(notice("","Nhiều nhân giống nhiều bạn cùng làm bài: việc chia được thì xong nhanh hơn, nhưng việc phải làm tuần tự thì thêm nhân cũng không giúp mấy."));
  upd();
};

/* 3.2 RAM */
M.ram=function(el){
  var stage=h("div","stage");
  var apps=[["Trình duyệt (10 tab)",2.4],["Phần mềm vẽ",1.0],["Trò chơi",3.2],["Họp trực tuyến",1.4],["Soạn thảo",0.5],["Phát nhạc",0.4]];
  var total=8, on=[true,false,false,false,true,false];
  var b=bar("RAM 8 GB — bàn làm việc");
  var speed=stats([["Mượt","Cảm giác sử dụng"],["0 GB","Đang dùng"],["8 GB","Còn trống"]]);
  var warn=notice("good","Bàn còn rộng: chuyển chương trình rất nhanh.");
  var grid=h("div","apps");
  function upd(){
    var used=0; on.forEach(function(v,i){ if(v)used+=apps[i][1]; });
    var pct=used/total*100;
    b.set(pct, used.toFixed(1).replace(".",",")+" / 8 GB");
    speed.set(1,used.toFixed(1).replace(".",",")+" GB");
    speed.set(2,Math.max(0,total-used).toFixed(1).replace(".",",")+" GB");
    if(used<=total*0.75){ speed.set(0,"Mượt"); warn.className="notice good"; warn.innerHTML="Bàn còn rộng: chuyển chương trình rất nhanh."; }
    else if(used<=total){ speed.set(0,"Chật"); warn.className="notice warn"; warn.innerHTML="Bàn sắp đầy: máy bắt đầu chậm khi chuyển chương trình."; }
    else { speed.set(0,"Rất chậm"); warn.className="notice bad";
      warn.innerHTML="RAM <b>đã đầy</b>! Máy phải mượn ổ cứng làm bàn phụ (bộ nhớ ảo) nên ì ạch hẳn. Hãy đóng bớt chương trình."; }
  }
  apps.forEach(function(a,i){
    var btn=h("button","appchip"+(on[i]?" on":""),a[0]+"<small>"+String(a[1]).replace(".",",")+" GB</small>");
    btn.addEventListener("click",function(){ on[i]=!on[i]; btn.className="appchip"+(on[i]?" on":""); upd(); });
    grid.appendChild(btn);
  });
  stage.appendChild(h("p",null,"<b>Bấm để mở/đóng chương trình</b> và xem bàn làm việc RAM đầy dần ra sao:"));
  stage.appendChild(grid);
  var wrap=h("div","stage"); wrap.appendChild(b.el); wrap.appendChild(speed.el); wrap.appendChild(warn);
  el.appendChild(stage); el.appendChild(wrap);
  el.appendChild(notice("","Tắt máy là <b>dọn sạch bàn RAM</b>: chương trình chưa lưu sẽ mất. Tệp đã lưu nằm an toàn trong ổ cứng (nút 3.3)."));
  upd();
};

/* 3.3 Ổ cứng */
M.disk=function(el){
  var stage=h("div","stage");
  var cap=256, used=120, kind="SSD";
  var b=bar("Ổ cứng 256 GB");
  var st=stats([["—","Đang dùng"],["—","Còn trống"],["—","Chép 10 GB mất"]]);
  function upd(){
    b.set(used/cap*100, fmt(used)+" / "+cap+" GB");
    st.set(0,fmt(used)+" GB"); st.set(1,fmt(Math.max(0,cap-used))+" GB");
    var speed=kind==="SSD"?500:110;
    st.set(2,"≈ "+Math.round(10240/speed)+" giây ("+kind+")");
  }
  stage.appendChild(b.el); stage.appendChild(st.el);
  var row=h("div","btnrow");
  [["Thêm 100 ảnh (+0,4 GB)",0.4],["Thêm video lớp (+8 GB)",8],["Cài trò chơi (+40 GB)",40],["Dọn Thùng rác (−15 GB)",-15],["Gỡ ứng dụng cũ (−25 GB)",-25]]
  .forEach(function(p){ var btn=h("button","btn",p[0]);
    btn.addEventListener("click",function(){ used=Math.max(20,Math.min(cap,used+p[1])); upd(); });
    row.appendChild(btn); });
  var row2=h("div","btnrow"); row2.appendChild(h("b",null,"Loại ổ: "));
  row2.appendChild(seg(["SSD (chip nhớ)","HDD (đĩa quay)"],function(i){ kind=i?"HDD":"SSD"; upd(); }));
  el.appendChild(stage); el.appendChild(row); el.appendChild(row2);
  el.appendChild(notice("","Ổ gần đầy không chỉ hết chỗ lưu: hệ điều hành cũng cần khoảng trống để làm việc, nên máy chậm dần. Giữ trống ít nhất <b>15–20%</b> dung lượng."));
  upd();
};

/* 3.4 Bo mạch */
M.board=function(el){
  var parts=[
   ["CPU","Bộ não xử lí","Cắm vào đế (socket) riêng, có quạt tản nhiệt phía trên. Nóng nhất trong thùng máy."],
   ["RAM","Bàn làm việc","Cắm vào khe dài bên cạnh CPU. Thêm thanh RAM là thêm chỗ làm việc."],
   ["Ổ SSD","Tủ hồ sơ","Cắm vào khe M.2 nhỏ hoặc nối bằng cáp SATA. Lưu tệp kể cả khi tắt máy."],
   ["Card đồ họa","Vẽ hình ảnh","Cắm vào khe PCIe dài. Máy học tập thường dùng đồ họa tích hợp sẵn trong CPU."],
   ["Cổng USB/HDMI","Cửa kết nối","Nằm ở cạnh sau bo mạch: cắm chuột, bàn phím, màn hình, USB."],
   ["Nguồn (PSU)","Cấp điện","Biến điện lưới thành các mức điện an toàn và chia cho mọi linh kiện."]];
  var stage=h("div","stage"); var grid=h("div","boardgrid"); var btns=[];
  var info=notice("","<b>Bấm vào từng linh kiện</b> trên bo mạch để xem nó làm nhiệm vụ gì và cắm ở đâu.");
  parts.forEach(function(p,i){
    var btn=h("button","part",p[0]+"<small>"+p[1]+"</small>");
    btn.addEventListener("click",function(){
      btns.forEach(function(x){x.className="part";}); btn.className="part on";
      info.innerHTML="<b>"+p[0]+" — "+p[1]+".</b> "+p[2];
    });
    btns.push(btn); grid.appendChild(btn);
  });
  stage.appendChild(h("p",null,"Bo mạch chủ là tấm mạch lớn nối mọi linh kiện thành một hệ thống:"));
  stage.appendChild(grid); stage.appendChild(info);
  el.appendChild(stage);
  el.appendChild(notice("warn","Chỉ quan sát, <b>không tự mở thùng máy ở trường</b> khi chưa được thầy cho phép. Tĩnh điện từ tay cũng có thể làm hỏng linh kiện."));
};

/* 3.5 Thiết bị vào/ra */
M.io=function(el){
  var items=[["Bàn phím","in"],["Chuột","in"],["Màn hình","out"],["Loa","out"],["Máy in","out"],
             ["Micrô","in"],["Màn hình cảm ứng","both"],["Máy quét (scan)","in"],["Tai nghe có mic","both"],["Máy chiếu","out"]];
  var stage=h("div","stage");
  var pool=h("div","apps"); var score=stats([["0 / "+items.length,"Phân loại đúng"],["—","Nhận xét"]]);
  var cols=h("div","sortgrid");
  var colEls={};
  [["in","Thiết bị VÀO"],["out","Thiết bị RA"],["both","CẢ VÀO VÀ RA"]].forEach(function(c){
    var col=h("div","sortcol","<h4>"+c[1]+"</h4>"); colEls[c[0]]=col; cols.appendChild(col);
  });
  var selected=null, done=0;
  function pick(btn,item){ selected={btn:btn,item:item};
    pool.querySelectorAll(".appchip").forEach(function(x){x.classList.remove("on");});
    btn.classList.add("on"); }
  items.forEach(function(it){
    var btn=h("button","appchip",it[0]);
    btn.addEventListener("click",function(){ pick(btn,it); });
    pool.appendChild(btn);
  });
  Object.keys(colEls).forEach(function(k){
    colEls[k].addEventListener("click",function(){
      if(!selected)return;
      var it=selected.item;
      if(it[1]===k){ selected.btn.remove();
        colEls[k].appendChild(h("div","filechip",it[0]+" ✓"));
        done++; score.set(0,done+" / "+items.length);
        score.set(1,done===items.length?"Xuất sắc!":"Đúng rồi!");
        selected=null;
      } else { score.set(1,"Chưa đúng, nghĩ theo chiều dữ liệu nhé"); }
    });
  });
  stage.appendChild(h("p",null,"<b>Bấm chọn một thiết bị</b>, rồi bấm vào cột phân loại đúng. Xét theo chiều dữ liệu đi vào hay ra khỏi máy."));
  stage.appendChild(pool); stage.appendChild(cols); stage.appendChild(score.el);
  el.appendChild(stage);
};

/* 3.6 Lắp máy */
M.build=function(el){
  var stage=h("div","stage");
  var opts={
   cpu:[["CPU yếu (2 nhân)",1.5,1],["CPU vừa (4 nhân)",3,2],["CPU mạnh (8 nhân)",6,3]],
   ram:[["RAM 4 GB",0.8,1],["RAM 8 GB",1.4,2],["RAM 16 GB",2.6,3]],
   disk:[["HDD 500 GB",0.9,1],["SSD 256 GB",1.2,3],["SSD 1 TB",2.4,3]]};
  var pick={cpu:1,ram:1,disk:1}, need="hoc";
  var needs={hoc:"Học tập, soạn thảo",ve:"Vẽ và làm video nhẹ",game:"Chơi game"};
  var st=stats([["—","Tổng chi phí"],["—","Đánh giá"],["—","Điểm cân bằng"]]);
  var verdict=notice("","");
  function upd(){
    var cost=opts.cpu[pick.cpu][1]+opts.ram[pick.ram][1]+opts.disk[pick.disk][1];
    var lv={cpu:opts.cpu[pick.cpu][2],ram:opts.ram[pick.ram][2],disk:opts.disk[pick.disk][2]};
    var min=Math.min(lv.cpu,lv.ram,lv.disk), max=Math.max(lv.cpu,lv.ram,lv.disk);
    var bal=10-(max-min)*2;
    st.set(0,cost.toFixed(1).replace(".",",")+" triệu"); st.set(2,bal+" / 10");
    var msg, cls="good";
    if(need==="hoc"&&lv.ram>=2&&lv.disk>=3&&cost<=7){ msg="Cấu hình hợp lí cho học tập: SSD nhanh, RAM đủ, chi phí vừa phải."; }
    else if(lv.disk===1){ msg="Ổ HDD là điểm nghẽn: máy mở chậm dù CPU mạnh. Ưu tiên SSD trước."; cls="warn"; }
    else if(lv.ram===1){ msg="RAM 4 GB quá chật: mở vài chương trình là chậm. Nâng RAM lên 8 GB."; cls="warn"; }
    else if(cost>9&&need==="hoc"){ msg="Mạnh nhưng lãng phí cho nhu cầu học tập; số tiền thừa nên để dành nâng cấp sau."; cls="warn"; }
    else if(need==="game"){ msg="Chơi game còn cần card đồ họa rời — cấu hình này mới là nền tảng CPU/RAM/ổ cứng."; cls=""; }
    else msg="Cấu hình cân bằng, dùng tốt cho nhu cầu đã chọn.";
    st.set(1,cls==="good"?"Hợp lí":cls==="warn"?"Cần chỉnh":"Tạm ổn");
    verdict.className="notice "+cls; verdict.innerHTML="<b>"+needs[need]+":</b> "+msg;
  }
  function group(label,key){
    var row=h("div","btnrow"); row.appendChild(h("b",null,label+": "));
    var s=seg(opts[key].map(function(o){return o[0];}),function(i){ pick[key]=i; upd(); });
    s.querySelectorAll("button")[pick[key]].click();
    row.appendChild(s); return row;
  }
  var needRow=h("div","btnrow"); needRow.appendChild(h("b",null,"Nhu cầu: "));
  needRow.appendChild(seg(["Học tập","Vẽ / video nhẹ","Chơi game"],function(i){ need=["hoc","ve","game"][i]; upd(); }));
  stage.appendChild(needRow);
  stage.appendChild(group("CPU","cpu")); stage.appendChild(group("RAM","ram")); stage.appendChild(group("Ổ cứng","disk"));
  stage.appendChild(st.el); stage.appendChild(verdict);
  el.appendChild(stage);
  el.appendChild(notice("","Nguyên tắc lắp máy: <b>cân bằng theo nhu cầu</b>. Một linh kiện quá yếu kéo cả máy chậm; linh kiện quá mạnh so với nhu cầu là lãng phí."));
  upd();
};

/* 4.1 Khởi động */
M.boot=function(el){
  var stage=h("div","stage");
  var steps=h("div","stepper");
  ["1. Bật nguồn|Điện vào bo mạch","2. Tự kiểm tra|CPU, RAM, ổ cứng","3. Nạp hệ điều hành|Từ ổ cứng vào RAM","4. Màn hình chính|Sẵn sàng đăng nhập"]
  .forEach(function(t){ var p=t.split("|"); steps.appendChild(h("div","step","<b>"+p[0]+"</b>"+p[1])); });
  var log=notice("","Bấm <b>Bật máy</b> để xem từng bước khởi động.");
  var fault=false, timer=null;
  var btn=h("button","btn primary","Bật máy");
  var faultBtn=h("button","btn","Giả lập lỗi: lỏng RAM");
  faultBtn.addEventListener("click",function(){ fault=!fault;
    faultBtn.textContent=fault?"Đã lỏng RAM — bấm để cắm lại":"Giả lập lỗi: lỏng RAM"; });
  btn.addEventListener("click",function(){
    if(timer)return; var kids=steps.children; var i=0;
    for(var k=0;k<kids.length;k++)kids[k].className="step";
    btn.disabled=true;
    timer=setInterval(function(){
      if(i>0)kids[i-1].className="step done";
      if(fault&&i===1){ kids[1].className="step active";
        log.className="notice bad";
        log.innerHTML="<b>Dừng ở bước tự kiểm tra:</b> máy kêu bíp, màn hình đen vì không nhận RAM. Kỹ sư kiểm tra lại thanh RAM trước tiên.";
        clearInterval(timer); timer=null; btn.disabled=false; return; }
      if(i>=kids.length){ log.className="notice good";
        log.innerHTML="<b>Khởi động xong!</b> Hệ điều hành đã nằm trong RAM và điều khiển toàn bộ máy.";
        clearInterval(timer); timer=null; btn.disabled=false; return; }
      kids[i].className="step active";
      log.className="notice"; log.innerHTML="Đang thực hiện: <b>"+kids[i].querySelector("b").textContent+"</b>…";
      i++;
    },850);
  });
  stage.appendChild(steps); stage.appendChild(log);
  var row=h("div","btnrow"); row.appendChild(btn); row.appendChild(faultBtn);
  el.appendChild(stage); el.appendChild(row);
};

/* 4.2 Tệp & thư mục */
M.files=function(el){
  var data={"Bài làm":["Bai1-TinHoc.docx","Tranh-ve-cua-em.png"],
            "Ảnh lớp":["Anh-khai-giang.jpg","Anh-the-thao.jpg","Anh-sinh-nhat.jpg"],
            "Âm nhạc":["Bai-hat-lop.mp3"],
            "Thùng rác":[]};
  var cur="Bài làm";
  var stage=h("div","stage");
  var path=h("div","pathline","");
  var ex=h("div","explorer"); var folders=h("div","folders"); var list=h("div","filelist");
  var fbtns={};
  function render(){
    path.textContent="Máy tính / "+cur+(data[cur].length?"  ("+data[cur].length+" tệp)":"  (trống)");
    Object.keys(fbtns).forEach(function(k){ fbtns[k].className="folderbtn"+(k===cur?" on":""); });
    list.innerHTML="";
    if(!data[cur].length)list.appendChild(h("p",null,"Thư mục trống."));
    data[cur].forEach(function(f){
      var chip=h("div","filechip",f);
      if(cur!=="Thùng rác"){
        var del=h("button",null,"Xóa"); del.title="Đưa vào Thùng rác";
        del.addEventListener("click",function(){
          data[cur]=data[cur].filter(function(x){return x!==f;});
          data["Thùng rác"].push(f); render(); });
        chip.appendChild(del);
      } else {
        var res=h("button",null,"Khôi phục"); res.style.color="var(--good)";
        res.addEventListener("click",function(){
          data["Thùng rác"]=data["Thùng rác"].filter(function(x){return x!==f;});
          data["Bài làm"].push(f); render(); });
        chip.appendChild(res);
      }
      list.appendChild(chip);
    });
  }
  Object.keys(data).forEach(function(k){
    var b=h("button","folderbtn",k);
    b.addEventListener("click",function(){ cur=k; render(); });
    fbtns[k]=b; folders.appendChild(b);
  });
  ex.appendChild(folders); ex.appendChild(list);
  stage.appendChild(path); stage.appendChild(ex);
  var row=h("div","btnrow");
  var add=h("button","btn primary","Tạo tệp bài mới");
  var n=2;
  add.addEventListener("click",function(){ n++; data["Bài làm"].push("Bai"+n+"-TinHoc.docx"); cur="Bài làm"; render(); });
  var search=h("input","txtin"); search.type="text"; search.placeholder="Tìm tệp theo tên… (thử gõ: Anh)";
  search.style.maxWidth="340px";
  var found=notice("","Gõ tên để tìm tệp trong mọi thư mục — máy tính tìm theo tên và đường dẫn.");
  search.addEventListener("input",function(){
    var q=search.value.trim().toLowerCase(); if(!q)return;
    var hits=[];
    Object.keys(data).forEach(function(k){ data[k].forEach(function(f){
      if(f.toLowerCase().indexOf(q)>=0)hits.push("Máy tính / "+k+" / "+f); }); });
    found.innerHTML=hits.length?("<b>Tìm thấy:</b><br>"+hits.join("<br>")):"Không tìm thấy tệp nào khớp. Kiểm tra lại chính tả tên tệp nhé.";
  });
  row.appendChild(add); row.appendChild(search);
  el.appendChild(stage); el.appendChild(row); el.appendChild(found);
  el.appendChild(notice("","Đặt tên tệp rõ ràng (môn – bài – tên em) và xếp vào thư mục theo môn học: cuối kì tìm lại trong vài giây."));
  render();
};

/* 4.3 Tiến trình */
M.process=function(el){
  var stage=h("div","stage");
  var procs=[["Trình duyệt",18,1.8],["Phần mềm vẽ",8,0.9],["Trò chơi",45,2.6],["Phát nhạc",3,0.3]];
  var hung=-1;
  var cpuB=bar("CPU đang dùng"), ramB=bar("RAM đang dùng (8 GB)");
  var grid=h("div","wingrid"); var wins=[];
  var log=notice("","Mở <b>Trình quản lí tác vụ</b> trong đầu: chương trình nào chiếm nhiều tài nguyên nhất?");
  function upd(){
    var cpu=6, ram=1.2;
    procs.forEach(function(p,i){ if(wins[i].alive){ cpu+=p[1]; ram+=p[2]; } });
    if(hung>=0&&wins[hung].alive)cpu+=40;
    cpuB.set(Math.min(100,cpu),Math.min(100,cpu)+"%");
    ramB.set(ram/8*100,ram.toFixed(1).replace(".",",")+" / 8 GB");
  }
  procs.forEach(function(p,i){
    var w=h("div","win");
    w.innerHTML="<div class='bar-top'><span class='dots'><i style='background:#ef4444'></i><i style='background:#f59e0b'></i><i style='background:#22c55e'></i></span>"+p[0]+"</div>"+
      "<div class='body'>CPU "+p[1]+"% · RAM "+String(p[2]).replace(".",",")+" GB</div>";
    var kill=h("button","btn","Kết thúc tiến trình");
    kill.style.margin="0 14px 14px";
    var rec={el:w,alive:true};
    kill.addEventListener("click",function(){
      rec.alive=false; w.style.opacity=".35";
      w.querySelector(".body").textContent="Đã đóng. Tài nguyên được trả lại cho máy.";
      kill.disabled=true; if(hung===i)hung=-1;
      log.className="notice good"; log.innerHTML="Đã kết thúc <b>"+p[0]+"</b>. Các chương trình khác vẫn chạy bình thường.";
      upd();
    });
    w.appendChild(kill); wins.push(rec); grid.appendChild(w);
  });
  var hang=h("button","btn","Giả lập: trò chơi bị treo");
  hang.addEventListener("click",function(){
    if(!wins[2].alive){ log.className="notice warn"; log.innerHTML="Trò chơi đã đóng rồi. Hãy tải lại trang để thử lại từ đầu."; return; }
    hung=2; wins[2].el.querySelector(".body").innerHTML="<b>Không đáp ứng…</b> CPU vọt lên, bấm chuột không phản hồi.";
    log.className="notice bad"; log.innerHTML="Trò chơi treo và chiếm CPU. Hãy <b>kết thúc riêng tiến trình đó</b> thay vì tắt cả máy.";
    upd();
  });
  stage.appendChild(grid);
  var wrap=h("div","stage"); wrap.appendChild(cpuB.el); wrap.appendChild(ramB.el); wrap.appendChild(log);
  var row=h("div","btnrow"); row.appendChild(hang);
  el.appendChild(stage); el.appendChild(wrap); el.appendChild(row); upd();
};

/* 4.4 Phân quyền */
M.permission=function(el){
  var stage=h("div","stage");
  var perms=[["Máy ảnh",false,"Chụp ảnh bài làm"],["Micrô",false,"Thu âm đọc bài"],
             ["Vị trí",false,"Biết em đang ở đâu"],["Danh bạ",false,"Đọc số điện thoại người thân"],
             ["Tệp của em",true,"Mở và lưu bài làm"]];
  var risk=bar("Mức rủi ro riêng tư");
  var verdict=notice("","");
  function upd(){
    var score=0; perms.forEach(function(p){ if(p[1])score+=p[0]==="Tệp của em"?1:2; });
    var pct=Math.min(100,score*14);
    risk.set(pct, pct<25?"Thấp":pct<55?"Trung bình":"Cao");
    var extra=perms.filter(function(p){return p[1]&&p[0]!=="Tệp của em";}).map(function(p){return p[0];});
    if(!extra.length){ verdict.className="notice good";
      verdict.innerHTML="Ứng dụng <b>vẽ tranh</b> chỉ cần quyền tệp để lưu tranh. Cấp đúng quyền tối thiểu là an toàn nhất."; }
    else { verdict.className="notice warn";
      verdict.innerHTML="Ứng dụng vẽ tranh đang được cấp thêm: <b>"+extra.join(", ")+"</b>. Nó có thật sự cần những quyền này không?"; }
  }
  stage.appendChild(h("p",null,"Ứng dụng <b>“Vẽ tranh vui”</b> xin các quyền sau. Em bật/tắt để quyết định cấp quyền nào:"));
  perms.forEach(function(p){
    var row=h("div","switchrow","<span>"+p[0]+" <small style='color:var(--muted)'>— "+p[2]+"</small></span>");
    var sw=h("button","switch"+(p[1]?" on":"")); sw.setAttribute("aria-label","Quyền "+p[0]);
    sw.addEventListener("click",function(){ p[1]=!p[1]; sw.className="switch"+(p[1]?" on":""); upd(); });
    row.appendChild(sw); stage.appendChild(row);
  });
  stage.appendChild(risk.el); stage.appendChild(verdict);
  el.appendChild(stage); upd();
};

/* 4.5 Lỗi hệ thống */
M.errors=function(el){
  var cases=[
   ["“Ổ đĩa đầy. Không thể lưu tệp.”",["Dọn tệp lớn và Thùng rác","Đổi mật khẩu","Tăng độ sáng màn hình"],0,
    "Hết chỗ lưu trữ: giải phóng dung lượng rồi lưu lại."],
   ["“Mật khẩu không đúng. Thử lại.”",["Gõ lại chậm rãi, kiểm tra phím Caps Lock","Tháo ổ cứng","Cài lại trò chơi"],0,
    "Sai mật khẩu thường do gõ nhầm hoặc bật Caps Lock."],
   ["“Không có kết nối Internet.”",["Kiểm tra dây mạng / Wi-Fi rồi thử lại","Xóa thư mục bài làm","Đổi hình nền"],0,
    "Mất mạng: kiểm tra kết nối vật lí trước, rồi mới nghĩ đến lỗi phần mềm."],
   ["“Chương trình không đáp ứng.”",["Chờ vài giây, nếu vẫn treo thì kết thúc tiến trình","Rút phích điện ngay","Bấm chuột thật nhanh nhiều lần"],0,
    "Chương trình treo: chờ, rồi kết thúc riêng tiến trình đó bằng trình quản lí tác vụ."]];
  var idx=0, score=0;
  var stage=h("div","stage");
  var head=h("p",null,""); var msg=h("div","notice bad",""); msg.style.fontSize="19px";
  var opts=h("div","opts"); var fb=h("div","explain");
  var next=h("button","btn primary","Thông báo tiếp theo"); next.style.display="none";
  function render(){
    head.innerHTML="<b>Ca "+(idx+1)+" / "+cases.length+"</b> · Đúng: "+score;
    msg.textContent=cases[idx][0]; opts.innerHTML=""; fb.className="explain"; next.style.display="none";
    var order=[0,1,2].sort(function(){return Math.random()-0.5;});
    order.forEach(function(oi){
      var b=h("button","opt",cases[idx][1][oi]);
      b.addEventListener("click",function(){
        var right=oi===cases[idx][2];
        b.className="opt "+(right?"right":"wrong");
        if(right){ score++; head.innerHTML="<b>Ca "+(idx+1)+" / "+cases.length+"</b> · Đúng: "+score; }
        fb.className="explain show";
        fb.innerHTML=(right?"<b class='ok'>Đúng rồi!</b> ":"<b class='no'>Chưa đúng.</b> ")+cases[idx][3];
        opts.querySelectorAll(".opt").forEach(function(x){x.disabled=true;});
        next.style.display="inline-flex";
        next.textContent=idx===cases.length-1?"Xem kết quả":"Thông báo tiếp theo";
      });
      opts.appendChild(b);
    });
  }
  next.addEventListener("click",function(){
    if(idx===cases.length-1){
      msg.className="notice good";
      msg.innerHTML="<b>Hoàn thành!</b> Em xử lí đúng "+score+"/"+cases.length+" thông báo lỗi. Đọc kĩ thông báo là đã biết nửa nguyên nhân.";
      opts.innerHTML=""; fb.className="explain"; next.style.display="none"; return;
    }
    idx++; render();
  });
  stage.appendChild(head); stage.appendChild(msg); stage.appendChild(opts);
  stage.appendChild(fb);
  var row=h("div","btnrow"); row.appendChild(next);
  el.appendChild(stage); el.appendChild(row); render();
};

/* 4.6 Tắt máy */
M.shutdown=function(el){
  var stage=h("div","stage");
  var saved=false;
  var doc=h("div","win","<div class='bar-top'><span class='dots'><i style='background:#ef4444'></i><i style='background:#f59e0b'></i><i style='background:#22c55e'></i></span>Tranh-ve-cua-em.png</div><div class='body'>Em vừa vẽ xong một bức tranh rất đẹp…</div>");
  var status=notice("warn","Tranh <b>chưa được lưu</b>. Chuông hết tiết sắp reo!");
  var save=h("button","btn primary","Lưu tranh");
  save.addEventListener("click",function(){ saved=true; save.disabled=true; save.textContent="Đã lưu";
    status.className="notice good"; status.innerHTML="Tranh đã lưu vào ổ cứng. Giờ tắt máy kiểu nào cũng an toàn."; });
  stage.appendChild(doc); stage.appendChild(status);
  var row=h("div","btnrow"); row.appendChild(save);
  [["Chế độ ngủ","Máy giữ nguyên trạng thái trong RAM, tốn ít điện, mở lên là dùng tiếp ngay. Hợp khi nghỉ giải lao ngắn."],
   ["Khởi động lại","Đóng hết chương trình rồi bật lại từ đầu. Hợp khi máy chậm, vừa cài phần mềm mới."],
   ["Tắt máy","Đóng hết chương trình, ngắt điện hoàn toàn. Hợp khi kết thúc buổi học."],
   ["Rút phích điện","Nguy hiểm: dữ liệu đang ghi có thể hỏng, hệ điều hành dễ lỗi. Chỉ dùng khi máy treo cứng không còn cách nào."]]
  .forEach(function(o){
    var b=h("button","btn",o[0]);
    b.addEventListener("click",function(){
      if(!saved&&o[0]!=="Chế độ ngủ"){
        status.className="notice bad";
        status.innerHTML="<b>"+o[0]+":</b> tranh chưa lưu sẽ <b>mất</b> vì RAM bị xóa khi mất điện. Hãy lưu trước đã!";
      } else {
        status.className="notice "+(o[0]==="Rút phích điện"?"warn":"good");
        status.innerHTML="<b>"+o[0]+":</b> "+o[1];
      }
    });
    row.appendChild(b);
  });
  el.appendChild(stage); el.appendChild(row);
};

/* 9.3 Trạm chẩn đoán */
M.diagnose=function(el, ctx){
  var cases=ctx.cases, idx=0, score=0, stage2=false;
  var stage=h("div","stage");
  var head=h("p",null,""); var sym=h("div","notice warn",""); sym.style.fontSize="18.5px";
  var q=h("h3",null,"Nguyên nhân khả nghi nhất là gì?");
  var opts=h("div","opts"); var fb=h("div","explain");
  var next=h("button","btn primary","Ca tiếp theo"); next.style.display="none";
  function render(){
    head.innerHTML="<b>Ca bệnh "+(idx+1)+" / "+cases.length+"</b> · Chẩn đoán đúng: "+score;
    sym.innerHTML="<b>Triệu chứng:</b> "+cases[idx].symptom;
    opts.innerHTML=""; fb.className="explain"; next.style.display="none";
    cases[idx].causes.forEach(function(c,ci){
      var b=h("button","opt",c);
      b.addEventListener("click",function(){
        var right=ci===cases[idx].answer;
        b.className="opt "+(right?"right":"wrong");
        if(right)score++;
        head.innerHTML="<b>Ca bệnh "+(idx+1)+" / "+cases.length+"</b> · Chẩn đoán đúng: "+score;
        fb.className="explain show";
        fb.innerHTML=(right?"<b class='ok'>Chẩn đoán đúng!</b> ":"<b class='no'>Chưa đúng nguyên nhân.</b> ")+
          "<b>Cách sửa:</b> "+cases[idx].fix+
          " <a href='"+ctx.href(cases[idx].link)+"'>Ôn lại nút "+cases[idx].link+" →</a>";
        opts.querySelectorAll(".opt").forEach(function(x){x.disabled=true;});
        next.style.display="inline-flex";
        next.textContent=idx===cases.length-1?"Xem kết quả trạm":"Ca tiếp theo";
      });
      opts.appendChild(b);
    });
  }
  next.addEventListener("click",function(){
    if(idx===cases.length-1){
      sym.className="notice good";
      sym.innerHTML="<b>Trạm chẩn đoán hoàn thành!</b> Em đoán đúng nguyên nhân "+score+"/"+cases.length+" ca. "+
        (score>=6?"Tư duy kỹ sư hệ thống rất tốt!":score>=4?"Khá tốt — ôn lại các nút liên kết ở từng ca nhé.":"Hãy đi lại các miền Dữ liệu, Phần cứng, Hệ điều hành rồi thử lại.");
      opts.innerHTML=""; fb.className="explain"; next.style.display="none"; q.textContent="Kết quả";
      if(ctx.onDone)ctx.onDone(score,cases.length);
      return;
    }
    idx++; render();
  });
  stage.appendChild(head); stage.appendChild(sym); stage.appendChild(q);
  stage.appendChild(opts); stage.appendChild(fb);
  var row=h("div","btnrow"); row.appendChild(next);
  el.appendChild(stage); el.appendChild(row); render();
};

/* ---------- Giai đoạn 2: Mạng và Internet (6.x) + An toàn số (7.x) ---------- */
function pickRow(options,onPick){
  var el=h("div","opts"); var btns=[];
  options.forEach(function(o,i){ var b=h("button","opt",o);
    b.addEventListener("click",function(){ btns.forEach(function(x){x.classList.remove("sel");});
      b.classList.add("sel"); onPick(i,b); });
    btns.push(b); el.appendChild(b); });
  return el;
}
function flowBox(items){ /* [[title,sub,cls],...] */
  var el=h("div","flowbox");
  items.forEach(function(it,i){
    if(i)el.appendChild(h("span","flowarrow","→"));
    el.appendChild(h("div","flownode "+(it[2]||""),"<b>"+it[0]+"</b><small>"+(it[1]||"")+"</small>"));
  });
  return el;
}


function svgBox(inner,label){var d=h("div","svgwrap");d.setAttribute("role","img");d.setAttribute("aria-label",label||"Hình mô hình");
 d.innerHTML="<svg viewBox='0 0 720 260' xmlns='http://www.w3.org/2000/svg'>"+inner+"</svg>";return d;}
function circuitSvg(closed,sw1,sw2,broken){
 var col=closed?"#16a34a":"#94a3b8";
 return svgBox("<rect x='70' y='45' width='580' height='165' rx='24' fill='none' stroke='"+col+"' stroke-width='8' "+(broken?"stroke-dasharray='18 14'":"")+"/>" +
 "<circle cx='360' cy='45' r='34' fill='"+(closed?"#facc15":"#e5e7eb")+"' stroke='#92400e' stroke-width='5'/><text x='360' y='52' text-anchor='middle' font-size='22' font-weight='900'>ĐÈN</text>"+
 "<rect x='55' y='105' width='58' height='80' rx='10' fill='#334155'/><text x='84' y='150' text-anchor='middle' fill='white' font-size='20' font-weight='900'>PIN</text>"+
 "<line x1='220' y1='210' x2='"+(sw1?300:285)+"' y2='"+(sw1?210:165)+"' stroke='#0f766e' stroke-width='9' stroke-linecap='round'/><circle cx='220' cy='210' r='10' fill='#0f766e'/><circle cx='305' cy='210' r='10' fill='#0f766e'/><text x='262' y='242' text-anchor='middle' font-size='19' font-weight='800'>Công tắc 1</text>"+
 "<line x1='420' y1='210' x2='"+(sw2?500:485)+"' y2='"+(sw2?210:165)+"' stroke='#7c3aed' stroke-width='9' stroke-linecap='round'/><circle cx='420' cy='210' r='10' fill='#7c3aed'/><circle cx='505' cy='210' r='10' fill='#7c3aed'/><text x='462' y='242' text-anchor='middle' font-size='19' font-weight='800'>Công tắc 2</text>"+
 (broken?"<text x='650' y='135' text-anchor='middle' font-size='28' font-weight='900' fill='#dc2626'>ĐỨT</text>":""),
 "Sơ đồ mạch điện vòng kín có pin, hai công tắc và bóng đèn");}
function logicSvg(A,B,o,gateName){
 function wire(y,on,label){return "<line x1='90' y1='"+y+"' x2='285' y2='"+y+"' stroke='"+(on?"#16a34a":"#94a3b8")+"' stroke-width='8'/><circle cx='70' cy='"+y+"' r='28' fill='"+(on?"#bbf7d0":"#e5e7eb")+"'/><text x='70' y='"+(y+7)+"' text-anchor='middle' font-size='22' font-weight='900'>"+label+"="+(on?1:0)+"</text>";}
 return svgBox(wire(75,A,"A")+wire(185,B,"B")+"<path d='M285 45 L455 45 Q545 130 455 215 L285 215 Z' fill='#dbeafe' stroke='#2563eb' stroke-width='6'/><text x='390' y='138' text-anchor='middle' font-size='27' font-weight='900'>"+gateName+"</text>"+
 "<line x1='520' y1='130' x2='635' y2='130' stroke='"+(o?"#16a34a":"#dc2626")+"' stroke-width='9'/><circle cx='665' cy='130' r='32' fill='"+(o?"#facc15":"#fee2e2")+"'/><text x='665' y='138' text-anchor='middle' font-size='24' font-weight='900'>"+(o?1:0)+"</text>",
 "Sơ đồ cổng logic với hai đầu vào và đầu ra");}
function boardSvg(parts){
 var names={cpu:"CPU",ram:"RAM",ssd:"SSD",psu:"NGUỒN",cable:"DÂY PHỤ",screen:"MÀN HÌNH"};
 var keys=Object.keys(parts); var inner="<rect x='35' y='25' width='650' height='210' rx='24' fill='#14532d'/>";
 keys.forEach(function(k,i){var x=65+(i%3)*215,y=55+Math.floor(i/3)*95,on=parts[k];
  inner+="<rect x='"+x+"' y='"+y+"' width='175' height='68' rx='14' fill='"+(on?"#dcfce7":"#fee2e2")+"' stroke='"+(on?"#16a34a":"#dc2626")+"' stroke-width='5'/><text x='"+(x+87)+"' y='"+(y+42)+"' text-anchor='middle' font-size='21' font-weight='900'>"+names[k]+"</text>";});
 return svgBox(inner,"Sơ đồ bo mạch lắp linh kiện");}
function netSvg(sw,cable,printer,internet){
 var desks=""; for(var i=0;i<8;i++){var x=55+i*82,on=sw&&(cable||i<6);
  desks+="<rect x='"+x+"' y='165' width='58' height='42' rx='8' fill='"+(on?"#bbf7d0":"#fee2e2")+"' stroke='"+(on?"#16a34a":"#dc2626")+"' stroke-width='4'/><line x1='"+(x+29)+"' y1='165' x2='360' y2='105' stroke='"+(on?"#16a34a":"#cbd5e1")+"' stroke-width='3'/>";}
 return svgBox("<circle cx='360' cy='72' r='42' fill='"+(sw?"#dbeafe":"#fee2e2")+"' stroke='#2563eb' stroke-width='6'/><text x='360' y='80' text-anchor='middle' font-size='19' font-weight='900'>SWITCH</text>"+
 "<rect x='555' y='35' width='130' height='62' rx='14' fill='"+(printer&&sw?"#fef3c7":"#e5e7eb")+"'/><text x='620' y='73' text-anchor='middle' font-size='20' font-weight='900'>MÁY IN</text>"+
 "<circle cx='105' cy='66' r='38' fill='"+(internet&&sw?"#cffafe":"#e5e7eb")+"'/><text x='105' y='73' text-anchor='middle' font-size='17' font-weight='900'>INTERNET</text>"+desks,
 "Sơ đồ mạng lớp học với bộ chuyển mạch, máy in, Internet và dãy máy");}

/* 6.1 Mạng máy tính */
M.network=function(el){
  var state={switchOn:true,printer:true,internet:false};
  var stage=h("div","stage");
  var view=h("div"); var note=notice("","");
  var st=stats([["—","Máy in dùng chung"],["—","Chia sẻ tệp trong lớp"],["—","Internet"]]);
  function render(msg){
    view.innerHTML="";
    view.appendChild(flowBox([
      ["Máy của em","192.168.1.12",""],
      ["Bộ chuyển mạch",state.switchOn?"đang bật":"đang tắt",state.switchOn?"ok":"bad"],
      ["Máy in lớp",state.printer?"sẵn sàng":"mất kết nối",state.printer&&state.switchOn?"ok":"bad"],
      ["Internet",state.internet?"có đường ra":"chưa nối",state.internet&&state.switchOn?"ok":"warn"]]));
    var canPrint=state.switchOn&&state.printer;
    st.set(0,canPrint?"In được":"Không in được");
    st.set(1,state.switchOn?"Chia sẻ được":"Bị cô lập");
    st.set(2,state.switchOn&&state.internet?"Vào được":"Chưa vào được");
    note.className="notice "+(canPrint?"good":"bad");
    note.innerHTML=msg||(canPrint?
      "Lệnh in đi từ máy của em qua <b>bộ chuyển mạch</b> tới máy in dùng chung. Internet tắt vẫn in nội bộ được.":
      "Đường đi bị đứt ở "+(!state.switchOn?"<b>bộ chuyển mạch</b>":"<b>máy in</b>")+". Hãy sửa đúng chỗ đứt rồi gửi lại lệnh in.");
  }
  var ctl=h("div","controls");
  [["switchOn","Bộ chuyển mạch"],["printer","Máy in nối mạng"],["internet","Đường Internet"]].forEach(function(it){
    var b=h("button","btn",it[1]+": "+(state[it[0]]?"Bật":"Tắt"));
    b.addEventListener("click",function(){ state[it[0]]=!state[it[0]];
      b.textContent=it[1]+": "+(state[it[0]]?"Bật":"Tắt"); render(); });
    ctl.appendChild(b);
  });
  var print=h("button","btn primary","Gửi lệnh in bài làm");
  print.addEventListener("click",function(){
    render(state.switchOn&&state.printer?
      "<b>In thành công!</b> Cả lớp dùng chung một máy in nhờ mạng nội bộ, không cần mỗi máy một máy in.":
      "<b>Lệnh in không tới nơi.</b> Kiểm tra từng chặng: máy của em → bộ chuyển mạch → máy in.");
  });
  ctl.appendChild(print);
  stage.appendChild(h("p",null,"<b>Bật/tắt từng thiết bị</b> rồi gửi lệnh in. Quan sát chặng nào làm cả lớp mất máy in."));
  stage.appendChild(view); stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note); render();
};

/* 6.2 Gói tin và tuyến đường */
M.packets=function(el){
  var size=250, broken=false;
  var stage=h("div","stage"); var view=h("div"); var note=notice("","");
  var st=stats([["0","Gói tin"],["0 KB","Mỗi gói"],["—","Tuyến đường"]]);
  function render(){
    var n=Math.ceil(1000/size);
    view.innerHTML="";
    var grid=h("div","packetgrid");
    for(var i=0;i<n;i++)grid.appendChild(h("span","packet"+(broken&&i%3===1?" reroute":""),(i+1)));
    view.appendChild(grid);
    view.appendChild(flowBox([["Ảnh 1.000 KB","chia nhỏ",""],
      [broken?"Đường vòng B":"Đường chính A",broken?"tuyến A bị đứt":"nhanh nhất",broken?"warn":"ok"],
      ["Máy bạn","ghép đúng thứ tự","ok"]]));
    st.set(0,n); st.set(1,size+" KB"); st.set(2,broken?"Đi vòng, chậm hơn":"Đường chính");
    note.className="notice "+(broken?"warn":"good");
    note.innerHTML=broken?
      "Một tuyến bị đứt, các gói <b>tự tìm đường vòng</b> và vẫn tới nơi. Mỗi gói mang số thứ tự nên máy nhận ghép lại đúng ảnh.":
      "Ảnh được chia thành <b>"+n+" gói</b>, mỗi gói có địa chỉ đến và số thứ tự. Gói nhỏ đi len lỏi qua mạng dễ hơn một khối lớn.";
  }
  var ctl=h("div","controls");
  var s=slider("Kích thước mỗi gói",50,500,250,50,"KB");
  s.input.addEventListener("input",function(){ size=+s.input.value; render(); });
  ctl.appendChild(s.wrap);
  var br=h("button","btn","Làm đứt tuyến chính");
  br.addEventListener("click",function(){ broken=!broken;
    br.textContent=broken?"Nối lại tuyến chính":"Làm đứt tuyến chính"; render(); });
  ctl.appendChild(br);
  stage.appendChild(h("p",null,"<b>Kéo kích thước gói</b> và thử làm đứt tuyến chính. Ảnh có tới nơi không?"));
  stage.appendChild(view); stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note); render();
};

/* 6.3 DNS */
M.dns=function(el){
  var book={"truonghoc.edu.vn":"203.0.113.15","thuvien.edu.vn":"203.0.113.40","cosputer.example":"198.51.100.7"};
  var cache={};
  var stage=h("div","stage"); var view=h("div"); var note=notice("","");
  var st=stats([["0","Lần hỏi DNS"],["—","Địa chỉ tìm được"],["—","Nguồn trả lời"]]);
  var asks=0;
  function lookup(name){
    var hit=!!cache[name];
    if(!hit){ asks++; cache[name]=book[name]; }
    view.innerHTML="";
    view.appendChild(flowBox([["Em gõ",name,""],
      [hit?"Bộ nhớ đệm":"Máy chủ DNS",hit?"đã nhớ sẵn":"tra danh bạ",hit?"ok":"warn"],
      ["Máy chủ web",book[name],"ok"]]));
    st.set(0,asks); st.set(1,book[name]); st.set(2,hit?"Bộ nhớ đệm":"DNS");
    note.className="notice good";
    note.innerHTML=hit?
      "Lần này máy <b>nhớ sẵn trong bộ nhớ đệm</b> nên không cần hỏi DNS nữa — nhanh hơn.":
      "DNS dịch tên dễ nhớ <b>"+name+"</b> thành địa chỉ số <b>"+book[name]+"</b> để máy tính tìm đúng máy chủ.";
  }
  var ctl=h("div","controls");
  Object.keys(book).forEach(function(name){
    var b=h("button","btn","Mở "+name);
    b.addEventListener("click",function(){ lookup(name); });
    ctl.appendChild(b);
  });
  var wrong=h("button","btn","Gõ sai: truonghoc.edu.com");
  wrong.addEventListener("click",function(){
    view.innerHTML=""; view.appendChild(flowBox([["Em gõ","truonghoc.edu.com","bad"],
      ["Máy chủ DNS","không có tên này","bad"],["Kết quả","không mở được","bad"]]));
    st.set(1,"Không tìm thấy"); st.set(2,"DNS");
    note.className="notice bad";
    note.innerHTML="Sai một chữ trong tên miền là DNS tra ra <b>địa chỉ khác hoặc không có</b>. Đây cũng là cách trang giả mạo đánh lừa: tên gần giống trang thật.";
  });
  ctl.appendChild(wrong);
  stage.appendChild(h("p",null,"<b>Bấm mở một trang</b>, rồi mở lại lần nữa để thấy bộ nhớ đệm giúp nhanh thế nào."));
  stage.appendChild(view); stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note); lookup("truonghoc.edu.vn");
};

/* 6.4 Website và máy chủ */
M.webserver=function(el){
  var serverOn=true, cache=false;
  var stage=h("div","stage"); var view=h("div"); var note=notice("","");
  var st=stats([["—","Máy chủ"],["—","Bản sao trong máy em"],["—","Trang hiển thị"]]);
  function render(msg,cls){
    view.innerHTML="";
    view.appendChild(flowBox([["Trình duyệt","xin trang web",""],
      ["Máy chủ",serverOn?"luôn bật, gửi bản sao":"đang tắt",serverOn?"ok":"bad"],
      ["Màn hình của em",cache?"có bản sao cũ":"chưa có gì",cache?"warn":""]]));
    st.set(0,serverOn?"Đang bật":"Đang tắt");
    st.set(1,cache?"Có":"Chưa có");
    st.set(2,serverOn||cache?"Xem được":"Không xem được");
    note.className="notice "+(cls||"");
    note.innerHTML=msg;
  }
  var ctl=h("div","controls");
  var open=h("button","btn primary","Mở trang web");
  open.addEventListener("click",function(){
    if(serverOn){ cache=true;
      render("<b>Trang hiện lên.</b> Máy chủ gửi một <b>bản sao</b> về trình duyệt; bản gốc vẫn nằm trên máy chủ.","good");
    } else if(cache){
      render("Máy chủ tắt nhưng em vẫn thấy <b>bản sao cũ</b> trong bộ nhớ đệm. Nội dung mới sẽ không cập nhật được.","warn");
    } else {
      render("<b>Không mở được.</b> Trang web không nằm trong máy em; máy chủ tắt thì không ai gửi bản sao về.","bad");
    }
  });
  var toggle=h("button","btn","Tắt máy chủ");
  toggle.addEventListener("click",function(){ serverOn=!serverOn;
    toggle.textContent=serverOn?"Tắt máy chủ":"Bật máy chủ";
    render(serverOn?"Máy chủ đã bật lại, sẵn sàng gửi trang cho mọi người.":"Máy chủ đã tắt. Thử mở trang web xem sao.",serverOn?"good":"warn"); });
  var clear=h("button","btn","Xóa bản sao đệm");
  clear.addEventListener("click",function(){ cache=false;
    render("Đã xóa bản sao trong máy. Lần mở sau phải xin lại từ máy chủ.",""); });
  ctl.appendChild(open); ctl.appendChild(toggle); ctl.appendChild(clear);
  stage.appendChild(h("p",null,"<b>Mở trang, tắt máy chủ, mở lại.</b> Trang web thực ra “ở” đâu?"));
  stage.appendChild(view); stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note);
  render("Bấm <b>Mở trang web</b> để trình duyệt xin một bản sao từ máy chủ.","");
};

/* 6.5 Thư điện tử và đám mây */
M.cloudmail=function(el){
  var online=true, sent=false, synced=false;
  var stage=h("div","stage"); var view=h("div"); var note=notice("","");
  var st=stats([["—","Hộp thư đi"],["—","Máy chủ đám mây"],["—","Máy tính bảng"]]);
  function render(msg,cls){
    view.innerHTML="";
    view.appendChild(flowBox([["Máy của em",sent?"đã soạn thư + tệp":"chưa gửi gì",sent?"ok":""],
      ["Đám mây",synced?"đã giữ một bản":"chưa có bản",synced?"ok":"warn"],
      ["Máy tính bảng",synced?"đồng bộ xong":"chưa thấy tệp",synced?"ok":""]]));
    st.set(0,sent?(online?"Đã gửi":"Đang chờ mạng"):"Trống");
    st.set(1,synced?"Có bản sao":"Chưa có");
    st.set(2,synced?"Đã đồng bộ":"Chưa đồng bộ");
    note.className="notice "+(cls||""); note.innerHTML=msg;
  }
  var ctl=h("div","controls");
  var send=h("button","btn primary","Gửi thư kèm bài làm");
  send.addEventListener("click",function(){ sent=true;
    if(online){ synced=true;
      render("<b>Đã gửi và đồng bộ.</b> Tệp nằm trên máy chủ đám mây nên mở máy tính bảng cũng thấy.","good");
    } else {
      render("<b>Thư nằm chờ trong hộp thư đi.</b> Không có mạng, thư chưa đi đâu được. Bật mạng lại để gửi.","warn");
    } });
  var net=h("button","btn","Tắt mạng");
  net.addEventListener("click",function(){ online=!online;
    net.textContent=online?"Tắt mạng":"Bật mạng lại";
    if(online&&sent&&!synced){ synced=true;
      render("<b>Có mạng trở lại:</b> thư tự gửi đi và tệp đồng bộ lên đám mây.","good");
    } else render(online?"Mạng đã bật.":"Mạng đã tắt. Thử gửi thư xem điều gì xảy ra.",online?"good":"warn"); });
  var del=h("button","btn","Xóa tệp trên máy của em");
  del.addEventListener("click",function(){
    render(synced?
      "Xóa trên máy của em nhưng <b>bản trên đám mây vẫn còn</b> — đó là sức mạnh của đồng bộ, cũng là lí do phải nghĩ trước khi đưa tệp lên.":
      "Chưa đồng bộ mà đã xóa thì tệp <b>mất thật</b>. Hãy gửi/đồng bộ trước.",synced?"good":"bad"); });
  ctl.appendChild(send); ctl.appendChild(net); ctl.appendChild(del);
  stage.appendChild(h("p",null,"<b>Gửi thư, tắt mạng, xóa tệp</b> và quan sát bản sao trên đám mây."));
  stage.appendChild(view); stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note);
  render("“Đám mây” thực ra là <b>máy chủ của người khác</b> đặt ở trung tâm dữ liệu, luôn bật để giữ tệp cho em.","");
};

/* 6.6 Wi-Fi */
M.wifi=function(el){
  var dist=3, walls=0;
  var stage=h("div","stage"); var view=h("div"); var note=notice("","");
  var st=stats([["0%","Độ mạnh sóng"],["0 Mb/s","Tốc độ ước tính minh họa"],["—","Trải nghiệm"]]);
  function render(){
    var signal=Math.max(4,Math.round(100-dist*3.2-walls*16));
    var speed=Math.max(1,Math.round(signal*1.4));
    view.innerHTML="";
    var bars=h("div","signalbars");
    for(var i=1;i<=5;i++)bars.appendChild(h("i",signal>=i*18?"on":""));
    view.appendChild(flowBox([["Bộ phát Wi-Fi","phòng giáo viên",""],
      ["Khoảng cách",dist+" m · "+walls+" bức tường",signal>55?"ok":signal>28?"warn":"bad"],
      ["Máy của em",signal+"% sóng",signal>55?"ok":signal>28?"warn":"bad"]]));
    view.appendChild(bars);
    st.set(0,signal+"%"); st.set(1,speed+" Mb/s");
    st.set(2,signal>55?"Mượt":signal>28?"Chậm, chờ tải":"Rất yếu, dễ rớt");
    note.className="notice "+(signal>55?"good":signal>28?"warn":"bad");
    note.innerHTML=signal>55?
      "Sóng mạnh: gần bộ phát và ít vật cản. Dữ liệu được mã hóa thành sóng vô tuyến bay qua không khí.":
      signal>28?"Sóng yếu dần vì <b>khoảng cách và tường</b> hấp thụ sóng. Cách sửa: đến gần hơn hoặc đặt bộ phát ở vị trí thoáng.":
      "Sóng quá yếu: máy phải gửi lại nhiều lần nên rất chậm. Kỹ sư sẽ <b>dời bộ phát</b> hoặc thêm điểm phát sóng.";
  }
  var ctl=h("div","controls");
  var s1=slider("Khoảng cách tới bộ phát",1,25,3,1,"m");
  s1.input.addEventListener("input",function(){ dist=+s1.input.value; render(); });
  var s2=slider("Số bức tường chắn",0,4,0,1,"tường");
  s2.input.addEventListener("input",function(){ walls=+s2.input.value; render(); });
  ctl.appendChild(s1.wrap); ctl.appendChild(s2.wrap);
  stage.appendChild(h("p",null,"<b>Kéo khoảng cách và số tường</b> để tìm vì sao góc lớp sóng yếu hơn bàn đầu."));
  stage.appendChild(view); stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note); render();
};

/* 7.1 Mật khẩu mạnh */
M.password=function(el){
  var stage=h("div","stage");
  var inp=h("input","txtin"); inp.type="text"; inp.value="123456"; inp.maxLength=48;
  inp.setAttribute("aria-label","Thử một mật khẩu mẫu, không nhập mật khẩu thật");
  var reuse=false;
  var st=stats([["—","Độ mạnh"],["—","Thời gian đoán ước tính minh họa"],["—","Dùng lại nơi khác"]]);
  var meter=bar("Độ mạnh mật khẩu");
  var note=notice("warn","Chỉ thử mật khẩu <b>mẫu</b> ở đây. Tuyệt đối không gõ mật khẩu thật của em vào bất kì trang lạ nào.");
  function render(){
    var p=inp.value, pool=0;
    if(/[a-z]/.test(p))pool+=26; if(/[A-Z]/.test(p))pool+=26;
    if(/[0-9]/.test(p))pool+=10; if(/[^A-Za-z0-9]/.test(p))pool+=32;
    var common=/^(123456|password|matkhau|qwerty|111111|abc123)/i.test(p);
    var bits=pool?Math.round(p.length*Math.log2(pool)):0;
    if(common)bits=Math.min(bits,8);
    var pct=Math.min(100,bits*1.4);
    meter.set(pct,bits+" bit");
    st.set(0,common?"Rất yếu — quá quen thuộc":bits<35?"Yếu":bits<60?"Khá":bits<90?"Mạnh":"Rất mạnh");
    st.set(1,common||bits<28?"Vài giây":bits<45?"Vài giờ":bits<65?"Nhiều năm":"Hàng thế kỉ");
    st.set(2,reuse?"Có — nguy hiểm":"Không");
    if(reuse){ note.className="notice bad";
      note.innerHTML="Mật khẩu mạnh đến đâu mà <b>dùng chung mọi nơi</b> thì một nơi lộ là mất tất cả. Mỗi tài khoản một mật khẩu riêng.";
    } else if(common){ note.className="notice bad";
      note.innerHTML="Đây là mật khẩu kẻ xấu thử <b>đầu tiên</b>. Hãy dùng một câu dài dễ nhớ với riêng em, ví dụ ghép 4 từ không liên quan.";
    } else if(bits>=60){ note.className="notice good";
      note.innerHTML="Tốt! <b>Dài</b> quan trọng hơn kí tự lạ. Giữ bí mật, không chia sẻ cho bất kì ai, kể cả người tự xưng là thầy cô qua tin nhắn.";
    } else { note.className="notice warn";
      note.innerHTML="Thêm độ dài sẽ mạnh lên rất nhanh. Một <b>cụm từ dài</b> dễ nhớ mà khó đoán hơn một dãy ngắn đầy kí tự lạ.";
    }
  }
  inp.addEventListener("input",render);
  var ctl=h("div","controls");
  ["123456","MeoCon2026","song-xanh-trang-sang-7"].forEach(function(sample){
    var b=h("button","btn","Thử: "+sample);
    b.addEventListener("click",function(){ inp.value=sample; render(); });
    ctl.appendChild(b);
  });
  var rb=h("button","btn","Dùng lại mật khẩu này mọi nơi: Tắt");
  rb.addEventListener("click",function(){ reuse=!reuse;
    rb.textContent="Dùng lại mật khẩu này mọi nơi: "+(reuse?"Bật":"Tắt"); render(); });
  ctl.appendChild(rb);
  stage.appendChild(h("p",null,"<b>Thử các mật khẩu mẫu</b> và tự gõ một cụm từ dài. Điều gì làm mật khẩu mạnh lên nhanh nhất?"));
  var wrap=h("div"); wrap.appendChild(inp); stage.appendChild(wrap);
  stage.appendChild(meter.el); stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note); render();
};

/* 7.2 Thư giả và lừa đảo */
M.phishing=function(el){
  var cases=[
   {from:"Ngân hàng ABC <hotro@abc-bank-secure.xyz>",
    body:"Tài khoản của bạn sắp bị khóa! Bấm vào liên kết và nhập mật khẩu ngay trong 10 phút.",
    clues:["Địa chỉ gửi lạ, đuôi .xyz","Dọa khóa tài khoản, ép làm ngay","Xin nhập mật khẩu qua liên kết"],fake:true},
   {from:"Thư viện trường <thuvien@truonghoc.edu.vn>",
    body:"Sách em mượn đến hạn trả vào thứ Sáu. Em mang sách tới thư viện nhé, không cần bấm liên kết nào.",
    clues:["Địa chỉ đúng của trường","Không xin mật khẩu","Không ép thời gian"],fake:false},
   {from:"Trúng thưởng <qua-tang@nhan-qua-mien-phi.top>",
    body:"Chúc mừng! Em trúng điện thoại. Gửi họ tên, địa chỉ nhà và ảnh chụp để nhận quà.",
    clues:["Quà từ trên trời rơi xuống","Xin thông tin cá nhân","Địa chỉ gửi lạ"],fake:true}];
  var idx=0, score=0, answered=false;
  var stage=h("div","stage"); var head=h("p",null,"");
  var mail=h("div","mailbox"); var fb=h("div","explain");
  var next=h("button","btn primary","Thư tiếp theo"); next.style.display="none";
  function render(){
    answered=false;
    head.innerHTML="<b>Thư "+(idx+1)+" / "+cases.length+"</b> · Nhận diện đúng: "+score;
    mail.innerHTML="<div class='mailfrom'>Từ: "+cases[idx].from+"</div><p>"+cases[idx].body+"</p>";
    fb.className="explain"; next.style.display="none";
  }
  var opts=pickRow(["Thư thật — an toàn","Thư giả — lừa đảo"],function(i){
    if(answered)return; answered=true;
    var right=(i===1)===cases[idx].fake;
    if(right)score++;
    head.innerHTML="<b>Thư "+(idx+1)+" / "+cases.length+"</b> · Nhận diện đúng: "+score;
    fb.className="explain show";
    fb.innerHTML=(right?"<b class='ok'>Nhận diện đúng!</b> ":"<b class='no'>Chưa đúng.</b> ")+
      (cases[idx].fake?
        "Dấu hiệu lừa đảo nằm ở các thẻ phía trên. Cách xử lí: <b>không bấm, không trả lời, báo thầy cô hoặc bố mẹ</b>.":
        "Thư thật không xin mật khẩu và không ép em làm ngay. Khi phân vân, cứ hỏi người lớn trước.");
    next.style.display="inline-flex";
    next.textContent=idx===cases.length-1?"Xem kết quả":"Thư tiếp theo";
  });
  next.addEventListener("click",function(){
    if(idx===cases.length-1){
      mail.innerHTML="<p><b>Hoàn thành!</b> Em nhận diện đúng "+score+"/"+cases.length+" thư.</p>"+
        "<p>Quy tắc vàng: <b>dừng lại — kiểm tra người gửi — hỏi người lớn</b> trước khi bấm bất cứ liên kết lạ nào.</p>";
      fb.className="explain"; next.style.display="none"; return;
    }
    idx++; render();
  });
  stage.appendChild(h("p",null,"<b>Đọc kĩ người gửi và nội dung</b>, soi các dấu hiệu rồi quyết định."));
  stage.appendChild(head); stage.appendChild(mail);
  el.appendChild(stage); el.appendChild(opts); el.appendChild(fb);
  var row=h("div","btnrow"); row.appendChild(next); el.appendChild(row); render();
};

/* 7.3 Sao lưu dữ liệu */
M.backup=function(el){
  var copies={may:true,usb:false,cloud:false};
  var stage=h("div","stage"); var view=h("div"); var note=notice("","");
  var st=stats([["1","Số bản sao"],["—","Nơi giữ bản sao"],["—","Mức an toàn"]]);
  function count(){ return (copies.may?1:0)+(copies.usb?1:0)+(copies.cloud?1:0); }
  function render(msg,cls){
    view.innerHTML="";
    view.appendChild(flowBox([["Bài làm trên máy",copies.may?"còn":"đã mất",copies.may?"ok":"bad"],
      ["USB ở nhà",copies.usb?"có bản sao":"chưa sao lưu",copies.usb?"ok":"warn"],
      ["Đám mây",copies.cloud?"có bản sao":"chưa sao lưu",copies.cloud?"ok":"warn"]]));
    var n=count();
    st.set(0,n); st.set(1,[copies.may?"Máy":null,copies.usb?"USB":null,copies.cloud?"Đám mây":null].filter(Boolean).join(" · ")||"Không còn nơi nào");
    st.set(2,n>=3?"Rất an toàn":n===2?"Khá an toàn":n===1?"Nguy hiểm":"Mất trắng");
    note.className="notice "+(cls||""); note.innerHTML=msg;
  }
  var ctl=h("div","controls");
  var bUsb=h("button","btn","Sao lưu vào USB");
  bUsb.addEventListener("click",function(){ copies.usb=true;
    render("Đã có thêm một bản ở <b>nơi khác</b>. Máy hỏng vẫn còn USB.","good"); });
  var bCloud=h("button","btn","Sao lưu lên đám mây");
  bCloud.addEventListener("click",function(){ copies.cloud=true;
    render("Ba bản ở ba nơi: đây là tinh thần <b>quy tắc 3-2-1</b> của kỹ sư dữ liệu.","good"); });
  var bCrash=h("button","btn","Máy hỏng bất ngờ!");
  bCrash.addEventListener("click",function(){ var had=copies.usb||copies.cloud; copies.may=false;
    render(had?"Máy hỏng nhưng <b>bài làm vẫn còn</b> nhờ bản sao lưu. Khôi phục lại là xong.":
      "<b>Mất trắng!</b> Chỉ một bản duy nhất trên máy hỏng. Sao lưu phải làm <b>trước</b> khi sự cố xảy ra.",had?"good":"bad"); });
  var bReset=h("button","btn","Làm lại từ đầu");
  bReset.addEventListener("click",function(){ copies={may:true,usb:false,cloud:false};
    render("Bài làm mới chỉ có một bản trên máy. Em sẽ sao lưu ở đâu trước?","warn"); });
  ctl.appendChild(bUsb); ctl.appendChild(bCloud); ctl.appendChild(bCrash); ctl.appendChild(bReset);
  stage.appendChild(h("p",null,"<b>Sao lưu trước, rồi cho máy hỏng thử.</b> Bài làm của em còn không?"));
  stage.appendChild(view); stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note);
  render("Hiện bài làm chỉ có <b>một bản</b>. Một sự cố là mất hết.","warn");
};

/* 7.4 Quyền riêng tư và dấu chân số */
M.footprint=function(el){
  var items=[
   {t:"Ảnh lớp đi dã ngoại (không ghi tên trường)",risk:1},
   {t:"Họ tên đầy đủ + lớp + trường",risk:3},
   {t:"Địa chỉ nhà và giờ bố mẹ đi vắng",risk:3},
   {t:"Bài thơ em tự sáng tác",risk:0},
   {t:"Mật khẩu tài khoản học tập",risk:3},
   {t:"Ảnh thú cưng nhà em",risk:1}];
  var chosen={};
  var stage=h("div","stage"); var note=notice("","");
  var st=stats([["0","Mục định đăng"],["0","Điểm rủi ro"],["—","Đánh giá"]]);
  function render(){
    var n=0,risk=0;
    items.forEach(function(it,i){ if(chosen[i]){ n++; risk+=it.risk; } });
    st.set(0,n); st.set(1,risk);
    st.set(2,risk===0?"An toàn":risk<=2?"Cân nhắc thêm":"Nguy hiểm");
    note.className="notice "+(risk===0?"good":risk<=2?"warn":"bad");
    note.innerHTML=risk===0?
      "Lựa chọn an toàn. Nhớ: đăng lên rồi, người khác có thể <b>chụp màn hình và chia sẻ lại</b>; xóa bài gốc không xóa được mọi bản sao.":
      risk<=2?"Khá ổn, nhưng hãy hỏi: <b>ai xem được, có lộ vị trí/thông tin riêng không?</b> Đặt chế độ chỉ bạn bè và hỏi ý bố mẹ.":
      "<b>Dừng lại!</b> Thông tin này có thể giúp người lạ tìm tới em ngoài đời. Không đăng địa chỉ, lịch sinh hoạt, mật khẩu hay thông tin định danh chi tiết.";
  }
  var list=h("div","opts");
  items.forEach(function(it,i){
    var b=h("button","opt","Đăng: "+it.t);
    b.addEventListener("click",function(){ chosen[i]=!chosen[i];
      b.classList.toggle("sel",!!chosen[i]); render(); });
    list.appendChild(b);
  });
  var del=h("button","btn","Xóa bài đã đăng");
  del.addEventListener("click",function(){
    note.className="notice warn";
    note.innerHTML="Xóa bài gốc chỉ gỡ bản của em. Nếu ai đó đã <b>chụp màn hình, tải về hoặc chia sẻ</b> thì dấu chân số vẫn còn. Nghĩ trước khi đăng luôn rẻ hơn sửa sau.";
  });
  stage.appendChild(h("p",null,"<b>Chọn những gì em định đăng</b> lên mạng và xem điểm rủi ro thay đổi."));
  stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(list);
  var row=h("div","btnrow"); row.appendChild(del); el.appendChild(row);
  el.appendChild(note); render();
};

/* 7.5 Ứng xử văn minh */
M.civility=function(el){
  var cases=[
   {s:"Bạn cùng lớp đăng bài vẽ, một bạn khác bình luận chê bai nặng lời. Em thấy bình luận đó.",
    opts:["Bấm thích cho vui","Nhắn riêng động viên bạn vẽ, báo thầy cô nếu chê bai tiếp diễn","Chê thêm cho bạn ấy quê"],
    answer:1,why:"Đứng về phía bạn bị tổn thương và báo người lớn là cách dập bắt nạt trên mạng. Im lặng hùa theo làm tổn thương lớn hơn."},
   {s:"Trong game, một người lạ nhắn tin hỏi em học trường nào, nhà ở đâu.",
    opts:["Trả lời thật cho lịch sự","Không trả lời thông tin riêng, chặn và báo bố mẹ/thầy cô","Hẹn gặp để làm quen"],
    answer:1,why:"Người lạ trên mạng không cần biết trường và nhà của em. Chặn, báo người lớn và không hẹn gặp."},
   {s:"Em lỡ gửi một tin nhắn làm bạn buồn trong nhóm lớp.",
    opts:["Xóa tin rồi coi như chưa có gì","Xin lỗi bạn rõ ràng, rút lại lời nói và không lặp lại","Đổ lỗi cho bạn nhạy cảm"],
    answer:1,why:"Xóa tin không xóa cảm xúc của bạn. Xin lỗi thật lòng là cách sửa lỗi văn minh nhất, trên mạng cũng như ngoài đời."}];
  var idx=0,score=0,answered=false;
  var stage=h("div","stage"); var head=h("p",null,"");
  var box=notice("warn",""); box.style.fontSize="18px";
  var fb=h("div","explain"); var opts=h("div","opts");
  var next=h("button","btn primary","Tình huống tiếp theo"); next.style.display="none";
  function render(){
    answered=false;
    head.innerHTML="<b>Tình huống "+(idx+1)+" / "+cases.length+"</b> · Ứng xử đúng: "+score;
    box.innerHTML="<b>Tình huống:</b> "+cases[idx].s;
    fb.className="explain"; next.style.display="none"; opts.innerHTML="";
    cases[idx].opts.forEach(function(o,i){
      var b=h("button","opt",o);
      b.addEventListener("click",function(){
        if(answered)return; answered=true;
        var right=i===cases[idx].answer;
        if(right)score++;
        opts.querySelectorAll(".opt").forEach(function(x,j){ x.disabled=true;
          if(j===cases[idx].answer)x.className="opt right"; });
        if(!right)b.className="opt wrong";
        head.innerHTML="<b>Tình huống "+(idx+1)+" / "+cases.length+"</b> · Ứng xử đúng: "+score;
        fb.className="explain show";
        fb.innerHTML=(right?"<b class='ok'>Ứng xử văn minh!</b> ":"<b class='no'>Chưa ổn.</b> ")+cases[idx].why;
        next.style.display="inline-flex";
        next.textContent=idx===cases.length-1?"Xem kết quả":"Tình huống tiếp theo";
      });
      opts.appendChild(b);
    });
  }
  next.addEventListener("click",function(){
    if(idx===cases.length-1){
      box.className="notice good";
      box.innerHTML="<b>Hoàn thành!</b> Em ứng xử đúng "+score+"/"+cases.length+" tình huống. Quy tắc nhớ mãi: điều không nói ngoài đời thì trên mạng cũng không nói.";
      fb.className="explain"; opts.innerHTML=""; next.style.display="none"; return;
    }
    idx++; render();
  });
  stage.appendChild(head); stage.appendChild(box);
  el.appendChild(stage); el.appendChild(opts); el.appendChild(fb);
  var row=h("div","btnrow"); row.appendChild(next); el.appendChild(row); render();
};

/* 7.6 Trò chơi và thời gian màn hình */
M.screentime=function(el){
  var game=60, move=60, sleep=9;
  var stage=h("div","stage"); var note=notice("","");
  var st=stats([["—","Chơi game"],["—","Vận động"],["—","Giấc ngủ"]]);
  var meter=bar("Mức cân bằng trong ngày");
  function render(){
    var score=100;
    if(game>120)score-=(game-120)/3;
    if(move<60)score-=(60-move)*0.8;
    if(sleep<9)score-=(9-sleep)*18;
    score=Math.max(5,Math.min(100,Math.round(score)));
    meter.set(score,score+"/100");
    st.set(0,game+" phút"); st.set(1,move+" phút"); st.set(2,sleep+" giờ");
    note.className="notice "+(score>=80?"good":score>=55?"warn":"bad");
    note.innerHTML=score>=80?
      "Ngày cân bằng: chơi điều độ, vận động đủ, ngủ đủ. Mắt nghỉ theo quy tắc <b>20-20-20 (20 phút · 20 feet ≈ 6 m · 20 giây)</b>: 20 phút nhìn màn hình, nhìn xa khoảng 6 mét (20 feet) trong 20 giây.":
      score>=55?"Bắt đầu lệch cân bằng. Thử giảm giờ chơi hoặc tăng vận động/giấc ngủ và xem điểm thay đổi.":
      "<b>Mắt và não đang quá tải.</b> Chơi quá lâu, ít vận động và thiếu ngủ làm giảm tập trung học tập. Hãy sắp xếp lại ngày của em.";
  }
  var ctl=h("div","controls");
  var s1=slider("Chơi game mỗi ngày",0,300,60,15,"phút");
  s1.input.addEventListener("input",function(){ game=+s1.input.value; render(); });
  var s2=slider("Vận động ngoài trời",0,180,60,15,"phút");
  s2.input.addEventListener("input",function(){ move=+s2.input.value; render(); });
  var s3=slider("Giấc ngủ mỗi đêm",5,11,9,0.5,"giờ");
  s3.input.addEventListener("input",function(){ sleep=+s3.input.value; render(); });
  ctl.appendChild(s1.wrap); ctl.appendChild(s2.wrap); ctl.appendChild(s3.wrap);
  stage.appendChild(h("p",null,"<b>Sắp xếp một ngày của em</b> bằng ba thanh kéo. Ngày nào là ngày cân bằng?"));
  stage.appendChild(meter.el); stage.appendChild(st.el);
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note); render();
};


/* ---------- Giai đoạn 3: Điện và mạch (1.x) + Phần mềm (5.x) + AI (8.x) ---------- */
function labShell(el,intro){
  var stage=h("div","stage"); var view=h("div"); var note=notice("","");
  stage.appendChild(h("p",null,intro)); stage.appendChild(view);
  var ctl=h("div","controls");
  el.appendChild(stage); el.appendChild(ctl); el.appendChild(note);
  return {stage:stage,view:view,ctl:ctl,note:note,
    say:function(msg,cls){ note.className="notice "+(cls||""); note.innerHTML=msg; }};
}
function toggleBtn(ctl,label,initial,onChange){
  var state=initial;
  var b=h("button","btn",label+": "+(state?"Bật":"Tắt"));
  b.addEventListener("click",function(){ state=!state;
    b.textContent=label+": "+(state?"Bật":"Tắt"); onChange(state); });
  ctl.appendChild(b); return b;
}

/* 1.1 Nguồn điện */
M.power=function(el){
  var mains=true,battery=true,load=40;
  var L=labShell(el,"<b>Bật/tắt điện lưới và pin</b>, kéo mức tải. Máy nào còn chạy khi rút phích?");
  var st=stats([["—","Máy tính để bàn"],["—","Máy tính xách tay"],["—","Bộ nguồn"]]);
  L.stage.appendChild(st.el);
  function render(){
    var desktop=mains, laptop=mains||battery;
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Điện lưới 220V",mains?"đang cấp":"đã rút",mains?"ok":"bad"],
      ["Bộ nguồn","đổi thành điện áp thấp an toàn",mains?"ok":"warn"],
      ["Linh kiện","CPU · RAM · ổ cứng",desktop||laptop?"ok":"bad"],
      ["Pin",battery?"dự phòng sẵn sàng":"đã cạn/hỏng",battery?"ok":"bad"]]));
    st.set(0,desktop?"Chạy":"Tắt ngay"); st.set(1,laptop?(mains?"Chạy bằng điện lưới":"Chạy bằng pin"):"Tắt");
    st.set(2,mains?("Cấp tải "+load+"%"+(load>=90?" — gần quá tải":"")):"Không có điện vào");
    L.say(!mains&&battery?"Rút phích: máy để bàn tắt ngay, nhưng máy xách tay <b>chuyển sang pin</b> nên vẫn chạy. Bộ nguồn biến điện lưới 220V thành điện áp thấp an toàn cho linh kiện.":
      !mains&&!battery?"<b>Mất cả điện lưới lẫn pin:</b> mọi máy đều tắt. Việc chưa lưu trong RAM sẽ mất — lí do phải lưu bài thường xuyên.":
      "Điện lưới qua <b>bộ nguồn</b> được biến đổi thành điện áp thấp ổn định. Mức tải đang là <b>"+load+"%</b>"+(load>=90?": gần giới hạn, bộ nguồn nóng và dễ tự ngắt bảo vệ.":", bộ nguồn còn dư sức."),"good");
  }
  toggleBtn(L.ctl,"Điện lưới",true,function(v){mains=v;render();});
  toggleBtn(L.ctl,"Pin dự phòng",true,function(v){battery=v;render();});
  var s=slider("Mức tải của máy",10,100,40,10,"%");
  s.input.addEventListener("input",function(){load=+s.input.value;render();});
  L.ctl.appendChild(s.wrap); render();
};

/* 1.2 Công tắc và mạch kín */
M.circuit=function(el){
  var sw1=true,sw2=false,broken=false;
  var L=labShell(el,"<b>Đóng/mở hai công tắc</b> và thử làm đứt dây. Khi nào đèn sáng?");
  var st=stats([["—","Mạch điện"],["—","Bóng đèn"],["—","Dòng điện"]]);
  L.stage.appendChild(st.el);
  function render(){
    var closed=sw1&&sw2&&!broken;
    L.view.innerHTML=""; L.view.appendChild(circuitSvg(closed,sw1,sw2,broken)); L.view.appendChild(flowBox([
      ["Pin / nguồn","cấp điện","ok"],
      ["Công tắc 1",sw1?"đóng":"mở",sw1?"ok":"bad"],
      ["Công tắc 2",sw2?"đóng":"mở",sw2?"ok":"bad"],
      ["Dây dẫn",broken?"bị đứt":"nguyên vẹn",broken?"bad":"ok"],
      ["Bóng đèn",closed?"SÁNG":"tắt",closed?"ok":"warn"]]));
    st.set(0,closed?"Kín":"Hở"); st.set(1,closed?"Sáng":"Tắt"); st.set(2,closed?"Đang chạy vòng kín":"Không chạy");
    L.say(closed?"<b>Mạch kín hoàn chỉnh:</b> dòng điện chạy một vòng từ nguồn qua công tắc, dây dẫn, bóng đèn rồi trở về nguồn.":
      "Mạch đang <b>hở</b> ở "+(!sw1?"công tắc 1":!sw2?"công tắc 2":"chỗ dây đứt")+". Chỉ một chỗ hở cũng làm dòng điện dừng hẳn — sửa đúng chỗ đó đèn mới sáng.",
      closed?"good":"warn");
  }
  toggleBtn(L.ctl,"Công tắc 1",true,function(v){sw1=v;render();});
  toggleBtn(L.ctl,"Công tắc 2",false,function(v){sw2=v;render();});
  toggleBtn(L.ctl,"Dây dẫn nguyên vẹn",true,function(v){broken=!v;render();});
  render();
};

/* 1.3 Transistor */
M.transistor=function(el){
  var gate=false,size=45;
  var L=labShell(el,"<b>Bật điện áp cổng</b> để mở transistor, rồi kéo kích thước chip. Một chip chứa bao nhiêu công tắc?");
  var st=stats([["—","Transistor"],["—","Kích thước tiến trình"],["—","Số transistor ước tính minh họa"]]);
  L.stage.appendChild(st.el);
  function render(){
    var count=size>=45?0.7:size>=22?2.5:size>=10?16:size>=5?50:90;
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Cực cổng",gate?"có điện áp: MỞ":"không điện áp: ĐÓNG",gate?"ok":"bad"],
      ["Kênh dẫn",gate?"dòng điện đi qua = 1":"chặn dòng = 0",gate?"ok":"warn"],
      ["Con chip",size+" nm, hàng tỉ công tắc","ok"]]));
    st.set(0,gate?"Mở (1)":"Đóng (0)"); st.set(1,size+" nm"); st.set(2,count+" tỉ");
    L.say("Transistor là <b>công tắc điện tử không có bộ phận chuyển động</b>: điện áp ở cực cổng quyết định dòng điện qua hay bị chặn. Tiến trình càng nhỏ ("+size+" nm), càng nhét được nhiều transistor — mốc minh họa khoảng <b>"+count+" tỉ</b> transistor ở một chip lớn cùng thế hệ tiến trình (số thật còn tùy diện tích chip), bật/tắt hàng tỉ lần mỗi giây.","good");
  }
  toggleBtn(L.ctl,"Điện áp cổng",false,function(v){gate=v;render();});
  var s=slider("Kích thước tiến trình",3,90,45,1,"nm");
  s.input.addEventListener("input",function(){size=+s.input.value;render();});
  L.ctl.appendChild(s.wrap); render();
};

/* 1.4 Cổng logic */
M.logic=function(el){
  var A=true,B=false,gate=0;
  var gates=["VÀ (AND)","HOẶC (OR)","KHÔNG (NOT)","KHÁC (XOR)"];
  var L=labShell(el,"<b>Chọn cổng logic và bật/tắt hai đầu vào A, B.</b> Máy tính ra quyết định đúng/sai thế nào?");
  var st=stats([["—","Đầu vào A"],["—","Đầu vào B"],["—","Đầu ra"]]);
  L.stage.appendChild(st.el);
  function out(){ return gate===0?(A&&B):gate===1?(A||B):gate===2?!A:(A!==B); }
  function render(){
    var o=out();
    L.view.innerHTML=""; L.view.appendChild(logicSvg(A,B,o,gates[gate])); L.view.appendChild(flowBox([
      ["A",A?"1 (đúng)":"0 (sai)",A?"ok":"warn"],
      ["Cổng "+gates[gate],"quy tắc quyết định","ok"],
      ["B",gate===2?"không dùng":(B?"1 (đúng)":"0 (sai)"),B?"ok":"warn"],
      ["Đầu ra",o?"1 (đúng)":"0 (sai)",o?"ok":"bad"]]));
    st.set(0,A?"1":"0"); st.set(1,B?"1":"0"); st.set(2,o?"1":"0");
    var rule=["VÀ chỉ đúng khi cả hai cùng đúng.","HOẶC đúng khi ít nhất một đầu đúng.","KHÔNG đảo ngược: đúng thành sai, sai thành đúng.","KHÁC đúng khi hai đầu khác nhau."][gate];
    L.say("<b>"+rule+"</b> Ghép hàng tỉ cổng như vậy, máy tính cộng số, so sánh và ra mọi quyết định.",o?"good":"warn");
  }
  L.ctl.appendChild(seg(gates,function(i){gate=i;render();}));
  toggleBtn(L.ctl,"Đầu vào A",true,function(v){A=v;render();});
  toggleBtn(L.ctl,"Đầu vào B",false,function(v){B=v;render();});
  render();
};

/* 1.5 Pin và an toàn điện */
M.battery=function(el){
  var charge=70,wet=false,swollen=false;
  var L=labShell(el,"<b>Kéo mức pin</b> và thử các tình huống nguy hiểm. Khi nào phải dừng lại và báo người lớn?");
  var st=stats([["70%","Mức pin"],["—","Trạng thái"],["—","Việc cần làm"]]);
  L.stage.appendChild(st.el);
  function render(){
    var danger=wet||swollen;
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Pin",charge+"%",charge>20?"ok":"warn"],
      ["Tay / phích cắm",wet?"TAY ƯỚT":"khô ráo",wet?"bad":"ok"],
      ["Vỏ pin",swollen?"PHỒNG, nóng":"bình thường",swollen?"bad":"ok"]]));
    st.set(0,charge+"%"); st.set(1,danger?"NGUY HIỂM":"An toàn");
    st.set(2,danger?"Dừng ngay, báo người lớn":charge<=20?"Sạc pin":"Dùng bình thường");
    L.say(wet?"<b>Tay ướt chạm điện là nguy hiểm:</b> nước dẫn điện vào cơ thể. Lau khô tay, đứng chỗ khô rồi mới cắm/rút phích.":
      swollen?"<b>Pin phồng là dấu hiệu hỏng nguy hiểm:</b> ngừng dùng, không tự tháo, báo ngay thầy cô/bố mẹ để xử lí đúng cách.":
      charge<=20?"Pin yếu dần theo thời gian dùng. Sạc bằng bộ sạc đúng loại, không vừa sạc vừa chơi game nặng làm máy nóng.":
      "Điện an toàn khi thiết bị nguyên vẹn, tay khô và dùng đúng bộ sạc. Không tự mở thiết bị điện.","good");
    if(danger)L.note.className="notice bad";
  }
  var s=slider("Mức pin",0,100,70,5,"%");
  s.input.addEventListener("input",function(){charge=+s.input.value;render();});
  L.ctl.appendChild(s.wrap);
  toggleBtn(L.ctl,"Tay khô ráo",true,function(v){wet=!v;render();});
  toggleBtn(L.ctl,"Vỏ pin bình thường",true,function(v){swollen=!v;render();});
  render();
};

/* 1.6 Tản nhiệt */
M.thermal=function(el){
  var load=50,fan=true,dust=false;
  var L=labShell(el,"<b>Kéo mức tải, tắt quạt, thêm bụi bẩn.</b> Vì sao máy nóng thì chậm lại?");
  var st=stats([["—","Nhiệt độ chip"],["—","Hiệu năng"],["—","Quạt"]]);
  L.stage.appendChild(st.el);
  function render(){
    var temp=Math.round(38+load*0.55-(fan?14:0)+(dust?12:0));
    var throttle=temp>=90;
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Chip","tải "+load+"%",load>75?"warn":"ok"],
      ["Tản nhiệt + quạt",fan?(dust?"quay nhưng bám bụi":"quay, thổi hơi nóng ra"):"ĐÃ TẮT",fan&&!dust?"ok":"bad"],
      ["Nhiệt độ",temp+"°C",throttle?"bad":temp>75?"warn":"ok"]]));
    st.set(0,temp+"°C"); st.set(1,throttle?"Tự giảm tốc để nguội":"Ổn định"); st.set(2,fan?"Đang quay":"Đã tắt");
    L.say(throttle?"<b>Chip quá nóng nên tự giảm tốc</b> để bảo vệ linh kiện — máy chậm, giật. Bật quạt, vệ sinh bụi và đặt máy chỗ thoáng để sửa.":
      "Linh kiện biến điện thành nhiệt khi làm việc. Quạt và lá tản nhiệt đưa hơi nóng ra ngoài, giữ chip dưới ngưỡng nguy hiểm.",
      throttle?"bad":"good");
  }
  var s=slider("Mức tải của máy",10,100,50,5,"%");
  s.input.addEventListener("input",function(){load=+s.input.value;render();});
  L.ctl.appendChild(s.wrap);
  toggleBtn(L.ctl,"Quạt tản nhiệt",true,function(v){fan=v;render();});
  toggleBtn(L.ctl,"Khe tản nhiệt sạch",true,function(v){dust=!v;render();});
  render();
};

/* 5.1 Ứng dụng */
M.apps=function(el){
  var tasks=[["Vẽ một bức tranh","Ứng dụng vẽ","bút, màu, lớp vẽ"],["Viết bài văn","Ứng dụng soạn thảo","chữ, đoạn, lưu tệp"],
    ["Tính điểm cả lớp","Ứng dụng bảng tính","ô, công thức, biểu đồ"],["Học lập trình khối lệnh","Ứng dụng lập trình","khối lệnh, sân khấu, nhân vật"]];
  var ram=8,open=1;
  var L=labShell(el,"<b>Chọn việc cần làm</b> rồi mở thêm ứng dụng. Vì sao một máy cần nhiều ứng dụng khác nhau?");
  var st=stats([["—","Ứng dụng phù hợp"],["—","Đang mở"],["—","RAM còn trống"]]);
  L.stage.appendChild(st.el);
  function render(i){
    var used=Math.min(ram,open*1.5);
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Việc của em",tasks[i][0],"ok"],["Ứng dụng",tasks[i][1],""],["Công cụ riêng",tasks[i][2],"ok"]]));
    st.set(0,tasks[i][1]); st.set(1,open+" ứng dụng"); st.set(2,(ram-used).toFixed(1)+" / "+ram+" GB");
    L.say("Mỗi ứng dụng là <b>chương trình chuyên cho một việc</b>, với công cụ riêng. Mở càng nhiều ứng dụng cùng lúc càng tốn RAM — mở "+open+" ứng dụng dùng khoảng "+used.toFixed(1)+" GB.","good");
  }
  L.ctl.appendChild(pickRow(tasks.map(function(t){return t[0];}),function(i){render(i);}));
  var more=h("button","btn","Mở thêm một ứng dụng");
  more.addEventListener("click",function(){ open=Math.min(6,open+1); render(0); });
  var close=h("button","btn","Đóng bớt ứng dụng");
  close.addEventListener("click",function(){ open=Math.max(1,open-1); render(0); });
  L.ctl.appendChild(more); L.ctl.appendChild(close); render(0);
};

/* 5.2 Trình duyệt web */
M.browser=function(el){
  var step=0,cache=false,tabs=1;
  var steps=[["Gõ địa chỉ","trình duyệt nhận địa chỉ trang"],["Hỏi DNS","dịch tên miền thành địa chỉ số"],
    ["Xin trang từ máy chủ","gửi yêu cầu qua mạng"],["Tải HTML, ảnh, mã","nhận từng phần của trang"],
    ["Vẽ lên màn hình","dựng bố cục, chữ và hình"]];
  var L=labShell(el,"<b>Bấm từng bước tải trang.</b> Vài giây chờ đợi, trình duyệt đã làm những gì?");
  var st=stats([["0/5","Bước đã xong"],["—","Bộ nhớ đệm"],["—","Số thẻ đang mở"]]);
  L.stage.appendChild(st.el);
  function render(){
    L.view.innerHTML=""; L.view.appendChild(flowBox(steps.map(function(s,i){
      return [s[0],i<step?s[1]:(i===step?"sắp làm":"chưa tới"),i<step?"ok":i===step?"warn":""];
    })));
    st.set(0,step+"/5"); st.set(1,cache?"Có bản sao, tải nhanh hơn":"Chưa có"); st.set(2,tabs+" thẻ");
    L.say(step>=5?"<b>Trang đã hiện.</b> Trình duyệt vừa hỏi DNS, xin trang từ máy chủ, tải nội dung rồi vẽ lên màn hình. Mở lại trang cũ nhanh hơn nhờ bản sao trong bộ nhớ đệm. Mở nhiều thẻ cùng lúc tốn thêm RAM.":
      "Bước tiếp theo: <b>"+steps[step][0]+"</b> — "+steps[step][1]+".",step>=5?"good":"");
  }
  var next=h("button","btn primary","Làm bước tiếp theo");
  next.addEventListener("click",function(){ if(step<5)step++; if(step>=5)cache=true; render(); });
  var again=h("button","btn","Tải lại trang");
  again.addEventListener("click",function(){ step=cache?3:0; render();
    if(cache)L.say("Tải lại: trình duyệt dùng <b>bản sao đệm</b> cho phần không đổi nên bỏ qua vài bước, trang hiện nhanh hơn.","good"); });
  var tab=h("button","btn","Mở thêm thẻ");
  tab.addEventListener("click",function(){ tabs=Math.min(10,tabs+1); render(); });
  L.ctl.appendChild(next); L.ctl.appendChild(again); L.ctl.appendChild(tab); render();
};

/* 5.3 Giao diện người dùng */
M.ui=function(el){
  var icon=0,size=44,label=true;
  var icons=[["Thùng rác","hình thùng rác quen thuộc",95],["Hình vuông lạ","không gợi ý gì",35],["Chữ nhỏ “Xóa”","đọc được nhưng chậm",70]];
  var L=labShell(el,"<b>Chọn biểu tượng nút Xóa, kéo kích thước nút.</b> Thiết kế nào giúp người dùng đoán đúng ngay?");
  var st=stats([["—","Độ dễ đoán"],["—","Kích thước nút"],["—","Nhãn chữ"]]);
  L.stage.appendChild(st.el);
  function render(){
    var score=Math.min(100,icons[icon][2]+(size>=44?5:-15)+(label?5:-5));
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Biểu tượng",icons[icon][0],"ok"],["Ý nghĩa gợi ra",icons[icon][1],score>75?"ok":"warn"],
      ["Người dùng mới",score>75?"đoán đúng ngay":"phải thử hoặc hỏi",score>75?"ok":"bad"]]));
    st.set(0,score+"%"); st.set(1,size+" px"); st.set(2,label?"Có":"Không");
    L.say(score>75?"<b>Giao diện tốt tự giải thích:</b> biểu tượng quen thuộc, nút đủ lớn để chạm (từ khoảng 44px), kèm nhãn chữ rõ ràng.":
      "Người dùng phải đoán mò: biểu tượng lạ, nút nhỏ hoặc thiếu nhãn làm thao tác chậm và dễ bấm nhầm.",
      score>75?"good":"warn");
  }
  L.ctl.appendChild(pickRow(icons.map(function(x){return x[0];}),function(i){icon=i;render();}));
  var s=slider("Kích thước nút",24,64,44,2,"px");
  s.input.addEventListener("input",function(){size=+s.input.value;render();});
  L.ctl.appendChild(s.wrap);
  toggleBtn(L.ctl,"Nhãn chữ dưới biểu tượng",true,function(v){label=v;render();});
  render();
};

/* 5.4 Kiểm thử chương trình */
M.testing=function(el){
  var fixed=false,ran=0;
  var cases=[["Điểm 10","Giỏi",true],["Điểm 8","Giỏi",true],["Điểm 5","Trung bình",true],
    ["Điểm 0","Chưa đạt",true],["Điểm 11 (nhập sai)","Phải báo lỗi",false],["Để trống điểm","Phải nhắc nhập",false]];
  var L=labShell(el,"Chương trình xếp loại học sinh. <b>Chạy bộ kiểm thử</b>, tìm ca lỗi rồi sửa chương trình.");
  var st=stats([["0/6","Ca đã thử"],["—","Ca đạt"],["—","Kết luận"]]);
  L.stage.appendChild(st.el);
  function render(){
    var pass=cases.filter(function(c){return c[2]||fixed;}).length;
    L.view.innerHTML=""; L.view.appendChild(flowBox(cases.map(function(c){
      var ok=c[2]||fixed; return [c[0],"mong đợi: "+c[1],ran?(ok?"ok":"bad"):""];
    })));
    st.set(0,ran+"/6"); st.set(1,ran?pass+"/6":"—");
    st.set(2,!ran?"Chưa thử":pass===6?"Đủ tin cậy để phát hành":"Còn lỗi, chưa phát hành");
    L.say(!ran?"Chương trình chạy đúng với điểm bình thường chưa đủ. Hãy thử cả <b>trường hợp biên</b>: điểm 0, điểm vượt thang, để trống.":
      pass<6?"<b>Phát hiện lỗi:</b> chương trình chưa xử lí điểm nhập sai và ô trống. Kiểm thử tốt là cố tình tìm chỗ chương trình gãy.":
      "<b>Đạt cả 6 ca.</b> Đã sửa kiểm tra dữ liệu vào. Kiểm thử không chứng minh chương trình hoàn hảo, nhưng giảm mạnh lỗi đến tay người dùng.",
      pass===6&&ran?"good":ran?"warn":"");
  }
  var run=h("button","btn primary","Chạy 6 ca kiểm thử");
  run.addEventListener("click",function(){ran=6;render();});
  var fix=h("button","btn","Sửa: kiểm tra dữ liệu vào");
  fix.addEventListener("click",function(){fixed=true;ran=6;render();});
  L.ctl.appendChild(run); L.ctl.appendChild(fix); render();
};

/* 5.5 Bản quyền phần mềm */
M.license=function(el){
  var cases=[
    ["Dùng phần mềm miễn phí mã nguồn mở, ghi rõ nguồn","Đúng bản quyền","Phần mềm tự do cho phép dùng và chia sẻ theo giấy phép của nó."],
    ["Tải bản bẻ khóa của phần mềm trả tiền","Vi phạm bản quyền","Dùng phần mềm trả tiền mà không có giấy phép là lấy công sức của người làm ra; bản bẻ khóa còn hay kèm mã độc."],
    ["Trường mua giấy phép cho phòng Tin, cài đúng số máy","Đúng bản quyền","Giấy phép quy định số máy/số người được dùng; cài đúng phạm vi là tôn trọng tác giả."],
    ["Chép bài của bạn, sửa tên thành của mình","Vi phạm bản quyền","Tác phẩm của người khác phải ghi nguồn và xin phép khi cần, kể cả bài làm của bạn học."]];
  var done={};
  var L=labShell(el,"<b>Chọn từng tình huống</b> và phán đoán: đúng hay vi phạm bản quyền?");
  var st=stats([["0/4","Tình huống đã xét"],["—","Đúng bản quyền"],["—","Vi phạm"]]);
  L.stage.appendChild(st.el);
  function render(i){
    var ok=Object.keys(done).filter(function(k){return done[k].indexOf("Đúng")===0;}).length;
    var bad=Object.keys(done).length-ok;
    L.view.innerHTML=""; L.view.appendChild(flowBox([[cases[i][0],"",done[i]?(done[i].indexOf("Đúng")===0?"ok":"bad"):""],
      ["Phán quyết",done[i]||"chưa xét",done[i]?(done[i].indexOf("Đúng")===0?"ok":"bad"):"warn"]]));
    st.set(0,Object.keys(done).length+"/4"); st.set(1,ok); st.set(2,bad);
    L.say(done[i]?("<b>"+done[i]+".</b> "+cases[i][2]):"Hãy suy nghĩ: phần mềm/tác phẩm này của ai, giấy phép cho phép điều gì?",
      done[i]?(done[i].indexOf("Đúng")===0?"good":"warn"):"");
  }
  L.ctl.appendChild(pickRow(cases.map(function(c){return c[0];}),function(i){done[i]=cases[i][1];render(i);}));
  render(0);
};

/* 5.6 Vòng đời chương trình */
M.lifecycle=function(el){
  var stage=0,bugs=3;
  var stages=[["Ý tưởng","chương trình giải quyết việc gì"],["Thiết kế","màn hình, dữ liệu, cách dùng"],
    ["Viết mã","biến thiết kế thành chương trình"],["Kiểm thử","tìm và sửa lỗi"],
    ["Phát hành","đưa tới người dùng"],["Cập nhật","vá lỗi, thêm tính năng, bảo mật"]];
  var L=labShell(el,"<b>Đưa chương trình qua từng giai đoạn.</b> Vì sao phát hành xong vẫn phải cập nhật mãi?");
  var st=stats([["1/6","Giai đoạn"],["—","Lỗi còn tồn"],["—","Phiên bản"]]);
  L.stage.appendChild(st.el);
  function render(){
    L.view.innerHTML=""; L.view.appendChild(flowBox(stages.map(function(s,i){
      return [s[0],i<stage?"đã xong":i===stage?s[1]:"chưa tới",i<stage?"ok":i===stage?"warn":""];
    })));
    st.set(0,(stage+1)+"/6"); st.set(1,bugs+" lỗi"); st.set(2,stage>=4?"v1."+(stage-3):"chưa phát hành");
    L.say(stage<5?"Đang ở giai đoạn <b>"+stages[stage][0]+"</b>: "+stages[stage][1]+".":
      "<b>Cập nhật là vòng đời tiếp diễn:</b> người dùng phát hiện lỗi mới, thiết bị thay đổi, lỗ hổng bảo mật xuất hiện. Chương trình không cập nhật sẽ dần lỗi thời và mất an toàn.",
      stage>=5?"good":"");
  }
  var next=h("button","btn primary","Sang giai đoạn tiếp theo");
  next.addEventListener("click",function(){ if(stage<5){stage++; if(stage===3)bugs=1; if(stage===5)bugs=0;} render(); });
  var back=h("button","btn","Quay lại từ đầu");
  back.addEventListener("click",function(){stage=0;bugs=3;render();});
  L.ctl.appendChild(next); L.ctl.appendChild(back); render();
};

/* 8.1 Máy học từ dữ liệu */
M.mldat=function(el){
  var cats=2,dogs=2;
  var L=labShell(el,"<b>Cho máy xem thêm ảnh mèo/chó có nhãn.</b> Máy phân biệt hai con vật bằng cách nào?");
  var st=stats([["4","Ví dụ đã học"],["—","Độ chính xác ước tính minh họa"],["—","Quy luật máy tìm thấy"]]);
  L.stage.appendChild(st.el);
  function render(){
    var n=cats+dogs, acc=Math.min(97,Math.round(55+n*3.2-Math.abs(cats-dogs)*2));
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Ảnh mèo có nhãn",cats+" ảnh","ok"],["Máy học","tìm đặc điểm phân biệt","warn"],
      ["Ảnh chó có nhãn",dogs+" ảnh","ok"],["Ảnh mới chưa thấy","máy đoán: mèo hay chó?",acc>85?"ok":"warn"]]));
    st.set(0,n); st.set(1,acc+"%"); st.set(2,n>=10?"Tai, mõm, lông, dáng":"Còn mơ hồ");
    L.say("Không ai lập trình từng quy tắc “tai nhọn là mèo”. Máy <b>tự tìm quy luật từ ví dụ có nhãn</b>; càng nhiều ví dụ đa dạng, cân bằng, máy đoán ảnh mới càng đúng. Hiện độ chính xác ước tính minh họa <b>"+acc+"%</b>.","good");
  }
  var c=h("button","btn","Thêm 2 ảnh mèo"); c.addEventListener("click",function(){cats+=2;render();});
  var d=h("button","btn","Thêm 2 ảnh chó"); d.addEventListener("click",function(){dogs+=2;render();});
  var reset=h("button","btn","Học lại từ đầu"); reset.addEventListener("click",function(){cats=2;dogs=2;render();});
  L.ctl.appendChild(c); L.ctl.appendChild(d); L.ctl.appendChild(reset); render();
};

/* 8.2 Huấn luyện mô hình */
M.training=function(el){
  var quality=90,epochs=1;
  var L=labShell(el,"<b>Kéo chất lượng nhãn dữ liệu và số vòng huấn luyện.</b> Dữ liệu sai thì máy học điều gì?");
  var st=stats([["—","Chất lượng nhãn"],["—","Vòng huấn luyện"],["—","Độ chính xác"]]);
  L.stage.appendChild(st.el);
  function render(){
    var acc=Math.max(20,Math.min(98,Math.round(quality*(0.55+Math.min(epochs,10)*0.045))));
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Dữ liệu có nhãn","đúng "+quality+"%",quality>80?"ok":"bad"],
      ["Huấn luyện",epochs+" vòng xem lại dữ liệu","warn"],
      ["Kiểm tra","thử trên dữ liệu chưa học",acc>85?"ok":"warn"],
      ["Mô hình","đúng khoảng "+acc+"%",acc>85?"ok":"bad"]]));
    st.set(0,quality+"% đúng"); st.set(1,epochs+" vòng"); st.set(2,acc+"%");
    L.say(quality<70?"<b>Dữ liệu huấn luyện sai thì máy học sai:</b> nhãn nhầm dạy máy quy luật nhầm, luyện thêm nhiều vòng cũng không cứu được. Sửa dữ liệu trước, huấn luyện sau.":
      "Huấn luyện là cho máy xem dữ liệu nhiều vòng, mỗi vòng điều chỉnh để đoán đúng hơn, rồi <b>kiểm tra trên dữ liệu chưa từng học</b> để biết máy có thật sự hiểu không.",
      quality<70?"bad":"good");
  }
  var q=slider("Nhãn dữ liệu đúng",30,100,90,5,"%");
  q.input.addEventListener("input",function(){quality=+q.input.value;render();});
  var e=slider("Số vòng huấn luyện",1,20,1,1,"vòng");
  e.input.addEventListener("input",function(){epochs=+e.input.value;render();});
  L.ctl.appendChild(q.wrap); L.ctl.appendChild(e.wrap); render();
};

/* 8.3 Nhận diện hình ảnh và tiếng nói */
M.recognition=function(el){
  var noise=20,light=80;
  var L=labShell(el,"<b>Kéo độ ồn và ánh sáng.</b> Vì sao trợ lí ảo nghe nhầm, máy ảnh nhận diện sai?");
  var st=stats([["—","Nhận diện giọng nói"],["—","Nhận diện hình ảnh"],["—","Độ tin cậy"]]);
  L.stage.appendChild(st.el);
  function render(){
    var voice=Math.max(15,100-noise), img=Math.max(15,Math.round(light*0.95));
    var conf=Math.round((voice+img)/2);
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Giọng nói của em","ồn "+noise+"%",voice>70?"ok":"bad"],
      ["AI nhận diện","so khớp mẫu đã học","warn"],
      ["Hình ảnh","sáng "+light+"%",img>70?"ok":"bad"],
      ["Kết quả","tin cậy "+conf+"%",conf>70?"ok":"warn"]]));
    st.set(0,voice+"%"); st.set(1,img+"%"); st.set(2,conf+"%");
    L.say(conf>70?"Tín hiệu rõ: giọng ít ồn, hình đủ sáng, AI so khớp mẫu đã học với độ tin cậy cao.":
      "<b>Tín hiệu nhiễu làm AI đoán sai:</b> tiếng ồn che giọng nói, thiếu sáng che đặc điểm hình ảnh. Nói rõ, gần micro và đủ sáng giúp nhận diện đúng hơn.",
      conf>70?"good":"warn");
  }
  var n=slider("Độ ồn xung quanh",0,90,20,5,"%");
  n.input.addEventListener("input",function(){noise=+n.input.value;render();});
  var l=slider("Ánh sáng khi chụp",10,100,80,5,"%");
  l.input.addEventListener("input",function(){light=+l.input.value;render();});
  L.ctl.appendChild(n.wrap); L.ctl.appendChild(l.wrap); render();
};

/* 8.4 AI có thể sai */
M.aiwrong=function(el){
  var claims=[
    ["AI nói: “Cá voi là loài cá lớn nhất.”","SAI","Cá voi là động vật có vú. AI đoán theo xác suất từ dữ liệu, có thể nói rất tự tin mà vẫn sai."],
    ["AI nói: “Thủ đô của Việt Nam là Hà Nội.”","ĐÚNG","Thông tin phổ biến, kiểm chứng được ở nhiều nguồn uy tín."],
    ["AI bịa một cuốn sách và tên tác giả nghe rất thật","SAI","AI có thể “ảo giác”: bịa nguồn, số liệu, trích dẫn. Luôn tra cứu nguồn gốc trước khi dùng."],
    ["AI tóm tắt bài học, em đối chiếu sách giáo khoa rồi mới chép","CÁCH LÀM ĐÚNG","Dùng AI như bản nháp, con người kiểm chứng bằng nguồn tin cậy."]];
  var done={};
  var L=labShell(el,"<b>Xét từng câu trả lời của AI.</b> Khi nào không nên tin ngay?");
  var st=stats([["0/4","Đã xét"],["—","AI nói đúng"],["—","AI nói sai / cần sửa"]]);
  L.stage.appendChild(st.el);
  function render(i){
    var wrong=Object.keys(done).filter(function(k){return done[k]==="SAI";}).length;
    L.view.innerHTML=""; L.view.appendChild(flowBox([[claims[i][0],"",done[i]?(done[i]==="SAI"?"bad":"ok"):""],
      ["Kết luận",done[i]||"chưa kiểm chứng",done[i]?(done[i]==="SAI"?"bad":"ok"):"warn"]]));
    st.set(0,Object.keys(done).length+"/4");
    st.set(1,Object.keys(done).length-wrong); st.set(2,wrong);
    L.say(done[i]?("<b>"+done[i]+".</b> "+claims[i][2]):"Đừng tin vì AI nói trôi chảy. Hãy hỏi: nguồn nào chứng minh điều này?",
      done[i]==="SAI"?"warn":done[i]?"good":"");
  }
  L.ctl.appendChild(pickRow(claims.map(function(c){return c[0];}),function(i){done[i]=claims[i][1];render(i);}));
  render(0);
};

/* 8.5 Trách nhiệm con người */
M.airesponsibility=function(el){
  var cases=[
    ["Dùng AI tạo ảnh bạn học rồi đăng trêu chọc","SAI — con người chịu trách nhiệm","AI chỉ tạo theo yêu cầu; người đăng gây tổn thương cho bạn và phải chịu hậu quả."],
    ["AI gợi ý đáp án, em kiểm chứng rồi tự quyết định","ĐÚNG — con người làm chủ","Con người đặt mục tiêu, kiểm tra kết quả và chịu trách nhiệm về lựa chọn cuối cùng."],
    ["Đưa thông tin cá nhân của lớp cho AI lạ xử lí","SAI — xâm phạm riêng tư","Dữ liệu của người khác không được tùy tiện chia sẻ; phải có phép và đúng mục đích."],
    ["Báo thầy cô khi AI trả lời sai về bài học","ĐÚNG — góp phần sửa hệ thống","Phản hồi giúp cải thiện dữ liệu và cảnh báo người khác không lặp lại lỗi."]];
  var done={};
  var L=labShell(el,"<b>Xét từng cách dùng AI.</b> AI làm sai, ai chịu trách nhiệm?");
  var st=stats([["0/4","Đã xét"],["—","Cách dùng đúng"],["—","Cách dùng sai"]]);
  L.stage.appendChild(st.el);
  function render(i){
    var bad=Object.keys(done).filter(function(k){return done[k].indexOf("SAI")===0;}).length;
    L.view.innerHTML=""; L.view.appendChild(flowBox([[cases[i][0],"",done[i]?(done[i].indexOf("SAI")===0?"bad":"ok"):""],
      ["Trách nhiệm",done[i]||"chưa xét",done[i]?(done[i].indexOf("SAI")===0?"bad":"ok"):"warn"]]));
    st.set(0,Object.keys(done).length+"/4"); st.set(1,Object.keys(done).length-bad); st.set(2,bad);
    L.say(done[i]?("<b>"+done[i]+".</b> "+cases[i][2]):"Hãy nghĩ: ai ra quyết định, ai bị ảnh hưởng, ai phải sửa hậu quả?",
      done[i]&&done[i].indexOf("SAI")===0?"warn":done[i]?"good":"");
  }
  L.ctl.appendChild(pickRow(cases.map(function(c){return c[0];}),function(i){done[i]=cases[i][1];render(i);}));
  render(0);
};

/* 8.6 AI trong lớp học */
M.aiclass=function(el){
  var ways=[
    ["“Làm hộ em bài văn, em chép nguyên.”","KHÔNG PHẢI HỌC","Chép nguyên bài của AI không tạo kiến thức; thầy cô cũng không biết em hiểu đến đâu."],
    ["“Gợi ý cho em 3 ý, em tự viết rồi nhờ góp ý.”","HỌC THẬT","AI làm gia sư gợi mở, em vẫn tự suy nghĩ, viết và sửa — kiến thức ở lại với em."],
    ["“Giải thích bài toán này từng bước, đừng cho đáp án.”","HỌC THẬT","Hỏi cách làm giúp hiểu bản chất; tự làm bước cuối để kiểm tra mình."],
    ["“Tóm tắt bài, em đối chiếu sách rồi ghi lại bằng lời của em.”","HỌC THẬT","Kiểm chứng nguồn và diễn đạt lại là hai bước biến thông tin thành hiểu biết."]];
  var done={};
  var L=labShell(el,"<b>Chọn cách nhờ AI giúp học.</b> Cách nào là học thật, cách nào chỉ là chép hộ?");
  var st=stats([["0/4","Đã xét"],["—","Học thật"],["—","Chép hộ"]]);
  L.stage.appendChild(st.el);
  function render(i){
    var bad=Object.keys(done).filter(function(k){return done[k].indexOf("KHÔNG")===0;}).length;
    L.view.innerHTML=""; L.view.appendChild(flowBox([[ways[i][0],"",done[i]?(done[i].indexOf("KHÔNG")===0?"bad":"ok"):""],
      ["Đánh giá",done[i]||"chưa xét",done[i]?(done[i].indexOf("KHÔNG")===0?"bad":"ok"):"warn"]]));
    st.set(0,Object.keys(done).length+"/4"); st.set(1,Object.keys(done).length-bad); st.set(2,bad);
    L.say(done[i]?("<b>"+done[i]+".</b> "+ways[i][2]):"Nguyên tắc: AI gợi ý — em suy nghĩ — em tự làm — em kiểm chứng.",
      done[i]&&done[i].indexOf("KHÔNG")===0?"warn":done[i]?"good":"");
  }
  L.ctl.appendChild(pickRow(ways.map(function(w){return w[0];}),function(i){done[i]=ways[i][1];render(i);}));
  render(0);
};

/* ---------- Giai đoạn 4: Phòng thí nghiệm (9.x) + Kho tri thức (10.x) ---------- */

/* 9.1 Sa bàn lắp máy */
M.buildpc=function(el){
  var parts={cpu:true,ram:true,ssd:true,psu:true,cable:false,screen:true};
  var L=labShell(el,"<b>Lắp từng linh kiện</b> rồi bật thử. Thiếu một sợi dây nguồn, máy sẽ thế nào?");
  var st=stats([["—","Trạng thái máy"],["—","Linh kiện đã lắp"],["—","Chẩn đoán"]]);
  L.stage.appendChild(st.el);
  function render(){
    var names={cpu:"CPU",ram:"RAM",ssd:"Ổ SSD",psu:"Bộ nguồn",cable:"Dây nguồn phụ CPU",screen:"Màn hình"};
    var missing=Object.keys(parts).filter(function(k){return !parts[k];});
    var boots=missing.length===0;
    L.view.innerHTML=""; L.view.appendChild(boardSvg(parts)); L.view.appendChild(flowBox(Object.keys(parts).map(function(k){
      return [names[k],parts[k]?"đã lắp":"CHƯA LẮP",parts[k]?"ok":"bad"];})));
    st.set(0,boots?"Khởi động thành công":(!parts.screen&&parts.psu&&parts.cpu&&parts.ram&&parts.cable?"Máy chạy nhưng không thấy hình":parts.psu&&parts.cpu?"Quạt quay nhưng không lên hình":"Không khởi động"));
    st.set(1,(6-missing.length)+"/6");
    st.set(2,boots?"Hoàn chỉnh":"Thiếu: "+missing.map(function(k){return names[k];}).join(", "));
    L.say(boots?"<b>Máy lên hình!</b> Đủ CPU, RAM, ổ cứng, nguồn, dây phụ và màn hình thì hệ thống mới khởi động trọn vẹn.":
      "Máy chưa chạy vì thiếu <b>"+missing.map(function(k){return names[k];}).join(", ")+"</b>. Lắp máy là chuỗi phụ thuộc: một mắt xích thiếu, cả hệ thống dừng — hãy sửa đúng mắt xích đó rồi bật thử lại.",
      boots?"good":"warn");
  }
  [["cpu","CPU"],["ram","RAM"],["ssd","Ổ SSD"],["psu","Bộ nguồn"],["cable","Dây nguồn phụ CPU"],["screen","Màn hình"]].forEach(function(p){
    toggleBtn(L.ctl,p[1],parts[p[0]],function(v){parts[p[0]]=v;render();});
  });
  render();
};

/* 9.2 Sa bàn mạng lớp học */
M.classnet=function(el){
  var sw=true,cable=true,printer=true,internet=false;
  var L=labShell(el,"<b>Dựng mạng phòng Tin</b>: bật bộ chuyển mạch, kiểm tra dây dãy máy, máy in và Internet.");
  var st=stats([["—","Máy học sinh nối mạng"],["—","Máy in dùng chung"],["—","Internet"]]);
  L.stage.appendChild(st.el);
  function render(){
    var connected=sw?(cable?40:32):0;
    L.view.innerHTML=""; L.view.appendChild(netSvg(sw,cable,printer,internet)); L.view.appendChild(flowBox([
      ["40 máy học sinh",connected+" máy nối được",connected===40?"ok":connected?"warn":"bad"],
      ["Bộ chuyển mạch",sw?"đang chạy":"đã tắt",sw?"ok":"bad"],
      ["Dây dãy cuối",cable?"cắm chặt":"LỎNG",cable?"ok":"bad"],
      ["Máy in giáo viên",sw&&printer?(cable?"in được từ mọi máy":"in được từ 32 máy còn nối"):"không in được",sw&&printer?"ok":"warn"],
      ["Internet",internet&&sw?"đã thông":"chưa có",internet&&sw?"ok":"warn"]]));
    st.set(0,connected+"/40"); st.set(1,sw&&printer?"Dùng chung được":"Không"); st.set(2,internet&&sw?"Có":"Không");
    L.say(!sw?"<b>Bộ chuyển mạch tắt:</b> cả phòng mất mạng nội bộ dù từng máy vẫn chạy. Đây là điểm trung tâm — hỏng một chỗ, ảnh hưởng tất cả.":
      !cable?"<b>Dây dãy cuối lỏng:</b> 8 máy cuối mất mạng, 32 máy còn lại vẫn ổn. Triệu chứng theo dãy giúp khoanh vùng lỗi rất nhanh.":
      !internet?"Mạng nội bộ đã thông: chia sẻ tệp và in chung được. <b>Chưa có Internet</b> chỉ mất đường ra ngoài, mạng trong phòng vẫn sống.":
      "<b>Mạng lớp học hoàn chỉnh:</b> 40 máy nối nhau, in chung và ra Internet. Phòng Tin không Internet vẫn học mạng nội bộ bình thường.","good");
  }
  toggleBtn(L.ctl,"Bộ chuyển mạch",true,function(v){sw=v;render();});
  toggleBtn(L.ctl,"Dây dãy cuối cắm chặt",true,function(v){cable=v;render();});
  toggleBtn(L.ctl,"Máy in dùng chung",true,function(v){printer=v;render();});
  toggleBtn(L.ctl,"Internet",false,function(v){internet=v;render();});
  render();
};

/* 9.4 Tối ưu cấu hình */
M.optimize=function(el){
  var need=0,up={cpu:1,ram:1,ssd:0};
  var needs=["Học tập, soạn bài, trình duyệt","Vẽ, chỉnh ảnh, làm video ngắn","Chơi game, mô phỏng nặng"];
  var L=labShell(el,"<b>Chọn nhu cầu</b>, rồi phân bổ 10 triệu nâng cấp. Cùng số tiền, nâng chỗ nào lời nhất?");
  var st=stats([["—","Chi phí nâng cấp"],["—","Điểm hiệu quả"],["—","Nút thắt còn lại"]]);
  L.stage.appendChild(st.el);
  var price={cpu:[0,3,6],ram:[0,2,4],ssd:[0,2,4]};
  var label={cpu:["CPU cũ","CPU tầm trung","CPU mạnh"],ram:["RAM 4 GB","RAM 8 GB","RAM 16 GB"],ssd:["Ổ cứng cũ","SSD 256 GB","SSD 512 GB"]};
  function score(){
    var w=[[.2,.4,.4],[.3,.35,.35],[.45,.3,.25]][need];
    return Math.round((up.cpu*w[0]+up.ram*w[1]+up.ssd*w[2])/2*100);
  }
  function render(){
    var cost=price.cpu[up.cpu]+price.ram[up.ram]+price.ssd[up.ssd];
    var weak=["cpu","ram","ssd"].sort(function(a,b){return up[a]-up[b];})[0];
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Nhu cầu",needs[need],"ok"],["CPU",label.cpu[up.cpu],up.cpu?"ok":"warn"],
      ["RAM",label.ram[up.ram],up.ram?"ok":"warn"],["Ổ cứng",label.ssd[up.ssd],up.ssd?"ok":"warn"]]));
    st.set(0,cost+" / 10 triệu"); st.set(1,score()+"/100");
    st.set(2,cost>10?"Vượt ngân sách!":({cpu:"CPU",ram:"RAM",ssd:"Ổ cứng"})[weak]);
    L.say(cost>10?"<b>Vượt ngân sách "+(cost-10)+" triệu.</b> Kỹ sư giỏi không mua mạnh nhất mọi thứ — phải cắt chỗ ít ảnh hưởng nhất với nhu cầu.":
      score()>=70?"<b>Cấu hình cân bằng tốt</b> cho nhu cầu này: tiền dồn đúng nút thắt, không linh kiện nào kéo tụt cả máy.":
      "Máy vẫn bị kéo tụt bởi <b>"+({cpu:"CPU",ram:"RAM",ssd:"ổ cứng"})[weak]+"</b>. Nâng cấp khôn ngoan là sửa nút thắt yếu nhất trước, không phải mua món đắt nhất.",
      cost>10?"warn":"good");
  }
  L.ctl.appendChild(seg(needs,function(i){need=i;render();}));
  [["cpu","Nâng CPU"],["ram","Nâng RAM"],["ssd","Nâng ổ cứng"]].forEach(function(p){
    var b=h("button","btn",p[1]+" ▸"); b.addEventListener("click",function(){up[p[0]]=(up[p[0]]+1)%3;render();});
    L.ctl.appendChild(b);
  });
  render();
};

/* 9.5 Dự án cuối kì */
M.project=function(el){
  var need=0,budget=0,feat={net:true,print:false,backup:false,safe:false};
  var needs=["Phòng Tin học tập","Góc sáng tạo vẽ + video","Thư viện tra cứu"];
  var L=labShell(el,"<b>Thiết kế hệ thống cho lớp</b>: chọn nhu cầu, ngân sách và tính năng, rồi trình bày bảo vệ thiết kế.");
  var st=stats([["—","Chi phí dự kiến"],["—","Điểm thiết kế"],["—","Thiếu sót"]]);
  L.stage.appendChild(st.el);
  function render(){
    var base=[30,45,25][need], cap=[35,55,80][budget];
    var cost=base+(feat.net?8:0)+(feat.print?6:0)+(feat.backup?4:0)+(feat.safe?3:0);
    var miss=[];
    if(!feat.backup)miss.push("sao lưu"); if(!feat.safe)miss.push("an toàn tài khoản");
    if(need===0&&!feat.net)miss.push("mạng nội bộ"); if(need===2&&!feat.net)miss.push("tra cứu mạng");
    var pts=Math.max(0,100-miss.length*18-(cost>cap?25:0));
    L.view.innerHTML=""; L.view.appendChild(flowBox([
      ["Nhu cầu",needs[need],"ok"],["Ngân sách",cap+" triệu","ok"],
      ["Mạng nội bộ",feat.net?"có":"không",feat.net?"ok":"warn"],
      ["Máy in chung",feat.print?"có":"không",feat.print?"ok":"warn"],
      ["Sao lưu",feat.backup?"có":"KHÔNG",feat.backup?"ok":"bad"],
      ["An toàn tài khoản",feat.safe?"có":"KHÔNG",feat.safe?"ok":"bad"]]));
    st.set(0,cost+" / "+cap+" triệu"); st.set(1,pts+"/100"); st.set(2,miss.length?miss.join(", "):"Không");
    L.say(cost>cap?"<b>Vượt ngân sách!</b> Thiết kế đẹp mà không mua nổi là thiết kế hỏng. Cắt tính năng ít cần nhất hoặc tăng ngân sách có lí do.":
      miss.length?"Thiết kế còn thiếu <b>"+miss.join(", ")+"</b>. Hệ thống thật phải nghĩ tới ngày hỏng hóc và mất dữ liệu, không chỉ ngày khánh thành.":
      "<b>Thiết kế sẵn sàng trình bày:</b> đúng nhu cầu, trong ngân sách, có sao lưu và an toàn. Hãy bảo vệ bằng lí do cho từng lựa chọn.","good");
  }
  L.ctl.appendChild(seg(needs,function(i){need=i;render();}));
  L.ctl.appendChild(seg(["Ngân sách 35 triệu","Ngân sách 55 triệu","Ngân sách 80 triệu"],function(i){budget=i;render();}));
  [["net","Mạng nội bộ"],["print","Máy in chung"],["backup","Sao lưu"],["safe","An toàn tài khoản"]].forEach(function(p){
    toggleBtn(L.ctl,p[1],feat[p[0]],function(v){feat[p[0]]=v;render();});
  });
  render();
};

/* 9.6 Thử thách kỹ sư nhí */
M.engineer=function(el){
  var faults={ram:true,net:true,full:true},order=[],budget=10;
  var L=labShell(el,"<b>Máy hỏng ba chỗ cùng lúc</b>, ngân sách sửa chữa 10 điểm. Sửa chỗ nào trước, chỗ nào sau?");
  var st=stats([["—","Sự cố còn lại"],["—","Ngân sách còn"],["—","Thứ tự đã sửa"]]);
  L.stage.appendChild(st.el);
  var info={ram:["RAM đầy, máy giật",2,"Đóng chương trình thừa: miễn phí, hiệu quả ngay"],
    net:["Dây mạng lỏng, mất mạng",3,"Cắm lại dây: rẻ và khôi phục cả dãy máy"],
    full:["Ổ cứng đầy, không lưu được bài",5,"Dọn tệp + sao lưu: tốn công nhưng cứu dữ liệu"]};
  function render(){
    var left=Object.keys(faults).filter(function(k){return faults[k];});
    L.view.innerHTML=""; L.view.appendChild(flowBox(Object.keys(info).map(function(k){
      return [info[k][0],faults[k]?"chưa sửa · tốn "+info[k][1]+" điểm":"ĐÃ SỬA",faults[k]?"bad":"ok"];})));
    st.set(0,left.length+"/3"); st.set(1,budget+" điểm");
    st.set(2,order.length?order.map(function(k){return {ram:"RAM",net:"Mạng",full:"Ổ cứng"}[k];}).join(" → "):"Chưa sửa");
    L.say(left.length===0?"<b>Máy khỏe trở lại!</b> Kỹ sư giỏi sửa theo mức ảnh hưởng và chi phí: việc rẻ, cứu nhiều người làm trước; việc tốn kém làm sau nhưng không bỏ quên.":
      "Còn <b>"+left.length+" sự cố</b>. Ưu tiên việc ảnh hưởng nhiều người và rẻ trước — đừng đốt ngân sách vào chỗ đắt nhất ngay từ đầu.",
      left.length===0?"good":"warn");
  }
  Object.keys(info).forEach(function(k){
    var b=h("button","btn","Sửa: "+info[k][0].split(",")[0]);
    b.addEventListener("click",function(){
      if(!faults[k])return;
      if(budget<info[k][1]){L.say("<b>Không đủ ngân sách!</b> Hãy chọn việc rẻ hơn trước.","warn");return;}
      budget-=info[k][1]; faults[k]=false; order.push(k); b.disabled=true; render();
      L.say("<b>Đã sửa.</b> "+info[k][2]+".",Object.keys(faults).some(function(x){return faults[x];})?"good":"good");
      if(!Object.keys(faults).some(function(x){return faults[x];}))render();
    });
    L.ctl.appendChild(b);
  });
  render();
};

/* 10.1 Từ điển thuật ngữ */
M.glossary=function(el){
  var terms=[
    ["Bit","Đơn vị dữ liệu nhỏ nhất: 0 hoặc 1.","2.1"],["Byte","8 bit ghép lại, đủ chứa một kí tự đơn giản.","2.1"],
    ["RAM","Bộ nhớ làm việc tạm thời, mất điện là mất nội dung.","3.3"],["ROM","Bộ nhớ chỉ đọc, giữ chương trình khởi động cố định.","3.3"],
    ["CPU","Bộ xử lí trung tâm: tính toán và điều phối mọi việc.","3.2"],["SSD","Ổ lưu trữ điện tử nhanh, không bộ phận chuyển động.","3.4"],
    ["Tệp (file)","Một đơn vị dữ liệu có tên: bài viết, ảnh, nhạc…","4.2"],["Thư mục","Nơi chứa và sắp xếp các tệp như ngăn tủ.","4.2"],
    ["Mạng","Nhiều máy nối nhau để chia sẻ dữ liệu và thiết bị.","6.1"],["Máy chủ","Máy luôn bật, phục vụ dữ liệu cho máy khác.","6.4"]];
  var L=labShell(el,"<b>Chạm một thuật ngữ</b> để xem nghĩa dễ hiểu và nút khám phá sâu hơn.");
  var st=stats([["—","Thuật ngữ"],["—","Nghĩa dễ hiểu"],["—","Khám phá thêm"]]);
  L.stage.appendChild(st.el);
  var view=h("div","notice","Chọn một từ bên dưới. Ví dụ kinh điển: <b>RAM</b> là bàn làm việc tạm, <b>ROM</b> là cuốn sổ hướng dẫn in sẵn không sửa được.");
  L.view.appendChild(view);
  terms.forEach(function(t){
    var b=h("button","btn",t[0]);
    b.addEventListener("click",function(){
      st.set(0,t[0]); st.set(1,t[1]); st.set(2,"Nút "+t[2]);
      view.innerHTML="<b>"+t[0]+":</b> "+t[1]+" <i>(khám phá sâu ở nút "+t[2]+")</i>";
      L.say("Thuật ngữ không đáng sợ khi gắn với hình ảnh quen thuộc. Học một từ, hiểu một cơ chế.","good");
    });
    L.ctl.appendChild(b);
  });
};

/* 10.2 Lịch sử máy tính */
M.history=function(el){
  var eras=[
    ["Bàn tính cổ","Hàng nghìn năm trước","Con người đếm bằng hạt gỗ trên khung. Máy tính bắt đầu từ nhu cầu đếm và tính nhanh hơn tay.","ok"],
    ["Máy cơ học","Thế kỉ 19","Bánh răng và thẻ đục lỗ tính toán tự động. Ada Lovelace viết chương trình đầu tiên cho máy chưa từng được chế tạo.","ok"],
    ["Máy điện tử đầu tiên","1940","ENIAC to bằng cả căn phòng, hàng chục nghìn bóng đèn điện tử, tốn điện khủng khiếp — vì linh kiện lúc đó rất lớn.","warn"],
    ["Transistor và chip","1947 – 1970","Công tắc điện tử tí hon thay bóng đèn: máy nhỏ dần từ căn phòng xuống mặt bàn.","ok"],
    ["Máy tính cá nhân","1980 – 2000","Máy tính về nhà và trường học; giao diện đồ họa, chuột và đĩa mềm phổ biến.","ok"],
    ["Internet và di động","2000 – nay","Mọi máy nối nhau toàn cầu, điện thoại thành máy tính bỏ túi, AI học từ dữ liệu khổng lồ.","ok"]];
  var idx=0;
  var L=labShell(el,"<b>Đi dọc dòng thời gian</b>: vì sao máy tính đầu tiên to bằng cả căn phòng?");
  var st=stats([["—","Thời kì"],["—","Mốc"],["—","Bài học"]]);
  L.stage.appendChild(st.el);
  function render(){
    var e=eras[idx];
    L.view.innerHTML=""; L.view.appendChild(flowBox(eras.map(function(x,i){
      return [x[0],x[1],i===idx?"ok":i<idx?"warn":""];})));
    st.set(0,e[0]); st.set(1,e[1]); st.set(2,(idx+1)+"/"+eras.length);
    L.say("<b>"+e[0]+" ("+e[1]+"):</b> "+e[2],"good");
  }
  var prev=h("button","btn","◀ Thời kì trước"),next=h("button","btn primary","Thời kì tiếp theo ▶");
  prev.addEventListener("click",function(){if(idx>0)idx--;render();});
  next.addEventListener("click",function(){if(idx<eras.length-1)idx++;render();
    if(idx===eras.length-1)L.say("<b>Hết dòng thời gian.</b> Máy nhỏ dần nhờ linh kiện nhỏ dần: bóng đèn → transistor → chip tỉ công tắc. Lịch sử máy tính là lịch sử thu nhỏ và nối kết.","good");});
  L.ctl.appendChild(prev); L.ctl.appendChild(next); render();
};

/* 10.3 Nhân vật công nghệ */
M.people=function(el){
  var people=[
    ["Ada Lovelace","Viết chương trình máy tính đầu tiên (thế kỉ 19), trước cả khi máy được chế tạo."],
    ["Alan Turing","Đặt nền móng lí thuyết máy tính và phá mật mã, mở đường cho khoa học máy tính."],
    ["Grace Hopper","Tiên phong trình biên dịch: giúp con người viết lệnh bằng ngôn ngữ gần tiếng người."],
    ["Tim Berners-Lee","Phát minh World Wide Web và tặng miễn phí cho nhân loại."]];
  var quiz=0,score=0,done=false;
  var L=labShell(el,"<b>Ai làm việc gì?</b> Đọc đóng góp rồi chọn đúng nhân vật.");
  var st=stats([["—","Câu"],["—","Đúng"],["—","Nhân vật"]]);
  L.stage.appendChild(st.el);
  var q=h("div","notice",""); L.view.appendChild(q);
  function render(){
    if(done)return;
    q.innerHTML="<b>Đóng góp:</b> "+people[quiz][1];
    st.set(0,(quiz+1)+"/"+people.length); st.set(1,score+"/"+people.length); st.set(2,"?");
  }
  people.forEach(function(p,i){
    var b=h("button","btn",p[0]);
    b.addEventListener("click",function(){
      if(done)return;
      if(i===quiz){score++;L.say("<b>Đúng: "+p[0]+".</b> "+p[1],"good");}
      else L.say("<b>Chưa đúng.</b> Đáp án là <b>"+people[quiz][0]+"</b>: "+people[quiz][1],"warn");
      quiz++;
      if(quiz>=people.length){done=true;st.set(0,"Hoàn thành");st.set(1,score+"/"+people.length);st.set(2,"4 nhân vật");
        q.innerHTML="<b>Hoàn thành!</b> Em nhớ đúng "+score+"/"+people.length+" nhân vật. Công nghệ tiến bộ nhờ nhiều con người, nhiều thế hệ nối tiếp nhau.";}
      else render();
    });
    L.ctl.appendChild(b);
  });
  render();
};

/* 10.4 Tài liệu giáo viên */
M.teacher=function(el){
  var cases=[
    ["Máy chậm khi mở nhiều chương trình","Nút 3.3 RAM + 9.4 Tối ưu cấu hình","Hỏi học sinh dự đoán trước khi mở thêm chương trình; quan sát RAM đầy dần."],
    ["Cả dãy máy mất mạng","Nút 9.2 Sa bàn mạng + 6.1 Mạng máy tính","Khoanh vùng theo dãy: lỗi một dãy thường do dây/bộ chuyển mạch của dãy đó."],
    ["Học sinh tin mọi câu trả lời của AI","Nút 8.4 AI có thể sai + 8.6 AI trong lớp học","Cho lớp xét một câu trả lời sai tự tin, rồi kiểm chứng bằng nguồn khác."],
    ["Thư lạ xin mật khẩu","Nút 7.2 Thư giả + 7.1 Mật khẩu mạnh","Soi địa chỉ người gửi, dấu hiệu ép thời gian; không bấm liên kết lạ."],
    ["Bài làm biến mất sau khi tắt máy","Nút 4.2 Tệp và thư mục + 7.3 Sao lưu","Phân biệt RAM tạm thời với ổ cứng lâu dài; tập thói quen lưu + sao lưu."]];
  var L=labShell(el,"<b>Chọn tình huống thật trong lớp</b> để nhận nút COSPUTER nên mở và câu hỏi gợi mở. Tự bồi dưỡng, không chen phân phối chương trình.");
  var st=stats([["—","Tình huống"],["—","Mở nút"],["—","Cách dùng 3–5 phút"]]);
  L.stage.appendChild(st.el);
  var view=h("div","notice","COSPUTER là kho tự khám phá: thầy cô tra cứu khi cần, học sinh tò mò tự đi sâu. Trong tiết chính khóa chỉ nên dùng 3–5 phút minh họa khi khớp bài.");
  L.view.appendChild(view);
  cases.forEach(function(c){
    var b=h("button","btn",c[0]);
    b.addEventListener("click",function(){
      st.set(0,c[0]); st.set(1,c[1]); st.set(2,"Dự đoán → thao tác → giải thích");
      view.innerHTML="<b>"+c[0]+"</b><br>Mở: <b>"+c[1]+"</b><br>"+c[2];
      L.say("Nguyên tắc dùng trong lớp: <b>một nút, một câu hỏi lớn, học sinh dự đoán trước khi thao tác</b>.","good");
    });
    L.ctl.appendChild(b);
  });
};

/* 10.5 Thuật ngữ Anh – Việt */
M.envocab=function(el){
  var words=[
    ["Save","Lưu bài","Hình đĩa mềm vì ngày xưa lưu vào đĩa mềm; biểu tượng sống lâu hơn vật thật."],
    ["File","Tệp","Một đơn vị dữ liệu có tên, như một tờ giấy trong tủ hồ sơ."],
    ["Folder","Thư mục","Ngăn chứa tệp, như bìa hồ sơ giấy."],
    ["Download","Tải xuống","Nhận bản sao từ máy chủ về máy của em."],
    ["Password","Mật khẩu","Chìa khóa bí mật của tài khoản, không chia sẻ."],
    ["Network","Mạng","Nhiều máy nối nhau để chia sẻ dữ liệu và thiết bị."]];
  var idx=0,score=0,done=false;
  var L=labShell(el,"<b>Thuật ngữ tiếng Anh này nghĩa là gì?</b> Chọn nghĩa tiếng Việt đúng.");
  var st=stats([["—","Từ"],["—","Đúng"],["—","Ghi nhớ"]]);
  L.stage.appendChild(st.el);
  var q=h("div","notice",""); L.view.appendChild(q);
  var opts=h("div","opts"); L.view.appendChild(opts);
  function render(){
    if(done)return;
    var w=words[idx];
    q.innerHTML="<b>"+w[0]+"</b> nghĩa là gì?";
    st.set(0,(idx+1)+"/"+words.length); st.set(1,score+"/"+words.length); st.set(2,w[0]);
    var choices=words.map(function(x){return x[1];}).filter(function(x){return x!==w[1];}).slice(0,2);
    choices.splice(idx%3,0,w[1]);
    opts.innerHTML="";
    choices.forEach(function(c){
      var b=h("button","opt",c);
      b.addEventListener("click",function(){
        if(done)return;
        if(c===w[1]){score++;L.say("<b>Đúng: "+w[0]+" = "+w[1]+".</b> "+w[2],"good");}
        else L.say("<b>Chưa đúng.</b> "+w[0]+" = <b>"+w[1]+"</b>. "+w[2],"warn");
        idx++;
        if(idx>=words.length){done=true;st.set(0,"Hoàn thành");st.set(1,score+"/"+words.length);st.set(2,"6 thuật ngữ");
          q.innerHTML="<b>Hoàn thành!</b> Em đúng "+score+"/"+words.length+" thuật ngữ. Hiểu từ gốc giúp đọc giao diện tiếng Anh không còn sợ.";
          opts.innerHTML="";}
        else render();
      });
      opts.appendChild(b);
    });
  }
  render();
};

/* 1.7 Cảm biến và tín hiệu số */
M.sensoradc=function(el){
 var temp=25,fan=false;
 var L=labShell(el,"<b>Kéo nhiệt độ</b>: cảm biến LM35 cho 10 mV/°C, ADC 10 bit đổi điện áp thành mã số. Quạt bật ở 32°C, tắt ở 30°C.");
 var st=stats([["25°C","Nhiệt độ"],["250 mV","Điện áp cảm biến"],["51","Mã ADC"],["Tắt","Quạt"]]); L.stage.appendChild(st.el);
 function render(){
  var mv=temp*10, code=Math.floor(mv/5000*1023);
  if(temp>=32)fan=true; else if(temp<=30)fan=false;
  L.view.innerHTML=""; L.view.appendChild(svgBox(
   "<rect x='90' y='45' width='70' height='170' rx='35' fill='#e0f2fe'/><rect x='90' y='"+(215-temp*3.2)+"' width='70' height='"+(temp*3.2)+"' rx='30' fill='#ef4444'/><text x='125' y='240' text-anchor='middle' font-size='20' font-weight='900'>"+temp+"°C</text>"+
   "<rect x='230' y='90' width='210' height='42' rx='21' fill='#e5e7eb'/><rect x='230' y='90' width='"+Math.min(210,mv/500*210)+"' height='42' rx='21' fill='#f59e0b'/><text x='335' y='82' text-anchor='middle' font-size='20' font-weight='900'>"+mv+" mV</text>"+
   "<rect x='500' y='70' width='150' height='90' rx='18' fill='#dbeafe'/><text x='575' y='108' text-anchor='middle' font-size='20' font-weight='900'>ADC</text><text x='575' y='142' text-anchor='middle' font-size='30' font-weight='900'>"+code+"</text>"+
   "<circle cx='575' cy='205' r='34' fill='"+(fan?"#bbf7d0":"#e5e7eb")+"'/><text x='575' y='213' text-anchor='middle' font-size='19' font-weight='900'>"+(fan?"QUẠT BẬT":"QUẠT TẮT")+"</text>",
   "Nhiệt kế, thanh điện áp, mã ADC và quạt"));
  st.set(0,temp+"°C");st.set(1,mv+" mV");st.set(2,code);st.set(3,fan?"Bật":"Tắt");
  L.say("Ở <b>"+temp+"°C</b>, cảm biến cho <b>"+mv+" mV</b>, ADC mã <b>"+code+"</b> (độ phân giải khoảng 0,49°C/mã). "+(temp===31?"31°C nằm trong vùng trễ 30–32°C nên quạt giữ trạng thái trước đó, tránh bật/tắt liên tục.":fan?"Đã qua ngưỡng 32°C nên quạt bật.":"Chưa tới ngưỡng bật hoặc đã xuống ngưỡng tắt."),"good");
 }
 var s=slider("Nhiệt độ",0,50,25,1,"°C"); s.input.addEventListener("input",function(){temp=+s.input.value;render();});
 L.ctl.appendChild(s.wrap); render();
};
/* 2.7 Bit kiểm tra lỗi */
M.parity=function(el){
 var letters={A:65,B:66,C:67},letter="A",flips=0;
 var L=labShell(el,"<b>Chọn chữ và số bit bị nhiễu lật</b>. Bit đầu tiên là bit chẵn lẻ chẵn.");
 var st=stats([["—","Gói gửi"],["—","Gói nhận"],["—","Số bit 1"],["—","Kết luận"]]); L.stage.appendChild(st.el);
 function bitsOf(v){return v.toString(2).padStart(8,"0");}
 function render(){
  var data=letters[letter], ones=data.toString(2).split("1").length-1, parity=ones%2, sent=(parity<<7)|data;
  var recv=sent; if(flips>=1)recv^=1; if(flips>=2)recv^=2;
  var rones=recv.toString(2).split("1").length-1, ok=rones%2===0;
  L.view.innerHTML=""; var row=h("div","bits");
  bitsOf(recv).split("").forEach(function(b,i){var btn=h("button","bit"+(b==="1"?" on":""),"<span>"+b+"</span><small>"+(i===0?"kiểm tra":"dữ liệu")+"</small>");btn.disabled=true;row.appendChild(btn);});
  L.view.appendChild(row);
  st.set(0,bitsOf(sent));st.set(1,bitsOf(recv));st.set(2,rones);st.set(3,ok?"Chẵn — nhận":"Lẻ — báo lỗi");
  L.say(flips===2?"Lật <b>2 bit</b> làm tổng vẫn chẵn nên máy <b>không phát hiện</b> được lỗi. Bit chẵn lẻ chỉ là lớp kiểm tra đơn giản.":ok?"Tổng số bit 1 là chẵn, gói qua được kiểm tra.":"Tổng số bit 1 là lẻ, máy biết gói đã hỏng và xin gửi lại.",flips===2?"warn":"good");
 }
 L.ctl.appendChild(seg(["Chữ A","Chữ B","Chữ C"],function(i){letter="ABC"[i];render();}));
 L.ctl.appendChild(seg(["Không nhiễu","Lật 1 bit","Lật 2 bit"],function(i){flips=i;render();}));
 render();
};
/* 3.7 GPU */
M.gpu=function(el){
 var res=[640*480,1280*720,1920*1080],names=["640×480","1280×720","1920×1080"],ri=2,painters=1000,fps=60;
 var L=labShell(el,"<b>Chọn độ phân giải, số họa sĩ song song và fps</b>. Mô hình rút gọn: mỗi họa sĩ tô 1 điểm ảnh mỗi nhịp.");
 var st=stats([["—","Điểm ảnh/khung"],["—","Nhịp/khung"],["—","Điểm ảnh/giây"],["16,7 ms","Ngân sách 60 fps"]]); L.stage.appendChild(st.el);
 function render(){
  var px=res[ri], beats=Math.ceil(px/painters);
  L.view.innerHTML=""; var grid=h("div","careers");
  for(var i=0;i<24;i++){var c=h("div","career","Điểm ảnh "+(i+1));c.style.background=i%3?"#dbeafe":"#fef3c7";grid.appendChild(c);}
  L.view.appendChild(grid);
  st.set(0,fmt(px)+" ("+names[ri]+")");st.set(1,fmt(beats));st.set(2,fmt(px*fps));st.set(3,(1000/fps).toFixed(1).replace(".",",")+" ms");
  L.say("1080p60 cần <b>124.416.000 điểm ảnh/giây</b>. GPU thật phức tạp hơn mô hình họa sĩ, nhưng ý chính là <b>song song hàng loạt</b>.","good");
 }
 L.ctl.appendChild(seg(names,function(i){ri=i;render();})); L.ctl.querySelectorAll("button")[2].click();
 L.ctl.appendChild(seg(["1 họa sĩ","100 họa sĩ","1.000 họa sĩ"],function(i){painters=[1,100,1000][i];render();}));
 L.ctl.appendChild(seg(["30 fps","60 fps"],function(i){fps=i?60:30;render();}));
 render();
};
/* 4.7 Chia lượt CPU */
M.scheduler=function(el){
 var q=2;
 var L=labShell(el,"<b>Ba việc:</b> Vẽ 6, Nhạc 4, Soạn thảo 2 đơn vị. Chọn lượng tử chia lượt.");
 var st=stats([["—","Việc ngắn xong lúc"],["—","Số lần chuyển"],["5,33","Chờ trung bình"]]); L.stage.appendChild(st.el);
 function render(){
  var jobs=[["Vẽ",6],["Nhạc",4],["Soạn",2]],seq=[],t=0,done={};
  while(jobs.some(function(j){return j[1]>0;})){jobs.forEach(function(j){if(j[1]>0){var run=Math.min(q,j[1]);seq.push([j[0],t,t+run]);t+=run;j[1]-=run;if(j[1]===0)done[j[0]]=t;}});}
  L.view.innerHTML=""; var g=h("div","gantt");
  ["Vẽ","Nhạc","Soạn"].forEach(function(name){var row=h("div","grow");row.appendChild(h("span","glabel",name));
   for(var i=0;i<12;i++){var on=seq.some(function(x){return x[0]===name&&i>=x[1]&&i<x[2];});row.appendChild(h("span","gcell"+(on?" on":""),on?"CPU":"·"));}
   g.appendChild(row);});
  L.view.appendChild(g);
  st.set(0,done["Soạn"]);st.set(1,seq.length-1);
  L.say("Lượng tử <b>"+q+"</b>: việc ngắn xong lúc <b>"+done["Soạn"]+"</b> thay vì 12 khi làm tuần tự; chuyển việc <b>"+(seq.length-1)+"</b> lần. Chia lượt cải thiện đáp ứng, không xóa mọi chờ đợi.","good");
 }
 L.ctl.appendChild(seg(["Lượng tử 1","Lượng tử 2","Lượng tử 3"],function(i){q=i+1;render();}));
 L.ctl.querySelectorAll("button")[1].click(); render();
};
/* 5.7 Tìm kiếm nhị phân */
M.binarysearch=function(el){
 var lo=1,hi=100,target=73,steps=0,sorted=true,last=null;
 var L=labShell(el,"<b>Đoán số bí mật 73 trong 1–100</b> bằng cách luôn đoán giữa vùng còn khả thi.");
 var st=stats([["1–100","Vùng còn lại"],["0","Số lần đoán"],["7","Tối đa cần"]]); L.stage.appendChild(st.el);
 function render(){
  L.view.innerHTML=""; var barEl=h("div","pipe"); var left=(lo-1),width=(hi-lo+1);
  barEl.innerHTML="<i style='transform:translateX("+left+"%) scaleX("+(width/100)+")'></i>"; L.view.appendChild(barEl);
  L.view.appendChild(h("p",null,last===null?"Bấm <b>Đoán giữa</b> để bắt đầu.":"Vừa đoán <b>"+last+"</b>"+(last===target?" — đúng!":last<target?" — thấp hơn số bí mật, loại nửa trái.":" — cao hơn số bí mật, loại nửa phải.")));
  st.set(0,lo+"–"+hi);st.set(1,steps);
  L.say(sorted?"Dãy đã sắp xếp nên mỗi lần đoán loại được khoảng một nửa khả năng. Dãy đúng: <b>50 → 75 → 62 → 68 → 71 → 73</b>.":"Dãy chưa sắp xếp: loại nửa có thể loại luôn đáp án, thuật toán không còn bảo đảm.","good");
 }
 var b=h("button","btn primary","Đoán giữa"); b.addEventListener("click",function(){if(lo>hi||last===target)return;last=Math.floor((lo+hi)/2);steps++;if(last<target)lo=last+1;else if(last>target)hi=last-1;render();});
 var r=h("button","btn","Từ đầu"); r.addEventListener("click",function(){lo=1;hi=100;steps=0;last=null;render();});
 L.ctl.appendChild(b);L.ctl.appendChild(r);
 L.ctl.appendChild(seg(["Đã sắp xếp","Chưa sắp xếp"],function(i){sorted=i===0;render();}));
 render();
};
/* 6.7 Băng thông và độ trễ */
M.bandwidth=function(el){
 var mb=80,mbps=100,users=1,ping=40;
 var L=labShell(el,"<b>Kéo dung lượng, tốc độ, số người dùng</b>. Nhớ: 1 byte = 8 bit.");
 var st=stats([["—","Thời gian lí tưởng"],["—","Mỗi người nhận"],["—","Độ trễ"]]); L.stage.appendChild(st.el);
 function render(){
  var each=mbps/users, sec=mb*8/each;
  L.view.innerHTML=""; var pipe=h("div","pipe"); pipe.innerHTML="<i style='transform:scaleX("+Math.min(1,mbps/200)+")'></i>"; L.view.appendChild(pipe);
  L.view.appendChild(h("p",null,"Ống truyền "+mbps+" Mbps chia cho "+users+" người · sóng ping "+ping+" ms đi riêng, không phải thời gian tải tệp."));
  st.set(0,sec.toFixed(1).replace(".",",")+" giây");st.set(1,each+" Mbps");st.set(2,ping+" ms");
  L.say("Tệp <b>"+mb+" MB</b> = "+(mb*8)+" Mb. Ở "+each+" Mbps mỗi người, thời gian lí tưởng là <b>"+sec.toFixed(1).replace(".",",")+" giây</b>; thực tế còn hao phí.","good");
 }
 var s1=slider("Dung lượng tệp",10,500,80,10,"MB"),s2=slider("Tốc độ đường truyền",10,200,100,10,"Mbps");
 s1.input.addEventListener("input",function(){mb=+s1.input.value;render();});
 s2.input.addEventListener("input",function(){mbps=+s2.input.value;render();});
 L.ctl.appendChild(s1.wrap);L.ctl.appendChild(s2.wrap);
 L.ctl.appendChild(seg(["1 người","2 người","4 người","8 người"],function(i){users=[1,2,4,8][i];render();}));
 L.ctl.appendChild(seg(["Ping 5 ms","Ping 40 ms","Ping 120 ms"],function(i){ping=[5,40,120][i];render();}));
 render();
};
/* 7.7 Xác thực hai bước */
M.twofactor=function(el){
 var on=true,share=false;
 var L=labShell(el,"<b>Tài khoản giả lập:</b> kẻ xấu đã biết mật khẩu. Bật xác thực hai bước và thử tình huống chia sẻ mã.");
 var st=stats([["Đã lộ","Mật khẩu"],["—","Mã 6 số"],["5/1.000.000","Đoán trúng tối đa"]]); L.stage.appendChild(st.el);
 function render(){
  var safe=on&&!share;
  L.view.innerHTML=""; var d=h("div","doors");
  d.innerHTML="<div class='door locked'>Cửa 1<br>Mật khẩu đã lộ</div><div class='door "+(safe?"locked":"open")+"'>Cửa 2<br>"+(on?(share?"Mã đã bị đọc cho kẻ xấu":"Mã trên thiết bị của em"):"Chưa bật")+"</div>";
  L.view.appendChild(d); st.set(1,on?"Đổi mỗi 30 giây":"Không có");
  L.say(safe?"<b>Kẻ xấu bị chặn ở cửa hai.</b> Mã đổi mỗi 30 giây, tối đa 5 lần thử; không đọc mã cho ai.":share?"<b>Đọc mã là trao lớp khóa thứ hai.</b> Dù có xác thực hai bước, tài khoản vẫn mất.":"Chỉ mật khẩu đã lộ thì kẻ xấu vào được. Hãy bật lớp khóa thứ hai.",safe?"good":"warn");
 }
 L.ctl.appendChild(seg(["Bật hai bước","Tắt hai bước"],function(i){on=i===0;render();}));
 L.ctl.appendChild(seg(["Không chia sẻ mã","Đọc mã cho người lạ"],function(i){share=i===1;render();}));
 render();
};
/* 8.7 AI dự đoán từ tiếp theo */
M.nexttoken=function(el){
 var words=[["ngủ",40],["ăn",25],["chạy",20],["kêu",14],["bay",1]],sentence="Con mèo đang",mode=0;
 var L=labShell(el,"<b>AI chọn từ tiếp theo theo xác suất</b> trong kho ngữ cảnh thu nhỏ 100 lượt.");
 var st=stats([["—","Câu đang tạo"],["—","Từ vừa chọn"]]); L.stage.appendChild(st.el);
 function render(picked){
  L.view.innerHTML=""; var box=h("div","probbars");
  words.forEach(function(w){box.innerHTML+="<div class='probbar'><b>"+w[0]+"</b><span class='track'><i style='width:"+w[1]+"%'></i></span><span>"+w[1]+"%</span></div>";});
  L.view.appendChild(box); st.set(0,sentence); st.set(1,picked||"—");
  L.say("Luôn chọn cao nhất thì dễ đoán; lấy mẫu theo trọng số thì câu đa dạng hơn nhưng đôi khi lạ hoặc sai. AI thật dùng token và ngữ cảnh dài hơn nhiều.","good");
 }
 var b=h("button","btn primary","Chọn từ tiếp theo"); b.addEventListener("click",function(){
  var pick=words[0][0];
  if(mode===1){var r=Math.random()*100,acc=0;for(var i=0;i<words.length;i++){acc+=words[i][1];if(r<acc){pick=words[i][0];break;}}}
  sentence+=" "+pick; render(pick);
 });
 var r=h("button","btn","Từ đầu"); r.addEventListener("click",function(){sentence="Con mèo đang";render();});
 L.ctl.appendChild(seg(["Luôn chọn cao nhất","Lấy mẫu ngẫu nhiên"],function(i){mode=i;}));
 L.ctl.appendChild(b);L.ctl.appendChild(r); render();
};
/* 9.7 Hành trình một cú nhấp chuột */
M.clicktrace=function(el){
 var dnsCache=false,fastLoad=false,hz120=false;
 var L=labShell(el,"<b>Bộ số đo của mô hình</b>: tìm nút thắt và chọn cải tiến đưa tổng dưới 100 ms.");
 var st=stats([["—","Tổng thời gian"],["Mạng 40 ms","Nút thắt"],["100 ms","Ngân sách"]]); L.stage.appendChild(st.el);
 function render(){
  var parts=[["Chuột",8],["HĐH",2],["CPU",5],["DNS",dnsCache?0:30],["Mạng",40],["Máy chủ",20],["Tải",fastLoad?5:25],["Vẽ khung",hz120?8.3:16.7]];
  var total=parts.reduce(function(a,p){return a+p[1];},0);
  L.view.innerHTML=""; var g=h("div","gantt");
  parts.forEach(function(p){var row=h("div","grow");row.appendChild(h("span","glabel",p[0]));
   var cell=h("span","gcell"+(p[1]>=30?" on":""),p[1].toString().replace(".",",")+" ms");cell.style.flex=Math.max(.25,p[1]/10);row.appendChild(cell);g.appendChild(row);});
  L.view.appendChild(g); st.set(0,total.toFixed(1).replace(".",",")+" ms");
  L.say(total<100?"<b>Đạt ngân sách dưới 100 ms.</b> Cải tiến đúng nút thắt hiệu quả hơn nâng mọi thứ.":"Tổng <b>"+total.toFixed(1).replace(".",",")+" ms</b>. Mạng 40 ms là đoạn lớn nhất; đệm DNS và tải nhanh đưa tổng xuống 96,7 ms.",total<100?"good":"warn");
 }
 L.ctl.appendChild(seg(["DNS chưa đệm","DNS đã đệm"],function(i){dnsCache=i===1;render();}));
 L.ctl.appendChild(seg(["Tải thường","Tải nhanh"],function(i){fastLoad=i===1;render();}));
 L.ctl.appendChild(seg(["Màn hình 60 Hz","Màn hình 120 Hz"],function(i){hz120=i===1;render();}));
 render();
};
/* 10.6 Nghề nghiệp công nghệ */
M.careers=function(el){
 var interests=["Logic","Vẽ/thiết kế","Kể chuyện","Giúp người","Máy móc","Dữ liệu"],picked=[0,5,3];
 var jobs=[["Lập trình viên",[2,0,1,0,0,1],"5.7 · 5.4"],["Thiết kế giao diện",[0,2,1,1,0,0],"5.3 · 2.3"],["Kiểm thử phần mềm",[2,0,0,1,0,1],"5.4 · 4.5"],["Quản trị mạng",[1,0,0,1,2,0],"6.1 · 9.2"],["Phân tích dữ liệu",[2,0,1,0,0,2],"2.1 · 8.1"],["An toàn thông tin",[2,0,0,1,0,1],"7.1 · 7.7"],["Kĩ sư phần cứng",[1,0,0,0,2,0],"3.6 · 1.7"],["Giáo viên Tin học",[1,1,1,2,0,0],"10.4 · 8.6"]];
 var L=labShell(el,"<b>Chọn 3 sở thích</b> (mặc định Logic, Dữ liệu, Giúp người). Điểm chỉ để khám phá, không định nghề.");
 var st=stats([["—","Gợi ý đầu"],["6","Điểm tối đa"]]); L.stage.appendChild(st.el);
 function render(){
  var scored=jobs.map(function(j){return [j[0],picked.reduce(function(a,i){return a+j[1][i];},0),j[2]];}).sort(function(a,b){return b[1]-a[1];});
  L.view.innerHTML=""; var grid=h("div","careers");
  scored.forEach(function(j){grid.appendChild(h("div","career","<b>"+j[0]+"</b><br>"+j[1]+"/6 điểm<br><small>Học tiếp: nút "+j[2]+"</small>"));});
  L.view.appendChild(grid); st.set(0,scored[0][0]+" "+scored[0][1]+"/6");
  L.say("Đổi một sở thích và xem thứ hạng thay đổi. Nghề thật cần học, thử việc thật và phối hợp nhiều người.","good");
 }
 interests.forEach(function(name,i){var b=h("button","btn"+(picked.indexOf(i)>=0?" primary":""),name);
  b.addEventListener("click",function(){var at=picked.indexOf(i);if(at>=0)picked.splice(at,1);else{picked.push(i);if(picked.length>3)picked.shift();}
   L.ctl.querySelectorAll("button").forEach(function(x,j){x.className="btn"+(picked.indexOf(j)>=0?" primary":"");});render();});
  L.ctl.appendChild(b);});
 render();
};


/* ---------- Hình trạng thái thật cho các nút còn thẻ quy trình chữ ----------
   Mỗi cảnh SVG đổi theo trạng thái thật của mô hình: lựa chọn đang bật,
   bước đang chạy, thanh kéo, số liệu đọc ra và thông báo kết quả. */
var VIS={
compress:["pipeline","Nén dữ liệu",["Dữ liệu gốc","Đếm lần lặp","Gói nén","Giải nén"]],
cpu:["chip","Chu trình CPU",["Lấy lệnh","Giải mã","Thực thi","Ghi kết quả"]],
build:["assembly","Lắp máy cân bằng",["CPU","RAM","Ổ cứng","Nhu cầu"]],
boot:["pipeline","Khởi động máy",["Bật nguồn","Tự kiểm tra","Nạp hệ điều hành","Màn hình chính"]],
files:["folders","Tệp và thư mục",["Bài làm","Ảnh lớp","Âm nhạc","Thùng rác"]],
errors:["alert","Đọc thông báo lỗi",["Thông báo","Nguyên nhân","Cách xử lí","Kiểm tra lại"]],
shutdown:["powerstate","Lưu trước khi tắt",["Đang vẽ","Lưu vào ổ cứng","Ngủ / Tắt","An toàn"]],
diagnose:["diagnose","Trạm chẩn đoán",["Triệu chứng","Kiểm tra","Nguyên nhân","Sửa và thử lại"]],
network:["network","Mạng lớp học",["Máy học sinh","Bộ chuyển mạch","Máy in","Internet"]],
packets:["packets","Gói tin đi qua mạng",["Chia gói","Tuyến chính","Tuyến dự phòng","Ghép lại"]],
dns:["dns","DNS tra địa chỉ",["Tên trang","Máy tra cứu","Máy chủ tên miền","Địa chỉ IP"]],
webserver:["server","Trình duyệt và máy chủ",["Trình duyệt","Yêu cầu","Máy chủ","Trang web"]],
cloudmail:["cloud","Thư và đám mây",["Máy của em","Máy chủ thư","Đám mây","Thiết bị khác"]],
wifi:["wifi","Sóng Wi-Fi",["Bộ phát","Sóng radio","Tường chắn","Máy nhận"]],
phishing:["shield","Nhận diện thư giả",["Người gửi","Nội dung","Liên kết","Quyết định"]],
backup:["backup","Sao lưu 3 nơi",["Trên máy","USB","Đám mây","Khôi phục"]],
footprint:["trail","Dấu chân số",["Đăng bài","Ảnh và vị trí","Người xem","Dấu vết còn lại"]],
civility:["chat","Ứng xử văn minh",["Đọc kĩ","Nghĩ trước","Viết lịch sự","Báo người lớn"]],
power:["gauge","Nguồn điện",["Ổ cắm","Bộ nguồn","Bo mạch","Linh kiện"]],
transistor:["transistor","Transistor đóng mở",["Cực nguồn","Kênh dẫn","Cổng điều khiển","Cực máng"]],
battery:["gauge","Pin và an toàn",["Pin","Mức điện","Nhiệt độ","Sạc an toàn"]],
thermal:["gauge","Tản nhiệt",["Chip nóng","Tản nhiệt","Quạt","Khí mát"]],
apps:["apps","Ứng dụng",["Biểu tượng","Mở ứng dụng","Cửa sổ","Đóng ứng dụng"]],
browser:["browser","Trình duyệt web",["Địa chỉ","Tải trang","Hiển thị","Tương tác"]],
ui:["ui","Giao diện người dùng",["Nút bấm","Thanh kéo","Công tắc","Phản hồi"]],
testing:["checklist","Kiểm thử chương trình",["Trường hợp thử","Chạy thử","So kết quả","Sửa lỗi"]],
license:["scale","Bản quyền phần mềm",["Tác giả","Giấy phép","Người dùng","Chia sẻ đúng luật"]],
lifecycle:["cycle","Vòng đời chương trình",["Ý tưởng","Viết mã","Kiểm thử","Cập nhật"]],
mldat:["ai","Máy học từ dữ liệu",["Dữ liệu","Mẫu","Mô hình","Dự đoán"]],
training:["ai","Huấn luyện mô hình",["Ví dụ","Đo sai số","Điều chỉnh","Kiểm tra"]],
recognition:["vision","Nhận diện",["Hình / tiếng","Đặc trưng","So mẫu","Kết quả"]],
aiwrong:["alert","AI có thể sai",["Câu trả lời","Kiểm chứng","Nguồn tin cậy","Sửa lại"]],
airesponsibility:["shield","Trách nhiệm con người",["AI gợi ý","Con người kiểm","Quyết định","Chịu trách nhiệm"]],
aiclass:["classroom","AI trong lớp học",["Học sinh","AI hỗ trợ","Giáo viên","Bài làm của em"]],
optimize:["config","Tối ưu cấu hình",["Nhu cầu","Linh kiện","Ngân sách","Cân bằng"]],
project:["roadmap","Dự án cuối kì",["Kế hoạch","Làm sản phẩm","Thử nghiệm","Trình bày"]],
engineer:["diagnose","Thử thách kỹ sư nhí",["Quan sát","Giả thuyết","Thử sửa","Kết luận"]],
glossary:["book","Từ điển thuật ngữ",["Thuật ngữ","Định nghĩa","Ví dụ","Ghi nhớ"]],
history:["timeline","Lịch sử máy tính",["Bàn tính cổ","Máy cơ học","1940 máy điện tử","1947 transistor","1980 máy cá nhân","2000 Internet và AI"]],
people:["people","Nhân vật công nghệ",["Nhà phát minh","Lập trình viên","Kĩ sư","Giáo viên"]],
teacher:["dashboard","Tài liệu giáo viên",["Bài học","Mô hình","Câu hỏi","Đánh giá"]],
envocab:["cards","Thuật ngữ Anh – Việt",["English","Nghĩa Việt","Ví dụ","Luyện nhớ"]]
};
function cvEsc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function cvWrap(s,max){var words=String(s).split(/\s+/),lines=[""],i=0;words.forEach(function(w){if((lines[i]+" "+w).trim().length>max&&lines[i]){i++;lines[i]=w;}else lines[i]=(lines[i]+" "+w).trim();});return lines.slice(0,2);}
function cvText(x,y,s,cls,anchor){return cvWrap(s,16).map(function(l,i){return '<text x="'+x+'" y="'+(y+i*17)+'" text-anchor="'+(anchor||"middle")+'" class="'+cls+'">'+cvEsc(l)+'</text>';}).join("");}
function cvState(mount,n){
  var seg=mount.querySelector(".seg button.on"), segBtns=mount.querySelectorAll(".seg button");
  var segIdx=seg?Array.prototype.indexOf.call(segBtns,seg):-1;
  var steps=mount.querySelectorAll(".step"), stepIdx=-1, done=0;
  steps.forEach(function(s,i){if(s.classList.contains("active"))stepIdx=i;if(s.classList.contains("done"))done++;});
  var flow=mount.querySelectorAll(".flownode"), flowIdx=-1, flowBad=false, flowWarn=false, flowStates=[];
  flow.forEach(function(s,i){flowStates.push(s.classList.contains("bad")?"bad":s.classList.contains("warn")?"warn":s.classList.contains("ok")?"done":"");if(s.classList.contains("ok")||s.classList.contains("warn")||s.classList.contains("bad"))flowIdx=i;if(s.classList.contains("bad"))flowBad=true;if(s.classList.contains("warn"))flowWarn=true;});
  var range=mount.querySelector('input[type="range"]'), pct=null, rangeTxt="";
  if(range){var mn=+range.min||0,mx=+range.max||100;pct=mx>mn?Math.round((+range.value-mn)/(mx-mn)*100):0;var out=range.parentElement&&range.parentElement.querySelector("output");rangeTxt=out?out.textContent:range.value;}
  var stats=[];mount.querySelectorAll(".readout .stat").forEach(function(s){var b=s.querySelector("b"),sp=s.querySelector("span");if(b&&sp)stats.push(sp.textContent+": "+b.textContent);});
  var notices=mount.querySelectorAll(".notice"), note=notices.length?notices[notices.length-1]:null;
  var noteTxt=note?note.textContent.trim().replace(/\s+/g," "):"";
  var onBtns=mount.querySelectorAll("button.on,.switch.on,.folderbtn.on,.opt.right");
  var active=stepIdx>=0?stepIdx:(flowIdx>=0?flowIdx:(segIdx>=0?segIdx:(pct!=null?Math.round(pct/100*(n-1)):Math.min(onBtns.length,n-1))));
  if(done>=n)active=n-1;
  var status=flowBad||(note&&note.classList.contains("bad"))?"bad":(flowWarn||(note&&note.classList.contains("warn"))?"warn":"good");
  var caption=(seg?seg.textContent.trim():"")+(rangeTxt?" · "+rangeTxt:"")+(stats.length?" · "+stats.slice(0,2).join(" · "):"");
  if(!caption)caption=noteTxt;
  if(caption.length>104)caption=caption.slice(0,101)+"…";
  caption=caption.replace(/^\s*·\s*/,"");
  return {active:Math.max(0,Math.min(n-1,active)),done:done,pct:pct,status:status,caption:caption,note:noteTxt,flowStates:flowStates,stats:stats};
}
function cvNode(x,y,r,label,state,sub){
  var cls="cv-node "+state;
  return '<g class="'+cls+'"><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/><circle class="cv-core" cx="'+x+'" cy="'+y+'" r="'+Math.max(7,r*0.34)+'"/>'+
    cvText(x,y+r+22,label,"cv-label")+(sub?'<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" class="cv-num">'+cvEsc(sub)+'</text>':"")+"</g>";
}
function cvScene(key,mount){
  var cfg=VIS[key],kind=cfg[0],title=cfg[1],labels=cfg[2],st=cvState(mount,labels.length);
  var W=760,H=330,body="",i,x,y;
  function stateAt(idx){if(st.flowStates.length===labels.length&&st.flowStates[idx])return st.flowStates[idx];return idx<st.active||idx<st.done?"done":(idx===st.active?(st.status==="bad"?"bad":st.status==="warn"?"warn":"active"):"");}
  body+='<rect class="cv-bg" x="8" y="8" width="744" height="314" rx="26"/>';
  body+='<text x="34" y="42" class="cv-title">'+cvEsc(title)+'</text>';
  body+='<text x="726" y="42" text-anchor="end" class="cv-step">Bước '+(st.active+1)+' / '+labels.length+'</text>';
  if(kind==="transistor"){
    var on=/Mở \(1\)|Điện áp cổng: Bật|kênh dẫn mở/i.test(st.stats.join(" ")+" "+st.note+" "+mount.textContent), electrons="";
    for(i=0;i<7;i++)electrons+='<circle class="cv-electron'+(on?" on":"")+'" cx="'+(205+i*58)+'" cy="'+(196-(i%2)*18)+'" r="9"/>';
    body+='<rect class="cv-slab" x="120" y="205" width="520" height="58" rx="14"/>'+
      '<rect class="cv-contact" x="120" y="150" width="130" height="72" rx="12"/><rect class="cv-contact" x="510" y="150" width="130" height="72" rx="12"/>'+
      '<rect class="cv-gate '+(on?"on":"")+'" x="315" y="92" width="130" height="58" rx="12"/><rect class="cv-insulator" x="315" y="150" width="130" height="16"/>'+
      '<path class="cv-channel '+(on?"on":"")+'" d="M250 196 H510"/>'+electrons+
      cvText(185,244,"Cực nguồn","cv-label")+cvText(575,244,"Cực máng","cv-label")+
      cvText(380,126,"Cổng "+(on?"có điện":"chưa có điện"),"cv-label")+
      '<text x="380" y="292" text-anchor="middle" class="cv-caption">'+cvEsc(on?"Kênh mở: electron đi qua, transistor bật (1)":"Kênh đóng: dòng bị chặn, transistor tắt (0)")+'</text>';
  }else if(kind==="network"||kind==="packets"||kind==="cloud"||kind==="server"||kind==="backup"){
    var cx=380,cy=158,pts=[[150,105],[150,225],[610,105],[610,225],[380,245]];
    pts.forEach(function(p,idx){body+='<path class="cv-link '+(idx<=st.active?"on":"")+'" d="M'+cx+' '+cy+' L'+p[0]+' '+p[1]+'"/>';});
    body+='<g class="cv-hub"><rect x="315" y="112" width="130" height="92" rx="20"/><circle cx="352" cy="145" r="9"/><circle cx="380" cy="145" r="9"/><circle cx="408" cy="145" r="9"/><text x="380" y="185" text-anchor="middle" class="cv-hubtext">'+cvEsc(kind==="cloud"?"ĐÁM MÂY":kind==="backup"?"BẢN SAO":"TRUNG TÂM")+'</text></g>';
    labels.forEach(function(l,idx){var p=pts[idx%pts.length];body+=cvNode(p[0],p[1],34,l,stateAt(idx),String(idx+1));});
    if(kind==="packets")for(i=0;i<4;i++)body+='<rect class="cv-packet" x="'+(235+i*72)+'" y="'+(128+(i%2)*42)+'" width="34" height="24" rx="6"/>';
  }else if(kind==="dns"){
    var xs=[120,300,480,650];
    for(i=0;i<3;i++)body+='<path class="cv-link '+(i<st.active?"on":"")+'" d="M'+(xs[i]+48)+' 150 H'+(xs[i+1]-48)+'"/><path class="cv-arrow '+(i<st.active?"on":"")+'" d="M'+(xs[i+1]-58)+' 140 L'+(xs[i+1]-42)+' 150 L'+(xs[i+1]-58)+' 160 Z"/>';
    labels.forEach(function(l,idx){body+='<g class="cv-server '+stateAt(idx)+'"><rect x="'+(xs[idx]-52)+'" y="92" width="104" height="116" rx="16"/><circle cx="'+xs[idx]+'" cy="126" r="13"/><path d="M'+(xs[idx]-30)+' 160 H'+(xs[idx]+30)+' M'+(xs[idx]-30)+' 180 H'+(xs[idx]+30)+'"/></g>'+cvText(xs[idx],238,l,"cv-label");});
    body+='<text x="380" y="292" text-anchor="middle" class="cv-caption">Tên dễ nhớ → địa chỉ IP máy dùng để kết nối</text>';
  }else if(kind==="ui"||kind==="browser"||kind==="apps"||kind==="folders"||kind==="dashboard"||kind==="assembly"||kind==="config"){
    body+='<g class="cv-window"><rect x="120" y="64" width="520" height="205" rx="22"/><path d="M120 108 H640"/><circle cx="152" cy="86" r="8"/><circle cx="180" cy="86" r="8"/><circle cx="208" cy="86" r="8"/></g>';
    body+='<rect class="cv-sidebar" x="142" y="126" width="118" height="122" rx="14"/>';
    labels.forEach(function(l,idx){
      var yy=140+idx*27;
      body+='<g class="cv-control '+stateAt(idx)+'"><rect x="286" y="'+(yy-16)+'" width="300" height="24" rx="12"/><circle cx="'+(312+(((idx===st.active&&st.pct!=null)?st.pct:(idx===st.active?78:22))/100)*240)+'" cy="'+yy+'" r="10"/></g>'+cvText(201,yy+5,l,"cv-small");
    });
    if(kind==="ui")body+='<text x="380" y="296" text-anchor="middle" class="cv-caption">Điều khiển đang chọn sáng lên và có phản hồi ngay</text>';
  }else if(kind==="timeline"){
    body+='<path class="cv-timeline" d="M70 178 H690"/>';
    labels.forEach(function(l,idx){x=78+idx*(604/Math.max(1,labels.length-1));y=idx%2?112:238;body+='<path class="cv-link '+(idx<=st.active?"on":"")+'" d="M'+x+' 178 V'+(idx%2?140:214)+'"/>'+cvNode(x,178,25,"",stateAt(idx),String(idx+1))+cvText(x,y,l,"cv-label");});
  }else if(kind==="gauge"){
    var pct=st.pct!=null?st.pct:Math.round((st.active+1)/labels.length*100);
    body+='<path class="cv-gauge-bg" d="M190 238 A205 205 0 0 1 570 238"/><path class="cv-gauge '+st.status+'" d="M190 238 A205 205 0 0 1 570 238" stroke-dasharray="'+(pct*6.44)+' 644"/>'+
      '<text x="380" y="205" text-anchor="middle" class="cv-big">'+pct+'%</text>'+cvText(380,240,labels[st.active],"cv-label");
    labels.forEach(function(l,idx){body+=cvNode(130+idx*167,292,17,l,stateAt(idx),String(idx+1));});
  }else if(kind==="ai"||kind==="vision"){
    var cols=[[150,105],[150,225],[380,82],[380,165],[380,248],[610,165]];
    [[0,2],[0,3],[1,3],[1,4],[2,5],[3,5],[4,5]].forEach(function(e,idx){body+='<path class="cv-link '+(idx<=st.active*2?"on":"")+'" d="M'+cols[e[0]][0]+' '+cols[e[0]][1]+' L'+cols[e[1]][0]+' '+cols[e[1]][1]+'"/>';});
    cols.forEach(function(p,idx){body+=cvNode(p[0],p[1],idx===5?38:27,idx<labels.length?labels[idx]:"",stateAt(Math.min(idx,labels.length-1)),idx<labels.length?String(idx+1):"");});
  }else if(kind==="wifi"){
    for(i=0;i<4;i++)body+='<path class="cv-wave '+(i<=st.active?"on":"")+'" d="M'+(205-i*34)+' '+(205-i*28)+' A '+(70+i*42)+' '+(70+i*42)+' 0 0 1 '+(345+i*34)+' '+(205-i*28)+'"/>';
    body+=cvNode(275,218,36,labels[0],stateAt(0),"Wi-Fi")+cvNode(610,218,38,labels[3],stateAt(3),"Máy");
    body+='<rect class="cv-wall" x="448" y="92" width="28" height="170" rx="8"/>'+cvText(462,292,labels[2],"cv-label");
  }else if(kind==="shield"||kind==="alert"||kind==="chat"||kind==="trail"||kind==="classroom"||kind==="people"||kind==="book"||kind==="cards"||kind==="scale"){
    labels.forEach(function(l,idx){x=118+idx*(524/Math.max(1,labels.length-1));body+='<g class="cv-card '+stateAt(idx)+'"><rect x="'+(x-62)+'" y="92" width="124" height="132" rx="20"/><circle cx="'+x+'" cy="132" r="24"/><path d="M'+(x-34)+' 188 H'+(x+34)+' M'+(x-24)+' 205 H'+(x+24)+'"/></g>'+cvText(x,252,l,"cv-label");if(idx<labels.length-1)body+='<path class="cv-link '+(idx<st.active?"on":"")+'" d="M'+(x+64)+' 158 H'+(x+524/Math.max(1,labels.length-1)-64)+'"/>';});
    if(kind==="shield")body+='<path class="cv-shield" d="M380 74 L430 94 V145 C430 190 408 214 380 228 C352 214 330 190 330 145 V94 Z"/>';
  }else{
    /* pipeline, chip, checklist, cycle, roadmap, diagnose, powerstate */
    var n=labels.length;
    for(i=0;i<n-1;i++){x=104+i*(552/(n-1));body+='<path class="cv-link '+(i<st.active?"on":"")+'" d="M'+(x+44)+' 158 H'+(x+552/(n-1)-44)+'"/><path class="cv-arrow '+(i<st.active?"on":"")+'" d="M'+(x+552/(n-1)-54)+' 148 L'+(x+552/(n-1)-38)+' 158 L'+(x+552/(n-1)-54)+' 168 Z"/>';}
    labels.forEach(function(l,idx){x=104+idx*(552/(n-1));body+=cvNode(x,158,42,l,stateAt(idx),String(idx+1));});
    if(kind==="chip")body+='<rect class="cv-chip" x="300" y="72" width="160" height="172" rx="24"/>';
    if(kind==="checklist")labels.forEach(function(l,idx){x=104+idx*(552/(n-1));if(idx<=st.active)body+='<path class="cv-check" d="M'+(x-16)+' 158 L'+(x-4)+' 170 L'+(x+20)+' 140"/>';});
  }
  if(kind!=="transistor"&&kind!=="dns"&&kind!=="ui")
    body+='<text x="380" y="314" text-anchor="middle" class="cv-caption">'+cvEsc(st.caption)+'</text>';
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+cvEsc(title+" — "+st.caption)+'">'+body+'</svg>';
}
Object.keys(VIS).forEach(function(key){
  var original=M[key]; if(!original)return;
  M[key]=function(el,ctx){
    original(el,ctx);
    var fig=h("figure","cos-visual"); fig.dataset.visual=key;
    el.insertBefore(fig,el.firstChild);
    var timer=null;
    function update(){fig.innerHTML=cvScene(key,el);}
    update();
    function queue(){clearTimeout(timer);timer=setTimeout(update,35);}
    el.addEventListener("click",queue,true);
    el.addEventListener("input",queue,true);
    el.addEventListener("change",queue,true);
    if(window.MutationObserver){
      var obs=new MutationObserver(function(records){
        if(records.some(function(r){return !(r.target.closest&&r.target.closest(".cos-visual"));}))queue();
      });
      obs.observe(el,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","disabled","style"]});
    }
  };
});
window.COS_VISUAL_KEYS=Object.keys(VIS);

window.COS_MODELS=M;
})();
