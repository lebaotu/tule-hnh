/* ROBOVERSE — 12 loại sa bàn SVG tương tác (offline file://, không fetch)
   Hợp đồng: window.ROBO_MODELS = { avoid, arm, line, sensor, motor, battery,
   code, map, vision, talk, safety, build } — mỗi hàm (mountEl, ctx).
   ctx: { node, domain, href(code), reduced, onDone() }.
   Nhân vật chung RB-X Titan xưởng: window.ROBO_RBX_SVG(opts) cho màn chào. */
(function(){
"use strict";
function h(tag,cls,html){ var e=document.createElement(tag); if(cls)e.className=cls;
  if(html!=null)e.innerHTML=html; return e; }
function esc(t){ return String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;")
  .replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function fmt(n,d){ var v=Number(n); if(!isFinite(v))return "—";
  return v.toLocaleString("vi-VN",{minimumFractionDigits:d||0,maximumFractionDigits:d||0}); }
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function reduced(ctx){ return !!(ctx&&ctx.reduced)||
  document.body.classList.contains("lite")||document.body.classList.contains("reduce-motion"); }
/* Hoạt ảnh có tôn trọng giảm chuyển động/chế độ nhẹ: nhảy thẳng tới trạng thái cuối. */
function animate(ctx,dur,step,done){
  if(reduced(ctx)||dur<=0){ step(1); if(done)done(); return function(){}; }
  var t0=null,raf=0,dead=false;
  function frame(ts){ if(dead)return; if(t0==null)t0=ts;
    var p=clamp((ts-t0)/dur,0,1); step(p);
    if(p<1)raf=requestAnimationFrame(frame); else if(done)done(); }
  raf=requestAnimationFrame(frame);
  return function(){ dead=true; cancelAnimationFrame(raf); };
}
function slider(label,min,max,val,step,unit){
  var wrap=h("div","ctl"); var lab=h("label",null,label); var inp=h("input");
  inp.type="range"; inp.min=min; inp.max=max; inp.value=val; inp.step=step||1;
  inp.setAttribute("aria-label",label);
  var out=h("output",null,val+(unit?" "+unit:""));
  inp.addEventListener("input",function(){ out.textContent=inp.value+(unit?" "+unit:""); });
  wrap.appendChild(lab); wrap.appendChild(inp); wrap.appendChild(out);
  return {wrap:wrap,input:inp,out:out,
    set:function(v){ inp.value=v; out.textContent=v+(unit?" "+unit:""); }};
}
function stats(items){
  var el=h("div","readout"),vals=[];
  items.forEach(function(it){ var s=h("div","stat"); var b=h("b",null,it[0]);
    s.appendChild(b); s.appendChild(h("span",null,it[1])); el.appendChild(s); vals.push(b); });
  return {el:el,set:function(i,v){ vals[i].textContent=v; }};
}
function seg(options,onPick,start){
  var el=h("div","seg"); el.setAttribute("role","group"); var btns=[],cur=start||0;
  options.forEach(function(o,i){ var b=h("button",i===cur?"on":"",o); b.type="button";
    b.addEventListener("click",function(){ cur=i;
      btns.forEach(function(x,j){ x.className=j===i?"on":""; }); onPick(i); });
    btns.push(b); el.appendChild(b); });
  return {el:el,get:function(){return cur;},
    set:function(i){ cur=i; btns.forEach(function(x,j){ x.className=j===i?"on":""; }); }};
}
function btn(label,cls){ var b=h("button","btn "+(cls||""),label); b.type="button"; return b; }
function btnRow(){ var r=h("div","btnrow");
  for(var i=0;i<arguments.length;i++)r.appendChild(arguments[i]); return r; }
var FB={good:["good","ĐẠT"],warn:["warn","CHƯA ĐẠT"],bad:["bad","CẢNH BÁO"],info:["info","SẴN SÀNG"]};
function feedback(){
  var el=h("div","notice info");
  function set(type,msg){ var f=FB[type]||FB.info;
    el.className="notice "+f[0];
    el.innerHTML="<span class='feedback-badge "+f[0]+"'>"+f[1]+"</span>"+msg; }
  set("info","Đọc tình huống, chỉnh thông số rồi bấm nút chạy để kiểm chứng dự đoán.");
  return {el:el,set:set};
}
function stage(w,hh,label){
  var wrap=h("div","rb-stage");
  wrap.innerHTML="<svg class='rb-svg' viewBox='0 0 "+w+" "+hh+"' role='img' aria-label='"+
    esc(label||"Sa bàn RB-X")+"'></svg>";
  return {wrap:wrap,svg:wrap.querySelector("svg"),w:w,h:hh};
}
function svgPoint(svg,ev){
  var r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;
  return {x:(ev.clientX-r.left)/r.width*vb.width+vb.x,
          y:(ev.clientY-r.top)/r.height*vb.height+vb.y};
}
/* Kéo một phần tử SVG: onMove(điểm SVG) — dùng pointer events, chạy cả chuột lẫn cảm ứng. */
function dragify(svg,el,onMove){
  el.classList.add("rb-drag"); el.style.touchAction="none";
  el.addEventListener("pointerdown",function(ev){
    ev.preventDefault(); ev.stopPropagation();
    try{ el.setPointerCapture(ev.pointerId); }catch(e){}
    function mv(e2){ onMove(svgPoint(svg,e2)); }
    function up(){ el.removeEventListener("pointermove",mv);
      el.removeEventListener("pointerup",up); el.removeEventListener("pointercancel",up); }
    el.addEventListener("pointermove",mv);
    el.addEventListener("pointerup",up); el.addEventListener("pointercancel",up);
    onMove(svgPoint(svg,ev));
  });
}
function confetti(cx,cy){
  var cols=["#f59e0b","#22c55e","#38bdf8","#e11d48","#a855f7"],out="<g class='rb-confetti'>";
  for(var i=0;i<26;i++){ var a=(i/26)*Math.PI*2,d=40+(i%5)*26;
    out+="<circle cx='"+(cx+Math.cos(a)*d).toFixed(0)+"' cy='"+(cy+Math.sin(a)*d*.55).toFixed(0)+
      "' r='"+(4+(i%3)*2)+"' fill='"+cols[i%5]+"'/>"; }
  return out+"</g>";
}
function warnBadge(x,y,txt,color){
  return "<g><path d='M"+x+" "+(y-26)+" L"+(x+26)+" "+(y+18)+" L"+(x-26)+" "+(y+18)+
    " Z' fill='"+(color||"#d97706")+"' stroke='#fff' stroke-width='3' stroke-linejoin='round'/>"+
    "<text x='"+x+"' y='"+(y+12)+"' text-anchor='middle' class='rb-badge'>!</text>"+
    (txt?"<text x='"+x+"' y='"+(y+42)+"' text-anchor='middle' class='rb-label'>"+esc(txt)+"</text>":"")+"</g>";
}

/* ================= RB-X Titan xưởng — nhân vật đủ thân dùng chung =================
   Đầu hộp isometric graphite–vàng, mắt vòng, ăng-ten kép, giáp vai, ngực lò phản ứng,
   tay khoan (trái) / tay gắp (phải), bánh xích bản rộng. Hệ tọa độ gốc 360×430. */
var uid=0;
function rbxInner(o){
  o=o||{}; uid++; var id="rbx"+uid;
  var bat=o.battery==null?86:clamp(o.battery,0,100);
  var batCol=bat<=20?"#ef4444":bat<=45?"#f59e0b":"#22c55e";
  var batH=Math.round(34*bat/100);
  var mood=o.mood||"normal";
  var eyeDx=o.eyeDx||0, eyeDy=o.eyeDy||0;
  var eyes;
  if(mood==="happy")
    eyes="<path d='M126 158 a17 17 0 0 1 34 0 M194 158 a17 17 0 0 1 34 0' fill='none' stroke='#67e8f9' stroke-width='7' stroke-linecap='round'/>";
  else if(mood==="sleep")
    eyes="<path d='M126 154 h34 M194 154 h34' stroke='#67e8f9' stroke-width='7' stroke-linecap='round'/>";
  else if(mood==="warn")
    eyes="<circle cx='143' cy='154' r='19' fill='none' stroke='#fbbf24' stroke-width='6'/>"+
         "<circle cx='211' cy='154' r='19' fill='none' stroke='#fbbf24' stroke-width='6'/>"+
         "<path d='M136 147 l14 14 M150 147 l-14 14 M204 147 l14 14 M218 147 l-14 14' stroke='#fbbf24' stroke-width='5' stroke-linecap='round'/>";
  else
    eyes="<g class='rbx-eye'><circle cx='143' cy='154' r='19' fill='none' stroke='#67e8f9' stroke-width='6'/>"+
         "<circle cx='"+(145+eyeDx)+"' cy='"+(154+eyeDy)+"' r='6' fill='#67e8f9'/></g>"+
         "<g class='rbx-eye'><circle cx='211' cy='154' r='19' fill='none' stroke='#67e8f9' stroke-width='6'/>"+
         "<circle cx='"+(213+eyeDx)+"' cy='"+(154+eyeDy)+"' r='6' fill='#67e8f9'/></g>";
  var mouth=mood==="happy"
    ?"<path d='M158 182 q19 13 38 0' fill='none' stroke='#f59e0b' stroke-width='5' stroke-linecap='round'/>"
    :"<path d='M150 188 h60' stroke='#f59e0b' stroke-width='5' stroke-linecap='round' stroke-dasharray='3 8'/>";
  var armR=o.armAngle||0;
  var rightArm=o.hideRightArm?"":(
    "<g transform='rotate("+armR+" 248 258)'>"+
    "<path d='M248 258 L288 292 L302 320' fill='none' stroke='#475569' stroke-width='17' stroke-linecap='round' stroke-linejoin='round'/>"+
    "<circle cx='288' cy='292' r='13' fill='#22d3ee' stroke='#111827' stroke-width='4'/>"+
    "<path d='M302 320 l-20 30 M302 320 l20 30 M302 320 v36' stroke='#334155' stroke-width='9' stroke-linecap='round' fill='none'/>"+
    "<circle cx='302' cy='320' r='9' fill='#f59e0b'/></g>");
  var leftArm=o.hideLeftArm?"":(
    "<path d='M112 258 L72 292 L58 320' fill='none' stroke='#475569' stroke-width='17' stroke-linecap='round' stroke-linejoin='round'/>"+
    "<circle cx='72' cy='292' r='13' fill='#22d3ee' stroke='#111827' stroke-width='4'/>"+
    "<g class='rbx-drill"+(o.drill?" spin":"")+"'><path d='M58 322 l-18 34 l28-8 l-4 24 l22-30z' fill='#d1d5db' stroke='#111827' stroke-width='4'/></g>");
  var wheels=[132,180,228].map(function(cx){
    return "<g class='rbx-wheel"+(o.moving?" spin":"")+"'><circle cx='"+cx+"' cy='365' r='17' fill='#fbbf24'/>"+
      "<path d='M"+cx+" 350 v30 M"+(cx-15)+" 365 h30' stroke='#92400e' stroke-width='4'/>"+
      "<circle cx='"+cx+"' cy='365' r='7' fill='#030712'/></g>"; }).join("");
  return "<defs><linearGradient id='f"+id+"' x1='0' y1='0' x2='1' y2='1'>"+
    "<stop offset='0' stop-color='#e5e7eb'/><stop offset='1' stop-color='#9ca3af'/></linearGradient>"+
    "<linearGradient id='s"+id+"' x1='0' y1='0' x2='0' y2='1'>"+
    "<stop offset='0' stop-color='#374151'/><stop offset='1' stop-color='#111827'/></linearGradient></defs>"+
    "<ellipse cx='180' cy='404' rx='128' ry='16' fill='#12352a' opacity='.16'/>"+
    "<polygon points='42,388 180,352 318,388 180,420' fill='#9ca3af' opacity='.18' stroke='#374151' stroke-width='2'/>"+
    /* ăng-ten kép */
    "<line x1='150' y1='82' x2='128' y2='34' stroke='#111827' stroke-width='7' stroke-linecap='round'/>"+
    "<line x1='218' y1='82' x2='246' y2='30' stroke='#111827' stroke-width='7' stroke-linecap='round'/>"+
    "<path d='M126 30 Q188 2 249 26' fill='none' stroke='#22d3ee' stroke-width='3' stroke-dasharray='5 6'/>"+
    "<circle class='rbx-antenna-tip' cx='126' cy='30' r='10' fill='#22d3ee' stroke='#083344' stroke-width='3'/>"+
    "<circle class='rbx-antenna-tip t2' cx='249' cy='26' r='11' fill='#f59e0b' stroke='#78350f' stroke-width='3'/>"+
    leftArm+rightArm+
    /* đầu hộp isometric */
    "<polygon points='82,92 252,76 292,104 122,120' fill='#e5e7eb' stroke='#111827' stroke-width='4' stroke-linejoin='round'/>"+
    "<polygon points='252,76 292,104 292,214 252,196' fill='url(#s"+id+")' stroke='#111827' stroke-width='4' stroke-linejoin='round'/>"+
    "<rect x='82' y='92' width='170' height='104' rx='8' fill='url(#f"+id+")' stroke='#111827' stroke-width='4'/>"+
    "<rect x='58' y='122' width='24' height='52' rx='6' fill='#f59e0b' stroke='#111827' stroke-width='3'/>"+
    "<path d='M64 136h12M64 148h12M64 160h12' stroke='#111827' stroke-width='3'/>"+
    "<rect x='102' y='112' width='132' height='66' rx='12' fill='#020617' stroke='#22d3ee' stroke-width='3'/>"+
    "<path d='M104 126 h146' stroke='#f59e0b' stroke-width='5' stroke-linecap='round'/>"+eyes+mouth+
    "<g fill='#64748b'><circle cx='94' cy='104' r='4'/><circle cx='240' cy='104' r='4'/>"+
    "<circle cx='94' cy='184' r='4'/><circle cx='240' cy='184' r='4'/></g>"+
    /* cổ + thân hộp */
    "<rect x='158' y='196' width='42' height='24' rx='5' fill='#94a3b8' stroke='#475569' stroke-width='3'/>"+
    "<path d='M158 204h42M158 212h42' stroke='#475569' stroke-width='3'/>"+
    "<polygon points='104,220 240,220 278,244 142,244' fill='#e5e7eb' stroke='#111827' stroke-width='4' stroke-linejoin='round'/>"+
    "<polygon points='240,220 278,244 278,338 240,320' fill='url(#s"+id+")' stroke='#111827' stroke-width='4' stroke-linejoin='round'/>"+
    "<rect x='104' y='220' width='136' height='100' rx='8' fill='url(#f"+id+")' stroke='#111827' stroke-width='4'/>"+
    /* giáp vai + sọc cảnh báo xưởng */
    "<path d='M104 220 l-28 18 l18 34 l22-14zM240 220 l38 24 l-14 34 l-24-18z' fill='#4b5563' stroke='#111827' stroke-width='4'/>"+
    "<path d='M116 312 l18-12 M136 312 l18-12 M228 312 l-18-12' stroke='#f59e0b' stroke-width='7'/>"+
    /* ngực lò phản ứng */
    "<rect x='118' y='238' width='84' height='62' rx='8' fill='#111827' stroke='#22d3ee' stroke-width='3'/>"+
    "<g class='rbx-reactor'><circle cx='160' cy='269' r='24' fill='#020617' stroke='#f59e0b' stroke-width='5'/>"+
    "<circle cx='160' cy='269' r='13' fill='none' stroke='#22d3ee' stroke-width='5'/>"+
    "<circle cx='160' cy='269' r='6' fill='#f59e0b'/></g>"+
    /* pin trên ngực */
    "<g class='"+(bat<=20?"rbx-lowbat":"")+"'><rect x='208' y='238' width='24' height='62' rx='6' fill='#fff7ed' stroke='#f59e0b' stroke-width='3'/>"+
    "<rect x='212' y='"+(296-batH)+"' width='16' height='"+batH+"' fill='"+batCol+"'/>"+
    "<rect x='214' y='232' width='12' height='7' fill='#f59e0b'/></g>"+
    /* khớp vai */
    "<circle cx='112' cy='258' r='16' fill='#f59e0b' stroke='#111827' stroke-width='4'/>"+
    "<circle cx='248' cy='258' r='16' fill='#f59e0b' stroke='#111827' stroke-width='4'/>"+
    /* hông + bánh xích bản rộng */
    "<rect x='126' y='320' width='108' height='20' rx='8' fill='#475569'/>"+
    "<rect x='92' y='336' width='176' height='58' rx='29' fill='#030712' stroke='#020617' stroke-width='4'/>"+
    "<path d='M104 347h152M104 383h152' stroke='#64748b' stroke-width='5' stroke-dasharray='10 8'/>"+
    wheels+"<path d='M252 348 l28 14 v32 h-28z' fill='#374151' opacity='.85'/>";
}
/* Đặt RB-X vào sân: tâm đáy (cx, groundY), cao khoảng 430*scale. */
function rbxAt(cx,groundY,scale,o){
  o=o||{}; var flip=o.flip?-1:1;
  return "<g transform='translate("+cx+" "+groundY+") scale("+(flip*scale)+" "+scale+
    ") translate(-180 -430)'>"+rbxInner(o)+"</g>";
}
window.ROBO_RBX_SVG=function(o){
  return "<svg viewBox='0 0 360 430' role='img' aria-label='RB-X Titan xưởng — robot đủ thân bánh xích'>"+
    "<g class='rbx-bob'>"+rbxInner(o||{})+"</g></svg>";
};

var M={};

/* ---------- 1 · avoid: tránh vật cản, phanh an toàn ---------- */
M.avoid=function(el,ctx){
  var st=stage(760,400,"RB-X tránh tường");
  var wallX=640,speed=40,thresh=35,sensor=0,running=false,cancel=null;
  var RANGE=[200,80],SNAME=["siêu âm","hồng ngoại"];
  var fb=feedback(),read=stats([["—","Khoảng cách tới tường"],["—","Quãng đường phanh"],["—","Thời gian chạy"]]);
  var sSpeed=slider("Tốc độ chạy",10,90,speed,5,"cm/giây");
  var sThr=slider("Ngưỡng bắt đầu phanh",5,90,thresh,5,"cm");
  var segS=seg(["Cảm biến siêu âm (tầm 200 cm)","Cảm biến hồng ngoại (tầm 80 cm)"],function(i){ sensor=i; draw(0,"ready"); });
  var runB=btn("▶ Chạy thử","primary"),resetB=btn("↺ Đặt lại");
  var START=150,GROUND=352,SCALE=.52,FRONT=START+92;
  function distCm(robotCx){ return Math.max(0,(wallX-(robotCx+92))/3); }
  function brakeCm(){ return speed*speed/(2*40); }
  function draw(robotCx,state,extra){
    var d=distCm(robotCx),bc=brakeCm();
    var cone=state==="run"||state==="ready"
      ?"<polygon points='"+(robotCx+70)+",196 "+(wallX-6)+",120 "+(wallX-6)+",300 "+(robotCx+70)+",250' fill='#22d3ee' opacity='.16'/>":"";
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>RB-X tiến tới tường — cảm biến "+SNAME[sensor]+" đo khoảng cách</text>"+
      "<text x='24' y='64' class='rb-label'>Kéo bức tường đỏ để đổi vị trí · ngưỡng phanh phải lớn hơn quãng phanh "+fmt(bc)+" cm</text>"+
      "<rect x='0' y='"+GROUND+"' width='760' height='48' class='rb-ground'/>"+
      "<line x1='0' y1='"+GROUND+"' x2='760' y2='"+GROUND+"' class='rb-floorline'/>"+cone+
      "<g class='rb-wall rb-drag'><rect x='"+wallX+"' y='110' width='56' height='"+(GROUND-110)+"' rx='10' fill='#dc2626'/>"+
      "<path d='M"+wallX+" 150h56M"+wallX+" 200h56M"+wallX+" 250h56M"+wallX+" 300h56' stroke='#991b1b' stroke-width='5'/>"+
      "<text x='"+(wallX+28)+"' y='96' text-anchor='middle' class='rb-big' fill='#dc2626'>TƯỜNG</text></g>"+
      "<g class='"+(state==="crash"?"rb-shake":"")+"'>"+
      rbxAt(robotCx,GROUND,SCALE,{moving:state==="run",eyeDx:4,
        mood:state==="crash"?"warn":state==="ok"?"happy":"normal",battery:86})+"</g>"+
      "<line x1='"+(robotCx+92)+"' y1='330' x2='"+wallX+"' y2='330' stroke='#d97706' stroke-width='3' stroke-dasharray='7 6'/>"+
      "<text x='"+((robotCx+92+wallX)/2)+"' y='322' text-anchor='middle' class='rb-big'>"+fmt(d)+" cm</text>"+
      (state==="crash"?warnBadge(robotCx+120,150,"VA CHẠM","#dc2626"):"")+
      (state==="ok"?confetti(robotCx,150):"")+(extra||"");
    var wall=st.svg.querySelector(".rb-wall");
    dragify(st.svg,wall,function(p){ if(running)return;
      wallX=clamp(Math.round(p.x-28),430,690); draw(START,"ready"); sync(); });
    read.set(0,fmt(d)+" cm"); read.set(1,fmt(bc)+" cm");
  }
  function sync(){ speed=+sSpeed.input.value; thresh=+sThr.input.value;
    if(!running)draw(START,"ready"); }
  sSpeed.input.addEventListener("input",sync); sThr.input.addEventListener("input",sync);
  runB.addEventListener("click",function(){
    if(running)return; running=true; runB.disabled=true; ctx.onDone&&ctx.onDone();
    var d0=distCm(START),bc=brakeCm(),detect=Math.min(thresh,RANGE[sensor]);
    var stopDist=detect-bc,crash=stopDist<=0;
    var travelCm=crash?d0:d0-stopDist;
    var dur=reduced(ctx)?0:clamp(travelCm/Math.max(speed,1)*1000,700,4200);
    var t0=performance.now();
    cancel=animate(ctx,dur,function(p){
      var cx=START+travelCm*3*p;
      draw(cx,"run"); read.set(2,fmt((performance.now()-t0)/1000,1)+" giây");
    },function(){
      running=false; runB.disabled=false;
      var cx=START+travelCm*3;
      if(crash){ draw(cx,"crash");
        fb.set("bad","<b>Va chạm!</b> Cảm biến "+SNAME[sensor]+" chỉ bắt đầu phanh ở "+fmt(detect)+
          " cm nhưng quãng phanh cần "+fmt(bc)+" cm. Hãy tăng ngưỡng phanh, giảm tốc độ, hoặc dùng cảm biến tầm xa hơn.");
      }else if(stopDist>60){ draw(cx,"ready");
        fb.set("warn","RB-X dừng an toàn nhưng còn cách tường tới <b>"+fmt(stopDist)+" cm</b> — quá xa để giao hàng. "+
          "Giảm ngưỡng phanh xuống gần quãng phanh "+fmt(bc)+" cm một chút.");
      }else{ draw(cx,"ok");
        fb.set("good","<b>Phanh an toàn!</b> Bắt đầu phanh ở "+fmt(detect)+" cm, trượt thêm "+fmt(bc)+
          " cm rồi dừng cách tường "+fmt(stopDist)+" cm. Ngưỡng phanh lớn hơn quãng phanh là điều kiện an toàn.");
      }
    });
  });
  resetB.addEventListener("click",function(){ if(cancel)cancel(); running=false;
    runB.disabled=false; draw(START,"ready"); read.set(2,"—");
    fb.set("info","Đã đặt lại. Thử tốc độ cao với ngưỡng phanh thấp để thấy vì sao robot va chạm."); });
  el.appendChild(h("p",null,"<b>Kéo tường, chỉnh tốc độ và ngưỡng phanh</b> rồi cho RB-X chạy. "+
    "Robot chỉ phanh khi cảm biến thấy tường trong ngưỡng — chạy càng nhanh, quãng phanh càng dài."));
  el.appendChild(st.wrap);
  var ctl=h("div","controls"); ctl.appendChild(sSpeed.wrap); ctl.appendChild(sThr.wrap);
  el.appendChild(ctl); el.appendChild(segS.el); el.appendChild(read.el);
  el.appendChild(btnRow(runB,resetB)); el.appendChild(fb.el);
  draw(START,"ready");
};

/* ---------- 2 · arm: tay gắp hai khớp ---------- */
M.arm=function(el,ctx){
  var st=stage(760,400,"Tay gắp hai khớp của RB-X");
  var a1=20,a2=-35,grip=60,weight=0,targetX=520,holding=false,running=false;
  var W=[{n:"Hộp nhẹ 0,5 kg",kg:.5,need:25},{n:"Hộp vừa 1,5 kg",kg:1.5,need:55},{n:"Hộp nặng 3 kg",kg:3,need:85}];
  var SH={x:205,y:258},L1=170,L2=150,GROUND=360;
  var fb=feedback(),read=stats([["—","Khoảng cách tay → hộp"],["—","Mô-men khớp vai"],["—","Lực kẹp cần / đang có"]]);
  var sA1=slider("Góc khớp vai",-20,110,a1,1,"°");
  var sA2=slider("Góc khớp khuỷu",-120,60,a2,1,"°");
  var sGrip=slider("Lực kẹp của tay gắp",10,100,grip,5,"%");
  var segW=seg(W.map(function(w){return w.n;}),function(i){ weight=i; draw(); });
  var runB=btn("▶ Gắp vật","primary"),resetB=btn("↺ Đặt lại");
  function hand(){
    var r1=a1*Math.PI/180,r2=(a1+a2)*Math.PI/180;
    var ex=SH.x+L1*Math.cos(r1),ey=SH.y-L1*Math.sin(r1);
    return {ex:ex,ey:ey,hx:ex+L2*Math.cos(r2),hy:ey-L2*Math.sin(r2)};
  }
  function draw(boxPos,state){
    var p=hand(),bx=boxPos?boxPos.x:targetX,by=boxPos?boxPos.y:268;
    var dist=Math.hypot(p.hx-bx,p.hy-by);
    var reach=Math.hypot(p.hx-SH.x,p.hy-SH.y)/100; /* mét quy ước */
    var torque=W[weight].kg*9.8*reach;
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>Tay gắp hai khớp — đưa ngón gắp tới đúng hộp hàng</text>"+
      "<text x='24' y='64' class='rb-label'>Kéo hộp trên kệ hoặc kéo thẳng ngón gắp · hộp càng nặng càng cần lực kẹp lớn</text>"+
      "<rect x='0' y='"+GROUND+"' width='760' height='40' class='rb-ground'/>"+
      "<line x1='0' y1='"+GROUND+"' x2='760' y2='"+GROUND+"' class='rb-floorline'/>"+
      "<rect x='440' y='296' width='290' height='14' rx='6' fill='#b45309'/>"+
      "<path d='M470 310 v50 M700 310 v50' stroke='#92400e' stroke-width='9'/>"+
      "<text x='472' y='288' text-anchor='middle' class='rb-label'>KỆ HÀNG</text>"+
      "<rect x='648' y='322' width='92' height='38' rx='8' fill='#0e9f6e' opacity='.85'/>"+
      "<text x='694' y='346' text-anchor='middle' class='rb-badge'>KHAY NHẬN</text>"+
      rbxAt(170,GROUND,.5,{hideRightArm:true,eyeDx:4,mood:state==="ok"?"happy":state==="bad"?"warn":"normal"})+
      "<line x1='"+SH.x+"' y1='"+SH.y+"' x2='"+p.ex.toFixed(0)+"' y2='"+p.ey.toFixed(0)+"' stroke='#475569' stroke-width='20' stroke-linecap='round'/>"+
      "<line x1='"+p.ex.toFixed(0)+"' y1='"+p.ey.toFixed(0)+"' x2='"+p.hx.toFixed(0)+"' y2='"+p.hy.toFixed(0)+"' stroke='#64748b' stroke-width='16' stroke-linecap='round'/>"+
      "<circle cx='"+SH.x+"' cy='"+SH.y+"' r='17' fill='#f59e0b' stroke='#111827' stroke-width='4'/>"+
      "<circle cx='"+p.ex.toFixed(0)+"' cy='"+p.ey.toFixed(0)+"' r='14' fill='#22d3ee' stroke='#111827' stroke-width='4'/>"+
      "<line x1='"+p.hx.toFixed(0)+"' y1='"+p.hy.toFixed(0)+"' x2='"+bx+"' y2='"+by+"' stroke='#d97706' stroke-width='2.5' stroke-dasharray='6 6'/>"+
      "<g class='rb-box rb-drag'><rect x='"+(bx-30)+"' y='"+(by-28)+"' width='60' height='56' rx='8' fill='#f59e0b' stroke='#92400e' stroke-width='4'/>"+
      "<path d='M"+(bx-30)+" "+by+" h60 M"+bx+" "+(by-28)+" v56' stroke='#92400e' stroke-width='3'/>"+
      "<text x='"+bx+"' y='"+(by+6)+"' text-anchor='middle' class='rb-badge'>"+fmt(W[weight].kg,1)+"kg</text></g>"+
      "<g class='rb-hand rb-drag'><path d='M"+p.hx.toFixed(0)+" "+p.hy.toFixed(0)+" l-22 26 M"+p.hx.toFixed(0)+" "+p.hy.toFixed(0)+
      " l22 26 M"+p.hx.toFixed(0)+" "+p.hy.toFixed(0)+" v32' stroke='#334155' stroke-width='9' stroke-linecap='round' fill='none'/>"+
      "<circle cx='"+p.hx.toFixed(0)+"' cy='"+p.hy.toFixed(0)+"' r='11' fill='#f59e0b' stroke='#111827' stroke-width='3'/></g>"+
      (state==="ok"?confetti(694,290):"")+(state==="bad"?warnBadge(p.hx,p.hy-56,"TRƯỢT","#dc2626"):"");
    dragify(st.svg,st.svg.querySelector(".rb-box"),function(pt){
      if(running||holding)return; targetX=clamp(Math.round(pt.x),450,620); draw(); });
    dragify(st.svg,st.svg.querySelector(".rb-hand"),function(pt){
      if(running)return;
      /* IK hai khớp: từ điểm kéo suy ra hai góc */
      var dx=pt.x-SH.x,dy=SH.y-pt.y,d=clamp(Math.hypot(dx,dy),40,L1+L2-4);
      var cosE=clamp((d*d-L1*L1-L2*L2)/(2*L1*L2),-1,1);
      var e=-Math.acos(cosE);
      var a=Math.atan2(dy,dx)-Math.atan2(L2*Math.sin(e),L1+L2*Math.cos(e));
      a1=clamp(Math.round(a*180/Math.PI),-20,110);
      a2=clamp(Math.round(e*180/Math.PI),-120,60);
      sA1.set(a1); sA2.set(a2); draw();
    });
    read.set(0,fmt(dist/3)+" cm"); read.set(1,fmt(torque,1)+" N·m");
    read.set(2,W[weight].need+"% / "+grip+"%");
    return dist;
  }
  function sync(){ a1=+sA1.input.value; a2=+sA2.input.value; grip=+sGrip.input.value; draw(); }
  [sA1,sA2,sGrip].forEach(function(s){ s.input.addEventListener("input",sync); });
  runB.addEventListener("click",function(){
    if(running)return; ctx.onDone&&ctx.onDone();
    var dist=draw();
    if(dist>46){ draw(null,"bad");
      fb.set("bad","Ngón gắp còn cách hộp <b>"+fmt(dist/3)+" cm</b> — gắp vào không khí. "+
        "Chỉnh góc vai/khuỷu hoặc kéo thẳng ngón gắp tới hộp (vòng sai số cho phép khoảng 15 cm).");
      return; }
    if(grip<W[weight].need){ draw({x:targetX,y:330},"bad");
      fb.set("warn","Tay đã chạm hộp nhưng lực kẹp <b>"+grip+"%</b> yếu hơn mức cần <b>"+W[weight].need+
        "%</b> cho "+W[weight].n.toLowerCase()+" — hộp trượt xuống sàn. Tăng lực kẹp rồi thử lại.");
      return; }
    running=true; runB.disabled=true; holding=true;
    var p=hand(),from={x:targetX,y:268},to={x:694,y:292};
    animate(ctx,reduced(ctx)?0:1100,function(t){
      var x=from.x+(to.x-from.x)*t, y=from.y+(to.y-from.y)*t-Math.sin(t*Math.PI)*70;
      draw({x:x,y:y},t>=1?"ok":null);
    },function(){ running=false; runB.disabled=false;
      fb.set("good","<b>Gắp thành công!</b> Hai khớp đưa tay tới đúng vị trí và lực kẹp "+grip+
        "% đủ giữ "+W[weight].n.toLowerCase()+". Mô-men khớp vai lúc gắp khoảng "+read.el.querySelector("b").textContent+".");
    });
  });
  resetB.addEventListener("click",function(){ holding=false; running=false; runB.disabled=false;
    draw(); fb.set("info","Đã đặt lại hộp lên kệ. Thử hộp nặng với lực kẹp thấp để thấy hộp trượt."); });
  el.appendChild(h("p",null,"<b>Chỉnh hai góc khớp hoặc kéo thẳng ngón gắp</b> tới hộp hàng, chọn độ nặng và lực kẹp, rồi bấm Gắp vật."));
  el.appendChild(st.wrap);
  var ctl=h("div","controls"); ctl.appendChild(sA1.wrap); ctl.appendChild(sA2.wrap); ctl.appendChild(sGrip.wrap);
  el.appendChild(ctl); el.appendChild(segW.el); el.appendChild(read.el);
  el.appendChild(btnRow(runB,resetB)); el.appendChild(fb.el);
  draw();
};

/* ---------- 3 · line: dò vạch ---------- */
M.line=function(el,ctx){
  var st=stage(760,400,"RB-X dò vạch");
  var speed=30,sens=60,mode=0,light=0,ctrl={x:380,y:112},running=false,cancel=null;
  var fb=feedback(),read=stats([["—","Độ lệch khỏi vạch"],["—","Số lần sửa lái"],["—","Thời gian về đích"]]);
  var sSpeed=slider("Tốc độ dò vạch",10,80,speed,5,"cm/giây");
  var sSens=slider("Độ nhạy cảm biến vạch",10,100,sens,5,"%");
  var segMode=seg(["Vạch đen trên nền sáng","Vạch trắng trên nền tối"],function(i){ mode=i; draw(0,"ready"); });
  var segLight=seg(["Phòng sáng vừa","Phòng chói nắng","Phòng tối"],function(i){ light=i; draw(0,"ready"); });
  var runB=btn("▶ Chạy dò vạch","primary"),resetB=btn("↺ Đặt lại");
  function contrast(){
    var base=1;
    if(mode===0&&light===1)base=.45;       /* chói nắng làm vạch đen bạc màu */
    if(mode===0&&light===2)base=.35;       /* tối: cảm biến khó thấy vạch đen */
    if(mode===1&&light===1)base=.5;
    if(mode===1&&light===2)base=.95;       /* vạch trắng nổi rõ trong tối */
    return base;
  }
  function deviation(){
    var curve=clamp((300-ctrl.y)/220,0,1.4);      /* cong gắt hơn khi điểm kéo cao */
    return speed*curve*1.1*(1.15-contrast())*(120-sens)/60;
  }
  function pathD(){ return "M80 322 Q"+ctrl.x+" "+ctrl.y+" 680 300"; }
  function draw(t,state){
    var dev=deviation(),dark=mode===1;
    var bg=dark?"#1f2937":(light===2?"#334155":"#fef9c3");
    var lineCol=dark?"#f8fafc":"#111827";
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>RB-X dò vạch tới đích — cảm biến dưới bụng đọc vạch</text>"+
      "<text x='24' y='64' class='rb-label'>Kéo điểm vàng để uốn đường cong · chạy nhanh + cong gắt + tương phản thấp là dễ lạc vạch</text>"+
      "<rect x='30' y='84' width='700' height='286' rx='22' fill='"+bg+"' stroke='#94a3b8' stroke-width='3'/>"+
      "<path id='rbline' d='"+pathD()+"' fill='none' stroke='"+lineCol+"' stroke-width='17' stroke-linecap='round'/>"+
      "<path d='"+pathD()+"' fill='none' stroke='"+(dark?"#f59e0b":"#f8fafc")+"' stroke-width='3' stroke-dasharray='10 12'/>"+
      "<circle cx='680' cy='300' r='24' fill='#22c55e' stroke='#fff' stroke-width='4'/>"+
      "<text x='680' y='308' text-anchor='middle' class='rb-badge'>ĐÍCH</text>"+
      "<g class='rb-ctrl rb-drag'><circle cx='"+ctrl.x+"' cy='"+ctrl.y+"' r='15' fill='#f59e0b' stroke='#fff' stroke-width='4'/>"+
      "<text x='"+ctrl.x+"' y='"+(ctrl.y+38)+"' text-anchor='middle' class='rb-label'>kéo uốn cong</text></g>"+
      "<g class='rb-bot'></g>"+
      (state==="ok"?confetti(680,240):"")+(state==="lost"?warnBadge(400,180,"LẠC VẠCH","#dc2626"):"");
    var path=st.svg.querySelector("#rbline"),len=path.getTotalLength();
    var tt=state==="lost"?Math.min(t,.62):t;
    var pt=path.getPointAtLength(len*tt),pt2=path.getPointAtLength(Math.min(len,len*tt+6));
    var ang=Math.atan2(pt2.y-pt.y,pt2.x-pt.x)*180/Math.PI;
    var off=state==="run"||state==="lost"?Math.sin(tt*22)*dev*1.6:0;
    var bot=st.svg.querySelector(".rb-bot");
    bot.innerHTML="<g transform='translate("+pt.x.toFixed(0)+" "+(pt.y+off).toFixed(0)+
      ") rotate("+clamp(ang,-38,38).toFixed(0)+") scale(.34) translate(-180 -400)'>"+
      rbxInner({moving:state==="run",mood:state==="ok"?"happy":state==="lost"?"warn":"normal",battery:78})+"</g>"+
      "<circle cx='"+pt.x.toFixed(0)+"' cy='"+(pt.y+off).toFixed(0)+"' r='7' fill='#ef4444' stroke='#fff' stroke-width='3'/>";
    dragify(st.svg,st.svg.querySelector(".rb-ctrl"),function(p){ if(running)return;
      ctrl.x=clamp(Math.round(p.x),200,560); ctrl.y=clamp(Math.round(p.y),86,290);
      draw(0,"ready"); syncRead(); });
    return dev;
  }
  function syncRead(){ var dev=deviation();
    read.set(0,fmt(dev,1)+" cm"); read.set(1,fmt(Math.round(6+dev*2))+" lần"); }
  function sync(){ speed=+sSpeed.input.value; sens=+sSens.input.value;
    if(!running){ draw(0,"ready"); syncRead(); } }
  sSpeed.input.addEventListener("input",sync); sSens.input.addEventListener("input",sync);
  runB.addEventListener("click",function(){
    if(running)return; running=true; runB.disabled=true; ctx.onDone&&ctx.onDone();
    var dev=deviation(),lost=dev>13;
    var dur=reduced(ctx)?0:clamp(90000/Math.max(speed,1),1300,5200);
    var t0=performance.now();
    cancel=animate(ctx,dur,function(p){ draw(p,"run");
      read.set(2,fmt((performance.now()-t0)/1000,1)+" giây"); },
    function(){ running=false; runB.disabled=false; syncRead();
      if(lost){ draw(.62,"lost");
        fb.set("bad","<b>Lạc vạch!</b> Độ lệch lên tới "+fmt(dev,1)+" cm (ngưỡng giữ vạch khoảng 13 cm). "+
          "Giảm tốc độ, tăng độ nhạy, hoặc đổi màu vạch cho tương phản với ánh sáng phòng.");
      }else{ draw(1,"ok");
        fb.set("good","<b>Về đích!</b> Độ lệch lớn nhất chỉ "+fmt(dev,1)+" cm. Cảm biến đọc vạch liên tục "+
          "và chương trình sửa lái "+fmt(Math.round(6+dev*2))+" lần để bám đường cong.");
      } });
  });
  resetB.addEventListener("click",function(){ if(cancel)cancel(); running=false;
    runB.disabled=false; draw(0,"ready"); syncRead(); read.set(2,"—");
    fb.set("info","Đã đặt lại ở vạch xuất phát. Kéo điểm vàng lên cao để đường cong gắt hơn."); });
  el.appendChild(h("p",null,"<b>Uốn đường cong, chọn màu vạch và ánh sáng phòng</b>, chỉnh tốc độ/độ nhạy rồi cho RB-X dò vạch về đích."));
  el.appendChild(st.wrap);
  var ctl=h("div","controls"); ctl.appendChild(sSpeed.wrap); ctl.appendChild(sSens.wrap);
  el.appendChild(ctl); el.appendChild(segMode.el);
  var row2=h("div","btnrow"); row2.appendChild(segLight.el); el.appendChild(row2);
  el.appendChild(read.el); el.appendChild(btnRow(runB,resetB)); el.appendChild(fb.el);
  draw(0,"ready"); syncRead();
};

/* ---------- 4 · sensor: cảm biến và lọc nhiễu ---------- */
M.sensor=function(el,ctx){
  var st=stage(760,400,"Cảm biến của RB-X");
  var kind=0,noise=12,objX=600,lastAvg=null;
  var KINDS=[
    {n:"Siêu âm",unit:"cm",true:function(){return Math.round((objX-300)/3);},obj:"TƯỜNG",col:"#dc2626"},
    {n:"Hồng ngoại",unit:"cm",true:function(){return Math.round((objX-300)/3);},obj:"VẬT CẢN",col:"#ea580c"},
    {n:"Ánh sáng",unit:"lux",true:function(){return Math.round(120+(objX-430)*1.6);},obj:"ĐÈN",col:"#f59e0b"},
    {n:"Chạm",unit:"%",true:function(){return Math.round(clamp((640-objX)/2.2,0,100));},obj:"NÚT CHẠM",col:"#2563eb"},
    {n:"Màu sắc",unit:"%",true:function(){return Math.round(clamp(55+(objX-430)/6,5,98));},obj:"THẺ MÀU",col:"#9333ea"}];
  var fb=feedback(),read=stats([["—","Giá trị thật"],["—","Số đo gần nhất"],["—","Sai số sau khi lọc"]]);
  var sNoise=slider("Mức nhiễu môi trường",0,30,noise,1,"%");
  var segK=seg(KINDS.map(function(k){return k.n;}),function(i){ kind=i; lastAvg=null; draw(); });
  var oneB=btn("Đo 1 lần"),fiveB=btn("▶ Đo 5 lần rồi lấy trung bình","primary"),resetB=btn("↺ Đặt lại");
  function measure(){ var t=KINDS[kind].true();
    return Math.round(t*(1+(Math.random()*2-1)*noise/100)); }
  function draw(samples){
    var k=KINDS[kind],t=k.true();
    var waves="";
    for(var i=0;i<3;i++)waves+="<path class='rb-wave' style='animation-delay:"+(i*.35)+"s' d='M300 "+
      (170+i*8)+" Q"+((300+objX)/2)+" "+(120+i*30)+" "+objX+" 210' fill='none' stroke='#22d3ee' stroke-width='4' stroke-linecap='round'/>";
    var bars="";
    if(samples&&samples.length){ var mx=Math.max.apply(null,samples.concat([t,1]));
      samples.forEach(function(v,i){ var bh=clamp(v/mx*90,4,90);
        bars+="<rect x='"+(300+i*56)+"' y='"+(368-bh)+"' width='38' height='"+bh+"' rx='6' fill='#38bdf8'/>"+
          "<text x='"+(319+i*56)+"' y='388' text-anchor='middle' class='rb-label'>"+v+"</text>"; });
      bars+="<line x1='288' y1='"+(368-clamp(t/mx*90,4,90))+"' x2='590' y2='"+(368-clamp(t/mx*90,4,90))+
        "' stroke='#dc2626' stroke-width='3' stroke-dasharray='7 5'/>"+
        "<text x='596' y='"+(372-clamp(t/mx*90,4,90))+"' class='rb-label'>thật "+t+" "+k.unit+"</text>";
    }
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>Cảm biến "+k.n.toLowerCase()+" — đo, nhiễu và lọc nhiễu</text>"+
      "<text x='24' y='64' class='rb-label'>Kéo vật ở bên phải lại gần/xa RB-X · nhiễu càng lớn, một lần đo càng dễ sai</text>"+
      "<rect x='0' y='352' width='760' height='48' class='rb-ground'/>"+
      "<line x1='0' y1='352' x2='760' y2='352' class='rb-floorline'/>"+waves+
      rbxAt(170,352,.52,{eyeDx:4,battery:82})+
      "<g class='rb-obj rb-drag'><rect x='"+objX+"' y='150' width='74' height='202' rx='12' fill='"+k.col+"'/>"+
      "<text x='"+(objX+37)+"' y='136' text-anchor='middle' class='rb-big'>"+k.obj+"</text>"+
      (kind===2?"<circle cx='"+(objX+37)+"' cy='220' r='30' fill='#fde68a'/><path d='M"+(objX+37)+" 160v-24M"+(objX+2)+" 185l-18-18M"+(objX+72)+" 185l18-18' stroke='#f59e0b' stroke-width='6' stroke-linecap='round'/>":"")+
      (kind===4?"<circle cx='"+(objX+37)+"' cy='220' r='30' fill='#e11d48'/><rect x='"+(objX+12)+"' y='270' width='50' height='50' rx='8' fill='#2563eb'/>":"")+
      "</g>"+bars;
    dragify(st.svg,st.svg.querySelector(".rb-obj"),function(p){
      objX=clamp(Math.round(p.x-37),430,660); lastAvg=null; draw(); syncRead(); });
    read.set(0,t+" "+k.unit);
  }
  function syncRead(){ if(lastAvg==null){ read.set(1,"—"); read.set(2,"—"); } }
  sNoise.input.addEventListener("input",function(){ noise=+sNoise.input.value; });
  oneB.addEventListener("click",function(){ ctx.onDone&&ctx.onDone();
    var v=measure(),t=KINDS[kind].true(),err=Math.abs(v-t);
    draw([v]); read.set(1,v+" "+KINDS[kind].unit); read.set(2,err+" "+KINDS[kind].unit+" (1 lần đo)");
    fb.set(err<=Math.max(3,t*.05)?"good":"warn",
      "Một lần đo được <b>"+v+" "+KINDS[kind].unit+"</b>, giá trị thật "+t+" "+KINDS[kind].unit+
      " — sai "+err+". "+(noise>=15?"Nhiễu đang cao: đo một lần rất dễ bị lừa, hãy đo 5 lần lấy trung bình.":
      "Nhiễu thấp nên một lần đo đã khá tin cậy."));
  });
  fiveB.addEventListener("click",function(){ ctx.onDone&&ctx.onDone();
    var samples=[],i; for(i=0;i<5;i++)samples.push(measure());
    var avg=Math.round(samples.reduce(function(a,b){return a+b;},0)/5);
    var t=KINDS[kind].true(),err=Math.abs(avg-t); lastAvg=avg;
    draw(samples); read.set(1,"trung bình "+avg+" "+KINDS[kind].unit);
    read.set(2,err+" "+KINDS[kind].unit);
    fb.set(err<=Math.max(4,t*.06)?"good":"warn",
      "<b>Lọc nhiễu bằng trung bình:</b> 5 số đo "+samples.join(", ")+" → trung bình <b>"+avg+" "+
      KINDS[kind].unit+"</b>, chỉ sai "+err+" so với thật. Nhiễu ngẫu nhiên tự triệt tiêu một phần khi lấy trung bình.");
  });
  resetB.addEventListener("click",function(){ lastAvg=null; draw(); syncRead();
    fb.set("info","Đã đặt lại. Tăng nhiễu lên 25–30% rồi so sánh đo 1 lần với đo 5 lần."); });
  el.appendChild(h("p",null,"<b>Chọn loại cảm biến, kéo vật và chỉnh nhiễu.</b> Đo một lần rồi đo năm lần lấy trung bình để thấy lọc nhiễu hoạt động."));
  el.appendChild(st.wrap);
  var ctl=h("div","controls"); ctl.appendChild(sNoise.wrap); el.appendChild(ctl);
  el.appendChild(segK.el); el.appendChild(read.el);
  el.appendChild(btnRow(oneB,fiveB,resetB)); el.appendChild(fb.el);
  draw();
};

/* ---------- 5 · motor: động cơ, bánh răng, mô-men ---------- */
M.motor=function(el,ctx){
  var st=stage(760,400,"Động cơ và bánh răng RB-X");
  var kind=0,volt=7,load=2,gear=1,running=false,cancel=null,dist=0;
  var GEARS=[1,3,9];
  var fb=feedback(),read=stats([["—","Tốc độ bánh"],["—","Mô-men kéo"],["—","Dòng điện"],["—","Quãng đường 5 giây"]]);
  var sVolt=slider("Điện áp cấp",3,12,volt,.5,"V");
  var sLoad=slider("Tải robot phải kéo",0,8,load,.5,"kg");
  var segK=seg(["Động cơ DC","Servo (quay đúng góc)","Động cơ bước"],function(i){ kind=i; draw(0,"ready"); });
  var segG=seg(["Bánh răng 1:1","Giảm tốc 3:1","Giảm tốc 9:1"],function(i){ gear=GEARS[i]; draw(0,"ready"); });
  var runB=btn("▶ Chạy động cơ 5 giây","primary"),resetB=btn("↺ Đặt lại");
  function calc(){
    var rpmBase=kind===1?60:kind===2?90:180;
    var torqueBase=kind===1?1.4:kind===2?1:.8;
    var rpm=rpmBase*(volt/7)/gear;
    var torque=torqueBase*gear*(volt/7);
    var need=load*.25+.1;
    var current=.3+need/Math.max(torque,.01)*.9+(volt-7)*.04;
    var stall=torque<need;
    if(stall)rpm=0;
    var wheelCm=2*Math.PI*6; /* bánh bán kính 6 cm */
    var dist5=rpm/60*wheelCm*5;
    return {rpm:rpm,torque:torque,need:need,current:current,stall:stall,dist5:dist5};
  }
  function draw(p,state){
    var c=calc(),ang=kind===1?Math.round(p*120):0;
    var stripes="";
    for(var i=0;i<12;i++){ var x=((i*76-dist*2)%912+912)%912-76;
      stripes+="<rect x='"+x+"' y='356' width='38' height='10' rx='5' fill='#0e9f6e' opacity='.5'/>"; }
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>Động cơ + bánh răng — nhanh hay khỏe, phải đánh đổi</text>"+
      "<text x='24' y='64' class='rb-label'>Giảm tốc càng nhiều bánh càng chậm nhưng mô-men càng lớn · tải nặng cần mô-men lớn</text>"+
      "<rect x='0' y='352' width='760' height='48' class='rb-ground'/>"+stripes+
      "<line x1='0' y1='352' x2='760' y2='352' class='rb-floorline'/>"+
      "<g class='"+(state==="stall"?"rb-shake":"")+"'>"+
      rbxAt(300,352,.56,{moving:state==="run"&&!c.stall,armAngle:kind===1?-ang*.55:0,
        mood:state==="stall"?"warn":state==="ok"?"happy":"normal",
        battery:clamp(90-c.current*9,8,96)})+"</g>"+
      /* hộp tải kéo theo */
      "<path d='M420 318 L520 318' stroke='#92400e' stroke-width='6' stroke-dasharray='8 6'/>"+
      "<rect x='520' y='272' width='104' height='80' rx='10' fill='#b45309' stroke='#78350f' stroke-width='4'/>"+
      "<text x='572' y='308' text-anchor='middle' class='rb-badge'>TẢI</text>"+
      "<text x='572' y='334' text-anchor='middle' class='rb-badge'>"+fmt(load,1)+" kg</text>"+
      "<circle cx='545' cy='360' r='13' fill='#111827'/><circle cx='600' cy='360' r='13' fill='#111827'/>"+
      /* bánh răng minh họa */
      "<g transform='translate(112 150)'><circle r='42' fill='none' stroke='#f59e0b' stroke-width='13' stroke-dasharray='12 9'/>"+
      "<circle r='15' fill='#f59e0b'/><text y='88' text-anchor='middle' class='rb-label'>động cơ</text></g>"+
      "<g transform='translate("+(112+52+gear*7)+" 150)'><circle r='"+(26+gear*6)+"' fill='none' stroke='#0e9f6e' stroke-width='12' stroke-dasharray='11 8'/>"+
      "<circle r='12' fill='#0e9f6e'/><text y='88' text-anchor='middle' class='rb-label'>bánh răng "+gear+":1</text></g>"+
      (kind===1?"<text x='560' y='120' text-anchor='middle' class='rb-big'>Servo quay tới "+ang+"°</text>":"")+
      (kind===2?"<text x='560' y='120' text-anchor='middle' class='rb-big'>Bước: "+fmt(Math.round(p*1000))+" / 1000 bước</text>":"")+
      (state==="stall"?warnBadge(300,120,"QUÁ TẢI","#dc2626"):"")+
      (state==="ok"?confetti(300,130):"");
    read.set(0,fmt(c.rpm)+" vòng/phút"); read.set(1,fmt(c.torque,2)+" N·m (cần "+fmt(c.need,2)+")");
    read.set(2,fmt(c.current,2)+" A"); read.set(3,fmt(c.dist5)+" cm");
    return c;
  }
  function sync(){ volt=+sVolt.input.value; load=+sLoad.input.value;
    if(!running)draw(0,"ready"); }
  sVolt.input.addEventListener("input",sync); sLoad.input.addEventListener("input",sync);
  runB.addEventListener("click",function(){
    if(running)return; running=true; runB.disabled=true; ctx.onDone&&ctx.onDone();
    var c=calc(),from=dist;
    cancel=animate(ctx,reduced(ctx)?0:2600,function(p){
      dist=from+c.dist5*p; draw(p,c.stall?"stall":"run");
    },function(){ running=false; runB.disabled=false;
      if(c.stall){ draw(0,"stall");
        fb.set("bad","<b>Quá tải — động cơ đứng yên!</b> Mô-men "+fmt(c.torque,2)+" N·m không đủ kéo tải cần "+
          fmt(c.need,2)+" N·m, dòng điện vọt lên "+fmt(c.current,2)+" A làm nóng động cơ. "+
          "Hãy tăng tỉ số giảm tốc hoặc giảm tải.");
      }else{ draw(1,"ok");
        fb.set("good","<b>Chạy tốt!</b> Bánh quay "+fmt(c.rpm)+" vòng/phút, 5 giây đi được "+fmt(c.dist5)+
          " cm với mô-men "+fmt(c.torque,2)+" N·m. Thử đổi bánh răng để thấy nhanh ↔ khỏe đánh đổi nhau.");
      } });
  });
  resetB.addEventListener("click",function(){ if(cancel)cancel(); running=false; dist=0;
    runB.disabled=false; draw(0,"ready");
    fb.set("info","Đã đặt lại quãng đường. Thử tải 8 kg với bánh răng 1:1 để thấy quá tải."); });
  el.appendChild(h("p",null,"<b>Chọn loại động cơ, tỉ số bánh răng, điện áp và tải</b> rồi chạy thử 5 giây. Servo quay đúng góc, động cơ bước đếm từng bước, DC chạy liên tục."));
  el.appendChild(st.wrap);
  var ctl=h("div","controls"); ctl.appendChild(sVolt.wrap); ctl.appendChild(sLoad.wrap);
  el.appendChild(ctl); el.appendChild(segK.el);
  var r2=h("div","btnrow"); r2.appendChild(segG.el); el.appendChild(r2);
  el.appendChild(read.el); el.appendChild(btnRow(runB,resetB)); el.appendChild(fb.el);
  draw(0,"ready");
};

/* ---------- 6 · battery: pin, năng lượng, sạc an toàn ---------- */
M.battery=function(el,ctx){
  var st=stage(760,400,"Pin của RB-X");
  var cap=2000,drawMa=800,task=0,pct=90,running=false,cancel=null,charging=false;
  var TASKS=[{n:"Đi tuần trong lớp",ma:800,needH:2},{n:"Gắp hàng liên tục",ma:1600,needH:1.5},
             {n:"Chờ lệnh (ngủ nhẹ)",ma:120,needH:8}];
  var fb=feedback(),read=stats([["—","Thời gian chạy còn lại"],["—","Năng lượng pin"],["—","Quãng đường ước tính"]]);
  var sCap=slider("Dung lượng pin",500,5000,cap,250,"mAh");
  var sPct=slider("Mức pin bắt đầu",5,100,pct,5,"%");
  var segT=seg(TASKS.map(function(t){return t.n;}),function(i){ task=i; draw(); });
  var segC=seg(["Sạc thường (an toàn)","Sạc nhanh (nóng pin)"],function(){ draw(); });
  var runB=btn("▶ Tua nhanh xả pin","primary"),chargeB=btn("Sạc pin"),resetB=btn("↺ Đặt lại");
  function hours(){ return cap*(pct/100)/TASKS[task].ma; }
  function draw(state){
    var hh=hours(),wh=7.4*cap/1000*(pct/100);
    var km=hh*1.8; /* 1,8 km/giờ quy ước xe lớp học */
    var col=pct<=20?"#ef4444":pct<=45?"#f59e0b":"#22c55e";
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>Pin RB-X — dung lượng, dòng tiêu thụ và thời gian chạy</text>"+
      "<text x='24' y='64' class='rb-label'>Thời gian chạy = dung lượng còn lại ÷ dòng tiêu thụ · pin dưới 20% là vùng cảnh báo</text>"+
      "<rect x='0' y='352' width='760' height='48' class='rb-ground'/>"+
      "<line x1='0' y1='352' x2='760' y2='352' class='rb-floorline'/>"+
      rbxAt(210,352,.56,{battery:pct,moving:state==="run",
        mood:pct<=10?"sleep":pct<=20?"warn":state==="full"?"happy":"normal"})+
      "<rect x='430' y='130' width='270' height='74' rx='18' fill='#111827'/>"+
      "<rect x='442' y='142' width='"+Math.round(246*pct/100)+"' height='50' rx='12' fill='"+col+"'/>"+
      "<rect x='702' y='150' width='16' height='34' rx='6' fill='#111827'/>"+
      "<text x='565' y='176' text-anchor='middle' class='rb-big rb-white'>"+fmt(pct)+"%</text>"+
      "<path d='M565 226 l-26 44 h20 l-14 40 44-52 h-22 l16-32z' fill='#f59e0b' stroke='#92400e' stroke-width='3'/>"+
      "<text x='565' y='334' text-anchor='middle' class='rb-label'>"+esc(TASKS[task].n)+" · hút "+fmt(TASKS[task].ma)+" mA</text>"+
      (pct<=20&&pct>0?warnBadge(565,96,"PIN YẾU","#d97706"):"")+
      (pct<=0?warnBadge(210,110,"HẾT PIN — RB-X DỪNG","#dc2626"):"")+
      (state==="full"?confetti(565,150):"");
    read.set(0,fmt(hh,1)+" giờ"); read.set(1,fmt(wh,1)+" Wh (7,4 V)");
    read.set(2,fmt(km,1)+" km");
    return hh;
  }
  function sync(){ cap=+sCap.input.value; pct=+sPct.input.value;
    if(!running&&!charging)draw(); }
  sCap.input.addEventListener("input",sync); sPct.input.addEventListener("input",sync);
  runB.addEventListener("click",function(){
    if(running||charging)return; ctx.onDone&&ctx.onDone();
    var hh0=hours(),need=TASKS[task].needH,from=pct;
    running=true; runB.disabled=true; chargeB.disabled=true;
    cancel=animate(ctx,reduced(ctx)?0:2800,function(p){
      pct=Math.round(from*(1-p)); draw("run");
    },function(){ running=false; runB.disabled=false; chargeB.disabled=false; draw();
      if(hh0>=need)fb.set("good","<b>Đủ năng lượng!</b> Pin chạy được "+fmt(hh0,1)+" giờ, hơn mức nhiệm vụ cần "+
        fmt(need,1)+" giờ. Khi pin xuống dưới 20% RB-X đã cảnh báo để quay về trạm sạc.");
      else fb.set("warn","<b>Chưa đủ!</b> Pin chỉ chạy "+fmt(hh0,1)+" giờ nhưng nhiệm vụ cần "+fmt(need,1)+
        " giờ. Hãy tăng dung lượng pin, sạc đầy hơn, hoặc chọn nhiệm vụ hút ít dòng hơn.");
    });
  });
  chargeB.addEventListener("click",function(){
    if(running||charging)return; ctx.onDone&&ctx.onDone();
    var fast=segC.get()===1,from=pct;
    charging=true; runB.disabled=true; chargeB.disabled=true;
    cancel=animate(ctx,reduced(ctx)?0:(fast?1200:2400),function(p){
      pct=Math.round(from+(100-from)*p); draw("charge");
    },function(){ charging=false; runB.disabled=false; chargeB.disabled=false; draw("full");
      if(fast)fb.set("warn","Sạc nhanh đầy 100% nhưng pin <b>nóng lên</b> — sạc nhanh thường xuyên làm pin mau chai. "+
        "Chỉ sạc nhanh khi thật gấp, và không sạc khi pin đang nóng sau nhiệm vụ nặng.");
      else fb.set("good","<b>Sạc đầy an toàn 100%.</b> Sạc thường chậm hơn nhưng mát pin, tuổi thọ pin dài hơn. "+
        "Giờ RB-X chạy được "+fmt(hours(),1)+" giờ cho nhiệm vụ đang chọn.");
    });
  });
  resetB.addEventListener("click",function(){ if(cancel)cancel();
    running=charging=false; runB.disabled=chargeB.disabled=false;
    pct=+sPct.input.value; draw();
    fb.set("info","Đã đặt lại mức pin theo thanh kéo. Thử pin 500 mAh với nhiệm vụ gắp hàng."); });
  el.appendChild(h("p",null,"<b>Chọn dung lượng, mức pin và nhiệm vụ</b>, tua nhanh xả pin để xem RB-X chạy được bao lâu, rồi sạc lại an toàn."));
  el.appendChild(st.wrap);
  var ctl=h("div","controls"); ctl.appendChild(sCap.wrap); ctl.appendChild(sPct.wrap);
  el.appendChild(ctl); el.appendChild(segT.el);
  var r2=h("div","btnrow"); r2.appendChild(segC.el); el.appendChild(r2);
  el.appendChild(read.el); el.appendChild(btnRow(runB,chargeB,resetB)); el.appendChild(fb.el);
  draw();
};

/* ---------- 7 · code: xếp khối lệnh điều khiển ---------- */
M.code=function(el,ctx){
  var st=stage(760,400,"Xếp khối lệnh cho RB-X");
  var COLS=7,ROWS=4,CELL=86,OX=78,OY=84;
  var MAPS=[
    {start:{x:0,y:3,dir:0},goal:{x:6,y:0},walls:[[2,3],[2,2],[4,1],[4,2]]},
    {start:{x:0,y:0,dir:0},goal:{x:6,y:3},walls:[[1,1],[3,1],[3,2],[5,2]]}];
  var mapI=0,seq=[],running=false,pos=null,stepI=-1;
  var CMDS=[{k:"F",n:"Tiến 1 ô"},{k:"L",n:"Rẽ trái"},{k:"R",n:"Rẽ phải"},
            {k:"G",n:"Gắp / thả"},{k:"W",n:"Chờ 1 nhịp"}];
  var fb=feedback(),read=stats([["0","Số khối lệnh"],["—","Số bước đã chạy"],["—","Pin tiêu thụ"]]);
  var segM=seg(["Nhiệm vụ 1: tới ngôi sao","Nhiệm vụ 2: giao hàng"],function(i){
    mapI=i; seq=[]; resetPos(); renderSeq(); draw(); });
  var runB=btn("▶ Chạy chương trình","primary"),clearB=btn("Xóa hết lệnh"),resetB=btn("↺ Đặt lại");
  var palette=h("div","rb-codeblocks"),seqEl=h("div","rb-seq");
  function resetPos(){ var s=MAPS[mapI].start; pos={x:s.x,y:s.y,dir:s.dir}; stepI=-1; }
  resetPos();
  CMDS.forEach(function(c){ var b=h("button","rb-block",c.n); b.type="button";
    b.addEventListener("click",function(){ if(running)return;
      if(seq.length>=18){ fb.set("warn","Chương trình đã dài 18 khối — hãy tìm đường ngắn hơn."); return; }
      seq.push(c.k); renderSeq(); }); palette.appendChild(b); });
  function renderSeq(){
    seqEl.innerHTML=seq.length?"":"<span class='rb-label' style='color:var(--muted);font-weight:700'>Bấm khối lệnh ở trên để xếp chương trình… (bấm vào khối trong dãy để bỏ)</span>";
    seq.forEach(function(k,i){ var c=CMDS.filter(function(x){return x.k===k;})[0];
      var b=h("button","rb-block"+(i===stepI?" run":i<stepI?" done":""),(i+1)+". "+c.n);
      b.type="button"; b.title="Bấm để bỏ khối này";
      b.addEventListener("click",function(){ if(running)return; seq.splice(i,1); renderSeq(); });
      seqEl.appendChild(b); });
    read.set(0,seq.length+" khối");
  }
  function draw(state){
    var m=MAPS[mapI],cells="";
    for(var y=0;y<ROWS;y++)for(var x=0;x<COLS;x++){
      var wall=m.walls.some(function(w){return w[0]===x&&w[1]===y;});
      cells+="<rect x='"+(OX+x*CELL)+"' y='"+(OY+y*CELL)+"' width='"+(CELL-6)+"' height='"+(CELL-6)+
        "' rx='14' fill='"+(wall?"#dc2626":"var(--surface)")+"' stroke='var(--border)' stroke-width='2'/>"+
        (wall?"<text x='"+(OX+x*CELL+CELL/2-3)+"' y='"+(OY+y*CELL+CELL/2+2)+"' text-anchor='middle' class='rb-badge'>TƯỜNG</text>":"");
    }
    var gx=OX+m.goal.x*CELL+CELL/2-3,gy=OY+m.goal.y*CELL+CELL/2-3;
    var px=OX+pos.x*CELL+CELL/2-3,py=OY+pos.y*CELL+CELL-14;
    var dirs=["→","↓","←","↑"];
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>Xếp khối lệnh — RB-X làm đúng từng lệnh, không tự đoán</text>"+
      "<text x='24' y='64' class='rb-label'>Hướng hiện tại của RB-X: "+dirs[pos.dir]+" · tránh tường đỏ, tới ô ngôi sao</text>"+
      cells+
      "<path d='M"+gx+" "+(gy-26)+" l7 15 16 2 -12 11 3 16 -14-8 -14 8 3-16 -12-11 16-2z' fill='#f59e0b' stroke='#92400e' stroke-width='3'/>"+
      "<g class='"+(state==="crash"?"rb-shake":"")+"' transform='translate("+px+" "+py+") scale(.155) translate(-180 -430)'>"+
      rbxInner({mood:state==="ok"?"happy":state==="crash"?"warn":"normal",battery:84})+"</g>"+
      "<text x='"+(px+30)+"' y='"+(py-44)+"' text-anchor='middle' class='rb-big'>"+dirs[pos.dir]+"</text>"+
      (state==="ok"?confetti(gx,gy-30):"")+
      (state==="crash"?warnBadge(px,py-96,"ĐÂM TƯỜNG","#dc2626"):"");
  }
  runB.addEventListener("click",function(){
    if(running)return;
    if(!seq.length){ fb.set("warn","Chưa có khối lệnh nào — bấm các khối ở trên để xếp chương trình trước."); return; }
    running=true; runB.disabled=true; ctx.onDone&&ctx.onDone(); resetPos(); draw();
    var m=MAPS[mapI],i=0,batt=0;
    function step(){
      if(i>=seq.length){ running=false; runB.disabled=false; stepI=-1; renderSeq();
        var win=pos.x===m.goal.x&&pos.y===m.goal.y;
        draw(win?"ok":null); read.set(1,seq.length+" bước"); read.set(2,fmt(batt)+"% pin");
        if(win)fb.set("good","<b>Tới đích!</b> Chương trình "+seq.length+" khối đưa RB-X tới ngôi sao, tốn "+
          fmt(batt)+"% pin. Thử rút ngắn chương trình mà vẫn tới đích nhé.");
        else fb.set("warn","Chương trình chạy hết nhưng RB-X chưa tới ngôi sao (đang ở cột "+(pos.x+1)+
          ", hàng "+(pos.y+1)+"). Đọc lại từng khối: robot chỉ làm đúng lệnh em xếp, sai ở đâu sửa ở đó — đó là gỡ lỗi.");
        return; }
      stepI=i; renderSeq();
      var k=seq[i]; batt+=k==="F"?2:k==="G"?3:1;
      if(k==="L")pos.dir=(pos.dir+3)%4;
      else if(k==="R")pos.dir=(pos.dir+1)%4;
      else if(k==="F"){
        var d=[[1,0],[0,1],[-1,0],[0,-1]][pos.dir];
        var nx=pos.x+d[0],ny=pos.y+d[1];
        var wall=m.walls.some(function(w){return w[0]===nx&&w[1]===ny;});
        if(nx<0||ny<0||nx>=COLS||ny>=ROWS||wall){
          running=false; runB.disabled=false; draw("crash");
          read.set(1,(i+1)+" bước"); read.set(2,fmt(batt)+"% pin");
          fb.set("bad","<b>Đâm tường ở khối số "+(i+1)+"!</b> RB-X không tự tránh — chương trình bảo tiến là tiến. "+
            "Thêm lệnh rẽ trước khối này hoặc đổi đường đi.");
          return; }
        pos.x=nx; pos.y=ny;
      }
      draw(); i++;
      setTimeout(step,reduced(ctx)?60:520);
    }
    step();
  });
  clearB.addEventListener("click",function(){ if(running)return; seq=[]; resetPos(); renderSeq(); draw();
    fb.set("info","Đã xóa chương trình. Xếp lại từ đầu nhé."); });
  resetB.addEventListener("click",function(){ if(running)return; resetPos(); stepI=-1; renderSeq(); draw();
    read.set(1,"—"); read.set(2,"—"); fb.set("info","RB-X về ô xuất phát, chương trình vẫn giữ nguyên để sửa và chạy lại."); });
  el.appendChild(h("p",null,"<b>Bấm khối lệnh để xếp chương trình</b> đưa RB-X tới ngôi sao. Chạy thử, xem robot dừng/đâm ở khối nào rồi gỡ lỗi."));
  el.appendChild(st.wrap); el.appendChild(palette); el.appendChild(seqEl);
  el.appendChild(segM.el); el.appendChild(read.el);
  el.appendChild(btnRow(runB,clearB,resetB)); el.appendChild(fb.el);
  renderSeq(); draw();
};

/* ---------- 8 · map: bản đồ lưới, mê cung, tìm đường ---------- */
M.map=function(el,ctx){
  var st=stage(760,440,"Bản đồ mê cung của RB-X");
  var COLS=10,ROWS=6,CELL=56,OX=100,OY=84;
  var start={x:0,y:5},goal={x:9,y:0};
  var walls={}; [[2,4],[2,3],[2,2],[4,5],[4,4],[6,2],[6,1],[6,0],[8,3],[8,4]]
    .forEach(function(w){ walls[w[0]+","+w[1]]=true; });
  var path=null,visited=0,botPos={x:start.x,y:start.y},running=false;
  var fb=feedback(),read=stats([["—","Độ dài đường đi"],["—","Số ô đã xét"],["—","Thời gian di chuyển"]]);
  var segA=seg(["Tìm đường ngắn nhất (lan tỏa)","Đi men theo tường"],function(){ path=null; draw(); });
  var findB=btn("▶ Tìm đường & chạy","primary"),resetB=btn("↺ Đặt lại mê cung");
  function bfs(){
    var q=[[start.x,start.y]],prev={},seen={}; seen[start.x+","+start.y]=true; visited=0;
    while(q.length){ var cur=q.shift(); visited++;
      if(cur[0]===goal.x&&cur[1]===goal.y)break;
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
        var nx=cur[0]+d[0],ny=cur[1]+d[1],key=nx+","+ny;
        if(nx<0||ny<0||nx>=COLS||ny>=ROWS||walls[key]||seen[key])return;
        seen[key]=true; prev[key]=cur; q.push([nx,ny]); });
    }
    if(!seen[goal.x+","+goal.y])return null;
    var out=[],cur2=[goal.x,goal.y];
    while(cur2){ out.unshift(cur2); cur2=prev[cur2[0]+","+cur2[1]]; }
    return out;
  }
  function wallFollow(){
    /* men tường phải: luôn giữ tường bên tay phải, tối đa 200 bước */
    var pos=[start.x,start.y],dir=0,out=[pos.slice()],seen={};
    var D=[[1,0],[0,1],[-1,0],[0,-1]];
    for(var i=0;i<220;i++){
      if(pos[0]===goal.x&&pos[1]===goal.y)return out;
      var key=pos[0]+","+pos[1]+","+dir;
      if(seen[key])return out; seen[key]=true;
      var order=[(dir+1)%4,dir,(dir+3)%4,(dir+2)%4],moved=false;
      for(var j=0;j<4;j++){ var nd=order[j];
        var nx=pos[0]+D[nd][0],ny=pos[1]+D[nd][1];
        if(nx<0||ny<0||nx>=COLS||ny>=ROWS||walls[nx+","+ny])continue;
        dir=nd; pos=[nx,ny]; out.push(pos.slice()); moved=true; break; }
      if(!moved)return out;
    }
    return out;
  }
  function draw(state){
    var cells="";
    for(var y=0;y<ROWS;y++)for(var x=0;x<COLS;x++){
      var wall=walls[x+","+y];
      cells+="<rect class='rb-cell rb-clickable' data-x='"+x+"' data-y='"+y+"' x='"+(OX+x*CELL)+
        "' y='"+(OY+y*CELL)+"' width='"+(CELL-5)+"' height='"+(CELL-5)+"' rx='12' fill='"+
        (wall?"#475569":"var(--surface)")+"' stroke='var(--border)' stroke-width='2'/>";
    }
    var pathSvg="";
    if(path&&path.length>1){
      pathSvg="<polyline points='"+path.map(function(p){
        return (OX+p[0]*CELL+CELL/2-2)+","+(OY+p[1]*CELL+CELL/2-2); }).join(" ")+
        "' fill='none' stroke='#22c55e' stroke-width='7' stroke-linecap='round' stroke-linejoin='round' opacity='.85'/>";
    }
    var gx=OX+goal.x*CELL+CELL/2-2,gy=OY+goal.y*CELL+CELL/2-2;
    var px=OX+botPos.x*CELL+CELL/2-2,py=OY+botPos.y*CELL+CELL-8;
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>Bản đồ lưới — RB-X lập kế hoạch đường đi</text>"+
      "<text x='24' y='64' class='rb-label'>Bấm ô trống để dựng/gỡ tường · kéo cờ đích tới ô khác · rồi cho robot tìm đường</text>"+
      cells+pathSvg+
      "<g class='rb-goal rb-drag'><path d='M"+gx+" "+(gy+20)+" v-44' stroke='#92400e' stroke-width='5'/>"+
      "<path d='M"+gx+" "+(gy-24)+" l30 10 l-30 10z' fill='#e11d48'/>"+
      "<text x='"+(gx-10)+"' y='"+(gy+8)+"' text-anchor='end' class='rb-label'>ĐÍCH</text></g>"+
      "<g transform='translate("+px+" "+py+") scale(.13) translate(-180 -430)'>"+
      rbxInner({moving:state==="run",mood:state==="ok"?"happy":state==="bad"?"warn":"normal",battery:80})+"</g>"+
      (state==="ok"?confetti(gx,gy-40):"")+
      (state==="bad"?warnBadge(380,150,"KHÔNG CÓ ĐƯỜNG","#dc2626"):"");
    st.svg.querySelectorAll(".rb-cell").forEach(function(c){
      c.addEventListener("click",function(){ if(running)return;
        var x=+c.dataset.x,y=+c.dataset.y;
        if((x===start.x&&y===start.y)||(x===goal.x&&y===goal.y))return;
        var key=x+","+y; if(walls[key])delete walls[key]; else walls[key]=true;
        path=null; botPos={x:start.x,y:start.y}; draw(); }); });
    dragify(st.svg,st.svg.querySelector(".rb-goal"),function(p){ if(running)return;
      var x=clamp(Math.floor((p.x-OX)/CELL),0,COLS-1),y=clamp(Math.floor((p.y-OY)/CELL),0,ROWS-1);
      if(walls[x+","+y]||(x===start.x&&y===start.y))return;
      goal={x:x,y:y}; path=null; draw(); });
  }
  findB.addEventListener("click",function(){
    if(running)return; ctx.onDone&&ctx.onDone();
    var algo=segA.get();
    path=algo===0?bfs():wallFollow();
    var reached=path&&path.length&&path[path.length-1][0]===goal.x&&path[path.length-1][1]===goal.y;
    read.set(0,path?(path.length-1)+" ô":"—");
    read.set(1,algo===0?visited+" ô":(path?path.length+" bước men tường":"—"));
    if(!reached){ draw("bad");
      fb.set("bad","<b>Không tìm thấy đường tới đích.</b> Tường đã bịt kín lối đi — gỡ bớt một ô tường hoặc kéo cờ đích sang chỗ khác.");
      return; }
    running=true; findB.disabled=true;
    var steps=path.slice(),i=0,t0=performance.now();
    (function hop(){
      if(i>=steps.length){ running=false; findB.disabled=false; draw("ok");
        read.set(2,fmt((performance.now()-t0)/1000,1)+" giây");
        fb.set("good","<b>Tới đích bằng "+(algo===0?"đường ngắn nhất":"cách men tường")+"!</b> Đường dài "+
          (path.length-1)+" ô. "+(algo===0
            ?"Thuật toán lan tỏa xét "+visited+" ô để chắc chắn không còn đường nào ngắn hơn."
            :"Men tường đơn giản nhưng thường đi vòng dài hơn đường ngắn nhất — thử thuật toán còn lại để so sánh."));
        return; }
      botPos={x:steps[i][0],y:steps[i][1]}; draw("run"); i++;
      setTimeout(hop,reduced(ctx)?40:210);
    })();
  });
  resetB.addEventListener("click",function(){ if(running)return;
    walls={}; [[2,4],[2,3],[2,2],[4,5],[4,4],[6,2],[6,1],[6,0],[8,3],[8,4]]
      .forEach(function(w){ walls[w[0]+","+w[1]]=true; });
    goal={x:9,y:0}; path=null; botPos={x:start.x,y:start.y}; draw();
    read.set(0,"—"); read.set(1,"—"); read.set(2,"—");
    fb.set("info","Mê cung đã về ban đầu. Thử bịt kín đường để xem robot báo không có đường."); });
  el.appendChild(h("p",null,"<b>Dựng tường, kéo cờ đích, chọn cách tìm đường</b> rồi cho RB-X chạy trong mê cung."));
  el.appendChild(st.wrap); el.appendChild(segA.el); el.appendChild(read.el);
  el.appendChild(btnRow(findB,resetB)); el.appendChild(fb.el);
  draw();
};

/* ---------- 9 · vision: camera nhận diện vật ---------- */
M.vision=function(el,ctx){
  var st=stage(760,400,"Camera nhận diện của RB-X");
  var crit=0,light=70,cover=10,scanned=false,conf={};
  var OBJS=[
    {id:0,shape:"circle",color:"#e11d48",cname:"đỏ",x:430,y:170,label:"bóng tròn đỏ"},
    {id:1,shape:"rect",color:"#2563eb",cname:"xanh dương",x:540,y:170,label:"hộp vuông xanh"},
    {id:2,shape:"tri",color:"#f59e0b",cname:"vàng",x:650,y:170,label:"chóp tam giác vàng"},
    {id:3,shape:"circle",color:"#22c55e",cname:"xanh lá",x:430,y:290,label:"bóng tròn xanh lá"},
    {id:4,shape:"rect",color:"#e11d48",cname:"đỏ",x:540,y:290,label:"hộp vuông đỏ"},
    {id:5,shape:"star",color:"#a855f7",cname:"tím",x:650,y:290,label:"ngôi sao tím"}];
  var CRITS=[
    {n:"Tìm vật màu đỏ",test:function(o){return o.cname==="đỏ";}},
    {n:"Tìm vật hình tròn",test:function(o){return o.shape==="circle";}},
    {n:"Tìm hộp vuông",test:function(o){return o.shape==="rect";}}];
  var fb=feedback(),read=stats([["—","Số vật nhận diện"],["—","Độ tin cậy cao nhất"],["—","Vật đúng tiêu chí"]]);
  var sLight=slider("Ánh sáng trong phòng",10,100,light,5,"%");
  var sCover=slider("Mức che khuất / bụi camera",0,80,cover,5,"%");
  var segC=seg(CRITS.map(function(c){return c.n;}),function(i){ crit=i; scanned=false; draw(); });
  var scanB=btn("▶ Quét bằng camera","primary"),resetB=btn("↺ Đặt lại");
  function shapeSvg(o){
    if(o.shape==="circle")return "<circle cx='"+o.x+"' cy='"+o.y+"' r='34' fill='"+o.color+"' stroke='#111827' stroke-width='3'/>";
    if(o.shape==="rect")return "<rect x='"+(o.x-34)+"' y='"+(o.y-34)+"' width='68' height='68' rx='10' fill='"+o.color+"' stroke='#111827' stroke-width='3'/>";
    if(o.shape==="tri")return "<path d='M"+o.x+" "+(o.y-40)+" L"+(o.x+40)+" "+(o.y+32)+" L"+(o.x-40)+" "+(o.y+32)+" Z' fill='"+o.color+"' stroke='#111827' stroke-width='3' stroke-linejoin='round'/>";
    return "<path d='M"+o.x+" "+(o.y-42)+" l11 24 26 3 -19 18 5 26 -23-13 -23 13 5-26 -19-18 26-3z' fill='"+o.color+"' stroke='#111827' stroke-width='3' stroke-linejoin='round'/>";
  }
  function confidence(o){
    var base=96-Math.abs(light-70)*.55-cover*.55;
    return clamp(Math.round(base-((o.id*7)%9)),8,99);
  }
  function draw(picked,state){
    var dim=clamp((75-light)/90,0,.68); var glare=clamp((light-86)/60,0,.3);
    var objs=OBJS.map(function(o){
      var box="";
      if(scanned){ var c=conf[o.id],match=CRITS[crit].test(o);
        box="<rect x='"+(o.x-48)+"' y='"+(o.y-52)+"' width='96' height='104' rx='12' fill='none' stroke='"+
          (match?"#22c55e":"#94a3b8")+"' stroke-width='"+(match?5:2.5)+"' stroke-dasharray='"+(match?"0":"7 6")+"'/>"+
          "<rect x='"+(o.x-48)+"' y='"+(o.y-78)+"' width='96' height='24' rx='8' fill='"+(match?"#16a34a":"#64748b")+"'/>"+
          "<text x='"+o.x+"' y='"+(o.y-61)+"' text-anchor='middle' class='rb-badge'>"+c+"%</text>";
      }
      return "<g class='rb-obj rb-clickable' data-id='"+o.id+"'>"+shapeSvg(o)+box+
        (scanned?"":"<text x='"+o.x+"' y='"+(o.y+64)+"' text-anchor='middle' class='rb-label'>"+esc(o.label)+"</text>")+"</g>";
    }).join("");
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>Camera RB-X nhận diện vật — kèm độ tin cậy</text>"+
      "<text x='24' y='64' class='rb-label'>Quét trước, rồi bấm đúng vật robot nên gắp · sáng quá/tối quá/che khuất đều làm giảm độ tin cậy</text>"+
      "<rect x='0' y='352' width='760' height='48' class='rb-ground'/>"+
      "<line x1='0' y1='352' x2='760' y2='352' class='rb-floorline'/>"+
      "<polygon points='250,170 372,96 372,344 250,250' fill='#22d3ee' opacity='.13'/>"+
      rbxAt(150,352,.52,{eyeDx:5,mood:state==="ok"?"happy":state==="bad"?"warn":"normal",battery:84})+
      objs+
      "<rect x='360' y='84' width='380' height='268' rx='18' fill='#0f172a' opacity='"+dim.toFixed(2)+"' pointer-events='none'/>"+
      "<rect x='360' y='84' width='380' height='268' rx='18' fill='#ffffff' opacity='"+glare.toFixed(2)+"' pointer-events='none'/>"+
      (state==="ok"?confetti(540,120):"")+
      (state==="bad"?warnBadge(540,110,"CHỌN SAI VẬT","#dc2626"):"");
    st.svg.querySelectorAll(".rb-obj").forEach(function(g){
      g.addEventListener("click",function(){
        var o=OBJS[+g.dataset.id]; ctx.onDone&&ctx.onDone();
        if(!scanned){ fb.set("warn","Hãy bấm <b>Quét bằng camera</b> trước — robot cần nhìn và tính độ tin cậy rồi mới chọn vật."); return; }
        if(CRITS[crit].test(o)){ draw(o.id,"ok");
          fb.set("good","<b>Đúng vật!</b> "+esc(o.label)+" khớp tiêu chí “"+CRITS[crit].n.toLowerCase()+
            "” với độ tin cậy "+conf[o.id]+"%. RB-X sẽ gắp vật này.");
        }else{ draw(o.id,"bad");
          fb.set("bad","<b>Chưa đúng:</b> "+esc(o.label)+" không khớp tiêu chí “"+CRITS[crit].n.toLowerCase()+
            "”. Khung xanh lá là các vật khớp — đọc nhãn độ tin cậy rồi chọn lại.");
        } }); });
    if(scanned){
      var cs=OBJS.map(function(o){return conf[o.id];});
      read.set(0,OBJS.length+" vật"); read.set(1,Math.max.apply(null,cs)+"%");
      read.set(2,OBJS.filter(CRITS[crit].test).length+" vật");
    }else{ read.set(0,"—"); read.set(1,"—"); read.set(2,"—"); }
  }
  function sync(){ light=+sLight.input.value; cover=+sCover.input.value; scanned=false; draw(); }
  sLight.input.addEventListener("input",sync); sCover.input.addEventListener("input",sync);
  scanB.addEventListener("click",function(){ ctx.onDone&&ctx.onDone();
    conf={}; OBJS.forEach(function(o){ conf[o.id]=confidence(o); });
    scanned=true; draw();
    var best=Math.max.apply(null,OBJS.map(function(o){return conf[o.id];}));
    if(best<55)fb.set("warn","Camera quét xong nhưng độ tin cậy cao nhất chỉ <b>"+best+"%</b> — ánh sáng/che khuất đang làm robot khó nhìn. "+
      "Robot khôn ngoan sẽ báo chưa chắc chắn thay vì đoán bừa. Chỉnh ánh sáng về khoảng 70% và giảm che khuất.");
    else fb.set("info","Quét xong: khung <b>xanh lá</b> là vật khớp tiêu chí, số % là độ tin cậy. Giờ bấm đúng vật RB-X nên gắp.");
  });
  resetB.addEventListener("click",function(){ scanned=false; draw();
    fb.set("info","Đã đặt lại. Thử ánh sáng 10% hoặc che khuất 80% để thấy độ tin cậy tụt xuống."); });
  el.appendChild(h("p",null,"<b>Chọn tiêu chí, chỉnh ánh sáng/che khuất, quét camera</b> rồi bấm đúng vật robot nên gắp."));
  el.appendChild(st.wrap);
  var ctl=h("div","controls"); ctl.appendChild(sLight.wrap); ctl.appendChild(sCover.wrap);
  el.appendChild(ctl); el.appendChild(segC.el); el.appendChild(read.el);
  el.appendChild(btnRow(scanB,resetB)); el.appendChild(fb.el);
  draw();
};

/* ---------- 10 · talk: robot giao tiếp ---------- */
M.talk=function(el,ctx){
  var st=stage(760,400,"RB-X giao tiếp");
  var scene=0,rate=100,pitch=50,playing=false;
  var SCENES=[
    {n:"Chào hỏi",say:"Xin chào các bạn! Mình là RB-X, Titan xưởng của lớp mình.",
     mood:"happy",lamp:"#22c55e",reply:"Chào RB-X! Hôm nay bạn giúp lớp việc gì?",
     ans:"Mình sẵn sàng gắp hàng, dò vạch và tránh vật cản. Bạn giao nhiệm vụ nhé!"},
    {n:"Báo pin yếu",say:"Pin của mình còn mười lăm phần trăm. Mình cần về trạm sạc.",
     mood:"warn",lamp:"#f59e0b",reply:"Bạn cứ về sạc đi, mình chờ được.",
     ans:"Cảm ơn bạn! Mình sẽ tự đi theo vạch về trạm sạc ngay."},
    {n:"Xin đường",say:"Xin phép, cho mình đi qua một chút nhé. Cảm ơn bạn!",
     mood:"normal",lamp:"#38bdf8",reply:"Mời bạn đi qua, mình đứng gọn rồi.",
     ans:"Cảm ơn bạn nhiều! Chúc bạn một ngày học vui."},
    {n:"Kể chuyện",say:"Ngày xưa có một robot nhỏ học cách cảm nhận thế giới bằng cảm biến.",
     mood:"happy",lamp:"#a855f7",reply:"Hay quá, kể tiếp đi RB-X!",
     ans:"Robot ấy dự đoán, thử nghiệm, quan sát rồi mới kết luận — giống hệt các bạn."}];
  var fb=feedback(),read=stats([["—","Số từ của câu"],["—","Thời lượng nói"],["—","Đèn trạng thái"]]);
  var sRate=slider("Tốc độ nói",50,180,rate,10,"%");
  var sPitch=slider("Cao độ giọng",0,100,pitch,5,"%");
  var segS=seg(SCENES.map(function(s){return s.n;}),function(i){ scene=i; draw(); });
  var playB=btn("▶ Phát tiếng nói","primary"),resetB=btn("↺ Đặt lại");
  var replyRow=h("div","btnrow");
  function words(){ return SCENES[scene].say.split(/\s+/).length; }
  function secs(){ return words()/(2.4*rate/100); }
  function draw(state,spoken){
    var s=SCENES[scene];
    var bars="";
    for(var i=0;i<18;i++){ var bh=state==="speak"
      ?18+Math.abs(Math.sin(i*1.3+(spoken||0)*9))*54:14+((i*13)%20);
      bars+="<rect x='"+(430+i*16)+"' y='"+(300-bh/2)+"' width='10' height='"+bh+
        "' rx='5' fill='"+s.lamp+"' opacity='.85'/>"; }
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>RB-X giao tiếp — nói, biểu cảm và đèn trạng thái</text>"+
      "<text x='24' y='64' class='rb-label'>Chọn tình huống, chỉnh giọng rồi phát tiếng · sau đó bấm câu trả lời của bạn học</text>"+
      "<rect x='0' y='352' width='760' height='48' class='rb-ground'/>"+
      "<line x1='0' y1='352' x2='760' y2='352' class='rb-floorline'/>"+
      rbxAt(170,352,.54,{mood:s.mood,battery:scene===1?15:84,eyeDx:3})+
      "<circle cx='268' cy='152' r='15' fill='"+s.lamp+"' stroke='#fff' stroke-width='4'/>"+
      "<text x='268' y='128' text-anchor='middle' class='rb-label'>đèn trạng thái</text>"+
      "<path d='M300 150 L352 128 L352 232 L300 214 Z' fill='var(--surface2)' stroke='var(--border)' stroke-width='2'/>"+
      "<rect x='352' y='104' width='372' height='128' rx='22' fill='var(--surface2)' stroke='var(--border)' stroke-width='2'/>"+
      "<foreignObject x='372' y='118' width='334' height='104'><div xmlns='http://www.w3.org/1999/xhtml' "+
      "style='font-family:Baloo 2,sans-serif;font-weight:700;font-size:20px;line-height:1.35;color:var(--text)'>"+
      esc(state==="reply"?s.ans:s.say)+"</div></foreignObject>"+bars+
      (state==="reply"?confetti(540,110):"");
    read.set(0,words()+" từ"); read.set(1,fmt(secs(),1)+" giây");
    read.set(2,scene===1?"vàng — cần sạc":scene===0?"xanh — sẵn sàng":scene===2?"xanh dương — xin đường":"tím — kể chuyện");
    replyRow.innerHTML="";
    var rb=btn("Bạn học: “"+s.reply+"”");
    rb.addEventListener("click",function(){ ctx.onDone&&ctx.onDone(); draw("reply");
      fb.set("good","<b>Giao tiếp hai chiều!</b> RB-X nghe câu trả lời và đáp lại lịch sự. "+
        "Robot giao tiếp tốt cần cả phát tiếng, biểu cảm, đèn trạng thái và lắng nghe."); });
    replyRow.appendChild(rb);
  }
  function beepMelody(){
    try{
      var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return;
      var ac=beepMelody.ac||(beepMelody.ac=new AC());
      if(ac.state==="suspended")ac.resume();
      var base=320+pitch*4,notes=[1,1.25,1.5,1.25,1.12,1],t=ac.currentTime+.02;
      var step=clamp(secs()/notes.length,.12,.6);
      notes.forEach(function(m,i){ var o=ac.createOscillator(),g=ac.createGain();
        o.type="sine"; o.frequency.value=base*m;
        g.gain.setValueAtTime(.0001,t+i*step);
        g.gain.exponentialRampToValueAtTime(.12,t+i*step+.03);
        g.gain.exponentialRampToValueAtTime(.0001,t+i*step+step*.92);
        o.connect(g); g.connect(ac.destination);
        o.start(t+i*step); o.stop(t+i*step+step); });
    }catch(e){}
    try{
      if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
        var u=new SpeechSynthesisUtterance(SCENES[scene].say);
        u.lang="vi-VN"; u.rate=rate/100; u.pitch=.6+pitch/100;
        window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
      }
    }catch(e){}
  }
  function sync(){ rate=+sRate.input.value; pitch=+sPitch.input.value; draw(); }
  sRate.input.addEventListener("input",sync); sPitch.input.addEventListener("input",sync);
  playB.addEventListener("click",function(){
    if(playing)return; playing=true; playB.disabled=true; ctx.onDone&&ctx.onDone();
    beepMelody();
    animate(ctx,reduced(ctx)?0:clamp(secs()*1000,900,4200),function(p){ draw("speak",p); },
    function(){ playing=false; playB.disabled=false; draw();
      fb.set("info","RB-X đã nói xong trong khoảng "+fmt(secs(),1)+" giây. Giờ bấm câu trả lời của bạn học ở dưới để robot đáp lại."); });
  });
  resetB.addEventListener("click",function(){ playing=false; playB.disabled=false;
    try{ if(window.speechSynthesis)window.speechSynthesis.cancel(); }catch(e){}
    draw(); fb.set("info","Đã đặt lại. Thử tình huống Báo pin yếu: đèn vàng, mắt cảnh báo, pin 15%."); });
  el.appendChild(h("p",null,"<b>Chọn tình huống giao tiếp, chỉnh tốc độ/cao độ giọng</b>, phát tiếng rồi trả lời RB-X."));
  el.appendChild(st.wrap);
  var ctl=h("div","controls"); ctl.appendChild(sRate.wrap); ctl.appendChild(sPitch.wrap);
  el.appendChild(ctl); el.appendChild(segS.el); el.appendChild(read.el);
  el.appendChild(btnRow(playB,resetB)); el.appendChild(replyRow); el.appendChild(fb.el);
  draw();
};

