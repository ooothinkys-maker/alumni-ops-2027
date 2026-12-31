// 휴대폰 시험: 아이폰(사파리 엔진)과 갤럭시(크롬 엔진) 크기로 모든 메뉴를 열어 칸이 겹치거나 삐져나오지 않는지 본다
// 사파리 엔진 넣기: npx playwright install webkit (없으면 갤럭시만 본다). 실제 휴대폰을 대신하지는 않는다
import{chromium,webkit,devices as D}from'playwright';import{serve}from'./serve.mjs';
const srv=await serve(0),U=`http://127.0.0.1:${srv.address().port}/`,bad=new Map(),add=(k,w)=>(bad.get(k)||bad.set(k,new Set).get(k)).add(w);
const look=()=>{const out=[],vis=x=>{const r=x.getBoundingClientRect();return r.width>1&&r.height>1&&getComputedStyle(x).visibility!=='hidden'},nm=x=>(x.getAttribute('aria-label')||x.textContent.trim()||x.placeholder||x.className||'').slice(0,24)+'<'+x.tagName+'>',R=x=>x.getBoundingClientRect();
const box=document.querySelector('dialog[open]')||document.querySelector('#app'),F=[...box.querySelectorAll('input,select,textarea,button,a')].filter(vis).map(x=>[x,R(x)]);
for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){const[a,A]=F[i],[z,Z]=F[j];if(a.contains(z)||z.contains(a))continue;
if(Math.min(A.right,Z.right)-Math.max(A.left,Z.left)>2&&Math.min(A.bottom,Z.bottom)-Math.max(A.top,Z.top)>2)out.push('겹침: '+nm(a)+' / '+nm(z));
if(/INPUT|SELECT/.test(a.tagName)&&/INPUT|SELECT/.test(z.tagName)&&a.type!=='checkbox'&&Math.abs(A.top-Z.top)<12&&Math.abs(A.height-Z.height)>1.5)out.push('높이 다름: '+nm(a)+' / '+nm(z))}
for(const[x,r]of F){if(/INPUT|SELECT/.test(x.tagName)&&r.right>R(x.parentElement).right+1.5)out.push('칸 밖으로 나감: '+nm(x));if(x.tagName==='BUTTON'&&x.scrollWidth>x.clientWidth+2)out.push('글 잘림: '+nm(x));
/* 아이폰은 날짜 칸을 자기 방식으로 그려 옆 칸을 덮는다. 우리 모양을 쓰는지 본다 */if(x.type==='date'&&getComputedStyle(x).appearance!=='none')out.push('날짜 칸이 휴대폰 기본 모양임')}
for(const x of box.querySelectorAll('.sum b'))if(vis(x)&&R(x).height>parseFloat(getComputedStyle(x).fontSize)*2.2)out.push('금액이 두 줄로 나뉨: '+nm(x));if(document.documentElement.scrollWidth>innerWidth)out.push('화면이 옆으로 넘침');return[...new Set(out)]};
const run=async(b,n,dv)=>{const p=await(await b.newContext({...dv})).newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>add('오류: '+e.message.slice(0,120),n));
const chk=async w=>{for(const l of await p.evaluate(look))add(w+' '+l,n)},go=async h=>{await p.evaluate(v=>{location.hash=v},h);await p.waitForTimeout(90)},wait=()=>p.waitForTimeout(60);
await p.goto(U+'?as=admin');await p.waitForSelector('nav:not([hidden])');await p.evaluate(()=>document.querySelector('#nag').close());
for(const m of['year','team','ask','docs']){await go(m);await p.evaluate(()=>{for(const x of['c1','c2','c3','b1','b2','b3','b4','b5','cond','cond14'])gO.add(x);draw()});if(m==='docs')await p.click('[data-a=upo]');await wait();await chk(m)}
await go('team');await p.locator('[data-a=dm]').first().click();await p.waitForTimeout(200);await chk('메시지');await p.evaluate(()=>document.querySelector('dialog[open]')?.close());
await go('budget');for(const v of['bud','use','fee']){await p.click(`[data-a=bv][data-v=${v}]`);await wait();if(v!=='bud')await p.locator(v==='use'?'[data-a=exo]':'[data-a=nmt]').first().click();await chk('예산 '+v)}
await go('todo');await p.locator('[data-a=gall]').first().click();await p.locator('#app [data-a=open]').first().click();await wait();await chk('할 일');
const E=await p.evaluate(()=>[S.ev.find(e=>e.common).id,...S.ev.filter(e=>!e.common).slice(0,2).map(e=>e.id),...S.ev.filter(e=>e.own).slice(0,1).map(e=>e.id)]);
for(const e of E){await go(e);await p.evaluate(()=>{inf=true;draw()});for(const v of await p.locator('[data-a=tab]').evaluateAll(L=>L.map(x=>x.dataset.v))){await p.click(`[data-a=tab][data-v=${v}]`);await wait();if(v==='tasks'&&await p.locator('#app [data-a=open]').count())await p.locator('#app [data-a=open]').first().click();await chk('행사 '+v)}}
await p.context().close()};
const wide=(d,w,h)=>({...D[d],viewport:{width:w,height:h}});
const SET=[['아이폰',webkit,{},[...['iPhone SE (3rd gen)','iPhone 15','iPhone 15 Pro Max','iPhone 15 Pro landscape','iPad Mini'].map(n=>[n,D[n]]),['펼친 아이폰',wide('iPhone 15',960,680)]]],['갤럭시',chromium,process.env.CHROME?{channel:'chrome'}:{},[...['Galaxy S9+','Galaxy S24','Galaxy A55','Galaxy S24 landscape'].map(n=>[n,D[n]]),['펼친 갤럭시',wide('Galaxy S24',768,884)]]]];
for(const[n,eng,o,L]of SET){let b;try{b=await eng.launch(o)}catch(e){if(n==='아이폰'&&/Executable doesn't exist/.test(e.message)){console.log('건너뜀  아이폰: 사파리 엔진이 없음 (npx playwright install webkit)');continue}throw e}
await Promise.all(L.map(([m,d])=>run(b,m,d).catch(e=>add('끝까지 못 봄: '+e.message.split('\n')[0],m))));await b.close();console.log('봄 ',n,L.map(x=>x[0]).join(', '))}
for(const[k,v]of bad)console.log('실패 ',k,'—',[...v].join(', '));console.log(bad.size?`휴대폰 시험 실패 ${bad.size}개`:'휴대폰 시험 모두 통과');srv.close();process.exit(bad.size?1:0);
