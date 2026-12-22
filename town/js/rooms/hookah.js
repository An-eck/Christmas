/* Rooms: the Dog Experts hookah corner (back right, cushions in a circle around it).
   1st click on the hookah: Ave and Ashlyn meet in the middle of the room, chat and go to smoke; Lisa joins 2 s later;
   Olya (Teresa) and Daimon come and scold them.
   Double click while they smoke: Ashlyn phones April and Ashley, who run in and join; Olya and Daimon come back, scold again and throw vomiting smileys.
   2nd click: everyone goes back to what they were doing, April and Ashley leave. */
'use strict';
const HKX=292,HKY=152,HKP=10;   // hookah position, puff cycle length (s)
// cushions around the hookah: x, y = bottom of the cushion, face = which way the sitter looks
const HKCUSH=[{x:274,y:144,face:1,c:'#e9b949',cd:'#a8862a'},{x:312,y:144,face:-1,c:'#7a5aa8',cd:'#5a3f86'},
  {x:264,y:157,face:1,c:'#4fb3a0',cd:'#2f7a6a'},{x:304,y:171,face:-1,c:'#e8414f',cd:'#a02a36'},{x:278,y:170,face:1,c:'#6fa3c8',cd:'#3a6a8a'}];
const HK={Ashlyn:{meet:{x:204,y:194},seat:HKCUSH[1],off:0},Ave:{meet:{x:178,y:194},seat:HKCUSH[2],off:4},
  Lisa:{late:true,seat:HKCUSH[4],off:2},April:{guest:true,seat:HKCUSH[0],off:6},Ashley:{guest:true,seat:HKCUSH[3],off:8}};
const HKTALK=['dots','smile','hookah','thumb'],HKTALKLEN=6;
const hkAway=n=>{if(!ROOM||!ROOM.list)return false;const e=ROOM.list.find(q=>q.a.name===n&&!q.out);return!!(e&&e.hph)};
function hkWalk(e,p,dt,sp){
  // round the furniture (ROOMDEF.obst, navStep in gathering.js): walk via waypoints; arrival is only at the real target
  {const w=Math.hypot(p.x-e.x,p.y-e.y)>.8?navStep(e,p.x,p.y):null;if(w&&(Math.abs(w.x-p.x)>.01||Math.abs(w.y-p.y)>.01)){const wx=w.x-e.x,wy2=w.y-e.y,wd=Math.hypot(wx,wy2);
    if(wd>.01){const k=Math.min(1,sp*dt/wd);e.x+=wx*k;e.y+=wy2*k;if(Math.abs(wx)>.3)e.dir=wx>0?1:-1}e.hmov=true;return false}}
  const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);if(d<.8){e.x=p.x;e.y=p.y;e.hmov=false;return true}
  const k=Math.min(1,sp*dt/d);e.x+=dx*k;e.y+=dy*k;if(Math.abs(dx)>.3)e.dir=dx>0?1:-1;e.hmov=true;return false}
const hkSpot=c=>({x:c.seat.x-c.seat.face*13,y:c.seat.y+1});   // where they stand before sitting down
function hkSit(e,c){e.hph='smoke';e.smT=T;e.x=c.seat.x;e.y=c.seat.y-1.5;e.hmov=false}
// roam() for Ave, Ashlyn and Lisa: stay at the station until hookah time, then meet → talk → go → smoke
function hkRoam(e,dt){const st=e.st,cfg=HK[e.a.name];if(e.hT0==null)e.hT0=T;
  const home=()=>{e.x=st.x;e.y=st.y;e.rkey=st.key;e.rbox=st.box};
  const pair=ROOM.list.filter(q=>!q.out&&HK[q.a.name]&&!HK[q.a.name].late&&!HK[q.a.name].guest&&q.st);
  if(cfg.late){if(!e.hph&&!(ROOM.hk&&!ROOM.hk.ending&&ROOM.hk.smokeT&&T>=ROOM.hk.smokeT+2)){home();return}if(!e.hph)e.hph='go'}
  // 2nd click: walk back to the station, then carry on as before
  if(ROOM.hk&&ROOM.hk.ending){if(!e.hph){home();return}e.rkey=null;e.rbox=null;if(hkWalk(e,{x:st.x,y:st.y},dt,55)){e.hph=null;home()}else e.hph='return';return}
  if(!ROOM.hk||!e.hph){if(!ROOM.hk){home();return}e.hph='meet'}
  e.rkey=null;e.rbox=null;
  if(e.hph==='meet'){if(hkWalk(e,cfg.meet,dt,48))e.hph='wait';return}
  if(e.hph==='wait'){e.dir=cfg.meet.x<190?1:-1;if(pair.length<2)e.hph='go';else if(pair.every(q=>q.hph==='wait'||q.hph==='talk')){ROOM.hk.talkT=ROOM.hk.talkT||T;e.hph='talk'}return}
  if(e.hph==='talk'){e.dir=cfg.meet.x<190?1:-1;if(T-ROOM.hk.talkT>HKTALKLEN||pair.length<2)e.hph='go';return}
  if(e.hph==='go'){if(hkWalk(e,hkSpot(cfg),dt,48)){hkSit(e,cfg);if(cfg.late)ROOM.hk.lisaT=T}return}
  if(e.hph==='smoke'){if(!cfg.late&&!ROOM.hk.smokeT&&pair.every(q=>q.hph==='smoke'))ROOM.hk.smokeT=T;const c=cfg.seat;e.x=c.x;e.y=c.y-1.5;e.rkey=c.y-1.5;e.rbox=[c.x-8,c.y-40,c.x+8,c.y-1]}}
