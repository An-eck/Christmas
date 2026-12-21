/* Managers & TL: the kitchen corner on the right wall (19.12).
   A stove with a pot of borscht, a counter and a spice shelf.
   1 click on the stove = the lid rattles and a little phrase.
   2 clicks = Anastasiia goes to the stove and cooks (~2.6 s: flames, steam, sizzling) → «Їсти подано!» →
   everybody who is in the room at that moment runs to the meeting table and sits down (sofa, poufs, two stools at the ends),
   she brings the pot to the table, bowls pop into everyone's hands and they eat (~7 s) → «Дякуємо!» → everyone goes back.
   People are taken over with e.ovr / e.ovrDraw (rooms/gathering.js) and let go at the end, so they walk back on their own.
   Hooks: MGRFURN items, HOUSE_CLICKS.mgr (the stove), OBST.mgr (its footprint), ROOMDEF.mgr.lights. Prefix mk/MK. */
'use strict';
const MKS={x0:346,x1:364,c0:334,v0:.885,D:12};          // stove = wall columns x0..x1, counter = c0..x0-1, top at height v0, sticks out D
const mkOff=(x,f=1)=>sideOff(x,MKS.D*f);
const mkTop=(x,f)=>[x+mkOff(x,f),wy(x,MKS.v0)];          // a point on the worktop: wall column x, f = 0 at the wall … 1 at the front edge
const MKPOT=mkTop(354,.55);                               // where the pot stands on the stove
const MKCOOK={x:329,y:187};                               // where Anastasiia stands to cook (facing the stove)
const MKTABLE={x:196,y:165};                              // the pot on the meeting table
const MK={room:null,sc:null,lt:0,lid:-9,taps:0};
// seats round the meeting table: sofa (facing us), poufs and stools (side view); extra people stand at the ends with a bowl
const MKSEATS=[
  {kind:'sofa',x:122,sy:134,key:148},{kind:'sofa',x:156,sy:134,key:148},{kind:'sofa',x:190,sy:134,key:148},
  {kind:'side',x:166,fy:207,face:1,pouf:1},{kind:'side',x:214,fy:207,face:-1,pouf:1},
  {kind:'side',x:139,fy:186,face:1},{kind:'side',x:253,fy:186,face:-1,host:1},
  {kind:'stand',x:134,fy:200,face:1},{kind:'stand',x:258,fy:200,face:-1},{kind:'stand',x:130,fy:166,face:1},{kind:'stand',x:262,fy:166,face:-1},
  {kind:'stand',x:118,fy:192,face:1},{kind:'stand',x:274,fy:192,face:-1}];
const mkFloor=s=>s.kind==='sofa'?{x:s.x,y:s.key+3}:{x:s.x,y:s.fy};
const mkE=n=>ROOM&&ROOM.list.find(e=>e.a.name===n&&!e.out);
const mkSay=(k,txt,x,y,d=2.2)=>speak('mk-'+k,txt,x,y,d);
const mkBusy=()=>!!MK.sc||!!(ROOM&&ROOM.party);
const mkBack=u=>{const c=1.70158;return 1+(c+1)*(u-1)**3+c*(u-1)**2};   // ease-out with a little overshoot (pops)

/* ---------- sounds (quiet, a little different every time; silent until the sound is on) ---------- */
const mksnd={
  lid(){for(let i=0;i<3;i++)tone(1900+Math.random()*500,.03,'square',.025,i*.07)},
  sizzle(){noise(.25+Math.random()*.2,.035+Math.random()*.02,'highpass',3500+Math.random()*2500,.8)},
  bubble(){tone(220+Math.random()*180,.06,'sine',.05)},
  bell(){[1568,2093].forEach((f,i)=>{tone(f,.5,'triangle',.08,i*.16);tone(f*2,.25,'sine',.025,i*.16)})},
  plop(){tone(180,.09,'triangle',.12);noise(.08,.07,'lowpass',700,1,.01)},
  pop(){tone(700+Math.random()*250,.05,'triangle',.06)},
  clink(){tone(2600+Math.random()*1400,.04,'sine',.025+Math.random()*.015)},
  click(){tone(300,.03,'square',.04);tone(1400,.02,'square',.03,.05)}};

