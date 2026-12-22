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
   ~5.5 s: he spots the spider, walks (round the furniture) to the mop leaning in the corner left of the fireplace, takes it,
   goes to the corner under the web and swipes at Бодя; ~8 s: tosses the mop up almost to the spider — Бодя dodges aside;
   the mop falls back, Bohdan is let down («Ех… 😔»), leans the mop back in its corner and goes back to his seat.
   The spider dances on. Only if Bohdan is in the house and free. */
const BDMOP={x:236,y:131},BDUNDER={x:316,y:150};   // the mop leans in the corner left of the fireplace (22.12)
const BM={sc:null};
const bmSay=(k,txt,x,y,d=1.8)=>speak('bm-'+k,txt,x,y,d);
function bmMopAt(x,y,ang,len=24){const dx=Math.sin(ang),dy=-Math.cos(ang);for(let i=0;i<len;i++){const px=Math.round(x+dx*i),py=Math.round(y+dy*i);R(px,py,2,1,i%6===0?'#7a5a2a':'#c89a58')}   // a 2 px wooden pole
  const hx=Math.round(x-dx),hy=Math.round(y-dy);R(hx-3,hy,7,2,'#4a5a6a');for(let k=-3;k<=3;k++)R(hx+k,hy+2,1,3+(k&1),k%2?'#e8ecf0':'#c8cdd4')}   // the mop head: a grey clamp and white strands
function bmMopFloor(t){if(!bdOwn())return;const s=BM.sc;if(s&&s.mop!=='corner')return;bmMopAt(BDMOP.x,BDMOP.y,.1,24)}
function bmStart(){const e=ROOM&&ROOM.list.find(q=>q.a.name==='Bohdan'&&!q.out);if(!e||BM.sc||!errandFree(e)||e.pil||ais().lair||ais().rise!=null)return;
  BM.sc={e,ph:'look',pt:T,t0:T,mop:'corner',toss:null,face:1};e.ovr=bmStep;e.ovrDraw=bmDraw;e.hmov=false;e.pil='mop';
  bmSay('b','Що це за музика? 🤔',e.x,e.y-46,2)}
function bmEnd(){const s=BM.sc;if(!s)return;const e=s.e;if(e.ovr===bmStep||e.ovr===bm2Step){e.ovr=null;e.ovrDraw=null;e.hmov=false;e.stT=null}if(e.pil==='mop')e.pil=null;BM.sc=null}
const bmGo=(s,ph)=>{s.ph=ph;s.pt=T};
function bmStep(e,dt){const s=BM.sc;if(!s||s.e!==e||!bdOwn()){e.ovr=null;e.ovrDraw=null;if(e.pil==='mop')e.pil=null;return}if(ais().lair||ais().rise!=null){bmEnd();return}const u=T-s.pt,k=T-s.t0;
  if(k>(s.ph==='aside'?60:30)){bmEnd();return}
  switch(s.ph){
  case'look':e.hmov=false;s.face=Math.floor(k/1.1)%2?-1:1;e.dir=s.face;if(k>2.6&&!s.q){s.q=1;bmSay('b','Звідки звук? 👀',e.x,e.y-46,1.6)}
    if(k>5.2){bmSay('b','Ага, ось ти де! 🕷️',e.x,e.y-46,1.6);bmGo(s,'tomop')}return;
  case'tomop':if(hsWalk(e,BDMOP.x+6,BDMOP.y+4,dt,88)||u>3){e.dir=-1;bmGo(s,'take')}return;
  case'take':e.hmov=false;if(u>.25){s.mop='held';noise(.08,.05,'lowpass',500,1);bmGo(s,'tospider')}return;
  case'tospider':if(hsWalk(e,BDUNDER.x,BDUNDER.y,dt,92)||u>4){e.dir=-1;bmGo(s,'swipe');bmSay('b','Ану злазь! 🧹',e.x,e.y-48,1.4)}return;
  case'swipe':e.hmov=false;if(!s.tossAt)s.tossAt=Math.max(T+.8,s.t0+7.9);if(T>=s.tossAt){s.mop='air';s.toss={t0:T,x:e.x-4,y:e.y-26};noise(.2,.05,'highpass',2500,1);bmGo(s,'toss')}return;
  case'toss':e.hmov=false;if(u>.55&&!s.dodge){s.dodge=T;tone(1568,.06,'sine',.04);bmSay('sp','Не влучив! 💃',AI_SPI[0]-22,AI_SPI[1]+4,1.6)}
    if(u>1.25){s.mop='floor';noise(.12,.09,'lowpass',260,1);bmGo(s,'sad');bmSay('b','Ех… 😔',e.x,e.y-46,1.8)}return;
  case'sad':e.hmov=false;if(u>1.4){s.mop='held';if(bbStart(e)){bmGo(s,'aside')}else bmGo(s,'back')}return;
  case'aside':e.dir=1;if(s.walk2){if(hsWalk(e,BBSIDE.x,BBSIDE.y,dt,60)||T-s.walk2>3)s.walk2=0}else e.hmov=false;return;   // Borys has the mop now: Bohdan stands aside and cheers him on (BB drives the timing)
  case'back':if(hsWalk(e,BDMOP.x+6,BDMOP.y+4,dt,70)||u>4){s.mop='corner';bmGo(s,'home')}return;
  case'home':if(u>.3){bmEnd()}return}}
