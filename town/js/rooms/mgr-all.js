/* Managers & TL: absolutely everything clickable (22.12, owner approved the list).
   1× = a short reaction, 2× = a small scene; when a thing belongs to someone, a person walks over (round the furniture) and does it.
   Plant, garland over the window, ceiling lights, door wreath, curtains (2× someone peeks out), sofa, sofa cushions, poufs, rug,
   the meeting table, the cups, the door, the back / left / right (tiles) walls, the floor, the ceiling, the kitchen shelf,
   the worktop, a new kettle, the window sill. Uses the helpers of mgr-life.js (ml*). Prefix ma/MA. */
'use strict';
const MA={gar:0,fair:0,poster:false,orn:null,prints:[],bird:-9,ice:-9,peek:null,cush:[],flower:false};
const maOwn=()=>mlOwn();
const MAKET={x:325,y:148};   // on the wooden end of the worktop, left of the cutting board
/* ---------- drawing ---------- */
function maGarland(t){const pop=mlAgo('gpop',2.4);if(!MA.gar&&pop<0)return;for(let i=0;i<12;i++){const x=82+i*6,y=34+Math.round(5*Math.sin((x-80)/70*Math.PI))+2;let on=true;const c=BUL[i%5];
    if(MA.gar===1)on=Math.sin(t*3+i*1.7)>0;else if(MA.gar===3)on=((i+Math.floor(t*6))%6)<2;if(pop>=0){const pi=Math.floor(pop/.18);if(pi===i){S.globalAlpha=.6;disc(x,y,2,'#ffffff');S.globalAlpha=1}if(pi>i)on=false}
    if(on){S.globalAlpha=.35;R(x-1,y-1,3,3,c);S.globalAlpha=1}R(x,y,1,1,on?c:'#3a3a30')}}
{const f0=fairy;fairy=function(t,col){if(!ROOM||ROOM.h.id!=='mgr')return f0(t,col);const w=mlAgo('fwave',2.4);if(!MA.fair&&w<0)return f0(t,col);const C=['#ffe2a8','#ff8fd1','#7bdff2','#6fdc8c'][MA.fair];
  for(let x=2;x<W-2;x++){const y=Math.round(yc(x))+3+Math.round(2*Math.sin(x*.35));R(x,y,1,1,'#1a1428');if(x%8)continue;let c=C,on=Math.sin(t*2.2+x*.7)>-.3;if(w>=0){on=Math.abs(x-w/2.4*W)<30;c=on?'#fff6c2':'#4a4040'}
    if(on){S.globalAlpha=.3;R(x-1,y+1,3,3,c);S.globalAlpha=1}R(x,y+1,1,2,on?c:'#4a4040')}}}
function maPlant(t){const u=mlAgo('plant',.8);if(u>=0){S.save();S.translate(Math.sin(u*22)*2*(1-u/.8),0)}plant(76,146,true);if(MA.flower){R(76,118,1,5,'#3c6e48');for(const [dx,dy] of [[0,-2],[0,2],[-2,0],[2,0]])R(76+dx,116+dy,1,1,'#eaf6ff');R(76,116,1,1,'#7bdff2')}if(u>=0)S.restore()}
function maWreath(t){const u=mlAgo('wreath',.9);if(u>=0){for(let i=0;i<3;i++)R(30+i*2,110+Math.round(Math.sin(u*20+i)),1,1,'#ffd166')}const b=mlAgo('bird',4);if(b>=0){const a=b/4*6.283,x=Math.round(180+Math.cos(a)*120),y=Math.round(70+Math.sin(a)*30),f=Math.floor(T*6)%2;R(x,y,3,2,'#e8414f');R(x+(f?-2:3),y-1,2,1,'#6a3a2a');R(x+3,y,1,1,'#f0c64a')}}
function maCushions(t){MA.cush=MA.cush.filter(c=>{const u=(T-c.t0)/c.d;if(u>=1)return false;const x=lerp(c.x0,c.x1,u),y=lerp(c.y0,c.y1,u)-Math.sin(u*Math.PI)*c.h;R(Math.round(x)-4,Math.round(y)-3,8,6,'#8a7aaa');R(Math.round(x)-4,Math.round(y)-3,8,1,'#b0a2cc');return true})}
function maPouf(t){const u=mlAgo('ph',.6),w=mlAgo('pswap',1.2),a=['#b388ff','#f0c64a'];let x1=166,x2=214,y1=208,y2=208;
  if(u>=0){y1-=Math.round(Math.sin(u/.6*Math.PI)*3);y2-=Math.round(Math.sin(Math.max(0,u-.08)/.52*Math.PI)*3)}
  if(w>=0){const k=ez(w/1.2);x1=lerp(166,214,k);x2=lerp(214,166,k);y1-=Math.round(Math.sin(k*Math.PI)*7);y2-=Math.round(Math.sin(k*Math.PI)*3)}
  const sw=MA.pswap;pouf(Math.round(x1),y1,sw?a[1]:a[0],shade(sw?a[1]:a[0],-.35));pouf(Math.round(x2),y2,sw?a[0]:a[1],shade(sw?a[0]:a[1],-.35))}
