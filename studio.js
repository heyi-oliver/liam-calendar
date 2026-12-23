import {Ink, makeCoast, makeIsle, memoryPrint} from './artwork.js?v=86fb1f82e4ce'
export async function start({database, channel, owner, editingPlan, openAuthorized, showTogether=false}) {
// An original miniature lakeside palace. One shared pixel landscape goes
// from daytime on the paper to moonlight in the show and on the calendar.
function wishLandscape(w,h,day,banner){
 const layer=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const sky=layer(),front=layer()
 const shore=Math.round(h*(day?.86:banner?.85:.785)),cx=Math.round(w*(day?.545:.5)),floor=shore-11
 let c=sky.getContext('2d'),seed=1221
 const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const int=n=>Math.floor(r()*n),pick=a=>a[int(a.length)]
 const box=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(b)))}
 function line(x,y,u,v,col,thick=1){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))))
  for(let k=0;k<=n;k++)box(x+(u-x)*k/n,y+(v-y)*k/n,thick,thick,col)
 }
 function oval(x,y,a,b,col){
  for(let i=-b;i<=b;i++){
   const d=Math.round(a*Math.sqrt(Math.max(0,1-(i/b)**2)))
   box(x-d,y+i,2*d+1,1,col)
  }
 }
 function grad(y,hh,cols){
  const g=c.createLinearGradient(0,y,0,y+hh)
  for(const [t,col] of cols)g.addColorStop(t,col)
  box(0,y,w,hh,g)
 }
 function halo(x,y,rad,col){
  const g=c.createRadialGradient(x,y,0,x,y,rad)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-rad,y-rad,rad*2,rad*2,g)
 }
 grad(0,shore,day?[[0,'#52ade7'],[.53,'#9cdfff'],[.89,'#ffefc5'],[1,'#ffceac']]:
  [[0,'#080e32'],[.29,'#202058'],[.59,'#3c429a'],[.79,'#976cc6'],[.94,'#fd93ad'],[1,'#ffbb8c']])
 const twinkles=[]
 if(!day){
  halo(w*.52,shore*.7,shore*.62,'#529ef667')
  // A diffuse band of stardust. Only a few bright stars blink.
  for(let i=0;i<w*2;i++){
   const x=int(w),y=(.54-.53*x/w+.12*Math.sin(x/48)+.24*(r()+r()-1))*shore
   if(y>0)box(x,y,1,1,pick(['#91c5ff24','#fffac42a','#fcd5ff1f']))
  }
  for(let i=0;i<w*shore/165;i++){
   const x=int(w),y=int(shore*.84)
   box(x,y,1,1,pick(['#fff4e08a','#97cbffad','#f9d3ff68','#c59bf944','#e8ebff51']))
   if(r()<.042)twinkles.push({x,y,phase:r()*6})
  }
  const mx=Math.round(w*.79),my=Math.round(shore*(w<h?.205:.235))
  halo(mx,my,34,'#bb96ff51');halo(mx,my,18,'#fff1a649')
  for(let i=-9;i<=9;i++)for(let k=-9;k<=9;k++)
   if(i*i+k*k<=81&&(i-3)**2+(k+3)**2>66)box(mx+i,my+k,1,1,i*i+k*k>68?'#ffd595':'#fff4bc')
 }else{
  halo(w*.26,42,71,'#fffbe68a');oval(w*.26,42,11,11,'#fffbcf')
  for(let i=0;i<w/8;i++)box(int(w),int(shore*.65),1+int(6),1,'#f7feff52')
 }
 function cloud(x,y,a,light,body,shade){
  const shapes=[]
  for(let i=0;i<13;i++){
   const t=i/12
   shapes.push([x+Math.round(a*(t-.5)),y,Math.round(a*(.05+.09*r())),Math.max(1,Math.round(a*(.016+r()*.105)*Math.sin(t*Math.PI)+1))])
  }
  for(let z=0;z<3;z++)for(const [x0,y0,rx,ry] of shapes){
   const top=Math.max(1,ry-(z===2?Math.round(ry*.49):z))
   for(let k=0;k<top;k++){
    const d=Math.round(rx*Math.sqrt(1-(k/top)**2))
    box(x0-d+z*2,y0-k,2*d+1,1,[light,body,shade][z])
   }
  }
  for(let i=0;i<5;i++)box(x+(r()-.53)*a,y+1+int(4),a*(.05+r()*.27),1,body)
 }
 for(let i=0;i<Math.ceil(w/86)+1;i++){
  const x=i*88+int(50)-20
  cloud(x,Math.round(shore*(.55+r()*.23)),55+int(86),...(day?['#fffbe8','#fffdf2','#e4edf2']:['#fba7cf9a','#846bb6','#6258a3']))
 }
 if(day){
  cloud(w*.05,58,97,'#fffceb','#fffef7','#e4f0ff');cloud(w*.925,43,119,'#fffceb','#fffef7','#e4f0ff')
  // Striped hot-air balloons, braided suspension and wicker baskets.
  function balloon(x,y,s,pal){
   const rect=(a,b,d,e,col)=>box(x+a*s,y+b*s,d*s,e*s,col)
   line(x-3*s,y+7*s,x-1*s,y+12*s,'#7a6984');line(x+3*s,y+7*s,x+1*s,y+12*s,'#7a6984')
   for(let k=-7;k<=7;k++){
    const d=Math.max(1,Math.round(7*Math.sqrt(1-(k/8)**2)-(k>2?(k-2)*.33:0)))
    rect(-d,k,2*d+1,1,pal[0]);rect(-d+1,k,d*1.38,1,pal[1]);rect(-d*.58,k,d*.54,1,'#fff5ce')
    if(k===4)rect(-d,k,2*d+1,1,'#ffbf5a')
   }
   rect(-2,8,5,1,pal[0]);rect(-1.5,12,4,3,'#976150');rect(-1.5,12,3,1,'#ffe094')
  }
  balloon(w*.146,47,1.75,['#c84360','#ff726d']);balloon(w*.213,76,1,['#b87225','#ffae42'])
  balloon(w*.846,63,1.25,['#594aaa','#9a76e3'])
  for(let i=0;i<7;i++){
   const x=w*.31+int(58),y=21+int(28),ink='#42719d'
   line(x-3,y-1,x,y+1,ink);line(x,y+1,x+2,y-1,ink)
  }
 }
 // Build the opaque skyline separately so rockets can pass behind it.
 c=front.getContext('2d')
 const hills=day?['#9bb9d4','#77a6bc','#5197a2']:['#655897','#494780','#32366e']
 for(let band=0;band<hills.length;band++){
  let wobble=0
  for(let x=0;x<w;x++){
   wobble=wobble*.94+r()*2-1
   const yy=shore-43+band*10+Math.sin(x*.031+band*5)*7+Math.sin(x*.079+band*2)*4+wobble
   box(x,yy,1,shore-yy,hills[band])
   if(r()<.4)box(x,yy,1,1,day?'#cbdbd7':'#a47ebc99')
  }
 }
 // Distant roofs, tiny shop windows and pines along the lake.
 function pine(x,y,n,col,hi){
  box(x,y-n,1,n,col)
  for(let k=1;k<n;k++){
   let a=Math.floor((k/n*.75+.25)*Math.min(n*.25,10)*(1-(k%5)*.13))
   if(k%6===0)a++
   box(x-a,y-n+k,2*a+1,1,col)
   if(a&&r()<.58)box(x-a,y-n+k,1+int(Math.max(1,a)),1,hi)
  }
 }
 function hamlet(x,y){
  const v=6+int(12),a=int(6)+5,b=int(6)+3
  box(x,y-v,a,v,day?pick(['#ffe1bd','#fbaa88','#fbce9d']):pick(['#442e61','#593c74','#363461']))
  for(let i=0;i<b;i++)box(x-1+i*a/b/2,y-v-i,a+2-i*a/b,1,day?'#ab554a':'#241c4d')
  box(x+a-3,y-v-b,2,b,day?'#97515b':'#201c45')
  for(let i=2;i<a-1;i+=3)for(let j=2;j<v-1;j+=5)box(x+i,y-v+j,1,2,day?'#886079':pick(['#ffd872','#fe915e','#fffcc2','#a36a76']))
 }
 for(let x=-5;x<w;x+=5+int(9))hamlet(x,shore-8)
 for(let x=-3;x<w;x+=3+int(6))pine(x,shore-6,9+int(15),day?'#266878':'#1b204c',day?'#6da580':'#53558d')
 function arch(x,y,a,b,base,edge){
  const d=Math.floor(a/2)
  for(let i=-d;i<=d;i++){
   const top=Math.floor(d*(1-Math.sqrt(1-(i/(d+.2))**2)))
   box(x+i,y+top,1,b-top,base)
   if(edge)box(x+i,y+top,1,1,edge)
  }
 }
 // Low stone viaduct. Each gap is open to the landscape.
 function bridge(){
  const dark=day?'#87657a':'#171a43',face=day?'#ffc49a':'#6b4a78',lit=day?'#fff0ca':'#ffb471'
  for(let x=cx-Math.ceil(w/38)*19;x<w+19;x+=19){
   for(let j=-9;j<=9;j++){
    const depth=11-Math.sqrt(Math.max(0,56-j*j))
    box(x+j,shore-12,1,depth+1,dark);box(x+j,shore-12,1,depth,face)
    box(x+j,shore-13+depth,1,1,lit)
   }
   box(x-10,shore-13,20,1,lit)
   box(x-10,shore-17,1,5,dark);box(x-11,shore-18,3,2,lit)
   if(!day)halo(x-10,shore-17,6,'#ff9a4b8a')
  }
 }
 bridge()
 // Bespoke clock palace, with staggered gables and lantern turrets.
 const ink=day?'#543a6a':'#211841'
 const stone=day?['#ae6380','#e38c84','#ffb38e','#ffd79e','#fff7d9']:['#49265e','#974778','#e67798','#ffaf99','#ffe3b1']
 const white=day?['#876589','#be90a0','#ebc1ac','#ffe3be','#fffced']:['#493473','#89598e','#ad88cd','#e3c1d9','#fff5ce']
 const roof=day?['#392b6a','#3251a0','#427bca','#67bce4','#c0efff']:['#201544','#342b88','#534ccb','#747df9','#9ce4ff']
 const trim=day?'#fff0aa':'#ffce65',gold=day?'#e77b3c':'#ed7746',light=day?'#4c427f':'#fff69c'
 c.save();c.translate(cx,floor)
 function wall(x,y,a,b,pal){
  box(x-1,y-1,a+2,b+2,ink)
  box(x,y,a,b,pal[0]);box(x+1,y,a*.79,b,pal[1]);box(x+1,y,a*.59,b,pal[2])
  box(x+2,y,Math.max(1,a*.3),b,pal[3]);box(x+1,y,1,b,pal[4])
  for(let i=0;i<a*b/45;i++)box(x+1+int(a-3),y+int(b),2,1,r()<.5?'#fff9bd52':'#55265346')
 }
 function cornice(x,y,a,pal){
  box(x-1,y-1,a+2,4,ink);box(x-1,y,a+2,2,pal[1]);box(x-1,y,a+2,1,pal[4])
  box(x+a-3,y,4,1,pal[2])
  for(let j=1;j<a;j+=4)box(x+j,y+2,1,1,pal[2])
 }
 function windowAt(x,y,a=3,b=6){
  arch(x,y,a+2,b+2,ink,stone[4]);arch(x,y+1,a,b,light,day?'#312754':'#ff9e39')
  if(a>=3){box(x,y+2,1,b-1,day?'#c5b1c9':'#b25d54');box(x-1,y+3,3,1,day?'#c5b1c9':'#b25d54')}
  box(x-Math.floor(a/2)-1,y+b+1,a+2,1,trim)
  if(!day)halo(x,y+b/2,5,'#ffad3778')
 }
 function flag(x,y){
  box(x,y-10,1,11,ink);box(x,y-10,1,1,trim)
  for(let i=1;i<12;i++){
   const off=Math.round(Math.sin(i*.57)),width=5-Math.floor(i*.34)
   box(x+i,y-9+off,1,width+1,'#b32b59');box(x+i,y-9+off,1,width,'#ff5462')
   if(i<6)box(x+i,y-9+off,1,1,trim)
  }
 }
 function cone(x,y,d,b,withFlag){
  for(let i=0;i<=b;i++){
   const k=i/b,a=Math.round(d*(.09+.91*k**1.72))
   const row=y-b+i
   box(x-a-1,row,a*2+3,1,ink);box(x-a,row,a*2+1,1,roof[1])
   box(x-a,row,a*.97+1,1,roof[2]);box(x-a,row,a*.39+1,1,roof[3])
   box(x-a,row,1,1,k<.8?roof[4]:roof[3])
   if(i%5===2)box(x-a+1,row,a*1.6,1,roof[0]+'70')
   if(a>4)box(x+Math.floor(a*.5),row,1,1,roof[3])
   if(i===Math.round(b*.6)||i===b-2){
    box(x-a-1,row,a*2+3,1,gold);box(x-a-1,row,a+1,1,trim)
   }
  }
  box(x-d-1,y+1,d*2+3,1,ink)
  box(x,y-b-6,1,7,gold);box(x-1,y-b-4,3,3,trim);box(x,y-b-4,1,1,'#fff')
  if(withFlag)flag(x,y-b-3)
 }
 function tower(x,base,d,b,cap,pal=white,f=false){
  const y=base-b
  wall(x-d,y,2*d+1,b,pal)
  for(let dy=y+6;dy<base-7;dy+=13){
   if(d>=7){windowAt(x-3,dy,3);windowAt(x+3,dy,3)}
   else windowAt(x-1,dy,1,5)
   if(dy+10<base-1)cornice(x-d,dy+8,2*d+1,pal)
  }
  cornice(x-d-1,y+1,2*d+3,pal)
  cone(x,y,d+3,cap,f)
 }
 function hall(x,base,d,b,top,pal){
  const y=base-b
  wall(x-d,y,d*2+1,b,pal)
  for(let j=0;j<top;j++){
   const a=d+2-j*.72
   box(x-a,y-j,2*a+1,1,ink);box(x-a+1,y-j,2*a-1,1,roof[1+(j%4===1?0:1)])
   box(x-a+1,y-j,2,1,roof[3]);box(x+a-2,y-j,2,1,roof[0])
  }
  box(x-d-1+top*.72,y-top,2*d+3-1.44*top,1,trim)
  cornice(x-d,y+1,2*d+1,pal)
  for(let row=y+6;row<base-6;row+=12)
   for(let k=x-d+4;k<=x+d-3;k+=6)windowAt(k,row,3,5)
 }
 // Silhouette first. Every near roof hides the foot of the tower behind it.
 tower(-24,-42,5,36,21,stone,true);tower(21,-38,5,42,21,white)
 tower(5,-54,7,48,32,white,true)
 tower(-9,-48,5,39,25,stone)
 hall(1,-21,22,46,14,stone)
 tower(-41,-18,7,40,29,white,true);tower(43,-14,6,36,26,stone)
 tower(32,-15,5,47,22,white,true)
 tower(-18,-19,6,43,22,white)
 hall(-39,-1,23,28,14,white);hall(42,-1,24,29,11,stone)
 tower(-63,-1,6,34,19,stone);tower(63,-1,7,37,23,white,true)
 hall(0,0,24,46,13,white)
 tower(-26,0,7,40,24,stone,true);tower(26,0,7,40,24,white)
 wall(-13,-48,27,48,stone)
 for(let i=0;i<=15;i++){
  const d=15-i
  box(-d,-48-i,d*2+1,1,stone[2]);box(-d-2,-49-i,4,2,ink);box(d-1,-49-i,4,2,ink)
  box(-d-2,-50-i,3,2,trim);box(d-1,-50-i,3,2,gold)
 }
 for(const a of [-14,14])tower(a,0,3,46,12,white)
 box(-1,-69,3,7,gold);box(-3,-67,7,1,trim);box(0,-70,1,9,trim)
 oval(0,-44,9,9,ink);oval(0,-44,8,8,gold);oval(0,-44,7,7,trim);oval(0,-44,6,6,'#fff4c4')
 for(let i=0;i<12;i++)box(Math.cos(i*Math.PI/6)*5,-44+Math.sin(i*Math.PI/6)*5,1,1,ink)
 line(0,-44,3,-47,ink);line(0,-44,-2,-46,ink)
 cornice(-12,-33,25,stone)
 for(let i=0;i<4;i++)arch(0,-28+i*2,23-i*4,30-i*2,[stone[0],trim,ink,day?'#784068':'#ff994b'][i])
 arch(0,-19,9,21,day?'#332b61':'#ffd65b');arch(0,-17,5,19,day?'#805775':'#fffacc')
 if(!day)halo(0,-10,19,'#ffbf558a')
 for(let i=0;i<6;i++){box(-9-i*3,i*2,19+i*6,2,stone[0]);box(-9-i*3,i*2,19+i*6,1,white[3])}
 for(const side of [-1,1]){
  for(let x=76;x<108;x+=9)pine(side*x,4,12+int(25),day?'#23546b':'#191640',day?'#52907f':'#4c478e')
  for(let x=18;x<95;x+=4){
   const y=int(4)-2,a=4+int(7)
   oval(side*x,y,a,4+int(5),day?'#2b6973':'#16183e')
   oval(side*x-1,y-3,a-2,3,day?'#67a26b':'#38356c')
  }
  for(let x=18;x<89;x+=9){
   box(side*x,-6,1,8,ink);box(side*x-1,-8,3,3,trim);box(side*x,-8,1,2,'#fff7d7')
   if(!day)halo(side*x,-6,6,'#ffa83cac')
  }
 }
 c.restore()
 // Banks in the very foreground frame the water, leaving the middle open.
 for(const side of [0,1])for(let i=0;i<Math.min(w*.19,78);i+=3+int(6)){
  const x=side?w-1-i:i,y=shore-1,n=9+int(38)*(1-i/96)
  pine(x,y,Math.round(n),day?'#194863':'#0d1234',day?'#26736f':'#2b2857')
 }
 box(0,shore-2,w,2,day?'#488482':'#120f32')
 if(!day){
  for(let i=0;i<w/7;i++)box(int(w),shore-2,1+int(3),1,pick(['#ff884b','#ffeeac','#cc5286']))
  for(let i=0;i<38;i++){
   const x=cx+int(142)-71,y=shore-12-int(51)
   if(r()<.6)halo(x,y,4,'#ffba4430')
  }
 }
 return {sky,front,shore,cx,twinkles}
}

