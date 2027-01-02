(()=>{"use strict";
 const set=window.M61_FIXTURE;if(!set?.fixture_only)throw Error("Fixture missing");
 const rows=set.records,base="/api/v1/rooms/ROOM-DEMO-01",P="/m53/practice",lookup=(p,m,r)=>rows.filter(x=>x.path===p&&x.method===m&&x.role===r&&x.status>=200&&x.status<300),one=(p,m,r)=>lookup(p,m,r)[0];
 const ex=one(base+"/exams","POST","teacher"),E=base+"/exams/"+ex.data.exam_id,assignment=one(P,"POST","teacher"),A=P+"/"+assignment.data.package_id;
 const pending=lookup(P,"GET","teacher").find(r=>r.data.assignments[0]?.receipts.length===1&&r.data.assignments[0]?.reviews.length===0),approved=lookup(P,"GET","teacher").find(r=>r.data.assignments[0]?.reviews.length===1);
 const studentEmpty=lookup(P,"GET","M01").find(r=>!r.data.assignments[0].own_receipt),studentDone=lookup(P,"GET","M01").find(r=>r.data.assignments[0].own_receipt);
 let role=null,submitted=false,reviewed=false;
 const reply=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}})),exact=x=>x?reply(structuredClone(x.data),x.status):reply({error:"No recorded response"},503);
 window.fetch=(uri,opts={})=>{
  const p=String(uri),m=opts.method||"GET",b=opts.body?JSON.parse(opts.body):{};
  if(p==="/api/v1/health")return exact(one(p,m,"anonymous"));
  if(p==="/api/v1/auth/login"){role="teacher";return reply({...one(p,m,"anonymous").data,token:"fixture-teacher"})}
  if(p==="/api/v1/devices/register"){role="M01";return reply({...one(p,m,"anonymous").data,token:"fixture-M01"},201)}
  if(!role||opts.headers?.Authorization!=="Bearer fixture-"+role)return reply({error:"Fixture role mismatch"},403);
  if(role==="teacher"){
   if(p===P&&m==="GET")return exact(reviewed?approved:pending);
   if(p===A+"/review"){if(JSON.stringify(b.points)!=="[3,2,2]")return reply({error:"Only recorded rubric replay"},400);reviewed=true;return exact(one(p,m,role))}
   if(p===E&&m==="GET")return exact(lookup(p,m,role).at(-1));
   if(p===A+"/export"&&!reviewed)return reply({rows:[],csv:""});
   return exact(one(p,m,role));
  }
  if(p===P)return exact(submitted?studentDone:studentEmpty);
  if(p===A+"/submit"){
   const r=one(p,m,role);
   if(b.checksum_sha256!==r.data.checksum_sha256)return reply({error:"Recorded bytes differ"},400);
   submitted=true;return exact(r);
  }
  if(p==="/m52/student-notices")return reply({notices:[]});
  return exact(one(p,m,role));
 };
 window.m61ReplayInfo={exam:ex.data.exam_id,package:assignment.data.package_id};
})();
