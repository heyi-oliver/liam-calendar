import {Ink} from './artwork.js?v=86fb1f82e4ce'
/* A single-shop simulation. Time only advances while the floor is active.
   Screen input, the test player and staff all use the same geometry. */
const NightMarket=(()=>{
 'use strict'
 const W=320, H=238, dtMax=1/30
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const spotTypes=['bin','pan','pass','table','dirt','dock','bike','floor']
 const stations=[[44,74],[276,74],[100,74],[220,74]]
 const panSpot=[160,74],passSpot=[197,85]
 const height=g=>H+(g.lv.floor>=4?52:0)
 const port=g=>[160,height(g)-19]
 const hatch=g=>[276,height(g)-19]
 const seats=[[105,122],[215,122],[105,174],[215,174],[37,122],[37,174],[283,122],[283,174],[105,226],[215,226],[37,226],[283,226]]
 const seat=i=>seats[i]
 const side=i=>seats[i][0]<160?-1:1
 const spot=i=>[seat(i)[0]-side(i)*24,seat(i)[1]+2]
 const dirt=i=>[seat(i)[0]-side(i)*17,seat(i)[1]+21]
 const aims=[
  {name:'海边早市',span:150,target:8,skill:'perfect',n:4,what:'完美颠锅',rate:12.3,ask:31,food:43,desc:'午前第一波客人到了。炒饭时去接第二桌的单。',tint:'morning'},
  {name:'午间高峰',span:180,target:15,skill:'best',n:5,what:'快速连送',rate:10.1,ask:23,food:35,desc:'客人来得更快。第一班船会靠岸，送便当能多赚一笔。',tint:'noon'},
  {name:'阵雨来客',span:180,target:21,skill:'delivery',n:3,what:'外卖整单',rate:8.5,ask:21,food:33,desc:'下雨了，街坊们叫起外卖。去外卖页开窗接单。',tint:'rain'},
  {name:'落日渡口',span:195,target:29,skill:'boat',n:5,what:'送给船客',rate:7.5,ask:19,food:32,desc:'三班船会靠岸。可以让二厨备餐，自己送到门口。',tint:'sunset'},
  {name:'海风夜市',span:210,target:36,skill:'variety',n:5,what:'不同菜品',rate:6.65,ask:16,food:27,desc:'夜市开灯，试试五种菜一起营业。配料台要多跑几趟了。',tint:'dusk'},
  {name:'灯塔烟火夜',span:225,target:41,skill:'perfect',n:9,what:'完美颠锅',rate:5.8,ask:15,food:26,desc:'最后一场。焰火升起时，全城都来吃夜宵。',tint:'night'}
 ]
 const shift=g=>aims[g.round%6], loop=g=>Math.floor(g.round/6)
 const dishes=[
  {name:'打抛饭',short:'打抛',parts:[0],color:'#13795b',price:19,sec:4.8,cost:[0,88,220],unlock:0},
  {name:'蛋炒饭',short:'蛋炒',parts:[1],color:'#ab521b',price:17,sec:4.2,cost:[0,78,198],unlock:0},
  {name:'鲜虾炒饭',short:'虾饭',parts:[2],color:'#b74249',price:28,sec:5.3,cost:[145,160,320],unlock:8},
  {name:'菠萝饭',short:'菠萝',parts:[3],color:'#907005',price:31,sec:5.8,cost:[195,178,345],unlock:20},
  {name:'海岛双拼',short:'双拼',parts:[2,3],color:'#8448a2',price:46,sec:6.6,cost:[330,235,415],unlock:42}
 ]
 const products={
  cleaner:{name:'清洁员',cost:[84,128,275],jobs:[0,7,18],icon:'broom',detail:['自动擦桌和打扫地面','擦桌时顺手扫净地面，腾桌更快','选择茶水师或快手，随时切换'],skills:[['茶水师','给刚入座的客人送茶，点单多等 7 秒'],['快手','走路和清洁速度再提高 65%']]},
  waiter:{name:'跑堂',cost:[135,189,360],jobs:[0,10,30],icon:'bell',detail:['负责接单和结账，优先照顾快等不及的客人','学会上菜，从出餐台把饭送到桌边','选择掌柜或飞毛腿，随时切换'],skills:[['掌柜','每笔堂食多收 4 枚'],['飞毛腿','走动、接单、上菜速度再提高 55%']]},
  chef:{name:'二厨',cost:[285,248,438],jobs:[0,6,17],icon:'hat',detail:['用小灶做打抛和蛋炒，放在出餐台','学会菜单上所有菜，做饭更快','选择猛火或精烹，随时切换'],skills:[['猛火','二厨出餐再快 28%'],['精烹','二厨每道菜增值 7 枚']]},
  courier:{name:'配送员',cost:[238,190,330],jobs:[0,4,12],icon:'bike',detail:['帮你从出餐台取外卖，送到右下窗口','装箱和往返速度提高 45%','选择保温或快递，随时切换'],skills:[['保温箱','新接的外卖多 12 秒送达时间'],['优送','每份外卖多赚 8 枚']]},
  floor:{name:'扩建店面',cost:[115,240,395,595,810],icon:'shop',detail:['增加第二排，两桌变四桌','打开西边的露台，增至六桌','开放东边露台，增至八桌','向海边加盖一排，增至十桌','铺满海景露台，最多十二桌']},
  wok:{name:'炒锅',cost:[97,255,456],icon:'pan',detail:['炒菜耗时缩短 18%','炒菜耗时累计缩短 31%','炒菜耗时累计缩短 42%']},
  shoes:{name:'轻便鞋',cost:[72,186,334],icon:'shoe',detail:['走路快 16%，冲刺冷却缩短','走路快 30%，冲刺冷却缩短','走路快 46%，冲刺每秒一次']},
  machine:{name:'小菜机',cost:[180,360,620],icon:'side',detail:['每份饭多赚 3 枚','每份饭多赚 7 枚','每份饭多赚 12 枚']},
  shade:{name:'遮阳篷',cost:[145,315],icon:'awning',detail:['新客人点单和等菜各多等 4 秒','新客人点单和等菜各多等 8 秒']},
  delivery:{name:'外卖窗口',cost:[160,310,480],icon:'box',detail:['开窗接单，把成菜送到右下角打包','解锁两份餐的大单，每单多 14 枚','加上派对订单，三份餐多 35 枚']}
 }
 const jobs=['cleaner','waiter','chef','courier']
 const tasks={ask:'接单',wait:'上菜',pay:'收钱',dirty:'擦桌',sweep:'扫地',eat:'用餐',walk:'入座',exit:'离席',gone:'离开',empty:'空桌',cook:'炒菜',pass:'取餐',bike:'装箱',dock:'送船餐',go:'回位'}
 const boosts=[
  {id:'prep',name:'提前备菜',icon:'pan',note:'这班你的炒锅再快 15%'},
  {id:'tea',name:'迎客冰茶',icon:'tea',note:'这班客人点单和等菜各多等 6 秒'},
  {id:'ad',name:'街边招牌',icon:'shop',note:'这班客流多 20%，每份多赚 4 枚'}
 ]
 const areas=['内场','加座','西露台','双露台','海景区','整座小馆']
 const random=g=>{g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/4294967296}
 const item=(dish,raw=false,quality=0,by='hero')=>({dish,raw,quality,by})
 const point=(role,pos)=>({role,p:[...pos],walking:false,f:2,hand:null,job:null,block:'',wait:0,done:0,skill:0})
 const home=(g,role)=>({cleaner:[76,92],waiter:[248,91],chef:[203,69],courier:[235,height(g)-25]})[role]
 const blank=i=>({i,s:'empty',t:0,n:0,dish:0,tip:0,quality:0,limit:0,tea:false,served:false,kind:0,special:false,won:false})
 const stats=()=>({sold:0,room:0,manual:0,missed:0,late:0,declined:0,boat:0,delivery:0,boxes:0,best:0,perfect:0,cleaned:0,closing:0,featured:0,sales:0,bonus:0,spent:0,types:0})
 const store=()=>({
  version:9,seed:173,round:0,t:0,played:0,status:'ready',serial:2,next:7.5,queue:[],bestQueue:0,
  hero:point('hero',[160,135]),crew:[],tables:[{...blank(0),s:'wait',n:1,limit:49},{...blank(1),s:'walk',n:2,t:-1,dish:1}],
  coins:35,earned:0,spent:0,orders:0,oldStars:0,ratings:[0,0,0,0,0,0],reports:[],
  chain:0,record:0,reputation:84,lost:0,served:[0,0,0,0,0],menu:[1,1,0,0,0],active:[true,true,false,false,false],special:-1,fans:[0,0,0,0,0],
  lv:Object.fromEntries(Object.keys(products).map(k=>[k,0])),
  cool:0,dash:0,work:null,pan:null,pass:[],reserve:'room',shift:stats(),boost:'',last:[],
  ferry:{trip:0,left:0,delivered:0,items:[],best:0,total:0},delivery:{job:null,delay:0,count:0,failed:0,done:0},
  flags:{rush:0,delay:0,group:0},recent:[],stageBonus:0
 })
 const stageTarget=g=>shift(g).target+Math.min(12,loop(g)*2)
 const needSelf=g=>Math.ceil(stageTarget(g)*.36)
 const prices=g=>dishes.map((d,i)=>d.price+[0,3,7,12][g.lv.machine]+[0,0,4,10][g.menu[i]]+(g.boost==='ad'?4:0))
 const cookTime=(g,i)=>dishes[i].sec*[1,.82,.69,.58][g.lv.wok]*(g.boost==='prep'?.85:1)*(g.menu[i]>=3?.9:1)
 const profit=(g,i)=>prices(g)[i]
 const capacity=g=>2+g.lv.floor*2
 const crewOf=(g,id)=>g.crew.find(c=>c.role===id)
 const skilled=(g,id,choice)=>g.lv[id]===3&&crewOf(g,id)?.skill===choice
 const goodHeat=g=>g.pan&&!g.pan.tried&&g.pan.t/g.pan.length>=.53&&g.pan.t/g.pan.length<=.82
 const ready=g=>g.pan&&g.pan.t>=g.pan.length
 const held=g=>g.hero.hand
 const isClose=(p,q,r=14)=>distance(p,q)<=r
 const canToss=g=>g.pan&&!ready(g)&&!g.pan.tried&&isClose(g.hero.p,panSpot,18)
 const iconCount=n=>n.toString(2).replace(/0/g,'').length
 function marks(g){
  const s=g.shift,ph=shift(g)
  const from=ph.skill==='variety'?iconCount(s.types):s[ph.skill]
  const ok=s.sold>=stageTarget(g)&&s.manual>=needSelf(g)
  const goals=[
   {name:'完成营业',now:s.sold,need:stageTarget(g),ok:ok,help:'亲自做或送 '+s.manual+' / '+needSelf(g)+' 份'},
   {name:ph.what,now:from,need:ph.n,ok:from>=ph.n,help:'本班挑战'},
   {name:'照顾好客人',now:s.missed+s.declined,need:2+Math.floor(g.round%6/2),ok:(s.missed+s.declined)<=2+Math.floor(g.round%6/2),help:'流失人数上限'}
  ]
  return {ok,goals,stars:ok?(1+Number(goals[1].ok)+Number(goals[2].ok)):0}
 }
 function product(g,id){
  const role=crewOf(g,id)
  if(/^menu[0-4]$/.test(id)){
   const d=Number(id.slice(-1)),p=dishes[d],lv=g.menu[d],price=p.cost[lv]
   let lock=''
   if(lv===0&&g.orders<p.unlock)lock='售出 '+g.orders+' / '+p.unlock+' 份'
   else if(lv===0&&d===4&&(!g.menu[2]||!g.menu[3]))lock='先学虾饭和菠萝饭'
   else if(lv===1&&g.served[d]<4)lock='已售 '+g.served[d]+' / 4 份'
   else if(lv===2&&g.served[d]<11)lock='已售 '+g.served[d]+' / 11 份'
   return {id,lv,price,name:p.name,lock,info:['学会后可上架','每份加 4 枚','每份再加 6 枚，炒得快 10%','已是招牌菜'][lv],ok:price!=null&&!lock&&g.coins>=price}
  }
  if(!Object.hasOwn(products,id))return null
  const p=products[id],lv=g.lv[id],price=p.cost[lv]
  let lock=''
  if(id==='delivery'&&g.round<2)lock='第 3 班 · 阵雨来客开放'
  else if(id==='courier'&&!g.lv.delivery)lock='先开外卖窗口'
  else if(p.jobs&&role&&price!=null&&role.done<p.jobs[lv])lock='已做 '+role.done+' / '+p.jobs[lv]+' 件'
  return {id,lv,price,lock,name:p.name,info:p.detail[lv]||'已满级',ok:price!=null&&!lock&&g.coins>=price}
 }
 function buy(g,id){
  const p=product(g,id)
  if(!p?.ok||g.status==='report')return false
  g.spent+=p.price;g.shift.spent+=p.price;g.coins-=p.price
  if(id.startsWith('menu')){
   const n=Number(id.slice(-1));g.menu[n]++;g.active[n]=true
  }else{
   g.lv[id]++
   if(p.lv===0&&jobs.includes(id))g.crew.push(point(id,home(g,id)))
   if(id==='floor'){
    while(g.tables.length<capacity(g))g.tables.push(blank(g.tables.length))
    for(const member of [g.hero,...g.crew]){member.p=outside(g,member.p);member.job=null}
    g.work=null
    g.next=Math.min(1,g.next)
   }
   if(id==='delivery'&&!p.lv)offer(g)
  }
  return true
 }
 function toggleDish(g,d){
  if(!Number.isInteger(d)||!g.menu[d]||g.status==='report')return false
  if(g.active[d]&&g.active.filter(Boolean).length<=1)return false
  g.active[d]=!g.active[d];if(!g.active[d]&&g.special===d)g.special=-1
  return true
 }
 const flag=(g,d)=>g.menu[d]===3&&g.fans[d]>=3
 const flagCount=g=>g.fans.reduce((n,v,d)=>n+Number(flag(g,d)),0)
 function feature(g,d){
  if(!Number.isInteger(d)||!g.active[d]||g.menu[d]<2||g.status==='report')return false
  g.special=g.special===d?-1:d
  return true
 }
 function changeSkill(g,role,v){
  if(g.status==='report'||g.lv[role]!==3||!jobs.includes(role)||![0,1].includes(v))return false
  crewOf(g,role).skill=v
  return true
 }

 // Furniture stays put during each expansion tier. Reuse the visibility
 // graph for every member of the team and for the pointer's path preview.
 const topology=[]
 const inside=(p,r)=>p[0]>r[0]&&p[0]<r[2]&&p[1]>r[1]&&p[1]<r[3]
 function visible(a,b,rects){
  for(const r of rects){
   let lo=0,hi=1
   for(let i=0;i<2;i++){
    const d=b[i]-a[i]
    if(Math.abs(d)<1e-7){if(a[i]<=r[i]||a[i]>=r[i+2]){hi=-1;break}}
    else{
     const k=(r[i]-a[i])/d,l=(r[i+2]-a[i])/d
     lo=Math.max(lo,Math.min(k,l));hi=Math.min(hi,Math.max(k,l))
    }
   }
   if(hi-lo>1e-6)return false
  }
  return true
 }
 function graph(g){
  const level=g.lv.floor
  if(topology[level])return topology[level]
  const rects=[]
  for(let i=0;i<capacity(g);i++){
   const [x,y]=seat(i)
   rects.push([x-(side(i)<0?33:19),y-11,x+(side(i)<0?19:33),y+11])
  }
  if(level<2)rects.push([4,100,57,188])
  if(level<3)rects.push([263,100,316,188])
  const pts=[]
  for(const [x,y,u,v] of rects)for(const p of [[x,y],[x,v],[u,v],[u,y]])if(p[0]>=10&&p[0]<=310)pts.push(p)
  const matrix=pts.map((a,i)=>pts.map((b,j)=>i!==j&&visible(a,b,rects)?distance(a,b):Infinity))
  return topology[level]={rects,pts,matrix}
 }
 const free=(g,p)=>p[0]>=10&&p[0]<=310&&p[1]>=69&&p[1]<=height(g)-16&&!graph(g).rects.some(r=>inside(p,r))
 function outside(g,p){
  const [x,y]=[clamp(p[0],10,310),clamp(p[1],69,height(g)-16)]
  for(const [l,t,r,b] of graph(g).rects)if(x>l&&x<r&&y>t&&y<b){
   return [[l,y],[r,y],[x,t],[x,b]].filter(v=>free(g,v)).sort((a,b)=>distance(p,a)-distance(p,b))[0]||[160,95]
  }
  return [x,y]
 }
 function path(g,from,to){
  const {rects,pts,matrix}=graph(g),finish=outside(g,to)
  if(visible(from,finish,rects))return [finish]
  const cost=pts.map(v=>visible(from,v,rects)?distance(from,v):Infinity)
  const prev=pts.map(()=>-1),used=new Set()
  let best=Infinity,end=-1
  while(true){
   let node=-1,low=best
   for(let j=0;j<pts.length;j++)if(!used.has(j)&&cost[j]<low){low=cost[j];node=j}
   if(node===-1)break
   used.add(node)
   const total=low+distance(pts[node],finish)
   if(total<best&&visible(pts[node],finish,rects)){best=total;end=node}
   for(let j=0;j<pts.length;j++){
    const score=low+matrix[node][j]
    if(score<cost[j]){cost[j]=score;prev[j]=node}
   }
  }
  if(end===-1)return []
  const route=[finish]
  for(let j=end;j>=0;j=prev[j])route.unshift([...pts[j]])
  return route
 }
 function face(a,dx,dy){
  if(Math.abs(dx)>.1||Math.abs(dy)>.1)a.f=Math.abs(dx)>Math.abs(dy)*.7?Math.sign(dx):dy>0?2:0
 }
 function follow(a,steps,left){
  const start=[...a.p]
  while(steps.length&&left>0){
   const b=steps[0],dist=distance(a.p,b)
   if(dist<=left){a.p=[...b];steps.shift();left-=dist}
   else{a.p[0]+=(b[0]-a.p[0])*left/dist;a.p[1]+=(b[1]-a.p[1])*left/dist;break}
  }
  a.walking=distance(a.p,start)>.001
  if(a.walking)face(a,a.p[0]-start[0],a.p[1]-start[1])
 }
 const controls=()=>({dx:0,dy:0,path:[],after:null,target:null,action:false,drop:false})
 function stop(i){
  i.dx=0;i.dy=0;i.path=[];i.after=null;i.target=null;i.action=false;i.drop=false
 }
 function identify(g,x,y){
  if(g.pass.length&&y>56&&y<86&&Math.abs(x-passSpot[0])<18)
   return {type:'pass',p:passSpot,title:'出餐台'}
  if(y<=63){
   const choices=[{type:'pan',p:panSpot,title:canToss(g)?'颠锅':ready(g)?'端饭':'炒锅'}]
   stations.forEach((p,id)=>{if(g.menu[id])choices.push({type:'bin',p,id,title:dishes[id].name+'配料'})})
   const to=choices.sort((a,b)=>Math.abs(x-a.p[0])-Math.abs(x-b.p[0]))[0]
   if(Math.abs(x-to.p[0])<=29)return to
  }
  if(y>63&&y<86&&Math.abs(x-passSpot[0])<17)
   return {type:'pass',p:passSpot,title:'出餐台'}
  if(y>=height(g)-39){
   if(Math.abs(x-160)<=35&&g.ferry.left>0)return {type:'dock',p:port(g),title:'船餐'}
   if(Math.abs(x-276)<34&&g.lv.delivery>0)return {type:'bike',p:hatch(g),title:'外卖窗口'}
  }
  for(const b of g.tables){
   if(b.s==='sweep'&&distance([x,y],dirt(b.i))<=16)return {type:'dirt',p:dirt(b.i),id:b.i,title:'扫地'}
   const v=seat(b.i)
   if(Math.abs(v[0]-x)<=29&&y>=v[1]-38&&y<=v[1]+11)
    return {type:'table',id:b.i,p:spot(b.i),title:(b.i+1)+' 桌 · '+(b.s==='wait'?dishes[b.dish].name:tasks[b.s])}
  }
  return {type:'floor',p:outside(g,[x,y]),title:''}
 }
 function navigate(g,i,dest,next=null){
  if(!dest||!spotTypes.includes(dest.type)||g.status==='report')return false
  i.dx=0;i.dy=0;i.target=dest;i.path=path(g,g.hero.p,dest.p)
  i.after=next?{dest:next,left:0}:null
  g.work=null
  if(dest.type==='pass'||dest.type==='bin')g.hero.block=''
  return i.path.length>0
 }
 function steer(g,input,dt){
  const a=g.hero,step=[93,108,121,136][g.lv.shoes]*(g.dash>0?2.36:1)*dt
  if(input.dx||input.dy){
   input.path=[];input.after=null;input.target=null
   const n=Math.max(1,Math.hypot(input.dx,input.dy)),x=a.p[0],y=a.p[1]
   const u=x+step*input.dx/n,v=y+step*input.dy/n
   if(free(g,[u,y]))a.p[0]=u
   if(free(g,[a.p[0],v]))a.p[1]=v
   a.walking=distance([x,y],a.p)>.001;face(a,input.dx,input.dy)
  }else follow(a,input.path,step)
  if(a.block){
   const at=a.block==='pass'?passSpot:stations[+a.block.slice(3)]
   if(!at||!isClose(a.p,at,17))a.block=''
  }
 }
 function note(list,msg,p,kind='ok'){list.push({msg,p:[...p],kind})}
 const log=(g,kind,count)=>{g.recent.unshift({kind,count,clock:Math.round(g.t)});g.recent.length=Math.min(8,g.recent.length)}
 const bump=(g,v)=>{g.reputation=clamp(g.reputation+v,0,100)}
 function credit(g,amount){
  g.coins+=amount;g.earned+=amount;g.shift.sales+=amount
 }
 function sale(g,meal,tip,kind,who,e,pos){
  const d=meal.dish,total=profit(g,d)+meal.quality+tip
  credit(g,total);g.shift.sold++;g.orders++;g.served[d]++;g.shift.types|=1<<d
  if(meal.by==='hero'||who==='hero')g.shift.manual++
  if(kind==='room')g.shift.room++
  g.last.unshift({kind,d,total,tip:tip+meal.quality});g.last.length=Math.min(8,g.last.length)
  note(e,'+'+total,pos,'money')
  return total
 }
 function setState(b,s,limit=0){
  b.s=s;b.t=0;b.limit=limit
 }
 const patience=b=>b.limit>0?Math.max(0,b.limit-b.t):Infinity
 const urgent=b=>patience(b)<=8
 const busy=g=>{
  const f=g.t/shift(g).span
  return f>=.26&&f<.45||f>=.68&&f<.88
 }
 const guestBonus=g=>g.lv.shade*4+(g.boost==='tea'?6:0)
 function budget(g,b,state){
  const basic=state==='ask'?shift(g).ask:state==='wait'?shift(g).food:19
  return Math.max(10,basic+guestBonus(g)+(state==='ask'&&skilled(g,'cleaner',0)?7:0)+(b.kind===2?6:b.kind===1?-4:0)-Math.min(6,2*loop(g)))
 }
 function dishFor(g,room=false){
  const available=g.active.map((v,i)=>v?i:-1).filter(d=>d!==-1)
  if(available.length<2)return available[0]??0
  // The chalkboard adds one ticket to the dining room's dish draw only.
  if(room&&g.special!==-1&&g.active[g.special])available.push(g.special)
  const n=random(g)
  return available[Math.min(available.length-1,Math.floor(n*available.length))]
 }
 function admit(g,table,person){
  Object.assign(table,blank(table.i),{n:person.n,kind:person.kind,dish:person.dish,special:person.special===true})
  setState(table,'walk')
 }
 function arrive(g){
  const n=++g.serial,dish=dishFor(g,true),person={n,kind:n%5===0?1:n%4===0?2:0,dish,special:dish===g.special,left:Math.max(11,21-Math.floor(g.round%6)+g.lv.shade*2)}
  const table=g.tables.find(b=>b.s==='empty')
  if(table)admit(g,table,person)
  else if(g.queue.length<3)g.queue.push(person)
  else return
  g.bestQueue=Math.max(g.bestQueue,g.queue.length)
 }
 function visitors(g,dt,e){
  const burst=busy(g),active=g.flags.rush>0
  if(active!==burst){
   g.flags.rush=burst?1:0
   if(burst){
    const crowd=[0,1,2,3,4,6][g.round%6]
    g.flags.group=crowd;g.flags.delay=1
    g.next=Math.min(.1,g.next)
    note(e,'来了一波客人',port(g),'rush')
   }
  }
  // A ferry unloads a queue in a few seconds. Extra tables absorb a real
  // burst rather than just raising a theoretical capacity limit.
  if(g.flags.group>0){
   g.flags.delay-=dt
   if(g.flags.delay<=0){arrive(g);g.flags.group--;g.flags.delay=1.1}
  }
  g.next-=dt
  if(g.next<=0){
   const more=g.boost==='ad'?1.2:1
   const season=1+Math.min(.25,loop(g)*.05)
   const interval=shift(g).rate*(burst?.57:1.12)*(1.05-random(g)*.2)/more/season
   g.next=interval
   if(g.queue.length<3&&g.t<shift(g).span-7)arrive(g)
  }
  for(const b of g.tables){
   b.t+=dt
   if(b.s==='empty'){if(g.queue.length)admit(g,b,g.queue.shift());continue}
   if(b.s==='walk'&&b.t>=2.15){setState(b,'ask',budget(g,b,'ask'));note(e,'',seat(b.i),'arrive')}
   else if(b.s==='eat'&&b.t>=6.4+(b.kind===2?2:0))setState(b,'pay',budget(g,b,'pay'))
   else if(b.s==='exit'&&b.t>=1.35)setState(b,'dirty')
   else if(b.s==='gone'&&b.t>=1.35){Object.assign(b,blank(b.i))}
   else if(patience(b)<=0&&['ask','wait','pay'].includes(b.s)){
    const paid=b.s==='pay'
    if(paid){
     const cash=Math.floor(profit(g,b.dish)*.5)
     credit(g,cash);g.shift.late++;setState(b,'exit')
     log(g,'late',cash)
    }else{setState(b,'gone');log(g,'left',b.i+1)}
    g.chain=0;g.shift.missed++;g.lost++;bump(g,-6)
    note(e,paid?'没收齐，只留半价':'等不及了',seat(b.i),'bad')
   }
  }
  for(let j=g.queue.length-1;j>=0;j--){
   const q=g.queue[j];q.left-=dt
   if(q.left<=0){
    g.queue.splice(j,1);g.shift.declined++;g.lost++;bump(g,-2)
    note(e,'排队客人离开',port(g),'bad');log(g,'queue',1)
   }
  }
 }

 // Orders at the seafront and at the takeaway counter use separate clocks.
 const boatDish=g=>g.ferry.left>0?g.ferry.items[g.ferry.delivered]:-1
 const deliveryDish=g=>g.delivery.job?.status==='active'?g.delivery.job.items[g.delivery.job.packed]:-1
 const locations=['灯塔岗亭','蓝顶旅舍','堤岸车站','花店街','海景公寓']
 function offer(g){
  if(!g.lv.delivery||g.delivery.job)return
  const d=g.delivery,serial=++d.count
  const n=g.lv.delivery===1?1:g.lv.delivery===2?(serial%3===0?1:2):[3,2,1][serial%3]
  const list=Array.from({length:n},()=>dishFor(g))
  const budget=19+11*(n-1)+(list.includes(4)?6:0)+(skilled(g,'courier',0)?12:0)
  d.job={status:'offer',order:serial,items:list,place:(serial+1)%5,packed:0,period:budget,left:0,extra:[8,14,35][n-1]}
 }
 function accept(g){
  const a=g.delivery.job
  if(!a||a.status!=='offer'||g.status==='report')return false
  a.status='active';a.left=a.period
  return true
 }
 function decline(g){
  if(g.status==='report'||g.delivery.job?.status!=='offer')return false
  g.delivery.job=null;g.delivery.delay=6;return true
 }
 function settleRoute(g,a,kind,e){
  const boat=kind==='dock',d=g.delivery,f=g.ferry,job=d.job
  const h=a.hand
  if(!h||h.raw||h.dish!==(boat?boatDish(g):deliveryDish(g)))return false
  const done=boat?++f.delivered===3:++job.packed===job.items.length
  const bonus=boat?10+(done?18:0):6+(skilled(g,'courier',1)?8:0)+(done?job.extra:0)
  sale(g,h,bonus,kind,a.role,e,boat?port(g):hatch(g))
  a.hand=null;bump(g,1)
  if(boat){
   g.shift.boat++;f.total++;f.best=Math.max(f.best,f.delivered)
   if(done){f.left=0;note(e,'赶上船了！',port(g),'perfect')}
  }else{
   g.shift.boxes++
   if(done){
    d.delay=6;d.job=null;d.done++;g.shift.delivery++;bump(g,2)
    note(e,'准时送达',hatch(g),'perfect')
   }
  }
  return true
 }
 function routes(g,dt,e){
  const f=g.ferry,d=g.delivery
  if(g.round>=1){
   const at=g.round%6===3?[18,83,146]:[32,shift(g).span-64]
   if(!f.left&&at[f.trip]!=null&&g.t>=at[f.trip]){
    f.trip++;f.left=45;f.delivered=0;f.items=[dishFor(g),dishFor(g),dishFor(g)]
    note(e,'客船靠岸',port(g),'ship')
   }
   if(f.left>0){
    f.left=Math.max(0,f.left-dt)
    if(!f.left)note(e,f.delivered?'送出 '+f.delivered+' 份':'客船离港',port(g))
   }
  }
  if(g.lv.delivery){
   d.delay=Math.max(0,d.delay-dt)
   if(d.job?.status==='active'){
    d.job.left=Math.max(0,d.job.left-dt)
    if(d.job.left===0){
     d.failed++;d.delay=8;d.job=null;bump(g,-3)
     note(e,'外卖超时',hatch(g),'bad');log(g,'expired',1)
    }
   }else if(!d.job&&d.delay===0&&shift(g).span-g.t>12){offer(g);note(e,'新的外卖单',hatch(g),'order')}
  }
 }
 function needs(g,d){return g.tables.some(b=>b.s==='wait'&&b.dish===d)}
 function waiting(g,d){return g.tables.filter(b=>b.s==='wait'&&(d==null||b.dish===d)).sort((a,b)=>patience(a)-patience(b))}
 function priority(g){
  const alt=deliveryDish(g),sea=boatDish(g)
  if(g.reserve==='bike'&&alt>=0)return alt
  if(g.reserve==='dock'&&sea>=0)return sea
  return -1
 }
 function keep(g,h){
  if(!h||h.raw)return false
  if(g.pass.length>=3){
   let swap=g.pass.findIndex(d=>!needs(g,d.dish)&&d.dish!==deliveryDish(g)&&d.dish!==boatDish(g))
   if(swap<0)return false
   g.pass.splice(swap,1)
  }
  g.pass.push({...h,age:0});return true
 }
 function freshest(g){
  const preferred=priority(g)
  return g.pass.findIndex(h=>h.dish===preferred)
 }
 function plateFor(g,dest){
  if(!g.pass.length)return -1
  const table=dest?.type==='table'?g.tables[dest.id]:null
  const dish=table?.s==='wait'?table.dish:dest?.type==='bike'?deliveryDish(g):dest?.type==='dock'?boatDish(g):-1
  if(dish>=0)return g.pass.findIndex(h=>h.dish===dish)
  return Math.max(0,freshest(g))
 }
 function atTable(g,b,a,e){
  if(b.s==='ask'){
   setState(b,'wait',budget(g,b,'wait'))
   note(e,dishes[b.dish].name,seat(b.i),'order')
  }else if(b.s==='wait'){
   if(!a.hand||a.hand.raw||a.hand.dish!==b.dish)return false
   const fast=b.t<=Math.min(19,b.limit*.57)
   g.chain=fast?g.chain+1:0
   g.record=Math.max(g.chain,g.record);g.shift.best=Math.max(g.chain,g.shift.best)
   const triple=g.chain>0&&g.chain%3===0
   b.tip=(fast?5:b.t<b.limit*.8?2:0)+(triple?6:0)+(b.kind===1?4:0)+(g.reputation>=92?2:0)
   b.quality=a.hand.quality
   b.served=a.role==='hero'||a.hand.by==='hero'
   b.won=b.special&&b.served&&b.t<=15
   if(b.won)b.tip+=8
   note(e,b.won?'招牌 +8':triple?'连送 ×'+g.chain+' +6':b.tip?'小费 +'+b.tip:'上菜',seat(b.i),b.won||triple?'perfect':'ok')
   a.hand=null;setState(b,'eat')
  }else if(b.s==='pay'){
   sale(g,item(b.dish,false,b.quality,b.served?'hero':'chef'),b.tip+(skilled(g,'waiter',0)?4:0),'room',b.served?'hero':'staff',e,seat(b.i))
   if(b.won){
    g.fans[b.dish]++;g.shift.featured++
    if(g.fans[b.dish]===3&&flag(g,b.dish))note(e,dishes[b.dish].short+'旗挂好啦',[160,90],'perfect')
   }
   bump(g,b.tip>=5?2:1);setState(b,'exit')
  }else if(b.s==='dirty'||b.s==='sweep'){
   if(b.s==='dirty'&&b.n%3!==2&&!(a.role==='cleaner'&&g.lv.cleaner>=2)){
    setState(b,'sweep');note(e,'擦完了',seat(b.i))
   }else{
    g.shift.cleaned++;note(e,'腾出一桌',seat(b.i),'clean')
    Object.assign(b,blank(b.i))
   }
  }else return false
  return true
 }
 function combine(g,h,d){
  return g.menu[4]&&h?.raw&&h.dish!==d&&h.dish>=2&&h.dish<=3&&d>=2?4:d
 }
 function focus(g,i){
  const a=g.hero,p=a.p,h=a.hand,raw=h?.raw
  if(h&&!raw){
   if(h.dish===boatDish(g)&&isClose(p,port(g),17))return {id:'dock',label:'交便当',sec:.29}
   if(h.dish===deliveryDish(g)&&isClose(p,hatch(g),18))return {id:'bike',label:'装箱',sec:.45}
  }
  if(isClose(p,panSpot,18)){
   if(h&&raw&&!g.pan)return {id:'fire',label:'下锅',sec:.21}
   if(!h&&ready(g))return {id:'plate',label:'端饭',sec:.2}
  }
  if(!h&&g.pass.length&&a.block!=='pass'&&isClose(p,passSpot,14))return {id:'pass',label:'取餐',sec:.25,want:i.after?.dest}
  if(!h||raw){
   for(let d=0;d<4;d++){
    if(g.menu[d]&&(!h||h.dish!==d)&&a.block!=='bin'+d&&a.wait<=0&&isClose(p,stations[d],14))
     return {id:'bin'+d,d,label:'取配料',sec:.22}
   }
  }
  const options=[]
  for(const b of g.tables){
   if(!['ask','pay','wait','dirty','sweep'].includes(b.s))continue
   const gap=b.s==='sweep'?distance(p,dirt(b.i)):Math.hypot(Math.max(0,Math.abs(p[0]-seat(b.i)[0])-16),Math.max(0,Math.abs(p[1]-seat(b.i)[1])-9))
   if(gap>14)continue
   if(b.s==='wait'&&(!h||h.raw||h.dish!==b.dish)){
    if(!h&&!b.tea&&b.t>=4&&i.target?.type==='table'&&i.target.id===b.i&&b.t>1.5)
     options.push({id:'tea'+b.i,name:'tea',index:b.i,label:'倒茶',sec:.56,gap})
    continue
   }
   if(h&&['dirty','sweep'].includes(b.s))continue
   options.push({id:b.s+b.i,index:b.i,name:b.s,label:tasks[b.s],sec:({ask:.33,wait:.24,pay:.36,dirty:1.12,sweep:.92})[b.s],gap})
  }
  return options.sort((a,b)=>a.gap-b.gap)[0]||null
 }
 function workAt(g,task,e){
  const a=g.hero,id=task.id
  if(id==='dock'||id==='bike')return settleRoute(g,a,id,e)
  if(id==='fire'){
   g.pan={dish:a.hand.dish,length:cookTime(g,a.hand.dish),t:0,quality:0,tried:false};a.hand=null
   note(e,'下锅',panSpot,'pan')
  }else if(id==='plate'){
   a.hand=item(g.pan.dish,false,g.pan.quality);g.pan=null
  }else if(id==='pass'){
   const ix=plateFor(g,task.want)
   if(ix<0){a.block='pass';note(e,'这份菜还没好',passSpot,'bad');return false}
   a.hand=g.pass.splice(ix,1)[0]
  }else if(task.d!=null){
   const d=combine(g,a.hand,task.d);a.hand=item(d,true);a.block='bin'+task.d
   note(e,d===4?'合成双拼':dishes[d].short+'料',a.p,'ok')
  }else if(task.name==='tea'){
   const b=g.tables[task.index];b.tea=true;b.limit+=8;note(e,'喝茶 +8 秒',seat(b.i),'tea')
  }else return atTable(g,g.tables[task.index],a,e)
  return true
 }
 function special(g,i,e){
  if(canToss(g)&&!i.path.length&&!i.dx&&!i.dy){
   const ok=goodHeat(g);g.pan.tried=true
   if(ok){g.pan.quality=7;g.pan.t=g.pan.length;g.shift.perfect++;note(e,'锅气 +7',panSpot,'perfect')}
   else note(e,g.pan.t/g.pan.length<.53?'早了一点':'慢了一点',panSpot,'pan')
  }else if(!g.cool&&(i.path.length||i.dx||i.dy)){
   g.cool=[2.5,1.9,1.4,1][g.lv.shoes];g.dash=.16
   note(e,'',g.hero.p,'dash')
  }
 }
 function drop(g,i,e){
  const a=g.hero
  if(!a.hand)return
  if(a.hand.raw){
   const near=stations.findIndex(p=>isClose(a.p,p,15))
   if(near>=0)a.block='bin'+near
   note(e,'配料已放回',a.p)
  }else{
   if(keep(g,a.hand)){a.block='pass';note(e,'存到出餐台',a.p)}
   else{note(e,'出餐台满了',a.p,'bad');return}
  }
  g.work=null;i.after=null;a.hand=null;a.wait=.4
 }

 // Decisions are rechecked at the destination. Customers can leave or be
 // served by somebody else while a staff member is crossing the room.
 function choose(g,a){
  const order=list=>list.sort((x,y)=>patience(x)-patience(y))[0]
  const urgentSpot=()=>order(g.tables.filter(b=>['pay','ask'].includes(b.s)))
  const tableJob=(b,sec)=>({task:b.s,i:b.i,serial:b.n,at:b.s==='sweep'?dirt(b.i):spot(b.i),sec})
  const passPortion=(kind,d)=>({task:'pass',dish:d,at:passSpot,sec:kind==='courier'?.4:.32})
  const special=priority(g),del=deliveryDish(g)
  if(a.role==='cleaner'){
   const table=g.tables.filter(b=>['sweep','dirty'].includes(b.s)).sort((b,c)=>c.t-b.t)[0]
   if(table)return tableJob(table,table.s==='dirty'?1.3:1)
  }else if(a.role==='chef'){
   if(g.pass.length>=3&&g.pass.every(h=>needs(g,h.dish)||h.dish===del||h.dish===boatDish(g)))return
   const requests=waiting(g).map(b=>b.dish)
   if(del>=0)requests.push(del)
   if(special!==-1){if(special===del&&g.reserve==='bike')requests.pop();requests.unshift(special)}
   for(const h of [g.hero.hand,g.pan,...g.pass,...g.crew.map(c=>c.hand)]){
    if(h){const j=requests.indexOf(h.dish);if(j>=0)requests.splice(j,1)}
   }
   const d=requests.find(d=>d<2||g.lv.chef>=2)
   if(d!=null){
    const sec=(dishes[d].sec+2.25)*(1-g.lv.wok*.065)*(skilled(g,'chef',0)?.72:1)
    return {task:'cook',dish:d,at:home(g,'chef'),sec}
   }
  }else if(a.role==='waiter'){
   if(a.hand){
    const b=waiting(g,a.hand.dish)[0]
    if(b)return tableJob(b,.37)
    if(!keep(g,a.hand)&&g.pass.length===3){g.pass.shift();keep(g,a.hand)}
    a.hand=null
   }
   const mark=urgentSpot()
   if(mark&&urgent(mark))return tableJob(mark,.5)
   if(g.lv.waiter>=2){
    const b=waiting(g).find(b=>g.pass.some(h=>h.dish===b.dish)&&!(special===b.dish&&g.pass.filter(h=>h.dish===special).length<2))
    if(b)return passPortion(a.role,b.dish)
   }
   if(mark)return tableJob(mark,.5)
  }else if(a.role==='courier'){
   if(a.hand){
    if(a.hand.dish===del)return {task:'bike',dish:del,at:hatch(g),sec:.67}
    keep(g,a.hand);a.hand=null
   }
   if(del>=0&&g.pass.some(h=>h.dish===del)&&!(g.reserve==='dock'&&boatDish(g)===del))return passPortion(a.role,del)
  }
 }
 function staffStep(g,a,dt,e){
  a.walking=false;a.wait=Math.max(0,a.wait-dt)
  if(!a.job&&a.wait<=0){
   const j=choose(g,a)
   if(j)a.job={...j,path:path(g,a.p,j.at),t:0}
   else{
    a.wait=.22
    if(distance(a.p,home(g,a.role))>3)a.job={task:'go',path:path(g,a.p,home(g,a.role)),sec:.01,t:0}
   }
  }
  const j=a.job
  if(!j)return
  const b=g.tables[j.i]
  if(b&&(b.n!==j.serial||b.s!==j.task)){a.job=null;return}
  const bonus=skilled(g,'cleaner',1)&&a.role==='cleaner'?1.65:skilled(g,'waiter',1)&&a.role==='waiter'?1.55:1
  const rate=a.role==='courier'&&g.lv.courier>=2?1.45:1+(g.lv[a.role]-1)*.14
  const speed=dt*rate*bonus
  if(j.path.length){follow(a,j.path,speed*(a.role==='cleaner'?64:76));return}
  a.f=b?side(j.i):a.role==='chef'?-1:1
  if((j.t+=speed)<j.sec)return
  let credit=false
  if(b)credit=atTable(g,b,a,e)
  if(j.task==='pass'){
   const idx=g.pass.findIndex(h=>h.dish===j.dish)
   const canTake=a.role==='courier'?deliveryDish(g)===j.dish:needs(g,j.dish)&&!(j.dish===priority(g)&&g.pass.filter(h=>h.dish===j.dish).length===1)
   if(idx>=0&&canTake)a.hand=g.pass.splice(idx,1)[0]
  }
  if(j.task==='cook'){
   const needed=needs(g,j.dish)||deliveryDish(g)===j.dish||boatDish(g)===j.dish
   if(needed)credit=keep(g,item(j.dish,false,skilled(g,'chef',1)?7:0,'chef'))
  }
  if(j.task==='bike')credit=settleRoute(g,a,'bike',e)
  if(credit){
   a.done++
   const next=products[a.role].jobs[g.lv[a.role]]
   if(next&&next===a.done)note(e,products[a.role].name+'可升职',a.p,'tea')
  }
  a.job=null
 }
 function finish(g,e){
  // Nobody who has already been served should vanish with an unpaid bill.
  for(const b of g.tables)if(b.s==='eat'||b.s==='pay'){
   setState(b,'pay')
   atTable(g,b,g.hero,e);g.shift.closing++
  }
  if(g.delivery.job?.status==='active'){
   g.delivery.failed++;g.delivery.job=null;bump(g,-3)
   log(g,'expired',1)
  }
  const m=marks(g),s=g.shift
  const bonus=m.ok?20+m.stars*14+Math.min(g.round,5)*6:0
  if(bonus){credit(g,bonus);s.bonus=bonus}
  g.stageBonus=bonus
  g.ratings[g.round%6]=Math.max(g.ratings[g.round%6],m.stars)
  g.reports.unshift({round:g.round,sold:s.sold,stars:m.stars,lost:s.missed+s.declined,sales:s.sales})
  g.reports.length=Math.min(g.reports.length,12)
  g.status='report'
  note(e,'收摊',port(g),'report')
 }
 function beginNext(g,boost,repeat=false){
  const success=marks(g).ok
  if(g.status!=='report'||!boosts.some(c=>c.id===boost)||!success&&!repeat)return false
  if(!repeat){
   g.round++
   if(g.round%6===0){
    g.oldStars+=g.ratings.reduce((a,b)=>a+b,0)
    g.ratings.fill(0)
   }
  }
  g.boost=boost;g.status='ready';g.t=0;g.next=4;g.shift=stats();g.stageBonus=0
  g.flags={rush:0,delay:0,group:0};g.chain=0;g.queue=[];g.pan=null;g.pass=[];g.work=null;g.dash=g.cool=0
  g.ferry={...g.ferry,trip:0,items:[],delivered:0,left:0}
  g.delivery.job=null;g.delivery.delay=0
  if(g.lv.delivery)offer(g)
  g.hero=point('hero',[160,135])
  g.tables=Array.from({length:capacity(g)},(_,i)=>blank(i))
  for(let j=0;j<Math.min(g.tables.length,2+Math.floor((g.round%6)/2));j++){
   const b=g.tables[j],dish=dishFor(g,true);admit(g,b,{n:++g.serial,kind:0,dish,special:dish===g.special})
   b.t=-j*1.4
   if(j===0)setState(b,'wait',budget(g,b,'wait'))
  }
  for(const a of g.crew){a.p=home(g,a.role);a.job=null;a.hand=null;a.wait=0;a.walking=false}
  g.reputation=Math.max(g.reputation,70)
  return true
 }
 function tick(g,i,dt){
  const e=[]
  if(g.status==='report'||!Number.isFinite(dt)||dt<=0)return e
  if(g.status==='ready'){
   if(!(i.dx||i.dy||i.path.length)){i.action=false;i.drop=false;return e}
   g.status='open'
  }
  let remain=Math.min(dt,.25)
  while(remain>1e-7&&g.status==='open'){
   const elapsed=Math.min(remain,dtMax,shift(g).span-g.t)
   tickStep(g,i,elapsed,e);remain-=elapsed
  }
  return e
 }
 function tickStep(g,i,dt,e){
  const a=g.hero
  g.played+=dt;g.t+=dt
  if(i.action){special(g,i,e);i.action=false}
  if(i.drop){drop(g,i,e);i.drop=false}
  g.cool=Math.max(0,g.cool-dt);g.dash=Math.max(0,g.dash-dt)
  a.wait=Math.max(0,a.wait-dt)
  for(const h of g.pass)h.age=(h.age||0)+dt
  g.pass=g.pass.filter(h=>h.age<50||h.age<75&&(needs(g,h.dish)||h.dish===priority(g)))
  steer(g,i,dt)
  if(g.pan&&!ready(g)){
   g.pan.t+=dt
   if(ready(g))note(e,'出锅',panSpot,'pan')
  }
  visitors(g,dt,e);routes(g,dt,e)
  const task=a.walking||i.path.length?null:focus(g,i)
  let worked=false
  if(!task)g.work=null
  else{
   if(task.id!==g.work?.id)g.work={id:task.id,t:0,label:task.label,sec:task.sec}
   g.work.t+=dt
   if(task.index!=null)a.f=side(task.index)
   else a.f=['bike','dock'].includes(task.id)?2:0
   if(g.work.t>=task.sec){worked=workAt(g,task,e);g.work=null;i.target=null}
  }
  if(!i.path.length&&i.after){
   i.after.left+=dt
   if(worked){
    const dst=i.after.dest
    navigate(g,i,dst)
   }else if((i.after.left>1.8&&i.target?.type!=='pan')||i.after.left>8)i.after=null
  }
  for(const a of g.crew)staffStep(g,a,dt,e)
  if(g.t+1e-6>=shift(g).span){g.t=shift(g).span;stop(i);finish(g,e)}
 }

 // Imports are untrusted. Rebuild a fresh graph of bounded values, never
 // hydrate callbacks, HTML fragments, paths, job destinations or foreign keys.
 function unpack(raw){
  if(typeof raw!=='string'||raw.length>45000)return null
  const valid=x=>{if(!x)throw Error('Bad shift')}
  function num(v,max=1e9,min=0){valid(typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max);return v}
  function int(v,max=1e8){valid(Number.isInteger(v));return num(v,max)}
  function one(v,list){valid(list.includes(v));return v}
  const bool=x=>one(x,[true,false])
  const arr=(n,vs,fn,atMost=false)=>{valid(Array.isArray(vs)&&(atMost?vs.length<=n:vs.length===n));return vs.map(fn)}
  try{
   const s=JSON.parse(raw),g=store()
   valid(s.version===g.version)
   for(const key of ['coins','earned','spent','orders','round','oldStars','serial','bestQueue','chain','record','reputation','lost','stageBonus'])g[key]=int(s[key])
   g.status=one(s.status,['ready','open','report']);g.seed=int(s.seed,4294967295);g.t=num(s.t,shift(g).span)
   valid((g.status==='report')===(g.t===shift(g).span))
   g.played=num(s.played);g.next=num(s.next,100);g.boost=one(s.boost,['',...boosts.map(b=>b.id)])
   g.ratings=arr(6,s.ratings,x=>int(x,3));g.active=arr(dishes.length,s.active,bool)
   g.menu=arr(dishes.length,s.menu,v=>int(v,3));g.served=arr(dishes.length,s.served,v=>int(v))
   if(s.special!==undefined&&s.special!==-1){
    g.special=int(s.special,4);valid(g.active[g.special]&&g.menu[g.special]>=2)
   }
   if(s.fans!==undefined)g.fans=arr(5,s.fans,(x,d)=>int(x,g.served[d]))
   valid(g.served.reduce((a,b)=>a+b,0)===g.orders&&g.menu[0]&&g.menu[1]&&g.active.some(Boolean))
   valid(!g.active.some((v,i)=>v&&!g.menu[i])&&(!g.menu[4]||g.menu[2]&&g.menu[3]))
   let due=0
   for(const [k,v] of Object.entries(products)){
    g.lv[k]=int(s.lv[k],v.cost.length)
    due+=v.cost.slice(0,g.lv[k]).reduce((a,b)=>a+b,0)
   }
   for(let d=0;d<dishes.length;d++)due+=dishes[d].cost.slice(0,g.menu[d]).reduce((a,b)=>a+b,0)
   valid(due===g.spent&&35+g.earned-g.spent===g.coins&&g.reputation<=100)
   const recipe=d=>{valid(g.menu[int(d,4)]>0);return d}
   const food=h=>{
    if(!h)return null
    const copy=item(recipe(h.dish),bool(h.raw),int(h.quality,7),one(h.by,['hero','chef']))
    if(h.age!=null)copy.age=num(h.age,80)
    return copy
   }
   if(s.pan)g.pan={dish:recipe(s.pan.dish),length:num(s.pan.length,10,.5),t:num(s.pan.t,11),quality:int(s.pan.quality,7),tried:bool(s.pan.tried)}
   g.pass=arr(3,s.pass,h=>{const f=food(h);valid(f&&!f.raw);return f},true)
   function member(a,role){
    const p=arr(2,a.p,x=>num(x,W))
    const hero=role==='hero';valid(a.role===role&&distance(outside(g,p),p)<.1)
    const c=point(role,outside(g,p))
    c.f=one(a.f,[-1,0,1,2]);c.hand=food(a.hand);c.wait=num(a.wait,5)
    c.done=int(a.done);c.skill=int(a.skill,1)
    if(!hero)valid(!c.hand||!c.hand.raw)
    if(hero)c.block=one(a.block,['','pass','bin0','bin1','bin2','bin3'])
    return c
   }
   g.tables=arr(capacity(g),s.tables,(v,i)=>{
    const b=blank(i)
    b.s=one(v.s,['empty','walk','ask','wait','eat','pay','exit','dirty','sweep','gone'])
    b.t=num(v.t,300,-10);b.n=int(v.n);b.kind=int(v.kind,2);b.dish=recipe(v.dish)
    b.tip=int(v.tip,32);b.quality=int(v.quality,7);b.tea=bool(v.tea);b.limit=num(v.limit,120);b.served=bool(v.served)
    b.special=bool(v.special??false);b.won=bool(v.won??false);valid(!b.won||b.special&&b.served)
    if(['ask','wait','pay'].includes(b.s))valid(b.limit>0)
    return b
   })
   g.queue=arr(3,s.queue,q=>({n:int(q.n),kind:int(q.kind,2),dish:recipe(q.dish),special:bool(q.special??false),left:num(q.left,50)}),true)
   g.hero=member(s.hero,'hero')
   const selected=jobs.filter(k=>g.lv[k])
   valid(Array.isArray(s.crew)&&s.crew.length===selected.length)
   g.crew=s.crew.map(a=>member(a,one(a.role,selected)))
   valid(new Set(g.crew.map(a=>a.role)).size===selected.length)
   g.reserve=one(s.reserve,['room','bike','dock'])
   g.cool=num(s.cool,5);g.dash=num(s.dash,.3)
   for(const k of Object.keys(g.shift))g.shift[k]=int(k==='featured'?(s.shift[k]??0):s.shift[k])
   valid(g.shift.types<32&&g.shift.manual<=g.shift.sold&&g.shift.sold<=g.orders)
   const f=s.ferry
   g.ferry={trip:int(f.trip,3),left:num(f.left,45),delivered:int(f.delivered,3),items:arr(3,f.items,recipe,true),best:int(f.best,3),total:int(f.total)}
   valid(!f.left||f.delivered<3&&f.items.length===3)
   const d=s.delivery,j=d.job
   g.delivery={delay:num(d.delay,60),count:int(d.count),failed:int(d.failed),done:int(d.done),job:null}
   if(j){
    valid(g.lv.delivery>0)
    const parts=arr(3,j.items,recipe,true);valid(parts.length>=1)
    g.delivery.job={status:one(j.status,['offer','active']),order:int(j.order),items:parts,place:int(j.place,4),packed:int(j.packed,parts.length-1),period:num(j.period,90,10),left:num(j.left,90),extra:one(j.extra,[8,14,35])}
   }
   g.flags={rush:int(s.flags.rush,1),group:int(s.flags.group??0,8),delay:num(s.flags.delay??0,3)}
   g.reports=arr(12,s.reports,r=>({round:int(r.round),stars:int(r.stars,3),sold:int(r.sold,999),lost:int(r.lost,999),sales:int(r.sales)}),true)
   g.last=arr(8,s.last,v=>({kind:one(v.kind,['room','dock','bike']),d:recipe(v.d),total:int(v.total,250),tip:int(v.tip,150)}),true)
   g.recent=arr(8,s.recent,v=>({kind:one(v.kind,['left','queue','late','expired']),count:int(v.count,120),clock:int(v.clock,300)}),true)
   return g
  }catch{return null}
 }
 return {W,H,clamp,shift,aims,areas,loop,products,boosts,dishes,jobs,tasks,locations,stages:aims,
  store,unpack,tick,controls,stop,navigate,identify,focus,product,buy,changeSkill,toggleDish,feature,flag,flagCount,offer,accept,decline,beginNext,
  height,panSpot,passSpot,stations,port,hatch,seat,spot,side,dirt,home,outside,free,graph,path,distance,isClose,waiting,
  prices,profit,cookTime,capacity,marks,needSelf,stageTarget,crewOf,goodHeat,ready,canToss,boatDish,deliveryDish,priority,freshest,plateFor,patience,urgent,busy}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=NightMarket

/* All art uses the same world coordinates as the walkable floor. */
function makeNightRenderer(canvas,overlay,reduce){
 const G=NightMarket,w=G.W,context=canvas.getContext('2d',{alpha:false})
 let ctx=context,clock=0,g,h=G.H,back=null,cacheKey='',points='',weather='',flip=-10
 const reduced=()=>reduce()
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

 canvas.width=w
 const palette={
  morning:['#68bceb','#b8ede9','#fff7c9','#80ced2','#3a9ec2','#5d9ca6','#fff5d2','#d68946'],
  noon:['#379ee2','#82d9ff','#cefbfd','#45c4ce','#2279b6','#44879f','#fffbe6','#e27243'],
  rain:['#5876a1','#819ec2','#bed7dd','#6faabb','#427e9f','#537488','#dae7ed','#a76149'],
  sunset:['#ad83c2','#ff9997','#ffdf91','#dd8580','#806b9d','#795576','#ffdbb4','#a64b42'],
  dusk:['#484d9b','#b36ca7','#feb47e','#885f96','#444e90','#4c487a','#ffbba4','#913c54'],
  night:['#162350','#353982','#9775bd','#3b538a','#243864','#313358','#aa9ada','#85435c']
 }
 function frameBox(x,y,a,b,color,edge=K){
  r(x,y,a,b,edge);r(x+1,y+1,a-2,b-2,color)
 }
 function glow(x,y,color='#ffcb54'){
  r(x-7,y-3,15,7,color+'20');r(x-3,y-7,7,15,color+'20')
  r(x-5,y-5,11,11,color+'20');r(x-2,y-2,5,5,color+'68')
 }
 function palm(x,y,dir=1,f=1){
  for(let i=0;i<17;i++){
   const a=x+q(dir*i/5),b=y-i*f
   r(a-2,b,4,f+1,K);r(a-1,b,2,f,'#b56447');dot(a-1,b,'#e18d49')
  }
  const ux=x+3*dir,uy=y-17*f
  for(const s of [1,-1])for(let k of [0,1,2])for(let i=0;i<(k===1?8:13);i++){
   const u=ux+q(s*i*.93),v=uy+q([.073*i*i-.34*i,-i*1.38+.08*i*i,.047*i*i-.77*i][k])
   r(u-1,v,3,5,'#164e57');r(u,v,1,4,i%4?'#30886b':'#266452');dot(u,v,i%3?'#70c469':'#b8df68')
  }
  for(let a of [0,2,5]){r(ux+a-3,uy+3,3,3,'#5b414b');dot(ux+a-2,uy+3,'#eb8753')}
 }
 function sky(){
  const p=palette[weather],darkSky=weather==='dusk'||weather==='night'
  r(0,0,w,36,p[0]);r(0,9,w,8,p[1]);r(0,17,w,12,p[2]);r(0,24,w,14,p[3]);r(0,30,w,8,p[4])
  const sunX=[84,231,125,117,242,91][g.round%6]
  if(weather!=='rain'){
   glow(sunX,12)
   for(let a=-6;a<=6;a++){const n=q(Math.sqrt(40-a*a));r(sunX-n,12+a,2*n+1,1,darkSky?'#fff3d4':'#fffac5')}
   if(darkSky)for(let a=0;a<32;a++)dot(a*41%w,2+(7*a)%15,a%2?F:'#97aced')
  }
  for(let i=0;i<6;i++){
   const x=i*63-17,y=4+(i*31)%10
   for(const [a,b,c,d] of [[0,0,32,2],[3,-2,20,3],[11,-3,9,1],[13,-5,6,2],[25,-1,4,1]])r(x+a,y+b,c,d,p[6])
  }
  for(let x=0;x<320;x+=3){
   const base=Math.abs(10*Math.sin(x*.035))+(x%13)*.26
   r(x,24-base/2,4,1+base/2,p[5])
  }
  for(let i=0;i<135;i++){
   const x=(i*31+(i%5)*7)%w,y=25+(11*i)%12
   r(x,y,i%4+1,1,i%4===2?p[2]:p[i%3?4:3])
  }
  // Shops across the bay, lighthouse and pier.
  for(const x of [1,11,23,34,47,57,255,268,278,291,302,313]){
   const y=15+(x*3)%9
   r(x,y,10,27-y,p[5]);r(x+1,y,8,26-y,x%2?p[2]:p[6])
   r(x-1,y,12,2,x%3?p[7]:'#1f8879');r(x+2,y+3,2,3,darkSky?gold:p[5]);r(x+6,y+4,2,2,p[5])
  }
  for(const x of [0,255]){
   r(x,26,66,2,K);r(x,26,66,1,p[2]);for(let j=0;j<6;j++)r(x+3+j*12,28,2,3,p[5])
  }
  r(262,6,8,19,K);r(263,6,6,19,F);r(263,10,6,3,red);r(263,18,6,3,red)
  bevel(260,4,12,6,red,'#9b4947','#ffd986');r(263,6,6,3,'#fff49b');if(darkSky)glow(266,6)
  for(const x of [9,54,286,315])palm(x,33,x>160?-1:1,1)
  r(0,37,w,6,K);r(0,37,w,2,'#fdd790')
  for(let n=0;n<4;n++){
   const x=[7,78,238,308][n]
   r(x,0,5,40,K);r(x+1,0,3,39,'#a34e38');r(x+1,0,1,39,'#f29c57')
  }
  // Striped awning on either end leaves an uninterrupted view of the bay.
  for(const X of [0,240])for(let x=X;x<X+80;x+=10){
   const alt=x%20===0,A=alt?'#d25145':F
   r(x,0,10,5,A);r(x,4,10,2,K);r(x+1,4,8,3,alt?'#b9433d':'#eac995')
   if(g.lv.shade)r(x,7,10,2,g.lv.shade>1?'#0e796c':'#dedc99')
  }
 }
 function effects(t){
  const x=123+Math.sin(t*.175)*47,y=28
  r(x-9,y,18,2,K);r(x-6,y+2,12,1,red);r(x,y-9,1,10,K)
  for(let k=0;k<8;k++){r(x+1,y-8+k,k*.79+1,1,'#fffbea');r(x-k*.66,y-6+k*.7,k*.62,1,'#efa750')}
  for(let j=0;j<19;j++)r(57+j*11+Math.sin(t+j)*4,26+(j*19)%10,2+j%4,1,'#fffde79e')
  for(let j=0;j<3;j++){
   const x=14*j+148+Math.sin(t*.14)*55
   for(let i=0;i<7;i++)dot(x+i,8+j%2*4+q(Math.abs(i-3)*Math.sin(t*4+j)*.65),F)
  }
  if(weather==='rain'){
   for(let i=0;i<72;i++){
    const x=(i*109-t*25%320+w)%w,y=((i*67)+t*51)%34
    line(x,y,x-2,y+4,'#bbebffcb')
   }
  }
  if(weather==='night'){
   for(let i=0;i<3;i++){
    const part=(t*.45+.28*i)%1
    const x=[62,187,241][i],y=15
    if(part<.25){r(x,y+(1-part*4)*21,1,4,F);continue}
    for(let j=0;j<18;j++){
     const xx=x+Math.cos(j*6.28/18)*(part-.22)*25
     const yy=y+Math.sin(j*6.28/18)*(part-.22)*18+part*part*7
     r(xx,yy,1+(part<.65),1,[gold,F,'#ff8fa2','#83ddf8'][(i+j)%4])
    }
   }
  }
  if(g.ferry.left){
   const x=188+Math.max(0,g.ferry.left-42)*17,y=29+Math.sin(t*2)
   r(x-16,y,32,3,K);r(x-12,y+3,24,1,red)
   bevel(x-13,y-7,25,8,F,'#eca051');r(x-10,y-5,18,3,'#477d9c')
   for(let i=0;i<4;i++)r(x-9+i*5,y-5,1,3,F)
   r(x+4,y-12,4,5,red);r(x+3,y-12,6,2,K);r(x+6,y-17,3,3,'#fff9e3b8')
  }
 }
 function lamp(x,y,lit){
  r(x,0,1,y,K)
  r(x-4,y+1,9,2,K);r(x-6,y+3,13,7,K);r(x-4,y+10,9,2,K)
  r(x-4,y+2,9,8,red);r(x-5,y+4,11,4,'#f77841')
  r(x-3,y+5,7,1,'#ffe196');r(x-2,y+6,5,1,'#fccc74');r(x,y+11,1,4,gold)
  if(lit)glow(x,y+6)
 }
 function ingredients(x,y,i){
  if(i===0){
   for(let j=-1;j<=1;j++)stamp(x-3+j*4,y-9+Math.abs(j),['..kkk..','.klgk..','klvgk..','klggk..','.kgggk.','..kkkk.'],{k:K,g:'#2c9457',v:'#67c55c',l:'#c9e85b'},j>0)
   r(x-6,y-2,5,2,red);r(x+3,y-4,2,5,red)
  }else if(i===1){
   for(let j=0;j<3;j++){
    const xx=x+(j-1)*4,v=y-(j%2)*2
    r(xx-2,v-6,4,6,K);r(xx-3,v-5,6,4,K);r(xx-2,v-5,4,4,'#ffdb92');r(xx-1,v-5,2,4,F)
   }
  }else if(i===2){
   for(let k=0;k<2;k++)stamp(x-8+k*7,y-8,['..kkkk..','.kwwryk.','korroork','kork..kk','krrkk...','.korrk..','..kkok..','...k.rk.'],{k:K,w:F,y:gold,r:'#e15742',o:'#ff945c'})
  }else if(i===3){
   stamp(x-5,y-13,['..k..k.k..','..kgkgkgk.','.klggggk..','..klggk...','..kyyyyk..','.koyoyoyk.','.kyoyoyyk.','.koyoyoyk.','.kyoyoyyk.','.koyoyoyk.','..kyyyyk..','...kkkk...'],{k:K,g:'#20834d',l:'#7fd66d',o:'#ec8032',y:'#ffde45'})
  }else{
   ingredients(x-4,y,2);ingredients(x+5,y,3)
  }
 }
 function meal(x,y,d){
  plate(x,y,d)
  if(d===2||d===4){r(x-3,y-5,5,3,'#fb7353');r(x-2,y-4,2,2,F)}
  if(d>=3){r(x+2,y-6,3,4,'#ffe352');dot(x+3,y-7,'#2a9347');dot(x+5,y-6,'#0d6647')}
  if(d===4)r(x-5,y+2,11,1,'#d495ed')
 }
 function shelf(x,y){
  bevel(x-8,y-10,17,11,'#dc844c','#985143','#ffda83')
  r(x-6,y-6,13,1,'#894047')
  for(let k=-1;k<=1;k++){
   const v=x+k*5;r(v-1,y-16,3,6,K);r(v-2,y-13,5,3,K);r(v-1,y-12,3,2,k<0?'#d4564c':k?mint:gold);dot(v,y-16,F)
  }
 }
 function counter(){
  r(0,39,w,22,'#316267')
  for(let y=39;y<59;y+=5)for(let x=0;x<w;x+=11){
   r(x,y,10,4,(y+x)%3?'#4da892':'#629d8b');r(x+1,y,8,1,'#afe1bf')
  }
  r(0,62,320,6,'#98432944')
  for(let i=0;i<14;i++){
   const x=6+i*22
   bevel(x,49,23,15,'#d47e49','#8a4436','#f9b35f')
   r(x+3,55,17,6,'#b25f39');r(x+6,56,11,1,'#ce7044');r(x+10,56,4,1,K);r(x+10,57,4,1,'#ffdf80')
  }
  bevel(5,45,310,9,'#fef2cf','#c58551',F)
  for(let i=0;i<4;i++){
   const x=G.stations[i][0]
   if(g.menu[i]){
    bevel(x-14,43,29,7,i===0?'#78c264':i===2?'#ff9479':'#fcba65','#b37548',F)
    ingredients(x,46,i)
    r(x-11,56,22,6,G.dishes[i].color);r(x-10,57,20,1,'#ffde86')
   }else{
    bevel(x-12,42,25,7,'#9aafac','#536979','#cde1d1')
    r(x-6,40,13,3,K);r(x-5,41,11,2,'#95adae')
   }
  }
  for(const x of [18,72,246,303])shelf(x,49)
  bevel(135,44,50,19,'#5d7389','#324762','#b0bdcc')
  bevel(139,45,42,8,'#303652','#273248','#9dc4ce')
  r(140,55,38,4,K)
  for(let x=143;x<181;x+=7)r(x,56,4,2,x<145+9*g.lv.wok?'#ffd062':'#dc6c54')
  bevel(185,54,26,11,'#4e9991','#267078','#8bcbc2');bevel(184,51,28,6,'#fff3c6','#c67f53','#f6ffe8')
  if(g.lv.machine){
   bevel(112,32,21,20,'#61b9bf','#327f85','#b2efea');bevel(114,30,17,5,F,'#a0b8ae')
   r(116,39,13,6,K);r(118,40,9,2,'#95e7a6')
   for(let j=0;j<g.lv.machine;j++)r(117+j*4,47,2,2,gold)
  }
  for(const x of [12,69,250,307])lamp(x,10,['dusk','night','sunset'].includes(weather))
 }
 function patio(x){
  r(x-26,96,54,95,K);r(x-25,97,52,93,'#b06d45')
  for(let j=0;j<13;j++){r(x-24,98+j*7,50,6,'#de9151');r(x-24,98+j*7,50,1,'#f1b064')}
  bevel(x-23,105,46,76,'#428a80','#2b6a6c','#b5e5ab')
  for(let j=0;j<17;j++)r(x-20,107+j*4,41,1,'#67aba0')
  r(x-19,110,38,63,'#5faf9b')
  for(let y=117;y<172;y+=12){
   for(let a=-1;a<2;a++){const v=x+a*11;line(v-4,y,v,y+4,'#89c6a2');line(v+4,y,v,y+4,'#8acda8')}
  }
  r(x-3,111,5,28,K);r(x-1,112,2,26,'#ffb860')
  for(let j=0;j<5;j++){
   const u=x+(j-2)*9
   r(u-5,112,11,6,'#71444c');r(u-5,111,11,5,j%2?'#ec7656':'#fff7da')
   for(let k=0;k<13;k++){
    const right=q((u-x)*k/13),width=1+q(5*k/13)
    r(x+right-width,98+k,width*2+1,1,j%2?'#f26148':'#fff2c7')
   }
  }
  r(x-3,96,6,3,K);r(x-2,96,4,2,gold)
  for(const off of [-13,10]){
   const a=x+off
   bevel(a-5,147,12,24,'#f0b361','#a7674b','#ffde96')
   for(let j=0;j<4;j++)r(a-3,149+j*5,8,3,j%2?'#fff2cf':off<0?'#e9755e':'#43abaf')
  }
  plant(x+18,178);plant(x-18,178)
 }
 function room(){
  sky()
  for(let k=0;k<23;k++)for(let j=-1;j<21;j++){
   const x=j*17+k%2*9,y=60+k*11
   const c=['#ffe0a3','#ffdea0','#f8cf90','#ffdb99','#ffd79c'][(k*7+j*11+3)%5]
   r(x,y,17,11,'#e3a36e');r(x,y,16,10,c);r(x+1,y,15,1,'#fff0c1');r(x,y+1,1,9,'#ffecb3')
   if((j*3+k)%7===0){r(x+4,y+4,4,1,'#eca87b');dot(x+9,y+5,'#f6bc85')}
  }
  // Tile inlay and thresholds make the two new terraces obvious.
  for(let i=0;i<2;i++){
   const x=i?313:0
   r(x,36,7,h-36,K);r(x+1,37,5,h-39,'#d37447');r(x+1,73,2,h-89,'#f29d5b')
   for(let j=80;j<h-27;j+=31){r(x+1,j,5,2,'#964345');r(x+3,j+3,2,18,'#ffdd79')}
   const u=i?263:6
   if(g.lv.floor<2+i)patio(i?284:36)
   else{
    for(let j=95;j<h-33;j+=8)for(let x=u;x<u+50;x+=8){
     r(x,j,8,8,'#e5a35a');r(x+1,j+1,7,7,(j+x)%3?'#ffe59b':'#fdd290')
     r(x+3,j+3,2,2,'#e7a15b')
    }
   }
  }
  counter()
  for(const x of [10,309]){plant(x,80);plant(x,h-22)}
  if(!g.lv.floor){
   for(let x of [105,215]){
    bevel(x-16,169,33,6,'#b96641','#884740',gold)
    for(let k=-1;k<2;k++)plant(x+k*10,171-k%2*2)
   }
  }
  if(g.lv.floor===4)for(let x of [35,285]){plant(x,239);plant(x+9,239)}
  const y=h-17
  for(const [x,len] of [[0,134],[186,g.lv.delivery?68:134]]){
   bevel(x,y-3,len,20,'#c56738','#783942',gold)
   for(let a=x+2;a<x+len-4;a+=12){bevel(a,y-2,12,10,'#519f9f','#26667e','#a2ecce');line(a+1,y+5,a+5,y-1,'#9de3ed')}
   r(x+1,y+9,len-2,3,'#843431')
  }
  bevel(133,y-2,54,20,'#426b7a','#22475f','#fffcb1')
  for(let j=0;j<4;j++)r(136,y+2+j*4,48,3,j%2?'#ef8d44':'#ffb565')
  for(let x of [137,183])r(x,y+1,2,15,'#fad98d')
  if(g.lv.delivery){
   bevel(254,y-4,66,21,'#217674','#135953','#a6d590')
   bevel(259,y-11,36,14,'#f1a346','#b47435','#ffdb6c')
   for(let x of [264,277,290])r(x,y-10,3,12,'#ffe198')
   for(const x of [301,314]){r(x-3,y,7,6,K);r(x-1,y+1,3,4,F)}
   r(300,y-4,16,5,'#fb6740');bevel(297,y-12,10,10,'#f2a43d','#b76037',F)
   line(313,y,312,y-9,K);r(310,y-10,5,2,K)
  }
  if(weather!=='morning'&&weather!=='noon'){
   r(0,39,w,h-39,weather==='rain'?'#31639923':weather==='sunset'?'#fc805221':'#4b315047')
  }
  for(const k of [0,1])for(let y=92;y<h-20;y+=52){
   const x=k?312:7
   bevel(x-3,y-6,7,11,'#db6444','#ab3637','#ffbf5c');r(x-2,y-3,5,4,'#ffcf57')
   if(['night','dusk','sunset'].includes(weather))glow(x,y)
  }
 }

 const flagColors=['#33b98b','#ffb733','#ff7160','#cee24a','#c599f9']
 function pennants(){
  for(let d=0;d<G.dishes.length;d++)if(G.flag(g,d)){
   const x=[26,44,63,282,299][d],y=8,sway=q(Math.sin(clock*3+d))
   for(let i=0;i<12;i++){
    const half=i<7?5:11-i,u=x+q(i*sway/8)
    r(u-half,y+i,half*2+1,1,K)
    if(half>0)r(u-half+1,y+i,half*2-1,1,flagColors[d])
   }
   r(x-5,y,11,1,K);r(x-4,y+1,9,1,F)
   stamp(x-2,y+3,['..k..','kkykk','.kyk.','kyyyk','k...k'],{k:K,y:'#fff3a1'})
  }
 }
 // Reuse the very same sprites in the hiring desk and menu.
 const portraits=new Map()
 function portrait(key){
  if(portraits.has(key))return portraits.get(key)
  const prev=ctx,el=document.createElement('canvas')
  el.width=el.height=24;ctx=el.getContext('2d')
  if(typeof key==='number'){
   meal(12,16,key);ingredients(12,12,key)
  }else{
   actor(12,27,{hero:0,waiter:4,cleaner:2,chef:3,courier:6}[key],false,2,key)
   if(key==='courier'){bevel(5,4,14,5,gold,'#ac662b',F);bevel(1,13,7,12,'#e59436','#ad5b25','#ffe698')}
  }
  ctx=prev
  const url=el.toDataURL();portraits.set(key,url);return url
 }
 function counterAction(){
  const s=g.pan
  if(s&&!G.ready(g)){
   for(let i=0;i<15;i++)r(144+i*2,51+Math.sin(i+clock*10),2,3,i%2?gold:red)
   for(let i=0;i<13;i++)r(148+i*2,41-Math.abs(Math.sin(clock*6+i*.77))*8,2,2,[gold,mint,F,red][i%4])
  }
  const y=43-Math.sin(clock*7)*(s&&!G.ready(g)?1.6:0)
  r(143,y,34,3,K);r(146,y+3,28,3,K);r(149,y+6,22,2,K)
  r(147,y+1,26,3,['#617284','#8c4a30','#769c99','#d49443'][g.lv.wok]);r(151,y+4,18,1,'#a9b59d')
  line(171,y,182,y-3,K);line(172,y+1,183,y-2,K)
  if(G.ready(g))meal(160,41,s.dish)
  for(let k=0;k<g.pass.length;k++)meal(189+k*8,52-k%2*3,g.pass[k].dish)
  if(G.crewOf(g,'chef')?.job?.task==='cook'){
   for(let j=0;j<7;j++)r(192+j*2,43-Math.sin(clock*8+j)*3,2,3,j%2?gold:F)
  }
  if(!reduce()&&clock-flip<.55){
   const f=(clock-flip)/.55
   for(let j=0;j<18;j++)r(151+(j*5)%18+Math.sin(f*Math.PI)*7,38-j%3-(11+j%8)*4*f*(1-f),2,2,[F,mint,red,gold][j%4])
  }
 }
 function table(b){
  const [x,y]=G.seat(b.i),sign=G.side(b.i),s=b.s
  stool(x+sign*24,y+6)
  if(['ask','wait','eat','pay'].includes(s)){
   actor(x+sign*24,y+4,b.n+1,false,-sign,'',s==='eat'?'eat':'',true)
   if(G.urgent(b)&&!reduce())r(x+sign*26,y-17+Math.sin(clock*7),3,2,red)
   if(b.kind===1){const u=x+sign*24;bevel(u-5,y-14,11,3,'#548cae');dot(u+3,y-13,gold)}
  }
  r(x-16,y+6,33,6,'#9f514844')
  for(const k of [-13,10]){r(x+k,y,4,10,K);r(x+k+1,y,2,8,'#a65336')}
  bevel(x-17,y-10,35,16,'#c27249','#984540','#f1a861')
  bevel(x-18,y-13,37,15,'#efa05b','#d97140','#ffe29d')
  r(x-15,y-10,31,1,'#ffe4a1');r(x-15,y-3,31,1,'#c97146')
  r(x-10,y-12,21,11,F);r(x-10,y-3,21,2,'#f3cd91')
  for(let i of [-9,9])r(x+i,y-12,1,11,b.i>=4?'#43b4a1':'#e67147')
  bevel(x+13*sign-2,y-16,5,7,b.tea?'#66c872':'#a5e5dd','#408daa',F)
  if(s==='eat'){
   meal(x+1,y-7,b.dish)
   for(let i=0;i<2;i++)r(x+3*i+Math.sin(clock*6+i),y-12-(clock*8+i*4)%9,1,3,'#fffbee')
  }
  if(['pay','exit','dirty'].includes(s)){
   bevel(x-7,y-9,14,5,'#dae7df','#799da5',F)
   dot(x-5,y-10,red);dot(x+4,y-9,'#92473a')
   if(s==='pay')for(let k of [0,1])bevel(x+4+k*3,y-9-k*3,7,5,gold,'#b34d32','#fff695')
  }
  if(s==='sweep'||(s==='dirty'&&b.n%3!==2)){
   const [u,v]=G.dirt(b.i)
   for(let i=0;i<12;i++){const a=u+Math.cos(i*5)*9,c=v+Math.sin(i*3.75)*6;r(a,c,2,2,i%3?red:'#459464');dot(a,c,F)}
  }
 }
 function guest(b,layers){
  if(!['exit','walk','gone'].includes(b.s)||b.t<0)return
  const [x,y]=G.seat(b.i),m=G.side(b.i),enter=b.s==='walk',t=Math.min(1,b.t/(enter?2.15:1.35))
  const end=x+m*24,py=y+23,d1=h+13-py,d2=Math.abs(end-160),l=(enter?t:1-t)*(d1+d2+19)
  const px=160+Math.min(d2,Math.max(0,l-d1))*m,v=h+13-Math.min(l,d1)-Math.max(0,l-d1-d2)
  const cross=Math.abs(px-g.hero.p[0])<12&&Math.abs(v-g.hero.p[1])<15
  layers.push([cross?Math.min(g.hero.p[1]-.1,v):v,()=>{
   actor(px,v,b.n+1,true,l<d1&&enter?0:enter?m:-m)
   if(b.s==='gone'){
    bevel(px-4,v-33,9,9,'#dc514b','#a32829','#f9a866')
    r(px,v-31,1,3,F);dot(px,v-27,F)
   }
  }])
 }
 function person(a){
  const [x,y]=a.p,hero=a.role==='hero',role=a.role
  const task=hero?g.work?.id?.replace(/[0-9]/g,''):a.job?.task
  const motion=a.walking?'':task==='dirty'?'wipe':hero&&G.canToss(g)?'cook':task||''
  const id={hero:0,waiter:4,cleaner:2,chef:3,courier:6}[role]
  if(hero){
   for(let i=0;i<36;i++){
    const u=x+Math.cos(i*6.28/36)*11,v=y+Math.sin(i*6.28/36)*3.4
    r(u-1,v,3,2,'#087fb1');dot(u,v,F)
   }
   if(g.dash>0)for(let j=0;j<7;j++)r(x-13+(j*7)%24,y-(j*5)%13,3,1,'#fcffdb')
  }
  actor(x,y,id,a.walking,motion&&a.f===2?1:a.f,role,motion)
  if(role==='courier'){
   bevel(x-7,y-23,14,5,gold,'#ac662b',F)
   bevel(x-11,y-14,7,12,'#e59436','#ad5b25','#ffe698')
  }
  if(!hero)for(let n=1;n<g.lv[role];n++){r(x+7-n*4,y-20,3,3,K);dot(x+8-n*4,y-19,'#ffef6c')}
  if(a.hand){
   const tx=x+(a.f<0?-8:8),ty=y-9
   if(a.hand.raw)ingredients(tx,ty+1,a.hand.dish)
   else meal(tx,ty,a.hand.dish)
  }
  if(hero){
   const dy=Math.max(43,y-33+Math.sin(clock*4))
   stamp(q(x)-4,q(dy),['kkkkkkkkk','kwwwwwwwk','.kbbbbbk.','..kbbbk..','...kbk...','....k....'],{k:K,w:F,b:'#3ce7f7'})
   if(g.work){
    const f=g.work.t/g.work.sec
    frameBox(x-10,y+5,20,4,F);r(x-9,y+6,18*f,2,'#259164')
   }
  }
 }
 function guestsAtDoor(layers){
  if(g.ferry.left){
   const x=184,y=h-21
   layers.push([y,()=>{
    actor(x,y,5,false,-1)
    bevel(x-6,y-24,13,4,F,'#437eb7',F);dot(x,y-23,red)
    bevel(x+4,y-8,7,9,'#528aca','#3a537c',F)
   }])
  }
  g.queue.forEach((p,j)=>{
   const x=112-16*j,y=h-19
   layers.push([y,()=>{actor(x,y,p.n+1,false,1);r(x-5,y-25,11,2,K);r(x-5,y-25,11*Math.min(1,p.left/17),1,p.left>6?'#54dd88':'#ff6857') }])
  })
 }
 function route(points,ghost=false){
  if(points.length<2)return
  const ink=ghost?'#42687263':'#087a8e99'
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],d=G.distance(a,b)
   for(let j=0;j<d;j+=6){
    const x=a[0]+(b[0]-a[0])*j/d,y=a[1]+(b[1]-a[1])*j/d
    r(x-1,y-1,3,3,ink);dot(x,y,F)
   }
  }
  const [x,y]=points.at(-1)
  for(let k=0;k<24;k++)r(x+Math.cos(k*.26)*7,y+Math.sin(k*.26)*2.6,2,1,ink)
 }
 const tag=(key,x,y,words,kind,percent,tone='')=>{
  const el=document.createElement('div')
  el.className='mark '+kind;el.dataset.mark=key
  el.textContent=words
  el.style.left=(100*x/w)+'%';el.style.top=(100*y/h)+'%'
  if(tone)el.style.setProperty('--tag',tone)
  if(percent!=null){
   const bar=document.createElement('i')
   bar.style.setProperty('--left',clamp01(percent))
   el.append(bar)
  }
  overlay.append(el)
  return el
 }
 const clamp01=x=>Math.min(1,Math.max(0,x))
 function tags(hover){
  const a=g.hero,hands=a.hand
  const key=[h,g.reserve,g.special,hover?.type,hover?.id,!!G.ready(g),!!g.pan,!!g.lv.delivery,g.pass.length,g.pass[0]?.dish,g.menu.join(''),
   ...g.tables.map(b=>[b.s,b.dish,Math.ceil(G.patience(b)),b.tea,b.special&&b.t<=15].join(':')),hands?.dish,hands?.raw,
   G.boatDish(g),Math.ceil(g.ferry.left),g.ferry.delivered,g.delivery.job?.status,g.delivery.job?.packed,Math.ceil(g.delivery.job?.left||0),G.deliveryDish(g),g.queue.length].join('/')
  if(key===points)return
  points=key;overlay.replaceChildren()
  const over=(type,id)=>hover?.type===type&&(id==null||hover.id===id)?' over':''
  const carrying=hands&&!hands.raw
  for(let d=0;d<4;d++)if(g.menu[d]){
   const dish=G.dishes[d],glow=hands?.raw&&(hands.dish===d||(g.menu[4]&&hands.dish>=2&&hands.dish<4&&d>=2))
   tag('bin'+d,G.stations[d][0],31,dish.short+'料','station'+over('bin',d)+(glow?' match':''),null,dish.color)
  }
  tag('pan',160,29,G.ready(g)?'取饭':g.pan?'翻炒中':'炒锅','station pan'+over('pan')+(hands?.raw?' match':''))
  if(g.pass.length){
   const pick=g.pass[Math.max(0,G.freshest(g))]
   tag('pass',196,68,'取 '+G.dishes[pick.dish].short+(g.pass.length>1?' ×'+g.pass.length:''),'tray'+over('pass'),null,'#187174')
  }
  for(const b of g.tables){
   if(b.s==='sweep'){
    const xy=G.dirt(b.i);tag('dust'+b.i,xy[0],xy[1],'扫地','dust'+over('dirt',b.i));continue
   }
   if(!['ask','wait','pay','dirty'].includes(b.s))continue
   const [x,y]=G.seat(b.i),hot=G.urgent(b)
   const match=carrying&&b.s==='wait'&&b.dish===hands.dish
   const name=b.s==='wait'?G.dishes[b.dish].short:G.tasks[b.s]
   const featured=b.s==='wait'&&b.special&&b.t<=15
   const words=(featured?'★':'')+(b.i+1)+'·'+name+(hot?' '+Math.ceil(G.patience(b))+'s':'')
   tag('t'+b.i,x,y-24,words,'order '+b.s+(featured?' featured':'')+over('table',b.i)+(match?' match':'')+(hot?' hot':''),
    b.limit?G.patience(b)/b.limit:null,b.s==='wait'?G.dishes[b.dish].color:'')
  }
  if(g.ferry.left){
   const d=G.boatDish(g)
   tag('dock',160,h-9,'船 '+G.dishes[d].short+' '+Math.ceil(g.ferry.left)+'s','dock'+over('dock')+(carrying&&hands.dish===d?' match':''),g.ferry.left/45)
  }
  if(g.lv.delivery){
   const job=g.delivery.job,d=G.deliveryDish(g)
   const live=d!==-1
   tag('bike',275,h-9,live?'送 '+G.dishes[d].short+' '+Math.ceil(job.left)+'s':job?'外卖来单':'外卖窗','bike'+over('bike')+(live&&carrying&&hands.dish===d?' match':'')+(live&&job.left<8?' hot':''),live?job.left/job.period:null)
  }
 }
 function draw(world,i,seconds,hover=null,drag=null){
  const previous=g
  g=world;h=G.height(g)
  clock=reduced()?1:seconds
  ctx=context
  weather=G.shift(g).tint
  const field=[weather,g.lv.floor,g.lv.machine,g.lv.wok,g.lv.shade,g.lv.delivery,g.menu.join('')].join('|')
  if(field!==cacheKey){
   cacheKey=field;canvas.height=h
   canvas.parentElement.style.setProperty('--room-h',h)
   back=document.createElement('canvas');back.width=w;back.height=h
   ctx=back.getContext('2d');room();ctx=context
  }
  if(previous!==g)points=''
  ctx.drawImage(back,0,0);effects(clock);pennants();counterAction()
  const layers=[]
  guestsAtDoor(layers)
  for(const b of g.tables){layers.push([G.seat(b.i)[1]+5,()=>table(b)]);guest(b,layers)}
  for(const a of g.crew){
   const hide=Math.abs(a.p[0]-g.hero.p[0])<13&&Math.abs(a.p[1]-g.hero.p[1])<17
   layers.push([hide?Math.min(a.p[1],g.hero.p[1]-.1):a.p[1],()=>person(a)])
  }
  layers.push([g.hero.p[1]+.1,()=>person(g.hero)])
  if(i.path.length)route([g.hero.p,...i.path,...(i.after?G.path(g,i.path.at(-1),i.after.dest.p):[])])
  if(drag)route([drag.from.p,...G.path(g,drag.from.p,drag.to.p)])
  else if(hover&&!i.path.length&&!reduce())route([g.hero.p,...G.path(g,g.hero.p,hover.p)],true)
  layers.sort((a,b)=>a[0]-b[0]);for(const [,paint] of layers)paint()
  if(g.pan&&!G.ready(g)){
   const at=Math.min(1,g.pan.t/g.pan.length)
   bevel(122,6,76,12,'#3c3a55')
   r(125,9,70,6,'#ffd988');r(162,9,21,6,g.pan.tried?'#a49292':G.goodHeat(g)?'#8df871':'#3fc275')
   r(123+at*69,5,5,14,K);r(124+at*69,6,3,12,F)
  }
  tags(hover)
 }
 return {draw,portrait,flip:()=>{flip=clock},invalidate:()=>{cacheKey='';points=''}}
}

