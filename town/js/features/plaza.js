/* The big Christmas tree.
   Street: a distinctive tree behind the sled hill (left), with lights and gifts. Click it ->
   a night-time plaza around a huge tree (always night): everybody runs in, dogs play and nap on their beds.
   Click the gifts -> people take presents and give them to several random colleagues.
   Click the tree  -> round dance holding hands + "З Різдвом та Новим роком!" + fireworks (click again to stop).
   "← Назад у село" (or Esc) returns to the village. */
'use strict';

/* ---------- the tree on the street ---------- */
const XT={x:30,b:113,h:76,hot:0};
const LIGHTC=['#ff4d4d','#ffd166','#6fdc8c','#7bdff2','#ff8fd1'];
function xtHit(x,y){return x>=XT.x-24&&x<=XT.x+24&&y>=XT.b-XT.h-6&&y<=XT.b+1}
function xtreeStreet(t){const {x,b,h}=XT,ch=h-6;
  S.globalAlpha=.14+.05*Math.sin(t*2)+XT.hot*.12;disc(x,Math.round(b-h*.45),Math.round(h*.42),'#ffd27a');S.globalAlpha=1;
  R(x-2,b-6,5,6,'#4a2e1e');
  for(let r=0;r<ch;r++){const u=r/ch,tier=Math.floor(u*5),wi=u*5-tier,hw=Math.round(1+wi*5+tier*3.3+u*3),y=b-6-ch+r;
    R(x-hw,y,hw*2+1,1,'#1d5a63');R(x-hw,y,Math.ceil(hw*.75),1,'#2c7d80');if(wi<.16)R(x-hw,y,hw*2+1,1,'#e9f6ff');else if(wi>.9)R(x-hw,y,2,1,'#e9f6ff')}
  for(let i=0;i<46;i++){const u=i/46,y=Math.round(b-9-u*(ch-8)),hw=(2+(1-u)*21),xx=Math.round(x+Math.sin(u*Math.PI*10)*hw*.92);
    const on=Math.sin(t*4+i*1.3)>-.25,c=LIGHTC[i%5];if(on){S.globalAlpha=.4;R(xx-1,y-1,3,3,c);S.globalAlpha=1}R(xx,y,1,1,on?c:'#34464f')}
  for(const [dx,dy,c] of [[-8,-20,'#e8414f'],[7,-30,'#ffd166'],[-4,-44,'#3a6fd0'],[10,-14,'#ff8fd1'],[-14,-12,'#6fdc8c']]){R(x+dx,b+dy,2,2,c);R(x+dx,b+dy,1,1,'#ffffff')}
  const g=.6+.4*Math.sin(t*3);S.globalAlpha=.35*g;disc(x,b-h,5,'#fff1a8');S.globalAlpha=1;R(x-1,b-h-1,3,3,'#ffd166');R(x,b-h-3,1,7,'#ffd166');R(x-3,b-h,7,1,'#ffd166');
  for(const [gx,w,hh,c,rb] of [[x-15,7,5,'#e8414f','#ffd166'],[x-7,5,7,'#3a6fd0','#ffffff'],[x+3,7,4,'#6fdc8c','#e8414f'],[x+11,5,5,'#ffd166','#3a6fd0']]){R(gx,b-hh,w,hh,c);R(gx+Math.floor(w/2),b-hh,1,hh,rb);R(gx,b-hh+1,w,1,rb)}
  if(XT.hot>.05){S.globalAlpha=XT.hot*(.5+.5*Math.sin(t*8));for(const [sx,sy] of [[-20,-40],[18,-56],[0,-h-8],[22,-20]]){R(x+sx,b+sy,1,3,'#fff6c2');R(x+sx-1,b+sy+1,3,1,'#fff6c2')}S.globalAlpha=1}}

/* ---------- plaza state ---------- */
const PZ={hearts:[],feed:null,mode:'off',mt:0,people:[],dogs:[],fx:[],rockets:[],balls:[],snowmen:[],round:false,roundA:0,roundGo:false,lastFw:0,flash:null};
const PT={x:192,b:168,h:142,tk:22};                     // the big tree in the plaza
const PC={x:192,y:173,rx:166,ry:33};              // walkable plaza: an ellipse seen in perspective (far edge y~140, near edge y~206)
const BLK=.44;                                    // the core around the trunk & gifts nobody walks through (normalised radius)
const BEDS=[{x:318,y:184},{x:334,y:200},{x:262,y:209}];
const pzEl=document.getElementById('pz'),pzTitle=document.getElementById('pzTitle');
// depth: things further back (smaller y) are drawn smaller - 1x at the far edge, 2x at the front
// depth scale: smooth and gentle instead of jumping 1 → 1.5 → 2 as people walk into the distance
const dsc=y=>Math.round(cl(lerp(1.6,2,(y-140)/(212-140)),1.6,2)*32)/32;   // gentle: far people are 4/5 of the near ones, not half
// a person is always drawn at full size (s=2) on a small canvas and then scaled down with nearest-neighbour,
// so the size changes smoothly and the pixel art stays crisp
const PZP=document.createElement('canvas');PZP.width=112;PZP.height=112;const PZPX=28,PZPY=48;
function pzDrawPerson(a,x,y,f,flip,s,pose,t){const keep=S,k=FINE;S=PZP.getContext('2d');S.setTransform(1,0,0,1,0,0);S.clearRect(0,0,PZP.width,PZP.height);
  S.setTransform(SS,0,0,SS,0,0);S.imageSmoothingEnabled=false;S.globalAlpha=1;FINE=true;person(a,PZPX,PZPY,f,flip,2,pose,t);S=keep;FINE=k;
  const m=s/2,w=56*m,h=56*m,lx=Math.round((x-PZPX*m)*2)/2,ty=Math.round((y-PZPY*m)*2)/2;S.imageSmoothingEnabled=false;S.drawImage(PZP,lx,ty,Math.round(w*2)/2,Math.round(h*2)/2)}

const nrm=(x,y)=>[(x-PC.x)/PC.rx,(y-PC.y)/PC.ry];
const fromN=(a,r)=>({x:PC.x+Math.cos(a)*r*PC.rx,y:PC.y+Math.sin(a)*r*PC.ry});
function randSpot(rmin=.55,rmax=1){for(let k=0;k<12;k++){const p=fromN(rnd()*Math.PI*2,rmin+rnd()*(rmax-rmin));p.x=cl(p.x,12,372);p.y=cl(p.y,146,212);const [nx,ny]=nrm(p.x,p.y);if(Math.hypot(nx,ny)>BLK+.06&&!(BS.foot&&bsIn(p.x,p.y,BS.foot,6))&&!dpBlock(p.x,p.y)&&!fwNear(p.x,p.y))return p}return{x:250,y:206}}
function segBlocked(ax,ay,bx,by){for(let i=1;i<12;i++){const u=i/12,[nx,ny]=nrm(lerp(ax,bx,u),lerp(ay,by,u));if(Math.hypot(nx,ny)<BLK)return true}return false}
// path to (tx,ty): straight, or along an arc around the tree when the tree is in the way
function pzRoute(p,tx,ty){const pts=[];if(segBlocked(p.x,p.y,tx,ty)){const [n0x,n0y]=nrm(p.x,p.y),[n1x,n1y]=nrm(tx,ty),a0=Math.atan2(n0y,n0x),a1=Math.atan2(n1y,n1x);
    const r=Math.max(BLK+.1,Math.min(.85,(Math.hypot(n0x,n0y)+Math.hypot(n1x,n1y))/2));let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
    const n=Math.max(2,Math.ceil(Math.abs(da)/.28));for(let i=0;i<=n;i++)pts.push(fromN(a0+da*i/n,r))}
  pts.push({x:tx,y:ty});p.path=pts;p.pi=0}
