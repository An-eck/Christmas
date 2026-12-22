/* Big snowman: on the first visit to the tree plaza a crew rolls a snowman as tall as the tree (left of it).
   Base ball (with an unlucky colleague rolled into it and rescued), middle + head rolled up planks, then a ladder
   and decorations. Runs ~70 s (22.12: shorter waits and brisker work, was ~95 s); the finished snowman stays until the page is reloaded.
   Everything here is prefixed bs/BS: classic scripts share one global scope. */
'use strict';
const SNM={x:58,b:168,r:[30,21,15],c:[{x:58,y:138},{x:58,y:92},{x:58,y:59}]};
const BSG={x:124,y:180};                                     // foot of the planks
const BSTOP=[{x:82,y:118},{x:75,y:79}];                       // plank tops: base shoulder, middle shoulder
const BSL={g:{x:100,y:186},top:{x:74,y:64}};                  // ladder foot / top
const BSPTS={base:[{x:22,y:184},{x:70,y:194},{x:140,y:195},{x:152,y:186},{x:112,y:178},{x:58,y:168}],
  mid:[{x:18,y:186},{x:58,y:193},{x:104,y:193},{x:135.2,y:180}],head:[{x:150,y:197},{x:198,y:198},{x:212,y:192},{x:168,y:190}]};
const BSV=36,BSVS=97;                                        // top rolling speed; where the unlucky one stands (distance along the base path)
const BSANG=[Math.atan2(BSTOP[0].y-BSG.y,BSTOP[0].x-BSG.x)+2*Math.PI,Math.atan2(BSTOP[1].y-BSG.y,BSTOP[1].x-BSG.x)+2*Math.PI];
const BSLEN=[Math.hypot(BSTOP[0].x-BSG.x,BSTOP[0].y-BSG.y),Math.hypot(BSTOP[1].x-BSG.x,BSTOP[1].y-BSG.y)];
const BSLANG=Math.atan2(BSL.top.y-BSL.g.y,BSL.top.x-BSL.g.x)+2*Math.PI,BSLLEN=Math.hypot(BSL.top.x-BSL.g.x,BSL.top.y-BSL.g.y);
const BSSPOT=Array.from({length:26},()=>({a:Math.random()*6.283,d:.25+Math.random()*.68,z:Math.random()<.3?2:1,c:Math.random()<.5?'#c3cde6':'#d6deef'}));
const BS={ph:'idle',pt:0,wait:1.5,done:0,crew:[],team:[],balls:[],built:[0,0,0],deco:{},garl:0,planks:null,ladder:null,fly:[],parts:[],foot:null,vic:null,victim:null,talkT:0,ev:{}};
function bsReset(){for(const p of BS.crew)bsLeave(p,1);Object.assign(BS,{ph:'idle',pt:0,wait:1.5,done:0,crew:[],team:[],balls:[],built:[0,0,0],deco:{},garl:0,planks:null,ladder:null,fly:[],parts:[],foot:null,vic:null,victim:null,talkT:0,ev:{},mid:null,head:null,thrower:null,climber:null,holder:null,task:0,tst:'',fl:null,crew0:null,flash:0,fwN:0,pose:[],photo:null,vicDone:0});bsHideSay()}
function bsOnOpen(){if(!BS.done)bsReset();else{BS.crew=[];BS.team=[];bsHideSay()}}
const bsPick=a=>a[Math.floor(rnd()*a.length)];

/* ---------- text bubbles (HTML, follow the speaker) ---------- */
const BSB=new Map(),bsLayer=document.getElementById('pz');
function bsSay(o,text,d=2.2){let b=BSB.get(o);if(!b){const el=document.createElement('div');el.className='say say2';el.style.zIndex=2;bsLayer.appendChild(el);b={el};BSB.set(o,b)}b.el.textContent=text;b.until=T+d;b.el.style.display=''}
function bsHideSay(){for(const b of BSB.values()){b.until=0;b.el.style.display='none'}}
function bsAnchor(o){if(o==='snow')return{x:SNM.x+2,y:30};if(o.hidden&&BS.vic&&BS.vic.pt)return{x:BS.vic.pt.x,y:BS.vic.pt.y-10};
  const s=dsc(o.y);return{x:o.x,y:o.y-(o.lift||0)-16*s-3-(o.bub&&T<o.bubT?13:0)}}
function bsBubbles(){for(const [o,b] of BSB){if(T>b.until||PZ.mode!=='on'){if(b.el.style.display!=='none')b.el.style.display='none';continue}const a=bsAnchor(o);b.el.style.left=(a.x/W*100)+'%';b.el.style.top=(a.y/H*100)+'%'}}

/* ---------- geometry helpers ---------- */
function bsPath(pts){let L=0;const seg=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b.x-a.x,b.y-a.y);seg.push({a,b,l,s0:L});L+=l}return{pts,seg,L}}
function bsAt(P,s){s=cl(s,0,P.L);let g=P.seg[P.seg.length-1];for(const q of P.seg)if(s<=q.s0+q.l){g=q;break}const u=g.l?cl((s-g.s0)/g.l,0,1):0;return{x:lerp(g.a.x,g.b.x,u),y:lerp(g.a.y,g.b.y,u),dx:(g.b.x-g.a.x)/g.l,dy:(g.b.y-g.a.y)/g.l}}
const bsF=y=>1+Math.max(0,y-178)/60;                         // a ball nearer the viewer looks bigger
function bsIn(x,y,F,m=0){const a=(x-F.x)/(F.rx+m),b=(y-F.y)/(F.ry+m*.5);return a*a+b*b<1}
function bsOut(x,y,F,m=0){const rx=F.rx+m,ry=F.ry+m*.5,a=(x-F.x)/rx,b=(y-F.y)/ry,d=Math.hypot(a,b);if(d<.05)return{x,y:F.y+ry};return{x:F.x+a/d*rx,y:F.y+b/d*ry}}
function bsCross(ax,ay,bx,by,F){for(let i=1;i<12;i++){const u=i/12;if(bsIn(lerp(ax,bx,u),lerp(ay,by,u),F,2))return true}return false}
// walkers detour in front of the finished snowman instead of walking through it (called from walkPath)
function bsDetour(p){const F=BS.foot;if(!F||!p.path)return false;const q=p.path[p.pi];if(!q||q.bsc)return false;q.bsc=1;
  if(bsIn(q.x,q.y,F,4)){const o=bsOut(q.x,q.y,F,7);q.x=o.x;q.y=o.y}
  if(!bsCross(p.x,p.y,q.x,q.y,F))return false;
  const fy=F.y+F.ry+5,L={x:F.x-F.rx-5,y:fy,bsc:1},Rr={x:F.x+F.rx+5,y:fy,bsc:1};let ins;
  if(p.x<F.x&&q.x>F.x)ins=[L,Rr];else if(p.x>F.x&&q.x<F.x)ins=[Rr,L];else ins=[Math.abs(p.x-L.x)<Math.abs(p.x-Rr.x)?L:Rr];
  if(p.y<F.y)ins.unshift({x:ins[0].x,y:p.y,bsc:1});p.path.splice(p.pi,0,...ins);return false}
function bsAvoidPt(r){const F=BS.foot;if(F&&bsIn(r.x,r.y,F,4)){r.y=F.y+F.ry+5}return r}
function bsObstacles(){const o=[FWOB];   // FWOB: the box of fireworks
  if(BS.foot)o.push(BS.foot);for(const b of BS.balls)if(b.mode==='ground'||b.mode==='park')o.push({x:b.x,y:b.y,rx:b.rv*.95+2,ry:4});return o}
