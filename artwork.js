/* Original 16×16 pixel glyphs. No image or font requests. */
const Ink=(()=>{
const cache={},P={K:'#223353',B:'#3f7ad3',b:'#8bc7f3',C:'#49cddd',c:'#a1edf1',g:'#4fbb91',G:'#247973',v:'#abdb61',Y:'#ffba32',y:'#ffe574',o:'#e07439',O:'#ff9060',R:'#dd4462',r:'#ff6a69',p:'#ffb59e',L:'#ffe9bf',W:'#fffdf3',H:'#c9d8e4',w:'#f0f7ff',s:'#7869ba',S:'#b19bf8',l:'#ded5ff',h:'#475779',q:'#b87043',a:'#413960',D:'#342d47',d:'#766680'}
function make(key){
 if(cache[key])return cache[key]
 const cv=document.createElement('canvas');cv.width=cv.height=16
 const ctx=cv.getContext('2d')
 const r=(x,y,w,h,c)=>{ctx.fillStyle=P[c]||c;ctx.fillRect(x,y,w,h)},p=(x,y,c)=>r(x,y,1,1,c),
 ar=(x,y,rows)=>rows.forEach((s,j)=>[...s].forEach((c,i)=>{if(c!=='.')p(x+i,y+j,c)}))
 function frame(x,y,w,h,b,fg){r(x+1,y,w-2,h,b);r(x,y+1,w,h-2,b);r(x+1,y+1,w-2,h-2,fg)}
 const icon=(...rows)=>ar(0,0,rows)
 switch(key){
 case 'today': icon(
 '..........YY....',
 '.......KK.YYY...',
 '......KWrK.Y....',
 '.....KWrrrK.....',
 '....KWrrrrrK.KK.',
 '...KWrKKrrrKKrK.',
 '..KWrKLLKrrrKrK.',
 '.KWrK.WWLKrrrRK.',
 'KrrKWWWWLWKRRRKK',
 '.KKWWWHWWWWKKKK.',
 '..KWHWWWWWLLLK..',
 '..KWKKKWKKKLLK..',
 '..KWKbKWKgGLLK..',
 '.gKWKKKWKGGLLKv.',
 'GKggWWWLKGGLoKgK',
 '.KKKKKKKKKKKKKK.');break
 case 'calendar':
 frame(1,3,14,12,'K','W');r(2,4,12,3,'r');r(2,6,12,1,'R')
 for(let i of [4,10]){r(i,1,2,4,'K');r(i,2,1,2,'H')}
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)r(4+i*3,8+j*3,2,2,i===1&&j===0?'r':'h')
 r(2,13,12,1,'H');break
 case 'album':frame(1,5,14,9,'K','L');r(3,3,4,2,'K');r(4,4,2,1,'O');r(8,3,5,3,'K');r(9,4,3,1,'H');r(2,8,12,4,'b');r(2,9,1,3,'B');r(13,8,1,4,'B');frame(5,6,7,7,'K','w');frame(6,7,5,5,'B','K');p(8,8,'W');r(3,6,2,1,'r');break
 case 'mail':icon(
 '................',
 '................',
 '................',
 '..KKKKKKKKKKKK..',
 '.KWyyyyyyyyyyWK.',
 '.KOKyyyyyyyyKOK.',
 '.KYOKyyyyyyKOYK.',
 '.KYYOKyyyyKOYYK.',
 '.KYYYOKKKKOYYYK.',
 '.KYYKoLrrLoKYYK.',
 '.KYKoLLRRLLooYK.',
 '.KooLLLLLLLLooK.',
 '.KYYYYYYYYYYYYK.',
 '..KKKKKKKKKKKK..');break
 case 'gifts':icon(
 '................',
 '....KK....KK....',
 '...KWrK..KWrK...',
 '...KrRrKKrrRK...',
 '....KKKRrKKK....',
 '..KKKKKKKKKKKK..',
 '.KWWYYYrrYYYYYK.',
 '.KWYYYYrrYYYYYK.',
 '.KKKKKKKKKKKKKK.',
 '..KoooorrooooK..',
 '..KWYYYrrYYYOK..',
 '..KWYYYrrYYYOK..',
 '..KWYYYrrYYYOK..',
 '..KYYYYRRYYYOK..',
 '...KKKKKKKKKK...');break
 case 'shop':icon(
 '................',
 '................',
 '...KKKKKKKKKK...',
 '..KWrrWWrrWWrK..',
 '..KWrrWWrrWWrK..',
 '.KWWrrWWrrWWrrK.',
 '.KWWrrWWrrWWrrK.',
 '.KbbRRbbRRbbRRK.',
 '..KKKKKKKKKKKK..',
 '..KWcccccKYYYK..',
 '..KWcWcbcKYYOK..',
 '..KWbbbbbKKoOK..',
 '..KWWWWWWKYYOK..',
 '..KooooooKOOOK..',
 '..KKKKKKKKKKKK..');break
 case 'spark':case 'sparks':icon(
 '.......K........',
 '......KrK.......',
 '......KOrK......',
 '.....KYYOrK.....',
 '....KOYYOrK.K...',
 '...KOOYYOORKrK..',
 '..KOrOYYYOOrRK..',
 '..KrOOYYYYOrRK..',
 '.KrOOYYWyYOOrRK.',
 '.KrOYYWWWyYOrRK.',
 '.KrOYyWWWyYORRK.',
 '..KROYWLLyORRK..',
 '..KRRoyyyooRRK..',
 '...KKROOORRKK...',
 '.....KKKKKK.....');break
 case 'coin':frame(3,2,10,12,'K','o');frame(2,3,12,10,'K','Y');r(4,3,8,10,'Y');r(4,4,1,6,'y');r(5,3,4,1,'W');r(7,5,2,6,'o');r(7,5,1,5,'y');r(11,8,1,4,'o');break
 case 'heart':icon(
 '................',
 '................',
 '...KKK....KKK...',
 '..KrrrK..KrrrK..',
 '.KrWWrrKKrrrrrK.',
 '.KrWrrrrrrrrrrK.',
 '.KrrrrrrrrrrrRK.',
 '.KrrrrrrrrrrRRK.',
 '..KrrrrrrrrRRK..',
 '...KrrrrrrRRK...',
 '....KrrrrRRK....',
 '.....KrrRRK.....',
 '......KrRK......',
 '.......KK.......');break
 case 'lock':frame(4,1,8,8,'K','H');r(6,3,4,4,'W');frame(2,6,12,9,'K','Y');r(3,7,10,1,'y');r(4,13,8,1,'o');r(7,9,2,3,'K');break
 case 'ticket':frame(1,3,14,10,'K','l');r(2,4,12,1,'W');r(2,11,12,1,'S');r(2,7,1,2,'s');r(13,7,1,2,'s');for(let i=0;i<3;i++)r(10,5+i*3,1,1,'s');ar(4,5,['..s..','.sSs.','sSYSs','.sSs.','..s..']);break
 case 'dish':frame(1,8,14,5,'K','H');r(4,12,8,2,'K');r(3,9,10,2,'W');r(4,6,8,4,'Y');r(6,5,4,5,'y');ar(3,6,['gv.OO.vgr.','vGYooOgYgv','Y.rYYoYYGY']);r(4,10,8,1,'B');r(5,2,1,2,'b');r(9,1,1,3,'g');break
 case 'note':frame(2,2,12,13,'K','y');for(let i=5;i<=11;i+=3)r(4,i,i===11?5:8,1,'o');r(4,1,8,3,'W');r(6,1,5,3,'C');break
 case 'person':case 'maker':{
 icon(
 '......KKKK......',
 '....KKhhhhKK....',
 '...KhhKhhhhKK...',
 '..KhhKKKKKKKKK..',
 '..KKKKKKKKKKKK..',
 '..KKKppKKppKKK..',
 '..KKpLppLLLpKK..',
 '..KpLLKLLLKLLK..',
 '..KpLLKLLLKpLK..',
 '...KpLLLLLLpK...',
 '....KKppppKK....',
 '...KCCKLLKWCK...',
 '..KCcCCKKCCCgK..',
 '..KCCgCCCCgCgK..',
 '..KggKCCCCKggK..',
 '..KKKKKKKKKKKK..')
 if(key==='maker'){frame(3,2,10,4,'K','r');r(8,5,7,1,'K');r(9,4,5,1,'R');r(5,3,2,1,'W');r(6,13,4,2,'Y')}break}
 default:ar(4,4,['...KK...','..KyyK..','.KyyyyK.','KyyWWyyK','KyyWWyyK','.KyyyyK.','..KyyK..','...KK...'])
 }
 return cache[key]=cv.toDataURL()
}
function i(name,px=22){return `<img class="pixel" width="${px}" height="${px}" alt="" draggable="false" src="${make(name)}">`}
return {make,i}
})()


