/* Rooms: CX — the interactive layer (plan from Obsidian «Будиночки/CX», approved 18.12).
   Rule (same as Dog Experts): when an object has two reactions, the first is on a single click and the second on a double click (cxTap).
   Lasting state (LED mode, neon colour, TV power, plant growth, cans in the fridge, poster era, canvas design…) lives in fxOf('qc').cx,
   so it survives leaving the house; short animations live in CXS and are cleared on every new visit.
   Hooks used from other files: cxBG/CXFURN/CXLIGHTS (rooms/cx.js), Bobert & Ashley draws (rooms/stations.js, cx.js),
   ROOMDEF.qc.{clicks,fg,treeClick,nod,turned} (rooms/registry.js → rooms/gathering.js, features/clicks.js), a.cxCalled (gathering.js).
   Everything here is prefixed cx/CX (classic scripts share one global scope). */
'use strict';

/* ---------- state & helpers ---------- */
const CXS={room:null};
function cxs(){if(CXS.room!==ROOM){for(const k of Object.keys(CXS))delete CXS[k];CXS.room=ROOM}return CXS}
function cxf(){const f=fxOf('qc');if(!f.cx)f.cx={led:0,neon:0,curt:0,curtN:0,tvOff:false,photo:false,water:0,cans:7,era:0,pbn:0};return f.cx}
// seconds since animation k started (CXS[k].t0), or -1 when it isn't running
function cxAgo(k,len){const d=cxs()[k];if(!d)return-1;const u=T-d.t0;return u>=0&&u<len?u:-1}
const cxHere=()=>!!(ROOM&&ROOM.h.id==='qc'&&mode==='inside');
// one reaction on a single click, another on a double click (the single one waits a moment to be sure)
const CXTAPS={};
function cxTap(key,one,two){if(CXTAPS[key]){clearTimeout(CXTAPS[key]);CXTAPS[key]=0;two();return}
  CXTAPS[key]=setTimeout(()=>{CXTAPS[key]=0;if(cxHere())one()},280)}
function cxEnt(n){return ROOM&&ROOM.h.id==='qc'?ROOM.list.find(e=>e.a.name===n&&!e.out)||null:null}
// at home, at the usual spot, not busy with a scene
function cxAtHome(n){const e=cxEnt(n);return e&&e.st&&e.seated&&!e.ovr&&!e.party&&!e.pback?e:null}
const cxTop=e=>{const b=e.box||[e.x-7,e.y-30,e.x+7,e.y];return[(b[0]+b[2])/2,b[1]-3]};
const cxSp=(k,txt,x,y,d=2.6)=>speak('cx-'+k,txt,x,y,d);
function cxSay(n,txt,d=2.6){const e=cxEnt(n);if(!e)return false;const [x,y]=cxTop(e);cxSp('p-'+n,txt,x,y,d);return true}
const cxMusic=()=>!!(fxOf('qc').music||(typeof vnAny==='function'&&vnAny()));
const cxLana=()=>typeof VN!=='undefined'&&VN.end>T&&VN.mode===0;
const cxSwift=()=>typeof VN!=='undefined'&&VN.end>T&&VN.mode===1;
const cxPick=a=>a[Math.floor(Math.random()*a.length)];
function cxLine(x0,y0,x1,y1,c,w=1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++){const v=n?i/n:0;R(Math.round(lerp(x0,x1,v)),Math.round(lerp(y0,y1,v)),w,w,c)}}
// small letters for the poster, the sock labels and the neon "2027"
Object.assign(PF,{C:["###","#..","#..","#..","###"],X:["#.#","#.#",".#.","#.#","#.#"],U:["#.#","#.#","#.#","#.#","###"],V:["#.#","#.#","#.#","#.#",".#."],M:["#.#","###","###","#.#","#.#"],
  '2':["###","..#","###","#..","###"],'0':["###","#.#","#.#","#.#","###"],'6':["###","#..","###","#.#","###"],'7':["###","..#",".#.",".#.",".#."]});

/* ---------- synthesised sounds (silent until the visitor turns the sound on) ---------- */
const cxsnd={
  vroom(){if(!SND.on)return;const C=SND.ctx,t0=now(),o=C.createOscillator(),g=C.createGain(),f=C.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(90,t0);
    o.frequency.exponentialRampToValueAtTime(260,t0+.6);o.frequency.exponentialRampToValueAtTime(150,t0+1.2);f.type='lowpass';f.frequency.value=900;env(g,t0,.05,.08,1.2);o.connect(f);f.connect(g);g.connect(SND.master);o.start(t0);o.stop(t0+1.4)},
  thump(w=0){tone(55,.3,'sine',.35,w);tone(110,.12,'triangle',.08,w)},
  beat(len){for(let i=0;i*.5<len;i++){const w=i*.5;tone(60,.18,'sine',.3,w);noise(.03,.04,'highpass',7000,1,w+.25);if(i%2)noise(.1,.08,'bandpass',1800,1,w)}},
  note(f,w=0,v=.08){tone(f,.9,'sine',v,w);tone(f*2,.5,'sine',v*.3,w);tone(f*3.01,.25,'sine',v*.12,w)},
  pluck(f,w=0,v=.07){tone(f,.6,'triangle',v,w);tone(f*2,.25,'sine',v*.3,w)},
  tune(len){const N=[523,659,784,659,587,698,880,698,523,659,784,1047];for(let i=0;i*.22<len;i++)tone(N[i%N.length],.18,'square',.03,i*.22)},
  fizz(){noise(.9,.1,'highpass',3000,.7);for(let i=0;i<10;i++)tone(2000+Math.random()*2500,.03,'sine',.03,Math.random()*.8)},
  boing(){if(!SND.on)return;const C=SND.ctx,t0=now(),o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.setValueAtTime(180,t0);
    o.frequency.exponentialRampToValueAtTime(520,t0+.15);o.frequency.exponentialRampToValueAtTime(240,t0+.35);env(g,t0,.01,.15,.35);o.connect(g);g.connect(SND.master);o.start(t0);o.stop(t0+.45)},
  buzz(){tone(120,.25,'sawtooth',.04);noise(.2,.05,'bandpass',3000,2)}};

/* ---------- people: nodding, jumping and turning round (hooks from gathering.js) ---------- */
function cxNod(e,t){
  if(cxParty()>=0)return-Math.round(Math.abs(Math.sin(t*6+e.a.ph*3))*3);
  if(cxAgo('bass',5)>=0)return Math.round(Math.abs(Math.sin(t*7.3)));
  const hu=cxAgo('hop',.5);if(hu>=0&&e.a.name==='Bobert')return-Math.round(Math.sin(hu/.5*Math.PI)*6);
  const n=cxs().nod;if(n&&n[e.a.name]&&T<n[e.a.name])return Math.round(Math.abs(Math.sin(t*9)));return 0}
function cxNodFor(n,len=2){const d=cxs();(d.nod||(d.nod={}))[n]=T+len}
// someone on the sofa turns round to look at us (the sofa back hides the lower half)
function cxTurned(e){const d=cxs().turn;return!!(d&&cxAgo('turn',2.6)>=0&&e.a.name===d.n)}

/* ---------- room shake (BASS BOOST, the party) ---------- */
function cxShake(t){const bu=cxAgo('bass',5),pu=cxParty();
  if(bu>=0&&(bu%.43)<.12)return[Math.sin(t*90)>0?1:-1,Math.sin(t*70)>0?1:0];
  if(pu>=0&&(pu%.5)<.08)return[0,1];return null}

/* ---------- 1. the giant can: foam + "Япі!" / DJ mode ---------- */
const DJLEN=10;
const cxDJ=()=>cxAgo('dj',DJLEN)>=0;
function canFoam(){const d=cxs();d.foam={t0:T};dsnd.psh();cxsnd.fizz();const b=cxAtHome('Bobert');
  if(b){d.hop={t0:T};b.yapiT=T;b.yapiAt=T+8+Math.random()*7;speak('yapi','Япі! 🥳',CAN.x,CAN.top-30,1.8)}else cxSp('can','Пшшш! 🥤',CAN.x,CAN.top-34,1.6)}
function djStart(){const d=cxs();if(cxDJ())return;if(!cxAtHome('Bobert')){cxSp('can','Міші зараз немає на банці 🎧',CAN.x,CAN.top-34,2);return}
  d.dj={t0:T};cxsnd.beat(DJLEN);for(const w of [1.5,4,6.5,8.5])setTimeout(()=>{if(cxHere()&&cxDJ())dsnd.scratch()},w*1000);speak('yapi','DJ Міша в ефірі! 🎧',CAN.x,CAN.top-38,2.4)}
function cxFoam(){const u=cxAgo('foam',1.4);if(u<0)return;
  for(let i=0;i<22;i++){const a=-Math.PI/2+(((i*37)%21)/21-.5)*1.1,v=26+(i*13)%20,x=CAN.x+Math.cos(a)*v*u,y=CAN.top-1+Math.sin(a)*v*u+60*u*u;if(y>CAN.base)continue;
    S.globalAlpha=cl(1.4-u,0,1);Rh(x,y,i%3?1:1.5,i%3?1:1.5,i%4?'#ffffff':'#bfe6ff');S.globalAlpha=1}
  if(u<.8){S.globalAlpha=.8*(1-u/.8);disc(CAN.x,CAN.top-1,3,'#ffffff');S.globalAlpha=1}}
