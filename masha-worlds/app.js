import {ritual,burn} from './fire.js'
import {artwork,artTag,tint,mystical} from './theme.js'
import {goalView,filledWishes,goal,connect,removeGoal,overview,planPage} from './goals.js'
import {finale,title,subtitle,letter,chapters,spheres,pages,areas,reflections} from './content.js'
import {empty,data,files,list,album,cell,locate,place,detach,photos} from './model.js'
import {open,save,replace} from './storage.js'
import {backup,restore} from './backup.js'
import {url,cleanup,optimize} from './media.js'
import {drawMap,exportMap} from './map.js'
import {documentPDF} from './pdf.js'

const $=q=>document.querySelector(q)
const main=$('main'),panel=$('#panel'),viewer=$('#viewer'),upload=$('#upload'),input=$('#restore')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(label,action,cls='',extra='')=>`<button class="${cls}" data-action="${action}" ${extra}>${esc(label)}</button>`
const field=(label,key,value,attr='answer')=>`<label class="question">${esc(label)}<textarea rows="2" data-${attr}="${key}">${esc(value)}</textarea></label>`
const answer=(label,key)=>field(label,key,data.answers[key])
const star='<div class="star" aria-hidden="true">✦</div>'
const intro=(heading,lead='',note='')=>`<div class="intro"><div class="kicker">${esc(note)}</div><h1>${esc(heading)}</h1><p class="lead">${esc(lead)}</p></div>`
const page=()=>pages[data.page]
const first=chapter=>pages.findIndex(p=>p.chapter===chapter)
let timer,area='center',busy=false,uploadKey='',replacement='',paint=0
let editing='',deckOpen=false
function go(index){
 writing=false
 if(!pages[index])return
 panel.close()
 if(pages[index].chapter===5&&index!==overview)index=filledWishes().length?planPage:overview
 deckOpen=false
 editing=''
 data.page=index
 data.step=0
 save()
 render()
 scrollTo(0,0)
}
function cover(){
 return `<div class="illustration"><img class="art" src="./cover.jpg" alt="Девушка с медными волосами под звёздами"></div>
 <div class="letter"><div class="kicker">2026 — 2027</div><h1>${title}</h1><p class="subtitle">${subtitle}</p>
 ${star}<h2>${letter[0]}</h2>${letter.slice(1,-1).map(t=>'<p>'+t+'</p>').join('')}
 <p class="signed">${letter.at(-1)}</p>${btn('Открыть свою историю','go:1','primary')}</div>`
}
function toc(){
 const current=page().chapter
 panel.innerHTML=btn('Закрыть','close','close')+'<h2>Оглавление</h2>'+chapters.map(([name,desc],i)=>{
  const groups=['','past.','memory.','dream.','','goal.','']
  const has=i===5?data.goals.length:i===4?areas.some(a=>cell(a.id).length)||data.map.title!=='Мой 2027'||data.map.phrase!==''||!data.map.labels:
   i===0||i===6?false:[...Object.keys(data.answers),...Object.keys(data.lists),...Object.keys(data.albums)].some(k=>
   (k.startsWith(groups[i])||i===2&&k.startsWith('summary.')||i===5&&k.startsWith('action.'))&&
   (data.answers[k]?.trim()||data.lists[k]?.some(v=>v.trim())||data.albums[k]?.length))
  return `<button class="chapter ${i===current?'current':''}" data-action="go:${first(i)}"><span class="chapterArt">${artTag(spheres[[8,0,1,7,6,4,8][i]])}</span><span><strong>${name}</strong><small>${desc}</small></span><span>${i===current?'Здесь':has?'Есть записи':''}</span></button>`
 }).join('')
 panel.showModal()
}
const downloads=()=>`<div class="downloads">
 <div class="edition">
 <div class="miniBook">${artTag()}<h2>${title}</h2></div>
 <p>Записи: ${Object.values(data.answers).filter(v=>v.trim()).length+Object.values(data.lists).flat().filter(v=>v.trim()).length+data.goals.length} · Фото: ${files.size}</p>
 <label><input type="checkbox" id="allQuestions"> Включить вопросы без ответов</label>
 ${btn('Скачать новый PDF','book','primary')}
 <small>Сохрани резервную копию перед сменой устройства или очисткой браузера.</small>
 </div>
 ${btn('Атлас моего будущего.png','png')}
 ${btn('Мой путь в 2027.pdf','goals')}
 ${btn('Резервная копия.json','backup')}
 ${btn('Восстановить из копии','restore')}
 <details><summary>Хранение и восстановление</summary>
 <p class="note">Книга сохраняется в этом браузере. Перед очисткой данных или сменой устройства скачай резервную копию.</p>
 ${btn('Начать новую книгу','restart')}</details></div>`
