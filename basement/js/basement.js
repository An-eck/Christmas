/* The basement under Dog Experts — a standalone draft, not connected to the town yet.
   Same conventions as town/: classic script (opens from file://), logical canvas 384×216 drawn at 2×,
   perspective room with the vanishing point VPX/VPY, so it can later move into ROOMDEF as a room.
   Layers: the scene is drawn neutral, then the red light is laid over it (multiply + glow + vignette);
   things that give off light (sparks, the lit buttons, text bubbles) and the little dog go on an unlit overlay. */
'use strict';
const W=384,H=216,SS=2;
const cv=document.getElementById('c'),out=cv.getContext('2d');
const mk=()=>{const c=document.createElement('canvas');c.width=W*SS;c.height=H*SS;const x=c.getContext('2d');x.setTransform(SS,0,0,SS,0,0);return[c,x]};
const [scC,SC]=mk(),[ovC,OV]=mk(),[bgC,BG]=mk();
let S=SC;                                                     // current drawing context
const R=(x,y,w,h,c)=>{S.fillStyle=c;S.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,Math.round(w*2)/2,Math.round(h*2)/2)};
const A=(a,f)=>{const k=S.globalAlpha;S.globalAlpha=k*a;f();S.globalAlpha=k};
const disc=(x,y,r,c)=>{for(let dy=-r;dy<=r;dy+=.5){const w=Math.sqrt(Math.max(0,r*r-dy*dy));R(x-w,y+dy,w*2,.5,c)}};
const line=(x0,y0,x1,y1,c,w=1)=>{const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2)||1;for(let i=0;i<=n;i++)R(x0+(x1-x0)*i/n-w/2,y0+(y1-y0)*i/n-w/2,w,w,c)};
const quadPts=(x0,y0,cx,cy,x1,y1,n)=>{const p=[];for(let i=0;i<=n;i++){const t=i/n;p.push([(1-t)*(1-t)*x0+2*(1-t)*t*cx+t*t*x1,(1-t)*(1-t)*y0+2*(1-t)*t*cy+t*t*y1])}return p};
const poly=(pts,c)=>{S.fillStyle=c;S.beginPath();S.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)S.lineTo(pts[i][0],pts[i][1]);S.closePath();S.fill()};
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ez=t=>t<.5?2*t*t:1-(-2*t+2)**2/2,back=t=>{const c=1.70158;return 1+(c+1)*(t-1)**3+c*(t-1)**2};
const rnd=(a,b)=>a+Math.random()*(b-a);
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the room shell (same geometry as the town rooms) ---------- */
const BX0=72,BX1=312,BY0=24,BY1=128,VPX=192,VPY=76;
const yc=x=>x<BX0?BY0*x/BX0:x>BX1?BY0*(W-x)/(W-BX1):BY0;
const yf=x=>x<BX0?BY1+(BX0-x)/BX0*(H-BY1):x>BX1?BY1+(x-BX1)/(W-BX1)*(H-BY1):BY1;
const wy=(x,v)=>yc(x)+v*(yf(x)-yc(x));
const kAt=x=>(yf(x)-yc(x))/(BY1-BY0),sideOff=(x,d)=>(x>=BX1?-1:1)*d*kAt(x);
// 3×5 pixel letters for the plate and the button numbers
const FONT={S:['111','100','111','001','111'],U:['101','101','101','101','111'],A:['111','101','111','101','101'],N:['101','111','111','111','101'],
  1:['010','110','010','010','111'],2:['111','001','111','100','111'],3:['111','001','111','001','111'],4:['101','101','111','001','001']};
