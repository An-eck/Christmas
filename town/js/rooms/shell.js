/* Rooms: the 2.5D shell (perspective walls/floor/ceiling), wall pictures, fairy lights and the door. */
'use strict';
/* ---------- rooms: 2.5D shell (back wall, angled side walls, perspective floor) ---------- */
const BX0=72,BX1=312,BY0=24,BY1=128;
const yc=x=>x<BX0?BY0*x/BX0:x>BX1?BY0*(W-x)/(W-BX1):BY0;
const yf=x=>x<BX0?BY1+(BX0-x)/BX0*(H-BY1):x>BX1?BY1+(x-BX1)/(W-BX1)*(H-BY1):BY1;
const wy=(x,v)=>yc(x)+v*(yf(x)-yc(x));
function shell(P){layer('shell:'+P.id,()=>shellArt(P))}
function shellArt(P){
  R(0,0,W,H,P.corner);
  for(let x=0;x<W;x++){const top=Math.round(yc(x)),bot=Math.round(yf(x)),side=x<BX0||x>=BX1,mid=Math.round(wy(x,.7));
    R(x,0,1,top+1,P.ceil);
    if(P.logs){const n=side?10:13;for(let k=0;k<n;k++){const y0=Math.round(wy(x,k/n)),y1=Math.round(wy(x,(k+1)/n));R(x,y0,1,y1-y0,k%2?P.wallA:P.wallB);R(x,y1-1,1,1,P.seam);if(k%3===1&&(x*7+k*13)%41===0)R(x,y0+1,1,1,P.knot)}}
    else{R(x,top,1,mid-top,side?P.side:P.back);R(x,mid,1,bot-mid,side?P.woodS:P.wood);R(x,mid,1,1,P.trim);
      if(!side&&x%12===0){S.globalAlpha=.06;R(x,top,1,mid-top,'#ffffff');S.globalAlpha=1}if(!side&&x%10===0)R(x,mid+1,1,bot-mid-1,P.seam)}
    if(side){S.globalAlpha=.2;R(x,top,1,bot-top,'#000000');S.globalAlpha=1;R(x,bot-1,1,2,P.base)}}
  R(BX0,BY0,1,BY1-BY0,P.corner);R(BX1,BY0,1,BY1-BY0,P.corner);R(BX0,BY0,BX1-BX0,1,P.corner);
  for(let y=BY1;y<H;y++){const u=(y-BY1)/(H-BY1),u2=(y+1-BY1)/(H-BY1),xl=Math.round(BX0*(1-u)),xr=Math.round(BX1+(W-BX1)*u),row=Math.floor(Math.sqrt(u)*9);
    R(xl,y,xr-xl,1,row%2?P.floorA:P.floorB);if(row!==Math.floor(Math.sqrt(u2)*9))R(xl,y,xr-xl,1,P.floorSeam)}
  for(let i=1;i<14;i++){const xb=BX0+i*(BX1-BX0)/14,xf=i*W/14;for(let y=BY1;y<H;y++){const u=(y-BY1)/(H-BY1);R(Math.round(lerp(xb,xf,u)),y,1,1,P.floorSeam)}}
  R(BX0,BY1,BX1-BX0,2,P.base)}
function fairy(t,col){ // lights along the ceiling edges
  const pts=[];for(let x=2;x<W-2;x+=1){const y=Math.round(yc(x))+3+Math.round(2*Math.sin(x*.35));pts.push([x,y])}
  for(const [x,y] of pts){R(x,y,1,1,'#1a1428');if(x%8===0){const on=Math.sin(t*2.2+x*.7)>-.3,c=col||BUL[(x/8|0)%5];if(on){S.globalAlpha=.3;R(x-1,y+1,3,3,c);S.globalAlpha=1}R(x,y+1,1,2,on?c:'#4a4040')}}}
