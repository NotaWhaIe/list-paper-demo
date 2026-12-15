export async function report(root,head,api,tasks,fail){
 let rows
 try{ rows=await api('admin/series') }
 catch(e){
 if(e.status!==401)throw e
 root.innerHTML=head+'<section class="sheet finish"><small>Кабинет организатора</small><h1>Результаты</h1><form><input type="password" autocomplete="current-password" aria-label="Пароль" placeholder="Пароль" required><button>Войти</button></form><p role="status">'+(e.message?'Неверный пароль':'')+'</p></section>'
 root.querySelector('form').onsubmit=async ev=>{
 ev.preventDefault()
 try{await api('admin/login',{password:root.querySelector('input').value});await report(root,head,api,tasks,fail)}
 catch(e){root.querySelector('[role=status]').textContent=e.message}
 }
 return
 }
 const participants=new Set(rows.map(r=>r.participant)).size
 const complete=rows.filter(r=>r.finished&&r.pos===3).length
 const clean=new URLSearchParams(location.search).has('fit')
 const toggle=new URL(location);if(clean)toggle.searchParams.delete('fit');else toggle.searchParams.set('fit','')
 const done=rows.filter(r=>r.finished&&(!clean||r.scrolled===0&&r.overflow===0))
 const metrics=[['Выполненные задания',r=>r.length,''],['Чтение с паузами, среднее',r=>r.reduce((s,x)=>s+x.read_ms,0)/r.length/1000,' с'],['Верные ответы',r=>100*r.reduce((s,x)=>s+x.score,0)/(3*r.length),'%'],['Дочитали по самоотчёту',r=>100*r.filter(x=>x.last_step===5).length/r.length,'%']]
 const charts=metrics.map(([label,fn,unit])=>{
 const values=Array.from({length:10},(_,i)=>done.filter(x=>x.layout===i+1)).map(r=>r.length?fn(r):null)
 const max=unit==='%'?100:Math.max(1,...values)
 return '<section class="panel"><h3>'+label+'</h3>'+values.map((v,i)=>`<div class="bar"><span>№ ${i+1}</span><progress max="${max}" value="${v||0}"></progress><b>${v===null?'—':Number(v.toFixed(1))+unit}</b></div>`).join('')+'</section>'
 }).join('')
 root.innerHTML=head+`<small>Опыты с бумагой</small><h1>Результаты</h1>
 <div class="toolbar"><a id="csv" download="series.csv">Скачать CSV</a><button class="light" id="reload">Обновить</button><button id="logout">Выйти</button></div>
 <div class="stats">${[['Участники',participants],['Завершили серию',complete],['Ещё проходят',participants-complete],['Готовые задания',done.length]].map(([label,n])=>'<div class="panel">'+label+'<strong>'+n+'</strong></div>').join('')}</div>
 <p>Сравнение по завершённым заданиям, включая неполные серии. <a href="#fit">${clean?'Показать все':'Исключить прокрутку и переполнение'}</a></p><br><div class="charts">${charts}</div>
 <section class="panel"><h2>Назначенные задания</h2><div class="toolbar"><select id="task"><option value="">Все задания</option>${tasks.map((t,i)=>'<option value="'+i+'">'+t.title+'</option>').join('')}</select><select id="layout"><option value="">Все макеты</option>${Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">Макет '+(i+1)+'</option>').join('')}</select></div>
 <table><thead><tr>${['Участник','Порядок','Задание','Макет','Чтение','Шаг','Ответы','Балл','Опрос','Экран','Не помещается','Прокрутка','Видимость при чтении','Видимость при опросе','Версия'].map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody></tbody></table></section>`
 const seconds=n=>n==null?'—':(n/1000).toFixed(1)+' с'
 function filter(){
 const t=root.querySelector('#task').value,l=root.querySelector('#layout').value
 root.querySelector('tbody').innerHTML=rows.filter(r=>(!clean||(r.overflow===0&&r.scrolled===0))&&(!t||r.task===+t)&&(!l||r.layout===+l)).map(r=>'<tr>'+[r.participant,r.pos+1,tasks[r.task].title,r.layout,seconds(r.read_ms),r.last_step,JSON.parse(r.answers).map(x=>x+1).join(', '),r.score==null?'—':r.score+'/3',seconds(r.quiz_ms),r.width?r.width+'×'+r.height:'—',r.overflow==null?'—':r.overflow?'Да':'Нет',r.scrolled==null?'—':r.scrolled?'Да':'Нет',seconds(r.visible_read_ms),seconds(r.visible_quiz_ms),r.version].map(x=>'<td>'+(x??'—')+'</td>').join('')+'</tr>').join('')
 }
 root.querySelectorAll('select').forEach(e=>e.onchange=filter)
 filter()
 const header=['Участник','Порядок','Задание','Макет','Чтение (мс)','Последний шаг','Ответ 1','Ответ 2','Ответ 3','Опрос (мс)','Ширина','Высота','Не помещается','Прокрутка','Балл','Завершено UTC','Чтение при видимой вкладке (мс)','Опрос при видимой вкладке (мс)','Версия','Начало UTC']
 const table=rows.map(r=>{
  const answers=JSON.parse(r.answers).map(x=>x+1)
  return [r.participant,r.pos+1,tasks[r.task].title,r.layout,r.read_ms,r.last_step,...answers,...Array(3-answers.length).fill(''),r.quiz_ms,r.width,r.height,r.overflow,r.scrolled,r.score,r.finished,r.visible_read_ms,r.visible_quiz_ms,r.version,r.created]
 })
 const csv=[header,...table].map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
 const file=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
 root.querySelector('#csv').href=file
 const refresh=()=>{URL.revokeObjectURL(file);report(root,head,api,tasks,fail).catch(fail)}
 root.querySelector('a[href="#fit"]').onclick=e=>{e.preventDefault();history.replaceState(null,'',toggle);refresh()}
 root.querySelector('#reload').onclick=refresh
 root.querySelector('#logout').onclick=()=>{URL.revokeObjectURL(file);return api('admin/logout',{}).then(()=>location.reload()).catch(fail)}
}