const text3=(s,x,y,k,c)=>[...s].forEach((ch,i)=>FONT[ch].forEach((row,yy)=>[...row].forEach((b,xx)=>{if(b==='1')R(x+i*(4*k)+xx*k,y+yy*k,k,k,c)})));
function drawShell(){S=BG;
  R(0,0,W,H,'#1e1a1c');
  for(let x=0;x<W;x++){const a=yc(x),b=yf(x),side=x<BX0||x>=BX1,n=side?13:12,bw=side?8:14;
    R(x,0,1,a,'#262022');                                                                  // ceiling
    for(let y=Math.floor(a);y<b;y+=.5){const v=(y-a)/(b-a),row=Math.floor(v*n),off=(row%2)*bw/2,col=Math.floor((x+off)/bw);
      const mortar=Math.floor((y+.5-a)/(b-a)*n)!==row||Math.floor(x+off)%bw===0,tone=(col*7+row*3)%5;
      R(x,y,1,.5,mortar?'#3a3436':tone===0?'#7a6868':tone===1?'#907c7a':'#86726f')}
    if(side)A(.32,()=>R(x,a,1,b-a,'#000'))}
  for(let y=BY1;y<H;y++){const u=(y-BY1)/(H-BY1),xl=BX0*(1-u),xr=BX1+(W-BX1)*u,row=Math.floor(Math.sqrt(u)*8);
    R(xl,y,xr-xl,1,row%2?'#6a6264':'#726a6c');if(row!==Math.floor(Math.sqrt((y+1-BY1)/(H-BY1))*8))R(xl,y,xr-xl,1,'#4e4648')}
  for(let i=1;i<12;i++){const xb=BX0+i*(BX1-BX0)/12,xf=i*W/12;for(let y=BY1;y<H;y++){const u=(y-BY1)/(H-BY1);R(lerp(xb,xf,u),y,1,1,'#565052')}}
  for(let i=0;i<9;i++){const x=rnd(110,280),y=rnd(150,205);A(.18,()=>disc(x,y,rnd(3,8),'#3a3234'))}        // stains on the concrete
  R(BX0,BY1,BX1-BX0,2,'#3a3436');
  // the hatch in the ceiling that leads up to Dog Experts, and the metal ladder down the back wall
  poly([[92,1],[124,1],[121,15],[95,15]],'#0c0809');poly([[95,3],[121,3],[119,13],[97,13]],'#3a2a18');A(.6,()=>poly([[98,4],[118,4],[117,12],[99,12]],'#ffcf8a'));
  for(const x of [100,116]){R(x,15,2,BY1-15,'#4a4648');R(x,15,1,BY1-15,'#7a767a')}for(let y=22;y<BY1;y+=8)R(100,y,18,1.5,'#5a5658');
  // the SUSAN plate
  R(160,28,64,22,'#141214');R(161,29,62,20,'#221c20');R(161,29,62,1,'#3a3236');text3('SUSAN',166,32,3,'#f4eeee');
  // wall rings for the chains
  for(const [x,y] of RINGS){disc(x,y+1,3,'#2a2426');disc(x,y,3,'#9a9aa2');disc(x,y,1.6,'#3a3436');R(x-1,y-4,2,2,'#6a6a72')}
  // the buttons panel on the right wall (a box with depth, like wallBox in the town)
  const x0=332,x1=374,v0=.36,v1=.56,d=3;
  A(.35,()=>{for(let x=x0;x<=x1;x++)R(x-1,wy(x,v0)+2,1,wy(x,v1)-wy(x,v0),'#000')});
  poly([[x0,wy(x0,v0)],[x0+sideOff(x0,d),wy(x0,v0)],[x0+sideOff(x0,d),wy(x0,v1)],[x0,wy(x0,v1)]],'#121214');
  for(let x=x0;x<=x1;x++){const xs=x+sideOff(x,d);R(xs,wy(x,v0),1,wy(x,v1)-wy(x,v0),'#2a2a30');R(xs,wy(x,v0),1,1,'#4a4a52')}
  for(let i=0;i<4;i++){const b=BTN[i];text3(String(i+1),b.x-1.5,b.y+7,1,'#d8d8e0')}
  S=SC}
const RINGS=[[160,64],[224,64],[176,123],[208,123]];
const BTN=[0,1,2,3].map(i=>{const x=337+i*9.5,y=wy(x,.43);return{x:x+sideOff(x,3),y}});

/* ---------- state ---------- */
let T=0,last=performance.now(),t0=0;                          // T = seconds since the page opened, t0 = when this visit started
const ST={door:0,lvl:0,lvlT:0,trauma:0,pulse:0,fade:1,leaving:0,look:0,lookTo:0,lookT:0,flick:0,
  P:[{x:0,y:0,fem:1,face:-1,stand:[154,152],target:[172,166],pop:-9,lastCrack:-9,in:0},{x:0,y:0,fem:0,face:1,stand:[232,152],target:[212,166],pop:-9,lastCrack:-9,in:0}],
  sparks:[],dust:[],barks:[],dogT:2,dogBark:-9,lastN:null,music:-1};
function restart(){if(AU.ctx)musicStop();t0=T;Object.assign(ST,{door:0,lvl:0,lvlT:T,trauma:0,pulse:0,lastN:null});ST.P.forEach(p=>{p.in=0;p.lastCrack=-9});ST.sparks.length=0;ST.dust.length=0}
const IN_START=[46,178];

/* ---------- sound (Web Audio; starts on the first click) ---------- */
const AU={ctx:null,master:null,music:null,sfx:null,on:false,muted:false,noise:null,sched:null,step:0,next:0,tr:-1,t0:0,el:null,run:null};
function audioInit(){if(AU.ctx)return;const C=new (window.AudioContext||window.webkitAudioContext)();AU.ctx=C;
  const comp=C.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=4;comp.connect(C.destination);
  AU.master=C.createGain();AU.master.gain.value=0;AU.master.connect(comp);
  AU.music=C.createGain();AU.music.gain.value=.5;AU.music.connect(AU.master);AU.sfx=C.createGain();AU.sfx.gain.value=.8;AU.sfx.connect(AU.master);
  const b=C.createBuffer(1,C.sampleRate*.5,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=b}
function setSound(on,user){audioInit();AU.on=on;if(user)AU.muted=!on;const C=AU.ctx;if(C.state==='suspended')C.resume();AU.master.gain.setTargetAtTime(on?.9:0,C.currentTime,.05);
  if(AU.el)AU.el.muted=!on;const b=document.getElementById('snd');b.textContent=on?'🔊':'🔇';b.setAttribute('aria-pressed',on);b.title=on?'Вимкнути звук':'Увімкнути звук'}
const ok=()=>AU.ctx&&AU.on;
function noiseHit(t,{hp=800,bp=null,q=1,dur=.08,vol=.5,rate=1,bus=AU.sfx}){const C=AU.ctx,s=C.createBufferSource();s.buffer=AU.noise;s.playbackRate.value=rate;
  let n=s;const h=C.createBiquadFilter();h.type='highpass';h.frequency.value=hp;n.connect(h);n=h;if(bp){const f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=bp;f.Q.value=q;n.connect(f);n=f}
  const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.002);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(g);g.connect(bus);s.start(t,rnd(0,.3));s.stop(t+dur+.05)}
