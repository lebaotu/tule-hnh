/* Test-only transport. Never loaded by the actual gateway. It replays recorded
 * synthetic API responses, not real network, auth, or action completion. */
(()=>{'use strict';
 const f=window.M52_REPLAY;if(!f?.fixture_only)throw Error('Missing fixture-only replay');
 const a=f.records,base='/api/v1/rooms/ROOM-DEMO-01',clone=x=>structuredClone(x);
 const matches=(path,method,role)=>a.filter(r=>r.path===path&&r.method===method&&r.role===role&&r.status>=200&&r.status<300);
 const first=(path,method,role)=>matches(path,method,role)[0];
 const cmd=matches(base+'/commands','POST','teacher').find(r=>r.data.targets.length===36);
 const ack=matches('/m52/notices/'+cmd.data.command_id,'GET','teacher').find(r=>r.data.entries.every(e=>e.acked));
 const ex=first(base+'/exams','POST','teacher'),ep=base+'/exams/'+ex.data.exam_id;
 const gm=first(base+'/games','POST','teacher'),gp=base+'/games/'+gm.data.game_id;
 const joins=matches(ep+'/join','POST','student'),draft=first(ep+'/autosave','POST','student'),receipt=first(ep+'/submit','POST','student');
 const notices=matches('/m52/student-notices','GET','student'),gameStates=matches(gp+'/me','GET','student');
 const current=gameStates.find(r=>!r.data.current_round.already_answered),answered=gameStates.find(r=>r.data.current_round.round_index===current.data.current_round.round_index&&r.data.current_round.already_answered);
 let role=null,noticesRead=false,gameAnswered=false,joined=0;
 const reply=(data,status=200)=>Promise.resolve(new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}}));
 const exact=r=>r?reply(clone(r.data),r.status):reply({error:'Recorded fixture response missing'},503);
 window.fetch=(uri,opts={})=>{
  const p=String(uri),method=opts.method||'GET',body=opts.body?JSON.parse(opts.body):{};
  if(p==='/api/v1/health')return exact(first(p,'GET','anonymous'));
  if(p==='/api/v1/auth/login'&&method==='POST'){role='teacher';return reply({...clone(first(p,method,'anonymous').data),token:'fixture-teacher'})}
  if(p==='/api/v1/devices/register'&&method==='POST'){role='student';return reply({...clone(first(p,method,'anonymous').data),token:'fixture-student'},201)}
  if(!role||opts.headers?.Authorization!=='Bearer fixture-'+role)return reply({error:'Replay fixture role mismatch'},403);
  if(role==='teacher'){
   if(p===base+'/state')return exact(first(p,'GET',role));
   if(p===base+'/commands'&&body.action==='notice'&&body.target_scope.device_ids.length===36)return exact(cmd);
   if(p==='/m52/notices/'+cmd.data.command_id)return exact(ack);
   if(p==='/api/v1/auth/enrollment-code')return reply({...clone(first(p,method,role).data),enrollment_code:'FIXTURE-ONLY'});
   if(p===base+'/exams')return exact(ex);
   if(p===ep)return exact(first(p,'GET',role));
   if(p===base+'/games')return exact(gm);
   if(p===gp)return exact(first(p,'GET',role));
  }
  if(role==='student'){
   if(p===base+'/devices/M01/heartbeat')return exact(first(p,method,role));
   if(p==='/m52/student-notices')return exact(noticesRead?notices.at(-1):notices[0]);
   if(p==='/m52/student-notices/ack'){noticesRead=true;return exact(first(p,method,role))}
   if(p===ep+'/join'){joined++;return exact(joins[Math.min(joined-1,joins.length-1)])}
   if(p===ep+'/clock')return reply(clone(joins[0].data.clock));
   if(p===ep+'/autosave')return reply({...clone(draft.data),draft_seq:body.draft_seq});
   if(p===ep+'/submit')return exact(receipt);
   if(p===gp+'/join')return exact(current);
   if(p===gp+'/me')return exact(gameAnswered?answered:current);
   if(p===gp+'/answer'){gameAnswered=true;return exact(first(p,method,role))}
  }
  return reply({error:'No recorded fixture response for this role and route'},403);
 };
 window.m52ReplayInfo=Object.freeze({exam:ex.data.exam_id,code:ex.data.exam_code,game:gm.data.game_id});
 document.addEventListener('DOMContentLoaded',()=>{
  const banner=document.createElement('p');banner.setAttribute('role','note');banner.textContent='KIỂM GIAO DIỆN · PHÁT LẠI DỮ LIỆU GIẢ ĐÃ GHI · KHÔNG KẾT NỐI HUB, KHÔNG NGHIỆM THU LAN THẬT';
  banner.style.cssText='margin:0;padding:9px 16px;background:#742c24;color:white;font-weight:800;text-align:center;font:700 13px system-ui';document.body.prepend(banner);
 });
})();
