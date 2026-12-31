import {spheres,areas,pages,reflections,finale} from './content.js'

import {validateGoals} from './goals.js'
export const empty=()=>({
 page:0,burned:false,goals:[],links:{},answers:{},lists:{},albums:{},map:{
 title:'Мой 2027',phrase:'',labels:true,
 cells:Object.fromEntries(areas.map(a=>[a.id,[]]))
 }
})
export const albumKeys=[...spheres.map(s=>'past.'+s.id),...spheres.map(s=>'dream.'+s.id),...Array.from({length:5},(_,i)=>'memory.'+i),'extra']
albumKeys.push(...spheres.flatMap(s=>[...s.past,...s.dream].map(q=>q.id)),...finale.dream.map(q=>q.id),'dream.center',...reflections.map((_,i)=>'summary.'+i))
export const listKeys=['summary.0','summary.1',...spheres.flatMap(s=>['goal.'+s.id,'action.'+s.id])]
const keys=[...finale.dream.map(q=>q.id),...spheres.flatMap(s=>[...s.past,...s.dream].map(q=>q.id)),...reflections.slice(2).map((_,i)=>'summary.'+(i+2)),...Array.from({length:5},(_,i)=>['memory.'+i+'.title','memory.'+i+'.text']).flat()]
export const data=empty()
export const files=new Map()
export const album=key=>data.albums[key]??=[]
export const list=key=>data.lists[key]??=[]
export const cell=key=>data.map.cells[key]
export const placement=id=>({id,x:50,y:50,zoom:1,caption:''})
export function locate(id){
 for(const a of areas){
  const item=cell(a.id).find(p=>p.id===id)
  if(item)return {area:a.id,item}
 }
}
export const photos=key=>album(key).map(id=>({id,caption:locate(id)?.item.caption??data.captions?.[id]??''}))
export function detach(id){
 const found=locate(id)
 if(!found)return
 const {area,item}=found
 data.captions??={}
 data.captions[id]=item.caption
 cell(area).splice(cell(area).indexOf(item),1)
}
export function place(id,area){
 const old=locate(id)?.item
 detach(id)
 cell(area).push(old??{...placement(id),caption:data.captions?.[id]??''})
}
export function validate(d,ids){
 const check=x=>{if(!x)throw Error('Недопустимые данные')}
 const object=o=>o&&typeof o==='object'&&!Array.isArray(o)
 const record=(o,valid,fn)=>check(object(o)&&Object.entries(o).every(([k,v])=>valid.includes(k)&&fn(v)))
 const string=v=>typeof v==='string'
 check(Number.isInteger(d.page)&&pages[d.page])
 if(d.step!==undefined)check(Number.isInteger(d.step)&&d.step>=0&&d.step<=(pages[d.page].chapter===5?42:6))
 validateGoals(d)
 check(typeof d.burned==='boolean')
 record(d.answers,keys,string)
 record(d.lists,listKeys,v=>Array.isArray(v)&&v.every(string))
 const used=new Set()
 record(d.albums,albumKeys,v=>Array.isArray(v)&&v.every(id=>ids.has(id)&&!used.has(id)&&used.add(id)))
 check(used.size===ids.size)
 record(d.captions??{},[...ids],string)
 check(string(d.map.title)&&string(d.map.phrase)&&typeof d.map.labels==='boolean')
 const placed=new Set()
 record(d.map.cells,areas.map(a=>a.id),v=>Array.isArray(v)&&v.every(p=>{
  const range=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max
  return ids.has(p.id)&&!placed.has(p.id)&&string(p.caption)&&range(p.x,0,100)&&range(p.y,0,100)&&range(p.zoom,1,4)&&placed.add(p.id)
 }))
 check(areas.every(a=>Array.isArray(d.map.cells[a.id])))
}
