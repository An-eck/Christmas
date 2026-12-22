/* General Support — the 21.12 idea draft, all of it (the owner liked every idea): a toy train round the tree, an advent
   calendar, mistletoe over the door, a snowman outside the window, a gingerbread house on the coffee table, a «days
   without escalations» sign, a lava lamp and a stream-chat monitor on Fred's desk, a robot vacuum, a disco ball,
   pizza delivery, a LAN party, and activities of their own for Dana (knitting on the sofa) and Dean (the slot machine).
   Loads after gs-items.js (uses gi/giAgo/giRun/gsTap/gsnd/gnz/later/fredSay/gsCt/GS_CUPSPOT…) and before registry.js.
   Draw hooks join GSFURN / gsBG through small calls at the bottom; clicks join GS_ITEM lists via GSCLICKS / GSPRE. */

// real frame time for the things that move by themselves (vacuum, courier), capped like the room's own dt
function gxDt(k){const s=gi(),l=s[k];s[k]=T;return l==null?0:Math.min(.05,Math.max(0,T-l))}
// say something now and then without re-popping the same bubble every frame
function gxSay(k,text,x,top,dur,gap){const s=gi(),l=s['say_'+k];if(l!=null&&T-l<gap)return;s['say_'+k]=T;speak(k,text,x,top,dur)}
const gxFree=q=>q&&!q.out&&!q.ovr&&!q.party&&!q.pback;
const gxActive=(o,step)=>!!(o&&!o.out&&o.ovr===step&&ROOM&&ROOM.list.includes(o));
// a generic «walk somewhere, do something for a while, come back» takeover; steps: [{t:seconds, pose, say, at(e)}]
function gxScene(e,spot,steps,draw,face=1){e.gx={spot,steps,i:-1,t0:T,w:0,face,draw};e.ovr=gxStep;e.ovrDraw=gxDraw}
function gxEnd(e){e.gx=null;e.ovr=null;e.ovrDraw=null;e.stT=null}
function gxStep(e,dt){const g=e.gx;if(!g){gxEnd(e);return}
  if(g.i<0){g.w+=dt;if(hkWalk(e,g.spot,dt,72)||g.w>8){e.x=g.spot.x;e.y=g.spot.y;e.hmov=false;e.dir=g.face;g.i=0;g.t0=T;const s=g.steps[0];if(s&&s.at)s.at(e)}return}
  e.hmov=false;e.dir=g.face;const s=g.steps[g.i];if(!s){gxEnd(e);return}
  if(T-g.t0>s.t){g.i++;g.t0=T;const n=g.steps[g.i];if(!n){gxEnd(e);return}if(n.at)n.at(e)}}
function gxDraw(e,t){const g=e.gx,x=Math.round(e.x),y=Math.round(e.y);
  if(!g||g.i<0){person(e.a,x,y,Math.floor(t*14+e.a.ph)%2,(e.dir||1)<0,2,'walk',t);return}
  const s=g.steps[g.i]||{};person(e.a,x,y,0,g.face<0,2,s.pose||'idle',t);if(g.draw)g.draw(e,x,y,g.i,T-g.t0,t)}

/* ---------- a bigger tree (owner, 21.12): taller and fuller again; its click follows the cone (see features/clicks.js) ---------- */
GS_TREE.h=84;GS_TREE.wk=1.3;

/* ---------- 1. a toy train running round the tree on the rug ---------- */
// 1× toot «Ту-ту! 🚂» with puffs of smoke; 2× full steam for a few seconds with presents on the wagons, one drops onto the rug
const GX_TR={cx:192,cy:192,rx:40,ry:8};
function gxTrainPhase(){const s=gi();const now=T;if(s.trT==null){s.trT=now;s.trP=0}const fast=giAgo('train2',4)>=0;
  s.trP+=(now-s.trT)*(fast?1.7:.55);s.trT=now;return s.trP}
