/* Head of Support: the HR scenes. 1 tap on Nastya / Daryna = her phrase (as before), 2 taps = a scene; each one's scenes go in turn.
   Nastya: 1:1 over cocoa on the sofa → eNPS sent out of the window as paper planes → "holiday approved" stamp with a beach umbrella.
   Daryna: a job interview (a candidate comes in, two chairs, handshake, "Welcome to PawChamp!") → the PDP ladder (camera close-up of her flip chart).
   Together: 2 taps on the empty frame above the sofa → team photo in front of the tree; the photo then hangs in the frame (until reload).
   One scene at a time. People are taken over with e.ovr / e.ovrDraw (rooms/gathering.js) and let go afterwards, so they walk back on their own.
   Hooks: ROOMDEF.head.personClick / cam / closeup, HOUSE_CLICKS.head (the frame), HEADFURN items. Prefix hs/HS (one global scope). */
'use strict';
const hsBack=t=>{const c=1.70158;return 1+(c+1)*(t-1)**3+c*(t-1)**2};   // ease-out with a little overshoot
const HS={room:null,sc:null,next:{Nastya:0,Daryna:0},taps:{},check11:false,photo:null,flash:-9,lt:0};
const HSFRAME={x:100,y:93,w:28,h:18};
const hsE=n=>ROOM&&ROOM.list.find(e=>e.a.name===n&&!e.out);
const hsBusy=()=>!!HS.sc||!!(ROOM&&ROOM.party);
const hsSay=(k,txt,x,y,d=2.4)=>speak('hs-'+k,txt,x,y,d);
// walk a taken-over person towards a point (round the furniture), true when there
function hsWalk(e,tx,ty,dt,sp=62){const d=Math.hypot(tx-e.x,ty-e.y);if(d<1.2){e.x=tx;e.y=ty;e.hmov=false;return true}
  const w=navStep(e,tx,ty)||{x:tx,y:ty},dx=w.x-e.x,dy=w.y-e.y,dd=Math.hypot(dx,dy)||1,s=Math.min(sp*dt,dd);e.x+=dx/dd*s;e.y+=dy/dd*s;if(Math.abs(dx)>.2)e.dir=dx>0?1:-1;e.hmov=true;return false}
// take a person over: their step/draw now come from the scene (e.hs holds target, pose, facing and extras)
function hsTake(e){e.hs={tx:null,ty:null,pose:'idle',face:null,arr:true};e.hmov=false;
  e.ovr=(e,dt)=>{const h=e.hs;if(!h)return;if(h.tx!=null){h.arr=hsWalk(e,h.tx,h.ty,dt,h.sp||62);if(h.arr&&h.snap){e.x=h.snap.x;e.y=h.snap.y}}};
  e.ovrDraw=(e,t)=>{const h=e.hs;if(!h)return;const walk=e.hmov,flip=walk?(e.dir||1)<0:h.face!=null?h.face<0:(e.dir||1)<0;
    if(!walk&&h.pose==='sofa')personFront(e.a,Math.round(e.x),h.sy,t,h.act||null);
    else if(!walk&&h.pose==='chair')hsOnChair(e.a,Math.round(e.x),Math.round(e.y),h.face||1,t);
    else person(e.a,Math.round(e.x),Math.round(e.y),walk?Math.floor(t*10+e.a.ph)%2:0,flip,2,walk?'walk':h.pose,t);if(h.extra)h.extra(e,t)}}
// sitting on a chair, drawn the way people sit on the poufs (rooms/gathering.js): hips on the seat, lower legs hanging down to the floor
function hsOnChair(a,x,y,face,t){const yb=y-6;person(a,x,yb,0,face<0,2,'sit',t);R(x+(face<0?-6:4),yb,2,6,'#2e2b45');R(x+(face<0?-8:4),yb+6,4,2,'#141018')}
function hsFree(e){if(!e)return;e.ovr=null;e.ovrDraw=null;e.hs=null;e.hmov=false}
function hsEnd(){const s=HS.sc;if(!s)return;for(const e of s.ents||[])hsFree(e);if(s.cleanup)s.cleanup();HS.sc=null}
function hsStart(kind,ents,extra){HS.sc=Object.assign({kind,t0:T,ph:0,pt:T,ents},extra||{});ents.forEach(hsTake);return HS.sc}
const hsPh=(s,ph)=>{s.ph=ph;s.pt=T};

