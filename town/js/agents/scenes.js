/* Agents: street scenes (hugs, snowballs, snowman, slips...) and the scheduler that starts them. */
'use strict';
/* ---- scenes ---- */
const SP={drift:[{x:24,y:210},{x:362,y:210},{x:192,y:214}],ice:[{x:112,y:205},{x:280,y:205}],bench:{x:216,y:210},snow:[{x:70,y:212},{x:318,y:212}],
  meet:[{x:120,y:207},{x:262,y:207},{x:176,y:207},{x:312,y:207},{x:60,y:207},{x:212,y:207}],hillTop:{x:8,y:116},hillBot:{x:46,y:139}};
const freeMeet=()=>{const used=SCENES.map(s=>s.m);const o=SP.meet.filter(m=>!used.includes(m));return o.length?o[Math.floor(rnd()*o.length)]:null};
const SCN={
 hug(){const m=freeMeet();if(!m)return;const g=pick(2,null);if(!g)return;const [A,B]=g,s={m,n:0},to=rnd()<.5?A.team:B.team;
   A.q=[{k:'exit'},{k:'walk',to:{x:m.x-4,y:m.y}},{k:'do',fn:()=>s.n++},W8(A,()=>s.n>=2),{k:'pose',pose:'hug',face:1,dur:1.8,bub:'heart'},...home(A,to)];
   B.q=[{k:'exit'},{k:'walk',to:{x:m.x+4,y:m.y}},{k:'do',fn:()=>s.n++},W8(B,()=>s.n>=2),{k:'pose',pose:'hug',face:-1,dur:1.8,bub:'heart'},{k:'pose',pose:'idle',dur:.4},...home(B,to)];return s},
 selfie(){const m=freeMeet();if(!m)return;const g=pick(2);if(!g)return;const [A,B]=g,s={m,n:0};
   A.q=[{k:'exit'},{k:'walk',to:{x:m.x-3,y:m.y}},{k:'do',fn:()=>s.n++},W8(A,()=>s.n>=2),{k:'pose',pose:'phone',face:1,dur:1.1},{k:'do',fn:()=>FX.push({k:'flash',x:m.x,y:m.y-10,t0:T})},{k:'pose',pose:'thumb',face:1,dur:1.4,bub:'thumb'},...home(A)];
   B.q=[{k:'exit'},{k:'walk',to:{x:m.x+3,y:m.y}},{k:'do',fn:()=>s.n++},W8(B,()=>s.n>=2),{k:'pose',pose:'idle',face:-1,dur:1.1},{k:'pose',pose:'thumb',face:-1,dur:1.4,bub:'thumb'},...home(B)];return s},
 coffee(){const m=freeMeet();if(!m)return;const g=pick(2);if(!g)return;const [A,B]=g,s={m,n:0};
   A.q=[{k:'exit'},{k:'walk',to:{x:m.x-5,y:m.y},pose:'cups'},{k:'do',fn:()=>s.n++},{k:'pose',pose:'cups',until:()=>s.n>=2},{k:'pose',pose:'give',face:1,dur:.7},{k:'pose',pose:'cup',face:1,dur:3,bub:'smile'},...home(A)];
   B.q=[{k:'exit'},{k:'walk',to:{x:m.x+5,y:m.y}},{k:'do',fn:()=>s.n++},W8(B,()=>s.n>=2),{k:'pose',pose:'idle',face:-1,dur:.7},{k:'pose',pose:'cup',face:-1,dur:3,bub:'heart'},...home(B)];
   s.steam=()=>s.n>=2?[A,B]:[];return s},
 snowball(){const m=freeMeet();if(!m)return;const g=pick(3);if(!g)return;const [A,B,Cc]=g,s={m,n:0,t:0,go:0},P1={x:m.x-20,y:m.y},P2={x:m.x+8,y:m.y},P3={x:m.x+34,y:m.y};
   const end=()=>s.go&&s.t>5;
   A.q=[{k:'exit'},{k:'walk',to:P1},{k:'do',fn:()=>s.n++},{k:'pose',pose:'idle',face:1,until:end},{k:'pose',pose:'idle',dur:.2,bub:'smile'},...home(A)];
   B.q=[{k:'exit'},{k:'walk',to:P2},{k:'do',fn:()=>s.n++},{k:'pose',pose:'idle',face:-1,until:end},{k:'pose',pose:'idle',dur:.4,bub:'smile'},...home(B)];
   Cc.q=[{k:'pose',pose:'idle',dur:1.2},{k:'exit'},{k:'walk',to:P3},{k:'do',fn:()=>s.n++},{k:'pose',pose:'idle',face:-1,until:end},{k:'pose',pose:'idle',dur:.6,bub:'smile'},...home(Cc)];
   const ev=[[0,()=>{BALLS.push({x0:A.x+2,y0:A.y-12,x1:Cc.x,y1:Cc.y-9,t0:T,d:.75,h:7,hit:Cc});setPo(A,'throw',.35)}],[.15,()=>setPo(B,'duck',.6)],[.8,()=>{Cc.dir=-1;Cc.bubT={type:'ex',until:T+.8}}],
     [1.5,()=>{Cc.dir=-1;BALLS.push({x0:Cc.x-2,y0:Cc.y-12,x1:A.x,y1:A.y-9,t0:T,d:.75,h:9,hit:A});setPo(Cc,'throw',.35)}],[2.3,()=>{A.bubT={type:'ex',until:T+.6};throwBall(A,Cc)}],
     [2.7,()=>throwBall(B,A)],[3.2,()=>throwBall(Cc,B)],[3.6,()=>throwBall(A,B)],[4.1,()=>throwBall(B,Cc)],[4.5,()=>{[A,B,Cc].forEach(x=>x.bubT={type:'smile',until:T+1})}]];
   s.upd=dt=>{if(s.n>=3){s.go=1;const t0=s.t;s.t+=dt;for(const [et,fn] of ev)if(t0<et&&s.t>=et)fn()}};return s},
 snowman(){const spot=SP.snow.find(p=>!SNOWMEN.some(sm=>sm.p===p));if(!spot)return;const g=pick(3);if(!g)return;const [A,B,Cc]=g,sm={p:spot,r:0,head:0,nose:0};SNOWMEN.push(sm);const s={m:spot};
   A.q=[{k:'exit'},{k:'walk',to:{x:spot.x-16,y:spot.y}},{k:'move',to:{x:spot.x-4,y:spot.y},dur:3.2,pose:'push',each:(a,u)=>{sm.r=1+u*4;sm.x=a.x+4+sm.r*.6}},{k:'do',fn:()=>{sm.x=spot.x+1;s.a=1}},
     {k:'pose',pose:'idle',face:1,until:()=>sm.nose},{k:'pose',pose:'thumb',face:1,dur:1.4,bub:'heart'},...home(A)];
   B.q=[{k:'pose',pose:'idle',dur:2.2},{k:'exit'},{k:'walk',to:{x:spot.x+8,y:spot.y},pose:'carry'},{k:'pose',pose:'carry',face:-1,until:()=>s.a},{k:'pose',pose:'give',face:-1,dur:.5},{k:'do',fn:()=>sm.head=1},
     {k:'pose',pose:'idle',face:-1,until:()=>sm.nose},{k:'pose',pose:'thumb',face:-1,dur:1.4,bub:'thumb'},...home(B)];
   Cc.q=[{k:'pose',pose:'idle',dur:4.5},{k:'exit'},{k:'walk',to:{x:spot.x+5,y:spot.y+3},pose:'carrot'},{k:'pose',pose:'carrot',face:-1,until:()=>sm.head},{k:'pose',pose:'give',face:-1,dur:.5},{k:'do',fn:()=>sm.nose=1},{k:'pose',pose:'thumb',face:-1,dur:1.4,bub:'smile'},...home(Cc)];return s},
 pet(){const d=DOGS.find(d=>!d.ctrl&&d.sit<=0);if(!d)return;const m=freeMeet();if(!m)return;const g=pick(1);if(!g)return;const [A]=g,s={m,n:0};
   s.dog=d;const route=pathPts({x:d.x,y:d.y},{x:m.x+5,y:m.y});let ri=0,acc=0;d.ctrl=(dd,dt)=>{if(ri<route.length-1){acc+=dd.spd*dt;while(acc>=1&&ri<route.length-1){ri++;acc--}const p=route[ri];if(Math.abs(p.x-dd.x)>.05)dd.dir=p.x>dd.x?1:-1;dd.x=p.x;dd.y=p.y;if(ri>=route.length-1)s.n++}else{dd.sit=.2;dd.dir=-1}};
   A.q=[{k:'exit'},{k:'walk',to:{x:m.x-3,y:m.y}},{k:'do',fn:()=>s.n++},W8(A,()=>s.n>=2),{k:'pose',pose:'pet',face:1,dur:2.6,bub:'heart'},{k:'do',fn:()=>{d.ctrl=null;d.heart=0;d.sit=1;d.node=nearestNode(d);d.prev=null;pickRoute(d)}},...home(A)];
   s.upd=()=>{d.heart=s.n>=2&&d.ctrl?1:0};return s},
 faceplant(){const dr=SP.drift.filter(p=>!SCENES.some(s=>s.m===p));if(!dr.length)return;const D2=dr[Math.floor(rnd()*dr.length)];const g=pick(1);if(!g)return;const [A]=g,s={m:D2,n:0,res:0};
   const nearH=[...HOUSES].sort((h1,h2)=>Math.hypot(h1.x-D2.x,h1.b-D2.y)-Math.hypot(h2.x-D2.x,h2.b-D2.y));
   A.q=[{k:'exit'},{k:'walk',to:{x:D2.x-(D2.x>192?-9:9),y:D2.y}},{k:'do',fn:a=>{a.dir=D2.x>a.x?1:-1;for(let i=0;i<8;i++)dep(D2.x+(rnd()-.5)*6,D2.y-1+(rnd()-.5)*3,1.5);FX.push({k:'puff',x:D2.x,y:D2.y-3,t0:T});s.n=1;s.t=0}},
     {k:'pose',pose:'lieF',until:()=>s.res,bub:null},{k:'pose',pose:'idle',dur:.5,bub:'ex'},{k:'pose',pose:'idle',until:()=>s.done2,bub:'dots'},{k:'pose',pose:'idle',dur:.3},...home(A,null)];
   s.upd=dt=>{if(s.n===1){s.t+=dt;if(s.t>1.6&&!s.helper){let H=null;for(const h of nearH){const c=pick(1,a=>a.house===h.id);if(c){H=c[0];break}}if(!H){const c=pick(1);if(c)H=c[0]}if(!H)return;s.helper=H;
     const side=A.dir>0?-1:1;H.q=[{k:'exit'},{k:'walk',to:{x:A.x+side*8,y:A.y},spd:42},{k:'pose',pose:'pull',face:-side,dur:1},{k:'do',fn:()=>s.res=1},{k:'pose',pose:'idle',dur:2.2,bub:'dots'},{k:'do',fn:()=>s.done2=1},...home(H,H.house)];
     A.q.splice(A.q.length-2,2,...home(A,H.house))}}};return s},
 slip(){const ice=SP.ice[Math.floor(rnd()*2)];const g=pick(1);if(!g)return;const [A]=g,s={m:ice},to=otherHouse(A.house);const dx=ice.x>192?-1:1;
   A.q=[{k:'exit'},{k:'walk',to:{x:ice.x-dx*10,y:ice.y}},{k:'walk',to:{x:ice.x,y:ice.y},spd:10},{k:'pose',pose:'lieB',dur:1.3,bub:'curse'},{k:'pose',pose:'idle',dur:.5},
     {k:'walk',to:{x:ice.x+dx*4,y:ice.y},spd:7},{k:'pose',pose:'lieB',dur:1.3,bub:'curse'},{k:'pose',pose:'idle',dur:.4,bub:'sad'},{k:'walk',to:{x:ice.x+dx*12,y:ice.y},spd:8},...home(A,to)];return s},
 angel(){const m=freeMeet();if(!m)return;const g=pick(1);if(!g)return;const [A]=g,s={m},p={x:m.x,y:m.y+3};
   A.q=[{k:'exit'},{k:'walk',to:p},{k:'pose',pose:'lieB',face:1,dur:.6},{k:'pose',pose:'angel',face:1,dur:2.8,bub:'smile'},{k:'do',fn:a=>{for(let dx=-7;dx<=6;dx++)for(let dy=-6;dy<=1;dy++){const inBody=Math.abs(dy+1.5)<1.6&&dx>-5&&dx<6,wing=Math.abs(dx)<2&&dy<0,leg=dx<-4&&Math.abs(dy+1.5)<(dx+8)*.6;if(inBody||wing||leg)dep(a.x+dx,a.y+dy,1.4)}}},
     {k:'pose',pose:'idle',dur:.6},{k:'move',to:{x:p.x,y:p.y+6},dur:.5,pose:'walk'},...home(A)];return s},
 bench(){if(SCENES.some(s=>s.m===SP.bench))return;const g=pick(2);if(!g)return;const [A,B]=g,s={m:SP.bench,n:0},b=SP.bench,to=B.team;
   A.q=[{k:'exit'},{k:'walk',to:{x:b.x-3,y:b.y-1}},{k:'do',fn:()=>s.n=1},{k:'pose',pose:'sit',face:1,until:()=>s.n>=2,bub:'sad'},{k:'pose',pose:'sit',face:1,dur:2.4,bub:'heart'},...home(A,to)];
   B.q=[{k:'pose',pose:'idle',until:()=>s.n>=1},{k:'pose',pose:'idle',dur:2.2},{k:'exit'},{k:'walk',to:{x:b.x+4,y:b.y-1}},{k:'do',fn:()=>s.n=2},{k:'pose',pose:'pat',face:-1,dur:2.4,bub:'heart'},{k:'pose',pose:'idle',dur:.3},...home(B,to)];return s},
 sled(){if(SCENES.some(s=>s.m===SP.hillTop))return;const g=pick(1);if(!g)return;const [A]=g,s={m:SP.hillTop},hb=SP.hillBot,ht=SP.hillTop;
   A.q=[{k:'exit'},{k:'do',fn:a=>a.sledCarry=1},{k:'walk',to:{x:hb.x+8,y:hb.y+2}},{k:'move',to:ht,dur:2.6,pose:'walk'},{k:'do',fn:a=>a.sledCarry=0},{k:'pose',pose:'sled',face:1,dur:.6,bub:'smile'},
     {k:'move',to:{x:hb.x,y:hb.y},dur:.9,pose:'sled'},{k:'do',fn:a=>{FX.push({k:'puff',x:a.x+3,y:a.y-3,t0:T});for(let i=0;i<8;i++)dep(a.x+3+(rnd()-.5)*6,a.y+(rnd()-.5)*3,1.5)}},{k:'pose',pose:'lieF',face:1,dur:1.2},{k:'pose',pose:'idle',dur:.5,bub:'smile'},...home(A)];return s},
 hat(){const d=DOGS.find(d=>!d.ctrl);if(!d)return;const g=pick(1,a=>a.hat);if(!g)return;const [A]=g,s={m:{x:144,y:202},n:0,dog:d};
   const loop=['f3','f4','s2','s1','f2','f3'],lp=[];for(let i=0;i<loop.length-1;i++)lp.push(...EDGES[loop[i]+'|'+loop[i+1]].slice(i?1:0));
   const r1=pathPts({x:d.x,y:d.y},NODES.f3);let ph=0,ri=0,acc=0;
   d.ctrl=(dd,dt)=>{const route=ph===0?r1:lp;if(ph===2){dd.sit=.2;return}if(ph===0&&s.n<1)return;acc+=(ph===1?38:dd.spd)*dt;while(acc>=1&&ri<route.length-1){ri++;acc--}const p=route[ri];if(Math.abs(p.x-dd.x)>.05)dd.dir=p.x>dd.x?1:-1;dd.x=p.x;dd.y=p.y;
     if(ri>=route.length-1){if(ph===0){ph=1;ri=0;acc=0;dd.hat=HID[A.team].col;A.hatOff=1;s.grab=1}else{ph=2;s.dogDone=1}}};
   A.q=[{k:'exit'},{k:'walk',to:{x:NODES.f3.x+3,y:NODES.f3.y}},{k:'do',fn:()=>s.n=1},{k:'pose',pose:'idle',until:()=>s.grab},{k:'pose',pose:'idle',dur:.6,bub:'ex'},
     {k:'do',fn:a=>{a.cur=null;a.q.unshift({k:'chase'})}}];
   s.upd=()=>{if(A.cur&&A.cur.k==='chase'){}};
   A.chase={pts:lp};return s}};
