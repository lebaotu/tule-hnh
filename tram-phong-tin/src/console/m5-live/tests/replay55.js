(()=>{"use strict";
 const f=window.M55_FIXTURE;if(!f?.fixture_only)throw Error("Fixture missing");
 const rows=f.records,base="/api/v1/rooms/ROOM-DEMO-01",M="/m55/maintenance",get=(p,m,r)=>rows.filter(x=>x.path===p&&x.method===m&&x.role===r&&x.status>=200&&x.status<300),one=(p,m,r)=>get(p,m,r)[0];
 const states=get(M,"GET","teacher"),views=[states.find(r=>r.data.incidents.length===0),states.find(r=>r.data.counts.waiting===1&&r.data.incidents.length===1),states.find(r=>r.data.counts.working===1),states.find(r=>r.data.counts.closed===1&&r.data.counts.open===0)];
 const create=get(M+"/create","POST","teacher").find(r=>r.status===201&&r.data.incident.device_id==="M04");
 const adv=get(M+"/advance","POST","teacher"),pre=get(M+"/export-preview","GET","teacher").find(r=>r.data.count===1&&r.data.open===0),out=one(M+"/export","POST","teacher");
 let step=0,role=null;const reply=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}})),exact=x=>x?reply(structuredClone(x.data),x.status):reply({error:"No recorded fixture"},503);
 window.fetch=(uri,opts={})=>{const p=String(uri),m=opts.method||"GET",b=opts.body?JSON.parse(opts.body):{};
  if(p==="/api/v1/health")return exact(one(p,m,"anonymous"));
  if(p==="/api/v1/auth/login"){role="teacher";return reply({...one(p,m,"anonymous").data,token:"fixture-teacher"})}
  if(role!=="teacher"||opts.headers?.Authorization!=="Bearer fixture-teacher")return reply({error:"Fixture role mismatch"},403);
  if(p===M)return exact(views[step]);
  if(p===M+"/create"){if(step!==0||b.confirm!==true||b.device_id!=="M04"||b.preset_id!=="mouse")return reply({error:"Not recorded"},409);step=1;return exact(create)}
  if(p===M+"/advance"){if(b.confirm!==true||b.revision!==views[step].data.incidents[0].revision)return reply({error:"Stale"},409);if(step===1&&b.status==="dang"){step=2;return exact(adv.find(x=>x.data.incident.status==="dang"))}if(step===2&&b.status==="xong"){step=3;return exact(adv.find(x=>x.data.incident.status==="xong"))}return reply({error:"Wrong state"},409)}
  if(p===M+"/export-preview"&&step===3)return exact(pre);
  if(p===M+"/export"&&step===3&&b.confirm&&b.preview_sha256===pre.data.preview_sha256)return exact(out);
  return exact(one(p,m,role));
 };
})();
