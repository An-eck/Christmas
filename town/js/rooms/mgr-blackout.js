/* Managers & TL: «Знову нема світла» — a nod to April (Odesa, frequent blackouts). 22.12, storyboard approved by the owner.
   1 tap on April = her phrase, 2 taps = the scene:
   the generator coughs and dies, the light flickers and goes out completely (the room is almost black);
   April switches on a torch («Ох, блін, знову нема світла 🔦»), gets up and goes round everybody in the house (guests too),
   shining the torch on each one: «Ти тут?» — they answer; then she climbs on the sofa, shines behind it, pulls out
   a big power station (a parody: «ЕКО-ФЛОП», a big battery), carries it to the tree and plugs the garlands in:
   the garlands come on, the room is cosy-dim («Ну, так хоч краще 😌»), she goes back to her seat.
   ~20 s later the mains come back: the generator hums up, full light, «Дали! 🎉».
   Prefix bo/BO (classic scripts share one global scope). Hooks: ROOMDEF.mgr.personClick / fg / lights, MGRFURN. */
'use strict';
const BO={sc:null,taps:0,st:'on',back:0,box:null};   // st: 'on' (normal) | 'off' (blackout) | 'eco' (garlands on the station)
const BOANS=['Тут 🙋','Тут, тільки не світи в очі 😅','Працюю з телефона 📱','Де мій ноутбук?!','Агов, я тут!','Тут, тримаю каву ☕'];
const boSay=(k,txt,x,y,d=1.8)=>speak('bo-'+k,txt,x,y,d);
const boOwn=()=>ROOM&&ROOM.h.id==='mgr';
/* ---------- sound ---------- */
function boMotor(down){if(!SND.on||!SND.ctx)return;const C=SND.ctx,t=C.currentTime,o=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=420;
  if(down){o.frequency.setValueAtTime(78,t);o.frequency.exponentialRampToValueAtTime(22,t+1.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.09,t+.05);g.gain.setValueAtTime(.09,t+.9);g.gain.exponentialRampToValueAtTime(.0001,t+1.7)}
  else{o.frequency.setValueAtTime(20,t);o.frequency.exponentialRampToValueAtTime(80,t+1.2);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.08,t+.6);g.gain.exponentialRampToValueAtTime(.0001,t+2.2)}
  o.connect(f);f.connect(g);g.connect(SND.master);o.start(t);o.stop(t+2.4);
  if(down){noise(.12,.12,'lowpass',300,1,.55);noise(.12,.12,'lowpass',260,1,.95);tone(1400,.03,'square',.05,1.7)}}
const boClick=()=>tone(2200,.025,'square',.05);
/* ---------- the power station («ЕКО-ФЛОП»: a big battery with a handle and a little screen) ---------- */
function boStation(x,y,on,held){R(x-7,y-10,14,10,'#9aa0aa');R(x-7,y-10,14,1,'#c8ccd4');R(x-7,y-1,14,1,'#6a6e78');R(x-4,y-13,8,1,'#4a4e58');R(x-4,y-12,1,2,'#4a4e58');R(x+3,y-12,1,2,'#4a4e58');
  R(x-5,y-8,6,4,on?'#7bdff2':'#2a2e38');if(on){R(x-4,y-7,4,1,'#ffffff');R(x-4,y-5,3,1,'#c8f6ff')}R(x+2,y-8,3,1,'#2a2e38');R(x+2,y-6,3,1,'#2a2e38');R(x+3,y-4,1,1,on?'#6fdc8c':'#4a2020');
  if(!held){S.globalAlpha=.25;R(x-7,y,14,1,'#000');S.globalAlpha=1}}
function boFurn(t){if(!boOwn())return;const b=BO.box;if(!b)return;boStation(b.x,b.y,true);signText('ЕКО-ФЛОП',b.x-7,b.y-3,'#1a1430',14,3,800);
  const p=ROOM.treePos;if(p){const tx=p.x-6,ty=p.y-2;for(let i=0;i<=12;i++){const u=i/12;R(Math.round(lerp(b.x+7,tx,u)),Math.round(lerp(b.y-4,ty,u)+Math.sin(u*Math.PI)*3),1,1,'#1a1a20')}}}
