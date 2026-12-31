import {data,files,validate} from './model.js'
import {replace} from './storage.js'
import {download} from './media.js'
const digest=async blob=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))).join('.')
const read=blob=>new Promise((resolve,reject)=>{
 const reader=new FileReader()
 reader.onload=()=>resolve(reader.result.split(',')[1])
 reader.onerror=reject
 reader.readAsDataURL(blob)
})
export async function backup(){
 const doc=structuredClone(data),images=[]
 for(const [id,blob] of [...files])images.push([id,await read(blob),await digest(blob)])
 const body={version:3,doc,images}
 const checksum=await digest(new Blob([JSON.stringify(body)]))
 download(new Blob([JSON.stringify({body,checksum})],{type:'application/json'}),'Резервная копия.json')
}
export async function restore(file){
 const {body,checksum}=JSON.parse(await file.text())
 if(body.version!==3||checksum!==await digest(new Blob([JSON.stringify(body)])))throw Error()
 const images=new Map()
 for(const [id,encoded,hash] of body.images){
  if(typeof id!=='string'||images.has(id)||!/^[-a-f0-9]{36}$/.test(id))throw Error()
  const blob=new Blob([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],{type:'image/jpeg'})
  if(await digest(blob)!==hash)throw Error()
  const image=await createImageBitmap(blob)
  image.close()
  images.set(id,blob)
 }
 validate(body.doc,new Set(images.keys()))
 if(!confirm('Заменить текущую книгу данными из копии? Все изменения после создания копии будут потеряны.'))return false
 await replace(body.doc,images)
 return true
}