/* ---------- clicks: one tap = phrase, two taps = the next scene ---------- */
function hsTap(key,one,two){if(HS.taps[key]){clearTimeout(HS.taps[key]);HS.taps[key]=0;two();return}HS.taps[key]=setTimeout(()=>{HS.taps[key]=0;if(ROOM&&ROOM.h.id==='head'&&mode==='inside')one()},280)}
function hsPersonClick(en){const n=en.a.name;if(n!=='Nastya'&&n!=='Daryna')return false;
  hsTap(n,()=>{en.waveT=T;sfx.hello();const b=en.box;say(phraseFor(en.a),(b[0]+b[2])/2,b[1]-3)},()=>{
    if(hsBusy()){const b=en.box;hsSay(n,HS.sc&&HS.sc.ents.includes(en)?'Я ще тут не закінчила 😉':'Зачекай хвилинку 😉',(b[0]+b[2])/2,b[1]-6,1.8);return}
    const k=HS.next[n]++;if(n==='Nastya')[hsCocoa,hsEnps,hsHoliday][k%3]();else[hsInterview,hsPdp][k%2]()});return true}
function hsFrameClick(){hsTap('frame',()=>{sfx.click();hsSay('frame',HS.photo?'Наше фото 💛':'Тут буде наше фото 📸',HSFRAME.x+14,HSFRAME.y-10,1.8)},()=>{if(hsBusy()){hsSay('frame','Зачекай хвилинку 😉',HSFRAME.x+14,HSFRAME.y-10,1.6);return}hsPhoto()})}

/* ---------- small sounds ---------- */
function hsThud(){if(!SND.on)return;noise(.1,.12,'lowpass',500,1);tone(110,.12,'sine',.12)}
function hsShutter(){if(!SND.on)return;noise(.03,.12,'highpass',3000,1);noise(.04,.1,'highpass',2000,1,.07)}

/* ---------- Nastya #1: 1:1 over cocoa on the sofa ---------- */
function hsCocoa(){const n=hsE('Nastya');if(!n)return;const pool=['Alina','Vitaliia','Daryna'].map(hsE).filter(Boolean),others=ROOM.list.filter(e=>!e.out&&e!==n);
  const p=pool.length?pool[Math.floor(rnd()*pool.length)]:others[Math.floor(rnd()*others.length)];
  if(!p){hsSay('n','Нема з ким 1:1 😅',n.x,n.y-48,1.8);return}
  const s=hsStart('cocoa',[n,p]);s.n=n;s.p=p;n.hs.tx=cl(p.x+(p.x>200?-14:14),60,330);n.hs.ty=cl(p.y+2,150,206)}
function hsCocoaStep(s){const {n,p}=s,u=T-s.pt;
  if(s.ph===0&&(n.hs.arr||u>6)){n.hs.face=p.x>n.x?1:-1;p.hs.face=-n.hs.face;hsSay('n','Давай 1:1? ☕',n.x,n.y-48,1.8);hsPh(s,1)}
  else if(s.ph===1&&u>1.6){hsSay('p','Залюбки! 💛',p.x,p.y-48,1.4);const occ=ROOM.list.filter(e=>!e.out&&e!==n&&e!==p&&e.seated&&e.seat&&e.seat.sy===134).map(e=>e.seat.x),fr=[122,156,190].filter(x=>!occ.includes(x)),xs=fr.length>=2?fr.slice(-2):[156,190];
    s.seats=xs.map(x=>({x,sy:134,key:148}));const L=s.seats[0],Rr=s.seats[1];n.hs.tx=L.x;n.hs.ty=L.key+3;p.hs.tx=Rr.x;p.hs.ty=Rr.key+3;hsPh(s,2)}
  else if(s.ph===2&&((n.hs.arr&&p.hs.arr)||u>7)){[[n,s.seats[0]],[p,s.seats[1]]].forEach(([e,st])=>{e.x=st.x;e.y=st.key;e.hs.tx=null;e.hs.pose='sofa';e.hs.sy=st.sy;e.hs.act='cup'});HS.check11=true;hsPh(s,3)}
  else if(s.ph===3){const L=[['n','Як ти? 💛'],['p','Все супер, дякую!'],['n','Чим тобі допомогти?'],['p','Просто дякую, що питаєш ☕']],i=Math.floor(u/2);
    if(i<4&&s.said!==i){s.said=i;const e=L[i][0]==='n'?n:p;hsSay(L[i][0],L[i][1],e.x,100,1.9)}
    if(u>8.4)hsEnd()}}
// the sofa seats are those of stdSeats (rooms/houses.js): x 122/156/190, drawn at sy 134, sorted at key 148
function hsCup(e,t){const x=e.x+(e.hs.face>0?4:-6),y=e.y-15;R(x,y,3,3,'#ffffff');R(x,y,3,1,'#8a5a34');for(let k=0;k<3;k++){const ph=(t*.7+k/3)%1;S.globalAlpha=.7*(1-ph);Rh(x+1+Math.sin(ph*6+k),y-2-ph*7,.5,.5,'#ffffff')}S.globalAlpha=1}
function hsHearts(s,t){if(s.kind!=='cocoa'||s.ph!==3)return;const u=T-s.pt;for(let i=0;i<5;i++){const ph=((u*.35+i/5)%1),x=(s.seats[0].x+s.seats[1].x)/2+Math.sin(ph*5+i)*7,y=112-ph*30;S.globalAlpha=Math.min(1,(1-ph)*1.4);hsHeart(x,y,['#ff5a7a','#ff8fab','#ffc2d1'][i%3])}S.globalAlpha=1}
function hsHeart(x,y,c){const m=['0110110','1111111','1111111','0111110','0011100','0001000'];m.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='1')Rh(x+i*.5,y+j*.5,.5,.5,c)})}