/* ---------- April ---------- */
function boE(n){return ROOM&&ROOM.list.find(e=>e.a.name===n&&!e.out)}
function boStart(ap){const s=BO.sc={ph:'die',pt:T,t0:T,ap,todo:ROOM.list.filter(e=>e!==ap&&!e.out).sort((a,b)=>Math.hypot(a.x-ap.x,a.y-ap.y)-Math.hypot(b.x-ap.x,b.y-ap.y)).slice(0,7),cur:null,lift:0,carry:false,torch:false,aim:null};
  ap.ovr=boStep;ap.ovrDraw=boDraw;ap.hmov=false;ap.pil='blackout';BO.back=0;boMotor(true);
  if(typeof vnStop==='function')vnStop()}
function boEnd(){const s=BO.sc;if(!s)return;const e=s.ap;if(e&&e.ovr===boStep){e.ovr=null;e.ovrDraw=null;e.hmov=false;e.stT=null;if(e.pil==='blackout')e.pil=null}BO.sc=null}
const boGo=(s,ph)=>{s.ph=ph;s.pt=T};
function boNext(s){const e=s.todo.shift();while(e&&e.out){return boNext(s)}if(!e){s.cur=null;boGo(s,'tosofa');return}s.cur=e;boGo(s,'walk')}
function boStep(e,dt){const s=BO.sc;if(!s||s.ap!==e||!boOwn()){e.ovr=null;e.ovrDraw=null;if(e.pil==='blackout')e.pil=null;return}const u=T-s.pt;
  if(T-s.t0>60){boEnd();if(s.tidy){BO.box=null}else{BO.st='eco';BO.back=T+45}return}
  switch(s.ph){
  case'die':e.hmov=false;if(u>1.7){BO.st='off';boGo(s,'torch')}return;
  case'torch':e.hmov=false;if(u>.4&&!s.torch){s.torch=true;boClick();boSay('ap','Ох, блін, знову нема світла 🔦',e.x,e.y-46,2.2)}if(u>2)boNext(s);return;
  case'walk':{const c=s.cur;if(!c||c.out){boNext(s);return}const side=c.x>e.x?-1:1,tx=cl(c.x+side*13,30,360),ty=cl(c.y+4,150,212);s.aim={x:c.x,y:c.y-22};
    if(hsWalk(e,tx,ty,dt,66)||u>5){e.dir=c.x>e.x?1:-1;boGo(s,'ask');boSay('ap','Ти тут?',e.x,e.y-44,1.2)}return}
  case'ask':{const c=s.cur;e.hmov=false;if(c){s.aim={x:c.x,y:c.y-22};e.dir=c.x>e.x?1:-1}
    if(u>.7&&!s.said){s.said=1;if(c&&!c.out){const b=c.box||[c.x-7,c.y-30,c.x+7,c.y];boSay('a-'+c.a.name,BOANS[Math.floor(Math.random()*BOANS.length)],(b[0]+b[2])/2,b[1]-6,1.4)}}
    if(u>1.7){s.said=0;boNext(s)}return}
  case'tosofa':s.aim=null;if(hsWalk(e,206,152,dt,66)||u>6){boGo(s,'climb');e.dir=-1}return;
  case'climb':e.hmov=false;s.lift=Math.round(Math.min(1,u/.4)*9);s.aim={x:196,y:120};if(u>.6&&!s.oh){s.oh=1;boSay('ap','Де ж вона… 🔦',e.x,e.y-56,1.4)}if(u>2){s.oh=0;s.carry=true;boSay('ap','О, ось вона!',e.x,e.y-56,1.4);noise(.15,.06,'lowpass',400,1);boGo(s,'down')}return;
  case'down':e.hmov=false;s.lift=Math.round(Math.max(0,1-u/.4)*9);if(u>.5){s.lift=0;boGo(s,'totree')}return;
  case'totree':{const p=ROOM.treePos||{x:292,y:150};s.aim=null;if(hsWalk(e,p.x-30,p.y+12,dt,62)||u>7){e.dir=1;boGo(s,'plug')}return}
  case'tostation':{const b=BO.box;if(!b){boEnd();return}if(hsWalk(e,b.x-12,b.y+2,dt,66)||u>7){e.dir=1;boGo(s,'pick')}return}
  case'pick':e.hmov=false;if(u>.4&&!s.carry){s.carry=true;BO.box=null;noise(.1,.06,'lowpass',400,1)}if(u>.8)boGo(s,'tosofa2');return;
  case'tosofa2':if(hsWalk(e,219,151,dt,62)||u>7){e.dir=-1;boGo(s,'stash')}return;
  case'stash':e.hmov=false;e.dir=-1;s.lift=0;s.reach=1;if(u>.8&&s.carry){s.carry=false;noise(.12,.07,'lowpass',300,1)}if(u>1.4){s.reach=0;if(!s.ok2){s.ok2=1;boSay('ap','До наступного разу 🔋',e.x,e.y-44,1.8)}boEnd()}return;
  case'plug':{e.hmov=false;const p=ROOM.treePos||{x:292,y:150};if(u>.5&&s.carry){s.carry=false;BO.box={x:p.x-22,y:p.y+10};noise(.1,.08,'lowpass',300,1)}
    if(u>1.3&&BO.st==='off'){BO.st='eco';BO.ecoT=T;tone(1760,.08,'sine',.05);tone(2093,.1,'sine',.05,.12);s.torch=false;boClick()}
    if(u>2.1&&!s.ok){s.ok=1;boSay('ap','Ну, так хоч краще 😌',e.x,e.y-46,2.2)}
    if(u>3){boEnd();BO.back=T+45}return}}}
