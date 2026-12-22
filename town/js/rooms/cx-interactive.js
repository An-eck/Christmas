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
function cxf(){const f=fxOf('qc');if(!f.cx)f.cx={led:0,neon:0,curt:0,curtN:0,tvOff:false,photo:false,water:0,cans:9,era:0,pbn:0};return f.cx}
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

/* ---------- 1. the giant can: foam + "Йіппііі!" / DJ mode ---------- */
const DJLEN=10;
const cxDJ=()=>cxAgo('dj',DJLEN)>=0;
function canFoam(){const d=cxs();d.foam={t0:T};dsnd.psh();cxsnd.fizz();const b=cxAtHome('Bobert');
  if(b){d.hop={t0:T};b.yapiT=T;b.yapiAt=T+8+Math.random()*7;speak('yapi','Йіппііі! 🥳',CAN.x,CAN.top-30,1.8)}else cxSp('can','Пшшш! 🥤',CAN.x,CAN.top-34,1.6)}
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
  return false}

/* ---------- 2. TV: next scene / power off with a CRT collapse, Taylor turns round ---------- */
function tvPower(){const f=cxf(),d=cxs();f.tvOff=!f.tvOff;d.tvA={t0:T,off:f.tvOff};tone(f.tvOff?220:440,.15,'square',.05);
  const tl=cxEnt('Taylor');if(tl){if(tl.seat&&tl.seat.back)d.turn={t0:T,n:'Taylor'};setTimeout(()=>{if(cxHere())cxSay('Taylor',f.tvOff?'Гей! Я ж дивився! 😤':'О, нарешті! 📺',2.4)},450)}}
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
function splat(){const d=cxs();if(cxAgo('splat',7)>=0)return;d.splat={t0:T,x:94+Math.random()*44,y:46+Math.random()*22};snowSnd.hit('glass');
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
  L(110,G-7+sh,124,G-5,a.coat,4);L(125,G-4,136,G-1,PANTS2(a),3);R(136+ox,G-1+oy,3,2,SHOE(a));
  L(110,G-5,110,G+1,a.coat,2);L(110,G+1,116,G+1,a.coat,2);R(116+ox,G+1+oy,2,2,a.skin);
  R(103+ox,G-10+sh+oy,6,5,a.skin);R(102+ox,G-11+sh+oy,7,2,a.hair);R(102+ox,G-9+sh+oy,2,3,a.hair);R(105+ox,G-8+sh+oy,1,1,'#2a1d14')}

/* ---------- 9. HOT WHEELS: one car drives out and back / a race on an orange track ---------- */
const carsHit=(x,y)=>{const xx=Math.min(x,372);return x>=318&&x<=378&&y>=wy(xx,.22)&&y<=wy(xx,.76)};
/* ramps (slides) from the bottom HOT WHEELS shelf: the cars never fly — they roll down a ramp and drive back up it */
const shelfCar=k=>{const x0=325+k*9.5+3;return{x:x0+sideOff(x0,6),y:wy(x0,.73)-2}};
const bez=(a,c,b,t)=>({x:(1-t)*(1-t)*a.x+2*(1-t)*t*c.x+t*t*b.x,y:(1-t)*(1-t)*a.y+2*(1-t)*t*c.y+t*t*b.y});
/* Hot Wheels slides. One continuous orange track: from the bottom shelf it runs left at shelf height (above Misha's head,
   in front of the tree), then curves down and lands on the floor. The centre line is a smooth Catmull-Rom curve through
   a few points, sampled by length, so a car moves along it at an even pace and the track is drawn as one stroke — no gaps. */
const RAMPFLOOR=146;   // floor line under the shelf
function slidePath(pts){const P=[],n=pts.length,q=i=>pts[cl(i,0,n-1)];
  for(let i=0;i<n-1;i++){const p0=q(i-1),p1=q(i),p2=q(i+1),p3=q(i+2);
    for(let j=0;j<12;j++){const t=j/12,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);
      P.push({x:f(p0.x,p1.x,p2.x,p3.x),y:f(p0.y,p1.y,p2.y,p3.y)})}}
  P.push({x:pts[n-1].x,y:pts[n-1].y});const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y));
  return{P,L,len:L[L.length-1],a:pts[0],b:pts[n-1]}}
function slideAt(r,v){const d=cl(v,0,1)*r.len,L=r.L;let i=1;while(i<L.length-1&&L[i]<d)i++;const k=L[i]>L[i-1]?(d-L[i-1])/(L[i]-L[i-1]):0;
  return{x:lerp(r.P[i-1].x,r.P[i].x,k),y:lerp(r.P[i-1].y,r.P[i].y,k)}}
// k: how much of the track is rolled out (from the shelf down). posts: x positions of the stands on the high part
function drawRamp(r,k,posts){if(k<=0)return;const d=k*r.len,P=[];for(let i=0;i<r.P.length&&r.L[i]<=d;i++)P.push(r.P[i]);P.push(slideAt(r,k));
  for(const px of posts||[]){const j=r.P.findIndex(p=>p.x<=px);if(j<0||r.L[j]>d)continue;const p=r.P[j],fy=RAMPFLOOR+(p.x<300?(300-p.x)*.15:0);
    R(Math.round(p.x)-1,p.y+2,2,fy-p.y-2,'#3f6fc4');Rh(p.x-1,p.y+2,.5,fy-p.y-2,'#7aa3ea');R(Math.round(p.x)-2,Math.round(fy)-1,4,1.5,'#2a4f96')}   // blue stands
  const path=(dx,dy)=>{S.beginPath();S.moveTo(P[0].x+dx,P[0].y+dy);for(let i=1;i<P.length;i++)S.lineTo(P[i].x+dx,P[i].y+dy)};
  S.save();S.lineCap='butt';S.lineJoin='round';
  path(0,2);S.strokeStyle='rgba(0,0,0,.28)';S.lineWidth=5.5;S.stroke();        // shadow
  path(0,1);S.strokeStyle='#a8420a';S.lineWidth=6;S.stroke();                    // side of the track
  path(0,0);S.strokeStyle='#e0600e';S.lineWidth=6;S.stroke();                    // raised edges
  path(0,0);S.strokeStyle='#ff8a24';S.lineWidth=3.8;S.stroke();                  // the bed the car rolls in
  path(0,-.9);S.strokeStyle='#ffc285';S.lineWidth=.6;S.stroke();                 // shine on the near edge
  S.restore();
  const a=r.a;R(Math.round(a.x)-2,Math.round(a.y)-2,5,4,'#2f5fb8');R(Math.round(a.x)-2,Math.round(a.y)-2,5,1,'#6f9be8')}   // blue clamp on the shelf

/* ---------- 9 (1 click): one car rolls down a ramp, speeds up, rams the yellow pouf, drives back and up the ramp onto its shelf ---------- */
const R1B={x:254,y:175};   // the single car's slide lands on the right end of the rug, pointing along it
const R1=k=>{const a=shelfCar(k);return slidePath([a,{x:a.x-12,y:a.y+1.5},{x:290,y:115},{x:274,y:119},{x:265,y:133},{x:262,y:155},{x:261,y:168},R1B])};
const R1POSTS=[314];
// timings: ramp unrolls · down the slide · speeds up along the rug · crash into the yellow pouf · bounce · turn · back · up the slide · ramp rolls up
const CT={roll:.5,down:1.7,hit:2.7,bounce:3.3,turn:3.6,back:4.8,up:6.2},CARLEN=CT.up+.5;
function carRun(){const d=cxs();if(cxAgo('car',CARLEN)>=0)return;const k=Math.random()<.5?0:1;d.car={t0:T,r:3,k,col:CAR_COL[(3*5+k)%CAR_COL.length]};
  setTimeout(()=>{if(cxHere())cxsnd.vroom()},900)}
function drawCar(x,y,col,dir,s){const P=(dx,dy,w,h,c)=>R(Math.round(x+(dir<0?-dx-w:dx)*s),Math.round(y+dy*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)),c);
  P(-3,-3,7,2,col);P(-1,-4,3,1,col);P(0,-4,2,1,'#bfe6ff');P(-3,-1,2,1,'#111111');P(2,-1,2,1,'#111111');P(3,-3,1,1,'#fff6c2')}