function tone(t,{type='sine',f0=440,f1=null,dur=.1,vol=.3,lp=null,a=.003,bus=AU.sfx}){const C=AU.ctx,o=C.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  let n=o;if(lp){const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);n=f}
  const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.05)}
// a whip crack: a very short bright noise snap + a low thump; each one a little different (pitch, length, loudness)
function sCrack(lvl){if(!ok())return;const t=AU.ctx.currentTime+.005,r=rnd(.88,1.15);
  noiseHit(t,{hp:1500*r,bp:3200*r,q:.7,dur:rnd(.05,.08)+lvl*.01,vol:rnd(.55,.7)+lvl*.08,rate:r});noiseHit(t+.012,{hp:4000,dur:.03,vol:.25,rate:r});
  tone(t,{f0:110*r,f1:45,dur:.09,vol:.22+lvl*.05})}
// the little dog: two quick high yips; never twice the same
function sBark(){if(!ok())return;const t=AU.ctx.currentTime,p=rnd(.92,1.12),n=Math.random()<.35?2:1;
  for(let i=0;i<n;i++){const s=t+i*rnd(.11,.15);tone(s,{type:'triangle',f0:1250*p,f1:700*p,dur:.075,vol:.17,lp:2600});tone(s,{type:'square',f0:620*p,f1:420*p,dur:.06,vol:.035,lp:1800});noiseHit(s,{hp:900,bp:1800*p,q:2,dur:.05,vol:.08})}}
function sCreak(){if(!ok())return;const t=AU.ctx.currentTime;tone(t,{type:'sawtooth',f0:95,f1:62,dur:.7,vol:.08,lp:600,a:.08});noiseHit(t+.55,{hp:200,bp:500,q:1,dur:.25,vol:.18})}
function sClick(){if(!ok())return;const t=AU.ctx.currentTime;tone(t,{type:'square',f0:300,f1:180,dur:.05,vol:.06,lp:1500})}
/* music: four buttons, four tracks. Until the owner sends her tracks, each button plays its own dark synth loop.
   To use a real track: put the file in basement/audio/ and set file:'audio/….mp3' (and bpm, so the whips stay on the beat). */
const TRACKS=[
  {title:'Трек 1',bpm:92, root:45,kick:'x.......x.x.....',clap:'....x.......x...',hat:'..x...x...x...x.',bass:[0,0,null,0,null,null,3,null,0,0,null,0,null,7,5,null],pad:[0,3,7]},
  {title:'Трек 2',bpm:104,root:43,kick:'x...x...x...x...',clap:'....x.......x..x',hat:'x.x.x.x.x.x.x.x.',bass:[0,null,0,null,10,null,0,null,0,null,0,null,8,null,7,null],pad:[0,3,10]},
  {title:'Трек 3',bpm:120,root:41,kick:'x..x..x.x..x..x.',clap:'....x.......x...',hat:'.xxx.xxx.xxx.xxx',bass:[0,0,12,0,0,0,12,0,3,3,15,3,5,5,17,5],pad:[0,3,7]},
  {title:'Трек 4',bpm:80, root:38,kick:'x.........x.....',clap:'........x.......',hat:'....x.......x...',bass:[0,null,null,null,null,null,null,null,1,null,null,null,null,null,null,null],pad:[0,1,7]}];
const hz=m=>440*2**((m-69)/12);
function step(i,t){const tr=TRACKS[AU.tr],k=i%16,bar=Math.floor(i/16),sp=60/tr.bpm/4,M=AU.run;
  if(tr.kick[k]==='x')tone(t,{f0:130,f1:42,dur:.28,vol:.55,bus:M});
  if(tr.clap[k]==='x')for(let j=0;j<3;j++)noiseHit(t+j*.009,{hp:700,bp:1300,q:.9,dur:.07,vol:.22,bus:M});
  if(tr.hat[k]==='x')noiseHit(t,{hp:7000,dur:.035,vol:.07+(k%4===2?.03:0),bus:M});
  const b=tr.bass[k];if(b!=null)tone(t,{type:'sawtooth',f0:hz(tr.root+b),dur:sp*1.8,vol:.16,lp:380,bus:M});
  if(k===0){for(const n of tr.pad){const f=hz(tr.root+24+n+(bar%4===3?-2:0));for(const det of [-4,4]){const C=AU.ctx,o=C.createOscillator(),g=C.createGain(),lp=C.createBiquadFilter();o.type='sawtooth';o.frequency.value=f;o.detune.value=det;lp.type='lowpass';lp.frequency.value=700;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+sp*6);g.gain.linearRampToValueAtTime(0,t+sp*16);o.connect(lp);lp.connect(g);g.connect(M);o.start(t);o.stop(t+sp*16+.05)}}}}