function walkPath(p,dt,mult=1){if(!p.path)return true;bsDetour(p);const q=p.path[p.pi],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),sp=p.spd*mult*(.45+.55*dsc(p.y)/2)*dt;
  if(d<=sp){p.x=q.x;p.y=q.y;p.pi++;if(p.pi>=p.path.length){p.path=null;p.moving=false;p._wp=null;return true}}else{p.x+=dx/d*sp;p.y+=dy/d*sp}
  if(Math.abs(dx)>.2)p.dir=dx>0?1:-1;p.moving=true;
  // blocked for 3 s (a snowball parked on the spot, a crowd): give up and count as arrived instead of walking on the spot forever
  if(!p._wp||Math.hypot(p.x-p._wp.x,p.y-p._wp.y)>1.5)p._wp={x:p.x,y:p.y,t:T};else if(T-p._wp.t>3){p._wp=null;p.path=null;p.moving=false;return true}
  return false}
function pzSetup(){PZ.people=AGENTS.map(a=>{const left=rnd()<.5;return{a,x:left?-16-rnd()*40:W+16+rnd()*40,y:180+rnd()*30,dir:left?1:-1,act:null,idle:rnd()*1.2,pose:'walk',moving:false,held:null,got:null,gotT:-9,bub:null,bubT:0,spd:44+rnd()*16,ph:rnd()*9,hop:0}});
  PZ.people.forEach(p=>{const s=randSpot(.6,1);pzRoute(p,s.x,s.y);p.act={k:'arrive'}});
  PZ.dogs=[0,1,2].map(i=>({x:i===1?W+12:-12,y:192+i*7,pal:DOGPAL[i],dir:i===1?-1:1,rest:0,bed:-1,spd:50+i*8,ph:rnd()*9,path:null,petBy:null}));
  PG.fill(0);PZ.feed=null;PZ.hearts=[];PZ.fx=[];PZ.rockets=[];PZ.balls=[];PZ.round=false;PZ.roundGo=false;pzTitle.classList.add('hide');bsOnOpen();dpOnOpen();fwReset()}
function openPlaza(){if(mode!=='town'||PZ.mode!=='off')return;hideTip();hover=null;PZ.mode='in';PZ.mt=0;labelsEl.classList.add('hide');title.classList.add('hide');pzSetup()}
function closePlaza(){if(PZ.mode!=='on')return;PZ.mode='out';PZ.mt=0;pzEl.classList.add('hide');pzTitle.classList.add('hide');PZ.round=false;bsHideSay()}
document.getElementById('pzBack').addEventListener('click',()=>closePlaza());
{const b=document.createElement('button');b.type='button';b.id='lbl-xtree';b.innerHTML='<i></i>';b.querySelector('i').style.background='#6fdc8c';b.append('Ялинка');
  b.style.left=(XT.x/W*100+3)+'%';b.style.top=((XT.b-XT.h-16)/H*100)+'%';b.addEventListener('click',()=>openPlaza());
  b.addEventListener('mouseenter',()=>XT.over=true);b.addEventListener('mouseleave',()=>XT.over=false);labelsEl.append(b)}
addEventListener('keydown',e=>{if(e.key==='Escape')closePlaza()});

/* ---------- people in the plaza: always busy, never just standing ---------- */
const GIFTC=[['#e8414f','#ffd166'],['#3a6fd0','#ffffff'],['#6fdc8c','#e8414f'],['#ffd166','#3a6fd0'],['#ff8fd1','#ffffff'],['#b388ff','#ffd166']];
function pzSay(p,b,d){p.bub=b;p.bubT=T+d}
const pzRingOut=p=>p.bsOn||(p.act&&p.act.k==='feed');   // not in the round dance: building the snowman or feeding the dogs
const solo=p=>!p.act||['wander','run','circle'].includes(p.act.k);
function partner(p,f){const c=PZ.people.filter(q=>q!==p&&solo(q)&&!q.poseT&&(!f||f(q)));c.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));return c[Math.floor(rnd()*Math.min(5,c.length))]||null}
function okSpot(x,y){if(fwNear(x,y)){const o=bsOut(x,y,FWOB,8);x=o.x;y=o.y}if(BS.foot&&bsIn(x,y,BS.foot,6)){const o=bsOut(x,y,BS.foot,8);x=o.x;y=o.y}{const Z=dpZone();if(Z&&bsIn(x,y,Z,4)){const o=bsOut(x,y,Z,8);x=o.x;y=o.y}}const [nx,ny]=nrm(x,y);if(Math.hypot(nx,ny)>=BLK+.08)return{x:cl(x,14,370),y:cl(y,148,210)};const a=Math.atan2(ny,nx),q=fromN(a,BLK+.14);return{x:cl(q.x,14,370),y:cl(q.y,148,210)}}
// two people walk TOWARDS each other and meet half-way; nobody waits on the spot
function pairUp(p,q,kind){const m=okSpot((p.x+q.x)/2,(p.y+q.y)/2),s=dsc(m.y),gap=(kind==='balls'?30+rnd()*14:6.5)*s,left=p.x<=q.x;
  const M={kind,p,q,n:0,t:0,go:0};p.act={k:'pair',M,me:'p',arrived:0};q.act={k:'pair',M,me:'q',arrived:0};
  const e1=okSpot(cl(m.x+(left?-gap:gap),14,370),m.y),e2=okSpot(cl(m.x+(left?gap:-gap),14,370),m.y+(kind==='balls'?(rnd()-.5)*12:0));   // both ends outside the tree core
  pzRoute(p,e1.x,e1.y);pzRoute(q,e2.x,e2.y)}
function stroll(M){const s=randSpot(.55,1);pzRoute(M.p,s.x,s.y);M.kind='stroll';M.t=0;M.talk=0}
function endPair(M){for(const r of [M.p,M.q]){r.act=null;r.idle=.05+rnd()*.25;r.path=null}}
function throwAt(a,b){snowSnd.throw();a.dir=b.x>a.x?1:-1;a.poseT=T+.35;const sa=dsc(a.y),sb=dsc(b.y);PZ.balls.push({x0:a.x+a.dir*4*sa,y0:a.y-12*sa,x1:b.x,y1:b.y-9*sb,t0:T,d:.55,h:12,to:b})}
function pickActivity(p){const r=rnd();
  if(r<.15){const q=partner(p);if(q){pairUp(p,q,'hug');return}}
  if(r<.32){const q=partner(p);if(q){pairUp(p,q,'chat');return}}
  if(r<.47){const q=partner(p,q=>Math.abs(q.y-p.y)<30);if(q){pairUp(p,q,'balls');return}}
  if(r<.54){const q=partner(p);if(q){pairUp(p,q,'selfie');return}}
  if(r<.63){const d=PZ.dogs.find(d=>!d.petBy&&!d.dp&&d.rest<=0);if(d){d.petBy=p;p.act={k:'pet',d,t:0,rt:0};return}}
  if(r<.70&&PZ.snowmen.filter(s=>!s.nose).length<1&&PZ.snowmen.length<4){const s=randSpot(.62,.95);const sm={x:s.x,y:s.y,r:0,head:0,nose:0};PZ.snowmen.push(sm);p.act={k:'snowman',sm,t:0,ph:0};pzRoute(p,s.x-14,s.y);return}
  if(r<.84){const [nx,ny]=nrm(p.x,p.y);const a0=Math.atan2(ny,nx),rr=Math.max(BLK+.14,Math.min(.97,Math.hypot(nx,ny)+(rnd()-.5)*.2)),da=(rnd()<.5?-1:1)*(1.4+rnd()*2.6),n=Math.ceil(Math.abs(da)/.22);
    p.path=[];for(let i=1;i<=n;i++){const q=fromN(a0+da*i/n,rr);q.x=cl(q.x,12,372);q.y=cl(q.y,146,212);p.path.push(q)}p.pi=0;p.act={k:'circle'};return}
  const s=randSpot();pzRoute(p,s.x,s.y);p.act={k:rnd()<.35?'run':'wander'}}