function boDraw(e,t){const s=BO.sc;if(!s)return;const x=Math.round(e.x),y=Math.round(e.y)-s.lift,walk=e.hmov,flip=(e.dir||1)<0;
  person(e.a,x,y,walk?Math.floor(t*10+e.a.ph)%2:0,flip,2,s.carry||s.reach?'give':walk?'walk':s.ph==='climb'?'lookup':'idle',t);
  if(s.torch&&!s.carry){const hx=x+(flip?-6:6),hy=y-14;R(hx-1,hy,3,2,'#2a2e38');R(flip?hx-2:hx+2,hy,1,2,'#fff3b0')}
  if(s.carry){const d=flip?-1:1,dn=s.ph==='stash'?Math.round(cl((T-s.pt)/.8,0,1)*5):0;boStation(x+d*8,y-4+dn,false,true)}}
// where the torch points: at the person she asks, behind the sofa, or ahead of her
// the beam glides (23.12, owner: it used to jump from person to person and flip with her): the hand side and the aim point ease toward their targets
function boTorch(){const s=BO.sc;if(!s||!s.torch||s.carry){if(s)s.tq=null;return null}const e=s.ap,flip=(e.dir||1)<0;
  const dt=Math.min(.05,Math.max(0,T-(s.tqT||T)));s.tqT=T;const side=flip?-1:1;
  const a=s.aim||{x:e.x+side*40,y:e.y-4};
  if(!s.tq)s.tq={side,ax:a.x,ay:a.y};const q=s.tq,k=1-Math.exp(-dt*5),ks=1-Math.exp(-dt*9);
  q.side+=(side-q.side)*ks;q.ax+=(a.x-q.ax)*k;q.ay+=(a.y-q.ay)*k;
  const hx=e.x+q.side*6,hy=e.y-(s.lift||0)-13;return{hx,hy,ax:q.ax,ay:q.ay}}
