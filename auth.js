'use strict'
let identity=null,channel='',expiryTime=0
const flashAuth=s=>document.getElementById('authStatus').textContent=s
async function account(op,payload){
 const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+op+'?key='+appKey,{method:'POST',body:JSON.stringify(payload),headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(30000)})
 const d=await r.json()
 if(!r.ok)throw Error(({EMAIL_EXISTS:'邮箱已注册，请直接登录或重设密码。',INVALID_LOGIN_CREDENTIALS:'请检查邮箱和日历密码。尚未注册请点「首次设置」。',INVALID_EMAIL:'请检查邮箱地址。',TOO_MANY_ATTEMPTS_TRY_LATER:'尝试次数过多，请稍后再试。'})[d.error?.message]||'暂时无法完成验证，请稍后重试。')
 return d
}
async function sessionToken(){
 if(!identity)throw Error('请登录。')
 if(Date.now()>expiryTime){
 if(!identity.refreshToken){
  if(window.opener&&!window.opener.closed){
   const next=await window.opener.calendarAccess()
   if(next.key!==channel)throw Error('会话已变化，请重新登录。')
   identity={idToken:next.token};expiryTime=next.expires
   return identity.idToken
  }
  throw Error('会话已过期，请先导出备份，再重新登录。')
 }
 const r=await fetch('https://securetoken.googleapis.com/v1/token?key='+appKey,{method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:identity.refreshToken})})
 if(!r.ok)throw Error('登录已过期，请刷新并重新登录。')
 const d=await r.json();identity={idToken:d.id_token,refreshToken:d.refresh_token};expiryTime=Date.now()+3300000
 }
 return identity.idToken
}
async function ownerDB(path,opt={}){return requestDB(path,{...opt,token:await sessionToken()})}
function loginPanel(init){
 const panel=document.getElementById('loginPanel')
 const form=document.getElementById('loginForm')
 async function enter(){
   await init()
   panel.hidden=true;document.getElementById('ownerContent').hidden=false
 }
 // Only accept a session from the studio that opened this same-origin editor.
 if(location.hash==='#manage'&&window.opener){
   try{
    const opener=window.opener
    if(opener.location.origin===location.origin&&opener.location.pathname===new URL('studio.html',location.href).pathname&&typeof opener.calendarAccess==='function'){
     flashAuth('正在载入共享日历…')
     opener.calendarAccess().then(async state=>{
      channel=state.key;identity={idToken:state.token};expiryTime=state.expires
      await enter()
     }).catch(()=>flashAuth('请登录后继续。'))
    }
   }catch{}
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault()
  const op=e.submitter.value,email=form.elements.email.value.trim().toLowerCase(),password=form.elements.password.value
  if(op!=='reset'&&password.length<10)return flashAuth('日历密码请使用至少 10 个字符。')
  form.querySelectorAll('button').forEach(b=>b.disabled=true)
  flashAuth('正在连接…')
  try{
   if(op==='reset'){
    await account('sendOobCode',{requestType:'PASSWORD_RESET',email})
    return flashAuth('若该账号已注册，请查看邮箱中的密码重设链接。')
   }
   const res=await account(op==='first'?'signUp':'signInWithPassword',{email,password,returnSecureToken:true})
   form.elements.password.value=''
   const user=(await account('lookup',{idToken:res.idToken})).users[0]
   if(!user.emailVerified){
    await account('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:res.idToken})
    return flashAuth('请打开邮箱里的验证链接，再回到这里登录。若未收到请检查垃圾邮件。')
   }
   identity=res;expiryTime=Date.now()+3300000
   const state=await ownerDB('active',{headers:{'X-Firebase-ETag':'true'}})
   channel=state.value
   if(!channel){
    channel=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','')
    await ownerDB('active',{method:'PUT',value:channel,headers:{'if-match':state.tag||'null_etag'}})
   }
   await enter()
  }catch(err){identity=null;flashAuth(err.name==='TypeError'?'无法连接 Google 服务，请检查网络。':err.message)}
  finally{form.querySelectorAll('button').forEach(b=>b.disabled=false)}
 })
}
