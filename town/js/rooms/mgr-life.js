/* Managers & TL come alive (22.12, all ideas approved by the owner).
   People (1 tap = phrase, 2 taps = a scene, each person's scenes go in turn):
     Sophia — the shift schedule on the board / looking for her laptop (it was under her arm);
     Melissa — chat fire (queue 99+ → zero, everybody at the laptops) / the endless meeting (the clock races);
     Anna — coaching session on the rug / a pep talk standing on her pouf;
     Anastasiia — the weekly report (3D bars over the table) / yoga by the window;
     April — the blackout (mgr-blackout.js) / the Odesa market (mandarins for everybody); 1 tap — Odesa phrases.
   Shared: the clock 2× = stand-up in a circle; a Santa sack by the tree (Secret Santa); the right-wall chart 2× = QA calibration;
     a router under the KPI tablet 2× = «Zendesk не відповідає»; the radio 2× = karaoke; the diplomas 2× = team photo
     (Santa hats, one pair of antlers; the photo then hangs in a frame); the window 2× = snowball fight; a bowl of mandarins;
     a coffee station with a mini-fridge (coffee, a queue for coffee, «who ate my yoghurt?»); cactus, safe, printer,
     holiday-request basket, lost tickets chest under the sofa, KPI tablet, a robot vacuum.
   Laptops on the table: left — Zendesk (funny tickets / ticket storm), middle — reports (chart types / presentation),
     right — chat (messages / video call); three laptops in a row = «update» on all; 5 clicks on one = flat battery.
   Everybody walks with errand() (round the furniture: every new floor thing has its footprint in OBST.mgr).
   Prefix ml/ML (classic scripts share one global scope). Loaded after mgr-blackout.js. */
'use strict';
const ML={st:{},taps:{},n:{},room:null,fx:[],cards:null,flash:-9,photo:false,santa:null,hats:false,cat:null,snow:[],mand:[],safe:0,vac:{i:0,x:110,y:212,hide:-9,spin:-9},lap:{seq:[],cnt:[0,0,0],last:[-9,-9,-9],dead:[-9,-9,-9],upd:-9,ch:[0,0,0],msg:[null,null,null]},paper:-9,jam:-9,router:-9};
const mlS=()=>{if(ML.room!==ROOM){ML.room=ROOM;ML.st={};ML.fx=[];ML.cards=null;ML.cat=null;ML.snow=[];ML.mand=[];ML.hats=false;ML.lap.dead=[-9,-9,-9];ML.lap.upd=-9;ML.queue=ML.report=ML.pres=ML.call=ML.sched=ML.coach=ML.alarm=null;ML.puff=[]}return ML};
const mlOwn=()=>ROOM&&ROOM.h.id==='mgr'&&mode==='inside';
const mlAgo=(k,d)=>{const s=mlS().st[k];if(s==null)return-1;const u=T-s;return u>=0&&u<d?u:-1};
const mlRun=(k,d)=>{if(mlAgo(k,d)>=0)return false;mlS().st[k]=T;return true};
const mlE=n=>ROOM&&ROOM.list.find(e=>e.a.name===n&&!e.out);
const mlFree=e=>e&&errandFree(e)&&!e.pil;
const mlAll=()=>ROOM?ROOM.list.filter(e=>!e.out):[];
const mlFreeAll=()=>mlAll().filter(mlFree);
const mlBusy=()=>(typeof MK!=='undefined'&&MK.sc)||(typeof BO!=='undefined'&&(BO.sc||BO.st==='off'))||(ROOM&&ROOM.party);
const mlHead=e=>{const b=e.box||[e.x-7,e.y-30,e.x+7,e.y];return{x:(b[0]+b[2])/2,y:b[1]}};
const mlSay=(k,txt,x,y,d=1.8)=>speak('ml-'+k,txt,x,y,d);
const mlSayE=(e,txt,d=1.8)=>{if(!e)return;const h=mlHead(e);mlSay('p-'+e.a.name,txt,h.x,h.y-6,d)};
const mlT=(f,d,type='sine',v=.04,w=0)=>tone(f,d,type,v,w);
function mlTap(key,one,two){const M=mlS();if(M.taps[key]){clearTimeout(M.taps[key]);M.taps[key]=0;two();return}M.taps[key]=setTimeout(()=>{M.taps[key]=0;if(mlOwn())one()},280)}
const mlLater=(s,fn)=>{const r=ROOM;setTimeout(()=>{if(mlOwn()&&ROOM===r)fn()},s*1000)};
const mlLater2=(fn,ms)=>mlLater(ms/1000,fn);
// send someone to a spot; false if busy
function mlGo(e,x,y,o={}){if(!mlFree(e))return false;return errand(e,Object.assign({x,y,face:o.face||(x<e.x?-1:1),dur:2,sp:60,pose:'idle'},o))}
const mlPick=(x,y,not)=>{let best=null,bd=1e9;for(const e of mlFreeAll()){if(not&&not.includes(e))continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;best=e}}return best};
const mlNext=k=>{const M=mlS();M.n[k]=(M.n[k]||0)+1;return M.n[k]};

/* ---------- positions ---------- */
const MLLAP=[160,190,220],MLLAPY=160;
const MLCOF={x:232,y:140},MLSAFE={x:22,y:210},MLPRN={x:96,y:202},MLBASK={x:74,y:198},MLSACK={x:252,y:150},MLBOWL={x:208,y:163};
const MLKPI={x:256,y:74,w:16,h:20},MLROUTER={x:258,y:100},MLCACT={x:91,y:88},MLDIP=[{x:102,y:95},{x:120,y:95}],MLCHEST={x:141,y:147};
const MLCIRCLE=[[256,186],[268,180],[284,178],[298,182],[302,194],[290,204],[272,206],[258,198]];   // stand-up circle in front of the tree
const MLDESK=[[158,190],[186,190],[214,190],[240,190]];                                      // in front of the meeting table (between the table and the poufs)
OBST.mgr.push([222,132,242,142],[14,204,30,212],[86,197,106,205],[66,193,82,200],[246,146,258,152]);ROOMDEF.mgr._grid=null;

/* ---------- drawing helpers ---------- */
function mlBox(x,y,w,h,c,top){R(x,y,w,h,c);if(top)R(x,y,w,1,top)}
function mlCoffee(t){const {x,y}=MLCOF,o=mlAgo('fridge',3)>=0;mlBox(x-9,y-14,18,14,'#d8dce4','#f2f4f8');R(x-9,y-14,1,14,'#b8bcc6');R(x+6,y-11,1,5,'#8a8e98');   // mini fridge
  if(o){R(x-8,y-13,14,12,'#eaf6ff');R(x-7,y-8,4,4,'#fff');R(x-1,y-8,4,4,mlS().yog?'#fff':'#f0c64a')}
  mlBox(x-6,y-24,12,10,'#2a2a33','#4a4a58');R(x-4,y-21,8,3,'#1a1a20');R(x+2,y-20,1,1,Math.floor(t*2)%2?'#6fdc8c':'#2a6a3a');   // coffee machine
  const c=mlAgo('coffee',3);if(c>=0){R(x-2,y-17,4,3,'#f2efe8');if(c<1.6)R(x-1,y-18-Math.floor(c*4)%2,1,1,'#6a3a14');for(let k=0;k<3;k++){const ph=(t*.7+k/3)%1;S.globalAlpha=.6*(1-ph);R(x+Math.round(Math.sin(ph*6+k)),y-22-ph*8,1,2,'#ffffff');S.globalAlpha=1}}}
