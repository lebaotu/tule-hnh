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
    note.innerHTML=n===8?"8 bit ghép thành <b>1 byte</b> — đơn vị đếm dung lượng quen thuộc nhất.":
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
    var w=res, hh=Math.round(res*0.625);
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
    var px=w*hh, bytes=px*colors/8;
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
  function size(){ var b=rate*secs*bits/8;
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
  el.appendChild(notice("","Đĩa CD lấy mẫu <b>44.100 lần/giây, 16 bit</b>: một bài hát 3 phút nặng khoảng 30 MB chưa nén. MP3 nén mất dữ liệu xuống còn khoảng 3 MB."));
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
  function upd(){ var q=+s.input.value; var kb=Math.round(800*Math.pow(q/100,1.6))+18;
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

window.COS_MODELS=M;
})();