// April / Ashley after Ashlyn's call: run in from the door to their cushion
function hkGuest(e,dt){const cfg=HK[e.a.name];if(!e.hph)e.hph='go';
  if(e.hph==='go'){if(hkWalk(e,hkSpot(cfg),dt,85)){hkSit(e,cfg);if(ROOM.hk&&ROOM.list.filter(q=>!q.out&&HK[q.a.name]&&HK[q.a.name].guest).every(q=>q.hph==='smoke'))ROOM.hk.guestsT=T}}}
const hkSpeaker=()=>ROOM&&ROOM.hk&&ROOM.hk.talkT?(Math.floor((T-ROOM.hk.talkT)/1.5)%2?'Ave':'Ashlyn'):null;
const hkCalling=()=>ROOM&&ROOM.hk&&ROOM.hk.called&&T-ROOM.hk.called<2.8;
function hkDraw(e,t){const cfg=HK[e.a.name],x=Math.round(e.x),y=Math.round(e.y);
  if(e.hph==='smoke'){const c=cfg.seat,sx=c.x,f=c.face,yb=c.y-9;person(e.a,sx,yb,0,f<0,2,'sit',t);R(sx+(f<0?-6:4),yb,2,6,PANTS2(e.a));R(sx+(f<0?-8:4),yb+6,4,2,SHOE(e.a));
    // Ashlyn on the phone: phone at her ear, little ringing arcs
    if(e.a.name==='Ashlyn'&&hkCalling()){const px=sx+(f<0?3:-5);R(px,yb-19,2,5,'#1d1d24');Rh(px+.5,yb-18,1,1,'#9fe7ff');R(px,yb-14,2,2,e.a.skin);
      if(Math.floor(t*4)%2)for(let i=0;i<3;i++)Rh(px+(f<0?4:-3)+(f<0?i:-i)*.5,yb-21+i*1.5,.5,1,'#ffffff')}
    return}
  if(e.hmov){person(e.a,x,y,Math.floor(t*(cfg.guest?14:10)+e.a.ph)%2,(e.dir||1)<0,2,'walk',t);return}
  const talking=e.hph==='talk'&&hkSpeaker()===e.a.name;
  person(e.a,x,y,0,(e.dir||1)<0,2,talking?'give':'idle',t);
  if(talking&&((T-ROOM.hk.talkT)%1.5)<1.25)bubble(x-3,y-44,HKTALK[Math.floor((T-ROOM.hk.talkT)/1.5)%HKTALK.length])}
// clicks on the hookah: a single click starts / ends the hookah evening,
// a double click while they smoke makes Ashlyn phone April and Ashley
let hkClickTimer=null;
function hkClick(){if(!ROOM||ROOM.h.id!=='dog')return;
  if(hkClickTimer){clearTimeout(hkClickTimer);hkClickTimer=null;hkDouble();return}
  hkClickTimer=setTimeout(()=>{hkClickTimer=null;hkSingle()},300)}
function hkDouble(){const hk=ROOM&&ROOM.hk,ash=ROOM&&ROOM.list.find(e=>e.a.name==='Ashlyn'&&!e.out&&e.hph==='smoke');
  if(!hk||hk.ending||!ash){say('Спершу всі мають сісти за кальян 😉',HKX,HKY-48);return}
  if(hk.called){say('Ейпріл і Ешлі вже покликали 📞',HKX,HKY-48);return}
  hkCall()}