function maRug(t){const u=mlAgo('rug',1);if(u<0)return;const p=lerp(124,268,u);S.globalAlpha=.25*(1-u);for(let y=168;y<197;y++){const w=Math.sqrt(Math.max(0,1-((y-182)/15)**2))*72;if(Math.abs(p-196)<w)R(Math.round(p),y,3,1,'#e6dcff')}S.globalAlpha=1}
function maCups(t){const u=mlAgo('cups',1.2);if(u<0)return;for(let k=0;k<5;k++){const ph=(u*1.2+k/5)%1;S.globalAlpha=.6*(1-ph);R(180+Math.round(Math.sin(ph*6+k)),158-ph*10,1,2,'#ffffff');S.globalAlpha=1}}
function maKettle(t){const {x,y}=MAKET,u=mlAgo('kettle',2.5);R(x-4,y-7,8,7,'#c8202c');R(x-4,y-7,8,1,'#e8414f');R(x-2,y-9,4,2,'#2a2a30');R(x+4,y-6,2,1,'#c8202c');R(x-6,y-5,2,3,'#2a2a30');
  if(u>=0)for(let k=0;k<4;k++){const ph=(u*1.4+k/4)%1;S.globalAlpha=.7*(1-ph);R(x+6+Math.round(ph*4),y-8-ph*12,1,2,'#ffffff');S.globalAlpha=1}}
function maSill(t){const i=mlAgo('ice',1);if(i>=0){R(118,92+Math.round(i*i*40),1,3,'#cfe6ff')}const b=mlAgo('tit',5);if(b>=0){const k=b<1?b:b>4?5-b:1,x=Math.round(lerp(150,112,Math.min(1,k))),y=88-(b<1||b>4?Math.round((1-k)*20):0),f=Math.floor(T*6)%2;R(x,y-3,4,3,'#ffd166');R(x,y-4,3,1,'#2a3a6a');R(x-1,y-3,1,1,'#2a2a30');if(b>1.4&&b<4&&f)R(x-2,y-1,1,1,'#2a2a30')}}
function maWalls(t){
  const s=mlAgo('sticker',1.5);if(s>=0&&MA.st){S.globalAlpha=s>1?(1.5-s)*2:1;R(MA.st.x-5,MA.st.y-5,10,9,'#ffd166');signText(MA.st.i,MA.st.x-4,MA.st.y-4,'#1a1430',8,7,700);S.globalAlpha=1}
  const p=mlAgo('plaster',1);if(p>=0&&MA.pl)R(MA.pl.x,MA.pl.y+Math.round(p*p*60),1,1,'#e8e4dc');
  const g=mlAgo('tile',1);if(g>=0){S.globalAlpha=.5*(1-g);const x=330+g*34;for(let y=112;y<190;y+=2)R(Math.round(x+(y-112)*.2),y,2,1,'#ffffff');S.globalAlpha=1}
  if(MA.orn){const u=T-MA.orn.t0,k=Math.min(1,u/2);if(u>8)MA.orn=null;else{const x=MA.orn.x,y0=Math.round(yc(x))+4,y=y0+Math.round(k*30);for(let yy=y0;yy<y;yy+=2)R(x,yy,1,1,'#d8d2c4');for(const [dx,dy] of [[0,-2],[0,2],[-2,0],[2,0],[-1,-1],[1,1],[-1,1],[1,-1]])R(x+dx,y+3+dy,1,1,'#eaf6ff')}}}