function bsPushOut(){const ob=bsObstacles();if(!ob.length)return;for(const a of [...PZ.people,...PZ.dogs]){if(a.bsOn||a===BS.victim)continue;for(const F of ob)if(bsIn(a.x,a.y,F,3)){const q=bsOut(a.x,a.y,F,3);a.x=q.x;a.y=cl(q.y,146,213)}}}

/* ---------- crew ---------- */
function bsJoin(p,role){if(p.act&&p.act.k==='pair')endPair(p.act.M);p.act={k:'bs'};p.bsOn=1;p.role=role;p.path=null;p.held=null;p.poseT=0;p.bowl=0;p.lift=0;p.jx=0;p.eng=0;
  if(!BS.crew.includes(p))BS.crew.push(p);if(!BS.team.includes(p))BS.team.push(p);return p}
function bsLeave(p,quiet){p.bsOn=0;p.role=null;p.act=null;p.idle=.05+rnd()*.3;p.path=null;p.lift=0;p.jx=0;p.aspd=0;p.hidden=false;p.eng=0;p.rampOn=0;const i=BS.crew.indexOf(p);if(i>=0)BS.crew.splice(i,1);if(!quiet){const s=randSpot();pzRoute(p,s.x,s.y);p.act={k:'wander'}}}
function bsDraft(n,x,y){const c=PZ.people.filter(p=>!p.bsOn&&!p.dpOn&&p!==BS.victim&&!(p.act&&p.act.k==='feed'));c.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));return c.slice(0,n).map(p=>bsJoin(p,'push'))}
function bsMove(p,tx,ty,dt,mult=1.5){const ox=p.x,oy=p.y,d=Math.hypot(tx-p.x,ty-p.y);p.lift=0;
  if(d<1){p.x=tx;p.y=ty;p.moving=false;p.path=null;return true}
  if(d>40){p.bsRT=(p.bsRT||0)-dt;const e=p.path&&p.path[p.path.length-1];if(!p.path||p.bsRT<=0||!e||Math.hypot(e.x-tx,e.y-ty)>8){p.bsRT=.6;pzRoute(p,tx,ty)}walkPath(p,dt,mult)}
  else{p.path=null;const sp=Math.min(d,p.spd*mult*(.45+.55*dsc(p.y)/2)*dt);p.x+=(tx-p.x)/d*sp;p.y+=(ty-p.y)/d*sp;if(Math.abs(tx-ox)>.15)p.dir=tx>ox?1:-1;p.moving=true}
  trackSteps(p,ox,oy);return Math.hypot(tx-p.x,ty-p.y)<1.2}
function bsGo(p,tx,ty,dt,pose='idle',mult=1.5){const ok=bsMove(p,tx,ty,dt,mult);p.pose=ok?pose:(p.carry?'give':'walk');if(ok)p.moving=false;return ok}
function bsFace(p,x){p.dir=x>p.x?1:-1}
function bsBurst(x,y,n,c='#ffffff',sp=40){for(let i=0;i<n;i++)BS.parts.push({x,y,vx:(rnd()-.5)*sp*2,vy:-rnd()*sp,t0:T,c,life:.9+rnd()*.4,g:70})}
function bsSweat(p){const s=dsc(p.y);BS.parts.push({x:p.x+(rnd()-.5)*4,y:p.y-(p.lift||0)-15*s,vx:(rnd()-.5)*24,vy:-22-rnd()*16,t0:T,c:'#bfe9ff',life:.6,g:110,drop:1})}

/* ---------- balls ---------- */
function bsMkBall(k,pts,r0,R){const b={k,P:bsPath(pts),s:0,r0,R,r:r0,rot:0,mode:'ground',crew:[],slow:1,v:0,diff:0,trk:0,u:0};bsBallPos(b);BS.balls.push(b);return b}
function bsBallPos(b){const p=bsAt(b.P,b.s);b.x=p.x;b.y=p.y;b.dx=p.dx;b.dy=p.dy;b.rv=b.r*bsF(b.y);b.cx=b.x;b.cy=b.y-b.rv}
function bsSlotG(b,k){const mx=b.dx,my=b.dy,row=Math.floor(k/4),lat=((k%4)-1.5)*7,s=dsc(b.y),back=b.rv+3*s+row*9+Math.abs(lat)*.3;
  return{x:b.x-mx*back-my*lat,y:cl(b.y-my*back+mx*lat*.5,148,213)}}
function bsTrack(b,dist){b.trk+=dist;while(b.trk>=1){b.trk-=1;const hw=Math.max(1,b.rv*.55),y=Math.round(b.y);if(y<142||y>=H-1)continue;
  for(let x=Math.round(b.x-hw);x<=Math.round(b.x+hw);x++){if(x<1||x>=W-1)continue;const w=.5+.5*(1-Math.abs(x-b.x)/hw);PG[y*W+x]+=.38*w;PG[(y+1)*W+x]+=.22*w}}}
const BSHARD=['Тяжко!!!','Ух… важкий!','Ще трохи!','Навалились!','Я більше не можу…','Він важчий за мій ноутбук!','Хто стільки снігу насипав?!','Раз-два — ВЗЯЛИ!','Спина-а-а…'];
const BSEASY=['Котимо!','Ого, росте!','Раз-два — взяли!','Легко! Поки що…'];
function bsTalk(b){if(T<BS.talkT)return;const e=b.crew.filter(p=>p.eng);if(!e.length)return;BS.talkT=T+1.8+rnd()*1.4;bsSay(bsPick(e),b.diff>.45?bsPick(BSHARD):bsPick(BSEASY),1.8)}
// roll a ball along its path; pushers are its crew. returns true at the end of the path
function bsRoll(b,dt,talk=true){let eng=0;
  b.crew.forEach((p,k)=>{const sl=bsSlotG(b,k),d=Math.hypot(sl.x-p.x,sl.y-p.y);p.lift=0;
    if(d<3.5||(p.eng&&d<9)){const ox=p.x,oy=p.y;p.x=sl.x;p.y=sl.y;trackSteps(p,ox,oy);p.path=null;eng++;p.eng=1;p.pose='push';p.dir=b.dx>.2?1:b.dx<-.2?-1:(b.x>p.x?1:-1)}
    else{p.eng=0;bsMove(p,sl.x,sl.y,dt,1.9);p.pose='walk'}});
  b.diff=b.r*b.r/(Math.max(1,eng)*60);const v=eng?BSV/(1+b.diff)*b.slow:0;b.v=v;
  for(const p of b.crew)if(p.eng){p.moving=v>.4;p.aspd=2+7*Math.min(1,v/BSV);if(b.diff>.5&&rnd()<dt*1.6)bsSweat(p)}
  if(v>0){const s0=b.s;b.s=Math.min(b.P.L,b.s+v*dt);b.r=b.r0+(b.R-b.r0)*(b.s/b.P.L);const ox=b.x;bsBallPos(b);b.rot+=Math.sign(b.dx||1)*(b.s-s0)/Math.max(2,b.rv);bsTrack(b,b.s-s0)}
  if(talk)bsTalk(b);return b.s>=b.P.L-.01}