// Bobert's look while DJing (or partying) and during the guitar solo; true = drawn here
function cxBobertDraw(e,t){const a=e.a,x=CAN.x,top=CAN.top;
  if(cxDJ()||cxParty()>=0){const k=Math.floor(t*6)%4,j=Math.round(Math.abs(Math.sin(t*Math.PI*2))*2);
    person(a,x,top+1-j,0,k>1,2,k%2?'give':'tap',t);
    for(let i=0;i<4;i++){const ph=(t*.7+i/4)%1;S.globalAlpha=1-ph;const nx=x+Math.sin(ph*6+i)*10,ny=top-30-ph*24;R(nx,ny,2,2,['#ff8cc4','#7bdff2','#ffd166','#9ad14f'][i]);R(nx+2,ny-5,1,6,['#ff8cc4','#7bdff2','#ffd166','#9ad14f'][i])}S.globalAlpha=1;
    return true}
  const su=cxAgo('solo',7);if(su>=0){personFront(a,x,top,t,null);
    const sx=x+4,sy=top-6,st=Math.floor(t*8)%2;cxLine(sx-2,sy-2,x-11,top-16,'#5a3a22',2);R(x-13,top-18,3,3,'#3a2618');disc(sx,sy,4,'#8a4010');disc(sx,sy,3,'#c8641a');disc(sx,sy,1,'#2a1a10');
    R(sx+3,sy-3+st,2,2,a.skin);
    for(let i=0;i<4;i++){const ph=(t*.8+i/4)%1;S.globalAlpha=1-ph;const nx=x+10+Math.sin(ph*7+i)*5,ny=top-22-ph*26;R(nx,ny,2,2,'#ffd166');R(nx+2,ny-5,1,6,'#ffd166');S.globalAlpha=1}
    return true}
  return false}

/* ---------- 2. TV: next scene / power off with a CRT collapse, Taylor turns round ---------- */
function tvPower(){const f=cxf(),d=cxs();f.tvOff=!f.tvOff;d.tvA={t0:T,off:f.tvOff};tone(f.tvOff?220:440,.15,'square',.05);
  const tl=cxEnt('Taylor');if(tl){if(tl.seat&&tl.seat.back)d.turn={t0:T,n:'Taylor'};setTimeout(()=>{if(cxHere())cxSay('Taylor',f.tvOff?'Гей! Я ж дивилася! 😤':'О, нарешті! 📺',2.4)},450)}}
function tvClick1(){if(cxf().tvOff){cxSp('tv','Телевізор вимкнено. Двічі клацни, щоб увімкнути 📺',202,72,2.2);return}const fx=curFx();fx.ch=(fx.ch||0)+1;sfx.click()}
// called first thing from tvScreen(); true = it drew the screen itself
function cxTvOverride(){const f=cxf(),u=cxAgo('tvA',.5),x=TVX,y=TVY,w=TVW,h=TVH;
  if(u<0&&!f.tvOff)return false;
  const blank=()=>{R(x,y,w,h,'#07070b');S.globalAlpha=.06;for(let k=0;k<10;k++)Rh(x+4+k,y+1+k,.5,1,'#ffffff');S.globalAlpha=1};
  if(u<0){blank();return true}
  const p=cxs().tvA.off?u/.5:1-u/.5;if(p<.05)return false;   // p: 0 = full picture … 1 = a dot
  blank();const lh=Math.max(.5,h*(1-cl(p*2,0,1))),lw=w*(1-cl(p*2-1,0,1));
  if(lw>.5){S.globalAlpha=.92;Rh(x+(w-lw)/2,y+(h-lh)/2,lw,lh,'#e8f0ff');S.globalAlpha=1}return true}

/* ---------- 3. speaker: snippet / BASS BOOST ---------- */
function bassStart(){if(cxAgo('bass',5)>=0)return;cxs().bass={t0:T};for(let i=0;i<12;i++)cxsnd.thump(i*.43);cxSp('sp','BASS BOOST! 🔊',260,92,1.8)}
const cxCarHop=(r,k)=>cxAgo('bass',5)>=0||cxParty()>=0?Math.round(Math.abs(Math.sin(T*14+k*1.3+r))*2):0;
const cxRecWob=i=>cxAgo('bass',5)>=0?.012*Math.sin(T*20+i*2):0;

/* ---------- 4. neon "CX": lights / colour + a glitch that shows "2027" ---------- */
const NEONC=['#6fdc8c','#ff8cc4','#7bdff2'],NEONK=['#e6fff0','#ffe6f2','#e6fbff'],NEONN=['💚 Зелений','💗 Рожевий','💙 Блакитний','🌈 Веселка'];
const NEON27={'2':["####","...#","####","#...","####"],'0':["####","#..#","#..#","#..#","####"],'7':["####","...#","..#.",".#..",".#.."]};
function cxNeonCol(t,i=0){if(cxSwift())return'#c79bff';if(cxParty()>=0||cxf().neon===3)return`hsl(${Math.round(t*120+i*60)%360},85%,65%)`;return NEONC[cxf().neon]}
function neonNext(){const f=cxf();f.neon=(f.neon+1)%4;cxs().glitch={t0:T};cxsnd.buzz();cxSp('neon',NEONN[f.neon],274,38,1.4)}
function cxNeon(t){const gu=cxAgo('glitch',1.3),two=gu>=.25&&gu<1.05,word=two?'2027':'CX',cell=two?2:3,step=two?11:15,x0=two?252:260;
  let g=.8+.2*Math.sin(t*2.6)*Math.sin(t*1.1);if(gu>=0&&(gu<.25||gu>1.05))g=Math.floor(gu*30)%2?.15:1;
  const each=(fn)=>{let lx=x0,i=0;for(const ch of word){const G=two?NEON27[ch]:NEONCX[ch];for(let r=0;r<5;r++)for(let c=0;c<4;c++)if(G[r][c]==='#')fn(lx+c*cell,48+r*cell,i);lx+=step;i++}};
  wallShadow(()=>each((x,y)=>R(x,y,cell,cell,'#000')));
  S.globalAlpha=.18*g;disc(274,56,18,cxNeonCol(t));S.globalAlpha=g;each((x,y,i)=>R(x,y,cell,cell,cxNeonCol(t,i)));
  S.globalAlpha=g;each((x,y)=>Rh(x+1,y+1,1,1,cxf().neon<3&&!cxSwift()?NEONK[cxf().neon]:'#ffffff'));S.globalAlpha=1}

/* ---------- 6. window: weather / a snowball splats on the glass ---------- */
function splat(){const d=cxs();if(cxAgo('splat',7)>=0)return;d.splat={t0:T,x:94+Math.random()*44,y:46+Math.random()*22};dsnd.slap();
  setTimeout(()=>{if(!cxHere())return;const L=roomPresent();if(L.length){const [x,y]=cxTop(cxPick(L));cxSp('splat','Хто це був?! 😠',x,y,2.4)}},500)}
function cxSplat(){const u=cxAgo('splat',7);if(u<0)return;const s=cxs().splat,a=u<5?1:1-(u-5)/2,slide=Math.min(u*2.6,20),x=Math.round(s.x),y=Math.round(Math.min(88,s.y+slide));
  S.globalAlpha=a*.55;R(x-1,Math.round(s.y),3,y-Math.round(s.y),'#e6eefc');S.globalAlpha=a;
  if(u<.25){disc(x,Math.round(s.y),4,'#f4f8ff');for(const [dx,dy] of [[-6,-2],[5,-3],[-4,4],[6,3],[0,-6]])R(x+dx,Math.round(s.y)+dy,1,1,'#ffffff')}
  disc(x,y,2,'#f4f8ff');R(x-1,y-1,1,1,'#ffffff');S.globalAlpha=1}

/* ---------- 7. tree: the party / garland modes ---------- */
function cxTreeClick(){cxTap('tree',treeParty,()=>{cycleTree();const p=ROOM&&ROOM.treePos;if(p)cxSp('tree',['✨ Мерехтіння','🏃 Біжучі вогні','🌟 Тепле золото','🌈 Веселка'][curFx().tree],p.x,p.y-p.h-8,1.6)})}

/* ---------- 8. pink mat: pilates / the plank challenge with a 30 s timer ---------- */
function plankClick(){const e=ROOM&&ROOM.list.find(q=>q.a.name==='Ashley'&&!q.out&&q.st);
  if(!e){say('Ешлі зараз немає вдома 🧘‍♀️',124,128);return}
  if(e.ovr===cxPlank){e.plEnd=true;return}
  if(e.ovr===ashPilates){cxSp('mat','Ешлі зараз на пілатесі 🧘‍♀️',124,120,1.8);return}
  if(!e.seated||e.ovr){say('Ешлі ще не дійшла 🙂',124,128);return}
  e.ovr=cxPlank;e.ovrDraw=cxPlankDraw;e.pl='go';e.pil='plank';e.plEnd=false;sfx.chime()}
function cxPlank(e,dt){
  if(e.pl==='go'){if(hkWalk(e,{x:100,y:147},dt,45)){e.pl='hold';e.plT=T;e.plS=-1;speak('ashley','Челендж «планка»! ⏱️',124,104,2)}return}
  if(e.pl==='hold'){e.hmov=false;const s=Math.floor(T-e.plT);if(s!==e.plS&&s>=2){e.plS=s;speak('ashley','⏱️ 0:'+String(Math.min(s,30)).padStart(2,'0'),124,108,1.1)}
    if(T-e.plT>=30){e.pl='back';speak('ashley','Є! 💪',124,104,2.2);burst(120,128);sfx.chime()}else if(e.plEnd){e.pl='back';speak('ashley','Наступного разу всі 30 с! 😅',124,104,2)}return}
  if(e.pl==='back'&&hkWalk(e,{x:e.st.x,y:e.st.y},dt,45)){e.ovr=null;e.ovrDraw=null;e.pl=null;e.pil=null;e.hmov=false}}