const gxTrPos=a=>[GX_TR.cx+Math.cos(a)*GX_TR.rx,GX_TR.cy+Math.sin(a)*GX_TR.ry];
function gxTrack(){const {cx,cy,rx,ry}=GX_TR;for(let i=0;i<120;i++){const a=i/120*Math.PI*2,x=Math.round(cx+Math.cos(a)*rx),y=Math.round(cy+Math.sin(a)*ry);R(x,y-1,1,1,'#8a8a96');R(x,y+1,1,1,'#8a8a96');if(i%4===0)R(x,y,1,1,'#5e3a20')}}
// each car is its own furniture item, so the half of the loop behind the tree is drawn behind it
const GX_CARS=[{d:0,loco:1},{d:.3,c:'#2e7a4e'},{d:.55,c:'#e9c15c'},{d:.8,c:'#c62a3a'}];
function gxCarY(i){const p=gi().trP||0;return gxTrPos(p-GX_CARS[i].d)[1]}
function gxCarDraw(i,t){const p=gi().trP||0,a=p-GX_CARS[i].d,[x0,y0]=gxTrPos(a),x=Math.round(x0),y=Math.round(y0),dir=-Math.sin(a)>=0?1:-1,car=GX_CARS[i],fast=giAgo('train2',4)>=0;
  if(car.loco){R(x-4,y-5,8,4,'#c62a3a');R(x-4,y-7,4,2,'#1d1d24');R(x+(dir>0?2:-4),y-7,2,3,'#1d1d24');R(x-4,y-1,8,1,'#1d1d24');R(x-3,y,2,1,'#c9a24a');R(x+1,y,2,1,'#c9a24a');R(x+(dir>0?3:-4),y-4,1,1,'#ffd98a');
    const strong=giAgo('train1',1.6)>=0||fast;for(let k=0;k<(strong?4:1);k++){const ph=(t*1.2+k/4)%1;S.globalAlpha=(strong?.6:.25)*(1-ph);disc(x+(dir>0?3:-3)-dir*ph*6,y-9-ph*7,1+Math.round(ph*2),'#f2f2f2')}S.globalAlpha=1;return}
  R(x-3,y-4,6,3,car.c);R(x-3,y-1,6,1,'#1d1d24');R(x-2,y,1,1,'#c9a24a');R(x+1,y,1,1,'#c9a24a');
  if(fast){R(x-2,y-7,4,3,i%2?'#4ea3f2':'#ff9ad8');R(x-2,y-6,4,1,'#ffffff')}}
function gxFallenGift(){const f=gi().trGift;if(!f)return;R(f.x-2,f.y-3,5,3,'#4ea3f2');R(f.x-2,f.y-2,5,1,'#ffffff');R(f.x,f.y-3,1,3,'#ffffff')}
const gxTrainHit=(x,y)=>{const p=gi().trP||0;return GX_CARS.some((c,i)=>{const [cx,cy]=gxTrPos(p-c.d);return Math.abs(x-cx)<=6&&y>=cy-9&&y<=cy+2})};
const gxTrainClick=()=>gsTap('train',()=>giRun('train1',1.6,()=>{gsnd('toot',587,.35,'square',.03);gsnd('toot2',740,.35,'square',.025,.02);speak('gs-train','Ту-ту! 🚂',GX_TR.cx,GX_TR.cy-22,1.3)}),
  ()=>giRun('train2',4,()=>{gsnd('toot',587,.25,'square',.03);gsnd('toot3',880,.25,'square',.03,.3);for(let i=0;i<10;i++)gnz('chug',.05,.03,'bandpass',500,2,i*.2);
    speak('gs-train','Повний вперед! 🎁',GX_TR.cx,GX_TR.cy-22,1.6);
    later(2.4,()=>{const [x,y]=gxTrPos((gi().trP||0)-.8);gi().trGift={x:Math.round(x+(x<192?-6:6)),y:Math.round(y)+4};gnz('thud',.06,.05,'lowpass',400);speak('gs-train','Ой, подарунок випав! 🎁',x,y-16,1.6)})}));

/* ---------- 2. advent calendar on the left wall, between the clocks and the slot machine ---------- */
// 24 windows; the ones up to today's date are open. 1× today's window opens with a tip; 2× all the windows twinkle
const GX_ADV={x0:56,x1:70,v0:.37,v1:.56};   // under the clock labels, above the jackpot board
const GX_TIPS=['Посміхайся в голосі — клієнт це чує 🙂','Одне «дякую» рятує цілий тікет 💛','Перш ніж відповісти — перечитай питання 👀','Шаблон — основа, тепло — твоє 🤍',
  'Ескалація — не поразка, а командна гра 🤝','Пий воду між чатами 💧','Добра відповідь — коротка відповідь ✂️','Собака клієнта теж клієнт 🐶','Кава — не обід 😅','Святкові знижки? Перевір промокод двічі 🎟️'];
function gxToday(){const d=new Date();return d.getMonth()===11?Math.min(24,d.getDate()):24}
function gxAdvent(t){const {x0,x1,v0,v1}=GX_ADV,day=gxToday(),u2=giAgo('adv2',2),u1=giAgo('adv1',2.4);
  wallPic(x0,x1,v0,v1,'#6e4a2e',(xs,a,h,u)=>{const col=Math.min(3,Math.floor(u*4));R(xs,a,1,h,'#e8dcc0');
    for(let r=0;r<6;r++){const y0=a+Math.round(r*h/6)+1,y1=a+Math.round((r+1)*h/6)-1,n=r*4+col+1,open=n<day||(n===day&&u1>=0),today=n===day;
      const cu=u*4-col;if(cu<.15||cu>.85||y1<=y0)continue;
      let c=open?'#3a2618':(n%3===0?'#2e6a3e':n%3===1?'#c62a3a':'#c9a24a');
      if(today&&!open&&Math.sin(t*5)>0)c='#ffd34a';if(u2>=0&&Math.floor(u2*8+n)%3===0)c='#fff1a8';
      R(xs,y0,1,y1-y0,c);if(open&&(cu>.4&&cu<.6))R(xs,Math.round((y0+y1)/2),1,1,n===day?'#ffd34a':'#e9c15c')}})}
