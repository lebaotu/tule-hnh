/* LIÊN QUÂN VERSE — động cơ thử thách từng chặng (offline, không fetch) */
window.LQ_MODELS = (function(){
"use strict";
function h(tag,cls,html){ var e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
function shuffle(a,seed){ var r=a.slice(),s=seed||7;
  for(var i=r.length-1;i>0;i--){ s=(s*9301+49297)%233280; var j=Math.floor((s/233280)*(i+1));
    var t=r[i]; r[i]=r[j]; r[j]=t; }
  if(r.join("|")===a.join("|")&&r.length>1){ var u=r[0]; r[0]=r[1]; r[1]=u; }
  return r; }
function feedback(mount,ok,text){
  var f=mount.querySelector(".lq-feedback");
  if(!f){ f=h("div","lq-feedback"); mount.appendChild(f); }
  f.className="lq-feedback "+(ok?"ok":"bad");
  f.innerHTML="<b>"+(ok?"Đúng rồi! ":"Chưa đúng, thử lại nhé. ")+"</b>"+esc(text||"");
  return f;
}
function solved(mount,stage,onDone){
  feedback(mount,true,stage.explain);
  mount.querySelectorAll("button").forEach(function(b){ b.disabled=true; });
  if(onDone)onDone();
}

function renderChoice(stage,mount,onDone){
  var box=h("div","lq-choices");
  stage.options.forEach(function(opt,i){
    var b=h("button","lq-choice",esc(opt)); b.type="button";
    b.addEventListener("click",function(){
      if(i===stage.answer){ b.classList.add("right"); solved(mount,stage,onDone); }
      else{ b.classList.add("wrong"); b.disabled=true;
        feedback(mount,false,"Gợi ý: đọc kỹ câu hỏi và chọn phương án an toàn, đúng kiến thức nhất."); }
    });
    box.appendChild(b);
  });
  mount.appendChild(box);
}

function renderClassify(stage,mount,onDone){
  var selected=null, placed=0;
  var tray=h("div","lq-tray");
  var bins=h("div","lq-bins");
  var binEls=stage.bins.map(function(name,bi){
    var bin=h("div","lq-bin","<h4>"+esc(name)+"</h4><div class='lq-bin-cards'></div>");
    bin.addEventListener("click",function(){
      if(!selected)return;
      var card=selected;
      if(card._bin===bi){
        card.classList.remove("sel"); card.classList.add("placed"); card.disabled=true;
        bin.querySelector(".lq-bin-cards").appendChild(card);
        selected=null; placed++;
        if(placed===stage.cards.length)solved(mount,stage,onDone);
        else feedback(mount,true,"Đúng ngăn rồi, còn "+(stage.cards.length-placed)+" thẻ nữa.");
      }else{
        card.classList.add("shake");
        setTimeout(function(){card.classList.remove("shake");},450);
        feedback(mount,false,"Thẻ này chưa thuộc ngăn "+name+". Nghĩ lại dạng của thẻ nhé.");
      }
    });
    bins.appendChild(bin);
    return bin;
  });
  shuffle(stage.cards,stage.cards.length*13+5).forEach(function(c){
    var b=h("button","lq-card",esc(c.t)); b.type="button"; b._bin=c.bin;
    b.addEventListener("click",function(){
      tray.querySelectorAll(".lq-card.sel").forEach(function(x){x.classList.remove("sel");});
      selected=b; b.classList.add("sel");
    });
    tray.appendChild(b);
  });
  mount.appendChild(tray); mount.appendChild(bins);
}

function renderSequence(stage,mount,onDone){
  var next=0;
  var done=h("ol","lq-seq-done");
  var tray=h("div","lq-tray");
  shuffle(stage.items,stage.items.length*17+3).forEach(function(item){
    var b=h("button","lq-card",esc(item)); b.type="button";
    b.addEventListener("click",function(){
      if(item===stage.items[next]){
        b.disabled=true; b.classList.add("placed");
        done.appendChild(h("li",null,esc(item)));
        next++;
        if(next===stage.items.length)solved(mount,stage,onDone);
        else feedback(mount,true,"Đúng bước "+next+"/"+stage.items.length+". Tiếp bước sau nhé.");
      }else{
        b.classList.add("shake");
        setTimeout(function(){b.classList.remove("shake");},450);
        feedback(mount,false,"Bước này chưa tới lượt. Nghĩ xem việc gì phải làm trước.");
      }
    });
    tray.appendChild(b);
  });
  mount.appendChild(done); mount.appendChild(tray);
}

function renderPrompt(stage,mount,onDone){
  var picks=stage.parts.map(function(){return -1;});
  stage.parts.forEach(function(part,pi){
    var row=h("div","lq-prompt-part","<h4>"+esc(part.label)+"</h4>");
    var opts=h("div","lq-tray");
    part.options.forEach(function(opt,oi){
      var b=h("button","lq-card",esc(opt)); b.type="button";
      b.addEventListener("click",function(){
        opts.querySelectorAll(".lq-card.sel").forEach(function(x){x.classList.remove("sel");});
        b.classList.add("sel"); picks[pi]=oi; update();
      });
      opts.appendChild(b);
    });
    row.appendChild(opts); mount.appendChild(row);
  });
  var preview=h("div","lq-prompt-preview","Prompt của em sẽ hiện ở đây.");
  mount.appendChild(preview);
  var check=h("button","btn primary","Kiểm tra prompt"); check.type="button"; check.disabled=true;
  mount.appendChild(check);
  function update(){
    var parts=stage.parts.map(function(part,pi){
      return picks[pi]>=0?part.options[picks[pi]]:"…"; });
    preview.textContent="“"+parts.join(". ")+".”";
    check.disabled=picks.some(function(p){return p<0;});
  }
  check.addEventListener("click",function(){
    var ok=stage.parts.every(function(part,pi){return picks[pi]===part.answer;});
    if(ok)solved(mount,stage,onDone);
    else feedback(mount,false,"Prompt chưa rõ ở một phần nào đó. Kiểm tra vai, nhiệm vụ và định dạng nhé.");
  });
}

var DIRS=[[0,-1],[1,0],[0,1],[-1,0]]; /* 0 lên, 1 phải, 2 xuống, 3 trái */
var ARROWS=["▲","▶","▼","◀"];
function renderRobot(stage,mount,onDone){
  var cols=stage.cols, rows=stage.rows;
  var walls={}; (stage.walls||[]).forEach(function(w){walls[w[0]+","+w[1]]=1;});
  var grid=h("div","lq-grid");
  grid.style.gridTemplateColumns="repeat("+cols+",1fr)";
  var cells=[];
  for(var y=0;y<rows;y++)for(var x=0;x<cols;x++){
    var c=h("div","lq-cell");
    if(walls[x+","+y]){ c.classList.add("wall"); c.textContent="▦"; }
    if(x===stage.goal[0]&&y===stage.goal[1]){ c.classList.add("goal"); c.textContent="⚑"; }
    grid.appendChild(c); cells.push(c);
  }
  mount.appendChild(grid);
  var queue=[];
  var qEl=h("div","lq-queue","Lệnh đã ghép: (chưa có lệnh nào)");
  mount.appendChild(qEl);
  var pad=h("div","lq-pad");
  var running=false, finished=false;
  function draw(pos,dir){
    cells.forEach(function(c,i){
      var cx=i%cols, cy=Math.floor(i/cols);
      c.classList.toggle("robot",cx===pos[0]&&cy===pos[1]);
      if(cx===pos[0]&&cy===pos[1])c.textContent=ARROWS[dir];
      else if(walls[cx+","+cy])c.textContent="▦";
      else if(cx===stage.goal[0]&&cy===stage.goal[1])c.textContent="⚑";
      else c.textContent="";
    });
  }
  function showQueue(){
    var names={tien:"Tiến",trai:"Quay trái",phai:"Quay phải"};
    qEl.textContent="Lệnh đã ghép: "+(queue.length?queue.map(function(c){return names[c];}).join(" → "):"(chưa có lệnh nào)");
  }
  [["tien","Tiến"],["trai","Quay trái"],["phai","Quay phải"]].forEach(function(cmd){
    var b=h("button","btn",cmd[1]); b.type="button";
    b.addEventListener("click",function(){
      if(running||finished||queue.length>=20)return;
      queue.push(cmd[0]); showQueue();
    });
    pad.appendChild(b);
  });
  var undo=h("button","btn","Xóa lệnh cuối"); undo.type="button";
  undo.addEventListener("click",function(){ if(!running&&!finished){queue.pop();showQueue();} });
  var clear=h("button","btn","Xóa hết"); clear.type="button";
  clear.addEventListener("click",function(){ if(!running&&!finished){queue=[];showQueue();draw(stage.start,stage.start[2]);} });
  var run=h("button","btn primary","Chạy robot"); run.type="button";
  pad.appendChild(undo); pad.appendChild(clear); pad.appendChild(run);
  mount.appendChild(pad);
  draw(stage.start,stage.start[2]); showQueue();
  run.addEventListener("click",function(){
    if(running||finished)return;
    if(!queue.length){ feedback(mount,false,"Hãy ghép ít nhất một lệnh trước khi chạy."); return; }
    running=true;
    var pos=[stage.start[0],stage.start[1]], dir=stage.start[2], i=0, crashed=false;
    draw(pos,dir);
    var timer=setInterval(function(){
      if(i>=queue.length){
        clearInterval(timer); running=false;
        if(!crashed&&pos[0]===stage.goal[0]&&pos[1]===stage.goal[1]){
          finished=true; solved(mount,stage,onDone);
        }else if(!crashed){
          feedback(mount,false,"Robot chưa tới đích. Sửa lại dãy lệnh rồi chạy lại nhé.");
        }
        return;
      }
      var cmd=queue[i++];
      if(cmd==="trai")dir=(dir+3)%4;
      else if(cmd==="phai")dir=(dir+1)%4;
      else{
        var nx=pos[0]+DIRS[dir][0], ny=pos[1]+DIRS[dir][1];
        if(nx<0||ny<0||nx>=cols||ny>=rows||walls[nx+","+ny]){
          crashed=true; clearInterval(timer); running=false;
          feedback(mount,false,"Robot đụng chướng ngại hoặc ra khỏi lưới. Sửa dãy lệnh rồi chạy lại nhé.");
          return;
        }
        pos=[nx,ny];
      }
      draw(pos,dir);
    },420);
  });
}

function renderStage(stage,mount,onDone){
  mount.innerHTML="";
  mount.appendChild(h("p","lq-q",esc(stage.q)));
  var body=h("div","lq-stage-body");
  mount.appendChild(body);
  if(stage.type==="choice")renderChoice(stage,body,onDone);
  else if(stage.type==="classify")renderClassify(stage,body,onDone);
  else if(stage.type==="sequence")renderSequence(stage,body,onDone);
  else if(stage.type==="prompt")renderPrompt(stage,body,onDone);
  else if(stage.type==="robot")renderRobot(stage,body,onDone);
}
return {renderStage:renderStage};
})();
