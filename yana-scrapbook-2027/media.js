import {files} from './model.js'
export const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
export const encode=(surface,type='image/jpeg',quality=.92)=>new Promise((res,rej)=>surface.toBlob(blob=>blob?res(blob):rej(Error()),type,quality))
export async function optimize(file){
 if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('Выбери JPEG, PNG или WebP')
 const image=await createImageBitmap(file,{imageOrientation:'from-image'})
 const factor=Math.min(1,2200/Math.max(image.width,image.height))
 const surface=canvas(Math.max(1,Math.round(image.width*factor)),Math.max(1,Math.round(image.height*factor)))
 const ctx=surface.getContext('2d')
 ctx.fillStyle='#fffaf2'
 ctx.fillRect(0,0,surface.width,surface.height)
 ctx.drawImage(image,0,0,surface.width,surface.height)
 image.close()
 return encode(surface)
}
const urls=new Map()
export function url(id){
 const blob=files.get(id)
 if(urls.get(id)?.blob!==blob){
  if(urls.has(id))URL.revokeObjectURL(urls.get(id).url)
  urls.set(id,{blob,url:URL.createObjectURL(blob)})
 }
 return urls.get(id).url
}
export function cleanup(){
 for(const [id,item] of urls)if(files.get(id)!==item.blob){
  URL.revokeObjectURL(item.url)
  urls.delete(id)
 }
}
export function download(blob,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download=name
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
