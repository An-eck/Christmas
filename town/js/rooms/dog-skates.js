/* Dog Experts: white roller skates in the bottom-right corner by the desk (22.12).
   1× the skates wiggle. 2× Ave puts her book down on the armchair, walks to the skates, slips them on quickly, rolls round the rug,
   crashes into somebody else in the house — both fall, stars spin round their heads (dizzy pop-up) — Ave gets up first,
   gives the other one a hand, they stand up, she rolls back to the corner, takes the skates off and goes back to her book.
   The whole scene takes ~20 s and is cut at 30 s at the latest. Uses e.ovr / e.ovrDraw (gathering.js) for both people.
   Prefix sk/SK (classic scripts share one global scope). */
'use strict';
const SKLAP=[[292,196],[262,178],[214,172],[164,176],[130,188],[168,201],[236,203]].map(([x,y])=>({x,y}));
const SKSPOT={x:364,y:206},SKCHAIR={x:100,y:207},SK={sc:null};
const skSay=(k,txt,x,y,d=2)=>speak('sk-'+k,txt,x,y,d);
function skSnd(f,d,type='sine',v=.05,w=0){tone(f*(.97+Math.random()*.06),d,type,v,w)}
// a pair of white skates (on the floor) / on her feet
function skPair(x,y,t){for(const dx of [-4,2]){R(x+dx,y-5,3,4,'#f5f3ef');R(x+dx,y-5,3,1,'#ffffff');R(x+dx+1,y-4,1,2,'#cfd4db');R(x+dx-1,y-1,5,1,'#f5f3ef');R(x+dx-1,y,5,1,'#b8bcc6');R(x+dx-1,y+1,1,1,'#ff8fd1');R(x+dx+2,y+1,1,1,'#ff8fd1')}}
function skFeet(x,y,roll){R(x-4,y-1,8,1,'#f5f3ef');R(x-4,y,8,1,'#b8bcc6');for(const wx of [-3,-1,1,3])R(x+wx,y+1,1,1,roll&&Math.floor(T*12+wx)%2?'#ffd1ea':'#ff8fd1')}
function skFloor(t){const s=SK.sc;if(s&&s.on)return;const u=SK.wig?T-SK.wig:9,w=u<.6?Math.round(Math.sin(u*30)*(1-u/.6)):0;skPair(SKSPOT.x+w,SKSPOT.y,t)}
function skBook(t){if(SK.sc&&SK.sc.book){R(94,194,8,3,'#7a2a3a');R(95,194,6,1,'#f2efe8')}}
// dizzy stars + a little pop-up over a fallen person
function skDizzy(x,y,t,k){for(let i=0;i<3;i++){const a=t*5+i*2.094+k;const sx=x+Math.cos(a)*7,sy=y+Math.sin(a)*2.5;R(Math.round(sx),Math.round(sy)-1,1,3,'#ffd166');R(Math.round(sx)-1,Math.round(sy),3,1,'#ffd166')}}

function skVictimPick(ave){if(!ROOM)return null;const c=ROOM.list.filter(e=>e!==ave&&!e.out&&errandFree(e)&&!e.hph&&!e.pil);if(!c.length)return null;
  // prefer someone standing/on the floor in the middle of the room, nearest to the rug
  const open=c.filter(e=>e.y>165);if(open.length)c.splice(0,c.length,...open);
  c.sort((a,b)=>Math.hypot(a.x-200,a.y-185)-Math.hypot(b.x-200,b.y-185));return c[Math.floor(Math.random()*Math.min(2,c.length))]}
function skStart(){const a=ent('Ave');if(!a){skSay('who','Ролики чекають на Ave 🛼',SKSPOT.x-10,SKSPOT.y-24,2);return}
  if(SK.sc||!errandFree(a)||!a.st||!a.seated||a.hph||a.pil){skSay('busy','Ave зараз зайнята 🙂',SKSPOT.x-10,SKSPOT.y-24,1.6);return}
  const v=skVictimPick(a);if(!v){skSay('busy','Нема з ким кататись 🙂',SKSPOT.x-10,SKSPOT.y-24,1.6);return}
  SK.sc={ph:'up',t0:T,start:T,ave:a,v,on:false,book:false,dz:0};a.ovr=skAveStep;a.ovrDraw=skAveDraw;a.hmov=false;a.x=SKCHAIR.x;a.y=SKCHAIR.y;
  skSay('ave','Покатаюсь трішки! 🛼',a.x,a.y-46,1.8)}