function makeCoast(canvas) {
  'use strict';
  // All coordinates are measured on the artwork's pixel grid.
  const H=150, horizon=78, TAU=Math.PI*2, rnd=Math.round;
  const output=canvas.getContext('2d',{alpha:false});
  canvas.style.imageRendering='pixelated';
  let W=0,ctx,sky,shore,walk,car,small,slim,beacon,lookout,trainLength,random;
  const int=(a,b)=>a+Math.floor(random()*(b-a+1));
  const pick=arr=>arr[int(0,arr.length-1)];
  const surface=(w=W,h=H)=>{const s=document.createElement('canvas');s.width=w;s.height=h;return s};
  const drawOn=(s,fn)=>{const old=ctx;ctx=s.getContext('2d');fn();ctx=old};
  function pigment(a,b,t) {
    const x=parseInt(a,16),y=parseInt(b,16),mix=s=>rnd((x>>s&255)*(1-t)+(y>>s&255)*t);
    return ((mix(16)<<16)+(mix(8)<<8)+mix(0)).toString(16).padStart(6,'0');
  }
  const r=(x,y,w,h,c)=>{ctx.fillStyle='#'+c;ctx.fillRect(rnd(x),rnd(y),rnd(w),rnd(h))};
  const d=(x,y,c)=>r(x,y,1,1,c);
  const stripe=(x,y,n,c)=>r(x,y,n,1,c);
  function line(x0,y0,x1,y1,c){
    let x=rnd(x0),y=rnd(y0);x1=rnd(x1);y1=rnd(y1);
    const dx=Math.abs(x1-x),dy=-Math.abs(y1-y),sx=x<x1?1:-1,sy=y<y1?1:-1;
    let e=dx+dy;
    for(;;){d(x,y,c);if(x===x1&&y===y1)break;const k=2*e;if(k>=dy){e+=dy;x+=sx}if(k<=dx){e+=dx;y+=sy}}
  }
  function poly(c,...a){
    let lo=Infinity,hi=-Infinity;
    for(let i=0;i<a.length;i++){a[i]=rnd(a[i]);if(i%2){lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i])}}
    for(let y=lo;y<=hi;y++){
      const points=[];
      for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
        if((a[i+1]>y)!==(a[j+1]>y))points.push(rnd(a[i]+(y-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1])));
      }
      points.sort((a,b)=>a-b);
      for(let k=0;k+1<points.length;k+=2)stripe(points[k],y,points[k+1]-points[k]+1,c);
    }
    for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)line(a[j],a[j+1],a[i],a[i+1],c);
  }
  function oval(x,y,rx,ry,c,clip=Infinity){
    for(let k=-ry;k<=ry&&y+k<=clip;k++){const half=rnd(rx*Math.sqrt(1-k*k/((ry+.27)*(ry+.27))));stripe(x-half,y+k,half*2+1,c)}
  }
  function stroke(x,y,dx,dy,h,c){
    const n=Math.max(3,Math.abs(dx),Math.abs(dy));
    let a=x,b=y;
    for(let i=1;i<=n;i++){const t=i/n,xx=x+t*dx,yy=y+t*dy-4*t*(1-t)*h;line(a,b,xx,yy,c);a=xx;b=yy}
  }
  function vertical(y1,y2,top,bottom){
    for(let y=y1;y<=y2;y++)stripe(0,y,W,pigment(top,bottom,(y-y1)/Math.max(1,y2-y1)));
  }
  // A sunlit stack of cumulus. The folded edges connect the light lobes
  // with the reflected blue on their undersides.
  function cloud(cx,base,sx,sy){
    const x=cx-119*sx,y=base-69*sy;
    const p=(color,...a)=>poly(color,...a.map((v,i)=>i%2?y+v*sy:x+v*sx));
    const milk='fffef0',lit='f4ffff',breeze='d7f8fc',mist='b3eafc',blue='95d6ff',shade='7fbff7';
    p(milk,
      0,66, 12,65, 16,61, 20,61, 25,58, 30,58, 38,53, 43,53, 47,49, 53,49, 52,47,
      57,43, 59,43, 62,38, 67,36, 70,36, 73,34, 78,34, 81,36, 83,36,
      82,33, 83,29, 80,27, 81,24, 85,21, 86,17, 91,13, 94,13, 98,11, 102,11, 103,10,
      107,10, 108,7, 112,5, 114,5, 115,3, 120,1, 124,1, 128,0, 132,1, 135,1, 141,5,
      142,8, 145,8, 147,12, 147,15, 151,17, 153,20, 156,21, 158,23, 158,27,
      156,28, 163,29, 166,32, 171,32, 175,36, 175,39, 181,38, 185,41, 185,44, 188,44,
      190,47, 197,47, 201,49, 202,52, 206,52, 211,56, 218,56, 225,61, 232,61, 238,65,
      216,68, 182,69, 23,69);
    p(lit,
      11,66, 33,61, 43,57, 55,56, 58,49, 62,47, 66,42, 70,42, 74,37, 79,37, 84,40,
      91,36, 86,30, 87,25, 90,23, 91,18, 97,16, 100,13, 107,13, 115,17, 114,11,
      117,8, 119,5, 125,5, 128,2, 133,3, 136,7, 140,7, 141,12, 144,13, 143,20,
      151,19, 156,23, 155,28, 152,31, 165,32, 172,37, 173,42, 179,41, 186,47,
      194,49, 199,54, 205,54, 213,60, 218,59, 233,65, 197,68, 12,68);
    p(breeze,
      54,60, 68,53, 65,47, 68,44, 70,49, 75,47, 80,47, 85,50, 88,50, 87,43, 93,41,
      96,37, 93,32, 94,26, 99,23, 101,19, 106,18, 110,20, 112,23, 115,23, 119,26,
      119,30, 123,30, 126,28, 129,28, 132,31, 135,30, 134,25, 137,22, 137,18, 140,16,
      140,9, 144,13, 145,19, 152,21, 154,26, 149,31, 149,35, 154,34, 159,36, 163,35,
      171,38, 171,43, 178,45, 177,48, 184,47, 189,52, 195,51, 201,56, 208,57,
      211,62, 224,63, 231,66, 178,68, 71,67);
    p(mist,76,62, 87,56, 91,56, 95,51, 102,52, 100,47, 105,46, 108,42, 108,38, 113,35,
      117,36, 119,40, 126,39, 126,35, 132,33, 137,33, 141,29, 146,26, 150,27, 146,33,
      149,39, 156,38, 158,42, 164,40, 169,44, 169,49, 176,49, 181,55, 188,54, 194,58,
      196,61, 202,59, 210,63, 224,65, 188,68, 76,67);
    p(blue,83,65, 100,62, 108,58, 114,59, 121,53, 120,47, 127,46, 131,43, 138,44,
      141,39, 145,39, 148,44, 149,49, 153,50, 159,47, 164,48, 167,54, 174,54, 180,60,
      185,58, 192,62, 213,66, 182,68, 83,68);
    p(shade,118,65, 128,57, 135,56, 140,59, 144,56, 147,55, 155,59, 162,56, 169,61, 175,61,
      182,67, 120,68);
    p(lit,92,36, 97,29, 101,28, 105,24, 108,24, 110,26, 111,28, 106,27, 100,30, 97,35);
    p(milk,41,62, 55,59, 69,57, 74,51, 78,51, 81,48, 87,48, 89,51, 92,51, 94,55, 96,56,
      98,54, 104,53, 108,55, 114,57, 115,61, 119,62, 121,65, 87,67, 23,66);
    p(breeze,43,64, 68,62, 75,56, 83,55, 81,52, 87,51, 90,57, 96,59, 101,56, 104,57,
      107,61, 115,61, 123,65, 121,67, 41,67);
    p(blue,26,67, 56,65, 81,66, 85,61, 90,60, 93,63, 104,62, 105,64, 114,63, 121,67);
    p(lit,146,61, 153,57, 157,58, 159,54, 166,54, 171,57, 174,56, 181,60, 186,61,
      188,64, 200,64, 201,66, 146,66);
    p(mist,143,65, 153,62, 160,61, 163,58, 168,58, 171,62, 177,61, 185,65, 190,67, 143,67);
    // Separate lobes growing from the sides and the front of the cloud.
    p(milk,129,15, 134,11, 137,10, 139,7, 145,7, 149,9, 152,9, 156,12, 156,15,
      160,15, 164,19, 164,22, 168,23, 171,27, 170,31, 175,33, 175,37, 165,36,
      158,31, 149,30, 143,22, 135,23);
    p(lit,130,20, 136,16, 141,11, 145,10, 149,11, 151,14, 156,16, 161,19, 161,24,
      166,25, 168,30, 164,32, 157,32, 153,27, 147,29, 142,26, 137,28);
    p(breeze,126,31, 130,27, 136,27, 140,21, 144,19, 147,14, 150,17, 149,20, 154,19,
      158,22, 158,26, 163,25, 168,30, 168,32, 173,34, 175,37, 168,41, 157,39,
      145,35, 139,36, 135,32);
    p(mist,135,39, 140,33, 143,29, 148,28, 150,24, 154,26, 154,30, 159,31, 163,29,
      167,32, 165,35, 169,38, 167,43, 159,43, 147,40, 141,37);
    p(lit,153,43, 161,38, 163,34, 170,34, 174,37, 179,37, 181,40, 186,41, 190,46,
      187,51, 178,50, 174,46, 169,42, 159,43);
    p(breeze,163,43, 169,40, 169,37, 173,39, 177,40, 182,43, 185,47, 178,50, 173,48);
    p(milk,39,55, 47,52, 48,48, 52,46, 52,40, 55,37, 53,33, 55,29, 58,28, 59,25,
      65,24, 68,21, 76,21, 78,23, 81,23, 85,28, 85,31, 92,33, 96,38, 95,42,
      99,45, 95,51, 90,53, 82,48, 71,51, 62,49, 57,53);
    p(lit,48,52, 51,47, 57,44, 57,39, 61,35, 60,30, 63,27, 67,27, 72,23, 76,25,
      80,25, 80,31, 84,31, 85,36, 91,37, 94,42, 91,46, 85,49, 77,48, 71,52, 61,48);
    p(breeze,54,53, 60,47, 62,42, 65,42, 67,37, 73,36, 76,33, 78,28, 80,32, 79,35,
      85,37, 88,41, 89,45, 94,47, 92,53, 86,48, 81,48, 77,46, 71,51, 67,50, 63,53);
    p(mist,68,46, 74,41, 78,42, 79,39, 82,40, 83,44, 87,45, 87,48, 80,47, 77,45, 73,47);
    p(lit,79,62, 88,58, 89,54, 95,52, 95,47, 98,45, 98,42, 101,39, 106,39, 109,36,
      115,36, 118,40, 122,39, 127,43, 127,47, 132,49, 133,53, 140,54, 144,58, 151,62,
      138,64, 129,65, 118,61, 110,62, 99,59, 92,61);
    p(breeze,90,60, 95,55, 100,54, 102,49, 106,49, 111,45, 113,40, 116,42, 116,45,
      121,44, 124,46, 125,50, 129,51, 129,57, 136,56, 144,60, 143,62, 133,64, 126,62,
      118,64, 110,59, 105,58, 98,61);
    p(mist,110,60, 117,58, 117,53, 121,50, 123,53, 128,54, 127,59, 133,59, 138,64,
      129,64, 127,67, 118,66);
    p(milk,53,35, 49,35, 46,32, 46,29, 48,26, 50,26, 49,22, 52,19, 55,19, 57,16,
      62,15, 65,17, 68,17, 71,21, 69,25, 66,27, 68,30);
    p(lit,51,34, 50,29, 53,26, 53,22, 57,21, 58,18, 63,17, 67,21, 64,24, 66,26, 63,31);
    p(breeze,50,33, 56,29, 57,25, 60,26, 63,21, 66,22, 63,26, 59,29, 60,32, 54,36);
    p(milk,34,55, 31,51, 31,47, 34,45, 37,44, 37,41, 40,38, 45,38, 49,42, 49,45,
      53,45, 55,49, 50,53, 45,54);
    p(breeze,34,55, 36,50, 42,49, 44,44, 49,45, 49,50, 52,51, 47,54);
    p(milk,148,19, 148,11, 152,8, 155,8, 155,5, 158,3, 163,3, 166,6, 170,6, 173,10,
      172,13, 175,15, 175,19, 171,22, 166,20, 162,22, 157,19);
    p(lit,150,17, 153,11, 158,10, 159,6, 163,5, 165,8, 169,9, 168,12, 172,16,
      170,21, 167,20, 164,21, 160,18, 156,20);
    p(breeze,152,20, 159,15, 161,12, 164,15, 166,13, 166,19, 171,17, 171,22, 167,24,
      165,28, 160,26, 157,21);
    p(milk,177,45, 182,41, 182,37, 180,34, 181,31, 184,30, 184,28, 189,25, 194,26,
      197,30, 196,33, 199,34, 201,39, 199,43, 204,44, 208,48, 205,52, 190,51);
    p(lit,184,45, 186,38, 184,34, 189,33, 191,29, 194,31, 193,34, 197,37, 194,42,
      203,45, 202,50, 196,48, 192,51);
    p(breeze,180,46, 186,42, 187,37, 190,39, 195,35, 195,40, 192,42, 199,44, 200,48,
      205,49, 203,52, 190,49, 185,50);
    p(lit,40,30, 42,26, 44,26, 44,29);
    p(lit,79,19, 83,16, 85,16, 83,19);
    p(breeze,177,14, 178,12, 181,15, 178,15);
    p(milk,188,22, 191,20, 194,22, 192,23);
    p(lit,9,55, 16,53, 21,53, 26,50, 30,52, 28,54, 18,55);
    p(lit,133,51, 136,49, 141,49, 144,52, 140,51);
    for(const [u,v,n,col] of [[29,57,13,lit],[45,53,9,milk],[112,63,17,breeze],[70,68,65,mist],[150,68,46,blue],[199,56,18,lit],[194,47,8,lit],[51,43,5,lit],[69,31,4,lit],[80,18,3,lit],[34,62,9,lit],[108,12,5,milk],[89,36,4,lit],[115,40,7,lit],[135,65,11,mist]])
      stripe(x+u*sx,y+v*sy,n*sx,col);
  }
  function lowCloud(x,y,w,h){
    const bases=[[0,.07,.18],[.14,.23,.15],[.27,.42,.11],[.4,.36,.16],[.55,.88,.13],[.68,.62,.12],[.78,.48,.12],[.89,.25,.13],[1,.06,.08]];
    for(const [q,z,col] of [[0,0,'fffdf1'],[.06,.21,'d6f6ff'],[.11,.44,'a0dfff']]){
      for(const [t,a,b] of bases){
        const ry=Math.max(1,rnd((a-z)*h));
        oval(x+(t+q)*w,y-1,rnd(w*b),ry,col,y);
      }
    }
    stripe(x-.1*w,y+1,1.22*w,'bfeafa');
    stripe(x+.62*w,y-.22*h,.28*w,'ecfeff');
    stripe(x+.1*w,y-1,.22*w,'f6ffff');
  }
  function paintSky(){
    vertical(0,39,'1678e7','3cbbf8');
    vertical(40,horizon,'3cbbf8','9ff0ee');
    for(const [u,v,w] of [[.359,16,22],[.421,38,17],[.151,38,18],[.895,13,15],[.923,11,26]]){
      const x=u*W,l=w*(small?.58:1);
      poly(pigment('82dafa','d2f6fe',v/45),x,v+1,x+l*.67,v-1,x+l,v-1,x+l*.44,v+1);
    }
    lowCloud(.025*W,68,small?53:108,small?16:27);
    lowCloud(.87*W,58,small?49:88,small?12:20);
    cloud(W*(small?.565:.594),81,small?Math.min(.84,W/343):Math.min(1.31,W/454),small?.89:1.045);
    lowCloud(.235*W,75,small?43:88,small?13:17);
    if(!small)lowCloud(.675*W,77,92,9);
    stripe(W*.18,69,W*.058,'ecfcff');
    stripe(W*.25,71,W*.04,'d1f9ff');
    stripe(W*.77,61,W*.04,'c8f8fe');
  }
  function ridge(x0,x1,base,height,profile,front,light,detail){
    const end=rnd(x1),start=rnd(x0);
    let noise=0,j=0,last=0;
    for(let x=start;x<end;x++){
      const t=(x-start)/(end-start);
      while(j<profile.length-2&&t>profile[j+1][0])j++;
      const a=profile[j],b=profile[j+1],f=(t-a[0])/(b[0]-a[0]);
      if(random()<.21)noise=noise*.52+(random()-.5)*detail;
      const y=rnd(base-height*(a[1]*(1-f)+b[1]*f)+noise);
      if(y>base)continue;
      r(x,y,1,base-y+1,front);
      if(t>.04&&a[1]<b[1]){
        const span=1+rnd((1-f)*height*.18);
        r(x,y,1,Math.min(span,base-y+1),light);
      }
      if(last>y+1&&y+3<base)line(x,y+1,x-4,Math.min(base,y+5),light);
      last=y;
    }
  }
  function mountains(){
    ridge(-4,W*.49,horizon+1,18,[[0,.84],[.17,.72],[.29,.88],[.36,.67],[.43,.75],[.48,.71],[.60,.53],[.69,.6],[.79,.32],[.88,.26],[1,0]],'81c7f1','aae5f7',1.5);
    ridge(W*.608,W+3,horizon,21,[[0,.02],[.14,.15],[.21,.3],[.28,.24],[.36,.39],[.43,.38],[.52,.68],[.57,.61],[.69,.96],[.8,.74],[.92,.93],[1,.94]],'79bbee','98d6fc',1.9);
    ridge(-5,W*.38,horizon+2,18,[[0,.91],[.12,.68],[.26,.72],[.37,.61],[.5,.69],[.59,.54],[.66,.61],[.74,.42],[.82,.37],[1,.03]],'589be0','6ec7ed',1.4);
    ridge(W*.712,W+3,horizon+2,15,[[0,0],[.28,.41],[.54,.57],[.7,.83],[.8,.75],[.9,.97],[1,.89]],'579edd','72bbdf',1.4);
    for(const [x1,x2] of [[.095,.319],[.763,.942]]){
      poly('428cca',W*x1,78,W*(x1+.043),71,W*(x1+.061),74,W*(x1+.102),73,W*(x1+.15),76,W*x2,78);
      for(let x=rnd(W*x1);x<W*x2;x+=int(2,7)){
        const y=x<W*(x1+.115)?int(73,77):int(76,77),n=int(1,3);
        r(x,y,n,78-y,pick(['87cbda','b1d7cb','bcf0e2','80c2dd']));
        if(random()<.5)stripe(x,y,n,'d5a590');
      }
    }
    for(let i=0;i<W*.016;i++){
      const cx=(i%2?int(4,24):int(78,97))*.01*W;
      for(let j=0;j<int(4,9);j++){const x=cx+j*2,y=int(76,79);r(x,y,int(1,3),80-y,pick(['c0f6fc','e8fff3','81ddeb']));if(random()<.4)stripe(x,y,2,'efa894')}
    }
  }
  function water(){
    vertical(horizon,96,'197bdb','13adec');
    vertical(97,121,'15b8ee','45dfd7');
    r(0,78,W,1,'76e2f3');r(0,79,W,1,'368ad7');
    for(let i=0;i<W*.48;i++){
      const y=int(81,118),x=int(-10,W),v=(y-79)/41;
      const c=v<.25?pick(['5ebdee','9debf2','236ed1','288bdd']):v<.62?pick(['0a90e0','189cde','51d9f4','80eff0','36c7eb']):pick(['1fb3df','20cadc','97f6e8','4bdedc']);
      const n=int(2,Math.round(8+v*10));
      stripe(x,y,n,c);
      if(n>8&&random()<.53)stripe(x+int(2,7),y+1,int(1,6),c);
    }
    for(let y=81;y<120;y++){
      let x=W*(small?.582:.55)+int(-4,4),sw=8+(y-80)*(small?.44:.76);
      for(let j=0;j<int(1,4);j++){
        const xx=x+rnd((random()+random()-1)*sw*1.8);
        stripe(xx,y,int(1,5),pick(['52e5ff','cfffee','fffed6','aaffed','7aeefb']));
      }
    }
    for(let i=0;i<W*.085;i++){
      const x=int(0,W),y=int(83,119);
      stripe(x,y,int(1,4),'acf5fa');
      if(i%4===0)d(x+6,y,'f1fff5');
    }
  }
  const leafColors=[
    ['143f60','16666d','228b70','55b958','96d951','dced77'],
    ['173e66','195775','217984','32a276','78c558','b9e369'],
    ['11355a','124b64','176e65','339453','70af47','c7e161']
  ];
  function bush(x,y,size,theme=0,flowers=false){
    const a=leafColors[theme];
    x=rnd(x);y=rnd(y);size=Math.max(2,rnd(size));
    oval(x,y,size,rnd(size*.63),a[0]);
    for(let i=0;i<size*.93+2;i++){
      const f=random()*2-1,u=rnd(x+f*size*.87),v=rnd(y-(1-f*f)*size*random()*.73);
      const s=Math.max(2,rnd(size*(.14+random()*.26)));
      oval(u,v,s,s,a[1]);
      oval(u-1,v-1,s,Math.max(1,s-1),a[2]);
      if(v<y-size*.2||i%3===0){
        oval(u-1,v-rnd(s*.5),Math.max(1,s-1),Math.max(1,s-2),a[3]);
        stripe(u-rnd(s*.62)-1,v-s,rnd(s*.9)+1,a[4]);
        d(u-s,v+1-s,a[4]);
        if(random()<.58)d(u-s+1,v-1-s,a[5]);
      }
    }
    for(let i=0;i<size*.83;i++){
      const u=x+int(-size,size),v=y+int(-rnd(size*.7),rnd(size*.4));
      if(flowers&&random()<.65){
        const color=pick(['fc4a45','f95b72','f77b40','f75970']);
        stripe(u,v,2,color);d(u,v-1,'ffe392');d(u-1,v,'973d56');
      }else{const k=int(1,3);stripe(u,v,2,a[k]);d(u+2,v-1,a[k+1])}
    }
  }
  function cypress(x,y,h){
    const w=Math.max(2,rnd(h*.15)),a=pick([leafColors[1],leafColors[2]]);
    r(x-1,y-8,2,9,'35475a');
    for(let i=0;i<h-3;i++){
      const span=rnd(w*Math.pow(Math.sin(Math.pow(i/(h-3),1.43)*Math.PI),.57))+(random()<.25?1:0);
      stripe(x-span,y-h+i,2*span+1,a[0]);stripe(x-span,y-h+i,span+1,a[2]);
      if(i%4!==1)stripe(x-span,y-h+i,int(1,Math.max(1,span)),i%3?a[3]:a[4]);
    }
  }
  function palm(x,y,h){
    const cx=x+7,cy=y-h;
    for(let j=0;j<4;j++)stroke(x+j,y,7,-h,4,['263c58','81514b','b96e4a','734753'][j]);
    for(const [dx,dy,bend] of [[-11,-8,3],[4,-13,2],[16,-8,5],[24,0,6],[21,9,8],[12,16,8],[-2,14,4],[-19,8,8],[-23,-2,6],[-15,-10,4]]){
      const c=dx>0?'145963':'12516a';
      for(let j=0;j<3;j++)stroke(cx,cy+j,dx,dy,bend,c);
      stroke(cx,cy,dx,dy,bend,'24916b');
      for(let k=1;k<Math.abs(dx)*.65+3;k++){
        const t=k/(Math.abs(dx)*.65+3),u=cx+t*dx,v=cy+t*dy-4*t*(1-t)*bend;
        const n=rnd((1-t)*3.5+random()*3);
        line(u,v,u+Math.sign(dx)*n*.54,v+n*(dy<0?.65:1),pick([c,'177965','208962']));
        if(k%3)line(u,v,u+Math.sign(dx)*1.7,v+1,pick(['56b35d','9ad750','3d9d5d']));
      }
    }
    for(let i=0;i<4;i++)oval(cx+int(-3,3),cy+int(2,4),1,1,'624646');
  }
  function villa(x,y,w,h,style=0){
    const x1=x+w,side=rnd(w*.28),roofH=Math.max(5,rnd(w*.27)),crest=x+rnd(w*.21),top=y-roofH;
    const clay=style===2?['a43c39','dd493c','ee6336','ff8e49','ffb956']:['a1403c','d94e32','ee7036','ff9547','ffd17a'];
    const wall=style===1?'ffedb8':'fff6d7',shade=style===1?'e5ba98':'a4d8f2';
    r(x,y,w,h,wall);r(x1-side,y,side,h,shade);
    r(x,y,w,2,'d78c64');r(x1-side,y,side,3,'748eb4');
    for(let i=0;i<side;i++)r(x1-side+i,y+2,1,rnd((1-i/side)*2),'8ba3c6');
    if(w>24){
      const mx=x+rnd(w*.70);
      r(mx,top-4,4,9,shade);r(mx,top-4,2,9,wall);
      r(mx-1,top-5,6,2,'a04838');stripe(mx-1,top-5,6,'ffac56');
    }
    const ridgeEnd=x1-side-1;
    poly(clay[2],x-3,y-1,crest,top,ridgeEnd,top,x1+2,y-1);
    poly(clay[1],ridgeEnd,top,x1+2,y-1,x1-side-3,y-1);
    for(let j=1;j<roofH;j++){
      const f=j/roofH,u=rnd(crest-(crest-x+3)*f),v=rnd(ridgeEnd+(side+3)*f);
      for(let a=u+(j%3);a<=v;a+=3){
        const c=a>ridgeEnd?clay[int(0,2)]:clay[pick([1,2,2,3,3,4])];
        stripe(a,top+j,int(1,2),c);
      }
    }
    line(crest,top,x-3,y-1,clay[4]);line(ridgeEnd,top,x1+2,y-1,clay[3]);
    stripe(crest,top-1,ridgeEnd-crest+1,clay[4]);stripe(crest,top,ridgeEnd-crest+2,clay[3]);
    stripe(x-3,y-1,w+6,clay[0]);stripe(x-2,y-2,w+1,clay[1]);
    for(let a=x-1;a<x1-1;a+=4)d(a,y,'994337');
    if(style===2&&w>27){
      const u=x+rnd(w*.35);
      poly('f5d395',x-2,y-1,u,top-3,x1-side+2,y-1);
      poly('fff8d8',x-2,y-1,u,top-2,x1-side+2,y-1);
      stripe(x,y,w-side+1,wall);
      line(x-3,y-1,u,top-4,'a7403e');line(u,top-4,x1-side+2,y-1,'a7403e');
      line(x-3,y-2,u,top-5,'ffac45');line(u,top-5,x1-side+2,y-2,'ff7b34');
      oval(u,y-4,3,3,'ebbd87');oval(u,y-4,2,2,'287993');
      r(u,y-6,1,5,'fdfbd3');stripe(u-2,y-4,5,'fdfbd3');
    }
    const rows=h>23?2:1,perRow=w>32?3:w>21?2:1;
    const window=(u,v,inShade)=>{
      r(u-1,v,6,8,inShade?'6595bb':'e8bb8b');r(u,v,4,7,'204e74');
      r(u,v,1,6,inShade?'4788ac':'5bc1c6');r(u+1,v+1,2,1,'93f4ee');
      r(u-2,v,1,7,'27777a');r(u+4,v,1,7,'247186');
      stripe(u-2,v+7,8,inShade?'a2c6e0':'fffef1');stripe(u-1,v+8,7,inShade?'6494af':'daae83');
    };
    for(let j=0;j<rows;j++){
      const v=y+4+j*12;
      for(let i=0;i<perRow;i++){
        const u=rnd(x+(w-side)*(i+.5)/perRow)-2;window(u,v,false);
        if(i===0&&(style===1||w>38)){
          r(u-1,v+6,6,2,'904b47');
          for(let q=0;q<6;q++){const tint=pick(['ff564c','538b4e','d84954','277d50']);d(u+q-1,v+5-int(0,2),tint);d(u+q-1,v+6,'528347')}
        }
      }
      if(side>6)window(x1-rnd(side*.53)-2,v,true);
    }
    if(w>28&&h>27){
      const v=y+h-9;
      for(let a=0;a<w-side;a++){
        const k=a%6<3; r(x+a,v-3,1,5,k?'fffbd9':'4bbab4');d(x+a,v+2,k?'c9d4b4':'268c94');
      }
      r(x,v+3,w-side,3,'4e86a0');stripe(x,v-4,w-side,'9f674c');
    }
  }
  function lighthouse(x,b){
    const dark='193e61',ink='254b6b',lit='fff9df',red='f64a31',wine='b22c3c';
    // Gallery, lantern room, and conical roof.
    const y=b-49;
    for(let j=0;j<=48;j++){
      const w=5+Math.floor((j+3)/12),stripeRed=(j>=11&&j<=17)||(j>=42&&j<=45);
      stripe(x-w,y+j,2*w+1,stripeRed?'fe6438':lit);
      stripe(x+1,y+j,w,stripeRed?red:'cdf2f7');
      stripe(x+3,y+j,w-2,stripeRed?'d33838':'84c1e4');
      d(x+w,y+j,stripeRed?wine:'5594cd');
      d(x-w,y+j,stripeRed?'f78450':'fff9de');
      if(j<3)stripe(x-w,y+j,2*w+1,j?'91b5d6':'365a84');
    }
    for(const v of [y+5,y+24,y+34]){
      r(x-3,v,3,4,'436987');r(x-2,v,2,3,'172f59');d(x-2,v,'5895b3');d(x-3,v+4,'ccae9a');
    }
    for(let j=0;j<2;j++){
      r(x-10-j,b-2+j*2,21+j*2,2,j?'617c9e':'d6dfd6');
      stripe(x-10-j,b-2+j*2,20+j*2,j?'96b8c6':lit);
    }
    r(x-6,y-12,13,11,dark);r(x-5,y-11,11,9,'56cde3');
    r(x-4,y-10,7,6,'ffcc52');r(x-3,y-10,4,5,'fffdd1');r(x+3,y-11,2,8,'427593');
    for(let j=-4;j<=4;j+=4)r(x+j,y-11,1,8,ink);
    r(x-9,y-2,19,2,ink);stripe(x-9,y-2,19,'ffe2ad');
    stripe(x-10,y-3,21,dark);stripe(x-10,y-7,21,dark);
    for(let k=-9;k<=9;k+=3)r(x+k,y-7,1,5,dark);
    r(x-6,y-4,13,2,red);stripe(x+2,y-4,5,wine);
    poly(wine,x-9,y-13,x,y-21,x+9,y-13);
    poly(red,x-8,y-14,x-1,y-21,x+4,y-14);
    line(x-7,y-14,x-1,y-20,'ff9851');
    stripe(x-9,y-13,19,wine);stripe(x-8,y-12,17,dark);
    r(x-1,y-23,3,3,ink);d(x-1,y-23,'ffd368');
    r(x,y-28,1,6,dark);
  }
  function lantern(t){
    const crest=15,flutter=rnd(Math.sin(t*5.2)),wave=rnd(Math.sin(t*5.2-1));
    const x=beacon;
    poly('ef4030',x+1,crest,x+4,crest+flutter,x+8,crest+1+wave,x+4,crest+2+flutter,x+1,crest+3);
    stripe(x+1,crest,3,'ff9759');
    if(t%11.5>9.5&&t%11.5<10.12){
      const w=rnd(Math.sin((t%11.5-9.5)*5.06)*4);
      stripe(x-1-w,35,w*2+1,'fffeda');r(x-1,35-Math.max(0,w-1),1,Math.max(1,2*w-1),'fffeda');
    }
  }
  function headland(){
    const x=beacon,base=92,far=x-(small?42:70),edge=x-(small?31:46);
    const cliffs='475f94';
    poly(cliffs,far,114,far+5,109,edge,106,edge+4,98,x-12,95,x-7,91,x+21,91,x+43,82,W,80,W,122,far+11,122);
    poly('778ab1',far,114,far+4,109,edge,107,edge+5,100,x-9,98,x-12,104,x-22,108,x-20,110,edge+1,116);
    for(let i=0;i<(small?10:21);i++){
      const a=int(far+7,x+25),b=int(103,117),o=int(2,7);
      poly(pick(['6b80a4','96a0af','a9b5be','405582']),a,b,a+o,b-4,a+o+1,b+1,a-2,b+4);
    }
    stripe(far-3,116,23,'dcfff0');stripe(far+1,118,18,'78eae9');
    for(let a=x+7;a<W+5;a+=8)bush(a,93-int(3,11),int(6,10),1);
    cypress(x+18,92,26);cypress(x+25,93,19);
    if(!small){cypress(x+32,89,26);cypress(x+71,95,32);cypress(x+76,97,24)}
    poly('408464',edge-4,106,edge+5,96,x-11,92,x+13,90,W,84,W,113,x+6,112);
    poly('8dbf55',edge-1,103,edge+5,97,x-13,93,x+24,90,x+41,94,x-6,101);
    for(let a=edge+6;a<W;a+=9)bush(a,int(100,107),int(5,9),int(0,1));
    for(let k=0;k<10;k++){
      const v=93+k*2,a=x-7-k*3;
      if(a<edge-1)break;
      r(a,v,6,2,'d3b899');stripe(a,v,6,'fff0bd');
    }
    lighthouse(x,base);
    villa(x+8,83,small?17:24,13,2);
    if(small){
      villa(x+25,94,27,23);
    }else{
      villa(x+42,88,29,23,1);villa(x+74,80,36,26,2);
      villa(x+20,103,27,17);villa(x+56,99,37,22);
      villa(x+96,94,32,26,1);
    }
    for(let a=x+4;a<W+6;a+=11)bush(a,int(101,110),int(5,10),int(0,1),random()<.16);
    for(let a=edge+8;a<x-18;a+=7)bush(a,102,int(3,5),0);
    for(let a=x+20;a<W+9;a+=11)bush(a,115,int(5,7),2);
  }
  function neighborhood(){
    const edge=rnd(W*(small?.235:.225));
    poly('316f83',0,77,edge-13,92,edge+17,111,edge+13,120,0,120);
    for(let a=0;a<edge;a+=6)bush(a,83+rnd(a/edge*15),int(5,11),1);
    if(small){
      cypress(39,101,32);cypress(46,100,24);cypress(9,84,32);
      villa(25,89,25,23,1);
      villa(-9,73,35,36,2);
      palm(23,106,53);
      villa(1,100,29,24);
    }else{
      for(let i=0;i<6;i++){
        const u=rnd(edge*(i+.4)/6);cypress(u,98,int(21,42));
      }
      villa(edge-64,84,33,24,2);
      villa(edge-26,94,25,17,1);
      villa(edge-51,103,30,16,0);
      villa(42,83,38,27,0);
      villa(0,67,41,37,2);
      villa(-11,92,35,25,0);
      villa(78,94,30,24,1);
      palm(rnd(edge*.54),107,56);
      if(edge>150)palm(31,97,53);
    }
    for(let a=0;a<edge+14;a+=10)bush(a,int(102,110),int(6,12),int(0,1),a%4===0);
    for(let a=0;a<edge-12;a+=12)bush(a,int(112,118),int(7,10),2);
    for(let x=0;x<11;x+=4)bush(x,small?88:82,int(4,7),0,true);
  }
  function power(){
    const poles=small?[rnd(W*.195),rnd(W*.694)]:[rnd(W*.235),rnd(W*.718)];
    const dark='204269',steel='457197';
    const anchors=[-rnd(W*.20),...poles,W+rnd(W*.11)];
    for(let j=0;j<anchors.length-1;j++){
      const x1=anchors[j]+3,x2=anchors[j+1]+3;
      stroke(x1,61,x2-x1,j===2?-14:0,j===2?-6:-10,'6393ae');
    }
    stripe(0,90,W,'4376a1');
    for(const x of poles){
      r(x-1,55,3,63,dark);r(x-1,57,1,59,'7194ac');r(x+1,58,1,58,'173f64');
      r(x-2,55,5,2,steel);r(x-4,60,11,2,dark);stripe(x-4,60,10,'7eabc0');
      for(const k of [-3,0,4]){r(x+k,58,1,3,dark);d(x+k,58,'e1fdff')}
      r(x-1,66,3,2,steel);r(x-1,101,3,2,steel);
      line(x,82,x+9,89,dark);stripe(x-2,89,14,dark);r(x+7,87,2,3,steel);
      r(x,93,2,1,'b5c4bf');
      r(x-2,107,5,10,dark);stripe(x-2,107,5,'7b9aaf');
      for(let k=0;k<3;k++)line(x-2,109+k*3,x+1,107+k*3,'ffc956');
    }
  }
  function railway(){
    for(let a=-1;a<W;a+=12){r(a,110,2,8,'346188');r(a,110,1,7,'b0d6dc')}
    stripe(0,110,W,'e4f6e6');stripe(0,111,W,'4088ad');stripe(0,114,W,'5da1b2');
    r(0,117,W,13,'53688a');r(0,117,W,2,'cecdc0');stripe(0,119,W,'304867');
    for(let i=0;i<W*.45;i++)stripe(int(0,W),int(120,127),int(1,3),pick(['2d4f6b','456283','73889d']));
    for(let a=-4;a<W+6;a+=9){
      line(a,121,a-4,128,'243f63');line(a+1,121,a-3,128,'947976');line(a+2,121,a-2,128,'836c71');
    }
    stripe(0,120,W,'e4ddc9');stripe(0,121,W,'405675');
    stripe(0,124,W,'193653');stripe(0,125,W,'9e9d9d');stripe(0,126,W,'293757');
  }
  function train(){
    const w=trainLength,end=w-17,dark='173755',glass='1e5276',blue='82c9db',ivory='fff6d6',milk='ffe6a0';
    // Pantograph, equipment and two bogies.
    for(const a of [11,w-25]){
      r(a,27,16,3,dark);
      for(const z of [a+3,a+12]){
        oval(z,29,2,2,'102b4c');d(z,29,'7289a0');
      }
    }
    r(2,24,w-5,4,dark);r(4,26,w-9,1,'3e566a');
    for(let i=22;i<w-22;i+=9){r(i,27,6,2,'254964');stripe(i,27,6,'657685')}
    line(15,7,20,4,dark);line(21,7,25,4,dark);
    for(const x of [28,w-34]){r(x,4,13,3,'527598');r(x+1,4,11,2,'b6dce2');stripe(x+1,4,10,'f4ffec');for(let j=3;j<12;j+=3)d(x+j,5,'708da2')}
    r(3,7,w-7,19,dark);r(1,9,w-2,16,dark);
    r(4,6,w-10,2,'567990');stripe(6,6,w-15,'e0fcf2');
    r(3,8,w-8,2,'acc9cb');stripe(2,9,w-6,'fff5d7');
    r(2,10,w-5,15,ivory);r(1,18,w-3,6,'f87936');
    r(2,22,w-6,2,'e24b30');stripe(2,24,w-7,'af3940');
    stripe(2,18,w-5,'ffc044');stripe(2,20,w-5,'fff3b0');
    r(2,25,w-5,1,'247980');
    function pane(a,y,s,h,folk){
      r(a,y,s,h,dark);r(a+1,y+1,s-2,h-2,glass);
      stripe(a+1,y+1,s-2,'4596b2');
      stripe(a+1,y+2,s-2,'287898');
      if(folk){
        const k=a+Math.floor(s*.7);
        r(k-1,y+h-4,2,2,'192f52');d(k,y+h-3,'f0a877');stripe(k-2,y+h-2,4,'bf4b3c');
      }
      for(let j=1;j<=Math.min(h-2,s-3);j++)d(a+s-2-j,y+j,blue);
      if(s>6)d(a+s-5,y+1,'c6ffff');
    }
    function door(a){
      r(a,10,10,15,'ba6146');r(a+1,10,8,14,'ffb358');
      pane(a+1,11,4,7,false);pane(a+5,11,4,7,false);
      stripe(a+1,18,8,'ec672c');r(a+5,18,1,6,'c14d26');stripe(a+1,23,8,'df5726');
      stripe(a+1,24,8,'eaac73');
    }
    door(4);door(end-13);
    const n=small?3:5,s=Math.floor((end-30)/n);
    for(let i=0;i<n;i++)pane(16+i*s,11,s-1,7,i%2===0);
    if(!small){stripe(23,21,9,'ffedbb');stripe(24,22,5,'ffb966')}
    // Rounded cab with a turquoise visor and two sunny headlamps.
    poly('164469',end-1,9,end+1,8,w-5,8,w-2,11,w-1,20,w-2,25,w-5,27,end+1,27,end-1,24);
    r(end,10,14,14,'de502b');r(end+1,9,12,2,'fa7a30');stripe(end+2,9,10,'ffae44');
    r(end+1,11,12,9,ivory);pane(end+2,12,10,7,false);
    r(end+6,12,1,7,dark);r(end+10,15,2,3,'1d3653');d(end+10,16,'eea35c');
    stripe(end+4,10,6,'22405e');stripe(end+5,10,4,'fff3ab');
    r(end,20,14,4,'f16a29');stripe(end,20,14,'ffac47');
    for(const a of [end+1,end+10]){r(a,21,3,2,'ffc653');stripe(a+1,21,2,'fffed6')}
    r(end+1,24,12,2,'287883');stripe(end+3,25,8,'23465d');d(end+12,24,'f8b996');
    r(w-9,26,4,2,dark);
  }
  function promenade(){
    const n='526b92',pave='f5d894';
    r(0,128,W,22,pave);r(0,128,W,2,'8ea7b4');
    stripe(0,128,W,'ffe7af');stripe(0,130,W,'fff5c6');
    for(let v=0;v<3;v++){
      const y=131+v*7;
      stripe(0,y+6,W,'e5bb80');stripe(0,y+7,W,'ffe8a9');
      for(let x=-14+(v%2)*15;x<W;x+=30){
        const off=rnd((x-W*.5)*.015);
        line(x,y,x+off,y+6,'dab585');line(x+1,y,x+off+1,y+6,'ffecb1');
        if(random()<.55)stripe(x+int(2,16),y+int(2,5),int(2,8),pick(['f4cb84','ffe4a0','ffd58b']));
      }
    }
    // Palm shadows and irregular chips interrupt the long horizontal seams.
    for(let i=0;i<W*.07;i++){
      const x=int(0,W),y=int(139,149);
      stripe(x,y,int(1,4),pick(['ffefbc','edbf81','f0cb87']));
    }
    const shift=small?.72:1;
    for(const [x,y,a,b] of [[0,135,55,7],[18,142,53,7],[54,146,41,5],[90,149,22,5],[0,149,37,9]]){
      const u=x*shift,v=a*shift;
      for(let i=0;i<b;i++){
        const off=int(-5,5),span=(v-i*3.2)+int(-4,3);
        if(span>1)stripe(u+off+i,y+i,span,i===b-1?'d8b994':'c9af94');
      }
    }
    for(let j=0;j<8;j++){
      const x=W-14-j*5,y=133+j*2;
      stripe(x,y,W-x,'c0ac96');stripe(x+int(-10,3),y+1,W-x+12,'c0ac96');
    }
    for(let i=0;i<4;i++){
      const y=130+i;
      stripe(0,y,W,['7997a5','91a9ae','a4b1b0','bcc3b2'][i]);
    }
    stripe(0,136,W,'ddbc8e');
    for(let a=5;a<W;a+=31){
      line(a+1,129,a+8,136,'bfab90');line(a+2,129,a+9,136,'cbb498');
      r(a-1,126,3,5,n);r(a-1,125,2,4,'869898');d(a-1,125,'fff2c9');
    }
    stripe(0,126,W,'c6c9b4');stripe(0,127,W,'446588');
    for(let i=0;i<(small?3:5);i++){
      bush(i*10-4,139+3*i,int(8,12),2,i%2===0);
      bush(W-i*10,139+3*i,int(9,13),2,i%2!==0);
    }
    for(const side of [0,1])for(let j=0;j<(small?4:8);j++){
      const u=side?W-1-j*7:j*7;
      bush(u,150+int(-1,3),int(6,9),2,true);
    }
    for(const side of [0,1]){
      const width=small?30:58;
      for(let k=0;k<width;k+=3){
        const x=side?W-k-1:k,y=rnd(138+15*k/width)+int(-3,2);
        const tint=pick(['065469','176963','124d68','245c76']);
        line(x,y,x+int(-4,4),y+5,tint);line(x-1,y+2,x+4,y+4,'2f9a69');
        if(random()<.42){
          const c=pick(['ffd863','ff8a40','ff7256','fff8cc']);
          r(x-1,y-2,3,3,c);stripe(x-2,y-1,5,c);d(x,y-3,c);d(x,y+1,'c74132');d(x,y-1,'dd422f');
          stripe(x-1,y-2,2,'ffea74');
        }
      }
    }
    // A tiny coastal marker on the wall.
    if(!small){
      const a=rnd(.86*W);r(a,115,2,17,'314e6d');r(a-1,114,1,17,'84a2b5');
      r(a-5,113,12,8,'22496c');r(a-4,114,10,6,'fffbc9');r(a-3,115,8,4,'339cbd');
      stripe(a-2,116,6,'d4f6db');stripe(a-2,118,3,'ffd977');
    }
  }
  function glints(t){
    const count=small?24:53;
    for(let i=0;i<count;i++){
      const ph=TAU*(i*.413+t*(.21+i%5*.07)),v=Math.sin(ph);
      if(v<-.24)continue;
      const y=81+((i*59)%31),x=rnd(i%3===0?((67*i+121)%W):W*(small?.582:.55)+Math.sin(i*2.8)*(y-67)*(small?.91:1.54)+Math.sin(ph*.8)*2);
      stripe(x,y,v>.83?3:2,v>.65?'fffde2':'9bf6f9');
      if(v>.94&&i%2===0){r(x+1,y-1,1,3,'fffeda');if(i%5===0){stripe(x-1,y,5,'fffeda');r(x+1,y-2,1,5,'fffeda')}}
    }
  }
  function sail(x,y,s,t){
    x=rnd(x);y+=rnd(.54*Math.sin(t*1.9+s));
    const h=rnd(15*s),w=rnd(10*s),top=y-h;
    for(let i=0;i<4;i++)stripe(x-rnd(w*.58)+rnd(Math.sin(t*2.6+i)*2),y+2+i*2,rnd(w*(1-.17*i)),i%2?'72e6e8':'369ed4');
    line(x,top-1,x,y,'3b749b');
    poly('fff8d7',x-1,top,x-1,y-3,x-w+2,y-3);
    poly('b3e2ef',x-1,top+4,x-1,y-3,x-4,y-3);
    poly('fffbe3',x+2,top+3,x+w-2,y-3,x+1,y-3);
    stripe(x-1,top-1,Math.max(2,4*s),'ff7246');
    stripe(x-w,y-1,w*2,'fff7c8');stripe(x-w+2,y,w*2-4,'2c5885');
    if(s>.9){stripe(x-w+3,y+1,w*2-7,'224a79');stripe(x-3,y-2,7,'f87c3b')}
    stripe(x-w-3,y+1,5,'d6f9f0');d(x+w+2,y,'c7fdfa');
  }
  function gull(x,y,t,far=false){
    x=rnd(x);y=rnd(y);const wing=Math.sin(t*3.1),up=rnd(1.36*wing);
    if(far){
      d(x,y,'326eac');stripe(x-2,y-1,2,'326eac');stripe(x+1,y-1,2,'3479ad');
      d(x-3,y-1-up,'3174a6');d(x+3,y-1-up,'3479ad');return;
    }
    const tip=rnd(2.5*wing),c='f5fffb';
    line(x,y,x-3,y-1-up,c);line(x-3,y-1-up,x-6,y-tip,c);
    line(x,y,x+3,y-1-up,c);line(x+3,y-1-up,x+5,y-tip,c);
    stripe(x-2,y+1,4,'326da1');stripe(x-1,y,4,c);d(x+3,y,'ffd57f');
    d(x-6,y+1-tip,'305e97');d(x+5,y+1-tip,'305e97');
  }
  const palette={
    n:'122f54', b:'234876', h:'462d3c', m:'72422f', s:'ffb875', t:'cb7146',
    w:'fffbe1', f:'ffd561', g:'f09b36', y:'f9ed9d', r:'db4334', d:'932833',
    p:'ff7850', a:'91e0de', j:'476498', z:'463d59', e:'ffe19b'
  };
  const travelerGrid=[
    '.....gyyyg.....',
    '....gyffffg....',
    '....yfffggg....',
    '...gprrrrrdg...',
    '..fyffffffggg..',
    '.yffgggggggggm.',
    '..mmnhhhhhnmm..',
    '...shnhhhnh....',
    '..stnhnnnns....',
    '..swnnhhhn.....',
    '..wwwrdddwaa...',
    '...awnppprwaa..',
    '....nrfrdraas..',
    '....ndrprdwst..',
    '....bnrrdnw.t..',
    '....jbbbbbz....',
    '....nbb.nbn....',
    '.....st..st....',
    '.....st..st....',
    '....nrr..rrn...',
    '....nnn..nnn...'
  ];
  const kittenGrid=[
    '.m...m.',
    '.ggggg.',
    'ggfgffg',
    '.gggyg.',
    '..rrr..',
    '..wyw..',
    '..wffg.',
    '.gwwgg.',
    '.gwwggm',
    'mgwwggm',
    '.mmmmm.'
  ];
  function sprite(grid,x,y,bob=0){
    grid.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')d(x+i,y+j+(j<15?bob:0),palette[row[i]])});
  }
  function traveler(x,t){
    const y=146,bob=Math.sin(t*2.2)>.73?1:0;
    oval(x+3,y,7,1,'c18c70');oval(x+14,y,5,1,'c18c70');
    const wave=rnd(Math.sin(5*t));
    line(x+1,y-10+bob,x+7,y-9+bob+wave,'ec4936');stripe(x+7,y-9+bob+wave,2,'b23534');
    sprite(travelerGrid,x-7,y-20,bob);
    const u=x+13,a=rnd(Math.sin(t*2.7));
    line(u+1,y-1,u+5,y-1,'d58145');line(u+5,y-1,u+6+a,y-4,'ab5843');d(u+5+a,y-5,'ef9d39');
    sprite(kittenGrid,u-3,y-10);
  }
  function repaint(width){
    W=width;small=W<440;slim=W<275;
    let state=1732013;
    random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
    beacon=rnd(W*(small?.829:.844));lookout=rnd(W*(small?.593:.616));
    trainLength=small?(slim?68:76):104;
    canvas.width=W;canvas.height=H;output.imageSmoothingEnabled=false;
    sky=surface();drawOn(sky,()=>{paintSky();mountains();water()});
    shore=surface();drawOn(shore,()=>{headland();neighborhood();power();railway()});
    walk=surface();drawOn(walk,promenade);
    car=surface(trainLength,33);drawOn(car,train);
  }
  function draw(t=0,route='today',info={}){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(width<1||height<1)return;
    const target=Math.max(200,Math.min(2048,Math.round(width*H/height)));
    if(target!==W)repaint(target);
    ctx=output;
    ctx.drawImage(sky,0,0);
    glints(t);
    sail(W*(small?.515:.456)+Math.sin(.106*t)*(small?10:35),106,small?.81:.94,t);
    if(!small)sail(W*.646-11*Math.sin(.08*t),88,.59,t+.5);
    const gx=W*.318+Math.sin(t*.156)*(small?19:56),gy=(small?23:31)+Math.sin(t*.35)*2.4;
    gull(gx,gy,t+.38);gull(gx-16,gy-7,t+.89,true);gull(gx+13,gy+6,t+1.5,true);
    ctx.drawImage(shore,0,0);
    lantern(t);
    const speed=(W+trainLength)/13.7;
    const tx=(t*speed+W*.326+trainLength*.5)%(speed*36)-trainLength;
    if(tx<W&&tx>-trainLength){
      line(tx+13,91,tx+20,96,'173755');line(tx+18,91,tx+25,96,'173755');stripe(tx+11,91,10,'173755');
      ctx.drawImage(car,rnd(tx),92);
      for(const offset of [14,23,trainLength-22,trainLength-13]){
        d(rnd(tx)+offset+rnd(Math.cos(tx*.6)),121+rnd(Math.sin(tx*.6)),'7092a4');
      }
    }
    ctx.drawImage(walk,0,0);
    traveler(lookout,t);
  }
  return {draw};
}

