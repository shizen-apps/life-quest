import {spheres} from './content.js'
export const mystical=false
const sheet=new Image()
sheet.src='./sheet.png'
await sheet.decode()
// Individual die cuts in the original transparent sticker sheet.
const outlines=[
'0 445 55 392 209 378 267 430 277 516 305 551 278 602 62 626 0 595',
'610 492 686 472 695 391 814 273 936 292 993 363 982 516 1024 560 984 616 778 646 751 602 610 618',
'466 1008 617 953 653 1060 500 1108',
'862 882 904 761 938 731 943 675 994 632 1047 579 1090 605 1107 637 1175 653 1195 898 1127 919 873 901',
'257 362 302 315 501 296 624 283 644 364 589 555 484 600 334 620',
'807 1148 818 1077 842 1078 817 1010 867 986 893 906 968 931 1031 910 1119 922 1139 966 1199 991 1194 1153 955 1174 821 1165',
'0 729 21 713 29 647 79 625 115 646 140 694 176 705 223 684 276 734 287 924 7 969',
'541 96 574 63 599 6 848 0 902 154 879 278 646 303 614 261 564 247',
'0 44 96 14 162 70 190 0 245 0 291 76 344 128 324 190 275 219 289 291 236 373 41 389 8 305',
'551 907 581 812 621 753 670 721 779 738 868 777 853 917 875 939 814 1042 635 996 594 955',
'354 67 370 20 499 8 540 71 535 251 376 299 305 273 275 218 342 185 358 113',
'998 395 1117 349 1199 407 1199 517 1091 573 998 523',
'137 1120 167 1005 192 953 282 946 346 1051 244 1113 160 1175',
'0 1001 108 945 160 996 109 1179 7 1175',
'285 828 341 630 534 606 596 653 491 798 565 930 515 981 284 958'
]
export const cuts=outlines.map(path=>{
 const points=path.split(' ').map(Number),xs=points.filter((_,i)=>i%2===0),ys=points.filter((_,i)=>i%2)
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=Math.max(...xs)-Math.min(...xs);c.height=Math.max(...ys)-Math.min(...ys)
 g.translate(-Math.min(...xs),-Math.min(...ys))
 g.clip(new Path2D('M'+path+' Z'));g.drawImage(sheet,0,0)
 return c
})
const pairs=[[0,9],[1,8],[2,12],[3,13],[4,11],[5,7],[6,14],[7,10],[8,9]]
export const palette=['#954c3a','#63546a','#984e59','#5e6549','#92542f','#52694f','#53627c','#8f4330']
export const tint=s=>palette[spheres.indexOf(s)]||'#75442f'
export function collage(i,cover=false){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=900;c.height=cover?980:680
 g.fillStyle=['#fae0cb','#eee3dc','#f5ded9','#dce2d4'][i%4];g.fillRect(0,0,900,c.height)
 g.fillStyle='#fff8'
 for(let j=0;j<1000;j+=40){g.fillRect(j,0,3,c.height);g.fillRect(0,j,900,3)}
 function paste(id,x,y,size,angle){
  const img=cuts[id],f=size/Math.max(img.width,img.height)
  g.save();g.translate(x,y);g.rotate(angle);g.shadowColor='#48291536';g.shadowBlur=10;g.shadowOffsetY=7
  g.drawImage(img,-img.width*f/2,-img.height*f/2,img.width*f,img.height*f);g.restore()
 }
 if(cover){
  paste(6,185,184,290,-.12);paste(7,692,145,300,.15);paste(8,434,451,428,-.06)
  paste(10,117,482,202,-.2);paste(0,695,788,339,.13);paste(4,236,808,297,-.08);paste(11,771,437,198,.12)
 }else{
  paste(pairs[i][0],272,292,490,-.07);paste(pairs[i][1],687,427,370,.14)
 }
 return c.toDataURL('image/jpeg',.94)
}
export const cards=pairs.map((_,i)=>collage(i))
export const front='./cover.png'
export const artwork=s=>cards[spheres.indexOf(s)]||front
export const artTag=s=>'<img src="'+artwork(s)+'" alt="">'
export const sticker=id=>cuts[id].toDataURL()