function hkSingle(){if(!ROOM||ROOM.h.id!=='dog')return;const hk=ROOM.hk;
  if(hk&&!hk.ending){hkDisperse();return}
  if(hk&&hk.ending){say('Секунду, всі ще розходяться 🙂',HKX,HKY-48);return}
  const pair=['Ave','Ashlyn'].map(n=>ROOM.list.find(e=>e.a.name===n&&!e.out&&e.st&&e.roaming&&!e.ovr));
  if(pair.some(e=>!e)){say('Ейв і Ешлін ще не дійшли до своїх місць 🙂',HKX,HKY-48);return}
  ROOM.hk={t0:T};if(typeof sfx!=='undefined'&&sfx.chime)sfx.chime();say('Ходімо на кальян? 💨',HKX,HKY-48)}
function hkCall(){const hk=ROOM.hk;hk.called=T;hk.inviteAt=T+2.3;if(typeof sfx!=='undefined'&&sfx.chime)sfx.chime();say('📞 Ейпріл, Ешлі, біжіть до нас на кальян!',HKCUSH[1].x,HKCUSH[1].y-44)}
function hkDisperse(){const hk=ROOM.hk;hk.ending=T;hk.proj=[];if(typeof sfx!=='undefined'&&sfx.click)sfx.click();say('Все, розходимось 👋',HKX,HKY-48);
  for(const e of ROOM.list){if(e.out)continue;
    if(e.ovr===hkScold){e.scP='back'}
    if(e.ovr===hkGuest||e.a.hkCalled){const a=e.a;a.hkCalled=false;a.cur=null;a.q=[{k:'exit'},...home(a)];a.busy=true}}
  for(const a of AGENTS)if(a.hkCalled){a.hkCalled=false;a.busy=false;a.stay=0}}
// once nobody is on the way back any more, the evening is over
function hkEndTick(){const hk=ROOM&&ROOM.hk;if(!hk||!hk.ending)return;
  if(!ROOM.list.some(e=>!e.out&&(e.hph||e.ovr===hkScold)))ROOM.hk=null}
function hkInvite(name){const a=AGENTS.find(q=>q.name===name);if(!a)return;
  const here=ROOM.list.find(e=>e.a===a&&!e.out);if(here){a.hkCalled=true;a.busy=true;a.stay=999;here.ovr=hkGuest;here.ovrDraw=hkDraw;here.seat=null;here.st=null;here.hph=null;return}
  const sc=SCENES.filter(s=>s.ag.includes(a)||s.helper===a);
  for(const s of sc){for(const b of [...s.ag,...(s.helper?[s.helper]:[])])if(b!==a)releaseAgent(b);if(s.dog)releaseDog(s.dog)}
  SCENES=SCENES.filter(s=>!sc.includes(s));releaseAgent(a);a.q=[];a.cur=null;a.state='in';a.house='dog';a.busy=true;a.stay=999;a.hkCalled=true}
// smokers right now: mouth position and place in the puff cycle (inhale 0–2 s, exhale 2–4 s)
function hkSmokers(){if(!ROOM||ROOM.h.id!=='dog')return[];
  return ROOM.list.filter(e=>!e.out&&e.hph==='smoke'&&HK[e.a.name]).map(e=>{const c=HK[e.a.name],f=c.seat.face;let cy=(T-e.smT+HKP*2-c.off)%HKP;if(e.a.name==='Ashlyn'&&hkCalling())cy=HKP-1;return{e,f,mx:c.seat.x+f*5,my:c.seat.y-26,c:cy}})}
