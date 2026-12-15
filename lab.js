const root=document.querySelector('#root'), err=document.querySelector('#error')
const names=['Большие отступы','Синий заголовок и номера','Группировка рамками','Полужирные глаголы','Чередование регистра','Поясняющий рисунок','Поля для галочек','Шкала прогресса','OpenDyslexic','EasyType Focus']
const num=n=>String(n).padStart(2,'0')
const logo='<a class="brand" href="'+new URL('./',import.meta.url)+'"><svg viewBox="0 0 36 36" width="32" height="32"><path fill="#116557" d="M1 7 35 1 11 35z"/><path fill="#86c8ac" d="M1 7 18 19 35 1z"/><path fill="#ed754a" d="m18 19 13 10 4-28z"/></svg>Лист</a>'

const base=new URL('./',import.meta.url)
const page=location.pathname.slice(base.pathname.length).split('/')[0]
const header=()=>'<header>'+logo+'<nav><a href="'+base+'preview/">Макеты</a><a href="'+base+'study/">Пройти</a></nav></header>'
const key='list-paper-demo.v2'
let state
try{state=JSON.parse(sessionStorage.getItem(key))}catch{}
const tasks=[
  {
    "title": "Какой мост прочнее?",
    "materials": "Два листа А4, две одинаковые книги и десять одинаковых монет.",
    "steps": [
      "Поставьте книги в 15 см друг от друга.",
      "Положите ровный лист на обе книги.",
      "Кладите монеты по одной в центр. Считайте только те, что лист выдержал без касания стола.",
      "Сложите второй лист гармошкой. Направьте сгибы от книги к книге. Повторите опыт.",
      "Сравните число монет на двух мостах."
    ],
    "questions": [
      [
        "Как направить сгибы моста?",
        "Поперёк пролёта",
        "От книги к книге",
        "По диагонали"
      ],
      [
        "Куда класть монеты?",
        "В центр листа",
        "На его край",
        "На книги"
      ],
      [
        "На четвёртой монете лист коснулся стола. Какое число записать?",
        "4",
        "5",
        "3"
      ]
    ]
  },
  {
    "title": "Какая башня устойчивее?",
    "materials": "Два листа А4, скотч, открытка и десять монет.",
    "steps": [
      "Сверните первый лист в широкую трубку.",
      "Склейте края скотчем. Поставьте трубку.",
      "Накройте её открыткой. Кладите в центр по монете. Считайте только монеты, при которых башня ещё стоит.",
      "Сверните второй лист в узкую трубку той же высоты. Повторите опыт.",
      "Сравните число монет на башнях."
    ],
    "questions": [
      [
        "Как соединить края листа?",
        "Скотчем",
        "Ниткой",
        "Скрепками"
      ],
      [
        "Что сохранить у второй башни?",
        "Ширину",
        "Число витков",
        "Высоту"
      ],
      [
        "На шестой монете башня упала. Какое число записать?",
        "6",
        "5",
        "7"
      ]
    ]
  },
  {
    "title": "Какой лист падает дольше?",
    "materials": "Два листа А4, линейка и секундомер.",
    "steps": [
      "Отмерьте линейкой 1 м от пола. Отметьте высоту.",
      "Поднимите ровный лист до метки. Держите его горизонтально.",
      "Отпустите лист без толчка. Запишите время до первого касания пола.",
      "Сомните второй лист в шар. Повторите опыт с той же высоты.",
      "Сравните время падения листов."
    ],
    "questions": [
      [
        "Как подготовить второй лист?",
        "Сложить вдвое",
        "Свернуть в трубку",
        "Смять в шар"
      ],
      [
        "С какой высоты отпустить шар?",
        "2 м",
        "1 м",
        "50 см"
      ],
      [
        "Лист коснулся пола через 2 с и замер через 3 с. Что записать?",
        "2 с",
        "3 с",
        "1 с"
      ]
    ]
  },
  {
    "title": "Какой лист скользит дальше?",
    "materials": "Два листа А4, папка, книга и линейка.",
    "steps": [
      "Положите один край жёсткой папки на книгу, другой на стол.",
      "Сложите лист пополам. Положите его у верхнего края папки.",
      "Отпустите лист без толчка. После остановки измерьте путь от низа папки до переднего края листа.",
      "Сложите второй лист вчетверо. Повторите опыт.",
      "Сравните расстояния в сантиметрах."
    ],
    "questions": [
      [
        "Как сложить второй лист?",
        "Пополам",
        "Вчетверо",
        "Гармошкой"
      ],
      [
        "Откуда измерять путь?",
        "От края книги",
        "От верха папки",
        "От низа папки"
      ],
      [
        "Передний край в 25 см от низа папки, задний в 10 см. Что записать?",
        "25 см",
        "10 см",
        "15 см"
      ]
    ]
  }
]
function shuffle(n){
 const a=Array.from({length:n},(_,i)=>i)
 for(let i=n-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const artwork=`<svg class="art" viewBox="0 0 440 400" aria-hidden="true">
<defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#87b6a4"/></pattern></defs>
<rect width="440" height="400" fill="url(#grid)"/><circle cx="307" cy="107" r="54" fill="#ff996d"/>
<path d="M43 280 333 214 409 277 129 350Z" fill="#b9ddcd"/>
<path d="M65 241 140 223 194 255 118 278Z" fill="#fff"/><path d="M65 241 118 278V316L65 278Z" fill="#318678"/><path d="M118 278 194 255V293L118 316Z" fill="#105b52"/>
<path d="M257 203 328 183 386 216 311 237Z" fill="#fff"/><path d="M257 203 311 237V275L257 239Z" fill="#318678"/><path d="M311 237 386 216V254L311 275Z" fill="#105b52"/>
<path d="M57 217 316 154 399 204 136 269Z" fill="#fffef7" stroke="#286f64" stroke-width="1.5"/>
${[0,1,2,3].map(i=>`<g transform="translate(${i*20} ${i*13})"><path d="M57 217 66 242 326 179 316 154Z" fill="#67ac99"/><path d="M57 217 66 242 77 230" fill="none" stroke="#174d45" stroke-width="2"/></g>`).join('')}
<g fill="#ffd8a4" stroke="#b65530" stroke-width="1.5">${[0,1,2,3].map(i=>`<ellipse cx="227" cy="${193-i*7}" rx="29" ry="12"/>`).join('')}</g>
<path d="M86 134 Q147 67 204 125 M190 122 205 126 202 111" fill="none" stroke="#267366" stroke-width="2" stroke-dasharray="5 5"/></svg>`
const neutral=`<svg class="art" viewBox="0 0 440 400" aria-hidden="true">
<circle cx="285" cy="122" r="85" fill="#ff996d"/>
<path d="M37 239C-3 383 241 377 165 293S28 299 47 324 146 356 217 201" fill="none" stroke="#277467" stroke-width="2" stroke-dasharray="6 6"/>
<path d="M24 161 407 67 219 313 171 207Z" fill="#fffef9"/>
<path d="M24 161 407 67 171 207Z" fill="#75b9a2"/>
<path d="M171 207 407 67 197 232 179 289Z" fill="#116557"/>
<path d="M179 289 197 232 219 313Z" fill="#479784"/></svg>`
function home(){
 root.innerHTML=header()+`<section class="hero"><div><small>Демонстрация</small><h1>Опыты<br>с бумагой</h1><p>Прочитайте четыре короткие инструкции и ответьте на вопросы после каждой. Опыты выполнять не нужно. Ответы не сохраняются.</p><button id="begin">${state?'Продолжить':'Начать'} <span>→</span></button></div>${page==='study'?neutral:artwork}</section>
 <div class="strip">${['4 задания','3 вопроса к каждому','Без ограничения времени'].map((s,i)=>`<div><b>${num(i+1)}</b>${s}</div>`).join('')}</div>
 ${page==='study'?'':'<footer>Для проверки оформления <a href="preview/">откройте все 10 макетов ↗</a></footer>'}`
 document.querySelector('#begin').onclick=()=>{

 if(!state)state={rev:0,order:shuffle(4),layouts:shuffle(10).slice(0,4)}
 location.hash='study'
 }
}
const diagrams=[
 '<path d="M8 60h65v20H8zM186 60h65v20h-65zM32 60l9-12h168l-9 12zM41 48l1-5h168l-1 5M42 43l9-12h168l-9 12M51 31l1-5h168l-1 5M52 26l9-12h168l-9 12M200 60l9-12 1-5 9-12 1-5 9-12"/>',
 '<path d="M50 25v50q30 16 60 0V25M174 25v50q14 10 28 0V25M26 25h108v-9H26zM139 25h97v-9h-97z"/>',
 '<path d="M16 17h82l14 9H30zM173 11l15 5 6-7 12 14-7 10-19-1-8-10zM63 40v30l-7-8m7 8 7-8m118-22v30l-7-8m7 8 7-8M12 82h230"/>',
 '<path d="M8 80h240M14 80V43h45v37M42 43l138 36M48 44l2-8 39 10-2 8M49 40l39 10M138 51l20 6-5-8m5 8-9 3"/>'
]
function paper(t,l){
 const task=tasks[t]
 const steps=task.steps.map((s,i)=>{
 let [word,...rest]=s.split(' ')
 if(l===5)word=[...word].map((c,k)=>k%2?c.toLowerCase():c.toUpperCase()).join('')
 const mark=l===7?'<i aria-hidden="true"></i>':l===8?'<i aria-hidden="true">'+Array.from({length:5},(_,k)=>k<=i?'<b></b>':'<em></em>').join('')+'</i>':''
 return `<div class="step"><span class="number">${mark}${i+1}.</span><div>${l===4?'<b>'+word+'</b>':word} ${rest.join(' ')}</div></div>`
 })
 if(l===6)steps[3]+=`<svg class="diagram" viewBox="0 0 260 95" role="img" aria-label="Схема опыта" stroke="currentColor" stroke-width="2.4" fill="none">${diagrams[t]}</svg>`
 return `<article class="paper l${l}"><h2>${task.title}</h2><p>${task.materials}</p>${[steps.slice(0,2),steps.slice(2,4),steps.slice(4)].map(g=>'<div class="group">'+g.join('')+'</div>').join('')}</article>`
}
function preview(){
 const params=new URLSearchParams(location.search)
 let t=Math.min(3,Math.max(0,Number(params.get('task'))|0)),l=Math.min(10,Math.max(1,Number(params.get('layout'))|0))
 function show(){
 history.replaceState(null,'','?task='+t+'&layout='+l)
 root.innerHTML=header()+`<div class="preview"><aside><small>Просмотр без записи</small><h1>Макеты</h1><select aria-label="Задание" id="task">${tasks.map((v,i)=>`<option value="${i}" ${i===t?'selected':''}>${v.title}</option>`).join('')}</select><div class="list">${names.map((n,i)=>`<button data-l="${i+1}" aria-pressed="${l===i+1}"><b>${num(i+1)}</b>${n}</button>`).join('')}</div><select aria-label="Макет" id="layout">${names.map((n,i)=>`<option value="${i+1}" ${l===i+1?'selected':''}>${num(i+1)} · ${n}</option>`).join('')}</select></aside><div class="sheet">${paper(t,l)}<div class="actions"><button id="prev" class="light">←</button><span>${num(l)} / 10</span><button id="next">Далее →</button></div></div></div>`
 root.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{l=+b.dataset.l;show()})
 root.querySelector('#task').onchange=e=>{t=+e.target.value;show()}
 root.querySelector('#layout').onchange=e=>{l=+e.target.value;show()}
 root.querySelector('#prev').onclick=()=>{l=(l+8)%10+1;show()}
 root.querySelector('#next').onclick=()=>{l=l%10+1;show()}
 }
 show()
}

function send(){
 state.rev++
 render()
}
async function render(){
 try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}
 const {rev,order,layouts}=state,stage=rev%5,pos=Math.floor(rev/5)
 const task=order[pos],layout=layouts[pos]+1
 window.scrollTo(0,0)
 if(rev===20){
  state=null
  try{sessionStorage.removeItem(key)}catch{}
  root.innerHTML=header()+'<section class="sheet finish"><small>4 из 4</small><h1>Спасибо за участие!</h1><p>Демонстрация завершена. Ответы никуда не отправлялись.</p><a href="'+base+'preview/">Посмотреть все макеты →</a></section>'
  return
 }
 const head=`<div class="stepbar"><strong>Задание ${pos+1} из 4</strong><progress value="${pos+1}" max="4"></progress></div>`
 if(!stage){
 root.innerHTML=`<section class="sheet run reading">${head}${paper(task,layout)}<button disabled id="ready">Готов →</button></section>`
 const ready=root.querySelector('#ready')
 ready.getBoundingClientRect()
 await document.fonts.ready

 ready.disabled=false
 ready.onclick=send
 return
 }
 const [prompt,...options]=stage===1?['Какой шаг вы прочитали последним целиком?','Ни одного','1','2','3','4','5']:tasks[task].questions[stage-2]
 root.innerHTML=`<section class="sheet run question">${head}<small>${stage===1?'После чтения':'Вопрос '+(stage-1)+' из 3'}</small><h2>${prompt}</h2><div class="choices ${stage===1?'recall':''}">${options.map((o,i)=>`<button class="light" data-answer="${i}">${o}</button>`).join('')}</div>${stage>1?'<button class="link">Открыть инструкцию</button>':''}</section>`
 if(stage>1){

 root.querySelector('.link').onclick=()=>{
 root.innerHTML='<section class="sheet run">'+paper(task,layout)+'<button>К вопросу</button></section>'
 root.querySelector('button').onclick=render
 }
 }

 root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=e=>{
  if(e.detail<=1)send()
 })
}
function route(){
 if(page==='preview')return preview()
 if(location.hash==='#study'&&state)return render()
 home()
}
window.onhashchange=route
route()