/* ---------- the kitchen: counter, stove, backsplash and spice shelf (drawn with the furniture, behind people near the wall) ---------- */
function mkKitchen(t){const {x0,x1,c0,v0,D}=MKS,sc=MK.sc,cook=mkCooking(),potHome=!sc||sc.ph<3||sc.ph>=7;
  // backsplash tiles on the wall above the worktop + spice shelf
  for(let x=c0;x<=x1;x++){const a=Math.round(wy(x,.72)),b=Math.round(wy(x,v0));R(x,a,1,b-a,(x%4===0)?'#c9c3d8':'#e9e6f2');for(let v=.75;v<v0;v+=.04)R(x,Math.round(wy(x,v)),1,1,'#c9c3d8')}
  wallBox(c0+2,x1-2,.62,.635,5,{front:'#8a6446',end:'#5e3a20',tb:'#b48660'});
  [[c0+4,'#e8414f',4],[c0+8,'#f0c64a',5],[c0+12,'#6fdc8c',4],[c0+17,'#f2efe8',6],[c0+22,'#b07a4a',5],[c0+26,'#e8414f',3]].forEach(([x,c,h])=>{const xs=Math.round(x+sideOff(x,2.5)),y=Math.round(wy(x,.62));R(xs,y-h,3,h,c);R(xs,y-h,3,1,'#2a2440');R(xs+1,y-h+2,1,1,'rgba(255,255,255,.5)')});
  // counter
  wallBox(c0,x0-1,v0,1,D,{front:'#8a6446',end:'#5e3a20',tb:'#c9a27a',shadow:false,paint:(xs,a,b,u)=>{if(u>.1&&u<.9&&Math.abs(u-.5)>.04){R(xs,a+3,1,b-a-6,'#7a563a');if(Math.abs(u-.38)<.04||Math.abs(u-.62)<.04)R(xs,a+6,1,2,'#d8c08a')}R(xs,a,1,1,'#e2c79a')}});
  {const [bx,by]=mkTop(c0+4,.5);R(Math.round(bx)-4,Math.round(by)-1,9,2,'#d6b27a');R(Math.round(bx)-4,Math.round(by)-1,9,1,'#ecd2a2');R(Math.round(bx)-1,Math.round(by)-2,3,1,'#e8414f')}   // board + a beetroot
  {const [fx,fy]=mkTop(c0+8,.45);R(Math.round(fx)-3,Math.round(fy)-2,7,3,'#f2efe8');for(const [dx,dy] of [[-2,-4],[0,-5],[2,-4],[-1,-3],[1,-3]])R(Math.round(fx)+dx,Math.round(fy)+dy,2,2,'#f08a24')}   // mandarins
  // stove: white enamel, oven door with a window, four knobs
  const glow=cook?.5+.3*Math.sin(t*9):0;
  wallBox(x0,x1,v0,1,D,{front:'#eceaf2',end:'#b8b4c8',tb:'#3a3648',shadow:false,paint:(xs,a,b,u)=>{const h=b-a;R(xs,a,1,1,'#ffffff');
    if(u>.12&&u<.88){if(Math.floor(u*5)%2===0&&u>.15&&u<.85)R(xs,a+2,1,1,'#2a2440');
      R(xs,a+Math.round(h*.3),1,Math.round(h*.6),'#cfcbdc');R(xs,a+Math.round(h*.3),1,1,'#8a86a0');
      if(u>.22&&u<.78){R(xs,a+Math.round(h*.42),1,Math.round(h*.36),glow?`rgba(255,${Math.round(150+glow*60)},70,1)`:'#2a2440');if(Math.abs(u-.4)<.03)R(xs,a+Math.round(h*.44),1,2,'rgba(255,255,255,.35)')}
      R(xs,a+Math.round(h*.35),1,1,'#8a86a0')}
    R(xs,b-2,1,2,'#3a3648')}});
  // burners on the worktop (the pot's one is lit while cooking)
  for(const [bx,f] of [[349,.3],[349,.75],[359,.3],[359,.75]]){const [x,y]=mkTop(bx,f);R(Math.round(x)-3,Math.round(y),6,1,'#1a1724');R(Math.round(x)-2,Math.round(y)-1,4,1,'#4a4660')}
  if(cook){const [x,y]=MKPOT;for(let i=0;i<7;i++){const fx=x-4+i*1.3,h=1+((Math.sin(t*22+i*1.9)*.5+.5)*2.5);Rh(fx,y-h+.5,.8,h,i%2?'#ffb347':'#7bdff2')}
    S.globalAlpha=.16+.06*Math.sin(t*11);disc(Math.round(x),Math.round(y)-2,9,'#ff9a3c');S.globalAlpha=1}
  if(potHome)mkPot(MKPOT[0],MKPOT[1],t,cook,1)}
