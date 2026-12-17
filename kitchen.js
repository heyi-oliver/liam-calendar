import {Ink} from './artwork.js?v=86fb1f82e4ce'
/* Pure simulation for the coastal restaurant. One world pixel is one unit.
 * Only walk input or a literal target on the floor moves the shopkeeper.
 * Staff, guests and cooking advance on the same pausable in-game clock.
 */
const KitchenWorld=(()=>{
 'use strict'
 const W=224, mid=W/2, dock=66, hi=178, spacing=48
 const dishes=[{name:'打抛饭',short:'打抛',color:'#127558',price:17},{name:'蛋炒饭',short:'蛋炒',color:'#b15014',price:16}]
 const upgrades={
  cleaner:{name:'清洁员',icon:'person',cost:[35],info:['擦完桌子，再去扫干净地上的饭粒。']},
  waiter:{name:'跑堂',icon:'person',cost:[68],info:['接单、收钱，也会从锅边和出餐台端菜。']},
  chef:{name:'二厨',icon:'maker',cost:[110],info:['用旁边的小灶做饭，放到出餐台。留大锅给你。']},
  wok:{name:'换炒锅',icon:'dish',cost:[40,115],info:['加热更快，出锅从 4.6 秒缩到 3.4 秒。','换上铁锅，2.5 秒出锅，二厨也一起提速。']},
  machine:{name:'配菜机',icon:'coin',cost:[54,130],info:['自动加一份小菜，每桌多赚 5 枚。','升级套餐，每桌再多赚 6 枚。']},
  floor:{name:'扩建店面',icon:'shop',cost:[58,140],info:['开出第二排，增加两桌和一条过道。','再添一排，最多同时招待六桌。']},
  shoes:{name:'轻便鞋',icon:'maker',cost:[30,84],info:['步速提升 18%，冲刺冷却减半。','再加快脚步，端盘也能健步如飞。']}
 }
 const taskNames={ask:'接单',wait:'上菜',pay:'收钱',dirty:'擦桌',sweep:'扫地',walk:'入座',exit:'离席',eat:'用餐'}
 const places={basil:[42,dock],wok:[112,dock],egg:[182,dock],pass:[145,dock]}
 const ferryTime=45
 const staffHome={cleaner:[22,82],waiter:[202,82],chef:[161,62]}
 const seat=i=>[i%2?169:55,111+Math.floor(i/2)*spacing]
 const side=i=>i%2?1:-1
 const spot=i=>[seat(i)[0]-side(i)*23,seat(i)[1]+2]
 const sweepTag=i=>[seat(i)[0]-side(i)*35,seat(i)[1]+7]
 const dirt=i=>[seat(i)[0]-side(i)*20,seat(i)[1]+23]
 const distance=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1])
 const height=g=>hi+spacing*g.lv.floor
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const range=(p,q,dx,dy)=>Math.hypot(Math.max(0,Math.abs(p[0]-q[0])-dx),Math.max(0,Math.abs(p[1]-q[1])-dy))
 const dishAt=t=>[0,1,1,0,0,1,0,1,1,0,1,0][t%12]
 const cookTime=g=>[4.6,3.4,2.5][g.lv.wok]
 const margin=g=>[0,5,11][g.lv.machine]
 const table=(i,s,n)=>({i,s,n,t:0,dish:dishAt(n),quality:0,tip:0})
 const person=(role,pos)=>({role,p:[...pos],f:1,walking:false,job:null,hand:null,wait:0,done:0,block:''})
 const rank=a=>a.done>=30?2:a.done>=10?1:0
 const proficiency=a=>[1,1.15,1.3][rank(a)]
 const rankName=a=>['新手','熟手','老手'][rank(a)]
 const ferrySpot=g=>[112,height(g)-19]
 const shipDish=g=>g.ferry.left>0?[[1,0,1],[0,1,0],[1,1,0],[0,0,1]][(g.ferry.number-1)%4]?.[g.ferry.sent]??-1:-1
 const forShip=(g,d)=>g.reserve&&shipDish(g)===d
 const firstBoat=()=>({number:0,left:0,gap:6,sent:0,total:0,best:0,full:0})
 const newShop=()=>({
  version:8,clock:0,started:false,coins:18,earned:0,paid:0,orders:0,perfect:0,cleaned:0,chain:0,best:0,
  serial:2,lv:Object.fromEntries(Object.keys(upgrades).map(k=>[k,0])),
  tables:[table(0,'wait',0),table(1,'walk',1)],
  ferry:firstBoat(),reserve:false,warm:[null,null],
  hero:person('hero',[112,112]),crew:[],pan:null,pass:null,dash:0,cool:0,history:[],work:null
 })
 function buy(g,key){
  if(!Object.hasOwn(upgrades,key))return false
  const cost=upgrades[key].cost[g.lv[key]]
  if(cost==null||cost>g.coins)return false
  g.lv[key]++;g.paid+=cost;g.coins-=cost
  if(key==='floor')for(let j=0;j<2;j++){
   const b=table(g.tables.length,'walk',g.serial++)
   b.t=-j*1.35;g.tables.push(b)
  }
  if(key==='floor'){
   // The former edge of the dining room becomes a row of seats.
   // Move anyone in a new footprint exactly to its nearest aisle.
   for(const a of [g.hero,...g.crew]){
    freeActor(g,a.p)
    if(a.job?.path?.length){
     const to=a.job.path.at(-1)
     a.job.path=path(g,a.p,to)
    }
   }
   g.work=null
  }
  if(staffHome[key])g.crew.push(person(key,staffHome[key]))
  return true
 }
 function rectangles(g){
  return g.tables.map(({i})=>{
   const [x,y]=seat(i)
   return [x-(i%2?20:34),y-10,x+(i%2?34:20),y+10]
  })
 }
 const inside=(p,b)=>p[0]>b[0]&&p[0]<b[2]&&p[1]>b[1]&&p[1]<b[3]
 const free=(g,p)=>p[0]>=13&&p[0]<=211&&p[1]>=62&&p[1]<=height(g)-17&&!rectangles(g).some(r=>inside(p,r))
 function freeActor(g,p){
  for(const b of rectangles(g))if(inside(p,b)){
   const [x,y]=p
   const where=[[x,b[1]],[x,b[3]],[b[0],y],[b[2],y]].filter(q=>free(g,q)).sort((a,b)=>distance(a,p)-distance(b,p))[0]
   if(where){p[0]=where[0];p[1]=where[1]}
  }
 }
 // Segment / open rectangle intersection. Permit grazing the counter or a chair.
 function clear(a,b,rects){
  for(const r of rects){
   let left=0,right=1
   for(let i=0;i<2;i++){
    const d=b[i]-a[i]
    if(Math.abs(d)<1e-6){
     if(a[i]<=r[i]||a[i]>=r[i+2]){right=-1;break}
    }else{
     const v=(r[i]-a[i])/d,w=(r[i+2]-a[i])/d
     left=Math.max(left,Math.min(v,w));right=Math.min(right,Math.max(v,w))
    }
   }
   if(right-left>1e-7)return false
  }
  return true
 }
 // Shortest route through visible furniture corners for pointer waypoints and staff.
 function path(g,a,b){
  const rects=rectangles(g)
  if(clear(a,b,rects))return [[...b]]
  const nodes=[a,b]
  for(const [x,y,u,v] of rects)nodes.push([x,y],[u,y],[x,v],[u,v])
  const costs=nodes.map(()=>Infinity),prev=[],closed=new Set();costs[0]=0
  for(;;){
   let id=-1
   for(let i=0;i<nodes.length;i++)if(!closed.has(i)&&(id===-1||costs[i]<costs[id]))id=i
   if(id<0||!Number.isFinite(costs[id]))return []
   if(id===1)break
   closed.add(id)
   for(let i=1;i<nodes.length;i++){
    const cost=costs[id]+distance(nodes[id],nodes[i])
    if(!closed.has(i)&&cost<costs[i]&&clear(nodes[id],nodes[i],rects)){costs[i]=cost;prev[i]=id}
   }
  }
  const route=[];for(let i=1;i;i=prev[i])route.unshift([...nodes[i]])
  return route
 }
 function target(g,x,y){
  if(g.ferry.left>0&&Math.abs(x-112)<37&&y>=height(g)-24)return ferrySpot(g)
  if(y<62){
   const options=Object.values(places).filter(q=>q!==places.pass||g.pass||g.lv.chef)
   return [...options.sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x))[0]]
  }
  for(const b of g.tables){
   const [u,v]=seat(b.i)
   if(b.s==='sweep'&&(distance([x,y],dirt(b.i))<13||distance([x,y],sweepTag(b.i))<13))return dirt(b.i)
   if(Math.abs(u-x)<=24&&y>v-36&&y<v+11)return spot(b.i)
  }
  const p=[clamp(x,13,211),clamp(y,62,height(g)-17)]
  for(const [i,r] of rectangles(g).entries())if(inside(p,r))return spot(i)
  return p
 }
 function steer(g,a,sx,sy,d){
  let [x,y]=a.p
  if(sx||sy)a.f=Math.abs(sx)>.24?Math.sign(sx):sy<0?0:2
  const u=clamp(x+sx*d,13,211),v=clamp(y+sy*d,62,height(g)-17)
  if(free(g,[u,y]))a.p[0]=u
  if(free(g,[a.p[0],v]))a.p[1]=v
  a.walking=distance(a.p,[x,y])>.001
 }
 function follow(a,ps,limit){
  const old=[...a.p]
  while(ps.length&&limit>0){
   const b=ps[0],d=distance(a.p,b)
   if(d<=limit){a.p=[...b];ps.shift();limit-=d}
   else {a.p[0]+=(b[0]-a.p[0])*limit/d;a.p[1]+=(b[1]-a.p[1])*limit/d;break}
  }
  const sx=a.p[0]-old[0],sy=a.p[1]-old[1]
  a.walking=Math.hypot(sx,sy)>.001
  if(a.walking)a.f=Math.abs(sx)>.12?Math.sign(sx):sy<0?0:2
 }
 const inFront=(a,q)=>Math.abs(a.p[0]-q[0])<15&&a.p[1]<=78
 const ready=g=>g.pan&&g.pan.t>=g.pan.length
 const tossing=g=>g.pan&&!ready(g)&&inFront(g.hero,places.wok)&&!g.pan.tried
 const sweet=g=>g.pan&&g.pan.t/g.pan.length>=.52&&g.pan.t/g.pan.length<=.85
 const needs=(g,dish)=>g.tables.some(b=>b.s==='wait'&&b.dish===dish)
 const raw=dish=>({dish,raw:true,quality:0})
 const meal=(dish,quality=0)=>({dish,raw:false,quality})
 function change(b,s){b.s=s;b.t=0}
 function notify(e,p,msg,kind='ok'){e.push({p:[...p],msg,kind})}
 function nextBoat(g,e,full=false){
  const f=g.ferry
  f.left=0;f.gap=full?28:32
  if(!full&&f.sent)notify(e,ferrySpot(g),'送上船 '+f.sent+' 份','ok')
 }
 function sailing(g,dt,e){
  if(g.orders<2)return
  const f=g.ferry
  if(f.left){
   f.left=Math.max(0,f.left-dt)
   if(!f.left)nextBoat(g,e)
  }else if((f.gap-=dt)<=0){
   f.number++;f.left=ferryTime;f.sent=0;f.gap=0
   notify(e,ferrySpot(g),'船靠岸了 · 可送便当','order')
  }
 }
 function deliver(g,e){
  const f=g.ferry,h=g.hero.hand
  if(!f.left||!h||h.raw||h.dish!==shipDish(g))return
  f.sent++;f.total++;f.best=Math.max(f.best,f.sent)
  const full=f.sent===3
  const extra=8+h.quality+(full?12:0)
  const total=dishes[h.dish].price+extra+margin(g)
  g.orders++;g.coins+=total;g.earned+=total
  g.history.unshift({n:0,d:h.dish,total,extra})
  g.history.length=Math.min(g.history.length,9)
  g.hero.hand=null
  if(full){f.full++;nextBoat(g,e,true)}
  notify(e,ferrySpot(g),(full?'满船！':'便当 '+f.sent+'/3 ')+'+'+total,full?'perfect':'coin')
 }
 function sell(g,b,e){
  const total=dishes[b.dish].price+b.tip+b.quality+margin(g)
  g.orders++;g.coins+=total;g.earned+=total
  g.history.unshift({n:b.i+1,d:b.dish,total,extra:b.tip+b.quality})
  g.history.length=Math.min(g.history.length,9)
  notify(e,seat(b.i),'+'+total,'coin')
  change(b,'exit')
 }
 function serve(g,b,a,e){
  b.quality=a.hand.quality
  b.tip=b.t<22?5:b.t<44?2:0
  g.chain=b.tip===5?g.chain+1:0;g.best=Math.max(g.best,g.chain)
  if(g.chain&&g.chain%3===0){b.tip+=6;notify(e,seat(b.i),'连送 ×'+g.chain+'  +6','perfect')}
  else notify(e,seat(b.i),b.tip?'小费 +'+b.tip:'开饭','ok')
  a.hand=null;change(b,'eat')
 }
 function handle(g,b,a,e){
  if(b.s==='ask'){change(b,'wait');notify(e,seat(b.i),dishes[b.dish].name,'order')}
  else if(b.s==='wait'&&a.hand&&!a.hand.raw&&a.hand.dish===b.dish)serve(g,b,a,e)
  else if(b.s==='pay')sell(g,b,e)
  else if(b.s==='dirty'||b.s==='sweep'){
   if(b.s==='dirty'&&(b.n%3!==1)){change(b,'sweep');notify(e,seat(b.i),'擦干净了')}
   else {
    g.cleaned++;notify(e,b.s==='sweep'?dirt(b.i):seat(b.i),'翻台','clean')
    Object.assign(b,table(b.i,'walk',g.serial++));b.t=-.75
   }
  }
 }
 function focus(g){
  const a=g.hero,h=a.hand,opts=[]
  if(h&&!h.raw&&shipDish(g)===h.dish&&distance(a.p,ferrySpot(g))<=16)
   return {name:'递便当',id:'ferry',duration:.22,p:ferrySpot(g)}
  if(inFront(a,places.wok)){
   if(!g.pan&&h?.raw)return {name:'下锅',id:'fire',duration:.18,p:places.wok}
   if(!h&&ready(g))return {name:'端饭',id:'pickup',duration:.18,p:places.wok}
  }
  if(g.pass&&!h&&a.block!=='pass'&&inFront(a,places.pass))return {name:'取餐',id:'pass',duration:.22,p:places.pass}
  for(const [d,q] of [places.basil,places.egg].entries()){
   if(inFront(a,q)&&a.block!=='pick'+d&&(!h||h.raw&&h.dish!==d)&&a.wait<=0)return {name:'取'+dishes[d].short+'料',id:'pick'+d,d,duration:.2,p:q}
  }
  for(const b of g.tables){
   const p=seat(b.i),gap=b.s==='sweep'?distance(a.p,dirt(b.i)):range(a.p,p,16,8)
   if(gap>14||!['ask','wait','dirty','pay','sweep'].includes(b.s))continue
   if(b.s==='wait'&&(!h||h.raw||h.dish!==b.dish))continue
   if((b.s==='dirty'||b.s==='sweep')&&h)continue
   opts.push({name:taskNames[b.s],id:b.s+b.i,i:b.i,p:b.s==='sweep'?dirt(b.i):p,duration:({ask:.27,wait:.18,pay:.28,dirty:.88,sweep:.74})[b.s],gap})
  }
  return opts.sort((a,b)=>a.gap-b.gap)[0]||null
 }
 function operate(g,job,e){
  const a=g.hero
  if(job.id==='ferry'){deliver(g,e)}
  else if(job.id==='fire'){
   g.pan={dish:a.hand.dish,t:0,length:cookTime(g),tried:false,quality:0}
   a.hand=null;notify(e,places.wok,'滋啦！','pan')
  }else if(job.id==='pickup'){
   a.hand=meal(g.pan.dish,g.pan.quality);g.pan=null;notify(e,a.p,'出锅','ok')
  }else if(job.id==='pass'){
   a.hand=g.pass;g.pass=null
  }else if(job.d!=null){
   a.hand=raw(job.d);notify(e,a.p,dishes[job.d].short+'料','ok')
  }else handle(g,g.tables[job.i],a,e)
 }
 function special(g,input,e){
  if(tossing(g)&&!input.dx&&!input.dy&&!input.path.length){
   const pan=g.pan;pan.tried=true
   if(sweet(g)){
    pan.quality=7;pan.t=pan.length;g.perfect++
    notify(e,places.wok,'锅气正好 +7','perfect')
   }else notify(e,places.wok,pan.t/pan.length<.52?'早了一点':'慢了一点','pan')
  }else if(g.cool<=0&&(input.dx||input.dy||input.path.length)){
   g.dash=.15;g.cool=g.lv.shoes?1:2
   notify(e,g.hero.p,'','dash')
  }
 }
 // One warm portion of each recipe can wait behind the pass. The cook
 // must never be blocked by a plate whose guest has already been served.
 function keepMeal(g,h){
  if(h&&!h.raw&&(!g.warm[h.dish]||g.warm[h.dish].quality<h.quality))g.warm[h.dish]=h
 }
 function replenish(g){
  if(!g.started)return
  const preferred=g.reserve?shipDish(g):-1
  const atDock=preferred>=0&&g.hero.hand?.dish!==preferred&&g.pan?.dish!==preferred
  const waiting=g.tables.filter(b=>b.s==='wait').sort((a,b)=>b.t-a.t)
  const want=atDock?preferred:waiting[0]?.dish
  if(want==null)return
  if(g.pass&&(g.lv.chef||g.warm[want])&&g.pass.dish!==want&&(!needs(g,g.pass.dish)||atDock)){
   keepMeal(g,g.pass);g.pass=null
  }
  if(!g.pass&&g.warm[want]){g.pass=g.warm[want];g.warm[want]=null}
 }
 function priorityPortion(g,d){
  return forShip(g,d)&&g.hero.hand?.dish!==d
 }
 // The kitchen has a second burner when the cook joins. Staff reserve only
 // their own errand. At arrival they re-check the world, since the player
 // may have reached the table sooner. No automatic action for the hero.
 function choose(g,a){
  const byAge=(a,b)=>b.t-a.t
  const oldest=s=>g.tables.filter(b=>b.s===s).sort(byAge)
  const need=d=>oldest('wait').find(b=>b.dish===d)
  if(a.role==='cleaner'){
   const b=g.tables.filter(b=>['dirty','sweep'].includes(b.s)).sort(byAge)[0]
   if(b)return {task:b.s,i:b.i,at:b.s==='sweep'?dirt(b.i):spot(b.i),duration:b.s==='dirty'?.95:.8}
  }
  if(a.role==='chef'&&!g.pass){
   const dockDish=shipDish(g)
   if(g.reserve&&dockDish>=0&&g.hero.hand?.dish!==dockDish&&g.pan?.dish!==dockDish)
    return {task:'cook',dish:dockDish,at:staffHome.chef,duration:cookTime(g)+.9}
   const want=[...oldest('wait')]
   for(const h of [g.hero.hand,g.pan,g.crew.find(c=>c.role==='waiter')?.hand]){
    if(h){const i=want.findIndex(b=>b.dish===h.dish&&b.t<14);if(i>=0)want.splice(i,1)}
   }
   if(want.length)return {task:'cook',dish:want[0].dish,at:staffHome.chef,duration:cookTime(g)+.9}
  }
  if(a.role==='waiter'){
   if(a.hand){
    const b=need(a.hand.dish)
    if(b)return {task:'wait',i:b.i,at:spot(b.i),duration:.31}
    if(!g.pass)g.pass=a.hand
    else keepMeal(g,a.hand)
    a.hand=null
   }
   if(g.pass&&need(g.pass.dish)&&!priorityPortion(g,g.pass.dish))return {task:'take',at:places.pass,duration:.26}
   if(ready(g)&&need(g.pan.dish)&&!priorityPortion(g,g.pan.dish)&&!inFront(g.hero,places.wok))return {task:'pan',at:places.wok,duration:.24}
   const b=oldest('pay')[0]||oldest('ask')[0]
   if(b)return {task:b.s,i:b.i,at:spot(b.i),duration:.36}
  }
  return null
 }
 function staff(g,a,dt,e){
  a.walking=false;a.wait=Math.max(0,a.wait-dt)
  if(!a.job&&a.wait<=0){
   const job=choose(g,a)
   if(job)a.job={...job,path:path(g,a.p,job.at),t:0}
   else {
    a.wait=.28
    if(distance(a.p,staffHome[a.role])>3)a.job={task:'back',path:path(g,a.p,staffHome[a.role]),duration:.01,t:0}
   }
  }
  if(!a.job)return
  const j=a.job
  const adjusted=dt*proficiency(a)
  if(j.path.length){follow(a,j.path,adjusted*(a.role==='waiter'?68:59));return}
  a.f=j.i!=null?side(j.i):a.role==='chef'?-1:1
  if((j.t+=adjusted)<j.duration)return
  const b=g.tables[j.i],previous=rank(a)
  if(b&&b.s===j.task){
   handle(g,b,a,e)
   if(b.s!==j.task)a.done++
  }
  if(j.task==='take'&&g.pass&&needs(g,g.pass.dish)&&!priorityPortion(g,g.pass.dish)){a.hand=g.pass;g.pass=null}
  if(j.task==='pan'&&ready(g)&&needs(g,g.pan.dish)&&!priorityPortion(g,g.pan.dish)&&!inFront(g.hero,places.wok)){a.hand=meal(g.pan.dish,g.pan.quality);g.pan=null}
  if(j.task==='cook'&&!g.pass&&(needs(g,j.dish)||forShip(g,j.dish))){g.pass=meal(j.dish);a.done++}
  if(rank(a)>previous)notify(e,a.p,upgrades[a.role].name+' · '+rankName(a),'perfect')
  a.job=null
 }
 function tick(g,input,dt){
  const e=[]
  if(!g.started&&(input.dx||input.dy||input.path.length))g.started=true
  if(!g.started){input.fire=false;input.drop=false;return e}
  g.clock+=dt;sailing(g,dt,e)
  const a=g.hero
  if(input.fire){special(g,input,e);input.fire=false}
  if(input.drop&&a.hand){
   if(a.hand.raw){
    a.block='pick'+a.hand.dish;notify(e,a.p,'食材已放回')
   }else{
    if(!g.pass){g.pass=a.hand;notify(e,places.pass,'放在出餐台')}
    else {keepMeal(g,a.hand);notify(e,a.p,'放进保温柜')}
    a.block='pass'
   }
   a.hand=null;a.wait=.22;g.work=null
  }
  input.drop=false
  g.cool=Math.max(0,g.cool-dt);a.wait=Math.max(0,a.wait-dt)
  const speed=[78,92,106][g.lv.shoes]*(g.dash>0?2.75:1),norm=Math.max(1,Math.hypot(input.dx,input.dy))
  g.dash=Math.max(0,g.dash-dt)
  if(input.dx||input.dy){
   input.path.length=0;steer(g,a,input.dx/norm,input.dy/norm,dt*speed)
  }else follow(a,input.path,dt*speed)
  if(a.block&&!inFront(a,a.block==='pass'?places.pass:a.block==='pick0'?places.basil:places.egg))a.block=''
  if(g.pan&&!ready(g)){
   g.pan.t+=dt
   if(ready(g))notify(e,places.wok,'饭好了','pan')
  }
  for(const b of g.tables){
   b.t+=dt
   if(b.s==='walk'&&b.t>2.15+Math.floor(b.i/2)*.12)change(b,'ask')
   else if(b.s==='eat'&&b.t>4.4)change(b,'pay')
   else if(b.s==='exit'&&b.t>1.25)change(b,'dirty')
  }
  const job=a.walking?null:focus(g)
  if(!job)g.work=null
  else {
   if(job.id!==g.work?.id)g.work={id:job.id,t:0,name:job.name,duration:job.duration,i:job.i}
   a.f=job.p[1]<a.p[1]-12?0:job.p[0]<a.p[0]?-1:1
   g.work.t+=dt
   if(g.work.t>=job.duration){operate(g,job,e);g.work=null}
  }
  replenish(g)
  for(const member of g.crew)staff(g,member,dt,e)
  return e
 }
 const controls=()=>({dx:0,dy:0,fire:false,drop:false,path:[]})
 const price=(g,k)=>upgrades[k].cost[g.lv[k]]
 const title=(g)=>g.orders>=40?'海湾名店':g.orders>=20?'口碑小馆':g.orders>=8?'街坊常客':g.orders>=3?'新晋店主':'初来掌勺'

 function restore(data){
  // Parse a bounded save into a fresh object. Never execute data as UI.
  if(typeof data!=='string'||data.length>18000)return null
  const check=v=>{if(!v)throw Error('内容损坏')}
  const int=(n,max=1e8)=>{check(Number.isInteger(n)&&n>=0&&n<=max);return n}
  const seconds=n=>{check(typeof n==='number'&&Number.isFinite(n)&&n>=-3&&n<1e9);return n}
  const portion=h=>!h?null:{dish:int(h.dish,1),quality:int(h.quality,7),raw:h.raw===true}
  try {
   const s=JSON.parse(data),g=newShop();check(s.version===g.version)
   const due=Object.keys(upgrades).reduce((v,k)=>{
    g.lv[k]=int(s.lv[k],upgrades[k].cost.length)
    return v+upgrades[k].cost.slice(0,g.lv[k]).reduce((a,b)=>a+b,0)
   },0)
   for(const k of ['coins','paid','earned','orders','perfect','cleaned','chain','best','serial'])g[k]=int(s[k])
   check(g.coins===18+g.earned-g.paid&&g.paid===due)
   g.started=!!s.started;g.clock=seconds(s.clock)
   g.cool=clamp(seconds(s.cool),0,2);g.pass=portion(s.pass)
   if(g.pass)check(!g.pass.raw)
   if(s.ferry){
    const f=s.ferry
    g.ferry={number:int(f.number),sent:int(f.sent,3),left:seconds(f.left),gap:seconds(f.gap),total:int(f.total),best:int(f.best,3),full:int(f.full)}
    check(f.left>=0&&f.left<=ferryTime&&f.gap>=0&&f.gap<=32&&(!f.left||f.number>0&&f.sent<3&&g.orders>=2))
    check(f.total<=g.orders&&f.sent<=f.best&&f.full*3<=f.total&&f.best<=f.total)
   }
   g.reserve=s.reserve===true
   if(s.warm)g.warm=[0,1].map(d=>{
    const h=portion(s.warm[d]);if(h)check(h.dish===d&&!h.raw)
    return h
   })
   check(s.tables.length===2+g.lv.floor*2)
   g.tables=s.tables.map((b,i)=>{
    check(Object.hasOwn(taskNames,b.s))
    return {...table(i,b.s,int(b.n)),t:seconds(b.t),dish:int(b.dish,1),quality:int(b.quality,7),tip:int(b.tip,11)}
   })
   const actor=(a,role)=>{
    const p=[seconds(a.p[0]),seconds(a.p[1])]
    freeActor(g,p)
    check(free(g,p));return {...person(role,p),f:[-1,0,1,2].includes(a.f)?a.f:1,hand:portion(a.hand),done:int(a.done??0),block:['pass','pick0','pick1'].includes(a.block)?a.block:''}
   }
   g.hero=actor(s.hero,'hero')
   for(const role of Object.keys(staffHome))if(g.lv[role])g.crew.push(actor(s.crew.find(a=>a.role===role),role))
   if(s.pan){
    check([4.6,3.4,2.5].includes(s.pan.length))
    g.pan={t:seconds(s.pan.t),dish:int(s.pan.dish,1),length:s.pan.length,tried:!!s.pan.tried,quality:int(s.pan.quality,7)}
   }
   g.history=s.history.slice(0,9).map(v=>({n:int(v.n,6),d:int(v.d,1),total:int(v.total,64),extra:int(v.extra,27)}))
   return g
  }catch{return null}
 }
 return {W,mid,hi,dock,spacing,ferryTime,ferrySpot,shipDish,rank,rankName,proficiency,dishes,upgrades,places,taskNames,seat,side,spot,dirt,sweepTag,distance,height,cookTime,margin,free,path,target,ready,tossing,sweet,focus,mids:staffHome,controls,tick,newShop,buy,price,title,restore}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=KitchenWorld

