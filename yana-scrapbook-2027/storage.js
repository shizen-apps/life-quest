import {data,files,validate} from './model.js'
import {migrate} from './goals.js'
const status=document.querySelector('#status')
let db,revision=0,failed=false
const error=()=>{failed=true;status.textContent='Ошибка сохранения. Скачай резервную копию и проверь свободное место.'}
const done=tx=>new Promise((resolve,reject)=>{
 tx.oncomplete=resolve
 tx.onabort=()=>reject(tx.error)
})
export async function open(){
 const req=indexedDB.open('yana-scrapbook-2027',1)
 req.onupgradeneeded=()=>{
  req.result.createObjectStore('book')
  req.result.createObjectStore('photos')
 }
 db=await new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})
 const tx=db.transaction(['book','photos'])
 const book=tx.objectStore('book').get('current')
 const photos=tx.objectStore('photos')
 const keys=photos.getAllKeys(),values=photos.getAll()
 await done(tx)
 if(book.result){
  validate(book.result,new Set(keys.result))
  migrate(book.result)
  Object.assign(data,book.result)
  keys.result.forEach((id,i)=>files.set(id,values.result[i]))
 }
 status.textContent='Все изменения сохранены'
 navigator.storage?.persist?.().catch(()=>{})
}
function write(doc,images,replace){
 const tx=db.transaction(['book','photos'],'readwrite')
 const store=tx.objectStore('photos')
 try{
  if(replace)store.clear()
  for(const [id,blob] of images)blob?store.put(blob,id):store.delete(id)
  tx.objectStore('book').put(doc,'current')
 }catch(err){tx.abort();throw err}
 return done(tx)
}
let pending=new Map()
export function save(changes=[]){
 for(const [id,blob] of changes)pending.set(id,blob)
 const current=++revision
 status.textContent='Сохранение…'
 const changeset=new Map(pending)
 try{
  write(data,changeset,false).then(()=>{
   if(current!==revision)return
   pending.clear()
   failed=false
   status.textContent='Все изменения сохранены'
  },error)
 }catch{error()}
}
export async function replace(doc,images){
 migrate(doc)
 await write(doc,images,true)
 revision++
 pending.clear()
 failed=false
 for(const k of Object.keys(data))delete data[k]
 Object.assign(data,doc)
 files.clear()
 for(const [id,blob] of images)files.set(id,blob)
 status.textContent='Все изменения сохранены'
}
window.addEventListener('beforeunload',e=>{
 if(failed||pending.size){e.preventDefault();e.returnValue=''}
})

