/* Rooms: when you enter a house its team comes home; seats, stations, depth sorting, front-facing sprite. */
'use strict';
/* ---------- gathering: team members come home when you enter ---------- */
let ROOM=null;
const RDOOR={x:31,y:Math.round(yf(31))+3};
function releaseAgent(a){a.cur=null;a.inScene=null;a.po=null;a.bub=null;a.bubT=null;a.hatOff=0;a.sledCarry=0;a.fade=1;
  if(a.state==='in'){a.q=[];a.busy=false}else{a.q=home(a);a.busy=true}}
function releaseDog(d){d.ctrl=null;d.hat=null;d.heart=0;d.sit=.5;d.node=nearestNode(d);d.prev=null;pickRoute(d)}
function summon(h){
  const members=AGENTS.filter(a=>a.team===h.id),ms=new Set(members);
  const guests=AGENTS.filter(a=>a.state==='in'&&a.house===h.id&&!ms.has(a));
  const aborted=SCENES.filter(s=>s.ag.some(a=>ms.has(a))||(s.helper&&ms.has(s.helper)));
  for(const s of aborted){for(const a of [...s.ag,...(s.helper?[s.helper]:[])])if(!ms.has(a))releaseAgent(a);if(s.dog)releaseDog(s.dog)}
  SCENES=SCENES.filter(s=>!aborted.includes(s));
  for(const a of members){releaseAgent(a);a.q=[];a.state='in';a.house=h.id;a.busy=true}
  const st=Math.min(.75,3/Math.max(1,members.length));
  ROOM={h,members,list:[],lt:T,sched:new Map(members.map((a,i)=>[a,T+.6+i*st]))};
  for(const a of guests)ROOM.list.push(newEntry(a,h,true))}
function endRoom(){if(!ROOM)return;for(const a of AGENTS){if(a.hkCalled){a.hkCalled=false;a.busy=false;a.stay=2+rnd()*6}if(a.cxCalled){a.cxCalled=false;a.busy=false;a.stay=2+rnd()*6}}for(const a of ROOM.members){a.busy=false;a.stay=2+rnd()*10}ROOM=null}
function roomPresent(){return ROOM?ROOM.list.filter(e=>!e.out):[]}
function newEntry(a,h,snap){const st=STATIONS[a.name],e={a,x:RDOOR.x,y:RDOOR.y,born:snap?-9:T,out:false,snap,st:st&&st.house===h.id?st:null};
  if(e.st&&e.st.pet){e.pet={x:RDOOR.x-10,y:RDOOR.y,dir:1,moving:true,born:snap?-9:T+.15};if(e.st.pet.pal)e.pet.pal=e.st.pet.pal;else if(e.st.pet.rand)e.pet.pal=DOGPAL[Math.floor(Math.random()*DOGPAL.length)]}
  if(!e.st){const D=ROOMDEF[h.id]||ROOMDEF.def,used=ROOM.list.filter(q=>!q.out&&q.seat).map(q=>q.seat),guest=a.team!==h.id,order=guest?[...D.seats].sort((p,q)=>(q.side?1:0)-(p.side?1:0)):D.seats.filter(s=>!s.side).concat(D.seats.filter(s=>s.side));e.seat=order.find(s=>!used.includes(s)&&!(h.id==='qc'&&typeof cxSeatBlocked==='function'&&cxSeatBlocked(s)))||null;e.guest=guest}
  if(a.hkCalled&&typeof hkGuest==='function'){e.ovr=hkGuest;e.ovrDraw=hkDraw;e.seat=null;e.st=null}
  if(a.cxCalled&&typeof cxLisaStep==='function'){e.ovr=cxLisaStep;e.ovrDraw=cxLisaDraw;e.seat=null;e.st=null}   // Lisa visiting CX (cx-interactive.js)
  return e}