// a pot of borscht standing with its bottom at (x,y); sq = squash (1 = rest)
function mkPot(x,y,t,boil,sq=1,steam=true){x=Math.round(x);y=Math.round(y);const h=Math.round(7*sq),w=Math.round(10/Math.sqrt(sq)),l=x-Math.floor(w/2);
  R(l,y-h,w,h,'#c62a3a');R(l,y-h,w,1,'#e8414f');R(l,y-h,1,h,'#e8414f');R(l+w-2,y-h,2,h,'#9a1c2a');for(let i=1;i<w-1;i+=3)R(l+i,y-h+3,1,1,'#ffffff');   // red enamel with white dots
  R(l-2,y-h+2,2,1,'#3a2440');R(l+w,y-h+2,2,1,'#3a2440');
  const rat=boil?Math.round(Math.sin(t*30)):(T-MK.lid<.5?Math.round(Math.sin((T-MK.lid)*40)):0);
  R(l,y-h-1+Math.min(0,rat),w,1,'#b8bcc6');R(l+1,y-h-2+Math.min(0,rat),w-2,1,'#d8dce4');R(x-1,y-h-3+Math.min(0,rat),2,1,'#3a3648');
  if(steam){const n=boil?6:3;for(let k=0;k<n;k++){const ph=(t*(boil?1.1:.5)+k/n)%1;S.globalAlpha=(boil?.75:.4)*(1-ph);Rh(x-2+k%3*2+Math.sin(ph*6+k)*1.5,y-h-4-ph*(boil?14:9),1,1,'#ffffff')}S.globalAlpha=1}}
const mkCooking=()=>!!(MK.sc&&MK.sc.ph===1);
const mkLaptopsAway=()=>!!(MK.sc&&MK.sc.ph>=2&&MK.sc.ph<7);

/* ---------- clicks: 1 = the lid rattles, 2 = Anastasiia cooks ---------- */
function mkStoveHit(x,y){const xl=MKS.c0+mkOff(MKS.c0)-1,xr=MKS.x1+2;if(x<xl||x>xr)return false;const u=cl((x-(MKS.x0+mkOff(MKS.x0)))/(MKS.x1-MKS.x0+mkOff(MKS.x1)-mkOff(MKS.x0)),0,1);
  const top=lerp(wy(MKS.x0,MKS.v0),wy(MKS.x1,MKS.v0),u)-14,bot=lerp(yf(MKS.x0),yf(MKS.x1),u)+2;return y>=top&&y<=bot}
function mkStoveClick(){const one=()=>{MK.lid=T;mksnd.lid();mkSay('stove',['Борщик на плиті 🍲','Пахне смачненько… 😋','Хто голодний? 🥄'][Math.floor(Math.random()*3)],MKPOT[0],MKPOT[1]-22,1.8)};
  if(MK.taps){clearTimeout(MK.taps);MK.taps=0;mkStart();return}
  MK.taps=setTimeout(()=>{MK.taps=0;if(ROOM&&ROOM.h.id==='mgr'&&mode==='inside')one()},280)}

/* ---------- taking people over ---------- */
function mkWalk(e,tx,ty,dt,sp){const d=Math.hypot(tx-e.x,ty-e.y);if(d<1.2){e.x=tx;e.y=ty;e.hmov=false;return true}
  const w=navStep(e,tx,ty)||{x:tx,y:ty},dx=w.x-e.x,dy=w.y-e.y,dd=Math.hypot(dx,dy)||1,s=Math.min(sp*dt,dd);e.x+=dx/dd*s;e.y+=dy/dd*s;if(Math.abs(dx)>.2)e.dir=dx>0?1:-1;e.hmov=true;return false}
