'use strict';
// 시험 화면: 실제 주소가 아니면 진짜 자료 대신 아래 가짜 자료를 쓴다. 저장도 이 창 안에서만 된다.
// 보는 사람 바꾸기: 주소 뒤에 ?as=edit(운영진) ?as=admin(관리자) ?as=view(보기만) ?as=guest(게스트) ?as=cond(경조사 담당) ?as=share(기수 운영진 공유)
if(location.hostname!=='alumni-ops-2027.vercel.app'){
const as=new URLSearchParams(location.search).get('as'),role=as==='cond'?'edit':['admin','edit','view','guest','share'].includes(as)?as:'admin';
const me={id:1,name:'홍길동',role,fin:role==='admin',fix:role==='admin'||role==='edit',cond:role==='admin'||as==='cond'},key='d'.repeat(48);
try{for(const k of['ops27-key','ops27-guest'])localStorage.removeItem(k);localStorage.setItem(role==='guest'||role==='share'?'ops27-guest':'ops27-key',key)}catch{}
const D=new Map(),L=[];let ver=1;const at=()=>new Date().toISOString();
const put=(id,val,del=false)=>D.set(id,{id,val,del,ver:++ver});
[['회장단','가나다','라마바'],['부회장','사아자',''],['감사','차카타',''],['사무총장','라마바','김철수'],['운영국','홍길동','김영희'],['재무국','김철수','이영수'],['동문교류국','박민수',''],['디지털소통국','최지우',''],['사회자','라마바',''],['기수별 사무국장','','']].forEach(([n,a,b],o)=>put('team:'+(o===9?7:o<7?o:o+1),{n,a,b,o}));
put('team:7',{...D.get('team:7').val,g1c:'가나다',g1ct:'010-0000-0000',g1cm:'test@example.com',g1s:'라마바',g1o:'박민수',g1ot:'010-0000-0000',g2c:'사아자, 차카타'});put('team:pr_1',{pos:'교수',n:'시험 교수',tel:'010-0000-0000',eml:'prof@example.com',o:1});put('team:pr_2',{pos:'원장',n:'시험 원장',tel:'',eml:'',o:2});put('inc:c',{n:'이월금 (시험 숫자)',p:10000000,r:10000000,c:1,m:'',o:1});put('inc:f',{n:'회비 (시험 숫자)',p:5000000,r:1000000,m:'',o:2});
const DIR='기획·예산·계약=demo|초대장·제작물=demo|사진·영상=demo|정산·결과=demo';
[['newyear','신년총회','2027-01-14','시험 장소 1',1],['ot','신입생 OT','2027-02-20','시험 장소 2',1],['welcome','입회식','2027-03-23','시험 장소 3',1],['sports','체육대회','2027-05-22','시험 장소 4',0],['golf','골프대회','2027-06-10','장소 미정',1],['forum','조찬포럼','2027-07-14','장소 미정',1],['hike','산행대회','2027-10-16','시험 장소 5',0],['yearend','송년회','2027-11-25','장소 미정',1],['handover','인수인계','2027-12-09','',0],['own_golf','시험 원우회 골프','2027-09-30','',0],['own_year','시험 원우회 송년회','2027-12-18','',0],['common','공통 할 일','2027-12-31','',0]].forEach(([id,name,date,place,fix],o)=>{const e='ev:'+id;
put(e,{own:/^own_/.test(id)?1:0,mon:id==='own_golf'?1:0,name,date,time:id==='newyear'?'18:30 시작':'',place,fix,common:id==='common'?1:0,host:'총동문회',people:70,came:0,total:id==='own_year'?5000000:/^own_/.test(id)?0:3000000,good:'',memo:'',links:'',past:'',dir:DIR,o});if(/^own_/.test(id)){put(`${e}:tasks:t0`,{t:'날짜와 장소 정하기',team:'운영국',d:60,m:'',a:'',b:'',ok:'',lv:'',s:1,x:0,o:1});return}
[['장소 예약 확인','운영국',30,'긴급'],['초대장 보내기','운영국',14,'중요'],['참석 인원 정리','사무총장',7,''],['정산표 만들기','재무국',-7,'']].forEach(([t,team,d,lv],i)=>put(`${e}:tasks:t${i}`,{t,team,d:id==='common'?`2027-0${i+3}-15`:d,m:'시험용 설명입니다.',a:'',b:'',ok:'',lv,s:1,x:0,o:i+1}));
put(e+':day:d1',{h:'18:00',t:'손님 맞이',team:'담당',a:'김영희',ok:0,o:1});put(e+':bud:b1',{n:'식사',p:2000000,r:0,m:'',o:1});put(e+':bud:b2',{n:'인쇄물',p:1000000,r:0,m:'',o:2});put(e+':spon:s1',{g:'10기',n:'시험 찬조',t:'현금',r:100000,ok:0,o:1})});
for(let i=1;i<6;i++)put(`ev:common:tasks:u${i}`,{t:`공통 시험 일 ${i}`,team:'재무국',d:`2027-0${i+3}-20`,m:'',a:'',b:'',ok:'',lv:'',s:1,x:0,o:9+i});
put('ev:common:bud:b1',{n:'경조금',p:2000000,r:0,m:'',o:1});put('ev:common:bud:b2',{n:'화환',p:1000000,r:0,m:'',o:2});
put('ev:common:cond:c1',{d:'2027-02-03',k:'부고',g:'10기',n:'가나다',t:'모친상',c1:200000,c2:100000,ok:1,x:0,o:1,gk:'',pl:'',fd:'',bu:'',rc:''});
put('ev:newyear:note:n1',{k:'t0',c:'기획·예산·계약',t:'시험 기록입니다. 장소에 전화해 확인했습니다.',by:'김영희',at:'2026-12-27T03:00:00Z',x:0,o:1});
[['14','시험하나',1],['14','시험두리',''],['3','시험세찬','']].forEach(([g,n,ok],o)=>{put('ev:newyear:att:p'+o,{g,n,ok,x:0,o});put('ev:common:fee:p'+o,{g,n,ok,x:0,o})});
put('ev:common:ask:a1',{t:'마감 날짜 글자가 더 컸으면 좋겠습니다',w:'할 일',by:'김영희',at:'2026-12-27T03:00:00Z',st:'',re:'',x:0,o:1});
put('ev:common:msg:m1',{t:'참석 여부를 이번 주까지 알려 주세요',by:'김영희',at:new Date(Date.now()-36e5).toISOString(),x:0,o:1});
const ago=h=>new Date(Date.now()-h*36e5).toISOString(),NW0=[[2,'김영희','newyear','note','add',1,'ev:newyear:note:n1','장소에 전화해 확인했습니다.','t'],[3,'김철수','common','fee','add',12,'ev:common:fee:p1','시험두리','n'],[30,'박민수','newyear','att','add',3,'ev:newyear:att:p2','시험세찬','n'],[40,'홍길동','sports','tasks','ok',2,'ev:sports:tasks:t1','초대장 보내기','ok'],[50,'최지우','golf','ev','fix',1,'ev:golf','','place'],[60,'라마바','common','ask','add',1,'ev:common:ask:a1','마감 날짜 글자가 더 컸으면 좋겠습니다','t'],[70,'김철수','newyear','bud','fix',1,'ev:newyear:bud:b1','식사','p']].map(([h,who,e,k,act,n,item,t,ks])=>({at:ago(h),who,e,k,act,n,item,t,ks}));
let dmi=2,dmv=1;const DMS=[{id:1,w:2,me:true,t:'식사 견적 받은 것 있으면 알려 주세요.',at:ago(5),r:true,x:false},{id:2,w:2,me:false,t:'네, 오늘 저녁까지 올리겠습니다.',at:ago(4),r:true,x:false}];
const err=m=>{throw Object.assign(Error(m),{known:true})},guest=x=>!/^inc:|^team:pr_|^ev:(common|handover|own_\w+)(:|$)|:(bud|spon|note|ask|cond|att|fee|doc|msg):/.test(x.id);
window.DEMO=async(f,b)=>{await new Promise(r=>setTimeout(r,60));if(b.t&&b.t!==key)err('auth');const gu=role==='guest'||role==='share';
if(f==='ops_open'){const s=b.since||0,rows=[...D.values()].filter(x=>x.ver>s&&(s||!x.del)&&(!gu||guest(x)&&(role==='guest'||!/^ev:.*:/.test(x.id)))).map(({id,val,del})=>({id,val:gu&&/^team:/.test(id)?Object.fromEntries(Object.entries(val).filter(([k])=>/^[nabo]$/.test(k)||role==='share'&&/^g\d+[cvsofx]t?$/.test(k))):role==='share'?{...Object.fromEntries(Object.entries(val).filter(([k])=>['name','date','fix','time','place','host','common','o'].includes(k))),pre:30}:{...val},del}));return{me:{...me},ver,rows,people:role==='guest'||role==='view'||s?undefined:{'홍길동':'01000000000','김영희':'01000000000'}}}
if(f==='ops_save'){if(role==='view'||gu)err('role');const clash=[];for(const p of b.patches){const o=D.get(p.id),s={...p.set},own=/:(note|ask|msg):/.test(p.id);
if(!me.fin&&/^inc:|:bud:/.test(p.id)&&!(me.cond&&o&&p.del==null&&Object.keys(s).join()==='rc'))err('role');if(/:cond:/.test(p.id)){if(p.del)continue;if(!me.cond)err('role')}
if(/:(att|fee|doc):/.test(p.id)){if(p.del)continue;if(/:(fee|doc):/.test(p.id)&&!me.fin&&!me.cond)err('role')}
if(o&&p.del==null){if(o.del)clash.push({id:p.id,gone:true});else for(const k in p.was||{})if((o.val[k]??null)!==p.was[k]&&o.val[k]!==s[k])clash.push({id:p.id,k,old:o.val[k],who:o.who||me.name})}if(own){if(p.del)continue;delete s.by;delete s.at;if(!o)Object.assign(s,{by:me.name,at:at()});else if(role!=='admin'&&o.val.by!==me.name&&!(/:ask:/.test(p.id)&&me.fix&&Object.keys(s).every(k=>k==='st'||k==='re')))err('role')}
L.unshift({at:at(),who:me.name,item:p.id,old:o?.val||null,new:s,del:p.del??null,t:s.t||o?.val.t,n:s.n||o?.val.n});put(p.id,{...o?.val,...s},p.del??o?.del??false)}return{ok:true,clash}}
if(f==='_other'){const o=D.get(b.id);D.set(b.id,{...o,val:{...o.val,...b.set},del:!!b.del,ver:++ver,who:'김영희'});return}/* 시험용: 다른 분이 고친 것처럼 */
if(f==='ops_dm'||f==='_dm'){if(role==='view'||gu)err('role');const now=at();if(f==='_dm')DMS.push({id:++dmi,w:b.w||2,me:false,t:b.x,at:now,r:false,x:false});else if(b.act==='send'){if(window.dmFail)throw Error('http 500');if(!DMS.some(m=>m.k===b.k))DMS.push({id:++dmi,w:b.who,me:true,t:b.body,at:now,r:false,x:false,k:b.k});if(window.dmLost){window.dmLost=0;throw Error('끊김')}}else if(b.act==='read')DMS.forEach(m=>{if(!m.me&&m.w===b.who&&m.id<=b.n)m.r=true});else if(b.act==='del')DMS.forEach(m=>{if(m.me&&m.id===b.n){m.t='';m.x=true}});if(b.act||f==='_dm')dmv++;const p=[{id:2,n:'김영희',on:true},{id:3,n:'김철수',on:true},{id:4,n:'박민수',on:false}];return b.n===dmv&&!b.act?{v:dmv,p}:{v:dmv,p,m:DMS.map(m=>({...m}))}}/* _dm: 시험용으로 다른 분이 보낸 것처럼 */
if(f==='ops_log')return L.slice(0,60);
if(f==='ops_news'){if(gu)err('role');return[...L.filter(l=>!/:msg:/.test(l.item)).map(l=>{const a=l.item.split(':');return{at:l.at,who:l.who,e:a[1],k:a[2]||a[0],act:l.del?'del':l.del===false?'add':'ok'in l.new?(l.new.ok?'ok':'off'):'fix',n:1,item:l.item,t:l.t||l.n||'',ks:Object.keys(l.new).join()}}).filter(l=>l.act!=='off'),...NW0]}
if(f==='ops_members')return[{id:1,name:'홍길동',role,link:true,seen:at()},{id:2,name:'김영희',role:'edit',link:true,seen:null}];
if(f==='ops_member')return{key};
err('bad')};
addEventListener('DOMContentLoaded',()=>{const x=document.createElement('p');x.textContent='시험 화면입니다. 가짜 자료이고, 새로고침하면 처음으로 돌아갑니다.';x.style.cssText='margin:0;padding:6px 16px;background:#ffd34d;color:#111;font-size:13px;font-weight:600;text-align:center';document.body.prepend(x)});
}