function cxPlankDraw(e,t){if(e.pl!=='hold'){person(e.a,Math.round(e.x),Math.round(e.y),e.hmov?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?'walk':'idle',t);return}
  const keep=OVR;OVR='#1b1424';FINE=true;for(const [ox,oy] of [[-.5,0],[.5,0],[0,-.5],[0,.5]])plankFig(e.a,t,ox,oy);FINE=false;OVR=keep;plankFig(e.a,t,0,0)}
// a plank on the mat, head to the left, on the forearms; the body trembles a little
function plankFig(a,t,ox,oy){const G=138,sh=Math.sin(t*9)*.3,L=(x0,y0,x1,y1,c,w)=>cxLine(x0+ox,y0+oy,x1+ox,y1+oy,c,w);
  L(110,G-7+sh,124,G-5,a.coat,4);L(125,G-4,136,G-1,'#2e2b45',3);R(136+ox,G-1+oy,3,2,'#141018');
  L(110,G-5,110,G+1,a.coat,2);L(110,G+1,116,G+1,a.coat,2);R(116+ox,G+1+oy,2,2,a.skin);
  R(103+ox,G-10+sh+oy,6,5,a.skin);R(102+ox,G-11+sh+oy,7,2,a.hair);R(102+ox,G-9+sh+oy,2,3,a.hair);R(105+ox,G-8+sh+oy,1,1,'#2a1d14')}

/* ---------- 9. HOT WHEELS: one car drives out and back / a race on an orange track ---------- */
const carsHit=(x,y)=>{const xx=Math.min(x,372);return x>=318&&x<=378&&y>=wy(xx,.22)&&y<=wy(xx,.76)};
function carRun(){const d=cxs();if(cxAgo('car',4.8)>=0)return;const k=Math.floor(Math.random()*5);d.car={t0:T,r:3,k,col:CAR_COL[(3*5+k)%CAR_COL.length]};cxsnd.vroom()}
const cxCarHidden=(r,k)=>{const c=cxs().car;return cxAgo('car',4.8)>=0&&c.r===r&&c.k===k};
// shelf → floor → crashes into the yellow pouf → back to the shelf
function carPos(u,c){const x0=325+c.k*9.5+3,sx=x0+sideOff(x0,6),sy=wy(x0,.73)-2,fx=sx-8,fy=172,px=198,py=204;
  if(u<.5){const v=u/.5;return{x:lerp(sx,fx,v),y:lerp(sy,fy,v)-Math.sin(v*Math.PI)*8,dir:-1,s:1+v*.4}}
  if(u<2){const v=ez((u-.5)/1.5);return{x:lerp(fx,px,v),y:lerp(fy,py,v),dir:-1,s:1.4+v*.6}}
  if(u<2.6){const v=(u-2)/.6;return{x:px+Math.sin(v*Math.PI)*4,y:py-Math.sin(v*Math.PI)*3,dir:-1,s:2}}
  if(u<4.2){const v=ez((u-2.6)/1.6);return{x:lerp(px,fx,v),y:lerp(py,fy,v),dir:1,s:2-v*.6}}
  const v=(u-4.2)/.6;return{x:lerp(fx,sx,v),y:lerp(fy,sy,v)-Math.sin(v*Math.PI)*8,dir:1,s:1.4-v*.4}}
function cxCarY(){const u=cxAgo('car',4.8);return u<0?-1:carPos(u,cxs().car).y}
function drawCar(x,y,col,dir,s){const P=(dx,dy,w,h,c)=>R(Math.round(x+(dir<0?-dx-w:dx)*s),Math.round(y+dy*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)),c);
  P(-3,-3,7,2,col);P(-1,-4,3,1,col);P(0,-4,2,1,'#bfe6ff');P(-3,-1,2,1,'#111111');P(2,-1,2,1,'#111111');P(3,-3,1,1,'#fff6c2')}
function cxCarDraw(){const u=cxAgo('car',4.8);if(u<0)return;const c=cxs().car,p=carPos(u,c);
  if(u>=2&&!c.hit){c.hit=1;cxs().pouf1={t0:T};dsnd.slap();cxSp('car','Бам! 💥',198,178,1.2)}
  if(u>.5&&u<4.2){S.globalAlpha=.3;R(Math.round(p.x)-4*p.s,Math.round(p.y),8*p.s,1,'#000');S.globalAlpha=1}
  drawCar(p.x,p.y,c.col,p.dir,p.s);if(u>2&&u<2.6)for(let i=0;i<3;i++)Rh(p.x-6+i*3,p.y-10-Math.sin((u-2)*8+i)*2,1,1,'#ffd166')}
function raceStart(){const d=cxs();if(cxAgo('race',8)>=0)return;const a=Math.floor(Math.random()*5);d.race={t0:T,c:[CAR_COL[a],CAR_COL[(a+2)%5+5]],win:Math.random()<.5?0:1};
  cxsnd.vroom();setTimeout(()=>{if(cxHere())cxsnd.vroom()},900)}
function cxRace(t){const u=cxAgo('race',8);if(u<0)return;const r=cxs().race,X0=362,X1=200,k=u<.8?u/.8:u>7.2?1-(u-7.2)/.8:1,xe=lerp(X0,X1,k);
  for(let x=Math.round(xe);x<=X0;x++){R(x,202,1,12,'#ff7a1a');R(x,202,1,1,'#ffb066');R(x,213,1,1,'#c85a10');if(x%6<3)R(x,207,1,1,'#ffd08a')}
  if(k<1)return;
  for(let yy=202;yy<214;yy++)for(let xx=0;xx<3;xx++)R(X1+xx,yy,1,1,(xx+yy)%2?'#ffffff':'#1a1414');                       // finish line
  const ru=u-1,P=[0,1].map(i=>ez(cl(ru/(i===r.win?2.3:2.8),0,1)));
  [0,1].forEach(i=>{const x=lerp(X0-6,X1+6,P[i]),y=i?213:207;drawCar(x,y,r.c[i],-1,2)});
  if(P[r.win]>=1){const x=Math.round(X1+6),y=r.win?213:207;R(x-1,y-22,1,14,'#3a2618');for(let yy=0;yy<4;yy++)for(let xx=0;xx<6;xx++)R(x+xx,y-22+yy,1,1,(xx+yy)%2?'#ffffff':'#1a1414');
    if(!r.said){r.said=1;sfx.chime();if(cxAtHome('Bobert'))speak('yapi','Йіппііі! 🏁',CAN.x,CAN.top-30,2);else cxSp('race','🏁 Фініш!',X1+10,182,1.6)}}}

/* ---------- 11. the door: bells on the wreath / Lisa runs in and tells Misha and Taylor some news ---------- */
function cxBells(){if(cxAgo('wreath',1.8)>=0)return;cxs().wreath={t0:T};dsnd.bells()}
function cxDoorFX(){if(!ROOM||ROOM.h.id!=='qc'||!doorShut())return;const w=cxAgo('wreath',1.8);
  for(const [k,bx] of [[0,WREATH.x-3],[1,WREATH.x+3]]){const sw=w>=0?Math.sin(w*14+k*1.5)*(1-w/1.8)*2:0,x=Math.round(bx+sw),y=WREATH.y+8;R(x,y-2,1,2,'#c62a3a');R(x-1,y,3,2,'#e9c15c');R(x-1,y,1,1,'#fff1b0');R(x,y+2,1,1,'#b8862a')}}
const LZ1=['Слухай, Міша, ти не повіриш! 😱','І тут вона мені каже…','А я їй: «Та ну!» 🙈','Коротше, жесть! 🤯'];
const LZ2=['Тейлор, Тейлор! Зараз розкажу! 🗣️','Уявляєш, що сталося?! 😲','От і Міша підтвердить!','Отакі новини! 🤭'];
const LZPOUF=2;   // Lisa sits on the pink pouf next to the can
function lisaStart(){const d=cxs();if(d.lz){cxSp('door','Ліза вже тут 😄',WREATH.x,WREATH.y-12,1.6);return}
  if(!doorShut()){cxSp('door','Двері вже відчинені 🙂',WREATH.x,WREATH.y-12,1.4);return}
  const a=AGENTS.find(q=>q.name==='Lisa');if(!a||a.hkCalled){cxSp('door','Ліза зараз зайнята 🙃',WREATH.x,WREATH.y-12,1.6);return}
  dsnd.knock();cxSp('door','Тук-тук! 🚪',WREATH.x,WREATH.y-12,1.2);d.lz={t0:T,ph:'come'};
  setTimeout(()=>{if(cxHere()&&cxs().lz)cxCallLisa(a)},700)}
// brings Lisa into the CX house (like the hookah invite in hookah.js)
function cxCallLisa(a){const here=ROOM.list.find(e=>e.a===a&&!e.out);a.cxCalled=true;
  if(here){here.ovr=cxLisaStep;here.ovrDraw=cxLisaDraw;here.seat=null;here.st=null;here.lz=null;a.busy=true;a.stay=999;return}
  const sc=SCENES.filter(s=>s.ag.includes(a)||s.helper===a);
  for(const s of sc){for(const b of [...s.ag,...(s.helper?[s.helper]:[])])if(b!==a)releaseAgent(b);if(s.dog)releaseDog(s.dog)}
  SCENES=SCENES.filter(s=>!sc.includes(s));releaseAgent(a);a.q=[];a.cur=null;a.state='in';a.house='qc';a.busy=true;a.stay=999;a.cxCalled=true}