function stepPair(p,dt){const A=p.act,M=A.M,o=A.me==='p'?M.q:M.p,lead=A.me==='p';
  if(o.act!==(lead?M.q.act:M.p.act)||!o.act||o.act.M!==M){p.act=null;p.idle=.1;return}
  if(M.kind==='stroll'){ // walking together, chatting on the go
    if(lead){p.pose='walk';M.t+=dt;if(M.t>M.talk){M.talk=M.t+1.1;pzSay(rnd()<.5?p:o,['dots','smile','heart','dots'][Math.floor(rnd()*4)],1)}if(walkPath(p,dt*.8)){endPair(M)}}
    else{const s=dsc(o.y),tx=o.x-(o.dir||1)*11*s,ty=o.y+2;const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d>1){const sp=Math.min(d,p.spd*.85*(.45+.55*s/2)*dt*(d>14?1.4:1));p.x+=dx/d*sp;p.y+=dy/d*sp;p.moving=true;p.dir=o.dir||1;p.pose='walk'}else{p.moving=false;p.pose='idle'}}
    return}
  if(!A.arrived){p.pose='walk';if(walkPath(p,dt)){A.arrived=1;M.n++;A.ax=p.x}return}
  p.moving=false;
  if(M.n<2){const s=dsc(p.y),w=(T+p.ph)*2.2;p.x=A.ax+Math.sin(w)*3*s;p.pose='walk';p.moving=true;p.dir=Math.cos(w)>0?1:-1;return}   // the other one is still on the way: pace about, don't just stand
  if(A.ax!=null){p.x=A.ax;A.ax=null}
  if(lead)M.t+=dt;const t=M.t;p.dir=o.x>p.x?1:-1;
  if(M.kind==='hug'){p.pose='hug';if(lead&&!M.b){M.b=1;pzSay(p,'heart',1.3);pzSay(o,'heart',1.3)}if(lead&&t>1.4)stroll(M);return}
  if(M.kind==='chat'){p.pose='idle';if(lead&&!M.b){M.b=1;pzSay(p,'dots',.9)}if(lead&&t>.9){pzSay(o,'smile',.9);stroll(M)}return}
  if(M.kind==='selfie'){if(lead){p.pose=t<.9?'phone':'thumb';if(t>.9&&!M.f){M.f=1;PZ.flash={x:(p.x+o.x)/2,y:p.y-14*dsc(p.y),t0:T};pzSay(p,'thumb',.8);pzSay(o,'thumb',.8)}if(t>1.8)stroll(M)}else p.pose=t<.9?'idle':'thumb';return}
  if(M.kind==='balls'){ // throw, dodge sideways, throw back...
    p.pose='idle';if(!lead)return;
    if(t>.2+M.go*.8&&M.go<6){const th=M.go%2?o:p,tg=M.go%2?p:o;throwAt(th,tg);
      const s=dsc(tg.y),dy=(rnd()<.5?-1:1)*(4+rnd()*5),ny=cl(tg.y+dy,148,210);{const dq=okSpot(cl(tg.x+(rnd()-.5)*8*s,14,370),ny);pzRoute(tg,dq.x,dq.y)}tg.dodge=1;M.go++}
    for(const r of [p,o])if(r.dodge&&r.path){r.pose='walk';walkPath(r,dt*1.5)}else r.dodge=0;
    if(t>5.4){pzSay(p,'smile',1);pzSay(o,'smile',1);stroll(M)}return}}
function stepPerson(p,dt){const A=p.act;if(A&&(A.k==='bs'||A.k==='dp'||A.k==='cc'))return;if(A&&A.k==='fw'){fwPerson(p,dt);return}
  if(p.poseT&&T<p.poseT){p.moving=false;return}p.poseT=0;
  if(!A){p.pose='idle';p.moving=false;p.idle-=dt;if(p.idle<=0){p.idle=.05+rnd()*.2;pickActivity(p)}return}
  const k=A.k;
  if(k==='arrive'||k==='wander'||k==='circle'||k==='run'){p.pose='walk';if(walkPath(p,dt,k==='run'?1.7:1)){p.act=null;p.idle=.05+rnd()*.3}return}
  if(k==='pair'){stepPair(p,dt);return}
  if(k==='pet'){const d=A.d;A.rt-=dt;const s=dsc(d.y),dist=Math.hypot(d.x-p.x,d.y-p.y);
    if(dist>14*s/2+4&&!A.t){if(A.rt<=0||!p.path){A.rt=.4;pzRoute(p,d.x+(p.x<d.x?-10:10)*s/2,d.y)}p.pose='walk';walkPath(p,dt,1.3);if(dist<40)d.rest=Math.max(d.rest,.3);return}
    A.t+=dt;p.pose='pet';p.moving=false;p.dir=d.x>p.x?1:-1;d.rest=.2;d.dir=-p.dir;if(A.t<dt*1.5)pzSay(p,'heart',1.8);if(A.t>1.9){d.petBy=null;d.rest=0;p.act=null;p.idle=.05}return}
  if(k==='snowman'){const sm=A.sm;if(p.path){p.pose='walk';walkPath(p,dt);return}A.t+=dt;p.moving=false;
    if(A.ph===0){p.pose='push';p.dir=1;p.x+=dt*5;p.moving=true;sm.r=Math.min(4.5,1+A.t*1.2);sm.x=p.x+6*dsc(p.y)/2+sm.r;if(A.t>3){A.ph=1;A.t=0}}
    else if(A.ph===1){p.pose='give';if(A.t>.5){sm.head=1;A.ph=2;A.t=0}}
    else if(A.ph===2){p.pose='give';if(A.t>.5){sm.nose=1;A.ph=3;A.t=0;pzSay(p,'heart',1)}}
    else{p.act=null;p.idle=.05}return}
  if(k==='feed'){stepFeed(p,dt);return}
  if(k==='gift'){if(A.ph==='pile'){p.pose=p.held?'carry':'walk';if(walkPath(p,dt)){A.ph='take';A.t=0}return}
    if(A.ph==='take'){A.t+=dt;p.pose='pet';p.moving=false;if(A.t>.45){p.held=GIFTC[Math.floor(rnd()*GIFTC.length)];A.ph='to';A.rt=0}return}
    if(A.ph==='to'){const q=A.list[A.i];A.rt-=dt;if(A.rt<=0||!p.path){A.rt=.5;pzRoute(p,q.x+(p.x<q.x?-14:14)*dsc(q.y)/2,q.y)}p.pose='carry';
      if(walkPath(p,dt)&&Math.hypot(p.x-q.x,p.y-q.y)<22*dsc(q.y)/2+6){A.ph='give';A.t=0}return}
    if(A.ph==='give'){const q=A.list[A.i];A.t+=dt;p.pose='give';p.moving=false;p.dir=q.x>p.x?1:-1;if(A.t>.35&&p.held){q.got=p.held;q.gotT=T;pzSay(q,'heart',1.6);p.held=null;pzSay(p,'smile',1)}
      if(A.t>.8){A.i++;if(A.i>=A.list.length){p.act=null;p.idle=.05}else{A.ph='pile';const g=giftSpot();pzRoute(p,g.x,g.y)}}return}}
  p.act=null}