function makeIsle(canvas) {
  // The island lives on a small integer grid. Sprites and their baselines keep
  // the same size when the footpaths lengthen on a portrait map.
  const view=canvas.getContext('2d',{alpha:false});
  const paper=canvas.ownerDocument.createElement('canvas');
  const still=paper.getContext('2d',{alpha:false});
  canvas.style.imageRendering='pixelated';
  const min=Math.min,max=Math.max,round=Math.round,floor=Math.floor,abs=Math.abs;
  const cap=(v,a,b)=>min(b,max(v,a)), mix=(a,b,t)=>a+(b-a)*t;
  function hue(a,b,t){
    let s=color(a),q=color(b),out=0xff000000;
    for(let k=0;k<=16;k+=8)out|=round(mix((s>>>k)&255,(q>>>k)&255,t))<<k;
    return out>>>0;
  }
  const pal=new Map();
  function color(s) {
    if(typeof s==='number')return s;
    let v=pal.get(s);
    if(v!==undefined)return v;
    const n=parseInt(s,16);
    v=(0xff000000|((n&255)<<16)|(n&0xff00)|(n>>>16))>>>0;
    pal.set(s,v);return v;
  }
  const ink='193c43', line='305053', dark='243e45', slate='486064',
    jade='21705c', fern='439a60', moss='7bb951', turf='acd85b', lime='d4e970',
    sun='fff9d5', white='ffffef', gold='ffc654', orange='e48235',
    plum='793f42', red='db4b38', vermilion='fa6a48',
    timber='805138', wood='b97045', pine='17614e', sand='ffe7a2';
  let W=0,H=0,X,Y,sx,sy,ox,oy,worldW,worldH,extra;
  let bank,screen,buf,base,z,depth=-1,moving=false,seed,anchor,tide=[],routes,stops,actor;
  const reset=s=>{seed=s>>>0};
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  const int=(a,b)=>a+floor(rand()*(b-a+1));
  function p(x,y,c){
    x=round(x);y=round(y);
    if(x<0||x>=W||y<0||y>=H)return;
    const i=x+y*W;
    if(depth>=0&&z[i]>depth)return;
    buf[i]=color(c);if(depth>0&&!moving)z[i]=depth;
  }
  function r(x,y,w,h,c){
    x=round(x);y=round(y);w=round(w);h=round(h);
    const a=max(0,x),b=min(W,x+w),end=min(H,y+h),v=color(c);
    if(b<=a)return;
    for(let j=max(y,0);j<end;j++){
      const lo=j*W+a,hi=j*W+b;
      if(depth<0)buf.fill(v,lo,hi);
      else for(let k=lo;k<hi;k++)if(z[k]<=depth){buf[k]=v;if(depth>0&&!moving)z[k]=depth}
    }
  }
  function l(x,y,u,v,c){
    const n=max(abs(u-x),abs(v-y),1);c=color(c);
    for(let i=0;i<=n;i++)p(x+(u-x)*i/n,y+(v-y)*i/n,c);
  }
  function chain(points,c){
    for(let i=2;i<points.length;i+=2)l(points[i-2],points[i-1],points[i],points[i+1],c);
  }
  function e(x,y,a,b,c){
    if(a<.5||b<.5)return p(x,y,c);
    for(let v=-floor(b);v<=b;v++){
      const m=floor(a*Math.sqrt(max(0,1-(v*v/((b+.38)*(b+.38))))));
      r(x-m,y+v,m*2+1,1,c);
    }
  }
  function g(points,c,edge){
    const N=points.length;
    let a=Infinity,b=-Infinity;
    for(let i=1;i<N;i+=2){a=min(a,points[i]);b=max(b,points[i])}
    for(let y=round(a);y<=b;y++){
      let cuts=[];
      for(let i=0,j=N-2;i<N;j=i,i+=2){
        const ay=points[j+1],by=points[i+1];
        if((ay>y)===(by>y))continue;
        cuts.push(points[j]+(points[i]-points[j])*(y-ay)/(by-ay));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length-1;i+=2){
        let x=round(cuts[i]);r(x,y,round(cuts[i+1])-x+1,1,c);
      }
    }
    if(edge){chain(points,edge);l(points[N-2],points[N-1],points[0],points[1],edge)}
  }
  function sprite(x,y,pattern,palette,mirror=false){
    pattern.forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        let c=palette[row[i]];if(c!==undefined)p(x+(mirror?row.length-1-i:i),y+j,c);
      }
    });
  }
  function dotSet(x,y,c,arr){for(let i=0;i<arr.length;i+=2)p(x+arr[i],y+arr[i+1],c)}
  function spline(v,closed=false){
    const o=[],n=v.length/2;
    const get=(k,ax)=>v[2*(closed?(k+n)%n:cap(k,0,n-1))+ax];
    for(let i=0;i<n-(closed?0:1);i++){
      let nseg=max(3,round(Math.hypot(get(i+1,0)-get(i,0),get(i+1,1)-get(i,1))*1.5));
      for(let j=0;j<nseg;j++)for(let d=0;d<2;d++){
        let a=get(i-1,d),b=get(i,d),c=get(i+1,d),f=get(i+2,d),t=j/nseg;
        o.push(b+.5*t*(c-a+t*(2*a-5*b+4*c-f+t*(3*(b-c)+f-a))));
      }
    }
    if(!closed)o.push(...v.slice(-2));return o;
  }
  function shift(v,dx,dy){return v.map((k,i)=>round(k+(i%2?dy:dx)))}
  function local(a,b){return [X(a),Y(b)]}
  function mapPoints(list){
    return list.map((v,i)=>i%2?Y(v):X(v));
  }
  function strokePath(path,c,wide,high,dy=0){
    for(let j=0;j<path.length;j+=2)e(round(path[j]),round(path[j+1]+dy),wide,high,c);
  }
  function gleam(x,y,c=white){r(x-1,y,3,1,c);r(x,y-1,1,3,c)}
  function breakers(){
    // Uneven plateaus, projecting capes and the cut-away beside the jetty.
    let coast=spline(mapPoints([12,105,18,88,31,78,36,62,52,57,67,59,78,50,
      91,48,101,38,124,36,137,40,154,41,162,50,180,50,194,60,218,60,224,72,
      238,82,237,99,249,114,246,132,237,138,240,158,233,166,231,179,214,184,
      206,193,186,195,175,190,162,198,148,197,132,202,112,198,98,202,84,195,
      67,196,53,190,50,182,32,178,29,168,16,160,11,143,17,130,9,118]),true);
    const sea=new Set();
    for(let j=0;j<H;j++){
      let deep=hue('6ddad0','36b8be',round(18*j/H)/18);
      sea.add(deep);r(0,j,W,1,deep);
    }
    // Broad, linked bands of clear water, sand, wash, wet rocks and grass.
    const ring=(a,b,dy,k)=>{const q=shift(coast,0,dy);g(q,k);strokePath(q,k,a,b)};
    ring(18,14,8,'62d6ca');ring(11,8,8,'80e5d2');ring(7,5,7,'a3eed5');
    reset(92115);
    for(let i=0;i<W*H/218;i++){
      const x=int(0,W-1),y=int(0,H-1),v=buf[x+y*W];
      const pale=v===color('80e5d2')||v===color('a3eed5');
      let m=int(1,6),c=rand()<.35?(pale?'83d7c6':'45bdb9'):(pale?'cff8d7':'83e1d0');
      r(x,y,m,1,c);
      if(rand()<.34)r(x+m+2,y-1,int(1,3),1,c);
      if(rand()<.11)r(x-2,y+1,3,1,c);
    }
    ring(3.5,2,8,'eaffdf');ring(1.5,1,8,'4ba9a2');
    const relief=shift(coast,0,7);g(relief,'487e76',ink);
    for(let i=0;i<coast.length;i+=2){
      let a=round(coast[i]),b=round(coast[i+1]),prev=i?round(coast[i-2]):a;
      let s=prev>a?'b07a4d':'8d6d52';
      r(a,b,1,7,s);
    }
    // Rough basalt faces. Their seams bend with the coastline rather than
    // repeating as a masonry pattern around the island.
    for(let i=0;i<coast.length;i+=2){
      let a=round(coast[i]),b=round(coast[i+1]);
      if(round(coast[(i+8)%coast.length])>a)continue;
      let n=i%10;
      if(n===0){
        let h=int(3,6);
        r(a,b+2,1,h-1,'735a45');r(a-1,b+1,1,4,'e9ae67');
        r(a+1,b+5,2,1,'916341');
      }
      if(n===4)r(a,b+3,int(1,2),1,'ffc976');
    }
    for(let i=0;i<coast.length;i+=2){
      const a=round(coast[i]),b=round(coast[i+1]);
      r(a,b,1,3,'dba368');p(a,b+2,'f6c27d');p(a,b+1,'e9d266');
    }
    g(coast,turf,'448856');
    // Aquamarine chevrons in the sea are animated separately from the foam.
    tide=[];
    for(let i=0;i<680&&tide.length<52;i++){
      const a=int(1,W-2),b=int(0,H-1),c=buf[b*W+a];
      if(sea.has(c)||[color('62d6ca'),color('80e5d2'),color('a3eed5')].includes(c))
        if(!tide.some(([x,y])=>abs(a-x)<12&&abs(b-y)<5))tide.push([a,b,int(0,60)]);
    }
    // A small crescent of sand interrupts the basalt shelf on the west.
    const strand=spline(mapPoints([13,111,23,116,34,122,38,134,32,143,33,151,25,157,15,153,9,145,8,135,12,126,9,120]),true);
    const surf=shift(strand,-1,2);
    g(shift(surf,-2,1),'91ead1');g(surf,'e5ffe1');
    g(shift(strand,0,1),'f7c776');g(strand,'ffe79a');
    let waves=spline(mapPoints([13,116,15,122,17,127,13,135,14,144,20,150,25,152]));
    strokePath(waves,'fff3b4',2,2);
    for(let [a,b] of [[16,119],[20,123],[20,140],[26,143],[30,149],[17,135],[25,133],[27,125]]){
      r(X(a),Y(b),2,1,'e8b766');p(X(a)+2,Y(b)-1,'f7cd78');
    }
    const grass=color(turf);
    reset(5847);
    for(let i=0;i<W*H/98;i++){
      const a=int(5,W-6),b=int(2,H-3);
      if(buf[a+b*W]!==grass)continue;
      const c=rand()<.56?'bbdf65':'9ccf54',m=int(2,8);
      for(let j=-2;j<=2;j++)for(let k=-m;k<m;k++){
        let h=a+k+(b+j)*W;
        if(buf[h]===grass&&abs(k)+abs(j)*2<m+rand()*2)buf[h]=color(c);
      }
    }
    for(let i=0;i<W*H/105;i++){
      const a=int(3,W-4),b=int(2,H-2);
      if(buf[a+b*W]!==grass)continue;
      if(rand()<.72){
        p(a,b,'81b74c');p(a+1,b-1,'93c94f');p(a+3,b,'cde96a');
      }else{
        r(a,b,2,1,'d3ea72');p(a-2,b+1,'e1ee80');
      }
    }
  }
  function trail(){
    const front=mapPoints([23,87,39,91,64,91,81,85,102,86,111,82,147,82,154,89,174,87,194,94,221,89,233,91]);
    const back=mapPoints([231,79,220,70,205,63,184,59,168,54,155,53,145,46,107,43,96,51,79,53,62,65,45,64,39,76]);
    const terrace=[...front,...back];
    g(shift(terrace,0,6),'a16e49','6b6549');
    g(shift(terrace,0,4),'dca46b','a97c4f');
    for(let i=0;i<front.length-2;i+=2){
      const ax=front[i],ay=front[i+1],bx=front[i+2],by=front[i+3];
      for(let j=ax+1;j<bx;j+=int(4,8)){
        let y=round(mix(ay,by,(j-ax)/(bx-ax)));
        r(j,y+1,1,4,'ae764a');p(j-1,y+3,'ffce84');r(j+1,y+3,2,1,'ebae72');
      }
    }
    g(shift(terrace,0,2),'7aa94d','6e9241');g(terrace,'b9df66','92c34d');
    // Five short walks, one loop around the spring and a path to the ferry.
    const road=[
      [128,77,128,88,132,101,130,109],
      [52,102,57,107,74,108,87,101,105,99,120,109],
      [205,106,201,112,183,114,166,106,147,108,142,112],
      [62,172,71,179,94,177,109,158,126,149,128,136],
      [186,178,178,184,158,183,148,170,140,154,126,149],
      [126,146,121,160,110,175,111,196]
    ].map(a=>spline(mapPoints(a)));
    for(const [w,h,c] of [[6,5,'84ba4e'],[5,4,'eabe72'],[4,3,'ffdf93']]){
      for(const v of road)strokePath(v,c,w,h);
      e(X(130),Y(121),w+14,h+9,c);e(X(130),Y(126),w+9,h+9,c);
    }
    reset(4894);
    for(let i=0;i<1600;i++){
      const a=int(0,W-1),b=int(0,H-1);
      if(buf[a+b*W]!==color('ffdf93'))continue;
      let s=rand()<.63?'f4c77d':'ffedb0';
      r(a,b,int(1,3),1,s);
      if(rand()<.4)p(a-1,b+1,s);
    }
    let x=X(128),y=Y(84);
    for(let j=0;j<4;j++){
      r(x-8,y+j*2,17,2,'ad7a4b');r(x-7,y+j*2,15,1,'ffe6ae');
      p(x-6+j*3,y+j*2,'d6a069');
    }
    for(let s of [-1,1]){
      r(x+s*9-1,y,3,9,'7e664d');r(x+s*9-1,y-1,2,8,'d8ab7d');
      r(x+s*9-1,y-1,3,1,sun);p(x+s*9-1,y+6,sun);
    }
    // The door is off-centre beside the open kitchen.
    const counter=X(186);
    r(counter+1,Y(178),13,3,'edc780');r(counter+1,Y(178),11,2,'ffdf93');
    // Paths form a small graph with an upper and lower half-ring.
    const lines=[
      ['calendar','north', [128,80,128,88,132,101,130,107]],
      ['album','west',[52,103,58,107,74,108,88,101,105,99,117,110,115,120]],
      ['mail','east',[205,107,201,112,183,114,166,106,147,108,145,120]],
      ['gifts','cross',[62,173,71,179,94,177,109,158,126,149]],
      ['shop','cross',[186,179,178,184,158,183,148,170,140,154,126,149]],
      ['cross','south',[126,149,128,143,128,140]],
      ['cross','dock',[126,149,121,160,110,175,111,194]],
      ['north','east',[130,107,142,110,145,120]],
      ['north','west',[130,107,118,110,115,120]],
      ['south','east',[128,140,139,131,145,120]],
      ['south','west',[128,140,120,132,115,120]]
    ];
    routes={};stops={};
    for(const [a,b,points] of lines){
      const path=mapPoints(points),pts=[];
      for(let i=0;i<path.length;i+=2)pts.push([path[i],path[i+1]]);
      if(a==='shop')pts[0]=[X(186)+9,Y(178)+2];
      stops[a]=pts[0];stops[b]=pts[pts.length-1];
      (routes[a]??={})[b]=pts;(routes[b]??={})[a]=pts.slice().reverse();
    }
  }
  // Architecture. All the façades face the quay. The short return on the
  // right shows the east wall, in shade, with its own tiles and cornice.
  const roofBlue=['325077','3e679c','5389ba','77b5d4','99cedd'];
  const roofGreen=['205153','236e67','309383','55b18c','8bd19a'];
  const roofRed=['813949','ab4340','dd5140','f87b4c','ffa765'];
  const roofRose=['7a4054','b74962','de6281','f68c96','ffc2a0'];
  const roofGold=['8d4640','bb5735','e37b38','ff9f41','ffd069'];
  function pad(x,y,w){
    let a=x-floor(w/2),b=x+floor(w/2);
    g([a-2,y+3,b+4,y+3,b+13,y-3,b+11,y-10,a+7,y-11,a-4,y-4],'71af50');
    g([a-3,y+1,b+2,y+1,b+11,y-5,b+9,y-9,a+5,y-10,a-4,y-4],'518f51');
    g([a-2,y+1,b+1,y+1,b+8,y-3,b+8,y-7,a+6,y-11,a-2,y-5],'af9870','626d52');
    r(a-1,y,w+2,1,'f7ce88');
  }
  function wall(a,y,w,h,d,face,side,trim){
    const b=a+w-1,t=y-h;
    g([b,y,b+2*d,y-d,b+2*d,t-d,b,t],side,ink);
    l(b+1,t+1,b+2*d,t-d+1,trim);
    l(b+1,y-2,b+2*d-1,y-d-2,'866049');
    r(a,t,w,h+1,ink);r(a+1,t+1,w-2,h-1,face);
    r(a+1,t+1,w-2,2,trim);r(a+1,y-2,w-2,2,trim);
    r(a+1,t+3,2,h-6,'fff1bc');r(b-2,t+2,2,h-3,trim);
    p(b-1,y-3,side);
  }
  function roof(x,y,w,h,k,d=4){
    let a=x-floor(w/2),b=x+floor(w/2);
    // Far slope, then the variegated ceramic tiles of the sunlit slope.
    g([a,y,b,y,b+d*2,y-d,b-2,y-h-3,a+8,y-h-3],k[0],ink);
    g([a,y,a+7,y-h,b-4,y-h,b,y],k[2],ink);
    l(b-3,y-h,b+1,y-1,k[0]);
    l(b-1,y-h-1,b+d*2-1,y-d,k[1]);
    for(let i=0;i<3;i++){
      l(b-2+i,y-h+1+i*2,b+2+i,y-h-1+i*2,k[1]);
      p(b+i+1,y-h+i*2,k[2]);
    }
    for(let i=1;i<h;i++){
      let left=a+round(7*i/h)+1,right=b-round(4*i/h)-1,yy=y-i;
      const band=i%3;
      let lineColor=band===1?k[1]:band===2?k[2]:k[3];
      r(left,yy,right-left+1,1,lineColor);
      for(let u=left+(i%2);u<right;u+=4){
        let t=((u*13+i*7)%11);
        if(band===2)p(u,yy,t%3?k[3]:k[1]);
        if(band===1&&t<6)p(u,yy,k[2]);
        if(!band&&t<4)r(u,yy,min(2,right-u),1,k[2]);
      }
    }
    l(a+1,y,a+8,y-h-1,k[4]);l(a+2,y,a+8,y-h,k[3]);
    r(a+7,y-h-2,w-10,2,ink);r(a+8,y-h-2,w-12,1,k[3]);
    r(a+6,y-h,w-10,1,k[4]);
    r(a-1,y,w+2,2,ink);r(a,y,w,1,k[0]);r(a+1,y-1,w-2,1,k[3]);
    l(b+1,y,b+d*2,y-d,k[1]);l(b+1,y+1,b+d*2,y+1-d,ink);
  }
  function pane(x,y,w,h,trim=timber,lit=false){
    r(x-1,y-h-1,w+2,h+2,trim);
    r(x,y-h,w,h,ink);
    let sky=lit?'fcbc57':'5aabb2',low=lit?'e78439':'286678';
    r(x+1,y-h+1,w-2,h-2,low);r(x+1,y-h+1,w-2,max(1,floor(h*.48)),sky);
    l(x+1,y-h+min(4,h-2),x+min(4,w-2),y-h+1,lit?'ffe094':'90cec2');
    if(w>6)r(x+floor(w/2),y-h+1,1,h-2,trim);
    if(h>8)r(x,y-h+3,w,1,ink);
    r(x-1,y,w+2,1,'ffeba9');r(x-1,y+1,w+2,1,trim);
    p(x+1,y-2,sky);
  }
  function door(x,y,k='236359',w=9,h=13){
    let a=x-floor(w/2),t=y-h;
    r(a-1,t-1,w+2,h+1,timber);r(a,t,w,h,ink);r(a+1,t+1,w-2,h-2,k);
    r(a+1,t+1,w-2,1,'82b298');r(a+2,t+2,w-4,5,ink);
    r(a+2,t+2,w-4,3,'599996');r(a+2,t+2,2,1,'b4d9bd');
    r(x,t+2,1,5,k);
    r(a+2,y-4,w-4,2,'21494a');p(a+w-2,y-6,'ffe077');p(a+1,y-2,'4a9476');
    r(a-2,y-1,w+4,2,'695442');r(a-2,y-1,w+4,1,sun);r(a-3,y+1,w+6,1,'d5ad77');
  }
  function canopy(x,y,n,w,k){
    let a=x-floor(n*w/2),b=a+n*w;
    r(a,y,n*w+2,5,k[0]);r(a-2,y+4,n*w+2,2,k[0]);r(a+1,y+6,n*w-2,1,'986447');
    for(let i=0;i<n;i++){
      const q=a+i*w;
      let cc=i%2?['935b42','deb77e','ffe8b7','fff9d5']:k;
      for(let j=0;j<4;j++)r(q-floor(j/2),y+j,w,1,cc[j===0?3:2]);
      r(q-1,y+4,w,2,cc[1]);r(q,y+5,max(1,w-2),1,cc[2]);r(q,y+6,max(1,w-2),1,k[0]);
    }
    r(a,y-1,n*w+1,1,k[0]);p(a-2,y+3,k[0]);p(a+n*w-1,y+3,k[0]);
  }
  function pot(x,y,bloom){
    e(x+1,y+1,3,1,'6a8050');r(x-2,y-3,5,4,timber);r(x-1,y-3,3,3,'d8784d');
    r(x-2,y-3,5,1,'ffb260');r(x-1,y-2,1,2,'ff9951');
    e(x,y-5,3,2,pine);r(x-2,y-6,4,2,fern);p(x-1,y-7,lime);p(x+1,y-5,lime);
    if(bloom){r(x+1,y-7,2,2,bloom);p(x-2,y-6,bloom);p(x+1,y-7,white)}
  }
  function clockHouse(x,y){
    pad(x,y,47);
    wall(x-22,y-1,45,16,4,'f7d78f','be8159','cc8e58');
    for(let s of [-1,1]){
      pane(x+s*15-3,y-6,7,8,'794a3d');
      r(x+s*20,y-15,1,12,'ffefb5');
      r(x+s*15-4,y-3,9,1,'887048');
      r(x+s*15-4,y-4,8,1,'4a8951');
      p(x+s*15,y-4,'f56648');p(x+s*15+2,y-5,white);
    }
    for(let j=0;j<2;j++){r(x+24+j*3,y-13-j,2,7,'69483a');r(x+24+j*3,y-12-j,1,4,'459493')}
    roof(x,y-17,49,8,roofGreen,4);
    wall(x-8,y,17,37,3,'ffe3a4','c58758','cf8653');
    r(x-7,y-34,1,31,'fff4c6');r(x+6,y-32,1,29,'d99055');
    r(x+10,y-32,2,7,'805440');r(x+11,y-34,1,7,'95553c');
    for(let i of [4,5,10,15,23,30]){
      r(x-7,y-i,i%2+1,1,'e5a364');p(x+5,y-i+2,'f3b568');
    }
    r(x-10,y-21,21,2,ink);r(x-9,y-21,19,1,'ffdf87');
    r(x-9,y-19,18,1,'d88550');
    r(x-6,y-13,13,11,timber);e(x,y-13,6,5,timber);e(x,y-13,5,4,ink);
    r(x-3,y-15,7,3,'75a39d');r(x,y-17,1,5,'355956');
    door(x,y,'28695e',9,12);
    for(const s of [-1,1]){r(x+s*7-1,y-5,3,4,'b77449');r(x+s*7-1,y-5,3,1,'fff0b5')}
    e(x+1,y-28,8,8,'965542');e(x,y-29,8,8,ink);e(x,y-29,7,7,'eda546');e(x,y-29,6,6,'fff4cb');
    dotSet(x,y-29,'976147',[0,-5,5,0,0,5,-5,0,4,-3,-4,-3,4,3,-4,3]);
    l(x,y-29,x-3,y-31,'203b41');l(x,y-29,x+3,y-32,'203b41');p(x+1,y-29,ink);p(x,y-29,red);
    let t=y-37;
    g([x-10,t,x,t-11,x+3,t-10,x+15,t-3,x+10,t],roofGreen[0],ink);
    g([x-10,t,x,t-11,x+9,t],roofGreen[2],ink);
    g([x,t-9,x+8,t-1,x,t-1],roofGreen[1]);
    l(x-8,t-1,x,t-10,roofGreen[4]);l(x-2,t-2,x,t-9,roofGreen[3]);
    r(x-10,t,21,2,ink);r(x-9,t,19,1,roofGreen[3]);r(x-9,t-1,18,1,roofGreen[0]);
    r(x,t-15,1,6,ink);r(x-1,t-14,3,2,gold);p(x,t-15,ink);
    g([x+1,t-14,x+7,t-13,x+5,t-12,x+7,t-11,x+1,t-11],red);r(x+1,t-14,3,1,'ff9651');
    for(let s of [-1,1])pot(x+s*11,y,'fa7754');
  }
  function atelier(x,y){
    pad(x,y,38);
    wall(x-18,y-1,36,19,4,'e8e7bf','98a998','6a9b96');
    r(x-17,y-6,34,4,'5a969c');
    pane(x-15,y-6,10,10,'396071');pane(x+5,y-6,10,10,'396071');
    for(let s of [-1,1]){
      r(x+s*10-3,y-11,4,4,sun);r(x+s*10-2,y-10,2,2,s<0?'dc764e':'75b151');
      p(x+s*10-2,y-10,'ffda88');p(x+s*10+2,y-10,'c2ddc4');
    }
    door(x,y,'31556d');
    roof(x,y-19,41,9,roofBlue);
    canopy(x+1,y-18,9,4,roofBlue);
    // Roof camera with a little viewfinder, lens hood and blue glass.
    sprite(x-11,y-40,[
      '.......######..........',
      '..###.##oooo##..###....',
      '.#hhh###############...',
      '##wwwwwwwwwwwwwwwwh##..',
      '#kkhhhhh#####hhhhhkk#..',
      '#kkBBB##sssss##BBBkk#..',
      '#kBbb#sswwwwss#bbbBk#..',
      '#kBBB#sw#####s#BBBbk#..',
      '#kkkk#sw#cbb#s#kkkkk#..',
      '#kkhh#ss#bbb#s#hhhhk#..',
      '######ss#####s#######..',
      '.....##ssssss##........',
      '......#######..........'
    ],{'#':ink,o:'76bac5',h:'ced4b6',w:'fff8d9',k:'2f485d',B:'457594',b:'2e668a',s:'87b9bd',c:white});
    // Tripod with bellows.
    let a=x-21,b=y+1;
    e(a,b,4,1,'638b56');l(a,b-7,a-3,b-1,timber);l(a,b-7,a+3,b-1,timber);r(a,b-7,1,8,ink);
    r(a-3,b-11,7,5,ink);r(a-2,b-10,5,2,'e8a759');r(a-1,b-10,3,3,ink);p(a,b-10,'a7deda');
    r(a-3,b-12,2,2,white);p(a-2,b-11,gold);
    pot(x+17,y,'fff5cc');
  }
  function postalBike(x,y){
    e(x+1,y,9,1,'65944b');
    for(let d of [-1,1]){
      let u=x+d*5;
      e(u,y-3,3,3,ink);e(u,y-3,2,2,'b8cf9a');r(u-1,y-4,2,2,'779c72');p(u,y-3,ink);
    }
    chain([x-5,y-3,x-2,y-7,x,y-3,x-5,y-3],'a63a2f');
    chain([x,y-3,x+3,y-7,x+5,y-3],'df512d');
    l(x+3,y-8,x-2,y-6,red);r(x-4,y-8,4,1,ink);r(x+2,y-10,1,4,ink);r(x+2,y-10,3,1,ink);
    r(x-8,y-11,6,6,plum);r(x-7,y-10,4,4,red);r(x-6,y-9,2,1,sun);
  }
  function postOffice(x,y){
    pad(x,y,40);
    wall(x-19,y-1,39,18,4,'ffe3af','d5986c','d7905b');
    r(x-18,y-5,37,3,'bb5d48');r(x-17,y-5,35,1,'f38e5b');
    pane(x-15,y-7,8,9,'7e453b');pane(x+8,y-7,8,9,'7e453b');door(x,y,'286258',9,14);
    roof(x,y-18,43,9,roofRed);
    for(let s of [-1,1]){
      r(x+s*17-1,y-17,2,14,'ac4933');
      r(x+s*17-1,y-6,2,1,'ffae70');
      r(x+s*12-1,y-6,3,1,'a3503b');
    }
    r(x-8,y-17,17,2,plum);r(x-7,y-17,15,1,'ffae58');
    // A white enamel envelope on a vermilion sign.
    let b=y-26;
    r(x-10,b-7,21,15,ink);r(x-9,b-8,19,17,ink);r(x-9,b-6,19,13,'ab373b');
    r(x-8,b-7,17,14,'ec573a');r(x-7,b-6,15,1,'ff9660');
    r(x-7,b-4,15,9,'853943');r(x-6,b-3,13,7,'fff4d5');
    l(x-6,b-3,x,b+1,'ae4745');l(x,b+1,x+6,b-3,'ae4745');
    l(x-6,b+3,x-3,b,'e88a63');l(x+3,b,x+6,b+3,'e88a63');p(x,b+1,red);
    const m=x-21;
    e(m+1,y+3,5,1,'73944c');r(m-2,y-6,5,9,ink);r(m-1,y-6,3,8,'a53d33');
    r(m-4,y-11,9,8,ink);r(m-3,y-12,7,11,ink);r(m-3,y-10,7,6,red);r(m-2,y-11,5,9,'ec5038');
    r(m-3,y-11,6,1,'ff9460');r(m-2,y-9,5,2,plum);r(m-2,y-7,5,1,'ff974b');r(m-1,y-5,3,1,sun);p(m,y-4,sun);p(m-2,y-2,vermilion);
    postalBike(x+18,y+2);
    let f=x+20;
    r(f,y-40,1,21,timber);p(f,y-41,gold);g([f+1,y-39,f+8,y-38,f+6,y-36,f+8,y-35,f+1,y-35],red);r(f+1,y-38,4,1,'ff8455');
  }
  function parcel(x,y,k,ribbon,s=6){
    let a=x-floor(s/2),b=y-s;
    r(a,b,s+1,s+1,ink);r(a+1,b+1,s-1,s-1,k);
    r(x,b+1,1,s-1,ribbon);r(a+1,b+2,s-1,1,ribbon);
    r(x-2,b-1,2,1,ribbon);r(x+1,b-1,2,1,ribbon);p(x,b,ribbon);
  }
  function boutique(x,y){
    pad(x,y,38);
    wall(x-17,y-1,35,17,4,'ffe9ae','c69073','d78e71');
    r(x-16,y-7,33,5,'df8f79');r(x-16,y-6,33,1,'ffc595');
    pane(x-15,y-6,9,10,'96504d',true);pane(x+7,y-6,8,10,'96504d',true);
    door(x,y,'bd5864');
    roof(x,y-18,40,9,roofRose);
    const t=y-20;
    g([x-11,t,x,t-13,x+12,t],'f5a78c','76424c');
    g([x-10,t,x,t-11,x+10,t],'ffddac');
    for(let s of [-1,1]){
      l(x+s*12,t,x,t-14,'744352');l(x+s*12,t+1,x,t-13,'e65e76');l(x+s*11,t+2,x,t-12,'f9a488');
    }
    canopy(x+1,y-16,9,4,roofRose);
    // A wrapped parcel and a two-looped ribbon integrated into the gable.
    sprite(x-8,y-39,[
      '..####.....####..',
      '.#yyyy#...#yyyy#.',
      '.#yaary###yraay#.',
      '.#ayyyooyoyyyya#.',
      '..###oyyyyyo###..',
      '.###############.',
      '.#pffppyhyppffp#.',
      '.#pppppyhyppppp#.',
      '.##rrrroyorrrr##.',
      '..#ppfpyhypffp#..',
      '..#fpfpyhypppp#..',
      '..#ppppyhyppfp#..',
      '..#rrrryyyrrrr#..',
      '..#############..'
    ],{'#':'6d3c45',y:'ffd457',h:'fff19a',o:'ed882f',r:'bc4041',a:'d76835',p:'f1626e',f:'ffa38b'});
    for(let s of [-1,1]){
      r(x+s*15,y-6,1,5,'bb4954');p(x+s*15,y-4,'ffea95');
      pot(x+s*16,y+1,s<0?'fa6495':'fff3c6');
    }
    parcel(x+10,y+1,'e56064','ffd460',7);parcel(x+16,y+2,'379889','ffe680',5);
  }
  function cafe(x,y){
    pad(x,y,43);
    wall(x-21,y-1,43,18,4,'ffd791','ba8058','c27942');
    for(let j=0;j<5;j++)r(x-20,y-3-j*2,41,1,'e3a25a');
    r(x-18,y-15,36,11,ink);r(x-17,y-14,34,8,'534836');
    for(let i=0;i<8;i++){
      let a=x-16+i*4;
      r(a,y-13,2,3,i%2?'ea7543':'b87545');p(a,y-13,'ffda75');
    }
    r(x-18,y-7,36,2,'b25732');r(x-18,y-8,36,1,'ffcf79');
    r(x-13,y-9,6,1,white);r(x-12,y-10,4,1,'f8e591');r(x-11,y-11,2,1,red);
    r(x-5,y-10,2,2,'68aea4');r(x-1,y-11,2,3,'b64427');p(x,y-12,'915142');
    door(x+9,y,'25685d',9,13);
    for(let s of [-1,1]){r(x+s*18-1,y-15,2,15,'79422f');r(x+s*18-1,y-15,1,13,'a05e39')}
    const f=x+16;
    r(f-2,y-37,6,15,ink);r(f-1,y-36,4,14,'a75a3e');r(f-1,y-34,2,12,'d78050');
    r(f-3,y-37,8,3,ink);r(f-2,y-36,6,1,'e2945b');p(f,y-32,'f09955');
    roof(x,y-18,47,9,roofGold);
    canopy(x+1,y-17,11,4,roofRed);
    e(x,y-30,10,7,ink);
    sprite(x-11,y-38,[
      '..........####........',
      '.......###wwww###.....',
      '.....##wwwwwwwwww##...',
      '....#wwwwooooowwwww#..',
      '...#wgwwooyyyooowwww#.',
      '..#gwgwwoyyyyooowgwg#.',
      '..#rrghwwoyyyowwggrg#.',
      '.#####################',
      '.#wwwwwwwwwwwwwwwwwwh#',
      '..#hhhbhhhbhhhbhhhbh#.',
      '..#bbbbbbbbbbbbbbbbb#.',
      '...#blllllllllllllb#..',
      '....##hhhhhhhhhhh##...',
      '......###########.....',
      '.......#hhhhhhh#......',
      '.......#########......'
    ],{'#':ink,w:'fffad6',h:'b7dbc4',b:'377f86',l:'62b59e',r:'e24a30',g:'75ac3e',o:'f59b26',y:'ffda41'});
    for(let s of [-1,1]){
      let m=x+s*17;
      r(m,y-13,1,5,timber);e(m,y-10,2,3,'aa392e');r(m-1,y-12,3,5,'fc6840');r(m-1,y-11,1,3,'ffb653');
      r(m-1,y-14,3,1,ink);r(m-1,y-7,3,1,plum);
    }
    for(let m of [x-12,x-4]){
      e(m,y+1,3,1,'826245');r(m-2,y-3,1,5,timber);r(m+2,y-3,1,5,timber);
      r(m-3,y-4,7,3,plum);r(m-2,y-5,5,3,'e85332');r(m-2,y-5,4,1,'ff9750');
    }
    pot(x-21,y,'ffc74b');pot(x+18,y+1,white);
    let a=x+24,b=y+3;
    r(a-4,b-11,9,12,timber);r(a-3,b-10,7,8,'234b40');
    r(a-3,b-1,7,2,'80a851');r(a-4,b-11,9,1,'e2a467');
    r(a-2,b-8,5,1,'ffe3a5');r(a-2,b-6,3,1,'edd4a1');r(a-2,b-4,4,1,'e68342');
  }
  const leaves=[
    ['224f48','26715a','3c9456','63b651','94d44f','c5e85c'],
    ['174e48','1b6951','2d8961','4aad66','79cb63','aee269'],
    ['305942','447748','609e45','8bc64a','b9dd52','d8e966'],
    ['854c4a','ae5753','d76461','ea836a','ffa87c','ffd990']
  ];
  function bush(x,y,k=leaves[0],s=4){
    e(x+1,y,s+1,2,'78ab49');e(x,y-2,s,3,k[0]);e(x-1,y-3,s-1,3,k[2]);
    e(x-1,y-5,s-2,2,k[3]);r(x-2,y-6,2,1,k[5]);r(x+1,y-4,2,1,k[4]);
    dotSet(x,y,k[1],[1,-1,2,-2,-2,0,-1,0,-2,-2]);p(x-1,y-3,k[4]);
  }
  function tree(x,y,type=0,size=1){
    let k=leaves[type],h=(size===2?19:14)+(x*17+y*13)%4;
    e(x+5,y,10,3,'83ba48');e(x+3,y,8,2,'5d984c');e(x+1,y-1,5,2,'477f47');
    r(x-1,y-11,4,12,'41473a');r(x,y-10,2,10,'9f6740');r(x,y-7,1,6,'cf8d46');
    l(x-3,y,x+1,y-5,'71523a');p(x+3,y,'644f38');
    let cy=y-h;
    // Hand-arranged clumps with connected shadow masses.
    const clumps=[[-5,2,5,5],[4,2,6,5],[0,-2,7,7],[-4,-2,5,5],[4,-3,5,4],[-1,-6,5,4]];
    if(size===2)clumps.push([-7,-2,5,5],[6,1,6,6],[-5,6,5,4],[4,6,5,4],[0,-8,6,4]);
    if((x+y)%3===1)clumps.push([-6,5,4,3],[3,-7,5,5]);
    else if((x+y)%3===2)clumps.push([7,-1,5,5],[-6,-5,4,4]);
    for(let [q,v,a,b] of clumps)e(x+q,cy+v,a+1,b+1,k[0]);
    for(let [q,v,a,b] of clumps)e(x+q,cy+v,a,b,k[1]);
    let shades=[[-5,3,4,3],[3,3,5,3],[-1,1,5,4],[5,-1,4,4],[-5,-2,4,5],[0,-5,5,5]];
    if(size===2)shades.push([-7,-2,4,4],[4,-4,5,5],[-3,-7,6,4],[0,-8,5,4]);
    if((x+y)%3===1)shades.push([-6,4,4,3],[2,-7,5,5]);
    else if((x+y)%3===2)shades.push([7,-2,4,4],[-6,-6,4,4]);
    for(let [q,v,a,b] of shades){
      let u=x+q,w=cy+v;
      e(u,w,a,b,k[2]);e(u-1,w-1,a-1,b-1,k[(v<0||q<0)?3:2]);
      if(q<=0||v<-2){e(u-1,w-2,a-2,1,k[4]);r(u-3,w-1,2,1,k[4]);p(u,w-3,k[5])}
      else {r(u-2,w-2,2,1,k[3]);p(u+1,w-1,k[3])}
    }
    dotSet(x,cy,k[1],[-5,4,-4,5,-2,3,0,5,2,4,3,4,6,3,7,0,8,-1,-8,1]);
    dotSet(x,cy,k[4],[-6,1,-4,0,1,-2,2,-5,-8,-3,4,-3,-2,1,-6,-4]);
    dotSet(x,cy,k[5],[-4,-7,-3,-8,-1,-9,-7,-3,-6,-4,-6,-2,-2,-3]);
    r(x-7,cy+3,2,1,k[3]);r(x+2,cy-7,2,1,k[4]);r(x-3,cy+1,2,1,k[4]);
    if(type===3){
      for(let [q,v] of [[-3,-1],[5,-5],[-3,-8]]){
        r(x+q-1,cy+v,3,1,'ffdd99');p(x+q,cy+v-1,'fff7c7');p(x+q,cy+v,'f69052');
      }
    }
    if(type===2){
      for(let [u,v] of [[-5,0],[2,3],[4,-4]]){e(x+u,cy+v,1,1,'e36c2a');p(x+u,cy+v-1,'ffe56b');p(x+u-1,cy+v,'ffac31')}
    }
  }
  function cypress(x,y,type=1){
    let k=leaves[type];
    e(x+2,y,5,2,'77a648');r(x-1,y-8,3,9,'604633');r(x,y-7,1,7,'b47745');
    const edge=shift([-3, -4,-5,-8,-4,-12,-3,-14,-4,-15,-2,-20,-1,-25,1,-27,3,-22,3,-18,5,-14,4,-12,5,-8,3,-4,0,-3],x,y);
    g(edge,k[1],k[0]);
    g(shift([-3,-7,-3,-13,-1,-18,0,-24,2,-19,2,-14,3,-10,2,-6,0,-5],x,y),k[2]);
    g(shift([-3,-9,-2,-15,0,-23,1,-18,0,-14,-1,-12,0,-10],x,y),k[3]);
    dotSet(x,y,k[4],[-2,-12,-2,-13,-1,-16,-1,-19,0,-21,-2,-8,1,-14]);
  }
  function palm(x,y,side=1){
    let u=cap(x+side*3,16,W-17),v=y-22;
    e(x+2,y,7,2,'76a84c');e(x+1,y,4,1,'546d41');
    for(let j=0;j<22;j++){
      let a=x+round((u-x)*(j/22)**2),b=y-j;
      r(a-1,b,4,1,'5c5439');r(a,b,2,1,j%4?'c28245':'895939');if(j%4)p(a,b,'f4b65f');
    }
    const fronds=[
      [[0,0,-3,-3,-6,-4,-10,-4,-13,-2,-8,-2,-4,0,-2,1],'4bb35c'],
      [[0,0,2,-6,5,-9,10,-10,7,-8,6,-5,4,-3,2,0],'3fa565'],
      [[0,-1,5,-3,9,-3,13,-1,15,2,10,0,6,0,3,2],'4fbe60'],
      [[0,0,-4,-6,-8,-9,-11,-8,-8,-6,-6,-3,-3,0],'65bd4c'],
      [[0,0,-5,0,-9,2,-11,6,-12,9,-9,6,-6,5,-2,2],'379f59'],
      [[0,0,4,0,8,3,9,9,5,6,2,3],'258a5e'],
      [[0,0,-3,3,-4,7,-2,11,-1,8,1,6,1,2],'4cb45a']
    ];
    for(let [points,col] of fronds)g(points.map((a,i)=>i%2?v+a:u+a*side),col,'1e6551');
    for(let d of [-1,1]){
      l(u+d*2,v-2,u+d*6,v-3,'89d553');l(u+d*3,v+1,u+d*7,v+3,'79c953');
      p(u+d*4,v-6,lime);p(u+d*3,v-5,'8ad758');p(u+d*5,v+4,'176d4c');
    }
    l(u-1,v+1,u-3,v+6,'96d94f');r(u-1,v+1,4,2,'765334');p(u,v+2,'db8a39');
  }
  function flowers(x,y,c='fff9ca'){
    e(x,y,4,1,'90bd47');
    for(let [i,j] of [[-3,0],[0,-2],[2,1]]){
      p(x+i,y+j,'499247');p(x+i-1,y+j-1,'5bac49');
      r(x+i-1,y+j-2,3,1,c);p(x+i,y+j-3,c);p(x+i,y+j-2,'f49a36');
    }
  }
  function fence(x,y,n){
    r(x-1,y,n*6+1,1,'6c9246');r(x-1,y-4,n*6+1,2,'98633d');r(x,y-4,n*6,1,'f6bd6e');
    for(let i=0;i<=n;i++){
      let a=x+i*6;r(a-1,y-6,3,7,'8a593d');r(a-1,y-6,2,6,'ffdb8e');r(a-1,y-6,2,1,sun);p(a+1,y-1,timber);
    }
  }
  function lamp(x,y){
    e(x+1,y,3,1,'83b04a');r(x-1,y-3,3,4,ink);r(x,y-13,1,13,ink);
    r(x-2,y-15,5,6,ink);r(x-3,y-15,7,1,ink);r(x-1,y-16,3,1,ink);p(x,y-17,ink);
    r(x-1,y-14,3,4,'ffd069');r(x-1,y-14,2,3,sun);p(x-1,y-3,gold);p(x,y-9,'bd7c38');
  }
  function bench(x,y){
    e(x+1,y,8,2,'82ae49');r(x-6,y-3,2,4,ink);r(x+5,y-3,2,4,ink);
    r(x-7,y-7,15,4,timber);r(x-6,y-6,13,1,'efab5e');r(x-6,y-4,13,1,'d58540');
    r(x-7,y-3,15,2,timber);r(x-6,y-3,13,1,'ffcc77');
    r(x-7,y-5,1,3,ink);r(x+7,y-5,1,3,ink);
  }
  function rocks(x,y,s=1){
    e(x,y+1,s*6+2,2,'9ce7cc');e(x+1,y,s*6+1,2,'3faaa8');
    g([x-s*6,y,x-4*s,y-4*s,x-1,y-6*s,x+3*s,y-5*s,x+s*5,y-2*s,x+s*4,y,x,y+1],'566e70','375c60');
    g([x-5*s,y-1,x-4*s,y-4*s,x-1,y-6*s,x+2*s,y-5*s,x+1,y-3*s],'a8ada0');
    r(x-3*s,y-4*s,3,1,'d4ccb0');r(x-4*s,y,4,1,'64958b');
    p(x+2,y-3,'94a798');r(x+5*s,y+1,3,1,'cff4cd');r(x-7*s,y+2,5,1,'e5f8d2');
  }
  function jetty(){
    let x=X(111),y=Y(194);
    e(x+4,y+14,10,9,'3fb5a9');
    r(x-7,y,15,26,ink);r(x-6,y,13,24,'955a39');
    for(let i=0;i<8;i++){
      let b=y+3*i;
      r(x-6,b,13,2,i%2?'ce8646':'d89450');r(x-6,b,12,1,'ffc877');
      p(x-5,b+1,'965e38');p(x+5,b+1,'965e38');p(x+(i*3%7)-3,b+1,'efae64');
    }
    for(let d of [-1,1]){
      l(x+d*7,y-2,x+d*7,y+20,timber);
      for(let i=0;i<3;i++){
        let a=x+d*7,b=y+i*10;
        r(a-2,b-3,5,8,ink);r(a-1,b-3,3,7,timber);r(a-1,b-3,1,6,'db9350');
        e(a,b-3,2,1,'ffda86');p(a,b-3,'bc6d3d');p(a+1,b+4,'99bea0');
      }
    }
    let a=x-7,b=y+11;
    e(a,b,4,4,plum);e(a,b,3,3,white);r(a-1,b-3,3,7,'ec543e');e(a,b,1,1,timber);
    r(x-3,y+27,7,1,'87e1c2');r(x+11,y+22,3,1,'f5fad1');
  }
  function spring(x,y){
    e(x+1,y+2,13,8,'d99b60');e(x,y+1,12,8,'656757');e(x,y,12,7,'eba269');
    for(let i of [-9,-5,0,5,9]){
      let b=round(6*Math.sqrt(1-(i/12)**2));r(x+i,y+b,1,2,'9f7551');
    }
    e(x,y-2,12,7,'9e704f');e(x,y-2,11,6,'fff4c2');
    e(x,y-2,9,5,'488d89');e(x,y-1,9,4,'50ceb9');
    r(x-5,y+1,9,1,'a6f2c9');r(x+5,y,3,1,'99ebc8');
    e(x,y-2,4,2,'3d8e85');r(x-2,y-9,5,8,'a06845');r(x-1,y-8,3,7,'f4b56a');r(x-1,y-7,1,6,'ffefb6');
    e(x,y-9,5,2,'96684c');e(x,y-10,5,2,'ffdfa0');r(x-3,y-10,7,1,'6cdabb');
    e(x,y-13,2,2,'b36538');e(x,y-14,2,2,'ffbf42');p(x-1,y-15,sun);
    r(x-4,y-8,1,5,'b9f4d1');r(x+4,y-8,1,5,'a6eec7');
  }
  function grove(){
    let group=[];
    const add=(fn,a,b,...args)=>group.push([Y(b),()=>fn(X(a),Y(b),...args)]);
    for(const [a,b,k,s] of [
      [43,79,1],[59,71,2],[77,68,1,2],[91,65,0],[148,63,1,2],[163,59,0],[178,74,1,2],[195,78,2],
      [31,93,0],[226,90,0],[88,92,1],[166,94,0],
      [44,138,3],[82,135,0],[93,131,1,2],[165,137,1],[176,147,2],
      [218,142,0],[231,139,1,2],[229,166,0],[36,156,1],[129,181,1]
    ])add(tree,a,b,k,s);
    for(const [a,b,k] of [[106,62,1],[101,77,1],[158,77,1],[82,80,0],[173,88,1],[218,78,1],[85,125,1],[158,126,0],[155,143,1],[95,150,1],[226,156,1]])add(cypress,a,b,k);
    for(const [a,b,k] of [[22,117,-1],[238,120,1],[27,161,-1],[230,176,1],[42,179,-1],[140,198,-1]])add(palm,a,b,k);
    for(const [a,b,k] of [[72,80,1],[95,68,0],[168,62,1],[178,93,1],[87,95,0],[104,93,0],[157,94,0],
      [29,107,1],[37,111,0],[75,104,2],[80,119,1],[99,136,1],[100,144,1],[97,155,0],[89,159,0],[112,121,0],
      [154,125,1],[166,148,0],[184,126,1],[213,126,0],[225,122,0],[224,166,1],[235,158,0],
      [36,143,0],[36,169,1],[29,163,0],[48,180,0],[85,190,2],[96,194,1],[102,190,0],[126,196,0],[163,195,2],[200,188,1],[220,180,0]])add(bush,a,b,leaves[k],int(3,5));
    for(const [a,b,k] of [[37,112,0],[69,114,1],[81,98,0],[105,89,0],[149,91,1],[173,99,0],[184,121,1],[220,124,1],[226,148,0],[217,169,0],[217,184,1],[189,191,0],[164,190,0],[145,161,0],[140,139,1],[106,140,0],[91,162,1],[80,188,0],[70,190,1],[45,177,0],[35,149,1],[34,134,0],[58,136,0],[77,132,0],[103,119,1],[156,130,0]])add(flowers,a,b,k?'ff7a63':'fffdd5');
    for(const v of [[93,81,3],[148,81,3],[83,121,3],[156,120,3],[51,184,3],[165,192,3]])add(fence,...v);
    for(const v of [[116,97],[143,98],[104,159],[153,166],[100,192]])add(lamp,...v);
    add(bench,104,139);add(bench,153,144);
    add(bush,89,193,leaves[0],5);add(flowers,92,190,'fff6bd');
    add(bush,209,186,leaves[0],4);add(flowers,197,189,'ffae84');
    if(extra>36){
      for(const [a,b,k] of [[84,54,1],[104,55,0],[145,51,2],[160,59,1],[47,68,1],[204,76,1],[68,137,2],[204,145,1]])add(tree,a,b,k);
      add(fence,51,123,3);add(fence,186,126,4);add(palm,214,145,1);
    }
    add(clockHouse,128,79);add(atelier,52,102);add(postOffice,205,106);
    add(boutique,62,172);add(cafe,186,178);add(spring,130,121);
    group.sort((a,b)=>a[0]-b[0]);for(const [y,fn] of group){depth=y;fn()}
    depth=-1;
  }
  function boat(x,y,t){
    let b=y+round(Math.sin(t*1.8)*.7);
    e(x+1,b+3,14,3,'32a7a6');e(x,b+2,15,2,'86e2c6');
    g([x-13,b-2,x+13,b-2,x+10,b+3,x-8,b+3],ink,ink);
    g([x-12,b-2,x+12,b-2,x+9,b+2,x-8,b+2],'e9533d');
    r(x-11,b-1,23,1,'ff9a55');r(x-10,b,20,1,white);
    g([x-14,b-3,x-6,b-6,x+11,b-6,x+14,b-3,x+10,b-2,x-8,b-2],sun,ink);
    r(x-8,b-5,19,2,'6e6951');r(x-7,b-5,15,1,'69a79d');
    r(x+6,b-8,4,4,ink);r(x+7,b-7,2,2,'d88a4e');
    r(x-1,b-24,1,21,ink);r(x,b-22,1,17,timber);
    g([x-3,b-22,x-3,b-7,x-13,b-7],white,'527d7d');l(x-4,b-17,x-4,b-8,'bfe4c9');
    g([x+1,b-20,x+1,b-9,x+9,b-9],'ffda6a','b58147');
    r(x-1,b-25,5,2,'ef5545');p(x+4,b-25,'ef5545');r(x-9,b+5,9,1,'c5f6d8');r(x+4,b+6,5,1,'89e3cf');
  }
  function gull(x,y,phase){
    r(x-2,y+2,5,1,'51b0ae');r(x-5,y+1,3,1,'51b0ae');r(x+3,y+1,3,1,'51b0ae');
    const k=phase<2?2:phase<4?1:0;
    for(let s of [-1,1]){
      l(x,y,x+3*s,y-k,white);r(x+s*4-1,y-k,2,1,white);p(x+s*5,y-k+1,'4d7e87');
    }
    p(x,y-1,white);p(x,y+1,'ffcb4e');
  }
  function shoreLife(t){
    let x=X(24)+round(3*Math.sin(t*.85)),y=Y(126),lift=floor(t*4)%2;
    r(x-2,y,5,2,'c94931');r(x-1,y-1,3,2,'ff7350');
    dotSet(x,y,'be442c',[-3,-2+lift,-3,-1,-2,-1,2,-1,3,-1,3,-1-lift,-2,2,2,2]);
    p(x-1,y-1,ink);p(x+1,y-1,ink);
    let a=X(33),b=Y(198)-7;
    let bird=['...###..','..#ww#..','..#wkooo','.#ww#...','wbbww#..','.wwww#..','..oo....'];
    sprite(a-4,b-6,bird,{'#':'568083',w:white,b:'a5cebe',k:ink,o:'fa9d39'},Math.cos(t*.69)<-.7);
    for(let j=0;j<3;j++){
      let f=X(193)+round(Math.sin(t*.15)*13)-j*6,h=Y(216)+round(2*Math.sin(t*.54+j))+(j===1?4:0);
      let s=Math.cos(t*.15)>0?1:-1;
      r(f-2,h,5,1,'279ea6');r(f-1,h-1,2,1,'279ea6');
      p(f-3*s,h-1,'279ea6');p(f-3*s,h+(floor(t*3+j)%2),'279ea6');
    }
  }
  const costumes=[
    ['de4636','ff7352','ffcf66','297f84','245969','6c4231','ffc688'],
    ['d98d40','ffdc66','fff4af','df6a5b','9c4043','814332','f4af79'],
    ['176b74','329995','98ddac','4d82bd','355784','34353b','db975e'],
    ['94476a','ec7490','ffa597','f8df93','b97736','713e3a','ffd09d']
  ];
  function person(x,y,which,step,dir,move=true,back=false){
    x=round(x);y=round(y);
    const k=costumes[which],up=move&&step%2===1?1:0,b=y-14-up;
    depth=y;e(x,y,4,1,'ba975d');
    if(which===0)e(x,y+1,5,1,'ee9f3b');
    const mirrored=dir<0;
    const head=which===0&&back?[
      '...####....','..#oyyy#...','.#oyyyyo#..','.#oooooo#..',
      '.#ooYYoo#..','.#hhhhh#...','.#hhhhhh#..','..#hhhh#...','...####....'
    ]:which===2?[
      '...........','..######...','.#Yyyyyy#..','.#yooyoy#..',
      '.#hhhhhooo#','.#hhssssh#.','.#hs#ss#s#.','..#sssss#..','...#####...'
    ]:which===3?[
      '...####....','..#yyyy#...','.#yYYYYy#..','.#yyoooy#..',
      '.#hhshhsh#.','.#hssssh#..','.#hs#s#sh#.','.#hsssssh#.','.#h#####h#.'
    ]:which===1?[
      '...####....','..#YYYY#...','..#YOOY#...','.##yyyy##..',
      '#YYYYYYYY#.','.##hsssh#..','..#s#s#s#..','..#sssss#..','...#####...'
    ]:[
      '...####....','..#oyYY#...','.#oyyyYo#..','.#ooyyyy##.',
      '.#hhhooooy#','.#hhssssh#.','.#hs#ss#s#.','..#ssssss#.','...######..'
    ];
    sprite(x-5,b,head,{'#':ink,Y:k[2],y:k[1],o:k[0],O:k[0],h:k[5],s:k[6]},mirrored);
    r(x-3,b+8,7,5,ink);r(x-2,b+9,5,3,k[4]);r(x-2,b+9,4,2,k[3]);p(x,b+9,sun);
    const offset=move&&step===1?1:0;
    for(let d of [-1,1]){
      r(x+d*3,b+9-(d<0?offset:0),1,2,k[6]);
      let a=x+(d<0?-2:1);
      r(a,b+12,2,2,ink);if(move&&step===(d<0?1:3))r(a,y-1,2,1,ink);
      if(!move||step!==(d<0?1:3))r(a,y-1,2,1,'343d3a');
    }
    if(which===0&&back){r(x-2,b+8,5,4,'714333');r(x-1,b+8,3,3,'cc7e3f');p(x,b+9,gold)}
    else if(which===0){r(x-dir*3,b+8,2,3,'8e4f32');p(x-dir*3,b+8,gold)}
    if(which===2){r(x-2,b+10,5,1,'9eced9');p(x,b+9,sun)}
    if(which===3){r(x-2,b+11,5,1,'cf6081');r(x-2,b+12,5,1,'a45467');p(x+1,b+3,'fff4bf')}
    depth=-1;
  }
  function routePath(a,b){
    const queue=[[a,[]]],seen=new Set([a]);
    while(queue.length){
      const [v,path]=queue.shift();if(v===b)return path;
      for(const [u,points] of Object.entries(routes[v]||{})){
        if(seen.has(u))continue;
        seen.add(u);queue.push([u,[...path,...points.slice(1)]]);
      }
    }
    return [stops[b]];
  }
  function walking(t,route){
    let target=({today:'south',calendar:'calendar',album:'album',mail:'mail',gifts:'gifts',shop:'shop',studio:'album',sparks:'gifts'})[route]||'south';
    const jump=()=>({goal:target,time:t,x:stops[target][0],y:stops[target][1],path:[],dir:1});
    if(!actor||t<actor.time)actor=jump();
    if(actor.goal!==target){
      if(t===actor.time||t===0)actor=jump();
      else{
        let best='south',distance=Infinity;
        for(let [id,[a,b]] of Object.entries(stops)){
          let d=Math.hypot(a-actor.x,b-actor.y);if(d<distance){distance=d;best=id}
        }
        actor.path=[stops[best],...routePath(best,target)];actor.goal=target;
      }
    }
    let budget=min(4,t-actor.time)*48;actor.time=t;
    while(actor.path.length&&budget>0){
      let [a,b]=actor.path[0],dx=a-actor.x,dy=b-actor.y,d=Math.hypot(dx,dy);
      if(abs(dx)>.4)actor.dir=dx<0?-1:1;
      actor.back=dy<-.5*abs(dx);
      if(d<=budget){actor.x=a;actor.y=b;actor.path.shift();budget-=d}
      else{actor.x+=dx*budget/d;actor.y+=dy*budget/d;budget=0}
    }
    let crowd=[[actor.x,actor.y,0,actor.dir,!!actor.path.length,actor.back&&!!actor.path.length]];
    for(let [a,b,k,s,phase] of [['album','west',1,.23,1.1],['mail','east',2,.2,2.1],['dock','cross',3,.18,.7]]){
      let points=routes[a][b],t1=t*s+phase,f=(.5-.42*Math.cos(t1))*(points.length-1);
      let i=floor(f),u=points[i],v=points[i+1],x=mix(u[0],v[0],f-i),y=mix(u[1],v[1],f-i);
      if(Math.hypot(actor.x-x,actor.y-y)<10)continue;
      crowd.push([x,y,k,(v[0]-u[0])*Math.sin(t1)<0?-1:1,abs(Math.sin(t1))>.2]);
    }
    crowd.sort((a,b)=>a[1]-b[1]);for(const [x,y,k,d,m,b] of crowd)person(x,y,k,floor(t*6+k)%4,d,m,b);
  }
  function animate(t,route,info){
    for(const [x,y,q] of tide){
      const phase=(q+floor(t*6))%59;
      if(phase<5)gleam(x,y,phase===2?white:'bbf3d5');
      else if(phase<15)r(x,y,phase%3+1,1,'b2efcf');
      else if(phase>=52)r(x-1,y,3,1,'98e6d3');
    }
    boat(X(111)+24,Y(194)+26,t);shoreLife(t);
    if(floor(t*3)%3===1){
      let x=X(128),y=Y(79)-51;r(x+5,y+1,3,1,vermilion);r(x+6,y,2,1,'ff9a53');
    }
    let gx=X(65)+round(Math.sin(t*.14)*15),gy=Y(24)+round(Math.cos(t*.55)*3);
    gull(gx,gy,floor(t*5)%6);gull(gx-13,gy+5,floor(t*5+3)%6);
    gull(X(203)+round(Math.sin(t*.13)*10),Y(32)+round(Math.sin(t*.75)*3),floor(t*6)%6);
    const fx=X(130),fy=Y(121);
    for(let sign of [-1,1]){
      let k=floor(t*9)%6;
      chain([fx+sign,fy-14,fx+sign*3,fy-17,fx+sign*5,fy-16,fx+sign*7,fy-11],'54c8bf');
      p(fx+sign*4,fy-17,sun);p(fx+sign*6,fy-14,'b7ffdd');
      r(fx+sign*7,fy-11+k,1,2,'99f1d1');p(fx+sign*7,fy-10+k,white);
    }
    for(let d of [-1,1]){
      let n=(floor(t*6+d)+4)%4;
      for(let j=0;j<2;j++)p(fx+d*4,fy-9+(j*3+n+4)%6,white);
      p(fx+d*(5+n%2),fy-3,white);p(fx+7*d,fy-1+n%2,'d6f5d2');
    }
    for(let j=0;j<3;j++){
      let u=(t*.29+j/3)%1;
      let a=X(186)+16+round(5*u*u),b=Y(178)-39-round(11*u);
      if(u<.84)e(a,b,u<.5?1:2,1,u<.6?'fff6ca':'e1efab');
      else p(a,b,'e2eab0');
    }
    if(info.level>=2)pot(X(186)-25,Y(178)+2,'fb7566');
    if(info.level>=3){
      let a=X(186),b=Y(178)-14;
      for(let j=-15;j<=15;j+=5){r(a+j,b,2,2,'f2c545');p(a+j,b,sun)}
    }
    if(info.unread){let a=X(205)-17,b=Y(106)-11;r(a,b-5,1,7,ink);r(a+1,b-5,3,2,'ffdc58');p(a+1,b-5,white)}
    if(info.fresh&&Math.sin(t*2.5)>.55)gleam(X(52)+9,Y(102)-39,sun);
    walking(t,route);
  }
  function build(w,h,info){
    const old=actor?{goal:actor.goal,time:actor.time}:null;
    const scale=min(w/220,h/228,Math.sqrt(w*h/(260*232)));
    W=round(w/scale);H=round(h/scale);
    canvas.width=paper.width=W;canvas.height=paper.height=H;
    view.imageSmoothingEnabled=still.imageSmoothingEnabled=false;
    worldW=min(W,270);worldH=min(H,350);
    ox=floor((W-worldW)/2);oy=floor((H-worldH)/2);
    extra=worldH-232;sx=worldW/260;sy=1+extra*.83/190;
    X=a=>round(ox+a*sx);
    Y=b=>round(oy+b+(extra*.07)+(b-21)*(sy-1));
    bank=still.createImageData(W,H);screen=view.createImageData(W,H);
    base=new Uint32Array(bank.data.buffer);buf=base;z=new Uint16Array(W*H);
    reset(501);depth=-1;
    breakers();trail();
    for(let [x,y,s] of [[19,43,1.3],[29,45,.7],[245,59,.8],[236,56,1.2],[20,192,.85],[33,198,1.35],[229,209,1.25],[240,206,.6],[76,215,.7]])rocks(X(x),Y(y),s);
    jetty();grove();still.putImageData(bank,0,0);
    buf=new Uint32Array(screen.data.buffer);
    actor=old&&stops[old.goal]?{...old,x:stops[old.goal][0],y:stops[old.goal][1],dir:1,path:[]}:null;
    anchor={};
    for(let [name,a,b,d] of [['calendar',128,79,52],['album',52,102,42],['mail',205,106,38],['gifts',62,172,41],['shop',186,178,40]]){
      anchor[name]=[X(a)/W,(Y(b)-d)/H];
    }
  }
  let lastW,lastH;
  function draw(t=0,route='today',info={}){
    let w=max(canvas.clientWidth||0,1),h=max(canvas.clientHeight||0,1);
    if(w<5||h<5)return anchor||{};
    if(!bank||w!==lastW||h!==lastH){
      lastW=w;lastH=h;build(w,h,info);
    }
    buf.set(base);moving=true;animate(t,route,info);moving=false;
    view.putImageData(screen,0,0);
    return anchor;
  }
  return {draw};
}