// one person sitting on a sofa/armchair, facing you (sy = top of the seat)
function personFront(a,x,sy,t,act,raw){if(!raw){const keep=OVR;OVR='#1b1424';FINE=true;for(const [ox,oy] of [[-.5,0],[.5,0],[0,-.5],[0,.5]])personFront(a,x+ox,sy+oy,t,act,1);FINE=false;OVR=keep;personFront(a,x,sy,t,act,1);hdFront(a,x,sy,t,act);return}
  const s=2,P=(dx,dy,w,h,c)=>R(x+dx*s,sy+dy*s,w*s,h*s,c),col=HID[a.team].col;
  if(act==='lotus'){P(-5,-1,10,2,PANTS(a));P(-5,-1,5,1,PANTS2(a));P(-6,0,2,1,SHOE(a));P(4,0,2,1,SHOE(a))}
  else{P(-3,-1,6,2,PANTS(a));P(-3,-1,3,2,PANTS2(a));P(-3,1,2,4,PANTS(a));P(1,1,2,4,PANTS2(a));P(-3,5,2,1,SHOE(a));P(1,5,2,1,SHOE(a))}
  P(-3,-7,6,6,a.coat);P(-3,-7,1,6,'rgba(0,0,0,.18)');if(a.inner)P(-1,-7,2,6,a.inner);
  if(act==='read'){P(-4,-6,1,3,a.coat);P(3,-6,1,3,a.coat)}
  else if(act==='phone'){P(-4,-6,1,5,a.coat);P(-4,-1,1,1,a.skin);P(3,-6,1,3,a.coat);P(2,-4,2,1,a.skin);P(2,-6,1,2,'#1d1d24')}
  else if(act==='pocket'){P(-4,-6,1,5,a.coat);P(-4,-1,1,1,a.skin);P(3,-6,1,4,a.coat);P(3,-2,1,1,a.skin);P(4,-3,1,2,'#1d1d24')}
  else if(act==='drink'){P(-4,-6,1,5,a.coat);P(-4,-1,1,1,a.skin);P(3,-7,1,3,a.coat);P(2,-9,1,2,a.skin);P(1,-11,1,3,'#151515');P(1,-10,1,1,'#1f5fd0')}
  else if(act==='pat'){const k=patBeat(t);P(3,-6,1,5,a.coat);P(3,-1,1,1,a.skin);P(-4,-6,1,2,a.coat);P(-5,-5,1,1,a.coat);P(-6,-5+k,1,1,a.coat);P(-7,-5+k,1,1,a.skin)}
  else if(act==='lotus'){P(-4,-6,1,3,a.coat);P(3,-6,1,3,a.coat);P(-3,-3,2,1,a.skin);P(1,-3,2,1,a.skin);P(-1,-6,2,3,'#f2efe8');P(-1,-5,2,1,'#b07a4a');P(-1,-6,2,1,'#ffffff')}
  else if(act==='wave'){const k=Math.floor(t*8)%2;P(-4,-6,1,5,a.coat);P(3,-9,1,4,a.coat);P(3+k,-10,1,1,a.skin);P(-4,-1,1,1,a.skin)}
  else if(act==='cup'){P(-4,-6,1,5,a.coat);P(3,-6,1,3,a.coat);P(2,-4,2,1,a.skin);P(2,-6,2,2,'#f2efe8');P(-4,-1,1,1,a.skin)}
  else{P(-4,-6,1,5,a.coat);P(3,-6,1,5,a.coat);P(-4,-1,1,1,a.skin);P(3,-1,1,1,a.skin)}
  P(-3,-8,6,1,col);P(1,-7,1,2,col);
  P(-2,-12,5,4,a.skin);P(-1,-10,1,1,'#2a1d14');P(1,-10,1,1,'#2a1d14');S.globalAlpha*=.6;P(-2,-9,1,1,'#e8907f');P(2,-9,1,1,'#e8907f');S.globalAlpha/=.6;
  const hr=a.hair,Hh=(dx,dy,w,h)=>P(dx,dy,w,h,hr);
  if(a.hs)hairFront(a,(dx,dy,w,h,c)=>P(dx,dy,w,h,c||hr));
  else{Hh(-2,-13,5,1);}
  if(a.hs);else if(a.style===0){Hh(-2,-12,5,1)}else if(a.style===1){Hh(-2,-12,2,1);Hh(-3,-12,1,2)}else if(a.style===2){Hh(-2,-12,1,1);Hh(2,-12,1,1)}
  else if(a.style===3){Hh(-3,-12,1,6);Hh(3,-12,1,6);Hh(-2,-12,5,1)}else if(a.style===4){Hh(-3,-12,1,5);Hh(3,-12,1,5);Hh(-1,-14,3,1)}else{Hh(-3,-12,1,5);Hh(3,-12,1,5);Hh(-2,-12,2,1)}
  if(a.hat&&!a.hatOff){P(-2,-15,5,2,col);P(-2,-14,5,1,'rgba(0,0,0,.2)');P(0,-16,1,1,'#ffffff')}}