function maPrints(t){MA.prints=MA.prints.filter(p=>{const u=(T-p.t0)/1.6;if(u>=1)return false;for(let i=0;i<4;i++){const v=u*4-i;if(v<0||v>1.2)continue;S.globalAlpha=Math.min(1,1.2-v);const x=Math.round(p.x+p.dx*i*6),y=Math.round(p.y+(i%2?2:-2));R(x,y,2,2,'#5a4a3a');R(x-1,y-2,1,1,'#5a4a3a');R(x+2,y-2,1,1,'#5a4a3a')}S.globalAlpha=1;return true})}
function maPeek(t){const p=MA.peek;if(!p)return;const u=T-p.t0;if(u>3.5){MA.peek=null;return}const k=u<.4?u/.4:u>3?(3.5-u)/.5:1,a=p.a,x=Math.round(46+k*4);S.save();S.beginPath();S.rect(40,60,30,140);S.clip();person(a,x,184,0,false,2,'idle',t);S.restore()}
/* ---------- clicks ---------- */
const maOne=(k,d,fn)=>{if(mlRun(k,d)&&fn)fn()};
function maPlantClick(){mlTap('ma-plant',()=>maOne('plant',.8,()=>{noise(.25,.04,'highpass',3500,1);mlSay('plant','Шурх 🌿',76,112,1.2)}),()=>{const e=mlPick(88,156);if(!e){mlSay('plant','Полий мене 💧',76,112,1.4);return}
  mlGo(e,88,156,{face:-1,dur:2.4,pose:'give',hold:(e,t,ph)=>{if(ph!=='do')return;const x=Math.round(e.x)-9,y=Math.round(e.y)-16;R(x,y,5,4,'#4a8ac8');if(Math.floor(t*6)%2)R(x-2,y+3,1,1,'#7bdff2')},done:()=>{MA.flower=true;sfxSafe('chime');mlSayE(e,'Росте! ❄️🌱',1.6)}})})}
function maGarClick(){mlTap('ma-gar',()=>{MA.gar=(MA.gar+1)%4;mlT(1200,.04,'square',.025)},()=>{if(mlRun('gpop',2.4))for(let i=0;i<6;i++)mlT(1600+i*60,.05,'square',.02,i*.4)})}
function maFairyClick(){mlTap('ma-fair',()=>{MA.fair=(MA.fair+1)%4;mlT(1300,.04,'square',.025)},()=>{mlRun('fwave',2.4);mlT(990,.3,'sine',.03)})}
function maWreathClick(){mlTap('ma-wr',()=>maOne('wreath',.9,()=>[2093,2637,2349].forEach((f,i)=>mlT(f,.3,'sine',.03,i*.08))),()=>{if(mlRun('bird',4)){mlT(3300,.06,'sine',.05);mlT(3800,.06,'sine',.04,.12);mlSay('wr','Цвірінь! 🐦',40,90,1.4)}})}
function maSofaClick(x,y){mlTap('ma-sofa',()=>{maOne('sofa',.9,()=>noise(.25,.06,'lowpass',300,1));mlSay('sofa','Пуф!',x,y-10,1);MA.cush.push({x0:x,y0:y,x1:x+(Math.random()-.5)*10,y1:y,t0:T,d:.6,h:8})},
  ()=>{if(!mlRun('stapler',4))return;const e=mlAll().filter(p=>p.seated&&p.y<160).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];mlFly(x,y-2,x+4,y-14,.6,(px,py)=>{R(px-3,py,6,2,'#4a4e58');R(px-3,py-1,6,1,'#8a8e98')});if(e)mlLater(.5,()=>mlSayE(e,'Мій степлер! 📎',1.8))})}
