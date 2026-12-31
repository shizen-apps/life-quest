export function ritual(done){
 return `<section class="gate fire"><div class="seal">✧</div>
 ${done?'<h1>Отпущено</h1><p>Впереди — новая глава. И ты сама решаешь, чем её наполнить</p>':`
 <h1>То, что останется в прошлом</h1>
 <p>Не всё, что было частью твоей истории, должно стать частью твоего будущего</p>
 <label>Что я хочу оставить в 2026 году и не брать с собой дальше?
 <textarea autocomplete="off" spellcheck="false" id="paper"></textarea></label>
 <button class="primary" data-action="burn">Предать огню</button>`}
 <button data-action="go:12">Мир, который я создаю — 2027</button></section>`
}
export function burn(done){
 if(!confirm('После сжигания написанное не сохранится'))return
 const paper=document.querySelector('#paper')
 paper.value=''
 paper.disabled=true
 const scene=paper.closest('.fire')
 scene.inert=true
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return done()
 paper.classList.add('burn')
 for(let i=0;i<60;i++){
  const spark=document.createElement('i')
  spark.style.left=Math.random()*85+7+'%'
  spark.style.animationDelay=Math.random()*1.8+'s'
  spark.style.setProperty('--drift',Math.random()*140-70+'px')
  scene.append(spark)
 }
 setTimeout(done,3400)
}