// a seated person seen from behind (watching TV); the sofa back is drawn over the lower half
function personBack(a,x,sy,t,raw){
  if(!raw){const keep=OVR;OVR='#1b1424';FINE=true;for(const [ox,oy] of [[-.5,0],[.5,0],[0,-.5],[0,.5]])personBack(a,x+ox,sy+oy,t,1);FINE=false;OVR=keep;personBack(a,x,sy,t,1);return}
  const s=2,P=(dx,dy,w,h,c)=>R(x+dx*s,sy+dy*s,w*s,h*s,c),col=HID[a.team].col,laugh=typeof tvScene==='function'&&tvScene()===2,b=laugh&&Math.floor(t*6+x)%2?-1:0;
  P(-3,-7,6,6,a.coat);P(-3,-7,1,6,'rgba(0,0,0,.18)');P(-4,-6,1,4,a.coat);P(3,-6,1,4,a.coat);P(-3,-8,6,1,col);
  const Q=(dx,dy,w,h,c)=>P(dx,dy+b/2,w,h,c);
  Q(-2,-12,5,4,a.skin);Q(-3,-10,1,1,shade(a.skin,-.15));Q(3,-10,1,1,shade(a.skin,-.15));
  if(a.hs)hairBack(a,(dx,dy,w,h,c)=>Q(dx,dy,w,h,c||a.hair));else{Q(-2,-13,5,4,a.hair);}if(a.hs);else if(a.style>=3){const L=a.style===4?5:6;Q(-3,-12,1,L,a.hair);Q(3,-12,1,L,a.hair);Q(-2,-9,5,a.style===4?1:3,a.hair)}
  if(!a.hs&&a.style===4)Q(-1,-14,3,1,a.hair);
  if(a.bow)Q(2,-13,2,1,a.bow);
  if(a.hat&&!a.hatOff){Q(-2,-15,5,2,col);Q(0,-16,1,1,'#ffffff')}
  Rh(x-2,sy-26+b,3,.5,shade(a.hair,.3))}
