import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
const files=new Map([['/',['index.html','text/html']],['/panel',['panel.html','text/html']],['/landing.js',['landing.js','text/javascript']],['/panel.js',['panel.js','text/javascript']],['/panel.css',['panel.css','text/css']]].map(([url,[file,type]])=>[url,[readFileSync(new URL('./public/'+file,import.meta.url)),type]]));
const roles=['student','teacher','bachelor','admin'];
const now=()=>Date.now(), token=()=>randomBytes(24).toString('hex'), ttl=3*60*60*1000;
const seeds=[
 {id:'demo-kasr',subject:'Matematika',title:'Kasrni tushunish',body:'Butun 4 teng bo‘lakka bo‘linsa, bitta bo‘lak 1/4 bo‘ladi.',question:'8 teng bo‘lakdan 3 tasi olindi. Qaysi kasr mos?',answers:['3/8','8/3','3/5'],correct:0,explanation:'3 ta olingan bo‘lak suratda, jami 8 bo‘lak maxrajda yoziladi.',published:true},
 {id:'demo-algo',subject:'Informatika',title:'Algoritm',body:'Algoritm natijaga olib boruvchi tartiblangan buyruqlar.',question:'Qaysi biri ketma-ket ko‘rsatma?',answers:['Faqat choynak','Avval suv qaynat, keyin choy damla','Faqat choy rasmi'],correct:1,explanation:'Ikkinchi javobda bajariladigan qadamlar tartib bilan yozilgan.',published:true}
];
const tiny=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max;
const cap=400;
function publicLesson({correct,explanation,...p}){return p}
async function body(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw 415;
 let raw='';for await(const part of req){raw+=part;if(Buffer.byteLength(raw)>9500)throw 413}
 try{const value=JSON.parse(raw);if(!value||Array.isArray(value)||typeof value!=='object')throw 400;return value}catch{throw 400}
}
export function makeServer(){
 const spaces=new Map(), sessions=new Map();
 const server=createServer(async (req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  const out=(status,result)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(result))};
  const path=(req.url||'/').split('?')[0],get=req.method==='GET', post=req.method==='POST';
  if(get&&path==='/healthz')return out(200,{ok:true,mode:'isolated-trial',storage:'volatile'});
  if(get&&files.has(path)){const [data,type]=files.get(path);res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});return res.end(data)}
  const key=/(?:^|;\s*)xm_trial=([0-9a-f]{48})(?:;|$)/.exec(req.headers.cookie||'')?.[1];
  const old=sessions.get(key);
  const active=old&&old.space.until>now()?old:null;
  const secure=Boolean(process.env.RENDER||process.env.COOKIE_SECURE==='1');
  function roll(space,role){if(key)sessions.delete(key);const k=token();sessions.set(k,{space,role});res.setHeader('Set-Cookie','xm_trial='+k+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=10800'+(secure?'; Secure':''))}
  if(post&&req.headers['sec-fetch-site']&&!['same-origin','none'].includes(req.headers['sec-fetch-site']))return out(403,{error:'Ushbu manbaga ruxsat yo‘q.'});
  try{
   if(post&&path==='/api/start'){
    const b=await body(req);
    if(!roles.includes(b.role))throw 400;
    for(const [i,s] of spaces)if(s.until<now())spaces.delete(i);
    for(const [k,s] of sessions)if(s.space.until<now())sessions.delete(k);
    if(!active&&spaces.size>=cap)throw 429;
    const space=active?.space||{id:token(),until:now()+ttl,courses:structuredClone(seeds),results:{student:new Map(),bachelor:new Map()},works:[],audit:[]};
    spaces.set(space.id,space);
    if(space.audit.length<200)space.audit.push({type:'Kabinet ochildi',role:b.role,at:now()});
    roll(space,b.role);return out(200,{role:b.role});
   }
   if(post&&path==='/api/logout'){await body(req);if(old){sessions.delete(key);spaces.delete(old.space.id)}res.setHeader('Set-Cookie','xm_trial=; Path=/; SameSite=Strict; HttpOnly; Max-Age=0'+(secure?'; Secure':''));return out(200,{ok:true})}
   if(!active)return out(401,{error:'Avval sinov kabinetini oching.'});
   const {space,role}=active;
   if(get&&path==='/api/state'){
    let data={role,until:space.until};
    if(role==='teacher')data.courses=space.courses.filter(x=>!x.id.startsWith('demo-')).map(publicLesson);
    if(role==='student'||role==='bachelor'){data.courses=space.courses.filter(x=>x.published).map(publicLesson);data.results=Array.from(space.results[role].values());if(role==='bachelor')data.works=space.works}
    if(role==='admin'){data.counts={published:space.courses.filter(x=>x.published).length,drafts:space.courses.filter(x=>!x.published).length,results:space.results.student.size+space.results.bachelor.size};data.events=space.audit.slice(-20).reverse()}
    return out(200,data);
   }
   if(post&&path==='/api/course'){
    if(role!=='teacher')throw 403;
    const b=await body(req);
    if(!tiny(b.title,95)||!tiny(b.subject,45)||!tiny(b.body,1400)||!tiny(b.question,220)||!Array.isArray(b.answers)||b.answers.length!==3||!b.answers.every(x=>tiny(x,130))||!Number.isInteger(b.correct)||b.correct<0||b.correct>2||!tiny(b.explanation,320))throw 400;
    if(space.courses.length>=42)throw 429;
    const id=randomBytes(12).toString('hex');
    space.courses.push({id,title:b.title.trim(),subject:b.subject.trim(),body:b.body.trim(),question:b.question.trim(),answers:b.answers.map(x=>x.trim()),correct:b.correct,explanation:b.explanation.trim(),published:false});
    return out(201,{id})
   }
   if(post&&path==='/api/publish'){
    if(role!=='teacher')throw 403;const b=await body(req);const x=space.courses.find(c=>c.id===b.id&&!c.id.startsWith('demo-'));
    if(!x)throw 404;
    if(!x.published){x.published=true;if(space.audit.length<200)space.audit.push({type:'Dars nashr qilindi',role,at:now()})}
    return out(200,{ok:true})
   }
   if(post&&path==='/api/answer'){
    if(!['student','bachelor'].includes(role))throw 403;const b=await body(req),x=space.courses.find(c=>c.id===b.id&&c.published);if(!x)throw 404;
    if(!Number.isInteger(b.choice)||b.choice<0||b.choice>=x.answers.length)throw 400;
    const correct=b.choice===x.correct;if(correct)space.results[role].set(x.id,{id:x.id,title:x.title,at:now()});
    return out(200,{correct,explanation:correct?x.explanation:null})
   }
   if(post&&path==='/api/work'){
    if(role!=='bachelor')throw 403;const b=await body(req);
    if(!tiny(b.title,120)||!tiny(b.note,500))throw 400;
    if(space.works.length>=20)throw 429;
    space.works.unshift({title:b.title.trim(),note:b.note.trim(),at:now()});return out(201,{ok:true})
   }
   return out(404,{error:'Sahifa topilmadi.'})
  }catch(e){const code=typeof e==='number'?e:500;return out(code,{error:({400:'Maydonlarni to‘g‘ri to‘ldiring.',403:'Bu amal faol rolga ruxsat etilmagan.',404:'Material topilmadi.',413:'So‘rov juda katta.',415:'JSON talab qilinadi.',429:'Sinov limiti to‘ldi.'})[code]||'Serverda vaqtinchalik xato.'})}
 });
 server.requestTimeout=15000;
 return server
}
if(process.argv[1]&&new URL('file:'+process.argv[1]).href===import.meta.url) makeServer().listen(Number(process.env.PORT||4173),'0.0.0.0');