/* ---------- Nastya #2: eNPS goes out as paper planes ---------- */
function hsEnps(){const n=hsE('Nastya');if(!n)return;const s=hsStart('enps',[n],{planes:[]});n.hs.tx=HR.x;n.hs.ty=HR.y;n.hs.face=1;n.hs.pose='type'}
function hsEnpsStep(s){const n=s.n||(s.n=s.ents[0]),u=T-s.t0;
  if(u>.9&&!s.a){s.a=1;n.hs.pose='give';hsSay('n','Надіслати! 📨',n.x,n.y-48,1.6)}
  if(u>1.2&&u<2.9&&s.planes.length<7&&u>1.2+s.planes.length*.24){s.planes.push({t:T,k:s.planes.length});if(SND.on)noise(.25,.04,'bandpass',1400,1)}
  if(u>4.2&&!s.b){s.b=1;burst(312,168);hsSay('n','eNPS 100 🎉',n.x+8,n.y-50,2.2);n.hs.pose='thumb'}
  if(u>6)hsEnd()}
const hsWinOpen=s=>!s||s.kind!=='enps'?0:(()=>{const u=T-s.t0;return u<1?0:u<1.5?ez((u-1)/.5):u<4.6?1:u<5.1?1-ez((u-4.6)/.5):0})();
// the window: view without the cross bars, sashes swung into the room
function hsWindow(t,k){if(k<=0)return;const x=86,y=40,w=58,h=48;windowView(x,y,w,h,t,{trees:1});const sw=Math.round(w/2*(1-k*.78)),fr='#2e1a0c',gl='rgba(190,226,255,.55)';
  for(const side of [-1,1]){const hx=side<0?x:x+w,ex=hx-side*sw,yo=Math.round(k*3);S.fillStyle=fr;S.beginPath();S.moveTo(hx,y);S.lineTo(ex,y-yo);S.lineTo(ex,y+h+yo);S.lineTo(hx,y+h);S.fill();
    S.fillStyle=gl;S.beginPath();S.moveTo(hx-side*1.5,y+2);S.lineTo(ex+side*1.5,y-yo+2);S.lineTo(ex+side*1.5,y+h+yo-2);S.lineTo(hx-side*1.5,y+h-2);S.fill()}}
function hsPlanes(s,t){if(!s||s.kind!=='enps')return;for(const p of s.planes){const k=(T-p.t)/1.5;if(k>1)continue;const x0=302,y0=176,cx=226+p.k*4,cy=70+p.k*3,x1=112+p.k*2,y1=60+(p.k%3)*4,
    x=(1-k)*(1-k)*x0+2*(1-k)*k*cx+k*k*x1,y=(1-k)*(1-k)*y0+2*(1-k)*k*cy+k*k*y1,sc=lerp(1.5,.7,k);S.globalAlpha=k>.85?(1-k)/.15:1;
    R(x,y,4*sc,sc,'#ffffff');R(x+sc,y+sc,3*sc,sc,'#dfe6f2');R(x-sc,y-sc,sc,sc,'#ffffff')}S.globalAlpha=1}
const HSDIG={0:['111','101','101','101','111'],1:['010','110','010','010','111']};
function hsLaptop(s){if(!s||s.kind!=='enps')return;const u=T-s.t0;if(u<1)return;const lx=296,ly=178,g=cl((u-1)/3,0,1);R(lx+1,ly+1,16,10,'#0f2a1a');
  for(let i=0;i<5;i++){const hh=Math.max(1,Math.round((2+i*1.6)*ez(g)));R(lx+2+i*3,ly+10-hh,2,hh,i===4?'#6fdc8c':'#7bdff2')}
  if(g>=1){R(lx+1,ly+1,16,10,'#0f2a1a');[1,0,0].forEach((d,i)=>HSDIG[d].forEach((r,yy)=>[...r].forEach((b,xx)=>{if(b==='1')R(lx+3+i*4+xx,ly+3+yy,1,1,'#ffd166')})))}}

