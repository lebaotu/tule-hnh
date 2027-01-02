(()=>{"use strict";
 const f=window.M57_FIXTURE;if(!f?.fixture_only)throw Error("Fixture missing");
 const rows=f.records,L="/m57/",base="/api/v1/rooms/ROOM-DEMO-01",get=(p,m,r)=>rows.filter(x=>x.path===p&&x.method===m&&x.role===r&&x.status>=200&&x.status<300),one=(p,m,r)=>get(p,m,r)[0];
 const init=one(L+"learning","GET","teacher"),student=one(L+"learning","GET","M01"),pv=one(L+"publish-preview","POST","teacher"),pub=get(L+"publish","POST","teacher").find(r=>r.status===201),id=pub.data.presentation.package_id;
 const read=one(L+"card/"+id+"/read","GET","M01"),ack=one(L+"card/"+id+"/ack","POST","M01"),help=get(L+"help","POST","M01").find(r=>r.status===201),adv=get(L+"help/advance","POST","teacher"),afterAck=get(L+"learning","GET","teacher").find(r=>r.data.presentations[0]?.receipts[0].acked);
 let role=null,published=false,opened=false,acked=false,step=0;
 const reply=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}})),exact=x=>x?reply(structuredClone(x.data),x.status):reply({error:"No recorded fixture"},503);
 function view(){const v=structuredClone(role==="teacher"?init.data:student.data);
  if(published){v.presentations=role==="teacher"?[structuredClone(acked?afterAck.data.presentations[0]:pub.data.presentation)]:[{package_id:id,card_id:pub.data.presentation.card_id,title:pub.data.presentation.title,subject:pub.data.presentation.subject,checksum_sha256:pub.data.presentation.checksum_sha256,acked,verified:acked}];}
  if(step)v.tickets=[structuredClone(step===1?help.data.ticket:adv.find(x=>x.data.ticket.status===(step===2?"working":"resolved")).data.ticket)];
  return reply(v)
 }
 window.fetch=(uri,opts={})=>{const p=String(uri),m=opts.method||"GET",b=opts.body?JSON.parse(opts.body):{};
  if(p==="/api/v1/health")return exact(one(p,m,"anonymous"));
  if(p==="/api/v1/auth/login"){role="teacher";return reply({...one(p,m,"anonymous").data,token:"fixture-teacher"})}
  if(p==="/api/v1/devices/register"){role="M01";return reply({...one(p,m,"anonymous").data,token:"fixture-student"})}
  if(!role||opts.headers?.Authorization!=="Bearer fixture-"+(role==="teacher"?"teacher":"student"))return reply({error:"Fixture role mismatch"},403);
  if(p===L+"learning")return view();
  if(p===L+"publish-preview"&&role==="teacher"&&b.card_id==="sequence"&&b.device_ids.slice().sort().join(",")==="M01,M02")return exact(pv);
  if(p===L+"publish"&&role==="teacher"&&b.confirm===true&&b.preview_sha256===pv.data.preview_sha256){published=true;return exact(pub)}
  if(p===L+"card/"+id+"/read"&&role==="M01"&&published){opened=true;return exact(read)}
  if(p===L+"card/"+id+"/ack"&&role==="M01"&&opened&&b.confirm===true&&b.checksum_sha256===read.data.checksum_sha256){acked=true;return exact(ack)}
  if(p===L+"help"&&role==="M01"&&b.confirm===true&&b.category_id==="step"&&!step){step=1;return exact(help)}
  if(p===L+"help/advance"&&role==="teacher"&&b.confirm===true){const current=step===1?help.data.ticket:adv.find(x=>x.data.ticket.status==="working").data.ticket;if(b.id!==current.id||b.revision!==current.revision)return reply({error:"Stale"},409);if(step===1&&b.status==="working"){step=2;return exact(adv.find(x=>x.data.ticket.status==="working"))}if(step===2&&b.status==="resolved"){step=3;return exact(adv.find(x=>x.data.ticket.status==="resolved"))}}
  return exact(one(p,m,role));
 };
})();
