/* A box of fireworks in the Christmas-tree plaza, between the first two dog beds (counting from the left).
   1 click  -> one rocket flies out of the box.
   2 clicks -> everybody runs to the box, takes a firework, spreads over the plaza and lets off three shots each, then goes back to what
               they were doing. The snowman builders come too: the building is on hold meanwhile (fwHold), unless they are in the middle
               of something that can't be left (pulling the person out of the ball, balls on the planks, the ladder): then they join later or stay.
   Prefix fw/FW (one global scope). Hooks: plaza.js (step, draw, click, cursor), bigsnowman.js (bsStep, obstacles), concert.js (ccStart, cursor). */
'use strict';
const FWB={x:290,y:198},FWOB={x:FWB.x,y:FWB.y-1,rx:13,ry:4};        // the box; its footprint nobody walks through
const FW={on:false,cancel:false,rk:[],fx:[],glow:[],done:new Set(),spots:[],idleT:0,tapAt:-1e9,hopT:-9,hot:false,sayT:0,n:0,bus:null,wT:0,bT:0};
const FWC=[['#ff5a5a','#ffd166'],['#7bdff2','#ffffff'],['#6fdc8c','#fff3b0'],['#ff8fd1','#b388ff'],['#ffd166','#ff8f4a'],['#5a8cff','#7bdff2']];
const FWCALL=['Феєрверки!!! 🎆','Біжімо! 🏃','І мені, і мені!','Ура-а-а! 🎇'],FWWOW=['Вау! 😍','Оце так!','Ще! Ще! 🎆','Дивіться, моя! ✨','З Новим роком! 🎉','Бабах! 💥'];
const fwHit=(x,y)=>x>=FWB.x-14&&x<=FWB.x+14&&y>=FWB.y-25&&y<=FWB.y+2;
const fwNear=(x,y)=>bsIn(x,y,FWOB,5);

/* ---------- sound (only when the visitor has turned it on) ---------- */
function fwBus(){if(!SND.on||!SND.ctx)return null;if(!FW.bus){const c=FW.bus=SND.ctx.createDynamicsCompressor();c.threshold.value=-22;c.ratio.value=8;c.connect(SND.master)}return FW.bus}
function fwWhistle(d){const b=fwBus();if(!b||T-FW.wT<.12)return;FW.wT=T;const C=SND.ctx,t=C.currentTime,o=C.createOscillator(),g=C.createGain(),f=650+Math.random()*350;o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.6,t+d);
  env(g,t,.03,.035,d);o.connect(g);g.connect(b);o.start(t);o.stop(t+d+.1);noise(.18,.07,'bandpass',1400,1,0,b)}
function fwBoom(kind){const b=fwBus();if(!b||T-FW.bT<.08)return;FW.bT=T;noise(.55,.3,'lowpass',240+Math.random()*160,.7,0,b);tone(58+Math.random()*24,.3,'sine',.22,0,b);
  for(let i=0;i<(kind==='willow'?9:4);i++)noise(.03,.05,'highpass',3500+Math.random()*3000,1,.12+Math.random()*.6,b)}

/* ---------- rockets and bursts ---------- */
function fwLaunch(x0,y0,big){const x1=cl(x0+(Math.random()-.5)*(big?50:70),18,W-18),y1=(big?18:14)+Math.random()*(big?26:62),c=FWC[FW.n%FWC.length],kind=['ball','ring','willow','ball','heart','star'][Math.floor(Math.random()*6)],d=.62+(y0-y1)/330;FW.n++;
  FW.rk.push({x0,y0,x1,y1,t0:T,d,c,kind,big});fwWhistle(d);for(let i=0;i<7;i++)fwP(x0,y0,(Math.random()-.5)*34,Math.random()*22,.4,i%2?'#ffd166':'#ffffff',30)}
