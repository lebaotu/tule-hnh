(()=>{
"use strict";
const f=window.M7_FIXTURE;if(!f?.fixture_only)throw Error("Fixture missing");
const recs=f.records,canonical=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(canonical).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
let role=null,revision=0,reportRefresh=0;
const response=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}})),exact=r=>r?response(structuredClone(r.data),r.status):response({error:"No matching recorded response"},503);
const state=(r,test)=>recs.find(x=>x.path==="/web/state"&&x.actor===r&&x.status===200&&test(x.data));
window.fetch=(uri,opts={})=>{
 const p=String(uri),m=opts.method||"GET",b=opts.body?JSON.parse(opts.body):null;
 if(p==="/web/health")return exact(recs.find(r=>r.path===p&&r.status===200));
 if(p==="/web/login"){const r=recs.find(r=>r.path===p&&r.status===200&&r.request?.username===b.username);if(!r)return response({error:"Sai tài khoản mẫu"},401);role=b.username;revision=role==="admin-web"?4:0;reportRefresh=0;return response({...r.data,token:"fixture-"+role})}
 if(!role||opts.headers?.Authorization!=="Bearer fixture-"+role)return response({error:"Fixture role mismatch"},401);
 if(p==="/web/state"){
  if(role==="admin-web")return exact(state(role,v=>v.revision===revision));
  if(revision===2)return exact(state(role,v=>v.revision===2&&v.source.status==="ready"));
  if(revision===3){const n=reportRefresh++;return exact(state(role,v=>v.revision===3&&v.source.status===(n===0?"already_imported":"ready")))}
  return exact(state(role,v=>v.revision===revision&&v.source.status!=="invalid"&&v.source.status!=="stale_source"));
 }
 if(p==="/web/logout"){role=null;return response({ok:true})}
 const matches=recs.filter(r=>r.path===p&&r.method===m&&r.actor===role&&canonical(r.request)===canonical(b));
 if(p==="/web/preview"){const r=matches.find(r=>r.status===200&&r.data.revision===revision)||matches.find(r=>r.status>=400);return exact(r)}
 if(p==="/web/confirm"){const r=matches.find(r=>r.status===201);if(r&&b.revision===revision){revision=r.data.revision;return exact(r)}return response({error:"Sai xác nhận"},409)}
 return exact(matches.find(r=>r.status===200)||matches[0])
};
})();
