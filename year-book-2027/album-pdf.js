import {mystical} from './theme.js'

export async function dimensions(p,files){
 const blob=files.get(p.id)
 const image=await createImageBitmap(blob)
 const ratio=image.width/image.height
 image.close()
 return {...p,blob,ratio}
}

// Paint a photographic print at 254 dpi. Keep the text in the PDF itself.
export async function printRow(pdf,items,x,y,width,height,flip=false){
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(width*10);canvas.height=Math.round(height*10)
 const c=canvas.getContext('2d')
 c.scale(10,10)
 c.fillStyle=mystical?'#faf0dd':'#fffcf7'
 c.fillRect(0,0,width,height)
 c.imageSmoothingQuality='high'
 const n=items.length
 const h=Math.min(height-25,(width-16-(n-1)*12)/items.reduce((a,p)=>a+p.ratio,0))
 let left=(width-h*items.reduce((a,p)=>a+p.ratio,0)-(n-1)*12)/2
 const positions=[]
 function twig(x,y,d){
  c.save();c.translate(x,y);c.scale(d,1)
  c.lineWidth=.34;c.strokeStyle='#967141'
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-12,-15,-7,-37);c.stroke()
  for(let i=0;i<9;i++){
   c.save()
   c.translate(-8*Math.sin((i+1)*.22),-3-i*3.7)
   c.rotate(i%2?.62:-.93)
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-3,-4,-1,-6,0,-9);c.bezierCurveTo(2,-6,3,-3,0,0)
   c.fillStyle=(mystical?['#8c6335','#bea064','#61633e']:['#a1a57c','#7b8969','#cfb585'])[i%3]
   c.fill();c.strokeStyle='#ffebba';c.lineWidth=.16;c.beginPath();c.moveTo(0,0);c.lineTo(0,-7);c.stroke()
   c.restore()
  }
  for(let i=0;i<3;i++){
   c.fillStyle=mystical?'#862735':'#d6958c'
   c.beginPath();c.arc(-1-i*2,-12-(i%2)*3,1.45,0,7);c.fill()
  }
  if(mystical){
   c.fillStyle='#e1bd6d'
   for(const [u,v] of [[-1,-28],[-12,-41],[-3,-36]]){
    c.beginPath();c.moveTo(u,v-2.3);c.lineTo(u+.48,v-.5);c.lineTo(u+1.6,v);c.lineTo(u+.48,v+.5);c.lineTo(u,v+2.3);c.lineTo(u-.48,v+.5);c.lineTo(u-1.6,v);c.lineTo(u-.48,v-.5);c.fill()
   }
  }else{
   for(const [u,v] of [[-6,-9],[-10,-16],[-4,-19]]){
    for(let j=0;j<5;j++){
     c.fillStyle=j%2?'#e6b3a9':'#f2cdc5'
     c.beginPath();c.arc(u+2*Math.cos(j*1.257),v+2*Math.sin(j*1.257),1.7,0,7);c.fill()
    }
    c.fillStyle='#ac7a45';c.beginPath();c.arc(u,v,1,0,7);c.fill()
   }
  }
  c.restore()
 }
 for(const [i,p] of items.entries()){
  const w=h*p.ratio,dir=(i+Number(flip))%2?1:-1
  const cx=left+w/2,cy=height/2+(n>1?dir*2:0)-1
  positions.push({cx,w})
  c.save();c.translate(cx,cy);c.rotate(dir*Math.min(.073,5/Math.max(w,h)))
  c.shadowColor='#481f1b52';c.shadowBlur=24;c.shadowOffsetY=12
  c.fillStyle='#fffdf5';c.fillRect(-w/2-3,-h/2-3,w+6,h+9)
  c.shadowColor='transparent'
  c.strokeStyle='#d5b892';c.lineWidth=.24;c.strokeRect(-w/2-3,-h/2-3,w+6,h+9)
  const img=await createImageBitmap(p.blob)
  c.drawImage(img,-w/2,-h/2,w,h);img.close()
  c.save();c.translate(0,-h/2-2);c.rotate(-dir*.13)
  const tape=Math.min(26,w*.63)
  c.fillStyle=mystical?'#bd9057bf':'#dfaa9cbd'
  c.fillRect(-tape/2,-3,tape,6)
  c.strokeStyle='#ffefbab0';c.lineWidth=.24
  for(let k=-tape/2+2;k<tape/2;k+=3){c.beginPath();c.arc(k,0,.55,0,7);c.stroke()}
  c.restore()
  c.restore()
  left+=w+12
 }
 if(h>36){
  const first=positions[0],last=positions.at(-1)
  twig(Math.max(17,first.cx-first.w/2-1),height-6,1)
  if(n>1||width>105)twig(Math.min(width-17,last.cx+last.w/2),height-8,-1)
 }
 pdf.addImage(canvas.toDataURL('image/jpeg',.95),'JPEG',x,y,width,height)
 canvas.width=0
 return positions
}

export async function albumPDF(items,files,layout){
 const records=[]
 for(const p of items)records.push(await dimensions(p,files))
 const {room,pdf,measure,caption}=layout
 for(let i=0;i<records.length;){
  const rest=records.length-i
  const count=rest===1?1:rest===3&&records.slice(i).every(p=>p.ratio<.85)?3:rest===3&&records[i].ratio>1.2?1:2
  const row=records.slice(i,i+count)
  const ratio=row.reduce((a,p)=>a+p.ratio,0)
  const natural=Math.min(148,25+(164-12*(count-1))/ratio)
  const labels=row.map(p=>measure(p.caption,Math.min(145,Math.max(24,p.ratio*(natural-25)-5))))
  const depth=Math.max(...labels.map(l=>l.length))*6
  const separate=depth>30||count>1&&depth>0
  const extra=separate?0:depth
  const target=records.length===4?Math.min(86,natural):Math.max(Math.min(natural,ratio<1.5?106:69),Math.min(layout.limit||150,natural))
  const available=270-layout.y-extra
  const height=available>=Math.min(target,ratio<1.5?98:Math.max(59,target*.73))?Math.min(available,target):target
  room(height+extra)
  await printRow(pdf,row,15,layout.y,180,height,i%4===2)
  layout.y+=height
  if(separate)row.forEach((p,j)=>layout.longCaption(p.caption,j+1))
  else labels[0].forEach(line=>{caption(line,105,layout.y+4);layout.y+=6})
  layout.y+=4
  i+=count
 }
}
