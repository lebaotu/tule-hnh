(()=>{"use strict";
 const f=window.M58_FIXTURE;if(!f?.fixture_only)throw Error("Fixture missing");
 const rows=f.records,W="/m58/",base="/api/v1/rooms/ROOM-DEMO-01",get=(p,m,r)=>rows.filter(x=>x.path===p&&x.method===m&&x.role===r&&x.status>=200&&x.status<300),one=(p,m,r)=>get(p,m,r)[0];
 const tv=get(W+"policy","GET","teacher"),sv=get(W+"policy","GET","M01"),init=tv.find(x=>x.data.model.reason==="no_model"),active=tv.find(x=>x.data.model.profile==="allowlist_only"),expired=tv.find(x=>x.data.model.reason==="expired"),sa=sv.find(x=>x.data.model.profile==="allowlist_only"),se=sv.find(x=>x.data.model.reason==="expired"),pv=one(W+"preview","POST","teacher"),saved=get(W+"confirm","POST","teacher").find(x=>x.status===201);
 let role=null,phase=0,evalStudent=false;
 const reply=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}})),exact=x=>x?reply(structuredClone(x.data),x.status):reply({error:"No recorded fixture"},503);
 window.fetch=(uri,opts={})=>{const p=String(uri),m=opts.method||"GET",b=opts.body?JSON.parse(opts.body):{};
  if(p==="/api/v1/health")return exact(one(p,m,"anonymous"));
  if(p==="/api/v1/auth/login"){role="teacher";return reply({...one(p,m,"anonymous").data,token:"fixture-teacher"})}
  if(p==="/api/v1/devices/register"){role="M01";return reply({...one(p,m,"anonymous").data,token:"fixture-student"})}
  if(!role||opts.headers?.Authorization!=="Bearer fixture-"+(role==="teacher"?"teacher":"student"))return reply({error:"Fixture role mismatch"},403);
  if(p===W+"policy"){
   if(role==="teacher")return exact(phase===0?init:phase===1?active:expired);
   if(evalStudent&&phase===1)phase=2;
   return exact(phase===0?sv[0]:phase===1?sa:se)
  }
  if(p===W+"preview"&&role==="teacher"&&b.profile==="allowlist_only"&&b.duration_min===5&&b.device_ids.slice().sort().join(",")==="M01,M02")return exact(pv);
  if(p===W+"confirm"&&role==="teacher"&&b.confirm&&b.preview_sha256===pv.data.preview_sha256){phase=1;return exact(saved)}
  if(p===W+"evaluate"){
   const profile=phase===1?"allowlist_only":"lan_only";
   const found=get(W+"evaluate","POST",role).find(x=>x.data.profile===profile&&x.data.case_id===b.case_id);
   if(role==="M01"&&phase===1)evalStudent=true;
   return exact(found)
  }
  return exact(one(p,m,role));
 };
})();