const gxAdvHit=(x,y)=>x>=GX_ADV.x0&&x<=GX_ADV.x1&&y>=wy(x,GX_ADV.v0)&&y<=wy(x,GX_ADV.v1);
const gxAdvClick=()=>gsTap('adv',()=>giRun('adv1',2.4,()=>{gsnd('paper',1200,.05,'triangle',.02);const d=gxToday();speak('gs-adv',`${d} грудня: ${GX_TIPS[(d-1)%GX_TIPS.length]}`,70,52,3)}),
  ()=>giRun('adv2',2,()=>{for(let i=0;i<6;i++)gsnd('tw'+i,1568+i*150,.12,'sine',.02,i*.08);speak('gs-adv','До Нового року зовсім трохи! ✨',70,52,1.8)}));

/* ---------- 3. mistletoe over the door: two people under it → hearts ---------- */
function gxMistletoe(t){const x=31,y=Math.round(wy(31,.355))-1,u=giAgo('mist',1),sw=u>=0?Math.round(Math.sin(u*14)*(1-u)*2):0;
  R(x,y-3,1,3,'#c62a3a');R(x-3+sw,y,7,3,'#2e6a3e');R(x-4+sw,y+1,2,2,'#3e8a50');R(x+3+sw,y+1,2,2,'#3e8a50');R(x-1+sw,y+2,1,1,'#f6f0e6');R(x+1+sw,y+3,1,1,'#f6f0e6');R(x+sw,y+1,1,1,'#f6f0e6');
  R(x-1,y-4,3,2,'#e8414f');
  const near=ROOM?ROOM.list.filter(e=>!e.out&&e.x<64&&e.y>170):[];
  if(near.length>=2||u>=0)for(let k=0;k<3;k++){const ph=(t*.7+k/3)%1;S.globalAlpha=1-ph;sprite(ICO.heart,{'#':'#e8414f'},x-6+k*5,Math.round(y-6-ph*12));S.globalAlpha=1}}
const gxMistHit=(x,y)=>{const yy=wy(31,.355);return Math.abs(x-31)<=5&&y>=yy-6&&y<=yy+4};
const gxMistClick=()=>giRun('mist',1,()=>{gnz('rustle',.2,.03,'highpass',2600);speak('gs-mist','Під омелою — обіймашки 💕',40,58,1.6)});

/* ---------- 4. a snowman outside the window (seen while the curtains are open) ---------- */
// 1× he waves; 2× a snowball splats on the glass and Fred jumps «Хто там?! ❄️»
function gxSnowman(t){const x=131,y=86,u1=giAgo('snow1',1.4);
  disc(x,y-5,5,'#f6f8ff');disc(x,y-13,4,'#f6f8ff');disc(x,y-19,3,'#f6f8ff');R(x-1,y-20,1,1,'#1d1d24');R(x+1,y-20,1,1,'#1d1d24');R(x,y-19,2,1,'#ff9a3c');
  R(x-3,y-23,7,1,'#1d1d24');R(x-2,y-26,5,3,'#1d1d24');R(x-2,y-24,5,1,'#c62a3a');R(x-3,y-16,7,2,'#c62a3a');R(x+2,y-15,2,3,'#c62a3a');
  R(x,y-12,1,1,'#1d1d24');R(x,y-9,1,1,'#1d1d24');
  const wave=u1>=0?Math.round(Math.sin(u1*16)*2):0;for(let k=0;k<5;k++)R(x+4+k,y-13-(u1>=0?k+wave:Math.round(k*.4)),1,1,'#6a4a2a');for(let k=0;k<4;k++)R(x-4-k,y-12+Math.round(k*.3),1,1,'#6a4a2a')}
function gxSplat(){const u=giAgo('snow2',3.2);if(u<.35)return;S.globalAlpha=Math.min(1,(3.2-u)/.6);const x=102,y=56;disc(x,y,4,'#f6f8ff');for(const [dx,dy] of [[-5,-2],[5,1],[-2,5],[3,-5],[6,-3]])R(x+dx,y+dy,2,1,'#f6f8ff');S.globalAlpha=1}
const gxSnowHit=(x,y)=>gsWindowOpen()&&x>=124&&x<=140&&y>=59&&y<=87;
const gxSnowClick=()=>gsTap('snow',()=>giRun('snow1',1.4,()=>{gsnd('hi',880,.08,'sine',.02);speak('gs-snow','👋',131,52,1)}),
  ()=>giRun('snow2',3.2,()=>{gnz('whoosh',.25,.03,'bandpass',1400,2);later(.35,()=>{gnz('splat',.1,.07,'lowpass',700);fredSay('Хто там?! ❄️',1.6)})}));