/* A practice world lives in memory only. Its controls, timing, prices and
   navigation are the same ones used in an ordinary shift. */
const kitchenPractice=G=>{
 const scenes=[
  {key:'first',title:'第一笔店款',icon:'coin',label:'2 桌 · 47 枚',
   info:'第一桌结了账。先雇人、换锅，还是攒到 58 枚添两桌？'},
  {key:'lunch',title:'渡口午市',icon:'dish',label:'6 桌 · 3 名伙计',
   info:'你手上有份蛋炒饭。2 号桌和门口的船客都在等，先给谁？'}
 ]
 function begin(key){
  if(!scenes.some(scene=>scene.key===key))return null
  const g=G.newShop()
  g.started=true
  if(key==='first'){
   // A quick basil order with a perfect toss, just as the first guest leaves.
   Object.assign(g,{clock:11.23,coins:47,earned:29,orders:1,perfect:1,chain:1,best:1})
   Object.assign(g.hero,{p:G.spot(0),f:-1})
   Object.assign(g.tables[0],{s:'exit',t:.13,quality:7,tip:5})
   Object.assign(g.tables[1],{s:'wait',t:7.62})
   g.history.push({n:1,d:0,total:29,extra:12})
   return g
  }
  Object.assign(g,{clock:312,coins:654,earned:636,orders:26,perfect:6,cleaned:23,chain:2,best:6,serial:25})
  for(const id of ['floor','floor','chef','cleaner','waiter','wok','machine','shoes'])G.buy(g,id)
  Object.assign(g.hero,{p:[112,86],f:2,hand:{dish:1,raw:false,quality:0}})
  Object.assign(g.ferry,{number:5,docked:5,left:G.ferryTime,gap:0,total:3,best:2})
  for(const [i,s] of ['wait','wait','eat','ask','dirty','pay'].entries()){
   Object.assign(g.tables[i],{s,t:[1,8,2,1,1,2][i],n:23+i,dish:[0,1,1,0,1,0][i],tip:s==='pay'?5:0})
  }
  for(const a of g.crew){
   a.done={chef:14,cleaner:34,waiter:28}[a.role]
   if(a.role==='cleaner')a.p=[85,161]
   if(a.role==='waiter')a.p=[143,168]
  }
  g.history.push({n:5,d:0,total:27,extra:5},{n:4,d:1,total:26,extra:5})
  return g
 }
 return {scenes,begin}
}
if(typeof module!=='undefined'&&module.exports)module.exports=kitchenPractice