function musicStop(){if(AU.sched){clearInterval(AU.sched);AU.sched=null}if(AU.run){const g=AU.run,t=AU.ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.05);setTimeout(()=>g.disconnect(),150);AU.run=null}if(AU.el){AU.el.pause();AU.el=null}AU.tr=-1;ST.music=-1;ST.lastN=null}
function musicPlay(i){audioInit();if(!AU.on&&!AU.muted)setSound(true);const same=ST.music===i;musicStop();sClick();if(same)return;
  const tr=TRACKS[i],C=AU.ctx;AU.tr=i;ST.music=i;ST.lastN=null;
  if(tr.file){const el=new Audio(tr.file);el.loop=true;el.volume=.85;el.muted=!AU.on;el.play().catch(()=>{});AU.el=el;AU.t0=C.currentTime;return}
  AU.run=C.createGain();AU.run.connect(AU.music);AU.step=0;AU.next=C.currentTime+.08;AU.t0=AU.next;
  AU.sched=setInterval(()=>{const sp=60/tr.bpm/4;while(AU.next<C.currentTime+.12){step(AU.step,AU.next);AU.step++;AU.next+=sp}},25)}
// the beat clock the whips follow: the music when a track plays, otherwise a quiet 90 bpm of our own
function beatClock(){const tr=ST.music>=0?TRACKS[ST.music]:null;
  if(tr&&AU.ctx&&(tr.bpm||!tr.file))return{now:AU.ctx.currentTime-AU.t0,spb:60/(tr.bpm||90)};
  return{now:T-t0-3.4,spb:60/90}}

/* ---------- people ---------- */
const SKIN='#e2b394',HAIR='#4a2a1c';
// a person in a black latex suit and a black mask; returns where the whip hand is
function latex(p,arm,walk){const s=2,f=p.face,pop=cl((T-p.pop)/.22,0,1),sx=pop<1?lerp(1.16,1,back(pop)):1,sy=pop<1?lerp(.86,1,back(pop)):1;
  const ox=p.x,oy=p.y,Q=(dx,dy,w,h,c)=>R(ox+(f<0?-dx-w:dx)*s*sx,oy+dy*s*sy,w*s*sx,h*s*sy,c),suit='#0d0d11',hl='#d8d8e6',hl2='#6a6a7a';
  A(.45,()=>R(ox-8,oy-1,16,3,'#000'));
  const lg=walk?Math.round(Math.sin(walk)*1.5):0;
  Q(-3+lg,-2,3,2,'#040405');Q(1-lg,-2,3,2,'#040405');Q(-3+lg*.5,-9,3,7,suit);Q(1-lg*.5,-9,3,7,suit);Q(-2+lg*.5,-8,1,5,hl2);
  if(p.fem){Q(-3,-11,7,2,suit);Q(-2,-14,5,3,suit);Q(-3,-18,7,4,suit)}else{Q(-3,-11,7,2,suit);Q(-4,-18,9,7,suit)}
  Q(-2,-17,1,5,hl);Q(2,-16,1,2,hl2);Q(-1,-19,3,1,suit);
  Q(-2,-24,5,5,suit);Q(-1,-25,3,1,suit);Q(1,-23,1,2,hl);Q(0,-22,1,3,'#22222a');                      // mask, its sheen, a zip
  if(p.fem)Q(-4,-23,2,5,suit);                                                                            // a ponytail out of the mask
  Q(-5,-18,2,7,suit);                                                                                     // back arm
  const shx=ox+f*2*s*sx,shy=oy-17*s*sy,ang=arm,hx=shx+Math.cos(ang)*12*f,hy=shy+Math.sin(ang)*12;
  line(shx,shy,hx,hy,suit,4);R(hx-1.5,hy-1.5,3,3,'#3a2416');return[hx,hy]}
// Susan: a woman in black clothes, chained to the wall like a star, blindfolded; her head turns from side to side
function susan(){const cx=192,base=124,s=2,cloth='#141416',fold='#2c2c34',L=ST.look;
  const sway=Math.sin(T*.9)*.3;
  // chains from the rings to the cuffs (a little slack, swaying)
  const cuffs=[[cx-31,base-61],[cx+31,base-61],[cx-14,base-5],[cx+14,base-5]];
  RINGS.forEach(([rx,ry],i)=>{const [qx,qy]=cuffs[i],pts=quadPts(rx,ry+2,(rx+qx)/2+sway,(ry+qy)/2+4,qx,qy,10);pts.forEach(([x,y],j)=>R(x-.5,y-.5,j%2?1:1.5,j%2?1.5:1,j%2?'#8a8a94':'#b0b0ba'))});
  // arms up and out
  line(cx-7,base-42,cx-28,base-60,cloth,4);line(cx+7,base-42,cx+28,base-60,cloth,4);R(cx-33,base-64,4,4,SKIN);R(cx+29,base-64,4,4,SKIN);
  R(cx-33,base-61,6,3,'#7a7a84');R(cx+27,base-61,6,3,'#7a7a84');R(cx-33,base-61,6,1,'#a8a8b2');R(cx+27,base-61,6,1,'#a8a8b2');
  // body: black long-sleeve top, belt, black trousers, boots
  R(cx-9,base-45,18,22,cloth);R(cx-7,base-43,2,18,fold);R(cx+4,base-42,1,12,fold);R(cx-9,base-24,18,3,'#1e1e24');R(cx-1,base-24,2,3,'#8a8a94');
  line(cx-4,base-21,cx-13,base-6,cloth,6);line(cx+4,base-21,cx+13,base-6,cloth,6);line(cx-6,base-19,cx-12,base-9,fold,1);
  R(cx-18,base-5,8,5,'#060607');R(cx+10,base-5,8,5,'#060607');R(cx-17,base-8,7,3,'#7a7a84');R(cx+10,base-8,7,3,'#7a7a84');R(cx-17,base-8,7,1,'#a8a8b2');R(cx+10,base-8,7,1,'#a8a8b2');
  R(cx-2,base-49,4,4,SKIN);                                                                             // neck
  const hx=cx+L*3,hy=base-56;
  R(hx-8,hy-6,16,14,HAIR);                                                                              // hair behind
  disc(hx+L,hy,6,SKIN);R(hx-7,hy-8,14,5,HAIR);R(hx-8,hy-5,3,12,HAIR);R(hx+5,hy-5,3,12,HAIR);           // face, fringe, sides
  R(hx-7+L,hy-2,14,3,'#101012');R(hx-7+L,hy-2,14,1,'#2a2a30');R(hx+(L>=0?-9:7),hy-2,2,5,'#101012');   // blindfold and its tie
  R(hx-1+L*2,hy+3,3,1,'#b4625c')}                                                                       // lips