/* ---------- 11 · safety: an toàn quanh con người ---------- */
M.safety=function(el,ctx){
  var st=stage(760,400,"An toàn quanh con người");
  var personX=620,speed=60,mode=0,running=false,cancel=null,stopped=false;
  var MODES=["Chế độ thường","Chế độ gần người (tự giới hạn tốc độ)","Dừng khẩn cấp sẵn sàng"];
  var fb=feedback(),read=stats([["—","Khoảng cách tới bạn học"],["—","Tốc độ cho phép"],["—","Quãng phanh"]]);
  var sSpeed=slider("Tốc độ RB-X muốn chạy",10,100,speed,5,"cm/giây");
  var segM=seg(MODES,function(i){ mode=i; stopped=false; draw(150,"ready"); });
  var runB=btn("▶ Cho RB-X tiến lên","primary"),
      estopB=btn("DỪNG KHẨN CẤP",""),resetB=btn("↺ Đặt lại");
  estopB.style.background="#dc2626"; estopB.style.color="#fff"; estopB.style.borderColor="#991b1b";
  var START=150,GROUND=352;
  function distCm(cx){ return Math.max(0,(personX-40-(cx+92))/3); }
  function allowed(d){ return mode===1?(d<120?25:60):100; }
  function brake(v){ return v*v/(2*50); }
  function draw(cx,state){
    var d=distCm(cx),al=allowed(d),eff=Math.min(speed,al);
    var zoneR=mode===1?190:120;
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>An toàn quanh con người — chậm lại khi có người gần</text>"+
      "<text x='24' y='64' class='rb-label'>Kéo bạn học lại gần/xa · nút đỏ DỪNG KHẨN CẤP luôn phải dừng được robot ngay</text>"+
      "<rect x='0' y='"+GROUND+"' width='760' height='48' class='rb-ground'/>"+
      "<line x1='0' y1='"+GROUND+"' x2='760' y2='"+GROUND+"' class='rb-floorline'/>"+
      "<circle cx='"+personX+"' cy='262' r='"+zoneR+"' fill='#f59e0b' opacity='.13'/>"+
      "<circle cx='"+personX+"' cy='262' r='"+zoneR+"' fill='none' stroke='#d97706' stroke-width='3' stroke-dasharray='9 8'/>"+
      "<text x='"+(personX-zoneR+8)+"' y='252' class='rb-label'>vùng an toàn</text>"+
      /* bạn học: hình người giản lược, rõ ràng, không hoạt hình hóa */
      "<g class='rb-person rb-drag'><circle cx='"+personX+"' cy='196' r='24' fill='#fbbf24' stroke='#92400e' stroke-width='3'/>"+
      "<path d='M"+personX+" 220 v62 M"+personX+" 240 l-30 26 M"+personX+" 240 l30 26 M"+personX+" 282 l-26 66 M"+personX+" 282 l26 66' "+
      "stroke='#2563eb' stroke-width='13' stroke-linecap='round' fill='none'/>"+
      "<text x='"+personX+"' y='376' text-anchor='middle' class='rb-label'>BẠN HỌC (kéo được)</text></g>"+
      "<g class='"+(state==="crash"?"rb-shake":"")+"'>"+
      rbxAt(cx,GROUND,.52,{moving:state==="run",eyeDx:4,
        mood:state==="crash"?"warn":state==="ok"?"happy":"normal",battery:88})+"</g>"+
      "<line x1='"+(cx+92)+"' y1='330' x2='"+(personX-40)+"' y2='330' stroke='#d97706' stroke-width='3' stroke-dasharray='7 6'/>"+
      "<text x='"+((cx+92+personX-40)/2)+"' y='322' text-anchor='middle' class='rb-big'>"+fmt(d)+" cm</text>"+
      (state==="crash"?warnBadge(cx+30,118,"QUÁ GẦN","#dc2626"):"")+
      (state==="estop"?warnBadge(cx+60,118,"ĐÃ DỪNG KHẨN CẤP","#dc2626"):"")+
      (state==="ok"?confetti(cx,140):"");
    dragify(st.svg,st.svg.querySelector(".rb-person"),function(p){ if(running)return;
      personX=clamp(Math.round(p.x),470,700); draw(START,"ready"); });
    read.set(0,fmt(d)+" cm"); read.set(1,al+" cm/giây");
    read.set(2,fmt(brake(eff))+" cm ở "+eff+" cm/giây");
    return d;
  }
  sSpeed.input.addEventListener("input",function(){ speed=+sSpeed.input.value;
    if(!running)draw(START,"ready"); });
  runB.addEventListener("click",function(){
    if(running)return; running=true; stopped=false; runB.disabled=true; ctx.onDone&&ctx.onDone();
    var d0=distCm(START);
    /* mô phỏng từng bước: tốc độ hiệu dụng bị giới hạn theo chế độ */
    var cx=START,last=performance.now();
    function frame(now){
      if(stopped){ running=false; runB.disabled=false; return; }
      var dt=Math.min(.05,(now-last)/1000); last=now;
      var d=distCm(cx),eff=Math.min(speed,allowed(d));
      var stopAt=mode===2?70:mode===1?45:0;
      if(d<=stopAt+brake(eff)){
        running=false; runB.disabled=false;
        var finalD=Math.max(0,d-brake(eff));
        cx=START+(d0-finalD)*3;
        if(mode===0&&finalD<=2){ draw(cx,"crash");
          fb.set("bad","<b>Nguy hiểm!</b> Chế độ thường không tự giới hạn tốc độ: RB-X lao tới sát bạn học mới phanh. "+
            "Quanh con người, robot phải tự chậm lại hoặc dừng hẳn — hãy bật Chế độ gần người.");
        }else{ draw(cx,"ok");
          fb.set("good","<b>An toàn!</b> RB-X dừng cách bạn học "+fmt(finalD)+" cm. "+
            (mode===1?"Chế độ gần người đã tự giới hạn tốc độ xuống "+allowed(finalD)+" cm/giây trong vùng an toàn.":
             "Chế độ dừng khẩn cấp sẵn sàng phanh từ xa, giữ khoảng cách lớn."));
        }
        return;
      }
      cx+=eff*3*dt*(reduced(ctx)?6:1);
      draw(cx,"run");
      cancel=requestAnimationFrame(frame);
    }
    cancel=requestAnimationFrame(frame);
  });
  estopB.addEventListener("click",function(){ ctx.onDone&&ctx.onDone();
    stopped=true; if(cancel)cancelAnimationFrame(cancel);
    running=false; runB.disabled=false;
    draw(START+120,"estop");
    fb.set("warn","<b>Đã bấm DỪNG KHẨN CẤP:</b> nguồn động cơ bị cắt ngay, RB-X phanh gấp và đứng yên. "+
      "Nút dừng khẩn cấp phải luôn với tới được và không cần chương trình cho phép.");
  });
  resetB.addEventListener("click",function(){ stopped=true;
    if(cancel)cancelAnimationFrame(cancel); running=false; runB.disabled=false;
    draw(START,"ready");
    fb.set("info","Đã đặt lại. Thử chế độ thường với tốc độ 100 cm/giây để thấy nguy hiểm, rồi so với chế độ gần người."); });
  el.appendChild(h("p",null,"<b>Kéo bạn học, chọn chế độ an toàn và tốc độ</b>, cho RB-X tiến lên — hoặc bấm DỪNG KHẨN CẤP bất cứ lúc nào."));
  el.appendChild(st.wrap);
  var ctl=h("div","controls"); ctl.appendChild(sSpeed.wrap); el.appendChild(ctl);
  el.appendChild(segM.el); el.appendChild(read.el);
  el.appendChild(btnRow(runB,estopB,resetB)); el.appendChild(fb.el);
  draw(START,"ready");
};

