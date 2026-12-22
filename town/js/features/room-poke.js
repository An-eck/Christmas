/* Every house: whatever is not clickable yet reacts too (22.12, owner: «клікабельне абсолютно все»).
   A click that no object, person or pet takes (ROOMDEF.miss) "pokes" the spot: that bit of the picture wobbles,
   a soft sparkle and a tiny sound; 2 clicks: the nearest free person walks over (round the furniture, only to a free floor spot)
   and has a look («Що там? 👀» → a playful line). The house's own miss handler (paw prints in Dog Experts, Reputation…) goes first.
   Prefix pk/PK. */
'use strict';
const PK={p:null,tap:0,buf:null};
const PKLINES=['Що там? 👀','Ого, а я й не помічала ✨','Тут теж є секретик?','Красиво ж! 💛','Хто це сюди поставив? 🤔','Новорічна магія ✨'];
function pkFreeSpot(x,y){const fy=Math.max(y+8,yf(x)+10),D=ROOMDEF[cur.id],O=(D&&D.obst)||[];const p={x:cl(x,24,360),y:cl(fy,yf(cl(x,24,360))+6,212)};
  if(O.some(b=>p.x>b[0]-3&&p.x<b[2]+3&&p.y>b[1]-2&&p.y<b[3]+2))return null;return p}
function pkPoke(x,y){PK.p={x,y,t0:T,two:false};const n=performance.now();if(PK.tap&&n-PK.tap<300){PK.tap=0;pkTwo(x,y);return}PK.tap=n;
  if(typeof tone==='function'){tone(1200+Math.random()*900,.05,'sine',.025)}}
function pkTwo(x,y){PK.p={x,y,t0:T,two:true};if(typeof tone==='function'){tone(1568,.08,'triangle',.03);tone(2093,.1,'triangle',.025,.08)}
  if(!ROOM)return;const sp=pkFreeSpot(x,y);let best=null,bd=1e9;for(const e of ROOM.list){if(e.out||!errandFree(e)||e.pil)continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;best=e}}
  if(!best||!sp){speak('pk','✨',x,y-6,1.2);return}
  errand(best,{x:sp.x,y:sp.y,face:x<sp.x?-1:1,dur:1.6,sp:62,pose:y<sp.y-20?'lookup':'idle',at:e=>{const b=e.box||[e.x-7,e.y-30,e.x+7,e.y];speak('pk-'+e.a.name,PKLINES[Math.floor(Math.random()*PKLINES.length)],(b[0]+b[2])/2,b[1]-6,1.8)}})}
// draw the wobble and the sparkle over the finished room picture
function pkDraw(){const p=PK.p;if(!p||!ROOM)return;const u=(T-p.t0)/(p.two?.8:.5);if(u>=1){PK.p=null;return}
  const C=S.canvas,k=C.width/W,r=10,sx=Math.max(0,Math.round((p.x-r)*k)),sy=Math.max(0,Math.round((p.y-r)*k)),sw=Math.min(C.width-sx,Math.round(2*r*k)),sh=Math.min(C.height-sy,Math.round(2*r*k));
  if(sw>0&&sh>0){if(!PK.buf)PK.buf=document.createElement('canvas');const b=PK.buf;if(b.width!==sw||b.height!==sh){b.width=sw;b.height=sh}const g=b.getContext('2d');g.clearRect(0,0,sw,sh);g.drawImage(C,sx,sy,sw,sh,0,0,sw,sh);
    const dx=Math.round(Math.sin(u*Math.PI*6)*(1-u)*1.5*k),dy=-Math.round(Math.sin(u*Math.PI)*(p.two?2:1)*k);S.save();S.setTransform(1,0,0,1,0,0);S.drawImage(b,sx+dx,sy+dy);S.restore()}
  S.globalAlpha=1-u;for(let i=0;i<(p.two?8:5);i++){const a=i/(p.two?8:5)*6.283+u*2,rr=3+u*(p.two?12:8);R(Math.round(p.x+Math.cos(a)*rr),Math.round(p.y+Math.sin(a)*rr*.8),1,1,i%2?'#fff6c2':'#ffd166')}S.globalAlpha=1}
window.addEventListener('load',()=>{for(const id of Object.keys(ROOMDEF)){const D=ROOMDEF[id];if(!D||id==='def'&&false)continue;
  const m0=D.miss;D.miss=(x,y)=>{if(m0&&m0(x,y))return true;pkPoke(x,y);return true};
  const f0=D.fg;D.fg=function(h,t){if(f0)f0.apply(this,arguments);pkDraw()}}});