function fwP(x,y,vx,vy,life,c,g=26,tw=0){if(FW.fx.length<2200)FW.fx.push({x,y,vx,vy,t0:T,life,c,g,tw})}
function fwBurst(r){const {x1:x,y1:y,kind}=r,[a,b]=r.c,k=r.big?1.3:1;FW.glow.push({x,y,t0:T,c:a,r:Math.round(15*k)});fwBoom(kind);
  if(kind==='heart'){for(let i=0;i<34;i++){const u=i/34*6.283,hx=16*Math.sin(u)**3,hy=-(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u));fwP(x,y,hx*2*k,hy*2*k,1.3,i%4?'#ff5a7a':'#ffd1dc',12)}return}
  if(kind==='star'){for(let i=0;i<40;i++){const u=i/40*6.283,q=(i%8)/8,v=(20+18*Math.abs(q-.5)*2)*k;fwP(x,y,Math.cos(u)*v,Math.sin(u)*v,1.2,i%2?a:b,16)}return}
  if(kind==='ring'){for(let i=0;i<30;i++){const u=i/30*6.283;fwP(x,y,Math.cos(u)*38*k,Math.sin(u)*38*k,1.15,a,18)}for(let i=0;i<14;i++){const u=i/14*6.283;fwP(x,y,Math.cos(u)*17*k,Math.sin(u)*17*k,1,b,18)}return}
  if(kind==='willow'){for(let i=0;i<34;i++){const u=Math.random()*6.283,v=(10+Math.random()*28)*k;fwP(x,y,Math.cos(u)*v,Math.sin(u)*v-8,1.7+Math.random()*.5,i%3?'#ffd166':'#fff3c8',30,1)}return}
  for(let i=0;i<40;i++){const u=Math.random()*6.283,v=(12+Math.random()*30)*k;fwP(x,y,Math.cos(u)*v,Math.sin(u)*v,1+Math.random()*.5,i%3?a:b,26,i%5===0)}}

/* ---------- everybody: run, take, spread, fire ---------- */
const fwBuildFree=()=>BS.ph==='idle'||BS.ph==='base'||BS.ph==='base2'||(BS.ph==='mid'&&!BS.planks&&!BS.ladder);
const fwHold=()=>FW.on&&fwBuildFree();                             // the snowman waits (bsStep asks)
function fwCall(){if(FW.on)return;if(PZ.round)stopRound();
  if(PZ.feed){PZ.feed=null;PZ.hearts=[];for(const d of PZ.dogs)if(d.bowl!=null){d.bowl=null;d.eat=0;d.wag=0;d.path=null}}
  Object.assign(FW,{on:true,cancel:false,idleT:0,sayT:0});FW.done.clear();
  // launch places: evenly spread over the plaza, clear of the tree, the snowman, the beds and the box
  FW.spots=[];for(let i=0;i<150&&FW.spots.length<44;i++){const q=fromN(i*2.39996,BLK+.13+(1-BLK-.15)*((i*.618)%1));q.x=cl(q.x,14,370);q.y=cl(q.y,150,210);const [nx,ny]=nrm(q.x,q.y);
    if(Math.hypot(nx,ny)<BLK+.08||fwNear(q.x,q.y)||bsObstacles().some(F=>bsIn(q.x,q.y,F,9))||BEDS.some(b=>bsIn(q.x,q.y,{x:b.x,y:b.y-3,rx:16,ry:5},1))||FW.spots.some(o=>Math.hypot(o.x-q.x,(o.y-q.y)*2)<13))continue;FW.spots.push(q)}}
function fwCancel(){if(!FW.on)return;FW.cancel=true;for(const p of PZ.people)if(p.act&&p.act.k==='fw')fwOff(p)}
function fwRecruit(p,i){const a=p.act,A={k:'fw',ph:'wait',t:0,w:Math.random()*.55,i,n:0,item:null};
  if(p.bsOn)A.save={act:a,x:p.x,y:p.y,lift:p.lift||0,jx:p.jx||0,aspd:p.aspd||0,pose:p.pose,dir:p.dir};
  else if(a){if(a.k==='cc'){if(a.mate)ccBreak(p);ccFreeSlot(p)}   // from the concert crowd: ccStep takes them back when they are done
    else if(a.k==='pair')endPair(a.M);else if(a.k==='pet'&&a.d){a.d.petBy=null;a.d.rest=0}else if(a.k==='snowman'&&!a.sm.nose){const j=PZ.snowmen.indexOf(a.sm);if(j>=0)PZ.snowmen.splice(j,1)}}
  p.act=A;p.path=null;p.held=null;p.bowl=0;p.poseT=0;p.lift=0;p.jx=0;p.fr=null;p.phone=null;p.aspd=0;p.moving=false;pzSay(p,'ex',.8);if(i%8===0)bsSay(p,FWCALL[(i/8)%FWCALL.length],1.8)}