function mlSafe(t){const {x,y}=MLSAFE,o=mlAgo('safeopen',3.5)>=0;mlBox(x-7,y-13,14,13,'#4a4e58','#6a6e78');R(x-6,y-12,12,11,'#3a3e48');
  if(o){R(x-6,y-12,12,11,'#1a1c22');R(x-1,y-5,3,3,'#f0c64a');R(x,y-5,1,1,'#fff6c2')}else{const a=mlAgo('dial',1)>=0?T*20:0;disc(x,y-7,3,'#8a8e98');R(x+Math.round(Math.cos(a)*2),y-7+Math.round(Math.sin(a)*2),1,1,'#1a1a20')}}
function mlPrinter(t){const {x,y}=MLPRN;mlBox(x-9,y-6,18,6,'#6a5a48','#8a7a64');mlBox(x-7,y-12,14,6,'#e2e4e8','#f2f4f8');R(x-5,y-10,10,1,'#1a1a20');R(x+4,y-8,1,1,mlAgo('jam',4)>=0?'#e8414f':'#6fdc8c');
  const u=mlAgo('print',5);if(u>=0){const L=Math.min(60,u*22);for(let i=0;i<L;i++){const px=x+6+i,py=y-4+Math.round(Math.sin(i*.3)*1)+Math.min(4,i*.2);R(px,py,1,2,'#f7f4ec')}}
  const j=mlAgo('jam',4);if(j>=0&&j<1.5&&Math.floor(j*6)%2)R(x-3,y-14,6,2,'#f7f4ec')}
function mlBasket(t){const {x,y}=MLBASK;mlBox(x-6,y-6,12,6,'#c8945a','#e0b070');for(let i=-5;i<6;i+=2)R(x+i,y-5,1,5,'#a8743a');R(x-4,y-9,3,3,'#f7f4ec');R(x+1,y-8,3,2,'#ffe2a8')}
function mlSack(t){const {x,y}=MLSACK,w=mlAgo('sack',.7)>=0?Math.round(Math.sin(T*30)):0;R(x-6+w,y-10,12,10,'#b8202a');R(x-4+w,y-12,8,2,'#d8303a');R(x-1+w,y-13,2,2,'#f0c64a');R(x-6+w,y-10,1,10,'#8a1a20')}
function mlBowl(t){const {x,y}=MLBOWL;R(x-5,y,10,2,'#e8e4dc');R(x-4,y+2,8,1,'#c8c4bc');for(const [dx,dy] of [[-3,-1],[0,-2],[3,-1],[-1,0],[2,0]])R(x+dx,y+dy,2,2,'#ff9a2a');
  if(mlAgo('peel',2)>=0)for(let i=0;i<4;i++)R(x-6+i*4,y-4-Math.round(mlAgo('peel',2)*4)+i%2,1,1,'#ff9a2a')}
function mlCactus(t){const {x,y}=MLCACT,g=mlAgo('cactus',3)>=0,b=mlS().bloom;R(x-3,y-2,6,3,'#c8743a');R(x-1,y-9,3,7,'#3c8a48');R(x-3,y-7,2,3,'#3c8a48');R(x+2,y-6,2,3,'#3c8a48');
  if(g)for(const [dx,dy] of [[-2,-9],[2,-8],[-4,-7],[4,-6],[0,-10]])R(x+dx,y+dy,1,1,'#fff6c2');if(b){R(x-1,y-12,3,2,'#ff8fd1');R(x,y-13,1,1,'#ffd166')}}
function mlDiplomas(t){MLDIP.forEach((d,i)=>{const flip=i===0&&mlAgo('dip',4)>=0;mlBox(d.x,d.y,14,11,'#c9a24a');R(d.x+1,d.y+1,12,9,'#f7f4ec');
  if(i===1&&mlS().photo){R(d.x+1,d.y+1,12,9,'#2a3a5a');for(let k=0;k<5;k++){R(d.x+2+k*2,d.y+5,1,3,BUL[k]);R(d.x+2+k*2,d.y+3,1,2,'#f2c6a0')}return}
  if(flip){R(d.x+3,d.y+7,8,1,'#8a8e98');R(d.x+5,d.y+3,4,2,'#e8414f')}else{R(d.x+3,d.y+3,8,1,'#8a8e98');R(d.x+5,d.y+6,4,2,'#e8414f')}})}
function mlKpi(t){const {x,y,w,h}=MLKPI,u=mlAgo('kpi',2),r=mlAgo('rally',4);mlBox(x,y,w,h,'#1a1430','#3a3450');
  const v=[4.9,98,12];for(let i=0;i<3;i++){const ww=u>=0&&Math.floor(u*5+i)%2?2:Math.round(3+(i+1)*2+(r>=0?Math.min(1,r)*3:0));R(x+2,y+3+i*5,ww+4,3,['#6fdc8c','#7bdff2','#f0c64a'][i])}
  if(r>=0){const k=Math.min(1,r/2);for(let i=0;i<6;i++)R(x+3+i*2,y+h-3-Math.round(i*k*2),1,1,'#6fdc8c');R(x+w-3,y+h-15*k,2,2,'#6fdc8c')}}
function mlRouter(t){const {x,y}=MLROUTER,off=mlAgo('outage',7)>=0&&mlAgo('outage',7)<5;mlBox(x-6,y,12,4,'#1a1a20','#3a3a44');R(x-5,y-4,1,4,'#2a2a30');R(x+4,y-4,1,4,'#2a2a30');
  for(let i=0;i<3;i++)R(x-3+i*3,y+2,1,1,off?'#4a2020':Math.floor(t*4+i)%2?'#6fdc8c':'#2a6a3a')}
function mlChest(t){const {x,y}=MLCHEST,o=mlAgo('chest',3)>=0;R(x-6,y-3,12,4,'#6a3a1a');R(x-6,y-3,12,1,'#8a5a2a');R(x-1,y-2,2,2,'#c9a24a');if(o){R(x-5,y-6,10,3,'#4a2a10');R(x-2,y-9,4,3,'#f7f4ec')}}
// the robot vacuum: drives a loop on the free floor, hides under the sofa on a click, spins on a double click
const MLVAC=[[112,212],[300,212],[302,188],[140,188]];
function mlVacStep(dt){const v=ML.vac;if(T-v.hide<4){const p=T-v.hide<2.5?{x:150,y:150}:{x:140,y:188};const dx=p.x-v.x,dy=p.y-v.y,d=Math.hypot(dx,dy);if(d>1){v.x+=dx/d*Math.min(d,70*dt);v.y+=dy/d*Math.min(d,70*dt)}return}
  if(T-v.spin<2)return;const p=MLVAC[v.i];const dx=p[0]-v.x,dy=p[1]-v.y,d=Math.hypot(dx,dy);if(d<1.5){v.i=(v.i+1)%MLVAC.length;return}v.x+=dx/d*Math.min(d,16*dt);v.y+=dy/d*Math.min(d,16*dt);v.dir=dx>=0?1:-1}
function mlVac(t){const v=ML.vac;if(T-v.hide>1&&T-v.hide<3.2)return;const x=Math.round(v.x),y=Math.round(v.y),sp=T-v.spin<2?T*20:0;S.globalAlpha=.25;R(x-5,y,11,1,'#000');S.globalAlpha=1;
  R(x-5,y-3,11,3,'#2a2e38');R(x-4,y-4,9,1,'#4a4e58');R(x-1,y-4,3,1,'#7bdff2');R(x+Math.round(Math.cos(sp)*4),y-2,1,1,'#e8414f')}