function skEnd(){const s=SK.sc;if(!s)return;for(const e of [s.ave,s.v])if(e&&(e.ovr===skAveStep||e.ovr===skVicStep)){e.ovr=null;e.ovrDraw=null;e.hmov=false;e.stT=null;if(e.st){e.x=e.st.x;e.y=e.st.y}}SK.sc=null}
const skGo=(s,ph)=>{s.ph=ph;s.t0=T};
function skRoll(e,p,dt,sp){const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);if(d<1.5){e.x=p.x;e.y=p.y;e.hmov=false;return true}const k=Math.min(1,sp*dt/d);e.x+=dx*k;e.y+=dy*k;if(Math.abs(dx)>.3)e.dir=dx>0?1:-1;e.hmov=true;return false}
function skAveStep(e,dt){const s=SK.sc;if(!s||s.ave!==e||ROOM.h.id!=='dog'){e.ovr=null;e.ovrDraw=null;return}
  {const gap=T-(s.last||T);if(gap>.2){s.t0+=gap;s.start+=gap}s.last=T}   // a tree party paused us: don't let the timers run on
  const u=T-s.t0,v=s.v;if(v.party||v.pback){s.t0+=dt;s.start+=dt;e.hmov=false;return}
  if(T-s.start>30||v.out){skEnd();return}
  switch(s.ph){
  case'up':e.hmov=false;if(u>.5)s.book=true;if(u>.9)skGo(s,'walk');return;
  case'walk':if(hkWalk(e,{x:SKSPOT.x-8,y:SKSPOT.y},dt,72)){e.dir=1;skGo(s,'puton')}return;
  case'puton':e.hmov=false;if(u>.35&&!s.on){s.on=true;skSnd(900,.06,'square',.04);skSnd(1100,.06,'square',.04,.15)}if(u>1.1){skSay('ave','Вжух! 💨',e.x,e.y-40,1.2);skGo(s,'loop')}return;
  case'loop':{// a quick lap round the rug before the crash
    const p=SKLAP[s.wp||0];if(skRoll(e,p,dt,125)){s.wp=(s.wp||0)+1;if(s.wp>=SKLAP.length)skGo(s,'aim')}if(u>6)skGo(s,'aim');return}
  case'aim':{if(v.ovr||v.pil||v.hph){skGo(s,'back');return}const tx=v.x-(v.x>e.x?9:-9),ty=cl(v.y,172,196);if(u>.4&&!s.oops){s.oops=1;skSay('v','Ой-ой! 😳',v.x,v.y-44,1)}
    if(skRoll(e,{x:tx,y:ty},dt,130)||u>3){skCrash(s);}return}
  case'fall':e.hmov=false;if(u>2.6){skGo(s,'getup');s.dz=0;skSay('ave','Вибач! 🙈',e.x,e.y-40,1.4)}return;
  case'getup':e.hmov=false;e.dir=v.x>e.x?1:-1;if(u>.9)skGo(s,'hand');return;
  case'hand':e.hmov=false;e.dir=v.x>e.x?1:-1;if(u>.7&&!s.vup){s.vup=1;skSay('v','Дякую 😅',v.x,v.y-44,1.4)}if(u>1.6){skGo(s,'back');if(v.ovr===skVicStep){v.x=s.vx;v.y=s.vy;v.ovr=null;v.ovrDraw=null;v.hmov=false;v.stT=null}}return;
  case'back':if(skRoll(e,{x:SKSPOT.x-8,y:SKSPOT.y},dt,110)||u>4.5){e.x=SKSPOT.x-8;e.y=SKSPOT.y;e.dir=1;skGo(s,'off')}return;
  case'off':e.hmov=false;if(u>.6&&s.on){s.on=false;skSnd(700,.06,'square',.04)}if(u>1.2)skGo(s,'home');return;
  case'home':if(hkWalk(e,SKCHAIR,dt,72)||u>8){s.book=false;skEnd()}return}}
function skCrash(s){const e=s.ave,v=s.v;skGo(s,'fall');s.dz=T;e.hmov=false;s.vx=v.x;s.vy=v.y;
  {const side=e.x<v.x?-1:1,mx=(e.x+v.x)/2,cy=cl(v.y,172,196);e.x=mx+side*11;e.y=cy-3;v.x=mx-side*11;v.y=cy+3;e.dir=side;}
  noise(.12,.25,'lowpass',260,1);tone(140,.15,'sine',.12);skSnd(1500,.2,'triangle',.04,.25);skSnd(1800,.2,'triangle',.04,.4);
  burst((e.x+v.x)/2,v.y-14);v.ovr=skVicStep;v.ovrDraw=skVicDraw;v.hmov=false;v.skFall=T;v.dir=-e.dir;
  skSay('pop','💫 @_@ 💫',(e.x+v.x)/2,v.y-34,2.4)}