// ramp: the ball centre runs along the planks, offset by its radius
function bsPl(){const pl=BS.planks,d={x:Math.cos(pl.ang),y:Math.sin(pl.ang)};return{d,n:{x:-d.y,y:d.x},f:pl.foot}}
function bsRampPos(b){const {d,n,f}=bsPl();b.cx=f.x+d.x*b.u+n.x*b.r;b.cy=f.y+d.y*b.u+n.y*b.r;b.rv=b.r;b.x=b.cx;b.y=180.5}
function bsRampCrew(b,dt){const {d,f}=bsPl();let on=0;
  b.crew.forEach((p,k)=>{if(k<2){const uk=b.u-b.r*.85-2-k*7,px=uk>0?f.x+d.x*uk:f.x-uk*.9,py=uk>0?f.y+d.y*uk:f.y;
      if(!p.rampOn){if(bsGo(p,px+1,181+k*.1,dt,'push',1.5))p.rampOn=1;return}
      on++;const ox=p.x;p.x=px+1;p.y=181+k*.1;p.lift=Math.max(0,f.y-py);p.dir=-1;p.pose='push';p.moving=Math.abs(b.v)>.3;p.aspd=5;p.eng=1;if(rnd()<dt*1.2)bsSweat(p)}
    else{const tx=f.x+14+(k-2)*8,ty=186+(k%2)*4;if(bsGo(p,tx,ty,dt,'idle')){p.dir=-1;p.pose=Math.floor(T*2+k)%2?'thumb':'idle'}}});
  return on>=Math.min(2,b.crew.length)}
const BSCHEER=['Давай-давай!','Ще трохи!!','Котіть!','Ви зможете!'];

/* ---------- long things carried by two people (planks, ladder) ---------- */
// obj: {foot,ang,len,lift,c:[front,back]} ; lying objects point left (ang=PI) from the foot
function bsCarryPos(o){const fr=o.c[0],bk=o.c[1];return[{x:o.foot.x+2,y:o.foot.y+1.2},{x:o.foot.x+Math.cos(o.ang)*o.len*.86,y:o.foot.y+1.3}]}
function bsCarry(o,dt,tx){const [a,b]=bsCarryPos(o),fr=o.c[0],bk=o.c[1];
  if(!o.on){const ok1=bsGo(fr,a.x,a.y,dt,'give',1.8),ok2=bsGo(bk,b.x,b.y,dt,'give',1.8);if(ok1&&ok2)o.on=1;return false}
  const dx=tx-o.foot.x,st=Math.sign(dx)*Math.min(Math.abs(dx),62*dt);o.foot.x+=st;o.lift=Math.min(12,o.lift+dt*30);
  const [a2,b2]=bsCarryPos(o);for(const [p,q] of [[fr,a2],[bk,b2]]){const ox=p.x,oy=p.y;p.x=q.x;p.y=q.y;p.dir=dx>=0?1:-1;p.moving=Math.abs(st)>0;p.pose='give';trackSteps(p,ox,oy)}
  return Math.abs(tx-o.foot.x)<.5}
function bsFetch(o,dt,y){// both carriers walk off the left edge to fetch the thing
  const ok1=bsGo(o.c[0],-14,y,dt,'idle',1.9),ok2=bsGo(o.c[1],-24,y+2,dt,'idle',1.9);return ok1&&ok2}

/* ---------- the script ---------- */
function bsBegin(){BS.ph='base';BS.pt=0;const b=bsMkBall(0,BSPTS.base,3,30);
  b.crew=bsDraft(4,b.x,b.y);if(b.crew[0])bsSay(b.crew[0],'Ліпимо сніговика до самої ялинки! ⛄',3);
  const c=PZ.people.filter(p=>!p.bsOn&&!(p.act&&p.act.k==='feed'));const v=c[Math.floor(rnd()*c.length)];
  if(v){if(v.act&&v.act.k==='pair')endPair(v.act.M);v.act={k:'bs'};v.bsOn=1;v.role='victim';v.path=null;BS.victim=v;if(!BS.team.includes(v))BS.team.push(v)}}
const BSRECRUIT=['Я з вами!','Допоможу!','Тримайтесь, біжу!','Чекайте мене!'];
function bsPhBase(dt){const b=BS.balls[0],v=BS.victim;
  const need=b.r>22?9:b.r>16?8:b.r>10?6:4;if(b.crew.length<need&&T>(BS.ev.rec||0)){BS.ev.rec=T+.5;const n=bsDraft(1,b.x,b.y)[0];if(n){b.crew.push(n);bsSay(n,bsPick(BSRECRUIT),1.6)}}
  if(v&&!BS.vic){const vp=bsAt(b.P,BSVS);const ok=bsGo(v,vp.x,vp.y,dt,'phone',1.8);if(ok){v.dir=1;v.pose='phone';if(rnd()<dt*.4)pzSay(v,'dots',1.2)}
    b.slow=(!ok&&b.s>BSVS-b.rv-45)?.12:1;
    if(ok&&b.s>=BSVS-b.rv*.45){BS.ph='oops';BS.pt=0;BS.vic={rot0:b.rot,ext:0,ev:{}};v.hidden=true;sfxSafe('chime')}}
  if(bsRoll(b,dt)){b.mode='placed';BS.built[0]=1;BS.foot={x:SNM.x,y:SNM.b,rx:34,ry:8};BS.balls.splice(BS.balls.indexOf(b),1);
    for(const p of b.crew){p.pose='thumb';p.moving=false}if(b.crew[0])bsSay(b.crew[0],'Є перший!!! 🎉',1.6);if(b.crew[2])bsSay(b.crew[2],'Він величезний!',1.6);BS.ph='base2';BS.pt=0;BS.crew0=b.crew}}
// keeps the space in front of the ball (and the pulled-out person) free of bystanders during the rescue
function bsClearFront(b){const x0=b.cx-6,x1=b.cx+b.rv+48,y0=b.y-6,inZ=(x,y)=>x>x0&&x<x1&&y>y0,
    crosses=(ax,ay,pts)=>{let px=ax,py=ay;for(const q of pts){for(let k=1;k<=8;k++){const u=k/8;if(inZ(lerp(px,q.x,u),lerp(py,q.y,u)))return true}px=q.x;py=q.y}return false};
  for(const p of PZ.people){if(p.bsOn||p.dpOn||BS.team.includes(p)||p===BS.victim||(p.act&&(p.act.k==='feed'||p.act.k==='ring'||p.act.k==='fw')))continue;
    const rest=p.path?p.path.slice(p.pi||0):[],here=inZ(p.x,p.y);
    if(here){if(p.bsClr&&p.act&&p.act.k==='wander')continue}   // already leaving
    else{p.bsClr=0;if(p.act&&p.act.k==='snowman')continue;if(!rest.length||!crosses(p.x,p.y,rest))continue}
    // let go of whatever they were doing (a dog being petted, a small snowman, a chat)
    if(p.act&&p.act.k==='pet'&&p.act.d)p.act.d.petBy=null;
    if(p.act&&p.act.k==='snowman'&&p.act.sm&&!p.act.sm.nose){const i=PZ.snowmen.indexOf(p.act.sm);if(i>=0)PZ.snowmen.splice(i,1)}
    if(p.act&&p.act.k==='pair'&&typeof endPair==='function')endPair(p.act.M);
    p.act=null;p.held=null;p.path=null;
    if(here){const left=p.x<(x0+x1)/2,tx=left?Math.max(12,b.cx-b.rv-12):Math.min(372,x1+10),ty=left?Math.min(212,Math.max(p.y,b.y+9)):cl(p.y,146,212);
      pzRoute(p,tx,ty);p.act={k:'wander'};p.bsClr=1;continue}
    let ok=false;for(let k=0;k<14&&!ok;k++){const c=randSpot();if(inZ(c.x,c.y))continue;pzRoute(p,c.x,c.y);if(p.path&&!crosses(p.x,p.y,p.path))ok=true}
    if(ok)p.act={k:'wander'};else{p.path=null;p.idle=1;p.moving=false}}}