/* ---------- Nastya #3: holiday approved ---------- */
function hsHoliday(){const n=hsE('Nastya');if(!n)return;const s=hsStart('holiday',[n]);n.hs.tx=HR.x;n.hs.ty=HR.y;n.hs.face=1;n.hs.pose='thumb'}
function hsHolidayStep(s){const n=s.ents[0],u=T-s.t0;
  if(u>.55&&!s.a){s.a=1;hsThud();n.hs.pose='give'}
  if(u>1.1&&!s.b){s.b=1;sfx.pop();hsSay('n','Відпочивайте, ви заслужили 🏖️',n.x+6,n.y-56,3.4)}
  if(u>7.2)hsEnd()}
function hsHolidayDraw(s,t){const st=HS.sc&&HS.sc.kind==='holiday'?HS.sc:null;if(!st)return;const u=T-st.t0;
  // the stamp coming down, then its red mark on the 1:1 calendar
  if(u<.55){const y=150+ez(u/.55)*18;R(332,y,6,4,'#8a5a34');R(333,y-5,4,5,'#5e3a20');R(331,y+4,8,2,'#c0303a')}
  const mk=u<.55?0:u<6?1:cl(1-(u-6)/1,0,1);if(mk>0){const p=u<.8?hsBack(cl((u-.55)/.25,0,1)):1;S.save();S.globalAlpha=mk;S.translate(335,174);S.rotate(-.22);S.scale(p,p);R(-9,-3.5,18,7,'#e8414f');R(-8,-2.5,16,5,'#fff4f4');for(let i=0;i<6;i++)R(-7+i*2.5,-.5,1.5,1,'#e8414f');S.restore()}
  // umbrella, palm and sun (pop open with a little overshoot, fold away at the end)
  const op=u<.7?0:u<1.1?hsBack((u-.7)/.4):u<6?1:u<6.5?1-ez((u-6)/.5):0;if(op<=0)return;
  R(318,150,1,36,'#6a6a72');for(let i=-16;i<=16;i++){const ii=i*op,hh=Math.round(Math.sqrt(Math.max(0,256-i*i))*.45*op);R(318+ii,148-hh,Math.max(1,op),hh+2,(i+16)%8<4?'#ff5a6a':'#ffffff')}
  const pp=cl(op,0,1);R(262,204-6*pp,8,6*pp,'#b8642e');R(265,204-6*pp-14*pp,2,14*pp,'#8a5a34');for(const [dx,dy] of [[-6,-1],[6,-1],[-4,-4],[5,-4],[0,-5]])R(266+dx*pp*.6,204-20*pp+dy*pp*.6,Math.abs(dx)*pp+1,1.5,'#2fa84f');
  S.globalAlpha=pp;disc(300,138,4,'#ffd166');for(let k=0;k<8;k++){const a=k/8*6.283+T;R(300+Math.cos(a)*6.5,138+Math.sin(a)*6.5,1,1,'#ffd166')}S.globalAlpha=1}

/* ---------- Daryna #1: a job interview ---------- */
const HSCH=[{x:178,y:186,face:1},{x:212,y:186,face:-1}];
function hsInterview(){const d=hsE('Daryna');if(!d)return;
  const src=AGENTS.filter(a=>a.team!=='head'),look=src[Math.floor(rnd()*src.length)]||AGENTS[0],cand={a:Object.assign({},look,{name:''}),x:RDOOR.x,y:RDOOR.y,dir:1,hmov:false,al:0};
  const s=hsStart('interview',[d],{c:cand,chairs:0,ob:[[170,178,186,190],[204,178,220,190]]});s.ph=-2;
  s.cleanup=()=>hsChairObst(s);hsKnock();hsSay('door','Тук-тук-тук 🚪',RDOOR.x+14,RDOOR.y-62,1.8)}