function mkTake(e){e.mk={tx:null,ty:null,sp:62,arr:true,pose:'idle',face:null,seat:null,sat:false,bowl:-9,fill:false,q:null,ph:Math.random()};e.hmov=false;
  e.ovr=(e,dt)=>{const m=e.mk;if(!m)return;if(m.tx!=null&&!m.sat){m.arr=mkWalk(e,m.tx,m.ty,dt,m.sp);if(m.arr&&m.seat&&MK.sc&&MK.sc.ph>=2&&m.q!=='go'&&m.q!=='ladle'){m.sat=true;e.x=m.tx;e.y=m.ty;if(m.q==='back')m.q='eat'}}};
  e.ovrDraw=mkDraw}
// freed inside the draw pass (mkTick is a furniture item): this frame's draw still reads e.ovrDraw, so leave a plain standing pose there (null would fall back to hkScoldDraw)
const mkIdleDraw=(e,t)=>person(e.a,Math.round(e.x),Math.round(e.y),0,(e.dir||1)<0,2,'idle',t);
function mkFree(e){if(!e)return;e.ovr=null;e.ovrDraw=mkIdleDraw;e.mk=null;e.hmov=false;e.nav=null}
function mkReset(){if(MK.sc)for(const e of MK.sc.ents)mkFree(e);MK.sc=null}
function mkStart(){if(!ROOM||ROOM.h.id!=='mgr')return;const an=mkE('Anastasiia'),[px,py]=MKPOT;
  if(!an){mkSay('stove','Анастасії зараз немає вдома 🙃',px,py-22,2);return}
  if(mkBusy()){mkSay('stove',MK.sc?'Уже готуємо! 😉':'Зачекай хвилинку 😉',px,py-22,1.8);return}
  if(an.ovr||an.party){mkSay('an','Секунду, я зайнята 😉',an.x,an.y-36,1.8);return}
  MK.sc={t0:T,ph:0,pt:T,an,ents:[an],said:-1,nextSay:0,cl:0};mkTake(an);an.mk.tx=MKCOOK.x;an.mk.ty=MKCOOK.y;an.mk.sp=70;
  mkSay('an','Зараз щось приготую! 👩‍🍳',an.x,an.y-36,2)}
const mkPh=(s,ph)=>{s.ph=ph;s.pt=T};
// everyone present sits down round the table: the nearest free seat for each (Anastasiia gets the host stool next to the kitchen)
function mkSeatAll(s){const free=MKSEATS.filter(q=>!q.host),host=MKSEATS.find(q=>q.host),an=s.an;
  const people=ROOM.list.filter(e=>!e.out&&e!==an&&!e.party&&(!e.ovr||e.mk));
  for(const e of people)if(!e.mk){mkTake(e);s.ents.push(e)}
  const pairs=[];for(const e of people)for(const q of free){const f=mkFloor(q);pairs.push([Math.hypot(e.x-f.x,e.y-f.y)+(q.kind==='stand'?400:0),e,q])}
  pairs.sort((a,b)=>a[0]-b[0]);const used=new Set(),done=new Set();
  for(const [,e,q] of pairs){if(used.has(q)||done.has(e))continue;used.add(q);done.add(e);const f=mkFloor(q);Object.assign(e.mk,{seat:q,tx:f.x,ty:f.y,sp:80+Math.random()*20,sat:false})}
  people.forEach((e,i)=>{if(!e.mk.seat){const q={kind:'stand',x:cl(150+i*8,130,262),fy:200,face:1};Object.assign(e.mk,{seat:q,tx:q.x,ty:q.fy,sp:80})}if(i<3)setTimeout(()=>{if(MK.sc===s&&!e.out)mkSay('p'+i,['Іду-іду! 🏃','Борщик?! 😍','Я перша! 🥄'][i],e.x,e.y-36,1.4)},250+i*350)});
  an.mk.host=host}

