import {Ink, makeCoast, makeIsle, memoryPrint} from './artwork.js?v=86fb1f82e4ce'
export async function start({database, channel, owner, editingPlan, openAuthorized}) {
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
  const now=sgMs(),today=sgDay(),expires=Date.parse(today+'T00:00:00+08:00')+86400000
  const {value}=await database(path.slice(0,-1))
  return {today,key:channel,now,expires,cards:Object.values(value||{}).sort((a,b)=>b.day.localeCompare(a.day))}
 }
 if(query.startsWith('photo'))return {photo:cards.find(c=>c.day===query.split('=')[1])?.photo||''}
 const day=data.day
 if(!/^20\d\d-\d\d-\d\d$/.test(day)||new Date(day+'T12:00:00+08:00').toISOString().slice(0,10)!==day)throw Error('请选择有效日期。')
 const current=await database(path+day,{headers:{'X-Firebase-ETag':'true'}})
 if((current.value?.rev||'')!==data.rev)throw Error('来信已在其他设备上更改，请刷新。')
 const opens=Date.parse(day+'T00:00:00+08:00')
 if(data.action==='publish'&&day<sgDay())throw Error('送达日期已过。')
 const card=data.action==='delete'?null:{...data,opens,closes:opens+86400000,picture:!!data.photo,published:data.action==='publish'?1:0,rev:crypto.randomUUID()}
 if(current.value)await database('history/'+day+'/'+current.value.rev,{method:'PUT',value:current.value})
 if(current.value&&!current.tag)throw Error('无法校验版本，请稍后重试。')
 await database(path+day,{method:'PUT',value:card,headers:{'if-match':current.tag||'null_etag'}})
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
 $('#phase').textContent=dirty?'有未保存的修改':c?label(c):'新卡片'
 $('#compose').textContent=c?'编辑明信片':'寄张明信片'
 $('#publish').disabled=which<today||lock
 $('#publish').textContent=which<today?'日期已过':which===today?(c?.published?'更新卡片':'立即发布'):(c?.published?'更新定时':'定时发布')
 $('#draft').textContent=c?.published?'撤回为草稿':'存草稿'
}
function list(){
 $('#mailList').innerHTML=cards.length?cards.map(c=>'<div class="mailItem '+(c.day===which?'reading':'')+'"><button data-open="'+c.day+'"><span>'+c.day.replaceAll('-','.')+' · '+label(c)+'</span><b>'+esc(cardLabel(c))+'</b></button><button data-remove="'+c.day+'" aria-label="删除 '+esc(cardLabel(c))+'">删除</button></div>').join(''):'<div class="empty">这里会留着寄出的卡片和草稿。</div>'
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
 const c=find();$('#subject').value=c?.title||'';$('#bodyText').value=c?.body||'';$('#url').value=c?.link||'';$('#moreOptions').open=!!c?.link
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
 if(r.key){friendURL=new URL('./',location.href).href;$('#share').disabled=false;$('#visit').hidden=false;$('#visit').href=friendURL}
 if(init)await loadDay(cards.find(c=>c.day===today)?.day||today,true)
 list();phase()
}
function fields(){
 const link=$('#url').value.trim(),title=$('#subject').value.trim(),body=$('#bodyText').value.trim()
 if(!form.reportValidity()){notice.textContent='请核对送达日期或礼物链接。';return}
 if(!title&&!body&&!image&&!link){notice.textContent='放一张照片，或者写一句话就可以寄出。';return}
 if(dateField.value!==which){notice.textContent='日期还未选好，请重新选择。';return}
 if(link)try{
  const u=new URL(link)
  if(u.protocol!=='https:'||u.username||u.password)throw Error()
 }catch{$('#moreOptions').open=true;notice.textContent='请使用 https 开头的链接。';return}
 return {title,day:which,body,link,scene,photo:image,rev:find()?.rev||''}
}
function cardLabel(c){return c.title||(c.picture||c.photo?'照片明信片':c.body?'一句话':'随卡礼物')}
$('#url').oninvalid=()=>{$('#moreOptions').open=true}
async function save(action){
 if(lock)return
 const c=fields();if(!c)return
 if(action==='draft'&&find()?.published&&!confirm('撤回这封已发布的信并保存为草稿？'))return
 busy(true);notice.textContent='正在保存…'
 try{
 await api('save',{...c,action});dirty=false
 notice.textContent=action==='draft'?'已存为草稿，只有你能看到。':which===today?'已发布，Liam 登录后就能看到。':'已定时，将在 '+which+' 新加坡时间零点开放。'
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
 if(!c||!confirm('确认删除 '+day+' 的「'+cardLabel(c)+'」和随信照片？'))return
 busy(true)
 try{await api('delete',{action:'delete',day,rev:c.rev});await sync();if(day===which)reset(which);flash('来信已删除')}catch(err){flash(err.message)}finally{busy(false)}
}
$('#share').onclick=async()=>{if(!friendURL)return;try{await navigator.clipboard.writeText(friendURL);flash('已复制日历首页。Liam 需要用预留的邮箱登录。')}catch{prompt('复制日历网址',friendURL)}}
$('#preview').onclick=()=>{
 const c=fields();if(!c)return
 modal.innerHTML='<div class="inner"><div class="split"><h2>明信片预览</h2><button class="soft" id="return">继续编辑</button></div>'+messageCard(c)+'</div>'
 $('#return').onclick=()=>modal.close();modal.showModal()
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=''}}
setInterval(()=>{if(deadline&&performance.now()>=deadline&&!lock){deadline=0;sync().catch(()=>flash('日期同步失败，请刷新。'))}},2000)
async function loadInbox(){
 const pane=$('#received')
 try{
 const data=(await database('inbox')).value
 const messages=Object.values(data||{}).flatMap(group=>Object.values(group)).sort((a,b)=>b.time-a.time)
 pane.replaceChildren()
 if(!messages.length)pane.textContent='目前还没有收到卡片。'
 for(const item of messages){
  const article=document.createElement('article');article.className='received'
  const title=document.createElement('b')
  title.textContent=(item.name||'Liam')+' · '+new Date(item.time).toLocaleString('zh-CN',{timeZone:'Asia/Singapore'})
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
$('#openPlan').onclick=e=>{e.preventDefault();openAuthorized('./#manage')}
$('#visit').onclick=e=>{e.preventDefault();openAuthorized('./')}
await sync(true)
loadInbox()

// Both studio preview and recipient use this same renderer. A single image
// is a finished postcard. Keep previous titles, full notes and gift links.
function messageCard(card){
 const photo=typeof card.photo==='string'&&/^data:image\/jpeg;base64,\/9j\/[a-z0-9+/=]+$/i.test(card.photo)
 let link=''
 if(card.link)try{
  const u=new URL(card.link)
  if(u.protocol==='https:'&&!u.username&&!u.password)link='<a class="lc-gift-link" href="'+esc(u.href)+'" rel="noopener noreferrer" target="_blank">打开随卡礼物 ↗</a>'
 }catch{}
 const title=card.title?'<b class="lc-post-title">'+esc(card.title)+'</b>':''
 const note=card.body?.trim()?'<p>'+esc(card.body)+'</p>':''
 const scene=[0,1,2,3].includes(card.scene)?card.scene:0
 const front=photo?'<img alt="随卡照片" class="memento" src="'+esc(card.photo)+'">':'<div class="landscape s'+scene+'"></div>'
 const stamp='<div class="lc-postmark">'+Ink.i('mail',24)+'<time>'+esc(card.day?.replaceAll('-','.'))+'</time><small>SG</small></div>'
 return '<div id="post" class="lc-post '+(photo?'photo':'paper')+'"><article>'+front+'<div class="lc-post-strip">'+title+stamp+'</div>'+note+link+'</article></div>'
}

// The creator can play in an isolated preview slot from the studio.
// Liam's game opens from the island, with optimistic concurrency on saves.
let currentGame=null
async function enterRestaurant(){
 if(currentGame||(!owner&&!released(6)))return
 const root=$('#ownerContent')
 const host=document.createElement('div')
 const scroll=scrollY
 const localSlot=owner?'coast.kitchen.creator.v8':'coast.kitchen.play.v8'
 const path='channels/'+channel+'/kitchen'
 let initial='',etag,remote=!owner,stopped=false,last='',pending=null,busy=false,timer=0
 currentGame=host
 function savedLabel(text){
  const label=host.querySelector('.kg-savelabel')
  if(label)label.textContent=text
 }
 function localOnly(message){
  remote=false;clearTimeout(timer);pending=null
  savedLabel(message)
  const tip=host.querySelector('.kg-toast')
  if(tip){tip.hidden=false;tip.textContent=message;setTimeout(()=>{tip.hidden=true},4700)}
 }
 async function push(){
  clearTimeout(timer);timer=0
  if(!remote||busy||!pending||pending===last)return
  busy=true;const snapshot=pending;pending=null
  try{
   const response=await database(path,{method:'PUT',value:snapshot,headers:{'if-match':etag,'X-Firebase-ETag':'true'}})
   last=snapshot;etag=response.tag
   if(!etag){
    const check=await database(path,{headers:{'X-Firebase-ETag':'true'}})
    if(!check.tag||check.value!==snapshot)throw Error()
    etag=check.tag
   }
   savedLabel('进度已同步 · 店款与火花分开')
  }catch(e){
   localOnly(e.status===412?'别处有新进度。本局只存本机，可以导出保留。':'这次进度只存本机，暂停后可以导出。')
  }finally{
   busy=false
   if(pending!==null&&remote){if(stopped)push();else if(!timer)timer=setTimeout(push,12000)}
  }
 }
 function save(data,force){
  if(!remote)return
  if(!last&&data.includes('"started":false')&&!initial)return
  pending=data
  if(stopped||document.hidden){push();return}
  if(!timer)timer=setTimeout(push,force?2600:12000)
 }
 function leave(){
  stopped=true
  push()
  host.remove();root.hidden=false;currentGame=null
  document.body.classList.remove('lc-playing')
  window.dispatchEvent(new Event('resize'));window.scrollTo(0,scroll)
  if(typeof attend==='function')attend()
 }
 try{
  const [{mountKitchen,restoreKitchen},remoteSave]=await Promise.all([
   import('./kitchen.js?v=423cfaadae7c'),
   remote?database(path,{headers:{'X-Firebase-ETag':'true'}}).catch(()=>null):Promise.resolve(null)
  ])
  if(remote&&(!remoteSave||remoteSave.value&&!remoteSave.tag))remote=false
  etag=remoteSave?.tag||'null_etag'
  if(remoteSave?.value){
   if(restoreKitchen(remoteSave.value)){initial=remoteSave.value;last=initial}
   else remote=false
  }
  if(!owner&&initial){
   try{
    const ownSave=localStorage.getItem(localSlot),local=restoreKitchen(ownSave),cloud=restoreKitchen(initial)
    if(local&&cloud&&(local.orders>cloud.orders||local.orders===cloud.orders&&local.clock>cloud.clock+10)){
     if(confirm('此浏览器还有一份进度（已售 '+local.orders+' 份），云端已售 '+cloud.orders+' 份。要从本机进度继续并同步吗？'))initial=ownSave
    }
   }catch{}
  }
  root.hidden=true;document.body.append(host);document.body.classList.add('lc-playing')
  window.scrollTo(0,0)
  mountKitchen(host,{slot:localSlot,onSave:owner?null:save,initial,onExit:leave,practice:owner})
  if(!owner&&!remote)localOnly('云端暂时未连接，本局只存本机。')
 }catch{
  leave()
  const notify=typeof toast==='function'?toast:flash
  notify('暂时无法打开小馆，请联网后重试。')
 }
}

// Studio preview only. The guest calendar has no loader, launch button or
// remote save path for this build. Store it separately from the original game.
async function enterNightMarket(){
 if(!owner||currentGame)return
 const host=document.createElement('div'),root=$('#ownerContent'),button=$('#playMarket')
 host.id='nightPreview'
 const top=window.scrollY
 currentGame=host;button.disabled=true
 const leave=()=>{
  host.remove();root.hidden=false;currentGame=null
  button.disabled=false;document.body.classList.remove('lc-playing')
  window.dispatchEvent(new Event('resize'))
  window.scrollTo(0,top);button.focus({preventScroll:true})
 }
 try{
  const {mountMarket}=await import('./night.js?v=c3a730980cf9')
  root.hidden=true;document.body.append(host)
  document.body.classList.add('lc-playing');window.scrollTo(0,0)
  mountMarket(host,{slot:'coast.kitchen.creator.night.v9',onExit:leave})
 }catch{
  leave();flash('暂时无法打开夜市篇，请联网后重试。')
 }
}

// Read-only creator view, separate from the studio's editable plan.
function setupSharedDays(){
 if(!owner||!shareReady()||$('#sharedDays'))return
 const open=document.createElement('a');open.href='#sharedDays';open.textContent='Liam 的安排'
 $('#logOut').before(open)
 const copy=$('.studio .notepad p:last-child')
 if(copy)copy.textContent='在「Liam 的安排」里查看他主动分享的日程。其余个人日程和便签只保存在他的浏览器里。'
 const section=document.createElement('section')
 section.id='sharedDays';section.className='card mailbox'
 section.innerHTML='<div class="split"><h2>Liam 的安排</h2><button id="refreshDays" class="soft">刷新</button></div>'+
 '<p class="hint">这里显示 Liam 主动分享的标题和时间。日期下的小圆点表示当天有分享。</p>'+
 '<div class="daysLayout"><div><div class="split dayPicker"><button class="icon" id="daysPrev" aria-label="上个月">‹</button><b id="daysMonth"></b><button class="icon" id="daysNext" aria-label="下个月">›</button></div>'+
 '<div id="daysGrid"></div></div><section id="daysDetail"><div class="split"><h3 id="daysChosen"></h3><button class="soft" id="daysToday">今天</button></div><div id="dayRows"></div></section></div>'+
 '<div id="daysStatus" role="status" class="hint"></div>'
 $('#inboxContent').before(section)
 let selectedDay=sgDay(),daysData=null,loading=false
 const toDay=d=>d.toISOString().slice(0,10)
 const two=v=>String(v).padStart(2,'0')
 function shiftMonth(amount){
  const d=new Date(selectedDay.slice(0,7)+'-01T00:00:00Z')
  d.setUTCMonth(d.getUTCMonth()+amount)
  selectedDay=toDay(d);paint()
 }
 function paint(){
  const month=selectedDay.slice(0,7),year=Number(month.slice(0,4)),m=Number(month.slice(5))
  $('#daysMonth').textContent=year+' 年 '+m+' 月'
  $('#daysPrev').disabled=month==='1900-01'
  $('#daysNext').disabled=month==='2100-12'
  const offset=new Date(month+'-01T00:00:00Z').getUTCDay(),length=new Date(Date.UTC(year,m,0)).getUTCDate()
  const grid=$('#daysGrid')
  grid.replaceChildren()
  for(const w of '日一二三四五六'){const span=document.createElement('span');span.textContent=w;grid.append(span)}
  for(let n=0;n<offset;n++)grid.append(document.createElement('div'))
  for(let n=1;n<=length;n++){
   const date=month+'-'+two(n),button=document.createElement('button')
   const num=Object.values(daysData?.[date]?.items||{}).length
   button.textContent=String(n)
   button.setAttribute('aria-label',date+' · '+num+' 项分享')
   button.setAttribute('aria-pressed',String(date===selectedDay))
   if(date===sgDay())button.setAttribute('aria-current','date')
   if(num)button.classList.add('hasShares')
   button.onclick=()=>{selectedDay=date;paint();grid.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
   grid.append(button)
  }
  $('#daysChosen').textContent=m+' 月 '+Number(selectedDay.slice(8))+' 日'
  const pane=$('#dayRows'),list=Object.values(daysData?.[selectedDay]?.items||{})
  pane.replaceChildren()
  if(!daysData||!list.length){
   const p=document.createElement('p');p.className='hint'
   p.textContent=daysData?'这一天还没有分享。':loading?'正在同步…':'暂时无法读取。'
   pane.append(p)
  }
  for(const item of list){
   const article=document.createElement('article'),stamp=document.createElement('small'),title=document.createElement('b')
   stamp.textContent=item.time;title.textContent=item.title
   article.append(stamp,title);pane.append(article)
  }
 }
 async function reload(){
  if(loading||document.hidden)return
  loading=true;$('#refreshDays').disabled=true
  try{
   daysData=(await database('channels/'+channel+'/sharedDays')).value||{}
   $('#daysStatus').textContent=''
  }catch{
   daysData=null;$('#daysStatus').textContent='暂时无法同步，请检查网络后点击刷新。'
  }finally{
   loading=false;$('#refreshDays').disabled=false
   paint()
  }
 }
 $('#refreshDays').onclick=reload
 $('#daysPrev').onclick=()=>shiftMonth(-1)
 $('#daysNext').onclick=()=>shiftMonth(1)
 $('#daysToday').onclick=()=>{selectedDay=sgDay();paint()}
 open.onclick=reload
 document.addEventListener('visibilitychange',reload)
 window.addEventListener('online',reload)
 setInterval(()=>{if(section.getBoundingClientRect().top<innerHeight&&section.getBoundingClientRect().bottom>0)reload()},45000)
 reload();paint()
}
setupSharedDays()
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setupSharedDays()})
setInterval(()=>{if(!document.hidden&&!$('#sharedDays'))setupSharedDays()},5000)

function studioSettings(){
 const chosen=$('#studioReleases')
 chosen.innerHTML=editions.map(item=>`<article class="${released(item.id)?'studio-past':''}"><time>${item.at.slice(5,10).replace('-','/')}　${item.at.slice(11,16)}</time><div><b>v${item.version} · ${esc(item.title)}</b><p>${esc(item.note)}</p></div></article>`).join('')
 $('#playEarly').onclick=enterRestaurant
 $('#playMarket').onclick=enterNightMarket
 async function option(id,key,inverted=false){
  const path='channels/'+channel+'/'+key,button=$('#'+id)
  const status=$('#'+id+'Status')
  let saved
  function display(entry){
   saved=entry
   const active=inverted?entry.value!==true:entry.value===true
   button.checked=active;status.textContent=active?'已开启':'已关闭';button.disabled=false
  }
  async function reload(){
   button.disabled=true
   try{display(await database(path,{headers:{'X-Firebase-ETag':'true'}}))}
   catch{status.textContent='读取失败，请刷新'}
  }
  button.onchange=async()=>{
   const val=inverted?!button.checked:button.checked
   button.disabled=true
   try{
    if(saved.value!=null&&!saved.tag)throw Error()
    await database(path,{method:'PUT',value:val,headers:{'if-match':saved.tag||'null_etag'}})
    flash('已更新，Liam 的日历同步后生效。')
   }catch{flash('设置未能更新，请核对后重试。')}
   await reload()
  }
  await reload()
 }
 option('enableReply','replyOpen')
 option('enableShop','shopClosed',true)
}
studioSettings()

}