/* ---------- floating effects (cards, flying things, overlays) ---------- */
function mlFly(x0,y0,x1,y1,d,draw,done){mlS().fx.push({x0,y0,x1,y1,t0:T,d,draw,done})}
function mlFx(t){const M=mlS();M.fx=M.fx.filter(f=>{const u=(T-f.t0)/f.d;if(u>=1){if(f.done)f.done();return false}const x=lerp(f.x0,f.x1,u),y=lerp(f.y0,f.y1,u)-Math.sin(u*Math.PI)*16;f.draw(Math.round(x),Math.round(y),u);return true});
  if(M.cards&&T<M.cards.until)for(const [e,v] of M.cards.list){if(e.out)continue;const h=mlHead(e);R(h.x-3,h.y-9,7,7,'#ffffff');R(h.x-3,h.y-9,7,1,'#d8d2c4');signText(String(v),h.x-2,h.y-8,v>=5?'#2e8a48':v>=4?'#c8901a':'#c8202c',5,5,800)}
  if(M.hats)for(const e of mlAll()){const h=mlHead(e);if(e===M.hats.deer){R(h.x-4,h.y-3,1,3,'#8a5a2a');R(h.x+3,h.y-3,1,3,'#8a5a2a');R(h.x-5,h.y-4,1,1,'#8a5a2a');R(h.x+4,h.y-4,1,1,'#8a5a2a')}else{R(h.x-3,h.y-1,7,2,'#c8202c');R(h.x-1,h.y-3,4,2,'#c8202c');R(h.x+2,h.y-4,2,2,'#ffffff');R(h.x-3,h.y+1,7,1,'#ffffff')}}
  if(T-M.flash<.35){S.globalAlpha=1-(T-M.flash)/.35;R(0,0,W,H,'#ffffff');S.globalAlpha=1}
  if(M.cat){const u=(T-M.cat.t0)/2.4;if(u>=1)M.cat=null;else{const x=Math.round(lerp(MLCOF.x,RDOOR.x,u)),y=Math.round(lerp(MLCOF.y+8,RDOOR.y,u)),k=Math.floor(T*12)%2;R(x-4,y-5,8,4,'#2a2a30');R(x+3,y-7,3,3,'#2a2a30');R(x+3,y-8,1,1,'#2a2a30');R(x+5,y-8,1,1,'#2a2a30');R(x-6,y-6,2,1,'#2a2a30');R(x-3,y-1,1,1+k,'#2a2a30');R(x+2,y-1,1,2-k,'#2a2a30');R(x+5,y-5,2,2,'#f7f4ec')}}
  // a big counter / chart / call over the table
  const q=M.queue;if(q&&T<q.end){const u=T-q.t0,n=u<2?Math.round(12+u/2*87):Math.max(0,Math.round(99-(u-2)/4*99)),x=184,y=128;R(x,y,26,12,n>0?'#c8202c':'#2e8a48');signText(n>=99?'99+':String(n),x+2,y+2,'#ffffff',22,8,800)}
  const rp=M.report;if(rp&&T<rp.end){const u=T-rp.t0;[['CSAT',.8,'#6fdc8c'],['FRT',.6,'#7bdff2'],['Тікети',.9,'#f0c64a']].forEach(([l,h,c],i)=>{let k=Math.min(1,u/1.2)*h;if(i===1&&u>2&&u<3.2)k*=Math.max(.15,1-(u-2)*2);if(i===1&&u>=3.2)k=h*Math.min(1,.15+(u-3.2)*1.5);
      const bx=168+i*22,bh=Math.round(k*30);S.globalAlpha=.85;R(bx,152-bh,14,bh,c);R(bx+14,154-bh,3,bh,shade(c,-.3));R(bx,152-bh,14,1,shade(c,.3));S.globalAlpha=1;signText(l,bx-2,154,'#ffffff',18,5,700)})}
  const pr=M.pres;if(pr&&T<pr.end){const u=T-pr.t0,x=164,y=118;R(x,y,70,36,'#f7f4ec');R(x,y,70,2,'#3a6fd0');const k=Math.min(1,u/2);for(let i=0;i<20;i++){const px=x+6+i*3,py=y+30-Math.round(i*k*1.2)-Math.round(Math.sin(i)*1.5);R(px,py,2,2,'#3a6fd0')}if(u>2.2)signText('Дякую! 🎄',x+6,y+5,'#1a1430',40,7,800)}
  const cl=M.call;if(cl&&T<cl.end){const x=196,y=120;R(x,y,48,32,'#1a1430');const fc=['#f2c6a0','#e0b080','#c89060','#f2d6b0'];for(let i=0;i<4;i++){const tx=x+2+(i%2)*23,ty=y+2+Math.floor(i/2)*15;R(tx,ty,21,13,'#2a3a5a');R(tx+8,ty+3,5,5,fc[i]);R(tx+8,ty+2,5,2,['#5a3a2a','#2a1a10','#c8a040','#8a3a2a'][i]);R(tx+7,ty+9,7,4,BUL[i]);
      if(i===0){R(tx+16,ty+1,4,3,'#c8202c')}if(i===1&&Math.floor(T*2)%2){R(tx+3,ty+6,4,4,'#8a8e98')}if(i===2&&Math.floor(T*1.5)%2)R(tx+10,ty+7,1,1,'#1a1430')}}
  // snowballs
  M.snow=M.snow.filter(b=>{const u=(T-b.t0)/.7;if(u>=1){if(!b.hit){b.hit=1;snowSnd.hit('body');for(let i=0;i<5;i++)fwPuff(b.x1,b.y1)}return false}const x=lerp(b.x0,b.x1,u),y=lerp(b.y0,b.y1,u)-Math.sin(u*Math.PI)*12;R(Math.round(x)-1,Math.round(y)-1,3,3,'#ffffff');return true});
  M.puff=(M.puff||[]).filter(p=>{const u=(T-p.t0)/.5;if(u>=1)return false;S.globalAlpha=1-u;R(Math.round(p.x+p.vx*u),Math.round(p.y+p.vy*u),1,1,'#eaf6ff');S.globalAlpha=1;return true});
  // clock racing (the endless meeting)
  if(mlAgo('clock',6)>=0){const u=mlAgo('clock',6),a=u*u*6,cx=282,cy=62;for(let i=0;i<5;i++)R(cx+Math.round(Math.sin(a)*i),cy-Math.round(Math.cos(a)*i),1,1,'#1a1430');S.globalAlpha=.25*Math.abs(Math.sin(u*2));R(84,38,64,56,'#0a0a30');S.globalAlpha=1}}
function fwPuff(x,y){const M=mlS();M.puff=M.puff||[];M.puff.push({x,y,vx:(Math.random()-.5)*10,vy:(Math.random()-.5)*10,t0:T})}

/* ---------- laptops ---------- */
const MLTICK=['Мій пес з\'їв навушники 🎧','Повернути гроші за ялинку?','Чому собака не слухає кота?','Песик вивчив «сидіти», а я ні 😅','Можна курс для хом\'ячка?'],MLCHAT=['хто взяв мою зарядку?','стендап перенесли','🎉🎉🎉','ок','кава є?','мітинг через 5 хв'];
function mlLaptops(t){if(typeof mkLaptopsAway==='function'&&mkLaptopsAway())return;const L=ML.lap,upd=T-L.upd<4;
  MLLAP.forEach((lx,i)=>{const x=lx+1,y=161;if(T-L.dead[i]<6){R(x,y,10,4,'#0a0a10');return}
    if(upd){R(x,y,10,4,'#1f5fd0');const p=T-L.upd<3.3?Math.min(3,Math.floor((T-L.upd)*.5)+1):100;R(x+1,y+3,Math.round(8*p/100)||1,1,'#ffffff');return}
    if(mlAgo('outage',7)>=0&&mlAgo('outage',7)<5){R(x,y,10,4,'#2a0a10');R(x+4,y+1,2,2,'#f2efe8');return}
    if(i===0&&mlAgo('storm',6)>=0){R(x,y,10,4,Math.floor(T*4)%2?'#c8202c':'#5a1a20');return}
    if(i===1){const c=L.ch[1]%4;R(x,y,10,4,'#f7f4ec');if(c===0)for(let k=0;k<4;k++)R(x+1+k*2,y+3-k%3,1,1+k%3,'#3a6fd0');else if(c===1)for(let k=0;k<8;k++)R(x+1+k,y+2-Math.round(Math.sin(k*.8)),1,1,'#c8202c');else if(c===2){R(x+3,y,4,4,'#f0c64a');R(x+5,y,2,2,'#6fdc8c')}else{R(x+2,y+1,6,3,'#c8945a');R(x+2,y+1,6,1,'#f0c64a')}}
    if(i===2&&mlAgo('msg2',1.5)>=0){R(x+1,y+1,7,2,'#6fdc8c')}})}
