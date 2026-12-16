'use strict'
const $=s=>document.querySelector(s),esc=t=>String(t??'').replace(/[<>&"']/g,k=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[k]));
const names=['晴日小镇','春日花溪','金色秋野','冬日列车']
let cards=[],today='',which='',scene=0,image='',dirty=false,lock=false,friendURL='',alarm,deadline=0
const form=$('#postForm'),modal=$('#modal'),notice=$('#notice'),dateField=$('#when')
const find=()=>cards.find(c=>c.day===which)
function flash(s){
 clearTimeout(alarm);$('#toast').textContent=s;$('#toast').hidden=false;
 alarm=setTimeout(()=>$('#toast').hidden=true,3600)
}
async function api(query,data){
 const path='channels/'+channel+'/letters/'
 if(query==='studio'){
  const now=Date.now(),today=sgDay(),expires=Date.parse(today+'T00:00:00+08:00')+86400000
  const {value}=await ownerDB(path.slice(0,-1))
  return {today,key:channel,now,expires,cards:Object.values(value||{}).sort((a,b)=>b.day.localeCompare(a.day))}
 }
 if(query.startsWith('photo'))return {photo:cards.find(c=>c.day===query.split('=')[1])?.photo||''}
 const day=data.day
 if(!/^20\d\d-\d\d-\d\d$/.test(day))throw Error('请选择有效日期。')
 const current=await ownerDB(path+day,{headers:{'X-Firebase-ETag':'true'}})
 if((current.value?.rev||'')!==data.rev)throw Error('来信已在其他设备上更改，请刷新。')
 const opens=Date.parse(day+'T00:00:00+08:00')
 if(data.action==='publish'&&day<sgDay())throw Error('送达日期已过。')
 const card=data.action==='delete'?null:{...data,opens,closes:opens+86400000,picture:!!data.photo,published:data.action==='publish'?1:0,rev:crypto.randomUUID()}
 if(current.value)await ownerDB('history/'+day+'/'+current.value.rev,{method:'PUT',value:current.value})
 if(current.value&&!current.tag)throw Error('无法校验版本，请稍后重试。')
 await ownerDB(path+day,{method:'PUT',value:card,headers:{'if-match':current.tag||'null_etag'}})
 return {ok:true}
}
function busy(state){
 lock=state
 for(const f of form.querySelectorAll('input,textarea,button'))f.disabled=state
 $('#newLetter').disabled=state
 if(!state)phase()
}
function label(c){return !c.published?'草稿':c.day===today?'今日开放':c.day<today?'已结束':'待送达'}
function phase(){
 const c=find()
 $('#phase').textContent=dirty?'有未保存的修改':c?label(c):'新信'
 $('#compose').textContent=c?'编辑来信':'写一封信'
 $('#publish').disabled=which<today||lock
 $('#publish').textContent=which<today?'日期已过':which===today?(c?.published?'更新来信':'立即发布'):(c?.published?'更新定时':'定时发布')
 $('#draft').textContent=c?.published?'撤回为草稿':'存草稿'
}
function list(){
 $('#mailList').innerHTML=cards.length?cards.map(c=>'<div class="mailItem '+(c.day===which?'reading':'')+'"><button data-open="'+c.day+'"><span>'+c.day.replaceAll('-','.')+' · '+label(c)+'</span><b>'+esc(c.title)+'</b></button><button data-remove="'+c.day+'" aria-label="删除 '+esc(c.title)+'">删除</button></div>').join(''):'<div class="empty">还没有来信。<br>选个日子，写下第一份惊喜吧。</div>'
}
function pick(n){
 scene=n
 $('#stationery').innerHTML=names.map((s,i)=>'<button class="station" type="button" data-sc="'+i+'" aria-pressed="'+(i===scene)+'"><div class="landscape s'+i+'"></div>'+s+'</button>').join('')
}
function thumb(s){
 image=s;$('#picRow').hidden=!s
 if(s)$('#thumb').src=s;else $('#thumb').removeAttribute('src')
}
function change(){dirty=true;notice.textContent='';phase()}
function reset(day){
 which=day;dirty=false;dateField.value=day;$('#file').value='';notice.textContent=''
 const c=find();$('#subject').value=c?.title||'';$('#bodyText').value=c?.body||'';$('#url').value=c?.link||''
 pick(c?.scene??0);thumb('');list();phase()
}
async function loadDay(day,force=false){
 if(lock)return
 if(!force&&dirty&&!confirm('切换日期会放弃未保存的修改。继续吗？')){dateField.value=which;return}
 const c=cards.find(x=>x.day===day)
 if(c?.picture){
 busy(true)
 try{const r=await api('photo&day='+day);if(!r.photo)throw Error('照片加载失败');reset(day);thumb(r.photo)}
 catch(e){dateField.value=which;flash(e.message)}finally{busy(false)}
 }else reset(day)
}
function freeDay(){
 let d=today
 while(cards.some(c=>c.day===d))d=new Date(Date.parse(d)+86400000).toISOString().slice(0,10)
 return d
}
async function sync(init=false){
 const r=await api('studio');today=r.today;cards=r.cards;deadline=performance.now()+r.expires-r.now
 $('#studioClock').textContent='新加坡 · '+today.replaceAll('-','.')
 if(r.key){friendURL=new URL('./',location.href).href+'#invite='+r.key;$('#share').disabled=false;$('#visit').hidden=false;$('#visit').href=friendURL}
 if(init)await loadDay(cards.find(c=>c.day===today)?.day||today,true)
 list();phase()
}
function fields(){
 const link=$('#url').value.trim(),title=$('#subject').value.trim()
 if(!form.reportValidity()||!title){notice.textContent='请填写日期和标题。';return}
 if(dateField.value!==which){notice.textContent='日期还未选好，请重新选择。';return}
 if(link&&(!/^https:\/\//i.test(link)||new URL(link).username||new URL(link).password)){notice.textContent='请使用 https 开头的链接。';return}
 return {title,day:which,body:$('#bodyText').value,link,scene,photo:image,rev:find()?.rev||''}
}
async function save(action){
 if(lock)return
 const c=fields();if(!c)return
 if(action==='draft'&&find()?.published&&!confirm('撤回这封已发布的信并保存为草稿？'))return
 busy(true);notice.textContent='正在保存…'
 try{
 await api('save',{...c,action});dirty=false
 notice.textContent=action==='draft'?'已存为草稿，只有你能看到。':which===today?'已发布，朋友现在打开日历就能看到。':'已定时，将在 '+which+' 新加坡时间零点开放。'
 flash(notice.textContent)
 await sync()
 }catch(e){notice.textContent=e.message}finally{busy(false)}
}
form.oninput=e=>{if(!['file','when'].includes(e.target.id))change()}
form.onsubmit=e=>{e.preventDefault();save('publish')}
$('#draft').onclick=()=>save('draft')
dateField.onchange=()=>{if(dateField.value&&dateField.validity.valid)loadDay(dateField.value)}
$('#stationery').onclick=e=>{const t=e.target.closest('[data-sc]');if(t){pick(+t.dataset.sc);change()}}
$('#newLetter').onclick=()=>{loadDay(freeDay());$('.write').scrollIntoView({behavior:'smooth'})}
$('#file').onchange=async e=>{const file=e.target.files[0];if(!file)return;busy(true);try{thumb(await asPhoto(file));change()}catch{flash('请选择能正常打开、20 MB 以内的照片。');e.target.value=''}finally{busy(false)}}
$('#removePic').onclick=()=>{thumb('');$('#file').value='';change()}
$('#mailList').onclick=async e=>{
 if(lock)return
 const btn=e.target.closest('button');if(!btn)return
 if(btn.dataset.open){await loadDay(btn.dataset.open);$('.write').scrollIntoView({behavior:'smooth'});return}
 const day=btn.dataset.remove,c=cards.find(x=>x.day===day)
 if(!c||!confirm('确认删除 '+day+' 的「'+c.title+'」和随信照片？'))return
 busy(true)
 try{await api('delete',{action:'delete',day,rev:c.rev});await sync();if(day===which)reset(which);flash('来信已删除')}catch(err){flash(err.message)}finally{busy(false)}
}
$('#share').onclick=async()=>{if(!friendURL)return;try{await navigator.clipboard.writeText(friendURL);flash('已复制朋友链接，只发给收信人哦。')}catch{prompt('复制这条完整的朋友链接',friendURL)}}
$('#preview').onclick=()=>{
 const c=fields();if(!c)return
 modal.innerHTML='<div class="inner"><div class="split"><h2>来信预览</h2><button class="soft" id="return">继续编辑</button></div>'+messageCard(c)+'</div>'
 $('#return').onclick=()=>modal.close();modal.showModal()
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
setInterval(()=>{if(deadline&&performance.now()>=deadline&&!lock){deadline=0;sync().catch(()=>flash('日期同步失败，请刷新。'))}},2000)
async function loadInbox(){
 const pane=$('#received')
 try{
 const data=(await ownerDB('inbox')).value
 const messages=Object.values(data||{}).flatMap(group=>Object.values(group)).sort((a,b)=>b.time-a.time)
 pane.replaceChildren()
 if(!messages.length)pane.textContent='还没有收到留言。朋友从专属链接进入后，可以写信或寄照片给你。'
 for(const item of messages){
  const article=document.createElement('article');article.className='received'
  const title=document.createElement('b')
  title.textContent=(item.name||'朋友')+' · '+new Date(item.time).toLocaleString('zh-CN',{timeZone:'Asia/Singapore'})
  const p=document.createElement('p');p.textContent=item.text;article.append(title,p)
  if(/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(item.photo)){
   const img=new Image();img.alt='留言附图';img.loading='lazy';img.src=item.photo
   const a=document.createElement('a');a.href=item.photo;a.download='小镇回信-'+item.time+'.jpg';a.textContent='保存图片';article.append(img,a)
  }
  pane.append(article)
 }
 }catch{pane.textContent='暂时无法读取留言，请稍后刷新。'}
}
$('#reloadInbox').onclick=loadInbox
loginPanel(async()=>{await sync(true);loadInbox()})

async function calendarAccess(){
 if(!channel||!identity)throw Error('请先登录')
 return {token:await sessionToken(),key:channel,expires:expiryTime}
}
$('#openPlan').onclick=e=>{
 e.preventDefault()
 window.open(new URL('./#manage',location.href).href,'_blank')
}

function messageCard(card){
 const pic=card.photo?'<img class="memento" src="'+esc(card.photo)+'" alt="随信照片">':'';
 const button=card.link?'<a class="gift" rel="noopener noreferrer" target="_blank" href="'+esc(card.link)+'">打开随信礼物</a>':''
 return '<div id="post" class="letter"><article><div class="landscape s'+card.scene+'"></div><div class="split"><b>'+esc(card.title)+'</b><span class="postmark">'+card.day.replaceAll('-','.')+'</span></div>'+pic+(card.body?'<p>'+esc(card.body)+'</p>':'')+button+'<footer>新加坡时间 · 今日限定</footer></article></div>'
}
