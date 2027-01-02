(()=>{"use strict";
 const f=window.M63_FIXTURE;if(!f?.fixture_only)throw Error("Fixture missing");
 const rows=f.records,base="/api/v1/rooms/ROOM-DEMO-01",get=(p,m,r)=>rows.filter(x=>x.path===p&&x.method===m&&x.role===r&&x.status>=200&&x.status<300),one=(p,m,r)=>get(p,m,r)[0];
 const classes=get("/m63/class","POST","teacher"),open=classes.find(r=>r.data.counts.both_received===20&&r.data.session_active),ready=classes.find(r=>r.data.counts.approved===16&&!r.data.session_active),invalid=classes.find(r=>r.data.counts.invalid===1);
 const validExport=one("/m63/export","POST","teacher"),reports=get("/m54/report","POST","teacher"),room=reports.find(r=>r.data.local.exam_id===null),exam=reports.find(r=>r.data.local.exam_id===ready.data.exam_id);
 let role=null,version=0;
 const respond=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}})),exact=x=>x?respond(structuredClone(x.data),x.status):respond({error:"No recorded response"},503);
 window.fetch=(uri,opts={})=>{const p=String(uri),m=opts.method||"GET",b=opts.body?JSON.parse(opts.body):{};
  if(p==="/api/v1/health")return exact(one(p,m,"anonymous"));
  if(p==="/api/v1/auth/login"){role="teacher";return respond({...one(p,m,"anonymous").data,token:"fixture-teacher"})}
  if(role!=="teacher"||opts.headers?.Authorization!=="Bearer fixture-teacher")return respond({error:"Fixture role mismatch"},403);
  if(p===base+"/state")return exact(one(p,m,role));
  if(p===base+"/exams")return exact(get(p,m,role).at(-1));
  if(p==="/m54/report")return exact(b.exam_id===null?room:exam);
  if(p==="/m63/class"){if(b.exam_id!==ready.data.exam_id)return respond({error:"Wrong scope"},409);return exact([open,ready,invalid][Math.min(version++,2)])}
  if(p==="/m63/export"){if(b.exam_id!==ready.data.exam_id||b.confirm!==true||b.preview_sha256!==ready.data.preview_sha256)return respond({error:"Wrong preview"},409);return exact(validExport)}
  return exact(one(p,m,role));
 };
})();
