import {artwork,mystical} from './theme.js'
import {spheres} from './content.js'
export function studio(pdf){
 const paper=mystical?'#faf0dd':'#fffcf7'
 const cache=new Map()
 // Crop only decorative artwork, never a personal photograph.
 async function plate(s,x,y,w,h,fade='bottom',focus=.45){
  const src=artwork(s),alias=[src,w,h,fade,focus].join(':')
  if(!cache.has(alias)){
   const img=new Image()
   img.src=src
   await img.decode()
   const c=document.createElement('canvas')
   c.width=w*8;c.height=h*8
   const ctx=c.getContext('2d')
   ctx.scale(8,8)
   const scale=Math.max(w/img.width,h/img.height)*1.16
   const iw=img.width*scale,ih=img.height*scale
   ctx.drawImage(img,(w-iw)/2,(h-ih)*focus,iw,ih)
   for(const edge of fade.split(' ')){
    const side=edge==='left'||edge==='right',rev=edge==='left'||edge==='top'
    const g=ctx.createLinearGradient(0,0,side?w:0,side?0:h)
    g.addColorStop(rev?0:1,paper)
    g.addColorStop(rev?.45:.55,paper+'00')
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
   }
   cache.set(alias,c.toDataURL('image/jpeg',.94))
  }
  pdf.addImage(cache.get(alias),'JPEG',x,y,w,h,alias,'FAST')
 }
 function sprig(x,y,d=1,v=1){
  pdf.setDrawColor('#b58d53').setLineWidth(.27)
  for(let i=0;i<7;i++){
   const a=x+d*i*4,b=y+v*i*i*.32
   pdf.line(a,b,a+4*d,y+v*(i+1)**2*.32)
   pdf.setFillColor(i%2?'#c8a064':mystical?'#86804b':'#a0ac89')
   for(const t of [-1,1]){
    const u=4*d,z=t*4*v
    pdf.lines([[0,z*.6,u*.45,z,u,z],[-u*.15,-z*.8,-u*.5,-z,-u,-z]],a,b,[1,1],'F',true)
   }
  }
  pdf.setFillColor(mystical?'#963e35':'#d29d90')
  for(let i=0;i<3;i++)pdf.circle(x+d*(7+i*2),y+v*(6+i%2*2),1.1,'F')
 }
 async function letterPage(letter,book,body,ink){
  const height=mystical?96:126
  await plate(spheres[mystical?0:1],0,0,210,height,'bottom',mystical?.29:.46)
  sprig(12,273,1,-1);sprig(198,273,-1,-1)
  let y=height+4
  for(const [i,value] of letter.entries()){
   const sign=i===letter.length-1
   const size=!i?31:sign?23:mystical?13:15
   pdf.setFont(!i||sign?book:body).setTextColor(ink).setFontSize(size)
   const rows=pdf.splitTextToSize(value,158)
   for(const row of rows){
    pdf.text(row,!i?105:sign?184:26,y,{align:!i?'center':sign?'right':'left'})
    y+=size*.51
   }
   y+=mystical?5:8
  }
 }
 return {plate,sprig,letterPage}
}