function bsPhOops(dt){const b=BS.balls[0],v=BS.victim,V=BS.vic,t=BS.pt,E=V.ev,cr=b.crew;
  const once=(k,c)=>{if(!E[k]){E[k]=1;c()}};
  if(t<2.6){const k=t/2.6;b.rot=V.rot0+Math.PI*2*ez(k);const s0=b.s;b.s+=5*dt*(1-k);bsBallPos(b);bsTrack(b,b.s-s0);
    cr.forEach((p,i)=>{const sl=bsSlotG(b,i);p.x=sl.x;p.y=sl.y;p.pose=t<.7?'push':'idle';p.moving=t<.7;if(t>=.7)bsFace(p,b.x)})}
  V.ang=(b.rot-V.rot0);
  once('a',()=>bsSay(v,'АААА!!! 😱',1.4));if(t>.6)once('b',()=>{if(cr[0])bsSay(cr[0],'Ой!',1.2)});if(t>1)once('c',()=>{if(cr[2])bsSay(cr[2],'Там хтось є?!',1.6)});
  if(t>1.5)once('d',()=>{bsSay(v,'ВИ ЩО, ОСЛІПЛИ?!',2.3);if(cr[1])bsSay(cr[1],'СТОП-СТОП-СТОП!',1.6)});
  V.curse=t<4.2||(V.pull&&!V.out);
  bsClearFront(b);
  if(t<2.6)return;
  const rs=V.rs||(V.rs=cr.slice().sort((a,c)=>Math.hypot(a.x-b.cx-b.rv,a.y-b.y)-Math.hypot(c.x-b.cx-b.rv,c.y-b.y)).slice(0,2));
  // a clear stage: the other pushers step to the left side of the ball, bystanders leave the front, so the rescue is seen
  let j=0;for(const p of cr)if(!rs.includes(p)){const k=j++;if(bsGo(p,b.cx-b.rv-7-k*8,b.y-5-k*2,dt,'idle',1.5)){p.pose=Math.floor(T*2+k)%2?'idle':'thumb';bsFace(p,b.x)}}
  bsClearFront(b);
  if(!V.out){const s=dsc(b.y);let ok=0;rs.forEach((p,i)=>{const tx=b.cx+b.rv+5*s/2+i*7,ty=b.y+(i?-2.5:2);if(V.pull){p.x=tx+Math.sin(T*28+i)*.8;p.y=ty;p.pose='pull';p.dir=-1;p.moving=false}else if(bsGo(p,tx,ty,dt,'pull',1.6)){ok++;p.dir=-1}});
    if(!V.pull&&(ok===rs.length||t>4.8)){V.pull=t;bsSay(rs[0],'Тягни за ноги!',1.2)}
    if(V.pull&&t-V.pull>.6)once('h',()=>{if(rs[1])bsSay(rs[1],'Раз-два — ТЯГНИ!',1.2)})
    if(V.pull){V.ext=cl((t-V.pull)/1.2,0,1);if(t-V.pull>=1.2){V.out=t;v.hidden=false;v.x=b.cx+b.rv+1;v.y=b.y+1;v.dir=-1;v.snowy=T+6;v.pose='scold';pzSay(v,'curse',2.6);bsSay(v,'Ви що, сліпі?! 😤',2.4);
      bsBurst(v.x,v.y-12,26);rs.forEach((p,i)=>{p.x+=16+i*6;p.y-=3})}}
    return}
  const u=t-V.out,s=dsc(v.y);v.moving=false;
  if(u<1.8){v.pose=Math.floor(T*6)%2?'scold':'idle';v.dir=1;if(u>.3)once('e',()=>bsSay(rs[0],'Вибач!!! 🙏',1.4));if(u>.9)once('e2',()=>{if(rs[1])bsSay(rs[1],'Ми тебе не бачили!',1.4)});rs.forEach(p=>{p.pose='idle';bsFace(p,v.x)});return}
  once('f',()=>bsSay(v,'Ну добре… йди сюди 🤗',1.6));const h=rs[0];
  if(u<3.2){if(bsGo(h,v.x+9*s/2+2,v.y,dt,'hug',1.2)){h.dir=-1;v.dir=1;v.pose='hug';once('g',()=>{pzSay(v,'heart',1.6);pzSay(h,'heart',1.6)})}return}
  // back to work, the rescued one pushes too
  v.role='push';v.bsOn=1;if(!BS.crew.includes(v))BS.crew.push(v);b.crew.push(v);BS.vic.done=1;BS.vic=null;BS.victim=null;bsSay(v,'Котимо далі! 💪',1.6);BS.ph='base';BS.vicDone=1}
function bsMid(){BS.ph='mid';BS.pt=0;const cr=BS.crew.slice(),m=bsMkBall(1,BSPTS.mid,3,21),h=bsMkBall(2,BSPTS.head,3,15);
  cr.sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y));m.crew=cr.slice(0,5);h.crew=cr.slice(5);
  if(h.crew.length<3)h.crew.push(...bsDraft(3-h.crew.length,h.x,h.y));
  if(m.crew[0])bsSay(m.crew[0],'Тепер середній!',1.8);if(h.crew[0])bsSay(h.crew[0],'А ми — голову!',1.8);BS.mid=m;BS.head=h}
function bsSnowFight(cr,b,dt){cr.forEach((p,i)=>{if(p.carry)return;const tx=b.x+Math.cos(i*2.1)*(b.rv+14),ty=cl(b.y+Math.sin(i*2.1)*7,150,213);
  if(bsGo(p,tx,ty,dt,'idle')&&T>(p.sbT||0)){p.sbT=T+1.1+rnd()*1.6;const o=cr.filter(q=>q!==p&&!q.carry);if(o.length&&rnd()<.75){const q=bsPick(o);throwAt(p,q)}else{pzSay(p,'smile',.8)}}})}
function bsPhMid(dt){const m=BS.mid,h=BS.head;
  if(m.mode==='ground'&&bsRoll(m,dt)){m.mode='wait';for(const p of m.crew){p.pose='idle';p.moving=false}}
  if(m.mode==='wait'){if(!BS.planks||BS.planks.st!=='up'){if(T>(BS.ev.where||0)){BS.ev.where=T+3;if(m.crew[1])bsSay(m.crew[1],'Де дошки?!',1.6)}bsSnowFight(m.crew,m,dt)}
    else{m.mode='ramp';m.u=11.1;m.v=0;bsRampPos(m);BS.ph='ramp1';BS.pt=0;if(m.crew[0])bsSay(m.crew[0],'Закочуємо по дошках!',1.8)}}
  if(h.mode==='ground'){if(bsRoll(h,dt,false)){h.mode='park';if(h.crew[0])bsSay(h.crew[0],'Голова готова! Чекаємо 😎',2);bsStartPlanks(h)}}
  if(h.mode==='park')bsHeadWait(h,dt)}