// a flat picture hung on a side wall (drawn column by column, so it follows the perspective)
/* ---------- depth for things mounted on the walls ---------- */
const VPX=192,VPY=76;                                    // vanishing point (centre of the back wall)
const kAt=x=>(yf(x)-yc(x))/(BY1-BY0);                    // perspective scale of a side-wall column
const sideOff=(x,d)=>(x>=BX1?-1:1)*d*kAt(x);            // how far something d units deep sticks out of a side wall
function poly(pts,c){S.fillStyle=OVR||c;S.beginPath();S.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)S.lineTo(pts[i][0],pts[i][1]);S.closePath();S.fill()}
// a box hung on a side wall (columns x0..x1, heights v0..v1) sticking out by d:
// shadow on the wall, the face towards the eye line, the end face nearest to us, then the front (o.front colour and/or o.paint per column)
function wallBox(x0,x1,v0,v1,d,o={}){const right=x0>=BX1,near=right?x1:x0;
  if(o.shadow!==false){S.globalAlpha=.3;for(let x=x0;x<=x1;x++){const a=wy(x,v0),b=wy(x,v1);R(x+(right?-1:1),a+2,1,b-a,'#000')}S.globalAlpha=1}
  if(d>0&&o.faces!==false){const mid=(x0+x1)/2,yb=wy(mid,v1),yt=wy(mid,v0),vE=yb<VPY?v1:yt>VPY?v0:null;
    if(vE!=null)poly([[x0,wy(x0,vE)],[x1,wy(x1,vE)],[x1+sideOff(x1,d),wy(x1,vE)],[x0+sideOff(x0,d),wy(x0,vE)]],o.tb||'#2a1a10');
    poly([[near,wy(near,v0)],[near,wy(near,v1)],[near+sideOff(near,d),wy(near,v1)],[near+sideOff(near,d),wy(near,v0)]],o.end||'#1a1008')}
  for(let x=x0;x<=x1;x++){const xs=Math.round(x+sideOff(x,d)),a=Math.round(wy(x,v0)),b=Math.round(wy(x,v1));if(o.front)R(xs,a,1,b-a,o.front);if(o.paint)o.paint(xs,a,b,(x-x0)/(x1-x0),x)}}
// an object on the back wall whose front face is (x,y,w,h), sticking out by d: shadow + the side faces you can see
function depthBack(x,y,w,h,d,cSide,cTB,shadow=true){const s=1-d*.012,P=(px,py)=>[VPX+(px-VPX)*s,VPY+(py-VPY)*s];
  if(shadow){const a=P(x,y),b=P(x+w,y+h);S.globalAlpha=.3;R(a[0]+1.5,a[1]+2,b[0]-a[0],b[1]-a[1],'#000');S.globalAlpha=1}
  if(x+w<=VPX)poly([[x+w,y],P(x+w,y),P(x+w,y+h),[x+w,y+h]],cSide);else if(x>=VPX)poly([[x,y],P(x,y),P(x,y+h),[x,y+h]],cSide);
  if(y+h<=VPY)poly([[x,y+h],[x+w,y+h],P(x+w,y+h),P(x,y+h)],cTB);else if(y>=VPY)poly([[x,y],[x+w,y],P(x+w,y),P(x,y)],cTB)}
// a framed picture on a side wall (now with thickness: d=2 by default)
function wallPic(x0,x1,v0,v1,frame,fill,d=2,faces=true){wallBox(x0,x1,v0,v1,d,{shadow:faces,faces,front:frame,end:shade(frame,-.45),tb:shade(frame,-.3),
  paint:(xs,a,b,u,x)=>{if(x>x0&&x<x1&&fill)fill(xs,a+1,b-a-2,u)}})}
// neon / cut-out signs: a soft shadow on the wall behind them
function wallShadow(draw){const k=S.globalAlpha;S.globalAlpha=k*.28;const o=OVR;OVR='#000000';S.translate(2,3);draw();S.translate(-2,-3);OVR=o;S.globalAlpha=k}
const PAL={
  teal:{id:'teal',ceil:'#121c26',back:'#1b2d38',side:'#182833',wood:'#24363c',woodS:'#203137',trim:'#3f5f66',seam:'#15232a',corner:'#0b141a',base:'#0e1a20',floorA:'#3a2e2a',floorB:'#43352f',floorSeam:'#2f2520'},
  lofi:{id:'lofi',ceil:'#1c1630',back:'#2d2547',side:'#2a2242',wood:'#4a3040',woodS:'#432a3a',trim:'#6b4558',seam:'#3a2433',corner:'#171126',base:'#2c1a26',floorA:'#4a3430',floorB:'#523a35',floorSeam:'#3e2b28'},
  cabin:{id:'cabin',logs:1,ceil:'#3a2213',wallA:'#6a3f22',wallB:'#734528',seam:'#4a2b16',knot:'#5a341c',corner:'#3a2212',base:'#3a2212',floorA:'#5a3a22',floorB:'#62412a',floorSeam:'#4a2f1a'}};