function bmDraw(e,t){const s=BM.sc;if(!s)return;const x=Math.round(e.x),y=Math.round(e.y),walk=e.hmov,flip=(e.dir||1)<0;
  const pose=walk?'walk':s.ph==='look'?(Math.floor((T-s.t0)/.55)%2?'lookup':'idle'):s.ph==='swipe'||s.ph==='toss'?'lookup':s.ph==='sad'?'idle':s.ph==='aside'?(T-(BB.cheerT||-9)<1.2?'thumb':'idle'):'give';
  person(e.a,x,y,walk?Math.floor(t*10+e.a.ph)%2:0,flip,2,pose,t);
  if(s.mop==='held'){const sw=s.ph==='swipe'?Math.sin(T*14)*.5:0;bmMopAt(x+(flip?-5:5),y-8,(flip?-.35:.35)+sw,26)}
  if(s.mop==='air'&&s.toss){const u=(T-s.toss.t0)/1.25,h=Math.sin(Math.min(1,u)*Math.PI),yy=s.toss.y-h*(s.toss.y-AI_SPI[1]-12),ang=u*7;bmMopAt(s.toss.x,Math.round(yy),ang,24)}
  if(s.mop==='floor')bmMopAt(x-10,y-1,1.5,24)}
// the spider dodges the mop: a quick hop to the side and back
{const s1=aiSpider;aiSpider=function(t){const s=BM.sc,u=s&&s.dodge?T-s.dodge:9;BD.ddx=u<1.1?-Math.round((u<.25?u/.25:u>.8?(1.1-u)/.3:1)*9):0;s1(t)}}
AIFURN.push({y:BDMOP.y,draw:t=>bmMopFloor(t)});
AIFURN.push({y:165,draw:()=>{if(BM.sc&&bdOwn()&&!aiLairOn())aiChair(232,166)}});   // his poker chair stays while he is up with the mop (the station draws it only when he sits)
{const st0=bdStart;bdStart=function(){st0();bmStart()}}
{const e1=endRoom;endRoom=function(){bmEnd();return e1.apply(this,arguments)}}

/* ---------- the finale of «Бодя» (22.12, owner's plan in Happy NY/Будиночки/AI Automation.md) ----------
   Song time (st, from the audio; it runs on by the clock after the track ends):
   0–13 s   as before: the drop, the song, Bohdan's first try with the mop at ~8 s (a miss).
   13–15 s  Бодя twitches on his thread, climbs up and crosses into the corner of the web.
   15–50 s  he dances in the corner to the beat: squat → up swaying right → squat → up swaying left, now and then a twerk;
            the web springs with him.
   40 s     Bohdan: «А ну йди сюди! 🧹», takes the mop from its corner left of the fireplace, walks (round the furniture)
            under the web and swings it (42–49 s) while Бодя dodges and dances on.
   49.05 s  Bohdan's mop hits him, «шмяк» — Бодя falls and lies on the floor at exactly 49.5 s (the song's last moment); «Отак тобі! 😤»; Bohdan puts the
            mop back in its corner and goes back to his seat.
   50–52 s  Бодя lies legs up, little stars spin over him; 52–53 s he flips over and shakes himself: «Ой… 😵‍💫»;
   53–57 s  crawls to the wall and straight up it to the web; 57–59 s climbs in, shakes his paws, drops on his thread
            to his usual place.
   If Bohdan is not in the house or busy, Бодя dances to the end alone, doesn't fall, and goes back to his place.
   Double click mid-song: the music fades, Бодя goes back to his place, Bohdan leans the mop back and sits down.
   registry.js loads after this file, so ROOMDEF.ai.fg picks up the wrapped aiFG. */
