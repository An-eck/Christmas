/* Agents: path finding and the basic action runner (walk, enter, exit, pose...). */
'use strict';
function bfs(a,b){const prev={[a]:null},q=[a];while(q.length){const c=q.shift();if(c===b)break;for(const n of NODES[c].n)if(!(n in prev)){prev[n]=c;q.push(n)}}
  const path=[];for(let c=b;c;c=prev[c])path.unshift(c);return path}
function nearestNode(p){let b=null,bd=1e9;for(const k in NODES){if(k[0]==='d')continue;const n=NODES[k],d=Math.hypot(n.x-p.x,n.y-p.y);if(d<bd){bd=d;b=k}}return b}
function pathPts(p,q){if(Math.hypot(p.x-q.x,p.y-q.y)<44&&Math.abs(p.y-q.y)<14)return wiggle(p,q,1.5,rnd()*6.3);
  const a=nearestNode(p),b=nearestNode(q);let pts=wiggle(p,NODES[a],1.5,rnd()*6.3);const ns=bfs(a,b);
  for(let i=0;i<ns.length-1;i++)pts=pts.concat(EDGES[ns[i]+'|'+ns[i+1]].slice(1));return pts.concat(wiggle(NODES[b],q,1.5,rnd()*6.3).slice(1))}
const door=id=>({x:HID[id].x,y:HID[id].b+1});
function pick(n,f){const c=AGENTS.filter(a=>a.state==='in'&&!a.busy&&(!f||f(a)));for(let i=c.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[c[i],c[j]]=[c[j],c[i]]}if(c.length<n)return null;const r=c.slice(0,n);r.forEach(a=>a.busy=true);return r}
const otherHouse=id=>{const o=HOUSES.map(h=>h.id).filter(x=>x!==id);return o[Math.floor(rnd()*o.length)]};
const home=(a,to)=>[{k:'walk',to:door(to||a.team)},{k:'enter',h:to||a.team}];
const W8=(a,cond)=>({k:'pose',pose:'idle',until:cond});
let SCENES=[],BALLS=[],FX=[],SNOWMEN=[];
function setPo(a,pose,dur,bub){a.po={pose,until:T+dur};if(bub)a.bubT={type:bub,until:T+dur}}
function throwBall(a,b,hitDuck){const x0=a.x+(b.x>a.x?2:-2),y0=a.y-12;BALLS.push({x0,y0,x1:b.x,y1:b.y-8,t0:T,d:.45,h:8});a.dir=b.x>a.x?1:-1;setPo(a,'throw',.35)}
function actBase(a,dt){
  if(!a.cur){if(!a.q.length){if(a.state==='in'){a.busy=false;return}a.q.push(...home(a))}a.cur=a.q.shift();a.cur.t=0;a.cur.go=0}
  const c=a.cur;c.t+=dt;const first=!c.go;c.go=1;
  const done=()=>{a.cur=null};
  if(c.k==='exit'){if(first){const h=HID[a.house];h.doorT=1.1;a.state='out';a.x=h.x;a.y=h.b+1;a.dir=1}a.fade=seg(c.t,0,.45);a.pose='idle';if(c.t>=.45){a.fade=1;done()}return}
  // enter: the door swings open, the person steps into the doorway (drawn inside the door frame by cabin()),
  // the door closes behind them - no fading, no teleport
  if(c.k==='enter'){const h=HID[c.h];if(first){h.doorT=.95;c.x0=a.x;c.y0=a.y}a.fade=1;
    if(c.t<.18){a.pose='idle';a.doorway=null}
    else{a.doorway=h;const u=seg(c.t,.18,.7);a.x=lerp(c.x0,h.x,u);a.y=lerp(c.y0,h.b-1,u);a.inStep=u<1}
    if(c.t>=1.35){a.doorway=null;a.state='in';a.house=c.h;a.stay=c.h===a.team?6+rnd()*18:5+rnd()*10;a.busy=false;a.q=[];done()}return}
  if(c.k==='walk'){if(first){c.pts=pathPts({x:a.x,y:a.y},c.to);c.ri=0;c.acc=0;if(c.think&&c.pts.length>40)c.hold=Math.floor(c.pts.length*(.3+rnd()*.4))}
    if(c.hold&&c.ri>=c.hold){if(c.hw==null){c.hw=c.think==='env'?2.8:1+rnd()*1.2}c.hw-=dt;a.pose=c.think==='env'?(c.hw>2.1?'idle':'tap'):'idle';a.bub=c.think==='env'?(c.hw>2.1?'env':c.hw<.6?'check':null):'q';if(c.hw<=0){c.hold=0;a.bub=null}return}
    a.pose=c.pose||'walk';c.acc+=(c.spd||a.spd)*dt;
    while(c.acc>=1&&c.ri<c.pts.length-1){c.ri++;c.acc-=1;a.step++;const p=c.pts[c.ri];if(a.step%4===0)dep(p.x+(a.step%8?1.2:-1.2),p.y,1.15)}
    const p=c.pts[c.ri];if(Math.abs(p.x-a.x)>.05)a.dir=p.x>a.x?1:-1;a.x=p.x;a.y=p.y;if(c.ri>=c.pts.length-1)done();return}
  if(c.k==='move'){if(first){c.fx=a.x;c.fy=a.y}const u=seg(c.t,0,c.dur);a.x=lerp(c.fx,c.to.x,u);a.y=lerp(c.fy,c.to.y,u);a.pose=c.pose;if(c.to.x!==c.fx)a.dir=c.to.x>c.fx?1:-1;if(c.each)c.each(a,u);if(u>=1)done();return}
  if(c.k==='pose'){a.pose=c.pose;if(c.face)a.dir=c.face;a.bub=c.bub||null;if((c.dur!=null&&c.t>=c.dur)||(c.until&&c.until())){a.bub=null;done()}return}
  if(c.k==='do'){c.fn(a);done();return}}