// finished: a builder walks back to the ball, everyone else is free again
function fwOff(p){const A=p.act;p.lift=0;p.path=null;FW.done.add(p);A.item=null;if(A.save){if(A.ph!=='back'){A.ph='back';pzRoute(p,A.save.x,A.save.y)}}else{p.act=null;p.idle=.05+Math.random()*.4;p.moving=false}}
function fwPerson(p,dt){const A=p.act;A.t+=dt;const go=m=>{p.pose=A.item?'carry':'walk';return walkPath(p,dt,m)},ph=k=>{A.ph=k;A.t=0};
  if(A.ph==='wait'){p.pose='idle';p.moving=false;p.dir=FWB.x>p.x?1:-1;if(A.t>A.w){const a=A.i*2.39996,k=A.i%3;pzRoute(p,FWB.x+Math.cos(a)*(20+k*7),cl(FWB.y+Math.sin(a)*(6+k*3),150,212));ph('to')}return}
  if(A.ph==='to'){if(go(1.9)||A.t>9){p.path=null;ph('take')}return}
  if(A.ph==='take'){p.pose='pet';p.moving=false;p.dir=FWB.x>p.x?1:-1;if(A.t>.4){A.item=FWC[A.i%FWC.length];FW.hopT=T;const q=FW.spots.length?FW.spots.splice(Math.floor(Math.random()*FW.spots.length),1)[0]:randSpot(.6,1);pzRoute(p,q.x,q.y);ph('away')}return}
  if(A.ph==='away'){if(go(1.6)||A.t>9){p.path=null;p.dir=p.x<PT.x?1:-1;A.next=.5+Math.random()*.7;ph('fire')}return}
  if(A.ph==='fire'){p.pose='thumb';p.moving=false;const u=T-(A.shot||-9);p.lift=u<.36?Math.sin(u/.36*Math.PI)*4:0;
    if(A.n<3&&A.t>=A.next){const m=fwMuzzle(p);fwLaunch(m.x,m.y);A.n++;A.shot=T;A.next=A.t+1.1+Math.random()*.8;if(T>FW.sayT){FW.sayT=T+.9;bsSay(p,pickOne(FWWOW),1.5)}else if(Math.random()<.3)pzSay(p,Math.random()<.5?'heart':'smile',1)}
    if(A.n>=3&&u>1.3)fwOff(p);return}
  if(A.ph==='back'){p.pose='walk';if(!p.path||walkPath(p,dt,1.6)||A.t>25){const s=A.save;Object.assign(p,{act:s.act,x:s.x,y:s.y,lift:s.lift,jx:s.jx,aspd:s.aspd,pose:s.pose,dir:s.dir,path:null,moving:false})}}}
function fwStep(dt){
  FW.rk=FW.rk.filter(r=>{const u=(T-r.t0)/r.d;if(u>=1){fwBurst(r);return false}const q=fwAt(r,u);if(Math.random()<.8)fwP(q.x,q.y+2,(Math.random()-.5)*8,14,.35,Math.random()<.5?'#ffd166':'#ff9a4a',10);return true});
  FW.fx=FW.fx.filter(q=>T-q.t0<q.life);const dr=Math.exp(-dt*1.1);for(const q of FW.fx){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy=q.vy*dr+q.g*dt;q.vx*=dr}
  FW.glow=FW.glow.filter(g=>T-g.t0<.4);
  if(!FW.on||PZ.mode!=='on')return;
  let busy=0;const hold=fwBuildFree();
  PZ.people.forEach((p,i)=>{if(p.act&&p.act.k==='fw'){busy++;return}if(FW.cancel||FW.done.has(p)||p.dpOn||p.hidden||(p.bsOn&&!hold))return;fwRecruit(p,i);busy++});
  FW.idleT=busy?0:FW.idleT+dt;if(FW.idleT>.4)FW.on=false}

/* ---------- input ---------- */
function fwClick(){const n=performance.now(),dbl=n-FW.tapAt<450;FW.tapAt=dbl?-1e9:n;FW.hopT=T;
  if(dbl&&!FW.on){sfxSafe('chime');fwCall();return}
  fwLaunch(FWB.x+(Math.random()-.5)*12,FWB.y-20,true)}
function fwReset(){Object.assign(FW,{on:false,cancel:false,rk:[],fx:[],glow:[],spots:[],hot:false,tapAt:-1e9});FW.done.clear()}