/* ---------- the door on the left wall ---------- */
const DX0=16,DX1=46,DV=.36;
function door3d(t){const o=ROOM?ROOM.door||0:0;
  // frame + the view outside (night sky, snow) through the doorway
  for(let x=DX0-2;x<=DX1+2;x++){const top=Math.round(wy(x,DV))-2,bot=Math.round(yf(x));R(x,top,1,bot-top,'#3e2415')}
  for(let x=DX0;x<=DX1;x++){const top=Math.round(wy(x,DV)),bot=Math.round(yf(x)),hg=bot-top;R(x,top,1,hg,'#18214d');const sy0=Math.round(top+hg*.76);R(x,sy0,1,bot-sy0,'#dfe6f7')}
  if(o>.02)for(let i=0;i<10;i++){const fx=Math.round(DX0+((i*7.3+t*4)%(DX1-DX0))),fv=DV+.04+((i*.11+t*.25)%.5);R(fx,Math.round(wy(fx,fv)),1,1,'#ffffff')}
  if(o>.02){S.globalAlpha=.28*o;for(let k=0;k<16;k++){const x=DX0+6+k*2.4;R(x,Math.round(yf(x))+1+k*.4,12-k*.4,2,'#cfd8f2')}S.globalAlpha=1}
  // the leaf: hinged at the far edge (DX1), swinging INTO the room; free edge moves off the wall towards the room
  const DM=ROOM&&ROOMDEF[ROOM.h.id]&&ROOMDEF[ROOM.h.id].doorMax,th=o*(DM||1.72),cw=Math.cos(th),sw=Math.sin(th),xw=DX1-(DX1-DX0)*cw,xf=xw+sw*18.6*kAt(xw);
  const hT=wy(DX1,DV),hB=yf(DX1),fT=wy(xw,DV),fB=yf(xw),lo=Math.min(DX1,xf),hi=Math.max(DX1,xf),span=hi-lo;
  for(let x=Math.floor(lo);x<=Math.ceil(hi);x++){const u=span<.5?1:cl((DX1-x)/(DX1-xf),0,1);if(!(span<.5)&&(x<lo-.5||x>hi+.5))continue;
    const top=Math.round(lerp(hT,fT,u)),bot=Math.round(lerp(hB,fB,u));const k=Math.round(u*(DX1-DX0));
    let c=k%9===0?'#4a2a17':'#5c351d';if(o>0)c=sw>.6?(k%9===0?'#5a3520':'#6e4426'):c;R(x,top,1,bot-top,c)}
  // free-edge thickness, knob, wreath
  {const ex=Math.round(xf);R(ex,Math.round(fT),1,Math.round(fB-fT),'#3a2112')}
  const at=(u,v)=>{const x=lerp(DX1,xf,u),y=lerp(lerp(hT,fT,u),lerp(hB,fB,u),v);return[Math.round(x),Math.round(y)]};
  if(span>6){const [kx,ky]=at(.86,.62);R(kx,ky,1,2,'#e9c15c')}
  if(span>20){const [wx,wyy]=at(.5,.3),sc=cl(span/30,.3,1);for(let a=0;a<24;a++){const an=a/24*6.283;R(Math.round(wx+Math.cos(an)*5*sc),Math.round(wyy+Math.sin(an)*5),1,1,'#2e7a4e')}
    for(const [bx,by] of [[-4,-2],[3,-3],[-2,4],[4,2],[0,-5]])R(Math.round(wx+bx*sc),wyy+by,1,1,'#e8414f');R(Math.round(wx-2*sc),wyy+4,Math.max(1,Math.round(5*sc)),2,'#c62a3a')}}

/* ---------- interior ---------- */
function inside(h,t){const D=ROOMDEF[h.id]||ROOMDEF.def;D.bg(h,t);door3d(t);drawRoom(h,t)}

/* ---------- books standing on a side-wall shelf: every book is a little box with a spine, a side and a top ---------- */
const BOOKC=['#8a2a2a','#2a4a7a','#2e6a3a','#a8862a','#5a3a6a','#c86b8a','#3a6a6a','#7a4a2a'];
// columns X0..X1 of the wall, shelf top at vBot, tallest book reaches vTop, books stick out up to dMax
function wallBooks(X0,X1,vTop,vBot,dMax,seed,o={}){const right=X0>=BX1,C=o.colors||BOOKC;let r=(seed*7919+13)%233280;const rn=()=>{r=(r*9301+49297)%233280;return r/233280};
  const books=[];let x=X0;
  while(x<=X1){const w=1+Math.floor(rn()*2.4),x1=Math.min(X1,x+w-1);
    if(rn()<.08){x=x1+1;continue}
    books.push({x0:x,x1,c:C[Math.floor(rn()*C.length)],v0:vBot-(vBot-vTop)*(.6+rn()*.4),d:dMax*(.72+rn()*.28),band:rn()<.55});x=x1+1}
  if(o.mod)o.mod(books);
  for(const b of (right?books:books.slice().reverse())){if(b.skip)continue;
    wallBox(b.x0,b.x1,b.v0,vBot,b.d,{shadow:false,front:b.c,end:shade(b.c,-.38),tb:'#e6dcc2',
      paint:(xs,a,bb)=>{if(b.band){R(xs,a+1,1,1,'#f0c64a');if(bb-a>5)R(xs,bb-2,1,1,'#f0c64a')}else if(bb-a>4)Rh(xs,a+1,1,.5,shade(b.c,.35))}})}}

