'use strict'
// The database is the authority. A route, a remembered email or a URL fragment
// never grants entry. The two real account IDs live only in the server rules.
const el=id=>document.getElementById(id)
const studio=document.body.classList.contains('studio')
const editingPlan=!studio && location.hash==='#manage'
const showTogether=!studio && location.hash==='#together'
const panel=el('loginPanel'), content=el('ownerContent'), form=el('loginForm')
const controls=form.querySelector('fieldset')
const submit=el('loginSubmit'),resetButton=el('resetPassword'),verifyButton=el('verifyEmail')
const emailField=el('accountEmail'),passField=el('accountPass')
const home=new URL('./',location.href),studioURL=new URL('studio.html',home)
if(!studio&&!editingPlan&&!showTogether&&location.hash)history.replaceState(null,'',location.pathname+location.search)
if(editingPlan){
 el('entryTitle').textContent='编辑共享日历'
 el('authHint').textContent='请使用创作者账号登录。发布后，Liam 可以看到你的更新。'
}
const loginTitle=el('entryTitle').textContent,loginHint=el('authHint').textContent
const appSrc=document.body.dataset.app
let resetting=false,pendingVerification=null,working=false,session=null,refreshing=null,started=false
let parentPort=null
const children=new Map()
function status(message,info=false){
 const box=el('authStatus')
 box.textContent=message
 box.toggleAttribute('data-info',info)
}
function humanError(e){
 if(e.denied)return '这个账号无法打开此页面。请确认登录入口和账号。'
 if(e.name==='TimeoutError'||e.name==='AbortError')return '连接超时，请稍后再试。'
 if(e.name==='TypeError')return '暂时连不上日历服务，请检查网络后重试。'
 return e.message||'暂时无法进入，请稍后再试。'
}
function setBusy(value){working=value;controls.disabled=value;form.setAttribute('aria-busy',String(value))}
function resetMode(on){
 resetting=on
 pendingVerification=null;verifyButton.hidden=true
 el('entryTitle').textContent=on?'设置日历密码':loginTitle
 el('authHint').textContent=on?'输入预留的邮箱，打开收到的链接设置日历专用密码，再回来登录。':loginHint
 submit.textContent=on?'发送设置密码邮件':'登录'
 submit.value=on?'reset':'login'
 el('passwordRow').hidden=on
 passField.required=!on;passField.disabled=on;passField.value=''
 resetButton.textContent=on?'返回登录':'首次设置密码 / 忘记密码'
 status('')
}
async function account(op,payload){
 const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+op+'?key='+appKey,{
  method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',
  headers:{'Content-Type':'application/json','X-Firebase-Locale':'zh-CN'},body:JSON.stringify(payload),signal:AbortSignal.timeout(30000)
 })
 const data=await r.json()
 if(!r.ok){
  const code=String(data.error?.message||'').split(' ')[0]
  if(op==='sendOobCode'&&payload.requestType==='PASSWORD_RESET'&&code==='EMAIL_NOT_FOUND')return {}
  if(['EMAIL_NOT_FOUND','INVALID_PASSWORD','INVALID_LOGIN_CREDENTIALS','USER_DISABLED'].includes(code))throw Error('请检查邮箱和日历密码。首次使用，请先设置密码。')
  if(code==='INVALID_EMAIL')throw Error('请检查邮箱格式。')
  if(code==='TOO_MANY_ATTEMPTS_TRY_LATER')throw Error('请求次数较多，请稍后再试。')
  throw Error('暂时无法完成验证，请稍后重试。')
 }
 return data
}
function authorize(data){
 session={token:data.idToken,refresh:data.refreshToken,expires:Date.now()+Math.max(60,Number(data.expiresIn||3600)-300)*1000}
}
function clearSession(){
 session=null;pendingVerification=null
 parentPort?.close();parentPort=null
 for(const port of children.values()){port?.postMessage({lock:true});port?.close()}
 children.clear()
}
function signOut(){
 // Allow the browser's unsaved work warning to run before teardown.
 location.replace(studio?studioURL.href:home.href)
}
window.addEventListener('pagehide',()=>{
 clearSession()
 content.hidden=true
 if(document.querySelector('dialog[open]'))document.querySelector('dialog[open]').close()
 passField.value=''
})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
async function renew(){
 const old=session
 if(!old?.refresh){
  if(!parentPort)throw Error('会话已过期，请重新登录。')
  await receiveGrant()
  return
 }
 const res=await fetch('https://securetoken.googleapis.com/v1/token?key='+appKey,{
  method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
  body:new URLSearchParams({grant_type:'refresh_token',refresh_token:old.refresh}),signal:AbortSignal.timeout(25000)
 })
 if(!res.ok)throw Error('会话已过期，请重新登录。')
 const data=await res.json()
 if(session!==old)throw Error('会话已更改。')
 authorize({idToken:data.id_token,refreshToken:data.refresh_token,expiresIn:data.expires_in})
}
async function accessToken(){
 if(!session)throw Error('请重新登录。')
 if(Date.now()>=session.expires){
  if(!refreshing)refreshing=renew().finally(()=>{refreshing=null})
  await refreshing
 }
 if(!session?.token)throw Error('请重新登录。')
 return session.token
}
async function database(path,opts={}){
 return requestDB(path,{...opts,token:await accessToken()})
}
async function checkRole(){
 // Only the owner inherits read access to non-public paths. No role record
 // or personal identifier is exposed in the static build.
 try{await database('ownerAccess');return true}
 catch(e){if(e.denied)return false;throw e}
}
async function enter(){
 const [owner,state]=await Promise.all([checkRole(),database('active',{headers:{'X-Firebase-ETag':'true'}})])
 if((studio||editingPlan)&&!owner)throw Error('此页仅供创作者使用。请从「打开日历」进入。')
 let channel=state.value
 if(channel===null&&owner){
  const key=(crypto.randomUUID()+crypto.randomUUID()).replaceAll('-','')
  try{await database('active',{method:'PUT',value:key,headers:{'if-match':state.tag||'null_etag'}});channel=key}
  catch(e){if(e.status!==412)throw e;channel=(await database('active')).value}
 }
 if(typeof channel!=='string'||!/^[a-f0-9]{64}$/.test(channel))throw Error('共享日历暂未就绪，请联系创作者。')
 if(!session)throw Error('请重新登录。')
 const [app]=await Promise.all([import(appSrc),initialClock])
 started=true
 await app.start({database,channel,owner,editingPlan,openAuthorized,showTogether})
 if(!session)return
 passField.value='';emailField.value=''
 panel.hidden=true;content.hidden=false
 el('logOut').onclick=signOut
 window.dispatchEvent(new Event('resize'))
}
function failed(e){
 clearSession()
 if(started){
  controls.hidden=true
  status('加载日历时出错。'+humanError(e))
  const retry=document.createElement('button');retry.type='button';retry.className='soft';retry.textContent='重新打开';retry.onclick=()=>location.reload()
  form.append(retry)
 }else status(humanError(e))
}
resetButton.onclick=()=>{resetMode(!resetting);(emailField.value&&!resetting?passField:emailField).focus()}
function discardVerification(){pendingVerification=null;verifyButton.hidden=true;status('')}
emailField.oninput=passField.oninput=discardVerification
verifyButton.onclick=async()=>{
 if(working||!pendingVerification)return
 setBusy(true);status('正在发送验证邮件…',true)
 try{
  await account('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:pendingVerification})
  discardVerification()
  status('请点击邮件中的验证链接，再回到这里登录。',true)
 }catch(e){status(humanError(e))}finally{setBusy(false)}
}
form.onsubmit=async e=>{
 e.preventDefault()
 if(working||started)return
 const email=emailField.value.trim().toLowerCase()
 discardVerification();setBusy(true)
 try{
  if(resetting){
   status('正在请求设置密码邮件…',true)
   await account('sendOobCode',{requestType:'PASSWORD_RESET',email})
   resetMode(false)
   status('如果这是预留的邮箱，你会收到一封重设密码邮件。请设置独立的日历密码后登录，也可以检查垃圾邮件。',true)
   return
  }
  status('正在验证账号…',true)
  const result=await account('signInWithPassword',{email,password:passField.value,returnSecureToken:true})
  passField.value=''
  const user=(await account('lookup',{idToken:result.idToken})).users?.[0]
  if(!user||user.localId!==result.localId||user.email?.toLowerCase()!==email)throw Error('无法核对账号，请重新登录。')
  if(!user.emailVerified){
   pendingVerification=result.idToken;verifyButton.hidden=false
   return status('这个邮箱尚未验证。请点击「发送邮箱验证邮件」，验证后再登录。')
  }
  authorize(result)
  await enter()
 }catch(e){failed(e)}
 finally{passField.value='';setBusy(false)}
}

// Hand off short-lived ID tokens to editor/preview windows opened here.
// There is no login token in a URL, global callback or browser storage.
function openAuthorized(route){
 const target=new URL(route,home)
 if(![studioURL.href,home.href,home.href+'#manage',home.href+'#together'].includes(target.href))return
 const child=window.open(target.href,'liam-calendar-'+crypto.randomUUID())
 if(child)children.set(child,null)
 else location.assign(target.href)
}
window.addEventListener('message',e=>{
 if(!started||!session||e.origin!==location.origin||e.data!=='liam-calendar:connect'||!children.has(e.source)||children.get(e.source)||!e.ports[0])return
 try{
  if(![studioURL.href,home.href,home.href+'#manage',home.href+'#together'].includes(e.source.location.href))return
 }catch{return}
 const port=e.ports[0]
 children.set(e.source,port)
 port.onmessage=async event=>{
  if(event.data!=='access'||!session||e.source.closed)return
  try{port.postMessage({token:await accessToken(),expires:session.expires})}
  catch{port.postMessage({lock:true})}
 }
})
function receiveGrant(transfer){
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(Error('请登录后继续。')),8000)
  parentPort.onmessage=({data})=>{
   clearTimeout(timeout)
   if(data?.lock||!data?.token||!(data.expires>Date.now())){
    if(started){content.hidden=true;clearSession();location.reload()}
    reject(Error('请登录后继续。'));return
   }
   session={token:data.token,expires:data.expires}
   resolve()
  }
  if(transfer)window.opener.postMessage('liam-calendar:connect',location.origin,[transfer])
  parentPort.postMessage('access')
 })
}
async function begin(){
 resetMode(false)
 try{
  const opener=window.opener
  if(!window.name.startsWith('liam-calendar-')||!opener||opener.closed||opener.location.origin!==location.origin||
    ![studioURL.pathname,home.pathname,home.pathname+'index.html'].includes(opener.location.pathname))return
  window.name=''
  setBusy(true);status('正在载入日历…',true)
  const pipe=new MessageChannel()
  parentPort=pipe.port1
  await receiveGrant(pipe.port2)
  await enter()
 }catch(e){
  if(e.name!=='SecurityError')failed(e)
 }finally{setBusy(false)}
}
begin()

// Once the pixel coast has opened, carry the landscape to the sign-in page.
// No account or application data is queried to paint this public header.
initialClock.then(async()=>{
 if(!released(4))return
 const {makeCoast}=await import('./artwork.js?v=86fb1f82e4ce')
 document.body.classList.add('lc-entry-ready')
 const drawInto=selector=>{
  const el=document.querySelector(selector)
  if(!el)return
  const canvas=document.createElement('canvas');el.replaceChildren(canvas)
  const scene=makeCoast(canvas)
  const paint=()=>scene.draw(1.35)
  new ResizeObserver(paint).observe(el);paint()
 }
 drawInto('.entryArt')
 if(studio)drawInto('#land')
}).catch(()=>{})
