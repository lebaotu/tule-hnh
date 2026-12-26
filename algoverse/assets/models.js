/* ALGOVERSE — mô hình tương tác giai đoạn 1 (offline file://, không fetch)
   Mọi mô hình chạy thuật toán thật trên dữ liệu thật, đếm bước từ chính quá trình chạy. */
(function(){
"use strict";
function h(tag,cls,html){ var e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }
function fmt(n){ return Number(n).toLocaleString("vi-VN"); }
function stats(items){
  var el=h("div","readout"); var vals=[];
  items.forEach(function(it){ var s=h("div","stat"); var b=h("b",null,it[0]); var sp=h("span",null,it[1]);
    s.appendChild(b); s.appendChild(sp); el.appendChild(s); vals.push(b); });
  return {el:el,set:function(i,v){ vals[i].textContent=v; }};
}
function slider(label,min,max,val,step,unit){
  var wrap=h("div","ctl"); var lab=h("label",null,label); var inp=h("input"); inp.type="range";
  inp.min=min; inp.max=max; inp.value=val; inp.step=step||1;
  var out=h("output",null,val+(unit?" "+unit:""));
  inp.addEventListener("input",function(){ out.textContent=inp.value+(unit?" "+unit:""); });
  wrap.appendChild(lab); wrap.appendChild(inp); wrap.appendChild(out);
  return {wrap:wrap,input:inp,out:out};
}
function seg(options,onPick){
  var el=h("div","seg"); var btns=[];
  options.forEach(function(o,i){ var b=h("button",i===0?"on":"",o);
    b.addEventListener("click",function(){ btns.forEach(function(x){x.className="";}); b.className="on"; onPick(i); });
    btns.push(b); el.appendChild(b); });
  return el;
}
function notice(cls,html){ return h("div","notice "+(cls||""),html); }
function btnRow(list){ var r=h("div","btnrow"); list.forEach(function(b){ r.appendChild(b); }); return r; }
function mkBtn(label,cls,fn){ var b=h("button","btn "+(cls||""),label); b.addEventListener("click",fn); return b; }

/* cột số: arr, hi = chỉ số đang xét, done = chỉ số đã chốt */
function barsView(arr,hi,done){
  var max=Math.max.apply(null,arr.concat([1]));
  var wrap=h("div","alg-bars");
  arr.forEach(function(v,i){
    var col=h("div","alg-col"+(hi&&hi.indexOf(i)>=0?" hi":"")+(done&&done.indexOf(i)>=0?" done":""));
    var bar=h("div","alg-bar"); bar.style.height=Math.max(12,Math.round(v/max*150))+"px";
    col.appendChild(h("span","alg-val",String(v))); col.appendChild(bar);
    col.appendChild(h("span","alg-idx",String(i)));
    wrap.appendChild(col);
  });
  return wrap;
}
function chipsView(items,hi,done,dim){
  var wrap=h("div","alg-chips");
  items.forEach(function(v,i){
    wrap.appendChild(h("span","alg-chip"+(hi&&hi.indexOf(i)>=0?" hi":"")+
      (done&&done.indexOf(i)>=0?" done":"")+(dim&&dim.indexOf(i)>=0?" dim":""),String(v)));
  });
  return wrap;
}
/* trình phát từng bước: events[{msg,render(stage)}] */
function player(events,ctx){
  var stage=h("div","stage"); var msg=h("p","alg-msg"); var counter=h("span","pill");
  var i=0,timer=null;
  function show(){
    stage.innerHTML=""; events[i].render(stage); msg.innerHTML=events[i].msg;
    counter.textContent="Bước "+(i+1)+" / "+events.length;
    if(i===events.length-1&&ctx&&ctx.onDone)ctx.onDone();
  }
  function stop(){ if(timer){ clearInterval(timer); timer=null; playBtn.textContent="▶ Chạy tự động"; } }
  var prev=mkBtn("← Bước trước","",function(){ stop(); if(i>0){i--;show();} });
  var next=mkBtn("Bước tiếp →","primary",function(){ stop(); if(i<events.length-1){i++;show();} });
  var playBtn=mkBtn("▶ Chạy tự động","",function(){
    if(timer){ stop(); return; }
    if(i>=events.length-1)i=0;
    playBtn.textContent="⏸ Dừng";
    timer=setInterval(function(){ if(i<events.length-1){i++;show();} else stop(); },900);
  });
  var reset=mkBtn("↺ Từ đầu","",function(){ stop(); i=0; show(); });
  var wrap=h("div");
  wrap.appendChild(stage); wrap.appendChild(msg);
  var row=btnRow([prev,next,playBtn,reset]); row.appendChild(counter);
  wrap.appendChild(row); show();
  return wrap;
}
function sortEvents(kind,arr0){
  var a=arr0.slice(),ev=[],cmp=0,swp=0;
  function snap(msg,hi,done){ var c=a.slice(),cc=cmp,ss=swp;
    ev.push({msg:msg+"<br><b>So sánh: "+cc+" · Đổi chỗ/gán: "+ss+"</b>",
      render:function(st){ st.appendChild(barsView(c,hi||[],done||[])); }}); }
  snap("Hình A — dãy ban đầu chưa sắp xếp: ["+a.join(", ")+"].",[],[]);
  if(kind==="bubble"){
    for(var end=a.length-1;end>0;end--){
      for(var j=0;j<end;j++){ cmp++;
        if(a[j]>a[j+1]){ var t=a[j];a[j]=a[j+1];a[j+1]=t;swp++;
          snap("So sánh "+a[j+1]+" và "+a[j]+": số lớn hơn phải sang phải → đổi chỗ.",[j,j+1],range(end+1,a.length));
        } else snap("So sánh "+a[j]+" và "+a[j+1]+": đúng thứ tự, giữ nguyên.",[j,j+1],range(end+1,a.length));
      }
      snap("Hết một lượt: số lớn nhất còn lại đã nổi về cuối dãy.",[end],range(end,a.length));
    }
  } else if(kind==="selection"){
    for(var s=0;s<a.length-1;s++){
      var m=s;
      for(var k=s+1;k<a.length;k++){ cmp++;
        if(a[k]<a[m])m=k;
        snap("Quét tìm số nhỏ nhất: đang giữ ứng viên "+a[m]+" (vị trí "+m+"), vừa xét "+a[k]+".",[m,k],range(0,s));
      }
      if(m!==s){ var t2=a[s];a[s]=a[m];a[m]=t2;swp++; }
      snap("Chốt số nhỏ nhất "+a[s]+" vào vị trí "+s+".",[s],range(0,s+1));
    }
  } else if(kind==="insertion"){
    for(var p=1;p<a.length;p++){
      var key=a[p],q=p-1;
      snap("Cầm thẻ "+key+" lên, phần bên trái đã có thứ tự.",[p],range(0,p));
      while(q>=0){ cmp++;
        if(a[q]>key){ a[q+1]=a[q]; swp++; q--;
          snap(key+" nhỏ hơn số bên trái → dịch số đó sang phải một ô.",[q+1],[]);
        } else break;
      }
      a[q+1]=key;
      snap("Chèn "+key+" vào đúng khe ở vị trí "+(q+1)+".",[q+1],range(0,p+1));
    }
  }
  snap("Hình Z — dãy đã tăng dần: ["+a.join(", ")+"].",[],range(0,a.length));
  return {events:ev,cmp:cmp,swp:swp};
}
function range(a,b){ var r=[]; for(var i=a;i<b;i++)r.push(i); return r; }
function mergeCount(arr){
  var cmp=0;
  function ms(a){ if(a.length<=1)return a;
    var mid=a.length>>1,L=ms(a.slice(0,mid)),R=ms(a.slice(mid)),out=[],i=0,j=0;
    while(i<L.length&&j<R.length){ cmp++; out.push(L[i]<=R[j]?L[i++]:R[j++]); }
    return out.concat(L.slice(i)).concat(R.slice(j)); }
  return {sorted:ms(arr.slice()),cmp:cmp};
}
function bubbleCount(arr){
  var a=arr.slice(),cmp=0,swp=0;
  for(var end=a.length-1;end>0;end--)for(var j=0;j<end;j++){ cmp++;
    if(a[j]>a[j+1]){ var t=a[j];a[j]=a[j+1];a[j+1]=t;swp++; } }
  return {sorted:a,cmp:cmp,swp:swp};
}

var M={};

/* 1.1 Bài toán và bước đi — xếp đúng thứ tự các bước */
M.stepsOrder=function(el,ctx){
  var steps=["Cho nước vào cốc","Cho đá vào cốc","Rót nước cam","Khuấy đều","Cắm ống hút"];
  var shuffled=[2,0,4,1,3],next=0,mistakes=0;
  var stage=h("div","stage"); var st=stats([["0 / 5","Bước đã xếp đúng"],["0","Lần chọn chưa đúng"]]);
  var note=notice("","Bấm các thẻ theo đúng thứ tự làm một cốc nước cam. Thuật toán là dãy bước rõ ràng, đúng thứ tự, làm được và kết thúc được.");
  function render(){
    stage.innerHTML="";
    var doneRow=h("div","alg-chips");
    for(var i=0;i<next;i++)doneRow.appendChild(h("span","alg-chip done",(i+1)+". "+steps[i]));
    if(next===0)doneRow.appendChild(h("span","alg-chip dim","Chưa có bước nào"));
    stage.appendChild(h("p",null,"<b>Thuật toán đang xây:</b>")); stage.appendChild(doneRow);
    stage.appendChild(h("p",null,"<b>Chọn bước tiếp theo:</b>"));
    var pool=h("div","alg-chips");
    shuffled.forEach(function(si){
      if(si<next)return;
      var b=h("button","alg-chip pick",steps[si]);
      b.addEventListener("click",function(){
        if(si===next){ next++; if(next===steps.length){ note.className="notice good";
          note.innerHTML="<b>Hoàn thành!</b> Đổi thứ tự hai bước bất kì, kết quả có thể hỏng — thứ tự là một phần của thuật toán.";
          if(ctx.onDone)ctx.onDone(); } }
        else { mistakes++; note.className="notice warn";
          note.innerHTML="Bước đó chưa làm được lúc này. Hãy tự hỏi: <b>điều kiện để làm bước này đã có chưa?</b>"; }
        st.set(0,next+" / 5"); st.set(1,String(mistakes)); render();
      });
      pool.appendChild(b);
    });
    stage.appendChild(pool);
  }
  render(); el.appendChild(stage); el.appendChild(st.el); el.appendChild(note);
  el.appendChild(btnRow([mkBtn("↺ Làm lại","",function(){ next=0;mistakes=0;st.set(0,"0 / 5");st.set(1,"0");
    note.className="notice"; note.textContent="Bấm các thẻ theo đúng thứ tự làm một cốc nước cam."; render(); })]));
};

/* 1.2 Điều kiện rẽ nhánh */
M.branch=function(el,ctx){
  var stage=h("div","stage"); var s=slider("Điểm của em",0,10,9,0.5,"điểm");
  var st=stats([["—","Nhánh được chọn"],["1","Số điều kiện đã xét"]]);
  function render(){
    var d=+s.input.value;
    var path=d>=8?"Giỏi":d>=6.5?"Khá":"Đạt";
    var boxes=["Điểm ≥ 8?","Điểm ≥ 6,5?","Giỏi","Khá","Đạt"];
    var hi=d>=8?[0,2]:d>=5?[0,1,3]:[0,1,4];
    stage.innerHTML="";
    stage.appendChild(h("p",null,"Máy tính xét điều kiện từ trên xuống, gặp nhánh đúng đầu tiên thì đi theo nhánh đó."));
    stage.appendChild(chipsView(boxes,hi,[]));
    st.set(0,path); st.set(1,d>=8?"1":"2");
    if(ctx.onDone)ctx.onDone();
  }
  s.input.addEventListener("input",render);
  el.appendChild(stage); el.appendChild(s.wrap); el.appendChild(st.el);
  el.appendChild(notice("","Kéo điểm qua các mốc 6,5 và 8: chỉ <b>một</b> nhánh chạy, các nhánh còn lại bị bỏ qua. Thứ tự xét điều kiện quyết định kết quả."));
  render();
};

/* 1.3 Vòng lặp — bài mẫu 1+2+4+...+512 của thầy */
M.loopGeo=function(el,ctx){
  var stage=h("div","stage");
  var s=slider("Số cuối a (gấp đôi dần)",3,10,10,1,"");
  var st=stats([["—","Tổng S"],["—","2S"],["—","2S − S"]]);
  function render(){
    var n=+s.input.value,terms=[],v=1;
    for(var i=0;i<n;i++){ terms.push(v); v*=2; }
    var a=terms[terms.length-1],S=terms.reduce(function(x,y){return x+y;},0);
    s.out.textContent="a = "+fmt(a)+" ("+n+" số)";
    stage.innerHTML="";
    stage.appendChild(h("p",null,"<b>S = "+terms.map(fmt).join(" + ")+"</b>"));
    var blocks=h("div","alg-blocks");
    terms.forEach(function(t){ var b=h("span","alg-block",fmt(t));
      b.style.flexGrow=String(Math.max(1,Math.round(Math.log2(t)+1))); blocks.appendChild(b); });
    var gap=h("span","alg-block gap","+1"); blocks.appendChild(gap);
    stage.appendChild(blocks);
    stage.appendChild(h("p",null,"Các khối lấp đầy một thanh dài "+fmt(2*a)+", chỉ còn thiếu đúng <b>1</b> ở cuối. Vậy S = "+fmt(2*a)+" − 1 = <b>"+fmt(S)+"</b>."));
    st.set(0,fmt(S)); st.set(1,fmt(2*S)); st.set(2,fmt(2*S-S));
    if(ctx.onDone)ctx.onDone();
  }
  var proof=notice("good","");
  function renderProof(){
    var n=+s.input.value,a=Math.pow(2,n-1),S=2*a-1;
    proof.innerHTML="<b>Chứng minh:</b> 2S = 2 + 4 + … + "+fmt(2*a)+" nên 2S − S = "+fmt(2*a)+" − 1 = "+fmt(S)+
      ". Theo số cuối a = "+fmt(a)+": <b>S = 2a − 1</b>. Theo số lượng n = "+n+" số hạng: <b>S = 2<sup>n</sup> − 1</b>. Kéo thanh trượt để kiểm chứng với a khác.";
  }
  s.input.addEventListener("input",renderProof);
  el.appendChild(stage); el.appendChild(s.wrap); el.appendChild(st.el);
  el.appendChild(proof);
  render(); renderProof();
};

/* 1.4 Biến và bộ nhớ tạm — đổi chỗ hai biến */
M.swapVar=function(el,ctx){
  var state={a:7,b:3,t:null},step=0;
  var stage=h("div","stage"); var note=notice("","Đổi chỗ a và b mà không làm mất giá trị nào. Cần một hộp tạm temp.");
  function boxes(){
    return chipsView(["a = "+(state.a==null?"?":state.a),"b = "+(state.b==null?"?":state.b),
      "temp = "+(state.t==null?"trống":state.t)],[step===0?0:step===1?1:2],[]);
  }
  function render(){ stage.innerHTML=""; stage.appendChild(boxes()); }
  var seq=[
    ["temp = a",function(){ state.t=state.a; },"Cất giá trị của a vào hộp tạm."],
    ["a = b",function(){ state.a=state.b; },"Giờ a nhận giá trị của b, không sợ mất 7 vì đã cất ở temp."],
    ["b = temp",function(){ state.b=state.t; state.t=null; },"b nhận lại 7 từ hộp tạm. Đổi chỗ xong: a = 3, b = 7."]
  ];
  var btns=seq.map(function(it,i){
    return mkBtn((i+1)+". "+it[0],"",function(){
      if(i!==step){ note.className="notice warn";
        note.innerHTML="Chưa tới bước này. Làm sai thứ tự sẽ ghi đè mất giá trị — thử nút <b>Không dùng temp</b> để thấy hậu quả."; return; }
      it[1](); step++; render();
      note.className="notice"+(step===3?" good":""); note.innerHTML=it[2];
      if(step===3&&ctx.onDone)ctx.onDone();
    });
  });
  var bad=mkBtn("Thử không dùng temp: a = b rồi b = a","",function(){
    state={a:3,b:3,t:null}; step=3; render();
    note.className="notice bad";
    note.innerHTML="<b>Mất số 7 rồi!</b> a = b ghi đè 7 bằng 3, sau đó b = a chỉ chép lại 3. Biến là hộp chứa: ghi đè là mất giá trị cũ.";
  });
  var reset=mkBtn("↺ Từ đầu","",function(){ state={a:7,b:3,t:null}; step=0; render();
    note.className="notice"; note.textContent="Đổi chỗ a và b mà không làm mất giá trị nào. Cần một hộp tạm temp."; });
  render(); el.appendChild(stage); el.appendChild(btnRow(btns.concat([bad,reset]))); el.appendChild(note);
};

/* 1.5 Hàm — việc nhỏ dùng lại */
M.funcReuse=function(el,ctx){
  var stage=h("div","stage"); var calls=0;
  var s=slider("Rộng tấm 2 (dài 4)",1,10,6,1,"cm");
  var st=stats([["15 cm²","dien_tich(5, 3)"],["—","dien_tich(4, rộng)"],["—","Tổng hai tấm"]]);
  function render(){
    var r=+s.input.value; calls++;
    stage.innerHTML="";
    stage.appendChild(chipsView(["dien_tich(5, 3) = 15","dien_tich(4, "+r+") = "+(4*r),"Tổng = "+(15+4*r)+" cm²"],[0,1,2],[]));
    stage.appendChild(h("p",null,"Cùng một hàm <b>dien_tich(dai, rong) = dai × rong</b> được gọi hai lần với số khác nhau. Kéo rộng tấm 2: chỉ số đưa vào đổi, công thức viết một lần."));
    st.set(1,(4*r)+" cm²"); st.set(2,(15+4*r)+" cm²");
    if(calls>=3&&ctx.onDone)ctx.onDone();
  }
  s.input.addEventListener("input",render);
  el.appendChild(stage); el.appendChild(s.wrap); el.appendChild(st.el);
  el.appendChild(notice("","Hàm đóng gói một việc nhỏ thành tên gọi: <b>đưa vào → xử lí → trả về</b>. Sửa công thức một chỗ, mọi nơi gọi hàm đều đúng theo."));
  render();
};

/* 1.6 Gỡ lỗi từng bước */
M.debugStep=function(el,ctx){
  var lines=["diem1 = 6","diem2 = 9","diem3 = 12","tong = diem1 + diem2 + diem3","trung_binh = tong / 2","print(trung_binh)"];
  var trace=[["diem1 = 6",6],["diem2 = 9",9],["diem3 = 12",12],["tong = 6 + 9 + 12 = 27",27],
    ["trung_binh = 27 / 2 = 13,5",13.5],["In ra 13,5 — vô lí, vượt điểm cao nhất 12!",13.5]];
  var i=0,fixed=false;
  var stage=h("div","stage"); var note=notice("","Bài toán: điểm trung bình của 6, 9, 12 phải là 9. Chương trình in ra 13,5. Chạy từng bước để tìm chỗ sai.");
  function render(){
    stage.innerHTML="";
    var code=h("pre","alg-code",lines.map(function(l,j){
      return (j===i?"▶ ":"  ")+l.replace(/</g,"&lt;");
    }).join("\n"));
    stage.appendChild(code);
    stage.appendChild(h("p",null,"<b>Bước "+(i+1)+"/"+trace.length+":</b> "+trace[i][0]));
  }
  var next=mkBtn("Chạy bước tiếp →","primary",function(){ if(i<trace.length-1){i++;render();}
    if(i===trace.length-1)note.innerHTML="Tổng 27 đúng, nhưng chia cho <b>2</b> trong khi có <b>3</b> điểm. Kiểm tra tính hợp lí: trung bình không thể vượt điểm cao nhất."; });
  var fix=mkBtn("Sửa: tong / 3","",function(){
    if(fixed)return; fixed=true; lines[4]="trung_binh = tong / 3";
    trace[4]=["trung_binh = 27 / 3 = 9",9]; trace[5]=["In ra 9 — đúng bài toán",9];
    i=trace.length-1; render();
    note.className="notice good";
    note.innerHTML="<b>Đã sửa:</b> chia cho đúng số lượng điểm là 3, trung bình = 9. Gỡ lỗi là so sánh <b>kết quả mong đợi</b> với <b>kết quả thật</b> từng bước.";
    if(ctx.onDone)ctx.onDone();
  });
  var reset=mkBtn("↺ Từ đầu","",function(){ i=0; render(); });
  render(); el.appendChild(stage); el.appendChild(btnRow([next,fix,reset])); el.appendChild(note);
};

/* 2.1–2.3 trình phát sắp xếp */
function sortModel(kind){
  return function(el,ctx){
    var arr=[5,2,8,1,7,3,6,4];
    var r=sortEvents(kind,arr);
    el.appendChild(player(r.events,ctx));
    el.appendChild(notice("","Dãy mẫu ["+arr.join(", ")+"] — thuật toán chạy thật đếm được <b>"+r.cmp+
      " lần so sánh</b> và <b>"+r.swp+" lần đổi chỗ/gán</b>. Bấm từng bước để thấy vì sao."));
  };
}
M.bubble=sortModel("bubble");
M.selection=sortModel("selection");
M.insertion=sortModel("insertion");

/* 2.4 Trộn hai nửa */
M.mergeSort=function(el,ctx){
  var arr=[5,2,8,1,7,3,6,4],ev=[],cmp=0;
  function snap(msg,groups,hi){
    var g=groups.map(function(x){return x.slice();});
    ev.push({msg:msg,render:function(st){
      var row=h("div","alg-groups");
      g.forEach(function(gr,gi){ var c=h("div","alg-group"+(hi&&hi.indexOf(gi)>=0?" hi":""));
        gr.forEach(function(v){ c.appendChild(h("span","alg-chip",String(v))); }); row.appendChild(c); });
      st.appendChild(row);
    }});
  }
  snap("Hình A — dãy ban đầu, sắp xếp bằng cách chia nhỏ rồi trộn.",[arr],[]);
  var level=[arr];
  while(level.some(function(g){return g.length>1;})){
    var next=[];
    level.forEach(function(g){ if(g.length<=1){next.push(g);} else {
      var m=g.length>>1; next.push(g.slice(0,m)); next.push(g.slice(m)); } });
    level=next;
    snap("Chia đôi tiếp: mỗi nhóm nhỏ dần tới khi chỉ còn 1 phần tử — nhóm 1 phần tử tự nó đã có thứ tự.",
      level,range(0,level.length));
  }
  while(level.length>1){
    var merged=[];
    for(var i=0;i<level.length;i+=2){
      if(i+1>=level.length){ merged.push(level[i]); break; }
      var L=level[i],R=level[i+1],out=[],x=0,y=0;
      while(x<L.length&&y<R.length){ cmp++; out.push(L[x]<=R[y]?L[x++]:R[y++]); }
      merged.push(out.concat(L.slice(x)).concat(R.slice(y)));
    }
    level=merged;
    snap("Trộn các cặp nhóm đã có thứ tự: luôn lấy phần tử đầu nhỏ hơn. Đã so sánh "+cmp+" lần.",
      level,range(0,level.length));
  }
  snap("Hình Z — ["+level[0].join(", ")+"] với <b>"+cmp+" lần so sánh</b>, ít hơn hẳn nổi bọt (28 lần) trên cùng dãy.",level,[0]);
  el.appendChild(player(ev,ctx));
  el.appendChild(notice("","Chia để trị: bài lớn khó, chia thành bài nhỏ dễ, rồi ghép đáp án. Mỗi tầng trộn xét mỗi phần tử một lần, số tầng là log<sub>2</sub>n."));
};

/* 2.5 Chia trục nhanh */
M.quickSort=function(el,ctx){
  var arr=[5,2,8,1,7,3,6,4],ev=[],cmp=0;
  function snap(msg,a,hi,done){ var c=a.slice();
    ev.push({msg:msg,render:function(st){ st.appendChild(barsView(c,hi||[],done||[])); }}); }
  snap("Hình A — chọn phần tử cuối (4) làm trục (pivot).",arr,[7],[]);
  function qs(a,lo,hi){
    if(lo>=hi)return;
    var pivot=a[hi],i=lo;
    for(var j=lo;j<hi;j++){ cmp++;
      if(a[j]<pivot){ var t=a[i];a[i]=a[j];a[j]=t;i++; }
    }
    var t2=a[i];a[i]=a[hi];a[hi]=t2;
    snap("Chia quanh trục "+pivot+": bên trái toàn số nhỏ hơn, bên phải toàn số lớn hơn. Trục đã về đúng vị trí cuối cùng "+i+". Đã so sánh "+cmp+" lần.",
      a,[i],range(0,lo).concat([i]));
    qs(a,lo,i-1); qs(a,i+1,hi);
  }
  var work=arr.slice(); qs(work,0,work.length-1);
  snap("Hình Z — ["+work.join(", ")+"] với <b>"+cmp+" lần so sánh</b>. Mỗi lần chia, trục về đúng chỗ và không phải xét lại nữa.",work,[],range(0,8));
  el.appendChild(player(ev,ctx));
  el.appendChild(notice("warn","Trục chọn xấu (luôn là số lớn nhất/nhỏ nhất) làm một bên rỗng: thuật toán chậm như nổi bọt. Chọn trục tốt là cả nghệ thuật."));
};

/* 2.6 Đua sắp xếp */
M.raceSort=function(el,ctx){
  var stage=h("div","stage"); var s=slider("Độ dài dãy",8,40,16,2,"phần tử");
  var st=stats([["—","Nổi bọt: so sánh"],["—","Trộn: so sánh"],["—","Trộn nhanh hơn"]]);
  function render(){
    var n=+s.input.value,arr=[],seed=7;
    for(var i=0;i<n;i++){ seed=(seed*37+11)%97; arr.push(seed%50+1); }
    var b=bubbleCount(arr),m=mergeCount(arr);
    stage.innerHTML="";
    stage.appendChild(h("p",null,"Cùng một dãy "+n+" số ngẫu nhiên cố định, hai thuật toán chạy thật và đếm so sánh:"));
    var max=Math.max(b.cmp,m.cmp);
    [["Nổi bọt O(n²)",b.cmp,"#e11d48"],["Trộn O(n log n)",m.cmp,"#0e9f6e"]].forEach(function(r){
      var row=h("div","alg-race");
      row.appendChild(h("span",null,r[0]));
      var track=h("div","alg-track"); var fill=h("i");
      fill.style.width=Math.max(3,Math.round(r[1]/max*100))+"%"; fill.style.background=r[2];
      track.appendChild(fill); row.appendChild(track);
      row.appendChild(h("b",null,fmt(r[1])+" lần"));
      stage.appendChild(row);
    });
    st.set(0,fmt(b.cmp)); st.set(1,fmt(m.cmp));
    st.set(2,(b.cmp/Math.max(1,m.cmp)).toFixed(1)+" lần");
    if(ctx.onDone)ctx.onDone();
  }
  s.input.addEventListener("input",render);
  el.appendChild(stage); el.appendChild(s.wrap); el.appendChild(st.el);
  el.appendChild(notice("","Kéo độ dài dãy lớn lên: khoảng cách giãn ra rất nhanh. Đó là ý nghĩa của độ phức tạp — chi phí lớn lên theo dữ liệu thế nào."));
  render();
};

/* 3.1 Tìm tuần tự */
M.linearSearch=function(el,ctx){
  var arr=[14,27,8,35,19,42,11,30],target=42,i=-1,done=false;
  var stage=h("div","stage"); var note=notice("","Tìm số "+target+" trong dãy chưa sắp xếp. Cách duy nhất chắc chắn: xét từng phần tử từ đầu.");
  function render(){
    stage.innerHTML="";
    stage.appendChild(chipsView(arr,i>=0?[i]:[],done?[i]:[],i>0?range(0,i):[]));
    stage.appendChild(h("p",null,i<0?"Chưa xét phần tử nào.":"Đã xét "+(i+1)+" phần tử"+(done?" — tìm thấy "+target+" ở vị trí "+i+"!":" — chưa thấy "+target+".")));
  }
  var next=mkBtn("Xét phần tử tiếp →","primary",function(){
    if(done)return; i++;
    if(arr[i]===target){ done=true; note.className="notice good";
      note.innerHTML="<b>Tìm thấy sau "+(i+1)+" lần xét.</b> Xấu nhất phải xét cả "+arr.length+" phần tử — chi phí O(n).";
      if(ctx.onDone)ctx.onDone(); }
    render();
  });
  var reset=mkBtn("↺ Tìm lại","",function(){ i=-1;done=false;render();
    note.className="notice"; note.textContent="Tìm số "+target+" trong dãy chưa sắp xếp."; });
  render(); el.appendChild(stage); el.appendChild(btnRow([next,reset])); el.appendChild(note);
};

/* 3.2 Tìm kiếm nhị phân — đoán số 1..100 */
M.binarySearch=function(el,ctx){
  var lo=1,hi=100,target=73,steps=0,done=false;
  var stage=h("div","stage"); var note=notice("","Đoán số bí mật từ 1 đến 100. Mỗi lần đoán ở giữa khoảng còn lại để loại bỏ một nửa.");
  function render(){
    var mid=(lo+hi)>>1;
    stage.innerHTML="";
    var bar=h("div","alg-interval");
    var fill=h("i"); fill.style.left=((lo-1))+"%"; fill.style.width=(hi-lo+1)+"%";
    bar.appendChild(fill); stage.appendChild(bar);
    stage.appendChild(h("p",null,"Khoảng còn lại: <b>"+lo+" … "+hi+"</b> ("+(hi-lo+1)+" số) · Số giữa: <b>"+mid+"</b> · Đã đoán "+steps+" lần"));
  }
  var guess=mkBtn("Đoán số giữa","primary",function(){
    if(done)return; var mid=(lo+hi)>>1; steps++;
    if(mid===target){ done=true; lo=hi=mid; render();
      note.className="notice good";
      note.innerHTML="<b>Đúng số "+target+" sau "+steps+" lần đoán!</b> 100 số mà tối đa chỉ cần ⌈log<sub>2</sub>101⌉ = 7 lần, vì mỗi lần loại một nửa.";
      if(ctx.onDone)ctx.onDone(); return; }
    if(mid<target){ note.innerHTML=mid+" nhỏ hơn số bí mật → bỏ nửa trái, còn "+(mid+1)+"…"+hi+"."; lo=mid+1; }
    else { note.innerHTML=mid+" lớn hơn số bí mật → bỏ nửa phải, còn "+lo+"…"+(mid-1)+"."; hi=mid-1; }
    render();
  });
  var reset=mkBtn("↺ Chơi lại","",function(){ lo=1;hi=100;steps=0;done=false;render();
    note.className="notice"; note.textContent="Đoán số bí mật từ 1 đến 100."; });
  render(); el.appendChild(stage); el.appendChild(btnRow([guess,reset])); el.appendChild(note);
  el.appendChild(notice("warn","Điều kiện sống còn: dãy phải <b>đã sắp xếp</b>. Chưa sắp xếp thì loại một nửa có thể loại mất đáp án."));
};

/* 3.3 Bảng băm */
M.hashTable=function(el,ctx){
  var size=7,buckets=[],inserted=[];
  for(var i=0;i<size;i++)buckets.push([]);
  var keys=[12,19,8,26,15];
  var stage=h("div","stage"); var note=notice("","Hàm băm h(k) = k mod 7 cho địa chỉ ngăn chứa. Bấm để cất từng khóa vào bảng.");
  function render(){
    stage.innerHTML="";
    var grid=h("div","alg-buckets");
    buckets.forEach(function(b,bi){
      var cell=h("div","alg-bucket"+(b.length>1?" clash":""));
      cell.appendChild(h("b",null,"Ngăn "+bi));
      cell.appendChild(h("span",null,b.length?b.join(" → "):"trống"));
      grid.appendChild(cell);
    });
    stage.appendChild(grid);
  }
  var next=mkBtn("Cất khóa tiếp theo","primary",function(){
    if(inserted.length>=keys.length)return;
    var k=keys[inserted.length],addr=k%size;
    var clash=buckets[addr].length>0;
    buckets[addr].push(k); inserted.push(k); render();
    note.className="notice"+(clash?" warn":"");
    note.innerHTML="h("+k+") = "+k+" mod 7 = <b>"+addr+"</b> → cất vào ngăn "+addr+
      (clash?". Ngăn đã có khóa khác: <b>va chạm</b>! Xếp hàng nối tiếp trong ngăn để vẫn tìm được.":".");
    if(inserted.length===keys.length){ note.innerHTML+="<br>Tìm một khóa chỉ cần tính h(k) rồi tới thẳng ngăn đó — trung bình O(1).";
      if(ctx.onDone)ctx.onDone(); }
  });
  var reset=mkBtn("↺ Làm lại","",function(){ buckets=[];inserted=[];
    for(var j=0;j<size;j++)buckets.push([]); render();
    note.className="notice"; note.textContent="Hàm băm h(k) = k mod 7 cho địa chỉ ngăn chứa."; });
  render(); el.appendChild(stage); el.appendChild(btnRow([next,reset])); el.appendChild(note);
};

/* 3.4 Cây tìm kiếm BST */
M.bst=function(el,ctx){
  var root=null,inserted=[],keys=[50,30,70,20,40,60,80,35];
  var stage=h("div","stage"); var note=notice("","Chèn từng số vào cây: nhỏ hơn nút thì sang trái, lớn hơn sang phải.");
  function insert(node,v){ if(!node)return {v:v,l:null,r:null};
    if(v<node.v)node.l=insert(node.l,v); else if(v>node.v)node.r=insert(node.r,v); return node; }
  function layout(node,x,y,dx,out){ if(!node)return;
    out.push({v:node.v,x:x,y:y});
    if(node.l){ out.edges.push([x,y,x-dx,y+64]); layout(node.l,x-dx,y+64,dx/2,out); }
    if(node.r){ out.edges.push([x,y,x+dx,y+64]); layout(node.r,x+dx,y+64,dx/2,out); } }
  function render(path){
    stage.innerHTML="";
    if(!root){ stage.appendChild(h("p",null,"Cây trống.")); return; }
    var nodes=[]; nodes.edges=[]; layout(root,300,36,150,nodes);
    var svg="<svg viewBox='0 0 600 300' class='alg-tree' role='img' aria-label='Cây tìm kiếm nhị phân'>";
    nodes.edges.forEach(function(e){ svg+="<line x1='"+e[0]+"' y1='"+e[1]+"' x2='"+e[2]+"' y2='"+e[3]+"'/>"; });
    nodes.forEach(function(n){ var on=path&&path.indexOf(n.v)>=0;
      svg+="<circle cx='"+n.x+"' cy='"+n.y+"' r='21' class='"+(on?"on":"")+"'/>"+
        "<text x='"+n.x+"' y='"+(n.y+6)+"' text-anchor='middle'>"+n.v+"</text>"; });
    stage.innerHTML=svg+"</svg>";
  }
  var next=mkBtn("Chèn số tiếp theo","primary",function(){
    if(inserted.length>=keys.length)return;
    var k=keys[inserted.length]; root=insert(root,k); inserted.push(k); render([k]);
    note.innerHTML="Đã chèn <b>"+k+"</b>. Mỗi lần so sánh loại bỏ một nửa cây còn lại — giống tìm kiếm nhị phân nhưng trên cây.";
    if(inserted.length===keys.length&&ctx.onDone)ctx.onDone();
  });
  var find=mkBtn("Tìm số 35","",function(){
    if(inserted.length<keys.length){ note.className="notice warn";
      note.textContent="Chèn hết các số trước đã, rồi mới tìm."; return; }
    var path=[],node=root;
    while(node){ path.push(node.v); if(node.v===35)break; node=35<node.v?node.l:node.r; }
    render(path); note.className="notice good";
    note.innerHTML="Đường tìm 35: <b>"+path.join(" → ")+"</b> — chỉ "+path.length+" lần so sánh thay vì quét cả 8 số.";
    if(ctx.onDone)ctx.onDone();
  });
  var reset=mkBtn("↺ Làm lại","",function(){ root=null;inserted=[];render();
    note.className="notice"; note.textContent="Chèn từng số vào cây: nhỏ hơn nút thì sang trái, lớn hơn sang phải."; });
  render(); el.appendChild(stage); el.appendChild(btnRow([next,find,reset])); el.appendChild(note);
};

/* 3.5 Tìm trong văn bản */
M.textSearch=function(el,ctx){
  var text="ABABABC",pat="ABABC",shift=0,cmp=0,done=false;
  var stage=h("div","stage"); var note=notice("","Tìm mẫu “"+pat+"” trong chuỗi “"+text+"” bằng cách trượt mẫu và so từng kí tự.");
  function render(){
    stage.innerHTML="";
    var trow=h("div","alg-chips");
    text.split("").forEach(function(ch,i){
      var inWin=i>=shift&&i<shift+pat.length;
      var match=inWin&&text[i]===pat[i-shift];
      trow.appendChild(h("span","alg-chip"+(done&&inWin?" done":match?" hi":inWin?" clash":""),ch));
    });
    stage.appendChild(trow);
    var prow=h("div","alg-chips");
    for(var s=0;s<shift;s++)prow.appendChild(h("span","alg-chip ghost","·"));
    pat.split("").forEach(function(ch){ prow.appendChild(h("span","alg-chip pat",ch)); });
    stage.appendChild(prow);
    stage.appendChild(h("p",null,"Vị trí trượt: "+shift+" · Đã so sánh "+cmp+" kí tự"));
  }
  var next=mkBtn("So sánh tại vị trí này","primary",function(){
    if(done)return;
    var j=0;
    while(j<pat.length){ cmp++; if(text[shift+j]!==pat[j])break; j++; }
    if(j===pat.length){ done=true; render();
      note.className="notice good";
      note.innerHTML="<b>Tìm thấy “"+pat+"” tại vị trí "+shift+"</b> sau "+cmp+" lần so kí tự.";
      if(ctx.onDone)ctx.onDone(); return; }
    note.innerHTML="Khớp "+j+" kí tự rồi lệch ở vị trí "+(shift+j)+" → trượt mẫu sang phải 1.";
    shift++; render();
  });
  var reset=mkBtn("↺ Tìm lại","",function(){ shift=0;cmp=0;done=false;render();
    note.className="notice"; note.textContent="Tìm mẫu “"+pat+"” trong chuỗi “"+text+"”."; });
  render(); el.appendChild(stage); el.appendChild(btnRow([next,reset])); el.appendChild(note);
};

/* 3.6 Chỉ mục */
M.indexLookup=function(el,ctx){
  var stage=h("div","stage"); var s=slider("Số trang của cuốn sách",100,10000,1000,100,"trang");
  var st=stats([["—","Quét từng trang (xấu nhất)"],["—","Tra mục lục + nhị phân"],["—","Ít hơn"]]);
  function render(){
    var n=+s.input.value,bin=Math.ceil(Math.log2(n+1));
    stage.innerHTML="";
    stage.appendChild(chipsView(["Mục lục: A→12","B→48","C→97","…","Trang cần tìm"],[0,4],[]));
    stage.appendChild(h("p",null,"Chỉ mục là bảng tra cứu dựng sẵn: đổi một ít bộ nhớ và công dựng ban đầu để mỗi lần tìm nhanh hơn hẳn."));
    st.set(0,fmt(n)+" lần xét"); st.set(1,fmt(bin)+" lần xét");
    st.set(2,Math.round(n/bin)+" lần");
    if(ctx.onDone)ctx.onDone();
  }
  s.input.addEventListener("input",render);
  el.appendChild(stage); el.appendChild(s.wrap); el.appendChild(st.el);
  el.appendChild(notice("","Máy tìm kiếm, thư viện, danh bạ đều dùng chỉ mục. Đánh đổi kinh điển: <b>tốn bộ nhớ để tiết kiệm thời gian</b>."));
  render();
};

window.ALG_MODELS=M;
})();
