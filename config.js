'use strict'
const baseDB='https://liam-calendar-812d7-default-rtdb.asia-southeast1.firebasedatabase.app'
const appKey='AIzaSyDrdiJwgtoywmh8_2snQPY9zNxgNgkhBfE'
const sgDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Singapore'}).format(new Date())
async function requestDB(path,{method='GET',value,token,headers={},timeout=18000}={}){
 if(!token)throw Error('请重新登录。')
 const resp=await fetch(baseDB+'/'+path+'.json'+'?auth='+encodeURIComponent(token),{
  method,cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(timeout),headers,
  body:value===undefined?undefined:JSON.stringify(value)})
 if(!resp.ok){
  const denied=resp.status===401||resp.status===403
  const err=Error(resp.status===412?'内容已在别处更新，请刷新。':denied?'没有访问权限，请重新登录。':'云端未响应，请稍后重试。')
  err.status=resp.status;err.denied=denied;throw err
 }
 return {value:await resp.json(),tag:resp.headers.get('etag')}
}
async function asPhoto(file){
 if(!file)return ''
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>20000000)throw Error('请选用 20 MB 以内的 JPG、PNG 或 WebP 照片。')
 const img=await createImageBitmap(file),c=document.createElement('canvas')
 const ratio=Math.min(1,1500/Math.max(img.width,img.height))
 c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio))
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close()
 for(const q of [.86,.7,.55,.36]){const out=c.toDataURL('image/jpeg',q);if(out.length<=970000)return out}
 throw Error('图片压缩后过大，请换一张。')
}