function cxLisaLeave(e){const a=e.a;a.cxCalled=false;a.cur=null;a.q=[{k:'exit'},...home(a)];a.busy=true}
function cxLisaStep(e,dt){const g=cxs().lz,P=POUFS[LZPOUF];if(!e.lz)e.lz='go';
  if(!g&&e.lz!=='bye'){e.lz='bye';cxLisaLeave(e);return}
  if(e.lz==='go'){if(hkWalk(e,{x:P.x-14,y:P.y+1},dt,70)){e.lz='sit';e.x=P.x;e.y=P.y-1.4;g.ph='tell1';g.t1=T;g.k=-1}return}
  if(e.lz==='walk'){if(hkWalk(e,g.spotL,dt,55)){e.lz='stand';e.dir=1}return}
  e.hmov=false}
function cxLisaDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y),g=cxs().lz,talk=g&&(g.ph==='tell1'||g.ph==='tell2'),k=Math.floor(t*3)%2;
  if(e.lz==='sit'){const P=POUFS[LZPOUF],yb=P.y-8;person(e.a,P.x,yb,0,false,2,talk&&k?'pat':'sit',t);R(P.x+4,yb,2,6,'#2e2b45');R(P.x+4,yb+6,4,2,'#141018');return}
  if(e.hmov){person(e.a,x,y,Math.floor(t*12+e.a.ph)%2,(e.dir||1)<0,2,'walk',t);return}
  person(e.a,x,y,0,(e.dir||1)<0,2,talk?(k?'give':'scold'):'idle',t)}
// Misha follows Lisa to Taylor and comes back to his can afterwards
function cxMishaStep(e,dt){const g=cxs().lz;if(!g&&e.ms!=='back')e.ms='back';
  if(e.ms==='walk'){if(hkWalk(e,g.spotM,dt,55)){e.ms='stand';e.dir=-1}return}
  if(e.ms==='back'){if(hkWalk(e,{x:e.st.x,y:e.st.y},dt,60)){e.ovr=null;e.ovrDraw=null;e.ms=null;e.hmov=false;e.stT=null}return}
  e.hmov=false}
function cxWalkerDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y)+(e.hmov?0:cxNod(e,t));person(e.a,x,y,e.hmov?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?'walk':'idle',t)}
function lisaTick(){const d=cxs(),g=d.lz;if(!g)return;const L=ROOM.list.find(e=>e.a.name==='Lisa'&&!e.out&&e.ovr===cxLisaStep);
  if(g.ph==='come'){if(T-g.t0>14&&!L)d.lz=null;return}
  if(!L){d.lz=null;return}
  const M=cxEnt('Bobert');
  if(g.ph==='tell1'){const s=Math.floor((T-g.t1)/2.2);if(s===g.k)return;g.k=s;
    if(s<4){cxSp('lisa',LZ1[s],L.x,L.y-40,2.1);if(M){cxNodFor('Bobert');if(s%2===1&&cxAtHome('Bobert'))speak('yapi',cxPick(['Ага! 👍','Так-так!','Згоден! 💯','Точно!']),CAN.x,CAN.top-30,1.6)}return}
    const tl=cxEnt('Taylor');if(!tl||!tl.seated||!tl.seat){g.ph='bye';return}
    const tx=tl.seat.x,ty=tl.seat.back?146:tl.seat.key+3;g.tx=tx;g.spotL={x:tx-15,y:ty};g.spotM={x:tx+15,y:ty};g.ph='walk';g.tw=T;L.lz='walk';
    if(M&&M.st&&!M.ovr&&!M.party&&!M.pback){M.ovr=cxMishaStep;M.ovrDraw=cxWalkerDraw;M.ms='walk';M.x=CAN.x-12;M.y=CAN.base+3}
    return}
  if(g.ph==='walk'){const ok=L.lz==='stand'&&(!M||M.ovr!==cxMishaStep||M.ms==='stand');if(ok||T-g.tw>9){g.ph='tell2';g.t2=T;g.k=-1}return}
  if(g.ph==='tell2'){const s=Math.floor((T-g.t2)/2.2);if(s===g.k)return;g.k=s;const tl=cxEnt('Taylor');
    if(s<4){cxSp('lisa',LZ2[s],L.x,L.y-44,2.1);if(tl){cxNodFor('Taylor');if(s%2===1&&tl.seat)cxSp('p-Taylor',cxPick(['Так-так! 👍','Ого! 😮','Згоден!','Ага-ага!']),tl.seat.x,tl.seat.sy-34,1.6)}
      if(M&&M.ovr===cxMishaStep){cxNodFor('Bobert');if(s===2)cxSp('p-Bobert','Ага, все так! 👍',M.x,M.y-46,1.6)}return}
    g.ph='bye';return}
  if(g.ph==='bye'&&!g.left){g.left=1;cxSp('lisa','Ну все, побігла! 👋',L.x,L.y-44,1.8);if(M&&M.ovr===cxMishaStep)M.ms='back';
    setTimeout(()=>{if(cxHere()){const e=ROOM.list.find(q=>q.a.name==='Lisa'&&!q.out);if(e){e.lz='bye';cxLisaLeave(e)}}if(cxs().lz===g)cxs().lz=null},1200)}}

/* ---------- 12. fairy-light curtain: patterns / the lights spell "CX♥" or "2027" ---------- */
const curtHit=(x,y)=>x>=78&&x<=154&&y>=30&&y<=102&&!(x>=84&&x<=148&&y>=38&&y<=94);
const CURTN=['✨ Мерехтіння','🌊 Хвиля','🌧️ Дощ','💗 Серце'];
const CXHEART=[".#.#.","#####","#####",".###.","..#.."];
function curtClick1(){const f=cxf();f.curt=(f.curt+1)%4;sfx.click();cxSp('curt',CURTN[f.curt],116,26,1.4)}
function curtClick2(){const f=cxf();cxs().ctxt={t0:T,txt:f.curtN++%2?'2027':'CX♥'};sfx.chime()}
function curtBits(txt){const G=[];for(const ch of txt)G.push(ch==='♥'?CXHEART:PF[ch]);const w=G.reduce((s,g)=>s+g[0].length+1,-1),x0=Math.floor((19-w)/2),bits=new Set();
  let x=x0;for(const g of G){for(let r=0;r<5;r++)for(let c=0;c<g[0].length;c++)if(g[r][c]==='#')bits.add((x+c)+','+(r+3));x+=g[0].length+1}return bits}
// is the bulb in column i, row j lit? (and its colour)
function cxCurtainOn(x,y,t){const i=Math.round((x-80)/4),j=Math.round((y-34)/6),cu=cxAgo('ctxt',6);
  if(cu>=0){const d=cxs().ctxt;if(!d.bits)d.bits=curtBits(d.txt);const on=d.bits.has(i+','+j);return on?(d.txt==='2027'?'#ffd166':'#ff8cc4'):null}
  switch(cxf().curt){
    case 1:return Math.sin(t*4-i*.6)>.2?'#ffd98a':null;
    case 2:return((j-t*6+i*7.3)%12+12)%12<2.5?'#bfe6ff':null;
    case 3:{const hx=(i-9)/6,hy=-(j-5.5)/5,v=(hx*hx+hy*hy-1)**3-hx*hx*hy**3;return v<=0&&Math.sin(t*3)>-.6?'#ff8cc4':Math.sin(t*2+x*.4+y*.3)>.6?'#ffd98a':null}
    default:return Math.sin(t*2+x*.4+y*.3)>-.2?'#ffd98a':null}}

/* ---------- 13. paper star lanterns: a note each / "Jingle Bells" ---------- */
const CXLAN=[[96,36],[150,30],[236,32],[306,38]],LANF=[523.25,587.33,659.25,783.99];
const lanAt=(x,y)=>CXLAN.findIndex(([lx,ly])=>Math.abs(x-lx)<=4&&y>=ly-2&&y<=ly+11);
function lanRing(i){cxs()['lan'+i]={t0:T};cxsnd.note(LANF[i])}
function lanJingle(){if(cxAgo('jing',4.6)>=0)return;const seq=[[0,2],[.25,2],[.5,2],[1,2],[1.25,2],[1.5,2],[2,2],[2.25,3],[2.5,0],[2.75,1],[3,2]];cxs().jing={t0:T,seq};
  for(const [w,i] of seq)cxsnd.note(LANF[i],w,w===3?.1:.07)}
// how much lantern i is lit up / swinging right now
function cxLanFlash(i){let f=0;const u=cxAgo('lan'+i,1.6);if(u>=0)f=1-u/1.6;const ju=cxAgo('jing',4.6);if(ju>=0)for(const [w,k] of cxs().jing.seq)if(k===i&&ju>=w&&ju<w+.4)f=Math.max(f,1-(ju-w)/.4);return f}
function cxLanSwing(i){const u=cxAgo('lan'+i,1.6),ju=cxAgo('jing',4.6);let s=0;if(u>=0)s=Math.sin(u*9)*2*(1-u/1.6);if(ju>=0)s+=Math.sin(ju*6+i)*.8;return Math.round(s)}