function bsStartPlanks(h){const c=h.crew.slice(0,2);c.forEach(p=>p.carry=1);BS.planks={foot:{x:-8,y:BSG.y},ang:Math.PI,len:BSLEN[0],lift:12,c,st:'fetch',on:0,t:0};bsSay(c[0],'Ми по дошки!',1.6)}
function bsHeadWait(h,dt){bsSnowFight(h.crew,h,dt);bsPlanks(dt)}
function bsPlanks(dt){const pl=BS.planks;if(!pl)return;pl.t+=dt;
  if(pl.st==='fetch'){if(bsFetch(pl,dt,BSG.y+2)){pl.st='in';pl.on=0;pl.foot.x=-6;bsSay(pl.c[0],'Несемо дошки!',1.6)}return}
  if(pl.st==='in'){if(bsCarry(pl,dt,BSG.x)){pl.st='raise';pl.t=0;bsSay(pl.c[1],'Раз-два — ставимо!',1.5)}return}
  if(pl.st==='raise'){const u=cl(pl.t/1,0,1);pl.lift=12*(1-Math.min(1,pl.t/.3));pl.ang=lerp(Math.PI,BSANG[0],ez(u));const [a]=bsCarryPos(pl),fr=pl.c[0],bk=pl.c[1];fr.pose='push';fr.dir=-1;fr.moving=false;
    bk.x=lerp(bk.x,BSG.x-16,dt*3);bk.y=lerp(bk.y,BSG.y+3,dt*3);bk.pose='push';bk.dir=1;bk.moving=true;if(u>=1){pl.st='up';for(const p of pl.c)p.carry=0}}}
function bsPhRamp1(dt){const m=BS.mid,h=BS.head;bsHeadWait(h,dt);bsRampBall(m,dt,0,1)}
// push a ball up the planks and over onto the ball below; k: which plank top; slip: whether it rolls back once
function bsRampBall(b,dt,k,slip){const len=BS.planks.len;
  if(b.mode==='ramp'){const ready=bsRampCrew(b,dt);let v=0;
    if(slip&&!b.slipped&&b.u>len*.55){b.slipped=1;b.slip=T+.65;bsSay(b.crew[0],'ТРИМАЙТЕ!!!',1.6);if(b.crew[1])bsSay(b.crew[1],'Котиться назад!!!',1.6);if(b.crew[2])bsSay(b.crew[2],'АААА!',1.4)}
    if(b.slip&&T<b.slip)v=-20;else if(ready)v=(b.slipped?14:17)*(k?1.25:1);
    if(b.slip&&T>=b.slip&&!b.said){b.said=1;bsSay(b.crew[0],'Навалились!!!',1.6)}
    b.v=v;b.u=cl(b.u+v*dt,4,len);b.rot-=v*dt/b.r;bsRampPos(b);
    if(T>(BS.ev.cheer||0)&&b.crew.length>2){BS.ev.cheer=T+2.2;bsSay(b.crew[2+Math.floor(rnd()*(b.crew.length-2))],bsPick(BSCHEER),1.6)}
    if(b.u>=len-.01){b.mode='top';b.tt=0;const c=SNM.c[k];b.a0=Math.atan2(b.cy-c.y,b.cx-c.x);b.d0=Math.hypot(b.cx-c.x,b.cy-c.y);bsSay(b.crew[0],'Ще чуть-чуть!',1.4)}
    return false}
  if(b.mode==='top'){b.tt+=dt;const u=ez(cl(b.tt/.95,0,1)),c=SNM.c[k],a=lerp(b.a0,-Math.PI/2,u),d=lerp(b.d0,SNM.r[k]+SNM.r[k+1]-(k?3:5),u);
    b.cx=c.x+Math.cos(a)*d;b.cy=c.y+Math.sin(a)*d;b.rot-=dt*2.5;bsRampCrew(b,0);
    if(u>=1){BS.built[k+1]=1;BS.balls.splice(BS.balls.indexOf(b),1);for(const p of b.crew){p.lift=0;p.rampOn=0}bsBurst(c.x,c.y-SNM.r[k],10);return true}}
  return false}
function bsPhAfterRamp1(){const m=BS.mid;bsSay(m.crew[0],'ПІДНЯЛИ!!! 🎉',1.8);if(m.crew[1])bsSay(m.crew[1],'Тепер голова!',1.8);
  BS.ph='swap';BS.pt=0}
function bsPhSwap(dt){const m=BS.mid,h=BS.head,pl=BS.planks,t=BS.pt;bsHeadWait(h,dt);
  m.crew.forEach((p,i)=>{if(i<2){if(bsGo(p,BSG.x+5+i*7,BSG.y+2+i*3,dt,'push')){p.dir=-1;p.pose='push'}}else if(bsGo(p,BSG.x+28+i*6,188+(i%2)*5,dt,'idle')){p.dir=-1;p.pose=Math.floor(T*2+i)%2?'thumb':'idle'}});
  if(t>.4){const u=ez(cl((t-.4)/1.3,0,1));pl.ang=lerp(BSANG[0],BSANG[1],u);pl.len=lerp(BSLEN[0],BSLEN[1],u);if(!BS.ev.sw){BS.ev.sw=1;bsSay(m.crew[0],'Висуваємо дошки вище!',1.8)}
    if(u>=1){BS.ph='ramp2';BS.pt=0;h.mode='ground';h.P=bsPath([{x:h.x,y:h.y},{x:133.4,y:180}]);h.s=0;h.r0=h.R=15;h.crew.forEach(p=>{p.carry=0});bsSay(h.crew[0],'Наша черга! Котимо!',1.8)}}}
function bsPhRamp2(dt){const m=BS.mid,h=BS.head;if(!BS.ladder)bsStartLadder(m.crew);bsLadderStep(dt,false);
  m.crew.forEach((p,i)=>{if(p.carry)return;if(bsGo(p,BSG.x+26+i*7,189+(i%2)*5,dt,'idle')){p.dir=-1;p.pose=Math.floor(T*2+i)%2?'thumb':'idle'}});
  if(h.mode==='ground'){if(bsRoll(h,dt,false)){h.mode='ramp';h.u=9.4;h.v=0;bsRampPos(h)}return}
  if(bsRampBall(h,dt,1,0)){bsSay(h.crew[0],'Голова на місці!!! ⛄',2);const ch=m.crew.find(p=>!p.carry);if(ch)bsSay(ch,'УРА!!!',1.6);bsStartKit()}}
function bsLadderStep(dt,canRaise){const L=BS.ladder;if(!L)return false;if(L.st==='up')return true;L.t+=dt;
  if(L.st==='fetch'){if(bsFetch(L,dt,BSL.g.y+3)){L.st='in';L.on=0;L.foot.x=-6;bsSay(L.c[0],'Несемо драбину!',1.6)}return false}
  if(L.st==='in'){if(!L.on||L.foot.x<BSL.g.x-.5){bsCarry(L,dt,BSL.g.x);return false}if(!canRaise){for(const p of L.c){p.moving=false;p.pose='give'}return false}L.st='raise';L.t=0;bsSay(L.c[1],'Раз-два — піднімаємо!',1.6);return false}
  if(L.st==='raise'){const u=cl(L.t/1,0,1);L.lift=12*(1-Math.min(1,L.t/.3));L.ang=lerp(Math.PI,BSLANG,ez(u));const fr=L.c[0],bk=L.c[1];fr.pose='push';fr.dir=-1;fr.moving=false;
    bk.x=lerp(bk.x,BSL.g.x-14,dt*3);bk.y=lerp(bk.y,BSL.g.y+2,dt*3);bk.pose='push';bk.dir=1;bk.moving=true;if(u>=1){L.st='up';return true}}
  return false}
function bsStartLadder(cr){const lc=cr.filter(p=>!p.carry).slice(-2);if(lc.length<2)lc.push(...bsDraft(2-lc.length,0,186));lc.forEach(p=>{p.carry=1;p.lift=0});
  BS.ladder={foot:{x:-8,y:BSL.g.y},ang:Math.PI,len:BSLLEN,lift:12,c:lc,st:'fetch',on:0,t:0,wob:0};bsSay(lc[0],'Ми по драбину!',1.6)}