/* the hookah itself (furniture, key HKY) */
function hookah(t){const keep=OVR;OVR='#1b1424';FINE=true;for(const [ox,oy] of [[-.5,0],[.5,0],[0,-.5],[0,.5]])hookahBody(t,HKX+ox,HKY+oy,true);FINE=false;OVR=keep;hookahBody(t,HKX,HKY,false)}
function hookahBody(t,x,y,ol){const sm=hkSmokers(),lit=sm.length>0,drag=sm.some(s=>s.c<2);
  if(!ol){S.globalAlpha=.25;for(let r=0;r<3;r++){const w=10-r*2;R(x-w,y-1+r,w*2,1,'#000')}S.globalAlpha=1}
  // glass vase with water
  const WD=[2,2,3,4,5,6,7,7,7,7,6,6,5,4];
  WD.forEach((w,r)=>{const yy=y-14+r,water=r>=5;R(x-w,yy,w*2,1,water?'#4f2f8a':'#8a6ac4');if(w>2){R(x-w+1,yy,1,1,water?'#7a5ab8':'#c9b0ef')}if(r===5)R(x-w,yy,w*2,1,'#9a7ad8')});
  R(x-5,y,10,1,'#2a1d3a');R(x-4,y-1,8,1,'#3a2a50');
  if(drag&&!ol)for(let k=0;k<4;k++){const ph=(t*2.4+k*.27)%1;Rh(x-3+((k*5)%7),y-4-ph*5,.5,.5,'#d8c8ff')}
  // metal stem with rings, tray, hose ports
  R(x-1,y-32,2,19,'#c9a24e');Rh(x-1,y-32,.5,19,'#f0d890');
  for(const ry of [y-28,y-23,y-18])R(x-2,ry,4,1,'#e8c870');
  R(x-7,y-30,14,1,'#b08838');R(x-6,y-29,12,1,'#8a6a28');R(x-7,y-30,14,1,'#d8b060');
  R(x-3,y-22,1,1,'#e8c870');R(x+2,y-22,1,1,'#e8c870');
  // clay bowl, foil and coals
  R(x-3,y-36,6,4,'#a8482e');R(x-4,y-37,8,1,'#c2603e');R(x-2,y-34,4,1,'#8a3a22');R(x-4,y-38,8,1,'#d8dce4');
  const glow=lit?(drag?1:.55+.15*Math.sin(t*3)):0,coal=lit?(drag?'#ffb04a':'#ff7a2a'):'#55505a';
  R(x-3,y-40,2,2,coal);R(x+1,y-40,2,2,coal);if(lit&&!ol){Rh(x-3,y-40,1,.5,'#ffe0a0');Rh(x+1,y-40,1,.5,'#ffe0a0');S.globalAlpha=.18*glow;disc(x,y-39,6,'#ff8a3a');S.globalAlpha=1}
  // a little decoration so it reads as "pretty": tassel and a gold crescent on the bowl
  R(x+4,y-29,1,4,'#c62a3a');R(x+4,y-25,1,1,'#f0c64a');Rh(x-1,y-35,2,.5,'#f0c64a')}
/* hoses + smoke + thrown smileys, drawn on top of the people */
function hookahFX(t){if(!ROOM||ROOM.h.id!=='dog')return;hkScoldTick();hkEndTick();const x=HKX,y=HKY,sm=hkSmokers();
  const hose=(ax,ay,bx,by,sag)=>{const cx=(ax+bx)/2,cy=Math.max(ay,by)+sag;for(let i=0;i<=28;i++){const v=i/28,px=(1-v)*(1-v)*ax+2*(1-v)*v*cx+v*v*bx,py=(1-v)*(1-v)*ay+2*(1-v)*v*cy+v*v*by;Rh(px,py,1,1,'#2e2e3c')}R(Math.round(bx)-1,Math.round(by)-1,2,2,'#d8b060')};
  for(const [n,c] of Object.entries(HK)){const s=sm.find(q=>q.e.a.name===n);if(c.guest&&!s)continue;const f=c.seat.face,ax=x-f*3,ay=y-22;
    if(!s||s.c>=2.1)hose(ax,ay,c.seat.x+f*9,c.seat.y,3);else hose(ax,ay,s.mx,s.my+1,6)}
  if(sm.length)for(let k=0;k<3;k++){const ph=(t*.35+k/3)%1;S.globalAlpha=.35*(1-ph);disc(Math.round(x+Math.sin(ph*6+k)*2+ph*3),Math.round(y-42-ph*22),1+Math.round(ph*1.5),'#e8e4f0')}
  S.globalAlpha=1;
  for(const s of sm){if(s.c<2||s.c>5)continue;const a0=s.c-2,cyc=Math.floor((T-s.e.smT)/HKP);
    for(let k=0;k<6;k++){const a=a0-k*.22;if(a<0||a>2.6)continue;const px=s.mx+s.f*a*7+Math.sin(a*3+k)*1.5,py=s.my-a*12,r=1+a*1.6;S.globalAlpha=.55*(1-a/2.6);disc(Math.round(px),Math.round(py),Math.round(r),'#eeeaf6');S.globalAlpha=1}
    if(cyc%2&&a0>.6){const a=a0-.6,rx=s.mx+s.f*(6+a*9),ry=s.my-8-a*10,rr=2+a*1.4;S.globalAlpha=.6*(1-a/2.4);for(let i=0;i<16;i++){const g=i/16*Math.PI*2;Rh(rx+Math.cos(g)*rr,ry+Math.sin(g)*rr*.6,.5,.5,'#ffffff')}S.globalAlpha=1}}
  hkProjectiles()}