function skVicStep(e,dt){e.hmov=false;if(!SK.sc||SK.sc.v!==e){e.ovr=null;e.ovrDraw=null}}
function skLie(e,t,fallT,k){const u=T-fallT,x=Math.round(e.x),y=Math.round(e.y);person(e.a,x,y,0,(e.dir||1)<0,2,'lieB',t);if(SK.sc&&SK.sc.dz)skDizzy(x,y-14+Math.min(0,(u-.3)*0),t,k)}
function skVicDraw(e,t){const s=SK.sc;if(!s)return;const x=Math.round(e.x),y=Math.round(e.y);
  if(s.ph==='fall'||s.ph==='getup'||(s.ph==='hand'&&T-s.t0<.7)){skLie(e,t,e.skFall,2);return}
  person(e.a,x,y,0,(e.dir||1)<0,2,'idle',t)}
function skAveDraw(e,t){const s=SK.sc;if(!s)return;const x=Math.round(e.x),y=Math.round(e.y);
  if(s.ph==='fall'){skLie(e,t,s.dz,0);return}
  const rolling=s.on&&e.hmov,pose=s.ph==='puton'||s.ph==='off'?'duck':s.ph==='hand'?'give':rolling?'push':e.hmov?'walk':'idle',lift=s.on?2:0;
  person(e.a,x,y-lift,e.hmov&&!s.on?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,pose,t);if(s.on)skFeet(x,y,rolling);
  if(s.ph==='up'&&T-s.t0<.5){R(x+(e.dir<0?-8:4),y-18,5,4,'#7a2a3a')}}
function skClick(){tap2('skates',()=>{SK.wig=T;skSnd(1200,.05,'square',.035);skSnd(1500,.05,'square',.035,.08);skSay('sk','Білі ролики 🛼',SKSPOT.x-12,SKSPOT.y-22,1.4)},skStart)}
// hooks: the skates and the book on the armchair are furniture; the click goes in front of the desk things
DOGFURN.push({y:SKSPOT.y,draw:t=>skFloor(t)},{y:197,draw:t=>skBook(t)});
DOGCLICKS.unshift({box:[SKSPOT.x-8,SKSPOT.y-8,SKSPOT.x+8,SKSPOT.y+3],on:skClick});
{const e0=endRoom;endRoom=function(){SK.sc=null;return e0.apply(this,arguments)}}

/* the hatch to the basement under Ave's skates (22.12, owner): it IS one floor tile — the last tile of the bottom row by the right wall,
   built in the floor's own perspective (shell.js: rows y=128+88·(k/9)², columns lerp(72+240·i/14 → 384·i/14)) — made of wooden planks
   with a frame, and a metal ring handle near the front. Any click (1, 2, more): the ring flips up and drops, knocking on the lid a few times,
   each knock smaller and quieter; the hatch doesn't open — the lid only twitches and two eyes peek out of the back crack. */