/* ---------- the scene, stepped once per frame from the furniture list ---------- */
function mkTick(t){if(MK.room!==ROOM){MK.room=ROOM;mkReset()}const s=MK.sc;if(!s||!ROOM)return;const an=s.an,u=T-s.pt;
  if(an.out||!ROOM.list.includes(an)){mkReset();return}
  if(s.ph===0&&(an.mk.arr||u>8)){an.x=MKCOOK.x;an.y=MKCOOK.y;an.mk.tx=null;an.mk.face=1;an.mk.pose='stir';mksnd.click();mkPh(s,1)}
  else if(s.ph===1){if(Math.random()<.12)mksnd.sizzle();if(Math.random()<.08)mksnd.bubble();if(s.said!==1&&u>1.3){s.said=1;mkSay('an','Майже готово… 🔥',an.x,an.y-36,1.3)}
    if(u>2.6){mksnd.bell();mkSay('an','Їсти подано! 🍲',an.x,an.y-36,2.2);mkSeatAll(s);const h=an.mk.host,f=mkFloor(h);Object.assign(an.mk,{pose:'carry',face:null,tx:f.x,ty:f.y,sp:55});mkPh(s,2)}}
  else if(s.ph===2&&(an.mk.arr||u>8)){an.mk.tx=null;an.mk.face=-1;an.mk.pose='give';mkPh(s,3)}                  // at the table: the pot goes on it
  else if(s.ph===3&&u>.5){mksnd.plop();burst(MKTABLE.x,MKTABLE.y-8);mkSay('an','Накладайте, не соромтеся! 🥄',an.x,an.y-36,2.4);an.mk.seat=an.mk.host;an.mk.sat=true;
    // the serving queue: guests first (nearest to the pot first), Anastasiia last; a new person gets up every ~1.2 s, two places at the pot
    s.order=s.ents.filter(e=>e!==an&&e.mk).sort((p,q)=>Math.hypot(p.x-MKTABLE.x,p.y-MKTABLE.y)-Math.hypot(q.x-MKTABLE.x,q.y-MKTABLE.y)).concat([an]);
    s.order.forEach((e,i)=>{e.mk.serveAt=T+.9+i*1.2;e.mk.slot=i%2});mkPh(s,4)}
  else if(s.ph===4||s.ph===5){mkServe(s);if(s.ph===4){if(s.order.every(e=>e.out||!e.mk||e.mk.q==='eat'))mkPh(s,5);else if(u>40){s.order.forEach(e=>{if(e.mk){e.mk.q='eat';e.mk.fill=true;if(e.mk.bowl<0)e.mk.bowl=T;const f=mkFloor(e.mk.seat);e.x=f.x;e.y=f.y;e.mk.tx=f.x;e.mk.ty=f.y;e.mk.sat=true}});mkPh(s,5)}}
    if(s.order.some(e=>e.mk&&e.mk.q==='eat')&&Math.random()<.05)mksnd.clink();
    if(T>s.nextSay&&s.ph===4){const pool=s.order.filter(e=>!e.out&&e.mk&&e.mk.q==='eat'&&e!==an),e=pool[Math.floor(Math.random()*pool.length)];s.nextSay=T+1.6+Math.random()*.6;
      if(e)mkSay('e'+(s.cl++%3),['Ммм… 🤤','Смакота! 😋','Як у бабусі! 🥰'][Math.floor(Math.random()*3)],e.x,mkHead(e)-8,1.5)}}
  if(s.ph===5){
    if(T>s.nextSay){const pool=s.ents.filter(e=>!e.out&&e.mk&&e!==an),e=pool[Math.floor(Math.random()*pool.length)];s.nextSay=T+1.1+Math.random()*.5;
      if(e){const L=['Смакота! 😋','Ммм… 🤤','Можна добавки? 🙏','Як у бабусі! 🥰','Анастасіє, ти чарівниця! 💛','Найкращий борщ! 🍲'];mkSay('e'+(s.cl++%3),L[Math.floor(Math.random()*L.length)],e.x,mkHead(e)-8,1.6)}}
    if(T-s.pt>6.5){const pool=s.ents.filter(e=>!e.out&&e!==an),e=pool[0];if(e)mkSay('e0','Дякуємо, Анастасіє! 💛',e.x,mkHead(e)-8,2);setTimeout(()=>{if(MK.sc===s&&!an.out)mkSay('an',"На здоров'я! 😊",an.x,mkHead(an)-8,1.8)},700);mkPh(s,6)}}
  else if(s.ph===6&&u>2.2){mkPh(s,7);mkReset()}}