// a point at fraction v of the way along a polyline (by length)
function alongPath(P,v){let L=0;const seg=[];for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);seg.push(l);L+=l}
  let d=cl(v,0,1)*L;for(let i=0;i<seg.length;i++){if(d<=seg[i]||i===seg.length-1){const k=seg[i]?Math.min(1,d/seg[i]):0;return[lerp(P[i][0],P[i+1][0],k),lerp(P[i][1],P[i+1][1],k)]}d-=seg[i]}}
const easeIn=v=>v*v*v,easeOut=v=>1-(1-v)**3;
const ramp1K=u=>u<CT.roll?u/CT.roll:u>CT.up?(CARLEN-u)/.5:1;
// floor run: off the foot of the slide, along the front of the rug, into the yellow pouf
const CARP=[[R1B.x,R1B.y],[238,178],[218,184],[200,196]],CARHIT={x:200,y:196};
function carPos(u,c){const r=R1(c.k),back=[[CARHIT.x+3,CARHIT.y-5],[218,184],[238,178],[R1B.x,R1B.y]];
  if(u<CT.roll)return{x:r.a.x,y:r.a.y,dir:-1,s:1,ramp:1};
  if(u<CT.down){const v=(u-CT.roll)/(CT.down-CT.roll),w=v*.35+v*v*.65,p=slideAt(r,w);return{x:p.x,y:p.y,dir:-1,s:1+w*.3,ramp:1}}
  if(u<CT.hit){const v=(u-CT.down)/(CT.hit-CT.down),w=v*.6+v*v*.4,[x,y]=alongPath(CARP,w);return{x,y,dir:-1,s:1.3+w*.5,fast:1}}
  if(u<CT.bounce){const v=(u-CT.hit)/(CT.bounce-CT.hit);return{x:CARHIT.x+easeOut(v)*5,y:CARHIT.y-easeOut(v)*4-Math.sin(v*Math.PI)*3,dir:-1,s:1.8,tilt:1-v}}
  if(u<CT.turn){const v=(u-CT.bounce)/(CT.turn-CT.bounce);return{x:CARHIT.x+5,y:CARHIT.y-4,dir:v<.5?-1:1,s:1.8}}
  if(u<CT.back){const v=ez((u-CT.turn)/(CT.back-CT.turn)),[x,y]=alongPath(back,v);return{x,y,dir:1,s:1.8-v*.5}}
  const v=easeOut(Math.min(1,(u-CT.back)/(CT.up-CT.back))),p=slideAt(r,1-v);return{x:p.x,y:p.y,dir:1,s:1.3-v*.3,ramp:1}}
const cxCarHidden=(r,k)=>{const c=cxs().car;if(cxAgo('car',CARLEN)>=0&&c.r===r&&c.k===k&&cxAgo('car',CARLEN)<CT.up)return true;
  const rc=cxs().race;return!!(rc&&cxAgo('race',RACELEN)>=0&&r===3&&rc.away&&rc.away[k])};
// the car is drawn in its own item; on the ramp it sorts with the ramp
function cxCarY(){const u=cxAgo('car',CARLEN);if(u<0)return-1;const p=carPos(u,cxs().car);return p.ramp?168.1:p.y}
function cxRamp1(){const u=cxAgo('car',CARLEN);if(u<0)return;const c=cxs().car;drawRamp(R1(c.k),ramp1K(u),R1POSTS)}
function cxCarDraw(){const u=cxAgo('car',CARLEN);if(u<0||u>=CT.up)return;const c=cxs().car,p=carPos(u,c);
  if(u>=CT.hit&&!c.hit){c.hit=1;cxs().pouf1={t0:T};dsnd.slap();cxSp('car','Бам! 💥',CARHIT.x,CARHIT.y-22,1.2)}
  if(!p.ramp){S.globalAlpha=.3;R(Math.round(p.x-4*p.s),Math.round(p.y),Math.round(8*p.s),1,'#000');S.globalAlpha=1}
  if(p.fast){S.globalAlpha=.5;for(let i=0;i<3;i++)Rh(p.x+6+i*4,p.y-3-i*1.5,3,.5,'#ffffff');S.globalAlpha=1}   // speed lines
  drawCar(p.x,p.y-(p.tilt?Math.round(Math.sin(u*30)*p.tilt):0),c.col,p.dir,p.s);
  if(u>CT.hit&&u<CT.bounce+.1){const v=(u-CT.hit)/(CT.bounce+.1-CT.hit);S.globalAlpha=1-v;for(let i=0;i<5;i++)disc(Math.round(CARHIT.x-v*8*Math.cos(i)),Math.round(CARHIT.y+2-v*6*Math.abs(Math.sin(i*1.7))),1,'#d8cdb4');S.globalAlpha=1;
    for(let i=0;i<3;i++)Rh(p.x-6+i*3,p.y-12-Math.sin(u*8+i)*2,1,1,'#ffd166')}}

/* ---------- 9 (2 clicks): the race. A track unrolls round the green sofa along the rug, with a ramp from the shelf down to it;
   the two cars from the bottom shelf roll down, do two laps, the winner gets a flag, both drive back up the ramp onto the shelf ---------- */
const RC={x:202,y:162,rx:78,ry:21},RACELEN=10,RTH0=-.6;
const R2=()=>{const a=shelfCar(.5),b=rcPt(RTH0);return slidePath([a,{x:a.x-12,y:a.y+1.5},{x:290,y:116},{x:272,y:121},{x:262,y:132},{x:261,y:142},{x:b.x-1.5,y:b.y-1},b])};
const R2POSTS=[314];
function raceStart(){const d=cxs();if(cxAgo('race',RACELEN)>=0)return;d.race={t0:T,c:[CAR_COL[15],CAR_COL[16]],win:Math.random()<.5?0:1,away:[0,0]};
  setTimeout(()=>{if(cxHere())cxsnd.vroom()},1100);setTimeout(()=>{if(cxHere())cxsnd.vroom()},3200)}
const raceK=u=>u<1?u:u>RACELEN-.9?(RACELEN-u)/.9:1;   // how much of the track is rolled out
const rcPt=(th,dr=0)=>({x:RC.x+(RC.rx+dr)*Math.cos(th),y:RC.y+(RC.ry+dr*RC.ry/RC.rx)*Math.sin(th)});
function rcTrackArt(){const N=480;for(let i=0;i<N;i++){const th=i/N*Math.PI*2,near=(Math.sin(th)+1)/2,w=3+near*3;
    for(let s=-w;s<=w;s+=.75){const p=rcPt(th,s),edge=Math.abs(s)>w-.8;Rh(p.x,p.y,1,1,edge?(s<0?'#ffb066':'#c85a10'):(Math.abs(s)<.6&&i%14<7?'#ffd08a':'#ff7a1a'))}}}
// the ring is drawn once into a cached layer; while it unrolls, only the swept sector is shown (a clip) — it starts where the ramp lands
function cxRaceTrack(t){const u=cxAgo('race',RACELEN);if(u<0)return;const k=cl(raceK(u),0,1);if(k<=0)return;
  S.save();if(k<1){S.beginPath();S.moveTo(RC.x,RC.y);S.ellipse(RC.x,RC.y,RC.rx+20,RC.ry+20,0,RTH0,RTH0+k*Math.PI*2,false);S.closePath();S.clip()}
  layer('cx-track',rcTrackArt);S.restore();
  if(k>=1)for(let s=-6;s<=6;s++)for(let j=0;j<3;j++){const p=rcPt(RTH0-.03+j*.02,s);Rh(p.x,p.y,1,1,(s+j)%2?'#ffffff':'#1a1414')}}
function cxRamp2(){const u=cxAgo('race',RACELEN);if(u<0)return;drawRamp(R2(),cl(raceK(u)*1.4,0,1),R2POSTS)}
// car i: waits on the shelf, rolls down the ramp, two laps (θ increasing from the landing point: down the right side, in front of the sofa), then back up the ramp
function rcCar(i){const u=cxAgo('race',RACELEN);if(u<0)return null;const r=cxs().race,g=R2(),t0=1+i*.35,LAP=i===r.win?5.2:5.9;let t=u-t0;
  if(t<0){r.away[i]=0;return null}r.away[i]=1;
  if(t<.8){const v=(t/.8)**2,p=slideAt(g,v);return{x:p.x,y:p.y,dir:-1,s:1.1+v*.5,ramp:1}}
  t-=.8;if(t<LAP){const p=cl(t/LAP,0,1),f=p*p*(3-2*p)*.3+p*.7,th=RTH0+Math.PI*4*f,pt=rcPt(th,i?3:-3),near=(Math.sin(th)+1)/2;
    return{x:pt.x,y:pt.y+3,dir:Math.sin(th)>=0?-1:1,s:1.3+near*.7}}
  t-=LAP;if(i===r.win)r.won=1;if(t<.9){const v=easeOut(t/.9),p=slideAt(g,1-v);return{x:p.x,y:p.y,dir:1,s:1.6-v*.5,ramp:1,done:1}}
  r.away[i]=0;return null}
