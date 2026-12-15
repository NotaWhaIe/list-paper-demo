export async function report(root,head,api,tasks,fail,names){
 let rows
 try{ rows=await api('admin/series') }
 catch(e){
 if(e.status!==401)throw e
 root.innerHTML=head+'<section class="sheet finish"><small>Кабинет организатора</small><h1>Результаты</h1><p>Сводка, графики и ответы доступны по паролю.</p><form><input type="password" autocomplete="current-password" aria-label="Пароль" placeholder="Пароль" required><button>Войти</button></form><p role="status">'+(e.message?'Неверный пароль':'')+'</p></section>'
 root.querySelector('form').onsubmit=async ev=>{
 ev.preventDefault()
 try{await api('admin/login',{password:root.querySelector('input').value});await report(root,head,api,tasks,fail,names)}
 catch(e){root.querySelector('[role=status]').textContent=e.message}
 }
 return
 }
 const $=s=>root.querySelector(s)
 const params=new URLSearchParams(location.search)
 if(params.has('archive'))params.delete('archive')
 else params.set('archive','')
 const full=new Set()
 const counts=new Map()
 for(const r of rows){
   if(!counts.has(r.participant))counts.set(r.participant,new Set())
   if(r.finished)counts.get(r.participant).add(r.pos)
 }
 for(const [id,set] of counts)if(set.size===tasks.length)full.add(id)
 const accuracy=a=>100*a.reduce((s,r)=>s+r.score,0)/(3*a.length)
 const mean=k=>a=>a.reduce((s,r)=>s+r[k],0)/a.length/1000
 const percent=fn=>a=>100*a.filter(fn).length/a.length
 const metrics=[
   ['Верные ответы',accuracy,'%','score'],
   ['Чтение с паузами',mean('read_ms'),' с','read_ms'],
   ['Опрос с паузами',mean('quiz_ms'),' с','quiz_ms'],
   ['Чтение при видимой вкладке',mean('visible_read_ms'),' с','visible_read_ms'],
   ['Опрос при видимой вкладке',mean('visible_quiz_ms'),' с','visible_quiz_ms'],
   ['Указали шаг 5',percent(r=>r.last_step===5),'%','last_step'],
   ['Была прокрутка',percent(r=>r.scrolled===1),'%','scrolled'],
   ['Не поместилось',percent(r=>r.overflow===1),'%','overflow']
 ]
 const options=(items,start=0)=>items.map((s,i)=>`<option value="${i+start}">${s}</option>`).join('')
 const titles=tasks.map(t=>t.title)
 root.innerHTML=head+`<small>Опыты с бумагой · ${tasks.length===4?'Архив · 4 задания':'10 заданий'}</small><h1>Результаты</h1>
 <div class="toolbar"><a href="#answers">Ответы ↓</a><a href="https://docs.google.com/spreadsheets/d/1ifK1mmmsD6oXtTDd_N2YYfG19TlMKfzirnNSI9XJoAg/edit#range=${encodeURIComponent("'"+(params.has('check')?'Проверка':'Ответы')+(tasks.length===4?'':' 10')+"'!A1")}" target="_blank" rel="noreferrer" id="sheet">Google Таблица ↗</a><a id="csv" download="list.csv">Скачать CSV</a><a href="?${params}">${tasks.length===4?'Новые серии':'Архив · 4 задания'}</a><button class="light" id="reload">Обновить</button><button id="logout">Выйти</button></div>
 <div class="panel filters">
 <select aria-label="Серия" id="series"><option value="">Все серии</option><option value="yes">Завершённые</option><option value="no">Незавершённые</option></select>
 <select aria-label="Задание" id="task"><option value="">Все задания</option>${options(titles)}</select>
 <select aria-label="Макет" id="layout"><option value="">Все макеты</option>${options(names.map((s,i)=>i+1+' · '+s),1)}</select>
 <select aria-label="Порядок" id="pos"><option value="">Любой порядок</option>${options(tasks.map((_,i)=>'Позиция '+(i+1)))}</select>
 <label><input type="checkbox" id="fit"> Без прокрутки и переполнения</label><button class="light" id="reset">Сбросить</button>
 </div>
 <div class="stats" aria-live="polite"></div>
 <div class="toolbar"><h2>Сравнение</h2><select aria-label="Показатель" id="metric">${options(metrics.map(m=>m[0]))}</select></div>
 <p>Только выполненные задания. Время усреднено. Шаг указан участником. Нажмите на полосу, чтобы выбрать ответы. CSV учитывает фильтры.</p>
 <div class="charts"></div>
 <section class="panel" id="answers"><h2>Ответы</h2>
 <table><thead><tr>${['Участник','Порядок','Задание','Макет','Чтение','Шаг','Ответы','Балл','Опрос','Окно','Не помещается','Прокрутка','Видимость при чтении','Видимость при опросе','Серия','Задание выполнено'].map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody></tbody></table></section>`
 const seconds=n=>n==null?'—':format(n/1000)+' с'
 const format=n=>n.toLocaleString('ru',{maximumFractionDigits:1})
 const flag=n=>n==null?'—':n?'Да':'Нет'
 const status=r=>full.has(r.participant)?'Завершена':'Не завершена'
 let file
 function filter(){
   const selected=rows.filter(r=>['task','layout','pos'].every(k=>!$('#'+k).value||r[k]===+$('#'+k).value)
     &&(!$('#series').value||full.has(r.participant)===($('#series').value==='yes'))
     &&(!$('#fit').checked||r.scrolled===0&&r.overflow===0))
   const ids=[...new Set(selected.map(r=>r.participant))]
   const done=selected.filter(r=>r.finished)
   const complete=ids.filter(id=>full.has(id)).length
   $('.stats').innerHTML=[['Серии',ids.length],['Завершены',complete],['Не завершены',ids.length-complete],['Выполнено заданий',done.length],['Верные ответы',done.length?format(accuracy(done))+'%':'—'],['Чтение в среднем',done.length?seconds(mean('read_ms')(done)*1000):'—'],['Опрос в среднем',done.length?seconds(mean('quiz_ms')(done)*1000):'—'],['Указали шаг 5',done.length?format(metrics[5][1](done))+'%':'—']].map(([label,n])=>'<div class="panel">'+label+'<strong>'+n+'</strong></div>').join('')
   const [,calc,unit,field]=metrics[$('#metric').value]
   const sample=done.filter(r=>r[field]!=null)
   const max=unit==='%'?100:Math.max(1,...sample.map(r=>calc([r])))
   function chart(title,key,labels,start){
     return '<section class="panel"><h3>'+title+'</h3>'+labels.map((name,i)=>{
       const value=i+start
       const group=sample.filter(r=>r[key]===value)
       const n=group.length,v=n?calc(group):0
       return `<button class="band" data-key="${key}" value="${value}" ${n?'':'disabled'}><span>${i+1}. ${name}</span><b>${n?format(v)+unit:'—'} · n=${n}</b><progress value="${v}" max="${max}"></progress></button>`
     }).join('')+'</section>'
   }
   $('.charts').innerHTML=sample.length?chart('По макетам','layout',names,1)+chart('По заданиям','task',titles,0):'<p>Нет выполненных заданий с этим показателем.</p>'
   root.querySelectorAll('.band').forEach(b=>b.onclick=()=>{
     $('#'+b.dataset.key).value=b.value
     filter()
     $('#answers').scrollIntoView()
   })
   const answers=r=>JSON.parse(r.answers)
   $('tbody').innerHTML=selected.map(r=>{
     const list=answers(r)
     const detail=list.length?`<details><summary>${list.map(x=>x+1).join(', ')}</summary>${list.map((x,i)=>tasks[r.task].questions[i][0]+' <b>'+tasks[r.task].questions[i][x+1]+'</b>').join('<br>')}</details>`:'—'
     return '<tr>'+[Number(r.participant),r.pos+1,titles[r.task],r.layout,seconds(r.read_ms),r.last_step,detail,r.score==null?'—':r.score+'/3',seconds(r.quiz_ms),r.width?r.width+'×'+r.height:'—',flag(r.overflow),flag(r.scrolled),seconds(r.visible_read_ms),seconds(r.visible_quiz_ms),status(r),flag(!!r.finished)].map(x=>'<td>'+(x??'—')+'</td>').join('')+'</tr>'
   }).join('')||'<tr><td colspan="16">Нет записей</td></tr>'

   const header=['Участник','Порядок','Задание','Макет','Чтение (мс)','Последний шаг','Ответ 1','Ответ 2','Ответ 3','Опрос (мс)','Ширина','Высота','Не помещается','Прокрутка','Балл','Завершено UTC','Чтение при видимой вкладке (мс)','Опрос при видимой вкладке (мс)','Версия','Начало UTC','Серия']
   const table=selected.map(r=>{
    const answers=JSON.parse(r.answers).map(x=>x+1)
    return [r.participant,r.pos+1,tasks[r.task].title,r.layout,r.read_ms,r.last_step,...answers,...Array(3-answers.length).fill(''),r.quiz_ms,r.width,r.height,r.overflow,r.scrolled,r.score,r.finished,r.visible_read_ms,r.visible_quiz_ms,r.version,r.created,status(r)]
   })
   const csv=[header,...table].map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
   URL.revokeObjectURL(file)
   file=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
   root.querySelector('#csv').href=file
 }
 root.querySelectorAll('select,input').forEach(el=>el.onchange=filter)
 $('#reset').onclick=()=>{
   root.querySelectorAll('.filters select').forEach(el=>el.selectedIndex=0)
   $('#fit').checked=false
   filter()
 }
 $('#reload').onclick=()=>{
   URL.revokeObjectURL(file)
   report(root,head,api,tasks,fail,names).catch(fail)
 }
 $('#logout').onclick=()=>{
   URL.revokeObjectURL(file)
   api('admin/logout',{}).then(()=>location.reload()).catch(fail)
 }
 filter()
}