function lookStep(dt){if(T>ST.lookT){ST.lookT=T+rnd(1.1,2.6)-ST.lvl*.2;const opts=[-1,0,1].filter(v=>v!==ST.lookTo);ST.lookTo=opts[Math.random()*opts.length|0]}
  ST.look+=(ST.lookTo-ST.look)*(1-Math.exp(-dt*4))}

/* ---------- the metal door on the left wall ---------- */
const DX0=18,DX1=50,DV0=.3;
function door(){const k=ez(cl(ST.door,0,1));
  for(let x=DX0-2;x<=DX1+2;x++)R(x,wy(x,DV0)-2,1,wy(x,1)-wy(x,DV0)+2,'#3a3a40');                         // frame
  for(let x=DX0;x<=DX1;x++){const a=wy(x,DV0),b=wy(x,1)-1;R(x,a,1,b-a,k>0?'#050304':'#17171a')}
  if(k>0){A(.5,()=>{for(let x=DX0;x<=DX1;x++){const a=wy(x,DV0),b=wy(x,1);R(x,b-8,1,7,'#2a1010')}})}
  // the leaf turns on its hinges (on the side nearer the back wall) into the room, so the dark doorway opens up
  const hx=DX1,ex=lerp(DX0,DX1+16,k),eTop=lerp(wy(DX0,DV0),wy(DX1,DV0)-2,k),eBot=lerp(wy(DX0,1)-1,wy(DX1,1)+14,k),hT=wy(hx,DV0),hB=wy(hx,1)-1;
  poly([[hx,hT],[ex,eTop],[ex,eBot],[hx,hB]],'#17171a');
  const Pt=(u,v)=>[lerp(hx,ex,u),lerp(lerp(hT,eTop,u),lerp(hB,eBot,u),v)];
  for(let u=.05;u<.9;u+=.2)for(const v of [.04,.96]){const [x,y]=Pt(u,v);R(x,y,1,1,'#55555e')}
  {const [a0,b0]=Pt(.05,.48),[a1,b1]=Pt(.95,.48);line(a0,b0,a1,b1,'#26262b')}
  {const [x,y]=Pt(.9,.55);R(x-1,y,3,1.5,'#8a8a94');R(x+1,y,1.5,4,'#6a6a74')}                           // lever handle
  if(k>0){const [x,y]=Pt(1,0),[x2,y2]=Pt(1,1);line(x,y,x2,y2,'#3a3a40')}}

/* ---------- the cage with the maltipoo (back right, standing on the floor) ---------- */
const CG={cx:296,fy:137,w:40,h:34,k:.86};   // back face right against the back wall (y=BY1), in the right corner
function cageGeo(){const {cx,fy,w,h,k}=CG,x0=cx-w/2,x1=cx+w/2,top=fy-h,P=(x,y)=>[VPX+(x-VPX)*k,VPY+(y-VPY)*k];return{x0,x1,top,fy,P,b00:P(x0,fy),b10:P(x1,fy),b01:P(x0,top),b11:P(x1,top)}}
function cageBack(){const G=cageGeo(),bar='#8a8a96';
  A(.28,()=>poly([[G.b01[0]+2,G.b01[1]+2],[G.b11[0]+3,G.b11[1]+2],[G.b10[0]+3,G.b10[1]],[G.b00[0]+2,G.b00[1]]],'#000'));   // its shadow on the wall behind
  A(.5,()=>poly([[G.x0-2,G.fy+2],[G.x1+3,G.fy+2],[G.b10[0]+3,G.b10[1]],[G.b00[0]-2,G.b00[1]]],'#000'));
  for(let i=0;i<=8;i++){const x=lerp(G.b00[0],G.b10[0],i/8);line(x,G.b01[1],x,G.b00[1],bar,1)}line(G.b01[0],G.b01[1],G.b11[0],G.b11[1],bar,1);
  for(let i=0;i<=4;i++){const u=i/4,x=lerp(G.x0,G.b00[0],u);line(x,lerp(G.top,G.b01[1],u),x,lerp(G.fy,G.b00[1],u),bar,1)}
  poly([[G.x0,G.fy],[G.x1,G.fy],G.b10,G.b00],'#4a4a54')}