/* ---------- 5. a gingerbread house on the coffee table ---------- */
// 1× icing sparkles «Дзінь 🍪»; 2× someone free comes over and takes a bite (3 bites, then only crumbs)
function gxGinger(t){const [x,y]=gsCt(352,7),b=Math.min(3,gi().bites||0),u1=giAgo('gin1',1);
  R(x-5,y-7,10,7,'#b06a32');R(x-5,y-1,10,1,'#8a4a22');R(x-1,y-4,3,4,'#6a3a1a');R(x-4,y-6,2,2,'#ffd34a');R(x+3,y-6,2,2,'#ffd34a');
  for(let r=0;r<5;r++)R(x-6+r,y-8-r,12-r*2,1,r===0?'#f6f0e6':'#c97a3a');R(x-1,y-13,2,1,'#f6f0e6');
  for(let i=-5,k=0;i<6;i+=3,k++)R(x+i,y-8,1,1,['#e8414f','#4ea3f2','#7dff6a'][k%3]);
  if(b>=1){R(x+3,y-11,3,3,'#3a2618');R(x+5,y-8,1,2,'#3a2618')}if(b>=2){R(x-6,y-10,3,3,'#3a2618');R(x-6,y-7,2,3,'#3a2618')}if(b>=3){R(x-2,y-13,5,4,'#3a2618');R(x+4,y-5,2,4,'#3a2618')}
  if(u1>=0)for(let k=0;k<4;k++){const ph=(u1*1.5+k/4)%1;S.globalAlpha=1-ph;R(x-5+k*3,y-10-Math.round(ph*6),1,1,'#fff6c2')}S.globalAlpha=1}
const gxGinHit=(x,y)=>{const [gx,gy]=gsCt(352,7);return x>=gx-7&&x<=gx+7&&y>=gy-14&&y<=gy+1};
const gxGinClick=()=>gsTap('gin',()=>giRun('gin1',1,()=>{gsnd('ding',2349,.2,'sine',.03);const [x,y]=gsCt(352,7);speak('gs-gin','Дзінь 🍪',x,y-22,1.1)}),()=>{
  const s=gi(),[x,y]=gsCt(352,7);if(s.ginE&&gxActive(s.ginE,gxStep))return;if((s.bites||0)>=3){speak('gs-gin','Залишились самі крихти 🥲',x,y-22,1.6);return}
  const free=ROOM?ROOM.list.filter(q=>gxFree(q)&&q.a.name!=='Fred'):[];if(!free.length){speak('gs-gin','Нікому куштувати 🤷',x,y-22,1.4);return}
  const e=gsPick(free);s.ginE=e;
  gxScene(e,GS_CUPSPOT,[{t:.5,pose:'give',at:()=>{s.bites=(s.bites||0)+1;gnz('crunch',.12,.05,'highpass',1800)}},{t:1.6,pose:'idle',at:q=>speak('gs-gin',gsPick(['Ням! 🍪','Хрум-хрум 😋','Імбирно! 🫚']),q.x,q.y-46,1.4)}]);});

/* ---------- 6. «days without escalations» sign hanging from the ceiling on the right ---------- */
// 1× «N днів без ескалацій 💪»; 2× the counter drops to 0 «Ой… 0 😬» and Fred grabs his head
function gxEscN(){const f=gsf();if(f.esc==null)f.esc=gxToday()-3;return f.esc}
function gxEscSign(t){const x0=320,y0=30,w=58,h=17,u2=giAgo('esc2',2.2),sh=u2>=0&&u2<.5?Math.round(Math.sin(u2*40)*2):0,X=x0+sh;
  R(x0+6,Math.round(yc(x0+6)),1,y0-Math.round(yc(x0+6)),'#8a8a96');R(x0+w-6,Math.round(yc(x0+w-6)),1,y0-Math.round(yc(x0+w-6)),'#8a8a96');
  S.globalAlpha=.3;R(X+3,y0+4,w,h,'#000');S.globalAlpha=1;R(X+1,y0+h,w,2,'#0c0c12');R(X+w,y0+1,2,h+1,'#121218');Rh(X+1,y0+h,w,.5,'#2a2a34');R(X,y0,w,h,'#1d1d24');R(X+1,y0+1,w-2,h-2,'#f2ead8');R(X+1,y0+1,w-2,1,'#ffffff');   // a board with thickness: bottom and side edges
  const n=String(gxEscN()),c=gxEscN()===0?'#e8414f':'#2e7a4e';ptext(n,X+3,y0+3,c);ptext('DAYS',X+5+n.length*4,y0+3,'#3a3a44');ptext('NO ESCALATIONS',X+1,y0+10,'#c62a3a')}