function cxRaceCarY(i){const c=rcCar(i);return c?(c.ramp?167.1:c.y):-1}
function cxRaceCar(i){const c=rcCar(i),r=cxs().race;if(c)drawCar(c.x,c.y,r.c[i],c.dir,c.s);
  if(i===0&&r&&r.won&&cxAgo('race',RACELEN)>=0){const p=rcPt(RTH0,-9);R(Math.round(p.x),Math.round(p.y)-16,1,16,'#3a2618');for(let yy=0;yy<4;yy++)for(let xx=0;xx<6;xx++)R(Math.round(p.x)+1+xx,Math.round(p.y)-16+yy,1,1,(xx+yy)%2?'#ffffff':'#1a1414');
    if(!r.said){r.said=1;sfx.chime();if(cxAtHome('Bobert'))speak('yapi','Йіппііі! 🏁',CAN.x,CAN.top-30,2);else cxSp('race','🏁 Фініш!',p.x,p.y-22,1.6)}}}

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
  if(e.lz==='go'){if(hkWalk(e,{x:P.x-14,y:P.y+1},dt,70)&&!cxMcHolds(LZPOUF)){e.lz='sit';e.x=P.x;e.y=P.y-1.4;g.ph='tell1';g.t1=T;g.k=-1}return}
  if(e.lz==='walk'){if(hkWalk(e,g.spotL,dt,55)){e.lz='stand';e.dir=1}return}
  e.hmov=false}
function cxLisaDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y),g=cxs().lz,talk=g&&(g.ph==='tell1'||g.ph==='tell2'),k=Math.floor(t*3)%2;
  if(e.lz==='sit'){const P=POUFS[LZPOUF],yb=P.y-8;person(e.a,P.x,yb,0,false,2,talk&&k?'pat':'sit',t);R(P.x+4,yb,2,6,PANTS2(e.a));R(P.x+4,yb+6,4,2,SHOE(e.a));return}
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
function curtClick1(){const f=cxf();f.curt=(f.curt+1)%4;sfx.click();cxSp('curt',CURTN[f.curt],116,26,1.4)}
function curtClick2(){const f=cxf();cxs().ctxt={t0:T,txt:f.curtN++%2?'2027':'CX♥'};sfx.chime()}
// the word that the light curtain «shows» (CX♥ / 2027): big readable glowing letters over the window
function cxCurtainWord(){const cu=cxAgo('ctxt',6);if(cu<0)return;const d=cxs().ctxt,c=d.txt==='2027'?'#ffd166':'#ff8cc4',a=Math.min(1,cu/.3,(6-cu)/.5);
  S.globalAlpha=.55*a;R(82,49,70,22,'#1a1030');S.globalAlpha=a;signText(d.txt.replace('♥',' ♥'),84,52,c,66,15,700);S.globalAlpha=1}
