'use strict';
const $=id=>document.getElementById(id), root=$('content'), labels={student:'O‘quvchi',teacher:'O‘qituvchi',bachelor:'Bakalavr',admin:'Admin'};
let busy=false, app=null;
function el(tag,t,cls){const x=document.createElement(tag);if(t!==undefined)x.textContent=t;if(cls)x.className=cls;return x}
function beat(t){$('status').textContent=t||''}
async function api(path,value){const r=await fetch('/api/'+path,value===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});const d=await r.json();if(!r.ok){const e=new Error(d.error);e.code=r.status;throw e}return d}
function button(t,fn,cls){const b=el('button',t,cls);b.type='button';b.onclick=()=>run(fn);return b}
async function run(fn){if(busy)return;busy=true;beat('');try{await fn()}catch(e){beat(e.message||'Tarmoq ulanmagan.')}finally{busy=false}}
function pane(title,description){const x=el('section',undefined,'panel');x.append(el('h2',title));if(description)x.append(el('p',description,'note'));return x}
function field(label,n,opts={}){const t=el('label',label);const f=el(opts.area?'textarea':opts.select?'select':'input');f.name=n;f.required=true;if(opts.max)f.maxLength=opts.max;if(opts.select)for(const [i,s] of opts.select.entries()){const a=el('option',s);a.value=i;f.append(a)}t.append(f);return t}
function submit(t){return el('button',t,'primary')}
function read(c){
 const q=$('question'), d=$('lesson'), ans=el('div',undefined,'choices'), status=el('p');status.setAttribute('role','status');
 q.replaceChildren();const h=el('h2',c.title);h.id='lesson-title';q.append(h,el('p',c.body,'reading'),el('h3',c.question),ans,status);
 c.answers.forEach((x,i)=>ans.append(button(x,async()=>{const a=await api('answer',{id:c.id,choice:i});status.textContent=a.correct?'To‘g‘ri! '+a.explanation:'Yana urinib ko‘r.';if(a.correct){for(const child of ans.children)child.disabled=true;await refresh()}})));
 d.showModal()
}
function listCourses(data){const area=pane('Ochiq darslar','Mavzuni tanla va savolga javob ber.');const s=el('input');s.placeholder='Dars qidirish';s.setAttribute('aria-label','Dars qidirish');const list=el('div');
 const draw=()=>{const q=s.value.toLowerCase().trim();list.replaceChildren();for(const c of data.filter(x=>(x.title+' '+x.subject).toLowerCase().includes(q))){const row=el('article',undefined,'card');row.append(el('p',c.subject,'tag'),el('h3',c.title),button('Darsni ochish',()=>read(c)));list.append(row)}if(!list.children.length)list.append(el('p','Dars topilmadi.'))};
 s.oninput=draw;draw();area.append(s,list);return area}
function results(data){const x=pane('Natijalar');if(!data.length)x.append(el('p','Hali yakunlangan dars yo‘q.','note'));for(const r of data)x.append(el('p','✓ '+r.title,'event'));return x}
function teacher(a){const container=el('div',undefined,'split'), x=pane('Dars yaratish','Avval qoralama sifatida saqlanadi. Namuna matn yozing.'), f=el('form'); f.append(field('Fan','subject',{max:45}),field('Sarlavha','title',{max:95}),field('Dars matni','body',{area:true,max:1400}),field('Savol','question',{max:220}),...['1','2','3'].map(n=>field(n+'-javob','a'+n,{max:130})),field('To‘g‘ri javob','correct',{select:['1-javob','2-javob','3-javob']}),field('Javob izohi','explanation',{max:320}),submit('Qoralama saqlash'));
 f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));run(async()=>{await api('course',{...v,answers:[v.a1,v.a2,v.a3],correct:Number(v.correct)});await refresh();beat('Qoralama saqlandi.')})};x.append(f);
 const z=pane('Darslarim');if(!a.courses.length)z.append(el('p','Hali dars yaratilmagan.','note'));for(const c of a.courses){const y=el('article',undefined,'card');y.append(el('h3',c.title),el('p',c.published?'Nashrda':'Qoralama','tag'));if(!c.published)y.append(button('Darsni nashr qilish',async()=>{await api('publish',{id:c.id});await refresh();beat('Dars shu sinovdagi o‘quvchi va bakalavr kabinetlariga chiqdi.')},'primary'));z.append(y)}container.append(x,z);return container}
function portfolio(a){const p=pane('Portfolio','Bu qaydlar boshqa sinovchilarga ko‘rinmaydi.'),f=el('form');f.append(field('Loyiha nomi','title',{max:120}),field('Qisqa izoh','note',{max:500,area:true}),submit('Portfolioga qo‘shish'));f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));run(async()=>{await api('work',v);await refresh();beat('Portfolio yozuvi saqlandi.')})};p.append(f);for(const work of a.works){const c=el('article',undefined,'card');c.append(el('h3',work.title),el('p',work.note));p.append(c)}return p}
function admin(a){const p=pane('Sinov statistikasi','Faqat shu sinovdagi umumiy sonlar. Shaxsiy natija va yozuvlar bu panelda ko‘rinmaydi.'), cards=el('div',undefined,'stats');for(const [label,count] of [['Nashrdagi dars',a.counts.published],['Qoralama',a.counts.drafts],['Yakunlangan mashq',a.counts.results]]){const c=el('div',undefined,'card');c.append(el('div',count,'big'),el('p',label));cards.append(c)}p.append(cards);const h=pane('Amallar jurnali');for(const event of a.events)h.append(el('p',event.type+' · '+labels[event.role]+' · '+new Date(event.at).toLocaleTimeString('uz-UZ',{timeZone:'Asia/Tashkent'}),'event'));return [p,h]}
function draw(){const a=app;$('title').textContent=a?labels[a.role]+' kabineti':'Kabinetni tanla';$('exit').hidden=!a;root.replaceChildren();
 for(const b of document.querySelectorAll('[data-role]'))b.setAttribute('aria-pressed',String(b.dataset.role===a?.role));
 if(!a){root.append(pane('Qanday sinab ko‘riladi?','O‘qituvchi kabinetida dars yarat va nashr qil. Keyin O‘quvchi kabinetida uni ochib, savolga javob ber.'));return}
 if(a.role==='teacher')root.append(teacher(a));else if(a.role==='admin')root.append(...admin(a));else{const g=el('div',undefined,'split');g.append(listCourses(a.courses),results(a.results));root.append(g);if(a.role==='bachelor')root.append(portfolio(a))}
}
async function refresh(){try{app=await api('state')}catch(e){if(e.code!==401)throw e;app=null}draw()}
for(const b of document.querySelectorAll('[data-role]'))b.onclick=()=>run(async()=>{await api('start',{role:b.dataset.role});await refresh()});
$('exit').onclick=()=>{if(window.confirm('Sinov kabineti va undagi namuna yozuvlari yopilsinmi?'))run(async()=>{await api('logout',{});await refresh();beat('Sinov tugatildi.')})};
run(refresh);