function mlLapClick(i){const L=ML.lap;if(typeof mkLaptopsAway==='function'&&mkLaptopsAway())return;mlTap('lap'+i,()=>mlLapOne(i),()=>mlLapTwo(i))}
function mlLapOne(i){const L=ML.lap,lx=MLLAP[i];
  // 5 clicks on the same laptop = flat battery; one of each laptop in a row = an update on all three
  L.cnt[i]=T-L.last[i]<6?L.cnt[i]+1:1;L.last[i]=T;L.seq=L.seq.filter(s=>T-s.t<3);L.seq.push({i,t:T});
  if(L.cnt[i]>=5&&T-L.dead[i]>6){L.cnt[i]=0;L.dead[i]=T;mlT(220,.3,'sine',.05);mlSay('lap','🪫 Батарея сіла!',lx+6,150,1.6);const e=mlPick(lx,190);if(e)mlGo(e,lx+6,190,{face:-1,dur:1.6,pose:'give',at:()=>mlSayE(e,'Тримай, у мене є зарядка! 🔌'),done:()=>{L.dead[i]=T-6}});else mlLater(3,()=>{L.dead[i]=T-6});return}
  if(new Set(L.seq.map(s=>s.i)).size===3&&T-L.upd>5){L.seq=[];L.upd=T;mlSay('lap','Встановлюємо оновлення… 1%',196,146,2);for(const e of mlAll().slice(0,2))mlSayE(e,'Ну ні!! 😱',1.4);mlLater(3.4,()=>mlSay('lap','100% — все працює 😌',196,146,1.8));return}
  mlT(1400+i*200,.04,'square',.025);
  if(i===0)mlSay('lap','🎫 '+pickOne(MLTICK),lx+6,150,2.2);
  else if(i===1){L.ch[1]++;mlSay('lap',['📊 Стовпчики','📈 Лінія','🥧 Пиріг','🥧 …справжній пиріг!'][L.ch[1]%4],lx+6,150,1.4)}
  else{mlS().st.msg2=T;mlSay('lap','💬 '+pickOne(MLCHAT),lx+6,150,1.8)}}
function mlLapTwo(i){const M=mlS(),lx=MLLAP[i];if(mlBusy())return;
  if(i===0){if(!mlRun('storm',6))return;M.queue={t0:T,end:T+6.5};mlT(880,.2,'square',.04);mlT(880,.2,'square',.04,.3);const e=mlPick(lx,190);if(e)mlGo(e,lx+6,190,{face:-1,dur:4.5,pose:'tap',at:()=>mlSayE(e,'Тікет-шквал! Тримаймось 🎧')});
    mlLater(6,()=>{mlSay('lap','Inbox Zero! 🏆',196,124,2);for(let k=0;k<8;k++)mlFly(lx+6,150,lx-20+k*7,100,.9,(x,y,u)=>{S.globalAlpha=1-u;R(x,y,2,2,'#ffd166');S.globalAlpha=1})});return}
  if(i===1){if(!mlRun('pres',7))return;const e=mlE('Anastasiia')&&mlFree(mlE('Anastasiia'))?mlE('Anastasiia'):mlPick(lx,190);M.pres={t0:T,end:T+6};if(e)mlGo(e,lx+6,190,{face:-1,dur:5,pose:'give',at:()=>mlSayE(e,'Отже, наші результати…')});
    mlLater(2.4,()=>{for(const p of mlAll()){if(p!==e)p.waveT=T}sfxSafe('chime')});mlLater(4,()=>{const q=mlAll().find(p=>p!==e);if(q)mlSayE(q,'А премія буде? 😏',1.8)});return}
  if(!mlRun('call',7))return;M.call={t0:T,end:T+6};mlT(880,.12,'sine',.05);mlT(988,.12,'sine',.05,.2);const e=mlPick(lx,190);if(e)mlGo(e,lx+6,190,{face:-1,dur:4.6,pose:'idle',at:()=>mlSayE(e,'Вас не чути! 🔇',1.6)});
  mlLater(2.2,()=>mlSay('call','🐈 (кіт у камері)',220,116,1.4));mlLater(4.4,()=>{if(e)mlSayE(e,'Бачимось на стендапі 👋',1.6)})}

/* ---------- people's own scenes ---------- */
// Sophia
function mlSophia(e){const k=mlNext('Sophia');if(k%2){if(!mlRun('sched',8))return;mlGo(e,232,152,{face:-1,dur:5.5,pose:'lookup',at:()=>{mlSayE(e,'Так, графік змін… 🗓️');M_sched()}})}
  else{mlSayE(e,'Де мій ноутбук?! 😱');mlGo(e,100,152,{face:-1,dur:.9,pose:'lookup',done:()=>mlSayE(e,'Під диваном нема…'),end:()=>{if(!mlOwn())return;mlGo(e,240,152,{face:1,dur:1,pose:'lookup',done:()=>mlSayE(e,'Може біля кави?'),end:()=>{if(mlOwn())mlSayE(e,'Ой… він у мене під пахвою 🙈',2.2)}})}})}}
function M_sched(){const M=mlS();M.sched={t0:T,end:T+6};mlLater(2,()=>{const q=mlAll()[Math.floor(Math.random()*mlAll().length)];if(q)mlSayE(q,'А можна мені вихідний 31-го? 🥺',2)});mlLater(4.6,()=>{burst(204,80);mlSay('sched','Графік готовий… до наступного запиту 😅',204,60,2.2)})}
function mlSchedDraw(t){const s=mlS().sched;if(!s||T>s.end)return;const u=T-s.t0,x=158,y=66;R(x,y,92,38,'#f7f4ec');for(let r=0;r<5;r++)R(x,y+6+r*6,92,1,'#d8d2c4');for(let c=0;c<7;c++)R(x+12+c*11,y,1,38,'#d8d2c4');
  for(let r=0;r<5;r++)for(let c=0;c<3;c++){const sh=u>2&&u<4?Math.round(Math.sin(T*8+r+c)*6):0,cx=x+14+((r*3+c*2)%7)*11+sh;R(cx,y+7+r*6,9,4,BUL[(r+c)%5])}}
// Melissa
function mlMelissa(e){const k=mlNext('Melissa');if(k%2){if(!mlRun('fire',8))return;const M=mlS();M.queue={t0:T,end:T+6.5};mlSayE(e,'Всі на чати! 🚨',2);mlT(660,.15,'square',.05);mlT(660,.15,'square',.05,.3);
    mlFreeAll().slice(0,4).forEach((p,i)=>mlGo(p,MLDESK[i][0],MLDESK[i][1],{face:-1,dur:4.6,pose:'tap'}));mlLater(6.2,()=>mlSay('fire','Черга нуль! 🎉',196,122,2))}
  else{if(!mlRun('meet',7))return;mlS().st.clock=T;mlSayE(e,'Ще 5 хвилин… 📞',1.6);mlLater(2,()=>mlSayE(e,'Ще 5 хвилин… 😩',1.6));mlLater(4,()=>mlSayE(e,'Ще буквально 5…',1.4));mlLater(5.8,()=>mlSayE(e,'Ок, давайте follow-up 🙃',2))}}
