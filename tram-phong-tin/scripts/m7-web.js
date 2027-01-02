"use strict";
// Distinct loopback Web mock with independent credentials and server. Only reads
// the exact local aggregate packet accepted by M54; never calls Hub/OS/Google.
const fs=require("node:fs"),path=require("node:path"),http=require("node:http"),crypto=require("node:crypto");
const {createModel}=require("../src/web-admin/model"),{renderShell,font}=require("../src/web-admin/build");
const exact=(x,ks)=>x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).sort().join("|")===ks.slice().sort().join("|");
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'self'; img-src 'self' data:; font-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'"};
const send=(res,status,data,type="application/json; charset=utf-8")=>{const raw=Buffer.from(type.startsWith("application/json")?JSON.stringify(data):data);res.writeHead(status,{...headers,"Content-Type":type,"Content-Length":raw.length});res.end(raw)};
async function body(req){
 if(!String(req.headers["content-type"]||"").startsWith("application/json"))throw Object.assign(Error("Chỉ nhận JSON."),{status:415});
 let length=0,chunks=[];for await(const c of req){length+=c.length;if(length>32768)throw Object.assign(Error("Dữ liệu vượt giới hạn."),{status:413});chunks.push(c)}
 try{const b=JSON.parse(Buffer.concat(chunks).toString("utf8"));if(!b||typeof b!=="object"||Array.isArray(b))throw Error();return b}catch{throw Object.assign(Error("JSON không hợp lệ."),{status:400})}
}
async function startWebAdmin({root,bridgeRoot=null,users,port=0,now=Date.now}){
 if(!Array.isArray(users)||!users.length||users.length>3)throw Error("Cần tài khoản Web thử riêng.");
 fs.mkdirSync(root,{recursive:true,mode:0o700});
 const model=createModel({root,bridgeFile:bridgeRoot?path.join(bridgeRoot,"report-bridge.json"):null});
 const accounts=new Map();for(const u of users){
  if(typeof u.username!=="string"||!/^[a-z0-9-]{3,32}$/.test(u.username)||typeof u.password!=="string"||u.password.length<12||u.password.length>128||accounts.has(u.username)||!(u.role==="admin"||u.role==="teacher"&&["gv-a","gv-b"].includes(u.teacher_id)))throw Error("Tài khoản Web thử không hợp lệ.");
  const salt=crypto.randomBytes(16),digest=crypto.scryptSync(u.password,salt,64);accounts.set(u.username,{salt,digest,actor:{role:u.role,teacher_id:u.teacher_id||null}});
 }
 const sessions=new Map(),loginFailures=[];const assetRoot=path.join(__dirname,"../src/web-admin");
 const assets=new Map([["/",[renderShell(),"text/html; charset=utf-8"]],["/web-admin.css",[fs.readFileSync(path.join(assetRoot,"style.css")),"text/css; charset=utf-8"]],["/web-admin.js",[fs.readFileSync(path.join(assetRoot,"app.js")),"text/javascript; charset=utf-8"]],["/web-font.css",[font,"text/css; charset=utf-8"]]]);
 function readActor(req){const token=String(req.headers.authorization||"").match(/^Bearer ([a-f0-9]{64})$/)?.[1],s=sessions.get(token);if(!s||s.expiry<=now()){if(s)sessions.delete(token);return null}return{token,actor:s.actor}}
 const server=http.createServer(async(req,res)=>{
  try{
   const address=server.address(),allowed=["127.0.0.1:"+address.port,"localhost:"+address.port];
   if(!allowed.includes(req.headers.host)||!["127.0.0.1","::ffff:127.0.0.1","::1"].includes(req.socket.remoteAddress)||req.headers.origin&&!allowed.some(h=>req.headers.origin==="http://"+h))return send(res,403,{error:"Chỉ Web loopback thử nghiệm."});
   const url=new URL(req.url,"http://"+req.headers.host),p=url.pathname,m=req.method;
   if(url.origin!=="http://"+req.headers.host||url.search)return send(res,403,{error:"Không nhận URL hoặc truy vấn ngoài."});
   if(m==="GET"&&assets.has(p)){const [v,t]=assets.get(p);return send(res,200,v,t)}
   if(p==="/web/health"&&m==="GET")return send(res,200,{mode:"independent_local_web_mock",dataset_kind:"synthetic",network_control:false,google_connected:false});
   if(p==="/web/login"&&m==="POST"){
    const b=await body(req);if(!exact(b,["username","password"])||typeof b.username!=="string"||b.username.length>32||typeof b.password!=="string"||b.password.length>128)return send(res,400,{error:"Thông tin đăng nhập mẫu không hợp lệ."});
    while(loginFailures.length&&loginFailures[0]<now()-60000)loginFailures.shift();
    if(loginFailures.length>=10)return send(res,429,{error:"Thử lại sau một phút."});
    const account=accounts.get(b.username),salt=account?.salt||Buffer.alloc(16),digest=crypto.scryptSync(b.password,salt,64);
    if(!account||!crypto.timingSafeEqual(digest,account.digest)){loginFailures.push(now());return send(res,401,{error:"Sai tài khoản Web mẫu."})}
    for(const [k,s] of sessions)if(s.expiry<=now())sessions.delete(k);
    if(sessions.size>=32)return send(res,429,{error:"Quá nhiều phiên Web thử."});
    const token=crypto.randomBytes(32).toString("hex");sessions.set(token,{actor:account.actor,expiry:now()+30*60000});return send(res,200,{token,actor:account.actor});
   }
   if(!["/web/state","/web/bank","/web/preview","/web/confirm","/web/logout"].includes(p))return send(res,404,{error:"Web không có đường điều khiển Hub."});
   let auth=readActor(req);if(!auth)return send(res,401,{error:"Phiên Web thử hết hạn hoặc chưa đăng nhập."});
   if(p==="/web/state"&&m==="GET")return send(res,200,model.view(auth.actor));
   if(p==="/web/logout"&&m==="POST"){sessions.delete(auth.token);return send(res,200,{ok:true})}
   if(m!=="POST")return send(res,405,{error:"Tác vụ không hỗ trợ."});
   const b=await body(req);auth=readActor(req);if(!auth)return send(res,401,{error:"Phiên Web thử hết hạn."});
   if(p==="/web/bank"){if(!exact(b,["grade","topic"]))return send(res,400,{error:"Chỉ nhận bộ lọc mẫu."});return send(res,200,model.bank(auth.actor,b))}
   if(p==="/web/preview")return send(res,200,model.preview(auth.actor,b));
   if(p==="/web/confirm"){const c=model.confirm(auth.actor,b);return send(res,c.deduplicated?200:201,c)}
   return send(res,405,{error:"Tác vụ không hỗ trợ."});
  }catch(e){if(!res.headersSent)send(res,e.status||500,{error:e.status?e.message:"Kho Web thử chưa đáp ứng; không ghi thành công."});else res.end()}
 });
 await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(port,"127.0.0.1",resolve)});
 let closed=false;return{url:"http://127.0.0.1:"+server.address().port,close:async()=>{if(closed)return;closed=true;sessions.clear();server.closeAllConnections?.();await new Promise(r=>server.close(r))}};
}
module.exports={startWebAdmin};
if(require.main===module){
 const os=require("node:os"),root=fs.mkdtempSync(path.join(os.tmpdir(),"tram-m7-web-"));fs.chmodSync(root,0o700);
 const pw=process.env.M7_PASSWORD;
 startWebAdmin({root,users:[{username:"gv-web-mau",password:pw,role:"teacher",teacher_id:"gv-a"}],port:Number(process.env.M7_PORT||4175)}).then(w=>{console.log("Web mẫu độc lập: "+w.url+" · không Google, không Hub.");const stop=()=>w.close().finally(()=>{fs.rmSync(root,{recursive:true,force:true});process.exit(0)});process.once("SIGINT",stop);process.once("SIGTERM",stop)}).catch(e=>{fs.rmSync(root,{recursive:true,force:true});console.error(e.message);process.exitCode=1});
}