const BDC={x:313,y:31},BDFLOOR={x:331,y:158},BDSEAM={x:331,y:151},BDHUNT=40;   // he lands right of Bohdan, by the server cabinet (nobody stands in front there)
const bdRest=()=>({x:BDX0,y:AI_SPI[1]});
// song time: the audio clock while it plays, then carried on by the frame clock
function bdST(){const el=BD.el;if(el&&!el.paused&&el.currentTime>0){BD.lst=el.currentTime;BD.lT=T;if(el.duration>0)BD.dur=el.duration;return BD.lst}
  if(BD.lT!=null)return BD.lst+(T-BD.lT);return T-BD.t0}
const BDLAND=49.5,BDFALL=.45,bdHitAt=()=>BDLAND-BDFALL;   // owner (22.12): Бодя lies on the floor at exactly 49.5 s (the song's hard cut) → the mop hits him at 49.05
const bdLerp=(a,b,u)=>a+(b-a)*u;
// what Бодя is doing now: null → the old in-web code draws him
function bdPhase(){const sc=BD.sc;if(!sc||!bdOwn())return null;
  if(sc.ret){const u=(T-sc.ret.t0)/.8;return u<1?{m:'ret',u}:(BD.sc=null,null)}
  if(sc.hitT!=null){const v=T-sc.hitT;
    if(v<BDFALL)return{m:'fall',u:v/BDFALL};if(v<2.5)return{m:'floor',u:(v-BDFALL)/(2.5-BDFALL)};if(v<3.5)return{m:'flip',u:v-2.5};
    if(v<7.5)return{m:'crawl',u:(v-3.5)/4};if(v<8.6)return{m:'inweb',u:(v-7.5)/1.1};if(v<9.5)return{m:'down',u:(v-8.6)/.9};BD.sc=null;return null}
  const st=bdST();if(st<13)return null;
  if(st<15)return{m:'climb',u:(st-13)/2};
  if(st<bdHitAt()+.05||BM.sc&&BM.sc.hunt&&BM.sc.mop==='air2')return{m:'corner'};
  const u=(st-bdHitAt()-.05)/1.2;if(u<1)return{m:'home',u};BD.sc=null;return null}