function maCushClick(x,y){mlTap('ma-cush',()=>{MA.cush.push({x0:x,y0:y,x1:x,y1:y,t0:T,d:.5,h:10});mlT(300,.1,'sine',.04)},()=>{if(!mlRun('pfight',5))return;const P=mlAll().filter(p=>p.seated&&p.y<160);if(P.length<2){mlSay('cush','Нема з ким битись 😅',x,y-14,1.4);return}
  for(let i=0;i<6;i++){const a=P[i%P.length],b=P[(i+1)%P.length];mlLater(i*.45,()=>{const ha=mlHead(a),hb=mlHead(b);MA.cush.push({x0:ha.x,y0:ha.y+10,x1:hb.x,y1:hb.y+10,t0:T,d:.5,h:10});mlLater(.5,()=>{mlSayE(b,pickOne(['Ай! 😂','Тримай! 🛋️','Ха-ха!']),.9);noise(.08,.05,'lowpass',400,1)})})}})}
function maPoufClick(){mlTap('ma-pouf',()=>maOne('ph',.6,()=>mlT(220,.12,'sine',.06)),()=>{if(poufOcc([166,214])){mlSay('pouf','Зайнято 🙃',190,186,1.2);return}if(mlRun('pswap',1.2)){sfx.whoosh();mlLater(1.2,()=>{if(!poufOcc([166,214]))MA.pswap=!MA.pswap;mlS().st.pswap=-99})}})}
function maRugClick(){mlTap('ma-rug',()=>maOne('rug',1,()=>noise(.3,.04,'lowpass',500,1)),()=>{const e=mlPick(252,192);if(e)mlGo(e,252,192,{face:-1,dur:2.4,pose:'wipe',at:()=>{mlSayE(e,'Витрушу килимок від снігу ❄️',1.6);maOne('rug',1,()=>noise(.3,.04,'lowpass',500,1))}})})}
function maTableClick(){mlTap('ma-table',()=>{for(let i=0;i<2;i++)noise(.06,.08,'bandpass',700,2,i*.16);mlSay('tbl','Тук-тук',196,154,.9)},()=>{if(mlBusy()||!mlRun('meet5',8))return;mlSay('tbl','Швидка нарада! ⏱️',196,140,1.6);
  mlFreeAll().slice(0,4).forEach((p,i)=>mlGo(p,MLDESK[i][0],MLDESK[i][1],{face:-1,dur:5,pose:'idle',at:()=>{if(i===1)mlSayE(p,'Отже…',1.2)},done:()=>{if(i===0)mlSayE(p,'Всім дякую, розходимось 👋',1.6)}}))})}
function maCupClick(){mlTap('ma-cup',()=>maOne('cups',1.2),()=>{const e=mlPick(180,190);if(e)mlGo(e,180,190,{face:-1,dur:2,pose:'cup',done:()=>mlSayE(e,'Кава холодна… 🥶',1.6)})})}
function maDoorClick(){mlTap('ma-door',()=>{for(let i=0;i<3;i++)noise(.06,.08,'bandpass',700,2,i*.16);mlSay('door','Тук-тук?',40,80,1.2)},()=>{if(MA.peek)return;const L=AGENTS.filter(a=>a.team!=='mgr');const a=L[Math.floor(Math.random()*L.length)];MA.peek={a,t0:T};ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+3.5);
  mlLater(.5,()=>mlSay('peek','Ой, не той будиночок 😅',58,120,2))})}
function maBackWallClick(x,y){mlTap('ma-bw',()=>{MA.st={x:Math.round(x),y:Math.round(y),i:pickOne(['💡','☕','📊','✅','❤️'])};mlS().st.sticker=T;mlT(900,.04,'sine',.03)},()=>{if(MA.poster){mlSay('poster','Ти впораєшся! 💪',303,36,1.6);return}const e=mlPick(302,154);
  if(e)mlGo(e,302,154,{face:1,dur:1.8,pose:'lookup',lift:4,done:()=>{MA.poster=true;mlSayE(e,'Мотивація на місці 💪',1.6)}});else{MA.poster=true}})}