function giftSpot(){return{x:PT.x-44+rnd()*88,y:PT.b+18+rnd()*5}}
function startGifts(){fwCancel();if(PZ.round)stopRound();const P=PZ.people;for(const d of PZ.dogs)d.petBy=null;
  for(const p of P){if(p.bsOn||p.dpOn||(p.act&&p.act.k==='feed'))continue;const n=2+Math.floor(rnd()*2),list=[];for(let k=0;k<40&&list.length<n;k++){const q=P[Math.floor(rnd()*P.length)];if(q!==p&&!list.includes(q))list.push(q)}
    p.act={k:'gift',ph:'pile',list,i:0,t:0};p.held=null;p.poseT=0;const g=giftSpot();pzRoute(p,g.x,g.y);p.idle=0}}
function startRound(){fwCancel();PZ.round=true;PZ.roundA=0;PZ.roundGo=false;for(const p of PZ.people){if(p.bsOn||p.dpOn||(p.act&&p.act.k==='feed'))continue;p.act={k:'ring'};p.held=null;p.path=null;p.poseT=0}for(const d of PZ.dogs)d.petBy=null;pzTitle.classList.remove('hide');PZ.lastFw=-9}
function stopRound(){PZ.round=false;PZ.roundGo=false;pzTitle.classList.add('hide');for(const p of PZ.people){if(p.bsOn||p.dpOn||(p.act&&p.act.k==='feed'))continue;p.act=null;p.idle=rnd()*.4}}
// round dance: where the big snowman stands, the ring bends in towards the tree (passes between the snowman and the tree, not behind it)
function ringPos(i,n){const a=PZ.roundA+i/n*Math.PI*2,r={x:PC.x+Math.cos(a)*PC.rx*.68,y:PC.y-2+Math.sin(a)*PC.ry*.92,a},F=BS.foot;
  if(F){const minX=F.x+F.rx+7;if(r.x<minX+8)r.x=minX+8*Math.exp((r.x-minX-8)/8)}   // soft wall: smooth, no jumps
  return r}
// nobody walks through the tree trunk and the gift pile: whoever ends up inside the core is put back on its edge
// (people heading for a spot inside it on purpose are left alone)
function pzKeepOut(){for(const p of PZ.people){if(p.hidden||p.bsOn||p.dpOn||p.y<140)continue;const [nx,ny]=nrm(p.x,p.y),r=Math.hypot(nx,ny);if(r>=BLK-.01)continue;
    const q=p.path&&p.path[p.path.length-1];if(q){const [qx,qy]=nrm(q.x,q.y);if(Math.hypot(qx,qy)<BLK)continue}
    const e=fromN(Math.atan2(ny,nx),BLK);p.x=e.x;p.y=e.y}}
function stepPeople(dt){const P=PZ.round?PZ.people.filter(p=>!pzRingOut(p)):PZ.people,n=P.length;
  if(PZ.round){pzBallsStep();for(const p of PZ.people)if(!p.bsOn&&pzRingOut(p)){const ox=p.x,oy=p.y;stepPerson(p,dt);trackSteps(p,ox,oy)}if(!PZ.roundGo&&P.every((p,i)=>{if(p.dpOn)return true;const r=ringPos(i,n);return Math.hypot(p.x-r.x,p.y-r.y)<4}))PZ.roundGo=true;
    if(PZ.roundGo)PZ.roundA+=dt*.32;
    P.forEach((p,i)=>{if(p.dpOn)return;let r=ringPos(i,n);if(PZ.roundGo){const ox=p.x,oy=p.y;p.x=lerp(p.x,r.x,.3);p.y=lerp(p.y,r.y,.3);trackSteps(p,ox,oy);p.dir=Math.sin(r.a)>0?-1:1;p.moving=true;p.pose='walk'}
      else{const F=BS.foot,wx=F?F.x+F.rx+15:0;if(F&&p.x<wx&&r.x>=wx-1&&bsCross(p.x,p.y,r.x,r.y,F))r={x:wx,y:cl(p.y,F.y+F.ry+4,212),a:r.a};const dx=r.x-p.x,dy=r.y-p.y,d=Math.hypot(dx,dy),sp=p.spd*1.3*dt;if(d>sp){const ox=p.x,oy=p.y;p.x+=dx/d*sp;p.y+=dy/d*sp;trackSteps(p,ox,oy);p.dir=dx>0?1:-1;p.moving=true;p.pose='walk'}else{p.x=r.x;p.y=r.y;p.moving=false;p.pose='idle'}}});return}
  for(const p of P){const ox=p.x,oy=p.y;stepPerson(p,dt);trackSteps(p,ox,oy)}
  pzBallsStep()}
function pzBallsStep(){PZ.balls=PZ.balls.filter(b=>{if(T-b.t0>=b.d){snowSnd.hit('body');PZ.fx.push({x:b.x1,y:b.y1,vx:0,vy:0,t0:T,c:'#ffffff'});for(let i=0;i<6;i++)PZ.fx.push({x:b.x1,y:b.y1,vx:(rnd()-.5)*40,vy:-rnd()*30,t0:T,c:'#ffffff'});pzSay(b.to,'ex',.6);return false}return true})}
/* ---------- dogs: zoomies all over the plaza, laps round the tree, chasing each other, the odd nap ---------- */
function stepDogsPZ(dt){stepFeedState(dt);for(const d of PZ.dogs){const ox=d.x,oy=d.y;if(d.dp)continue;if(feedDog(d,dt))continue;
  if(d.petBy){if(d.rest>0)d.rest-=dt;else if(d.path)walkPath(d,dt*.6);trackSteps(d,ox,oy,1);continue}
  if(d.rest>0){d.rest-=dt;if(d.rest<=0&&d.bed>=0)d.bed=-1;continue}
  if(d.chase){const o=d.chase;d.ct-=dt;const dx=o.x-d.x,dy=o.y-d.y,dd=Math.hypot(dx,dy);if(dd>6){const sp=d.spd*1.5*(.45+.55*dsc(d.y)/2)*dt;d.x+=dx/dd*sp;d.y+=dy/dd*sp;d.dir=dx>0?1:-1;d.moving=true}if(d.ct<=0)d.chase=null;trackSteps(d,ox,oy,1);continue}
  if(!d.path){const r=rnd();
    if(r<.12){const bi=Math.floor(rnd()*BEDS.length);if(!PZ.dogs.some(o=>o!==d&&o.bed===bi)){d.bed=bi;pzRoute(d,BEDS[bi].x,BEDS[bi].y-1)}}
    else if(r<.42){const [nx,ny]=nrm(d.x,d.y),a0=Math.atan2(ny,nx),rr=Math.max(BLK+.12,Math.min(1,Math.hypot(nx,ny))),da=(rnd()<.5?-1:1)*(2+rnd()*3.5),n=Math.ceil(Math.abs(da)/.2);d.path=[];for(let i=1;i<=n;i++){const q=fromN(a0+da*i/n,rr);q.x=cl(q.x,10,374);q.y=cl(q.y,146,212);d.path.push(q)}d.pi=0}
    else if(r<.6){const o=PZ.dogs.find(o=>o!==d&&!o.petBy&&o.rest<=0);if(o){d.chase=o;d.ct=2+rnd()*2;continue}}
    if(!d.path&&!d.chase){const s=randSpot(.4+rnd()*.2,1.05);pzRoute(d,s.x,s.y)}}
  if(walkPath(d,dt,1+rnd()*.0)){if(d.bed>=0)d.rest=3+rnd()*4;else if(rnd()<.15)d.rest=.4+rnd()*.6}
  trackSteps(d,ox,oy,1)}}