// is the bulb in column i, row j lit? (and its colour)
function cxCurtainOn(x,y,t){const i=Math.round((x-80)/4),j=Math.round((y-34)/6),cu=cxAgo('ctxt',6);
  if(cu>=0){const d=cxs().ctxt;return (i+j)%2?(d.txt==='2027'?'#ffd166':'#ff8cc4'):null}   // the word itself is drawn in readable letters by cxCurtainWord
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

/* ---------- 17. sofa: two cushions on the seat (their tops show above the back) / a pillow fight: the two get up, take a cushion each and fight ---------- */
const CUSH=[{x:162,c:'#c86b8a',cd:'#9a4a68',cl:'#e898b4'},{x:242,c:'#3a8ad0',cd:'#28609a',cl:'#7ab8ee'}];
// a puffy square cushion, 12×10: rounded corners, darker piping, a highlight and a tuft in the middle
function drawCushion(x,y,q,tilt=0){x=Math.round(x);y=Math.round(y);const rows=[[2,8],[1,10],[0,12],[0,12],[0,12],[0,12],[0,12],[0,12],[1,10],[2,8]];
  rows.forEach(([o,w],r)=>{const dx=Math.round(tilt*(r-5)/5);R(x+o+dx,y+r,w,1,r===0||r===9?q.cd:q.c);R(x+o+dx,y+r,1,1,q.cd);R(x+o+w-1+dx,y+r,1,1,q.cd)});
  R(x+2,y+1,5,1,q.cl);R(x+1,y+2,2,2,q.cl);R(x+5,y+4,2,2,q.cd);Rh(x+5.5,y+4.5,1,1,q.cl);R(x+3,y+7,6,1,shade(q.c,-.12))}
function pillowToss(){if(cxs().pfight||cxAgo('ptoss',.9)>=0)return;cxs().ptoss={t0:T,i:Math.random()<.5?0:1};cxsnd.boing()}
// drawn by tvSofaBack before the backrest, so only their tops show (unless someone has taken them)
function cxSofaCushions(){const d=cxs(),u=cxAgo('ptoss',.9);CUSH.forEach((q,i)=>{if(d.pfight&&d.pfight.held[i])return;const dy=u>=0&&d.ptoss.i===i?-Math.round(Math.sin(u/.9*Math.PI)*16):0;drawCushion(q.x-6,142+dy,q,u>=0&&d.ptoss.i===i?Math.round(Math.sin(u*14)*2):0)})}
function pillowFight(){const d=cxs();if(d.pfight)return;const S2=ROOM.list.filter(e=>!e.out&&e.seated&&e.seat&&e.seat.back&&!e.ovr).sort((p,q)=>p.seat.x-q.seat.x);
  if(S2.length<2){cxSp('sofa',S2.length?'Нема з ким битися подушками 🙃':'На дивані нікого 🛋️',202,140,2);return}
  const A=S2.find(e=>e.a.name==='Taylor')||S2[0],B=S2.find(e=>e!==A),L=A.seat.x<B.seat.x?A:B,Rr=L===A?B:A;
  d.pfight={ph:'up',t:T,held:[0,0],L,R:Rr};
  [[L,0,-1],[Rr,1,1]].forEach(([e,i,side])=>{e.pf={i,side,step:0};e.ovr=cxFightStep;e.ovrDraw=cxFightDraw;e.x=e.seat.x;e.y=e.seat.key+3});cxsnd.boing()}
// route: stand up behind the sofa → round its end → onto the rug in front of it, facing each other
function pfRoute(e){const side=e.pf.side,end=side<0?136:270,spot=side<0?{x:186,y:184}:{x:220,y:184},pick={x:CUSH[e.pf.i].x,y:147};return[pick,{x:end,y:148},{x:end,y:178},spot]}
function cxFightStep(e,dt){const d=cxs().pfight;if(!d){e.ovr=null;e.ovrDraw=null;e.pf=null;return}
  const rt=pfRoute(e);
  if(d.ph==='up'||d.ph==='walk'){if(e.pf.step<rt.length){if(hkWalk(e,rt[e.pf.step],dt,55)){if(e.pf.step===0){d.held[e.pf.i]=1;sfx.pop()}e.pf.step++}}else{e.hmov=false;e.dir=-e.pf.side;e.pf.ready=1}
    if(d.L.pf&&d.R.pf&&d.L.pf.ready&&d.R.pf.ready&&d.ph!=='fight'){d.ph='fight';d.t=T;d.hits=0}return}
  if(d.ph==='fight'){e.hmov=false;e.dir=-e.pf.side;return}
  if(d.ph==='back'){if(e.pf.step>=0){const p=e.pf.step===0?{x:e.seat.x,y:147}:rt[e.pf.step-1];if(hkWalk(e,p,dt,55)){if(e.pf.step===1)d.held[e.pf.i]=0;e.pf.step--}}
    else{e.ovr=null;e.ovrDraw=null;e.pf=null;e.hmov=false}}}
function pfTick(){const d=cxs().pfight;if(!d)return;const alive=[d.L,d.R].every(e=>!e.out&&e.pf);
  if(!alive){for(const e of [d.L,d.R]){if(e.pf){e.ovr=null;e.ovrDraw=null;e.pf=null}}cxs().pfight=null;return}
  if(d.ph==='fight'){const u=T-d.t,beat=Math.floor(u/.7);if(beat>d.hits){d.hits=beat;const who=beat%2?d.R:d.L,vic=who===d.L?d.R:d.L;noise(.08,.15,'lowpass',500,1);
      d.feath={t0:T,x:(d.L.x+d.R.x)/2,y:d.L.y-22};if(beat%3===1)cxSp('pf-'+vic.a.name,cxPick(['Ой! 😆','Ха-ха! 😂','Тримай! 🛋️','Ну все, тримайся! 😤']),vic.x,vic.y-46,1)}
    if(u>6){d.ph='back';d.L.pf.step=3;d.R.pf.step=3;cxSp('pf-end','Нічия! 🤝',(d.L.x+d.R.x)/2,d.L.y-52,1.6)}}
  if(d.ph==='back'&&[d.L,d.R].every(e=>!e.pf))cxs().pfight=null}
function cxFightDraw(e,t){const d=cxs().pfight,x=Math.round(e.x),y=Math.round(e.y),dir=e.dir||1,q=CUSH[e.pf?e.pf.i:0],held=d&&e.pf&&d.held[e.pf.i];
  if(d&&d.ph==='fight'&&e.pf){const u=T-d.t,ph=(u%.7)/.7,mine=(Math.floor(u/.7)%2)===(e===d.L?0:1);
    if(mine){const up=ph<.55,lean=up?0:Math.round((ph-.55)/.45*3)*dir;person(e.a,x+lean,y,0,dir<0,2,up?'scold':'give',t);
      if(up)drawCushion(x-6+lean+dir*2,y-36,q,0);else drawCushion(x+dir*9-6+lean,y-26,q,dir*2)}
    else{const hit=ph>.6,back=hit?-Math.round(Math.sin((ph-.6)/.4*Math.PI)*3)*dir:0;person(e.a,x+back,y,0,dir<0,2,hit?'duck':'give',t);drawCushion(x+dir*7-6+back,y-24,q,0)}
    const fu=d.feath?T-d.feath.t0:9;if(fu<.8)for(let i=0;i<6;i++){S.globalAlpha=1-fu/.8;Rh(d.feath.x+Math.cos(i*1.1)*fu*14,d.feath.y+Math.sin(i*1.7)*fu*8+fu*fu*12,1,.5,'#ffffff');S.globalAlpha=1}
    return}
  person(e.a,x,y,e.hmov?Math.floor(t*10+e.a.ph)%2:0,dir<0,2,e.hmov?'walk':'idle',t);if(held)drawCushion(x+dir*5-6,y-24,q,0)}

/* ---------- 18. poufs: one hops and rolls aside / 27. musical chairs ---------- */
const POUFS=[{x:140,y:208,c:'#6fdc8c',cd:'#2f8a5a'},{x:186,y:208,c:'#f0c64a',cd:'#b8862a'},{x:262,y:188,c:'#ff8cc4',cd:'#c8507e'}];
const poufAt=(x,y)=>POUFS.findIndex(p=>Math.abs(x-p.x)<=11&&y>=p.y-13&&y<=p.y+1);
function poufHop(i){const P=POUFS[i],who=ROOM.list.find(e=>!e.out&&((e.seated&&e.seat&&e.seat.side&&e.seat.x===P.x)||(i===LZPOUF&&e.lz==='sit')||(e.mc==='sit'&&e.mcSeat===i)));
  if(who){const [x,y]=cxTop(who);cxSp('pouf','Ей, я тут сиджу! 😅',x,y,1.6);return}if(cxAgo('pouf'+i,1.4)>=0)return;cxs()['pouf'+i]={t0:T};cxsnd.boing()}
function poufOff(i){const u=cxAgo('pouf'+i,1.4);if(u<0)return[0,0];const v=u/1.4;return[Math.round(Math.sin(v*Math.PI)*7),-Math.round(Math.abs(Math.sin(v*Math.PI*3))*3*(1-v))]}
function cxPouf(i){const P=POUFS[i],[dx,dy]=poufOff(i);S.globalAlpha=.25;R(P.x-9,P.y,18,1,'#000');S.globalAlpha=1;pouf(P.x+dx,P.y+dy,P.c,P.cd)}
/* musical chairs (22.12 fixes): a pouf someone else already sits on (a guest on a side seat, Lisa) is not in the game,
   newcomers don't get a game pouf as their seat while the game runs, and the game plays to the music that's already on
   (no own tune, the record isn't stopped). */
const cxMcHolds=i=>{const g=cxs().mc;return !!g&&g.L.some(e=>e.mcSeat===i&&e.ovr===cxMcStep)};
function cxPoufBusy(i,L){const P=POUFS[i];return ROOM.list.some(e=>!e.out&&!L.includes(e)&&((e.seat&&e.seat.side&&Math.abs(e.seat.x-P.x)<2)||(i===LZPOUF&&(e.lz||(e.ovr&&e.ovr===cxLisaStep)))||(Math.abs(e.x-P.x)<6&&Math.abs(e.y-P.y)<6)))}
// seats handed out to people who walk in (gathering.js): no pouf that's part of a running game
function cxSeatBlocked(s){const g=cxs().mc;return !!(g&&s.side&&POUFS.some((P,i)=>Math.abs(P.x-s.x)<2&&g.free.includes(i)))}
function musicalChairs(){const d=cxs();if(d.mc){cxSp('mc','Гра вже йде! 🎶',170,170,1.4);return}
  if(!cxMusic()){cxSp('mc','Спершу ввімкни музику: платівки, програвач або колонка 🎵',170,176,2.6);return}
  const L=ROOM.list.filter(e=>!e.out&&!e.ovr&&!e.party&&!e.pback);if(L.length<2){cxSp('mc','Для «музичних стільців» треба хоча б двоє 🙂',170,176,2.4);return}
  const free=POUFS.map((_,i)=>i).filter(i=>!cxPoufBusy(i,L));if(!free.length){cxSp('mc','Усі пуфики зайняті 🙂',170,176,2);return}
  d.mc={t0:T,ph:'gather',L,free,ch:Math.min(L.length-1,free.length)};
  L.forEach((e,i)=>{e.mcA=i/L.length*Math.PI*2;e.ovr=cxMcStep;e.ovrDraw=cxMcDraw;e.mc='go';e.pil='mc'});
  cxSp('mc','🎶 Музичні стільці!',170,170,2)}
function cxMcStep(e,dt){const g=cxs().mc;if(!g){e.ovr=null;e.ovrDraw=null;e.pil=null;return}
  const rp=()=>({x:170+Math.cos(e.mcA)*44,y:202+Math.sin(e.mcA)*13});   // round both poufs, clear of Ashley's table
  if(g.ph==='gather'){if(e.mc==='go'&&hkWalk(e,rp(),dt,70))e.mc='ring';if(e.mc==='ring')e.hmov=false;return}
  if(g.ph==='circle'){e.mcA+=dt*.9;const p=rp(),dx=p.x-e.x;if(Math.abs(dx)>.05)e.dir=dx>0?1:-1;e.x=p.x;e.y=p.y;e.hmov=true;return}
  if(g.ph==='dash'||g.ph==='done'){if(e.mcSeat!=null){const P=POUFS[e.mcSeat];if(e.mc!=='sit'&&hkWalk(e,{x:P.x,y:P.y-1.4},dt,110))e.mc='sit'}
    else if(e.mc!=='lost'&&hkWalk(e,{x:166,y:190},dt,60))e.mc='lost';if(e.mc==='sit'||e.mc==='lost')e.hmov=false}}
function cxMcDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y),g=cxs().mc;
  if(e.mc==='sit'){const P=POUFS[e.mcSeat],yb=P.y-8;person(e.a,P.x,yb,0,false,2,'sit',t);R(P.x+4,yb,2,6,PANTS2(e.a));R(P.x+4,yb+6,4,2,SHOE(e.a));if(g&&g.said&&Math.floor(t*2)%2)bubble(P.x-3,yb-40,'star');return}
  if(e.mc==='lost'){person(e.a,x,y,0,false,2,'sad',t);return}
  person(e.a,x,y,e.hmov?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?'walk':'idle',t)}