// Anna
function mlAnna(e){const k=mlNext('Anna');if(k%2){const q=mlPick(190,194,[e]);if(!q){mlSayE(e,'Нема з ким 1:1 🙂');return}const M=mlS();
    mlGo(e,176,192,{face:1,dur:5.5,pose:'give',at:()=>{mlSayE(e,'Покажи свій чат 💬');M.coach={t0:T,end:T+6}},done:()=>mlSayE(e,'Чудово! Ще трохи емпатії 💛')});
    mlGo(q,200,192,{face:-1,dur:5.2,pose:'idle',done:()=>{q.waveT=T;e.waveT=T;mlSay('hi5','✋ Дай п\'ять!',188,150,1.4)}})}
  else{mlGo(e,166,206,{face:1,dur:3.6,pose:(e,u)=>u<2.8?'thumb':'lieB',lift:6,at:()=>{mlSayE(e,'Ми — найкращий сапорт! 💪',2.2);mlLater(1.2,()=>{for(const p of mlAll())if(p!==e)p.waveT=T})},done:()=>{mlSay('slip','Ой! 😅 — Тримаємо!',166,170,1.6)}})}}
function mlCoachDraw(){const c=mlS().coach;if(!c||T>c.end)return;const u=T-c.t0,x=184,y=150,k=Math.min(1,u/4);R(x,y,16,10,'#f7f4ec');R(x+2,y+7,3,2,'#c8202c');R(x+7,y+8-Math.round(k*5),3,1+Math.round(k*5),'#6fdc8c');R(x+12,y+3,3,6,'#6fdc8c')}
// Anastasiia
function mlAnast(e){const k=mlNext('Anastasiia');if(k%2){if(!mlRun('report',7))return;const M=mlS();mlGo(e,196,190,{face:-1,dur:5,pose:'give',at:()=>{M.report={t0:T,end:T+5.5};mlSayE(e,'Звіт тижня 📊')}});
    mlLater(2.4,()=>{for(const p of mlAll())if(p!==e)mlSayE(p,'😨',1)});mlLater(3.6,()=>mlSayE(e,'Це просто Новий рік у даних. Фух 📊',2))}
  else{mlGo(e,118,196,{face:1,dur:4.6,pose:'thumb',at:()=>mlSayE(e,'Дихаємо… 🧘‍♀️',2),hold:(e,t,ph)=>{if(ph==='do')R(Math.round(e.x)-9,Math.round(e.y),18,1,'#b388ff')}});
    const q=mlPick(140,196,[e]);if(q)mlGo(q,138,196,{face:-1,dur:3.6,pose:(e,u)=>u<2.4?'thumb':'lieB',done:()=>mlSayE(q,'Я теж так можу… ой 😵',1.6)})}}
// April: the Odesa market (her other 2-tap scene, the first is the blackout)
const MLODESA=['Шо ви хочете, це Одеса 🌊','Світло дали? Ні? Ну ладно 🕯️','Я вас умоляю 😌','Не делайте мне нервы 🙄','Бички? Ні, мандарини 🍊'];
/* April's tangerines (23.12, owner): the basket stands outside, right behind the door. April walks to the door, it opens,
   she takes tangerines from the basket, the door closes behind her, then she hands them out. The basket is seen whenever the door is open. */
const MLMAND={x:31,y:170,took:-99};
function mlMandBasket(t){if(!ROOM||(ROOM.door||0)<.85)return;const a=Math.min(1,((ROOM.door||0)-.85)/.12),{x,y}=MLMAND,few=T-MLMAND.took<90;S.globalAlpha=a;
  S.globalAlpha=a*.3;R(x-6,y,12,2,'#7a8aa8');S.globalAlpha=a;R(x-5,y-5,10,5,'#b07a42');R(x-5,y-5,10,1,'#d6a060');R(x-5,y-3,10,1,'#8a5a2c');R(x-4,y-9,1,4,'#8a5a2c');R(x+3,y-9,1,4,'#8a5a2c');R(x-4,y-10,8,1,'#8a5a2c');
  const M=few?[[-2,-6]]:[[-3,-6],[0,-7],[2,-6],[-1,-6],[1,-8]];for(const [dx,dy] of M){R(x+dx,y+dy,2,2,'#ff9a2a');R(x+dx,y+dy,1,1,'#ffc06a')}if(!few)R(x,y-8,1,1,'#3c8a48');S.globalAlpha=1}
MGRFURN.push({y:150,draw:t=>{if(mlOwn())mlMandBasket(t)}});
const mlBox3=(e)=>{const x=Math.round(e.x)+((e.dir||1)<0?-9:5),y=Math.round(e.y)-12;R(x,y,6,4,'#c8945a');R(x+1,y-1,2,2,'#ff9a2a');R(x+3,y-1,2,2,'#ff9a2a')};
function mlMarket(e){if(mlBusy()||!mlFree(e))return;mlSayE(e,'Зараз принесу мандаринки 🍊');
  let got=0;mlGo(e,RDOOR.x+12,RDOOR.y+2,{face:-1,dur:2.6,pose:(e,u)=>u>.5&&u<1.3?'give':'idle',at:()=>{ROOM.doorUntil=T+2.1;if(typeof sfx!=='undefined'&&sfx.click)sfx.click();
      mlLater(.9,()=>{got=1;MLMAND.took=T;mlT(660,.06,'triangle',.03)})},hold:(e,t,ph)=>{if(got)mlBox3(e)},end:()=>{{if(!mlOwn()||!mlFree(e))return;mlGo(e,196,190,{face:-1,dur:3,pose:'give',hold:(e,t,ph)=>mlBox3(e),
    at:()=>{mlSayE(e,'Ну шо, хто буде? 🍊',2);mlMandAll(e)}})}}})}
function mlMandAll(from){mlAll().forEach((p,i)=>{if(p===from)return;const h=mlHead(p),f=from?mlHead(from):{x:MLBOWL.x,y:MLBOWL.y};mlLater2(()=>{mlFly(f.x,f.y+10,h.x,h.y+8,.7,(x,y)=>{R(x-1,y-1,3,3,'#ff9a2a');R(x,y-2,1,1,'#3c8a48')},()=>mlSayE(p,'🍊',1.2))},i*250)})}
function mlPersonTwo(e){if(mlBusy()||!mlFree(e)){mlSayE(e,'Зараз не до того 🙂',1.4);return}const n=e.a.name;if(n==='Sophia')mlSophia(e);else if(n==='Melissa')mlMelissa(e);else if(n==='Anna')mlAnna(e);else if(n==='Anastasiia')mlAnast(e)}

/* ---------- shared scenes ---------- */
function mlStandup(){if(mlBusy()||!mlRun('standup',14))return;const P=mlFreeAll().slice(0,MLCIRCLE.length),L=['Вчора — 120 тікетів','Сьогодні — графік 🗓️','Блокерів нема… крім кави ☕','Я на 1:1 цілий день','Плюс до всього вище 👍','Все за планом ✅'];
  mlSay('su','Стендап! ⏰',282,48,1.6);P.forEach((p,i)=>{const [x,y]=MLCIRCLE[i];mlGo(p,x,y,{face:x<278?1:-1,dur:3+P.length*1.3,sp:62,pose:'idle'});mlLater((2600+i*1300)/1000,()=>{mlSayE(p,L[i%L.length],1.4)})})}