const gxEscHit=(x,y)=>x>=318&&x<=380&&y>=28&&y<=49;
const gxEscClick=()=>gsTap('esc',()=>{gsnd('tick',1200,.04,'square',.02);speak('gs-esc',`${gxEscN()} днів без ескалацій 💪`,349,56,1.6)},
  ()=>giRun('esc2',2.2,()=>{gsf().esc=0;gsnd('buzz',140,.35,'sawtooth',.04);speak('gs-esc','Ой… 0 😬',349,56,1.4);later(.5,()=>fredSay('Хто це ескалював?! 🙀',1.6))}));

/* ---------- 7. a lava lamp and 8. a stream-chat monitor on Fred's desk ---------- */
const GX_LAVA=['#ff6a3c','#ff4ad8','#4af0ff','#7dff6a'];
function gxLava(t){const x=316,y=120,c=GX_LAVA[(gsf().lava||0)%GX_LAVA.length];
  R(x-2,y-3,5,3,'#4a4a56');R(x-2,y-14,5,1,'#4a4a56');R(x-1,y-15,3,1,'#6a6a78');R(x-2,y-13,5,10,shade(c,-.55));
  for(let k=0;k<3;k++){const yy=y-5-Math.round(((t*.25+k/3)%1)*8);R(x-1+(k%2),yy,2,2,c)}
  S.globalAlpha=.18;disc(x,y-8,5,c);S.globalAlpha=1}
const gxLavaHit=(x,y)=>x>=313&&x<=319&&y>=104&&y<=121;
const gxLavaClick=()=>{const f=gsf();f.lava=((f.lava||0)+1)%GX_LAVA.length;gsnd('blub',330+f.lava*60,.12,'sine',.03);speak('gs-lava','Бульк 🫧',316,96,1)};
const GX_CHAT=['#ff5a5a','#4ea3f2','#7dff6a','#ffd34a','#ff9ad8','#b46ae8'];
function gxStream(t){const X=300,Y=97,w=13,h=12,u2=giAgo('don',2.4),fast=giAgo('chat1',1.4)>=0;
  R(X-1,Y-1,w+2,h+2,'#1a1a20');R(X,Y,w,h,'#0e1018');R(X+6,Y+h+1,1,2,'#2a2a33');R(X+4,Y+h+3,5,1,'#2a2a33');
  const sc=Math.floor(t*(fast?6:1.5));for(let r=0;r<4;r++){const n=sc+r,yy=Y+2+r*2.5|0;R(X+1,yy,2,1,GX_CHAT[n%6]);R(X+4,yy,2+((n*7)%6),1,'#c9d3f0')}
  R(X,Y,w,1,'#9147ff');
  if(u2>=0){S.globalAlpha=u2<2?1:(2.4-u2)/.4;R(X+1,Y+3,w-2,6,'#ffd34a');ptext('100',X+1,Y+4,'#3a2618');S.globalAlpha=1}}
const gxStreamHit=(x,y)=>x>=299&&x<=314&&y>=96&&y<=110;
const gxStreamClick=()=>gsTap('stream',()=>giRun('chat1',1.4,()=>{gsnd('pop',1046,.05,'sine',.02);speak('gs-stream','Чат: «nice shot!» 🔥',306,88,1.4)}),
  ()=>giRun('don',2.4,()=>{[1046,1318,1568,2093].forEach((f,i)=>gsnd('coin'+i,f,.1,'square',.025,i*.07));speak('gs-stream','Донат +100 💸',306,88,1.4);later(.6,()=>fredSay('Дякую за донат! 🙏',1.6))}));

/* ---------- 9. a robot vacuum making rounds on the floor ---------- */
// 1× «Прибираю 🧹» and a little spin; 2× it follows the nearest person for a while, like a puppy
const GX_VPATH=[[118,170],[252,166],[312,176],[318,190],[262,186],[214,208],[166,211],[124,210],[116,184]];   // round the poufs, clear of Dean
function gxVac(){const s=gi();if(!s.vac)s.vac={x:118,y:170,i:1,dir:1};return s.vac}
function gxVacStep(dt){const v=gxVac(),fol=giAgo('vac2',6)>=0&&v.tgt&&!v.tgt.out;let tx,ty;
  if(fol){tx=v.tgt.x-12*(v.tgt.dir||1);ty=v.tgt.y+2}else{[tx,ty]=GX_VPATH[v.i]}
  const dx=tx-v.x,dy=ty-v.y,d=Math.hypot(dx,dy),sp=(fol?26:14)*dt;
  if(d<1.2){if(!fol)v.i=(v.i+1)%GX_VPATH.length}else{v.x+=dx/d*Math.min(sp,d);v.y+=dy/d*Math.min(sp,d);if(Math.abs(dx)>.3)v.dir=dx>0?1:-1}}