function cageFront(){const G=cageGeo(),bar='#f2c4c8',bar2='#b87c84';
  for(let x=G.x0;x<=G.x1+.1;x+=5)line(x,G.top,x,G.fy,bar,1);line(G.x0,G.top,G.x1,G.top,bar,1.5);line(G.x0,G.fy,G.x1,G.fy,bar,1.5);
  line(G.x0,G.top,G.b01[0],G.b01[1],bar2,1);line(G.x1,G.top,G.b11[0],G.b11[1],bar2,1);line(G.x0,G.fy,G.b00[0],G.b00[1],bar2,1);
  for(let i=1;i<6;i++){const x=lerp(G.x0,G.x1,i/6);line(x,G.top,G.P(x,G.top)[0],G.b01[1],bar2,1)}
  line(CG.cx-5,G.top-4,CG.cx+5,G.top-4,bar,1.5);R(CG.cx-5,G.top-4,1,4,bar);R(CG.cx+4,G.top-4,1,4,bar)}
// a small curly brown maltipoo sitting in the cage; barks all the time, not scared (ears up, tail wagging); drawn already lit
function dog(){const G=cageGeo(),m=G.P(CG.cx,G.fy),cx=(CG.cx+m[0])/2+2,b=T-ST.dogBark<.16,hop=b?1.5:0,fy=(G.fy+m[1])/2+2-hop,s=2;
  const fur='#b06640',hi='#e09a64',dk='#70381e',Q=(dx,dy,w,h,c)=>R(cx+dx*s,fy+dy*s,w*s,h*s,c),wag=Math.sin(T*16)>0;
  A(.4,()=>R(cx-8,fy+hop,18,2,'#000'));
  Q(5,-9+(wag?-1:0),1,4,fur);Q(wag?6:4,-11+(wag?-1:0),2,2,hi);                                          // wagging tail
  Q(-3,-7,9,6,fur);Q(-2,-8,7,1,hi);Q(-3,-2,2,2,dk);Q(2,-2,2,2,dk);Q(4,-3,2,2,dk);
  for(const [x,y] of [[-1,-6],[2,-5],[4,-7],[1,-3],[3,-4]])Q(x,y,1,1,hi);                                 // curls
  Q(-8,-14,7,6,fur);Q(-7,-15,5,1,hi);Q(-6,-14,1,1,hi);Q(-9,-13,2,5,dk);Q(-2,-13,2,5,dk);                  // head + floppy ears (up when barking)
  if(b){Q(-9,-14,2,2,dk);Q(-2,-14,2,2,dk)}
  Q(-6,-12,1,1,'#120a08');Q(-4,-12,1,1,'#120a08');Q(-10,-10,3,2,hi);Q(-10,-10,1,1,'#120a08');
  if(b){Q(-10,-8,3,1,'#5a1018');Q(-10,-8,2,1,'#f08090')}}
function dogStep(){if(T>ST.dogT&&ST.fade<.05){ST.dogBark=T;ST.dogT=T+rnd(.45,1.15)*(1-ST.lvl*.15);sBark();
  ST.barks.push({t:T,x:CG.cx-16+rnd(-5,5),y:CG.fy-CG.h-6+rnd(-4,2),txt:Math.random()<.3?'Гав! Гав!':'Гав!'})}
  ST.barks=ST.barks.filter(b=>T-b.t<.7)}
function bubble(b){const k=T-b.t,a=k<.08?k/.08:k>.5?1-(k-.5)/.2:1,y=b.y-k*6;S.save();S.globalAlpha=a;S.font='700 7px "Pixelify Sans",system-ui,sans-serif';
  const w=S.measureText(b.txt).width+6;S.fillStyle='#fff6ee';S.beginPath();S.roundRect(b.x-w/2,y-7,w,10,3);S.fill();poly([[b.x+2,y+3],[b.x+6,y+3],[b.x+6,y+6]],'#fff6ee');
  S.fillStyle='#3a1018';S.textAlign='center';S.fillText(b.txt,b.x,y+.5);S.restore()}

/* ---------- the scene: intro, whips, intensity ---------- */
const LVL_BEATS=[2,1,.5,.5],LVL_TRAUMA=[.16,.24,.34,.46];
function setLvl(n){ST.lvl=cl(n,0,3);ST.lvlT=T;ST.lastN=null}
function crack(p){p.lastCrack=T;const [tx,ty]=p.target,l=ST.lvl;sCrack(l);
  if(!REDUCED)ST.trauma=Math.min(1,ST.trauma+LVL_TRAUMA[l]);ST.pulse=Math.min(.35,ST.pulse+.1+l*.05);
  for(let i=0;i<6+l*6;i++){const a=rnd(Math.PI*1.05,Math.PI*1.95),v=rnd(30,70)*(1+l*.25);ST.sparks.push({x:tx,y:ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7,t:T,life:rnd(.22,.42)})}
  for(let i=0;i<3+l;i++)ST.dust.push({x:tx+rnd(-6,6),y:ty+rnd(-1,2),r:rnd(2,4),t:T,life:rnd(.5,.9),vx:rnd(-8,8)})}