// where a person stands to fill their bowl: behind the table for the sofa, in front of it for everybody else; two places either side of the pot
const mkSpot=e=>({x:MKTABLE.x+(e.mk.slot?11:-11),y:mkFloor(e.mk.seat).y<175?160:191});
function mkServe(s){for(const e of s.order){const m=e.mk;if(!m||e.out)continue;
  if(!m.q&&T>=m.serveAt&&(m.sat||!m.seat)){const sp=mkSpot(e);Object.assign(m,{q:'go',sat:false,tx:sp.x,ty:sp.y,sp:60,goT:T,face:null})}
  else if(m.q==='go'&&(m.arr||T-m.goT>6)){if(!m.arr){const sp=mkSpot(e);e.x=sp.x;e.y=sp.y}m.q='ladle';m.lt=T;m.bowl=T;m.fill=false;m.face=MKTABLE.x>e.x?1:-1;mksnd.pop()}
  else if(m.q==='ladle'){const v=T-m.lt;if(!m.fill&&v>.55){m.fill=true;mksnd.plop()}if(v>1.05){const f=mkFloor(m.seat);Object.assign(m,{q:'back',tx:f.x,ty:f.y,goT:T,face:null,arr:false})}}
  else if(m.q==='back'&&!m.sat&&T-m.goT>7){const f=mkFloor(m.seat);e.x=f.x;e.y=f.y;m.sat=true;m.q='eat'}}}
const mkHead=e=>{const q=e.mk&&e.mk.sat&&e.mk.seat;return q?(q.kind==='sofa'?q.sy-30:q.kind==='side'?q.fy-36:q.fy-34):e.y-34};

/* ---------- drawing a taken-over person ---------- */
function mkDraw(e,t){const m=e.mk;if(!m)return;const s=MK.sc,eat=!!s&&m.bowl>0,q=m.sat?m.seat:null,x=Math.round(e.x),F=m.fill;
  const bk=eat?mkBack(cl((T-m.bowl)/.3,0,1)):0,spoon=m.q==='eat'?Math.max(0,Math.sin((t+m.ph*3)*5.2)):0;
  if(q&&q.kind==='sofa'){e.box=[q.x-7,q.sy-30,q.x+7,q.sy+12];personFront(e.a,q.x,q.sy,t,null);
    if(eat){const bx=q.x-4,by=q.sy-6;mkBowl(bx,by,bk,F);if(bk>.9){R(bx-1,by,1,2,e.a.skin);R(bx+8,by,1,2,e.a.skin);const sy=Math.round(lerp(by-1,q.sy-17,spoon));R(q.x+3,sy,1,4,'#d8dce4');R(q.x+3,sy,1,1,'#c0283a')}}
    return}
  if(q&&q.kind==='side'){const yb=q.fy-8,fl=q.face<0;e.box=[x-7,yb-28,x+7,q.fy];
    if(!q.pouf){R(x-6,yb+1,12,2,'#8a6446');R(x-6,yb+1,12,1,'#b48660');R(x-5,yb+3,1,q.fy-yb-3,'#5e3a20');R(x+4,yb+3,1,q.fy-yb-3,'#5e3a20')}   // a little stool
    person(e.a,x,yb,0,fl,2,'sit',t);R(x+(fl?-6:4),yb,2,6,PANTS2(e.a));R(x+(fl?-8:4),yb+6,4,2,SHOE(e.a));
    if(eat){const bx=x+(fl?-12:5),by=yb-11;mkBowl(bx,by,bk,F);if(bk>.9){const sy=Math.round(lerp(by-1,yb-21,spoon)),sx=x+(fl?-5:3);R(sx,sy,1,4,'#d8dce4');R(sx,sy,1,1,'#c0283a')}}
    return}
  // standing / walking
  const walk=e.hmov,flip=walk?(e.dir||1)<0:(q?q.face<0:m.face!=null?m.face<0:(e.dir||1)<0),y=Math.round(e.y);e.box=[x-7,y-30,x+7,y];
  const pose=walk?(m.pose==='carry'?'give':'walk'):m.q==='ladle'?'give':(eat?'cup':m.pose==='carry'?'give':m.pose==='stir'?(Math.floor(t*5)%2?'give':'pat'):m.pose);
  person(e.a,x,y,walk?Math.floor(t*(m.sp>70?14:10)+e.a.ph)%2:0,flip,2,pose,t);
  if(m.pose==='carry'||(s&&s.ph===3&&e===s.an)){const hx=x+(flip?-15:7),hy=y-14;   // carrying the pot, then it flies onto the table with a little squash
    if(s.ph===3){const v=cl((T-s.pt)/.45,0,1),ax=lerp(hx+5,MKTABLE.x,ez(v)),ay=lerp(hy,MKTABLE.y,ez(v))-Math.sin(v*Math.PI)*10;mkPot(ax,ay,t,false,1,false)}
    else mkPot(hx+5,hy,t,false,1)}
  if(eat){const bx=x+(flip?-13:5),by=y-(m.q==='ladle'?15:17);mkBowl(bx,by,bk,F);if(m.q==='eat'&&bk>.9){const sy=Math.round(lerp(by-1,y-26,spoon)),sx=x+(flip?-4:3);R(sx,sy,1,4,'#d8dce4');R(sx,sy,1,1,'#c0283a')}}
  if(m.q==='ladle'){const v=cl((T-m.lt)/.55,0,1),w=v<1?v:cl(1-(T-m.lt-.55)/.4,0,1),px=MKTABLE.x,py=MKTABLE.y-8,hx=x+(flip?-9:9),hy=y-17;   // the ladle: dips into the pot, pours into the bowl, goes back
    const lx=Math.round(lerp(px,hx,ez(w))),ly=Math.round(lerp(py,hy-3,ez(w))-Math.sin(w*Math.PI)*6);R(lx-1,ly,3,2,'#b8bcc6');R(lx,ly,1,1,v>.1?'#c0283a':'#8a8e96');R(lx+(hx>px?-1:1)*2,ly-3,1,3,'#8a8e96');R(lx+(hx>px?-1:1)*2,ly-4,1,1,'#5a5e66');
    if(v>.85&&v<1){S.globalAlpha=.8;R(Math.round(hx)-1,Math.round(hy)-1,1,2,'#c0283a');S.globalAlpha=1}}}