function mlSanta(){if(mlBusy()||!mlRun('santa',12))return;const G=['Кружка «Я пережила пік» ☕','Нескінченна кава ♾️','Тиша в чатах 🤫','Шкарпетки з лапками 🧦','Сертифікат на вихідний 🎫','Плед-обіймашка 🧣'];
  mlS().st.sack=T;mlSay('santa','🎅 Таємний Санта!',MLSACK.x,MLSACK.y-24,1.6);mlAll().forEach((p,i)=>mlLater2(()=>{const h=mlHead(p);mlFly(MLSACK.x,MLSACK.y-10,h.x,h.y+6,.8,(x,y)=>{R(x-2,y-2,5,4,BUL[i%5]);R(x,y-2,1,4,'#ffffff')},()=>{mlSayE(p,G[i%G.length],1.8);p.waveT=T})},800+i*900))}
function mlCalib(){if(mlBusy()||!mlRun('calib',8))return;const M=mlS();M.cards={until:T+5,list:mlAll().map(p=>[p,3+Math.floor(Math.random()*3)])};mlSay('cal','Калібрування: скільки ставимо? 🤔',300,60,2);
  mlLater(2.2,()=>{const p=mlAll()[0];if(p)mlSayE(p,'Апеляція! ⚖️',1.8)});mlLater(4,()=>{const p=mlAll()[1];if(p)mlSayE(p,'Ок, ставимо 4 🤝',1.6)})}
function mlOutage(){if(mlBusy()||!mlRun('outage',7))return;mlSay('out','Zendesk не відповідає 💀',196,146,2);for(const p of mlAll().slice(0,3))mlLater((300)/1000,()=>{mlSayE(p,'😱',1)});
  const e=mlPick(MLROUTER.x,152);if(e)mlGo(e,MLROUTER.x,152,{face:-1,dur:2,pose:'lookup',at:()=>mlSayE(e,'Перезавантажую роутер 🔌')});mlLater(5,()=>mlSay('out','Все працює ✅',196,146,1.8))}
function mlKaraoke(){if(mlBusy()||!mlRun('karaoke',10))return;const P=mlAll(),N=[523,587,659,698,784,880];mlSay('kar','🎤 Караоке!',137,70,1.6);
  P.forEach((p,i)=>mlLater2(()=>{mlSayE(p,'🎵 Ла-ла-ла',1.2);mlT(N[i%N.length],.3,'triangle',.05);mlT(N[i%N.length]*1.25,.3,'triangle',.04,.32)},600+i*1000));
  mlLater2(()=>{for(const p of P)mlSayE(p,'🎶 З Новим роком! 🎶',1.8);[523,659,784].forEach(f=>mlT(f,.8,'triangle',.04))},800+P.length*1000)}
function mlPhoto(){if(mlBusy()||!mlRun('photo',12))return;const M=mlS(),P=mlFreeAll(),spots=[[252,170],[268,172],[300,172],[316,172],[258,184],[276,186],[294,186],[312,186]];
  M.hats={deer:P[Math.floor(Math.random()*P.length)]};mlSay('ph','Командне фото! 📸',284,120,1.8);P.forEach((p,i)=>{const [x,y]=spots[i%spots.length];mlGo(p,x,y,{face:1,dur:3.2,pose:'thumb',sp:64})});
  mlLater(4.2,()=>{M.flash=T;mlT(1760,.08,'square',.04);mlSay('ph','Клац! ✨',284,120,1.4)});mlLater(5.2,()=>{M.photo=true});mlLater(9,()=>{M.hats=false})}
function mlSnowFight(){if(mlBusy()||!mlRun('snowfight',8))return;const P=mlAll();if(P.length<2)return;mlSay('snow','Хто відчинив вікно?! ❄️',116,60,1.6);
  const throw1=(a,b,d)=>mlLater2(()=>{const ha=a?mlHead(a):{x:116,y:80},hb=mlHead(b);mlS().snow.push({x0:ha.x,y0:ha.y+8,x1:hb.x,y1:hb.y+8,t0:T});snowSnd.throw();mlLater((700)/1000,()=>{{mlSayE(b,pickOne(['Ай! ❄️','Ах ти ж! 😂','Тримай здачі!']),1);b.waveT=T}})},d*1000);
  throw1(null,P[0],.2);for(let i=0;i<7;i++){const a=P[i%P.length],b=P[(i*3+1)%P.length];if(a!==b)throw1(a,b,1+i*.7)}}
function mlYogurt(){if(mlBusy()||!mlRun('yog',7))return;const M=mlS();M.st.fridge=T;M.yog=true;mlSay('yog','Хто з\'їв мій йогурт?! 🥛',MLCOF.x,MLCOF.y-30,2);for(const p of mlAll())mlLater((600)/1000,()=>{mlSayE(p,'❓',1.6)});
  mlLater(2.6,()=>{M.cat={t0:T};mlSay('cat','Мяу 🐈',MLCOF.x-30,MLCOF.y-10,1.4)});mlLater(5,()=>{M.yog=false})}
function mlCoffeeQueue(){if(mlBusy()||!mlRun('cq',10))return;const Q=[[238,150],[250,156],[256,168],[262,180]];mlS().st.coffee=T;mlSay('cof','Кава! ☕',MLCOF.x,MLCOF.y-34,1.4);
  mlFreeAll().slice(0,4).forEach((p,i)=>mlGo(p,Q[i][0],Q[i][1],{face:-1,dur:3+i*.4,pose:i===0?'cup':'idle',sp:62,at:()=>{if(i===0)mlSayE(p,'Я перша! ☕',1.4);else if(i===3)mlSayE(p,'Довга черга… 😴',1.4)}}))}
function mlMonthClosed(two){mlT(1568,.5,'sine',.06);mlT(2093,.5,'sine',.04,.05);mlSay('bell','Закрили місяць! 🔔',240,146,1.8);for(const p of mlAll())p.waveT=T;
  if(two)for(const p of mlAll()){const h=mlHead(p);mlSay('d-'+p.a.name,pickOne(['💃','🕺','🎉']),h.x,h.y-6,2)}}

/* ---------- clicks on things ---------- */
function mlVacClick(){mlTap('vac',()=>{ML.vac.hide=T;mlT(1200,.08,'square',.03);mlSay('vac','Біп-біп! 🤖',ML.vac.x,ML.vac.y-14,1.2)},()=>{ML.vac.spin=T;mlT(900,.4,'sine',.03);mlSay('vac','💃🤖',ML.vac.x,ML.vac.y-14,1.4)})}
const mlVacHit=(x,y)=>Math.abs(x-ML.vac.x)<=7&&y>=ML.vac.y-6&&y<=ML.vac.y+2;
function mlSafeClick(){mlTap('safe',()=>{mlS().st.dial=T;mlT(2400,.03,'square',.03);mlSay('safe','Код? 🔒',MLSAFE.x,MLSAFE.y-22,1.2)},()=>{const M=mlS();M.safe++;const code=M.safe%3===0?'2027':String(1000+Math.floor(Math.random()*9000));
  mlSay('safe','🔢 '+code,MLSAFE.x,MLSAFE.y-22,1.2);if(code==='2027')mlLater(.8,()=>{M.st.safeopen=T;mlT(880,.2,'triangle',.04);mlSay('safe','Бюджет на 2027… одна монетка 🪙',MLSAFE.x+20,MLSAFE.y-30,2.2)});else mlT(200,.2,'square',.03)})}
function mlPrinterClick(){mlTap('prn',()=>{if(mlRun('print',5)){noise(2,.03,'bandpass',1400,2);mlSay('prn','Друкую… 🖨️',MLPRN.x,MLPRN.y-22,1.4)}},()=>{if(!mlRun('jam',4))return;mlT(160,.3,'square',.04);mlSay('prn','Зажувало! 🖨️',MLPRN.x,MLPRN.y-22,1.4);
  const e=mlPick(MLPRN.x+14,MLPRN.y+4);if(e)mlGo(e,MLPRN.x+14,MLPRN.y+4,{face:-1,dur:1.8,pose:'give',done:()=>mlSayE(e,'Знову зажувало 🙄',1.6)})})}