// Only the authenticated card (or the creator's unsaved draft) supplies
// the message. Sample the pen strokes once and animate the sparks in place.
function makeSkywriting(ctx,w,h,shore,text,stage){
 const strokes={
  ' ':[16,''],
  L:[34,'M10 13 C-1 20 -1 7 15 3 C27 -1 29 5 21 14 C15 22 15 38 4 39 C-4 40 3 32 11 34 C18 35 25 43 34 35'],
  U:[38,'M0 12 C6 2 17 -3 14 6 C10 21 -1 40 11 39 C22 38 31 9 35 2 C29 17 20 45 37 34'],
  a:[23,'M17 23 C13 13 -1 28 2 37 C5 46 15 30 19 20 C16 28 10 46 23 34'],
  i:[14,'M8 20 C5 29 -3 47 14 34'],
  m:[34,'M1 23 C9 11 6 27 1 39 C5 28 15 11 16 23 L11 39 C16 27 24 13 26 23 C26 30 18 47 34 33'],
  u:[23,'M7 20 C-5 45 5 46 19 20 C16 28 8 48 23 34'],
  v:[23,'M0 24 Q6 15 6 23 L6 37 Q7 43 13 35 L20 21 C19 15 14 22 19 24 Q21 25 23 24']
 }
 const chars=Array.from(text),particles=[],loveDots=[]
 const glyphs=chars.map(s=>strokes[s])
 const script=glyphs.every(Boolean)&&typeof document.createElementNS('http://www.w3.org/2000/svg','path').getPointAtLength==='function'
 let designWidth=0,designHeight=44
 if(script){
  const p=document.createElementNS('http://www.w3.org/2000/svg','path')
  for(const glyph of glyphs){
   const [advance,d]=glyph
   if(glyph===strokes.i)loveDots.push(designWidth+11)
   if(d){
    p.setAttribute('d',d)
    const length=p.getTotalLength()
    for(let a=0;a<=length;a+=1.05){
     const pos=p.getPointAtLength(a)
     particles.push([designWidth+pos.x,pos.y])
    }
   }
   designWidth+=advance+1.9
  }
 }else{
  // Other short notes can be set in the studio, including Chinese.
  const tile=document.createElement('canvas')
  tile.width=384;tile.height=72
  const brush=tile.getContext('2d',{willReadFrequently:true})
  brush.font='bold 48px Georgia, "PingFang SC", sans-serif'
  const run=brush.measureText(text)
  const factor=Math.min(1,362/Math.max(1,run.width))
  brush.scale(factor,factor);brush.fillText(text,6,52)
  const rgba=brush.getImageData(0,0,tile.width,tile.height).data
  let left=tile.width,top=tile.height,right=0,bottom=0
  for(let y=0;y<tile.height;y++)for(let x=0;x<tile.width;x++){
   if(rgba[4*(y*tile.width+x)+3]<92)continue
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
  }
  designWidth=Math.max(1,right-left+1);designHeight=Math.max(1,bottom-top+1)
  for(let y=top;y<=bottom;y+=2)for(let x=left;x<=right;x+=2)
   if(rgba[4*(y*tile.width+x)+3]>65)particles.push([x-left,y-top])
 }
 // Leave the header controls and even the very top of the flag visible.
 const rect=stage.getBoundingClientRect()
 const topBar=stage.querySelector('.wishTop'),a=topBar.firstElementChild.getBoundingClientRect(),b=topBar.lastElementChild.getBoundingClientRect()
 const safeWidth=2*Math.min(rect.left+rect.width/2-a.right,b.left-rect.left-rect.width/2)*w/rect.width-8
 const safeTop=Math.max(a.bottom,b.bottom)-rect.top
 const roof=shore-165,below=safeTop*h/rect.height+6
 const fit=(width,height)=>Math.min(width/designWidth,Math.max(4,height)/designHeight,2.6)
 const direct=fit(Math.min(w*.84,313,safeWidth),roof-11)
 const lower=fit(Math.min(w*.84,313),roof-below)
 const scale=Math.max(direct,lower),start=direct>=lower?11:below
 const span=Math.round(designWidth*scale),size=Math.round(designHeight*scale)
 const center=Math.round(start+(roof-start)*.48)
 const left=Math.round((w-span)/2),top=Math.round(center-size/2)
 let seed=21211
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const positions=new Set(),lights=[]
 for(const [u,v] of particles){
  const x=left+Math.round(u*scale),y=top+Math.round(v*scale)
  if(positions.has(y*w+x))continue
  positions.add(y*w+x)
  const f=(x-left)/span
  lights.push({x,y,f,phase:random()*6.28,delay:f*.72+random()*.10,
   drift:(random()-.5)*27,fall:13+random()*35,bright:random(),mist:random()})
 }
 // A tight line of light with a dim outer glow. All paint is local to
 // the scene, so the lake reflects the ripples of the lettering too.
 const shade=ctx.createLinearGradient(0,top-27,0,top+size+27)
 shade.addColorStop(0,'#0a0a3200');shade.addColorStop(.36,'#0b103696')
 shade.addColorStop(.64,'#130f3696');shade.addColorStop(1,'#150f3700')
 const clamp=a=>Math.max(0,Math.min(1,a))
 const inks=[['#fb5a42','#ffad51','#fff2ad'],['#ec245b','#ff72a3','#fff2d8'],['#e5568f','#ffb696','#fff6b9']]
 function dot(x,y,len,color,alpha){
  if(alpha<=.01)return
  ctx.globalAlpha=clamp(alpha);ctx.fillStyle=color
  ctx.fillRect(Math.round(x),Math.round(y),len,len)
 }
 const width=scale>1.04&&script?2:1
 return (elapsed,ox,oy,variant)=>{
  if(elapsed<0||elapsed>=5.5)return
  const dusk=clamp((elapsed-.12)*2.8)*clamp((5.25-elapsed)*1.32)
  const time=elapsed-.19
  const focus=clamp(time/.83)
  ctx.save()
  ctx.globalAlpha=dusk;ctx.fillStyle=shade;ctx.fillRect(0,top-28,w,size+56)
  ctx.globalCompositeOperation='lighter'
  for(const pt of lights){
   const {x,y,f,phase,delay,drift,fall,bright,mist}=pt
   const end=clamp((time-3.35-f*.33-mist*.42)/1.09)
   const travel=clamp((time-delay)/.49)
   if(!travel||end>=1)continue
   const rest=(1-travel)**2.85,drip=end**1.85
   const tx=x+(ox-x)*rest+drift*drip+Math.sin(phase)*24*rest*(1-rest)
   const ty=y+(oy-y)*rest+drip*fall-44*rest*(1-rest)
   const pulse=.81+.19*Math.sin(phase+time*(4.2+mist*5))
   const opacity=(1-end)*pulse*clamp(travel*3.5)
   const ruby=f>.344&&f<.533
   const ink=inks[ruby?1:variant%2?2:0]
   if(rest>.02){
    const vx=(ox-x)*rest*.15,vy=(oy-y)*rest*.15
    for(let k=1;k<=4;k++)dot(tx+vx*k/4,ty+vy*k/4,1,ink[1],opacity*(5-k)*.11)
   }
   if(bright<.66||!script){
    dot(tx-2,ty-2,width+4,ink[0],opacity*(script?.062:.037))
    dot(tx-1,ty-1,width+2,ink[1],opacity*(script?.17:.08))
   }
   if(bright>.92&&pulse>.90){
    dot(tx-2,ty,1,ink[1],opacity*.81);dot(tx+2,ty,1,ink[1],opacity*.81)
    dot(tx,ty-2,1,ink[2],opacity*.82);dot(tx,ty+2,1,ink[2],opacity*.82)
   }
   if(script&&bright>.69){
    const k=(time*1.16+phase)%1.9
    if(k<1)dot(tx+drift*.26*k,ty+fall*.46*k*k,1,ink[1],opacity*(1-k)*.69)
   }
   dot(tx,ty,bright<.41?width:1,bright<.64?ink[2]:ink[1],opacity*(script?1.13:.97))
  }
  // A small ruby heart is the dot of an i. It lights a beat after the stem.
  for(const u of loveDots){
   const phase=time-u/designWidth*.72
   const fade=clamp((phase-.32)*5)*clamp((4.48-phase)*1.75)
   if(!fade)continue
   const x=Math.round(left+scale*u),y=Math.round(top+scale*8+(1-fade)*3)
   const unit=scale>1.04?1.5:1
   const sparkle=fade*(.92+.08*Math.sin(time*9))
   dot(x-4*unit,y-3*unit,Math.round(8*unit),'#ff2558',.14*fade)
   ctx.globalCompositeOperation='source-over'
   ctx.globalAlpha=sparkle;ctx.fillStyle='#ff5f9e'
   for(let j=0;j<5;j++){
    const a=[2,3,2,1,0][j]
    ctx.fillRect(Math.round(x-unit*a),Math.round(y+(j-2)*unit),Math.round(unit*(a*2+1)),Math.ceil(unit))
   }
   ctx.fillStyle='#301740'
   ctx.fillRect(x,Math.round(y-2*unit),Math.ceil(unit),Math.ceil(unit))
   ctx.globalCompositeOperation='lighter'
   dot(x-unit,y-unit,Math.ceil(unit),'#ffe2aa',sparkle)
  }
  if(time>0&&time<1){
   const x=left+span*focus,y=top+size*.64+Math.cos(time*18)*size*.25
   const a=clamp((1-time)*4)
   dot(x-2,y-2,5,'#ff8147',a*.22);dot(x-1,y-1,3,'#fff0a2',a*.7);dot(x,y,1,'#ffffff',a)
  }
  ctx.restore()
 }
}

