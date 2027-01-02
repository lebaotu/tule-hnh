(()=>{"use strict";
 const f=window.M54_FIXTURE;if(!f?.fixture_only)throw Error("Fixture missing");
 const rows=f.records,base="/api/v1/rooms/ROOM-DEMO-01",B="/m54/",get=(p,m,r)=>rows.filter(x=>x.path===p&&x.method===m&&x.role===r&&x.status>=200&&x.status<300),one=(p,m,r)=>get(p,m,r)[0];
 const reports=get(B+"report","POST","teacher"),room=reports.find(r=>r.data.local.exam_id===null),exam=reports.find(r=>r.data.local.assessment?.combined_approved===1),p1=get(B+"export","POST","teacher").find(r=>r.data.packet.seq===1),p2=get(B+"export","POST","teacher").find(r=>r.data.packet.seq===2),web2=get(B+"web-preview","POST","teacher").find(r=>r.data.accepted_packet?.seq===2);
 let accepted=false,role=null;
 const reply=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}})),exact=x=>x?reply(structuredClone(x.data),x.status):reply({error:"No recorded fixture"},503);
 window.fetch=(uri,opts={})=>{const p=String(uri),m=opts.method||"GET",b=opts.body?JSON.parse(opts.body):{};
  if(p==="/api/v1/health")return exact(one(p,m,"anonymous"));
  if(p==="/api/v1/auth/login"){role="teacher";return reply({...one(p,m,"anonymous").data,token:"fixture-teacher"})}
  if(role!=="teacher"||opts.headers?.Authorization!=="Bearer fixture-teacher")return reply({error:"Fixture role mismatch"},403);
  if(p===B+"report")return exact(b.exam_id===null?room:exam);
  if(p===B+"export"){if(!b.confirm)return reply({error:"Confirm"},400);if(b.preview_sha256===(b.exam_id===null?room:exam).data.preview_sha256)return exact(b.exam_id===null?p1:p2);return reply({error:"Stale"},409)}
  if(p===B+"web-preview"&&m==="GET")return accepted?reply({accepted_packet:web2.data.accepted_packet,mode:"local_mock_no_google"}):reply({accepted_packet:null,mode:"local_mock_no_google"});
  if(p===B+"web-preview"&&m==="POST"){if(!b.confirm||b.packet.checksum_sha256!==web2.data.accepted_packet.checksum_sha256)return reply({error:"Wrong fixture"},400);accepted=true;return exact(web2)}
  return exact(one(p,m,role));
 };
})();