function bdHide(){return !!bdPhase()}
// where he is and how he moves this frame
function bdPose(p){const R0=bdRest();
  const dance=()=>{const b=bdBeat(),c=Math.floor(b)%4,f=b%1,s=Math.sin(f*Math.PI),tw=Math.floor(b/16)%2===1&&Math.floor(b)%16>=12;
    let x=BDC.x,y=BDC.y,sq=0;if(c===0||c===2){sq=s;y+=1.5*s}else{x+=(c===1?2.5:-2.5)*s;y-=.8*s}
    const h=(BM.sc&&BM.sc.hunt&&(BM.sc.ph==='swing'||BM.sc.ph==='throw')?Math.sin(T*5.2)*5:0)+bbDodge();
    return{x:x+h,y:tw?y+1.2:y,sq:tw?.8:sq,tw:tw?Math.sin(T*38)*1.4:0,wig:.6,web:(c===0||c===2)?.9*s:0}};
  switch(p.m){
  case'climb':{if(p.u<.4)return{x:R0.x+Math.sin(T*40)*.8,y:R0.y+Math.sin(T*31)*1,thread:1,wig:1};const u=ez((p.u-.4)/.6);return{x:bdLerp(R0.x,BDC.x,u),y:bdLerp(R0.y,BDC.y,u),thread:1-u,wig:.9}}
  case'corner':return dance();
  case'home':case'ret':{const from=p.m==='ret'?BD.sc.ret.from:{x:BDC.x,y:BDC.y},u=ez(p.u);return{x:bdLerp(from.x,R0.x,u),y:bdLerp(from.y,R0.y,u),thread:u,wig:.8}}
  case'fall':{const u=p.u*p.u;return{x:bdLerp(BDC.x,BDFLOOR.x,p.u),y:bdLerp(BDC.y,BDFLOOR.y,u),spin:p.u*7,wig:1.2}}
  case'floor':return{x:BDFLOOR.x,y:BDFLOOR.y,up:1,wig:.9}
  case'flip':{const u=p.u;return{x:BDFLOOR.x+(u>.35?Math.sin(T*45)*1.2:0),y:BDFLOOR.y-(u<.35?Math.sin(u/.35*Math.PI)*4:0),up:u<.2?1:0,wig:u>.35?1.2:.3}}
  case'crawl':{const u=p.u,a=.18;if(u<a){const v=u/a;return{x:bdLerp(BDFLOOR.x,BDSEAM.x,v),y:bdLerp(BDFLOOR.y,BDSEAM.y,v),wig:1.1,walk:1}}
    const v=(u-a)/(1-a);return{x:BDSEAM.x,y:bdLerp(BDSEAM.y,BDC.y+3,v),wig:1.1,walk:1}}
  case'inweb':{const u=p.u;if(u<.5){const v=ez(u/.5);return{x:bdLerp(BDSEAM.x,BDC.x,v),y:bdLerp(BDC.y+3,BDC.y,v),wig:1,walk:1}}return{x:BDC.x+Math.sin(T*30)*.6,y:BDC.y,wig:1.4}}   // in the web: shakes his paws
  case'down':{const u=ez(p.u);return{x:bdLerp(BDC.x,R0.x,u),y:bdLerp(BDC.y,R0.y,u),thread:u,wig:.6}}}
  return{x:R0.x,y:R0.y}}
// the spider drawn on his own (same look as aiSpider: pure black, light rim on the body, two eyes); up: lying on his back
function bdBody(o,t){const k=AI_SPS,x=o.x,y=o.y,sq=o.sq||0,up=o.up?-1:1,lw=(o.wig||0)*Math.sin(T*(o.walk?22:14)),ink='#000';
  if(o.thread>0){const c=AI_WEB[1]+1,y2=y-2*k;if(y2>c+1)aiThread(x,c,x,y2,`rgba(242,238,226,${.8*Math.min(1,o.thread)})`)}
  const sp=o.spin||0,cs=Math.cos(sp),sn=Math.sin(sp),P=(dx,dy)=>[x+dx*cs-dy*sn,y+dx*sn+dy*cs];
  const leg=(a,b,c)=>{const [x0,y0]=P(...a),[x1,y1]=P(...b),[x2,y2]=P(...c);aiThread(x0,y0,x1,y1,ink);aiThread(x1,y1,x2,y2,ink);aiThread(x1+.5,y1,x2+.5,y2,ink)};
  for(const sd of [-1,1])for(let j=0;j<4;j++){const mid=j===1||j===2,ky=(-1.2+j*.8)*k,kx=sd*(1.7+(mid?.5:0)+sq*.4)*k,fx=sd*(2.9+(mid?.6:0)+sq*.7)*k,
      w=lw*((j+(sd>0?1:0))%2?1:-1),fy=up>0?ky+(j<2?-1.1:1.3)*k-sq*.6*k+w:-(2.2+j*.3)*k+w*1.5;
    leg([sd*.6*k,(-.3+j*.3)*k],[kx,up>0?ky-.6*k:-(1+j*.2)*k],[fx,fy])}
  const ab=P((o.tw||0),.9*k),hd=P(0,-1.1*k);
  for(const [ox,oy] of [[-.5,0],[.5,0],[0,-.5],[0,.5]]){aiFd(ab[0]+ox,ab[1]+oy,1.7*k+.5,'rgba(255,236,200,.28)');aiFd(hd[0]+ox,hd[1]+oy,1.05*k+.5,'rgba(255,236,200,.28)')}
  aiFd(ab[0],ab[1],1.7*k,ink);aiFd(hd[0],hd[1],1.05*k,ink);
  if(o.up)Rh(ab[0]-1,ab[1]-.5,2,1.5,'#3a3236');else Rh(ab[0]+.6*k,ab[1]-.7*k,1.5,.5,'rgba(255,255,255,.45)');   // belly / a glint on the back
  const [ex,ey]=P(0,-1.6*k);Rh(ex-1.5,ey,1,1,'#fff6dc');Rh(ex+.5,ey,1,1,'#fff6dc');
  if(o.dizzy){Rh(ex-1.5,ey,1,.5,'#000');Rh(ex+.5,ey+.5,1,.5,'#000')}else{Rh(ex-1,ey+.5,.5,.5,'#000');Rh(ex+1,ey+.5,.5,.5,'#000')}}