function maLeftWallClick(x,y){mlTap('ma-lw',()=>{MA.pl={x:Math.round(x),y:Math.round(y)};mlS().st.plaster=T;noise(.06,.06,'bandpass',600,2)},()=>{const e=mlPick(54,170);if(e)mlGo(e,54,172,{face:-1,dur:1.6,pose:'lookup',done:()=>mlSayE(e,'Вінок рівно 👌',1.4)})})}
function maTileClick(){mlTap('ma-tile',()=>{mlS().st.tile=T;mlT(2600,.05,'sine',.02)},()=>{const e=mlPick(314,192);if(e)mlGo(e,314,192,{face:1,dur:2.4,pose:'wipe',at:()=>mlSayE(e,'Чистота — запорука KPI ✨',1.6),done:()=>{mlS().st.tile=T}})})}
function maFloorClick(x,y){mlTap('ma-floor',()=>{MA.prints.push({x,y,dx:Math.random()<.5?-1:1,t0:T});mlT(1800,.03,'sine',.02);mlT(2100,.03,'sine',.02,.1)},()=>{for(const p of mlAll()){p.waveT=T;mlSayE(p,'Що це було?! 😳',1.4)}noise(.3,.08,'lowpass',120,1)})}
function maCeilClick(x){mlTap('ma-ceil',()=>{noise(.3,.03,'bandpass',300,3)},()=>{MA.orn={x:Math.round(x),t0:T};mlT(1760,.2,'sine',.03)})}
function maShelfClick(){mlTap('ma-shelf',()=>[1568,1760,1976].forEach((f,i)=>mlT(f,.1,'sine',.03,i*.06)),()=>{const e=mlPick(310,178);if(e)mlGo(e,310,178,{face:1,dur:1.8,pose:'lookup',done:()=>mlSayE(e,'Кориця! Пахне Новим роком 🎄',1.8)})})}
function maCounterClick(){mlTap('ma-cnt',()=>mlT(2400,.05,'triangle',.03),()=>{const e=mlPick(310,186);if(e)mlGo(e,310,186,{face:1,dur:2.4,pose:'tap',at:()=>{for(let i=0;i<6;i++)noise(.04,.06,'bandpass',900,2,i*.3)},done:()=>mlSayE(e,'Мандаринка нарізана 🍊',1.6)})})}
function maKettleClick(){mlTap('ma-ket',()=>{if(mlRun('kettle',2.5)){mlT(2000,.8,'sine',.03);mlT(2200,.8,'sine',.02,.2)}},()=>{mlS().st.kettle=T;mlSay('ket','Чай для всіх! 🍵',MAKET.x,MAKET.y-16,1.6);
  mlAll().forEach((p,i)=>mlLater(.4+i*.3,()=>{const h=mlHead(p);mlFly(MAKET.x,MAKET.y-6,h.x+5,h.y+12,.7,(x,y)=>{R(x-1,y-1,3,3,'#f7f4ec');R(x,y-2,1,1,'#6a3a14')},()=>mlSayE(p,'🍵',1))}))})}