/* ---------- 12 · build: xưởng lắp ráp RB-X ---------- */
M.build=function(el,ctx){
  var st=stage(760,420,"Xưởng lắp ráp RB-X");
  var PARTS=[
    {k:"track",n:"Bánh xích bản rộng",kg:2.4,w:0,desc:"nền di chuyển, giữ thăng bằng"},
    {k:"body",n:"Thân hộp + lò phản ứng",kg:1.8,w:18,desc:"khung chính và nguồn năng lượng"},
    {k:"head",n:"Đầu hộp + mắt vòng",kg:.9,w:6,desc:"chứa camera và màn hình mặt"},
    {k:"antenna",n:"Ăng-ten kép",kg:.2,w:2,desc:"thu phát tín hiệu"},
    {k:"drill",n:"Tay khoan",kg:.7,w:25,desc:"khoan, vặn vít"},
    {k:"grip",n:"Tay gắp",kg:.6,w:15,desc:"gắp và nâng vật"},
    {k:"battery",n:"Pin 2.000 mAh",kg:.5,w:0,desc:"nuôi toàn bộ robot"},
    {k:"sensor",n:"Cảm biến kép",kg:.3,w:4,desc:"đo khoảng cách, tránh vật cản"}];
  var installed={},running=false;
  var fb=feedback(),read=stats([["0/8","Bộ phận đã lắp"],["—","Khối lượng tổng"],["—","Điện năng tiêu thụ"],["—","Độ ổn định"]]);
  var partsEl=h("div","rb-parts");
  var testB=btn("▶ Kiểm tra chạy thử","primary"),resetB=btn("↺ Tháo hết, lắp lại");
  function count(){ return PARTS.filter(function(p){return installed[p.k];}).length; }
  function draw(state){
    var n=count(),full=n===PARTS.length;
    var ghost=function(k,svg){ return installed[k]?svg:
      "<g opacity='.28' stroke-dasharray='6 5'>"+svg+"</g>"; };
    /* Vẽ RB-X theo từng bộ phận: chưa lắp thì mờ nét đứt (bóng chờ lắp) */
    var partsSvg=
      ghost("track","<rect x='92' y='336' width='176' height='58' rx='29' fill='#030712' stroke='#64748b' stroke-width='4'/>"+
        "<circle cx='132' cy='365' r='17' fill='#fbbf24'/><circle cx='180' cy='365' r='17' fill='#fbbf24'/>"+
        "<circle cx='228' cy='365' r='17' fill='#fbbf24'/>")+
      ghost("body","<polygon points='104,220 240,220 278,244 142,244' fill='#e5e7eb' stroke='#111827' stroke-width='4'/>"+
        "<polygon points='240,220 278,244 278,338 240,320' fill='#374151' stroke='#111827' stroke-width='4'/>"+
        "<rect x='104' y='220' width='136' height='100' rx='8' fill='#cbd5e1' stroke='#111827' stroke-width='4'/>"+
        "<path d='M104 220 l-28 18 l18 34 l22-14zM240 220 l38 24 l-14 34 l-24-18z' fill='#4b5563' stroke='#111827' stroke-width='4'/>"+
        "<rect x='118' y='238' width='84' height='62' rx='8' fill='#111827' stroke='#22d3ee' stroke-width='3'/>"+
        "<g class='rbx-reactor'><circle cx='160' cy='269' r='24' fill='#020617' stroke='#f59e0b' stroke-width='5'/>"+
        "<circle cx='160' cy='269' r='13' fill='none' stroke='#22d3ee' stroke-width='5'/>"+
        "<circle cx='160' cy='269' r='6' fill='#f59e0b'/></g>")+
      ghost("battery","<rect x='208' y='238' width='24' height='62' rx='6' fill='#fff7ed' stroke='#f59e0b' stroke-width='3'/>"+
        "<rect x='212' y='250' width='16' height='46' fill='#22c55e'/><rect x='214' y='232' width='12' height='7' fill='#f59e0b'/>")+
      ghost("drill","<path d='M112 258 L72 292 L58 320' fill='none' stroke='#475569' stroke-width='17' stroke-linecap='round'/>"+
        "<circle cx='112' cy='258' r='16' fill='#f59e0b' stroke='#111827' stroke-width='4'/>"+
        "<path d='M58 322 l-18 34 l28-8 l-4 24 l22-30z' fill='#d1d5db' stroke='#111827' stroke-width='4'/>")+
      ghost("grip","<path d='M248 258 L288 292 L302 320' fill='none' stroke='#475569' stroke-width='17' stroke-linecap='round'/>"+
        "<circle cx='248' cy='258' r='16' fill='#f59e0b' stroke='#111827' stroke-width='4'/>"+
        "<path d='M302 320 l-20 30 M302 320 l20 30 M302 320 v36' stroke='#334155' stroke-width='9' stroke-linecap='round' fill='none'/>")+
      ghost("head","<rect x='158' y='196' width='42' height='24' rx='5' fill='#94a3b8' stroke='#475569' stroke-width='3'/>"+
        "<polygon points='82,92 252,76 292,104 122,120' fill='#e5e7eb' stroke='#111827' stroke-width='4'/>"+
        "<polygon points='252,76 292,104 292,214 252,196' fill='#374151' stroke='#111827' stroke-width='4'/>"+
        "<rect x='82' y='92' width='170' height='104' rx='8' fill='#cbd5e1' stroke='#111827' stroke-width='4'/>"+
        "<rect x='102' y='112' width='132' height='66' rx='12' fill='#020617' stroke='#22d3ee' stroke-width='3'/>"+
        (full?"<path d='M126 158 a17 17 0 0 1 34 0 M194 158 a17 17 0 0 1 34 0' fill='none' stroke='#67e8f9' stroke-width='7' stroke-linecap='round'/>"
             :"<circle cx='143' cy='154' r='19' fill='none' stroke='#67e8f9' stroke-width='6'/><circle cx='211' cy='154' r='19' fill='none' stroke='#67e8f9' stroke-width='6'/>"))+
      ghost("antenna","<line x1='150' y1='82' x2='128' y2='34' stroke='#111827' stroke-width='7' stroke-linecap='round'/>"+
        "<line x1='218' y1='82' x2='246' y2='30' stroke='#111827' stroke-width='7' stroke-linecap='round'/>"+
        "<circle class='rbx-antenna-tip' cx='126' cy='30' r='10' fill='#22d3ee'/>"+
        "<circle class='rbx-antenna-tip t2' cx='249' cy='26' r='11' fill='#f59e0b'/>")+
      ghost("sensor","<circle cx='268' cy='150' r='13' fill='#22d3ee' stroke='#083344' stroke-width='3'/>"+
        "<path d='M286 132 a26 26 0 0 1 0 36 M300 120 a42 42 0 0 1 0 60' fill='none' stroke='#22d3ee' stroke-width='4' stroke-linecap='round'/>" );
    var kg=PARTS.reduce(function(a,p){return a+(installed[p.k]?p.kg:0);},0);
    var watt=PARTS.reduce(function(a,p){return a+(installed[p.k]?p.w:0);},0);
    var stable=installed.track&&installed.body?92:installed.track?64:installed.body?38:12;
    st.svg.innerHTML=
      "<text x='24' y='38' class='rb-title'>Xưởng lắp ráp — hoàn thiện RB-X Titan xưởng</text>"+
      "<text x='24' y='64' class='rb-label'>Bấm bộ phận ở dưới để lắp/tháo · bóng mờ nét đứt là chỗ đang chờ lắp</text>"+
      "<rect x='0' y='372' width='760' height='48' class='rb-ground'/>"+
      "<line x1='0' y1='372' x2='760' y2='372' class='rb-floorline'/>"+
      "<g transform='translate(330 372) scale(.82) translate(-180 -430)'>"+partsSvg+"</g>"+
      "<rect x='520' y='120' width='200' height='26' rx='13' fill='var(--surface)' stroke='var(--border)'/>"+
      "<rect x='520' y='120' width='"+Math.round(200*n/8)+"' height='26' rx='13' fill='#22c55e'/>"+
      "<text x='620' y='138' text-anchor='middle' class='rb-badge'>"+n+"/8 bộ phận</text>"+
      (full?"<text x='620' y='190' text-anchor='middle' class='rb-label'>RB-X hoàn chỉnh!</text>"+
             "<text x='620' y='214' text-anchor='middle' class='rb-label'>Sẵn sàng kiểm tra chạy thử</text>"
        :"<text x='620' y='182' text-anchor='middle' class='rb-label'>Còn thiếu:</text>"+
          PARTS.filter(function(p){return !installed[p.k];})
          .map(function(p,i){ return "<text x='620' y='"+(206+i*23)+"' text-anchor='middle' class='rb-label'>"+
            esc(p.n)+"</text>"; }).join(""))+
      (state==="ok"?confetti(330,140):"");
    read.set(0,n+"/8"); read.set(1,fmt(kg,1)+" kg");
    read.set(2,watt+" W"); read.set(3,stable+"%");
    partsEl.innerHTML="";
    PARTS.forEach(function(p){
      var b=h("button","rb-part"+(installed[p.k]?" on":""),
        (installed[p.k]?"✓ ":"")+esc(p.n)+"<small>"+esc(p.desc)+" · "+fmt(p.kg,1)+" kg</small>");
      b.type="button";
      b.addEventListener("click",function(){ if(running)return; ctx.onDone&&ctx.onDone();
        installed[p.k]=!installed[p.k]; draw();
        if(count()===8)fb.set("good","<b>Lắp đủ 8/8 bộ phận!</b> RB-X nặng "+fmt(kg,1)+
          " kg, tiêu thụ "+watt+" W. Bấm Kiểm tra chạy thử để khởi động robot.");
        else fb.set("info",(installed[p.k]?"Đã lắp <b>"+esc(p.n)+"</b>. ":"Đã tháo <b>"+esc(p.n)+"</b>. ")+
          "Còn "+(8-count())+" bộ phận nữa.");
      });
      partsEl.appendChild(b);
    });
    return full;
  }
  testB.addEventListener("click",function(){
    if(running)return; ctx.onDone&&ctx.onDone();
    var missing=PARTS.filter(function(p){return !installed[p.k];});
    if(missing.length){ draw();
      fb.set("warn","<b>Chưa chạy được:</b> còn thiếu "+missing.map(function(p){return p.n;}).join(", ")+
        ". Robot thiếu pin thì không có điện, thiếu cảm biến thì không thấy đường — lắp đủ rồi kiểm tra lại.");
      return; }
    running=true; testB.disabled=true;
    animate(ctx,reduced(ctx)?0:1400,function(p){ draw(p>=1?"ok":null); },
    function(){ running=false; testB.disabled=false; draw("ok");
      fb.set("good","<b>RB-X khởi động thành công!</b> Mắt vòng sáng, ăng-ten quét tín hiệu, lò phản ứng thở đều, "+
        "bánh xích sẵn sàng lăn. Em vừa hoàn thành một robot đủ thân: cảm nhận — quyết định — hành động.");
    });
  });
  resetB.addEventListener("click",function(){ if(running)return; installed={}; draw();
    fb.set("info","Đã tháo hết về bàn xưởng. Lắp lại theo thứ tự em cho là hợp lí nhất: nền trước hay đầu trước?"); });
  el.appendChild(h("p",null,"<b>Bấm từng bộ phận để lắp vào khung RB-X</b> (bấm lại để tháo), lắp đủ 8 bộ phận rồi kiểm tra chạy thử."));
  el.appendChild(st.wrap); el.appendChild(partsEl); el.appendChild(read.el);
  el.appendChild(btnRow(testB,resetB)); el.appendChild(fb.el);
  draw();
};

window.ROBO_MODELS=M;
})();
