import {areas} from './content.js'
import {data,files,cell} from './model.js'
import {canvas,encode,download} from './media.js'
import {artwork,mystical,tint} from './theme.js'
const order=[0,1,2,3,8,4,5,6,7]
function label(ctx,text,x,y,w,h,max,color='#383532'){
 if(!text)return
 ctx.fillStyle=color
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 let size=max,lines
 do{
  ctx.font=size+'px Book, serif'
  lines=[]
  for(const paragraph of text.split('\n')){
   let current=''
   for(const token of paragraph.split(/(\s+)/)){
    if(ctx.measureText(current+token).width>w&&current){
     lines.push(current)
     current=''
    }
    current+=token
   }
   lines.push(current)
  }
  if(lines.length*size*1.15<=h&&lines.every(t=>ctx.measureText(t).width<=w))break
  size*=.9
 }while(size>3)
 lines.forEach((text,i)=>ctx.fillText(text,x,y+(i-(lines.length-1)/2)*size*1.15,w))
}
function ornament(ctx,x,y){
 ctx.strokeStyle='#a38b62'
 ctx.lineWidth=3
 ctx.beginPath()
 ctx.ellipse(x,y,105,105,0,0,Math.PI*2)
 ctx.stroke()
 label(ctx,'✦',x,y,175,175,115,'#967d58')
}
async function photo(ctx,p,x,y,w,h){
 const img=await createImageBitmap(files.get(p.id))
 const ratio=Math.max(w/img.width,h/img.height)*p.zoom
 const sw=w/ratio,sh=h/ratio
 ctx.drawImage(img,(img.width-sw)*p.x/100,(img.height-sh)*p.y/100,sw,sh,x,y,w,h)
 img.close()
 if(p.caption.trim()){
  const band=Math.min(h*.34,145)
  ctx.fillStyle='#fffaf2ed'
  ctx.fillRect(x,y+h-band,w,band)
  label(ctx,p.caption,x+w/2,y+h-band/2,w*.91,band*.88,50)
 }
}
export async function drawMap(){
 await document.fonts.load('60px Book')
 const surface=canvas(3000),ctx=surface.getContext('2d')
 ctx.fillStyle=mystical?'#522b35':'#ede3d5'
 ctx.fillRect(0,0,3000,3000)
 ctx.imageSmoothingQuality='high'
 for(let i=0;i<9;i++){
  const index=order[i],area=areas[index],items=cell(area.id)
  const x=60+i%3*968,y=60+Math.floor(i/3)*968,w=944
  const center=index===8,caption=center?data.map.title:data.map.labels?area.name:''
  const band=center?items.length?340:944:caption?145:0
  ctx.fillStyle=mystical?tint(area):center?'#e7d6c6':'#fffaf2'
  ctx.fillRect(x,y,w,w)
  if(items.length){
   const cols=Math.ceil(Math.sqrt(items.length)),rows=Math.ceil(items.length/cols)
   const height=(w-band)/rows
   for(let j=0;j<items.length;j++){
    const row=Math.floor(j/cols),width=w/Math.min(cols,items.length-row*cols)
    const two=items.length===2
    const tall=two&&index%2===0
    const left=tall?x:x+j%cols*width
    const top=tall?y+j*(w-band)/2:y+row*height
    const pw=tall?w:width
    const ph=tall?(w-band)/2:height
    await photo(ctx,items[j],left+20,top+20,pw-40,ph-40)
    ctx.strokeStyle='#dfba79';ctx.lineWidth=4
    ctx.strokeRect(left+15,top+15,pw-30,ph-30)
   }
  }else if(!center){
   const img=new Image()
   img.src=artwork(area)
   await img.decode()
   const h=w-band-38,iw=w-38
   const scale=Math.max(iw/img.width,h/img.height)
   const sw=iw/scale,sh=h/scale
   ctx.save()
   ctx.beginPath()
   const arch=16
   ctx.roundRect(x+19,y+19,iw,h,[arch,arch,24,24])
   ctx.clip()
   ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)*.43,sw,sh,x+19,y+19,iw,h)
   ctx.strokeStyle='#dfba79';ctx.lineWidth=12;ctx.stroke()
   ctx.restore()
  }
  if(!items.length&&!center){ctx.fillStyle=index%2?'#eab49ac9':'#a7b39bd9';ctx.fillRect(x+328,y,288,60);ctx.fillStyle='#fff8';for(let t=0;t<288;t+=28)ctx.fillRect(x+328+t,y,5,60)}ctx.strokeStyle='#c5a582';ctx.lineWidth=5;ctx.strokeRect(x+12,y+12,w-24,w-24)
  for(const side of [-1,1]){
   const cx=x+472+side*422
   for(const cy of [y+50,y+w-50]){
    ctx.fillStyle='#b99a5b'
    ctx.beginPath()
    ctx.moveTo(cx,cy-21);ctx.lineTo(cx+13,cy);ctx.lineTo(cx,cy+21);ctx.lineTo(cx-13,cy)
    ctx.closePath();ctx.fill()
   }
  }
  if(center){
   if(!items.length){
    ctx.strokeStyle='#b99a5b';ctx.lineWidth=4
    ctx.beginPath();ctx.arc(x+472,y+472,443,0,2*Math.PI);ctx.stroke()
    for(let i=0;i<16;i++){
     const angle=i*Math.PI/8
     label(ctx,'✦',x+472+Math.cos(angle)*410,y+472+Math.sin(angle)*410,55,55,48,'#b99a5b')
    }
    label(ctx,mystical?'☽':'✦',x+472,y+143,155,155,120,'#b99a5b')
   }
   label(ctx,caption,x+472,y+w-band*.62,850,band*.42,items.length?78:110,mystical?'#fffaf2':'#383532')
   label(ctx,data.map.phrase,x+472,y+w-band*.26,830,band*.3,65,mystical?'#f8e4c3':'#383532')
  }else if(caption)label(ctx,caption,x+472,y+w-77,875,130,82,mystical?'#fff2d7':'#383532')
 }
 ctx.strokeStyle='#a38b62'
 ctx.lineWidth=3
 ctx.strokeRect(30,30,2940,2940)
 return surface
}
export async function exportMap(){
 download(await encode(await drawMap(),'image/png'),mystical?'Атлас моего будущего.png':'Моя карта желаний.png')
}

