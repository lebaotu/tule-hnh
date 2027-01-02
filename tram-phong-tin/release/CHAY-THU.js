"use strict";
// Portable synthetic bench only. No installation, config, real LAN, OS adapter or external connection.
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const root=__dirname,manifestName="SHA256SUMS.json";
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
function checkedManifest(){
 const p=path.join(root,manifestName);if(!fs.lstatSync(p).isFile()||fs.lstatSync(p).isSymbolicLink())throw Error("Manifest không hợp lệ.");
 const m=JSON.parse(fs.readFileSync(p,"utf8"));
 if(m.format!=="tram-phong-tin-bench-v1"||m.dataset_kind!=="synthetic"||!Array.isArray(m.files)||!m.files.length||m.files.length>150)throw Error("Manifest không đúng bản thử.");
 const found=new Set();
 function walk(rel=""){
  for(const entry of fs.readdirSync(path.join(root,rel),{withFileTypes:true})){
   const next=rel?rel+"/"+entry.name:entry.name;
   if(entry.isSymbolicLink())throw Error("Không nhận liên kết: "+next);
   if(entry.isDirectory())walk(next);
   else if(entry.isFile()){if(next!==manifestName)found.add(next)}
   else throw Error("Không nhận loại tệp: "+next)
  }
 }
 walk();
 const expected=new Set();
 for(const f of m.files){
  if(typeof f.path!=="string"||!f.path.split("/").every(part=>/^[A-Za-z0-9_.-]+$/.test(part)&&part!=="."&&part!=="..")||expected.has(f.path)||!Number.isSafeInteger(f.size)||f.size<0||!/^([0-9a-f]{64})$/.test(f.sha256))throw Error("Danh mục không hợp lệ.");
  const absolute=path.join(root,...f.path.split("/"));
  if(!found.has(f.path)||!fs.lstatSync(absolute).isFile()||fs.lstatSync(absolute).isSymbolicLink())throw Error("Thiếu tệp: "+f.path);
  const bytes=fs.readFileSync(absolute);if(bytes.length!==f.size||sha(bytes)!==f.sha256)throw Error("Sai toàn vẹn: "+f.path);
  expected.add(f.path)
 }
 if(expected.size!==found.size)throw Error("Có tệp ngoài danh mục. Giải nén lại vào thư mục mới.");
 return{files:m.files.length,source:m.source_commit}
}
async function main(){
 const arg=process.argv.slice(2);
 if(arg.length>1||arg.length===1&&!["--check","--self-test"].includes(arg[0]))throw Error("Chỉ dùng: node CHAY-THU.js [--check | --self-test]. Không có tùy chọn LAN.");
 if(Number(process.versions.node.split(".")[0])<20)throw Error("Cần Node.js 20/22+ đã cài sẵn; gói không tự cài.");
 const manifest=checkedManifest();console.log("Đã kiểm "+manifest.files+" tệp theo SHA-256. Nguồn "+manifest.source.slice(0,12)+".");
 if(arg[0]==="--check")return;
 const {startM52}=require("./runtime/tram-phong-tin/scripts/m5-loopback"),{startWebAdmin}=require("./runtime/tram-phong-tin/scripts/m7-web");
 const lanPassword=crypto.randomBytes(18).toString("base64url"),webPassword=crypto.randomBytes(18).toString("base64url");
 if(lanPassword===webPassword)throw Error("Không tạo được hai mật khẩu riêng.");
 let lan,web,stopping=false;
 async function close(){if(stopping)return;stopping=true;try{if(web)await web.close()}finally{if(lan)await lan.close()}}
 const stop=()=>close().then(()=>{console.log("Đã dừng hai bản thử, dọn dữ liệu tạm.");process.exit(0)}).catch(()=>{console.error("Chưa xác nhận dọn xong dữ liệu tạm.");process.exit(1)});
 try{
  lan=await startM52({password:lanPassword,port:0,edgeCases:false});
  web=await startWebAdmin({root:path.join(lan.root,"web-admin"),bridgeRoot:lan.root,users:[{username:"gv-web-mau",password:webPassword,role:"teacher",teacher_id:"gv-a"}],port:0});
  for(const u of [lan.url,lan.info.url,web.url])if(new URL(u).hostname!=="127.0.0.1")throw Error("Máy chủ không phải loopback.");
  if(arg[0]==="--self-test"){
   const assert=require("node:assert/strict");let checks=0;
   const eq=(a,b)=>{checks++;assert.deepEqual(a,b)};
   async function req(url,p,t=null,b=null){const h={Accept:"application/json"};if(t)h.Authorization="Bearer "+t;if(b!==null)h["Content-Type"]="application/json";const r=await fetch(url+p,{method:b===null?"GET":"POST",headers:h,body:b===null?undefined:JSON.stringify(b)});return{status:r.status,data:await r.json()}}
   const L=(p,t,b)=>req(lan.url,p,t,b),W=(p,t,b)=>req(web.url,p,t,b);
   const LH=await L("/api/v1/health");eq(LH.status,200);const WH=await W("/web/health");eq(WH.status,200);eq(WH.data.network_control,false);eq(WH.data.google_connected,false);
   const lr=await L("/api/v1/auth/login",null,{username:"gv-thu-nghiem",password:lanPassword}),wr=await W("/web/login",null,{username:"gv-web-mau",password:webPassword});eq(lr.status,200);eq(wr.status,200);
   const T=lr.data.token,V=wr.data.token,S=lan.agents[0].token;
   eq((await L(lan.BASE+"/state",V)).status,401);eq((await W("/web/state",T)).status,401);eq((await W("/web/state",S)).status,401);
   const live=await L(lan.BASE+"/state",T);eq(live.status,200);eq(live.data.dataset_kind,"synthetic");eq(live.data.devices.length,40);eq(live.data.adapter.simulated,true);eq(live.data.real_os_failsafe_verified,false);eq(live.data.devices.every(d=>d.simulated),true);
   // All six safe teacher custom modules respond with the extracted dependency set.
   for(const [p,b] of [["/m53/practice",null],["/m54/report",{exam_id:null}],["/m55/maintenance",null],["/m56/settings",null],["/m57/learning",null],["/m58/policy",null]]){const r=await L(p,T,b);eq(r.status,200)}
   const absent=await L("/m55/maintenance/export-preview",T);eq(absent.status,409);
   // Verified one-way room summary transfer to independent Web.
   const view=(await L("/m54/report",T,{exam_id:null})).data;
   const packet=(await L("/m54/export",T,{exam_id:null,preview_sha256:view.preview_sha256,confirm:true}));eq(packet.status,201);
   const accepted=await L("/m54/web-preview",T,{packet:packet.data.packet,confirm:true});eq(accepted.status,201);
   const ws=await W("/web/state",V);eq(ws.status,200);eq(ws.data.source.status,"ready");eq(ws.data.source.packet.payload.connectivity.total,40);
   const act={action:"aggregate_import",seq:ws.data.source.packet.seq,checksum_sha256:ws.data.source.packet.checksum_sha256},pv=await W("/web/preview",V,act);eq(pv.status,200);
   const saved=await W("/web/confirm",V,{action:act,revision:pv.data.revision,preview_sha256:pv.data.preview_sha256,confirm:true});eq(saved.status,201);eq((await W("/web/state",V)).data.aggregate.payload.connectivity.total,40);
   // Refuse Web/LAN arbitrary network controls; no real adapter present.
   eq((await W(lan.BASE+"/state",V)).status,404);
   eq((await L(lan.BASE+"/commands",T,{target_scope:{device_ids:["M01"]},action:"lock",params:{}})).status,403);
   eq((await L(lan.BASE+"/commands",T,{target_scope:{device_ids:["M01"]},action:"notice",params:{message:"Mẫu kiểm tra cục bộ"}})).status,200);
   await close();eq(fs.existsSync(lan.root),false);
   console.log(JSON.stringify({status:"PASS",checks,devices:40,source:manifest.source,mode:"synthetic_loopback_only",cleanup:true}));return;
  }
  console.log("\nTRẠM PHÒNG TIN — BẢN THỬ GIẢ LẬP (chỉ máy này)\n");
  console.log("LAN mẫu : "+lan.url+"\n  Tên: gv-thu-nghiem\n  Mật khẩu thử: "+lanPassword);
  console.log("Web mẫu : "+web.url+"\n  Tên: gv-web-mau\n  Mật khẩu thử: "+webPassword);
  console.log("\nMở hai địa chỉ trong trình duyệt trên chính máy đang chạy. Không nhập dữ liệu/tài khoản trường. Ctrl+C để dừng.");
  process.once("SIGINT",stop);process.once("SIGTERM",stop);
 }catch(e){await close().catch(()=>{});throw e}
}
main().catch(e=>{console.error("Chưa chạy được bản thử:",e.message);process.exitCode=1});