// 1px details on top of a seated person facing you
function hdFront(a,x,sy,t,act){const Q=(px,py,w,h,c)=>R(x+px,sy+py,w,h,c),sk=shade(a.skin,-.22),hd=shade(a.hair,-.35),cd=shade(a.coat,-.3),cl=shade(a.coat,.18);
  if(a.inner){Q(-3,-13,1,10,cd);Q(2,-13,1,10,cd)}else Q(-1,-13,1,10,cd);Q(-5,-6,3,1,cd);Q(2,-6,3,1,cd);
  if(a.pat===3){Q(-6,-12,12,1,cd);Q(-6,-9,12,1,cd);Q(-4,-13,1,10,cd);Q(4,-13,1,10,cd);Q(-6,-11,12,1,cl)}
  else if(a.pat===1){Q(-6,-12,12,1,cl);Q(-6,-9,12,1,cl)}else if(a.pat===2){for(const [px,py] of [[-4,-12],[3,-11],[-3,-8],[2,-7]])Q(px,py,1,1,cl)}
  const blink=(t*.7+a.ph)%4<.12;
  if(blink){Q(-2,-20,2,2,a.skin);Q(2,-20,2,2,a.skin);Q(-2,-19,2,1,'#1e1418');Q(2,-19,2,1,'#1e1418')}
  else if(act==='read'){Q(-2,-20,2,2,a.skin);Q(2,-20,2,2,a.skin);const L='#3a2830';Q(-2,-19,2,1,L);Q(2,-19,2,1,L);if(!a.m){Q(-3,-20,1,1,L);Q(4,-20,1,1,L)}}
  else{Q(-2,-20,2,2,'#ffffff');Q(2,-20,2,2,'#ffffff');Q(-1,-20,1,2,'#1e1418');Q(3,-20,1,2,'#1e1418');if(!a.m){Q(-3,-21,1,1,'#1e1418');Q(4,-21,1,1,'#1e1418')}}
  Q(0,-18,1,1,sk);
  if(a.m){Q(-3,-22,3,1,hd);Q(2,-22,3,1,hd);Q(-1,-16,3,1,'#9a5a50')}
  else{Q(-2,-22,2,1,hd);Q(2,-22,2,1,hd);Q(-1,-16,3,1,a.lip||'#d0606e');Q(-2,-17,1,1,a.lip||'#d0606e');Q(2,-17,1,1,a.lip||'#d0606e');S.globalAlpha*=.55;Q(-4,-18,2,1,'#f08a8a');Q(3,-18,2,1,'#f08a8a');S.globalAlpha/=.55}
  if(a.freck){Q(-3,-18,1,1,'#b9785a');Q(3,-18,1,1,'#b9785a')}
  if(a.beard==='mous')Q(-2,-17,5,1,a.hair);else if(a.beard){Q(-4,-18,2,2,a.hair);Q(3,-18,2,2,a.hair);Q(-3,-16,7,1,a.hair);Q(-1,-17,3,1,'#a8504a')}
  if(a.ear){Q(-5,-18,1,2,a.earC||'#f0c64a');Q(5,-18,1,2,a.earC||'#f0c64a')}
  if(a.glasses)glassesFront(a,(px,py,w,h,c)=>Rh(x+px,sy+py,w,h,c));
  if(a.neck)Q(0,-13,1,1,a.neck);
  if(a.bow&&!(a.hat&&!a.hatOff)){Q(3,-27,2,3,a.bow);Q(5,-26,1,1,shade(a.bow,-.3));Q(6,-27,2,3,a.bow)}
  if(!(a.hat&&!a.hatOff))Q(-2,-26,3,1,shade(a.hair,.3));else{Q(-4,-28,10,1,shade(HID[a.team].col,.35))}
  Q(-6,9,4,1,'#000000');Q(2,9,4,1,'#000000');
  if(hdOn())hdPersonFront(a,x,sy,act);
  if(act==='read'){const sk2=a.skin;
    Q(-7,-15,14,12,'#1b1424');Q(-6,-14,12,2,'#f6f2ea');Q(-6,-13,12,1,'#d8cfbf');Q(0,-14,1,2,'#c9c1b0');
    Q(-6,-12,12,8,'#e9b949');Q(-6,-12,2,8,'#b8862a');Q(-6,-12,12,1,'#f6d47a');
    Q(-2,-10,6,1,'#7a4a12');Q(-1,-8,4,1,'#7a4a12');Q(0,-6,1,1,'#7a4a12');Q(-1,-7,1,1,'#7a4a12');Q(1,-7,1,1,'#7a4a12');
    Q(-8,-10,2,3,sk2);Q(6,-10,2,3,sk2);Q(-8,-10,2,1,shade(sk2,.15));Q(6,-10,2,1,shade(sk2,.15));
    const fp=(t%5)/.6;if(fp<1){const px=Math.round(lerp(4,-4,fp)),py=Math.round(-16-Math.sin(fp*Math.PI)*4);Q(px-1,py,3,2,'#ffffff');Q(px-1,py+2,3,1,'#d8cfbf')}}}