/* chase action (used by hat scene) */
function act(a,dt){if(a.cur&&a.cur.k==='chase'||(!a.cur&&a.q[0]&&a.q[0].k==='chase')){if(!a.cur){a.cur=a.q.shift();a.cur.ri=0;a.cur.acc=0}const c=a.cur,pts=a.chase.pts;c.acc+=36*dt;
    while(c.acc>=1&&c.ri<pts.length-1){c.ri++;c.acc--;a.step++;const p=pts[c.ri];if(a.step%4===0)dep(p.x,p.y,1.1)}const p=pts[c.ri];if(Math.abs(p.x-a.x)>.05)a.dir=p.x>a.x?1:-1;a.x=p.x;a.y=p.y;a.pose='walk';
    if(c.ri>=pts.length-1){const d=DOGS.find(d=>d.hat);a.cur=null;a.q=[{k:'pose',pose:'pet',face:d&&d.x>a.x?1:-1,dur:1.8,bub:'heart'},{k:'do',fn:a2=>{a2.hatOff=0;if(d){d.hat=null;d.ctrl=null;d.sit=1.5;d.node=nearestNode(d);d.prev=null;pickRoute(d)}}},{k:'pose',pose:'idle',dur:.5,bub:'smile'},...home(a)]}return}
  actBase(a,dt)}
