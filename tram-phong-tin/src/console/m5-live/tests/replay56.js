(()=>{"use strict";
 const f=window.M56_FIXTURE;if(!f?.fixture_only)throw Error("Fixture missing");
 const rows=f.records,K="/m56/",base="/api/v1/rooms/ROOM-DEMO-01",get=(p,m,r)=>rows.filter(x=>x.path===p&&x.method===m&&x.role===r&&x.status>=200&&x.status<300),one=(p,m,r)=>get(p,m,r)[0];
 const initial=one(K+"settings","GET","teacher"),previews=get(K+"archive-preview","POST","teacher"),packets=get(K+"archive","POST","teacher").filter(r=>r.status===201),restores=get(K+"restore-preview","POST","teacher"),accepted=get(K+"restore","POST","teacher").filter(r=>r.status===201);
 let phase=0,created=false,restored=false,role=null;
 const reply=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}})),exact=x=>x?reply(structuredClone(x.data),x.status):reply({error:"No recorded fixture"},503);
 window.fetch=(uri,opts={})=>{const p=String(uri),m=opts.method||"GET",b=opts.body?JSON.parse(opts.body):{};
  if(p==="/api/v1/health")return exact(one(p,m,"anonymous"));
  if(p==="/api/v1/auth/login"){role="teacher";return reply({...one(p,m,"anonymous").data,token:"fixture-teacher"})}
  if(role!=="teacher"||opts.headers?.Authorization!=="Bearer fixture-teacher")return reply({error:"Fixture role mismatch"},403);
  if(p===K+"settings")return exact(initial);
  if(p===K+"archive-preview"){
   phase=b.exam_id===null?0:1;created=false;restored=false;
   const r=previews.find(x=>x.data.payload.exam_id===b.exam_id);return exact(r);
  }
  if(p===K+"archive"){
   const pv=previews.find(x=>x.data.payload.exam_id===b.exam_id);if(!pv||b.confirm!==true||b.preview_sha256!==pv.data.preview_sha256)return reply({error:"Not recorded"},409);
   created=true;return exact(packets[phase]);
  }
  if(p===K+"restore-preview"){
   if(!created||b.packet.checksum_sha256!==packets[phase].data.packet.checksum_sha256)return reply({error:"Not recorded"},409);
   return exact(restores.find(x=>x.data.seq===phase+1&&(!phase?x.data.before===null:x.data.before!==null)));
  }
  if(p===K+"restore"){
   const r=restores.find(x=>x.data.seq===phase+1&&(!phase?x.data.before===null:x.data.before!==null));
   if(!created||restored||!r||b.confirm!==true||b.preview_sha256!==r.data.preview_sha256)return reply({error:"Not recorded"},409);
   restored=true;return exact(accepted[phase]);
  }
  return exact(one(p,m,role));
 };
})();