// Burst paths are evaluated in elapsed seconds. Dropped frames and a phone
// waking from sleep cannot accelerate the show or build a queue of launches.
function wishFireworks(ctx,w,h,shore,cx,mini){
 const tau=Math.PI*2
 const palettes=[
  ['#ff681b','#ffb62c','#ffe269','#fffbcf'],['#fd2860','#ff5397','#ffb1c6','#fff1cd'],
  ['#1990da','#38dcff','#a2ffff','#fff9da'],['#9878fa','#e69eff','#ffcdf9','#fffbe9'],
  ['#fe6f50','#ff9868','#ffa1d3','#fff7cc']
 ]
 const dots=(x,y,size,color,opacity)=>{
  if(opacity<=0)return
  ctx.globalAlpha=Math.min(opacity,1)
  ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),size,size)
 }
 function bloom(x,y,r,tint,a){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,tint);g.addColorStop(.39,tint+'70');g.addColorStop(1,tint+'00')
  ctx.globalAlpha=Math.min(1,a);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 const base=Math.min(w*.19,h*.2),wide=w>h*1.25
 let seed=2109
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const bursts=[]
 function fire(t,x,y,r,scheme,pattern,instant=false){
  // In a wide window the clock tower fills the centre. Keep both
  // lobes and the bottom of a heart clear of its highest pennant.
  if(pattern===1&&Math.abs(x-cx)<r+25){
   const room=shore-164
   r=Math.min(r,room*.43)
   y=Math.max(r*.95+2,Math.min(room-r*1.15,y))
  }
  const trails=[],n=pattern===1?138:pattern===2?152:139
  const launch=instant?0:Math.max(.41,Math.min(.91,(shore-y)/h*1.36))
  const start=cx+Math.sign(x-cx)*(39+rand()*42)
  const pal=palettes[scheme%palettes.length]
  for(let i=0;i<n;i++){
   let a=i*2.39996322972865,rad=Math.sqrt(1-(i/n*2-1)**2)*(.86+rand()*.2)
   if(pattern===2)rad=([1,.98,.6,.44,.28][i%5]+rand()*.06)
   let vx=Math.cos(a)*rad,vy=Math.sin(a)*rad
   if(pattern===1){
    const v=i/n*tau
    vx=Math.sin(v)**3
    vy=(-13*Math.cos(v)+5*Math.cos(2*v)+2*Math.cos(3*v)+Math.cos(4*v)-2.2)/16
    if(i%4===0){vx*=.71;vy*=.71}
   }
   const life=(pattern===1?1.55:1.15)+rand()*.8
   trails.push([vx*r,vy*r,life,rand()*6,pattern===2?i%3:i%2])
  }
  bursts.push({start,x,y,at:t+launch,launch,pal,trails,pattern,r})
  if(bursts.length>10)bursts.shift()
 }
 const show=[
  [0,-.95,.36,.96,0,0],[.29,.92,.49,.84,1,2],[1.08,.27,.27,.94,2,0],
  [1.52,-1.25,.53,.53,3,0],[2.08,1.32,.54,.53,0,0],[2.72,-.82,.39,1.08,4,2],
  [3.09,.88,.33,1.02,3,0],[3.97,-.16,.23,.75,0,0],
  [4.86,-1.2,.53,.68,2,2],[5.04,1.24,.5,.67,2,2],
  [5.75,0,.31,1.15,1,1],[6.29,-.94,.48,.86,0,0],[6.61,.94,.45,.89,0,0],
  [7.8,-.63,.32,.9,3,0],[8.04,.74,.38,.92,4,0],
  [9.17,.15,.31,1.08,0,2],[9.62,-1.12,.54,.66,2,0],[10.08,1.22,.44,.66,1,2],
  [11.3,-.92,.4,.86,2,0],[11.55,.86,.46,1,3,0],[12.47,0,.27,.9,1,1],
  [12.69,-1.24,.54,.61,4,0],[12.91,1.3,.54,.63,0,0]
 ]
 let order=0,clicks=0
 function enter(seq,time){
  const [,side,top,scale,color,kind]=seq
  const offset=wide?Math.min(w*.246,h*.485):w*.236
  const size=base*scale*(kind===1?.87:1)
  const y=kind===1&&!mini?shore*(wide?.218:.265):shore*(top+(wide?0:.04))
  fire(time,cx+side*offset,Math.max(y,size*.84),size,color,kind)
 }
 function scene(t){
  // Screen blending allows the trails to light the graduated sky.
  ctx.save();ctx.globalCompositeOperation='lighter'
  while(true){
   const seq=show[order%show.length],time=14.6*Math.floor(order/show.length)+seq[0]
   if(time>t)break
   if(time>t-3.4)enter(seq,time)
   order++
  }
  for(let j=bursts.length-1;j>=0;j--){
   const {x,y,at,launch,start,pal,trails,pattern,r}=bursts[j],dt=t-at
   if(dt< -launch)continue
   if(dt>2.42){bursts.splice(j,1);continue}
   if(dt<0){
    if(launch<=0)continue
    for(let i=0;i<36;i++){
     const q=1+(dt-i*.009)/launch
     if(q<0)break
     const px=start+(x-start)*q+Math.sin(q*3)*3
     const py=shore-5+(y-shore+5)*(1-(1-q)**1.35)
     const wiggle=Math.cos(i*8+t*8)*i*.058
     dots(px+wiggle,py,i<3?2:1,i<6?pal[3]:pal[1],1-i/36)
     if(!i)bloom(px,py,6,pal[1],.7)
    }
    continue
   }
   const flash=Math.max(0,1-dt*3.4)
   bloom(x,y,r*(.88+dt*.34),pal[0],.35*Math.max(0,1-dt*.64)+flash*.18)
   if(flash>0)bloom(x,y,13,pal[3],flash)
   const length=pattern===1?4:8
   for(let k=0;k<trails.length;k++){
    const [vx,vy,life,phase,tone]=trails[k]
    if(dt>=life)continue
    const fade=Math.min(1,(life-dt)*1.75)
    const shimmer=.78+.22*Math.sin(phase*21+t*(10+phase))
    if(dt>.84&&Math.sin(phase+t*17)<-.93)continue
    // Long, tapered streaks peel into embers as the shells fall.
    if(pattern!==1&&dt<1.32&&k%3!==2){
     const from=Math.max(.02,dt-.29-.20*(1-dt*.7))
     const tail=(1-Math.exp(-from*2.75))*1.07
     const end=(1-Math.exp(-dt*2.75))*1.07
     ctx.globalAlpha=Math.max(0,.69*(1-dt*.62))*fade*shimmer
     ctx.lineWidth=.85
     ctx.strokeStyle=pal[0]
     ctx.beginPath();ctx.moveTo(x+vx*tail,y+vy*tail+from*from*6.7)
     ctx.lineTo(x+vx*end,y+vy*end+dt*dt*6.7);ctx.stroke()
    }
    for(let l=length-1;l>=0;l--){
     const age=dt-l*(.025+phase*.004)
     if(age<0)continue
     const dist=(1-Math.exp(-age*2.75))*(pattern===1?1:1.07)
     const px=x+vx*dist+Math.sin(phase+age)*age*1.6
     const py=y+vy*dist+age*age*(pattern===1?3:6.7)
     if(l===0){
      const bright=k%7===0&&shimmer>.74
      if(bright){
       dots(px-1,py,1,pal[0],fade*.44);dots(px+1,py,1,pal[0],fade*.44)
       dots(px,py-1,1,pal[1],fade*.54);dots(px,py+1,1,pal[1],fade*.54)
      }
      if(bright||pattern===1){
       dots(px-1,py-1,3,pal[0],fade*shimmer*(bright?.24:.12))
      }
      ctx.globalCompositeOperation='source-over'
      dots(px,py,bright?2:1,bright||dt<.17?pal[3]:pal[1+tone],fade*shimmer)
      ctx.globalCompositeOperation='lighter'
     }else dots(px,py,1,pal[l===1?tone:0],fade*(length-l)/length*.48)
    }
   }
  }
  ctx.restore()
 }
 return {scene,tap(x,y,t,still){
  const radius=base*(.72+.29*rand())
  const hue=clicks++%4
  const heart=hue===0
  const px=Math.max(radius*.76,Math.min(w-radius*.76,x))
  const py=Math.max(radius*.82,Math.min(shore*(Math.abs(px-cx)<54?.36:.63),y))
  fire(still?t-.79:t,px,py,radius,heart?1:(hue+1)%4,heart?1:hue%2?0:2,still)
 }}
}
function paintWish(canvas,mode,signature=''){
 const day=mode==='paper',mini=mode==='banner',quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const output=canvas.getContext('2d',{alpha:false})
 const full=!day&&!mini,stage=full?canvas.closest('#wishStage'):null
 const status=stage?.querySelector('.wishWhisper')
 const message=stage&&typeof signature==='string'?Array.from(signature.trim()).slice(0,16).join(''):''
 let words,flight=null,count=0
 let width=0,height=0,base,mix,show,reflections,surface,active=true,frame=0,last=0,age=0
 function measure(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return false
  const aspect=Math.min(14,Math.max(.34,w/h))
  const n=day?202:mini?211:Math.max(305,228/aspect)
  const x=Math.round(aspect*n),y=Math.round(n)
  if(width===x&&height===y)return true
  width=canvas.width=x;height=canvas.height=y;words=null
  base=wishLandscape(width,height,day,mini)
  const src=document.createElement('canvas');src.width=width;src.height=base.shore
  mix=src.getContext('2d',{alpha:false})
  const {shore,cx}=base
  if(!day)show=wishFireworks(mix,width,height,shore,cx,mini)
  surface=output.createLinearGradient(0,shore,0,height)
  surface.addColorStop(0,day?'#438fa58c':'#44399748')
  surface.addColorStop(.57,day?'#3faed295':'#19164aa6')
  surface.addColorStop(1,day?'#42b8ddba':'#040924f8')
  let seed=9
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  reflections=Array.from({length:Math.min(625,Math.round(width*(height-shore)/95))},()=>{
   const x=rand()*width,y=rand()**1.36,light=Math.abs(x-cx)<width*.12&&rand()<.45
   return {x,y,light,n:1+rand()*4+y*5,off:rand()*9}
  })
  return true
 }
 function draw(){
  if(!base)return
  const t=day?0:mini?1.64:quiet.matches?1.57:age
  const {sky,front,shore,twinkles}=base
  mix.drawImage(sky,0,0)
  if(!day){
   for(const {x,y,phase} of twinkles){
    const a=.5+.5*Math.sin(t*2+phase)
    mix.fillStyle='#fff3c6';mix.globalAlpha=a*.87
    mix.fillRect(x-1,y,3,1);mix.fillRect(x,y-1,1,3)
   }
   mix.globalAlpha=1
   show.scene(t)
   if(flight){
    const elapsed=t-flight.at
    if(elapsed>=5.5){
     flight=null
     if(status)status.textContent=''
    }else{
     if(!words)words=makeSkywriting(mix,width,height,shore,message,stage)
     words(elapsed,flight.x*width,flight.y*height,flight.tone)
    }
   }
  }
  mix.drawImage(front,0,0)
  output.drawImage(mix.canvas,0,0)
  const depth=height-shore
  for(let row=0;row<depth;row++){
   const a=row/depth,b=Math.sin(row*99+t*2.4)+Math.cos(row*2+t*1.6)+Math.sin(row/5-t)
   const dx=Math.round(b*(a*4+.75)),sy=Math.max(0,shore-1-Math.round(a**1.12*shore*.95+Math.abs(b)*a*5))
   output.drawImage(mix.canvas,0,sy,width,1,-Math.abs(dx)-dx,shore+row,width+2*Math.abs(dx),1)
  }
  output.fillStyle=surface;output.fillRect(0,shore,width,depth)
  for(const {x,y,n,off,light} of reflections){
   const f=Math.sin(t*2+off)
   output.globalAlpha=(.56+.44*f)*(.86-.65*y)
   output.fillStyle=day?'#ffffea':light?'#ffbd84':'#838cfb'
   output.fillRect(Math.round(x+f*4),Math.round(shore+y*depth),Math.round(n),1)
  }
  output.globalAlpha=1
 }
 function tick(now){
  frame=0
  if(!active||document.hidden||!canvas.isConnected||quiet.matches||!canvas.clientWidth)return
  if(!last||now-last>=31){
   if(last)age+=Math.min((now-last)/1000,.075)
   last=now;draw()
  }
  frame=requestAnimationFrame(tick)
 }
 function restartMotion(){
  width=0;age=0
  if(flight)flight.at=(quiet.matches?1.57:0)-2
  resync()
 }
 function resync(){
  if(!active)return
  cancelAnimationFrame(frame);last=0
  if(document.hidden||!measure())return
  draw()
  if(!day&&!mini&&!quiet.matches)frame=requestAnimationFrame(tick)
 }
 const resize=new ResizeObserver(resync);resize.observe(canvas)
 function send(e){
  if(!show||!active||document.hidden)return
  const bounds=canvas.getBoundingClientRect()
  const x=e.detail?(e.clientX-bounds.left)/bounds.width*width:width*(.27+Math.random()*.46)
  const y=e.detail?(e.clientY-bounds.top)/bounds.height*height:base.shore*.27
  const t=quiet.matches?1.57:age
  show.tap(x,y,t,quiet.matches)
  if(message){
   const elapsed=flight?t-flight.at:Infinity
   // Rapid taps relight the same line and still launch a separate shell.
   if(!flight||elapsed>=3.5||quiet.matches){
    flight={x:Math.min(.9,Math.max(.1,x/width)),y:Math.min(.55,Math.max(.08,y/height)),
     at:t-(quiet.matches?2:0),tone:count++}
   }else if(elapsed>1.45)flight.at=t-1.45
   if(status)status.textContent=message
  }
  draw()
 }
 if(!day&&!mini){
  canvas.parentElement.addEventListener('click',send)
  quiet.addEventListener?.('change',restartMotion)
 }
 document.addEventListener('visibilitychange',resync)
 resync()
 return ()=>{
  active=false;cancelAnimationFrame(frame);resize.disconnect()
  flight=null;words=null
  if(status)status.textContent=''
  document.removeEventListener('visibilitychange',resync)
  quiet.removeEventListener?.('change',restartMotion)
  canvas.parentElement?.removeEventListener('click',send)
 }
}