function bdStars(x,y){for(let i=0;i<3;i++){const a=T*5+i*2.09,sx=x+Math.cos(a)*7,sy=y-9+Math.sin(a)*2.2;R(Math.round(sx),Math.round(sy)-1,1,3,'#ffd166');R(Math.round(sx)-1,Math.round(sy),3,1,'#ffd166')}}
// on the web (climb, corner dance, going home, back in the web): drawn with the room, the web springs to the beat
{const s2=aiSpider;aiSpider=function(t){const p=bdPhase();if(!p||!['climb','corner','home','ret','inweb','down'].includes(p.m))return s2(t);
  const o=bdPose(p),wy=AI_WEB[1];AI_WEB[1]=wy+(o.web||0);try{s2(t)}finally{AI_WEB[1]=wy}bdBody(o,t)}}
// off the web (falling, on the floor, crawling): drawn among the furniture so Bohdan can stand in front of him
AIFURN.push({get y(){const p=bdPhase();return p&&(p.m==='floor'||p.m==='flip'||p.m==='crawl'&&p.u<.18)?BDFLOOR.y:100},
  draw:t=>{const p=bdPhase();if(!p||!['fall','floor','flip','crawl'].includes(p.m))return;const o=bdPose(p);
    if(p.m==='floor'){o.dizzy=1;bdBody(o,t);bdStars(o.x,o.y);return}if(p.m==='flip'&&p.u<.2)o.dizzy=1;bdBody(o,t)}});
// moments of the finale: sounds and lines
function bdTick(){const p=bdPhase(),sc=BD.sc;if(!sc)return;const say=(k,txt,x,y,d)=>speak('bd-'+k,txt,x,y,d);
  if(p&&p.m==='flip'&&!sc.oy){sc.oy=1;say('sp','Ой… 😵‍💫',BDFLOOR.x-12,BDFLOOR.y-30,1.8);noise(.18,.04,'highpass',3000,1)}
  if(p&&p.m==='crawl'&&!sc.cr){sc.cr=1;for(let i=0;i<8;i++)tone(2400+(i%2)*300,.02,'square',.012,i*.45)}
  if(p&&p.m==='inweb'&&p.u>.5&&!sc.sh){sc.sh=1;noise(.15,.03,'highpass',3500,1)}
  if(p&&p.m==='down'&&!sc.dn){sc.dn=1;[1000,1200].forEach((f,i)=>tone(f,.05,'sine',.025,i*.06))}
}
{const f0=aiFG;aiFG=function(){bdTick();return f0.apply(this,arguments)}}

/* Bohdan's second go (40 s → the hit on the last chord) */
function bm2Start(){const e=ROOM&&ROOM.list.find(q=>q.a.name==='Bohdan'&&!q.out);
  if(!e||BM.sc||!errandFree(e)||e.pil||ais().lair||ais().rise!=null)return false;
  BM.sc={e,hunt:1,ph:'tomop',pt:T,t0:T,mop:'corner',face:-1};e.ovr=bm2Step;e.ovrDraw=bm2Draw;e.hmov=false;e.pil='mop';
  bmSay('b','А ну йди сюди! 🧹',e.x,e.y-46,1.8);return true}