// knock-knock-knock on the room door
function hsKnock(){if(!SND.on)return;for(let i=0;i<3;i++){noise(.07,.16,'lowpass',420,1,i*.2);tone(150,.08,'sine',.12,i*.2)}}
const HSDOORSPOT={x:RDOOR.x+22,y:RDOOR.y+3};   // where Daryna stands to open the door
function hsChairObst(s){for(const o of s.ob){const i=OBST.head.indexOf(o);if(i>=0)OBST.head.splice(i,1)}ROOMDEF.head._grid=null}
function hsCandWalk(c,tx,ty,dt){const d=Math.hypot(tx-c.x,ty-c.y);if(d<1.2){c.x=tx;c.y=ty;c.hmov=false;return true}const w=navStep(c,tx,ty)||{x:tx,y:ty},dx=w.x-c.x,dy=w.y-c.y,dd=Math.hypot(dx,dy)||1,s=Math.min(58*dt,dd);c.x+=dx/dd*s;c.y+=dy/dd*s;if(Math.abs(dx)>.2)c.dir=dx>0?1:-1;c.hmov=true;return false}
function hsInterviewStep(s,dt){const d=s.ents[0],c=s.c,u=T-s.pt;if(s.ph>=-1)c.al=Math.min(1,c.al+dt*2.5);
  // -2: the knock — Daryna gets up and goes to open the door
  if(s.ph===-2){if(u>.7&&!s.k1){s.k1=1;hsSay('d','Іду-іду! 🚶‍♀️',d.x,d.y-48,1.6)}
    if(u>1.1&&d.hs.tx==null&&!s.went){s.went=1;d.hs.tx=HSDOORSPOT.x;d.hs.ty=HSDOORSPOT.y;d.hs.arr=false}
    if(s.went&&(d.hs.arr||u>9)){d.hs.tx=null;d.hs.face=-1;ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+3.2);c.x=RDOOR.x;c.y=RDOOR.y;c.dir=1;c.face=1;hsPh(s,-1)}}
  // -1: the door opens, hellos, "come in"; the chairs pop up in the middle of the room
  else if(s.ph===-1){if(u<.6){c.hmov=true;c.x=lerp(RDOOR.x,RDOOR.x+8,u/.6);c.y=RDOOR.y+u*3}else c.hmov=false;
    if(u>.6&&!s.g1){s.g1=1;hsSay('c','Добрий день! Я на співбесіду 🙂',c.x+6,c.y-46,2)}
    if(u>2.2&&!s.g2){s.g2=1;d.hs.pose='give';hsSay('d','Вітаю! Заходьте, сідайте 😊',d.x,d.y-48,2)}
    if(u>3.6){OBST.head.push(...s.ob);ROOMDEF.head._grid=null;s.chT=T;sfx.pop();d.hs.pose='idle';d.hs.face=null;d.hs.tx=HSCH[0].x;d.hs.ty=HSCH[0].y+2;d.hs.arr=false;d.hs.snap={x:HSCH[0].x,y:HSCH[0].y};hsPh(s,0)}}
  else if(s.ph===0){const ok=hsCandWalk(c,HSCH[1].x,HSCH[1].y+2,dt);if(ok){c.x=HSCH[1].x;c.y=HSCH[1].y}
    if((ok&&d.hs.arr)||u>8){c.x=HSCH[1].x;c.y=HSCH[1].y;c.sit=1;c.hmov=false;d.x=HSCH[0].x;d.y=HSCH[0].y;d.hs.tx=null;d.hs.pose='chair';d.hs.face=1;hsPh(s,1)}}
  else if(s.ph===1){const L=[[0,'Розкажіть про себе 🙂'],[1,'Люблю собак і клієнтів! 🐶'],[0,'Ви нам підходите! 🎉']],i=Math.floor(u/2.2);
    if(i<3&&s.said!==i){s.said=i;const [w,txt]=L[i];if(w)hsSay('c',txt,c.x,c.y-46,2);else hsSay('d',txt,d.x,d.y-46,2)}
    if(u>6.8){c.sit=0;d.hs.pose='idle';d.hs.tx=null;hsChairObst(s);s.d0={x:d.x,y:d.y};s.c0={x:c.x,y:c.y};hsPh(s,2)}}
  else if(s.ph===2){const k=ez(cl(u/.7,0,1));d.x=lerp(s.d0.x,188,k);d.y=lerp(s.d0.y,192,k);c.x=lerp(s.c0.x,203,k);c.y=lerp(s.c0.y,192,k);d.hmov=c.hmov=k<1;d.dir=1;c.dir=-1;d.hs.face=1;c.face=-1;
    if(k>=1){d.hmov=c.hmov=false;d.hs.pose='shake';c.shake=1;hsSay('d','Welcome to PawChamp! 🐾',196,148,2.4);burst(196,160);sfx.chime();hsPh(s,3)}}
  else if(s.ph===3&&u>2){c.shake=0;hsFree(d);s.ents=[];hsSay('c','Ура! До зустрічі! 👋',c.x,c.y-44,1.6);hsPh(s,4)}
  else if(s.ph===4){   // the new hire first steps down and round Daryna (who heads back to her flip chart), then out of the door
    if(Math.hypot(c.x-RDOOR.x,c.y-RDOOR.y)<34)ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+.8);const ok=s.wp?hsCandWalk(c,RDOOR.x,RDOOR.y,dt):(hsCandWalk(c,194,202,dt)&&(s.wp=1,false));c.al=cl(Math.hypot(c.x-RDOOR.x,c.y-RDOOR.y)/12,0,1);
    if(s.chairs<1&&u>.4){s.chairs=1;s.ch0=T;sfx.pop()}if(ok||u>7)hsEnd()}}