/* ---------- snow: footprints that turn into trodden paths, and fill in again when nobody walks there ---------- */
const PG=new Float32Array(W*H),PTRC=document.createElement('canvas');PTRC.width=W;PTRC.height=H;const PTX=PTRC.getContext('2d'),PTID=PTX.createImageData(W,H);let pzTick=0;
function pzDep(x,y,a,s){x=Math.round(x);y=Math.round(y);if(y<142||y>=H-1||x<1||x>=W-1)return;const i=y*W+x;PG[i]+=a;PG[i-1]+=a*.3;PG[i+1]+=a*.3;if(s>1.4){PG[i-W]+=a*.2;PG[i+W]+=a*.2;PG[i+2]+=a*.15}}
function trackSteps(p,ox,oy,dog){const d=Math.hypot(p.x-ox,p.y-oy);if(d<=0)return;p.stepAcc=(p.stepAcc||0)+d;const s=dsc(p.y),stride=(dog?2.2:3.2)*s;
  while(p.stepAcc>=stride){p.stepAcc-=stride;p.stepN=(p.stepN||0)+1;const side=(p.stepN%2?1:-1)*(dog?.6:1)*s;pzDep(p.x+side*.3,p.y+side*.25,dog?.8:1.1,s)}}
function pzTrail(dt){const k=Math.exp(-dt/150);for(let i=142*W;i<W*H;i++)if(PG[i]>.01)PG[i]*=k;else PG[i]=0;
  if((pzTick=(pzTick+1)%3)===0){const d=PTID.data;d.fill(0);for(let y=142;y<H;y++)for(let x=0;x<W;x++){const w=PG[y*W+x];if(w<.7)continue;const o=(y*W+x)*4,c=w>6?[180,191,226]:w>2.6?[200,209,236]:[156,170,212];d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=w>2.6?255:210}PTX.putImageData(PTID,0,0)}}


/* ---------- feeding the dogs: click a food sack -> two people fill bowls, the dogs run over, eat, wag and send hearts ---------- */
function startFeed(){if(PZ.feed&&!PZ.feed.end)return;fwCancel();if(PZ.round)stopRound();
  const f={bowls:[{x:PT.x+40,y:PT.b+25},{x:PT.x+66,y:PT.b+28},{x:PT.x+92,y:PT.b+23}].map(b=>({...b,full:0,ate:0,dog:null})),t:0,end:0};PZ.feed=f;
  const sack={x:PT.x+60,y:PT.b+16},c=PZ.people.filter(p=>!p.bsOn&&!p.dpOn&&(!p.act||p.act.k!=='gift')).sort((a,b)=>Math.hypot(a.x-sack.x,a.y-sack.y)-Math.hypot(b.x-sack.x,b.y-sack.y)).slice(0,2);
  // everyone busy swapping gifts? then the two nearest put their gifts down and feed the dogs anyway
  if(c.length<2)c.push(...PZ.people.filter(p=>!p.bsOn&&!p.dpOn&&!c.includes(p)).sort((a,b)=>Math.hypot(a.x-sack.x,a.y-sack.y)-Math.hypot(b.x-sack.x,b.y-sack.y)).slice(0,2-c.length));
  c.forEach((p,i)=>{if(p.act&&p.act.k==='pair')endPair(p.act.M);p.held=null;p.act={k:'feed',list:c.length<2?[0,1,2]:i?[1]:[0,2],i:0,ph:'sack',t:0};p.poseT=0;const q=okSpot(sack.x+(i?10:-6),sack.y);pzRoute(p,q.x,q.y)})}
function stepFeed(p,dt){const A=p.act,f=PZ.feed;if(!f){p.act=null;return}A.t+=dt;
  if(A.ph==='sack'){p.pose=p.bowl?'carry':'walk';if(walkPath(p,dt)){A.ph='take';A.t=0;p.dir=1}return}
  if(A.ph==='take'){p.pose='pet';p.moving=false;if(A.t>.5){p.bowl=1;A.ph='to';const b=f.bowls[A.list[A.i]];pzRoute(p,b.x+9*dsc(b.y)/2,b.y)}return}
  if(A.ph==='to'){p.pose='carry';if(walkPath(p,dt)){A.ph='pour';A.t=0;p.dir=-1}return}
  if(A.ph==='pour'){p.pose='pet';p.moving=false;if(A.t>.9){p.bowl=0;f.bowls[A.list[A.i]].full=1;pzSay(p,'smile',.8);A.i++;if(A.i<A.list.length){A.ph='sack';const q=okSpot(PT.x+66,PT.b+16);pzRoute(p,q.x,q.y)}else{A.ph='watch';A.t=0}}return}
  if(A.ph==='watch'){p.pose=Math.floor(A.t*1.5)%2?'thumb':'idle';p.moving=false;if(A.t>1&&A.t<1.1)pzSay(p,'heart',1.4);if(f.bowls.every(b=>b.ate)||A.t>9){p.act=null;p.idle=.1}}}
function feedDog(d,dt){const f=PZ.feed;if(!f)return false;
  if(d.bowl==null){const i=f.bowls.findIndex(b=>b.full&&!b.dog);if(i<0)return false;const b=f.bowls[i];b.dog=d;d.bowl=i;d.rest=0;d.bed=-1;d.chase=null;d.petBy=null;d.eat=0;d.wag=1;pzRoute(d,b.x-9*dsc(b.y)/2,b.y)}
  const b=f.bowls[d.bowl],ox=d.x,oy=d.y;
  if(d.eat>0){d.eat-=dt;d.dir=1;d.ht=(d.ht||0)-dt;if(d.ht<=0){d.ht=.55;PZ.hearts.push({x:d.x+(rnd()-.5)*6,y:d.y-8*dsc(d.y),t0:T})}
    if(d.eat<=0){b.full=0;b.ate=1;d.bowl=null;d.wag=0;d.rest=.3}return true}
  if(walkPath(d,dt,1.6)){d.eat=4.5;d.dir=1}trackSteps(d,ox,oy,1);return true}