const NightStyle=":host{display:block;isolation:isolate;--ink:#22364c;--ink2:#354e62;--fog:#526b79;--paper:#fffdf3;--sky:#dff3f3;--soft:#f6f5e8;--sun:#ffce55;--sea:#16746b;--wake:#b7ebd9;--line:#c7d4c8;--coral:#e8684a;color:var(--ink);font-family:ui-rounded,\"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif;font-size:15px;font-weight:520;line-height:1.48;letter-spacing:0;touch-action:manipulation;text-align:left;scrollbar-color:#94b2b8 transparent;color-scheme:light;-webkit-text-size-adjust:100%}\n*,*:before,*:after{box-sizing:border-box}\n[hidden]{display:none!important}\nbutton,input{font:inherit;color:inherit;letter-spacing:inherit;line-height:inherit}\nbutton{appearance:none;cursor:pointer;border:0;padding:0;background:none;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;-webkit-tap-highlight-color:transparent;font-weight:730;touch-action:manipulation}\nbutton[disabled]{cursor:default}\n:focus-visible{outline:3px solid #088fca;outline-offset:3px}\ncanvas:focus{outline:none}\np,h1,h2,h3{margin:0}\nb,strong,h1,h2,h3{font-weight:790}\nimg.pixel,canvas{image-rendering:pixelated;display:block}\nimg,svg{flex-shrink:0;vertical-align:middle;user-select:none;pointer-events:none}\nsvg{display:inline-block}\nsmall{font-size:12px;line-height:1.45;font-weight:580;color:var(--fog)}\n#sea{--room-h:238;--air:#ecf9f4;--mist:#c7e9ef;--pin:#6796a425;--shadow:#52808e40;--thick:2px;--base:0 4px 0 var(--shadow);--edge:var(--thick) solid var(--ink);--column:300px;--gap:18px;--overhead:276px;--stage:min(calc(100% - var(--column) - var(--gap)),max(520px,calc((100svh - var(--overhead))*320 / var(--room-h))));min-height:100vh;min-height:100dvh;background-color:var(--air);background-image:radial-gradient(circle at 1.5px 1.5px,var(--pin) 1px,transparent 1.4px),linear-gradient(to bottom,var(--mist),var(--air) 64%);background-size:18px 18px,100% 100%;background-attachment:fixed;display:flex;align-items:center;justify-content:center;padding:max(16px,env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left));font-variant-numeric:tabular-nums;user-select:none;-webkit-user-select:none}\n#sea[data-world=noon]{--air:#e0f5ec;--mist:#a6dfec}\n#sea[data-world=rain]{--mist:#acbdce;--air:#e3eeef}\n#sea[data-world=sunset]{--mist:#f1b9a8;--air:#fff1d7;--pin:#ac57321a;--shadow:#96664d38}\n#sea[data-world=dusk]{--mist:#b6a5ce;--air:#ffe3d6;--pin:#874e8426}\n#sea[data-world=night]{--air:#536b92;--mist:#1c3052;--pin:#dcf4fa21;--shadow:#11213866}\n.shell{width:min(1200px,calc(max(487px,(100svh - var(--overhead))*320 / var(--room-h)) + var(--column) + var(--gap)),100%);min-width:0}\nheader,.identity,.numbers,.numbers>*,.toolbox,.day,.ticker,.ticker b,footer,footer>span,.sectiontop,.sectiontop>strong,.console,.instruction,.actions,.goalLine,.gold,.phead,.heading,.heading strong,.record{display:flex;align-items:center}\nheader,footer,.sectiontop,.goalLine,.console,.ceiling,.phead,.heading,.record{justify-content:space-between}\nheader{gap:14px;margin:0 0 14px;padding:0 2px;min-height:54px}\n.identity{gap:11px;flex-shrink:0}\nh1{font-size:22px;line-height:1.3;display:flex;align-items:center;gap:9px;font-weight:900;letter-spacing:1px}\nh1>span,.phase{border:2px solid var(--ink);background:var(--sun);color:var(--ink);font-size:12px;letter-spacing:.4px;padding:1px 6px;border-radius:5px;font-weight:800;white-space:nowrap}\n.subtitle{display:block;letter-spacing:2.3px;line-height:1.35;font-family:ui-monospace,monospace;font-size:11px;margin-top:2px;font-weight:800}\n#sea[data-world=night] :is(.identity h1,.subtitle,footer,.saveLabel){color:#f3f6eb}\n.numbers{gap:18px;border:var(--edge);border-radius:12px;background:var(--paper);padding:6px 15px 6px 6px;box-shadow:0 3px 0 var(--shadow)}\n.numbers>*{gap:5px;font-weight:790;font-size:17px;height:30px}\n.numbers small{align-self:center;font-size:12px}\n.numbers .money{background:#ffdf80;border-radius:6px;min-width:96px;justify-content:flex-start;padding:1px 8px;color:#3c3929;gap:6px}\n.money svg{margin-left:auto;opacity:.72}\n.reputation svg{color:#13766a;fill:#d5f2dc}\n.toolbox{gap:9px}\n.round,.try,.drop,.power,.plain,.solid,.buy,.shortcuts button{background:var(--paper);border:var(--edge);border-radius:9px;box-shadow:0 3px 0 var(--ink);min-height:38px;transition:transform .12s,background-color .12s,box-shadow .12s}\n.round{width:38px;height:38px}\n.try{font-size:14px;padding:0 13px;background:var(--wake)}\n[data-trial] .try{background:#ffcd70}\nmain{display:grid;grid-template-columns:minmax(0,1fr) var(--column);align-items:start;gap:var(--gap)}\n.game,.ticket,dialog{border:var(--edge);border-radius:15px;background:var(--paper);box-shadow:var(--base);position:relative;min-width:0}\n.game{overflow:hidden;border-width:3px;align-self:start}\n.ceiling{display:flex;align-items:center;gap:8px;position:relative;min-height:50px;padding:8px 15px 12px}\n.day,.ticker{gap:10px;white-space:nowrap}\n.phase{background:#c7ebdb;border:0;padding:3px 8px;font-size:13px;letter-spacing:0}\n[data-trial] .phase{background:var(--sun)}\n.title{font-size:17px}\n.area,.load,.lost{font-size:12px;font-weight:620;color:var(--fog)}\n.ticker b{gap:5px;font-size:17px}\n[data-busy] .load{color:#ba412d}\n.track{position:absolute;inset:auto 0 0;height:6px;background:#ead9ac}\n.track i{position:absolute;width:100%;height:100%;transform:scaleX(0);transform-origin:left;background:#2aa794}\n.track em{position:absolute;top:0;bottom:0;left:26%;width:19%;background:#dc622e88}\n.track em:last-child{left:68%;width:20%}\n.scene{position:relative;width:100%;aspect-ratio:320 / var(--room-h);overflow:hidden;touch-action:none;cursor:crosshair;container-type:inline-size;isolation:isolate;-webkit-touch-callout:none}\n.scene.dragging{cursor:grabbing}\n.scene>canvas,.marks,.pops{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}\n.marks,.pops{pointer-events:none;overflow:hidden}\n.mark,.spark{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font-size:clamp(12px,1.86cqw,15px);font-weight:780;line-height:1.3;text-align:center;letter-spacing:.1px;padding:2px 6px;border-radius:5px;background:#fffdf1;border:2px solid #28334b;box-shadow:0 2px 0 #20324955;color:#22364c}\n.mark{--tag:#1f725f}\n.mark.station{background:#fff7db;color:var(--tag);text-shadow:0 1px white}\n.mark.pan{color:var(--ink)}\n.mark.tray{font-size:clamp(11px,1.68cqw,14px);background:#d2f7ef}\n.mark.ask{background:#ffe395}\n.mark.dirty,.mark.dust{background:#e4edf0}\n.mark.pay{background:#94e9b8}\n.mark.dock{background:#d8eeff}\n.mark.bike{background:#ffdfa6}\n.mark.wait{color:var(--tag)}\n.mark.order:not(.dirty),.mark.dock,.mark.bike{padding-bottom:5px}\n.mark i{position:absolute;display:block;height:4px;background:var(--tag);transform-origin:left;transform:scaleX(var(--left));bottom:0;left:1px;right:1px;border-radius:2px;transition:transform .24s linear}\n.mark.hot{color:#922d1f;border-color:#a33523;background:#ffe0ce}\n.mark.hot i{background:#e55239}\n.mark.match,.mark.over{box-shadow:0 0 0 2px #fff885,0 0 0 4px #145b61;z-index:2;background:#fffbba}\n.mark.over{box-shadow:0 0 0 2px #f9fffe,0 0 0 4px #1d698e}\n.mark.order:after{content:'';width:7px;height:5px;clip-path:polygon(0 0,100% 0,50% 100%);background:var(--ink);position:absolute;left:calc(50% - 3px);bottom:-7px}\n.spark{font-size:clamp(12px,2cqw,18px);z-index:4;background:#fffad7;animation:rise 1.05s ease-out both}\n.spark.bad{background:#ffbfa1;color:#642621}\n.spark.money,.spark.perfect{background:#ffce54}\n.spark.tea,.spark.clean{background:#bbf3ce}\n.spark.ship,.spark.order{background:#d4edff}\n@keyframes rise{0%{opacity:0;transform:translate(-50%,-8%) scale(.88)}12%{opacity:1}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-144%)}}\n.console{border-top:var(--edge);min-height:83px;gap:9px;padding:11px 14px 13px}\n.instruction{gap:11px;min-width:0}\n.carry{display:grid;place-items:center;height:44px;width:44px;border:2px solid var(--ink);background:#fff0b8;border-radius:9px;flex-shrink:0}\n.headline{display:block;font-size:15px;line-height:1.4}\n.advice{display:block;color:var(--fog);font-size:13px;margin-top:2px;font-weight:570}\n.actions{gap:8px;flex-shrink:0}\n.power,.drop{font-size:14px;padding:0 12px;background:var(--sun)}\n.power{min-width:80px}\n.drop{background:#fff9e5}\n.power[data-status=go]{background:#91f094}\n.power[data-status=heat]{background:#ffa884}\n.power[data-status=busy]{background:#e9e6d9}\naside{display:flex;flex-direction:column;gap:14px;min-width:0}\n.ticket{padding:14px 16px 15px}\n.sectiontop>strong,.heading strong{gap:7px;font-size:16px}\n.link{color:var(--sea);font-size:13px;gap:3px}\n.sectiontop{min-height:25px;margin-bottom:11px}\n.plan{background:#fffdf4}\n.targets{display:grid;gap:10px}\n.goal{display:flex;align-items:flex-start;gap:9px;line-height:1.42}\n.goal>div{flex:1}\n.goalLine{font-size:14px;gap:6px}\n.goalLine strong{color:var(--fog)}\n.goal.met .goalLine strong{color:#147561}\n.star,.stars{font-family:system-ui,sans-serif;font-size:17px;line-height:1.15;font-weight:900;color:#d7d9d4;-webkit-text-stroke:.8px #43515c}\n.goal.met .star,.stars{color:#ffc334}\n.stars i{color:#d5dddb;font-style:normal}\n.meter{height:8px;border-radius:3px;background:#dfebdf;overflow:hidden;margin:6px 0 3px}\n.meter i{display:block;background:#32aa8f;height:100%}\n.shop .sectiontop{margin-bottom:10px}\n.shortcuts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:15px}\n.shortcuts button{position:relative;flex-direction:column;gap:3px;border-radius:8px;padding:7px 0 5px;font-size:13px;font-weight:740;height:59px;box-shadow:0 2px 0 var(--ink)}\n.shortcuts button:nth-child(1){background:#b7ebd8}\n.shortcuts button:nth-child(2){background:#ffde82}\n.shortcuts button:nth-child(3){background:#ffbc9d}\n.shortcuts button:nth-child(4){background:#bdddff}\n.shortcuts button>i{position:absolute;right:-5px;top:-6px;width:12px;height:12px;border-radius:50%;border:2px solid var(--ink);background:#f76145}\n.shortcuts button.ring{box-shadow:0 0 0 3px #ffbb3b}\n.roster{border-top:1.5px dashed #a7bdb9;padding-top:11px}\n.hire{display:flex;gap:9px;width:100%;justify-content:flex-start;text-align:left;font-size:13px}\n.hire small{display:block;margin-top:1px}\n.hire svg{margin-left:auto}\n.workers{display:grid;grid-template-columns:1fr 1fr;gap:6px}\n.workers span{display:flex;align-items:center;font-size:12px;font-weight:690;gap:3px}\n.workers b{font-size:11px;color:#387271;background:#e2f1e9;padding:0 3px;border-radius:4px}\n.workers small{font-size:11px}\n.board{background:#f8fcf4}\n.board .sectiontop{margin-bottom:7px}\n.requests{display:grid;gap:5px;min-height:51px;align-content:center}\n.line{display:flex;align-items:center;min-height:23px;gap:7px;font-size:13px;font-weight:590}\n.line>span{flex:1;text-align:left}\n.line b{white-space:nowrap;color:var(--sea)}\n.line.warn b{color:#bd3e27}\n.newJob{width:100%;border-radius:5px;padding:5px 7px;background:#ffedbe}\n.newJob .line{width:100%;font-size:12px}\n.saveLabel,footer{font-size:12px;font-weight:610;color:#45606e}\n.saveLabel{text-align:center}\nfooter{margin-top:16px;padding:0 3px}\nfooter>span{gap:7px}\n@container (max-width:530px){\n .mark,.spark{font-size:11px;padding:1px 4px;border-width:1.5px;line-height:1.24;border-radius:4px}\n .mark.tray{font-size:10px}\n .mark.order:not(.dirty),.mark.dock,.mark.bike{padding-bottom:4px}\n .mark i{height:3px}\n}\n@container (max-width:400px){\n .mark,.spark{font-size:10px;padding:1px 3px;letter-spacing:0;border-width:1px}\n .mark.tray{font-size:9px}\n .mark.hot{font-size:9px}\n .mark.order:not(.dirty),.mark.dock,.mark.bike{padding-bottom:3px}\n .mark i{height:2px}\n .mark.order:after{bottom:-5px}\n .mark.match,.mark.over{box-shadow:0 0 0 1px #fff885,0 0 0 2px #145b61}\n}\n@container (max-width:330px){.mark,.spark,.mark.tray,.mark.hot{font-size:9px;padding-left:2px;padding-right:2px}}\n\ndialog{position:fixed;inset:0;margin:auto;width:min(535px,calc(100vw - 26px));max-width:none;max-height:calc(100dvh - 32px);padding:0;color:var(--ink);box-shadow:0 5px 0 var(--ink),0 25px 68px #10213e55;border-width:3px;overflow:hidden}\ndialog::backdrop{background:#132b43a3;backdrop-filter:blur(3px)}\n.box{max-height:calc(100dvh - 42px);display:flex;flex-direction:column}\n.phead{padding:12px 18px;gap:10px;background:#c8efdf;border-bottom:var(--edge);flex:0 0 auto;min-height:54px}\n.phead b{font-size:18px}\n.phead .round{height:31px;min-height:31px;width:31px;border-width:2px;border-radius:7px;box-shadow:0 2px 0 var(--ink)}\n.content{padding:16px 18px 19px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#98b0ae transparent}\n.content p,.tip,.guide p,.stage small,.card small,.sample small,.dispatch small,.priority small,.banner small{font-size:13px;color:var(--fog);line-height:1.55}\n.content h3{font-size:15px;margin:17px 0 10px}\n.tip{margin:9px 0}\n.tip.error{color:#a93321}\n.pocket{display:flex;gap:7px;align-items:center;position:absolute;top:19px;right:68px;font-size:13px;line-height:18px;font-weight:710}\n.pocket .gold{font-size:16px}\n.gold{display:inline-flex;gap:4px;white-space:nowrap;font-weight:780}\n.tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;padding:2px 0 5px;position:sticky;top:-16px;background:var(--paper);box-shadow:0 -10px 0 var(--paper);z-index:1;isolation:isolate}\n.tabs button,.choice{border:1.5px solid #9cb6b2;border-radius:7px;min-height:35px;padding:4px 7px;background:#fafbf2;font-size:14px}\n.tabs button[aria-pressed=true],.choice[aria-pressed=true]{background:#bcebd9;border-color:var(--ink);box-shadow:inset 0 -2px 0 #639d8b}\n.card,.priority,.sample,.dispatch{padding:12px;margin-top:10px;border:1.5px solid #afc1bf;background:#fffefa;border-radius:11px}\n.card .row{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:10px;align-items:center}\n.pict{color:var(--swatch);height:42px;display:grid;place-items:center;background:#eef6eb;border-radius:8px;border:1px solid #c0d2c6}\n.card strong{display:inline-flex;gap:8px;align-items:center;font-size:15px}\n.rank{display:inline-flex;gap:3px;align-items:center}\n.rank i{background:#e0e5db;width:10px;height:7px;border-radius:2px;border:1px solid #91a3a8}\n.rank .on{background:#ffcb46;border-color:#906d30}\n.body small,.offer small,.banner small,.stage small,.perks small,.sample small,.priority small,.skills small{display:block}\n.body small,.offer small{font-size:12px}\n.body p{margin-top:3px;color:var(--ink2);font-weight:590}\n.offer{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}\n.offer small{max-width:104px}\n.offer .choice{font-size:12px;min-height:28px;padding:2px 8px}\n.maxed{display:inline-flex;gap:3px;align-items:center;color:var(--sea);font-size:13px;font-weight:740;min-width:75px;justify-content:center}\n.buy,.solid,.plain{font-size:14px;padding:6px 13px;min-height:37px;background:var(--sun)}\n.buy{padding:5px 9px;min-width:98px;min-height:34px;font-size:13px}\n.buy[disabled]{background:#eceee9;border-color:#c3cbc7;box-shadow:none;color:#607179}\n.plain{background:#f7f9ed}\n.danger{color:#9e3929}\n.skills,.priority>div,.perks{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}\n.skills .choice,.perks button{display:block;white-space:normal;padding:10px;text-align:left}\n.skills small,.perks small{margin-top:4px;font-size:12px;color:#415867;font-weight:560}\n.priority>div,.perks{grid-template-columns:repeat(3,1fr)}\n.priority small{margin-top:7px}\n.priority strong{font-size:14px}\n.dispatch{background:#fff0c4;border-color:#cb9e4e}\n.heading strong{font-size:15px}\n.pack{display:flex;flex-wrap:wrap;gap:6px;margin:11px 0}\n.pack span{display:inline-flex;background:var(--paper);font-size:13px;align-items:center;font-weight:650;border:1px solid #c6b77e;border-radius:6px;padding:4px 8px}\n.pack .next{border-color:var(--ink);color:var(--ink)}\n.pack .packed{text-decoration:line-through;color:#58675a}\n.opts{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:flex-end;margin-top:14px;padding:0 0 4px}\n.opts.first{margin:16px 0;justify-content:flex-start}\n.opts.last{margin-top:18px}\n.banner{padding:12px;display:flex;align-items:center;gap:12px;background:#ffefbe;border-radius:10px}\n.banner b{display:block;margin:0 0 4px}\n.banner small{color:#485564}\n.banner.slim{padding:10px;margin-top:6px}\n.scenes{display:grid;gap:10px;margin-top:14px}\n.sample{display:grid;grid-template-columns:125px 1fr 22px;gap:12px;text-align:left;white-space:normal;line-height:1.45;margin:0;transition:background-color .2s}\n.sample canvas{pointer-events:none;width:100%;max-height:99px;border-radius:6px;border:2px solid var(--ink);object-fit:cover}\n.sample strong{display:block;font-size:15px}\n.sample>span>span{display:block;font-size:13px;font-weight:580;margin-top:4px}\n.stage{display:grid;grid-template-columns:26px 1fr 64px;gap:10px;align-items:center;border-bottom:1px dashed var(--line);padding:11px 9px}\n.stage>span{font-family:ui-monospace,monospace;font-size:16px;font-weight:850;color:#487583}\n.stage>div:last-child{text-align:right}\n.stage.here{background:#dbf1e6;border-radius:7px}\n.stage strong{font-size:14px}\n.stage small{margin-top:3px;font-size:12px}\n.guide article{display:flex;gap:12px;align-items:flex-start;padding:12px 2px;border-bottom:1px dashed var(--line)}\n.guide article:first-child{padding-top:0}\n.guide article>span{display:grid;place-items:center;width:37px;height:37px;flex-shrink:0;background:#e2f0e6;color:#1d695d;border-radius:7px}\n.guide p{margin-top:4px}\n.record{font-size:13px;min-height:32px;gap:5px;border-bottom:1px dashed var(--line)}\n.record span{color:#415961}\n.record strong{white-space:nowrap}\n.facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 18px;margin:12px 0}\n.facts .record{min-height:35px}\n.summary{padding:12px 15px;background:#fff1c2;border-radius:9px}\n.summary>div{display:flex;align-items:center;justify-content:space-between;gap:5px}\n.summary h2{font-size:18px}\n.summary .stars{font-size:23px;letter-spacing:2px}\n.summary p{margin-top:6px;color:#43566a}\n.review{gap:6px;margin-top:14px}\n.review .meter{height:6px}\n.perks button{border:var(--edge);border-radius:9px;background:#ffebaf;box-shadow:0 3px 0 var(--ink)}\n.perks button:nth-child(2){background:#bdeedb}\n.perks button:nth-child(3){background:#cde6fd}\n.perks strong{display:block;margin-top:4px;font-size:14px}\n.notice{position:fixed;z-index:5;bottom:calc(20px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);padding:9px 15px;max-width:90%;color:#fffbea;background:var(--ink);box-shadow:0 3px 0 var(--shadow);font-size:14px;border-radius:9px;text-align:center;pointer-events:none}\n@media (hover:hover){\n .round:hover,.plain:hover,.drop:hover,.sample:hover,.newJob:hover,.tabs button:hover,.choice:hover:not(:disabled){background:#fff0c1}\n .try:hover,.solid:hover,.power:hover,.buy:not(:disabled):hover,.shortcuts button:hover,.perks button:hover{transform:translateY(-2px);filter:brightness(1.04)}\n .link:hover{text-decoration:underline;text-underline-offset:3px}\n .money:hover,.hire:hover{filter:brightness(.95)}\n}\n:is(.round,.try,.solid,.plain,.power,.drop,.shortcuts button,.buy,.perks button):not(:disabled):active{box-shadow:0 0 0 var(--ink);transform:translateY(2px)}\n@media (max-height:820px) and (min-width:851px){\n #sea{--overhead:241px;--column:282px;--gap:15px;padding:12px 17px}\n header{margin-bottom:10px;min-height:46px}\n .ceiling{min-height:45px;padding:6px 12px 11px}\n .console{min-height:76px;padding:9px 12px 12px}\n .advice{font-size:12px}\n aside{gap:11px}\n .ticket{padding:11px 14px}\n .sectiontop{margin-bottom:7px}\n .targets{gap:7px}\n .shortcuts{gap:7px;margin-bottom:12px}\n .shortcuts button{height:53px}\n .roster{padding-top:8px}\n footer{margin-top:12px}\n}\n@media (min-width:851px) and (max-height:690px){\n #sea{--overhead:197px;--gap:12px;padding:9px 14px}\n header{margin-bottom:9px;min-height:42px}\n .console{min-height:70px;padding:7px 10px 9px}\n .instruction{gap:8px}\n .carry{width:36px;height:38px}\n .headline{font-size:14px}\n .actions{gap:5px}\n .power,.drop{padding:0 8px;min-height:34px}\n .power{min-width:70px}\n .ceiling{min-height:40px;padding:5px 10px 9px}\n aside{gap:9px}\n .ticket{padding:9px 12px}\n footer{display:none}\n}\n@media (max-width:960px) and (min-width:851px){\n #sea{--column:267px;--gap:12px;padding-inline:14px}\n .ticket{padding-inline:12px}\n .numbers{gap:11px}\n}\n@media (max-width:850px){\n #sea{align-items:flex-start;padding:12px max(12px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));--gap:13px}\n .shell{width:min(100%,696px)}\n header{margin-bottom:11px;gap:9px}\n .identity{gap:7px}\n .identity img{width:35px;height:35px}\n h1{font-size:19px;gap:5px}\n .subtitle{letter-spacing:1.3px}\n .numbers{padding:4px 9px 4px 4px;gap:10px}\n .numbers .money{min-width:75px}\n .numbers>*{font-size:15px;gap:4px}\n .money svg,.numbers small{display:none}\n .toolbox{gap:7px}\n .round{height:34px;min-height:34px;width:34px}\n .try{min-height:34px;padding:0 10px}\n main{grid-template-columns:minmax(0,1fr)}\n .game{border-width:2px}\n aside{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}\n .ticket{padding:12px}\n .board,.saveLabel{grid-column:1/-1}\n .saveLabel{padding-top:4px}\n .requests{min-height:unset}\n footer{display:none}\n}\n@media (max-width:630px){\n #sea{padding-top:max(9px,env(safe-area-inset-top));padding-inline:max(8px,env(safe-area-inset-left)) max(8px,env(safe-area-inset-right))}\n header{flex-wrap:wrap;margin-bottom:10px;gap:10px 5px}\n .identity{order:1}\n .toolbox{order:2}\n .numbers{width:100%;order:3;justify-content:space-between;gap:10px;padding:4px 14px 4px 5px;border-radius:10px;box-shadow:0 2px 0 var(--shadow)}\n .numbers small,.money svg{display:block}\n .numbers .money{min-width:96px}\n .numbers>*{height:27px}\n .numbers .money img{width:20px;height:20px}\n .ceiling{min-height:41px;padding:6px 10px 11px}\n .title{font-size:15px}\n .phase{font-size:12px;padding:2px 6px}\n .area{display:none}\n .day,.ticker{gap:7px}\n .ticker b{font-size:15px;gap:3px}\n .ticker b svg{width:16px;height:16px}\n .console{min-height:74px;padding:9px 10px 10px;gap:8px}\n .carry{width:34px;height:36px}\n .carry img,.carry svg{width:26px;height:26px}\n .headline{font-size:14px}\n .advice{font-size:12px;line-height:1.4}\n .actions,.instruction{gap:6px}\n .power,.drop{padding:0 7px;min-height:34px;font-size:13px}\n .power{min-width:66px}\n .ticket,.game{border-radius:11px}\n aside{grid-template-columns:minmax(0,1fr);gap:11px}\n .ticket{padding:10px 12px}\n .shop{order:-2}\n .shop .sectiontop{display:none}\n .shortcuts{margin:0}\n .shortcuts button{height:43px;flex-direction:row;gap:4px}\n .shortcuts button svg{width:18px;height:18px}\n .roster{margin-top:11px;padding-top:8px}\n .hire small{display:inline;font-size:12px;margin-left:9px}\n .hire img{width:25px;height:25px}\n .workers{display:flex;flex-wrap:wrap;gap:5px 12px}\n .workers small{display:none}\n .targets{gap:6px}\n .sectiontop{min-height:22px;margin-bottom:7px}\n .sectiontop>strong{font-size:15px}\n .board .sectiontop{margin-bottom:5px}\n .headline{line-height:1.25}\n .notice{font-size:13px;width:max-content}\n}\n@media (max-width:480px){\n .box{max-height:calc(100dvh - 26px)}\n dialog{width:calc(100vw - 16px);border-width:2px;max-height:calc(100dvh - 20px)}\n .phead{padding:9px 12px}\n .phead b{font-size:16px}\n .content{padding:12px 11px 16px}\n .pocket{right:56px;top:16px}\n .tabs{top:-12px;gap:4px}\n .tabs button{font-size:13px;padding:4px 3px;gap:3px}\n .card,.priority,.sample,.dispatch{padding:9px}\n .card .row{grid-template-columns:1fr auto;gap:6px}\n .pict{display:none}\n .buy{min-width:88px;padding:5px 7px}\n .offer small{max-width:88px;font-size:11px}\n .facts{gap:1px 10px}\n .record{font-size:12px}\n .perks{gap:6px}\n .perks button{padding:8px 6px}\n .sample{grid-template-columns:94px 1fr 15px;gap:8px}\n .sample small,.sample>span>span{font-size:12px}\n .sample>svg{width:15px}\n .summary{padding:10px}\n .summary h2{font-size:16px}\n .plain,.solid{font-size:13px;padding:6px 10px}\n .identity img{width:30px;height:30px}\n .identity{gap:6px}\n .subtitle{font-size:9px;letter-spacing:1.25px}\n h1{font-size:17px;letter-spacing:0}\n h1 span{font-size:11px;padding:0 4px}\n .carry{display:none}\n .actions:has(.drop:not([hidden])){flex-direction:column-reverse;gap:6px}\n .actions:has(.drop:not([hidden])) button{width:68px;min-height:29px}\n}\n@media (max-width:374px){\n .identity>img,.subtitle,.load{display:none}\n h1{font-size:16px}\n .toolbox{gap:5px}\n .round{width:31px;min-height:32px;height:32px}\n .try{padding-inline:8px;min-height:32px;font-size:13px}\n .shortcuts{gap:6px}\n .shortcuts button{flex-direction:column;gap:0;height:47px;padding:3px}\n .hire small{font-size:11px;margin-left:6px}\n .card p,.card small{font-size:12px}\n .facts{grid-template-columns:1fr}\n .sample{grid-template-columns:74px 1fr}\n .sample>svg,.tabs svg{display:none}\n .perks strong{font-size:13px}\n .perks small{font-size:11px}\n .content h3{font-size:14px}\n}\n@media (min-width:615px) and (max-width:850px) and (min-height:521px) and (max-height:820px) and (orientation:landscape){\n .shell{width:min(100%,calc((100dvh - 159px)*320 / var(--room-h) + 256px))}\n main{grid-template-columns:minmax(0,1fr) 232px}\n .ceiling{padding:5px 9px 10px;min-height:40px}\n .area,.carry,.workers small,.hire img,.load{display:none}\n .title,.ticker b{font-size:14px}\n aside{display:flex;gap:9px}\n .ticket{padding:8px 10px}\n .sectiontop{margin-bottom:6px}\n .sectiontop>strong{font-size:14px}\n .shortcuts{gap:6px;margin-bottom:9px}\n .shortcuts button{height:45px;gap:1px;padding:3px;flex-direction:column}\n .shortcuts svg{height:18px}\n .console{padding:6px 8px 9px;min-height:70px}\n .headline{font-size:13px}\n .actions{flex-direction:column-reverse;gap:5px}\n .actions button{min-height:28px;min-width:60px;font-size:13px;padding-inline:6px}\n .goalLine,.advice,.saveLabel,.line,.newJob .line{font-size:12px}\n .targets{gap:5px}\n .board{grid-column:auto}\n}\n@media (max-height:520px) and (min-width:615px) and (orientation:landscape){\n #sea{align-items:start;padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 12px max(10px,env(safe-area-inset-left))}\n .shell{width:min(100%,810px)}\n header{margin-bottom:8px;min-height:32px}\n .identity img,.identity .subtitle,.money svg,.numbers small,.area,.load,.carry,footer,.roster,.shop .sectiontop,.saveLabel{display:none}\n .identity h1{font-size:16px;gap:5px}\n .round,.try{height:30px;min-height:30px;margin:0}\n .round{width:30px}\n .try{padding-inline:8px}\n .numbers{width:auto;order:0;padding:1px 9px 1px 3px;gap:8px}\n .identity,.toolbox{order:0}\n .numbers>*{height:24px;font-size:13px}\n .money img{width:18px;height:18px}\n .numbers .money{min-width:58px}\n main{display:grid;grid-template-columns:minmax(0,min(65%,max(276px,calc((100dvh - 91px)*320 / var(--room-h))))) minmax(0,1fr);gap:10px;justify-content:center;position:relative}\n .ceiling{padding:2px 8px 6px;min-height:30px}\n .title,.ticker b{font-size:13px}\n .phase{padding:1px 6px;font-size:11px}\n .game{overflow:visible;border-width:2px}\n .scene{border-radius:0 0 10px 10px}\n .console{position:absolute;top:-2px;left:calc(100% + 13px);width:calc(min(100vw - max(10px,env(safe-area-inset-left)) - max(10px,env(safe-area-inset-right)),810px) - 100% - 14px);padding:6px 8px 9px;gap:4px;min-height:68px;border:var(--edge);background:var(--paper);border-radius:10px;z-index:2}\n .headline{font-size:12px}\n .advice{font-size:11px;margin:0}\n .actions{flex-direction:column-reverse;gap:5px}\n .actions button{min-width:58px;min-height:27px;font-size:12px;padding:0 6px}\n .actions button svg{width:14px}\n aside{display:flex;margin-top:84px;gap:8px}\n .shop{order:-1}\n .shortcuts{margin:0;gap:5px}\n .shortcuts button{height:34px;flex-direction:row;font-size:12px;gap:3px;padding:0}\n .shortcuts button svg{width:15px}\n .ticket{padding:7px 10px}\n .targets{gap:3px}\n .goalLine,.link,.line,.lost{font-size:12px}\n .sectiontop{margin-bottom:3px;min-height:19px}\n .sectiontop>strong{font-size:13px}\n .meter{height:4px;margin:3px 0 0}\n .requests{min-height:auto}\n .requests .line{min-height:19px}\n}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n.mark.featured{background:#fff3a9;box-shadow:0 0 0 2px #ffb925,0 3px 0 #a15b43}\n.feature,.chalk>div{display:flex;justify-content:space-between;align-items:center;gap:6px}\n.feature{margin-top:10px;border-top:1px dashed #c8d6cf;padding-top:9px;color:#396563;font-size:12px;font-weight:650}\n.feature .choice{font-size:12px;min-height:30px;padding:3px 9px}\n.feature .choice[aria-pressed=true]{box-shadow:none;background:#ffe387}\n.feature .choice:disabled{opacity:.5}\n.chalk{background:#e5f4e7;border-radius:9px;border:1.5px solid #91b8af;padding:11px;margin-top:8px}\n.chalk b{font-size:13px;color:#166b63}\n.chalk .flags{margin:9px 0;gap:5px}\n.flags span{padding:4px;border-radius:6px;text-align:center;flex:1;filter:grayscale(.85);background:#ffffff90;border:1px solid #c2d3c9}\n.flags span.lit{background:var(--dish);filter:none;border-color:#243749}\n.flags small{display:block;font-size:12px}\n.flags .lit small{color:white}\n.flags img{margin:auto}\n@media (max-width:480px){\n .pict.food{display:grid;width:29px;height:29px}\n .pict.food img{width:27px;height:27px}\n .card .row:has(.food){grid-template-columns:29px 1fr auto;align-items:start}\n .chalk p,.feature span,.feature button.choice{font-size:12px}\n .feature button.choice{padding-inline:6px}\n}\n@media (max-width:350px){.pict.food{display:none}.card .row:has(.food){grid-template-columns:1fr auto}}\n@media (min-width:631px){.workers span{gap:2px}.workers span img{margin-right:1px}}\n"
const NightTry=[{"version":9,"seed":3325907574,"round":1,"t":45.59999999999997,"played":195.59999999999147,"status":"open","serial":24,"next":1.0877666260374435,"queue":[],"bestQueue":3,"hero":{"role":"hero","p":[160,219],"walking":false,"f":2,"hand":null,"job":null,"block":"","wait":0,"done":0,"skill":0},"crew":[{"role":"cleaner","p":[76,92],"walking":false,"f":1,"hand":null,"job":null,"block":"","wait":0.18666666666666668,"done":21,"skill":0},{"role":"waiter","p":[211.38191434930948,101.15459518044366],"walking":false,"f":-1,"hand":null,"job":null,"block":"","wait":0,"done":19,"skill":0}],"tables":[{"i":0,"s":"pay","t":0.6666666666666666,"n":23,"dish":1,"tip":7,"quality":0,"limit":19,"tea":false,"served":true,"kind":0,"special":false,"won":false},{"i":1,"s":"wait","t":6.366666666666654,"n":24,"dish":1,"tip":0,"quality":0,"limit":41,"tea":false,"served":false,"kind":2,"special":false,"won":false},{"i":2,"s":"empty","t":9.966666666666642,"n":0,"dish":0,"tip":0,"quality":0,"limit":0,"tea":false,"served":false,"kind":0,"special":false,"won":false},{"i":3,"s":"empty","t":2.8999999999999995,"n":0,"dish":0,"tip":0,"quality":0,"limit":0,"tea":false,"served":false,"kind":0,"special":false,"won":false}],"coins":203,"earned":599,"spent":431,"orders":17,"oldStars":0,"ratings":[2,0,0,0,0,0],"reports":[{"round":0,"stars":2,"sold":12,"lost":3,"sales":429}],"chain":5,"record":12,"reputation":100,"lost":3,"served":[11,6,0,0,0],"menu":[1,1,0,0,0],"active":[true,true,false,false,false],"special":-1,"fans":[0,0,0,0,0],"lv":{"cleaner":1,"waiter":1,"chef":0,"courier":0,"floor":1,"wok":1,"shoes":0,"machine":0,"shade":0,"delivery":0},"cool":0,"dash":0,"work":null,"pan":null,"pass":[],"reserve":"room","shift":{"sold":5,"room":4,"manual":5,"missed":0,"late":0,"declined":0,"boat":1,"delivery":0,"boxes":0,"best":5,"perfect":5,"cleaned":4,"closing":0,"featured":0,"sales":170,"bonus":0,"spent":97,"types":3},"boost":"prep","last":[{"kind":"dock","d":0,"total":36,"tip":17},{"kind":"room","d":1,"total":31,"tip":14},{"kind":"room","d":0,"total":39,"tip":20},{"kind":"room","d":0,"total":33,"tip":14},{"kind":"room","d":1,"total":31,"tip":14},{"kind":"room","d":1,"total":34,"tip":17},{"kind":"room","d":0,"total":33,"tip":14},{"kind":"room","d":0,"total":33,"tip":14}],"ferry":{"trip":1,"left":31.366666666667374,"delivered":1,"items":[0,0,1],"best":1,"total":1},"delivery":{"delay":0,"count":0,"failed":0,"done":0,"job":null},"flags":{"rush":0,"group":0,"delay":0},"recent":[{"kind":"queue","count":1,"clock":129},{"kind":"queue","count":1,"clock":86},{"kind":"queue","count":1,"clock":66}],"stageBonus":0},{"version":9,"seed":1448993969,"round":2,"t":99.7999999999969,"played":429.8000000001263,"status":"open","serial":61,"next":3.485632932937417,"queue":[{"n":61,"kind":0,"dish":1,"special":false,"left":12.633333333333198}],"bestQueue":3,"hero":{"role":"hero","p":[129,124],"walking":false,"f":-1,"hand":null,"job":null,"block":"","wait":0,"done":0,"skill":0},"crew":[{"role":"cleaner","p":[191,176],"walking":false,"f":1,"hand":null,"job":null,"block":"","wait":0,"done":49,"skill":0},{"role":"waiter","p":[170.5226366525171,99.80424583494133],"walking":false,"f":-1,"hand":null,"job":null,"block":"","wait":0,"done":88,"skill":0},{"role":"chef","p":[203,69],"walking":false,"f":-1,"hand":null,"job":null,"block":"","wait":0,"done":25,"skill":0}],"tables":[{"i":0,"s":"eat","t":4.199999999999995,"n":57,"dish":1,"tip":7,"quality":0,"limit":0,"tea":false,"served":true,"kind":0,"special":false,"won":false},{"i":1,"s":"wait","t":4.966666666666659,"n":60,"dish":0,"tip":0,"quality":0,"limit":29,"tea":false,"served":false,"kind":1,"special":false,"won":false},{"i":2,"s":"dirty","t":1.3000000000000007,"n":55,"dish":1,"tip":8,"quality":0,"limit":0,"tea":false,"served":false,"kind":1,"special":false,"won":false},{"i":3,"s":"dirty","t":2.500000000000001,"n":52,"dish":2,"tip":4,"quality":7,"limit":0,"tea":false,"served":true,"kind":2,"special":false,"won":false},{"i":4,"s":"pay","t":1.7666666666666688,"n":58,"dish":2,"tip":7,"quality":0,"limit":19,"tea":false,"served":false,"kind":0,"special":false,"won":false},{"i":5,"s":"wait","t":7.0999999999999845,"n":59,"dish":0,"tip":0,"quality":0,"limit":33,"tea":false,"served":false,"kind":0,"special":false,"won":false}],"coins":70,"earned":1861,"spent":1826,"orders":56,"oldStars":0,"ratings":[2,2,0,0,0,0],"reports":[{"round":1,"stars":2,"sold":27,"lost":4,"sales":878},{"round":0,"stars":2,"sold":12,"lost":3,"sales":429}],"chain":2,"record":12,"reputation":100,"lost":8,"served":[30,20,6,0,0],"menu":[1,1,1,0,0],"active":[true,true,true,false,false],"special":-1,"fans":[0,0,0,0,0],"lv":{"cleaner":2,"waiter":2,"chef":2,"courier":0,"floor":2,"wok":1,"shoes":0,"machine":0,"shade":0,"delivery":1},"cool":0,"dash":0,"work":null,"pan":null,"pass":[{"dish":1,"raw":false,"quality":0,"by":"chef","age":4.899999999999992}],"reserve":"room","shift":{"sold":17,"room":11,"manual":9,"missed":0,"late":0,"declined":1,"boat":2,"delivery":4,"boxes":4,"best":9,"perfect":2,"cleaned":9,"closing":0,"featured":0,"sales":554,"bonus":0,"spent":648,"types":7},"boost":"prep","last":[{"kind":"room","d":1,"total":25,"tip":8},{"kind":"room","d":2,"total":39,"tip":11},{"kind":"room","d":0,"total":32,"tip":13},{"kind":"room","d":0,"total":26,"tip":7},{"kind":"bike","d":1,"total":31,"tip":14},{"kind":"dock","d":2,"total":38,"tip":10},{"kind":"room","d":1,"total":24,"tip":7},{"kind":"dock","d":2,"total":38,"tip":10}],"ferry":{"trip":1,"left":0,"delivered":2,"items":[2,2,2],"best":3,"total":8},"delivery":{"delay":0,"count":6,"failed":1,"done":4,"job":{"status":"offer","order":6,"items":[1],"place":2,"packed":0,"period":19,"left":0,"extra":8}},"flags":{"rush":0,"group":0,"delay":1.1},"recent":[{"kind":"expired","count":1,"clock":92},{"kind":"queue","count":1,"clock":75},{"kind":"queue","count":1,"clock":154},{"kind":"queue","count":1,"clock":83},{"kind":"queue","count":1,"clock":77},{"kind":"queue","count":1,"clock":72},{"kind":"queue","count":1,"clock":129},{"kind":"queue","count":1,"clock":86}],"stageBonus":0},{"version":9,"seed":1510899902,"round":5,"t":62.099999999999035,"played":977.0999999997687,"status":"open","serial":182,"next":2.941500450952693,"queue":[],"bestQueue":3,"hero":{"role":"hero","p":[174.80671641257769,160.495265852043],"walking":false,"f":-1,"hand":null,"job":null,"block":"","wait":0,"done":0,"skill":0},"crew":[{"role":"cleaner","p":[129,176],"walking":false,"f":-1,"hand":null,"job":null,"block":"","wait":0,"done":131,"skill":0},{"role":"waiter","p":[61,176],"walking":false,"f":-1,"hand":{"dish":3,"raw":false,"quality":0,"by":"chef","age":2.066666666666669},"job":null,"block":"","wait":0,"done":343,"skill":0},{"role":"chef","p":[203,69],"walking":false,"f":-1,"hand":null,"job":null,"block":"","wait":0.22,"done":123,"skill":0},{"role":"courier","p":[235,265],"walking":false,"f":1,"hand":null,"job":null,"block":"","wait":0.0866666666666667,"done":5,"skill":0}],"tables":[{"i":0,"s":"ask","t":7.433333333333317,"n":176,"dish":1,"tip":0,"quality":0,"limit":32,"tea":false,"served":false,"kind":2,"special":false,"won":false},{"i":1,"s":"pay","t":4.133333333333328,"n":173,"dish":4,"tip":7,"quality":0,"limit":23,"tea":false,"served":false,"kind":0,"special":false,"won":false},{"i":2,"s":"dirty","t":2.033333333333336,"n":172,"dish":4,"tip":13,"quality":0,"limit":0,"tea":false,"served":false,"kind":2,"special":false,"won":false},{"i":3,"s":"eat","t":4.466666666666661,"n":174,"dish":3,"tip":7,"quality":0,"limit":0,"tea":false,"served":false,"kind":0,"special":false,"won":false},{"i":4,"s":"ask","t":1.5666666666666682,"n":177,"dish":0,"tip":0,"quality":0,"limit":26,"tea":false,"served":false,"kind":0,"special":false,"won":false},{"i":5,"s":"wait","t":8.69999999999998,"n":175,"dish":3,"tip":0,"quality":0,"limit":26,"tea":false,"served":false,"kind":1,"special":false,"won":false},{"i":6,"s":"ask","t":1.3333333333333341,"n":178,"dish":0,"tip":0,"quality":0,"limit":26,"tea":false,"served":false,"kind":0,"special":false,"won":false},{"i":7,"s":"ask","t":0.4333333333333333,"n":179,"dish":2,"tip":0,"quality":0,"limit":26,"tea":false,"served":false,"kind":0,"special":false,"won":false},{"i":8,"s":"walk","t":1.466666666666668,"n":180,"dish":1,"tip":0,"quality":0,"limit":0,"tea":false,"served":false,"kind":1,"special":false,"won":false},{"i":9,"s":"walk","t":0.3333333333333333,"n":181,"dish":0,"tip":0,"quality":0,"limit":0,"tea":false,"served":false,"kind":0,"special":false,"won":false},{"i":10,"s":"walk","t":0.16666666666666666,"n":182,"dish":1,"tip":0,"quality":0,"limit":0,"tea":false,"served":false,"kind":0,"special":false,"won":false},{"i":11,"s":"empty","t":62.099999999999035,"n":0,"dish":0,"tip":0,"quality":0,"limit":0,"tea":false,"served":false,"kind":0,"special":false,"won":false}],"coins":1669,"earned":8484,"spent":6850,"orders":193,"oldStars":0,"ratings":[2,2,3,3,2,0],"reports":[{"round":4,"stars":2,"sold":52,"lost":6,"sales":2921},{"round":3,"stars":3,"sold":50,"lost":1,"sales":2129},{"round":2,"stars":3,"sold":37,"lost":1,"sales":1337},{"round":1,"stars":2,"sold":27,"lost":4,"sales":878},{"round":0,"stars":2,"sold":12,"lost":3,"sales":429}],"chain":11,"record":30,"reputation":100,"lost":15,"served":[57,48,35,29,24],"menu":[1,1,1,1,1],"active":[true,true,true,true,true],"special":-1,"fans":[0,0,0,0,0],"lv":{"cleaner":3,"waiter":3,"chef":3,"courier":2,"floor":5,"wok":2,"shoes":2,"machine":2,"shade":1,"delivery":1},"cool":0.29999999999999893,"dash":0,"work":null,"pan":null,"pass":[],"reserve":"room","shift":{"sold":15,"room":9,"manual":7,"missed":0,"late":0,"declined":0,"boat":2,"delivery":4,"boxes":4,"best":11,"perfect":3,"cleaned":8,"closing":0,"featured":0,"sales":790,"bonus":0,"spent":190,"types":31},"boost":"prep","last":[{"kind":"bike","d":4,"total":74,"tip":21},{"kind":"room","d":4,"total":70,"tip":17},{"kind":"dock","d":3,"total":48,"tip":10},{"kind":"room","d":4,"total":64,"tip":11},{"kind":"bike","d":4,"total":67,"tip":14},{"kind":"room","d":0,"total":37,"tip":11},{"kind":"dock","d":2,"total":52,"tip":17},{"kind":"room","d":3,"total":49,"tip":11}],"ferry":{"trip":1,"left":14.866666666666616,"delivered":2,"items":[2,3,4],"best":3,"total":24},"delivery":{"delay":4.3666666666666725,"count":35,"failed":4,"done":29,"job":null},"flags":{"rush":1,"group":3,"delay":0.7999999999999999},"recent":[{"kind":"left","count":9,"clock":191},{"kind":"queue","count":1,"clock":189},{"kind":"left","count":8,"clock":182},{"kind":"queue","count":1,"clock":181},{"kind":"expired","count":1,"clock":91},{"kind":"queue","count":1,"clock":88},{"kind":"queue","count":1,"clock":81},{"kind":"queue","count":1,"clock":73}],"stageBonus":0}]
/* Mounted in its own shadow tree. The chef's cash and every save slot live
   entirely on this device, separate from the calendar and the original shop. */
