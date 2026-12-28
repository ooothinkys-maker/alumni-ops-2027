'use strict';
// 저장, 로그인, 권한, 앱으로 넣기. 직접 고치지 않는다 (AGENTS.md 참고)
// 저장: 화면의 S를 줄 단위(R)로 펼쳐 바뀐 칸만 보낸다
const API='https://bwksdsfqdtmrrcqtnxzw.supabase.co/rest/v1/rpc/',PUB='sb_publishable_UTFtYe6KyGBxF1qixf4MWg_Qtl7osQ6',TK='ops27-key',GK='ops27-guest';
let R=new Map(),queue=[],sending=[],ver=0,tok='',setup='',MEM=[],LOG=null,TEL={},busy=false,bad=false;
let gk=false;const SHARE=()=>me?.role==='share',GUEST=()=>me?.role==='guest'||SHARE(),VIEW=()=>me?.role==='view'||GUEST(),EDIT=new Set(['newt','addto','ok','dok','sok','addt','addd','addb','fit','adds','del','undo','note','ned','ndel','ask','adel','addc','cok','cdel','addp','nmok','nmed','nmadd','nmpa','nmput','nmdel','rcadd','docadd','docdel','rcdel']);
async function rpc(f,b){if(window.DEMO)return DEMO(f,b);const c=new AbortController(),x=setTimeout(()=>c.abort(),15000);try{const r=await fetch(API+f,{method:'POST',headers:{apikey:PUB,'Content-Type':'application/json'},body:JSON.stringify(b),keepalive:document.hidden&&JSON.stringify(b).length<20000,signal:c.signal});const j=await r.json().catch(()=>null);if(!r.ok){const e=Error(j?.message||'http '+r.status);/* known: 서버가 받지 않은 것. 다시 보내도 같다. 그 밖은 통신 문제로 보고 다시 보낸다 */e.known=['auth','role','bad','full','self','used'].includes(j?.message)||[400,409,413,422].includes(r.status);throw e}return j}finally{clearTimeout(x)}}
const KIDS=['tasks','day','bud','spon','note','ask','cond','att','fee','doc'],rid=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),byO=(a,b)=>(a.o??0)-(b.o??0);
const build=m=>{const s={teams:[],prof:[],inc:[],ev:[]},E={};for(const[k,v]of m){const a=k.split(':');if(a.length===2){const x={...v,id:a[1]};if(a[0]==='ev'){for(const c of KIDS)x[c]=[];E[a[1]]=x;s.ev.push(x)}else s[a[0]!=='team'?'inc':/^pr_/.test(a[1])?'prof':'teams'].push(x)}}
for(const[k,v]of m){const a=k.split(':');if(a.length===4&&E[a[1]]?.[a[2]])E[a[1]][a[2]].push({...v,id:a[3]})}
for(const l of[s.teams,s.prof,s.inc,s.ev,...s.ev.flatMap(e=>KIDS.map(c=>e[c]))])l.sort(byO);return s};
const flat=s=>{const m=new Map(),one=(p,l)=>{let mx=Math.max(0,...l.map(x=>x.o??0));for(const x of l){x.id??=rid();x.o??=++mx;const v={};for(const k in x)if(k!=='id'&&!KIDS.includes(k))v[k]=x[k];m.set(p+x.id,v)}};one('team:',s.teams);one('team:',s.prof);one('inc:',s.inc);one('ev:',s.ev);for(const e of s.ev)for(const c of KIDS)one(`ev:${e.id}:${c}:`,e[c]);return m};
const diff=(a,b)=>{const p=[];for(const[k,v]of b){const o=a.get(k);if(!o){p.push({id:k,set:v,del:false});continue}const s={},was={};for(const f in v)if(v[f]!==o[f]){s[f]=v[f];was[f]=o[f]??null}if(Object.keys(s).length)p.push({id:k,set:s,was})}for(const k of a.keys())if(!b.has(k))p.push({id:k,del:true});return p};
const apply=(m,P)=>{for(const p of P)if(p.del)m.delete(p.id);else if(m.has(p.id)||p.del===false)m.set(p.id,{...m.get(p.id),...p.set})};
function save(){const n=flat(S),p=diff(R,n);if(!p.length)return;apply(R,p);queue.push(...p);pump()}
let stT;const stat=()=>{const x=$('#stat'),was=x.textContent;x.textContent=bad?'연결 끊김. 다시 저장하는 중':sending.length||queue.length?'저장 중':VIEW()?'보기만':'저장됨';x.classList.toggle('late',bad);/* 휴대폰: 저장할 때만 잠깐 보이고 사라진다 */if(x.textContent!==was){clearTimeout(stT);x.classList.toggle('idle',!was);if(was&&!bad&&!sending.length&&!queue.length)stT=setTimeout(()=>x.classList.add('idle'),2000)}};
/* 묶음이 거절되면 한 건씩 다시 보내 거절된 것만 되돌린다(one: 한 건씩 보낼 남은 수) */
let one=0,rej=[];
const texts=P=>P.flatMap(p=>Object.entries(p.set||{}).filter(([k,v])=>typeof v==='string'&&v.length>1&&!/^(by|at|d|date|k|c|lv|team|w|st|ok|x)$/.test(k)).map(([k,v])=>(FN[k]||'내용')+': '+v)).join('\n\n');
/* 서버가 알려 준 겹침: 지워진 줄을 고쳤거나(gone), 그사이 다른 분이 같은 칸을 바꿨음 */
const clash=(C,P)=>{if(!C?.length)return;const g=C.filter(c=>c.gone),o=C.filter(c=>!c.gone&&c.old!=null&&c.old!=='');
if(g.length){const x=texts(P.filter(p=>g.some(c=>c.id===p.id)));return x?showText('다른 분이 삭제한 것이라 저장되지 않았습니다. 필요하면 복사해 두세요',x):say('다른 분이 이미 삭제한 것입니다')}
if(o.length)showText('다른 분이 먼저 고친 칸입니다. 내 내용으로 저장했고, 그분 내용은 아래에 있습니다',o.map(c=>`${c.who} 님이 쓴 ${FN[c.k]||'내용'}: ${typeof c.old==='number'?c.old.toLocaleString():c.old}`).join('\n\n'))};
async function pump(){if(sending.length||!queue.length)return stat();sending=queue.splice(0,one?1:300);stat();
try{const d=await rpc('ops_save',{t:tok,patches:sending}),P=sending;sending=[];bad=false;stat();clash(d?.clash,P)}
catch(e){if(!e.known){queue=sending.concat(queue);sending=[];bad=true;stat();setTimeout(pump,4000);return}
if(e.message==='auth')return leave();
if(sending.length>1){one=sending.length;queue=sending.concat(queue);sending=[];return pump()}
rej.push({p:sending[0],m:e.message});sending=[]}
if(one)one--;
if(rej.length&&!one){const J=rej;rej=[];if(typing())document.activeElement.blur();const v=J.every(j=>j.m==='role'),fin=J.some(j=>/^inc:|:bud:/.test(j.p.id)||'total'in(j.p.set||{})),x=texts(J.map(j=>j.p));
if(x)showText(v?'고칠 권한이 없어 저장되지 않은 내용입니다. 필요하면 복사해 두세요':'저장되지 않은 내용입니다. 필요하면 복사해 두세요',x);
say(v?(fin?'예산은 재무국에서만 고칠 수 있어 전 내용으로 돌렸습니다':'고칠 권한이 없는 것이 있어 그것만 전 내용으로 돌렸습니다'):`${J.length}개를 저장하지 못해 그것만 전 내용으로 돌렸습니다`);ver=0;pull(1)}
if(queue.length)pump()}
const typing=()=>app.contains(document.activeElement)&&(/INPUT|TEXTAREA/.test(document.activeElement.tagName)||document.activeElement.tagName==='SELECT'&&Date.now()-picking<30000);
async function pull(force){if(busy||!tok||!force&&(typing()||document.hidden))return;if(iso(new Date())!==today&&!queue.length&&!sending.length)return location.reload();busy=true;
try{const d=await rpc('ops_open',{t:tok,since:ver});if(!force&&typing())return;const first=!me,roleWas=me&&me.role+me.fin+me.fix+me.cond;me=d.me;prior='';if(d.people)TEL=d.people;const full=ver===0,old=R;R=full?new Map():new Map(R);for(const x of d.rows)if(x.del&&old.has(x.id)){const a=x.id.split(':'),k=a[1]+':'+a[3];if(a[2]==='tasks'&&DR[k]?.t?.trim()){showText('다른 분이 할 일을 삭제해, 쓰던 기록을 여기에 옮겼습니다. 필요하면 복사해 두세요',DR[k].t);delete DR[k];keepDR()}}for(const x of d.rows)x.del?R.delete(x.id):R.set(x.id,x.val);apply(R,sending);apply(R,queue);ver=d.ver;
const ch=diff(old,R).length;if(ch)S=build(R);if(bad&&!queue.length)bad=false;stat();if(first&&me.role==='admin')await members();if(ch||first||roleWas!==me.role+me.fin+me.fix+me.cond)draw(first)}
catch(e){if(e.message==='auth')leave();else if(!me)app.innerHTML=gate('연결하지 못했습니다. 인터넷을 확인하고 다시 열어 주세요.');else{bad=true;$('#stat').textContent='연결 끊김';$('#stat').classList.add('late');$('#stat').classList.remove('idle')}}finally{busy=false}}
const members=async()=>{MEM=await rpc('ops_members',{t:tok}).catch(()=>MEM)||[]};
async function act(b){try{const r=await rpc('ops_member',{t:tok,...b});await members();draw();return r}catch(e){say(e.message==='self'?'본인 것은 바꿀 수 없습니다':'처리하지 못했습니다. 다시 눌러 주세요');draw()}}
let prior='';/* 새 링크를 열기 전에 쓰던 링크. 새 링크가 막힌 것이면 되돌린다 */const url=(k,c='k')=>location.origin+location.pathname+'#'+c+'='+k,setTok=(k,g=false)=>{try{const o=localStorage.getItem(g?GK:TK);prior=o&&o!==k?o:''}catch{}tok=k;gk=g;try{localStorage.setItem(g?GK:TK,k)}catch{}};
const PASTE='<label style="display:block;margin-top:20px">링크를 여기에 붙여 넣어도 됩니다<input id="pl" autocomplete="off" autocapitalize="off"></label><button class="btn k" style="margin-top:10px" data-a="paste">들어가기</button>',gate=m=>`<h1>2027 총동문회 운영</h1><p style="margin-top:12px">${m}</p>`;
function leave(){const lost=[texts(sending.concat(queue)),...Object.values(DR).map(d=>d.t||'')].filter(x=>x.trim()).join('\n\n');me=null;TEL={};tok='';queue=[];sending=[];try{prior?localStorage.setItem(gk?GK:TK,prior):localStorage.removeItem(gk?GK:TK)}catch{}$('nav').hidden=true;app.innerHTML=gate('이 링크는 막혔거나 새 링크로 바뀌었습니다. 운영총괄에게 새 링크를 받아 주세요.')+(prior?'<button class="btn k" style="margin-top:20px" data-a="inweb">전에 쓰던 링크로 열기</button>':'')+PASTE;if(lost)showText('저장하지 못한 글입니다. 필요하면 복사해 두세요',lost)}
const showText=(h,t)=>{$('#dlg h2').textContent=h;$('#dlgt').value=t;$('#dlg').showModal()};
const when=s=>{const d=new Date(s);return(d.getMonth()+1)+'월 '+d.getDate()+'일 '+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')};
const FN={ok:'완료',lv:'중요도',a:'담당',b:'함께',d:'마감',x:'',t:'내용',m:'설명',team:'부서',n:'항목',c1:'경조금',c2:'화환',p:'예상 금액',r:'실제로 쓴 돈이나 들어온 돈',h:'시간',g:'기수',date:'날짜',fix:'날짜 상태',time:'시간',place:'장소',people:'예상 인원',came:'참석 인원',total:'쓰기로 한 돈',give:'15기에 넘겨줄 돈',memo:'메모',good:'잘된 점, 고칠 점',links:'폴더 주소',st:'상태',re:'답',pos:'직함',rc:'영수증',tel:'연락처',eml:'메일'};
for(const n of GN)for(const[k,l]of GC){FN['g'+n+k]=n+'기 '+l;for(const[x,y]of GX)FN['g'+n+k+x]=n+'기 '+l+' '+y}
const logRow=l=>{const a=l.item.split(':'),w=a[2]==='ask'?'고쳐 주세요':a[2]==='cond'?'경조사':a[2]==='fee'?'회비 명단':a[0]==='ev'?meta(a[1])?.name:a[0]==='inc'?'들어올 돈':/^pr_/.test(a[1])?'교수진':'운영진',n=a.length>3||a[0]!=='ev'?l.t||l.n:'',v=x=>x===''||x==null||x===0?'비움':typeof x==='number'?x.toLocaleString():/^\d{4}-/.test(x)?fmt(x):x.length>60?x.slice(0,60)+'…':x;
let c=l.del===true?'삭제':l.del===false?(l.old?'되살림':'추가'):Object.keys(l.new||{}).filter(k=>FN[k]).map(k=>k==='ok'?(l.new.ok?'완료 표시':'완료 취소'):k==='d'?'마감 바꿈':k==='fix'?(l.new.fix?'날짜 정해짐':'날짜 바뀔 수 있음'):`${FN[k]}: ${v(l.old?.[k])} → ${v(l.new[k])}`).join(', ');
if(a[2]==='att'||a[2]==='fee')c=l.new?.x?'명단에서 뺌':l.del===false?(l.new?.ok?'명단에 넣음, 납부 표시':'명단에 넣음'):'x'in(l.new||{})?'명단에 되돌림':'ok'in(l.new||{})?(a[2]==='att'?'참석':'납부')+(l.new.ok?' 표시':' 취소'):c.replace('항목:','이름:');if(l.new&&'rc'in l.new&&Object.keys(l.new).length===1)c='영수증 '+((l.new.rc||'').length>(l.old?.rc||'').length?'붙임':'뺌');if(a[2]==='doc')c='정산 자료 '+(l.new?.x?'뺌':l.del===false?'넣음':'고침');if(a[2]==='note')c='진행 기록 '+(l.del===false?'남김':l.new?.x?'삭제':'고침');if(a[2]==='ask'&&(l.del===false||l.new?.x))c=l.new?.x?'삭제':'요청 남김';if(a[2]==='cond')c=l.new?.x?'삭제':l.del===false?'추가':'ok'in(l.new||{})?(l.new.ok?'보냄 표시':'보냄 취소'):'k'in(l.new||{})?'구분: '+v(l.new.k):'d'in(l.new||{})?'날짜: '+v(l.new.d):c.replace('항목:','이름:');return`<div class="lg"><span class="sub">${when(l.at)} ${esc(l.who)}</span><div>${esc([w,a[2]==='note'?String(n).slice(0,40):n].filter(Boolean).join(' · '))}</div><div class="me">${esc(c)}</div>${l.del===true&&!R.has(l.item)&&!VIEW()&&(me.fin||!/^inc:|:bud:/.test(l.item))?`<button class="btn" style="margin-top:6px" data-a="rest" data-p="${esc(l.item)}">되살리기</button>`:''}</div>`};
function start(){$('nav').hidden=false;app.innerHTML='<p class="sub">불러오는 중</p>';ver=0;me=null;pull(1)}
/* ?app: 홈 화면에 앱으로 넣기. 모두 같은 주소를 열어 자기 링크만 붙여 넣는다.
아이폰은 홈 화면 앱과 사파리의 기억이 따로라 주소에 개인 링크를 남겨 둔 채 추가하고, 갤럭시는 manifest.json으로 설치한다 (아이폰에 manifest를 주면 시작 주소에서 링크가 빠진다) */
const UA=navigator.userAgent,AND=/Android/.test(UA),IOS=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,INAPP=/KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(UA),ALONE=!!navigator.standalone||matchMedia('(display-mode: standalone)').matches,APPQ=()=>location.search==='?app';
let inst;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;const b=$('#ins');if(b)b.hidden=false});
if(AND){const l=document.createElement('link');l.rel='manifest';l.href='/manifest.json';document.head.append(l)}
/* 붙여 넣은 링크가 누구 것인지 이름을 보여 주고, 본인이 맞다고 해야 이 기기에 기억한다 */
let chk;async function appCheck(key,g){tok='';chk=null;$('nav').hidden=true;const T='<h1>휴대폰에 앱으로 넣기</h1>',again='<button class="btn" data-a="other">아니요, 다시 넣기</button>',h=location.hash;app.innerHTML=T+'<p style="margin-top:12px">누구의 링크인지 확인하고 있습니다.</p>';
let b;try{const m=(await rpc('ops_open',{t:key,since:0})).me;chk={key,g,name:m.name};b=`<p style="margin-top:20px">붙여 넣은 링크의 주인</p><p class="who">${esc(m.name)}${g?'':' 님'}</p><p style="margin-top:12px">${g?'보기만 되는 게스트 링크입니다. 운영진은 안내서에서 자기 이름의 링크를 복사해 주세요.':'본인이 맞으면 다음으로 넘어가 주세요. 다른 분의 이름이면 안내서에서 내 이름의 링크를 다시 복사해 주세요.'}</p><div class="row" style="margin-top:20px"><button class="btn k" data-a="yes">${g?'게스트로 넣기':'네, 제 링크입니다'}</button>${again}</div>`}
catch(e){b=e.message==='auth'?`<p style="margin-top:12px">막혔거나 새 링크로 바뀐 링크입니다. 안내서에서 내 이름의 링크를 다시 복사해 주세요.</p><div class="row" style="margin-top:20px"><button class="btn k" data-a="other">다시 넣기</button></div>`:`<p style="margin-top:12px">연결하지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요.</p><div class="row" style="margin-top:20px"><button class="btn k" data-a="recheck">다시 확인하기</button></div>`}
if(location.hash===h)app.innerHTML=T+b}
function appPage(has){tok='';/* 새 내용을 받아 와 안내를 덮지 않게. 기기에 기억된 것은 그대로 */$('nav').hidden=true;const ol=a=>`<ol class="hs">${a.map(x=>`<li>${x}</li>`).join('')}</ol>`,
ic=(d,n)=>`<svg class="pic" viewBox="0 0 24 24" role="img" aria-label="${n}">${d}</svg>`,dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="1.6" fill="currentColor" stroke="none"/>`,
ios=ol([`화면 아래나 위에서 ${ic('<path d="M12 15V3M8 6.5 12 2.8l4 3.7M8.5 10H6v11h12V10h-2.5"/>','공유 단추 모양')} 이 모양을 누릅니다. 네모에서 화살표가 위로 나온 <b>공유</b> 단추입니다.<span class="sub">보이지 않으면 ${ic(dot(6,12)+dot(12,12)+dot(18,12),'점 세 개 모양')} 점 세 개를 먼저 누릅니다.</span>`,`${ic('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>','더하기 모양')} <b>홈 화면에 추가</b>를 누릅니다. 보이지 않으면 목록을 아래로 내리거나 <b>더 보기</b>를 누릅니다.`,`<b>웹 앱으로 열기</b>가 보이면 켠 채로 두고 <b>추가</b>를 누릅니다.`]),
sam=ol([`화면 아래 오른쪽에서 ${ic('<path d="M5 7h14M5 12h14M5 17h14"/>','줄 세 개 모양')} 줄 세 개를 누릅니다.`,`<b>현재 페이지 추가</b>를 누르고 <b>홈 화면</b>을 고릅니다.`,`<b>추가</b>나 <b>설치</b>를 누릅니다.`]),
chr=ol([`화면 위 오른쪽에서 ${ic(dot(12,6)+dot(12,12)+dot(12,18),'점 세 개 모양')} 점 세 개를 누릅니다.`,`<b>홈 화면에 추가</b>를 누릅니다.`,`<b>설치</b>나 <b>추가</b>를 누릅니다.`]);
app.innerHTML=`<h1>휴대폰에 앱으로 넣기</h1>`+(INAPP?`<p style="margin-top:12px">지금은 카카오톡 같은 앱 안에서 열려 있어 넣을 수 없습니다. ${IOS?'사파리':'크롬이나 삼성 인터넷'}에서 열어 주세요.</p>${/KAKAOTALK/i.test(UA)?`<a class="btn k" style="display:inline-flex;align-items:center;margin-top:20px;text-decoration:none" href="kakaotalk://web/openExternal?url=${encodeURIComponent(location.href)}">${IOS?'사파리':'인터넷 앱'}에서 열기</a>`:''}<p class="sub" style="margin-top:16px">눌러도 열리지 않으면 이 주소를 복사해 ${IOS?'사파리':'크롬'} 주소창에 붙여 넣어 주세요.<br><b>${location.host}/?app</b></p>`
:!has?`<p style="margin-top:12px">내 개인 링크를 복사해 아래 칸에 붙여 넣어 주세요. 개인 링크는 구글 드라이브의 「0. 필독」 안내서에 이름별로 있습니다.</p><label style="display:block;margin-top:20px">내 개인 링크<input id="pl" autocomplete="off" autocapitalize="off" placeholder="길게 눌러 붙여 넣기"></label><button class="btn k" style="margin-top:12px" data-a="paste">다음</button>`
:`<p style="margin-top:12px"><b>${esc(chk?.name)}${chk?.g?'':' 님'}</b> 링크를 확인했습니다. 이 화면이 열린 상태에서 그대로 따라 해 주세요.</p>${AND?`<button class="btn k" id="ins" style="margin-top:20px" data-a="ins"${inst?'':' hidden'}>한 번에 설치하기</button>${/SamsungBrowser/.test(UA)?sam:chr}`:IOS?ios:`<p class="sub" style="margin-top:12px">휴대폰에서 이 주소를 열면 그 휴대폰에 맞는 방법만 나옵니다: <b>${location.host}/?app</b></p><h2>아이폰 (사파리)</h2>${ios}<h2>갤럭시 (삼성 인터넷)</h2>${sam}<h2>갤럭시 (크롬)</h2>${chr}`}<p class="sub">홈 화면에 남색 「총동 2027」 아이콘이 생깁니다. 내 이름으로 열리니 본인 휴대폰에만 넣어 주세요.</p><div class="row" style="margin-top:20px"><button class="btn" data-a="inweb">넣지 않고 바로 보기</button><button class="btn" data-a="other">링크 다시 넣기</button></div>`)}
function boot(){const h=location.hash,k=h.match(/^#([kg])=([0-9a-f]{48})$/),u=h.match(/^#setup=([0-9a-f]{48})$/);
if(k){if(APPQ()&&!ALONE)return appCheck(k[2],k[1]==='g');
setTok(k[2],k[1]==='g');
history.replaceState(null,'',location.pathname+'#year');return start()}
if(u){setup=u[1];$('nav').hidden=true;app.innerHTML=gate('관리자로 처음 들어오는 링크입니다. 한 번만 쓸 수 있으니 평소 쓰는 기기에서 눌러 주세요.')+'<button class="btn k" style="margin-top:20px" data-a="claim">관리자로 시작하기</button>';return}
try{tok=localStorage.getItem(TK)||'';gk=!tok;tok||=localStorage.getItem(GK)||''}catch{}
if(APPQ()&&!ALONE)return appPage();/* 기억된 링크가 다른 분 것일 수 있어 늘 자기 링크를 붙여 넣게 한다 */
if(tok)start();else{$('nav').hidden=true;app.innerHTML=gate('운영진 전용 화면입니다. 운영국장에게 받은 개인 링크로 들어와 주세요.')+PASTE}}
history.scrollRestoration='manual';
addEventListener('hashchange',e=>{if(/^#(k|g|setup)=/.test(location.hash))return boot();const was=new URL(e.oldURL).hash.slice(1)||'year',now=location.hash.slice(1)||'year';spot[was]=scrollY;just='';if($('#dlg').open)$('#dlg').close();dropNew(open);if(meta(now))tab=toTab||'tasks';toTab='';open=null;ned='';inf=false;nmReset();if(location.hash!=='#team')LOG=null;draw(1);if(meta(was)&&spot[now])scrollTo(0,spot[now])});
setInterval(pull,8000);addEventListener('focusout',()=>setTimeout(pull,300));document.addEventListener('visibilitychange',()=>pull());addEventListener('beforeunload',e=>{commit();if(queue.length||sending.length)e.preventDefault()});
boot();