/* ---------- walking round furniture (all rooms) ----------
   ROOMDEF[id].obst lists the floor footprints of the furniture: [x0,y0,x1,y1,entry] in floor coordinates (y is depth: smaller = further away).
   People walk round them along a grid path (A*), straightened by line of sight, instead of walking through sofas, tables or cabinets.
   A target inside a footprint (a seat on a sofa, a stool at a table) is reached from the footprint's entry side
   ('top' = from behind, 'bottom' = from the front; default: the nearest free spot) and the last step goes straight in.
   Someone standing up from inside a footprint first steps out the same way. */
const NAVC=2;
function navGrid(D){if(D._grid)return D._grid;const gw=Math.ceil(W/NAVC),gh=Math.ceil(H/NAVC),g=new Uint8Array(gw*gh);
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const x=i*NAVC+1,y=j*NAVC+1;let b=0;
    if(y<BY1+2)b=1;else{const u=(y-BY1)/(H-BY1),xl=BX0*(1-u),xr=BX1+(W-BX1)*u;if(x<xl+2||x>xr-2)b=1}
    if(!b)for(const o of D.obst)if(x>o[0]-3&&x<o[2]+3&&y>o[1]-1.5&&y<o[3]+1.5){b=1;break}
    g[j*gw+i]=b}
  return D._grid={g,gw,gh}}
const navFree=(G,x,y)=>{const i=Math.floor(x/NAVC),j=Math.floor(y/NAVC);return i>=0&&j>=0&&i<G.gw&&j<G.gh&&!G.g[j*G.gw+i]};
function navLOS(G,x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let k=1;k<n;k++){const v=k/n;if(!navFree(G,lerp(x0,x1,v),lerp(y0,y1,v)))return false}return true}
const navIn=(D,x,y)=>D.obst.find(o=>x>o[0]&&x<o[2]&&y>o[1]&&y<o[3])||null;
function navSpot(G,x,y){if(navFree(G,x,y))return{x,y};for(let r=1;r<60;r++)for(let a=0;a<16;a++){const px=x+Math.cos(a/16*6.283)*r*1.5,py=y+Math.sin(a/16*6.283)*r;if(navFree(G,px,py))return{x:px,y:py}}return{x,y}}
// the free spot from which an object (its entry side) is entered or left
function navDoor(D,G,x,y){const o=navIn(D,x,y);if(o&&o[4]==='top')return navSpot(G,x,o[1]-3);if(o&&o[4]==='bottom')return navSpot(G,x,o[3]+3);return navSpot(G,x,y)}
function navAStar(G,s,t){const gw=G.gw,si=Math.floor(s.x/NAVC),sj=Math.floor(s.y/NAVC),ti=Math.floor(t.x/NAVC),tj=Math.floor(t.y/NAVC),N=gw*G.gh,
    gS=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),heap=[],h=(i,j)=>Math.hypot(i-ti,j-tj);
  const push=(n,f)=>{heap.push([f,n]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top};
  const s0=sj*gw+si;gS[s0]=0;push(s0,h(si,sj));let found=-1,it=0;
  const done=new Uint8Array(N);
  while(heap.length&&it++<80000){const [,n]=pop();if(done[n])continue;done[n]=1;const i=n%gw,j=(n/gw)|0;if(i===ti&&j===tj){found=n;break}
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=gw||nj>=G.gh)continue;const m=nj*gw+ni;if(G.g[m])continue;
      if(di&&dj&&(G.g[j*gw+ni]||G.g[nj*gw+i]))continue;const c=gS[n]+(di&&dj?1.414:1);if(c<gS[m]){gS[m]=c;from[m]=n;push(m,c+h(ni,nj))}}}
  if(found<0)return null;const pts=[];for(let n=found;n>=0&&n!==s0;n=from[n])pts.push({x:(n%gw)*NAVC+1,y:((n/gw)|0)*NAVC+1});pts.reverse();
  // straighten: keep only the corners needed to see the next point
  const out=[];let cur=s;for(let k=0;k<pts.length;){let far=k;for(let q=pts.length-1;q>k;q--)if(navLOS(G,cur.x,cur.y,pts[q].x,pts[q].y)){far=q;break}out.push(pts[far]);cur=pts[far];k=far+1}
  return out}