function stepFeedState(dt){const f=PZ.feed;if(!f)return;if(f.bowls.every(b=>b.ate)){f.end=f.end||T;if(T-f.end>3)PZ.feed=null}
  PZ.hearts=PZ.hearts.filter(h=>T-h.t0<1.3)}
function drawBowl(b){const s=dsc(b.y),k=FINE;FINE=true;pzShadow(b.x,b.y,s,4);R(b.x-3*s,b.y-2*s,6*s,2*s,'#9aa3bb');R(b.x-3*s,b.y-2*s,6*s,.5*s,'#d6dcec');
  if(b.full&&!b.ate)R(b.x-2.5*s,b.y-2.5*s,5*s,s,'#8a5a2a'),R(b.x-1.5*s,b.y-3*s,2*s,.5*s,'#a8743a');FINE=k}
function drawHearts(){for(const h of PZ.hearts){const u=(T-h.t0)/1.3;S.globalAlpha=1-u;sprite(ICO.heart,{'#':'#e8414f'},Math.round(h.x-2+Math.sin(u*6)*2),Math.round(h.y-6-u*16));S.globalAlpha=1}}
const sackHit=(x,y)=>x>=PT.x+44&&x<=PT.x+74&&y>=PT.b-16&&y<=PT.b+5;

/* ---------- drawing the plaza ---------- */
const PSTARS=Array.from({length:160},()=>({x:Math.floor(rnd()*W),y:Math.floor(rnd()*120),b:rnd(),p:rnd()*6.3}));
const HUTS=[[30,0],[70,1],[120,1],[262,0],[300,1],[350,1]];
function pzBack(t){layer('pzback',()=>{
    const SKY=['#03051a','#050824','#080c2c','#0b1134','#0f163d','#131c47','#182252','#1d295c','#232f66','#2a3770'];for(let y=0;y<150;y++)R(0,y,W,1,SKY[Math.min(9,Math.floor(y/13))]);
    for(let x=0;x<W;x++){const top=Math.round(128-8*Math.sin(x*.025+1)-5*Math.sin(x*.07));R(x,top,1,H,'#303b78');R(x,top,1,2,'#6a78ba')}
    for(let x=-4;x<W+6;x+=6){const h=8+((x*37)%7);for(let r=0;r<h;r++){const hw=r>>1;R(x-hw,140-h+r,hw*2+1,1,'#18224a')}}
    for(const [hx,big] of HUTS){const b=142,w=big?20:16;R(hx-w/2,b-9,w,9,'#2c2a44');for(let i=0;i<8;i++){const hw=Math.round((w/2+3)*(i+1)/8);R(hx-hw,b-17+i,hw*2,1,'#c7d1ee')}R(hx-3,b-6,3,3,'#ffcf6a');if(big)R(hx+3,b-6,3,3,'#ffcf6a')}
    for(let y=140;y<H;y++)R(0,y,W,1,y<146?'#aeb9e0':y<156?'#c6cfec':'#dfe6f7');
    for(let i=0;i<90;i++){R((i*97)%W,150+((i*53)%64),1,1,'#ffffff')}},false);
  for(const s of PSTARS){S.globalAlpha=cl((.5+.5*Math.sin(t*2+s.p))*(.3+s.b*.7),0,1);R(s.x,s.y,1,1,s.b>.85?'#fff3d0':'#cdd5ff')}S.globalAlpha=1;
  S.globalAlpha=.08;disc(336,30,18,'#f4edcf');S.globalAlpha=1;disc(336,30,9,'#f4edcf');R(332,27,3,2,'#ddd3ad');R(338,31,3,2,'#ddd3ad')}
function pzTree(t){const {x,b,h,tk}=PT,ch=h-tk;
  S.globalAlpha=.05+.02*Math.sin(t*1.5)+(PZ.round?.04:0);disc(x,b-74,56,'#ffcf7a');S.globalAlpha=.06;disc(x,b-74,40,'#ffcf7a');S.globalAlpha=1;
  R(x-4,b-tk,9,tk,'#4a2e1e');R(x-4,b-tk,3,tk,'#3a2216');R(x+3,b-tk,2,tk,'#5e3a26');for(let y=b-tk+3;y<b;y+=5)R(x-3,y,6,1,'#3a2216');
  for(let r=0;r<ch;r++){const u=r/ch,tier=Math.floor(u*7),wi=u*7-tier,hw=Math.round(1.5+wi*8+tier*4.3+u*4),y=b-tk-ch+r;
    R(x-hw,y,hw*2+1,1,'#1b5560');R(x-hw,y,Math.ceil(hw*.7),1,'#2a7a7e');R(x+hw-3,y,3,1,'#153f48');
    if(wi<.12)R(x-hw,y,hw*2+1,1,'#eaf6ff');else if(wi>.88){R(x-hw,y,3,1,'#eaf6ff');R(x+hw-2,y,2,1,'#d6e6f6')}}
  // baubles
  for(let i=0;i<34;i++){const u=((i*.618)%1)*.92+.04,y=Math.round(b-tk-4-u*(ch-8)),hw=(3+(1-u)*38),xx=Math.round(x+(((i*.381)%1)*2-1)*hw*.8),c=['#e8414f','#ffd166','#3a6fd0','#ff8fd1','#f2f5ff','#b388ff'][i%6];
    disc(xx,y,2,c);R(xx-1,y-1,1,1,'#ffffff')}
  // garland lights (spiral), chasing during the round dance
  for(let i=0;i<120;i++){const u=i/120,y=Math.round(b-tk-5-u*(ch-12)),hw=(3+(1-u)*40),xx=Math.round(x+Math.sin(u*Math.PI*13)*hw*.9);if(Math.cos(u*Math.PI*13)<-.2)continue;
    const on=PZ.round?((i+Math.floor(t*14))%5<3):Math.sin(t*3.5+i*1.7)>-.3,c=LIGHTC[i%5];if(on){S.globalAlpha=.35;R(xx-1,y-1,3,3,c);S.globalAlpha=1}R(xx,y,1,1,on?c:'#34464f')}
  const g=.6+.4*Math.sin(t*3);S.globalAlpha=.35*g+(PZ.round?.2:0);disc(x,b-h,9,'#fff1a8');S.globalAlpha=1;
  for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5;for(let r=0;r<7;r++)R(Math.round(x+Math.cos(a)*r),Math.round(b-h+Math.sin(a)*r),2,2,'#ffd166')}disc(x,b-h,3,'#fff3b0')}
