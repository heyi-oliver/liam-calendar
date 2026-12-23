'use strict'
const baseDB='https://liam-calendar-812d7-default-rtdb.asia-southeast1.firebasedatabase.app'
const appKey='AIzaSyDrdiJwgtoywmh8_2snQPY9zNxgNgkhBfE'
const editions=[{"id":1,"version":"1.0","at":"2026-12-17T00:00:00+08:00","icon":"mail","title":"今天有明信片","summary":"打开当天寄来的照片或短笺。","detail":"收好以后，今天还能从「今日来信」重看。过了新加坡时间零点，明信片会收起。","cta":"看看今天","route":"mail","note":"原日历保留。可以只发一张照片，或只写一句话。回信默认关闭。"},{"id":2,"version":"1.1","at":"2026-12-17T10:39:00+08:00","icon":"spark","title":"第一簇火花","summary":"每天打开日历，火花就会点亮。","detail":"连续来三天，分别能拿 1、2、3 枚。断一天从 1 枚重新算，攒下的火花一直在。点火花看看能换什么。","cta":"去看火花","route":"sparks","note":"首次打开自动记分。商店只有预告，不扣分。"},{"id":3,"version":"1.1.1","at":"2026-12-18T16:00:00+08:00","icon":"calendar","title":"这一周，来了几天？","summary":"火花里多了一排日期章。","detail":"点火花就能看到最近七天，每天拿了几枚、最长连着来了几天，都记在里面。周六、周日也照常算。","cta":"翻开七日记录","route":"sparks","note":"补上最近七天的印章和完整记录，不改变计分规则。"},{"id":4,"version":"1.2","at":"2026-12-21T16:00:00+08:00","releasedOn":"2026-12-22","icon":"today","title":"日历搬到了海边","summary":"点日期看安排，点加号记一件事。","detail":"点「日历」就能打开原来的月历。想分享某天的安排，点「分享这一天」。只有你勾选并发送的标题和时间会被分享。","cta":"看看今天","route":"today","note":"启用 A 版海岸首页、周历、月历、相册和信箱。Liam 可以选择分享或撤回某天的标题与时间。"},{"id":5,"version":"1.3","at":"2026-12-22T16:00:00+08:00","icon":"gifts","title":"火花商店开门了","summary":"第一批礼物是两张海边风景。","detail":"打开「兑换」挑一张，确认后才会花掉火花。换到的卡片会留在相册里，随时可以保存。","cta":"去挑一张","route":"gifts","note":"开放原创数字卡片「海风单车」和「屋顶的两只猫」，各限一次。无实物承诺。","paused":true},{"id":6,"version":"2.0","at":"2026-12-23T10:13:12+08:00","icon":"shop","title":"海风小馆开张了","summary":"点小岛上的「小馆」，从两张桌子开始营业。","detail":"点地面走动，走近客人接单，再去取料、炒饭、上菜。赚到的店款能雇人、扩店。日历和「一起做」都在导航里，点头像可以切回海岸。","cta":"去小馆","route":"shop","note":"小岛首页和原版海风小馆已开放。点头像可以切回海岸。店款与火花分开，夜市篇仍只在创作室试玩。"}].map(r=>({...r,stamp:Date.parse(r.at)}))
// A later chapter may ship while an earlier chapter stays on hold.
const publishedThrough=6
const included=item=>!!item&&item.id<=publishedThrough&&!item.paused
let sgOffset=0
const sgMs=()=>Date.now()+sgOffset
const sgFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Singapore'})
const sgDay=()=>sgFormat.format(sgMs())
const available=item=>included(item)&&sgMs()>=item.stamp&&(!item.releasedOn||sgDay()>=item.releasedOn)
const liveEdition=()=>editions.filter(available).at(-1)||editions[0]
const released=id=>available(editions[id-1])
const shareReady=()=>released(4)
let clockTask=0,clockRetry=0
async function checkWallClock(retry=false){
 // Use only the date from this site's own HTTPS response. Database rules
 // independently check every private read and every timed write.
 const task=++clockTask,timeout=retry?9500:3600
 clearTimeout(clockRetry)
 try{
  const start=Date.now()
  const result=await fetch('./index.html',{method:'HEAD',cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(timeout)})
  const date=Date.parse(result.headers.get('Date')),end=Date.now(),elapsed=end-start
  if(task===clockTask&&result.ok&&Number.isFinite(date)&&elapsed>=0&&elapsed<=timeout){
   const drift=date+500-(start+end)/2
   // Avoid moving an accurate device clock forward by the time spent
   // negotiating a connection. The HTTP Date header has one-second precision.
   sgOffset=Math.abs(drift)<=elapsed/2+500?0:Math.round(drift)
   return true
  }
 }catch{}
 // A slow first response should never delay login for a second timeout.
 if(!retry&&task===clockTask)clockRetry=setTimeout(()=>{if(!document.hidden)checkWallClock(true)},5500)
 return false
}
const initialClock=checkWallClock()
window.addEventListener('online',()=>{if(!document.hidden)checkWallClock()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkWallClock()})
setInterval(()=>{if(!document.hidden)checkWallClock()},30*60*1000)
async function requestDB(path,{method='GET',value,token,headers={},timeout=18000,stream=false,signal}={}){
 if(!token)throw Error('请重新登录。')
 const endpoint=baseDB+'/'+path+'.json?auth='+encodeURIComponent(token)
 if(stream){
  // Use the browser's text/event-stream parser. WebKit's generic fetch
  // reader can buffer the final record when two writes arrive together.
  if(signal.aborted)throw Error('closed')
  return new Promise((_,reject)=>{
   const feed=new EventSource(endpoint,{withCredentials:false})
   const close=err=>{
    feed.close()
    signal.removeEventListener('abort',abort)
    reject(err)
   }
   const abort=()=>close(Error('closed'))
   signal.addEventListener('abort',abort,{once:true})
   feed.onerror=()=>close(Error('reconnect'))
   for(const name of ['put','patch','keep-alive','cancel','auth_revoked']){
    feed.addEventListener(name,e=>{
     if(signal.aborted||feed.readyState===EventSource.CLOSED)return
     try{stream(name,name==='put'||name==='patch'?JSON.parse(e.data):null)}
     catch(err){close(err)}
    })
   }
  })
 }
 const resp=await fetch(endpoint,{
  method,cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',credentials:'omit',
  signal:signal||AbortSignal.timeout(timeout),headers,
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