/* ---------- the blackout overlay (drawn over the room, ROOMDEF.mgr.fg) ---------- */
function boDarkTorch(L){const C=S.canvas,cw=C.width,ch=C.height;if(!BO.oc){BO.oc=document.createElement('canvas')}const oc=BO.oc;if(oc.width!==cw||oc.height!==ch){oc.width=cw;oc.height=ch}
  const o=oc.getContext('2d'),m=S.getTransform();o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.globalAlpha=1;o.clearRect(0,0,cw,ch);o.fillStyle='rgba(2,2,8,.95)';o.fillRect(0,0,cw,ch);o.setTransform(m);
  const soft=(x,y,r,a)=>{const g=o.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(0,0,0,'+a+')');g.addColorStop(.55,'rgba(0,0,0,'+(a*.6)+')');g.addColorStop(1,'rgba(0,0,0,0)');o.fillStyle=g;o.beginPath();o.arc(x,y,r,0,6.283);o.fill()};
  let glow=null;if(L){o.globalCompositeOperation='destination-out';const dx=L.ax-L.hx,dy=L.ay-L.hy,d=Math.hypot(dx,dy)||1,far=Math.max(d,30),ex=L.hx+dx/d*far,ey=L.hy+dy/d*far;
    for(let i=1;i<=7;i++){const u=i/7;soft(lerp(L.hx,ex,u),lerp(L.hy,ey,u),4+u*12,.12+u*.1)}soft(ex,ey,26,.9);soft(ex,ey,14,.6);glow={x:ex,y:ey}}
  S.save();S.setTransform(1,0,0,1,0,0);S.globalAlpha=1;S.drawImage(oc,0,0);S.restore();
  if(glow){S.save();S.globalCompositeOperation='lighter';const g=S.createRadialGradient(glow.x,glow.y,0,glow.x,glow.y,24);g.addColorStop(0,'rgba(255,241,200,.16)');g.addColorStop(1,'rgba(255,241,200,0)');S.fillStyle=g;S.beginPath();S.arc(glow.x,glow.y,24,0,6.283);S.fill();S.restore()}}
function boOverlay(t){if(!boOwn())return;
  if(BO.sc&&BO.sc.ph==='die'){const u=T-BO.sc.pt,blink=u>.5&&u<1.6&&Math.floor(u*5)%2===0;if(blink){S.globalAlpha=.85;R(0,0,W,H,'#020208');S.globalAlpha=1}return}
  if(BO.st==='off'){boDarkTorch(boTorch());return}
  if(BO.st==='eco'){const p=ROOM.treePos||{x:292,y:150},k=cl((T-(BO.ecoT||0))/.8,0,1),L=[[p.x,p.y-p.h/2,40,'#ffcf6a',.55*k]];for(let x=20;x<W;x+=40)L.push([x,yc(x)+6,14,'#ffe2a8',.35*k]);
    if(BO.box)L.push([BO.box.x,BO.box.y-6,8,'#7bdff2',.5]);S.globalAlpha=lerp(.92,.6,k);R(0,0,W,H,'#060514');S.globalCompositeOperation='lighter';for(const [x,y,r,c,al] of L)for(let j=8;j>=1;j--){S.globalAlpha=al*.09;disc(x,y,Math.max(1,Math.round(r*j/8)),c)}S.globalAlpha=1;S.globalCompositeOperation='source-over'}}
// mains are back ~20 s after the station went on (or at once when you leave the house)
function boTick(){if(!boOwn()||BO.st!=='eco'||!BO.back||BO.sc||T<BO.back)return;boLightBack(false)}
// the mains are back (by themselves after a while, or 2 clicks on the station): full light, April is happy and puts the station away
function boLightBack(byClick){if(BO.st!=='eco'||BO.backing)return;BO.backing=1;BO.back=0;boMotor(false);setTimeout(()=>{BO.backing=0;if(!boOwn()||BO.st!=='eco')return;BO.st='on';sfxSafe('chime');
  const ap=boE('April');if(ap&&errandFree(ap)&&!(typeof MK!=='undefined'&&MK.sc)&&!ROOM.party&&BO.box){const b=ap.box||[ap.x-7,ap.y-30,ap.x+7,ap.y];boSay('ap','Ура, світло! 🎉',(b[0]+b[2])/2,b[1]-6,2);boTidy(ap)}
  else{BO.box=null;const a=boE('Anastasiia')||boE('Sophia')||boE('April');if(a){const b=a.box||[a.x-7,a.y-30,a.x+7,a.y];boSay('back','Дали! 🎉',(b[0]+b[2])/2,b[1]-6,2)}}},byClick?500:1200)}
function boTidy(ap){BO.sc={ph:'tostation',pt:T,t0:T,ap,todo:[],cur:null,lift:0,carry:false,torch:false,aim:null,tidy:1};ap.ovr=boStep;ap.ovrDraw=boDraw;ap.hmov=false;ap.pil='blackout'}
function boStationClick(){if(BO.taps2){clearTimeout(BO.taps2);BO.taps2=0;if(BO.st==='eco'&&!BO.sc){tone(1760,.06,'sine',.05);boLightBack(true)}return}
  BO.taps2=setTimeout(()=>{BO.taps2=0;if(!boOwn()||!BO.box)return;tone(1568,.06,'sine',.05);tone(1760,.06,'sine',.05,.1);boSay('st','🔋 87%',BO.box.x,BO.box.y-18,1.2)},280)}
function boReset(){boEnd();BO.st='on';BO.box=null;BO.back=0;BO.backing=0}
/* ---------- hooks ---------- */
MGRFURN.push({y:161,draw:t=>boFurn(t)},{y:-9,draw:t=>boTick()});
{const f0=ROOMDEF.mgr.fg;ROOMDEF.mgr.fg=(h,t)=>{if(f0)f0(h,t);boOverlay(t)}}
{const p0=ROOMDEF.mgr.personClick;ROOMDEF.mgr.personClick=en=>{if(en.a.name!=='April')return p0?p0(en):false;
  if(BO.taps){clearTimeout(BO.taps);BO.taps=0;const b=en.box;
    if(BO.sc||BO.st!=='on'){boSay('busy',BO.st==='eco'?'Світла ще нема, тримаємось 🔋':'Зачекай, шукаю світло 🔦',(b[0]+b[2])/2,b[1]-6,1.6);return true}
    if((typeof MK!=='undefined'&&MK.sc)||ROOM.party||!errandFree(en)){boSay('busy','Зараз не до того 🙂',(b[0]+b[2])/2,b[1]-6,1.6);return true}
    BO.n=(BO.n||0)+1;const k=BO.n%3;if(k===2&&typeof mlMarket==='function')mlMarket(en);else if(k===0&&typeof mlAlarm==='function')mlAlarm(en);else boStart(en);return true}   // 2 taps: blackout → Odesa market → air-raid alert (mgr-life.js)   // 2 taps: the blackout and the Odesa market in turn (mgr-life.js)
  BO.taps=setTimeout(()=>{BO.taps=0;if(!boOwn()||mode!=='inside')return;en.waveT=T;sfx.hello();const b=en.box;say(Math.random()<.6&&typeof MLODESA!=='undefined'?pickOne(MLODESA):phraseFor(en.a),(b[0]+b[2])/2,b[1]-3)},280);return true}}
{const e0=endRoom;endRoom=function(){boReset();return e0.apply(this,arguments)}}
// no dinner and no tree party while April is looking for the light (they are fine again once the garlands are on)
{const m0=mkStart;mkStart=function(){if(BO.sc||BO.st==='off'){boSay('stove','Без світла не готуємо 🔦',MKPOT[0],MKPOT[1]-22,1.8);return}return m0.apply(this,arguments)}}
{const t0=ROOMDEF.mgr.treeClick;ROOMDEF.mgr.treeClick=()=>{if((BO.sc||BO.st==='off')&&ROOM&&ROOM.treePos){const p=ROOM.treePos;boSay('tree','Спершу світло! 🔦',p.x,p.y-p.h-6);return}t0()}}
HOUSE_CLICKS.mgr.unshift({hit:(x,y)=>!!BO.box&&Math.abs(x-BO.box.x)<=9&&y>=BO.box.y-14&&y<=BO.box.y+2,on:boStationClick});