function bm2Step(e,dt){const s=BM.sc;if(!s||s.e!==e||!bdOwn()){e.ovr=null;e.ovrDraw=null;if(e.pil==='mop')e.pil=null;return}if(ais().lair||ais().rise!=null){bmEnd();return}   // the room turned into the lair: he drops the hunt
  const u=T-s.pt,st=bdST(),H=bdHitAt();
  if(T-s.t0>40){bmEnd();return}
  switch(s.ph){
  case'tomop':if(hsWalk(e,BDMOP.x+6,BDMOP.y+4,dt,95)||u>3){e.dir=-1;bmGo(s,'take')}return;
  case'take':e.hmov=false;if(u>.25){s.mop='held';noise(.08,.05,'lowpass',500,1);bmGo(s,'tospider')}return;
  case'tospider':if(st>H-.7&&!s.can){bmGo(s,'back');return}                          // too late to reach him: no hit, Бодя dances on
    if(hsWalk(e,BDUNDER.x,BDUNDER.y,dt,95)||u>5){e.dir=-1;bmGo(s,'swing')}return;
  case'swing':e.hmov=false;s.can=1;if(st>=H-.55){s.mop='air2';s.toss={t0:T,x:e.x-4,y:e.y-34};noise(.2,.05,'highpass',2500,1);bmGo(s,'throw')}return;
  case'throw':e.hmov=false;if(u>=.55&&!s.hit){s.hit=1;BD.sc&&(BD.sc.hitT=T);s.mop='drop';s.drop=T;
      e.dir=1;noise(.16,.14,'lowpass',320,1);tone(92,.14,'sine',.09);[880,660,440,330].forEach((f,i)=>tone(f,.07,'triangle',.03,.05+i*.08));   // «шмяк» and a falling whistle
      setTimeout(()=>{if(bdOwn())noise(.07,.06,'lowpass',200,1)},450);bmSay('b','Отак тобі! 😤',e.x,e.y-46,1.8)}
    if(s.hit&&u>1.6)bmGo(s,'pick');return;
  case'pick':e.hmov=false;if(u>.4){s.mop='held';bmGo(s,'back')}return;
  case'back':if(hsWalk(e,BDMOP.x+6,BDMOP.y+4,dt,75)||u>5){s.mop='corner';bmGo(s,'home')}return;
  case'home':if(u>.3)bmEnd();return}}
function bm2Draw(e,t){const s=BM.sc;if(!s)return;const x=Math.round(e.x),walk=e.hmov,flip=(e.dir||1)<0,hop=s.ph==='swing'?Math.abs(Math.sin(T*5.2))*3:0,y=Math.round(e.y-hop);
  const pose=walk?'walk':s.ph==='swing'||s.ph==='throw'?'lookup':'give';
  person(e.a,x,y,walk?Math.floor(t*10+e.a.ph)%2:0,flip,2,pose,t);
  if(s.mop==='held'){if(s.ph==='swing')bmMopAt(x+(flip?-3:3),y-30,Math.sin(T*5.2)*.6,26);else bmMopAt(x+(flip?-5:5),y-8,flip?-.35:.35,26)}
  if(s.mop==='air2'&&s.toss){const u=Math.min(1,(T-s.toss.t0)/.55),tx=BDC.x,ty=BDC.y+10;bmMopAt(Math.round(bdLerp(s.toss.x,tx,u)),Math.round(bdLerp(s.toss.y,ty,u)-Math.sin(u*Math.PI)*6),u*5,24)}
  if(s.mop==='drop'){const u=Math.min(1,(T-s.drop)/.6),mx=bdLerp(BDC.x,x-10,u),my=bdLerp(BDC.y+10,y-1,u*u);if(u<1)bmMopAt(Math.round(mx),Math.round(my),5+u*4,24);else s.mop='floor'}
  if(s.mop==='floor')bmMopAt(x-10,y-1,1.5,24)}

// starting, the 40 s check, the double-click stop, leaving the house
{const st1=bdStart;bdStart=function(){BD.lst=0;BD.lT=null;BD.dur=0;BD.sc={t0:T};st1()}}
{const h0=aiFG;aiFG=function(){const sc=BD.sc;if(sc&&!sc.hunted&&!sc.ret&&BD.on&&bdOwn()&&mode==='inside'&&bdST()>=BDHUNT&&bdST()<bdHitAt()-3){sc.hunted=1;bm2Start()}return h0.apply(this,arguments)}}
{const sp0=bdStop;bdStop=function(ended){const wasOn=BD.on;sp0(ended);if(ended||!wasOn)return;const sc=BD.sc;
  if(sc&&!sc.hitT){const p=bdPhase();if(p&&p.m!=='ret'){const o=bdPose(p);sc.ret={t0:T,from:{x:o.x,y:o.y}}}else BD.sc=null}
  const b=BM.sc;if(b&&b.mop==='corner'&&b.ph!=='home'){bmEnd();return}                              // still looking for the sound: just sits down
  if(b&&b.e&&b.mop!=='corner'){if(b.mop==='air'||b.mop==='air2'||b.mop==='drop'||b.mop==='floor')b.mop='held';if(b.ph!=='back'&&b.ph!=='home'){b.ph='back';b.pt=T}}}}