// Shared by the creator's unsent preview and the authenticated calendar.
const wishDay='2026-12-21'
let stopPaper,stopShow,wishStyles
function focusWish(button){
 button.classList.add('wishInitial')
 button.addEventListener('blur',()=>button.classList.remove('wishInitial'),{once:true})
 button.focus({preventScroll:true})
}
function drawWishPostcard(){
 if(!wishStyles){
  wishStyles=document.createElement('style')
  wishStyles.textContent="/* Mounted only for an authorized, open postcard. */\n#modal:has(.wishPaper){\n width:min(487px,92vw);margin:auto;background:#fffbef;border:1px solid #fff5d8;color:#292858;\n box-shadow:0 24px 84px #100f4947,0 0 0 1px #2c205c29;border-radius:16px\n}\n#modal:has(.wishPaper)::backdrop{background:radial-gradient(ellipse at 50% 60%,#6553917a,#161441c4);backdrop-filter:blur(6px)}\n#modal:has(.wishPaper) .inner{padding:14px 19px 17px}\n#modal:has(.wishPaper) .inner>.split{margin-bottom:10px}\n#modal:has(.wishPaper) #heading{font-size:14px;letter-spacing:2px;font-weight:650;color:#534774;display:flex;align-items:center;gap:8px}\n#modal:has(.wishPaper) #heading:before{content:\"✦\";color:#d17942;font-size:18px}\n#modal:has(.wishPaper) .icon{color:#534775;width:34px;height:34px;border-radius:50%;background:#ede8dc94}\n#modal .wishPaper{padding:0;margin:0;border:none;border-radius:0;background:transparent;box-shadow:none;overflow:visible}\n#modal .wishPaper article{padding:0;background:transparent}\n#modal .wishPaper .wishSketch{display:block;width:100%;height:auto;aspect-ratio:2.04;image-rendering:pixelated;border-radius:5px}\n#modal .wishPaper .lc-post-strip{margin:13px 9px 0 10px;align-items:center;flex-wrap:nowrap;min-height:46px}\n#modal .wishPaper .wishName{font:italic 26px/1.2 \"Baskerville\",\"Palatino Linotype\",Georgia,serif;letter-spacing:-.8px;color:#3f3865}\n#modal .wishPaper .lc-postmark{margin-left:auto;gap:0;color:#a25861;transform:rotate(-9deg);padding:0;border:0}\n#modal .wishPaper .lc-postmark time{display:block;box-sizing:border-box;margin-left:-9px;width:46px;height:46px;text-align:center;border:1px solid;border-radius:50%;outline:1px dashed #b4656866;outline-offset:2px;padding-top:10px;font:600 9px/1.25 ui-monospace,Menlo,monospace}\n#modal .wishPaper .lc-postmark time span{font-size:11px;letter-spacing:1px}\n#modal .wishPaper article p{margin:4px 10px 16px;color:#342f52;font:500 clamp(16px,4.6vw,19px)/2 \"Kaiti SC\",\"STKaiti\",\"Songti SC\",\"Noto Serif CJK SC\",serif;letter-spacing:.025em;overflow-wrap:anywhere}\n#modal .wishPaper article p span{display:block}\n#modal .wishPaper .lc-gift-link{margin:0 10px 13px}\n#modal:has(.wishPaper) .lc-receipt{border-top:1px dashed #bba6a9b3;margin-top:5px;padding-top:13px}\n#modal:has(.wishPaper) .lc-receipt small{color:#74697b;line-height:1.65;font-size:11px}\n#modal:has(.wishPaper) #keepCard{background:#423877;color:#fffcf1;border:1px solid #3c3372;min-width:89px;border-radius:12px;font-size:15px;letter-spacing:1px}\n#modal:has(.wishPaper) #keepCard:hover{background:#564b95}\n#modal:has(.wishPaper) #keepCard:focus-visible:not(.wishInitial){outline:2px solid #cc7785;outline-offset:2px}\n#modal:has(.wishPaper) #keepCard.wishInitial{outline:none}\n@media(max-width:500px){\n #modal:has(.wishPaper) .inner{padding:10px 12px 14px}\n #modal .wishPaper .lc-post-strip{margin:11px 8px 0 6px}\n #modal .wishPaper .wishSketch{aspect-ratio:1.77}\n #modal .wishPaper article p{margin:5px 6px 14px}\n #modal .wishPaper .wishName{font-size:23px}\n #modal:has(.wishPaper) .lc-receipt{gap:6px}\n #modal:has(.wishPaper) #keepCard{min-width:75px}\n}\n@media(max-width:360px){\n #modal:has(.wishPaper) .lc-receipt small{max-width:141px}\n #modal .wishPaper .lc-postmark svg{width:30px}\n #modal .wishPaper article p{font-size:15.5px}\n}\n@media(max-height:540px) and (min-aspect-ratio:6/5){\n #modal:has(.wishPaper.paper){width:min(740px,95vw)}\n #modal .wishPaper.paper article{display:grid;grid-template-columns:minmax(0,1fr) minmax(274px,1fr);column-gap:10px;align-items:center}\n #modal .wishPaper.paper .wishSketch{grid-row:1/4;aspect-ratio:1.87}\n #modal .wishPaper.paper article p{font-size:16px}\n #modal:has(.wishPaper) .inner{padding:6px 14px 9px}\n #modal:has(.wishPaper) .inner>.split{margin-bottom:5px}\n #modal:has(.wishPaper) .lc-receipt{padding-top:7px}\n}\nbody:has(#wishStage){overflow:hidden}\n#modal:has(#wishStage){\n position:fixed;inset:0;border:none;box-shadow:none;padding:0;margin:0;border-radius:0;\n width:100%;max-width:none;height:100%;height:100dvh;max-height:none;background:#080e32;color:#fff5df;overflow:hidden;overscroll-behavior:contain\n}\n#modal:has(#wishStage)::backdrop{background:#080e32}\n#modal:has(#wishStage) .inner{height:100%;padding:0}\n#modal:has(#wishStage) .inner>.split{display:none}\n#wishStage{position:relative;width:100%;height:100%;isolation:isolate;overflow:hidden;user-select:none;-webkit-user-select:none;line-height:1.2}\n#wishSky,#wishRibbon{border:none;display:block;width:100%;padding:0;margin:0;border-radius:0;background:#101640;touch-action:manipulation;transform:none}\n#wishSky{height:100%;cursor:crosshair;-webkit-tap-highlight-color:transparent}\n#wishStage #wishSky:focus{outline:none}\n#wishStage #wishSky:focus-visible:not(.wishInitial){outline:1px dashed #fbecb2a3;outline-offset:-10px}\n#wishStage #wishSky:active,#wishRibbon:active{transform:none}\n#wishSky canvas,#wishRibbon canvas{display:block;width:100%;height:100%;image-rendering:pixelated;pointer-events:none}\n.wishWhisper{position:absolute;clip-path:inset(50%);overflow:hidden;white-space:nowrap;width:1px;height:1px}\n.wishTop{\n position:absolute;top:max(env(safe-area-inset-top),clamp(19px,4vh,48px));left:max(env(safe-area-inset-left),clamp(22px,4vw,72px));\n right:max(env(safe-area-inset-right),clamp(22px,4vw,72px));display:flex;align-items:center;justify-content:space-between;\n color:#fff1cd;pointer-events:none;text-shadow:0 2px 10px #100f42\n}\n.wishTop em{font:italic clamp(26px,3.4vw,41px)/1 \"Baskerville\",\"Palatino Linotype\",Georgia,serif;letter-spacing:-.7px}\n.wishTop small{display:block;font:500 10px/1.1 ui-monospace,Menlo,monospace;letter-spacing:1.9px;margin-top:8px}\n#modal #wishHome,#wishRibbon span,body.wish-night #scenery #land{\n font:500 13px/1.2 \"PingFang SC\",\"Microsoft YaHei\",sans-serif;color:#fff7e4;background:#15143eab;\n border:1px solid #ffcfa652;box-shadow:0 1px 12px #0f19431a;border-radius:99px;letter-spacing:.03em\n}\n#modal #wishHome{pointer-events:auto;display:flex;gap:10px;align-items:center;height:42px;padding:0 16px}\n#modal #wishHome span{font-size:18px}\n#modal #wishHome:hover,#wishRibbon:hover span,body.wish-night #scenery #land:hover{background:#333475;border-color:#ffedb998}\n#wishStage #wishHome:focus-visible,#wishRibbon:focus-visible{outline:2px solid #fff1cd;outline-offset:-4px}\n.wishPrompt{position:absolute;bottom:max(env(safe-area-inset-bottom),6%);left:0;width:100%;text-align:center;font-size:clamp(13px,2.5vw,15px);color:#fff9e9;letter-spacing:2px;text-shadow:0 1px 5px #000339,0 1px 12px #060e33;pointer-events:none;transition:opacity .8s}\n.wishPrompt span{color:#ffd79f;margin:0 8px}\n.wishSent .wishPrompt{opacity:0}\nbody.wish-night{--paper:#f4f1f9;--green:#554486}\nbody.wish-night #scenery{overflow:hidden;border-color:#191443}\nbody.wish-night #scenery #land{\n position:absolute;z-index:1;left:max(13px,calc((100% - 1160px)/2));bottom:13px;\n width:auto;min-width:0;height:38px;min-height:0;padding:0 15px;\n display:flex;align-items:center;justify-content:center\n}\nbody.wish-night #scenery #land::after{content:\"小镇来信\"}\n#wishRibbon{position:relative;height:clamp(155px,17.5vw,307px);cursor:pointer}\n#wishRibbon span{display:flex;align-items:center;height:38px;padding:0 15px;position:absolute;right:max(13px,calc((100% - 1160px)/2));bottom:13px}\n#scenery.compact #wishRibbon{height:110px}\n@media(max-width:600px){\n .wishTop small{font-size:9px;letter-spacing:1.2px}\n #modal #wishHome{gap:7px;height:40px;padding:0 12px}\n .wishPrompt{bottom:max(env(safe-area-inset-bottom),7%);letter-spacing:.5px}\n #wishRibbon{height:clamp(166px,47vw,224px)}\n body.wish-night #scenery #land,#wishRibbon span{bottom:8px;font-size:12px;height:36px;padding:0 11px}\n}\n@media(max-height:490px){\n .wishTop{top:12px}\n .wishTop em{font-size:23px}\n .wishTop small{font-size:8px;margin-top:5px}\n #modal #wishHome{height:36px;font-size:12px}\n .wishPrompt{bottom:6%;font-size:12px}\n}\n@media(prefers-reduced-motion:no-preference){\n #modal[open]:has(.wishPaper){animation:wishUnfold .44s cubic-bezier(.18,.76,.23,1)}\n #wishSky canvas{animation:wishAfterglow .75s ease-out}\n .wishTop,.wishPrompt{animation:wishWords 1.6s ease-out}\n @keyframes wishUnfold{from{opacity:0;transform:translateY(19px) rotate(-1.2deg)}to{opacity:1;transform:none}}\n @keyframes wishAfterglow{from{opacity:.27}to{opacity:1}}\n @keyframes wishWords{0%,42%{opacity:0}100%{opacity:1}}\n}\n@media(prefers-reduced-motion:reduce){.wishPrompt{transition:none}}\n@media print{#wishRibbon,#scenery #land::after{display:none}}\n"
  document.head.append(wishStyles)
 }
 stopPaper?.();stopPaper=null
 const card=$('#post')
 card.classList.add('wishPaper')
 const illustration=card.querySelector('.landscape')
 if(illustration){
  const canvas=document.createElement('canvas');canvas.className='wishSketch'
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','彩色热气球飘过湖畔的钟楼和城堡')
  illustration.replaceWith(canvas);stopPaper=paintWish(canvas,'paper')
 }
 const strip=card.querySelector('.lc-post-strip')
 if(!strip.querySelector('b'))strip.insertAdjacentHTML('afterbegin','<b class="wishName" lang="en">Dear Liam,</b>')
 const stamp=strip.querySelector('.lc-postmark')
 stamp.innerHTML='<svg width="45" height="32" viewBox="0 0 45 32" fill="none" aria-hidden="true"><path d="M1 10 q6 -4 12 0 t12 0 t12 0 t12 0 M1 16 q6 -4 12 0 t12 0 t12 0 t12 0 M1 22 q6 -4 12 0 t12 0 t12 0 t12 0" stroke="currentColor"/></svg><time datetime="'+wishDay+'">21 DEC<br><span>2026</span></time>'
 const note=card.querySelector('article p')
 if(note&&!note.textContent.includes('\n')&&note.textContent.length<=36){
  const at=note.textContent.indexOf('～')+1
  if(at>1&&at<note.textContent.length){
   const rest=document.createElement('span');rest.textContent=note.textContent.slice(at)
   note.textContent=note.textContent.slice(0,at);note.append(rest)
  }
 }
}
// The button name describes where this particular view returns.
function wishStageHTML(returnLabel){
 return `<div id="wishStage">
  <button type="button" id="wishSky" aria-label="点一下夜空，放一朵烟花"><canvas aria-hidden="true"></canvas></button>
  <span class="wishWhisper" role="status" aria-live="polite" aria-atomic="true"></span>
  <div class="wishTop"><div lang="en"><em>For Liam</em><small>21 DEC 2026</small></div>
   <button type="button" id="wishHome" data-act="close">${returnLabel} <span aria-hidden="true">→</span></button></div>
  <div class="wishPrompt" aria-hidden="true"><span>✦</span> 点一下夜空，放一朵烟花 <span>✦</span></div>
 </div>`
}
function lightWishStage(signature){
 focusWish($('#wishSky'))
 stopShow=paintWish($('#wishSky canvas'),'show',signature)
 $('#wishSky').addEventListener('click',()=>$('#wishStage')?.classList.add('wishSent'),{once:true})
 // Keep the hint discoverable for a keyboard user returning via Tab.
 $('#wishSky').addEventListener('focus',()=>$('#wishStage')?.classList.remove('wishSent'))
}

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
 $('#skyTextRow').hidden=day!==wishDay
 $('#skyText').value=day===wishDay?c?.skyText||'':''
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
 const skyText=which===wishDay?$('#skyText').value.trim():''
 return {title,day:which,body,link,scene,photo:image,rev:find()?.rev||'',...(skyText?{skyText}:{})}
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
 $('#return').onclick=()=>modal.close();modal.showModal();previewWish(c.day,c.skyText)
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
$('#openTogether').onclick=e=>{e.preventDefault();openAuthorized('./#together')}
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