/* ---------- 14. LED strip: rainbow → team green → candy cane → warm white ---------- */
const LEDN=['🌈 Веселка','💚 Командний зелений','🍭 Льодяник','🕯️ Тепле біле'];
const ledHit=(x,y)=>Math.abs(y-(yc(x)+2))<=2.5;
function ledNext(x){const f=cxf();f.led=(f.led+1)%4;sfx.click();cxSp('led',LEDN[f.led],cl(x,40,344),yc(x)+12,1.4)}
function cxLED(t){const f=cxf(),hue=(t*18)%360,boom=cxDJ()||cxParty()>=0,beat=boom&&((T*2)%1)<.35;
  const col=x=>{if(boom)return`hsl(${(Math.floor(T*4)*67+x*1.5)%360},90%,${beat?75:55}%)`;
    switch(f.led){case 1:return`hsl(140,65%,${Math.round(50+10*Math.sin(t*2+x*.05))}%)`;case 2:return Math.floor((x+t*10)/6)%2?'#e8414f':'#f5f3ef';case 3:return'#ffe2a8';default:return`hsl(${(hue+x*.6)%360},70%,60%)`}};
  for(let x=0;x<W;x++){const y=Math.round(yc(x))+1;R(x,y,1,1,col(x))}S.globalAlpha=boom&&beat?.28:.12;for(let x=0;x<W;x+=2)R(x,Math.round(yc(x))+2,2,3,col(x));S.globalAlpha=1}

/* ---------- 15. the picture on the left wall: a CSAT chart / it flips over to a team photo ---------- */
const PIC={x0:54,x1:66,v0:.3,v1:.5};
const picHit=(x,y)=>x>=52&&x<=69&&y>=wy(x,.28)&&y<=wy(x,.52);
function picClick1(){if(cxf().photo){cxSp('pic','Наша команда 💚',62,48,1.8);return}cxs().csat={t0:T};sfx.chime();cxSp('pic','CSAT 98% 📈',62,48,2.6)}
function picClick2(){const f=cxf();if(cxAgo('flip',.5)>=0)return;f.photo=!f.photo;cxs().flip={t0:T};dsnd.swoosh()}
function cxPicture(t){const fu=cxAgo('flip',.5),f=cxf();let x0=PIC.x0,x1=PIC.x1,photo=f.photo;
  if(fu>=0){const p=fu/.5,w=Math.abs(Math.cos(p*Math.PI)),c=(x0+x1)/2,hw=Math.max(1,(x1-x0)/2*w);x0=Math.round(c-hw);x1=Math.round(c+hw);if(p<.5)photo=!photo}
  const cu=cxAgo('csat',7),rise=cu<0?0:cu<1.5?ez(cu/1.5):cu<5.5?1:1-ez((cu-5.5)/1.5);
  wallPic(x0,x1,PIC.v0,PIC.v1,'#3f5f66',(xs,y,hh,u)=>photo?picPhoto(xs,y,hh,u):picGraph(xs,y,hh,u,rise))}
function picGraph(xs,y,hh,u,rise){R(xs,y,1,hh,'#f2ead8');R(xs,y+Math.round(hh*.5),1,1,'#e6dcc6');
  const v=lerp(.45+.07*Math.sin(u*11),.8-.62*u,rise);R(xs,y+Math.round(hh*v),1,2,rise>.5?'#2fa85a':'#d0202a')}
function picPhoto(xs,y,hh,u){R(xs,y,1,hh,'#cfe3f2');const k=Math.min(2,Math.floor(u*3)),lu=u*3-k,a=AGENTS.find(q=>q.name===['Bobert','Taylor','Ashley'][k]);if(!a)return;
  const Y=v=>y+Math.round(hh*v);if(lu>.1&&lu<.9)R(xs,Y(.62),1,y+hh-Y(.62),a.coat);if(lu>.25&&lu<.75){R(xs,Y(.3),1,Y(.56)-Y(.3),a.skin);R(xs,Y(.2),1,Y(.31)-Y(.2),a.hair)}}

/* ---------- 16. the plant: water it (5 times → it blooms) / it dances to the music ---------- */
const PLX=86,PLY=138;
const PLEAF=[[0,-20],[-5,-16],[4,-17],[-7,-11],[6,-12],[-2,-14],[2,-24]],PLEXTRA=[[-4,-23],[6,-21],[-8,-18],[8,-17],[0,-28]];
function waterPlant(){const f=cxf(),d=cxs();if(cxAgo('water',1.6)>=0)return;d.water={t0:T};dsnd.drip();
  setTimeout(()=>{if(!cxHere())return;if(f.water<5){f.water++;if(f.water===5){sfx.chime();cxSp('plant','Розквітла! 🌺',PLX,100,2.2)}else cxSp('plant','Полито 💧 '+f.water+'/5',PLX,100,1.4)}else cxSp('plant','Вже квітне 🌺',PLX,100,1.4)},900)}
function plantDance(){if(!cxMusic()){cxSp('plant','Увімкни музику, і я затанцюю 🎵',PLX,100,2.2);return}cxs().dance={t0:T};cxsnd.boing()}
function cxPlant(t){const f=cxf(),x=PLX,y=PLY,du=cxAgo('dance',6),dn=du>=0&&cxMusic(),sw=ly=>dn?Math.round(Math.sin(du*7)*(-ly/24)*2.5):0;
  R(x-4,y-8,9,8,'#a0522d');R(x-4,y-8,9,2,'#7a3b22');
  const L=PLEAF.concat(PLEXTRA.slice(0,Math.min(f.water,5)));
  for(const [lx,ly] of L)R(x+lx-1+sw(ly),y+ly,3,5,'#5fa36a');for(const [lx,ly] of L)R(x+lx+sw(ly+5),y+ly+5,1,3,'#3c6e48');
  if(f.water>=5)for(const [lx,ly] of [[0,-28],[-4,-23],[6,-21]]){const cx=x+lx+sw(ly),cy=y+ly+1;R(cx-2,cy,5,1,'#d0202a');R(cx,cy-2,1,5,'#d0202a');R(cx-1,cy-1,3,3,'#e8414f');R(cx,cy,1,1,'#ffd166')}
  const wu=cxAgo('water',1.6);if(wu>=0){const cx=x+10,cy=y-38;R(cx,cy,9,6,'#7bdff2');R(cx,cy,9,1,'#bfe6ff');R(cx-5,cy+1,5,1,'#7bdff2');R(cx-6,cy+1,1,2,'#5ab8d8');R(cx+9,cy+1,2,4,'#5ab8d8');
    if(wu>.3)for(let i=0;i<6;i++){const p=(wu*2+i/6)%1;Rh(cx-6-i%3,cy+3+p*14,.5,1,'#bfe6ff')}}}

/* ---------- 17. sofa: the cushion hops / a pillow fight ---------- */
function pillowToss(){if(cxAgo('pf',5)>=0||cxAgo('ptoss',.9)>=0)return;cxs().ptoss={t0:T};cxsnd.boing()}
function cxPillow(){if(cxAgo('pf',5)>=0)return{hide:true};const u=cxAgo('ptoss',.9);return{dy:u<0?0:-Math.round(Math.sin(u/.9*Math.PI)*16)}}
function pillowFight(){const d=cxs();if(cxAgo('pf',5)>=0)return;const S2=ROOM.list.filter(e=>!e.out&&e.seated&&e.seat&&e.seat.back).sort((p,q)=>p.seat.x-q.seat.x);
  if(S2.length<2){cxSp('sofa',S2.length?'Нема з ким битися подушками 🙃':'На дивані нікого 🛋️',202,140,2);return}
  const A=S2.find(e=>e.a.name==='Taylor')||S2[0],B=S2.find(e=>e!==A);d.pf={t0:T,A,B,hits:0};cxsnd.boing()}
function cxPillowFly(){const u=cxAgo('pf',5);if(u<0)return;const d=cxs().pf;if(!d.A.seat||!d.B.seat||d.A.out||d.B.out){cxs().pf=null;return}const ex=e=>e.seat.x,ey=e=>e.seat.sy-20;
  const leg=Math.floor(u),v=u%1,from=leg%2?d.B:d.A,to=leg%2?d.A:d.B,x=lerp(ex(from),ex(to),v),y=lerp(ey(from),ey(to),v)-Math.sin(v*Math.PI)*12;
  if(leg>d.hits){d.hits=leg;cxSp('pf'+(leg%2),cxPick(['Ха-ха! 😂','Тримай! 🛋️','Ой! 😆']),ex(from),ey(from)-16,.9);noise(.08,.15,'lowpass',500,1)}
  R(Math.round(x)-6,Math.round(y)-3,12,6,'#c86b8a');for(let k=-2;k<3;k+=2)R(Math.round(x)-6,Math.round(y)+k,12,1,'#e9dcc3')}

/* ---------- 18. poufs: one hops and rolls aside / 27. musical chairs ---------- */
const POUFS=[{x:140,y:208,c:'#6fdc8c',cd:'#2f8a5a'},{x:186,y:208,c:'#f0c64a',cd:'#b8862a'},{x:270,y:188,c:'#ff8cc4',cd:'#c8507e'}];
const poufAt=(x,y)=>POUFS.findIndex(p=>Math.abs(x-p.x)<=11&&y>=p.y-13&&y<=p.y+1);
function poufHop(i){const P=POUFS[i],who=ROOM.list.find(e=>!e.out&&((e.seated&&e.seat&&e.seat.side&&e.seat.x===P.x)||(i===LZPOUF&&e.lz==='sit')||(e.mc==='sit'&&e.mcSeat===i)));
  if(who){const [x,y]=cxTop(who);cxSp('pouf','Ей, я тут сиджу! 😅',x,y,1.6);return}if(cxAgo('pouf'+i,1.4)>=0)return;cxs()['pouf'+i]={t0:T};cxsnd.boing()}