function maSillClick(){mlTap('ma-sill',()=>maOne('ice',1,()=>mlT(2600,.05,'sine',.02,.6)),()=>{if(mlRun('tit',5)){mlT(3300,.06,'sine',.05,.3);mlT(3700,.06,'sine',.04,.5);mlSay('tit','Синичка! 🐦',116,74,1.6)}})}
// curtains: 1× open/close as before, 2× someone peeks out of the window
function maPeekWindow(){const e=mlPick(86,156);if(!e)return;mlGo(e,86,156,{face:1,dur:2.2,pose:'lookup',done:()=>mlSayE(e,pickOne(['Сніг іде! ❄️','Там Санта на даху? 🎅','Мороз малює 🥶']),1.8)})}
/* ---------- hooks ---------- */
MGRFURN.push({y:-1,draw:t=>{if(!maOwn())return;maGarland(t);maWreath(t);maSill(t);maWalls(t)}},{y:146.2,draw:t=>maPlant(t)},{y:150.5,draw:t=>maCushions(t)},{y:166.5,draw:t=>maRug(t)},{y:178.7,draw:t=>maCups(t)},{y:170,draw:t=>maKettle(t)},{y:992,draw:t=>{maPrints(t)}},{y:60,draw:t=>maPeek(t)});
for(const it of MGRFURN){if(it.y===146&&String(it.draw).includes('plant(76,146'))it.draw=()=>{};if(it.y===206.5)it.draw=t=>maPouf(t)}
{const L=HOUSE_CLICKS.mgr;const inRect=(b,x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
  L.unshift({box:[64,118,88,150],on:maPlantClick},{box:[MAKET.x-7,MAKET.y-10,MAKET.x+7,MAKET.y+1],on:maKettleClick},{box:[24,96,40,114],on:maWreathClick},{box:[80,26,152,42],on:maGarClick},
    {box:[174,156,186,167],on:maCupClick},{box:[96,85,124,95],on:maSillClick},{hit:(x,y)=>x>=336&&x<=362&&y>wy(x,.57)&&y<=wy(x,.66),on:maShelfClick},{hit:(x,y)=>x>=317&&x<328&&y>=140&&y<=172,on:maCounterClick});
  L.push({box:[148,164,244,172],on:maTableClick},{box:[90,112,212,130],on:(x,y)=>maCushClick(x,y)},{box:[90,130,212,150],on:(x,y)=>maSofaClick(x,y)},{box:[152,196,228,212],on:maPoufClick},{box:[124,166,270,198],on:maRugClick},
    {box:[14,66,46,196],on:maDoorClick},{hit:(x,y)=>x>328&&y>108&&y<140,on:maTileClick},
    {hit:(x,y)=>Math.abs(y-(yc(x)+3))<=3,on:maFairyClick},{hit:(x,y)=>y<yc(x)-.5,on:(x,y)=>maCeilClick(x),quiet:1},
    // back wall: no stickers / poster any more (23.12, owner) — an empty spot just gets the sparkle (features/room-poke.js)
    {hit:(x,y)=>x<BX0&&y<yf(x),on:(x,y)=>maLeftWallClick(x,y),quiet:1},
    {hit:(x,y)=>y>=yf(x),on:(x,y)=>maFloorClick(x,y),quiet:1})}
window.addEventListener('load',()=>{for(const list of [HOUSE_CLICKS.mgr,ROOMDEF.mgr.pre].filter(Array.isArray))for(const c of list)if(c.on&&String(c.on).includes('winCurtToggle')&&!c._ma){const o=c.on;c._ma=1;c.on=(x,y)=>mlTap('ma-curt',()=>o(x,y),maPeekWindow)}});
{const e6=endRoom;endRoom=function(){MA.peek=null;MA.orn=null;MA.prints=[];MA.cush=[];return e6.apply(this,arguments)}}

/* the right-wall chart no longer switches the light (22.12, owner): 1× its line jumps up («Графік оновлено 📈»), 2× calibration as before;
   the light now has its own switch on the wall by the door */
const MASW={x:77,y:106};
function maSwitch(t){const {x,y}=MASW,on=!curFx().dark,u=mlAgo('sw',.25);R(x-2,y-3,5,7,'#e9e4da');R(x-2,y-3,5,1,'#ffffff');R(x-1,y-2,3,5,'#cfc8ba');R(x,y+(on?-1:1),1,2,u>=0?'#8a8a98':'#5a5a68')}
function maChartDraw(t){}
// the green line is drawn INSIDE the chart on the wall (column by column, in the wall's perspective): it climbs and bounces, then fades
function maChartCol(x,y,hh,u){const k=mlAgo('chart',1.6);if(k<0||u<.12||u>.88)return;const w=(u-.12)/.76,grow=Math.min(1,k/.6),a=k<1.1?1:1-(k-1.1)/.5;if(w>grow)return;
  const bounce=k<.9?Math.sin(k/.9*Math.PI)*.08:0,v=.18+.5*w+.05*Math.sin(w*9)+bounce*w;S.globalAlpha=a;Rh(x,y+hh*(.92-v),1,1.2,'#3fbf6a');Rh(x,y+hh*(.92-v)-.5,1,.5,'#9ff0b8');S.globalAlpha=1}
MGRFURN.push({y:-1,draw:t=>{if(maOwn()){maSwitch(t);maChartDraw(t)}}});
{const L=HOUSE_CLICKS.mgr,c=L.find(c=>c.box&&c.box.join()==='326,60,362,120');if(c)c.on=(x,y)=>mlTap('ma-chart',()=>{mlS().st.chart=T;mlT(990,.06,'triangle',.03);mlT(1320,.08,'triangle',.03,.08);mlSay('chart','Графік оновлено 📈',344,56,1.4)},mlCalib);
  L.unshift({box:[MASW.x-4,MASW.y-5,MASW.x+4,MASW.y+5],on:()=>{mlS().st.sw=T;toggleLights()}})}

/* April's («Даша») cup collection (22.12, owner): two little shelves on the left wall above the door (clear of the door leaf, the button and the
   garland), 7 cups: red with a heart, polka dots, a cat (ears on the handle), a tall glass latte, a tiny espresso cup, a Christmas one with a deer,
   one with the PawChamp paw. 1× a cup hops with a quiet porcelain «дзень» and steams for a few seconds (each cup on its own);
   2× April walks over and admires them: «Моя колекція ☕». */
const MACUPS=[{x:52,v:.16,k:'heart'},{x:57,v:.16,k:'dots'},{x:62,v:.16,k:'cat'},{x:67,v:.16,k:'latte'},{x:54,v:.27,k:'esp'},{x:60,v:.27,k:'deer'},{x:66,v:.27,k:'paw'}];
const maCupY=c=>Math.round(wy(c.x,c.v));
function maShelves(t){for(const v of [.16,.27]){for(let x=49;x<=71;x++){const y=Math.round(wy(x,v));R(x,y,1,2,'#8a5a32');R(x,y,1,1,'#b07a48');S.globalAlpha=.25;R(x,y+2,1,1,'#000');S.globalAlpha=1}}
  for(const c of MACUPS){const u=c.t!=null?T-c.t:9,hop=u<.4?-Math.round(Math.sin(u/.4*Math.PI)*2):0,x=c.x,y=maCupY(c)+hop;
    if(c.k==='heart'){R(x-2,y-4,4,4,'#c8202c');R(x+2,y-3,1,2,'#c8202c');R(x-1,y-3,1,1,'#ffb3c0')}
    else if(c.k==='dots'){R(x-2,y-4,4,4,'#f2efe8');R(x+2,y-3,1,2,'#f2efe8');R(x-1,y-3,1,1,'#3a6fd0');R(x+1,y-2,1,1,'#3a6fd0')}
    else if(c.k==='cat'){R(x-2,y-4,4,4,'#8a8a96');R(x+2,y-3,1,2,'#8a8a96');R(x+2,y-5,1,1,'#8a8a96');R(x-1,y-3,1,1,'#2a2a14')}
    else if(c.k==='latte'){S.globalAlpha=.7;R(x-1,y-6,3,6,'#cfe6ff');S.globalAlpha=1;R(x-1,y-3,3,3,'#c8945a');R(x-1,y-4,3,1,'#f2e6d0')}
    else if(c.k==='esp'){R(x-1,y-2,3,2,'#f7f4ec');R(x+2,y-2,1,1,'#f7f4ec');R(x-2,y,5,1,'#e2ddd0')}
    else if(c.k==='deer'){R(x-2,y-4,4,4,'#2e6a3a');R(x+2,y-3,1,2,'#2e6a3a');R(x-1,y-3,1,1,'#c8945a');R(x,y-4,1,1,'#c8945a')}
    else{R(x-2,y-4,4,4,'#ffd166');R(x+2,y-3,1,2,'#ffd166');R(x-1,y-2,2,1,'#7a4a12');R(x-1,y-3,1,1,'#7a4a12')}
    if(u<4)for(let k=0;k<2;k++){const ph=((T*.8)+k/2)%1;S.globalAlpha=.55*(1-ph)*Math.min(1,(4-u));R(x+Math.round(Math.sin(ph*6+k)),y-6-ph*6,1,1,'#ffffff');S.globalAlpha=1}}}
function maCupHit(x,y){for(const c of MACUPS){const cy=maCupY(c);if(Math.abs(x-c.x)<=2.5&&y>=cy-6&&y<=cy+1)return c}return null}
function maCupsClick(x,y){const c=maCupHit(x,y);if(!c)return;mlTap('ma-col',()=>{c.t=T;mlT(2637+Math.random()*400,.12,'sine',.03);mlT(3520,.08,'sine',.015,.03)},()=>{c.t=T;const e=mlE('April');
  if(e&&mlFree(e))mlGo(e,58,160,{face:-1,dur:2.4,pose:'lookup',at:()=>mlSayE(e,'Моя колекція ☕',2)});else mlSay('col','Колекція чашок Даші ☕',60,28,1.8)})}
MGRFURN.push({y:-.5,draw:t=>{if(maOwn())maShelves(t)}});
HOUSE_CLICKS.mgr.unshift({hit:(x,y)=>!!maCupHit(x,y),on:maCupsClick});