function sceneStep(dt){const k=T-t0;
  ST.door=k<1.2?0:k<3.8?cl((k-1.2)/.5,0,1):cl(1-(k-3.8)/.6,0,1);if(k>1.2&&k-dt<=1.2)sCreak();if(k>3.8&&k-dt<=3.8)sCreak();
  ST.P.forEach((p,i)=>{const s0=1.7+i*.65,u=cl((k-s0)/1.5,0,1);p.vis=k>=s0;p.walk=u>0&&u<1?k*10:0;
    const mid=[lerp(IN_START[0],p.stand[0],.45),lerp(IN_START[1],p.stand[1],.35)+8];
    if(u<.5){const v=ez(u*2);p.x=lerp(IN_START[0],mid[0],v);p.y=lerp(IN_START[1],mid[1],v);p.face=1}else{const v=ez((u-.5)*2);p.x=lerp(mid[0],p.stand[0],v);p.y=lerp(mid[1],p.stand[1],v);p.face=u>=1?(i===0?1:-1):(p.stand[0]>mid[0]?1:-1)}
    p.in=u>=1});
  const ready=ST.P.every(p=>p.in)&&k>4.4;
  if(ST.lvl>0&&T-ST.lvlT>4)setLvl(ST.lvl-1);                                                               // calms down without clicks
  if(ready){const c=beatClock(),ib=LVL_BEATS[ST.lvl]*c.spb,n=Math.floor(c.now/ib);
    if(ST.lastN!==null&&n===ST.lastN+1){if(ST.lvl===3)ST.P.forEach(crack);else crack(ST.P[n%2])}ST.lastN=n;
    ST.toNext=(n+1)*ib-c.now;ST.ib=ib;ST.nextWho=ST.lvl===3?-1:(n+1)%2}
  ST.trauma=Math.max(0,ST.trauma-dt*1.5);ST.pulse=Math.max(0,ST.pulse-dt*2.2);
  ST.sparks=ST.sparks.filter(s=>T-s.t<s.life);ST.dust=ST.dust.filter(d=>T-d.t<d.life)}
// the whip arm: wind-up before the crack, the snap onto the floor, then the whip lies slack
function armOf(p,i){if(!p.in)return{arm:.9,whip:'carry'};const since=T-p.lastCrack,wind=Math.min(.32,(ST.ib||1)*.6),mine=ST.nextWho===-1||ST.nextWho===i;
  if(mine&&ST.toNext!=null&&ST.toNext<wind){const u=1-ST.toNext/wind;return{arm:lerp(.7,-1.9,ez(u)),whip:'up',u}}
  if(since<.09)return{arm:.75,whip:'snap'};return{arm:lerp(.75,.6,cl(since,0,1)),whip:'rest'}}
function drawWhip(p,h,st){const [tx,ty]=p.target,c='#140a06',f=p.face;let pts;
  if(st.whip==='carry')pts=quadPts(h[0],h[1],h[0]+f*2,h[1]+10,h[0]-f*4,p.y-1,12);
  else if(st.whip==='up'){const u=st.u,bx=h[0]-f*lerp(6,20,u),by=h[1]-lerp(4,26,u);pts=quadPts(h[0],h[1],h[0]-f*lerp(14,4,u),h[1]+lerp(6,-30,u),bx,lerp(p.y-1,by,u),14)}
  else if(st.whip==='snap')pts=quadPts(h[0],h[1],(h[0]+tx)/2,Math.min(h[1],ty)-8,tx,ty,16);
  else{const sag=cl((T-p.lastCrack)*3,0,1);pts=quadPts(h[0],h[1],lerp((h[0]+tx)/2,h[0]+f*3,sag),lerp(h[1]-4,ty-1,sag),tx,ty,16)}
  for(let i=1;i<pts.length;i++)line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],c,i<4?1.5:1);
  if(st.whip==='snap'){A(.7,()=>{for(let i=2;i<pts.length;i+=3)R(pts[i][0]-.5,pts[i][1]-1.5,1,1,'#a08070')})}}

/* ---------- light ---------- */
function light(){const c=out.canvas,Wd=c.width,Hd=c.height,gx=192*SS,gy=24*SS;
  ST.flick=Math.random()<.004?.1:Math.max(0,ST.flick-.02);const fl=.93+.04*Math.sin(T*7.3)+.03*Math.sin(T*23.1)-ST.flick;
  out.save();out.globalCompositeOperation='multiply';out.fillStyle='#ff4652';out.fillRect(0,0,Wd,Hd);       // the whole room turns red
  const rg=out.createRadialGradient(gx,gy+60,20,gx,gy+150,Wd*.72);rg.addColorStop(0,'#ffffff');rg.addColorStop(.5,'#ddd0d0');rg.addColorStop(1,'#4a3a3e');out.fillStyle=rg;out.fillRect(0,0,Wd,Hd);
  out.globalCompositeOperation='screen';const p=ST.pulse;
  const g2=out.createRadialGradient(gx,gy,6,gx,gy+100,Wd*.6);g2.addColorStop(0,`rgba(255,80,90,${(.5+p)*fl})`);g2.addColorStop(.35,`rgba(255,25,45,${(.2+p*.6)*fl})`);g2.addColorStop(1,'rgba(255,0,20,0)');out.fillStyle=g2;out.fillRect(0,0,Wd,Hd);
  const g3=out.createRadialGradient(gx,gy,0,gx,gy,34);g3.addColorStop(0,`rgba(255,235,235,${.95*fl})`);g3.addColorStop(1,'rgba(255,40,60,0)');out.fillStyle=g3;out.fillRect(gx-40,gy-40,80,80);
  out.globalCompositeOperation='source-over';const v=out.createRadialGradient(Wd/2,Hd/2,Hd*.38,Wd/2,Hd/2,Wd*.66);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(18,0,4,.6)');out.fillStyle=v;out.fillRect(0,0,Wd,Hd);
  out.restore()}