function mlBasketClick(){mlTap('bask',()=>{const ok=Math.random()<.5;const h={x:MLBASK.x,y:MLBASK.y-8};mlFly(h.x,h.y,h.x+10,h.y-20,.7,(x,y)=>R(x-2,y-1,4,3,'#f7f4ec'));mlSay('bask',ok?'Відпустка схвалена ✅':'Відхилено 😬',MLBASK.x+6,MLBASK.y-26,1.6)},
  ()=>{mlSay('bask','Всі у відпустку! 🏝️',MLBASK.x+10,MLBASK.y-26,1.8);for(let i=0;i<10;i++)setTimeout(()=>{if(mlOwn())mlFly(MLBASK.x,MLBASK.y-8,40+Math.random()*300,80+Math.random()*60,1,(x,y,u)=>{S.globalAlpha=1-u*.6;R(x-2,y-1,4,3,'#f7f4ec');S.globalAlpha=1})},i*90)})}
function mlChestClick(){mlTap('chest',()=>{mlS().st.chest=T;mlT(300,.15,'triangle',.04);mlSay('chest','Скриня «Втрачені тікети» 📦',MLCHEST.x,MLCHEST.y-20,1.6)},()=>{mlS().st.chest=T;const e=mlPick(MLCHEST.x,152);
  if(e)mlGo(e,MLCHEST.x,154,{face:-1,dur:1.6,pose:'give',done:()=>mlSayE(e,'Тікет 2023 року?! Його ще хтось чекає?! 😱',2.4)});else mlSay('chest','Тікет 2023 року?! 😱',MLCHEST.x,MLCHEST.y-20,2)})}
function mlKpiClick(){mlTap('kpi',()=>{mlS().st.kpi=T;mlT(1200,.05,'square',.03)},()=>{mlS().st.rally=T;mlSay('kpi','KPI ростуть! 📈',MLKPI.x+8,MLKPI.y-6,1.8);[660,784,988].forEach((f,i)=>mlT(f,.12,'triangle',.04,i*.12))})}
function mlCactusClick(){mlTap('cactus',()=>{mlS().st.cactus=T;mlSay('cact','Колюче! 🌵',MLCACT.x,MLCACT.y-14,1.2)},()=>{mlS().bloom=!mlS().bloom;mlT(1320,.2,'sine',.04);mlSay('cact',mlS().bloom?'Розквіт! 🌸':'Відцвів 🌵',MLCACT.x,MLCACT.y-14,1.4)})}
function mlDipClick(){mlTap('dip',()=>{mlS().st.dip=T;mlSay('dip','«Найкращий менеджер місяця» 🙃',112,86,1.6)},mlPhoto)}
function mlCoffeeClick(x,y){if(y>=MLCOF.y-14){mlTap('fridge',()=>{mlS().st.fridge=T;mlS().yog=false;mlT(500,.08,'sine',.03)},mlYogurt);return}
  mlTap('coffee',()=>{if(mlRun('coffee',3)){noise(1.2,.03,'bandpass',900,1.5);mlSay('cof','☕',MLCOF.x,MLCOF.y-34,1.2)}},mlCoffeeQueue)}
function mlBowlClick(){mlTap('bowl',()=>{mlS().st.peel=T;mlSay('bowl','🍊',MLBOWL.x,MLBOWL.y-10,1)},()=>{mlSay('bowl','Мандаринова пауза 🍊',MLBOWL.x,MLBOWL.y-14,1.8);mlMandAll(null)})}
function mlSackClick(){mlTap('sack',()=>{mlS().st.sack=T;mlSay('santa','Хо-хо 🎅',MLSACK.x,MLSACK.y-22,1.2)},mlSanta)}
function mlBellDraw(){const x=240,y=163,u=mlAgo('bell',.6);R(x-2,y-3+(u>=0?Math.round(Math.sin(u*40)):0),4,3,'#f0c64a');R(x-1,y-4,2,1,'#c9a24a');R(x-3,y,6,1,'#8a6a2a')}
function mlBellClick(){mlTap('bell',()=>{mlS().st.bell=T;mlMonthClosed(false)},()=>{mlS().st.bell=T;mlMonthClosed(true)})}
function mlRouterClick(){mlTap('router',()=>{mlS().st.router=T;mlT(2000,.03,'square',.02)},mlOutage)}

/* ---------- hooks ---------- */
MGRFURN.push({y:-2,draw:t=>{mlS();mlDiplomas(t);mlKpi(t);mlRouter(t);mlCactus(t);mlSchedDraw(t)}},{y:MLCOF.y,draw:t=>mlCoffee(t)},{y:MLSAFE.y,draw:t=>mlSafe(t)},{y:MLPRN.y,draw:t=>mlPrinter(t)},{y:MLBASK.y,draw:t=>mlBasket(t)},
  {y:MLSACK.y,draw:t=>mlSack(t)},{y:178.5,draw:t=>{mlLaptops(t);mlBowl(t);mlBellDraw()}},{y:148.5,draw:t=>mlChest(t)},{get y(){return ML.vac.y},draw:t=>{if(mlOwn())mlVacStep(1/60);mlVac(t)}},{y:990,draw:t=>{mlFx(t);mlCoachDraw()}});
{const L=HOUSE_CLICKS.mgr;
  // the clock: 1× as before, 2× stand-up; the window: 1× weather, 2× snowball fight; the right chart: 1× lights, 2× calibration; the radio: 1× music, 2× karaoke
  const wrap=(match,two)=>{const c=L.find(match);if(!c)return;const o=c.on;c.on=(x,y)=>mlTap('w'+L.indexOf(c),()=>o(x,y),two)};
  wrap(c=>c.box&&c.box.join()==='272,52,292,72',mlStandup);wrap(c=>c.box&&c.box.join()==='84,38,148,94',mlSnowFight);wrap(c=>c.box&&c.box.join()==='326,60,362,120',mlCalib);
  if(typeof HMBOX!=='undefined')wrap(c=>c.box&&HMBOX.mgr&&c.box.join()===HMBOX.mgr.join(),mlKaraoke);
  L.unshift({hit:mlVacHit,on:mlVacClick},{box:[MLCOF.x-10,MLCOF.y-25,MLCOF.x+10,MLCOF.y+1],on:mlCoffeeClick},{box:[MLSAFE.x-8,MLSAFE.y-14,MLSAFE.x+8,MLSAFE.y+1],on:mlSafeClick},
    {box:[MLPRN.x-10,MLPRN.y-14,MLPRN.x+10,MLPRN.y+1],on:mlPrinterClick},{box:[MLBASK.x-7,MLBASK.y-10,MLBASK.x+7,MLBASK.y+1],on:mlBasketClick},{box:[MLSACK.x-7,MLSACK.y-14,MLSACK.x+7,MLSACK.y+1],on:mlSackClick},
    {box:[MLBOWL.x-6,MLBOWL.y-4,MLBOWL.x+6,MLBOWL.y+3],on:mlBowlClick},{box:[236,158,245,165],on:mlBellClick},{box:[MLCHEST.x-7,MLCHEST.y-7,MLCHEST.x+7,MLCHEST.y+2],on:mlChestClick},
    {box:[MLKPI.x,MLKPI.y,MLKPI.x+MLKPI.w,MLKPI.y+MLKPI.h],on:mlKpiClick},{box:[MLROUTER.x-7,MLROUTER.y-5,MLROUTER.x+7,MLROUTER.y+5],on:mlRouterClick},{box:[MLCACT.x-5,MLCACT.y-12,MLCACT.x+5,MLCACT.y+2],on:mlCactusClick},
    {box:[MLDIP[0].x,MLDIP[0].y,MLDIP[1].x+14,MLDIP[1].y+11],on:mlDipClick},...MLLAP.map((lx,i)=>({box:[lx-1,157,lx+13,168],on:()=>mlLapClick(i)})))}
{const p0=ROOMDEF.mgr.personClick;ROOMDEF.mgr.personClick=en=>{const n=en.a.name;if(!['Sophia','Melissa','Anna','Anastasiia'].includes(n))return p0?p0(en):false;
  mlTap('p-'+n,()=>{en.waveT=T;sfx.hello();const b=en.box;say(phraseFor(en.a),(b[0]+b[2])/2,b[1]-3)},()=>mlPersonTwo(en));return true}}

