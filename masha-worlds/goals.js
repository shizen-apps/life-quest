import {spheres,pages,finale} from './content.js'
import {data,album,locate} from './model.js'
export const goalQuestion='Какую конкретную цель я ставлю в следующем году на основе этого желания?'
export const actionQuestion='Какие конкретные действия помогут мне приблизиться к этой цели?'
export const wishes=[...spheres,finale].flatMap(s=>s.dream.map(q=>({...q,sphere:s})))
export const filledWishes=()=>wishes.filter(q=>data.answers[q.id]?.trim())
export const planPage=pages.findIndex(p=>p.chapter===5)
export const overview=pages.findLastIndex(p=>p.chapter===5)
export function migrate(doc){
 if(doc.goals)return
 doc.goals=[]
 doc.links={}
 for(const s of spheres){
  const titles=doc.lists['goal.'+s.id]||[]
  const actions=doc.lists['action.'+s.id]||[]
  for(const title of titles)doc.goals.push({id:crypto.randomUUID(),title,actions:[],origin:s.id})
  if(actions.length)doc.goals.push({id:crypto.randomUUID(),title:'Действия из раздела «'+s.name+'»',actions,origin:s.id})
  delete doc.lists['goal.'+s.id]
  delete doc.lists['action.'+s.id]
 }
 if(pages[doc.page]?.chapter===5)doc.page=overview
}
export function validateGoals(doc){
 if(!doc.goals&&!doc.links)return
 const ids=new Set()
 const valid=Array.isArray(doc.goals)&&doc.goals.every(g=>typeof g.id==='string'&&/^[a-f0-9-]{36}$/.test(g.id)&&!ids.has(g.id)&&ids.add(g.id)&&typeof g.title==='string'&&Array.isArray(g.actions)&&g.actions.every(a=>typeof a==='string'))
 if(!valid||!doc.links||Array.isArray(doc.links)||!Object.entries(doc.links).every(([key,links])=>wishes.some(q=>q.id===key)&&Array.isArray(links)&&new Set(links).size===links.length&&links.every(id=>ids.has(id))))throw Error('Неверные связи целей')
}
export function goal(id){return data.goals.find(g=>g.id===id)}
export function connect(key,id){
 const links=data.links[key]??=[]
 const i=links.indexOf(id)
 if(i<0)links.push(id)
 else links.splice(i,1)
}
export function removeGoal(id){
 data.goals.splice(data.goals.indexOf(goal(id)),1)
 for(const links of Object.values(data.links))if(links.includes(id))links.splice(links.indexOf(id),1)
}
export function related(g){
 const names=wishes.filter(q=>data.links[q.id]?.includes(g.id)||q.sphere.id===g.origin).map(q=>q.sphere.name)
 return [...new Set(names)].join(' · ')
}
export function goalView(btn,field,esc,imageCard,tools){
 const overviewMode=data.page===overview
 const questions=filledWishes()
 const q=questions[data.step||0]
 const selected=overviewMode?data.goals:data.goals.filter(g=>data.links[q?.id]?.includes(g.id))
 const cards=selected.map(g=>{
  const i=data.goals.indexOf(g)
  return `<section class="paper goalCard"><div class="kicker">${esc(related(g))}</div>
  <h2>${esc(g.title)}</h2>
  <ul>${g.actions.filter(a=>a.trim()).map(a=>'<li>'+esc(a)+'</li>').join('')}</ul>
  <div class="flex">${btn('+ Добавить действие','addAction:'+g.id)}
  ${!overviewMode?btn('Убрать связь','link:'+g.id):''}</div>
  <details data-edit="${g.id}"><summary>Редактировать</summary><div class="flex">
  ${overviewMode?btn('Выше','order:'+g.id+':-1','',i?'':'disabled')+btn('Ниже','order:'+g.id+':1','',i<data.goals.length-1?'':'disabled'):''}
  ${btn('Удалить цель','deleteGoal:'+g.id)}</div>
  ${field('Цель',g.id,g.title,'goal')}
  <p>${actionQuestion}</p>
  ${g.actions.map((v,i)=>`<div class="records"><textarea aria-label="Действие" data-actiontext="${g.id}:${i}">${esc(v)}</textarea>${tools(g.id,i,g.actions.length,'actions')}</div>`).join('')}
  </details></section>`
 }).join('')
 const create=`<details><summary>+ Новая цель</summary><form id="newGoal"><label>Название цели<input required name="title" autocomplete="off"></label><button class="primary">Создать цель</button></form></details>`
 if(overviewMode)return `<h1>Мой путь в 2027</h1>${cards}<section class="paper">${create}</section><details><summary>Все действия</summary>${data.goals.map(g=>g.actions.filter(a=>a.trim()).map(a=>`<p>${esc(a)}<br><small>${esc(g.title)}</small></p>`).join('')).join('')}</details>`
 if(!q)return ''
 const ids=[...(data.albums[q.id]||[]),...album('dream.'+q.sphere.id)]
 return `<section class="paper"><div class="kicker">${q.sphere.name} · ${(data.step||0)+1} из ${questions.length}</div><h2>${q.text}</h2><p style="white-space:pre-wrap">${esc(data.answers[q.id])}</p>
 <div class="grid wishphotos">${ids.map(id=>imageCard(id,esc(locate(id)?.item.caption??data.captions?.[id]))).join('')}</div>
 <h3>${goalQuestion}</h3>${create}
 ${data.goals.length?'<details><summary>Выбрать существующие цели</summary>'+data.goals.map(g=>btn((selected.includes(g)?'✓ ':'')+g.title,'link:'+g.id,'chapter')).join('')+'</details>':''}</section>${cards}
 <nav>${btn('Назад',data.step?'step:'+(data.step-1):'go:'+(planPage-1))}${data.step+1<questions.length?btn('Следующее желание','step:'+(data.step+1),'primary'):btn('Мой путь в 2027','go:'+overview,'primary')}</nav>
 ${btn('Все цели','go:'+overview,'skip')}`
}
