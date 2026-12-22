/* Dog Experts: white roller skates in the bottom-right corner by the desk (22.12).
   1× the skates wiggle. 2× Ave puts her book down on the armchair, walks to the skates, slips them on quickly, rolls round the rug,
   crashes into somebody else in the house — both fall, stars spin round their heads (dizzy pop-up) — Ave gets up first,
   gives the other one a hand, they stand up, she rolls back to the corner, takes the skates off and goes back to her book.
   The whole scene takes ~20 s and is cut at 30 s at the latest. Uses e.ovr / e.ovrDraw (gathering.js) for both people.
   Prefix sk/SK (classic scripts share one global scope). */
'use strict';
const SKLAP=[[292,196],[262,178],[214,172],[164,176],[130,188],[168,201],[236,203]].map(([x,y])=>({x,y}));
const SKSPOT={x:358,y:208},SKCHAIR={x:100,y:207},SK={sc:null};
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

/* the hatch to the basement under Ave's skates (22.12, owner): a metal plate instead of one floor tile in the bottom-right corner,
   the skates stand on it. Any click (1 or 2 or more): the metal ring handle rattles, the hatch doesn't open — it lifts a hair
   and two glowing eyes peek out of the crack, blink and hide again. */
const SKH={a:[343,199],b:[371,199],c:[376,214],d:[340,214]};
function skHatch(t){const u=SK.hatch!=null?T-SK.hatch:9,lift=u<.5?Math.round(Math.abs(Math.sin(u*40))*1):0;
  poly([SKH.a,SKH.b,SKH.c,SKH.d],'#1a1c22');
  const P=[[SKH.a[0],SKH.a[1]-lift],[SKH.b[0],SKH.b[1]-lift],SKH.c,SKH.d];poly(P,'#3a3e48');poly([[344,200-lift],[370,200-lift],[374,213],[342,213]],'#454a56');
  for(let y=202;y<213;y+=3)R(346,y-(y<206?lift:0),26,1,'#3a3e48');                         // tread lines
  for(const [x,y] of [[345,201],[369,201],[342,212],[373,212]])R(x,y-(y<206?lift:0),1,1,'#8a8e98');   // rivets
  R(341,205,2,3,'#2a2c32');R(341,209,2,3,'#2a2c32');                                                // hinges
  // the ring handle (rattles on a click)
  const j=u<.6?Math.round(Math.sin(u*45)*1.5):0;R(349+j,206,1,3,'#9aa0aa');R(351+j,206,1,3,'#9aa0aa');R(349+j,205,3,1,'#c8ccd4');R(349+j,209,3,1,'#6a6e78');
  // eyes in the crack under the lid
  if(u>.15&&u<2.2){const k=u<.35?(u-.15)/.2:u>1.9?(2.2-u)/.3:1,blink=u>1.1&&u<1.22;R(352,199,14,1,'#000');if(!blink){S.globalAlpha=k;R(355,199,2,1,'#ffe066');R(361,199,2,1,'#ffe066');S.globalAlpha=k*.35;R(354,198,4,1,'#fff3a0');R(360,198,4,1,'#fff3a0');S.globalAlpha=1}}}
function skHatchClick(){SK.hatch=T;for(let i=0;i<4;i++)noise(.04,.07,'bandpass',2200+i*150,3,i*.07);tone(180,.12,'square',.03,.05);
  setTimeout(()=>{if(ROOM&&ROOM.h.id==='dog')skSay('hatch','👀',358,186,1.4)},250)}
DOGFURN.push({y:198.5,draw:t=>skHatch(t)});
{const i=DOGCLICKS.findIndex(c=>c.on===skClick);DOGCLICKS.splice(i<0?0:i+1,0,{hit:(x,y)=>y>=198&&y<=215&&x>=lerp(343,340,(y-199)/15)&&x<=lerp(371,376,(y-199)/15),on:skHatchClick})}