// the next point to walk towards on the way to (tx,ty), or null to walk straight there
function navStep(e,tx,ty){const D=ROOM&&ROOMDEF[ROOM.h.id];if(!D||!D.obst)return null;const G=navGrid(D);
  const sFree=navFree(G,e.x,e.y),tIn=!navFree(G,tx,ty);
  if(sFree&&!tIn&&navLOS(G,e.x,e.y,tx,ty)){e.nav=null;return null}
  let n=e.nav;if(!n||n.tx!==tx||n.ty!==ty||T-n.t>1.5){
    const pts=[];let s={x:e.x,y:e.y};if(!sFree){const ex=navDoor(D,G,e.x,e.y);pts.push(ex);s=ex}
    const goal=tIn?navDoor(D,G,tx,ty):{x:tx,y:ty},mid=(Math.hypot(s.x-goal.x,s.y-goal.y)<2||navLOS(G,s.x,s.y,goal.x,goal.y))?[]:(navAStar(G,s,goal)||[]);
    pts.push(...mid);if(tIn||mid.length)pts.push(goal);pts.push({x:tx,y:ty});n=e.nav={tx,ty,pts,i:0,t:T}}
  while(n.i<n.pts.length-1&&Math.hypot(e.x-n.pts[n.i].x,e.y-n.pts[n.i].y)<1.2)n.i++;
  return n.pts[n.i]}