function mkBowl(x,y,k,full=true){if(k<=0)return;const w=Math.max(2,Math.round(8*k)),l=Math.round(x+4-w/2);R(l,y,w,1,full?'#c0283a':'#d8d2c4');R(l,y+1,w,2,'#f2efe8');R(l+1,y+3,Math.max(1,w-2),1,'#c9c1b0');if(k>.9&&full){R(l+2,y,2,1,'#ffffff');for(let i=0;i<2;i++){const ph=(T*.8+i/2+x*.1)%1;S.globalAlpha=.6*(1-ph);Rh(l+2+i*3+Math.sin(ph*6),y-1-ph*6,.5,1,'#ffffff')}S.globalAlpha=1}}
// the pot and the bread on the meeting table while everyone eats
function mkTableFood(t){const s=MK.sc;if(!s||s.ph<4||s.ph>=7)return;const v=cl((T-(s.ph===4?s.pt:s.t0))/.3,0,1),sq=s.ph===4?lerp(.7,1,mkBack(v)):1;
  mkPot(MKTABLE.x,MKTABLE.y+2,t,false,sq);
  R(168,165,12,2,'#f2efe8');R(169,163,4,2,'#c88a4a');R(174,163,4,2,'#d89a5a');R(171,162,4,2,'#b87a3a');   // pampushky on a plate
  R(214,164,5,3,'#f2efe8');R(214,164,5,1,'#ffffff')}                                               // a jar of sour cream

/* ---------- wiring ---------- */
MGRFURN.push({y:-6,draw:mkTick},{y:148,draw:mkKitchen},{y:178.5,draw:mkTableFood});
HOUSE_CLICKS.mgr.push({hit:mkStoveHit,on:mkStoveClick});
OBST.mgr.push([318,153,384,166],[326,166,384,178],[334,178,384,186],[342,186,384,194]);
// no tree party in the middle of dinner (it would pull everyone away from the table)
ROOMDEF.mgr.treeClick=()=>{if(MK.sc&&ROOM&&ROOM.treePos){const p=ROOM.treePos;mkSay('tree','Спершу поїмо! 🍲',p.x,p.y-p.h-6,1.6);return}treeParty()};
{const base=ROOMDEF.mgr.lights;ROOMDEF.mgr.lights=t=>{const L=base(t);if(mkCooking())L.push([MKPOT[0],MKPOT[1]-2,14,'#ff9a3c',.55]);return L}}
