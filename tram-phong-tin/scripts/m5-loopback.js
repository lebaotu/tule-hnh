"use strict";
/**
 * M5.2 integration bench: genuine LAN Hub routes, TLS and auth inside loopback.
 * The browser gateway permits only teaching operations on synthetic data.
 * No school devices, no Veyon/OS actions, no network discovery, no WAN.
 */
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),http=require("node:http"),https=require("node:https");
const {LanHubServer}=require("../src/server/lan-hub");
const {MockControlAdapter}=require("../src/adapters/mock-control-adapter");
const {ensureInternalTlsMaterial}=require("../src/common/tls");
const {StudentAgent}=require("../src/agent/student-agent");
const {renderShell}=require("../src/console/m5-live/build");
const {createPolicy}=require("./m58-policy");
const {createLearning}=require("./m57-learning");
const {createSettings}=require("./m56-settings");
const {createMaintenance}=require("./m55-maintenance");
const {createClass}=require("./m63-class");
const {createReport}=require("./m54-report");
const {createPractice}=require("./m53-practice");
const ROOM="ROOM-DEMO-01",BASE="/api/v1/rooms/"+ROOM;
const validDevice=id=>/^M(0[1-9]|[1-3][0-9]|40)$/.test(id);
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'self'; img-src 'self' data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'"};
function send(res,status,value,type="application/json; charset=utf-8"){
 const data=Buffer.from(type.startsWith("application/json")?JSON.stringify(value):value);
 res.writeHead(status,{...headers,"Content-Type":type,"Content-Length":data.length});res.end(data);
}
async function body(req){
 let n=0,parts=[];
 for await(const c of req){n+=c.length;if(n>128*1024)throw Object.assign(Error("Dữ liệu thử vượt giới hạn."),{status:413});parts.push(c)}
 if(!n)return {};
 if(!String(req.headers["content-type"]||"").startsWith("application/json"))throw Object.assign(Error("Chỉ nhận JSON."),{status:415});
 const b=JSON.parse(Buffer.concat(parts).toString("utf8"));if(!b||typeof b!=="object"||Array.isArray(b))throw Error("JSON không hợp lệ.");return b;
}
function routeAllowed(method,p){
 if(method==="GET"){
  if(p==="/api/v1/health"||p===BASE+"/state"||p===BASE+"/exams"||p===BASE+"/games")return true;
  return new RegExp("^"+BASE+"/(?:exams/[A-Za-z0-9_-]+(?:/clock)?|games/[A-Za-z0-9_-]+(?:/me)?)$").test(p);
 }
 if(method!=="POST")return false;
 if(["/api/v1/auth/login","/api/v1/auth/enrollment-code","/api/v1/devices/register",BASE+"/commands",BASE+"/session/stage",BASE+"/exams",BASE+"/games"].includes(p))return true;
 return new RegExp("^"+BASE+"/(?:devices/M(?:0[1-9]|[1-3][0-9]|40)/heartbeat|exams/[A-Za-z0-9_-]+/(?:join|autosave|submit|review/M(?:0[1-9]|[1-3][0-9]|40))|games/[A-Za-z0-9_-]+/(?:join|answer|start|next-round|finish))$").test(p);
}
async function startM52({port=0,username="gv-thu-nghiem",password,seed=true,edgeCases=true,heartbeatTimeoutMs=3000,policyClock=Date.now}={}){
 if(typeof password!=="string"||password.length<12)throw Error("Cần mật khẩu thử riêng (ít nhất 12 ký tự).");
 const root=fs.mkdtempSync(path.join(os.tmpdir(),"tram-m52-"));fs.chmodSync(root,0o700);
 const tls=ensureInternalTlsMaterial({tlsDir:path.join(root,"tls"),roomId:ROOM});
 const hub=new LanHubServer({host:"127.0.0.1",port:0,adapter:new MockControlAdapter(),storageDir:path.join(root,"hub-data"),auditFilePath:path.join(root,"audit.jsonl"),tlsConfig:tls,realAuthEnabled:true,realOsFailsafeVerified:false,lanOptInConfirmed:false,datasetKind:"synthetic",heartbeatTimeoutMs,watchdogIntervalMs:250});
 const agents=[],notices=new Map();let timer=null,gateway=null,info=null,closed=false;
 hub.auth.upsertUser({username,password,role:"teacher",allowedRooms:[ROOM]});
 const keepAlive=new https.Agent({keepAlive:true,maxSockets:64,ca:tls.caCertPem,rejectUnauthorized:true});
 async function call(method,p,token,payload){
  if(!info)throw Error("Hub chưa khởi động");
  return new Promise((resolve,reject)=>{
   const u=new URL(p,info.url),raw=payload==null?null:Buffer.from(JSON.stringify(payload));
   if(u.origin!==new URL(info.url).origin)return reject(Error("Chặn đích ngoài Hub"));
   const h={"Accept":"application/json"};if(token)h.Authorization="Bearer "+token;if(raw){h["Content-Type"]="application/json";h["Content-Length"]=raw.length}
   const rq=https.request(u,{method,headers:h,agent:keepAlive,rejectUnauthorized:true,timeout:5000},rs=>{let parts=[],size=0;rs.on("data",c=>{size+=c.length;if(size>8*1024*1024)rq.destroy(Error("Phản hồi quá lớn"));else parts.push(c)});rs.on("end",()=>{try{resolve({status:rs.statusCode,data:JSON.parse(Buffer.concat(parts).toString("utf8"))})}catch{reject(Error("Phản hồi không phải JSON"))}});rs.on("error",reject)});
   rq.on("timeout",()=>rq.destroy(Error("Hub quá thời gian")));rq.on("error",reject);rq.end(raw||undefined);
  });
 }
 const success=r=>r.status>=200&&r.status<300;
 const must=(r,label)=>{if(!success(r))throw Error(label+" · HTTP "+r.status);return r.data};
 async function close(){if(closed)return;closed=true;if(timer)clearInterval(timer);agents.forEach(a=>a.stop());if(gateway){gateway.closeAllConnections?.();await new Promise(r=>gateway.close(()=>r()))}keepAlive.destroy();await hub.stop();fs.rmSync(root,{recursive:true,force:true})}
 try{
  info=await hub.start();
  if(seed){
   const teacher=must(await call("POST","/api/v1/auth/login",null,{username,password,room_id:ROOM}),"Đăng nhập seed");
   for(let n=1;n<=40;n++){
    const id="M"+String(n).padStart(2,"0");
    const issue=must(await call("POST","/api/v1/auth/enrollment-code",teacher.token,{room_id:ROOM,device_id:id,endpoint_host:"127.0.0.1"}),"Mã ghép "+id);
    const a=new StudentAgent({hubUrl:info.url,roomId:ROOM,deviceId:id,endpointHost:"127.0.0.1",vaultDir:path.join(root,"agents",id),caCertPem:tls.caCertPem,runtimeMode:"simulated_load_client",heartbeatIntervalMs:1000});
    await a.enroll(issue.enrollment_code);agents.push(a);
   }
   // Initial contact from all forty genuine isolated synthetic Agent instances.
   await Promise.all(agents.map(a=>a.sendHeartbeat()));
   if(edgeCases){
    // Distinct synthetic cases: two stopped heartbeats, one revoked, one real error heartbeat.
    for(const a of agents)if(!["M22","M27","M35","M36"].includes(a.deviceId))a.startLoops();
    for(const a of agents)if(["M22","M27"].includes(a.deviceId))a.setNetworkOffline(true);
    must(await call("POST","/api/v1/auth/revoke",teacher.token,{room_id:ROOM,device_id:"M35"}),"Thu hồi mẫu");
    const errAgent=agents.find(a=>a.deviceId==="M36");
    let seq=10;const errBeat=()=>call("POST",BASE+"/devices/M36/heartbeat",errAgent.token,{heartbeat_seq:seq++,status:"error",runtime_mode:"simulated_load_client"}).catch(()=>{});
    await errBeat();timer=setInterval(errBeat,800);timer.unref();
   }else agents.forEach(a=>a.startLoops());
  }
  const assets=new Map([["/m5-live/index.html",[renderShell(),"text/html; charset=utf-8"]],["/m5-live/live.js",[fs.readFileSync(path.join(__dirname,"../src/console/m5-live/live.js")),"text/javascript; charset=utf-8"]],["/m5-live/live.css",[fs.readFileSync(path.join(__dirname,"../src/console/m5-live/live.css")),"text/css; charset=utf-8"]]]);
  const practice=createPractice({hub,root,ROOM,BASE,call,send,body,validDevice});
  const classFlow=createClass({hub,root,ROOM,BASE,call,send,body});
  const report=createReport({hub,root,ROOM,BASE,call,send,body});
  const maintenance=createMaintenance({hub,ROOM,BASE,call,send,body,validDevice});
  const settings=createSettings({hub,root,ROOM,BASE,call,send,body,validDevice,report});
  const learning=createLearning({hub,root,ROOM,BASE,call,send,body,validDevice});
  const policy=createPolicy({hub,root,ROOM,BASE,call,send,body,validDevice,now:policyClock});
  let practiceQueue=Promise.resolve();
  gateway=http.createServer(async(req,res)=>{
   try{
    const addr=gateway.address();const allowedHosts=["127.0.0.1:"+addr.port,"localhost:"+addr.port];
    if(!allowedHosts.includes(req.headers.host)||!["127.0.0.1","::ffff:127.0.0.1","::1"].includes(req.socket.remoteAddress))return send(res,403,{error:"Chỉ loopback thử nghiệm."});
    if(req.headers.origin&&!allowedHosts.some(h=>req.headers.origin==="http://"+h))return send(res,403,{error:"Chặn nguồn ngoài trang thử."});
    const u=new URL(req.url,"http://"+req.headers.host);
    if(u.origin!=="http://"+req.headers.host)return send(res,403,{error:"Không chuyển tiếp URL ngoài."});
    const p=u.pathname,method=req.method;
    if(method==="GET"&&(p==="/"||assets.has(p))){const [v,t]=assets.get(p==="/"?"/m5-live/index.html":p);return send(res,200,v,t)}
    if(u.search)return send(res,403,{error:"Không nhận tham số truy vấn nghiệp vụ."});
    const auth=String(req.headers.authorization||""),token=auth.startsWith("Bearer ")?auth.slice(7):null;
    if(p.startsWith("/m53/")||p.startsWith("/m54/")||p.startsWith("/m55/")||p.startsWith("/m56/")||p.startsWith("/m57/")||p.startsWith("/m58/")||p.startsWith("/m63/")){
     const handler=p.startsWith("/m63/")?classFlow:p.startsWith("/m58/")?policy:p.startsWith("/m57/")?learning:p.startsWith("/m56/")?settings:p.startsWith("/m55/")?maintenance:p.startsWith("/m54/")?report:practice;const job=practiceQueue.then(()=>handler(req,res,p,method,token,auth));practiceQueue=job.catch(()=>{});await job;return;
    }
    // Student only: expose notices assigned to this authenticated synthetic device,
    // and let the learner explicitly acknowledge its exact command/version.
    if((method==="GET"&&p==="/m52/student-notices")||(method==="POST"&&p==="/m52/student-notices/ack")){
     const check=hub.auth.authenticateBearer(auth),pr=check.principal,room=hub.store.getRoom(ROOM);
     if(!check.ok)return send(res,check.status||401,{error:"Chưa xác thực máy thử."});
     if(pr.role!=="student"||pr.room_id!==ROOM||pr.runtime_mode!=="simulated_load_client"||!validDevice(pr.device_id))return send(res,403,{error:"Chỉ máy HS được ghép."});
     if(!room.session.active)return send(res,409,{error:"Tiết đã kết thúc."});
     const own=[...notices.values()].filter(n=>n.sessionId===room.session.session_id&&n.targets.includes(pr.device_id));
     const exact=n=>{const a=room.commandAcks.get(n.id)?.get(pr.device_id);return Boolean(a&&a.applied&&!a.stale_ignored&&a.state_version===n.versions[pr.device_id])};
     if(method==="GET")return send(res,200,{notices:own.slice(-10).map(n=>({command_id:n.id,message:n.message,state_version:n.versions[pr.device_id],acked:exact(n)}))});
     const b=await body(req),n=own.find(x=>x.id===b.command_id);
     if(!n)return send(res,404,{error:"Không có lời nhắc cho máy này."});
     const r=await call("POST",BASE+"/commands/"+n.id+"/ack",token,{state_version:n.versions[pr.device_id],applied:true,reported_state:{last_notice:n.message,lock_state:"unlocked",focus_mode:false,screen_share_state:"idle"}});
     return send(res,r.status,r.data);
    }
    const ackPath=/^\/m52\/notices\/([A-Za-z0-9_-]+)$/.exec(p);
    if(method==="GET"&&ackPath){
     const state=await call("GET",BASE+"/state",token);
     if(!success(state))return send(res,state.status,state.data);
     const n=notices.get(ackPath[1]);if(!n||n.sessionId!==state.data.session.session_id)return send(res,404,{error:"Biên nhận nhắc không thuộc phiên này."});
     const map=hub.store.getRoom(ROOM).commandAcks.get(n.id),devs=state.data.devices;
     const entries=n.targets.map(id=>{const a=map?.get(id);const d=devs.find(x=>x.device_id===id);return {device_id:id,acked:Boolean(a&&a.applied&&!a.stale_ignored&&a.state_version===n.versions[id]),state_version:n.versions[id],status:d?.revoked?"revoked":d?.status||"offline",acked_at:a&&a.applied&&!a.stale_ignored&&a.state_version===n.versions[id]?a.acked_at:null}});
     return send(res,200,{command_id:n.id,session_id:n.sessionId,entries});
    }
    if(!routeAllowed(method,p)||u.search)return send(res,403,{error:"Tác vụ không nằm trong danh sách an toàn M5.2."});
    let b=method==="POST"?await body(req):null;
    if(b){
     if(p==="/api/v1/auth/login"){b={room_id:ROOM,username:b.username,password:b.password};}
     if(p==="/api/v1/auth/enrollment-code"){if(!validDevice(b.device_id))return send(res,400,{error:"Chỉ máy giả M01–M40."});b={room_id:ROOM,device_id:b.device_id,endpoint_host:"127.0.0.1"}}
     if(p==="/api/v1/devices/register"){if(!validDevice(b.device_id))return send(res,400,{error:"Chỉ máy giả M01–M40."});b={room_id:ROOM,device_id:b.device_id,enrollment_code:b.enrollment_code,endpoint_host:"127.0.0.1",runtime_mode:"simulated_load_client"}}
     if(p.includes("/heartbeat")){if(!Number.isInteger(b.heartbeat_seq)||b.heartbeat_seq<1)return send(res,400,{error:"Heartbeat không hợp lệ."});b={heartbeat_seq:b.heartbeat_seq,status:"online",runtime_mode:"simulated_load_client",reported_state:{lock_state:"unlocked",focus_mode:false,screen_share_state:"idle"}}}
     if(p.includes("/review/"))b={review_status:b.review_status==="needs_followup"?"needs_followup":"approved",manual_adjustment:0,teacher_note:"M5.2 duyệt bài mẫu"};
     if([BASE+"/commands",BASE+"/exams",BASE+"/games"].includes(p)){
      const state=await call("GET",BASE+"/state",token);if(!success(state))return send(res,state.status,state.data);
      const ids=b.target_scope?.device_ids;if(!Array.isArray(ids)||!ids.length||ids.length>40||new Set(ids).size!==ids.length||ids.some(id=>!validDevice(id)))return send(res,400,{error:"Phải chọn máy giả cụ thể."});
      const eligible=state.data.devices.filter(d=>ids.includes(d.device_id)&&d.registered&&d.simulated&&d.status==="online"&&!d.revoked).map(d=>d.device_id);
      if(eligible.length!==ids.length)return send(res,409,{error:"Phạm vi thay đổi; làm mới bản đồ trước."});
      const target_scope={mode:"single",device_ids:eligible};
      if(p===BASE+"/commands"){
       if(b.action!=="notice"||typeof b.params?.message!=="string"||!b.params.message.trim()||b.params.message.length>160)return send(res,403,{error:"Chỉ gửi lời nhắc văn bản ngắn, không tác vụ OS."});
       b={action:"notice",target_scope,params:{message:b.params.message.trim()}};
       const r=await call(method,p,token,b);
       if(success(r)&&r.data.ok&&r.data.simulated===true&&!r.data.real_os_control){
        notices.set(r.data.command_id,{id:r.data.command_id,sessionId:state.data.session.session_id,targets:r.data.targets,versions:r.data.state_versions,message:b.params.message});if(notices.size>100)notices.delete(notices.keys().next().value);
       }
       return send(res,r.status,r.data);
      }
      // No supplied external bank, file path, or user data.
      if(p===BASE+"/exams")b={target_scope,title:"Kiểm tra thử · 3 câu",source_ref:"synthetic:demo-v1",question_ids:["SYN-L3-001","SYN-L3-002","SYN-L3-003"],question_count:3,duration_sec:300,grace_sec:30,shuffle_questions:false,shuffle_options:false,exam_code:b.exam_code};
      else b={target_scope,title:"Tiếp sức đồng đội · 3 vòng thử",mode:"team_coop",source_ref:"synthetic:demo-v1",question_ids:["SYN-L3-001","SYN-L3-002","SYN-L3-003"],round_count:3,round_duration_sec:45};
     }
    }
    const r=await call(method,p,token,b);return send(res,r.status,r.data);
   }catch(e){if(!res.headersSent)send(res,e.status||503,{error:e.status?e.message:"Hub không đáp ứng; không ghi nhận thành công."});else res.end()}
  });
  await new Promise((resolve,reject)=>{gateway.once("error",reject);gateway.listen(port,"127.0.0.1",resolve)});
  return {url:"http://127.0.0.1:"+gateway.address().port,hub,info,agents,root,call,close,ROOM,BASE};
 }catch(e){await close().catch(()=>{});throw e}
}
if(require.main===module){
 startM52({port:Number(process.env.M52_PORT||4173),username:process.env.M52_USER||"gv-thu-nghiem",password:process.env.M52_PASSWORD,edgeCases:process.env.M52_ALL_ONLINE!=="1"}).then(x=>{
  console.log("M5.2 mẫu: "+x.url+" · API Hub bên trong HTTPS TLS · 40 máy giả · không dùng router/OS thật.");
  const stop=()=>x.close().finally(()=>process.exit(0));process.once("SIGINT",stop);process.once("SIGTERM",stop);
 }).catch(e=>{console.error(e.message);process.exitCode=1});
}
module.exports={startM52,routeAllowed};