const SKH=(()=>{const yb=128+88*(8/9)**2,u=(yb-128)/88,x13=u2=>lerp(72+240*13/14,384*13/14,u2),xr=u2=>312+72*u2;return{a:[x13(u),yb],b:[xr(u),yb],c:[384,216],d:[x13(1),216]}})();
const skHL=(p,q,f)=>[lerp(p[0],q[0],f),lerp(p[1],q[1],f)];
const skHQ=(fx,fy)=>{const top=skHL(SKH.a,SKH.b,fx),bot=skHL(SKH.d,SKH.c,fx);return skHL(top,bot,fy)};   // a point on the lid (fx across, fy front-back)
const SKRING={fx:.68,fy:.72},SKKNOCK=[0,.3,.5,.64,.74];
function skHatch(t){const u=SK.hatch!=null?T-SK.hatch:9,tw=u<.8?Math.round(Math.abs(Math.sin(u*30))*(1-u/.8)):0;
  // the lid: planks in the floor's perspective + a darker frame and two battens
  poly([SKH.a,SKH.b,SKH.c,SKH.d],'#7a4a26');
  for(let k=0;k<4;k++){const f0=k/4,f1=(k+1)/4;poly([skHQ(f0,0),skHQ(f1,0),skHQ(f1,1),skHQ(f0,1)],k%2?'#8a5630':'#946036')}
  for(let k=1;k<4;k++){const p=skHQ(k/4,0),q=skHQ(k/4,1);for(let j=0;j<=20;j++){const f=j/20;R(Math.round(lerp(p[0],q[0],f)),Math.round(lerp(p[1],q[1],f)),1,1,'#4e2e16')}}
  for(let g=0;g<14;g++){const fx=((g*37)%100)/100,fy=((g*53)%90)/100+.05,p=skHQ(fx,fy),q=skHQ(fx+.01,fy+.12);R(Math.round(p[0]),Math.round(p[1]),1,Math.max(1,Math.round(q[1]-p[1])),'#6a3e1e')}   // grain
  for(const fy of [.18,.86]){const p=skHQ(.02,fy),q=skHQ(.98,fy);for(let j=0;j<=24;j++){const f=j/24;R(Math.round(lerp(p[0],q[0],f)),Math.round(lerp(p[1],q[1],f)),1,1,'#5a341a')}}   // battens
  // frame (the gap round the lid)
  for(const [p,q] of [[SKH.a,SKH.b],[SKH.b,SKH.c],[SKH.c,SKH.d],[SKH.d,SKH.a]])for(let j=0;j<=30;j++){const f=j/30;R(Math.round(lerp(p[0],q[0],f)),Math.round(lerp(p[1],q[1],f)),1,1,'#2a180c')}
  // the back crack lifts a hair when it's knocked — and the eyes peek out
  if(tw||(u>.2&&u<2)){const p=skHQ(.3,0),q=skHQ(.75,0);R(Math.round(p[0]),Math.round(p[1])-1,Math.round(q[0]-p[0]),1+tw,'#000');
    if(u>.25&&u<1.9&&!(u>1.05&&u<1.17)){const e1=skHQ(.42,0),e2=skHQ(.6,0);S.globalAlpha=Math.min(1,(u-.25)/.2,(1.9-u)/.3);R(Math.round(e1[0]),Math.round(e1[1])-1,2,1,'#ffe066');R(Math.round(e2[0]),Math.round(e2[1])-1,2,1,'#ffe066');S.globalAlpha=1}}
  // the metal ring handle: a base plate and a ring lying flat; on a click it flips up and drops, bouncing smaller and smaller
  const c=skHQ(SKRING.fx,SKRING.fy),cx=Math.round(c[0]),cy=Math.round(c[1]);R(cx-2,cy-1,5,2,'#5a5e68');R(cx-1,cy-1,3,1,'#8a8e98');
  let lift=0;if(u<1){for(let i=0;i<SKKNOCK.length-1;i++){const a=SKKNOCK[i],b=SKKNOCK[i+1];if(u>=a&&u<b){const amp=[1,.55,.3,.15][i]||.1;lift=Math.sin((u-a)/(b-a)*Math.PI)*amp}}}
  const h=Math.round(lift*6);if(h<=0){R(cx-3,cy+1,7,1,'#9aa0aa');R(cx-3,cy+2,7,1,'#6a6e78');R(cx-3,cy+1,1,2,'#9aa0aa');R(cx+3,cy+1,1,2,'#9aa0aa')}
  else{const top=cy-h;R(cx-3,top,1,cy-top+1,'#9aa0aa');R(cx+3,top,1,cy-top+1,'#9aa0aa');R(cx-2,top-1,5,1,'#c8ccd4');R(cx-2,top,5,1,'#6a6e78')}}
function skHatchClick(){SK.hatch=T;SKKNOCK.slice(1).forEach((w,i)=>{const v=[.11,.07,.045,.03][i];noise(.05,v,'bandpass',1700+i*120,4,w);tone(420-i*15,.05,'square',v*.25,w)});
  setTimeout(()=>{if(ROOM&&ROOM.h.id==='dog')skSay('hatch','👀',364,186,1.4)},300)}
DOGFURN.push({y:-40,draw:t=>skHatch(t)});   // with the floor: all furniture (the PC tower, the skates) stands on top of it
{const i=Math.max(DOGCLICKS.findIndex(c=>c.on===skClick),DOGCLICKS.findIndex(c=>c.on===(typeof pcClick!=='undefined'?pcClick:0))),inQ=(x,y)=>{const fy=(y-SKH.a[1])/(216-SKH.a[1]);if(fy<0||fy>1)return false;const l=lerp(SKH.a[0],SKH.d[0],fy),r=lerp(SKH.b[0],SKH.c[0],fy);return x>=l&&x<=r};
  DOGCLICKS.splice(i<0?0:i+1,0,{hit:inQ,on:skHatchClick})}