function poufOff(i){const u=cxAgo('pouf'+i,1.4);if(u<0)return[0,0];const v=u/1.4;return[Math.round(Math.sin(v*Math.PI)*7),-Math.round(Math.abs(Math.sin(v*Math.PI*3))*3*(1-v))]}
function cxPouf(i){const P=POUFS[i],[dx,dy]=poufOff(i);S.globalAlpha=.25;R(P.x-9,P.y,18,1,'#000');S.globalAlpha=1;pouf(P.x+dx,P.y+dy,P.c,P.cd)}
function musicalChairs(){const d=cxs();if(d.mc){cxSp('mc','Гра вже йде! 🎶',170,170,1.4);return}
  if(!cxMusic()){cxSp('mc','Спершу ввімкни музику: платівки, програвач або колонка 🎵',170,176,2.6);return}
  const L=ROOM.list.filter(e=>!e.out&&!e.ovr&&!e.party&&!e.pback);if(L.length<2){cxSp('mc','Для «музичних стільців» треба хоча б двоє 🙂',170,176,2.4);return}
  if(typeof vnStop==='function'&&VN.end>T)vnStop();
  d.mc={t0:T,ph:'gather',L,ch:Math.min(L.length-1,POUFS.length)};
  L.forEach((e,i)=>{e.mcA=i/L.length*Math.PI*2;e.ovr=cxMcStep;e.ovrDraw=cxMcDraw;e.mc='go';e.pil='mc'});
  cxSp('mc','🎶 Музичні стільці!',170,170,2)}
function cxMcStep(e,dt){const g=cxs().mc;if(!g){e.ovr=null;e.ovrDraw=null;e.pil=null;return}
  const rp=()=>({x:166+Math.cos(e.mcA)*40,y:200+Math.sin(e.mcA)*8});
  if(g.ph==='gather'){if(e.mc==='go'&&hkWalk(e,rp(),dt,70))e.mc='ring';if(e.mc==='ring')e.hmov=false;return}
  if(g.ph==='circle'){e.mcA+=dt*.9;const p=rp(),dx=p.x-e.x;if(Math.abs(dx)>.05)e.dir=dx>0?1:-1;e.x=p.x;e.y=p.y;e.hmov=true;return}
  if(g.ph==='dash'||g.ph==='done'){if(e.mcSeat!=null){const P=POUFS[e.mcSeat];if(e.mc!=='sit'&&hkWalk(e,{x:P.x,y:P.y-1.4},dt,110))e.mc='sit'}
    else if(e.mc!=='lost'&&hkWalk(e,{x:166,y:200},dt,60))e.mc='lost';if(e.mc==='sit'||e.mc==='lost')e.hmov=false}}
function cxMcDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y),g=cxs().mc;
  if(e.mc==='sit'){const P=POUFS[e.mcSeat],yb=P.y-8;person(e.a,P.x,yb,0,false,2,'sit',t);R(P.x+4,yb,2,6,'#2e2b45');R(P.x+4,yb+6,4,2,'#141018');if(g&&g.said&&Math.floor(t*2)%2)bubble(P.x-3,yb-40,'star');return}
  if(e.mc==='lost'){person(e.a,x,y,0,false,2,'sad',t);return}
  person(e.a,x,y,e.hmov?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?'walk':'idle',t)}
function mcTick(){const d=cxs(),g=d.mc;if(!g)return;const L=g.L.filter(e=>!e.out&&e.ovr===cxMcStep);
  const finish=()=>{for(const e of g.L){if(e.ovr===cxMcStep){e.ovr=null;e.ovrDraw=null;e.hmov=false}e.mc=null;e.mcSeat=null;if(e.pil==='mc')e.pil=null;if(e.st)e.stT=null}d.mc=null};
  if(L.length<2&&g.ph!=='done'){finish();return}
  if(g.ph==='gather'&&(L.every(e=>e.mc==='ring')||T-g.t0>6)){g.ph='circle';g.t1=T;g.len=6+Math.random()*4;cxsnd.tune(g.len);L.forEach(e=>e.mc='ring');return}
  if(g.ph==='circle'&&T-g.t1>g.len){g.ph='dash';g.t2=T;const sh=L.slice().sort(()=>Math.random()-.5);sh.forEach((e,i)=>{e.mcSeat=i<g.ch?i:null;e.mc='run'});cxSp('mc','Стоп! 🛑',170,170,1.2);return}
  if(g.ph==='dash'&&(L.every(e=>e.mc==='sit'||e.mc==='lost')||T-g.t2>6)){g.ph='done';g.said=T;for(const e of L)if(e.mcSeat==null)cxSp('mc-'+e.a.name,'Нечесно! 😤',e.x,e.y-46,3);sfx.chime();return}
  if(g.ph==='done'&&T-g.said>3.5||T-g.t0>45)finish()}

/* ---------- 19. Ashley's paint-by-numbers: "Та-дам!" / a new canvas ---------- */
const PBNN=['гори','ялинка','котик','сніговик'];
function ashShow(){const e=cxAtHome('Ashley');if(!e){say('Ешлі зараз немає за столиком 🎨',96,166);return}cxs().show={t0:T};speak('ashley','Та-дам! 🎨',e.x+14,e.y-46,2.2)}
function newCanvas(){const f=cxf();f.pbn=(f.pbn+1)%4;if(ROOM)ROOM.pbnT=T;sfx.chime();const e=cxEnt('Ashley');speak('ashley','Нове полотно: '+PBNN[f.pbn]+'! 🖌️',e?e.x+14:96,e?e.y-46:166,2)}
// drawn on top of Ashley at her table: the canvas held up for everyone to see
function cxAshleyFX(e,t,x,y){const u=cxAgo('show',3);if(u<0)return;const k=Math.min(1,u/.3,(3-u)/.3),X0=x+6,Y0=Math.round(y-38+(1-k)*8),D=pbnD(),st=pbnState(),done=new Set(PBN_ORDER.slice(0,st.done));
  R(X0-1,Y0-1,24,16,'#8a6446');for(let cy=0;cy<14;cy++)for(let cx=0;cx<22;cx++){const r=D.reg(Math.round(cx*28/22),Math.round(cy*18/14));R(X0+cx,Y0+cy,1,1,done.has(r)?D.col[r]:'#fbfbf6')}
  R(X0-2,Y0+12,2,2,e.a.skin);R(X0+22,Y0+12,2,2,e.a.skin)}

/* ---------- 20. water bottle ---------- */
function bottleClick(){if(cxAgo('slosh',1.4)>=0)return;cxs().slosh={t0:T};dsnd.drip();if(!cxSay('Ashley','Не забувайте пити воду! 💧',2.4))cxSp('bottle','Не забувайте пити воду! 💧',154,124,2.4)}
function cxSlosh(){const u=cxAgo('slosh',1.4);if(u<0)return;for(let i=0;i<3;i++){const y=139+i*2+Math.sin(u*14+i)*1.2;Rh(152,y,3,.5,'#d8f6ff')}}

/* ---------- 22. mini fridge with cans next to the giant can ---------- */
const FR={x:328,top:184,base:208,w:18};
function fridgeOpen(){const f=cxf();cxs().fridge={t0:T};sfx.click();
  if(f.cans>0)cxSp('fridge','Залишилось: '+f.cans+' 🥤',337,170,2);else{f.cans=7;sfx.chime();cxSp('fridge','Привезли нову упаковку! 📦 7 🥤',337,170,2.4)}}
function mishaFetch(){const f=cxf(),e=cxAtHome('Bobert');
  if(f.cans<=0){if(!cxSay('Bobert','Хто випив усю Pepsi Zero?! 😱',2.6))cxSp('fridge','Хто випив усю Pepsi Zero?! 😱',337,170,2.6);return}
  if(!e){cxSp('fridge','Міші зараз немає на банці 🥤',337,170,2);return}
  e.ovr=cxFetch;e.ovrDraw=cxFetchDraw;e.fe='go';e.x=CAN.x-12;e.y=CAN.base+4}
function cxFetch(e,dt){
  if(e.fe==='go'){if(hkWalk(e,{x:318,y:209},dt,60)){e.fe='take';e.feT=T;e.dir=1;cxs().fridge={t0:T};const f=cxf();f.cans=Math.max(0,f.cans-1);sfx.click()}return}
  if(e.fe==='take'){e.hmov=false;if(T-e.feT>1.2){e.fe='back';e.yapiT=T;speak('yapi','Йіппііі! 🥳',e.x,e.y-48,2)}return}
  if(e.fe==='back'&&hkWalk(e,{x:e.st.x,y:e.st.y},dt,60)){e.ovr=null;e.ovrDraw=null;e.fe=null;e.hmov=false;e.stT=null}}
function cxFetchDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y);
  person(e.a,x,y,e.hmov?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?'walk':e.fe==='take'?'give':'idle',t);
  if(e.fe==='back'){const hx=x+((e.dir||1)<0?-9:7);R(hx,y-16,3,5,'#151515');R(hx,y-14,3,1,'#1f5fd0');Rh(hx,y-16,3,.5,'#cfd4db')}}