// books standing on a back-wall shelf (shelf top at yBot), each a small box with a spine and the side you can see
function backBooks(x0,x1,yBot,hMax,dMax,seed,o={}){const C=o.colors||BOOKC;let r=(seed*7919+13)%233280;const rn=()=>{r=(r*9301+49297)%233280;return r/233280};
  const books=[];let x=x0;while(x<x1){const w=2+Math.floor(rn()*2.2),bw=Math.min(w,x1-x);if(rn()<.08){x+=bw;continue}
    books.push({x,w:bw,h:Math.round(hMax*(.62+rn()*.38)),c:C[Math.floor(rn()*C.length)],d:dMax*(.7+rn()*.3),band:rn()<.55});x+=bw}
  if(o.mod)o.mod(books);   // a room can move single books (head-items.js: a book pulled out, books falling like dominoes)
  // draw from the side away from the vanishing point inwards, so each spine covers its neighbour's side
  const ord=(x0+x1)/2<VPX?books:books.slice().reverse();
  for(const b of ord){if(b.skip)continue;if(b.draw){b.draw(b,yBot);continue}const y=yBot-b.h;depthBack(b.x,y,b.w,b.h,b.d,shade(b.c,-.38),'#e6dcc2',false);R(b.x,y,b.w,b.h,b.c);R(b.x,y,1,b.h,shade(b.c,.18));
    if(b.band){R(b.x,y+2,b.w,1,'#f0c64a');if(b.h>9)R(b.x,yBot-3,b.w,1,'#f0c64a')}}}
// a bookcase standing against a back wall: back panel, shelves full of books, side and top boards
function backBookcase(x,y,w,h,shelves,seed,wood='#6a4020'){const D=8,dark=shade(wood,-.35),lite=shade(wood,.25),rowH=h/shelves;
  depthBack(x-2,y-2,w+4,h+2,D,dark,lite);R(x,y,w,h,'#1e0e04');
  for(let k=0;k<shelves;k++){const yb=Math.round(y+(k+1)*rowH)-2;backBooks(x+1,x+w-1,yb,Math.round(rowH-5),6,seed+k);depthBack(x,yb,w,2,D,dark,lite,false);R(x,yb,w,2,wood);R(x,yb,w,1,lite)}
  for(const bx of [x-2,x+w]){depthBack(bx,y-2,2,h+2,D,dark,lite,false);R(bx,y-2,2,h+2,wood)}
  depthBack(x-2,y-3,w+4,2,D,dark,lite,false);R(x-2,y-3,w+4,2,lite)}
// a bookcase against a side wall between columns X0..X1 (end board towards the viewer)
// o.plinth: height of a solid base under the shelves + a shadow on the floor, so the case clearly stands on it (use with v1:1)
function sideBookcase(X0,X1,D,o={}){const v0=o.v0||.16,v1=o.v1||.9,pl=o.plinth||0,n=o.shelves||5,step=(v1-pl-v0-.02)/n,wood=o.wood||'#6a4020',end=shade(wood,-.2);
  for(let x=X0;x<X1;x++){const a=Math.round(wy(x,v0)),b=Math.round(wy(x,v1));R(x,a,1,b-a,'#1e0e04')}
  wallBox(X0,X1,v0,v1,D,{shadow:o.shadow!==false,end,tb:wood});
  for(let k=0;k<n;k++){const v=v0+.02+k*step;wallBooks(X0+1,X1-1,v+.01,v+step-.015,D-1.5,(o.seed||1)+k,o.mod?{mod:bs=>o.mod(bs,k,v)}:{});
    wallBox(X0,X1,v+step-.015,v+step,D,{shadow:false,front:wood,end:shade(wood,-.35),tb:shade(wood,.25)})}
  if(pl){const s=X0>=BX1?-1:1,fx=x=>x+sideOff(x,D);S.globalAlpha=.4;poly([[fx(X0),wy(X0,v1)],[fx(X1),wy(X1,v1)],[fx(X1)+s*6,wy(X1,v1)+2],[fx(X0)+s*4,wy(X0,v1)+1]],'#000000');poly([[fx(X1),wy(X1,v1)],[X1,wy(X1,v1)],[X1,wy(X1,v1)+3],[fx(X1)+s*6,wy(X1,v1)+3]],'#000000');S.globalAlpha=1;
    wallBox(X0,X1,v1-pl,v1,D,{shadow:false,end,tb:wood,paint:(xs,a,b)=>{R(xs,a,1,b-a+1,shade(wood,-.12));R(xs,a,1,1,shade(wood,.3));R(xs,b-1,1,2,shade(wood,-.5))}})}
  const EX=X0>=BX1?X1:X0;wallBox(EX,EX,v0,v1,D,{shadow:false,end,tb:wood,front:shade(wood,-.1)})}