function gxVacDraw(t){const v=gxVac(),x=Math.round(v.x),y=Math.round(v.y),sp=giAgo('vac1',1)>=0?Math.round(Math.sin(T*30)):0;
  S.globalAlpha=.3;R(x-6,y,12,2,'#000');S.globalAlpha=1;
  for(let r=0;r<4;r++){const w=r===0||r===3?4:6;R(x-w+sp,y-4+r,w*2,1,r===0?'#6a6a78':'#3a3a44')}R(x-2+sp,y-5,4,1,'#2a2a33');
  R(x+(v.dir>0?4:-5)+sp,y-3,1,1,Math.sin(t*6)>0?'#7dff6a':'#2e7a4e');R(x-6+sp,y-1,12,1,'#1d1d24')}
const gxVacHit=(x,y)=>{const v=gxVac();return Math.abs(x-v.x)<=8&&y>=v.y-7&&y<=v.y+2};
const gxVacClick=()=>gsTap('vac',()=>giRun('vac1',1,()=>{gsnd('beep',1568,.06,'square',.02);gsnd('beep2',2093,.06,'square',.02,.1);const v=gxVac();speak('gs-vac','Прибираю 🧹',v.x,v.y-14,1.2)}),
  ()=>{const v=gxVac(),c=ROOM?ROOM.list.filter(e=>!e.out):[];if(!c.length)return;c.sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y));v.tgt=c[0];
    giRun('vac2',6,()=>{gsnd('beep',1568,.05,'square',.02);gsnd('beep2',1760,.05,'square',.02,.08);gsnd('beep3',2093,.05,'square',.02,.16);speak('gs-vac',`Я з тобою, ${c[0].a.name}! 🐾`,v.x,v.y-14,1.6)})});

/* ---------- 10. a disco ball under the ceiling ---------- */
// 1× it spins and throws sparkles; 2× disco mode: colour spots sweep the walls and everyone dances
const GX_DB={x:236,y:12};   // hangs from the near ceiling, above the room title
function gxDisco(t){const {x,y}=GX_DB,spin=giAgo('disco1',1.6)>=0||giAgo('disco2',7)>=0,ph=Math.floor(t*(spin?10:1.5));
  R(x,0,1,y-4,'#8a8a96');
  for(let r=-4;r<=4;r++){const w=Math.round(Math.sqrt(16-r*r));for(let c=-w;c<=w;c++)R(x+c,y+r,1,1,((c+r+ph)%3+3)%3===0?'#ffffff':((c+ph)%2?'#b8c0d0':'#8a92a6'))}
  if(spin)for(let k=0;k<6;k++){const a=t*3+k,d=8+((t*20+k*9)%14);R(Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d*.6),1,1,'#fff6c2')}}
function gxDiscoFX(t){const u=giAgo('disco2',7);if(u<0)return;const k=Math.min(1,u/.4,(7-u)/.5);
  S.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const a=t*1.3+i*.9,x=192+Math.cos(a)*(150-i*4),y=80+Math.sin(a*1.4+i)*50;S.globalAlpha=.16*k;disc(Math.round(x),Math.round(y),5,BUL[i%5])}
  S.globalAlpha=1;S.globalCompositeOperation='source-over'}
const gxDiscoHit=(x,y)=>Math.abs(x-GX_DB.x)<=6&&y>=GX_DB.y-6&&y<=GX_DB.y+6;
const gxDiscoClick=()=>gsTap('disco',()=>giRun('disco1',1.6,()=>{gsnd('sh',2637,.25,'sine',.02);speak('gs-disco','✨ Блиск ✨',GX_DB.x,GX_DB.y+10,1.1)}),
  ()=>giRun('disco2',7,()=>{speak('gs-disco','Дискотека! 🪩',GX_DB.x,GX_DB.y+10,1.8);gsDance(false)}));   // gsDance plays the tune

/* ---------- 11. pizza delivery: 2× on the door ---------- */
// a courier comes in through the door, puts the box down on the rug in front of the tree and leaves; then people
// who are free (Fred shouts from his game) walk over one by one, take a slice, eat it on the spot and go back
const GX_PIZ={x:192,y:206};
function gxCourier(){if(!ROOM)return null;const f=ROOM.list.find(e=>e.a&&e.a.team)||null;return{name:'Кур\'єр',team:f?f.a.team:'gs',coat:'#c62a3a',skin:'#d9a37a',hair:'#2a1a10',style:0,ph:.3,m:1,hat:1}}
function gxPizzaStart(){const s=gi();if(s.piz&&s.piz.ph!=='gone')return false;const a=gxCourier();if(!a)return false;
  s.piz={ph:'in',e:{a,x:RDOOR.x,y:RDOOR.y,dir:1},t0:T,slices:6,eaters:[]};ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+3);return true}