const fridgeOpenK=()=>{const u=cxAgo('fridge',2.6);return u<0?0:u<.3?u/.3:u>2.2?1-(u-2.2)/.4:1};
function cxFridge(){const {x,top,base,w}=FR,h=base-top,open=fridgeOpenK();
  S.globalAlpha=.3;R(x-2,base-1,w+6,2,'#000');S.globalAlpha=1;
  poly([[x,top],[x+3,top-3],[x+w+3,top-3],[x+w,top]],'#f6f8fa');poly([[x+w,top],[x+w+3,top-3],[x+w+3,base-3],[x+w,base]],'#aab2ba');
  R(x,top,w,h,'#d8dee4');
  if(open>0){R(x+1,top+1,w-2,h-2,'#bfe6ff');R(x+1,top+11,w-2,1,'#e6f6ff');const n=cxf().cans;
    for(let i=0;i<n;i++){const cx=x+2+(i%4)*4,cy=top+(i<4?4:14);R(cx,cy,3,6,'#151515');R(cx,cy+3,3,1,'#1f5fd0');Rh(cx,cy,3,.5,'#cfd4db')}
    S.globalAlpha=.25*open;disc(x+w/2,top+h/2,14,'#bfe6ff');S.globalAlpha=1}
  const dw=Math.round(w*(1-open)),ex=Math.round(open*7);
  if(dw>0){R(x,top,dw,h,'#eef2f6');R(x,top,dw,1,'#ffffff');if(dw>6){R(x+dw-3,top+5,1,9,'#9aa0a8');R(x+3,top+4,Math.min(9,dw-6),4,'#1f5fd0');Rh(x+3,top+5.5,Math.min(9,dw-6),.5,'#5aa0ff')}}
  if(open>.2)R(x-ex,top+1,ex,h-2,'#c9d0d6')}

/* ---------- 24. Christmas socks with names under the window sill ---------- */
const SOCKS=[{x:108,n:'Bobert',L:'M',c:'#1f5fd0',gift:'can',thx:'Йіппііі! Дякую! 🥤',ua:'Міші'},{x:122,n:'Taylor',L:'T',c:'#c86b8a',gift:'remote',thx:'О, новий пульт! Дякую 📺',ua:'Тейлор'},
  {x:136,n:'Ashley',L:'A',c:'#2e7a4e',gift:'brush',thx:'Новий пензлик! Дякую 🎨',ua:'Ешлі'}];
const sockAt=(x,y)=>SOCKS.findIndex(s=>x>=s.x-1&&x<=s.x+9&&y>=97&&y<=112);
function cxSockClick(x,y){const i=sockAt(x,y);if(i<0||cxAgo('sock',2.6)>=0)return;cxs().sock={t0:T,i};sfx.pop()}
function cxSocks(t){const su=cxAgo('sock',2.6);SOCKS.forEach((s,i)=>{const sw=su>=0&&cxs().sock.i===i&&su<.6?Math.round(Math.sin(su*30)):0,x=s.x+sw;
  R(s.x+3,97,1,2,'#d8cfbf');R(x,99,7,9,s.c);R(x,99,7,2,'#f5f3ef');R(x+3,106,7,4,s.c);R(x+8,107,2,3,'#f5f3ef');sprite(s.L==='M'?SOCKM:PF[s.L],{'#':'#ffffff'},s.L==='M'?x+1:x+2,101)})}
const SOCKM=["#...#","##.##","#.#.#","#...#","#...#"];   // a wide М, so it doesn't read as an А
function cxGiftIcon(kind,x,y){x=Math.round(x);y=Math.round(y);
  if(kind==='can'){R(x-1,y-3,3,6,'#151515');R(x-1,y,3,1,'#1f5fd0');Rh(x-1,y-3,3,.5,'#cfd4db')}
  else if(kind==='remote'){R(x-1,y-4,3,8,'#2a2a33');R(x,y-3,1,1,'#e8414f');R(x,y-1,1,1,'#9aa0a8');R(x,y+1,1,1,'#9aa0a8')}
  else{cxLine(x-3,y+3,x+2,y-2,'#c9a26a',1);R(x+2,y-3,2,2,'#e8414f')}}
// the surprise flies from the sock to its owner, who says thank you
function cxSockFly(){const u=cxAgo('sock',2.6);if(u<0)return;const d=cxs().sock,s=SOCKS[d.i],e=cxEnt(s.n),sx=s.x+4,sy=110;
  if(!e){if(u<1.2){S.globalAlpha=1-u/1.2;cxGiftIcon(s.gift,sx,sy-u*14);S.globalAlpha=1}if(!d.said){d.said=1;cxSp('sock','🎁 Для '+s.ua+'! Чекає, поки прийде',sx,92,2.2)}return}
  const [tx,ty]=cxTop(e);if(u<.9){const v=u/.9;cxGiftIcon(s.gift,lerp(sx,tx,v),lerp(sy,ty+6,v)-Math.sin(v*Math.PI)*24)}
  else if(!d.said){d.said=1;cxSp('p-'+s.n,s.thx,tx,ty,2.2)}}

/* ---------- 25. guitar on a floor stand next to the speaker: a chord / Misha plays a solo ---------- */
const GTX=244,GTB=150;
function strum(){cxs().strum={t0:T};[196,247,294,392,494,587].forEach((f,i)=>cxsnd.pluck(f,i*.03))}
function guitarSolo(){if(cxAgo('solo',7)>=0)return;if(!cxAtHome('Bobert')){strum();cxSp('gt','Міші немає — соло не буде 🎸',GTX,100,1.8);return}
  cxs().solo={t0:T};const N=[392,440,523,587,659,784,659,587,523,440,523,784,880,784,659,523];N.forEach((f,i)=>cxsnd.pluck(f,i*.32+.4,.08));speak('yapi','Соло! 🎸',CAN.x,CAN.top-36,1.8)}
function cxGuitar(t){const x=GTX,b=GTB;S.globalAlpha=.3;R(x-6,b-1,13,2,'#000');S.globalAlpha=1;
  cxLine(x,b-8,x-4,b-1,'#2a2a33');cxLine(x,b-8,x+4,b-1,'#2a2a33');R(x,b-20,1,12,'#2a2a33');R(x-3,b-9,7,1,'#3a3a44');   // the stand
  if(cxAgo('solo',7)>=0)return;const su=cxAgo('strum',1.4),vib=su>=0?1-su/1.4:0;
  R(x-2,b-44,4,4,'#3a2618');R(x-1,b-40,2,19,'#5a3a22');disc(x,b-11,5,'#8a4010');disc(x,b-11,4,'#c8641a');disc(x,b-18,4,'#8a4010');disc(x,b-18,3,'#c8641a');
  disc(x,b-14,1,'#2a1a10');R(x-2,b-8,4,1,'#3a2618');for(let k=-1;k<=1;k++){const off=vib?Math.sin(t*60+k)*vib*.6:0;Rh(x+k*.5+off,b-40,.5,32,'#e9e0cc')}}

/* ---------- 26 / 28. disco ball: spins for a while / the CX party (music on + lights off + a click on the ball) ---------- */
const PARTYLEN=15;
const cxParty=()=>cxAgo('party',PARTYLEN);
function ballK(){const f=(u,len)=>u<0?0:Math.min(1,u/.8,(len-u)/.8);return Math.max(f(cxAgo('ball',8),8),f(cxAgo('dj',DJLEN),DJLEN),f(cxParty(),PARTYLEN))}
const ballBox=()=>{const k=ballK();return[194,0,210,Math.round(lerp(14,38,ez(k)))]};
function ballClick(){if(cxMusic()&&fxOf('qc').dark){partyStart();return}if(cxAgo('ball',8)>=0)return;cxs().ball={t0:T};sfx.chime()}
function partyStart(){if(cxParty()>=0)return;cxs().party={t0:T};cxsnd.beat(PARTYLEN);sfx.chime();cxSp('party','🪩 CX-вечірка!',202,50,2.4)}
function cxBall(t){const k=ballK(),x=202,y=Math.round(lerp(8,30,ez(k))),r=k>0?Math.round(lerp(4,6,k)):4;
  Rh(x,0,.5,y-r,'#9aa0a8');disc(x,y,r,'#5a6068');
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(dx*dx+dy*dy>r*r||(dx+dy)%2)continue;const s=Math.sin(dx*1.3+dy*.7+t*(k>0?8:0));R(x+dx,y+dy,1,1,s>.5?'#ffffff':s>0?'#cfd4db':'#7a8088')}
  if(k>0){S.globalAlpha=.25*k;disc(x,y,r+3,'#ffffff');S.globalAlpha=1}}
function cxDisco(t){const k=ballK();if(k<.3)return;const C=['#ff8cc4','#7bdff2','#ffd166','#9ad14f','#b388ff','#ffffff'];S.globalCompositeOperation='lighter';
  for(let i=0;i<22;i++){const a=t*1.2+i*2.39,x=((Math.cos(a)*.5+.5)*W+i*53)%W,y=30+((Math.sin(a*.8+i)*.5+.5)*170);S.globalAlpha=.35*k;disc(Math.round(x),Math.round(y),2,C[i%6])}
  S.globalAlpha=1;S.globalCompositeOperation='source-over'}

