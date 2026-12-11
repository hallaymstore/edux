
const lessons=[
 ['Matematika','Ulush va kasr','Butunning nechta qismi olinganini kasr bilan ifodalaymiz.','Butun 4 teng bo‘lakka bo‘linsa, bitta bo‘lak 1/4 bo‘ladi.','8 teng bo‘lakdan 3 tasi olindi. Qaysi kasr mos?',['3/8','8/3','3/5'],0,'3 suratda, jami 8 bo‘lak maxrajda yoziladi.'],
 ['Matematika','Foizni hisoblash','Sonning bir qismini foiz orqali topamiz.','25% bu 25/100, ya’ni to‘rtdan bir qism.','80 ning 25 foizi nechaga teng?',['25','20','40'],1,'80 ni 4 ga bo‘lsak, 20 chiqadi.'],
 ['Ingliz tili','Present Simple','Odat va takrorlanadigan ishlar haqida gapiramiz.','Present Simple’da he, she, it bilan oddiy fe’lga odatda -s qo‘shiladi.','She ___ books every day.',['read','reading','reads'],2,'She bilan reads ishlatiladi.'],
 ['Ingliz tili','A va an','Ot oldidagi artiklni talaffuzga qarab tanlaymiz.','Undosh tovush oldidan a, unli tovush oldidan an ishlatiladi.','Qaysi birikma to‘g‘ri?',['an apple','a apple','an book'],0,'Apple unli tovush bilan boshlanadi.'],
 ['Informatika','Algoritm','Vazifani aniq qadamlar bilan bajaramiz.','Algoritm — natijaga olib boruvchi tartiblangan buyruqlar.','Qaysi biri algoritmga misol?',['Faqat choynak','Avval suvni qaynat, keyin choy damla','Faqat choyning rasmi'],1,'Bu javobda ishni bajarish uchun ketma-ket qadamlar bor.'],
 ['Informatika','Fayl va papka','Fayllarni mavzu bo‘yicha tartiblashni o‘rganamiz.','Fayl ma’lumotni saqlaydi. Papka esa fayllarni bir joyda jamlashga yordam beradi.','Matematika darsiga oid fayllarni qayerga to‘plash ma’qul?',['Brauzer manzil satriga','Klaviaturaga','Matematika nomli papkaga'],2,'Bitta papkada yig‘ilgan mavzudosh fayllarni topish oson.']
];
const $=id=>document.getElementById(id);
function item(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
const simple=t=>t.toLocaleLowerCase().replace(/[’‘ʻ']/g,'').trim();
const dialog=$('lesson');dialog.setAttribute('aria-labelledby','topic');
function show(l){$('topic').textContent=l[1];$('rule').textContent=l[3];$('question').textContent=l[4];const a=$('answers');a.replaceChildren();$('feedback').textContent='';l[5].forEach((x,i)=>{const b=item('button',x);b.type='button';b.setAttribute('aria-pressed','false');b.onclick=()=>{if(i===l[6]){for(const c of a.children)c.disabled=true;b.setAttribute('aria-pressed','true');$('feedback').textContent='To‘g‘ri! '+l[7];dialog.querySelector('.dialog-close').focus()}else $('feedback').textContent='Yana urinib ko‘r.'};a.append(b)});dialog.showModal()}
function draw(){const cards=$('cards'),q=simple($('search').value),s=$('subject').value;cards.replaceChildren();for(const l of lessons){if((s&&s!==l[0])||!simple(l.slice(0,3).join(' ')).includes(q))continue;const a=item('article','','card'),b=item('button','Mashqni ochish','btn');b.setAttribute('aria-label',l[1]+' mashqini ochish');b.onclick=()=>show(l);a.append(item('span',l[0],'chip'),item('h3',l[1]),item('p',l[2]),b);cards.append(a)}$('empty').hidden=!!cards.children.length}
$('search').oninput=draw;$('subject').onchange=draw;draw();