function mcTick(){const d=cxs(),g=d.mc;if(!g)return;const L=g.L.filter(e=>!e.out&&e.ovr===cxMcStep);
  const finish=()=>{for(const e of g.L){if(e.ovr===cxMcStep){e.ovr=null;e.ovrDraw=null;e.hmov=false}e.mc=null;e.mcSeat=null;if(e.pil==='mc')e.pil=null;if(e.st)e.stT=null}d.mc=null};
  if(L.length<2&&g.ph!=='done'){finish();return}
  if(g.ph==='gather'&&(L.every(e=>e.mc==='ring')||T-g.t0>6)){g.ph='circle';g.t1=T;g.len=6+Math.random()*4;L.forEach(e=>e.mc='ring');return}
  if(g.ph==='circle'&&T-g.t1>g.len){g.ph='dash';g.t2=T;g.free=g.free.filter(i=>!cxPoufBusy(i,L));g.ch=Math.min(g.ch,g.free.length);const sh=L.slice().sort(()=>Math.random()-.5);sh.forEach((e,i)=>{e.mcSeat=i<g.ch?g.free[i]:null;e.mc='run'});cxSp('mc','Стоп! 🛑',170,170,1.2);return}
  if(g.ph==='dash'&&(L.every(e=>e.mc==='sit'||e.mc==='lost')||T-g.t2>6)){g.ph='done';g.said=T;for(const e of L)if(e.mcSeat==null)cxSp('mc-'+e.a.name,'Нечесно! 😤',e.x,e.y-46,3);sfx.chime();return}
  if(g.ph==='done'&&T-g.said>3.5||T-g.t0>45)finish()}

/* ---------- 19. Ashley's paint-by-numbers: she rushes to finish it, turns round and shows it / a new canvas ---------- */
const PBNN=['гори','ялинка','котик','сніговик'],SHOW_RUSH=1.6,SHOW_LEN=5;
function ashShow(){if(cxAgo('show',SHOW_LEN)>=0)return;const e=cxAtHome('Ashley');if(!e){say('Ешлі зараз немає за столиком 🎨',96,166);return}
  const st=pbnState();cxs().show={t0:T,from:st.fin?7:st.done+st.frac};speak('ashley','Секунду, домальовую! 🖌️',ASH.x+14,ASH.y-46,1.5)}
function newCanvas(){const f=cxf();if(cxAgo('show',SHOW_LEN)>=0)return;f.pbn=(f.pbn+1)%4;if(ROOM)ROOM.pbnT=T;sfx.chime();const e=cxEnt('Ashley');speak('ashley','Нове полотно: '+PBNN[f.pbn]+'! 🖌️',e?e.x+14:96,e?e.y-46:166,2)}
// while she rushes, the regions fill up fast; afterwards the painting is finished
function cxPbnOverride(){const u=cxAgo('show',SHOW_LEN);if(u<0)return null;const d=cxs().show,n=PBN_ORDER.length,p=Math.min(n,d.from+(n-d.from)*cl(u/SHOW_RUSH,0,1)),k=Math.floor(p);
  return{done:Math.min(k,n),cur:PBN_ORDER[Math.min(k,n-1)],frac:p-k,fin:k>=n,fast:true}}
// clicks on people in CX: Ashley — 1 click: a phrase, 2 clicks: she finishes and shows her painting
function cxPersonClick(en){if(en.a.name!=='Ashley')return false;cxTap('ash-p',()=>{en.waveT=T;sfx.hello();const b=en.box;say(phraseFor(en.a),(b[0]+b[2])/2,b[1]-3)},ashShow);return true}
const cxCanvasLifted=()=>cxAgo('show',SHOW_LEN)>=SHOW_RUSH;
function showTick(){const d=cxs().show;if(!d)return;const u=T-d.t0;
  if(u>=SHOW_RUSH+.45&&!d.said){d.said=1;sfx.chime();speak('ashley','Та-дам! 🎨',ASH.x+2,ASH.y-86,2.4)}
  if(u>=SHOW_LEN){cxs().show=null;if(ROOM)ROOM.pbnT=T-PBN_ORDER.length*1.8-.01}}   // back at the table, the finished picture stays for a moment
// Ashley turned to us on her stool, holding the canvas up with both hands; true = drawn here
function cxAshleyLift(e,t){const u=cxAgo('show',SHOW_LEN);if(u<SHOW_RUSH)return false;const a=e.a,{x,y}=ASH,lu=u-SHOW_RUSH,dn=SHOW_LEN-SHOW_RUSH,
    k=ez(cl(Math.min(lu/.45,(dn-lu)/.45),0,1)),px=x+2,sy=y-6;
  R(x-6,y-4,14,3,'#6a5a8a');R(x-6,y-4,14,1,'#8a7aae');R(x,y-1,2,10,'#3a3050');R(x-4,y+9,10,1,'#3a3050');
  personFront(a,px,sy,t,null);
  const W2=26,H2=18,cxx=px+1,top=Math.round(lerp(y-14,sy-50,k)),bob=k>.95?Math.round(Math.sin(t*5)*.6):0,L=cxx-W2/2,Tt=top+bob,D=pbnD();
  // arms from the shoulders to the lower corners of the canvas
  const sl=[px-6,sy-12],sr=[px+6,sy-12];cxLine(sl[0],sl[1],L+2,Tt+H2-1,a.coat,2);cxLine(sr[0],sr[1],L+W2-3,Tt+H2-1,a.coat,2);
  R(L-1,Tt-1,W2+2,H2+2,'#8a6446');for(let cy=0;cy<H2-2;cy++)for(let cx=0;cx<W2-2;cx++){const r=D.reg(Math.round(cx*27/(W2-3)),Math.round(cy*17/(H2-3)));R(L+1+cx,Tt+1+cy,1,1,D.col[r])}
  R(L+1,Tt+H2-2,2,2,a.skin);R(L+W2-4,Tt+H2-2,2,2,a.skin);
  if(k>.95&&Math.floor(t*3)%2)for(const [dx,dy] of [[-4,-3],[W2+2,2],[W2/2,-5]])Rh(L+dx,Tt+dy,1,1,'#fff6c2');
  return true}

/* ---------- 20. water bottle ---------- */
function bottleClick(){if(cxAgo('slosh',1.4)>=0)return;cxs().slosh={t0:T};dsnd.drip();if(!cxSay('Ashley','Не забувайте пити воду! 💧',2.4))cxSp('bottle','Не забувайте пити воду! 💧',154,124,2.4)}
function cxSlosh(){const u=cxAgo('slosh',1.4);if(u<0)return;for(let i=0;i<3;i++){const y=139+i*2+Math.sin(u*14+i)*1.2;Rh(152,y,3,.5,'#d8f6ff')}}

/* ---------- 22. a red fridge with a glass door along the right wall, under the HOT WHEELS cabinet ---------- */
const FR={X0:369,X1:381,v0:.80,D:15};
const frFront=x=>x+sideOff(x,FR.D);
const fridgeHit=(x,y)=>{const xx=cl(x,FR.X0,FR.X1);return x>=frFront(FR.X0)-1&&x<=FR.X1+1&&y>=wy(xx,FR.v0)-4&&y<=yf(xx)+2};
function fridgeOpen(){const f=cxf();cxs().fridge={t0:T};sfx.click();const m=frFront((FR.X0+FR.X1)/2);
  if(f.cans>0)cxSp('fridge','Залишилось: '+f.cans+' 🥤',m,wy(FR.X0,FR.v0)-6,2);else{f.cans=9;sfx.chime();cxSp('fridge','Привезли нову упаковку! 📦 9 🥤',m,wy(FR.X0,FR.v0)-6,2.4)}}
function mishaFetch(){const f=cxf(),e=cxAtHome('Bobert'),m=frFront((FR.X0+FR.X1)/2);
  if(f.cans<=0){if(!cxSay('Bobert','Хто випив усю Pepsi Zero?! 😱',2.6))cxSp('fridge','Хто випив усю Pepsi Zero?! 😱',m,wy(FR.X0,FR.v0)-6,2.6);return}
  if(!e){cxSp('fridge','Міші зараз немає на банці 🥤',m,wy(FR.X0,FR.v0)-6,2);return}
  e.ovr=cxFetch;e.ovrDraw=cxFetchDraw;e.fe='go';e.x=CAN.x-12;e.y=CAN.base+4}