/* Original pixel scene. A single depth-sorted floor is shared by the shopkeeper,
   diners and staff. HTML labels are a read-only overlay, never task buttons. */
function renderKitchen(canvas,stage,overlay,getModel,reduced){
 const G=KitchenWorld,w=G.W
 let g=getModel(),ctx=canvas.getContext('2d',{alpha:false}),h=0,cache,frame,layout='',zones=[],clock=0
 const tints=['#2486d1','#65cce2','#8ce7dc','#fcf1b0','#3284ba']
 canvas.width=w

 const q=Math.round,K='#28334b',F='#fffbdf',red='#e55b4b',blue='#91c3cb',dark='#162941',floor='#f4d49f',mint='#54b299',gold='#ffa538'
 const r=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(q(x),q(y),a,b)}
 const dot=(x,y,c)=>r(x,y,1,1,c)
 function line(x0,y0,x1,y1,c){
  const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)
  for(let i=0;i<=n;i++)dot(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)
 }
 function bevel(x,y,w,h,c,s,t){
  r(x+1,y,w-2,h,K);r(x,y+1,w,h-2,K);r(x+1,y+1,w-2,h-2,c)
  if(s){r(x+1,y+h-3,w-2,2,s);r(x+w-3,y+2,2,h-3,s)}
  if(t)r(x+1,y+1,w-3,1,t)
 }
 function stamp(x,y,rows,p,flip=false){
  for(let i=0;i<rows.length;i++){
   const row=rows[i]
   for(let j=0;j<row.length;j++){const c=p[row[j]];if(c)dot(x+(flip?row.length-1-j:j),y+i,c)}
  }
 }
 function plant(x,y){
  bevel(x-4,y-6,9,7,'#e87547','#b7564e','#ffd478')
  r(x-5,y-7,11,3,K);r(x-4,y-6,9,2,'#f99c4a')
  stamp(x-6,y-19,['.....kk......','....klgk.....','....klGGk....','..kkkgGGk.kk.','.kllgkGk.kvgk','kglvggkgkvgGk','kgggvGGkgvGk.','.kkGggklggkk.','...kkgklggGk.','..klGgkggGkk.','.klgGGkgGk...','.kkGkkGkk....','...k..g......'],{k:K,l:'#d5ef75',v:'#9cce55',g:'#48aa69',G:'#26735c'})
 }
 function stool(x,y){
  r(x-6,y-2,12,4,'#ca9475');r(x-5,y-6,2,6,K);r(x+3,y-6,2,6,K)
  bevel(x-6,y-11,12,8,'#eb7053','#9d4b42','#ffae71')
 }
 function plate(x,y,dish=0){
  r(x-7,y,14,3,K);r(x-5,y+3,10,1,K);r(x-6,y-1,12,3,F);r(x-4,y-3,8,4,'#ffb539');r(x-3,y-4,5,2,'#ffe07d')
  if(!dish){r(x-4,y-3,7,3,'#a45330');r(x-1,y-3,4,2,'#43aa45')}else{r(x-2,y-5,5,3,F);r(x-1,y-5,3,2,gold)};dot(x,y-1,red);dot(x+3,y-2,'#479b61');r(x-4,y-2,2,1,'#64aa37');r(x+1,y-3,2,1,F)
 }
 const shirts=['#21b29b','#dc6757','#5e8fcb','#efa442','#ae83cf','#9087dd','#699844']
 const trims=['#337679','#8f4152','#456092','#af6750','#6c589b','#735c99','#457357']
 function actor(x,y,i,moving,facing,role='',motion='',sit=false){
  const t=reduced()?3:clock,walk=moving?Math.floor(t*8)%4:0,step=walk===1?1:walk===3?-1:0
  x=q(x);y=q(y);const head=y-(sit?16:21)-(step?1:0)
  const k=i%7,hat=role==='chef'||role==='hero',hair=['#59383a','#44324d','#9b5240','#33455e','#88583c','#35394c','#574846'][k]
  const p={k:K,h:hair,H:['#9e5841','#785269','#d0744c','#61718e','#c4865a','#505573','#a78350'][k],a:'#f69560',s:i%4===1?'#efa46d':'#ffcd94',p:'#ec825b',w:F,u:shirts[k],v:trims[k]}
  if(!sit){
   r(x-7,y-1,14,3,'#69424846');r(x-5,y-2,10,5,'#6f3f433e')
   for(let j=0;j<2;j++){const l=j?1:-1,xx=x+l*3-1+(j===1?step:-step)
    r(xx,y-6,4,6,K);r(xx+1,y-5,2,3,'#465786')
    r(xx-1,y-2+l*step,5,3,K);r(xx,y-2+l*step,3,1,F)}
  }
  const work=!!motion,tx=(work?Math.sin(t*11):0)
  stamp(x-6,head+10,['...kkkkkk...','..kuuwwuuk..','.kuuuuuvvuk.','kuuvvvvvuuvk','kuvuwuuwuvvk','ksvuuuuuvvsk','.kkuuuuvvkk.','..kkkkkkkk..'],p,facing<0)
  if(role){
   r(x-3,head+13,7,5,role==='cleaner'?'#b8ebed':'#fff4cf')
   r(x-2,head+14,5,2,role==='chef'?red:trims[k]);dot(x+1,head+13,K)
  }
  const skin=sit&&motion==='eat'?1:0
  if(facing===0){
   stamp(x-6,head,['...kkkkkk...','..kHHhhhhk..','.kHhhhhhhhk.','kHhhhhhhhhhk','khhhhhhhhhhk','khhhhhhhhhhk','khhhhhhhhhhk','kahhhhhhhhak','.kkhhhhhhkk.','..kkhhhhkk..','....kkkk....'],p)
  }else if(facing===2){
   stamp(x-6,head,['...kkkkkk...','..kHHhhhhk..','.kHhhhhhhhk.','khhHHhhhhhhk','khssksshsshk','khsssssssssk','kssskssskssk','kaskksskkask','.kpsssssspk.','..kssssssk..','...kkaakk...','.....kk.....'],p)
  }else{
   stamp(x-6,head+skin,['...kkkkkk...','..kHHhhhhk..','.kHhhhhhhhk.','kHhhhhhkhhhk','khhhkhsskshk','khhssssssssk','khsssksssskk','kasksksssskk','.kkpssssssak','..kassssssak','...kkkaakkk.','......kk....'],p,facing<0)
  }
  if(hat&&role==='chef'){
   bevel(x-7,head-3,14,6,F,'#c9d5d8','#fffeed');bevel(x-4,head-5,8,5,F,'#c9d5d8',F);r(x-5,head-2,10,3,F)
  }else if(hat||i%4===2){
   const c=role==='hero'?red:i%4===2?blue:gold
   bevel(x-6,head-1,12,5,c,'#863f3d','#ffbb62');r(x+(facing<0?-9:-4),head+3,13,2,K);r(x+(facing<0?-8:-3),head+3,11,1,c);r(x-2,head+1,2,2,F)
  }else if(k===1||k===4){bevel(x-8,head,6,5,hair);r(x-7,head+4,6,1,'#eb5972')}
  if(moving&&facing!==0){
   const v=facing===2?1:facing
   for(const s of [-1,1]){
    const hand=x+s*5+v*step,py=head+14+s*step
    r(hand-1,py-1,4,4,K);r(hand,py,2,2,p.s)
   }
  }
  if(motion==='serve'){plate(x+5*facing,head+13)}
  if(motion==='eat'||motion==='wipe'){let u=x+10*facing+q(tx*2);r(u-3,head+13,5,3,K);r(u-2,head+13,4,2,motion==='wipe'?'#93dfd1':'#ffbf90')}
  if(motion==='sweep'){const u=x+7*facing;line(u,head+8,u+tx*4,head+21,K);r(u+tx*4-3,head+19,7,4,'#a75c3a');r(u+tx*4-3,head+20,7,2,gold)}
  if(motion==='cook'){
   const lift=q(tx*3),dir=role==='chef'?-1:1
   line(x+3*dir,head+14,x+10*dir,head+11+lift,K)
   r(x+(dir<0?-8:5),head+12+lift,4,3,'#ffb370')
   line(x+8*dir,head+12+lift,x+13*dir,head+6+lift,'#5a3e48')
   r(x+13*dir-1,head+5+lift,3,2,'#aaa9a2')
  }
  if(motion==='pay'){bevel(x+7*facing-2,head+9,6,5,gold,red,'#ffea88')}
 }

 function beach(){
  for(let y=0;y<31;y++)r(0,y,w,1,['#4298d9','#66b7e9','#83d5f1','#a1e5f6','#d6f5f1','#a5d5d2','#52baca','#309fbf','#258db8','#2f91bb'][Math.min(9,Math.floor(y/3))])
  const cloud=(x,y)=>{
   for(let [a,b,c,d] of [[0,0,40,2],[2,-1,35,2],[5,-3,25,3],[11,-6,13,4],[15,-8,7,5],[27,-4,5,4]])r(x+a,y+b,c,d,'#fffae5')
   r(x+5,y,24,1,'#d8eff0');r(x+27,y-2,6,2,'#e0f6f3')
  }
  cloud(10,12);cloud(71,10);cloud(158,12);cloud(194,8)
  for(let i=0;i<16;i++){
   const p=42+i*9,v=17-5*Math.sin(i*3.5)**2
   r(p,v,10,19-v,'#7dbfc9');r(p+2,v-1,4,1,'#7dbfc9')
  }
  for(let i=0;i<103;i++)r((i*13+i*i*3)%220,19+(i*7)%13,2+i%4,1,['#8bdcd9','#55c4cf','#e7f6df','#68d2d9'][i%4])
  for(let u of [0,1]){
   const x=u?190:-3
   for(let i=0;i<10;i++){
    let xx=x+i*4,y=13+i%4
    bevel(xx,y,9,10,'#f8e5bd','#deab74',F);r(xx,y-2,10,3,i%2?'#e9764c':'#47b5b4');r(xx+3,y+3,2,3,'#527397')
    for(let b=0;b<3;b++)r(xx+2*b-1,18-(b*i)%4,5,5,b%2?'#278874':'#6dbb61')
   }
   r(x,22,40,2,'#285e74');r(x+3,23,41,1,'#adede0')
  }
  for(let x of [20,196]){
   line(x,24,x+3,5,K);line(x+1,24,x+4,5,'#925949')
   for(let b of [-1,1])for(let i=0;i<12;i++){
    const y=q(5-.32*i+.085*i*i)
    r(x+3+i*b,y,2,4,K);r(x+3+i*b,y,1,3,i%3?'#248564':'#1e655e')
    r(x+3+i*b,y-1,1,1,'#94cd66')
    r(x+3+i*b,4+.024*i*i-3,1,2,'#359050')
   }
  }
  r(0,28,w,5,K);r(0,28,w,2,'#ffe19c')
  for(let x=0;x<w;x+=12){r(x,0,1,2,K);r(x+1,0,10,2,x%24?red:'#fff4cb');r(x+1,2,10,2,x%24?'#b8463d':'#eacb93');r(x+2,4,8,1,K)}
  for(let x of [4,67,153,217]){r(x,0,4,32,K);r(x+1,0,2,30,'#b3643f');r(x+1,6,1,22,'#fec376')}
  for(let x of [78,131]){
   r(x+6,0,1,9,K);bevel(x+3,6,7,5,K);bevel(x+1,8,11,6,'#db7143','#aa4743','#ffb338')
   r(x,12,13,2,K);r(x+3,14,7,2,'#fffeae');r(x+5,16,3,1,'#fda743')
  }
  for(let x=0;x<w;x+=10)for(let y=31;y<53;y+=6){
   r(x,y,10,6,'#42827e');r(x,y,9,5,y%4?'#64bdaa':'#78c5af');r(x+1,y,8,1,'#bde7c6')
  }
  for(let x=0;x<w;x+=16)r(x,33,16,1,'#306462')
 }
 function rawPile(x,y,d){
  if(d){
   for(let i=0;i<3;i++){
    let u=x+(i-1)*4,v=y-(i%2)*3
    r(u-2,v-5,4,6,K);r(u-3,v-4,6,4,K);r(u-2,v-4,4,4,'#ffdb92');r(u-1,v-5,2,4,F)
   }
  }else {
   for(let i=-1;i<=1;i++)stamp(x-3+i*4,y-8+Math.abs(i),['..kkk..','.klgk..','klvgk..','klggk..','.kgggk.','..kkkk.'],{k:K,g:'#2c9457',v:'#67c55c',l:'#c9e85b'},i>0)
   r(x-6,y-2,5,2,red);r(x+2,y-3,4,2,red)
  }
  bevel(x-8,y,16,5,d?'#e98540':'#379472',d?'#ac523a':'#1d665d',F)
 }
 function room(){
  beach()
  r(0,49,w,h-49,'#cd9571')
  for(let row=0;row<Math.ceil((h-49)/11);row++)for(let j=0;j<15;j++){
   const x=j*16-8*(row%2),y=49+row*11
   const c=['#ffe4ad','#f8d297','#ffdf9f','#f6cf97'][(row*7+j*3+row%3)%4]
   r(x,y,16,11,'#e3ab75');r(x,y,15,10,c);r(x,y,15,1,'#fff2ca');r(x,y+1,1,9,'#ffe4ad')
   if((row+j*2)%7===2){r(x+6,y+4,4,1,'#efc288');dot(x+3,y+6,'#e9b175')}
  }
  for(let i=0;i<2;i++){
   let x=i?215:0
   r(x,30,9,h-30,K);r(x+1,31,7,h-35,'#b16147');r(x+2,32,5,h-36,'#e69453')
   for(let y=58;y<h-21;y+=26){r(x+1,y,7,2,'#904a46');r(x+3,y+2,2,19,'#ffc065')}
  }
  r(9,55,w-18,5,'#bd725349');r(9,57,w-18,1,'#bc7b5f')
  for(let i=0;i<7;i++){
   let x=10+i*29
   bevel(x,41,30,16,'#a65d49','#793f43','#fffbe2')
   for(let j=0;j<2;j++){let a=x+2+j*13;bevel(a,45,13,10,'#e78d4c','#ad4f3b','#fdae55');r(a+5,48,4,1,'#783a3f');r(a+5,49,4,1,'#ffc969')}
  }
  bevel(7,37,210,10,'#fff1c6','#d88b4f',F)
  for(let x of [14,19,24,196,201,206]){
   r(x,32,5,10,K);r(x+1,28,3,5,K);r(x+1,29,2,4,F);r(x+1,33,3,8,[mint,red,'#e9a33e'][x%3]);r(x+1,35,3,3,F)
  }
  for(let [x,d] of [[42,0],[182,1]]){
   bevel(x-14,37,28,7,d?'#ffc54c':'#64b168',d?'#c98433':'#26876b',F);rawPile(x,37,d)
   for(let a=0;a<3;a++)r(x-6+a*5,42,2,1,K)
   r(x-12,50,24,5,d?'#d36136':'#1e7f64');r(x-11,50,21,1,d?'#ffdb83':'#93de89')
  }
  bevel(62,28,17,14,['#9abec9','#ffb866','#77c7b6'][g.lv.machine],'#66758e',F)
  bevel(64,26,13,5,F,'#869bab',F);r(65,33,10,4,K);r(66,34,4,1,'#b7e88e')
  r(72,34,2,2,'#ff8c68');r(65,39,10,1,K)
  if(g.lv.machine){r(64,23,12,4,K);r(65,24,10,2,'#f6ab34');for(let i=0;i<g.lv.machine;i++)dot(66+i*5,25,F)}
  bevel(90,37,44,17,'#617085','#334161','#8ca5ac');bevel(93,38,38,8,'#223655','#334369','#a8c7cd')
  for(let x of [93,100,107,114,121,128]){bevel(x,48,4,4,'#c2dcdb');r(x+1,49,2,2,red)}
  bevel(136,34,24,10,'#77a996','#33756f',F);bevel(137,32,22,6,'#fff7d4','#e2aa71',F)
  for(let y of [37,40])r(144,y,7,1,'#e1ffdf')
  if(g.lv.chef){bevel(139,28,17,7,'#436073','#3f4b5d','#d3e9cf');r(142,29,11,2,'#263850')}
  for(const x of [13,211]){
   plant(x,68)
   for(let k=0;k<g.lv.floor;k++)plant(x,140+k*G.spacing)
  }
  // A tiled threshold, two front windows and the open door.
  const y=h-17
  bevel(93,y-2,38,15,'#af5845','#873c41','#fcbe67')
  for(let j=0;j<5;j++)r(97,y+j*2,30,1,j%2?'#e88942':'#edab52')
  r(93,y+11,38,6,'#525f74')
  for(let k=0;k<6;k++)r(93+7*k,y+13,6,4,'#adc7b5')
  for(let x of [0,131]){
   bevel(x,y,93,18,'#ca6940','#89493f','#ffc476')
   bevel(x,y-4,93,14,'#5da799','#2a676b','#e9ffcb')
   for(let b=0;b<6;b++){
    const u=x+2+b*15;bevel(u,y-2,14,10,'#65bcca','#387b98','#73d6dd');line(u+2,y+5,u+7,y-1,'#c0f0dc')
   }
   for(let j=0;j<6;j++)r(x+4+j*15,y+12,10,1,'#f39548')
   plant(x+(x?79:12),y-4)
  }
  for(let x of [39,185]){
   bevel(x-12,y-7,24,5,'#7e5a42','#794046','#efb469')
   for(let k=0;k<10;k++){
    const u=x-10+2*k;r(u,y-10+k%3,3,4,['#27724f','#53a757','#aacc54'][k%3])
    if(k%2===0)r(u,y-10,2,2,k%4?red:F)
   }
  }
 }
 function scenery(t){
  const x=89+Math.sin(t*.29)*16
  r(x,24,10,1,K);r(x+2,25,6,1,F);r(x+5,17,1,7,K)
  for(let k=0;k<6;k++){r(x+6,17+k,1+k/2,1,F);r(x+4-k/2,19+k*.7,1+k/2,1,'#fca338')}
  for(let j=0;j<14;j++){
   const u=51+j*9+Math.sin(j+t*1.5)*3
   if(q(j*4+t*3)%5<2)r(u,20+(j*3)%7,2+j%3,1,F)
  }
  for(let i=0;i<3;i++){
   const a=q(94+Math.sin(.14*t)*35+i*11),b=8+(i%2)*3
   for(let j=0;j<5;j++)dot(a+j,b+q((1-Math.abs(j-2)/2)*Math.cos(t*3+i)),K)
  }
 }
 function boat(t){
  const f=g.ferry
  if(!f.left)return
  const travel=Math.min(1,(G.ferryTime-f.left)/2),x=q(124+(1-travel)**2*94)
  const y=q(21+Math.sin(t*2)*.7)
  for(let k=0;k<2;k++){
   r(x+12+k*5,y-k*2-10,3,2,'#fffdf4bb')
   r(x+15+k*5,y-k*2-11,2,1,'#fffdf4bb')
  }
  r(x+5,y-10,4,4,K);r(x+5,y-10,4,2,'#db5531')
  r(x-9,y-8,18,6,K);r(x-8,y-7,16,5,F)
  r(x-10,y-8,20,1,'#f77640')
  for(let j=0;j<4;j++)r(x-7+4*j,y-6,3,2,'#477d9c')
  r(x-14,y-3,27,3,K);r(x-11,y,21,2,K)
  r(x-12,y-2,24,2,F);r(x-10,y,19,1,'#fd7849')
  for(let j=0;j<11;j++)r(x-13+j*3+Math.sin(t*3+j),y+2+j%2,2+(j%3),1,'#d4faf8')
 }
 // The takeaway guest stands beside the door, clear of the center aisle.
 function passenger(layers){
  const f=g.ferry
  if(!f.left)return
  const entering=f.docked===f.number?0:Math.max(0,1-(G.ferryTime-f.left))
  const y=h-21+entering*28,x=129
  layers.push([y,()=>{
   actor(x,y,3+f.number+f.sent,y>h-21,-1)
   bevel(x+4,y-8,7,9,'#477bb3','#345787','#fffab2')
   r(x+5,y-7,5,2,'#f8c76f');r(x+3,y+1,2,2,K);r(x+9,y+1,2,2,K)
   r(x-7,y-21,13,2,'#326ba1');r(x-5,y-24,9,3,F);r(x-4,y-25,7,2,F);dot(x,y-23,red)
  }])
 }
 function pan(t){
  const fire=g.pan&&!G.ready(g),m=fire?Math.sin(t*9):0
  if(fire)for(let j=0;j<7;j++)r(102+j*3,38+Math.sin(t*11+j),2,4,j%2?gold:red)
  const y=35-m*1.5,edge=[K,'#884937','#253856'][g.lv.wok]
  r(99,y,25,2,edge);r(100,y+2,23,2,edge);r(103,y+4,17,2,edge);r(106,y+6,11,1,edge);r(101,y+1,20,1,'#758596')
  line(123,y,132,y-4+m*4,K);line(123,y+1,132,y-3+m*4,K)
  if(fire){
   for(let i=0;i<17;i++){const x=103+i,v=y-1-i%3-Math.max(0,7*Math.sin(t*7+i*.16));r(x,v,2,2,[gold,'#94bd46',red,F][i%4])}
   for(let j=0;j<3;j++)r(104+j*5+Math.sin(t*4+j)*3,31-(t*7+j*4)%10,2,3,'#fffaccbe')
  }
  if(G.ready(g))plate(111,32,g.pan.dish)
  if(g.pass)plate(147,29,g.pass.dish)
  const chef=g.crew.find(a=>a.role==='chef')
  if(chef?.job?.task==='cook'&&!chef.walking)for(let j=0;j<7;j++)r(141+j*2,28-Math.sin(t*9+j)*2,2,2,j%2?gold:red)
 }
 function table(b,t){
  const [x,y]=G.seat(b.i),m=G.side(b.i),s=b.s,cx=x+m*24
  stool(cx,y+6)
  if(!['walk','exit','dirty','sweep'].includes(s))actor(cx,y+4,b.n+1,false,-m,'',s==='eat'?'eat':'',true)
  r(x-14,y+4,29,6,'#9e50375e')
  for(const f of [-12,9]){r(x+f,y,4,9,K);r(x+f+1,y+1,2,7,'#a9513f')}
  bevel(x-16,y-11,33,16,'#cc764c','#93483b','#ffad5d')
  bevel(x-17,y-14,35,15,'#f4ad5f','#da7842','#fff2af')
  for(const y0 of [4,7,10])r(x-15,y-14+y0,31,1,'#e89049')
  r(x-10,y-12,21,10,'#fffbdb');r(x-10,y-3,21,1,'#e8c58d')
  for(const a of [-9,9])r(x+a,y-11,1,8,'#f79166')
  r(x+12*m-1,y-16,4,6,K);r(x+12*m,y-15,2,4,blue);r(x+12*m,y-14,2,1,F)
  if(s==='eat'){
   plate(x+m*2,y-8,b.dish)
   for(let u=0;u<2;u++){const l=(t+u*.5)%1;r(x+u*4-3+Math.sin(l*5),y-13-l*7,1,3,'#ffffff')}
  }
  if(['pay','exit','dirty'].includes(s)){
   bevel(x-6,y-9,13,5,'#f5faf6','#9fbbbc',F);r(x-2,y-8,5,1,'#accdc8')
   dot(x-9,y-5,red);r(x+5,y-12,2,1,'#985332')
  }
  if(s==='pay')for(let k of [0,1])bevel(x+6+k*3,y-10-k*2,6,5,gold,'#c36b32',F)
  if(s==='sweep'||(b.n%3!==1&&s==='dirty')){
   const [u,v]=G.dirt(b.i)
   for(let i=0;i<11;i++){const a=u+Math.cos(i*5)*8,c=v+Math.sin(i*3.75)*5;r(a,c,2,2,i%3?red:'#558547');dot(a,c,F)}
  }
 }
 function visitor(b,layers){
  if(!['walk','exit'].includes(b.s)||b.t<0||!g.started)return
  let [x,y]=G.seat(b.i),m=G.side(b.i),enter=b.s==='walk',f=Math.min(1,b.t/(enter?2.15+Math.floor(b.i/2)*.12:1.25))
  const cx=x+m*24,py=y+23
  const d1=h+16-py,d2=Math.abs(cx-112),len=d1+d2+19,z=(enter?f:1-f)*len
  const px=112+Math.max(0,Math.min(d2,z-d1))*m,yy=h+16-Math.min(z,d1)-Math.max(0,z-d1-d2)
  const cross=Math.abs(px-g.hero.p[0])<12&&Math.abs(yy-g.hero.p[1])<18
  layers.push([cross?Math.min(yy,g.hero.p[1]-.1):yy,()=>actor(px,yy,b.n+1,true,z<d1&&enter?0:(enter?m:-m))])
 }
 function person(a,t){
  const hero=a.role==='hero',[x,y]=a.p,f=a.f
  const action=a.walking?'':hero?g.work?.id?.replace(/[0-9]/g,'')||'':a.job?.task||''
  const m=hero&&G.tossing(g)?'cook':action==='dirty'?'wipe':action
  const i={hero:0,cleaner:2,waiter:1,chef:3}[a.role]
  if(hero){
   for(let j=0;j<40;j++){const u=Math.cos(j*.16)*10,v=Math.sin(j*.16)*3
    r(x+u,y+v,2,1,'#278eaa');dot(x+u,y+v-1,'#fffef7')}
   if(g.dash>0)for(let j=0;j<6;j++)r(x-12+(j*7)%23,y-j*2,3,1,F)
  }
  actor(x,y,i,a.walking,f===2&&m?1:f,a.role,m)
  if(!hero&&G.rank(a))for(let k=0;k<G.rank(a);k++){
   r(x+4-k*3,y-18,3,3,K);dot(x+5-k*3,y-17,'#ffe45e')
  }
  if(a.hand){
   const tx=x+(f<0?-7:7),ty=y-9
   if(a.hand.raw)rawPile(tx,ty-1,a.hand.dish)
   else plate(tx,ty,a.hand.dish)
  }
  if(m==='wipe'||m==='sweep'){
   for(let k of [-1,1]){const e=(t*8+k*.7)%2;r(x+k*7,y-7-e*4,1,5,F);r(x+k*7-2,y-5-e*4,5,1,F)}
  }
  if(hero){
   const s=y-32+Math.sin(t*5)
   if(y>79)stamp(q(x)-4,q(s),['kkkkkkkkk','kwwwwwwwk','.kbbbbbk.','..kbbbk..','...kbk...','....k....'],{k:K,w:F,b:'#22d3ee'})
   if(g.work){
    const v=g.work.t/g.work.duration
    r(x-9,y+4,18,4,K);r(x-8,y+5,16,2,F);r(x-8,y+5,q(16*v),2,'#37bb92')
   }
  }
 }

 function label(x,y,title,cls){
  const el=document.createElement('span');el.className='kg-marker '+cls;el.textContent=title
  el.style.left=x/w*100+'%';el.style.top=y/h*100+'%';overlay.append(el)
  return el
 }
 let seen='',previousPerfect=g.perfect,flipAt=-4
 function tags(){
  const a=g.hero,hands=a.hand
  const key=[h,g.pass?.dish,g.pan?.dish,!!G.ready(g),!!g.lv.chef,...g.tables.map(b=>[b.s,b.dish,b.s==='wait'&&b.t>22].join(':')),hands?.dish,hands?.raw,g.orders===0,G.shipDish(g),Math.ceil(g.ferry.left),g.ferry.sent,g.reserve].join('/')
  if(seen===key)return
  seen=key;overlay.replaceChildren()
  for(const [x,txt,cls] of [[42,'打抛料','basil'],[112,G.ready(g)?'取饭':g.pan?'翻炒中':'炒锅','stove'],[182,'蛋炒料','egg']])label(x,21,txt,'kg-station '+cls)
  if(g.pass)label(147,20,g.reserve&&G.shipDish(g)===g.pass.dish?'船餐':'取餐','kg-station ready')
  if(g.ferry.left){
   const d=G.shipDish(g),f=g.ferry
   const can=hands&&!hands.raw&&hands.dish===d
   const text='船餐 '+(f.sent+1)+'/3 · '+G.dishes[d].short+' '+Math.ceil(f.left)+'秒'
   const tab=label(112,h-9,text,'kg-port'+(d?' egg':' basil')+(can?' match':'')+(f.left<9?' hurry':''))
   tab.style.setProperty('--ferry-time',(100*f.left/G.ferryTime)+'%')
  }
  for(const b of g.tables){
   const [x,y]=G.seat(b.i)
   if(['walk','exit','eat'].includes(b.s))continue
   const words=b.s==='wait'?G.dishes[b.dish].short:G.taskNames[b.s]
   if(b.s==='sweep'){
    const p=G.sweepTag(b.i);label(p[0],p[1],'扫地','kg-table-tag sweep')
   }else{
    const active=b.s==='wait'&&hands&&!hands.raw&&hands.dish===b.dish
    const className=b.s==='wait'?b.dish?'egg':'basil':b.s
    const el=label(x,y-21,(b.i+1)+' · '+words,'kg-table-tag '+className+(active?' match':'')+(b.s==='wait'&&b.t>22?' late':''))
    if(b.s==='wait')el.title=G.dishes[b.dish].name
   }
  }
 }
 function draw(now,input){
  const model=getModel()
  if(g!==model){previousPerfect=model.perfect;flipAt=-1}
  g=model;clock=now
  const t=reduced()?1:now
  const key=[g.lv.floor,g.lv.machine,g.lv.wok,g.lv.chef].join('/')
  if(key!==layout){
   layout=key;h=G.height(g);canvas.height=h
   stage.style.setProperty('--kg-h',h)
   cache=document.createElement('canvas');cache.width=w;cache.height=h
   const original=ctx;ctx=cache.getContext('2d');room();ctx=original
  }
  if(g.perfect!==previousPerfect){
   if(g.perfect===previousPerfect+1)flipAt=now
   previousPerfect=g.perfect
  }
  ctx.drawImage(cache,0,0);scenery(t);boat(t);pan(t)
  if(!reduced()&&now-flipAt<.48){
   const v=(now-flipAt)/.48
   for(let j=0;j<20;j++){
    const x=104+(j*7)%15+Math.sin(v*Math.PI)*((j%3)-1)*6
    const y=34-(14+((j*29)%15))*4*v*(1-v)
    r(x,y,2,2,[gold,'#86ce34',red,'#ffea97',F][j%5])
   }
  }
  const layers=[]
  passenger(layers)
  for(const b of g.tables){
   layers.push([G.seat(b.i)[1]+6,()=>table(b,t)]);visitor(b,layers)
  }
  for(const a of g.crew){
   const crowd=Math.abs(a.p[0]-g.hero.p[0])<12&&Math.abs(a.p[1]-g.hero.p[1])<18
   layers.push([crowd?Math.min(a.p[1],g.hero.p[1]-.1):a.p[1],()=>person(a,t)])
  }
  // Keep the red cap readable as people cross the aisle.
  layers.push([g.hero.p[1]+.1,()=>person(g.hero,t)])
  if(input.path?.length){
   const pts=[g.hero.p,...input.path]
   for(let i=1;i<pts.length;i++){
    const p=pts[i-1],u=pts[i],d=G.distance(p,u)
    for(let a=0;a<d;a+=6){
     let x=p[0]+(u[0]-p[0])*a/d,y=p[1]+(u[1]-p[1])*a/d
     r(x-1,y-1,3,3,'#1489a477');dot(x,y,F)
    }
   }
   const [x,y]=pts.at(-1)
   for(let i=0;i<16;i++)r(x+Math.cos(i*.39)*6,y+Math.sin(i*.39)*2,2,1,'#0084bf')
  }
  layers.sort((a,b)=>a[0]-b[0]);for(const [,paint] of layers)paint()
  if(g.pan&&!G.ready(g)){
   const at=Math.min(1,g.pan.t/g.pan.length)
   bevel(89,5,46,8,'#5b464e');r(91,7,42,4,'#ffe39d');r(113,7,14,4,g.pan.tried?'#af988a':G.sweet(g)?'#69f773':'#48b971')
   r(90+41*at,5,3,8,K);r(91+41*at,6,1,6,F)
  }
  tags()
 }
 return {draw}
}