function finish(){
 return `<div class="final">${star}<h1>Моя книга года</h1><p>Маша, с любовью. Твоя подружка-эльфийка.</p>${downloads()}</div>`
}
function tools(key,index,count,kind){
 return `<div class="tools">${btn('Выше','move:'+kind+':'+key+':'+index+':-1','',index?'':'disabled')}${btn('Ниже','move:'+kind+':'+key+':'+index+':1','',index<count-1?'':'disabled')}${btn('Удалить','remove:'+kind+':'+key+':'+index)}</div>`
}
function records(label,key,question=''){
 const rows=list(key)
 return `<section class="paper"><h2>${label}</h2><p>${question}</p>
 ${rows.map((v,i)=>`<div class="records"><textarea rows="1" aria-label="${label}" data-record="${key}:${i}">${esc(v)}</textarea>${tools(key,i,rows.length,'list')}</div>`).join('')}
 ${btn('Добавить запись','add:'+key)}</section>`
}
function imageCard(id,controls='',caption=false){
 return `<div class="photo"><button data-action="view:${id}" aria-label="Увеличить фотографию"><img src="${url(id)}" alt="" loading="lazy"></button>
 ${caption?field('Подпись',id,locate(id)?.item.caption??data.captions?.[id],'caption'):''}${controls}</div>`
}
function gallery(key,dream=false){
 const ids=album(key)
 return `<div class="album" data-album="${key}"><h2>${dream?'Образы мечты':'Фотографии'}</h2>
 ${dream?`<p>Выбери образы, которые передают настроение твоей мечты. Они появятся на карте желаний.</p>
 <input id="query" aria-label="Запрос для поиска" placeholder="Что хочется найти?">
 <div class="flex"><a href="https://www.google.com/search?tbm=isch" target="_blank" rel="noopener noreferrer">Google Картинки</a><a href="https://www.pinterest.com/search/pins/" target="_blank" rel="noopener noreferrer">Pinterest</a></div>`:''}
 <div class="drop">${btn('Добавить фото','upload:'+key)}<small>Перетащи сюда или вставь из буфера</small></div>
 <div class="grid">${ids.map((id,i)=>imageCard(id,btn('Заменить','replace:'+key+':'+id)+tools(key,i,ids.length,'album'),true)).join('')}</div></div>`
}
let leaf=0,writing=false
function gratitude(){
 const keys=Array.from({length:5},(_,i)=>'memory.'+i)
 const key=keys[leaf],name=data.answers[key+'.title'],story=data.answers[key+'.text']
 const read=!writing&&(name||story||album(key).length)
 const ribbon=keys.map((k,i)=>{
  const photo=album(k)[0],title=data.answers[k+'.title']
  return `<button aria-pressed="${leaf===i}" data-action="leaf:${i}" aria-label="Воспоминание ${i+1}">${photo?'<img src="'+url(photo)+'" alt="">':''}<b>${i+1}</b><small>${esc(title|| (data.answers[k+'.text']?'Запись':' '))}</small></button>`
 }).join('')
 const content=read?`<h2>${esc(name)}</h2><p class="prose">${esc(story)}</p>${btn('Редактировать','writing')}`:
 answer('Название',key+'.title')+answer('Описание',key+'.text')+btn('Готово','reading','primary')
 return intro(chapters[2][0],mystical?'Пять самых дорогих воспоминаний года':'Пять самых ярких воспоминаний')+
 `<div class="ribbon">${ribbon}</div><section class="memory"><div class="folio">Воспоминание ${leaf+1}</div>${strip(key,'Добавить фото')}${content}</section>`+
 reflections.map((title,i)=>{
  const k='summary.'+i
  const values=(i<2?list(k):[data.answers[k]]).filter(v=>v?.trim())
  return `<details class="thought" data-thought="${i}"><summary>${title}<small>${esc(values.join(' · '))}</small></summary>${i<2?records(title,k):answer(title,k)}${mystical?strip(k,'Фотографии'):''}</details>`
 }).join('')
}
main.addEventListener('toggle',e=>{
 const box=e.target
 if(!box.matches('.thought'))return
 if(box.open)box.querySelectorAll('textarea').forEach(resize)
 else box.querySelector('small').textContent=Array.from(box.querySelectorAll('textarea'),t=>t.value).filter(Boolean).join(' · ')
},true)
function strip(key,label){
 const ids=album(key)
 return `<div class="strip" data-album="${key}"><span>${label}</span><div>
 ${btn('+','upload:'+key,'plus','aria-label="Добавить фото"')}
 ${ids.slice(0,4).map(id=>`<button class="thumb" data-action="view:${id}" aria-label="Посмотреть"><img src="${url(id)}" alt=""></button>`).join('')}
 ${ids.length||key.startsWith('dream.')?btn(ids.length>4?'Ещё '+(ids.length-4):ids.length?'Изменить':'Поиск','photos:'+key):''}
 </div></div>`
}
function deck(dream){
 const kind=dream?'dream':'past'
 const text=dream?"Представь жизнь, в которой тебе по-настоящему хорошо. Не ту, которую от тебя ожидают, а ту, которую ты сама хотела бы проживать. Сегодня можно хотеть большего":''
 return `<section class="gate"><h1>${chapters[page().chapter][0]}</h1><p>${text}</p></section>
 <div class="deck">${spheres.map((s,i)=>{
  const count=s[kind].filter(q=>data.answers[q.id]?.trim()||data.albums[q.id]?.length).length
  return `<button style="--t:${tint(s)}" data-action="go:${first(page().chapter)+i+1}">${artTag(s)}<strong>${s.name}</strong><small>${s.description||''}</small><span>${count} / ${s[kind].length}</span></button>`
 }).join('')}</div>`
}
function questions(s,dream){
 if(!s||deckOpen)return deck(dream)+(deckOpen?'<nav>'+btn('Назад','go:'+(first(page().chapter)-1))+btn('Продолжить','go:'+data.page,'primary')+'</nav>':'')
 const kind=dream?'dream':'past'
 const group=s[kind],step=Math.min(data.step||0,group.length-1)
 const key=kind+'.'+s.id
 const q=group[step]
 return `<section class="sheet" style="--scene:url(${artwork(s)});--t:${tint(s)}">
 <div class="portrait">${artTag(s)}<div>
 ${btn('Все сферы','deck','smallLink')}
 <h1>${s.name}</h1><small>${s.description||''}</small>
 <button class="jump" data-action="questions">Вопрос ${step+1} из ${group.length} ⌄</button>
 <div class="marks">${group.map((item,j)=>`<i class="${j===step?'here':data.answers[item.id]?.trim()?'filled':''}"></i>`).join('')}</div>
 </div></div>
 ${answer(q.text,q.id)}
 ${strip(q.id,'Фото к ответу')}${strip(key,'Фото к сфере')}
 <nav>
 ${step?btn('Назад','step:'+(step-1)):btn('Назад','go:'+(data.page-1))}
 ${step+1<group.length?btn('Следующий вопрос','step:'+(step+1),'primary'):btn(pages[data.page+1].label,'go:'+(data.page+1),'primary')}
 </nav>
 ${step+1<group.length?btn('Перейти к следующему разделу','go:'+(data.page+1),'skip'):''}
 </section>`
}
function showQuestions(){
 const {chapter,index}=page()
 const group=(spheres[index-1]||finale)[chapter===1?'past':'dream']
 panel.innerHTML=btn('Закрыть','close','close')+'<h2>Вопросы</h2>'+group.map((q,i)=>btn(q.text,'step:'+i,'chapter '+(i===(data.step||0)?'current':''))+(data.answers[q.id]?.trim()?'<small>Есть ответ</small>':'')).join('')
 panel.showModal()
}
function showPhotos(key){
 panel.innerHTML=btn('Готово','close','close')+gallery(key,key.startsWith('dream.'))
 if(!panel.open)panel.showModal()
}
function options(selected){
 return areas.map(a=>`<option value="${a.id}" ${selected===a.id?'selected':''}>${a.name}</option>`).join('')
}
function editor(){
 const items=cell(area)
 const available=Object.entries(data.albums).sort(([a],[b])=>Number(b.split('.')[1]===area)-Number(a.split('.')[1]===area)).filter(([key])=>key.startsWith('dream.')||key==='extra').flatMap(([,ids])=>ids).filter(id=>locate(id)?.area!==area)
 return `<div class="editor"><details><summary>Название и подписи</summary>
 ${field('Заголовок','title',data.map.title,'map')}
 ${field('Центральная надпись','phrase',data.map.phrase,'map')}
 <label><input type="checkbox" id="labels" ${data.map.labels?'checked':''}> Названия сфер</label></details>
 <label>Область карты<select id="area">${options(area)}</select></label>
 ${btn('Загрузить на карту','upload:extra')}
 <div class="grid">${items.map((p,i)=>imageCard(p.id,
 `<details><summary>Кадрирование и расположение</summary><label>Переместить в<select data-transfer="${p.id}">${options(area)}</select></label>
 ${[['zoom','Масштаб',1,4,.01],['x','По горизонтали',0,100,1],['y','По вертикали',0,100,1]].map(([key,name,min,max,step])=>`<label>${name}<input type="range" data-crop="${p.id}:${key}" min="${min}" max="${max}" step="${step}" value="${p[key]}"></label>`).join('')}
 </details>${btn('Заменить','replace:map:'+p.id)}${tools(area,i,items.length,'cell')}`,true)).join('')}</div>
 ${available.length?`<details open><summary>Другие фотографии</summary><div class="grid">${available.map(id=>imageCard(id,btn(locate(id)?'Перенести сюда':'Добавить','place:'+id))).join('')}</div></details>`:''}</div>`
}
function board(){
 return '<h1>'+chapters[4][0]+'</h1>'+`<div class="board"><div class="preview"><div id="canvas"></div><div class="flex">${btn('Предпросмотр','preview')}${btn('Скачать PNG','png')}</div></div>${editor()}</div>`
}
async function repaint(){
 const current=++paint
 const target=$('#canvas')
 if(!target)return
 const surface=await drawMap()
 if(current===paint){
  target.replaceChildren(surface)
  surface.onclick=e=>{
   const r=surface.getBoundingClientRect()
   const col=Math.floor(3*(e.clientX-r.left)/r.width),row=Math.floor(3*(e.clientY-r.top)/r.height)
   area=areas[[0,1,2,3,8,4,5,6,7][row*3+col]].id
   render()
   $('.editor').scrollIntoView({block:'nearest'})
  }
 }
}
function resize(t){
 if(CSS.supports('field-sizing','content'))return
 t.style.height='auto'
 t.style.height=t.scrollHeight+2+'px'
}
function render(){
 const opened=Array.from(main.querySelectorAll('.thought[open]'),el=>el.dataset.thought)
 cleanup()
 if(page().chapter===5&&data.page!==overview&&(!filledWishes().length||data.step>=filledWishes().length))data.page=overview
 const {chapter,index}=page(),s=index?spheres[index-1]||finale:null
 const tones=['#eedbd3','#e5e6d5','#e8d8c2','#f2dfc6','#e7dce0','#e2e5dc','#efdad1','#e4dee8']
 main.style.setProperty('--tone',tones[index])
 document.body.dataset.part=chapter
 main.className=chapter===0?'cover':chapter===4?'mapPage':''
 $('#progress').textContent='Глава '+(chapter+1)+' из 7'
 main.innerHTML=[cover,()=>questions(s,false),()=>index?ritual(data.burned):gratitude(),()=>questions(s,true),board,()=>goalView(btn,field,esc,imageCard,tools),finish][chapter]()
 if(chapter&&!(chapter===2&&index)&&!((chapter===1||chapter===3)&&index)&&(chapter!==5||data.page===overview))main.insertAdjacentHTML('beforeend',`<nav>${btn('Назад',chapter===5&&filledWishes().length?'lastWish':'go:'+(chapter===5?planPage-1:data.page-1))}${pages[data.page+1]?btn(pages[data.page+1].label,'go:'+(data.page+1),'primary'):''}</nav>`)
 for(const i of opened){const d=main.querySelector('[data-thought="'+i+'"]');if(d)d.open=true}
 main.querySelectorAll('textarea').forEach(resize)
 if(editing){const el=main.querySelector('[data-edit="'+editing+'"]');if(el)el.open=true}
 if(chapter===4)repaint().catch(message)
}
function message(err){
 console.error(err)
 alert('Не удалось выполнить операцию. Проверь файл и свободное место на устройстве.')
}
function update(){
 save()
 const key=panel.open&&panel.querySelector('[data-album]')?.dataset.album
 if(key)showPhotos(key)
 const y=scrollY
 render()
 scrollTo(0,y)
}
function removeImage(id){
 detach(id)
 for(const ids of Object.values(data.albums))if(ids.includes(id))ids.splice(ids.indexOf(id),1)
 delete data.captions?.[id]
 files.delete(id)
 save([[id,null]])
}
async function uploadFiles(items,key,replaceId=''){
 if(busy||!items.length)return
 busy=true
 const lock=panel.open?panel:main
 lock.inert=true
 const oldStatus=$('#status').textContent
 $('#status').textContent='Добавляем фотографии…'
 try{
  for(const file of items){
   const blob=await optimize(file)
   const id=replaceId||crypto.randomUUID()
   files.set(id,blob)
   if(!replaceId){
    album(key).push(id)
    if(key.startsWith('dream.'))place(id,key.split('.')[1])
    if(key==='extra')place(id,area)
   }
   save([[id,blob]])
  }
 }catch(err){message(err)}
 finally{busy=false;lock.inert=false;$('#status').textContent=oldStatus;update()}
}
upload.onchange=()=>uploadFiles([...upload.files],uploadKey,replacement)
input.onchange=async()=>{
 if(!input.files.length||busy)return
 busy=true
 try{
  if(await restore(input.files[0])){panel.close();render();scrollTo(0,0)}
 }catch(err){console.error(err);alert('Копия повреждена, несовместима или не хватает места. Текущая книга сохранена.')}
 finally{busy=false}
}
main.addEventListener('submit',e=>{
 e.preventDefault()
 const title=e.target.elements.title.value.trim()
 if(!title)return
 const g={id:crypto.randomUUID(),title,actions:[]}
 data.goals.push(g)
 editing=g.id
 if(data.page!==overview)connect(filledWishes()[data.step||0].id,g.id)
 update()
})
document.addEventListener('click',async e=>{
 const button=e.target.closest('button')
 if(!button||busy)return
 const [action,key,id,index,delta]=button.dataset.action?.split(':')??[]
 if(['leaf','writing','reading'].includes(action)){
  if(action==='leaf')leaf=Number(key)
  writing=action==='writing'
  render()
  return
 }
 if(action==='close')return button.closest('dialog').close()
 if(button.id==='contents')return toc()
 if(button.id==='exports'){
  panel.innerHTML=btn('Закрыть','close','close')+'<h2>Скачать</h2>'+downloads()
  return panel.showModal()
 }
 if(action==='burn')return burn(()=>{data.burned=true;save();render()})
 if(action==='deck'){deckOpen=true;render();return scrollTo(0,0)}
 if(action==='go'){
  if(deckOpen&&pages[+key]?.chapter===page().chapter)deckOpen=false
  return go(+key)
 }
 if(action==='lastWish'){
  data.page=planPage
  data.step=filledWishes().length-1
  update()
  return scrollTo(0,0)
 }
 if(action==='link'){
  connect(filledWishes()[data.step||0].id,key)
  editing=key
  return update()
 }
 if(action==='deleteGoal'){
  if(confirm('Удалить цель, все её действия и связи с желаниями?')){removeGoal(key);update()}
  return
 }
 if(action==='order'){
  const goalOrder=goal(key)
  const i=data.goals.indexOf(goalOrder)
  data.goals.splice(i,1)
  data.goals.splice(i+Number(id),0,goalOrder)
  return update()
 }
 if(action==='addAction'){
  editing=key
  goal(key).actions.push('')
  update()
  return document.querySelectorAll('[data-actiontext^="'+key+':"]').item(goal(key).actions.length-1).focus()
 }
 if(action==='questions')return showQuestions()
 if(action==='photos')return showPhotos(key)
 if(action==='step'){
  panel.close()
  editing=''
  data.step=+key
  save()
  render()
  scrollTo(0,0)
  return
 }
 if(action==='restart'){
  if(!confirm('Начать новую книгу? Записи и фотографии этой книги будут удалены. Чтобы сохранить их, сначала скачай резервную копию.'))return
  busy=true
  try{
   await replace(empty(),new Map())
   panel.close()
   render()
   scrollTo(0,0)
  }catch(err){message(err)}
  finally{busy=false}
  return
 }
 if(action==='restore'){input.value='';return input.click()}
 if(action==='upload'||action==='replace'){
  uploadKey=key
  replacement=id||''
  upload.multiple=!replacement
  upload.value=''
  return upload.click()
 }
 if(action==='view'||action==='preview'){
  viewer.innerHTML=btn('Закрыть','close','close')
  if(action==='view')viewer.insertAdjacentHTML('beforeend',`<img src="${url(key)}" alt="Фотография">`)
  else viewer.append(await drawMap())
  return viewer.showModal()
 }
 if(action==='place'){place(key,area);return update()}
 if(action==='add'){
  list(key).push('')
  update()
  return document.querySelectorAll('[data-record^="'+key+':"]').item(list(key).length-1).focus()
 }
 if(action==='move'||action==='remove'){
  if(key==='actions')editing=id
  const rows=({list,album,cell,actions:id=>goal(id).actions})[key](id)
  const i=+index
  if(action==='move'){
   const j=i+Number(delta)
   ;[rows[i],rows[j]]=[rows[j],rows[i]]
  }else if(key==='album'){
   if(!confirm('Удалить фотографию из книги и карты?'))return
   removeImage(rows[i])
  }else if(key==='cell')detach(rows[i].id)
  else rows.splice(i,1)
  return update()
 }
 if(['book','png','goals','backup'].includes(action)){
  busy=true
  const container=button.closest('.downloads')
  const all=container?.querySelector('#allQuestions').checked??false
  const text=button.textContent
  const lock=panel.open?panel:main
  lock.inert=true
  button.textContent='Подготовка…'
  try{
   if(action==='backup')await backup()
   else if(action==='png')await exportMap()
   else await documentPDF(action==='goals',all)
  }catch(err){message(err)}
  finally{busy=false;lock.inert=false;button.textContent=text}
 }
})
document.addEventListener('input',e=>{
 const t=e.target,d=t.dataset
 if(t.matches('textarea'))resize(t)
 if(t.id==='query'){
  const q=encodeURIComponent(t.value)
  const links=t.closest('.album').querySelectorAll('a')
  links[0].href='https://www.google.com/search?tbm=isch&q='+q
  links[1].href='https://www.pinterest.com/search/pins/?q='+q
  return
 }
 if(d.goal)goal(d.goal).title=t.value
 else if(d.actiontext){
  const [id,i]=d.actiontext.split(':')
  goal(id).actions[i]=t.value
 }else if(d.answer){
  if(d.answer==='dream.center.2'&&!data.map.custom)data.map.title=t.value||'Мой 2027'
  data.answers[d.answer]=t.value
 }
 else if(d.record){
  const [key,index]=d.record.split(':')
  list(key)[index]=t.value
 }else if(d.caption){
  const found=locate(d.caption)
  if(found)found.item.caption=t.value
  else (data.captions??={})[d.caption]=t.value
 }else if(d.map){data.map[d.map]=t.value;if(d.map==='title')data.map.custom=true}
 else if(d.crop){
  const [id,key]=d.crop.split(':')
  locate(id).item[key]=Number(t.value)
 }else if(t.id==='labels')data.map.labels=t.checked
 else return
 save()
 if(page().chapter===4){clearTimeout(timer);timer=setTimeout(()=>repaint().catch(message),100)}
})
main.addEventListener('change',e=>{
 const t=e.target
 if(t.id==='area'){area=t.value;render()}
 if(t.dataset.transfer){place(t.dataset.transfer,t.value);update()}
})
document.addEventListener('dragover',e=>{if(e.target.closest('[data-album]'))e.preventDefault()})
document.addEventListener('drop',e=>{
 const key=e.target.closest('[data-album]')?.dataset.album
 if(key){e.preventDefault();uploadFiles([...e.dataTransfer.files],key)}
})
document.addEventListener('paste',e=>{
 const key=(panel.open?panel:main).querySelector('[data-album]')?.dataset.album
 const items=[...e.clipboardData.files].filter(f=>f.type.startsWith('image/'))
 if(key&&items.length){e.preventDefault();uploadFiles(items,key)}
})
try{await open()}catch(err){console.error(err);$('#status').textContent='Хранилище недоступно. Скачай резервную копию перед закрытием.'}
render()