function gxPizzaStep(dt){const s=gi(),p=s.piz;if(!p||p.ph==='gone')return;const e=p.e;
  if(p.ph==='in'){if(hkWalk(e,{x:GX_PIZ.x-14,y:GX_PIZ.y},dt,80)||T-p.t0>7){p.ph='drop';p.t0=T;e.dir=1;speak('gs-piz','Піца! 🍕 Смачного!',e.x,e.y-46,1.8);gnz('box',.08,.05,'lowpass',500)}}
  else if(p.ph==='drop'&&T-p.t0>1.4){p.ph='out';p.t0=T;p.box=true;ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+4.5);gxPizzaCall()}
  else if(p.ph==='out'){if(hkWalk(e,RDOOR,dt,85)||T-p.t0>7){p.ph='done';p.e=null}}
  else if(p.ph==='done'&&T-p.t0>40&&!p.eaters.some(q=>gxActive(q,gxStep))){p.ph='gone';p.box=false}   // leftovers are cleared after a while
  if(p.box&&p.slices<=0&&!p.eaters.some(q=>gxActive(q,gxStep))){p.ph='gone';p.box=false}}
function gxPizzaCall(){const s=gi(),p=s.piz,c=ROOM?ROOM.list.filter(q=>gxFree(q)&&q.a.name!=='Fred'):[];
  later(.8,()=>fredSay('Мені залиште шматочок! 🎮',1.8));
  c.slice(0,p.slices).forEach((q,i)=>later(.4+i*1.6,()=>{if(!gxFree(q)||p.slices<=0)return;p.eaters.push(q);
    gxScene(q,{x:GX_PIZ.x+(i%2?14:-14),y:GX_PIZ.y+2},[{t:.5,pose:'give',at:()=>{p.slices--;gnz('rip',.06,.03,'highpass',2200)}},{t:2.4,pose:'idle',at:e=>speak('gs-piz'+i,gsPick(['Ммм, піца 🍕','Ще гаряча! 🔥','Найкраща доставка 😋']),e.x,e.y-46,1.6)}],
      (e,x,y,step)=>{if(step>=1){R(x+5,y-20,4,3,'#f0c040');R(x+5,y-20,4,1,'#c96a28');R(x+6,y-19,1,1,'#c62a3a')}},i%2?-1:1)}));
  if(!c.length)p.slices=0}
function gxPizzaDraw(t){const p=gi().piz;if(!p)return;
  if(p.box){const {x,y}=GX_PIZ;R(x-7,y-3,14,3,'#e8d8b0');R(x-7,y-3,14,1,'#f6f0e6');R(x-7,y,14,1,'#b8a070');R(x-2,y-2,5,1,'#c62a3a');
    for(let i=0;i<Math.max(0,p.slices);i++)R(x-6+i*2,y-4,2,1,'#f0c040')}
  if(p.e&&(p.ph==='in'||p.ph==='drop'||p.ph==='out')){const e=p.e,x=Math.round(e.x),y=Math.round(e.y),walk=p.ph!=='drop';
    person(e.a,x,y,walk?Math.floor(t*14)%2:0,(e.dir||1)<0,2,walk?'walk':'give',t);
    if(p.ph==='in'){R(x+3,y-17,9,3,'#e8d8b0');R(x+3,y-17,9,1,'#f6f0e6');R(x+6,y-16,3,1,'#c62a3a')}}}
const gxPizzaY=()=>{const p=gi().piz;return p&&p.e?p.e.y:GX_PIZ.y};

/* ---------- 12. LAN party: 2× on the front of Fred's desk ---------- */
// Dana and Dean (or whoever is free) bring laptops and play next to Fred for a while
const GX_LAN=[{x:262,y:152,face:1},{x:306,y:152,face:-1}];
const gxLanHit=(x,y)=>x>=252&&x<=320&&y>=128&&y<=140&&!(x>=274&&x<=298);
const gxLanClick=()=>gsTap('lan',()=>{gnz('desk',.06,.05,'lowpass',300);speak('gs-lan','Тук-тук по столу 🖥️',286,118,1)},()=>{const s=gi();if(s.lanT&&T-s.lanT<12)return;
  const want=['Dana','Dean'].map(gsEnt).filter(gxFree),others=ROOM?ROOM.list.filter(q=>gxFree(q)&&q.a.name!=='Fred'&&!want.includes(q)):[],c=want.concat(others).slice(0,2);
  if(!c.length){fredSay('Нема з ким пограти 😢',1.6);return}s.lanT=T;fredSay('LAN-паті! Заходьте 🎮',1.8);
  c.forEach((q,i)=>gxScene(q,GX_LAN[i],[{t:9,pose:'idle',at:e=>speak('gs-lan'+i,gsPick(['Раш B! 🎮','Кемплю 😎','GG, команда! 🤝']),e.x,e.y-46,1.8)}],
    (e,x,y,step,u,t)=>{const f=GX_LAN[i].face;R(x-5,y-17,10,6,'#2a2a33');R(x-4,y-16,8,4,Math.floor(t*4)%2?'#4a90d0':'#4ac0d0');R(x-6,y-11,12,1,'#4a4a56');
      if(Math.floor(t*3+i)%5===0)gsnd('pew'+i,880,.03,'square',.01)},GX_LAN[i].face));
  [523,659,784].forEach((f,i)=>tone(f,.12,'square',.03,i*.12))});

