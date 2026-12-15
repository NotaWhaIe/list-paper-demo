const currentUrl='https://script.google.com/macros/s/AKfycbzFRS7v28J-RuiZqHpCxhCK_sIHoIFXiZVtUWqHWNF1g8_-JXZ-oFxnrb7Chtvftu_8LA/exec'
import {report} from './report.js?v=13'
const root=document.querySelector('#root'), err=document.querySelector('#error')
const names=['Большие отступы','Синий заголовок и номера','Группировка рамками','Полужирные глаголы','Чередование регистра','Поясняющий рисунок','Поля для галочек','Шкала прогресса','OpenDyslexic','EasyType Focus']
const num=n=>String(n).padStart(2,'0')
const logo=()=>'<a class="brand" href="'+base.href+check+'"><svg viewBox="0 0 36 36" width="32" height="32"><path fill="#116557" d="M1 7 35 1 11 35z"/><path fill="#86c8ac" d="M1 7 18 19 35 1z"/><path fill="#ed754a" d="m18 19 13 10 4-28z"/></svg>Лист</a>'
const base=new URL('./',import.meta.url)
const page=location.pathname.slice(base.pathname.length).split('/')[0]
const test=new URLSearchParams(location.search).has('check')
const check=test?'?check':''
const results=base+'admin/'+check
const header=()=>`<header>${logo()}${test?'<small>Проверка</small>':''}
<nav><a href="${base}${check}" ${!page||page==='study'?'aria-current="page"':''}>Пройти</a>
<a href="${results}" ${page==='admin'?'aria-current="page"':''}>Результаты</a></nav></header>`
const prefix='paper.study.v10.'+(test?'test.':'')
const archive=page==='admin'&&new URLSearchParams(location.search).has('archive')
const userKey=prefix+'current'
let scrolled=false,state,token=localStorage.getItem(userKey),busy=false,overflow=false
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
  },
  {
    "title": "Какая полоска намокнет выше?",
    "materials": "Салфетка, лист А4, вода, стакан и линейка.",
    "steps": [
      "Вырежьте из салфетки и бумаги полоски 3 на 15 см.",
      "Налейте воду в стакан. Опустите край салфетки на 1 см в воду.",
      "Подождите минуту. Измерьте высоту мокрой части над водой.",
      "Опустите бумажную полоску на ту же глубину. Повторите замер через минуту.",
      "Сравните высоту подъёма воды."
    ],
    "questions": [
      [
        "Когда измерять высоту?",
        "Через минуту",
        "Через две минуты",
        "Сразу"
      ],
      [
        "Как глубоко опустить бумагу?",
        "3 см",
        "15 см",
        "1 см"
      ],
      [
        "Над водой намокло 4 см, под водой ещё 1 см. Что записать?",
        "5 см",
        "4 см",
        "3 см"
      ]
    ]
  },
  {
    "title": "Какой веер сдвинет шарик дальше?",
    "materials": "Два листа А4, кусочек ваты и линейка.",
    "steps": [
      "Скатайте из ваты шарик. Отметьте старт на столе.",
      "Сложите лист пополам. Поставьте шарик на старт.",
      "Взмахните листом один раз с расстояния 10 см. Измерьте путь от старта до центра шарика.",
      "Сложите второй лист вчетверо. Верните шарик на старт и повторите опыт.",
      "Сравните пути в сантиметрах."
    ],
    "questions": [
      [
        "Сколько раз взмахнуть листом?",
        "Два",
        "Три",
        "Один"
      ],
      [
        "Как сложить второй лист?",
        "Вчетверо",
        "Пополам",
        "Гармошкой"
      ],
      [
        "Центр шарика в 8 см от старта, ближний край в 7 см. Что записать?",
        "7 см",
        "8 см",
        "1 см"
      ]
    ]
  },
  {
    "title": "Какое кольцо шире?",
    "materials": "Лист А4, ножницы, скотч и линейка.",
    "steps": [
      "Вырежьте две полоски длиной 20 см и шириной 3 см.",
      "Сверните первую в кольцо. Наложите концы друг на друга на 2 см и склейте.",
      "Измерьте ширину кольца через центр от края до края.",
      "Сделайте второе кольцо с нахлёстом 5 см. Повторите замер.",
      "Сравните ширину двух колец."
    ],
    "questions": [
      [
        "Как соединить концы полоски?",
        "Встык",
        "Внахлёст",
        "Завязать узлом"
      ],
      [
        "Какой нахлёст у второго кольца?",
        "2 см",
        "5 см",
        "3 см"
      ],
      [
        "От центра до края 3 см. Какая ширина всего кольца?",
        "6 см",
        "3 см",
        "9 см"
      ]
    ]
  },
  {
    "title": "Какая цепочка длиннее?",
    "materials": "Лист А4, ножницы, клей и линейка.",
    "steps": [
      "Нарежьте шесть одинаковых полосок бумаги.",
      "Склейте цепочку из трёх колец. В каждом кольце концы перекрываются на 1 см.",
      "Вытяните цепочку на столе. Измерьте длину между её крайними точками.",
      "Соберите вторую цепочку из трёх колец с нахлёстом 2 см. Повторите замер.",
      "Сравните длины цепочек."
    ],
    "questions": [
      [
        "Сколько колец в каждой цепочке?",
        "Три",
        "Два",
        "Шесть"
      ],
      [
        "Какой нахлёст во второй цепочке?",
        "1 см",
        "2 см",
        "3 см"
      ],
      [
        "Края цепочки на отметках 2 и 14 см. Какова её длина?",
        "14 см",
        "16 см",
        "12 см"
      ]
    ]
  },
  {
    "title": "Какая тень длиннее?",
    "materials": "Лист А4, ножницы, пластилин, фонарик и линейка.",
    "steps": [
      "Вырежьте из бумаги два квадрата со сторонами 4 и 8 см.",
      "Закрепите малый квадрат на столе вертикально.",
      "Посветите сбоку. Измерьте тень от основания квадрата до её конца.",
      "Замените малый квадрат большим. Не двигайте фонарик. Повторите замер.",
      "Сравните длины теней."
    ],
    "questions": [
      [
        "Как поставить квадрат?",
        "Плашмя",
        "Под углом",
        "Вертикально"
      ],
      [
        "Что оставить на месте?",
        "Фонарик",
        "Малый квадрат",
        "Линейку"
      ],
      [
        "Основание на отметке 3 см, конец тени на 12 см. Какова длина тени?",
        "12 см",
        "15 см",
        "9 см"
      ]
    ]
  },
  {
    "title": "Какая полоска прогнётся меньше?",
    "materials": "Две полоски бумаги, книга, скрепка и линейка.",
    "steps": [
      "Прижмите полоску книгой. Оставьте 8 см за краем стола.",
      "Измерьте высоту свободного конца над полом.",
      "Повесьте на конец скрепку. Снова измерьте высоту. Вычтите её из первой.",
      "Сложите вторую полоску вдоль пополам. Повторите опыт, оставив те же 8 см за краем стола.",
      "Сравните прогибы полосок."
    ],
    "questions": [
      [
        "Что подвесить к полоске?",
        "Монету",
        "Скрепку",
        "Ключ"
      ],
      [
        "Сколько оставить за краем стола?",
        "4 см",
        "6 см",
        "8 см"
      ],
      [
        "Высота уменьшилась с 75 до 72 см. Какой прогиб записать?",
        "3 см",
        "72 см",
        "75 см"
      ]
    ]
  }
]
const fail=e=>{err.hidden=false;err.textContent=e.message+' ';const retry=document.createElement('button');retry.textContent='Повторить';retry.onclick=()=>location.reload();err.append(retry)}
async function request(data){
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),35000)
 try{
 const res=await fetch(currentUrl,{
 method:'POST',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
 body:JSON.stringify({...data,test,series:10}),keepalive:true})
 const result=await res.json()
 if(!res.ok||result.error)throw Object.assign(new Error(result.error||'Ошибка сервера'),{status:result.status})
 return result
 }catch(e){
 if(e.status)throw e
 throw new Error('Не удалось подтвердить запись. Проверьте сеть и повторите отправку.')
 }finally{clearTimeout(timeout)}
}
async function api(){
 for(let i=0;i<2;i++){
   try{
     const res=await fetch(currentUrl+'?check='+Number(test)+'&archive='+Number(archive),{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000)})
     const json=await res.json()
     if(Array.isArray(json.rows))return json.rows
   }catch{}
 }
 throw new Error('Не удалось загрузить результаты.')
}
const neutral=`<svg class="art" viewBox="0 0 440 400" aria-hidden="true">
<circle cx="285" cy="122" r="85" fill="#ff996d"/>
<path d="M37 239C-3 383 241 377 165 293S28 299 47 324 146 356 217 201" fill="none" stroke="#277467" stroke-width="2" stroke-dasharray="6 6"/>
<path d="M24 161 407 67 219 313 171 207Z" fill="#fffef9"/>
<path d="M24 161 407 67 171 207Z" fill="#75b9a2"/>
<path d="M171 207 407 67 197 232 179 289Z" fill="#116557"/>
<path d="M179 289 197 232 219 313Z" fill="#479784"/></svg>`
function home(){
 root.innerHTML=header()+`<section class="hero"><div><small>Исследование чтения</small><h1>Опыты<br>с бумагой</h1><p>Прочитайте 10 инструкций. После каждой укажите последний прочитанный шаг и ответьте на 3 вопроса. Опыты выполнять не нужно. Ответы, время, размер окна и прокрутка видны всем без имени.</p><button id="begin">${token?'Продолжить':'Начать исследование'} <span>→</span></button></div>${neutral}</section>
 <div class="strip">${['10 заданий','30 вопросов','Без ограничения времени'].map((s,i)=>`<div><b>${num(i+1)}</b>${s}</div>`).join('')}</div>
 `
 document.querySelector('#begin').onclick=()=>{
 if(!token){token=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(userKey,token)}
 location.hash='study'
 }
}
const diagrams=[
 '<path d="M8 60h65v20H8zM186 60h65v20h-65zM32 60l9-12h168l-9 12zM41 48l1-5h168l-1 5M42 43l9-12h168l-9 12M51 31l1-5h168l-1 5M52 26l9-12h168l-9 12M200 60l9-12 1-5 9-12 1-5 9-12"/>',
 '<path d="M50 25v50q30 16 60 0V25M174 25v50q14 10 28 0V25M26 25h108v-9H26zM139 25h97v-9h-97z"/>',
 '<path d="M16 17h82l14 9H30zM173 11l15 5 6-7 12 14-7 10-19-1-8-10zM63 40v30l-7-8m7 8 7-8m118-22v30l-7-8m7 8 7-8M12 82h230"/>',
 '<path d="M8 80h240M14 80V43h45v37M42 43l138 36M48 44l2-8 39 10-2 8M49 40l39 10M138 51l20 6-5-8m5 8-9 3"/>',
 '<path d="M20 20v60h220V20M20 60h220M60 7h20v62H60zM170 7h20v62h-20zM60 28h20M170 46h20M96 28v32m-5-27 5-5 5 5m-10 22 5 5 5-5"/>',
 '<path d="M8 80h240M18 14l48 8-7 46-48-8zM23 18l38 7M22 22l37 7M78 42h45l-8-7m8 7-8 7M147 80a11 11 0 1 1 1 0M166 69h52l-7-7m7 7-7 7"/>',
 '<path d="M26 48a38 38 0 1 0 76 0a38 38 0 1 0-76 0M26 48h76M58 48h12M64 42v12M158 48a31 31 0 1 0 62 0a31 31 0 1 0-62 0M158 48h62M189 42v12"/>',
 '<path d="M35 44a36 19 0 1 0 72 0a36 19 0 1 0-72 0M94 44a36 12 0 1 0 72 0a36 12 0 1 0-72 0M153 44a36 19 0 1 0 72 0a36 19 0 1 0-72 0M35 72v12m0-6h190m0-6v12"/>',
 '<path d="M6 80h246M18 9l26 7-4 12-26-7zM44 16l179 64M109 80V40h6v40M115 76h96M115 72h84"/>',
 '<path d="M8 40h120v48M24 39V13h96v26zM25 35H128Q186 35 218 63M25 38H128Q185 38 216 66M214 60v21q6 8 10 0V64q-4-7-7 0v12"/>'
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
 let t=Math.min(tasks.length-1,Math.max(0,Number(params.get('task'))|0)),l=Math.min(10,Math.max(1,Number(params.get('layout'))|0))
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
const storageKey=()=>prefix+token
let activeKey, since
function pause(){
 if(since!=null){
 const elapsed=performance.now()-since
 localStorage.setItem(activeKey,Number(localStorage.getItem(activeKey))+elapsed)
 since=null
 }
}
function resume(){
 if(activeKey&&!document.hidden&&since==null)since=performance.now()
}
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume())
window.addEventListener('pagehide',pause)
window.addEventListener('pageshow',resume)
function timing(stage){
 const ms=clock(stage)
 pause()
 const visible=Math.min(ms,Math.round(Number(localStorage.getItem(activeKey))))
 activeKey=null
 return {ms,visible}
}
function clock(stage){
 const key=storageKey()+'.'+Math.floor(state.rev/5)+(stage?'.quiz':'.read')
 if(activeKey!==key+'.visible'){pause();activeKey=key+'.visible';resume()}
 if(!localStorage.getItem(key))localStorage.setItem(key,Date.now())
 return Math.max(0,Date.now()-Number(localStorage.getItem(key)))
}
let events=[],plan,id,writing,confirmed=-1
const eventKey=()=>storageKey()+'.events'
function save(){
 if(writing)return writing
 if(confirmed===events.length)return Promise.resolve()
 writing=(async()=>{
   try{
    while(confirmed<events.length){
     const n=events.length
     const result=await request({token,events:events.slice()})
     if(result.rev!==n||result.plan.length!==tasks.length||new Set(result.plan.map(x=>x.layout)).size!==10||new Set(result.plan.map(x=>x.task)).size!==10)throw new Error('Серия изменилась в другой вкладке. Обновите страницу.')
     id=result.id
     plan=result.plan
     confirmed=n
    }
   }finally{writing=null}
 })()
 return writing
}
const inStudy=()=>location.hash==='#study'||location.hash.startsWith('#study/')
function showProgress(stage,pos,reference=false){
 const total=tasks.length
 const question=stage-1
 const number=pos*3+question
 const part=stage===0?'reading':stage===1?'last-step':
   `question-${question}-of-3/overall-${number}-of-${total*3}${reference?'/instruction':''}`
 const label=stage===0?'Чтение':stage===1?'Последний прочитанный шаг':
   `Вопрос ${question} из 3 (общий № ${number} из ${total*3})${reference?' · Инструкция':''}`
 const finished=pos===total
 const path=finished?'finished':`task-${pos+1}-of-${total}/${part}`
 history.replaceState(null,'',`#study/survey-${state.id}/${path}`)
 document.title=`Опрос № ${state.id} · ${finished?'Завершён':'Задание '+(pos+1)+' из '+total+' · '+label} · Лист`
}
function display(){
 const rev=events.length
 state={id,rev,...plan[Math.floor(rev/5)]}
 if(inStudy())return render()
}
async function send(payload){
 if(busy)return
 busy=true
 try{
 if(!payload){
   root.innerHTML='<section class="sheet finish" role="status">Загружаем задание…</section>'
   events=JSON.parse(localStorage.getItem(eventKey())||'[]')
   await save()
 }else{
   if(localStorage.getItem(userKey)!==token||JSON.parse(localStorage.getItem(eventKey())||'[]').length!==events.length)
    throw new Error('Серия открыта в другой вкладке. Обновите страницу.')
   events.push(payload)
   localStorage.setItem(eventKey(),JSON.stringify(events))
   if(events.length===tasks.length*5){
    root.innerHTML='<section class="sheet finish" role="status">Сохраняем ответы…</section>'
    await save()
   }else save().catch(()=>{})
 }
 await display()
 }catch(e){fail(e)}
 finally{busy=false}
}
window.addEventListener('online',()=>{if(plan&&confirmed<events.length)save().catch(()=>{})})
function checkSize(){
 const card=root.querySelector('.reading')
 if(card){
 overflow ||= document.documentElement.scrollHeight>innerHeight+1||document.documentElement.scrollWidth>innerWidth+1
 if(overflow)localStorage.setItem(storageKey()+'.overflow'+state.rev,'1')
 }
}
window.addEventListener('resize',checkSize)
window.addEventListener('scroll',()=>{if(root.querySelector('.reading')&&(scrollY>0||scrollX>0)){scrolled=true;localStorage.setItem(storageKey()+'.scroll'+state.rev,'1')}})
async function render(){
 const {rev,task,layout}=state,stage=rev%5,pos=Math.floor(rev/5)
 showProgress(stage,pos)
 window.scrollTo(0,0)
 if(rev===tasks.length*5){
 if(localStorage.getItem(userKey)===token)localStorage.removeItem(userKey)
 for(const k of Object.keys(localStorage))if(k.startsWith(storageKey()+'.'))localStorage.removeItem(k)
 const duration=stage=>Math.round(events.reduce((sum,e,i)=>sum+(i%5===stage?e.ms:0),0)/1000)
 const personal=`<h2>Ваш результат</h2><p>30 ответов из 30. Чтение — ${duration(0)} с, опрос — ${duration(4)} с. Время включает паузы.</p><p><a href="${results}">Общие результаты →</a></p>`
 token=null
 events=[]
 confirmed=-1
 plan=null
 root.innerHTML=header()+'<section class="sheet finish"><small>10 из 10 · Участник '+state.id+'</small><h1>Спасибо за участие!</h1><p>Ответы сохранены.</p>'+personal+'<button>Следующий участник →</button></section>'
 root.querySelector('button').onclick=()=>{location.replace(location.pathname+location.search)}
 return
 }
 const head=`<div class="stepbar"><strong>Задание ${pos+1} из ${tasks.length}</strong><progress value="${pos+1}" max="${tasks.length}"></progress></div>`
 if(!stage){
 root.innerHTML=`<section class="sheet run reading">${head}${paper(task,layout)}<button disabled id="ready">Готов →</button></section>`
 const ready=root.querySelector('#ready')
 ready.getBoundingClientRect()
 await document.fonts.ready
 if(!ready.isConnected)return
 if([...document.fonts].some(f=>f.status==='error')){
   throw new Error('Не удалось загрузить шрифт. Проверьте соединение.')
 }
 overflow=!!localStorage.getItem(storageKey()+'.overflow'+rev)
 scrolled=!!localStorage.getItem(storageKey()+'.scroll'+rev)
 checkSize();clock(0)
 ready.disabled=false
 ready.onclick=()=>{if(busy)return;checkSize();send({...timing(0),width:innerWidth,height:innerHeight,overflow:+overflow,scrolled:+scrolled})}
 return
 }
 const [prompt,...options]=stage===1?['Какой шаг вы прочитали последним целиком?','Ни одного','1','2','3','4','5']:tasks[task].questions[stage-2]
 root.innerHTML=`<section class="sheet run question">${head}<small>${stage===1?'После чтения':'Вопрос '+(stage-1)+' из 3'}</small><h2>${prompt}</h2><div class="choices ${stage===1?'recall':''}">${options.map((o,i)=>`<button class="light" data-answer="${i}">${o}</button>`).join('')}</div>${stage>1?'<button class="link">Открыть инструкцию</button>':''}</section>`
 if(stage>1){
 const question=root.querySelector('.question')
 const pair=document.createElement('div')
 pair.className='pair'
 root.replaceChildren(pair)
 pair.innerHTML='<section class="sheet reference">'+paper(task,layout)+'</section>'
 pair.append(question)
 clock(1)
 root.querySelector('.link').onclick=()=>{
 showProgress(stage,pos,true)
 root.innerHTML='<section class="sheet run">'+paper(task,layout)+'<button>К вопросу</button></section>'
 root.querySelector('button').onclick=render
 }
 }
 root.querySelectorAll('[data-answer]').forEach(b=>{
   b.onclick=e=>{
     if(e.detail>1||busy)return
     const value=Number(b.dataset.answer)
     send(stage===1?{step:value}:{answer:value,...(stage===4?timing(1):{})})
   }
 })
}
async function route(){
 pause();activeKey=null
 if(page==='admin')return report(root,header(),api,archive?tasks.slice(0,4):tasks,fail,names)
 if(page==='preview')return preview()
 if(inStudy()&&token)return send()
 if(inStudy())history.replaceState(null,'',location.pathname+location.search)
 document.title='Лист · Исследование чтения'
 home()
}
if(page!=='admin')window.onhashchange=()=>route().catch(fail)
route().catch(fail)