// planks away (the ladder is already on its way)
function bsStartKit(){BS.ph='kit';BS.pt=0;const m=BS.mid,h=BS.head;const pl=BS.planks;pl.c=m.crew.filter(p=>!p.carry).slice(0,2);if(pl.c.length<2)pl.c.push(...bsDraft(2-pl.c.length,BSG.x,BSG.y));pl.c.forEach(p=>{p.carry=1;p.lift=0});pl.st='down';pl.t=0;pl.on=0;
  if(!BS.ladder)bsStartLadder(BS.crew);
  const rest=BS.crew.filter(p=>!p.carry);BS.thrower=rest.find(p=>h.crew.includes(p))||rest[0];for(const p of rest)if(p!==BS.thrower)bsLeave(p)}
function bsPlanksOut(dt){const pl=BS.planks;if(!pl||!pl.st||pl.st==='up')return;pl.t+=dt;
  if(pl.st==='down'){const [a]=bsCarryPos(pl);const ok1=bsGo(pl.c[0],a.x,a.y,dt,'push'),u=cl(pl.t/1,0,1);pl.ang=lerp(BSANG[1],Math.PI,ez(u));pl.len=lerp(BSLEN[1],BSLEN[0],u);
    if(u>=1){const [,b]=bsCarryPos(pl);if(bsGo(pl.c[1],b.x,b.y,dt,'give',1.6)&&ok1){pl.st='out';pl.on=1}}}
  else if(pl.st==='out'){if(bsCarry(pl,dt,-150)){pl.c.forEach(p=>{p.carry=0;bsLeave(p)});BS.planks=null}}}
function bsPhKit(dt){const th=BS.thrower,L=BS.ladder;bsPlanksOut(dt);
  if(th&&bsGo(th,BSL.g.x+18,192,dt,'idle')){th.dir=-1;th.pose='idle'}
  if(bsLadderStep(dt,true)){BS.ph='decor';BS.pt=0;const fr=L.c[0],bk=L.c[1];BS.climber=fr;BS.holder=bk;fr.carry=0;bk.carry=0;BS.task=0;BS.tst='climb';fr.v=0;bsSay(fr,'Я лізу! 🪜',1.6)}}
const BSTASK=[{it:'face',v:.97,say:'Лови вуглики!'},{it:'nose',v:.97,say:'Морква!'},{it:'bucket',v:1,say:'Відро!',wob:1},{it:'scarf',v:.79,say:'Шарф!'},
  {it:'armR',v:.68,say:'Гілка!'},{it:'armL',v:.68,say:'А ця — сюди!',direct:1},{it:'buttons',v:.6,say:'Ґудзики!'},{it:'garland',v:.9,say:'Гірлянда! ✨',wrap:1}];
function bsLadderPt(v){const L=BS.ladder,d={x:Math.cos(L.ang),y:Math.sin(L.ang)},j=L.wob>T?Math.sin(T*38)*1.6*v:0;return{x:L.foot.x+d.x*v*L.len+j,y:L.foot.y+d.y*v*L.len}}
function bsClimberAt(c,v){const q=bsLadderPt(v);c.v=v;c.x=q.x+1;c.y=BSL.g.y+1.2;c.lift=BSL.g.y-q.y;c.dir=-1}
function bsHand(p){const s=dsc(p.y);return{x:p.x+p.dir*6*s,y:p.y-(p.lift||0)-10*s}}
function bsDecoPt(it){return{face:{x:57,y:56},nose:{x:62,y:59},bucket:{x:58,y:43},scarf:{x:58,y:74},armR:{x:86,y:83},armL:{x:30,y:83},buttons:{x:58,y:95},garland:{x:58,y:80}}[it]}
function bsPhDecor(dt){bsPlanksOut(dt);const c=BS.climber,th=BS.thrower,hd=BS.holder,L=BS.ladder,tk=BSTASK[BS.task];
  // holder keeps the ladder, the thrower stands below
  if(bsGo(hd,BSL.g.x+7,BSL.g.y+2.5,dt,'push')){hd.dir=-1;hd.pose='push';hd.jx=L.wob>T?Math.sin(T*30)*1:0}
  if(th&&bsGo(th,BSL.g.x+18,192,dt,'idle')){th.dir=-1;th.pose=th.poseT&&T<th.poseT?'throw':'idle'}
  if(!tk){// all decorated: climb down
    const v=Math.max(0,c.v-dt*.75);bsClimberAt(c,v);c.pose=Math.floor(T*5)%2?'pat':'idle';c.moving=true;if(v<=0){c.lift=0;c.x=BSL.g.x+2;BS.ph='final';BS.pt=0}return}
  if(BS.tst==='climb'){const tv=tk.v,v=c.v<tv?Math.min(tv,c.v+dt*.7):Math.max(tv,c.v-dt*.7);bsClimberAt(c,v);c.pose=Math.floor(T*5)%2?'pat':'thumb';c.moving=true;
    if(Math.abs(v-tv)<.001){BS.tst='throw';BS.tt=0;c.moving=false;c.pose='idle'}return}
  bsClimberAt(c,c.v);
  if(BS.tst==='throw'){BS.tt+=dt;if(BS.tt>.1&&!BS.fl){const a=bsHand(th),b=tk.direct?bsDecoPt(tk.it):bsHand(c);th.poseT=T+.35;th.dir=-1;bsSay(th,tk.say,1.4);sfxSafe('chime');
      BS.fl={it:tk.it,x0:a.x,y0:a.y,x1:b.x,y1:b.y,t0:T,d:.42,h:18};BS.fly.push(BS.fl)}
    if(BS.fl&&T-BS.fl.t0>=BS.fl.d){BS.fly.splice(BS.fly.indexOf(BS.fl),1);BS.fl=null;BS.tst='place';BS.tt=0;
      if(tk.direct){BS.deco[tk.it]=1;const q=bsDecoPt(tk.it);bsBurst(q.x,q.y,8);bsSay(c,'Влучив! 🎯',1.4);c.pose='thumb'}}
    c.pose=BS.fl?'idle':c.pose;return}
  if(BS.tst==='place'){BS.tt+=dt;
    if(tk.wrap){c.pose='give';const u=cl(BS.tt/1.7,0,1);BS.garl=u;bsClimberAt(c,lerp(.9,.3,u));c.moving=true;if(u>=1){BS.deco.garland=1;BS.task++;BS.tst='climb'}return}
    if(!tk.direct)c.pose=BS.tt<.32?'give':'thumb';
    if(BS.tt>.28&&!BS.deco[tk.it]){BS.deco[tk.it]=1;const q=bsDecoPt(tk.it);for(let i=0;i<6;i++)BS.parts.push({x:q.x,y:q.y,vx:(rnd()-.5)*40,vy:-rnd()*30,t0:T,c:'#ffd166',life:.7,g:40})}
    if(tk.wob&&BS.tt>.45&&!BS.ev.wob){BS.ev.wob=1;L.wob=T+1.4;bsSay(c,'Тримайте драбину!!! 😱',1.8);bsSay(hd,'Тримаю-тримаю!',1.8)}
    if(BS.tt>(tk.wob?1.6:.48)){BS.task++;BS.tst='climb';if(BS.task===4)bsSay(c,'Як гарно виходить!',1.4)}}}