/* Sample postcards for the calendar. Demo pictures never come from the user's gallery. */
function memoryPrint(kind){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),W=196,H=135
 canvas.width=W;canvas.height=H
 let seed=kind==='@night'?317:533
 const rn=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},int=(a,b)=>a+Math.floor(rn()*(b-a+1))
 const at=(x,y,u,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),u,h)}
 const p=(x,y,c)=>at(x,y,1,1,c)
 const line=(x1,y1,x2,y2,c,sz=1)=>{
 const l=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1)
 for(let i=0;i<=l;i++){const z=i/l;at(x1+(x2-x1)*z,y1+(y2-y1)*z,sz,sz,c)}
 }
 const oval=(x,y,a,b,c)=>{for(let j=-b;j<=b;j++){const w=Math.round(a*Math.sqrt(1-j*j/(b*b)));at(x-w,y+j,w*2+1,1,c)}}
 const fade=(y,h,a,b,n)=>{
 const f=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),a1=f(a),a2=f(b)
 for(let j=0;j<n;j++){const v=j/(n-1),c='rgb('+a1.map((x,i)=>Math.round(x+(a2[i]-x)*v)).join(',')+')';at(0,y+Math.floor(j*h/n),W,Math.ceil(h/n)+1,c)}
 }
 const night=kind==='@night',K=night?'#111939':'#1e3855'
 fade(0,69,night?'#171b4c':'#348ae7',night?'#fe8977':'#ccfaff',27)
 const pc=night?['#6d497e','#9d547e','#f99a77']:['#a2e2ff','#d5f7ff','#fffef5']
 for(let [x,y,w] of [[14,37,34],[60,58,28],[162,45,28],[100,54,13]]){
 for(let m=0;m<3;m++){
 for(let i=0;i<12;i++){const a=int(-w,w),b=Math.ceil(Math.sqrt(w*w-a*a)/3)+int(-3,3);oval(x+a,y-b*.64-m*2,b+4,Math.max(2,b),pc[m])}
 at(x-w*1.6,y-2*m,w*3.1,2,pc[m])
 }}
 if(night){
 for(let i=0;i<126;i++)p(int(0,W),int(0,53),['#ffe0cb','#bab9fc','#fffef0'][i%3])
 for(let [x,y] of [[28,15],[125,30],[165,18]]){at(x,y-2,1,5,'#ffefa7');at(x-1,y,3,1,'#fffdf4')}
 oval(79,30,14,14,'#ffc892');oval(79,29,13,13,'#fff1ca')
 line(137,20,177,6,'#ffe8e0');line(137,21,153,15,'#ffbe98')
 }else{
 for(let j=0;j<3;j++){let x=62+j*13,y=20+Math.cos(j*3)*6;line(x-4,y-2,x,y,K);line(x,y,x+4,y-3,K);line(x,y+1,x+3,y-2,'#fffce5')}
 }
 for(let i=0;i<W;i++){
 const y=64-6*Math.sin(i*.067)-3*Math.cos(i*.14)-int(0,2)
 at(i,y,1,22,night?'#5e4d81':'#76b4ee')
 }
 for(let i=0;i<36;i++){
  const u=int(0,195),j=Math.round(Math.abs(u-90)/90*16),w=int(3,9),y=70-int(0,j)
  at(u,y,w,76-y,night?'#383368':'#498fba');at(u+1,y+1,w-2,76-y,night?'#3c4875':'#7fcbdf')
  for(let k=y+2;k<=69;k+=3)at(u+1,k,2,1,night?'#ffa96f':'#f5ffff')
 }
 fade(71,51,night?'#56457c':'#268ede',night?'#182152':'#43e3d8',16)
 for(let j=0;j<300;j++){
  const y=int(72,115),x=int(0,W),l=int(1,6)
  at(x,y,l,1,night?['#755587','#53437d','#8676a7'][j%3]:['#74ddff','#78f6ee','#b7fdff'][j%3])
 }
 for(let j=0;j<110;j++){
  const x=night?79:101,y=int(71,117),a=4+Math.round((y-71)*.46)
  at(x+int(-a,a),y,int(1,6),1,night?['#ffa67a','#f6796e','#ffe5ac'][j%3]:'#fffef3')
 }
 for(let [x,y,s] of [[126,80,9],[40,78,6],[89,87,4]]){
  line(x,y-s*1.7,x,y,K)
  for(let j=0;j<s;j++)at(x+1,y-j-3,s-j,1,night?'#ffcd9b':'#ffffee')
  at(x-s,y,s*2+1,1,K);at(x-s+2,y+1,s*2-3,1,K)
 }
 for(let x=2;x<=W;x+=27){at(x,93,3,26,K);at(x+1,94,1,25,night?'#73678b':'#51929e')}
 for(let y of [93,106]){at(0,y,W,3,K);at(0,y,W,1,night?'#e48787':'#acc9c8')}
 at(0,119,W,32,night?'#4c385a':'#fdd596');at(0,119,W,2,night?'#d38979':'#fffaac')
 for(let i=0;i<55;i++)at(int(0,195),int(122,134),int(1,6),1,night?'#916187':'#eeb584')
 if(!night){
  const Y='#fda92d',R='#b34934',D='#203856',L='#f5f0cb'
  for(let x of [73,130]){
   const y=109
   for(let j=0;j<16;j++)line(x,y,x+Math.sin(Math.PI*j/8)*15,y+Math.cos(Math.PI*j/8)*15,'#7ca99d')
   for(let j=0;j<250;j++){
    let a=Math.PI*j/125
    for(let r=14;r<=16;r++)p(x+Math.cos(a)*r,y+Math.sin(a)*r,r===14?L:D)
   }
   at(x-2,y-2,5,5,D);at(x-1,y-1,3,3,L)
  }
  for(let [x1,y1,x2,y2] of [[73,109,91,87],[73,109,100,110],[100,110,120,87],[91,87,120,87],[99,110,89,80],[130,109,115,76]]){
   line(x1-1,y1-1,x2-1,y2-1,D,4);line(x1,y1,x2,y2,Y,2)
  }
  at(80,78,17,4,D);at(81,77,11,3,R);at(107,75,11,3,D);line(117,77,120,82,K,2)
  oval(99,110,5,5,D);oval(99,110,3,3,L);line(98,109,103,118,D,2);at(100,118,8,2,D)
  for(let i=0;i<=10;i++)at(124+i/4,80+i,15-Math.floor(i/2),1,i===10||i===0?D:'#c38049')
  for(let i=0;i<10;i++){let x=int(124,136),y=int(71,79);line(x,y,131,82,'#466d4a');oval(x,y,2,2,i%2?'#fff5d7':'#ea7b96');p(x,y,Y)}
 }else{
  const inks=[K,'#34344e','#57506a']
  for(let [x,y] of [[104,105],[128,105]]){
   oval(x,y,9,15,inks[0]);oval(x,y-15,11,8,inks[0])
   for(let j=0;j<6;j++){at(x-9,y-23-j,6-j,1,K);at(x+4+j,y-23-j,6-j,1,K)}
   line(x-9,y-22,x-8,y-28,'#e3997c');line(x-10,y-18,x-8,y-21,'#e3997c')
   oval(x+1,y+8,10,7,K);line(x+8,y+10,x+19,y+15,K,3);line(x+19,y+15,x+23,y+11,K,3)
   at(x-6,y-9,13,2,x===104?'#c45762':'#558bb5')
  }
 }
 for(let x0 of [0,W]){
 for(let j=0;j<54;j++){
  const xx=x0+(x0?-1:1)*int(0,27),yy=int(111,138)
  const c1=night?'#202442':'#207160',c2=night?'#49315b':'#66b94c',c3=night?'#756189':'#dbec74'
  oval(xx,yy,9,5,c1);oval(xx-3,yy-2,6,3,c2);at(xx-3,yy-5,4,1,c3)
 }
 if(!night)for(let j=0;j<19;j++){
  const x=x0+(x0?-1:1)*int(0,32),y=int(107,133)
  oval(x,y,4,3,'#336a9c')
  for(let i=0;i<10;i++)at(x+int(-3,2),y+int(-3,1),2,2,['#8c7eee','#98baff','#e0d5ff'][i%3])
 }}
 return canvas.toDataURL()
}


export {Ink,makeCoast,makeIsle,memoryPrint}