function hsChairs(s){if(!s||s.kind!=='interview'||!s.chT)return null;const pin=cl((T-s.chT)/.35,0,1),pout=s.chairs?1-cl((T-s.ch0)/.3,0,1):1;return Math.min(hsBack(pin),pout)}
function hsChair(x,y,face,k){if(k<=0)return;S.save();S.translate(x,y);S.scale(k,k);const f=face;R(-4,-7,8,2,'#8a5a34');R(-4,-7,8,1,'#a8744a');R(-3,-5,1,5,'#5e3a20');R(2,-5,1,5,'#5e3a20');R(f>0?-5:3,-17,2,12,'#7a4a28');R(f>0?-5:3,-17,2,1,'#a8744a');S.restore()}
function hsCandDraw(s,t){const c=s.c;if(s.ph<-1)return;S.globalAlpha=c.al;const flip=c.hmov?c.dir<0:(c.face||-1)<0;
  if(c.sit&&!c.hmov)hsOnChair(c.a,Math.round(c.x),Math.round(c.y),-1,t);else person(c.a,Math.round(c.x),Math.round(c.y),c.hmov?Math.floor(t*10)%2:0,flip,2,c.hmov?'walk':c.shake?'shake':'idle',t);
  if(!c.shake&&s.ph<3){const fx=Math.round(c.x)+(c.hmov?(c.dir>0?3:-7):-8),fy=Math.round(c.y)-(c.sit?21:17);R(fx,fy,5,7,'#3a6fd0');R(fx,fy,5,1,'#6a9ae0');R(fx+1,fy+2,3,1,'#dfe6f2')}S.globalAlpha=1}

/* ---------- Daryna #2: the PDP ladder (camera close-up on the flip chart) ---------- */
const HSCAM={rect:[256,50,128,72],in:.5,hold:4.4,out:.5};
function hsPdp(){const d=hsE('Daryna');if(!d)return;const s=hsStart('pdp',[d]);d.hs.tx=DAR.x;d.hs.ty=DAR.y;d.hs.face=1;d.hs.pose='give';hsInk(true)}
function hsPdpStep(s){const d=s.ents[0],u=T-s.t0,cam=HSCAM.in+HSCAM.hold+HSCAM.out;
  if(u>.9&&!s.a){s.a=1;sfx.click()}
  if(u>cam&&!s.b){s.b=1;hsSay('d','PDP виконано! 👏👏',d.x-4,d.y-50,2.2);sfx.chime()}
  if(u>cam&&u<cam+1.6)d.hs.pose=Math.floor(u*7)%2?'give':'idle';
  if(u>cam+2){hsInk(false);hsEnd()}}
function hsCam(){const s=HS.sc;if(!s||s.kind!=='pdp')return null;const u=T-s.t0,C=HSCAM,end=C.in+C.hold,k=u<end?ez(cl(u/C.in,0,1)):1-ez(cl((u-end)/C.out,0,1));if(k<=.001)return null;
  const [x,y,w,h]=C.rect,o=u<end?cl((u-.3)/.3,0,1):1-cl((u-end)/.25,0,1);return[lerp(0,x,k),lerp(0,y,k),lerp(W,w,k),lerp(H,h,k),o]}
// the close-up: the flip chart seen straight on, steps appearing one by one, a little figure hopping up to the cup
function hsCloseup(Dc,w,h,t){const s=HS.sc;if(!s)return;const u=T-s.t0-.5,q=Math.floor(h/144),ox=Math.round((w-256*q)/2),oy=Math.round((h-144*q)/2),
    P=(x,y,ww,hh,c)=>{Dc.fillStyle=c;Dc.fillRect(ox+Math.round(x*q),oy+Math.round(y*q),Math.max(1,Math.round(ww*q)),Math.max(1,Math.round(hh*q)))},
    T2=(txt,x,y,sz,c,al='center')=>{Dc.fillStyle=c;Dc.font=`700 ${Math.round(sz*q)}px 'Pixelify Sans',system-ui,sans-serif`;Dc.textAlign=al;Dc.fillText(txt,ox+x*q,oy+y*q)};
  P(0,0,256,144,'#3a2416');for(let x=0;x<256;x+=16)P(x,0,1,144,'#2e1a10');
  P(34,6,188,6,'#4a4a58');P(36,12,184,128,'#f7f4ec');P(36,12,184,2,'#ffffff');P(36,138,184,2,'#d8d1c2');
  T2('Мій PDP',128,30,11,'#1a1430');
  const C=['#7bdff2','#4ea3f2','#b388ff','#6fdc8c'],L=['Навчання','Проєкт','Фідбек','Ціль'],stepT=.55;
  for(let i=0;i<4;i++){const k=cl((u-i*stepT)/.25,0,1);if(k<=0)continue;const x=50+i*38,top=112-i*16,hh=(128-top)*hsBack(k);
    P(x,128-hh,36,hh,C[i]);P(x,128-hh,36,2,'rgba(255,255,255,.5)');if(k>=1)T2(L[i],x+18,136,6.5,'#3a3450')}
  // the cup at the top
  const cupK=cl((u-4*stepT)/.3,0,1);if(cupK>0){const cx=206,cy=46,b2=hsBack(cupK);P(cx-8*b2,cy,16*b2,10*b2,'#ffd166');P(cx-3,cy+10,6,4,'#e0a830');P(cx-6,cy+14,12,3,'#c9a24e');P(cx-11*b2,cy+1,3,5,'#ffd166');P(cx+8*b2,cy+1,3,5,'#ffd166');
    for(let k=0;k<6;k++){const a=k/6*6.283+T*2;if(Math.sin(T*8+k)>0)P(cx+Math.cos(a)*16,cy+6+Math.sin(a)*10,2,2,'#fff6b0')}}
  // the little figure hopping from step to step
  const hop=cl(u/stepT,0,4),i=Math.min(3,Math.floor(hop)),f=hop-i,x0=68+i*38,x1=68+Math.min(3,i+1)*38,top0=112-i*16,top1=112-Math.min(3,i+1)*16;
  const fx=i<3&&u<4*stepT?lerp(x0,x1,ez(f)):68+3*38,fy=i<3&&u<4*stepT?lerp(top0,top1,f)-Math.sin(f*Math.PI)*12:top1;
  P(fx-3,fy-14,6,8,'#e8414f');P(fx-2,fy-19,5,5,'#f2c9a0');P(fx-2,fy-20,5,2,'#4a2a1c');P(fx-3,fy-6,2,6,'#26233a');P(fx+1,fy-6,2,6,'#26233a');
  if(u>4*stepT+.3)T2('PDP виконано ✨',128,62,12,'#e8414f')}
