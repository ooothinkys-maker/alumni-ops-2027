// 시험 화면을 내 컴퓨터에서 여는 작은 서버: npm start 뒤 http://localhost:3000
import http from 'node:http';import{readFile}from'node:fs/promises';import{fileURLToPath}from'node:url';
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png',json:'application/json'};
export const serve=port=>new Promise(ok=>{const s=http.createServer(async(q,r)=>{const p=new URL(q.url,'http://x').pathname,f=p==='/'?'index.html':p.slice(1);if(!/^[\w.-]+$/.test(f)){r.writeHead(404);return r.end()}try{const b=await readFile(new URL('../public/'+f,import.meta.url));r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(b)}catch{r.writeHead(404);r.end()}});s.listen(port,'127.0.0.1',()=>ok(s))});
if(process.argv[1]===fileURLToPath(import.meta.url)){await serve(+process.env.PORT||3000);console.log('http://localhost:3000')}
