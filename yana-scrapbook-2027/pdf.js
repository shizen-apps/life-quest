import {title,subtitle,letter,spheres,chapters,reflections} from './content.js'
import {data,files,photos,list} from './model.js'
import {front,cuts,sticker,artwork,mystical,tint} from './theme.js'
import {related} from './goals.js'
import {studio} from './plates.js'
import {albumPDF,dimensions,printRow} from './album-pdf.js'
import {drawMap} from './map.js'
import {download,encode} from './media.js'

const bytes=async url=>new Uint8Array(await (await fetch(url)).arrayBuffer())
const fonts=async pdf=>{
 for(const name of ['NotoSans','Caveat']){
  const buffer=await bytes('./'+name+'.ttf')
  let raw=''
  for(let i=0;i<buffer.length;i+=16384)raw+=String.fromCharCode(...buffer.subarray(i,i+16384))
  pdf.addFileToVFS(name+'.ttf',btoa(raw))
  pdf.addFont(name+'.ttf',name,'normal')
 }
}
const present=key=>data.answers[key]?.trim()
const filled=key=>list(key).filter(v=>v.trim())
const section=(s,kind)=>s[kind].some(q=>present(q.id)||photos(q.id).length)||photos(kind+'.'+s.id).length
const memory=i=>present('memory.'+i+'.text')||present('memory.'+i+'.title')||photos('memory.'+i).length
const planned=()=>data.goals.some(g=>g.title.trim()||g.actions.some(a=>a.trim()))
export async function documentPDF(compact=false,all=false){
 const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true})
 await fonts(pdf)
 const {plate,sprig,letterPage}=studio(pdf)
 const book='Caveat',body='NotoSans'
 const ink='#383532',gold='#846744'
 let y=23,chapter=''
 function page(first=false){
  if(!first)pdf.addPage()
  pdf.setFillColor(mystical?'#faf0dd':'#fffcf7').rect(0,0,210,297,'F')
  if(!first&&!compact&&pdf.getNumberOfPages()!==2){
   const left=pdf.getNumberOfPages()%2
   const k=(pdf.getNumberOfPages()*7)%cuts.length
   const f=19/Math.max(cuts[k].width,cuts[k].height)
   pdf.addImage(sticker(k),'PNG',left?12:180,273,cuts[k].width*f,cuts[k].height*f,'cut'+k,'FAST')
  }
  pdf.setDrawColor('#dccfbb').setLineWidth(.25).line(20,278,190,278)
  if(!compact&&chapter){
   pdf.setFont(body).setFontSize(9).setTextColor(gold)
   pdf.text(chapter,20,16)
   pdf.line(20,19,190,19)
  }
  pdf.setFont(body).setFontSize(9).setTextColor(gold)
  pdf.text('2026  —  2027',40,283)
  if(!compact)ornament(283)
  pdf.text(String(pdf.getNumberOfPages()),170,283,{align:'right'})
  y=23
 }
 function ornament(at){
  pdf.setDrawColor('#b49a70').setLineWidth(.28)
  pdf.line(86,at,101,at).line(109,at,124,at)
  pdf.setFillColor('#ae8a5d')
  pdf.lines([[1.5,1.5],[-1.5,1.5],[-1.5,-1.5],[1.5,-1.5]],105,at-1.5,[1,1],'F',true)
 }
 function closing(){
  if(y>217)return
  const at=Math.min(238,y+26)
  ornament(at)
  pdf.setDrawColor('#b49a70').setLineWidth(.27)
  for(const d of [-1,1]){
   pdf.line(105+d*5,at,105+d*19,at-7)
   for(let j=0;j<3;j++){
    const x=105+d*(8+j*4),top=at-1.5-j*2
    pdf.ellipse(x,top-2,1.05,2.4,'S')
    pdf.ellipse(x+d*2,top+1.5,2.4,1.05,'S')
   }
  }
 }
 function room(height){if(y+height>271)page()}
 function text(value,size=12,style=body,color=ink,indent=0,after=4){
  if(!value?.trim())return
  const gap=size*.52
  pdf.setFont(style).setFontSize(size).setTextColor(color)
  const lines=pdf.splitTextToSize(value,170-indent*2)
  if(lines.length>1&&y+gap*Math.min(3,lines.length)>271){page();pdf.setFont(style).setFontSize(size).setTextColor(color)}
  for(const line of lines){
   if(y+gap>271){
    page()
    pdf.setFont(style).setFontSize(size).setTextColor(color)
   }
   pdf.text(line,20+indent,y+gap*.73)
   y+=gap
  }
  y+=after
 }
 function heading(value){
  room(44)
  text(value,28,book,ink,0,5)
  pdf.setDrawColor('#b49a70').setLineWidth(.4).line(20,y-2,58,y-2)
  y+=4
 }
 function sub(value){
  room(35)
  const depth=lines(value,21,158,book).length*10.92
  room(Math.min(210,depth+25))
  pdf.setDrawColor('#bc9564').setLineWidth(.55).line(20,y,20,y+9)
  text(value,21,book,mystical?'#863738':'#81533e',6,4)
 }
 async function pictures(key,limit){
  await albumPDF(photos(key),files,{
   pdf,room,limit,get y(){return y},set y(value){y=value},
   measure:(v,width)=>v.trim()?pdf.setFont(body).setFontSize(12).splitTextToSize(v,width):[],
   caption:(v,x,at)=>pdf.setFont(body).setFontSize(12).setTextColor(ink).text(v,x,at,{align:'center'}),
   longCaption:(v,i)=>text(v.trim()?i+'. '+v:'',11,body,ink)
  })
 }
 let sequence=0
 async function entry(key,label,value,color=ink,limit){
  const pics=photos(key),answer=value?.trim()||''
  const flip=sequence++%2===1
  const short=answer.length<130
  const size=short?18:answer.length<480?15:13
  const titleSize=short?23:19
  const photo=pics.length===1?await dimensions(pics[0],files):null
  if(photo&&photo.ratio<1.24&&answer.length<330){
   const pw=Math.min(90,Math.max(66,photo.ratio*93+16))
   const tw=180-pw-14
   const head=lines(label,titleSize,tw,book)
   const bodyText=answer?lines(answer,size,tw):[]
   const foot=photo.caption?.trim()?lines(photo.caption,12,pw-8):[]
   const noteH=head.length*titleSize*.46+bodyText.length*size*.5+22
   const picH=Math.min(y>130&&key.startsWith('summary.')?89:112,(pw-16)/photo.ratio+25)
   const total=Math.max(noteH,picH+foot.length*6)
   if(total<=158){
    room(total+2)
    const px=flip?195-pw:15
    const nx=flip?16:16+pw
    const top=y+(total-noteH)/2
    const py=y+(total-picH-foot.length*6)/2
    await printRow(pdf,[photo],px,py,pw,picH,flip)
    pdf.setFont(body).setFontSize(12).setTextColor(ink)
    foot.forEach((line,j)=>pdf.text(line,px+pw/2,py+picH+4+j*6,{align:'center'}))
    pdf.setFillColor(mystical?'#efddbd':'#f6eae0').roundedRect(nx,top+1,tw+12,noteH,2,2,'F')
    pdf.setFillColor(mystical?'#fff6e4':'#fff9ef').setDrawColor('#dabb8d').setLineWidth(.25)
    pdf.roundedRect(nx,top,tw+12,noteH,2,2,'FD')
    const sealX=nx+tw+4
    if(mystical){
     pdf.setFillColor('#782933').circle(sealX,top+1,6,'F')
     pdf.setDrawColor('#d7ac69').setLineWidth(.23).circle(sealX,top+1,4.8)
     pdf.setFillColor('#e9c88a').circle(sealX,top+1,2.9,'F')
     pdf.setFillColor('#782933').circle(sealX+1.1,top+.25,2.6,'F')
    }else{
     pdf.setFillColor('#deb0a7').lines([[23,-1],[0,4],[-23,1]],nx+tw/2-6,top-1.6,[1,1],'F',true)
    }
    let at=top+7
    pdf.setFont(book).setFontSize(titleSize).setTextColor(color)
    for(const line of head){pdf.text(line,nx+6,at+titleSize*.35);at+=titleSize*.46}
    pdf.setDrawColor('#b48853').line(nx+6,at+3,nx+tw*.47,at+3)
    at+=7
    pdf.setFont(body).setFontSize(size).setTextColor(ink)
    for(const line of bodyText){pdf.text(line,nx+6,at+size*.36);at+=size*.5}
    y+=total+7
    return
   }
  }
  // Lay out each piece of the note before drawing the paper behind it.
  const headingRows=lines(label,titleSize,154,book)
  const answerRows=answer?lines(answer,size,154):[]
  const rows=[...headingRows.map(line=>({line,face:book,pt:titleSize,shade:color,step:titleSize*.47})),
   ...answerRows.map(line=>({line,face:body,pt:size,shade:ink,step:size*.51}))]
  const total=rows.reduce((n,r)=>n+r.step,0)+20
  const reserve=pics.length===4?180:pics.length>1?68:pics.length?88:0
  room(total+reserve<245?total+reserve:Math.min(total,93))
  while(rows.length){
   if(271-y<46)page()
   const start=y,chunk=[]
   let h=17
   while(rows.length&&h+rows[0].step<=270-y){
    h+=rows[0].step
    chunk.push(rows.shift())
   }
   if(rows.length===1&&chunk.length>2){const last=chunk.pop();rows.unshift(last);h-=last.step}
   const pastel=sequence%3===0?'#e1e7d8':flip?'#f4dcd4':'#e5dcd2'
   pdf.setFillColor(pastel).roundedRect(20,start+1.4,172,h,2,2,'F')
   pdf.setFillColor('#fff9ef').setDrawColor('#d5bda0').setLineWidth(.27).roundedRect(19,start,172,h,2,2,'FD')
   const anchor=flip?143:37
   pdf.setFillColor(flip?'#ddaaa2':'#afba9d').lines([[29,-1.6],[0,5],[-29,1.6]],anchor,start-1.6,[1,1],'F',true)
   let at=start+8
   for(const row of chunk){
    if(row.face===body)pdf.setDrawColor('#e7dacc').setLineWidth(.16).line(28,at+row.step,182,at+row.step)
    pdf.setFont(row.face).setFontSize(row.pt).setTextColor(row.shade).text(row.line,28,at+row.step*.74)
    at+=row.step
   }
   y=start+h+7
   if(rows.length)page()
  }
  if(pics.length)await pictures(key,limit)
 }
 function lines(value,size,width,style=body){
  return pdf.setFont(style).setFontSize(size).splitTextToSize(value,width)
 }
 async function reflection(kind){
  for(const s of (kind==='dream'?spheres:spheres).filter(s=>all||section(s,kind))){
   const qs=s[kind].filter(q=>all||present(q.id)||photos(q.id).length)
   const single=photos(kind+'.'+s.id)
   const first=qs[0]
   const firstSize=first?lines(first.text,22,158,book).length*11.44+6:0
   const firstAnswer=first&&present(first.id)
   const firstPhotos=first?photos(first.id):single
   const keep=!first&&single.length===2?66:firstPhotos.length?125:firstSize+Math.min(82,firstAnswer?lines(firstAnswer,12,158).length*6.24+6:0)
   room(57+keep)
   const paired=single.length&&qs.some(q=>photos(q.id).length)
   const h=Math.min(!first?53:paired?52:qs.length<3?82:65,271-y-keep-7)
   const right=(spheres.indexOf(s)+(kind==='dream'?1:0))%2===1
   const top=y
   await plate(s,right?107:0,top,103,h,right?'left':'right',mystical?.41:.5)
   const center=right?61:149
   const name=lines(s.name,23,91,book)
   const desc=s.description?lines(s.description,11,89):[]
   let at=top+h/2-(name.length*10+desc.length*6)/2+7
   pdf.setFont(book).setFontSize(23).setTextColor(tint(s))
   for(const line of name){pdf.text(line,center,at,{align:'center'});at+=10}
   pdf.setFont(body).setFontSize(11).setTextColor(gold)
   for(const line of desc){pdf.text(line,center,at,{align:'center'});at+=6}
   pdf.setDrawColor('#b99a5b').line(center-22,at+1,center+22,at+1)
   y=top+h+7
   for(const q of qs){
    const answer=present(q.id)
    await entry(q.id,q.text,answer,tint(s),paired&&q===qs.at(-1)&&271-y>=93?Math.floor((271-y)/2)-7:undefined)
   }
   if(single.length)await pictures(kind+'.'+s.id)
   y+=5
  }
 }
 function goals(){
  let number=0
  for(const g of data.goals){
   if(!g.title.trim()&&!g.actions.some(a=>a.trim()))continue
   const names=related(g)
   room(Math.min(190,28+lines(g.title,21,160,book).length*11+(names?lines(names,10,170).length*5.2:0)))
   pdf.setFont(book).setFontSize(18).setTextColor(gold).text(String(++number).padStart(2,'0'),8,y+6)
   if(names)text(names,10,body,gold,0,2)
   text(g.title||'Действия',compact?19:21,book,ink,0,3)
   pdf.setDrawColor('#b99a5b').line(20,y,190,y)
   y+=4
   for(const row of g.actions.filter(a=>a.trim())){
    room(Math.min(60,lines(row,11,154).length*5.72+2))
    pdf.setDrawColor(gold).rect(20,y+1.5,3.5,3.5)
    text(row,11,body,ink,8,2)
   }
  }
 }
 page(true)
 if(compact){
  sprig(195,16,-1,1)
  heading(mystical?'Мой путь в 2027':'Мои цели и дела на 2027')
  goals()
 }else{
  pdf.setFillColor('#fffcf7').rect(0,0,210,297,'F')
  if(mystical)pdf.setFillColor('#522b35').rect(0,0,210,297,'F')
  const cover=front
  const image=pdf.getImageProperties(cover)
  const w=164,h=Math.min(175,w*image.height/image.width)
  pdf.addImage(cover,'JPEG',105-h*image.width/image.height/2,24,h*image.width/image.height,h)
  y=204
  pdf.setDrawColor('#b49a70').setLineWidth(.35).rect(15,15,180,255)
  sprig(20,263,1,-1);sprig(190,263,-1,-1)

  pdf.setFont(book).setFontSize(43).setTextColor(mystical?'#eee1cb':ink)
  pdf.text(title,105,y+12,{align:'center'})
  pdf.setFont(body).setFontSize(11).setTextColor(mystical?'#e3c78b':gold)
  
  pdf.setFont(book).setFontSize(23)
  pdf.text('2026 — 2027',105,y+32,{align:'center'})
  const toc=[]
  async function start(name,force=false){
   if(toc.length&&y<207&&(force||y>126)){
    const h=Math.min(129,263-y)
    await plate(spheres[[0,6,5,2,3,4][toc.length]],0,270-h,210,h,'top',.68)
    y=270
   }
   if(force||y>126||!toc.length){
    if(toc.length)closing()
    chapter='';page()
   }
   else {ornament(y+4);y+=13}
   toc.push([name,pdf.getNumberOfPages()])
   heading(name)
   chapter=pdf.getTextWidth(name)>155?chapters[1][0]:name
  }
  page()
  await letterPage(letter,book,body,ink)
  pdf.addImage(sticker(2),'PNG',78,242,50,38,'envelope','FAST')
  const hasPast=all||spheres.some(s=>section(s,'past'))
  const hasFuture=all||spheres.some(s=>section(s,'dream'))
  const hasMemories=[0,1,2,3,4].some(memory)||reflections.some((_,i)=>photos('summary.'+i).length||(i<2?filled('summary.'+i).length:present('summary.'+i)))
  const contentsPage=pdf.getNumberOfPages()+1
  if(contentsPage)page()
  const pastTitle=present('summary.9')||chapters[1][0]
  if(hasPast){
   await start(pastTitle,true)
   await reflection('past')
  }
  if(hasMemories){
   await start(chapters[2][0],y>50&&photos('memory.0').length===4)
   for(let i=0;i<5;i++)if(memory(i)){
    const key='memory.'+i
    await entry(key,present(key+'.title')||'Воспоминание '+(i+1),data.answers[key+'.text'])
   }
   for(const [i,name] of reflections.entries()){
    const entries=[present('summary.'+i)].filter(Boolean)
    if(entries.length||photos('summary.'+i).length)await entry('summary.'+i,name,entries.join('\n\n'))
   }
  }
  if(hasFuture){
   await start(chapters[3][0],!all&&!spheres.some(s=>s.dream.some(q=>present(q.id))))
   await reflection('dream')
  }
  await start(chapters[4][0],true)
  y+=12
  const map=await drawMap()
  pdf.addImage(new Uint8Array(await (await encode(map,'image/jpeg',.94)).arrayBuffer()),'JPEG',10,y+4,190,190)
  y+=202
  if(photos('extra').length){
   chapter=''
   page()
   sub('Фотографии для карты желаний')
   await pictures('extra')
  }
  if(planned()){
   await start(chapters[5][0])
   goals()
  }
  if(planned()&&y<170)await plate(spheres[4],0,Math.max(176,y+6),210,92,'top',.65)
  else if(planned())closing()
  chapter=''
  page()
  await plate(spheres[7],0,0,210,174,'bottom',.5)
  pdf.setFont(book).setFontSize(33).setTextColor(ink).text(title,105,187,{align:'center'})
  ornament(201)
  pdf.setFont(book).setFontSize(24).text('2026 — 2027',105,221,{align:'center'})
  pdf.setFont(book).setFontSize(20).text(letter.at(-1),105,248,{align:'center'})
  if(contentsPage){
  pdf.setPage(contentsPage)
  await plate(spheres[mystical?3:2],0,0,210,99,'bottom')
  y=104
  heading('Оглавление')
  for(const [label,n] of toc){
   pdf.setFont(body).setFontSize(11).setTextColor(ink)
   const flat=label.replace(/\s+/g,' ')
   const short=pdf.getTextWidth(flat)>145?pdf.splitTextToSize(flat,135)[0]+'…':flat
   pdf.text(short.replace(/\s+/g,' '),20,y+5)
   pdf.setDrawColor('#dccfbb').setLineWidth(.2).line(20,y+8,190,y+8)
   pdf.text(String(n),190,y+5,{align:'right'})
   y+=20
  }
  closing()
  }
 }
 const stamp=new Date().toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'}).replaceAll(':','-').replace(',','')
 const name=compact?(mystical?'Мой путь в 2027':'Мои цели и дела на 2027'):'Моя книга 2026–2027'
 download(pdf.output('blob'),name+' · '+stamp+'.pdf')
}