// the flip chart on the wall shows the ladder too while the scene runs
let hsInkOrig=null;
function hsInk(on){if(on&&!hsInkOrig){hsInkOrig=darInk;window.darInk=(pg,u,w)=>{for(let k=0;k<4;k++){const u0=.06+k*.2,top=.8-k*.16;if(u>=u0&&u<u0+.2&&w>=top&&w<.92)return w<top+.05?'#1a1430':['#7bdff2','#4ea3f2','#b388ff','#6fdc8c'][k]}
    if(u>.7&&u<.9&&w>.1&&w<.22)return '#ffd166';return null}}else if(!on&&hsInkOrig){window.darInk=hsInkOrig;hsInkOrig=null}}

/* ---------- together: the team photo ---------- */
function hsPhoto(){const ents=ROOM.list.filter(e=>!e.out).slice(0,8);if(!ents.length)return;const s=hsStart('photo',ents);const n=ents.length,row1=Math.min(n,6);
  ents.forEach((e,i)=>{const r=i<row1?0:1,j=r?i-row1:i,cnt=r?n-row1:row1,x=Math.round(278-(cnt-1)*9+j*18)+(r?4:0),y=r?183:169+(j%2);e.hs.tx=x;e.hs.ty=y;e.hs.sp=70});
  const lead=hsE('Nastya')||hsE('Daryna')||ents[0];s.lead=lead;hsSay('lead','Командне фото! 📸',lead.x,lead.y-48,1.8)}
function hsPhotoStep(s){const u=T-s.pt,E=s.ents;
  if(s.ph===0&&(E.every(e=>e.hs.arr)||u>8)){for(const e of E){e.hs.tx=null;e.hs.face=e.x<278?1:-1;e.hs.pose='idle'}hsPh(s,1)}
  else if(s.ph===1){const c=['3…','2…','1…','Сиииир! 📸'],i=Math.floor(u/.7),L=s.lead;if(i<4&&s.said!==i){s.said=i;hsSay('lead',c[i],278,140,.8);if(SND.on)tone(i<3?880:1320,.08,'square',.05)}
    if(i===3&&!s.shot){s.shot=1;for(const e of E){e.hs.face=null;e.dir=1;e.hs.pose=Math.random()<.5?'thumb':'idle'}}
    if(u>2.5&&!s.fl){s.fl=1;HS.flash=T;hsShutter();HS.photo=E.map(e=>({coat:e.a.coat,hair:e.a.hair,skin:e.a.skin}))}
    if(u>3.6)hsEnd()}}
function hsTripod(s){if(!s||s.kind!=='photo')return;const k=cl((T-s.t0)/.3,0,1);if(k<=0)return;const x=240,y=205;S.save();S.translate(x,y);S.scale(1,hsBack(k));
  R(-3,-14,1,14,'#2a2a30');R(3,-14,1,14,'#2a2a30');R(0,-14,1,13,'#3a3a42');R(-5,-21,11,7,'#1a1a1e');R(-4,-20,9,1,'#3a3a42');disc(0,-17.5,2,'#4ea3f2');R(2,-23,2,2,'#c9c9d2');S.restore()}