// single clicks: the old drop only in the first 13 s; no new song while he is falling or climbing back
{const c0=bdClick;bdClick=function(){const sc=BD.sc;if(sc&&!BD.on&&!sc.ret){if(BD.tap){clearTimeout(BD.tap);BD.tap=0}return}
  if(BD.on&&bdST()>=13&&!BD.tap){BD.tap=setTimeout(()=>{BD.tap=0},280);return}c0()}}
{const e2=endRoom;endRoom=function(){BD.sc=null;return e2.apply(this,arguments)}}

/* ---------- Borys has a go (22.12, owner's request) ----------
   After Bohdan's first miss (~9 s) Bohdan doesn't sit down: Borys gets up from the poker table and comes over,
   «Дай-но я спробую 💪» — «Тримай. Удачі 🙄», Bohdan hands him the mop and steps aside. Borys swings and tosses the mop
   up at Бодя again and again — Бодя dodges every time, Bohdan cheers («Давай!», «Майже попав!»…).
   ~37.5 s: «Ні, все, я пас 🙅» — he gives the mop back to Bohdan and goes back to his seat; Bohdan: «А ну йди сюди! 🧹»
   and goes on with his second go on the old timings (swings 42–49 s, the hit on the last chord). Only if Borys is in the house and free;
   otherwise Bohdan puts the mop back and sits down as before. Prefix bb/BB. */
const BB={sc:null,cheerT:-9},BBSIDE={x:298,y:156},BBTALK={x:304,y:158},BBQUIT=37.5;
const BBCHEER=['Давай! 💪','Майже попав! 😮','Ще трошки!','Лівіше, лівіше!','Ну майже ж!','Він тікає! 🕷️'],BBTRY=['Зараз я його!','Ап! 🧹','Ну тримайся!','Ех, мимо…'];
const bbDodge=()=>{const s=BB.sc,u=s&&s.dodge?T-s.dodge:9;return u<1.1?-Math.round((u<.25?u/.25:u>.8?(1.1-u)/.3:1)*9):0};
function bbStart(bo){const e=ROOM&&ROOM.list.find(q=>q.a.name==='Borys'&&!q.out);if(!e||BB.sc||!errandFree(e)||e.pil||ais().lair||ais().rise!=null||!BD.on)return false;
  BB.sc={e,bo,ph:'come',pt:T,mop:false,n:0};e.ovr=bbStep;e.ovrDraw=bbDraw;e.hmov=false;e.pil='mop';bmSay('bo','Стривай-стривай! 🙋',e.x,e.y-46,1.6);return true}