const PZGIFTS=[[-58,9,8,'#e8414f','#ffd166'],[-48,8,11,'#3a6fd0','#ffffff'],[-38,12,7,'#6fdc8c','#e8414f'],[-25,9,10,'#ffd166','#3a6fd0'],[-15,7,6,'#ff8fd1','#ffffff'],[8,10,9,'#b388ff','#ffd166'],[19,8,12,'#e8414f','#6fdc8c'],[28,11,7,'#3a6fd0','#ffd166'],[40,9,9,'#f2f5ff','#e8414f'],[-31,7,6,'#e8414f','#ffffff'],[0,8,6,'#6fdc8c','#ffd166']];
function pzGiftBox(x,y,w,hh,c,rb){R(x,y-hh,w,hh,c);R(x,y-hh,w,1,'rgba(255,255,255,.35)');R(x+Math.floor(w/2),y-hh,1,hh,rb);R(x,y-hh+Math.floor(hh/3),w,1,rb);R(x+Math.floor(w/2)-2,y-hh-2,2,2,rb);R(x+Math.floor(w/2)+1,y-hh-2,2,2,rb)}
function pzGifts(t){const {x,b}=PT,pulse=PZ.hotGift?.5+.5*Math.sin(t*8):0;for(const [dx,w,hh,c,rb] of PZGIFTS)pzGiftBox(x+dx,b+(dx%3===0?2:0),w,hh,c,rb);
  if(pulse>0){S.globalAlpha=pulse*.6;for(const [sx,sy] of [[-62,-14],[48,-18],[-10,-20]]){R(x+sx,b+sy,1,3,'#fff6c2');R(x+sx-1,b+sy+1,3,1,'#fff6c2')}S.globalAlpha=1}}
function pzSacks(){for(const [sx,c] of [[PT.x+52,'#b8946a'],[PT.x+66,'#a88458']]){const b=PT.b+3;R(sx-6,b-14,13,14,c);R(sx-5,b-15,11,1,c);R(sx-3,b-17,7,2,'#8a6a42');R(sx-3,b-16,7,1,'#6e3224');
    R(sx-6,b-14,2,14,'rgba(0,0,0,.15)');sprite(["#.#.#",".....","#####",".###.","..#.."].map(r=>r),{'#':'#6e3224'},sx-2,b-10)}}
function fireworks(t,dt){if(PZ.round&&T-PZ.lastFw>.45){PZ.lastFw=T;PZ.rockets.push({x:30+rnd()*324,y:150,ty:24+rnd()*60,vy:-130-rnd()*40,c:LIGHTC[Math.floor(rnd()*5)],c2:LIGHTC[Math.floor(rnd()*5)]})}
  PZ.rockets=PZ.rockets.filter(r=>{r.y+=r.vy*dt;R(Math.round(r.x),Math.round(r.y),1,3,'#fff3c8');if(r.y<=r.ty){const n=26+Math.floor(rnd()*14);for(let i=0;i<n;i++){const a=i/n*6.283,v=26+rnd()*22;PZ.fx.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t0:T,c:i%3?r.c:r.c2})}if(SND&&SND.on)tone(180+rnd()*120,.25,'triangle',.05);return false}return true});
  PZ.fx=PZ.fx.filter(p=>{const age=T-p.t0;if(age>1.6)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=28*dt;p.vx*=.985;S.globalAlpha=cl(1.6-age,0,1);R(Math.round(p.x),Math.round(p.y),age<.5?2:1,age<.5?2:1,p.c);S.globalAlpha=1;return true})}
function pzBeds(bd){const s=dsc(bd.y),w0=13*s/2+6;for(let r=0;r<6;r++){const w=Math.round(w0*Math.sqrt(1-((r-2.5)/3.2)**2));R(bd.x-w,bd.y-5+r,w*2,1,r<2?'#c0392b':'#962d22')}for(let r=0;r<3;r++){const w=Math.round((w0-4)*Math.sqrt(1-((r-1)/2)**2));R(bd.x-w,bd.y-4+r,w*2,1,'#f2e3c6')}}
function pzShadow(x,y,s,w=7){S.globalAlpha=.16;for(let r=0;r<2;r++)R(Math.round(x-w*s+r*s),Math.round(y-1+r),Math.round(2*w*s-2*r*s),1,'#1a2350');S.globalAlpha=1}
const DOGBAKE={};
function dogImg(rows,pal,flip){const key=rows.join('|')+pal['#']+(flip?1:0);let c=DOGBAKE[key];if(c)return c;const w=Math.max(...rows.map(r=>r.length)),h=rows.length;
  c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');rows.forEach((row,r)=>{for(let i=0;i<row.length;i++){const ch=row[i];if(ch==='.')continue;g.fillStyle=pal[ch];g.fillRect(flip?w-1-i:i,r,1,1)}});return DOGBAKE[key]=c}
function pzDog(d,t){const s=dsc(d.y),eating=d.eat>0,resting=d.rest>0&&!eating,f=d.dpSquat?DOGPOO:resting?DOGSIT:DOGF[eating?0:Math.floor(t*(d.dpKick?20:12)+d.ph)%2],x=Math.round(d.x+(d.dpSquat&&Math.floor(t*10)%2?.5:0)),y=Math.round(d.y);pzShadow(x,y,s,5);
  const img=dogImg(f,d.pal,d.dir<0),w=img.width*s,h=img.height*s,bob=eating?(Math.floor(t*6)%2)*.5*s:0,lx=Math.round((x-w/2)*2)/2,ty=Math.round((y-h+(resting&&d.bed>=0?1:0)+bob)*2)/2;
  S.drawImage(img,lx,ty,w,h);
  if(eating||d.wag){const back=d.dir<0?lx+w-s:lx,up=Math.floor(t*9)%2;R(back,ty+(up?-1:1)*s,s,s,d.pal['#'])}   // wagging tail
  if(d.petBy&&Math.floor(t*3)%2)sprite(ICO.heart,{'#':'#e8414f'},x-2,Math.round(y-h-9));
  if(resting&&d.bed>=0&&Math.floor(t*1.5)%2){R(x+6,y-14,3,1,'#ffffff');R(x+8,y-13,1,1,'#ffffff');R(x+6,y-12,3,1,'#ffffff')}}
function pzSnowman(sm){if(sm.r<=0)return;const s=dsc(sm.y),x=Math.round(sm.x),y=sm.y,r=Math.max(1,Math.round(sm.r*s));pzShadow(x,y,s,5);disc(x,y-r,r,'#f6f8ff');R(x+1,y-r,r,1,'#dfe6f6');
  if(sm.head){const hr=Math.max(1,Math.round(2.6*s));disc(x,y-2*r-hr+1,hr,'#ffffff');R(x-1,y-2*r-hr,1,1,'#1a1414');R(x+1,y-2*r-hr,1,1,'#1a1414');R(x-hr,y-2*r+1,hr*2+1,1,'#d0301f');R(x-1,y-r-1,1,1,'#1a1414')}
  if(sm.nose){const hr=Math.max(1,Math.round(2.6*s));R(x+1,y-2*r-hr+1,Math.round(2*s)+1,1,'#f08a24');R(x-r-3,y-r-2,3,1,'#5e3a20');R(x+r+1,y-r-2,3,1,'#5e3a20')}}
function pzPerson(p,t){if(p.hidden)return;const s=dsc(p.y),lift=p.lift||0,f=p.fr!=null?p.fr:p.moving?Math.floor(t*(p.aspd||9)+p.ph)%2:0,x=Math.round(p.x+(p.jx||0)+(p.pose==='push'&&p.moving&&f?.5:0)),y=Math.round(p.y-lift);let pose=(p.poseT&&T<p.poseT)?'throw':p.pose;if(pose==='walk'&&!p.moving)pose='idle';
  const gc=p.held||(p.got&&T-p.gotT<4?p.got:null);if(gc&&pose==='idle')pose='give';if(gc&&pose==='walk')pose='carry';
  if(lift<1)pzShadow(x,y,s);const k=FINE;FINE=true;pzDrawPerson(p.a,x,y,f,p.dir<0,s,pose==='carry'?'give':pose,t);
  if(p.snowy>T){S.globalAlpha=cl((p.snowy-T)/2.5,0,1)*.9;R(x-3*s,y-15*s,6*s,2*s,'#ffffff');for(let i=0;i<10;i++)R(x+(((i*37)%9)-4)*s*.8,y-(((i*53)%13)+1)*s,s,s,'#ffffff');S.globalAlpha=1}
  if(gc&&(pose==='carry'||pose==='give')){const gx=x+(p.dir<0?-8*s:4*s),gw=Math.round(4*s),gh=Math.round(3.5*s);pzGiftBox(Math.round(gx),Math.round(y-5*s),gw,gh,gc[0],gc[1])}
  if(p.bowl){const bx=x+(p.dir<0?-7*s:4*s);R(bx,y-6*s,4*s,1.5*s,'#9aa3bb');R(bx,y-6*s,4*s,.5*s,'#d6dcec')}
  if(p.act&&p.act.k==='fw')fwHeld(p,x,y,s);
  FINE=k;if(p.bub&&T<p.bubT)bubble(x+1,Math.round(y-15*s-12),p.bub)}
function hands(t){if(!PZ.roundGo)return;const P=PZ.people.filter(p=>!pzRingOut(p)),n=P.length;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];if(p.dpOn||q.dpOn||Math.hypot(p.x-q.x,p.y-q.y)>50)continue;
  const sp=dsc(p.y),sq=dsc(q.y),ax=p.x+(q.x>p.x?3:-3)*sp,bx=q.x+(q.x>p.x?-3:3)*sq,ay=p.y-7*sp,by=q.y-7*sq;
  // hands behind the tree are hidden by it: only draw pairs that are in front of the trunk line or away from it
  if((p.y<PT.b||q.y<PT.b)&&Math.abs((ax+bx)/2-PT.x)<60)continue;
  for(let k=0;k<=10;k++){const u=k/10;R(Math.round(lerp(ax,bx,u)),Math.round(lerp(ay,by,u)+Math.sin(u*Math.PI)*1.5),1,1,k<5?p.a.coat:q.a.coat)}}}