/* ---------- frame ---------- */
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  lookStep(dt);sceneStep(dt);dogStep();
  if(ST.leaving){ST.fade=Math.min(1,ST.fade+dt*2.2);if(ST.fade>=1){ST.leaving=0;restart()}}else ST.fade=Math.max(0,ST.fade-dt*1.6);
  // camera shake from decaying trauma (summed sines, not random noise)
  const sh=ST.trauma*ST.trauma,ox=Math.sin(T*47)*3*sh+Math.sin(T*31)*1.5*sh,oy=Math.sin(T*53)*2*sh;
  // the lit scene
  SC.setTransform(SS,0,0,SS,ox*SS,oy*SS);S=SC;SC.drawImage(bgC,0,0,W,H);
  R(191.5,0,1,18,'#1a1a1a');poly([[186,18],[198,18],[196,22],[188,22]],'#141416');R(189,22,6,3,'#ffe8ea');   // the lamp on its cord
  door();susan();cageBack();
  for(const d of ST.dust){const k=(T-d.t)/d.life;A((1-k)*.5,()=>disc(d.x+d.vx*k,d.y-k*4,d.r*(1+k*1.5),'#a89894'))}
  const order=ST.P.map((p,i)=>[p,i]).filter(([p])=>p.vis).sort((a,b)=>a[0].y-b[0].y);
  for(const [p,i] of order){const st=armOf(p,i),h=latex(p,st.arm,p.walk);drawWhip(p,h,st);p.hand=h}
  out.setTransform(1,0,0,1,0,0);out.drawImage(scC,0,0);light();
  // the unlit overlay: the little dog and the cage front, lit buttons, sparks, bubbles
  OV.setTransform(SS,0,0,SS,ox*SS,oy*SS);OV.clearRect(-20,-20,W+40,H+40);S=OV;
  dog();cageFront();
  BTN.forEach((b,i)=>{const on=ST.music===i,pr=on?.5:0;disc(b.x,b.y+.5,3,'#4a060e');disc(b.x,b.y+pr,2.6,on?'#ffd6dc':'#c4192c');R(b.x-1.5,b.y-2+pr,2,1,on?'#ffffff':'#f0707c');
    if(on){A(.3+.15*Math.sin(T*6),()=>disc(b.x,b.y,8,'#ff5a6a'))}});
  for(const s of ST.sparks){const k=(T-s.t)/s.life,x=s.x+s.vx*(T-s.t),y=s.y+s.vy*(T-s.t)+60*(T-s.t)**2;A(1-k,()=>R(x,y,1,1,k<.4?'#fff6d0':'#ffc04a'))}
  ST.barks.forEach(bubble);
  if(ST.fade>0){OV.setTransform(1,0,0,1,0,0);OV.fillStyle=`rgba(4,0,1,${ST.fade})`;OV.fillRect(0,0,ovC.width,ovC.height)}
  out.drawImage(ovC,0,0);S=SC;
  requestAnimationFrame(frame)}

/* ---------- input ---------- */
function hitAt(e){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  for(let i=0;i<4;i++){const b=BTN[i];if(Math.abs(x-b.x)<5&&Math.abs(y-b.y)<6)return{k:'btn',i}}
  for(const p of ST.P)if(p.vis&&Math.abs(x-p.x)<12&&y<p.y+3&&y>p.y-54)return{k:'person',p};
  const G=cageGeo();if(x>G.x0-2&&x<G.x1+6&&y>G.top-8&&y<G.fy+3)return{k:'dog'};
  return null}
cv.addEventListener('pointerdown',e=>{if(ST.leaving)return;audioInit();if(!AU.on&&!AU.muted)setSound(true);const h=hitAt(e);if(!h)return;
  if(h.k==='btn')musicPlay(h.i);
  else if(h.k==='person'){if(!h.p.in)return;h.p.pop=T;setLvl(ST.lvl+1);document.getElementById('hint').classList.add('hide')}
  else if(h.k==='dog'){ST.dogT=T}});
cv.addEventListener('pointermove',e=>{cv.style.cursor=hitAt(e)?'pointer':'default'});
document.getElementById('snd').addEventListener('click',()=>setSound(!AU.on,true));
document.getElementById('up').addEventListener('click',()=>{if(!ST.leaving){ST.leaving=1;musicStop();setLvl(0)}});
addEventListener('visibilitychange',()=>{if(AU.ctx&&document.hidden)AU.ctx.suspend();else if(AU.ctx&&AU.on)AU.ctx.resume()});
setTimeout(()=>document.getElementById('hint').classList.add('hide'),9000);

drawShell();requestAnimationFrame(t=>{last=t;restart();requestAnimationFrame(frame)});
