"use strict";
// Optional integrated bench: two isolated local HTTP surfaces, different account
// secrets. One-way file handoff from verified M54 accepted summary.
const path=require("node:path"),{startM52}=require("./m5-loopback"),{startWebAdmin}=require("./m7-web");
(async()=>{
 const lanPassword=process.env.M52_PASSWORD,webPassword=process.env.M7_PASSWORD;
 if(!lanPassword||!webPassword||lanPassword===webPassword)throw Error("Cần hai mật khẩu thử riêng M52_PASSWORD/M7_PASSWORD, khác nhau.");
 const lan=await startM52({password:lanPassword,port:Number(process.env.M52_PORT||4173),edgeCases:false});
 let web;
 try{web=await startWebAdmin({root:path.join(lan.root,"web-admin"),bridgeRoot:lan.root,users:[{username:"gv-web-mau",password:webPassword,role:"teacher",teacher_id:"gv-a"}],port:Number(process.env.M7_PORT||4175)})}catch(e){await lan.close();throw e}
 console.log("LAN bench: "+lan.url+" · Web mock: "+web.url+" · tài khoản độc lập, dữ liệu giả.");
 let stopping=false;const stop=async()=>{if(stopping)return;stopping=true;await web.close();await lan.close();process.exit(0)};process.once("SIGINT",stop);process.once("SIGTERM",stop);
})().catch(e=>{console.error(e.message);process.exitCode=1});