/* ---------- 13. activities of their own: Dana knits on the sofa, Dean plays the slot machine ---------- */
// (owner, 21.12). Both still answer every scene in the room: a scene takes them, then they come back here.
STATIONS.Dana={house:'gs',x:134,y:151,key:148,box:[127,104,141,146],
  draw(e,t){personFront(e.a,134,134,t,null);const s=gsf();if(s.scarf==null)s.scarf=3;s.scarf=Math.min(8,s.scarf+gxDt('scarf')*.02);   // grows slowly, stays above the seat
    const n=Math.floor(t*4)%2;R(129,121,1,5,'#c9a24a');R(138+n,120,1,5,'#c9a24a');R(130,124,9,2,'#c62a3a');
    for(let i=0;i<Math.floor(s.scarf);i++)R(131+(i%2),126+i,6,1,i%4<2?'#c62a3a':'#f6f0e6');
    if(Math.floor(t/9+e.a.ph)%4===0)gxSay('gs-dana','Шарф для Фреда 🧣',134,96,1.6,30)}};
STATIONS.Dean={house:'gs',x:100,y:166,key:166,box:[96,138,106,166],   // just his body: the slot machine's right face keeps its click
  draw(e,t){const ph=(t+e.a.ph*3)%7,pull=ph<.6;person(e.a,100,166,0,true,2,pull?'give':'idle',t);
    if(ph>.6&&ph<.65&&gsHere())gsnd('lever',220,.05,'square',.015);
    if(Math.floor((t+e.a.ph*3)/7)%5===2&&ph>1&&ph<2.6)gxSay('gs-dean-slot','Ще один спін — і все 🎰',100,124,1.4,30)}};

/* ---------- wiring ---------- */
GSFURN.push(
  ...GX_CARS.map((c,i)=>({get y(){return gxCarY(i)},draw:t=>{if(i===0)gxTrainPhase();gxCarDraw(i,t)}})),
  {y:203,draw:t=>gxFallenGift()},{y:160,draw:t=>gxGinger(t)},{y:119,draw:t=>{gxStream(t);gxLava(t)}},
  {get y(){return gxVac().y},draw:t=>{gxVacStep(gxDt('vdt'));gxVacDraw(t)}},
  {get y(){return gxPizzaY()},draw:t=>{gxPizzaStep(gxDt('pdt'));gxPizzaDraw(t)}},
  {y:2,draw:t=>{gxDisco(t);gxEscSign(t)}});
// the train and the vacuum go before the (wide) tree box, but a person standing on top of them keeps the click
GSPRE.unshift({hit:gxSnowHit,on:gxSnowClick},{hit:(x,y)=>gxTrainHit(x,y)&&!entryAt(x,y),on:gxTrainClick},{hit:(x,y)=>gxVacHit(x,y)&&!entryAt(x,y),on:gxVacClick});
GSCLICKS.unshift({hit:gxEscHit,on:gxEscClick},{hit:gxDiscoHit,on:gxDiscoClick},{hit:gxAdvHit,on:gxAdvClick},{hit:gxMistHit,on:gxMistClick},
  {hit:gxGinHit,on:gxGinClick},{hit:gxLavaHit,on:gxLavaClick},{hit:gxStreamHit,on:gxStreamClick},{hit:gxLanHit,on:gxLanClick});
// Dana has a station on the sofa now: her old sofa seat (x 134) would let a guest sit on top of her
{const i=GS_SEATS.findIndex(s=>s.x===134);if(i>=0)GS_SEATS.splice(i,1)}
// lights for the dark room (closed curtains / lights off)
const gxLights=t=>[[316,112,6,GX_LAVA[(gsf().lava||0)%GX_LAVA.length],.5],[306,103,7,'#9147ff',.35]];
// the window: snowman behind the glass, the window bar in front of him, the splat on the glass
function gxWindow(t){gxSnowman(t);R(117,63,27,2,'#5a3a24')}