function drawPlaza(t,dt){pzBack(t);if(typeof ccOn==='function'&&ccOn())ccBack(t,dt);S.drawImage(PTRC,0,0,W,H);dpGround();fireworks(t,dt);
  const items=[{y:PT.b,draw:()=>{pzTree(t);pzGifts(t);pzSacks()}}];for(const bd of BEDS)items.push({y:bd.y-2,draw:()=>pzBeds(bd)});for(const sm of PZ.snowmen)items.push({y:sm.y,draw:()=>pzSnowman(sm)});if(PZ.feed)for(const b of PZ.feed.bowls)items.push({y:b.y-.5,draw:()=>drawBowl(b)});
  for(const p of PZ.people)items.push({y:p.y+.1,draw:()=>pzPerson(p,t)});for(const d of PZ.dogs)items.push({y:d.y+.2,draw:()=>pzDog(d,t)});bsItems(items,t);dpItems(items,t);fwItems(items,t);
  items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();hands(t);drawHearts();bsOverlay(t);if(typeof ccOn==='function'&&ccOn())ccFront(t,dt);fwOverlay();
  for(const b of PZ.balls){const u=(T-b.t0)/b.d,x=lerp(b.x0,b.x1,u),y=lerp(b.y0,b.y1,u)-b.h*Math.sin(u*Math.PI),s=dsc(lerp(b.y0,b.y1,u)+10);R(Math.round(x),Math.round(y),Math.max(1,Math.round(1.5*s)),Math.max(1,Math.round(1.5*s)),'#ffffff')}
  if(PZ.flash&&T-PZ.flash.t0<.5){S.globalAlpha=1-(T-PZ.flash.t0)/.5;disc(Math.round(PZ.flash.x),Math.round(PZ.flash.y),Math.round(5+(T-PZ.flash.t0)*20),'#ffffff');S.globalAlpha=1}
  snow(t);D.clearRect(0,0,DC.width,DC.height);D.drawImage(SC,0,0,DC.width,DC.height)}

/* ---------- input ---------- */
const giftHit=(x,y)=>x>=PT.x-62&&x<=PT.x+52&&y>=PT.b-16&&y<=PT.b+4;
const treeHit=(x,y)=>Math.abs(x-PT.x)<=6+(y-(PT.b-PT.h))*.32&&y>=PT.b-PT.h-8&&y<PT.b-18;
function plazaClick(x,y){if(PZ.mode!=='on')return;
  if(fwHit(x,y)){fwClick();return}   // the box of fireworks (features/plaza-fireworks.js)
  if(sackHit(x,y)){sfxSafe('chime');startFeed();return}
  if(giftHit(x,y)){sfxSafe('chime');startGifts();return}
  if(treeHit(x,y)){sfxSafe('chime');if(!PZ.round&&!BS.done){bsSay(BS.crew[0]||'snow','Спершу доліпимо сніговика! ⛄',2.2);return}PZ.round?stopRound():startRound()}}
function plazaPoint(x,y){const sk=sackHit(x,y);PZ.hotGift=!sk&&giftHit(x,y);FW.hot=fwHit(x,y);DC.style.cursor=FW.hot||sk||PZ.hotGift||treeHit(x,y)?'pointer':'default'}
function sfxSafe(k){try{if(typeof sfx!=='undefined'&&sfx[k])sfx[k]()}catch(e){}}

/* ---------- frame (called from the main loop instead of town/room drawing) ---------- */
function treeCrop(u){const cw=lerp(W,56,u),ch=cw*9/16,cx=lerp(W/2,XT.x,u),cy=lerp(H/2,XT.b-XT.h*.5,u);return[cl(cx-cw/2,0,W-cw),cl(cy-ch/2,0,H-ch),cw,ch]}
function plazaFrame(dt,t){PZ.mt+=dt;const m=PZ.mode,mt=PZ.mt;
  if(m==='on'||(m==='in'&&mt>1.1)||(m==='out'&&mt<.35)){if(m!=='out'){stepPeople(dt);pzKeepOut();if(typeof ccStep==='function')ccStep(dt);bsStep(dt);dpStep(dt);fwStep(dt);stepDogsPZ(dt);pzTrail(dt)}drawPlaza(t,dt);
    const f=m==='in'?1-seg(mt,1.1,1.5):m==='out'?seg(mt,0,.35):0;fade(f);
    if(m==='in'&&mt>=1.5){PZ.mode='on';pzEl.classList.remove('hide');document.getElementById('pzBack').focus({preventScroll:true})}return}
  drawTown(t);let u=m==='in'?ez(seg(mt,.1,1.0)):1-ez(seg(mt,.35,1.2));const [sx,sy,sw,sh]=treeCrop(u);
  D.clearRect(0,0,DC.width,DC.height);D.drawImage(SC,sx*SS,sy*SS,sw*SS,sh*SS,0,0,DC.width,DC.height);
  fade(m==='in'?seg(mt,.8,1.1):1-seg(mt,.35,.65));
  if(m==='out'&&mt>1.25){PZ.mode='off';labelsEl.classList.remove('hide');title.classList.remove('hide');document.getElementById('lbl-xtree').focus({preventScroll:true})}}