function cxFetch(e,dt){
  if(e.fe==='go'){if(hkWalk(e,{x:330,y:207},dt,60)){e.fe='take';e.feT=T;e.dir=1;cxs().fridge={t0:T};const f=cxf();f.cans=Math.max(0,f.cans-1);sfx.click()}return}
  if(e.fe==='take'){e.hmov=false;if(T-e.feT>1.2){e.fe='back';e.yapiT=T;speak('yapi','Йіппііі! 🥳',e.x,e.y-48,2)}return}
  if(e.fe==='back'&&hkWalk(e,{x:e.st.x,y:e.st.y},dt,60)){e.ovr=null;e.ovrDraw=null;e.fe=null;e.hmov=false;e.stT=null}}
function cxFetchDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y);
  person(e.a,x,y,e.hmov?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?'walk':e.fe==='take'?'give':'idle',t);
  if(e.fe==='back'){const hx=x+((e.dir||1)<0?-9:7);R(hx,y-16,3,5,'#151515');R(hx,y-14,3,1,'#1f5fd0');Rh(hx,y-16,3,.5,'#cfd4db')}}
const fridgeOpenK=()=>{const u=cxAgo('fridge',2.6);return u<0?0:u<.3?u/.3:u>2.2?1-(u-2.2)/.4:1};
// the fridge stands against the right wall near the front corner; its glass door faces into the room (the side parallel to the wall),
// hinged at the back edge with the handle near us; the end facing us is plain red
// one screen column of the glass side: thin red frame, a lit inside with depth (the far inner wall in shadow, shelves with a top surface),
// on every shelf two cans in front and one further back (smaller, darker), shaded like cylinders, then the glass with reflections
const FRCAN=[{c:.5,w:.28,h:.52,back:1},{c:.26,w:.36,h:.66},{c:.74,w:.36,h:.66}];   // back can drawn first, front cans over it
function frColumn(xs,a,b,u,open,cw=1){const R=(x,y,w,h,c)=>Rh(x,y,cw,h,c);const n=cxf().cans;
  if(u<.045||u>.955){R(xs,a,1,b-a,u<.045?'#a01e2c':'#c62a3a');return}
  R(xs,a,1,2,'#c62a3a');R(xs,b-3,1,3,'#8a1c26');const y0=a+2,y1=b-3,h=y1-y0,w=(u-.045)/.91;
  for(let y=y0;y<y1;y++){const g=(y-y0)/h;R(xs,y,1,1,w<.14?(g<.5?'#8fbdd8':'#7aaecc'):g<.33?'#d4f0ff':g<.66?'#bfe4f7':'#a9d4ec')}
  if(w<.14){S.globalAlpha=.25;R(xs,y0,1,h,'#2a5a7a');S.globalAlpha=1}
  for(let sh=0;sh<3;sh++){const top=y0+Math.round(h*sh/3),bot=y0+Math.round(h*(sh+1)/3)-2,sz=bot-top;
    R(xs,bot,1,1,'#f4fbff');R(xs,bot+1,1,1,'#7aa6c0');                                     // the shelf: lit top, dark edge
    FRCAN.forEach((cn,j)=>{if(sh*3+j>=n)return;const p=(w-(cn.c-cn.w/2))/cn.w;if(p<0||p>1)return;
      const ch=Math.max(3,Math.round(sz*cn.h)),ct=bot-ch-(cn.back?1:0),dk=cn.back;
      const body=p<.3?(dk?'#2a2a32':'#44444f'):p>.7?(dk?'#08080a':'#0d0d11'):(dk?'#16161b':'#1d1d24');
      R(xs,ct,1,ch,body);R(xs,ct+Math.round(ch*.42),1,Math.max(1,Math.round(ch*.18)),p<.3?(dk?'#2a5ab8':'#5aa0ff'):(dk?'#173f8c':'#1f5fd0'));
      R(xs,ct,1,1,dk?'#8a9098':'#e6e9ee');if(ch>4)R(xs,ct+1,1,1,dk?'#4a4f57':'#9aa0a8');
      if(!dk&&p>.15&&p<.85)R(xs,bot,1,1,'#8fb8d0')})}                                        // a little shadow under the front cans
  if(!open){S.globalAlpha=.16;R(xs,y0,1,h,'#ffffff');S.globalAlpha=1;
    if(Math.abs(w-.2)<.05||Math.abs(w-.29)<.025){S.globalAlpha=.4;R(xs,y0+2,1,h-4,'#ffffff');S.globalAlpha=1}
    if(w>.84&&w<.9){R(xs,y0+Math.round(h*.3),1,Math.round(h*.38),'#e6e9ee');R(xs,y0+Math.round(h*.3),1,1,'#ffffff')}}}
function cxFridge(t){const {X0,X1,v0,D}=FR,open=fridgeOpenK();
  S.globalAlpha=.3;for(let x=X0;x<=X1;x++)R(Math.round(frFront(x))-2,Math.round(yf(x)),3,1,'#000');S.globalAlpha=1;
  wallBox(X0,X1,v0,1,D,{front:'#c62a3a',end:'#b8202e',tb:'#e8414f'});
  // the glass side, drawn in half-pixel columns for more detail (its edges are straight lines on screen)
  {const xl=frFront(X0),xr=frFront(X1),al=wy(X0,v0),ar=wy(X1,v0),bl=yf(X0),br=yf(X1);
    for(let x=Math.round(xl*2)/2;x<xr;x+=.5){const u=(x-xl)/(xr-xl);frColumn(x,Math.round(lerp(al,ar,u)*2)/2,Math.round(lerp(bl,br,u)*2)/2,u,open>0,.5)}}
  // the end facing us: a little shine and the base
  {const xe0=Math.round(frFront(X1)),a=Math.round(wy(X1,v0)),b=Math.round(yf(X1)),ew=X1-xe0;
    for(let i=0;i<ew;i++){const k=i/Math.max(1,ew-1);S.globalAlpha=.18*k;R(xe0+i,a,1,b-a,'#000')}S.globalAlpha=1;   // shading: darker towards the wall
    R(xe0,a,ew,1,'#ff6a76');R(xe0,a,1,b-a,'#e8414f');R(xe0,b-5,ew,5,'#8a1c26');R(xe0+2,a+4,1,b-a-12,'#d8404c')}
  // light inside, brighter with the door open
  const m=(X0+X1)/2,mx=frFront(m),my=(wy(m,v0)+yf(m))/2;S.globalAlpha=.1+.2*open;disc(Math.round(mx),Math.round(my),10,'#bfe6ff');S.globalAlpha=1;
  // the glass door: as big as the whole side, hinged at the back edge; it swings out towards the room by up to ~100°
  if(open>0){const hx=frFront(X0),ha=wy(X0,v0),hb=yf(X0),fx=frFront(X1),fa=wy(X1,v0),fb=yf(X1),th=open*Math.PI*.55,c=Math.cos(th),sn=Math.sin(th),WD=26;
    const tt=[hx+c*(fx-hx)-sn*WD,lerp(fa,ha,sn)],bb=[hx+c*(fx-hx)-sn*WD,lerp(fb,hb,sn)];
    // see-through glass: only a faint tint and two reflections, so the can, the floor and the wall show through
    S.globalAlpha=.14;poly([[hx,ha],[tt[0],tt[1]],[bb[0],bb[1]],[hx,hb]],'#dff4ff');S.globalAlpha=.35;
    cxLine(lerp(hx,tt[0],.3),lerp(ha,tt[1],.3)+3,lerp(hx,bb[0],.3),lerp(hb,bb[1],.3)-4,'#ffffff');cxLine(lerp(hx,tt[0],.38),lerp(ha,tt[1],.38)+3,lerp(hx,bb[0],.38),lerp(hb,bb[1],.38)-4,'#ffffff');S.globalAlpha=1;
    // the thin red frame round the glass
    for(const [p0,p1] of [[[hx,ha],tt],[tt,bb],[bb,[hx,hb]],[[hx,hb],[hx,ha]]])cxLine(p0[0],p0[1],p1[0],p1[1],'#c62a3a',1);
    cxLine(hx,hb-1,bb[0],bb[1]-1,'#8a1c26',1);R(Math.round(lerp(hx,tt[0],.86)),Math.round(lerp(ha,bb[1],.45)),1,6,'#e6e9ee')}}