const WEIGHTS=[['hug',3],['selfie',2],['coffee',2],['snowball',3],['snowman',2],['pet',3],['faceplant',3],['slip',3],['angel',2],['bench',2],['sled',2],['hat',2]];
let dirT=2,spawnT=1.5,lastScene='';
function stepAgents(dt,t){
  let walkers=0;for(const a of AGENTS)if(a.state!=='in'&&!a.inScene)walkers++;
  dirT-=dt;if(dirT<=0){dirT=3+rnd()*4;if(SCENES.length<3){let tot=0;for(const [,w] of WEIGHTS)tot+=w;for(let k=0;k<4;k++){let r=rnd()*tot,name='';for(const [n,w] of WEIGHTS){r-=w;if(r<=0){name=n;break}}if(name===lastScene)continue;const before=new Set(AGENTS.filter(a=>a.busy));const s=SCN[name]();if(s){s.name=name;s.ag=AGENTS.filter(a=>a.busy&&!before.has(a));s.ag.forEach(a=>a.inScene=s);SCENES.push(s);lastScene=name;break}}}}
  spawnT-=dt;if(spawnT<=0&&walkers<4){spawnT=1.5+rnd()*3;const g=pick(1,a=>a.stay<=0);if(g){const a=g[0];let to;if(a.house!==a.team&&rnd()<.6)to=a.team;else to=otherHouse(a.house);
    a.q=[{k:'exit'},{k:'walk',to:door(to),think:rnd()<.35?(rnd()<.45?'env':'q'):null},{k:'enter',h:to}]}}
  for(const s of SCENES)if(s.upd)s.upd(dt);
  for(const h of HOUSES)if(h.doorT>0)h.doorT-=dt;
  for(const a of AGENTS){if(a.state==='in'&&!a.q.length&&!a.cur){a.stay-=dt;if(a.inScene){a.inScene=null}continue}act(a,dt)}
  SCENES=SCENES.filter(s=>s.ag.some(a=>a.inScene===s)||(s.helper&&s.helper.busy));
  BALLS=BALLS.filter(b=>{if(!b.snd){b.snd=1;if(mode==='town'&&PZ.mode==='off')snowSnd.throw(.6)}if(T-b.t0>=b.d){FX.push({k:'splat',x:b.x1,y:b.y1,t0:T});if(mode==='town'&&PZ.mode==='off')snowSnd.hit(b.hit?'body':'ground',.6);return false}return true});
  FX=FX.filter(f=>T-f.t0<.8)}