// An unsaved preview remains entirely local. Returning from the show
// leaves all the draft fields and the studio's dirty flag untouched.
function previewWish(day,signature){
 if(day!==wishDay)return
 drawWishPostcard()
 $('#post').insertAdjacentHTML('afterend','<div class="lc-receipt"><small>仅预览，不会寄出</small><div><button class="primary" id="viewShow" type="button">预览烟花</button></div></div>')
 $('#viewShow').onclick=()=>{
  stopPaper?.();stopPaper=null
  modal.innerHTML='<div class="inner"><h2 hidden id="heading">烟花预览</h2>'+wishStageHTML('继续编辑')+'</div>'
  $('#wishHome').onclick=()=>modal.close()
  lightWishStage(signature)
 }
 modal.addEventListener('close',()=>{
  stopPaper?.();stopShow?.();stopPaper=stopShow=null
  wishStyles?.remove();wishStyles=null
  if($('#wishStage')||$('#post.wishPaper'))modal.replaceChildren()
 },{once:true})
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
 const current=liveEdition()
 $('#releaseState').textContent='当前开放至 v'+current.version+'。'+(released(6)?'小岛和原版海风小馆已上线。':'')+(included(editions[4])?'':'火花商店仅作预告，暂不开放兑换。')+'夜市篇仅限创作室试玩，试玩存档与 Liam 的小馆分开。'
 const timing=item=>!included(item)?'已暂停':available(item)?(item.releasedOn||item.at).slice(5,10).replace('-','/')+'　已上线':item.at.slice(5,10).replace('-','/')+'　'+item.at.slice(11,16)
 chosen.innerHTML=editions.map(item=>{
  const held=item.id===5&&!included(item)
  return `<article class="${available(item)?'studio-past':''}"><time>${timing(item)}</time><div><b>v${item.version} · ${held?'火花商店':esc(item.title)}</b><p>${held?'只积累火花，暂时没有可以兑换的礼物。':esc(item.note)}</p></div></article>`
 }).join('')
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
 if(released(5))option('enableShop','shopClosed',true)
 else $('#enableShopStatus').textContent='仅预告'
}
studioSettings()

}