function bsPhFinal(dt){bsPlanksOut(dt);const t=BS.pt,c=BS.climber,hd=BS.holder,L=BS.ladder;
  if(!BS.ev.fin){BS.ev.fin=1;L.c=[c,hd];c.carry=1;hd.carry=1;L.st='down';L.t=0;L.on=0;
    BS.pose=[];BS.team.forEach(p=>{if(p===c||p===hd||(p.act&&p.act.k==='feed'))return;if(!p.bsOn)bsJoin(p,'pose');BS.pose.push(p)});
    BS.pose.sort((a,b)=>a.x-b.x);BS.photo=BS.thrower&&BS.pose.includes(BS.thrower)?BS.thrower:BS.pose[BS.pose.length-1];BS.pose=BS.pose.filter(p=>p!==BS.photo);
    bsSay(BS.photo,'Всі сюди — фото на пам’ять! 📸',2.2)}
  if(L){L.t+=dt;if(L.st==='down'){const [a]=bsCarryPos(L);bsGo(L.c[0],a.x,a.y,dt,'push');const u=cl(L.t/.95,0,1);L.ang=lerp(BSLANG,Math.PI,ez(u));
      if(u>=1){const [,b]=bsCarryPos(L);if(bsGo(L.c[1],b.x,b.y,dt,'give',1.6)){L.st='out';L.on=1}}}
    else if(L.st==='out'&&bsCarry(L,dt,-160)){L.c.forEach(p=>{p.carry=0;bsLeave(p)});BS.ladder=null}}
  let ok=0;BS.pose.forEach((p,i)=>{const tx=22+i*(108/Math.max(1,BS.pose.length-1)),ty=i%2?186:192;if(bsGo(p,tx,ty,dt,'idle',1.9)){ok++;p.dir=1;p.pose=BS.flash&&T>BS.flash?'thumb':'idle'}});
  const ph=BS.photo;if(ph&&bsGo(ph,150,190,dt,'phone',1.9)){ph.dir=-1;ph.pose='phone';ok++}
  if(!BS.flash&&(ok>=BS.pose.length+1||t>5)){BS.flash=T+.9;bsSay(ph,'Скажіть «сир»! 🧀',1)}
  if(BS.flash&&T>BS.flash&&!BS.ev.fl){BS.ev.fl=1;PZ.flash={x:90,y:150,t0:T};sfxSafe('chime');const sh=BS.pose.slice().sort(()=>rnd()-.5);
    ['Ура!!! 🎉','Він вищий за ялинку!','Найкращий сніговик!'].forEach((s,i)=>{if(sh[i])bsSay(sh[i],s,2.4)});bsSay('snow','З Різдвом! ❄️',3);BS.fwN=6;BS.fwT=T}
  if(BS.fwN>0&&T>BS.fwT){BS.fwN--;BS.fwT=T+.42;PZ.rockets.push({x:20+rnd()*200,y:150,ty:20+rnd()*50,vy:-130-rnd()*40,c:LIGHTC[Math.floor(rnd()*5)],c2:LIGHTC[Math.floor(rnd()*5)]})}
  if(BS.ev.fl&&T>BS.flash+3&&!BS.ladder&&!BS.planks){for(const p of BS.crew.slice())bsLeave(p);BS.done=1;BS.ph='idle';BS.flash=0}}
const BSPH={base:bsPhBase,oops:bsPhOops,base2:dt=>{const cr=BS.crew0||[];for(const p of cr){p.moving=false}if(BS.pt>1)bsMid()},mid:bsPhMid,
  ramp1:dt=>{bsPhRamp1(dt);if(BS.built[1])bsPhAfterRamp1()},swap:bsPhSwap,ramp2:bsPhRamp2,kit:bsPhKit,decor:bsPhDecor,final:bsPhFinal};
function bsStep(dt){if(PZ.mode==='on'&&!fwHold()){if(BS.ph==='idle'){if(!BS.done&&!PZ.round){BS.wait-=dt;if(BS.wait<=0)bsBegin()}}else{BS.pt+=dt;BSPH[BS.ph](dt)}}
  bsPushOut();BS.parts=BS.parts.filter(q=>T-q.t0<q.life);for(const q of BS.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt}}

/* ---------- drawing ---------- */
function bsBall(cx,cy,rv,rot){cx=Math.round(cx);cy=Math.round(cy);const r=Math.max(1,Math.round(rv));
  disc(cx,cy,r,'#8193c4');if(r>=2)disc(cx,cy,r-1,'#bccae9');if(r>=3){disc(cx-Math.round(r*.08),cy-Math.round(r*.1),Math.max(1,Math.round(r*.86)),'#dfe7f8');disc(cx-Math.round(r*.22),cy-Math.round(r*.26),Math.max(1,Math.round(r*.58)),'#f6f9ff')}
  if(r>=6){disc(cx-Math.round(r*.42),cy-Math.round(r*.46),Math.max(1,Math.round(r*.13)),'#ffffff');
    for(const sp of BSSPOT){const a=sp.a+rot,d=sp.d*r;R(Math.round(cx+Math.cos(a)*d),Math.round(cy+Math.sin(a)*d),sp.z,1,sp.c)}
    }}
function bsShadowE(x,y,w){S.globalAlpha=.18;for(let r=0;r<3;r++){const ww=Math.round(w*(1-r*.18));R(Math.round(x-ww),Math.round(y-1+r),ww*2,1,'#1a2350')}S.globalAlpha=1}
function bsLine(x0,y0,x1,y1,c,w=1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2);for(let i=0;i<=n;i++){const u=i/n;R(Math.round(lerp(x0,x1,u)),Math.round(lerp(y0,y1,u)),w,w,c)}}
function bsVictim(b){const V=BS.vic,v=BS.victim;if(!V||!v||!v.hidden)return;const a=V.ang||0,s=dsc(b.y),r=b.rv-1,ux=Math.cos(a),uy=Math.sin(a),wx=-uy,wy=ux;
  const rim={x:b.cx+ux*r,y:b.cy+uy*r};V.pt=rim;const tor=(V.ext||0)*6*s;
  if(tor>0)for(let k=0;k<=tor;k+=.5)R(Math.round(rim.x+ux*k-wx*2*s/2),Math.round(rim.y+uy*k-wy*2*s/2),Math.round(3*s/1.5),Math.round(3*s/1.5),v.a.coat);
  const base={x:rim.x+ux*tor,y:rim.y+uy*tor};
  for(const j of [-1,1]){const ph=.45*Math.sin(T*(V.pull?9:17)+j*2),ca=Math.cos(ph),sa=Math.sin(ph),dx=ux*ca-uy*sa,dy=ux*sa+uy*ca,bx=base.x+wx*j*1.6*s,by=base.y+wy*j*1.6*s,L=7*s,th=Math.max(2,Math.round(s*1.3));
    for(let k=0;k<L;k+=.5)R(Math.round(bx+dx*k-th/2),Math.round(by+dy*k-th/2),th,th,j<0?'#26233a':'#3a3658');
    R(Math.round(bx+dx*L-s*1.3),Math.round(by+dy*L-s*1.3),Math.round(2.6*s),Math.round(2.6*s),'#141018')}
  if(!V.pull){const a2=a-2.1,rx=b.cx+Math.cos(a2)*r,ry=b.cy+Math.sin(a2)*r,u2x=Math.cos(a2),u2y=Math.sin(a2);
    for(const j of [-1,1]){const ph=.8*Math.sin(T*14+j*1.7),dx=u2x*Math.cos(ph)-u2y*Math.sin(ph),dy=u2x*Math.sin(ph)+u2y*Math.cos(ph),bx=rx-u2y*j*2.4*s,by=ry+u2x*j*2.4*s,L=5.5*s,th=Math.max(2,Math.round(s*1.1));
      for(let k=0;k<L;k+=.5)R(Math.round(bx+dx*k-th/2),Math.round(by+dy*k-th/2),th,th,v.a.coat);R(Math.round(bx+dx*L-s),Math.round(by+dy*L-s),Math.round(2*s),Math.round(2*s),v.a.skin)}}}