/* ---------- 24. Christmas socks with names under the window sill ---------- */
const SOCKS=[{x:108,n:'Bobert',L:'M',c:'#1f5fd0',gift:'can',thx:'Йіппііі! Дякую! 🥤',ua:'Міші'},{x:122,n:'Taylor',L:'T',c:'#c86b8a',gift:'remote',thx:'О, новий пульт! Дякую 📺',ua:'Тейлор'},
  {x:136,n:'Ashley',L:'A',c:'#2e7a4e',gift:'brush',thx:'Новий пензлик! Дякую 🎨',ua:'Ешлі'}];
const sockAt=(x,y)=>SOCKS.findIndex(s=>x>=s.x-1&&x<=s.x+9&&y>=97&&y<=112);
function cxSockClick(x,y){const i=sockAt(x,y);if(i<0||cxAgo('sock',2.6)>=0)return;cxs().sock={t0:T,i};sfx.pop()}
function cxSocks(t){const su=cxAgo('sock',2.6);SOCKS.forEach((s,i)=>{const sw=su>=0&&cxs().sock.i===i&&su<.6?Math.round(Math.sin(su*30)):0,x=s.x+sw;
  R(s.x+3,97,1,2,'#d8cfbf');R(x,99,7,9,s.c);R(x,99,7,2,'#f5f3ef');R(x+3,106,7,4,s.c);R(x+8,107,2,3,'#f5f3ef');signText(s.L,x+.5,101,'#ffffff',6,5,700)})}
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
function strum(){if(cxGtHeld())return;cxs().strum={t0:T};[196,247,294,392,494,587].forEach((f,i)=>cxsnd.pluck(f,i*.03))}
// 2 clicks: Misha gets off his can, walks to the stand, takes the guitar, plays a solo standing on the rug, puts it back and returns
const GTSPOT={x:251,y:147},GTPLAY={x:274,y:176},GTLEN=7;
function guitarSolo(){const e=cxAtHome('Bobert');if(cxs().gt){return}if(!e){strum();cxSp('gt','Міші немає — соло не буде 🎸',GTX,100,1.8);return}
  cxs().gt={ph:'go'};e.ovr=cxGtStep;e.ovrDraw=cxGtDraw;e.x=CAN.x-12;e.y=CAN.base+3;speak('yapi','Зараз зіграю! 🎸',CAN.x,CAN.top-34,1.6)}
const cxGtHeld=()=>{const g=cxs().gt;return!!(g&&g.held)};
function cxGtStep(e,dt){const g=cxs().gt;if(!g){e.ovr=null;e.ovrDraw=null;e.stT=null;return}
  if(g.ph==='go'){if(hkWalk(e,GTSPOT,dt,55)){g.ph='take';g.t=T;e.dir=-1}return}
  if(g.ph==='take'){e.hmov=false;if(T-g.t>.5&&!g.held){g.held=1;cxsnd.pluck(196,0,.05)}if(T-g.t>.8)g.ph='walk';return}
  if(g.ph==='walk'){if(hkWalk(e,GTPLAY,dt,45)){g.ph='play';g.t=T;e.dir=-1;const N=[392,440,523,587,659,784,659,587,523,440,523,784,880,784,659,523,587,659,784,1047];N.forEach((f,i)=>cxsnd.pluck(f,i*.32+.2,.08));speak('yapi','Соло! 🎸',e.x,e.y-46,1.8)}return}
  if(g.ph==='play'){e.hmov=false;if(T-g.t>GTLEN)g.ph='ret';return}
  if(g.ph==='ret'){if(hkWalk(e,GTSPOT,dt,50)){g.ph='put';g.t=T;e.dir=-1}return}
  if(g.ph==='put'){e.hmov=false;if(T-g.t>.4&&g.held){g.held=0;sfx.click()}if(T-g.t>.7)g.ph='home';return}
  if(g.ph==='home'&&hkWalk(e,{x:e.st.x,y:e.st.y},dt,55)){e.ovr=null;e.ovrDraw=null;e.hmov=false;e.stT=null;cxs().gt=null}}
// the guitar in Misha's hands, side view: body at his hands, the neck pointing forward and up
function gtInHands(x,y,dir,t,play){const bx=x+dir*4,by=y-11;cxLine(bx+dir*2,by-2,x+dir*16,y-19,'#5a3a22',2);R(Math.round(x+dir*16)-1,y-21,3,3,'#3a2618');
  disc(bx,by,4,'#8a4010');disc(bx,by,3,'#c8641a');disc(bx+dir*1,by-1,1,'#2a1a10');
  if(play){const k=Math.floor(t*8)%2;R(bx-1,by-1+k,2,2,'#e8b08a');for(let i=0;i<4;i++){const ph=(t*.8+i/4)%1;S.globalAlpha=1-ph;const nx=x+dir*6+Math.sin(ph*7+i)*5,ny=y-30-ph*24;R(nx,ny,2,2,'#ffd166');R(nx+2,ny-5,1,6,'#ffd166');S.globalAlpha=1}}}
function cxGtDraw(e,t){const g=cxs().gt,x=Math.round(e.x),y=Math.round(e.y),dir=e.dir||1,walk=e.hmov;
  if(g&&g.held&&!walk&&g.ph==='play'){const bob=Math.round(Math.abs(Math.sin(t*4)));person(e.a,x,y-bob,0,dir<0,2,'give',t);gtInHands(x,y-bob,dir,t,true);return}
  person(e.a,x,y,walk?Math.floor(t*10+e.a.ph)%2:0,dir<0,2,walk?'walk':(g&&(g.ph==='take'||g.ph==='put')?'give':'idle'),t);
  if(g&&g.held)gtInHands(x,y,dir,t,false)}
function cxGuitar(t){const x=GTX,b=GTB;S.globalAlpha=.3;R(x-6,b-1,13,2,'#000');S.globalAlpha=1;
  cxLine(x,b-8,x-4,b-1,'#2a2a33');cxLine(x,b-8,x+4,b-1,'#2a2a33');R(x,b-20,1,12,'#2a2a33');R(x-3,b-9,7,1,'#3a3a44');   // the stand
  if(cxGtHeld())return;const su=cxAgo('strum',1.4),vib=su>=0?1-su/1.4:0;
  R(x-2,b-44,4,4,'#3a2618');R(x-1,b-40,2,19,'#5a3a22');disc(x,b-11,5,'#8a4010');disc(x,b-11,4,'#c8641a');disc(x,b-18,4,'#8a4010');disc(x,b-18,3,'#c8641a');
  disc(x,b-14,1,'#2a1a10');R(x-2,b-8,4,1,'#3a2618');for(let k=-1;k<=1;k++){const off=vib?Math.sin(t*60+k)*vib*.6:0;Rh(x+k*.5+off,b-40,.5,32,'#e9e0cc')}}

/* ---------- 26 / 28. disco ball: spins for a while / the CX party (music on + lights off + a click on the ball) ---------- */
const PARTYLEN=15;
const cxParty=()=>cxAgo('party',PARTYLEN);
const BALL={x:226,y0:8,y1:62,r0:4,r1:11};
function ballK(){const f=(u,len)=>u<0?0:Math.min(1,u/.8,(len-u)/.8);return Math.max(f(cxAgo('ball',8),8),f(cxAgo('dj',DJLEN),DJLEN),f(cxParty(),PARTYLEN))}
const ballBox=()=>{const k=ez(ballK()),y=lerp(BALL.y0,BALL.y1,k),r=lerp(BALL.r0,BALL.r1,k);return[BALL.x-r-2,0,BALL.x+r+2,Math.round(y+r+2)]};
function ballClick(){if(cxMusic()&&fxOf('qc').dark){partyStart();return}if(cxAgo('ball',8)>=0)return;cxs().ball={t0:T};sfx.chime()}
function partyStart(){if(cxParty()>=0)return;cxs().party={t0:T};cxsnd.beat(PARTYLEN);sfx.chime();cxSp('party','🪩 CX-вечірка!',202,50,2.4)}
function cxBall(t){const k=ballK(),e=ez(k),x=BALL.x,y=Math.round(lerp(BALL.y0,BALL.y1,e)),r=Math.round(lerp(BALL.r0,BALL.r1,e));
  Rh(x,0,.5,y-r,'#9aa0a8');R(x-1,y-r-2,3,2,'#6a7078');disc(x,y,r,'#4a5058');
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(dx*dx+dy*dy>(r-.5)*(r-.5)||(dx+dy)%2)continue;const s=Math.sin(dx*1.3+dy*.7+t*(k>0?8:0));R(x+dx,y+dy,1,1,s>.55?'#ffffff':s>0?'#cfd4db':'#7a8088')}
  if(k>0){const C=['#ff8cc4','#7bdff2','#ffd166','#b388ff'];for(let i=0;i<4;i++){const a=t*3+i*1.57;Rh(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,1,1,C[i])}S.globalAlpha=.22*k;disc(x,y,r+4,'#ffffff');S.globalAlpha=1}}
