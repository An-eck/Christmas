/* AI Automation: Бодя, the spider in the top-right corner (Bohdan's pet), with his own song (22.12, owner's request).
   1 click: the same drop as before (falls on his silk thread, bobs, climbs back) AND «Бодя» starts
   (the owner's own track, audio/bodya.mp3, cut to 49 s). Once he is back in the web he dances on it to the beat
   (sways, bounces, wiggles his legs) until the song ends; little notes float up. Another click while it plays:
   he drops again, the song goes on. Double click: the song fades out and he calms down.
   Leaving the house stops it too. Prefix bd/BD (classic scripts share one global scope). */
'use strict';
const BD={on:false,t0:-9,el:null,tap:0},BDBPM=97.75,BDX0=AI_SPI[0];
const bdOwn=()=>ROOM&&ROOM.h.id==='ai';
function bdMusic(on){const el=BD.el;if(!on){if(el){BD.el=null;const v0=el.volume,t0=performance.now(),k=setInterval(()=>{const u=(performance.now()-t0)/900;if(u>=1){clearInterval(k);el.pause();el.removeAttribute('src');el.load()}else el.volume=v0*(1-u)},40)}return}
  if(el)return;if(!SND.on&&typeof setSound==='function')setSound(true);const a=new Audio('audio/bodya.mp3');a.volume=0;BD.el=a;a.addEventListener('ended',()=>{if(BD.el===a)bdStop(true)});
  a.play().then(()=>{const t0=performance.now(),k=setInterval(()=>{const u=(performance.now()-t0)/600;if(BD.el!==a||u>=1){clearInterval(k);if(BD.el===a)a.volume=.75}else a.volume=.75*u},40)}).catch(()=>{})}
function bdStart(){BD.on=true;BD.t0=T;if(typeof vnStop==='function')vnStop();bdMusic(true);speak('ai-bd','🕷️🎵 Бодя',AI_WEB[0]-14,AI_WEB[1]+44,2.4)}
function bdStop(ended){if(!BD.on)return;BD.on=false;bdMusic(false);if(!ended){tone(392,.12,'triangle',.04);tone(523,.1,'triangle',.03,.12)}}
const bdBeat=()=>{const el=BD.el;const tt=el&&!el.paused?el.currentTime:T-BD.t0;return tt*BDBPM/60};
// dancing in the web: only while the song plays and he isn't on his thread
const bdDancing=()=>BD.on&&bdOwn()&&aiAgo('spider',2.6)<0;
function bdNotes(t){if(!BD.on||!bdOwn())return;const x=AI_SPI[0],y=AI_SPI[1]+12;for(let k=0;k<3;k++){const ph=(t*.55+k/3)%1;S.globalAlpha=(1-ph)*.9;const nx=x-10-ph*10+Math.sin(ph*6+k)*3,ny=y-6-ph*22,c=['#7bdff2','#ffd166','#ff8fd1'][k];R(Math.round(nx),Math.round(ny),2,2,c);R(Math.round(nx)+2,Math.round(ny)-5,1,6,c);R(Math.round(nx)+2,Math.round(ny)-5,2,1,c)}S.globalAlpha=1}
// hooks: while dancing, a small beat bounce (a non-zero drop also makes his legs wiggle) and a sway left/right
{const d0=aiSpiderDrop;aiSpiderDrop=function(){if(bdDancing()){const b=bdBeat();return .6+Math.abs(Math.sin(b*Math.PI))*1.6}return d0()}}
{const s0=aiSpider;aiSpider=function(t){const dance=bdDancing(),sw=dance?Math.round(Math.sin(bdBeat()*Math.PI/2)*2):0;AI_SPI[0]=BDX0+sw+(BD.ddx||0);try{s0(t)}finally{AI_SPI[0]=BDX0}bdNotes(t)}}
// 1 click: drop (as before) + the song; 2 clicks: the song stops
function bdClick(){if(BD.tap){clearTimeout(BD.tap);BD.tap=0;bdStop(false);return}
  BD.tap=setTimeout(()=>{BD.tap=0;if(!bdOwn()||mode!=='inside')return;aiSpiderClick();if(!BD.on)bdStart()},280)}
{const L=(typeof AICLICKS!=='undefined'&&AICLICKS)||ROOMDEF.ai.clicks;for(const c of L||[])if(c.box&&c.box.join()==='294,22,328,46')c.on=()=>bdClick()}
{const e0=endRoom;endRoom=function(){if(BD.on){BD.on=false;bdMusic(false)}return e0.apply(this,arguments)}}
function bdWrapAudio(){const at=audioTick;audioTick=function(){if(BD.on&&bdOwn()&&mode==='inside'&&typeof hmOn==='function'&&hmOn('ai')&&typeof vnStop==='function')vnStop();return at.apply(this,arguments)}}
if(typeof audioTick==='function')bdWrapAudio();else window.addEventListener('load',bdWrapAudio);

/* ---------- Bohdan hears the song and goes after his spider with a mop (22.12, owner's request) ----------
   0 s  (the click): he stands up and looks round the corners and up — where is that music coming from?
   ~5.5 s: he spots the spider, walks (round the furniture) to the mop leaning in the corner right of the tree, takes it,
   goes to the corner under the web and swipes at Бодя; ~8 s: tosses the mop up almost to the spider — Бодя dodges aside;
   the mop falls back, Bohdan is let down («Ех… 😔»), leans the mop back in its corner and goes back to his seat.
   The spider dances on. Only if Bohdan is in the house and free. */
