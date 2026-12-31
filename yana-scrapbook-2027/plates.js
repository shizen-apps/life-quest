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
   ctx.fillStyle=paper;ctx.fillRect(0,0,w,h)
   const scale=Math.min((w-6)/img.width,(h-6)/img.height)
   const iw=img.width*scale,ih=img.height*scale
   ctx.translate(w/2,h/2);ctx.rotate((spheres.indexOf(s)%2?1:-1)*.035)
   ctx.shadowColor='#51362542';ctx.shadowBlur=13
   ctx.fillStyle='#ffffff';ctx.fillRect(-iw/2-1,-ih/2-1,iw+2,ih+2)
   ctx.shadowBlur=0;ctx.drawImage(img,-iw/2,-ih/2,iw,ih)
   ctx.fillStyle='#adba95cc';ctx.fillRect(-iw*.16,-ih/2-2,iw*.32,5)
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
  const height=78
  await plate(spheres[5],6,4,98,64);await plate(spheres[6],106,4,98,64)
  sprig(12,273,1,-1);sprig(198,273,-1,-1)
  let y=height+4
  for(const [i,value] of letter.entries()){
   const sign=i===letter.length-1
   const size=!i?31:sign?25:15
   pdf.setFont(!i||sign?book:body).setTextColor(ink).setFontSize(size)
   const rows=pdf.splitTextToSize(value,158)
   for(const row of rows){
    pdf.text(row,!i?105:sign?184:26,y,{align:!i?'center':sign?'right':'left'})
    y+=size*.51
   }
   y+=6
  }
 }
 return {plate,sprig,letterPage}
}