function drawRoom(h,t){
  if(!ROOM||ROOM.h!==h)return;const D=ROOMDEF[h.id]||ROOMDEF.def;
  const dt=Math.min(.05,Math.max(0,T-ROOM.lt));ROOM.lt=T;
  const occ=AGENTS.filter(a=>a.state==='in'&&a.house===h.id&&(!ROOM.sched.has(a)||T>=ROOM.sched.get(a)));
  for(const a of occ)if(!ROOM.list.some(e=>e.a===a&&!e.out))ROOM.list.push(newEntry(a,h,false));
  for(const e of ROOM.list)if(!e.out&&!occ.includes(e.a))e.out=true;
  const stand=roomPresent().filter(e=>!e.st&&!e.seat).sort((p,q)=>q.born-p.born),n=stand.length,[s0,s1,sy]=D.stand;
  stand.forEach((e,i)=>{e.tx=n<2?(s0+s1)/2:lerp(s0,s1,i/(n-1));e.ty=sy});
  for(const e of ROOM.list){if(!e.pil&&(ROOM.party||e.pback)&&partyStep(e,dt))continue;if(e.ovr&&!e.out){e.ovr(e,dt);e.moving=!!e.hmov;e.seated=false;continue}const via=e.st&&!e.out&&e.st.via?e.st.via[e.vi||0]:null;
    if(!e.out){if(e.st){if(e.roaming){e.tx=e.x;e.ty=e.y}else if(via){e.tx=via.x;e.ty=via.y}else{e.tx=e.st.x;e.ty=e.st.y}}else if(e.seat){e.tx=e.seat.x;e.ty=e.seat.key+3}}else{e.tx=RDOOR.x;e.ty=RDOOR.y}
    if(e.snap){if(e.st&&e.st.via)for(const v of e.st.via)if(v.fn)v.fn(e);if(e.st&&e.st.via)e.vi=e.st.via.length;e.x=e.st?e.st.x:e.tx;e.y=e.st?e.st.y:e.ty;e.snap=false;if(e.pet){e.pet.x=e.st.pet.x;e.pet.y=e.st.pet.y}}
    // people walk round furniture (navStep gives the next waypoint, see ROOMDEF.obst); "moving" is measured to the real target
    const w=!e.snap&&Math.hypot(e.tx-e.x,e.ty-e.y)>.6?navStep(e,e.tx,e.ty):null,dx=(w?w.x:e.tx)-e.x,dy=(w?w.y:e.ty)-e.y,d=Math.hypot(dx,dy),sp=95*dt,dT=Math.hypot(e.tx-e.x,e.ty-e.y);
    e.moving=dT>.6;if(e.moving&&d>.01){const k=Math.min(1,sp/d);e.x+=dx*k;e.y+=dy*k;if(Math.abs(dx)>.3)e.dir=dx>0?1:-1}else if(!e.moving&&!via)e.dir=e.x>200?-1:1;
    if(via&&!e.out&&!e.moving){e.vw=(e.vw||0)+dt;e.vpose=via.pose;e.dir=via.face||e.dir;if(e.vw>=via.dur){if(via.fn)via.fn(e);e.vi=(e.vi||0)+1;e.vw=0;e.vpose=null}}else if(e.moving)e.vpose=null;
    e.seated=!e.out&&!e.moving&&((e.st&&!(e.st.via&&(e.vi||0)<e.st.via.length))||!!e.seat);
    if(e.out)e.roaming=false;else if(e.seated&&e.st&&e.st.roam){e.roaming=true;e.st.roam(e,dt,t)}
    if(e.pet&&e.roaming&&e.st.pet.at){const p=e.pet,q=e.st.pet.at(e);if(Math.abs(q.x-p.x)>.05)p.dir=q.x>p.x?1:-1;p.x=q.x;p.y=q.y;p.moving=true}
    else if(e.pet){const p=e.pet,seat=e.seated;let px,py;if(seat){px=e.st.pet.x;py=e.st.pet.y}else{px=e.x-(e.dir||1)*16;py=e.y+1}
      if(e.out&&Math.hypot(e.x-RDOOR.x,e.y-RDOOR.y)<4){px=RDOOR.x;py=RDOOR.y}
      const ddx=px-p.x,ddy=py-p.y,dd=Math.hypot(ddx,ddy),ps=(seat?70:110)*dt;p.moving=dd>.6;
      if(p.moving){const k=Math.min(1,ps/dd);p.x+=ddx*k;p.y+=ddy*k;if(Math.abs(ddx)>.3)p.dir=ddx>0?1:-1}else p.dir=1}}
  ROOM.list=ROOM.list.filter(e=>!(e.out&&!e.moving&&(!e.pet||!e.pet.moving)));
  ROOM.seated=new Set(ROOM.list.filter(e=>e.seated).map(e=>e.a.name));ROOM.props=new Set(ROOM.list.filter(e=>e.book).map(e=>'book:'+e.a.name));
  const pending=[...ROOM.sched.values()].some(v=>v>T&&v-T<.35);
  const busyDoor=pending||(ROOM.doorUntil||0)>T||ROOM.list.some(e=>T-e.born<.9||(e.out&&Math.hypot(e.x-RDOOR.x,e.y-RDOOR.y)<30));
  {const d0=ROOM.door||0;ROOM.door=busyDoor?Math.min(1,d0+dt*5):Math.max(0,d0-dt*3)} // constant-speed swing, ends exactly shut
  // furniture + people + pets, sorted by depth
  const items=D.furn.map(f=>({y:f.y,draw:()=>f.draw(t)}));
  ROOM.list.forEach((e,i)=>{if(e.party&&!e.out){e.box=[e.x-7,e.y-30,e.x+7,e.y];items.push({y:e.y,draw:()=>partyDraw(e,t)});return}if(e.ovr&&!e.out){e.box=[e.x-7,e.y-30,e.x+7,e.y];items.push({y:e.y,draw:()=>(e.ovrDraw||hkScoldDraw)(e,t)});return}let al=cl((T-e.born)/.35,0,1);if(e.out)al=cl(Math.hypot(e.x-RDOOR.x,e.y-RDOOR.y)/12,0,1);
    const key=e.roaming&&e.rkey!=null?e.rkey:e.roaming?e.y:e.seated?(e.st?e.st.key:e.seat.key):e.y;
    e.box=e.roaming&&e.rbox?e.rbox:e.roaming?[e.x-7,e.y-30,e.x+7,e.y]:e.seated&&e.st?e.st.box:e.seated&&e.seat.back?[e.seat.x-7,e.seat.sy-28,e.seat.x+7,e.seat.sy-14]:e.seated&&e.seat.side?[e.seat.x-7,e.seat.sy-26,e.seat.x+7,e.seat.sy+10]:e.seated?[e.seat.x-7,e.seat.sy-30,e.seat.x+7,e.seat.sy+12]:[e.x-7,e.y-30,e.x+7,e.y];
    items.push({y:key,draw:()=>{S.globalAlpha=al;const nd=D.nod&&!e.out?D.nod(e,t):0;if(nd)S.translate(0,nd);   // optional per-room nodding / jumping
      if(e.seated&&e.st)e.st.draw(e,t);
      else if(e.seated&&e.seat.back){if(D.turned&&D.turned(e))personFront(e.a,e.seat.x,e.seat.sy,t,null);else personBack(e.a,e.seat.x,e.seat.sy,t)}
      else if(e.seated&&e.seat.side){const yb=e.seat.sy+4;person(e.a,e.seat.x,yb,0,e.seat.face<0,2,ROOM.talker===e?'pat':'sit',t);R(e.seat.x+(e.seat.face<0?-6:4),yb,2,6,PANTS2(e.a));R(e.seat.x+(e.seat.face<0?-8:4),yb+6,4,2,SHOE(e.a))}
      else if(e.seated)personFront(e.a,e.seat.x,e.seat.sy,t,e.waveT&&T-e.waveT<1.3?'wave':(Math.floor(t/6+i)%3===0&&e.seat.cup)?'cup':null);
      else{const bob=e.moving?0:Math.round(Math.sin(t*2+i)*.6);person(e.a,Math.round(e.x),Math.round(e.y)+bob,e.moving?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.moving?(e.book?'bookw':'walk'):(e.vpose||(e.book?'bookw':'idle')),t)}
      if(nd)S.translate(0,-nd);S.globalAlpha=1}});
    if(e.pet&&T>=e.pet.born){const p=e.pet;p.box=[p.x-14,p.y-28,p.x+14,p.y];let pa=cl((T-p.born)/.35,0,1);if(e.out)pa=Math.min(pa,cl(Math.hypot(p.x-RDOOR.x,p.y-RDOOR.y)/12,0,1));
      items.push({y:p.y,draw:()=>{S.globalAlpha=pa;const jy=p.jumpT&&T-p.jumpT<.45?Math.round(Math.sin((T-p.jumpT)/.45*Math.PI)*6):0;if(jy){const k=p.y;p.y-=jy;e.st.pet.draw(p,e,t);p.y=k}else e.st.pet.draw(p,e,t);if(p.jumpT&&T-p.jumpT<1.4)sprite(ICO.heart,{'#':'#e8414f'},Math.round(p.x)-2,Math.round(p.y)-40);S.globalAlpha=1}})}});
  const G=ROOM.list.filter(e=>e.seated&&e.guest);ROOM.talker=null;
  if(G.length){const k=Math.floor(t/1.8),tk=G.length>1?G[k%G.length]:(k%2?G[0]:null);ROOM.talker=tk;
    if(tk&&(t%1.8)<1.5){const BT=['dots','smile','q','heart','ex','thumb','dots','smile'],side=tk.seat.side,bx=side?tk.seat.x+(tk.seat.face<0?-10:2):tk.seat.x-3,by=side?tk.seat.sy-38:tk.seat.sy-44;
      items.push({y:999,draw:()=>bubble(Math.round(bx),Math.round(by),BT[(k*3+tk.a.name.length)%BT.length])})}}
  items.sort((p,q)=>p.y-q.y);for(const it of items)it.draw();
  partyFX(t);
  const fx=fxOf(h.id);if(fx.dark&&D.lights)darkness(D.lights(t));
  drawConfetti(dt);drawFocus(t);
  if(D.fg)D.fg(h,t)}