/* ---------- drawing ---------- */
const fwAt=(r,u)=>{const e=1-(1-u)**1.7;return{x:lerp(r.x0,r.x1,e)+Math.sin(u*16+r.t0*9)*.8,y:lerp(r.y0,r.y1,e)}};
const fwMuzzle=p=>{const s=dsc(p.y);return{x:p.x+p.dir*3.5*s,y:p.y-(p.lift||0)-19*s}};
// the firework in someone's hand; x, y, s come from pzPerson (half-pixel drawing is on)
function fwHeld(p,x,y,s){const A=p.act;if(!A.item)return;const up=p.pose==='thumb',hx=x+p.dir*(up?3.5:6.5)*s,hy=y-(up?13:7)*s,[a,b]=A.item;
  R(hx-.5,hy-1*s,1,3*s,'#c9a06a');R(hx-1*s,hy-5*s,2*s,4.5*s,a);R(hx-1*s,hy-3.5*s,2*s,1*s,b);R(hx-.5*s,hy-6*s,1*s,1*s,b);
  if(up&&A.n<3&&A.next-A.t<.6){const f=Math.floor(T*16)%2;R(hx-1,hy-7*s-(f?1:0),2,2,'#fff3c8');R(hx-2+f*3,hy-7.5*s,1,1,'#ffd166')}}
function fwBox(t){const u=T-FW.hopT,q=u<.35?Math.sin(u/.35*Math.PI)*(1-u/.35):0,x=FWB.x,b=FWB.y,w=11+q*2,top=b-12+q*4;
  S.globalAlpha=.18;R(x-13,b-1,27,3,'#1a2350');S.globalAlpha=1;
  if(FW.hot){S.globalAlpha=.22;disc(x,b-13,15,'#ffd166');S.globalAlpha=1}
  // rockets sticking out
  [[-8,8,0],[-4,11,1],[0,9,2],[4,12,3],[8,8,4]].forEach(([dx,h,c],i)=>{const y=top-h+(i%2?-q*3:q),[m,n]=FWC[c];R(x+dx,top-4,1,5,'#c9a06a');R(x+dx-1,y,3,h-3,m);R(x+dx-1,y+3,3,1,n);R(x+dx,y-1,1,1,n);R(x+dx-1,y,1,h-3,shade(m,.3))});
  R(x-w,top,w*2+1,b-top,'#b3202e');R(x-w,top,w*2+1,1,'#e8596a');R(x-w,top,1,b-top,'#d63c4c');R(x+w-1,top,2,b-top,'#7f1420');R(x-w,b-2,w*2+1,1,'#f0c64a');R(x-w,top+2,w*2+1,1,'#f0c64a');
  const cy=Math.round((top+b)/2)+1;fine(()=>{for(let k=0;k<8;k++){const a=k*Math.PI/4;for(let r=1;r<3.5;r+=.5)R(x+Math.cos(a)*r,cy+Math.sin(a)*r,.5,.5,k%2?'#ffffff':'#ffd166')}R(x-.5,cy-.5,1,1,'#ffffff')});
  R(x-w,top,4,1,'#f4f7ff');R(x+w-5,top,5,1,'#f4f7ff');
  if(FW.hot||Math.sin(t*2.3)>.9){R(x-4,top-14,1,3,'#fff6c2');R(x-5,top-13,3,1,'#fff6c2')}}
function fwItems(items,t){items.push({y:FWB.y,draw:()=>fwBox(t)})}
function fwOverlay(){for(const g of FW.glow){const u=(T-g.t0)/.4;S.globalAlpha=.16*(1-u);disc(Math.round(g.x),Math.round(g.y),Math.round(g.r*(.6+.4*u)),g.c)}
  for(const q of FW.fx){const u=(T-q.t0)/q.life;if(q.tw&&u>.5&&Math.sin(T*22+q.x)>.3)continue;S.globalAlpha=u<.6?1:(1-u)/.4;const z=u<.3?1.5:1;Rh(q.x,q.y,z,z,q.c);if(u<.75&&q.life>.9){S.globalAlpha*=.4;Rh(q.x-q.vx*.05,q.y-q.vy*.05,1,1,q.c)}}
  S.globalAlpha=1;for(const r of FW.rk){const q=fwAt(r,cl((T-r.t0)/r.d,0,1));Rh(q.x-.5,q.y,1.5,3,r.c[0]);Rh(q.x,q.y-1,.5,1,'#ffffff');Rh(q.x-.5,q.y+3,1.5,1.5,'#fff3c8')}}