function bbEnd(){const s=BB.sc;if(!s)return;const e=s.e;if(e.ovr===bbStep){e.ovr=null;e.ovrDraw=null;e.hmov=false;e.stT=null}if(e.pil==='mop')e.pil=null;BB.sc=null}
const bbGo=(s,ph)=>{s.ph=ph;s.pt=T};
function bbStep(e,dt){const s=BB.sc;if(!s||s.e!==e||!bdOwn()){e.ovr=null;e.ovrDraw=null;if(e.pil==='mop')e.pil=null;return}
  const u=T-s.pt,b=BM.sc,bo=s.bo,st=bdST();
  if(ais().lair||ais().rise!=null||!b||b.e!==bo||(!BD.on&&s.ph!=='home')){if(s.mop&&b&&b.e===bo){b.mop='held';s.mop=false;if(b.ph==='aside')bmGo(b,'back')}bbGo(s,'home')}
  switch(s.ph){
  case'come':if(hsWalk(e,BBTALK.x,BBTALK.y,dt,80)||u>4){e.dir=1;bo.dir=-1;bbGo(s,'ask');bmSay('bo','Дай-но я спробую 💪',e.x,e.y-46,1.8)}return;
  case'ask':e.hmov=false;e.dir=1;bo.dir=-1;if(u>1&&!s.a1){s.a1=1;bmSay('b','Тримай. Удачі 🙄',bo.x,bo.y-46,1.6)}
    if(u>1.8){s.mop=true;b.mop='none';noise(.08,.05,'lowpass',500,1);b.walk2=T;bbGo(s,'under')}return;
  case'under':if(hsWalk(e,BDUNDER.x,BDUNDER.y,dt,75)||u>3){e.dir=-1;bbGo(s,'swing')}return;
  case'swing':e.hmov=false;e.dir=-1;if(st>=BBQUIT){bbGo(s,'quit');bmSay('bo','Ні, все, я пас 🙅',e.x,e.y-46,1.8);return}
    if(u>2.2){s.toss={t0:T,x:e.x-4,y:e.y-34};noise(.2,.05,'highpass',2500,1);bmSay('bo',BBTRY[s.n%BBTRY.length],e.x,e.y-46,1.2);bbGo(s,'toss')}return;
  case'toss':e.hmov=false;if(u>.45&&!s.dg){s.dg=1;s.dodge=T;tone(1568,.06,'sine',.04);if(s.n%2===0)bmSay('sp',['Мимо! 💃','Не-а! 🕺','Ха! 💃'][s.n%3],BDC.x-24,BDC.y+6,1.3)}
    if(u>1.05){s.toss=null;s.dg=0;s.n++;BB.cheerT=T;bmSay('b',BBCHEER[(s.n-1)%BBCHEER.length],bo.x,bo.y-46,1.4);bbGo(s,'swing')}return;
  case'quit':e.hmov=false;if(u>.6&&!s.w){s.w=1;e.dir=1}
    if(u>1.4){s.mop=false;noise(.08,.05,'lowpass',500,1);   // the mop back to Bohdan, and he goes on with his second go
      if(b&&b.e===bo){BD.sc&&(BD.sc.hunted=1);BM.sc={e:bo,hunt:1,ph:'tospider',pt:T,t0:T,mop:'held',face:-1};bo.ovr=bm2Step;bo.ovrDraw=bm2Draw;bmSay('b','А ну йди сюди! 🧹',bo.x,bo.y-46,1.8)}
      bbGo(s,'home')}return;
  case'home':if(u>.2)bbEnd();return}}
function bbDraw(e,t){const s=BB.sc;if(!s)return;const x=Math.round(e.x),walk=e.hmov,flip=(e.dir||1)<0,hop=s.ph==='swing'?Math.abs(Math.sin(T*5))*2:0,y=Math.round(e.y-hop);
  const pose=walk?'walk':s.ph==='swing'||s.ph==='toss'?'lookup':s.ph==='quit'?'sad':'give';
  person(e.a,x,y,walk?Math.floor(t*10+e.a.ph)%2:0,flip,2,pose,t);
  if(s.mop&&!s.toss){if(s.ph==='swing')bmMopAt(x+(flip?-3:3),y-30,Math.sin(T*5)*.6,26);else bmMopAt(x+(flip?-5:5),y-8,flip?-.35:.35,26)}
  if(s.toss){const u=Math.min(1,(T-s.toss.t0)/1.05),h=Math.sin(u*Math.PI),yy=s.toss.y-h*(s.toss.y-BDC.y-12),xx=bdLerp(s.toss.x,BDC.x-4,h*.6);bmMopAt(Math.round(xx),Math.round(yy),u*7,24)}}
AIFURN.push({y:165,draw:()=>{if(BB.sc&&bdOwn()&&!aiLairOn())aiChair(298,166)}});   // his poker chair stays while he is up
{const e3=endRoom;endRoom=function(){bbEnd();return e3.apply(this,arguments)}}
{const sp1=bdStop;bdStop=function(ended){const s=BB.sc;if(s&&!ended){const b=BM.sc;if(s.mop&&b){b.mop='held';s.mop=false}bbEnd();if(b&&b.ph==='aside')bmGo(b,'back')}return sp1(ended)}}