// the frame above the sofa: empty until the photo is taken, then a tiny pixel polaroid of whoever was in it
function hsFrame(){const {x,y,w,h}=HSFRAME;S.globalAlpha=.3;R(x+1,y+1,w,h,'#000');S.globalAlpha=1;R(x,y,w,h,'#6a4428');R(x+1,y+1,w-2,h-2,'#8a5a34');R(x+3,y+3,w-6,h-6,'#ffffff');
  if(!HS.photo){R(x+5,y+5,w-10,h-11,'#e9e4da');R(x+11,y+7,6,4,'#c9c1b2');disc(x+14,y+9,1,'#e9e4da');R(x+15,y+6,2,1,'#c9c1b2')}
  else{R(x+5,y+5,w-10,h-11,'#1c2a4a');for(let i=0;i<6;i++)R(x+6+((i*7)%16),y+6+((i*3)%3),.5,.5,'#ffffff');S.fillStyle='#2f7a3a';S.beginPath();S.moveTo(x+20,y+5);S.lineTo(x+23.5,y+12);S.lineTo(x+16.5,y+12);S.fill();R(x+20,y+4.5,.5,.5,'#ffd166');
    const n=Math.min(HS.photo.length,7),sp=Math.min(2.4,15/n);HS.photo.slice(0,7).forEach((p,i)=>{const px=x+6+i*sp;R(px,y+9.5,1.5,2.5,p.coat);R(px,y+8.5,1.5,1,p.skin);R(px,y+8,1.5,.5,p.hair)})}
  R(x+5,y+h-5,w-10,1,'#c9c1b2')}

/* ---------- per-frame: runs the scene and draws its props (HEADFURN items, sorted with people) ---------- */
// leaving the room (or coming back to a new visit) ends any scene and puts everything back: chairs, the flip chart, hidden bubbles
function hsReset(){if(HS.sc){const s=HS.sc;HS.sc=null;for(const e of s.ents||[])hsFree(e);if(s.cleanup)s.cleanup()}hsInk(false);HS.camHide=false;sayEl.style.visibility='';for(const k in SPEECH)SPEECH[k].el.style.visibility=''}
{const er=endRoom;window.endRoom=function(){hsReset();return er.apply(this,arguments)}}
function hsTick(t){if(HS.room!==ROOM){HS.room=ROOM;hsReset()}
  const dt=cl(T-HS.lt,0,.05);HS.lt=T;const s=HS.sc;
  if(s){if(s.kind==='cocoa')hsCocoaStep(s);else if(s.kind==='enps')hsEnpsStep(s);else if(s.kind==='holiday')hsHolidayStep(s);else if(s.kind==='interview')hsInterviewStep(s,dt);else if(s.kind==='pdp')hsPdpStep(s);else if(s.kind==='photo')hsPhotoStep(s)}
  // speech bubbles (HTML, above the canvas) must not hang over the full-screen close-up
  const camOn=!!hsCam();if(camOn||HS.camHide){HS.camHide=camOn;const v=camOn?'hidden':'';sayEl.style.visibility=v;for(const k in SPEECH)SPEECH[k].el.style.visibility=v}
  hsWindow(t,hsWinOpen(HS.sc));hsFrame()}
HEADFURN.push({y:-5,draw:hsTick},
  {y:HR.y-.4,draw:t=>{const s=HS.sc;if(HS.check11){R(332,173,2,1,'#2fa84f');R(333,174,1,1,'#2fa84f');R(334,173,1,1,'#2fa84f');R(335,172,1,1,'#2fa84f');R(336,171,1,1,'#2fa84f')}hsLaptop(s);hsHolidayDraw(s,t)}},
  {get y(){return 186-.3},draw:t=>{const k=hsChairs(HS.sc);if(k!=null){hsChair(HSCH[0].x,HSCH[0].y,1,k);hsChair(HSCH[1].x,HSCH[1].y,-1,k)}}},
  {get y(){const s=HS.sc;return s&&s.kind==='interview'?s.c.y+.1:-9},draw:t=>{const s=HS.sc;if(s&&s.kind==='interview')hsCandDraw(s,t)}},
  {y:205,draw:t=>hsTripod(HS.sc)},
  {y:998,draw:t=>{const s=HS.sc;if(s){hsHearts(s,t);hsPlanes(s,t)}const k=(T-HS.flash)/.35;if(k>=0&&k<1){S.globalAlpha=.55*(1-k);R(0,0,W,H,'#ffffff');S.globalAlpha=1}}});
Object.assign(ROOMDEF.head,{personClick:hsPersonClick,cam:hsCam,closeup:hsCloseup});
HOUSE_CLICKS.head.unshift({box:[HSFRAME.x,HSFRAME.y,HSFRAME.x+HSFRAME.w,HSFRAME.y+HSFRAME.h],on:hsFrameClick});