/* ---------- «Повітряна тривога» (22.12, owner's request, with April's consent) ----------
   April's third 2-tap scene (blackout → market → alarm). A siren wails (synthesised: a slow rising and falling wail, like the real signal),
   phones buzz «Повітряна тривога!», the room gets a soft slow red pulse; April calmly: «Тривога. Всі в коридор 🙏» — everybody walks to the door
   (the corridor) and waits there together; ~14 s later «Відбій ✅» (a soft chime), everybody goes back to their places. */
const MLDOOR=[[16,0],[26,-6],[26,7],[36,0],[38,-12],[18,12],[44,9],[46,-4]];
function mlSiren(d=9){if(!SND.on||!SND.ctx)return;const C=SND.ctx,t=C.currentTime,g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.07,t+1);g.gain.setValueAtTime(.07,t+d-1.5);g.gain.linearRampToValueAtTime(.0001,t+d);g.connect(SND.master);
  for(const [mul,type,v] of [[1,'sawtooth',.5],[1.5,'triangle',.5]]){const o=C.createOscillator(),og=C.createGain(),f=C.createBiquadFilter();o.type=type;f.type='lowpass';f.frequency.value=1800;og.gain.value=v;
    o.frequency.setValueAtTime(300*mul,t);for(let k=0;k<d;k+=4.5){o.frequency.linearRampToValueAtTime(720*mul,t+k+2.4);o.frequency.linearRampToValueAtTime(330*mul,t+k+4.5)}
    o.connect(f);f.connect(og);og.connect(g);o.start(t);o.stop(t+d+.1)}}
function mlAlarm(ap){if(mlBusy()||!mlRun('alarm',22))return;const M=mlS(),endAt=T+15;M.alarm={t0:T,end:endAt+3};mlSiren(10);
  for(const p of mlAll())mlLater(.4+Math.random()*.6,()=>mlSayE(p,'📱 Повітряна тривога!',1.6));
  mlLater(1.8,()=>mlSayE(ap,'Тривога! Всі під стіл 🙏',2.2));
  // everybody in the house hides — guests too, people busy with something else, and whoever walks in during the alert (23.12, owner)
  M.alarm.n=0;const grab=()=>{if(!mlOwn()||mlS().alarm!==M.alarm||T>endAt-2)return;for(const p of mlAll()){if(p.hd)continue;
      if(p.ovr||p.pil||p.er||p.party||p.pback){p.er=null;p.ovr=null;p.ovrDraw=null;p.pil=null;p.party=false;p.pback=null;p.hmov=false}
      mlHide(p,M.alarm.n++,endAt)}mlLater(.5,grab)};
  mlLater(2,grab);
  mlLater(9,()=>{const q=mlAll().find(p=>p!==ap);if(q)mlSayE(q,'Тримаємось 💛',1.6)});
  mlLater(15,()=>{mlSay('al','Відбій тривоги ✅',196,120,2.4);[660,880,1100].forEach((f,i)=>mlT(f,.35,'sine',.04,i*.18));mlLater(.8,()=>mlSayE(ap,'Все, повертаємось 🙂',1.8))})}
function mlAlarmDraw(){const a=mlS().alarm;if(!a||T>a.end)return;const u=T-a.t0,k=u<15?1:Math.max(0,1-(u-15)/3);S.globalAlpha=k*(.08+.06*(.5+.5*Math.sin(u*2.4)));R(0,0,W,H,'#c8202c');S.globalAlpha=1}
MGRFURN.push({y:991,draw:()=>mlAlarmDraw()});

// everybody hides under the meeting table (23.12, owner: on the floor / the rug, never inside the floor or the table):
// they walk to the table's front edge, get down on their bellies and crawl in under the tabletop — two rows lying ON the floor
// between the legs (the back row is drawn before the table, so the tabletop covers it; the front row lies right under the front edge);
// at the all-clear they crawl back out, get up and walk back to their places
const MLUNDER=[{x:176,y:183},{x:202,y:183},{x:228,y:183},{x:189,y:177.4},{x:215,y:177.4},{x:163,y:177.4}];
function mlHide(e,i,endAt){if(e.ovr||e.pil)return;const b=MLUNDER[i%MLUNDER.length],sl=i<MLUNDER.length?b:{x:b.x+12,y:b.y},ax=sl.x,ay=193;
  e.hd={sl,ax,ay,ph:'go',endAt,i};e.pil='hide';e.ovr=mlHideStep;e.ovrDraw=mlHideDraw;e.hmov=false;if(i%2===0)mlSayE(e,['Під стіл! 🙈','Швидше!','Посунься 😅'][i%3],1.2)}
function mlHideStep(e,dt){const h=e.hd;if(!h||!mlOwn()){mlHideFree(e);return}
  if(h.ph==='go'){if(hsWalk(e,h.ax,h.ay,dt,70)){h.ph='down';h.t0=T}return}
  e.hmov=false;
  if(h.ph==='down'){if(T-h.t0>.35){h.ph='in';h.t0=T}return}
  if(h.ph==='in'){const u=Math.min(1,(T-h.t0)/1.3);e.x=lerp(h.ax,h.sl.x,u);e.y=lerp(h.ay,h.sl.y,u);if(u>=1)h.ph='hid';return}
  if(h.ph==='hid'&&T>=h.endAt+h.i*.25){h.ph='out';h.t0=T;return}
  if(h.ph==='out'){const u=Math.min(1,(T-h.t0)/1.1);e.x=lerp(h.sl.x,h.ax,u);e.y=lerp(h.sl.y,h.ay,u);if(u>=1){h.ph='up';h.t0=T}return}
  if(h.ph==='up'&&T-h.t0>.35)mlHideFree(e)}
function mlHideFree(e){if(e.ovr===mlHideStep){e.ovr=null;e.ovrDraw=null;e.hmov=false;e.stT=null}if(e.pil==='hide')e.pil=null;e.hd=null}
// walking: drawn normally; getting down / up: crouched; crawling: on the belly, legs kicking; hidden: lying still on the floor
function mlHideDraw(e,t){const h=e.hd;if(!h)return;const x=Math.round(e.x),y=Math.round(e.y);
  if(h.ph==='go'){person(e.a,x,y,e.hmov?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?'walk':'idle',t);return}
  if(h.ph==='down'||h.ph==='up'){person(e.a,x,y,0,false,2,'duck',t);return}
  const crawl=h.ph==='in'||h.ph==='out';person(e.a,x,y,0,false,2,'lieF',crawl?t:(Math.floor(T*.7+h.i)%5===0?.07:0));
  // under the table they turn their faces to us
  if(h.ph==='hid'){const a=e.a,blink=Math.floor(T*1.3+h.i*.7)%7===0;R(x+6,y-6,6,6,a.skin);R(x+6,y-7,6,2,a.hair);R(x+6,y-5,1,2,a.hair);R(x+11,y-5,1,2,a.hair);
    R(x+7,y-4,1,blink?.5:1,'#2a1d14');R(x+10,y-4,1,blink?.5:1,'#2a1d14');R(x+8,y-2,2,1,'#b0504a')}}
{const e5=endRoom;endRoom=function(){if(ROOM)for(const e of ROOM.list)if(e.hd)mlHideFree(e);return e5.apply(this,arguments)}}