function bsBallItem(b){if(b.mode==='ground'||b.mode==='park'||b.mode==='wait')bsShadowE(b.x,b.y,b.rv*.9);bsBall(b.cx,b.cy,b.rv,b.rot);if(b===BS.balls[0]&&BS.vic)bsVictim(b)}
function bsPlankDraw(pl){const d={x:Math.cos(pl.ang),y:Math.sin(pl.ang)},f={x:pl.foot.x,y:pl.foot.y-pl.lift},L1=BSLEN[0];
  const board=(u0,u1,c,cd)=>{for(let k=u0;k<=u1;k+=.5){const x=f.x+d.x*k,y=f.y+d.y*k;R(Math.round(x)-1,Math.round(y)-1,3,2,c);R(Math.round(x)-1,Math.round(y)+1,3,1,cd)}};
  board(0,Math.min(pl.len,L1),'#a8743f','#6e4524');if(pl.len>L1+.5)board(pl.len-L1,pl.len,'#b98448','#7a4d28');
  for(let k=6;k<pl.len;k+=14)R(Math.round(f.x+d.x*k),Math.round(f.y+d.y*k),1,1,'#4a2e1e')}
function bsLadderDraw(L){const d={x:Math.cos(L.ang),y:Math.sin(L.ang)},wx=-d.y*3,wy=d.x*3,f={x:L.foot.x,y:L.foot.y-L.lift},j=L.wob>T?1:0;
  const P=k=>({x:f.x+d.x*k+(j?Math.sin(T*38)*1.6*k/L.len:0),y:f.y+d.y*k});
  for(let k=0;k<=L.len;k+=.5){const q=P(k);R(Math.round(q.x+wx),Math.round(q.y+wy),1,1,'#7a4d28');R(Math.round(q.x-wx),Math.round(q.y-wy),1,1,'#8a5a30')}
  for(let k=5;k<L.len;k+=7){const q=P(k);bsLine(q.x+wx,q.y+wy,q.x-wx,q.y-wy,'#b07a42')}}
function bsSnowman(t){const B=BS.built,D=BS.deco,x=SNM.x;if(!B[0])return;bsShadowE(x,SNM.b,33);
  bsBall(x,SNM.c[0].y,SNM.r[0],.4);
  if(B[1]){bsBall(x,SNM.c[1].y,SNM.r[1],1.3);
    if(D.buttons)for(const y of [84,95,106]){disc(x,y,1,'#1a1414');R(x-1,y-1,1,1,'#5a5060')}
    if(D.armR){bsLine(78,90,97,75,'#5e3a20');bsLine(92,79,95,72,'#5e3a20');bsLine(88,82,94,85,'#5e3a20')}
    if(D.armL){bsLine(38,90,19,75,'#5e3a20');bsLine(24,79,21,72,'#5e3a20');bsLine(28,82,22,85,'#5e3a20')}}
  if(B[2]){bsBall(x,SNM.c[2].y,SNM.r[2],2.2);
    if(D.face){const blink=BS.done&&(t%4.3)<.15;if(blink){R(52,55,3,1,'#1a1414');R(61,55,3,1,'#1a1414')}else{R(52,53,2,2,'#1a1414');R(61,53,2,2,'#1a1414');R(52,53,1,1,'#6a6070');R(61,53,1,1,'#6a6070')}
      for(const [mx,my] of [[51,63],[54,65],[58,66],[62,65],[65,63]])R(mx,my,1,1,'#1a1414')}
    if(D.nose){R(58,57,6,2,'#f08a24');R(64,58,3,1,'#f08a24');R(58,57,5,1,'#ffad5c')}
    if(D.scarf){R(42,72,33,4,'#d8343f');for(let i=0;i<6;i++)R(44+i*6,72,2,4,'#ffd166');R(42,75,33,1,'#a8222c');R(66,76,5,13,'#d8343f');R(66,80,5,1,'#ffd166');R(66,84,5,1,'#ffd166');for(let i=0;i<3;i++)R(66+i*2,89,1,2,'#d8343f')}
    if(D.bucket){for(let j=0;j<12;j++){const hw=Math.round(6+j*.35),cx=x+Math.round((11-j)*.12);R(cx-hw,35+j,hw*2+1,1,j<2?'#c4ccdc':'#8d97ad');if(j>=2){R(cx-hw,35+j,2,1,'#aab3c6');R(cx+hw-1,35+j,2,1,'#6f7891')}}
      R(x-7,43,15,1,'#d0301f');for(let i=0;i<5;i++)R(x-8+i*4,33-(i===2?2:i%4===0?0:1),2,1,'#6f7891')}}
  if(BS.garl>0&&B[1]){const n=96;for(let i=0;i<n;i++){const u=i/n;if(u>BS.garl)break;const y=72+u*94,hw=y<113?Math.sqrt(Math.max(0,21*21-(y-92)**2)):Math.sqrt(Math.max(0,30*30-(y-138)**2)),ph=u*Math.PI*9;
      if(hw<2||Math.cos(ph)<-.25)continue;const xx=Math.round(x+Math.sin(ph)*hw*.92),yy=Math.round(y),on=Math.sin(t*3.2+i*1.9)>-.3,c=LIGHTC[i%5];
      if(on){S.globalAlpha=.35;R(xx-1,yy-1,3,3,c);S.globalAlpha=1}R(xx,yy,1,1,on?c:'#5a6a78')}}}
function bsItems(items,t){items.push({y:SNM.b,draw:()=>bsSnowman(t)});
  for(const b of BS.balls)items.push({y:b.mode==='ramp'||b.mode==='top'?180.5:b.y,draw:()=>bsBallItem(b)});
  if(BS.planks)items.push({y:BS.planks.foot.y+.2,draw:()=>bsPlankDraw(BS.planks)});if(BS.ladder)items.push({y:BS.ladder.foot.y+.8,draw:()=>bsLadderDraw(BS.ladder)})}
const BSFLY={face:(x,y)=>{R(x-2,y,2,2,'#1a1414');R(x+1,y,2,2,'#1a1414')},nose:(x,y)=>{R(x-2,y,5,2,'#f08a24')},bucket:(x,y)=>{R(x-3,y-2,7,5,'#8d97ad');R(x-3,y-2,7,1,'#c4ccdc')},
  scarf:(x,y)=>{R(x-3,y,7,3,'#d8343f');R(x-1,y,2,3,'#ffd166')},armR:(x,y)=>bsLine(x-4,y+2,x+4,y-2,'#5e3a20'),armL:(x,y)=>bsLine(x-4,y-2,x+4,y+2,'#5e3a20'),
  buttons:(x,y)=>{for(let i=0;i<3;i++)R(x-3+i*3,y,2,2,'#1a1414')},garland:(x,y)=>{for(let i=0;i<4;i++)R(x-4+i*3,y+(i%2),2,2,LIGHTC[i])}};
function bsOverlay(t){for(const f of BS.fly){const u=cl((T-f.t0)/f.d,0,1);BSFLY[f.it](Math.round(lerp(f.x0,f.x1,u)),Math.round(lerp(f.y0,f.y1,u)-f.h*Math.sin(u*Math.PI)))}
  for(const q of BS.parts){S.globalAlpha=cl((q.life-(T-q.t0))/q.life*1.4,0,1);R(Math.round(q.x),Math.round(q.y),q.drop?1:2,q.drop?2:2,q.c);S.globalAlpha=1}
  const V=BS.vic;if(V&&V.curse&&V.pt&&BS.victim&&BS.victim.hidden)curseBubble(Math.round(V.pt.x+4),Math.round(V.pt.y-26));
  bsBubbles()}