/* ---------- 29. Taylor Swift: the "CX: THE ERAS TOUR 2026" poster, the bead jar for friendship bracelets ---------- */
const ERAC=['#8a5ac8','#b8202e','#3a8ad0','#1a1a22','#e06aa8'],ERAN=['💜 Бузкова ера','❤️ Червона ера','💙 Блакитна ера','🖤 Чорна ера','💗 Рожева ера'];
const PST={x:254,y:66,w:18,h:35};   // on the back wall above the speaker
function eraNext(){const f=cxf();f.era=(f.era+1)%5;cxs().era={t0:T};sfx.chime();cxSp('era',ERAN[f.era],263,62,1.6)}
function eraParty(){burst(263,76);burst(263,90);sfx.chime();if(!cxSay('Bobert','Це наша ера! ✨',2.4))cxSp('era','Це наша ера! ✨',263,62,2.4)}
function cxPoster(t){const {x,y,w,h}=PST,f=cxf(),c=ERAC[f.era],eu=cxAgo('era',1);
  depthBack(x,y,w,h,1.5,'#2a1a10','#3a2a1a');R(x,y,w,h,c);R(x,y,w,1,shade(c,.3));R(x,y+h-1,w,1,shade(c,-.3));
  for(let i=0;i<16;i++){const sx=x+1+(i*7)%16,sy=y+1+(i*11)%33;if(Math.sin(t*3+i*1.7)>.55)Rh(sx,sy,.5,.5,'#ffffff')}
  const tc=f.era===3?'#e9d5ff':'#fff6e0';ptext('CX',x+5,y+2,'#ffd166');ptext('THE',x+3,y+8,tc);ptext('ERAS',x+2,y+14,tc);ptext('TOUR',x+2,y+20,tc);ptext('2026',x+2,y+27,'#ffd166');
  if(eu>=0){S.globalAlpha=1-eu;for(let i=0;i<10;i++){const a=i*.63+eu*3;Rh(x+9+Math.cos(a)*(7+eu*9),y+17+Math.sin(a)*(9+eu*10),1,1,'#fff6c2')}S.globalAlpha=1}}
const BWORDS=['CX','2027','Йіппііі','МІША','13'],BCOL=['#e8414f','#f0c64a','#6fdc8c','#7bdff2','#b388ff','#ff8cc4','#ffffff'];
function braceletMake(){if(cxAgo('brace',3.5)>=0)return;const w=cxPick(BWORDS);cxs().brace={t0:T,w};tone(1568,.08,'sine',.05);cxSp('beads','📿 «'+w+'»',118,152,2.6)}
function braceletThrow(){if(cxAgo('throw',3)>=0)return;const a=cxEnt('Ashley');if(!a){cxSp('beads','Ешлі зараз немає 📿',118,152,1.8);return}
  const L=roomPresent().filter(e=>e!==a),to=L.length?cxPick(L):a;cxs().throw={t0:T,to};dsnd.swoosh()}
function cxJar(t){const x=114,y=172;R(x-1,y-1,10,1,'#c9d4ea');R(x,y-2,8,1,'#e9c15c');R(x,y,8,9,'#d8ecf6');
  for(let i=0;i<18;i++)Rh(x+.5+(i*2.7)%7,y+3+Math.floor(i/6)*2+((i*5)%3)*.5,1,1,BCOL[i%7]);S.globalAlpha=.45;R(x,y,1,9,'#ffffff');S.globalAlpha=1;
  const u=cxAgo('brace',3.5);if(u>=0){const n=Math.min(12,Math.floor(u/.07));for(let i=0;i<n;i++){const a=i/12*Math.PI*2;Rh(118+Math.cos(a)*6,163+Math.sin(a)*2.5,1,1,BCOL[i%7])}}}
function cxBraceletFly(t){const u=cxAgo('throw',3);if(u<0)return;const d=cxs().throw;if(d.to.out)return;const [tx,ty]=cxTop(d.to);
  if(u<.9){const v=u/.9,x=lerp(118,tx,v),y=lerp(166,ty+4,v)-Math.sin(v*Math.PI)*26;for(let i=0;i<8;i++){const a=i/8*Math.PI*2+u*12;Rh(x+Math.cos(a)*3,y+Math.sin(a)*1.5,1,1,BCOL[i%7])}return}
  if(!d.said){d.said=1;cxSp('p-'+d.to.a.name,'Дякую! 💜',tx,ty-10,1.8)}if(Math.floor(t*3)%2)bubble(Math.round(tx)-3,Math.round(ty)-2,'heart')}

/* ---------- 29 c, e / 30. the records: "TAYLOR'S VERSION"; Swiftie pop lights the neon lilac; Lana: a warm vintage filter, rose petals ---------- */
function recClick(x,y){const i=vnRecHit(x,y);if(i===1&&typeof VN!=='undefined')VN.k=VN.k-VN.k%3+1;vnPlay(i)}
function cxTVTag(){const xc=32,c=Math.round(wy(xc,.19))+11;R(xc-4,c,9,7,'#f6f2ea');R(xc-4,c,9,1,'#ffffff');sprite(PF.T,{'#':'#8a5ac8'},xc-3,c+1);sprite(PF.V,{'#':'#8a5ac8'},xc+1,c+1)}
function cxLanaFilter(t){if(!cxLana())return;const k=cl((T-VN.t0)/1.5,0,1)*cl((VN.end-T)/1,0,1);
  S.globalAlpha=.16*k;R(0,0,W,H,'#d89a5a');S.globalAlpha=.05*k;for(let i=0;i<14;i++){R(0,i,W,1,'#2a1408');R(0,H-1-i,W,1,'#2a1408');R(i,0,1,H,'#2a1408');R(W-1-i,0,1,H,'#2a1408')}
  for(let i=0;i<70;i++){S.globalAlpha=.2*k;Rh(Math.random()*W,Math.random()*H,.5,.5,i%2?'#ffffff':'#000000')}S.globalAlpha=1}

/* ---------- light sources that keep glowing in the dark ---------- */
function cxLights(L){if(fridgeOpenK()>0)L.push([337,196,12,'#bfe6ff',.5]);if(ballK()>.3)L.push([202,30,10,'#ffffff',.5]);return L}

/* ---------- every frame (from cxFG): scene controllers, shake reset, overlays ---------- */
function cxFG(h,t){const d=cxs();if(d.shk){S.translate(-d.shk[0],-d.shk[1]);d.shk=null}
  mcTick();lisaTick();
  if(cxLana()&&d.lanaT!==VN.t0){d.lanaT=VN.t0;setTimeout(()=>{if(cxHere()&&cxLana())cxSay('Ashley','Summertime sadness… але взимку ❄️',3)},2200)}
  cxLanaFilter(t);cxDisco(t);cxPillowFly();cxSockFly();cxBraceletFly(t)}
// called at the very start of cxBG: shakes the whole room during BASS BOOST / the party
function cxShakeStart(t){const sh=cxShake(t);if(sh){S.translate(sh[0],sh[1]);cxs().shk=sh}}

/* ---------- what can be clicked in the CX room (first match wins; small things first) ---------- */
const CXCLICKS=[
  {hit:(x,y)=>vnRecHit(x,y)>=0,on:recClick},
  {hit:(x,y)=>lanAt(x,y)>=0,on:(x,y)=>{const i=lanAt(x,y);cxTap('lan'+i,()=>lanRing(i),lanJingle)}},
  {hit:(x,y)=>inBox(ballBox(),x,y),on:ballClick},
  {box:[238,105,250,151],on:()=>cxTap('gt',strum,guitarSolo)},
  {box:[PST.x,PST.y,PST.x+PST.w,PST.y+PST.h],on:()=>cxTap('era',eraNext,eraParty)},
  {box:[256,44,292,66],on:()=>cxTap('neon',toggleLights,neonNext)},
  {hit:picHit,on:()=>cxTap('pic',picClick1,picClick2)},
  {hit:(x,y)=>sockAt(x,y)>=0,on:cxSockClick},
  {hit:ledHit,on:x=>ledNext(x)},
  {hit:curtHit,on:()=>cxTap('curt',curtClick1,curtClick2)},
  {box:[84,38,148,94],on:()=>cxTap('win',cycleWeather,splat)},
  {box:[150,134,157,146],on:bottleClick},
  {box:[112,169,123,181],on:()=>cxTap('beads',braceletMake,braceletThrow)},
  {box:[72,178,110,192],on:()=>cxTap('pbn',ashShow,newCanvas)},
  {box:[96,130,149,146],on:()=>cxTap('mat',ashPilatesClick,plankClick)},
  {box:[74,104,98,139],on:()=>cxTap('plant',waterPlant,plantDance)},
  {box:[48,136,82,178],on:()=>vnPlay('tt')},
  {box:[250,103,270,148],on:()=>cxTap('sp',()=>vnPlay('sp'),bassStart)},
  {box:[167,75,237,117],on:()=>cxTap('tv',tvClick1,tvPower)},
  {gifts:[284,150]},
  {box:[FR.x-2,FR.top-4,FR.x+FR.w+4,FR.base+1],on:()=>cxTap('fridge',fridgeOpen,mishaFetch)},
  {box:[285,158,315,200],on:()=>cxTap('can',canFoam,djStart)},
  {hit:carsHit,on:()=>cxTap('cars',carRun,raceStart)},
  {hit:(x,y)=>poufAt(x,y)>=0,on:(x,y)=>{const i=poufAt(x,y);cxTap('pouf'+i,()=>poufHop(i),musicalChairs)}},
  {box:[142,147,262,173],on:()=>cxTap('sofa',pillowToss,pillowFight)},
  {hit:(x,y)=>doorHit(x,y)||wreathHit(x,y),on:()=>cxTap('door',cxBells,lisaStart)}];