/* a vomiting smiley (bubble icon and thrown projectile) */
function vomitFace(x,y){disc(x,y,4,'#1b1424');disc(x,y,3,'#9ad14f');R(x-2,y-2,1,1,'#1b1424');R(x+1,y-2,1,1,'#1b1424');R(x-2,y-3,2,1,'#5a8a2a');R(x+1,y-3,2,1,'#5a8a2a');
  R(x-1,y,3,2,'#3a5a1a');R(x-1,y+2,3,1,'#c8e04a');R(x,y+3,2,1,'#c8e04a');R(x+1,y+4,1,2,'#c8e04a');Rh(x+2,y+5,1,1,'#e0f07a')}
function vomitBubble(x,y){R(x-1,y,12,11,'#ffffff');R(x,y-1,10,13,'#ffffff');R(x+1,y+11,1,2,'#ffffff');vomitFace(x+5,y+5)}
function hkProjectiles(){const hk=ROOM.hk;if(!hk||!hk.proj)return;
  for(const p of hk.proj){const u=(T-p.t0)/.9;if(u<0)continue;
    if(u<1){const x=lerp(p.x0,p.x1,u),y=lerp(p.y0,p.y1,u)-Math.sin(u*Math.PI)*22;vomitFace(Math.round(x),Math.round(y))}
    else if(u<1.8){const k=(u-1)/.8;S.globalAlpha=1-k;for(let i=0;i<8;i++){const g=i/8*Math.PI*2;R(Math.round(p.x1+Math.cos(g)*(3+k*7)),Math.round(p.y1+Math.sin(g)*(2+k*4)),2,2,i%2?'#9ad14f':'#c8e04a')}S.globalAlpha=1}}}
/* Olya (Teresa) and Daimon come over and scold the smokers, waving their arms, then go back.
   Round 1: after Lisa sits down. Round 2: after April and Ashley arrive — now with vomiting smileys. */
const HKSCOLD={Teresa:{x:236,y:178,delay:.2,say:['Курити — шкідливо! 😤','Фу-у-у, знову?! 🤮']},Daimon:{x:226,y:194,delay:2.9,say:['Ану кидайте, це погано! 🚭','Скільки можна?! Ви всі тепер в диму! 🤮']}};
function hkScoldTick(){const hk=ROOM&&ROOM.hk;if(!hk||hk.ending)return;
  if(hk.inviteAt&&T>=hk.inviteAt){hk.inviteAt=0;for(const n of ['April','Ashley'])hkInvite(n)}
  const go=r=>{hk['scold'+r]=T;for(const e of ROOM.list)if(!e.out&&!e.pil&&HKSCOLD[e.a.name]){e.ovr=hkScold;e.ovrDraw=null;e.scP=null;e.said=0;e.round=r;e.thrown=0}};
  if(hk.lisaT&&!hk.scold1&&T>hk.lisaT+1)go(1);
  if(hk.guestsT&&!hk.scold2&&T>hk.guestsT+1)go(2)}
function hkScold(e,dt){const c=HKSCOLD[e.a.name];
  if(!e.scP){e.scP='go';e.scHome={x:e.x,y:e.y}}
  if(e.scP==='go'){if(hkWalk(e,c,dt,55)){e.scP='scold';e.scT=T}return}
  if(e.scP==='scold'){e.hmov=false;e.dir=1;const u=T-e.scT;
    if(!e.said&&u>c.delay){e.said=1;say(c.say[e.round-1],e.x,e.y-48)}
    // round 2: throw a vomiting smiley at the smokers every ~3 s
    if(e.round===2&&e.thrown<3&&u>c.delay*.4+.4+e.thrown*3){const tg=HKCUSH[(e.thrown*2+(e.a.name==='Daimon'?1:0))%HKCUSH.length];ROOM.hk.proj=(ROOM.hk.proj||[]).concat({x0:e.x+6,y0:e.y-26,x1:tg.x,y1:tg.y-24,t0:T});e.thrown++}
    if(u>9)e.scP='back';return}
  // back home: Olya to her spot on the sofa, Daimon hands control back and walks to his seat
  if(e.a.name!=='Teresa'||!e.sitT){e.ovr=null;e.scP=null;e.hmov=false;return}
  if(hkWalk(e,{x:190,y:148},dt,55)){e.ovr=null;e.scP=null;e.hmov=false}}
function hkScoldDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y);
  if(e.hmov){person(e.a,x,y,Math.floor(t*10+e.a.ph)%2,(e.dir||1)<0,2,'walk',t);return}
  person(e.a,x,y,0,false,2,'scold',t+(e.a.name==='Daimon'?.07:0));
  const ofs=e.a.name==='Daimon'?.7:0,u=T-(e.scT||T)+ofs,k=Math.floor(u/1.4)%3;
  if((u%1.4)<1.15){if(e.round===2&&k!==1)vomitBubble(x-4,y-46);else bubble(x-3,y-44,k===1?'nosmoke':'curse')}}