function mountKitchen(host,{slot='kaprao.walk.preview.v8',onExit=null,initial='',onSave=null,practice=false}={}){
 const G=KitchenWorld,icon=Ink.i,media=matchMedia('(prefers-reduced-motion: reduce)'),reduce=()=>media.matches
 // Only the standalone kitchen and the creator's local preview can offer
 // practice. No scenario state is ever passed to a persistent save callback.
 const lessons=practice&&!onSave?kitchenPractice(G):null
 let home=null,scene=null,waitingForMove=false
 let available=true
 function stored(k){try{return localStorage.getItem(k)||''}catch{available=false;return ''}}
 function write(k,v){try{localStorage.setItem(k,v)}catch{available=false}}
 let g=G.restore(initial)||G.restore(stored(slot))||G.newShop()
 let input=G.controls(),time=0,last=0,frame=0,destroyed=false,paused=false,blurred=false,selected='crew',savedAt=0
 let muted=stored(slot+'.sound')!=='on',audio=null,keys=new Set(),joystick=null,pointer=null,stageID='',lastUI='',lastBench='',lastCost=''
 const $=s=>host.querySelector(s)
 const join=(...names)=>names.map(x=>'<kbd>'+x+'</kbd>').join('')
 const symbol={
  help:'<path d="M8 9a4 4 0 1 1 6.1 3.4C12.5 13.4 12 14 12 15m0 3h.01"/>',
  sound:'<path d="M11 4 5.5 9H2v6h3.5L11 20V4zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  silent:'<path d="M11 4 5.5 9H2v6h3.5L11 20V4zm5 5 6 6m0-6-6 6"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  exit:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  dash:'<path d="m3 5 8 7-8 7m10-14 8 7-8 7"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>'
 }
 function svg(key){return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbol[key]+'</svg>'}
 const tool=(key,name,art=key)=>'<button class="kg-icon" type="button" data-k="'+key+'" title="'+name+'" aria-label="'+name+'">'+svg(art)+'</button>'
 host.className='kg-app'
 host.innerHTML=`<div class="kg-container">
  <header class="kg-top">
   <div class="kg-logo">${onExit?tool('exit','回到日历'):icon('shop',40)}
   <div><strong>海风小馆</strong><small>LIAM’S KITCHEN</small></div></div>
   <nav>${lessons?'<button type="button" class="kg-icon kg-trial" data-k="trials" title="试玩场景 (T)" aria-label="试玩场景" aria-haspopup="dialog"><span>试玩</span>场景</button>':''}${tool('help','玩法说明')}${tool('sound','声音',muted?'silent':'sound')}${tool('pause','暂停与存档')}</nav>
  </header>
  <main class="kg-main">
   <div class="kg-game">
    <div class="kg-score"><span class="kg-money">${icon('coin',25)}<b class="kg-coins"></b></span>
     <span>已售 <b class="kg-sales"></b> 份</span><span class="kg-size"></span><button type="button" data-k="history" class="kg-logs">账本 ›</button>
    </div>
    <section class="kg-stage" aria-label="海边餐厅">
      <canvas tabindex="0" aria-label="操作红帽店主在店内移动。方向键或 WASD 走路，靠近工作点停下就能行动，空格冲刺或颠锅。"></canvas>
      <div class="kg-tags"></div><div class="kg-fx" aria-hidden="true"></div>
      <div class="kg-floatstick" hidden><i></i></div>
    </section>
    <div class="kg-hint" role="status"><span class="kg-carry"></span><div><b class="kg-lead"></b><span class="kg-status"></span></div>
     <button class="kg-drop" type="button" data-k="drop" hidden>放下</button>
    </div>
    <div class="kg-console">
     <div class="kg-joystick" role="group" aria-label="按住摇杆，拖动走路"><span>▲</span><span>◀</span><span>▶</span><span>▼</span><i></i></div>
     <div class="kg-method">
      <p class="kg-keyboard"><span>${join('W','A','S','D')}</span> 或方向键移动</p>
      <p class="kg-touch">左手拖摇杆，右手冲刺</p>
      <p>${join('空格')} 冲刺 / 颠锅　${join('B')} 经营</p>
      <p class="kg-pointer">点地面行走 · 靠近停下干活</p>
     </div>
     <button class="kg-special" type="button" data-k="action"><span>${svg('dash')}</span><b>冲刺</b></button>
    </div>
    <div class="kg-mobilebar"><button type="button" class="kg-market" data-k="shop">${icon('shop',22)} 雇人和升级 <i class="kg-dot" hidden></i></button><button type="button" data-k="pause">存档</button></div>
   </div>
   <aside class="kg-side">
    <div class="kg-goal"></div>
    <div class="kg-shop"></div>
    <section class="kg-shift"><div class="kg-shifthead"><b>当班伙计</b><span class="kg-rank"></span></div><div class="kg-staff"></div></section>
    <p class="kg-savelabel"></p>
   </aside>
  </main>
  <dialog class="kg-modal"><div class="kg-modbox"><div class="kg-modhead"><b></b>${tool('resume','关闭','close')}</div><div class="kg-modbody"></div></div></dialog>
  <input class="kg-file" type="file" accept=".json,application/json" hidden>
  <div class="kg-toast" role="status" hidden></div>
 </div>`
 const canvas=$('canvas'),stage=$('.kg-stage'),board=renderKitchen(canvas,stage,$('.kg-tags'),()=>g,reduce)
 const dialog=$('.kg-modal'),stick=$('.kg-joystick'),float=$('.kg-floatstick')
 let toastTimer=0,lastHint='',currentModal='',saved=''
 function toast(s){clearTimeout(toastTimer);$('.kg-toast').textContent=s;$('.kg-toast').hidden=false;toastTimer=setTimeout(()=>{$('.kg-toast').hidden=true},1900)}
 function save(force=false){
  if(scene){
   $('.kg-savelabel').textContent='场景只供试玩 · 离开后回到原店'
   return
  }
  if(!force&&time-savedAt<1.25)return
  const data=JSON.stringify(g)
  if(data===saved&&!force)return
  write(slot,data);savedAt=time;saved=data
  if(onSave)onSave(data,force)
  $('.kg-savelabel').textContent=available?'自动保存在此浏览器 · 店款与火花分开':'浏览器未允许存储，请在暂停里导出进度'
 }
 function wakeAudio(){
  if(muted)return
  try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
 }
 function chime(kind){
  if(muted||!audio)return
  const line=({coin:[740,988,1480],perfect:[523,659,784,1046],order:[466,587],pan:[294,392],dash:[220],ok:[587],clean:[659,990],buy:[392,523,659,784]})[kind]||[523]
  try{for(let [i,n] of line.entries()){
   const sound=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+.064*i
   sound.type='triangle';sound.frequency.setValueAtTime(n,t)
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.082,t+.01);gain.gain.exponentialRampToValueAtTime(.0001,t+.15)
   sound.connect(gain);gain.connect(audio.destination);sound.start(t);sound.stop(t+.16)
  }}catch{}
 }
 function event(ev){
  chime(ev.kind)
  if(!ev.msg||ev.msg==='出锅'&&$('.kg-fx .perfect'))return
  const el=document.createElement('span');el.className='kg-pop '+ev.kind;el.textContent=ev.msg
  el.style.left=Math.max(12,Math.min(88,ev.p[0]/G.W*100))+'%'
  el.style.top=Math.max(13,(ev.p[1]-29)/G.height(g)*100)+'%'
  $('.kg-fx').append(el);setTimeout(()=>el.remove(),1150)
  if(ev.kind==='coin'||ev.kind==='perfect')save(true)
 }
 function shopTemplate(){
  const parts=selected==='crew'?['cleaner','waiter','chef']:['floor','wok','machine','shoes']
  const tab=(id,txt)=>'<button data-k="tab" data-v="'+id+'" aria-pressed="'+(selected===id)+'">'+txt+'</button>'
  const tabs=`<div class="kg-tabs">${tab('crew','雇伙计')}${tab('build','扩店和设备')}${g.orders>=2||g.crew.length?tab('team','分工'):''}</div>`
  if(selected==='team'){
   const ready=!!(g.lv.waiter||g.lv.chef)
   const mode=(on,name)=>'<button data-k="strategy" data-v="'+(on?'dock':'room')+'" aria-pressed="'+(g.reserve===on)+'" '+(ready?'':'disabled')+'>'+name+'</button>'
   const explain=!ready?'雇了跑堂或二厨，就能调整分工。':g.reserve?'靠岸时，'+(g.lv.chef?'二厨先备船餐，':'')+(g.lv.waiter?'跑堂留一份给你送。':'你去出餐台取餐。')+'船一离港就恢复堂食。':(g.lv.chef?'二厨按桌做饭。':'')+(g.lv.waiter?'跑堂有菜就送。':'')+'船餐可以自己炒，也能从出餐台取。'
   return tabs+`<div class="kg-team"><b>船靠岸时</b>
    <div class="kg-tabs">${mode(false,'堂食优先')}${mode(true,'预留船餐')}</div>
    <p>${explain}</p>
    ${g.crew.length?g.crew.map(a=>{
     const d=a.done,r=G.rank(a),name=G.upgrades[a.role].name
     return '<div class="kg-member"><strong>'+name+'</strong><small>'+G.rankName(a)+' · '+(r===2?'效率 +30%':d+' / '+(r?30:10))+'</small><i><em style="width:'+Math.min(100,100*d/(r?30:10))+'%"></em></i></div>'
    }).join(''):''}
    <p>每位伙计做满 10 和 30 件活，走路和干活的速度会分别提高 15% 和 30%。</p>
   </div>`
  }
  return tabs+`<div class="kg-catalog">${parts.map(id=>{
    const item=G.upgrades[id],cost=G.price(g,id),level=g.lv[id],last=cost==null
    const what=last?level===1?'已雇用':'已满级':icon('coin',17)+cost
    const status=last?item.info.at(-1):item.info[level]
    return `<button data-k="buy" data-v="${id}" class="kg-item ${last?'acquired':cost>g.coins?'poor':''}" ${last?'disabled':''} aria-label="${item.name} ${last?'已完成':cost+' 枚店款'}">
      ${icon(item.icon,28)}<span><strong>${item.name}${item.cost.length>1?' <i>Lv.'+(level+1)+'</i>':''}</strong><small>${status}</small></span><b>${what}</b>
     </button>`
   }).join('')}</div>`
 }
 function shopUpdate(){
  const key=selected+g.coins+'/'+Object.values(g.lv).join(',')+'/'+g.reserve+'/'+g.perfect+(selected==='team'?'/'+g.crew.map(a=>a.done):'')
  if(key===lastCost)return
  lastCost=key
  for(let root of host.querySelectorAll('.kg-shop'))root.innerHTML=shopTemplate()
  const canBuy=Object.keys(G.upgrades).some(k=>G.price(g,k)<=g.coins)
  $('.kg-dot').hidden=!canBuy
  for(const el of host.querySelectorAll('.kg-coins'))el.textContent=g.coins
  const goals=[
   [g.orders,1,'第一份打抛饭','端到 1 号桌，客人吃完再靠近收钱。'],
   [g.crew.length,1,'找个搭档','清洁员 35 枚，换锅 40 枚，先投哪一笔？'],
   [g.lv.floor,1,'再添一排座位','攒下 58 枚就能扩建到四桌。'],
   [g.perfect,3,'火候刚好','指针进入绿色时颠锅，每份多赚 7 枚。'],
   [g.ferry.best,3,'送一班船的便当','可选挑战，45 秒送满三份。最后一份再奖 12 枚。'],
   [g.crew.length,3,'凑齐一个班','二厨、跑堂和清洁员都在就能自己营业。'],
   [g.lv.floor,2,'六桌小馆','扩到第三排，试试满座时怎么安排人手。'],
   [g.orders,50,'海湾名店','连续快速上菜三次可多拿 6 枚。']
  ]
  const [n,v,title,tip]=goals.find(([n,v])=>n<v)||[g.best,Math.max(g.best,1),'海湾名店','试试看能连续快速送几份饭。']
  $('.kg-goal').innerHTML=`<header><b>${icon('note',21)}${title}</b><span>${n} / ${v}</span></header><p>${tip}</p><div><i style="width:${Math.round(100*Math.min(1,n/v))}%"></i></div>`
 }
 function atPan(){return G.tossing(g)&&!input.dx&&!input.dy&&!input.path.length}
 function message(){
  const a=g.hero,p=g.pan,carry=a.hand,requests=g.tables.filter(b=>b.s==='wait'),first=requests.sort((a,b)=>b.t-a.t)[0]
  const waiting=g.tables.find(b=>b.s==='ask'),pay=g.tables.find(b=>b.s==='pay'),clean=g.tables.find(b=>['sweep','dirty'].includes(b.s))
  const boat=G.shipDish(g),takeaway=boat>=0,forDock=carry&&!carry.raw&&boat===carry.dish
  const where=d=>d?'右侧蛋炒料':'左侧打抛料'
  if(waitingForMove){
   if(scene.key==='first')return [
    '第一笔店款 · '+g.coins+' 枚',
    g.paid?'2 号桌在等蛋炒饭。迈步后开始计时。':'先走去备料，或先开经营菜单选人、选锅。迈步后开始计时。','coin']
   return ['手里有一份蛋炒饭','2 号桌和下方船客都想要。迈步后轮船才开始倒计时。','dish']
  }
  if(!g.started)return ['红帽子是你，先去左边拿打抛料','走到绿色配料台前停一下，食材会拿在手里。','maker']
  if(atPan())return [G.sweet(g)?'现在颠锅！多赚 7 枚':'等指针滑进绿色，再颠锅','按空格或右手圆键。也可以离开，锅会自己炒好。','dish']
  if(carry){
   if(carry.raw)return [G.dishes[carry.dish].short+'料在手里',p?'锅正忙，先把手里的食材放下。':'去中间的炒锅前停一下。换配料可直接走到另一侧。','dish']
   const possible=requests.filter(b=>b.dish===carry.dish)
   const tables=possible.map(b=>b.i+1).join('、')
   const tip=forDock?(tables?'送到 '+tables+' 号桌，或跑到下方门口交给船客。':'走到下方门口交给船客，每份多赚 8 枚。'):tables?'端到 '+tables+' 号桌，站到桌边就能上菜。':'暂时没人点这份饭。可以先放到出餐台。'
   return [G.dishes[carry.dish].name+'出锅'+(carry.quality?' · 锅气 +7':''),tip,'dish']
  }
  if(G.ready(g))return [G.dishes[p.dish].name+'好了','回到炒锅前取餐，端给点了这道菜的客人。','dish']
  if(g.orders>=2){
   const at=s=>g.tables.filter(b=>b.s===s).map(b=>b.i+1).join('、')
   const kitchenQueue=[at('ask')&&at('ask')+' 桌等点单',at('pay')&&at('pay')+' 桌结账',at('dirty')&&at('dirty')+' 桌待擦',at('sweep')&&'地上有饭粒'].filter(Boolean)
   const dishes=requests.map(b=>(b.i+1)+' 桌 '+G.dishes[b.dish].name)
   const front=g.work?g.work.name+'中':p?G.dishes[p.dish].name+'在锅里':g.pass?'出餐台 · '+G.dishes[g.pass.dish].name:dishes.length?dishes.join('  /  '):'前厅 · '+g.tables.filter(b=>b.s==='eat').length+' 桌用餐中'
   if(takeaway){
    const where=g.pass?.dish===boat?'出餐台有船餐':G.dishes[boat].name+'送到下方门口'
    const queue=kitchenQueue.length?' · '+kitchenQueue.join(' · '):''
    return [front,'船餐可选 · '+where+queue,p||g.pass||first?'dish':'note']
   }
   return [front,kitchenQueue.join(' · ')||(g.chain?'快速连送 '+g.chain+' 份，下一次奖励还差 '+(3-g.chain%3)+' 份。':'前厅清闲，适合准备下一锅。'),p||g.pass||first?'dish':pay?'coin':'maker']
  }
  if(pay)return [(pay.i+1)+' 号桌可以收钱了','走到桌边停一下。'+(g.pan?'锅里还有饭在炒。':'等客人离席后就能擦桌。'),'coin']
  if(g.pass)return ['出餐台有一份'+G.dishes[g.pass.dish].name,'去炒锅右侧的小台取餐。','dish']
  if(p)return [G.dishes[p.dish].name+'在锅里','你可以接别桌的单，也可以回锅边掌握火候。','dish']
  if(clean&&(!g.lv.cleaner&&g.orders<=1||!first))return [clean.s==='dirty'?'收拾 '+(clean.i+1)+' 号桌':'扫掉 '+(clean.i+1)+' 号桌旁的饭粒',clean.s==='dirty'?'在桌边稍停，擦完再看看地面。':'站到饭粒上扫地，干净后就能接下一桌。','maker']
  if(first)return [(first.i+1)+' 号桌点了'+G.dishes[first.dish].name,'可去'+where(first.dish)+'台，也可以先照顾其他桌。','dish']
  if(waiting)return [(waiting.i+1)+' 号桌在等你接单','站到桌边听客人点什么。','note']
  return ['客人在吃饭','可以提前备料，或看看该雇谁、添什么设备。','shop']
 }
 function ui(){
  const [title,copy,ico]=message(),a=g.hero,p=g.pan
  if(lastHint!==title+copy){
   lastHint=title+copy
   $('.kg-lead').textContent=title;$('.kg-status').textContent=copy;$('.kg-carry').innerHTML=icon(ico,28)
  }
  $('.kg-drop').hidden=!a.hand||waitingForMove
  const heat=atPan(),ready=heat&&G.sweet(g),key=[g.orders,g.lv.floor,heat,ready,g.cool>0].join(',')
  if(key!==lastUI){
   $('.kg-sales').textContent=g.orders;$('.kg-size').textContent='Lv.'+(1+g.lv.floor)+' · '+g.tables.length+' 桌'
   const btn=$('.kg-special')
   btn.classList.toggle('toss',!!heat);btn.classList.toggle('sweet',!!ready);btn.classList.toggle('recover',!heat&&g.cool>0)
   btn.querySelector('b').textContent=heat?'颠锅':g.cool>0?'蓄力':'冲刺'
   btn.querySelector('span').innerHTML=heat?icon('dish',25):svg('dash')
   $('.kg-rank').textContent=G.title(g);lastUI=key
  }
  const crew=g.crew.map(a=>a.role+'-'+a.job?.task+'-'+G.rank(a)).join()+'-'+(g.work?.name||a.walking)+'-'+(a.hand?.dish??'-')
  if(lastBench!==crew){
   const label=a=>a.role==='hero'?g.work?.name|| (a.walking?'走动中':a.hand?a.hand.raw?'备料中':'端着餐盘':'看店'):G.taskNames[a.job?.task]||({cook:'炒饭',take:'取餐',pan:'端饭',back:'回岗'})[a.job?.task]||'待命'
   $('.kg-staff').innerHTML=[a,...g.crew].map(x=>'<span>'+icon(x.role==='hero'?'maker':'person',19)+(x.role==='hero'?'你':G.upgrades[x.role].name+('★'.repeat(G.rank(x))))+' <small>'+label(x)+'</small></span>').join('')
   lastBench=crew
  }
  shopUpdate()
 }
 function hold(){return paused||blurred||document.hidden||destroyed}
 function redraw(){board.draw(time,input);ui()}
 function animate(ms){
  if(destroyed)return
  let delta=!last||hold()?0:Math.min(.12,(ms-last)/1000);last=ms
  if(waitingForMove){
   if(!input.dx&&!input.dy&&!input.path.length){
    input.fire=input.drop=false
    frame=requestAnimationFrame(animate)
    return
   }
   waitingForMove=false
  }
  if(delta>0){
   time+=delta
   while(delta>0){
    const span=Math.min(1/60,delta)
    for(const ev of G.tick(g,input,span))event(ev)
    delta-=span
   }
   redraw()
   if(g.started)save()
  }
  frame=requestAnimationFrame(animate)
 }

 function resetInput(){
  keys.clear();joystick=null;pointer=null;input=G.controls();float.hidden=true
  if(stick)stick.querySelector('i').style.transform=''
 }
 function close(){
  currentModal='';if(dialog.open)dialog.close();paused=false;last=0
  resetInput();canvas.focus({preventScroll:true})
 }
 const primary=(k,txt)=>'<button class="kg-primary" data-k="'+k+'">'+txt+'</button>'
 function open(type){
  paused=true;currentModal=type;resetInput();save(true)
  let name='店铺暂歇',body=''
  if(type==='trials'&&lessons){
   name='试玩场景'
   const rows=lessons.scenes.map(s=>
    '<button type="button" class="kg-scene" data-k="start-scene" data-v="'+s.key+'">'+icon(s.icon,32)+
    '<span><strong>'+s.title+'<small>'+s.label+'</small></strong><span>'+s.info+'</span></span><i aria-hidden="true">›</i></button>').join('')
   body='<p class="kg-tryintro">小店会暂停，回来后接着玩。每次选场景都从同一刻开始，迈步后才计时。</p>'+rows+
    (scene?primary('go-home','回我的小店 · '+home.coins+' 枚'):primary('resume','继续经营我的小店'))
  }else if(type==='pause'&&scene){
   name='试玩 · '+scene.title
   body='<p>这一局只供试玩，离开时不存档。自己的小店停在原处。</p>'+
    primary('resume','继续试玩')+'<div class="kg-saveactions"><button data-k="start-scene" data-v="'+scene.key+'">重试这局</button><button data-k="trials">换个场景</button></div>'+primary('go-home','回我的小店')
  }else if(type==='help'){
   name='怎么开店'
   body=`<div class="kg-guide">
    <p>${icon('maker',25)}<span><b>走到跟前，停一下</b>用方向键、WASD 或摇杆走路。点地面也能指定落脚点。移动中按空格或右侧圆键冲刺。</span></p>
    <p>${icon('note',25)}<span><b>看桌号和菜名</b>第一桌已经点了打抛饭。以后靠近写着「接单」的桌子，听客人点什么。绿色拿左边，橙色拿右边。</span></p>
    <p>${icon('dish',25)}<span><b>炒饭、颠锅、上菜</b>拿到料后走近中间的大锅。你能去忙其他桌，也可以等指针到绿色时按一下空格或「颠锅」，多赚 7 枚。出锅后回来端饭，送去对应的桌子。拿错可按 Q 或「放下」。</span></p>
    <p>${icon('coin',25)}<span><b>把一桌招呼完</b>站到客人身边收钱。等客人出门，擦桌，再走到地上的饭粒旁打扫。接单后 22 秒内上菜有 5 枚小费，连续三桌再加 6 枚。</span></p>
    <p>${icon('dish',25)}<span><b>想接船餐，就跑去门口</b>卖出两份后，渡轮会定期靠岸 45 秒。把下方标出的饭带到门口，每份多赚 8 枚，三份送齐再奖 12 枚。错过不扣钱。</span></p>
    <p>${icon('shop',25)}<span><b>把店做大</b>雇人后他们会自己跑堂、炒菜、清洁。扩店能增加座位，换锅缩短时间，配菜机增加每桌收入。按 B 打开经营菜单，左右切页、上下挑选、回车确认。到「分工」调整堂食或船餐优先级，伙计做得越久越快。切到后台会暂停。</span></p></div>`+primary('resume','回到店里')
  }else if(type==='shop'){
   name='店里的钱袋'
   body=`<div class="kg-purse">可用店款 <span>${icon('coin',23)}<b class="kg-coins">${g.coins}</b></span></div><div class="kg-shop">${shopTemplate()}</div><p class="kg-kmenu">← → 切页　↑ ↓ 选择　回车确认　B 返回</p>`+primary('resume','继续营业')
  }else if(type==='history'){
   name='小店账本'
   body=`<div class="kg-ledger"><p>开店本金 <b>18</b></p><p>总收入 <b>+${g.earned}</b></p>
    <p>雇人和升级 <b>−${g.paid}</b></p><p>结余 <strong>${g.coins}</strong></p></div>
    <p class="kg-details">卖出 ${g.orders} 份　·　完美颠锅 ${g.perfect} 次　·　最高连送 ${g.best}</p>
    ${g.orders>=2?'<p class="kg-details">其中船餐 '+g.ferry.total+' 份　·　送满 '+g.ferry.full+' 班　·　单班最佳 '+g.ferry.best+' / 3</p>':''}
    <h4>最近收款</h4><div class="kg-ledger">${g.history.length?g.history.map(v=>'<p>'+(v.n?v.n+' 桌':'船餐')+' · '+G.dishes[v.d].name+'<small>奖励 '+v.extra+'</small><b>+'+v.total+'</b></p>').join(''):'还没有收款。'}</div>`+primary('resume','继续营业')
  }else if(type==='reset'){
   name='重新开店？';body='<p>本机这家小店会从第一桌开始。想留住目前的店铺，可以先导出进度。</p>'+primary('back','先保留原店')+'<button class="kg-danger" data-k="erase">确认重新开始</button>'
  }else if(type==='import'){
   name='使用导入的进度？';body='<p>这份进度已售 '+pending.orders+' 份，剩余 '+pending.coins+' 枚店款。导入后会替换当前小店。</p>'+primary('accept','使用这份进度')+'<button class="kg-danger" data-k="back">保留原店</button>'
  }else{
   body=`<p class="kg-details">${available?'进度已保存在这个浏览器。':'这个浏览器未允许保存。'}切换设备前，可以把小店进度导出成文件。店款和火花各自计算。</p>
   ${primary('resume','继续营业')}<div class="kg-saveactions"><button data-k="export">导出进度</button><button data-k="read">导入进度</button></div>
   <button class="kg-danger" data-k="reset">重新开店</button>`
  }
  $('.kg-modhead b').textContent=name;$('.kg-modbody').innerHTML=body
  if(!dialog.open)dialog.showModal()
  $('.kg-modbody').scrollTop=0
  if(type==='trials')$('.kg-scene')?.focus({preventScroll:true})
 }
 let pending=null
 function replaceWorld(world){
  g=world;selected='crew';lastBench=lastCost=lastUI=lastHint='';pending=null
  close();save(true);redraw()
 }
 function setScene(key){
  if(!lessons)return
  const next=lessons.scenes.find(s=>s.key===key)
  if((key&&!next)||(!key&&!home))return
  if(next&&!home){save(true);home=g}
  const world=next?lessons.begin(key):home
  if(!next)home=null
  scene=next||null
  waitingForMove=!!next
  $('.kg-logo small').textContent=scene?'试玩 · '+scene.title:'LIAM’S KITCHEN'
  const secondary=$('.kg-mobilebar button:last-child')
  secondary.textContent=scene?'回小店':'存档'
  secondary.dataset.k=scene?'go-home':'pause'
  $('.kg-fx').replaceChildren()
  $('.kg-toast').hidden=true
  replaceWorld(world)
 }
 const controller=new AbortController()
 const listen=(node,evt,fn,options={})=>node.addEventListener(evt,fn,{...options,signal:controller.signal})
 listen(dialog,'cancel',ev=>{ev.preventDefault();close()})
 listen(dialog,'click',ev=>{if(ev.target===dialog)close()})
 listen($('.kg-file'),'change',async ev=>{
  const file=ev.target.files[0];ev.target.value=''
  if(!file||scene)return
  try{
   pending=file.size<18000?G.restore(await file.text()):null
   if(!pending)throw Error()
   open('import')
  }catch{
   $('.kg-modhead b').textContent='进度文件不匹配'
  }
 })
 function buy(id){
  if(G.buy(g,id)){
   if(id==='floor')resetInput()
   chime('buy');save(true);redraw()
   if(dialog.open) $('.kg-modhead b').textContent=G.upgrades[id].name+' · 已就位'
   else toast(G.upgrades[id].name+' · 已就位')
  }else {
   const cost=G.price(g,id)
   if(cost!=null){
    const msg='还差 '+(cost-g.coins)+' 枚店款'
    if(dialog.open)$('.kg-modhead b').textContent=msg
    else toast(msg)
   }
  }
 }
 listen(host,'click',ev=>{
  const btn=ev.target.closest('[data-k]');if(!btn||!host.contains(btn))return
  const {k,v}=btn.dataset
  if(scene&&['read','reset','erase','export','accept'].includes(k))return
  if(!['resume','read','action'].includes(k))wakeAudio()
  switch(k){
   case 'trials':if(lessons)open('trials');break
   case 'start-scene':setScene(v);break
   case 'go-home':setScene();break
   case 'exit':destroy();if(onExit)onExit();return
   case 'sound':
    muted=!muted;write(slot+'.sound',muted?'off':'on')
    btn.innerHTML=svg(muted?'silent':'sound');btn.setAttribute('aria-pressed',String(!muted))
    wakeAudio();chime('ok');toast(muted?'声音已关':'声音已开');break
   case 'resume':close();break
   case 'back':open('pause');break
   case 'pause':case 'help':case 'shop':case 'history':case 'reset':open(k);break
   case 'tab':selected=v;shopUpdate();if(dialog.open)$('.kg-modhead b').textContent='店里的钱袋';break
   case 'strategy':
    if(g.lv.chef||g.lv.waiter){g.reserve=v==='dock';shopUpdate();save(true);chime('ok')}
    break
   case 'buy':buy(v);break
   case 'drop':input.drop=true;break
   case 'action':if(ev.detail===0)input.fire=true;break
   case 'export':{
    const url=URL.createObjectURL(new Blob([JSON.stringify(g)],{type:'application/json'}))
    const a=document.createElement('a');a.download='海风小馆-'+g.orders+'单.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);break
   }
   case 'erase':replaceWorld(G.newShop());break
   case 'read':$('.kg-file').click();break
   case 'accept':if(pending)replaceWorld(pending);break
  }
  if(!dialog.open&&['buy','action','drop','sound'].includes(k))canvas.focus({preventScroll:true})
 })
 function choices(){
  return [...dialog.querySelectorAll('[data-k=buy]:enabled,[data-k=strategy]:enabled')]
 }
 function pointChoice(i=0){
  const rows=choices()
  const next=rows[Math.min(Math.max(i,0),rows.length-1)]||dialog.querySelector('.kg-primary')
  next?.focus({preventScroll:true})
  next?.scrollIntoView({block:'nearest'})
 }
 function shopKeys(e){
  if(currentModal==='trials'){
   const items=Array.from(dialog.querySelectorAll('.kg-scene,.kg-primary'))
   const step=['ArrowDown','KeyS'].includes(e.code)?1:['ArrowUp','KeyW'].includes(e.code)?-1:0
   if(step||e.code==='KeyT'){
    e.preventDefault();e.stopImmediatePropagation()
    if(!e.repeat){
     if(step)items[(items.indexOf(document.activeElement)+step+items.length)%items.length]?.focus()
     else close()
    }
   }
   return
  }
  if(currentModal!=='shop')return
  const key=e.code
  const tabs=Array.from(dialog.querySelectorAll('[data-k=tab]'))
  const rows=choices(),cursor=rows.indexOf(document.activeElement)
  const count=rows.length
  const step=['ArrowLeft','KeyA','ArrowUp','KeyW'].includes(key)?-1:1
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(key)){
   const current=tabs.findIndex(b=>b.dataset.v===selected)
   if(!e.repeat)tabs[(current+tabs.length+step)%tabs.length]?.click()
   pointChoice()
  }else if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(key)){
   pointChoice(cursor===-1||!count?0:(cursor+step+count)%count)
  }else if(['Space','Enter','NumpadEnter'].includes(key)&&cursor>=0){
   if(!e.repeat){rows[cursor].click();pointChoice(cursor)}
  }else if(key==='KeyB'){
   if(!e.repeat)close()
  }else return
  e.preventDefault();e.stopImmediatePropagation()
 }
 const dirs={KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
 function keyboard(){
  input.dx=input.dy=0;for(let key of keys){input.dx+=dirs[key][0];input.dy+=dirs[key][1]}
 }
 listen(window,'keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||destroyed)return
  const code=e.code
  if(dialog.open){shopKeys(e);return}
  if(code==='KeyT'&&lessons){
   e.stopImmediatePropagation();e.preventDefault()
   if(!e.repeat)open('trials')
   return
  }
  if(!Object.hasOwn(dirs,code)&&!['Space','KeyQ','Escape','KeyB','KeyP','ShiftLeft','ShiftRight'].includes(code))return
  if(code==='Space'&&e.target.closest?.('button')&&!keys.size)return
  e.stopImmediatePropagation();e.preventDefault()
  if(e.repeat)return
  wakeAudio()
  if(dirs[code]){
   keys.add(code);keyboard()
   if(document.activeElement!==canvas)canvas.focus({preventScroll:true})
  }else if(code==='Space'||code.startsWith('Shift'))input.fire=true
  else if(code==='KeyQ')input.drop=true
  else if(code==='KeyB'){open('shop');pointChoice()}
  else open('pause')
 },{capture:true})
 listen(window,'keyup',ev=>{if(keys.delete(ev.code))keyboard()},{capture:true})
 function vector(x,y,origin,knob,radius){
  const dx=x-origin.x,dy=y-origin.y,mag=Math.hypot(dx,dy)
  const k=Math.min(1,radius/Math.max(mag,.01))
  input.dx=mag<5?0:dx/Math.max(mag,radius*.63)
  input.dy=mag<5?0:dy/Math.max(mag,radius*.63)
  knob.style.transform='translate('+Math.round(dx*k)+'px,'+Math.round(dy*k)+'px)'
 }
 listen(stick,'pointerdown',e=>{
  if(hold()||joystick)return
  e.preventDefault();wakeAudio();stick.setPointerCapture(e.pointerId)
  const rect=stick.getBoundingClientRect()
  joystick={id:e.pointerId,x:rect.x+rect.width/2,y:rect.y+rect.height/2,r:rect.width*.27}
  input.path=[];vector(e.clientX,e.clientY,joystick,stick.querySelector('i'),joystick.r)
 })
 listen(stick,'pointermove',e=>{if(e.pointerId===joystick?.id)vector(e.clientX,e.clientY,joystick,stick.querySelector('i'),joystick.r)})
 function releaseStick(e){
  if(e.pointerId!==joystick?.id)return
  joystick=null;stick.querySelector('i').style.transform='';keyboard()
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(stick,event,releaseStick)
 listen($('.kg-special'),'pointerdown',e=>{
  if(hold())return
  e.preventDefault();input.fire=true;wakeAudio()
 })
 listen(stage,'pointerdown',e=>{
  if(hold()||pointer||e.button!==0)return
  e.preventDefault();wakeAudio()
  stage.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};input.path=[]
 })
 listen(stage,'pointermove',e=>{
  if(e.pointerId!==pointer?.id)return
  const rect=stage.getBoundingClientRect()
  if(!pointer.drag&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>10){
   pointer.drag=true;float.hidden=false
   float.style.left=(pointer.x-rect.x)+'px';float.style.top=(pointer.y-rect.y)+'px'
  }
  if(pointer.drag)vector(e.clientX,e.clientY,pointer,float.querySelector('i'),24)
 })
 function release(e){
  if(e.pointerId!==pointer?.id)return
  if(e.type==='pointerup'&&!pointer.drag){
   const box=canvas.getBoundingClientRect()
   const p=G.target(g,(e.clientX-box.x)/box.width*G.W,(e.clientY-box.y)/box.height*G.height(g))
   input.path=G.path(g,g.hero.p,p)
  }
  float.hidden=true;pointer=null;keyboard()
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(stage,event,release)
 listen(window,'blur',()=>{blurred=true;resetInput();save(true)})
 listen(window,'focus',()=>{blurred=false;last=0})
 listen(document,'visibilitychange',()=>{if(document.hidden){resetInput();save(true)}else {blurred=false;last=0}})
 listen(window,'pagehide',()=>save(true))
 listen(host,'contextmenu',e=>{if(stage.contains(e.target)||stick.contains(e.target))e.preventDefault()})
 function destroy(){
  if(destroyed)return
  save(true);destroyed=true;controller.abort();cancelAnimationFrame(frame);clearTimeout(toastTimer)
  if(dialog.open)dialog.close()
  if(audio)audio.close().catch(()=>{})
  host.replaceChildren();host.classList.remove('kg-app')
 }
 redraw();save(true);frame=requestAnimationFrame(animate)
 return {destroy,pause:()=>open('pause')}
}

const restoreKitchen=KitchenWorld.restore
export {mountKitchen, restoreKitchen}