// DJ mode / the party: the room dims and glows pink and turquoise like a club
function cxNeonMood(t){const f=u=>u<0?0:Math.min(1,u/1,(DJLEN-u)/1),k=Math.max(f(cxAgo('dj',DJLEN)),cxParty()>=0?Math.min(1,cxParty()/1,(PARTYLEN-cxParty())/1):0);if(k<=0)return;
  if(!fxOf('qc').dark){S.globalAlpha=.42*k;R(0,0,W,H,'#0b0620');S.globalAlpha=1}
  S.globalCompositeOperation='lighter';const beat=((T*2)%1)<.3?1.4:1;
  for(const [x,y,r,c] of [[40,120,110,'#ff2fa0'],[350,120,110,'#22d3ee'],[202,40,80,'#8a3cff']]){for(let j=6;j>=1;j--){S.globalAlpha=.022*k*beat;disc(x,y,Math.round(r*j/6),c)}}
  for(const [x,y,r,c,a] of CXLIGHTS(t)){for(let j=5;j>=1;j--){S.globalAlpha=a*.07*k;disc(x,y,Math.max(1,Math.round(r*j/5)),c)}}
  S.globalAlpha=1;S.globalCompositeOperation='source-over'}
function cxDisco(t){const k=ballK();if(k<.3)return;const C=['#ff8cc4','#7bdff2','#ffd166','#9ad14f','#b388ff','#ffffff'];S.globalCompositeOperation='lighter';
  for(let i=0;i<26;i++){const a=t*1.2+i*2.39,x=((Math.cos(a)*.5+.5)*W+i*53)%W,y=30+((Math.sin(a*.8+i)*.5+.5)*170);S.globalAlpha=.45*k;disc(Math.round(x),Math.round(y),i%3?2:3,C[i%6])}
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
function cxTVTag(){const xc=32,c=Math.round(wy(xc,.19))+11;R(xc-4,c,9,7,'#f6f2ea');R(xc-4,c,9,1,'#ffffff');signText('TV',xc-3.5,c+1,'#8a5ac8',8,5,700)}
function cxLanaFilter(t){if(!cxLana())return;const k=cl((T-VN.t0)/1.5,0,1)*cl((VN.end-T)/1,0,1);
  S.globalAlpha=.16*k;R(0,0,W,H,'#d89a5a');S.globalAlpha=.05*k;for(let i=0;i<14;i++){R(0,i,W,1,'#2a1408');R(0,H-1-i,W,1,'#2a1408');R(i,0,1,H,'#2a1408');R(W-1-i,0,1,H,'#2a1408')}
  for(let i=0;i<70;i++){S.globalAlpha=.2*k;Rh(Math.random()*W,Math.random()*H,.5,.5,i%2?'#ffffff':'#000000')}S.globalAlpha=1}

/* ---------- Taylor and the records above the door ----------
   While a record above the door plays the second, cheerful song, Taylor gets up, goes round the sofa and dances on the rug;
   during the first, sad one (rose petals in the window) she stands at the window, looking out pensively. When the song ends, back to the sofa. */
const TAYDANCE={x:202,y:186},TAYWIN={x:124,y:142};
function tayWant(){if(typeof VN==='undefined'||!(VN.end>T)||typeof VN.i!=='number')return null;return VN.mode===1?'dance':VN.mode===0?'window':null}
function tayTick(){const e=cxEnt('Taylor');if(!e)return;const w=tayWant();
  if(w&&!e.ovr&&!e.party&&!e.pback&&!e.mc){e.ovr=cxTayStep;e.ovrDraw=cxTayDraw;e.tay={want:w,ph:'go'}}
  if(e.ovr===cxTayStep){if(!w){e.ovr=null;e.ovrDraw=null;e.tay=null;e.hmov=false;return}if(e.tay.want!==w){e.tay={want:w,ph:'go'}}}}
function cxTayStep(e,dt){const g=e.tay;if(!g)return;const spot=g.want==='dance'?TAYDANCE:TAYWIN;
  if(g.ph==='go'){if(hkWalk(e,spot,dt,55)){g.ph='act';g.t=T;if(g.want==='window')cxSp('p-Taylor','Ех… 🌹',spot.x,spot.y-46,2.4)}return}
  e.hmov=false}
// standing, seen from behind (looking out of the window): personBack for the upper half + legs
function tayBackStanding(a,x,y,t){const sy=y-10,tilt=Math.round(Math.sin(t*.7)*.6);
  R(x-5,sy-2,10,13,'#1b1424');R(x-4,sy-2,3,10,PANTS(a));R(x+1,sy-2,3,10,PANTS2(a));R(x-4,sy+8,3,2,SHOE(a));R(x+1,sy+8,3,2,SHOE(a));
  personBack(a,x,sy+tilt,t)}
function cxTayDraw(e,t){const g=e.tay,x=Math.round(e.x),y=Math.round(e.y);
  if(!g||g.ph!=='act'){person(e.a,x,y,e.hmov?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?'walk':'idle',t);return}
  if(g.want==='dance'){const u=T-g.t,b=Math.floor(u*4),j=Math.round(Math.abs(Math.sin(u*Math.PI*2))*3),flip=Math.floor(u/1.2)%2===1;
    person(e.a,x+(b%4===1?1:b%4===3?-1:0),y-j,b%2,flip,2,['scold','give','thumb','scold'][b%4],t);
    for(let i=0;i<3;i++){const ph=(u*.7+i/3)%1;S.globalAlpha=1-ph;const nx=x-8+i*8+Math.sin(ph*6+i)*3,ny=y-40-ph*18;R(nx,ny,2,2,'#e9d5ff');R(nx+2,ny-5,1,6,'#e9d5ff');S.globalAlpha=1}
    return}
  tayBackStanding(e.a,x,y,t);const u=T-g.t;if(u>3&&(u%6)<1.6)bubble(x-3,y-48,'dots')}

/* ---------- light sources that keep glowing in the dark ---------- */
function cxLights(L){const m=(FR.X0+FR.X1)/2;{const m=(FR.X0+FR.X1)/2;L.push([Math.round(frFront(m)),Math.round((wy(m,FR.v0)+yf(m))/2),14,'#bfe6ff',.3+.3*fridgeOpenK()])};if(ballK()>.3)L.push([BALL.x,BALL.y1,14,'#ffffff',.5]);return L}

/* ---------- every frame (from cxFG): scene controllers, shake reset, overlays ---------- */
function cxFG(h,t){const d=cxs();if(d.shk){S.translate(-d.shk[0],-d.shk[1]);d.shk=null}
  mcTick();lisaTick();showTick();pfTick();tayTick();
  if(cxLana()&&d.lanaT!==VN.t0){d.lanaT=VN.t0;setTimeout(()=>{if(cxHere()&&cxLana())cxSay('Ashley','Summertime sadness… але взимку ❄️',3)},2200)}
  cxLanaFilter(t);cxNeonMood(t);cxDisco(t);cxSockFly();cxBraceletFly(t)}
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
  {hit:fridgeHit,on:()=>cxTap('fridge',fridgeOpen,mishaFetch)},
  {box:[CAN.x-15,158,CAN.x+15,200],on:()=>cxTap('can',canFoam,djStart)},
  {hit:carsHit,on:()=>cxTap('cars',carRun,raceStart)},
  {hit:(x,y)=>poufAt(x,y)>=0,on:(x,y)=>{const i=poufAt(x,y);cxTap('pouf'+i,()=>poufHop(i),musicalChairs)}},
  {box:[142,147,262,173],on:()=>cxTap('sofa',pillowToss,pillowFight)},
  {hit:(x,y)=>doorHit(x,y)||wreathHit(x,y),on:()=>cxTap('door',cxBells,lisaStart)}];