const BDMOP={x:228,y:134},BDUNDER={x:316,y:150};
const BM={sc:null};
const bmSay=(k,txt,x,y,d=1.8)=>speak('bm-'+k,txt,x,y,d);
function bmMopAt(x,y,ang,len=24){const dx=Math.sin(ang),dy=-Math.cos(ang);for(let i=0;i<len;i++)R(Math.round(x+dx*i),Math.round(y+dy*i),1,1,i%6===0?'#8a6a3a':'#b08850');
  const hx=Math.round(x-dx),hy=Math.round(y-dy);R(hx-2,hy,5,2,'#5a6a7a');for(let k=-2;k<=2;k++)R(hx+k,hy+2,1,2+(k&1),'#d8dde4')}
function bmMopFloor(t){if(!bdOwn())return;const s=BM.sc;if(s&&s.mop!=='corner')return;bmMopAt(BDMOP.x,BDMOP.y,.12,24)}
function bmStart(){const e=ROOM&&ROOM.list.find(q=>q.a.name==='Bohdan'&&!q.out);if(!e||BM.sc||!errandFree(e)||e.pil)return;
  BM.sc={e,ph:'look',pt:T,t0:T,mop:'corner',toss:null,face:1};e.ovr=bmStep;e.ovrDraw=bmDraw;e.hmov=false;e.pil='mop';
  bmSay('b','Що це за музика? 🤔',e.x,e.y-46,2)}
function bmEnd(){const s=BM.sc;if(!s)return;const e=s.e;if(e.ovr===bmStep){e.ovr=null;e.ovrDraw=null;e.hmov=false;e.stT=null}if(e.pil==='mop')e.pil=null;BM.sc=null}
const bmGo=(s,ph)=>{s.ph=ph;s.pt=T};
function bmStep(e,dt){const s=BM.sc;if(!s||s.e!==e||!bdOwn()){e.ovr=null;e.ovrDraw=null;if(e.pil==='mop')e.pil=null;return}const u=T-s.pt,k=T-s.t0;
  if(k>30){bmEnd();return}
  switch(s.ph){
  case'look':e.hmov=false;s.face=Math.floor(k/1.1)%2?-1:1;e.dir=s.face;if(k>2.6&&!s.q){s.q=1;bmSay('b','Звідки звук? 👀',e.x,e.y-46,1.6)}
    if(k>5.2){bmSay('b','Ага, ось ти де! 🕷️',e.x,e.y-46,1.6);bmGo(s,'tomop')}return;
  case'tomop':if(hsWalk(e,BDMOP.x+6,BDMOP.y+4,dt,88)||u>3){e.dir=-1;bmGo(s,'take')}return;
  case'take':e.hmov=false;if(u>.25){s.mop='held';noise(.08,.05,'lowpass',500,1);bmGo(s,'tospider')}return;
  case'tospider':if(hsWalk(e,BDUNDER.x,BDUNDER.y,dt,92)||u>4){e.dir=-1;bmGo(s,'swipe');bmSay('b','Ану злазь! 🧹',e.x,e.y-48,1.4)}return;
  case'swipe':e.hmov=false;if(!s.tossAt)s.tossAt=Math.max(T+.8,s.t0+7.9);if(T>=s.tossAt){s.mop='air';s.toss={t0:T,x:e.x-4,y:e.y-26};noise(.2,.05,'highpass',2500,1);bmGo(s,'toss')}return;
  case'toss':e.hmov=false;if(u>.55&&!s.dodge){s.dodge=T;tone(1568,.06,'sine',.04);bmSay('sp','Не влучив! 💃',AI_SPI[0]-22,AI_SPI[1]+4,1.6)}
    if(u>1.25){s.mop='floor';noise(.12,.09,'lowpass',260,1);bmGo(s,'sad');bmSay('b','Ех… 😔',e.x,e.y-46,1.8)}return;
  case'sad':e.hmov=false;if(u>1.4){s.mop='held';bmGo(s,'back')}return;
  case'back':if(hsWalk(e,BDMOP.x+6,BDMOP.y+4,dt,70)||u>4){s.mop='corner';bmGo(s,'home')}return;
  case'home':if(u>.3){bmEnd()}return}}
function bmDraw(e,t){const s=BM.sc;if(!s)return;const x=Math.round(e.x),y=Math.round(e.y),walk=e.hmov,flip=(e.dir||1)<0;
  const pose=walk?'walk':s.ph==='look'?(Math.floor((T-s.t0)/.55)%2?'lookup':'idle'):s.ph==='swipe'||s.ph==='toss'?'lookup':s.ph==='sad'?'idle':'give';
  person(e.a,x,y,walk?Math.floor(t*10+e.a.ph)%2:0,flip,2,pose,t);
  if(s.mop==='held'){const sw=s.ph==='swipe'?Math.sin(T*14)*.5:0;bmMopAt(x+(flip?-5:5),y-8,(flip?-.35:.35)+sw,26)}
  if(s.mop==='air'&&s.toss){const u=(T-s.toss.t0)/1.25,h=Math.sin(Math.min(1,u)*Math.PI),yy=s.toss.y-h*(s.toss.y-AI_SPI[1]-12),ang=u*7;bmMopAt(s.toss.x,Math.round(yy),ang,24)}
  if(s.mop==='floor')bmMopAt(x-10,y-1,1.5,24)}
// the spider dodges the mop: a quick hop to the side and back
{const s1=aiSpider;aiSpider=function(t){const s=BM.sc,u=s&&s.dodge?T-s.dodge:9;BD.ddx=u<1.1?-Math.round((u<.25?u/.25:u>.8?(1.1-u)/.3:1)*9):0;s1(t)}}
AIFURN.push({y:BDMOP.y,draw:t=>bmMopFloor(t)});
{const st0=bdStart;bdStart=function(){st0();bmStart()}}
{const e1=endRoom;endRoom=function(){bmEnd();return e1.apply(this,arguments)}}