function mountMarket(host,{slot='liam.nightmarket.v9',onExit=null}={}){
 const G=NightMarket,root=host.shadowRoot||host.attachShadow({mode:'open'})
 const $=selector=>root.querySelector(selector),all=selector=>[...root.querySelectorAll(selector)]
 const stopController=new AbortController(),listen=(el,evt,fn,opt={})=>el.addEventListener(evt,fn,{...opt,signal:stopController.signal})
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
 let available=true,conflict=false,previous='',stamp=-5,unreadable=false
 function read(k){try{return localStorage.getItem(k)||''}catch{available=false;return ''}}
 function write(k,v){try{localStorage.setItem(k,v);return true}catch{available=false;return false}}
 const original=read(slot)
 let g=G.unpack(original)||G.store(),i=G.controls(),paused='',panel='crew',pending=null
 let training=-1,home=null,hold=false,muted=read(slot+'.sound')!=='on',audio=null,interrupted=false
 let frame=0,time=0,last=0,visible=true,ended=false,hover=null,pointer=null,drag=null
 let lastPaint='',lastFooter='',lastStaff='',lastOrder='',messageTimer=0,lastSave=original
 const keys=new Set()
 if(original&&!G.unpack(original)){
  const recovery=G.unpack(read(slot+'.previous'))
  if(recovery)g=recovery
  unreadable=!write(slot+'.bad',original)
 }
 const icon=(key,n=20)=>{
  const paths={
   exit:'M20 12H4m7-8-8 8 8 8',arrow:'M4 12h16m-7-7 7 7-7 7',close:'M5 5l14 14M5 19 19 5',back:'M3 9h13a5 5 0 0 1 0 10H8M8 4 3 9l5 5',fast:'M4 4l8 8-8 8m9-16 8 8-8 8',
   silent:'M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6',sound:'M11 4 5 9H2v6h3l6 5zM15 8q4 4 0 8m3-11q7 7 0 14',
   pause:'M8 5v14m8-14v14',help:'M7 8c0-6 10-6 10 0 0 4-5 3-5 7m0 3v1',clock:'M9 2h6m-3 1v2M4 14a8 8 0 1 0 16 0 8 8 0 1 0-16 0m8-5v5l3 2',
   plate:'M2 17h20m-18-3a8 8 0 0 1 16 0Zm8-9V3m-3 17h6',bell:'M3 16h18M5 14a7 7 0 1 1 14 0ZM10 3h4m-2 0v3M6 20h12',
   rep:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0m6-3v1m6-1v1m-7 4q4 5 8 0',hand:'M3 13h3l3-2h4l1 2h-4m4 0h3l3-2q2 1 0 3l-6 5H9l-3-2H3m3-5v6M9 5h8m-4-3v6',
   shop:'M3 11v10h18V11M2 10l2-7h16l2 7q-3 4-5 0-2 4-5 0-3 4-5 0-2 4-5 0M8 21v-6h4v6',
   crew:'M6 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M3 20q0-6 7-6t7 6m0-15q6 3 0 6m1 3q4 1 4 6',menu:'M4 3h13q3 0 3 3v15H6q-2 0-2-3zm0 15q0-2 3-2h13M9 8h6M9 12h4',
   box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l9 5v4',boat:'M3 13l9-4 9 4-3 5H6zM7 11V5h10v6M11 5V2m-8 19q2-2 5 0 2-2 4 0 2-2 4 0 2-2 5 0',
   hat:'M6 15q-6-2-3-7 2-3 5-2c0-5 8-5 8 0 6-1 8 7 2 9v6H6zm1 2h10',tea:'M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a3 3 0 0 1 0 6h-2M8 5V2m5 3V2',
   broom:'M17 3 10 12m-2 0 4 3-2 6-8-5zM14 18h7m-8 3h5',bike:'M2 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0m12 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0m-8 0h3l4-10h-4m4 1 1 9M3 5h7v5H3z',
   pan:'M2 12h13q-2 8-9 5t-4-5m12 0 8-6m-16 3V6m4 3V4',shoe:'M4 8l5 1 5 5 6 2q2 0 2 5H3zM4 4h5m4 6 2-2m1 5 2-2',side:'M4 3h16v18H4zM8 7h8v4H8zm0 8h2m4 0h2',
   awning:'M3 9h18L18 3H6zm3 0v12m12-12v12M2 14h20',yes:'M4 12l5 5L20 6',book:'M4 3h16v18l-4-2-4 2-4-2-4 2zM8 8h8m-8 4h6',
   target:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0m5 0a4 4 0 1 0 8 0 4 4 0 0 0-8 0m4 0 9-9',
   file:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',up:'M12 19V5m-6 6 6-6 6 6',mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0Zm7-6v6M6 10h12',trash:'M3 6h18M9 3h6M5 7l2 14h10l2-14M10 11v6m4-6v6'
  }
  if(!paths[key])return Ink.i(key,n)
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${n}" height="${n}" stroke="currentColor" stroke-width="${key==='pause'?4:2}" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${paths[key]}"/></svg>`
 }
 const cash=(v,n=18)=>`<span class="gold">${Ink.i('coin',n)}${v}</span>`
 const btn=(id,title,symbol)=>`<button class="round" data-act="${id}" aria-label="${title}" title="${title}">${icon(symbol)}</button>`
 const flashBtn=(id,title,css='solid')=>`<button type="button" class="${css}" data-act="${id}">${title}</button>`
 const clockText=s=>[Math.floor(Math.max(0,Math.ceil(s))/60),Math.max(0,Math.ceil(s))%60].map(v=>String(v).padStart(2,'0')).join(':')
 const dName=d=>G.dishes[d].short
 const full=d=>G.dishes[d].name
 const roleName=id=>G.products[id].name
 const sprite=(k,n)=>`<img class="pixel" alt="" draggable="false" width="${n}" height="${n}" src="${renderer.portrait(k)}">`
 const tabs=[['crew','伙计','crew'],['upgrade','店面','shop'],['menu','菜单','menu'],['orders','外卖','box']]
 const shortcuts=tabs.map(([k,name,img])=>`<button data-act="manage" data-v="${k}">${icon(img,20)}<span>${name}</span><i hidden></i></button>`).join('')
 root.innerHTML=`<style>${NightStyle}</style>
 <div id="sea" data-world="morning">
  <div class="shell">
   <header>
    <div class="identity">${onExit?btn('exit','回到创作室','exit'):Ink.i('shop',42)}<div><h1>海风小馆<span>夜市篇</span></h1><small class="subtitle">LIAM’S KITCHEN</small></div></div>
    <div class="numbers">
     <button class="money" data-act="ledger" title="账本">${Ink.i('coin',26)}<b class="balance">35</b>${icon('book',15)}</button>
     <span title="本班销量">${icon('plate',20)}<b class="served">0</b><small>份</small></span>
     <span title="口碑（满分 100）" class="reputation">${icon('rep',20)}<b class="rep">84</b></span>
    </div>
    <nav class="toolbox">
     <button class="try" data-act="scenes" aria-label="试玩班次" title="试玩班次 (T)">试班</button>
     ${btn('help','玩法说明','help')}${btn('sound','开关声音',muted?'silent':'sound')}${btn('pause','暂停和存档','pause')}
    </nav>
   </header>
   <main>
    <section class="game">
     <div class="ceiling">
      <div class="day"><span class="phase"></span><b class="title"></b><span class="area"></span></div>
      <div class="ticker"><span class="load"></span><b>${icon('clock',18)}<time></time></b></div>
      <div class="track" aria-hidden="true"><i></i><em></em><em></em></div>
     </div>
     <div class="scene">
      <canvas tabindex="0" aria-label="海风小馆营业场地。点击走动，拖配料到锅、拖成品到餐桌，双击冲刺。"></canvas>
      <div class="marks" aria-hidden="true"></div><div class="pops" aria-hidden="true"></div>
     </div>
     <div class="console">
      <div class="instruction"><div class="carry"></div><div><b class="headline"></b><span class="advice"></span></div></div>
      <div class="actions"><button data-act="drop" class="drop" hidden title="放回配料或把成品留在出餐台 (Q)">放下</button>
       <button data-act="power" class="power" title="冲刺 / 颠锅 (空格)">${icon('fast')}冲刺</button></div>
     </div>
    </section>
    <aside>
     <section class="ticket plan">
      <div class="sectiontop"><strong>${icon('target',19)}本班目标</strong><button class="link" data-act="stages">六班进度 ${icon('arrow',14)}</button></div>
      <div class="targets"></div>
     </section>
     <section class="ticket shop">
      <div class="sectiontop"><strong>店务</strong><button class="link" data-act="ledger">账本 ${icon('arrow',14)}</button></div>
      <div class="shortcuts">${shortcuts}</div>
      <div class="roster"></div>
     </section>
     <section class="ticket board"><div class="sectiontop"><strong>${icon('bell',19)}店内动静</strong><span class="lost"></span></div><div class="requests"></div></section>
     <div class="saveLabel"></div>
    </aside>
   </main>
   <footer><span>${icon('mouse',16)}<span>点击走动　拖拽备菜和上菜　双击冲刺</span></span><span>WASD 移动　空格 颠锅　B 店务　P 暂停</span></footer>
  </div>
  <dialog aria-labelledby="popTitle">
   <div class="box"><div class="phead"><b id="popTitle"></b>${btn('resume','关闭','close')}</div>
   <div class="content"></div></div>
  </dialog>
  <input type="file" accept="application/json,.json" hidden>
  <div role="status" class="notice" hidden></div>
 </div>`
 const scene=$('.scene'),canvas=$('canvas'),modal=$('dialog'),inner=$('.content'),screen=$('#sea')
 const renderer=makeNightRenderer(canvas,$('.marks'),reduced)
 const text=(q,value)=>{const el=$(q);if(el&&el.textContent!==String(value))el.textContent=value}
 const show=(q,value)=>{const el=$(q);if(el&&el.hidden!==!value)el.hidden=!value}
 function say(s){
  const el=$('.notice')
  clearTimeout(messageTimer);el.hidden=false;el.textContent=s
  messageTimer=setTimeout(()=>{el.hidden=true},2350)
 }
 function label(s){text('.saveLabel',s)}
 function save(force=false){
  if(training>=0){label('试班不存档 · 退出回到自己的小店');return}
  if(!force&&time-stamp<2)return
  stamp=time
  if(conflict||unreadable||!available){label('仅本页保留 · 请在暂停菜单导出存档');return}
  const json=JSON.stringify(g)
  if(json===previous)return
  const fresh=read(slot)
  if(fresh&&fresh!==lastSave){
   conflict=true;label('另一个窗口已更新 · 这页可导出存档')
   say('别处有更新，这一局请先导出存档')
   return
  }
  if(write(slot,json)){previous=lastSave=json;label('本机自动存档　·　店款与火花分开')}
  else label('存储不可用 · 请在暂停里导出进度')
 }
 function unlockAudio(){
  if(muted)return
  try{
   if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)()
   if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{}
 }
 function chime(kind){
  if(!audio||muted)return
  const pattern=({ok:[660],arrive:[528,792],money:[780,1120,1315],bad:[370,294],perfect:[625,791,943,1250],tea:[652,797],pan:[462,628],rush:[525,675,825],ship:[332,495],report:[394,495,594,790],buy:[598,799,995]})[kind]||[550]
  try{for(const [j,hz] of pattern.entries()){
   const osc=audio.createOscillator(),amp=audio.createGain(),now=audio.currentTime+j*.075
   osc.type='triangle';osc.frequency.value=hz
   amp.gain.setValueAtTime(.0001,now);amp.gain.exponentialRampToValueAtTime(.052,now+.012);amp.gain.exponentialRampToValueAtTime(.0001,now+.135)
   osc.connect(amp);amp.connect(audio.destination);osc.start(now);osc.stop(now+.15)
  }}catch{}
 }
 function event(e){
  if(e.kind!=='ok'||e.msg)chime(e.kind)
  if(e.kind==='report')return
  if(e.kind==='perfect'&&e.msg==='锅气 +7')renderer.flip()
  if(!e.msg)return
  const node=document.createElement('span')
  node.className='spark '+e.kind;node.textContent=e.msg
  node.style.left=G.clamp(e.p[0]/G.W*100,14,86)+'%'
  node.style.top=G.clamp((e.p[1]-31)/G.height(g)*100-(e.kind==='perfect'?6:0),8,86)+'%'
  $('.pops').append(node);setTimeout(()=>node.remove(),reduced()?600:1050)
  if(e.kind==='money')save(true)
 }
 function content(){
  const h=g.hero.hand,n=G.boatDish(g),d=G.deliveryDish(g)
  if(g.status==='ready'&&g.round===0&&!g.reports.length)return ['第一桌点了打抛饭','把左边的打抛料拖到炒锅，红帽店主会走过去。','maker']
  if(hold&&training!==-1)return ['试班 · '+G.shift(g).name,['午高峰快到了。第一步走动后开始计时。',d>=0?'外卖已接。开始走动后，先送'+full(d)+'到右下角。':'右下有新外卖。先接单，或先招呼堂食。','十二桌烟火夜。走动前可以先给伙计分工。'][training],'note']
  if(g.status==='ready')return [G.shift(g).name+' · 走动后才计时',G.shift(g).desc,'note']
  if(drag)return [drag.from.title+' → '+(drag.to.title||'落脚点'),'松开鼠标，店主会先取东西，再走到终点。','mouse']
  if(G.canToss(g)&&!g.hero.walking&&!i.path.length){
   const good=G.goodHeat(g)
   return [good?'现在颠锅！锅气 +7':'掌握火候','指针进入绿色时点锅或右边的颠锅键。也可以先去接别桌的单。','pan']
  }
  if(h?.raw){
   const combo=g.menu[4]&&[2,3].includes(h.dish)
   return [h.dish===4?'双拼配料已齐':dName(h.dish)+'料在手里',g.pan?'锅还在忙。可先去接单，或放下配料。':combo?'再拿一份'+dName(h.dish===2?3:2)+'料可做双拼，直接下锅可做单品。':'去中间的炒锅前停一下，或点击炒锅。','dish']
  }
  if(h){
   const places=G.waiting(g,h.dish).map(b=>(b.special&&b.t<=15?'★':'')+(b.i+1)+' 桌')
   if(d===h.dish)places.push('右下外卖窗')
   if(n===h.dish)places.push('正门船客')
   return [full(h.dish)+'出锅'+(h.quality?' · 锅气 +7':''),places.length?'可以送到'+places.join('、')+'。':'暂时没人点，按「放下」存到出餐台。','dish']
  }
  if(G.ready(g))return [full(g.pan.dish)+'好了','拖动炒锅到客人桌上，或走到锅前取餐。','dish']
  const impatient=g.tables.filter(b=>G.urgent(b)).sort((a,b)=>G.patience(a)-G.patience(b))[0]
  if(impatient)return [`${impatient.i+1} 号桌只剩 ${Math.ceil(G.patience(impatient))} 秒`,impatient.s==='wait'?`${full(impatient.dish)}还没上桌。`+(!impatient.tea?'空手去桌边倒茶，能多等 8 秒。':''):impatient.s==='ask'?'请尽快去桌边接单。':'客人急着走，超时只能收到半价。','bell']
  if(g.work)return [g.work.label+'中','停一下，进度条满了就完成。','maker']
  if(g.pan)return [full(g.pan.dish)+'在锅里','不必守锅，可以先接单、收钱或擦桌。','pan']
  if(g.pass.length)return ['出餐台 · '+full(g.pass[Math.max(0,G.freshest(g))].dish),'出餐台在锅右边。拖到桌边会拿对应的菜，久放会撤下。','dish']
  const current=g.tables.find(b=>b.s==='pay'),dirty=g.tables.find(b=>['sweep','dirty'].includes(b.s)),next=G.waiting(g)[0],ask=g.tables.find(b=>b.s==='ask')
  if(current&&!g.lv.waiter)return [`${current.i+1} 号桌准备结账`,'靠近客人收钱，等人离席后擦桌。','coin']
  if(dirty&&!g.lv.cleaner&&(g.queue.length||!next))return [`${dirty.i+1} 号桌待收拾`,dirty.s==='sweep'?'走到地上的饭粒旁打扫，干净后才能接新客人。':'空手停在桌旁擦干净。清洁员能代劳。','broom']
  if(next)return [`${next.i+1} 号桌 · ${full(next.dish)}`,next.dish===4?'先拿虾饭料和菠萝料，两份拿齐再下锅。':'从'+dName(next.dish)+'料台取料，再下锅。也可以直接拖到锅上。','dish']
  if(ask)return [`${ask.i+1} 号桌在等点单`,'走到桌边听客人点什么。','note']
  if(d>=0)return [`外卖 · ${full(d)}`,'做完送到右下角外卖窗口。','box']
  if(n>=0)return [`船餐 · ${full(n)}`,'在倒计时结束前把便当送到正门。','boat']
  return [g.queue.length?'门外还有 '+g.queue.length+' 人':'小馆营业中',g.queue.length?'清理桌面能更快接到下一桌生意。':'客人正在吃饭。可以换设备、教伙计新手艺或准备下一锅。','shop']
 }

 const tabItems=k=>k==='crew'?G.jobs:k==='upgrade'?['floor','wok','shoes','machine','shade']:k==='menu'?G.dishes.map((v,d)=>'menu'+d):['delivery']
 const plateName={room:'堂食',dock:'船餐',bike:'外卖'}
 const meter=(a,b)=>`<div class="meter"><i style="width:${G.clamp(100*a/b,0,100)}%"></i></div>`
 const paintStatus=(s,el)=>{if(el.dataset.status!==s)el.dataset.status=s}
 function goals(){
  const m=G.marks(g)
  return m.goals.map((v,j)=>`<div class="goal ${v.ok?'met':''}">
    <span class="star">★</span><div><div class="goalLine"><b>${j===2?'流失不超过 '+v.need+' 人':v.name}</b><strong>${j===2?v.now+' 人':v.now+' / '+v.need}</strong></div>
    ${j===0?meter(v.now,v.need)+'<small>'+v.help+'</small>':''}</div>
   </div>`).join('')
 }
 const currentCrew=a=>a.job&&a.job.task!=='go'?G.tasks[a.job.task]:'待命'
 function roster(){
  const people=g.crew.map(a=>`<span>${sprite(a.role,19)}${roleName(a.role)} <b>${g.lv[a.role]}</b><small>${currentCrew(a)}</small></span>`).join('')
  if(!people)return `<button class="hire" data-act="manage" data-v="crew">${Ink.i('maker',32)}<span>一个人开店<small>攒到 84 枚能雇清洁员</small></span>${icon('arrow',16)}</button>`
  return `<div class="workers">${people}</div>`
 }
 const line=(symbol,s,q,css='')=>`<div class="line ${css}">${icon(symbol,17)}<span>${s}</span><b>${q}</b></div>`
 function requests(){
  const f=g.ferry,a=g.delivery.job
  let s=''
  if(a){
   const offer=a.status==='offer'
   s+=`<button class="newJob" data-act="manage" data-v="orders">${line('box',offer?'新外卖 · '+a.items.map(dName).join(' + '):'送 '+dName(a.items[a.packed])+' · '+(a.packed+1)+'/'+a.items.length,offer?'接单 ›':Math.ceil(a.left)+' 秒',!offer&&a.left<8?'warn':'')}</button>`
  }
  if(f.left)s+=line('boat','船餐 · '+dName(G.boatDish(g))+'　'+(f.delivered+1)+'/3',Math.ceil(f.left)+' 秒',f.left<8?'warn':'')
  if(g.queue.length)s+=line('crew','门外 '+g.queue.length+' 人',Math.ceil(g.queue[0].left)+' 秒',g.queue[0].left<8?'warn':'')
  if(!s){
   const n=g.tables.filter(b=>['ask','wait','pay','eat','walk'].includes(b.s)).length,dirt=g.tables.filter(b=>['dirty','sweep'].includes(b.s)).length
   s+=line('shop','入座 '+n+' / '+g.tables.length+' 桌',dirt?dirt+' 桌待清理':g.chain?'连送 ×'+g.chain:'排队 0 人')
   if(g.status==='ready'&&g.round===0)s+=line('mouse','走动后开始计时','')
   else if(G.busy(g))s+=line('bell','高峰中','注意耐心条')
   else if(g.lv.delivery)s+=line('box','外卖窗口',g.delivery.delay>0?Math.ceil(g.delivery.delay)+' 秒后来单':'即将打烊')
   else if(g.pass.length)s+=line('plate','出餐台',g.pass.length+' 份')
   else s+=line('pan','完美颠锅',g.shift.perfect+' 次')
  }
  return s
 }
 function hud(force=false){
  const ph=G.shift(g),rate=g.t/ph.span,m=G.marks(g),s=g.shift,a=g.delivery.job
  const stamp=JSON.stringify([g.round,g.lv.floor,G.busy(g),s.sold,s.manual,m.goals[1].now,s.missed,s.declined,g.status,training,hold])
  if(force||lastPaint!==stamp){
   lastPaint=stamp
   screen.dataset.world=ph.tint
   screen.style.setProperty('--room-h',G.height(g))
   screen.toggleAttribute('data-trial',training>=0)
   screen.toggleAttribute('data-busy',G.busy(g))
   text('.phase',training>=0?'试班':'第 '+(g.round%6+1)+' 班')
   text('.title',ph.name)
   text('.area',g.tables.length+' 桌 · '+G.areas[g.lv.floor])
   text('.load',hold||g.status==='ready'?'准备开店':G.busy(g)?'高峰中':ph.span-g.t<=20?'快打烊了':'营业中')
   text('.lost','流失 '+(s.missed+s.declined)+' 人')
   text('.served',s.sold)
   text('.try',training>=0?'回店':'试班')
   $('.try').setAttribute('aria-label',training>=0?'结束试班，回到自己的小店':'试玩班次')
   $('.targets').innerHTML=goals()
  }
  if(ph.span-g.t<=20&&g.status==='open'&&!hold)text('.load','快打烊了')
  $('.track i').style.transform=`scaleX(${rate.toFixed(4)})`
  text('time',clockText(ph.span-g.t));text('.balance',g.coins);text('.rep',g.reputation)
  const staffKey=g.crew.map(v=>v.role+g.lv[v.role]+currentCrew(v)).join('/')
  if(force||staffKey!==lastStaff){lastStaff=staffKey;$('.roster').innerHTML=roster()}
  const orderKey=[a?.status,a?.order,a?.packed,Math.ceil(a?.left||0),g.ferry.delivered,Math.ceil(g.ferry.left),Math.ceil(g.delivery.delay),
   Math.ceil(g.queue[0]?.left||0),g.queue.length,g.chain,g.shift.perfect,g.pass.length,g.status,G.busy(g),...g.tables.map(b=>b.s)].join('/')
  if(force||orderKey!==lastOrder){lastOrder=orderKey;$('.requests').innerHTML=requests()}
  for(const b of all('.shortcuts button')){
   const k=b.dataset.v,hot=k==='orders'&&a?.status==='offer'
   const can=tabItems(k).some(id=>G.product(g,id).ok)
   b.querySelector('i').hidden=!can&&!hot;b.classList.toggle('ring',!!hot)
  }
  const hint=content(),toss=G.canToss(g)&&!i.path.length&&!i.dx&&!i.dy
  const power=toss?'颠锅':g.cool>0?g.cool.toFixed(1)+'s':'冲刺'
  const footer=[...hint,power,toss,G.goodHeat(g),!!g.hero.hand].join('/')
  if(force||footer!==lastFooter){
   lastFooter=footer
   text('.headline',hint[0]);text('.advice',hint[1])
   if($('.carry').dataset.icon!==hint[2]){
    $('.carry').innerHTML=icon(hint[2],30);$('.carry').dataset.icon=hint[2]
   }
   const b=$('.power')
   if(b.dataset.label!==power){b.dataset.label=power;b.innerHTML=icon(toss?'pan':'fast',19)+power}
   paintStatus(toss&&G.goodHeat(g)?'go':toss?'heat':g.cool?'busy':'ready',b)
   show('.drop',!!g.hero.hand)
  }
 }
 let hudAt=-1
 function refresh(full=true){
  renderer.draw(g,i,time,hover,drag)
  if(full||time-hudAt>=.083){hud(full);hudAt=time}
 }
 function moneyBar(){
  return `<div class="pocket">${training>=0?'试班店款':'可用店款'} ${cash(g.coins,21)}</div>`
 }
 const tabsBar=()=>`<nav class="tabs">${tabs.map(([k,n,s])=>`<button data-act="tab" data-v="${k}" aria-pressed="${panel===k}">${icon(s,18)}${n}</button>`).join('')}</nav>`
 const level=(a,b)=>`<span class="rank" aria-label="${a} 级">${Array.from({length:b},(_,j)=>`<i class="${j<a?'on':''}"></i>`).join('')}</span>`
 const toggle=(act,v,name,active,attr='')=>`<button class="choice" data-act="${act}" data-v="${v}" aria-pressed="${active}" ${attr}>${name}</button>`
 function card(id){
  const p=G.product(g,id),lv=p.lv,max=p.price==null,job=G.jobs.includes(id),a=G.crewOf(g,id)
  const meal=id.startsWith('menu'),d=meal?+id[4]:-1,food=G.dishes[d],config=G.products[id],skills=config?.skills
  const cta=job?(lv?'升职':'雇用'):meal?(lv?'升级':'学会'):id==='floor'?'扩建':id==='delivery'&&!lv?'开窗':'升级'
  const detail=meal?
   (lv?`每份 ${G.profit(g,d)} 枚 · ${G.cookTime(g,d).toFixed(1)} 秒 · 已售 ${g.served[d]} 份`:'基础售价 '+food.price+' 枚')+(d===4?' · 虾饭料 + 菠萝料':'')
   :job?(lv?`做了 ${a.done} 件 · ${max?skills[a.skill][0]:['','新手','熟手'][lv]}`:'还没雇用'):id==='floor'?g.tables.length+' 桌 · '+G.areas[lv]:lv?'当前 '+lv+' 级':'未升级'
  const symbol=meal?sprite(d,34):job?sprite(id,36):icon(config.icon,24)
  const info=max&&!meal?config.detail[lv-1]:p.info
  const price=max?`<span class="maxed">${icon('yes',16)}${meal?'招牌':job?'行家':'已满级'}</span>`:
   `<button data-act="buy" data-v="${id}" class="buy" ${p.ok?'':'disabled'} aria-label="${cta}${p.name}，${p.price} 枚">${cta} ${cash(p.price,16)}</button>`
  const why=max?'':p.lock||(!p.ok?'还差 '+(p.price-g.coins)+' 枚':'')
  return `<article class="card" data-item="${id}">
   <div class="row"><div class="pict ${meal||job?'food':''}" style="--swatch:${meal?food.color:'#257777'}">${symbol}</div>
    <div class="body"><strong>${p.name} ${level(lv,meal?3:config.cost.length)}</strong><small>${detail}</small><p>${info}</p></div>
    <div class="offer">${price}${why?`<small>${why}</small>`:''}
    ${meal&&lv?toggle('dish',d,g.active[d]?'在售 · 暂停':'重新上架',g.active[d],g.active[d]&&g.active.filter(Boolean).length===1?'disabled':''):''}</div>
   </div>
   ${meal&&lv>=2?`<div class="feature">
    <span>${G.flag(g,d)?'已挂纪念旗':`招牌好评 ${Math.min(3,g.fans[d])} / 3${lv<3?' · 还差一级':''}`}</span>
    ${toggle('feature',d,g.special===d?'★ 今日推荐 · 撤下':'设为今日推荐',g.special===d,g.active[d]?'':'disabled')}</div>`:''}
   ${job&&max?`<div class="skills">${skills.map(([n,s],j)=>toggle('skill',id+':'+j,`<b>${n}</b><small>${s}</small>`,a.skill===j)).join('')}</div>`:''}
  </article>`
 }
 function ticket(){
  if(!g.lv.delivery)return '<p class="tip">开窗后再决定接不接。可以先备菜，接单后才开始倒计时。外卖送到店内右下角。</p>'
  const a=g.delivery.job
  if(!a)return `<div class="banner slim">${icon('box',27)}<div><b>${g.delivery.delay>0?Math.ceil(g.delivery.delay)+' 秒后再看新订单':'今天的订单接完了'}</b><small>累计准时送达 ${g.delivery.done} 单，超时 ${g.delivery.failed} 单。</small></div></div>`
  const open=a.status==='offer',limit=G.shift(g).span-g.t
  const total=a.items.reduce((n,d)=>n+G.profit(g,d)+6,0)+a.extra+(g.lv.courier===3&&G.crewOf(g,'courier').skill===1?a.items.length*8:0)
  return `<div class="dispatch"><div class="heading"><strong>${icon('bike',20)}${G.locations[a.place]}</strong>${cash(total)}</div>
    <div class="pack">${a.items.map((d,j)=>`<span class="${j<a.packed?'packed':j===a.packed?'next':''}">${j<a.packed?'✓ ':j+1+'. '}${full(d)}</span>`).join('')}</div>
    <p>${open?'接单后 '+a.period+' 秒内送完，整单奖 '+a.extra+' 枚已计入。':'还剩 '+Math.ceil(a.left)+' 秒，下一份送'+full(a.items[a.packed])+'。'}${limit<(open?a.period:a.left)?'离打烊只剩 '+Math.ceil(limit)+' 秒。':''}</p>
    ${open?`<div class="opts">${flashBtn('decline','等下一单','plain')}${flashBtn('accept','接单并回店 '+icon('arrow',17))}</div>`:'<p>按顺序送到右下角。配送员能帮你从出餐台取餐。</p>'}
   </div>`
 }
 function manage(){
  const copy={crew:'靠做事攒经验，用店款升职。升满后可以随时换专长。',upgrade:'扩店能多接客，升级炒锅和轻便鞋能更快出餐。',menu:'上架的菜越多，客人口味越多。停售只影响新订单。',orders:''}
  const choices=`<article class="priority"><strong>出餐台优先留给谁</strong><div>${Object.entries(plateName).map(([k,n])=>toggle('priority',k,n,g.reserve===k)).join('')}</div>
   <small>${({room:'跑堂照常给堂食客人上菜。',dock:'船靠岸时，二厨先做船餐，最后一份留给你送。',bike:'有外卖时先备外卖，配送员可以来取。'})[g.reserve]}</small></article>`
  const flags=`<div class="chalk"><div><strong>${g.special===-1?'今日推荐':full(g.special)+' · 今日推荐'}</strong><b>纪念旗 ${G.flagCount(g)} / 5</b></div>
   <div class="flags">${G.dishes.map((v,j)=>`<span class="${G.flag(g,j)?'lit':''}" style="--dish:${v.color}">${sprite(j,28)}<small>${v.short}</small></span>`).join('')}</div>
   <p>二级菜可设为推荐，新客更爱点。点单后 15 秒内，亲手做或送到带 ★ 的桌子，多赚 8 枚。攒齐三次好评、升满三级，店里会挂起这道菜的旗子。</p></div>`
  return moneyBar()+tabsBar()+(panel==='menu'?flags:'')+(copy[panel]?`<p class="tip">${copy[panel]}</p>`:ticket())+
   (panel==='orders'||panel==='crew'&&g.lv.chef?choices:'')+tabItems(panel).map(card).join('')+
   (panel==='orders'?`<p class="tip">${g.lv.courier?'配送员可以取出餐台上的菜。':'开窗后可以去「伙计」雇一名配送员。'}按时送达有整单奖励，超时会扣 3 点口碑。未接单不扣分。</p>`:'')
 }

 const stars=n=>`<span class="stars" aria-label="${n} 星">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`
 const footerBack=()=>`<div class="opts last">${flashBtn('resume','回到店里 '+icon('arrow',17))}</div>`
 const heroLine=(img,title,desc)=>`<div class="banner">${icon(img,38)}<div><b>${title}</b><small>${desc}</small></div></div>`
 const dataRow=(name,value)=>`<div class="record"><span>${name}</span><strong>${value}</strong></div>`
 function scenes(){
  return `<p class="tip">接手一间开到一半的小店。试班时可以随便花钱，退出就回到自己离开时的进度。</p>
   <div class="scenes">${NightTry.map((a,j)=>`<button class="sample" data-act="trial" data-v="${j}">
    <canvas data-scene="${j}" aria-hidden="true"></canvas>
    <span><strong>${G.shift(a).name}</strong><small>${a.tables.length} 桌 · ${a.crew.length} 名伙计 · 剩 ${clockText(G.shift(a).span-a.t)}</small>
    <span>${['趁高峰前攒钱升级，试试让跑堂帮你上菜。','右下角有一张外卖单。边照顾店里，边抢送餐时间。','灯塔在放烟火。接手满级二厨和跑堂，试试撑过下一波。'][j]}</span></span>${icon('arrow',22)}</button>`).join('')}</div>
    <div class="opts last">${training>=0?flashBtn('home','结束试班','plain'):''}${flashBtn('resume',training>=0?'继续试班':'回到自己的小店')}</div>`
 }
 function stages(){
  return heroLine('shop',G.loop(g)?'第 '+(G.loop(g)+1)+' 轮 · 潮水又涨了':'从海边早市到灯塔烟火夜','六班营业共 19 分钟。达成第一颗星的销量和亲手制作或送餐目标，就能进入下一班。')+
  G.aims.map((a,j)=>`<div class="stage ${j===g.round%6?'here':''}"><span>0${j+1}</span><div><strong>${a.name} · ${clockText(a.span)}</strong><small>${a.desc}</small></div>
   <div>${stars(g.ratings[j])}<small>${a.target+Math.min(12,G.loop(g)*2)} 份起</small></div></div>`).join('')+
  '<p class="tip">店款、菜谱和雇员都能带去下一班。烟火夜过后可以再开一轮，客流会更密，销量要求也会提高。</p>'+footerBack()
 }
 function ledger(){
  const s=g.shift,incidents={queue:'排队客人离开',left:'没等到服务',late:'只付半价',expired:'外卖超时'}
  return heroLine('coin','手头还有 '+g.coins+' 枚','初始 35 枚　累计收入 '+g.earned+'　累计花费 '+g.spent)+
  `<div class="facts">
    ${dataRow('本班收款',cash(s.sales))}${dataRow('本班花费',cash(s.spent))}
    ${dataRow('堂食 / 船餐 / 外卖',s.room+' / '+s.boat+' / '+s.boxes)}
    ${dataRow('本人掌勺或送餐',s.manual+' 份')}
    ${dataRow('堂食流失 / 排队离开',s.missed+' / '+s.declined)}
    ${dataRow('本班快速连送',s.best+' 连')}
    ${dataRow('招牌好评',s.featured+' 份')}${dataRow('纪念旗',G.flagCount(g)+' / 5')}
    ${dataRow('累计销量',g.orders+' 份')}${dataRow('累计营业',clockText(g.played))}
   </div>`+
   (g.last.length?'<h3>最近收款</h3>'+g.last.map(v=>dataRow(plateName[v.kind]+' · '+full(v.d)+(v.tip?'　含加成 '+v.tip:''),cash(v.total))).join(''):'')+
   (g.recent.length?'<h3>最近的遗憾</h3>'+g.recent.map(v=>dataRow(clockText(v.clock)+'　'+incidents[v.kind],v.kind==='left'?v.count+' 号桌':v.kind==='late'?cash(v.count):v.kind==='queue'?'口碑 −2':'口碑 −3')).join(''):'')+
   (g.reports.length?'<h3>过往班次</h3>'+g.reports.map(v=>dataRow(G.aims[v.round%6].name+' · '+v.sold+' 份，流失 '+v.lost+' 人',stars(v.stars))).join(''):'')+
   '<p class="tip">亲手炒或亲自送到桌边、外卖窗、船边都算。堂食在结账后计入销量。结账超时只付半价，不计销量。</p>'+footerBack()
 }
 function help(){
  const list=[
   ['mouse','走到哪里，就在那里干活','点击地板走动，按住空地拖动可以带着店主走。点击客人、桌上的牌子或地面饭粒，店主会走过去接单、收钱、擦桌或扫地。等小进度条走完再走。'],
   ['pan','从第一份打抛饭开始','按住左上方的打抛料，拖到中间炒锅再松手。也可以分两次点击。锅上指针进入绿色时点一下锅，提前出餐，多赚 7 枚。错过也能炒熟。'],
   ['plate','把饭送到同名的餐桌','店主守在锅前会自动端饭。直接点餐桌，或从锅、出餐台拖过去。按「放下」能退回配料、暂存成菜。客人吃完别忘收钱，离席后擦桌，地上有饭粒还要扫。'],
   ['tea','耐心快耗尽时，先送杯茶','等点单、等菜和等收钱都有时限。剩 8 秒时会变红。空手点一桌等菜超过 4 秒的客人，可多等 8 秒，每桌一次。尽快送餐能拿小费，每三次快速连送再加 6 枚。'],
   ['crew','挣钱之后，把活交给伙计','点「伙计」雇人和升职。跑堂升到二级才会上菜，二厨把饭放在出餐台，清洁员能擦桌扫地。店务页不计时。小圆点表示可以添置或有新外卖。'],
   ['box','接外卖，赶客船','第二班起有船客，把需要的菜送到正门。第三班能开外卖窗，手动接单后按顺序交到右下角。想让二厨帮忙，可在「外卖」指定留餐顺序。'],
   ['menu','换菜单，开露台','卖出 8、20、42 份后能依次学虾饭、菠萝饭和海岛双拼。双拼要先后拿虾饭料和菠萝料。停卖不会撤掉老订单。扩建后最多十二桌。'],
   ['dish','挂起五面纪念旗','菜单里能选一道二级菜当今日推荐。堂食桌牌带星号的前 15 秒，亲手炒或送上这道菜，结账时能多拿 8 枚和一次好评。升到三级并集齐 3 次好评，店里会挂起一面旗。每道菜都有自己的旗子。'],
   ['target','留意本班的两项硬指标','总销量和自己炒或送的份数都达标，就能过班。打烊会自动结清已经上桌的餐费。没达标就带着店款、伙计和设备再开一次。另两颗星是额外挑战。'],
   ['fast','全程可以只用鼠标或触控板','双击目的地可以冲刺。键盘也能用，方向键或 WASD 走动，空格冲刺或颠锅，Q 放下，B 店务，T 试班，P 暂停。切到别的窗口会暂停。']
  ]
  return `<div class="guide">${list.map(([k,n,s])=>`<article><span>${icon(k,23)}</span><div><strong>${n}</strong><p>${s}</p></div></article>`).join('')}</div>`+footerBack()
 }
 function pause(){
  const risk=conflict||!available||unreadable
  return heroLine('maker',training>=0?'试班暂停':G.shift(g).name+' · 休息一下',training>=0?'这班不会影响自己的店。':risk?'本机存档无法更新，请先导出文件保留本局。':'店款、升级和进度存在当前浏览器。换设备前，可以导出一份存档。')+
   `<div class="opts first">${flashBtn('resume','继续营业 '+icon('arrow',18))}${flashBtn('scenes','换个班次试试','plain')}${flashBtn('help','玩法','plain')}</div>`+
   (training>=0?`<div class="opts">${flashBtn('retry','重开试班','plain')}${flashBtn('home','回到自己的小店','plain')}</div>`:
    `<h3>本机存档</h3><div class="opts">
     ${flashBtn('download',icon('file',18)+' 导出','plain')}${!risk?flashBtn('load',icon('up',18)+' 读入','plain'):''}
     ${!risk&&G.unpack(read(slot+'.previous'))?flashBtn('restore','上次备份','plain'):''}
     ${!risk?flashBtn('reset','新开小店','plain danger'):''}</div>
     <p class="tip">新版独立存档，不影响原来的小馆、火花和日历。进度只保存在这台设备。${risk?'请保留导出的文件。':'读入文件或新开小店之前，自动保留一份当前进度。'}</p>`)+
     (onExit?`<div class="opts last">${flashBtn('exit',icon('exit',17)+' 返回创作室','plain')}</div>`:'')
 }
 function report(){
  const s=g.shift,m=G.marks(g),next=g.round%6===5?'下一轮的早市':G.aims[(g.round+1)%6].name
  const win=g.round%6===5&&m.ok
  const gap=[s.sold<G.stageTarget(g)?'销量还差 '+(G.stageTarget(g)-s.sold)+' 份':'',s.manual<G.needSelf(g)?'亲手炒或送还差 '+(G.needSelf(g)-s.manual)+' 份':''].filter(Boolean).join('，')
  const title=win?'烟火夜收摊了':m.ok?'今天的客人都走啦':'再来一班'
  const blurb=m.ok?(win?'这一轮拿到 '+g.ratings.reduce((a,b)=>a+b,0)+' / 18 颗星。保留整间店，挑战下一轮更密的客流。':'下一站，'+next+'。店款、员工、手艺和设备都会跟你一起去。'):gap+'。这次赚的钱、买的设备和雇的伙计都留下。'
  return `<div class="summary"><div><h2>${title}</h2>${stars(m.stars)}</div><p>${blurb}</p></div>
   <div class="facts">
    ${dataRow('本班营业',clockText(g.t))}${dataRow('总收入',cash(s.sales))}
    ${dataRow('堂食 / 船餐 / 外卖',s.room+' / '+s.boat+' / '+s.boxes)}${dataRow('含过班奖',cash(s.bonus))}
    ${dataRow('收摊时结清',s.closing+' 桌')}${dataRow('还剩店款',cash(g.coins))}
   </div><div class="targets review">${goals()}</div>`+
   (training>=0?`<p class="tip">这是一场试班。自己的小店还停在原处。</p><div class="opts last">${flashBtn('retry','再试一次','plain')}${flashBtn('home','回自己的店')}</div>`:
    `<h3>选一项带去${m.ok?next:'下一次挑战'}</h3><div class="perks">${G.boosts.map(v=>`<button data-act="advance" data-v="${v.id}">${icon(v.icon,23)}<strong>${v.name}</strong><small>${v.note}</small></button>`).join('')}</div>
    <div class="opts last">${flashBtn('download','导出进度','plain')}${onExit?flashBtn('exit','返回创作室','plain'):''}</div>`)
 }
 function confirm(){
  const a=pending?.g
  if(!a)return pause()
  return heroLine('note',pending.kind==='reset'?'从两张桌子重新开始？':'切换到这份存档？',`${G.shift(a).name}　${a.tables.length} 桌　${a.orders} 份　剩 ${a.coins} 枚。会先备份现在的进度，覆盖上一份备份。`)+
   `<div class="opts last">${flashBtn('pause','取消','plain')}${flashBtn('replace','确认切换')}</div>`
 }
 const panes={manage:['店务',manage],stages:['六班进度',stages],ledger:['小馆账本',ledger],scenes:['试一班',scenes],help:['店主手册',help],pause:['暂停',pause],report:['收摊小记',report],confirm:['切换存档',confirm]}
 function showPane(mode,keep=false){
  const scroll=keep?inner.scrollTop:0
  const [title,body]=panes[mode]
  paused=mode;hover=pointer=drag=null;outsideStart=false;scene.classList.remove('dragging')
  keys.clear();i.dx=i.dy=0;i.action=i.drop=false
  if(frame){cancelAnimationFrame(frame);frame=0}
  save(true)
  text('#popTitle',title)
  modal.dataset.mode=mode
  show('.phead button',mode!=='report')
  inner.innerHTML=body()
  if(!modal.open)modal.showModal()
  if(mode==='scenes')all('canvas[data-scene]').forEach(el=>{
   const a=G.unpack(JSON.stringify(NightTry[+el.dataset.scene]))
   makeNightRenderer(el,document.createElement('div'),()=>true).draw(a,G.controls(),1)
  })
  inner.scrollTop=scroll
 }
 function resume(){
  if(g.status==='report'){showPane('report');return}
  paused='';interrupted=false;pending=null;last=0
  if(modal.open)modal.close()
  if(ended)return
  refresh()
  canvas.focus({preventScroll:true})
  request()
 }
 function swap(world){
  g=world;i=G.controls();tap=hover=pointer=drag=null
  renderer.invalidate();$('.pops').replaceChildren()
  last=0;stamp=-5
  if(training>=0)label('试班不存档 · 退出回到自己的小店')
  else{label('本机自动存档　·　店款与火花分开');save(true)}
  refresh()
  if(g.status==='report')showPane('report')
  else resume()
 }
 function trial(n){
  if(!Number.isInteger(n)||n<0||n>=NightTry.length)return
  const a=G.unpack(JSON.stringify(NightTry[n]))
  if(!a){say('试班暂时不可用');return}
  if(training<0){save(true);home={g,i}}
  training=n;hold=true
  swap(a)
 }
 function back(){
  if(!home)return
  const saved=home;home=null;training=-1;hold=false
  g=saved.g;i=saved.i;tap=null
  renderer.invalidate();$('.pops').replaceChildren()
  label('本机自动存档　·　店款与火花分开')
  save(true);resume()
 }
 function saveFile(){
  if(training>=0)return
  const file=new Blob([JSON.stringify(g)],{type:'application/json'})
  const url=URL.createObjectURL(file),link=document.createElement('a')
  link.href=url;link.download='海风小馆-夜市篇-第'+(g.round+1)+'班-'+g.orders+'份.json'
  root.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 function prepare(world,kind){
  if(!world||conflict||unreadable||training>=0||!available)return
  pending={g:world,kind};showPane('confirm')
 }
 function replace(){
  if(!pending||conflict||!available||training>=0||read(slot)!==lastSave)return
  if(!write(slot+'.previous',JSON.stringify(g))){say('没有足够空间备份当前进度');return}
  previous=''
  swap(pending.g);pending=null
 }
 const input=$('input')
 listen(input,'change',async()=>{
  const file=input.files[0];input.value=''
  if(!file||training>=0)return
  let world=null
  try{if(file.size<=45000)world=G.unpack(await file.text())}catch{}
  if(ended||paused!=='pause')return
  if(world)prepare(world,'file')
  else{
   const el=document.createElement('div');el.className='tip error';el.textContent='未能读入。请选择夜市篇导出的 .json 文件，原进度已保留。'
   inner.querySelector('.error')?.remove();inner.prepend(el);inner.scrollTop=0
  }
 })
 function updateStore(what){
  if(!G.buy(g,what))return
  if(what==='floor'){G.stop(i);renderer.invalidate()}
  chime('buy');refresh();save(true);showPane('manage',true)
 }
 function handle(act,val,el){
  if(ended)return
  unlockAudio()
  switch(act){
   case 'resume':if(paused==='confirm'){pending=null;showPane('pause')}else resume();break
   case 'exit':destroy();if(onExit)onExit();break
   case 'sound':{
    muted=!muted;write(slot+'.sound',muted?'off':'on')
    el.innerHTML=icon(muted?'silent':'sound');el.setAttribute('aria-pressed',String(!muted))
    if(!muted){unlockAudio();chime('arrive')}break
   }
   case 'manage':case 'tab':panel=val||panel;showPane('manage');break
   case 'buy':updateStore(val);break
   case 'dish':if(G.toggleDish(g,+val)){refresh();showPane('manage',true)}break
   case 'feature':if(G.feature(g,+val)){chime('tea');refresh();showPane('manage',true)}break
   case 'skill':{
    const [id,b]=val.split(':')
    if(G.changeSkill(g,id,+b)){chime('tea');refresh();showPane('manage',true)}
    break
   }
   case 'priority':if(Object.hasOwn(plateName,val)){g.reserve=val;renderer.invalidate();refresh();showPane('manage',true)}break
   case 'accept':if(G.accept(g)){chime('ship');save(true);resume();say('已接单 · 先送'+full(G.deliveryDish(g))+'到右下窗口')}break
   case 'decline':if(G.decline(g)){save(true);resume();say('稍后再看下一单')}break
   case 'trial':trial(+val);break
   case 'home':back();break
   case 'retry':trial(training);break
   case 'scenes':if(training>=0&&el?.classList.contains('try'))back();else showPane('scenes');break
   case 'advance':{
    if(training<0&&G.beginNext(g,val,!G.marks(g).ok)){
     chime('perfect');swap(g);say('本班加成 · '+G.boosts.find(v=>v.id===val).name)
    }
    break
   }
   case 'power':
    if(g.status==='ready'&&!i.path.length&&!i.dx&&!i.dy){say('先点击一个目的地，再点冲刺');break}
    if(!i.path.length&&!i.dx&&!i.dy&&!G.canToss(g)){say('走动时可以冲刺，也可以直接双击目的地');break}
    i.action=true;break
   case 'drop':i.drop=true;break
   case 'load':input.click();break
   case 'restore':prepare(G.unpack(read(slot+'.previous')),'restore');break
   case 'download':saveFile();break
   case 'reset':prepare(G.store(),'reset');break
   case 'replace':replace();break
   case 'pause':case 'help':case 'ledger':case 'stages':showPane(act);break
  }
 }
 // iOS can synthesize a click on a newly opened order button at the
 // SAME coordinates as the finger that just lifted from the floor.
 let ignoreReleaseClick=false
 listen(root,'pointerdown',()=>{ignoreReleaseClick=false},{capture:true})
 listen(root,'keydown',()=>{ignoreReleaseClick=false},{capture:true})
 listen(root,'click',e=>{
  if(ignoreReleaseClick&&e.detail>0){
   ignoreReleaseClick=false;e.preventDefault();e.stopImmediatePropagation()
  }
 },{capture:true})
 listen(root,'click',e=>{
  const b=e.target.closest?.('button[data-act]')
  if(!b||b.disabled||paused&&!modal.contains(b))return
  e.preventDefault();handle(b.dataset.act,b.dataset.v,b)
 })
 listen(modal,'cancel',e=>{e.preventDefault();if(paused!=='report')handle('resume')})
 // A touch on the service window can be followed by a synthesized click.
 // Only close via the backdrop if the gesture also STARTED on the backdrop.
 let outsideStart=false
 function onBackdrop(e){
  const box=modal.getBoundingClientRect()
  return e.target===modal&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)
 }
 listen(modal,'pointerdown',e=>{outsideStart=onBackdrop(e)})
 listen(modal,'pointercancel',()=>{outsideStart=false})
 listen(modal,'click',e=>{
  if(paused!=='report'&&outsideStart&&onBackdrop(e))handle('resume')
  outsideStart=false
 })
 let tap=null
 function worldPos(e){
  const r=scene.getBoundingClientRect()
  return [G.clamp((e.clientX-r.x)/r.width*G.W,0,G.W),G.clamp((e.clientY-r.y)/r.height*G.height(g),0,G.height(g))]
 }
 const at=xy=>G.identify(g,...xy)
 const canDrag=d=>['bin','pan','pass'].includes(d.type)
 function perform(from,to=null,dash=false){
  if(!from||paused||g.status==='report')return
  if(from.type==='bike'&&!to&&g.delivery.job?.status==='offer'){
   ignoreReleaseClick=true;panel='orders';showPane('manage');return
  }
  if(from.type==='pan'&&!to&&G.canToss(g)&&!i.path.length&&!i.dx&&!i.dy){
   i.action=true;return
  }
  if(from.type==='table'&&g.tables[from.id].s==='sweep'&&!to){
   from={type:'dirt',id:from.id,p:G.dirt(from.id),title:'扫地'}
  }
  const hand=g.hero.hand
  if(to&&hand&&(!hand.raw||from.type==='bin'&&from.id===hand.dish)){
   from=to;to=null
  }
  if(to&&from.type==='bin'&&!['bin','pan'].includes(to.type)){
   say('生料要先下锅。把配料拖到中间的炒锅。');return
  }
  if(to&&from.type==='pass'&&G.plateFor(g,to)===-1){say('出餐台上还没有这份菜');return}
  if(to&&to.type==='pan'&&from.type==='bin'&&g.pan)say('锅里还有菜，炒好后先取出来')
  if(to&&from.type==='pan'&&!g.pan&&!hand){say('先把配料拖到炒锅');return}
  if(from.type==='table'&&hand&&!hand.raw&&!to){
   const b=g.tables[from.id]
   if(b.s==='wait'&&b.dish!==hand.dish)say('这一桌点了'+full(b.dish)+'，手里的饭先留着')
  }
  if(G.navigate(g,i,from,to)){
   hold=false
   if(dash)i.action=true
  }
 }
 listen(scene,'pointerdown',e=>{
  if(ended||paused||e.button!==0||!e.isPrimary||pointer)return
  e.preventDefault();unlockAudio();canvas.focus({preventScroll:true})
  const xy=worldPos(e),from=at(xy)
  pointer={id:e.pointerId,from,xy,moved:false,free:from.type==='floor',last:xy}
  try{scene.setPointerCapture(e.pointerId)}catch{}
  hover=from
 })
 listen(scene,'pointermove',e=>{
  if(paused||ended||!e.isPrimary)return
  const xy=worldPos(e),to=at(xy)
  hover=to
  if(!pointer||e.pointerId!==pointer.id)return
  if(!pointer.moved&&G.distance(pointer.xy,xy)<5)return
  pointer.moved=true
  if(canDrag(pointer.from)){
   drag={from:pointer.from,to};scene.classList.add('dragging')
  }else if(pointer.free&&G.distance(pointer.last,xy)>3){
   pointer.last=xy
   perform({type:'floor',p:G.outside(g,xy),title:''})
  }
 })
 listen(scene,'pointerup',e=>{
  if(!pointer||pointer.id!==e.pointerId)return
  e.preventDefault()
  const p=pointer,xy=worldPos(e),to=at(xy),elapsed=e.timeStamp-(tap?.when??-1000)
  const moved=p.moved||G.distance(p.xy,xy)>=6
  const dbl=!moved&&elapsed<345&&elapsed>=0&&tap&&G.distance(xy,tap.xy)<13
  tap=dbl||moved?null:{xy,when:e.timeStamp}
  pointer=drag=null;scene.classList.remove('dragging')
  hover=e.pointerType==='mouse'?to:null
  if(moved&&canDrag(p.from)&&G.distance(p.from.p,to.p)>3)perform(p.from,to)
  else if(p.free&&moved)perform(to)
  else perform(p.from,null,dbl)
  if(scene.hasPointerCapture?.(e.pointerId))scene.releasePointerCapture(e.pointerId)
 })
 function cancel(e){
  if(!pointer||pointer.id!==e.pointerId)return
  pointer=drag=hover=null;scene.classList.remove('dragging')
 }
 listen(scene,'pointercancel',cancel);listen(scene,'lostpointercapture',cancel)
 listen(scene,'pointerleave',()=>{if(!pointer)hover=null})
 listen(scene,'contextmenu',e=>e.preventDefault())
 const axes=()=>{
  const d=(a,b)=>+(keys.has(a)||keys.has(b))
  i.dx=d('d','arrowright')-d('a','arrowleft')
  i.dy=d('s','arrowdown')-d('w','arrowup')
  if(i.dx||i.dy)hold=false
 }
 listen(window,'keydown',e=>{
  if(ended||e.metaKey||e.ctrlKey||e.altKey||!host.isConnected)return
  const k=e.key.toLowerCase()
  if(paused){
   if(k==='p'&&paused!=='report'&&!e.repeat){e.preventDefault();resume()}
   return
  }
  if(k===' '&&root.activeElement?.tagName==='BUTTON')return
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
   e.preventDefault();unlockAudio();keys.add(k);axes();return
  }
  const act=({' ':'power',q:'drop',t:'scenes',p:'pause',escape:'pause',b:'manage','?':'help'})[k]
  if(act&&!e.repeat){e.preventDefault();handle(act)}
 })
 listen(window,'keyup',e=>{if(keys.delete(e.key.toLowerCase()))axes()})
 function interrupt(){
  if(ended)return
  pointer=drag=hover=null;keys.clear();i.dx=i.dy=0
  scene.classList.remove('dragging')
  if(!paused&&g.status==='open'&&!hold){interrupted=true;showPane('pause')}
  else save(true)
 }
 listen(document,'visibilitychange',()=>{
  visible=!document.hidden;last=0
  if(!visible)interrupt();else request()
 })
 listen(window,'blur',interrupt)
 listen(window,'pagehide',interrupt)
 listen(window,'pageshow',()=>{visible=!document.hidden;last=0;request()})
 listen(window,'storage',e=>{
  if(e.key===slot&&e.newValue!==lastSave&&read(slot)!==lastSave){
   conflict=true;label('另一个窗口已更新 · 可在暂停菜单导出')
   if(!paused)interrupt()
   if(paused==='pause')showPane('pause')
  }
 })
 function request(){
  if(visible&&!frame&&!ended&&!paused&&!interrupted)frame=requestAnimationFrame(draw)
 }
 function draw(now){
  frame=0
  if(ended||paused||!visible||interrupted)return
  if(!host.isConnected){destroy();return}
  if(last&&!drag&&(hold||g.status==='ready'&&!i.path.length&&!i.dx&&!i.dy)&&now-last<42){request();return}
  const dt=last?Math.min(.25,Math.max((now-last)/1000,0)):0
  last=now;time+=dt
  if(!hold){
   const events=G.tick(g,i,dt)
   for(const ev of events)event(ev)
  }
  refresh(false)
  if(g.status==='report'){showPane('report');return}
  if(g.status==='open')save()
  request()
 }
 function destroy(){
  if(ended)return
  save(true);ended=true
  stopController.abort();clearTimeout(messageTimer);cancelAnimationFrame(frame)
  if(modal.open)modal.close()
  if(audio)audio.close().catch(()=>{})
  root.replaceChildren()
 }
 visible=!document.hidden
 refresh()
 save(true)
 if(g.status==='report')showPane('report')
 else if(g.status==='open')showPane('pause')
 else request()
 return destroy
}

export {mountMarket}
