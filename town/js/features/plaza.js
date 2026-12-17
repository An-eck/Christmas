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
const PZ={mode:'off',mt:0,people:[],dogs:[],fx:[],rockets:[],round:false,roundA:0,giftT:-9,lastFw:0};
const PT={x:192,b:168,h:134};                     // the big tree in the plaza
const BEDS=[{x:44,y:206},{x:338,y:208},{x:110,y:212}];
const pzEl=document.getElementById('pz'),pzTitle=document.getElementById('pzTitle');
function pzSpots(n){const s=[];const inner=Math.ceil(n*.45);
  for(let i=0;i<n;i++){const ring=i<inner?0:1,k=ring?i-inner:i,m=ring?n-inner:inner,a=Math.PI*(.06+.88*(k+.5)/m),rx=ring?168:118,ry=ring?38:22;
    s.push({x:Math.round(PT.x-Math.cos(a)*rx),y:Math.round(PT.b+12+Math.sin(a)*ry)})}return s}
function pzSetup(){const spots=pzSpots(AGENTS.length).sort(()=>rnd()-.5);
  PZ.people=AGENTS.map((a,i)=>{const left=rnd()<.5;return{a,x:left?-14-rnd()*30:W+14+rnd()*30,y:186+rnd()*26,home:spots[i],dir:left?1:-1,delay:rnd()*1.6,q:[],cur:null,pose:'walk',held:null,bub:null,bubT:0,spd:52+rnd()*18,ph:rnd()*9}});
  PZ.dogs=[0,1,2].map(i=>({x:i===1?W+10:-10,y:196+i*6,pal:DOGPAL[i],dir:i===1?-1:1,tx:PT.x-60+i*50,ty:200,rest:0,bed:-1,spd:46+i*8,ph:rnd()*9}));
  PZ.fx=[];PZ.rockets=[];PZ.round=false;pzTitle.classList.add('hide')}
function openPlaza(){if(mode!=='town'||PZ.mode!=='off')return;hideTip();hover=null;PZ.mode='in';PZ.mt=0;labelsEl.classList.add('hide');title.classList.add('hide');pzSetup()}
function closePlaza(){if(PZ.mode!=='on')return;PZ.mode='out';PZ.mt=0;pzEl.classList.add('hide');pzTitle.classList.add('hide');PZ.round=false}
document.getElementById('pzBack').addEventListener('click',closePlaza);
{const b=document.createElement('button');b.type='button';b.id='lbl-xtree';b.innerHTML='<i></i>';b.querySelector('i').style.background='#6fdc8c';b.append('Ялинка');
  b.style.left=(XT.x/W*100+3)+'%';b.style.top=((XT.b-XT.h-16)/H*100)+'%';b.addEventListener('click',openPlaza);
  b.addEventListener('mouseenter',()=>XT.over=true);b.addEventListener('mouseleave',()=>XT.over=false);labelsEl.append(b)}
addEventListener('keydown',e=>{if(e.key==='Escape')closePlaza()});

/* ---------- people in the plaza ---------- */
const GIFTC=[['#e8414f','#ffd166'],['#3a6fd0','#ffffff'],['#6fdc8c','#e8414f'],['#ffd166','#3a6fd0'],['#ff8fd1','#ffffff'],['#b388ff','#ffd166']];
function walkTo(p,tx,ty,dt,sp){const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d<1.2){p.moving=false;return true}const k=Math.min(1,sp*dt/d);p.x+=dx*k;p.y+=dy*k;if(Math.abs(dx)>.3)p.dir=dx>0?1:-1;p.moving=true;return false}
function startGifts(){if(PZ.round)stopRound();PZ.giftT=T;const P=PZ.people;
  for(const p of P){const tasks=[{k:'wait',d:rnd()*2.5}];const n=2+Math.floor(rnd()*2),used=new Set([p]);
    for(let r=0;r<n;r++){let q;for(let k=0;k<20;k++){q=P[Math.floor(rnd()*P.length)];if(!used.has(q))break}used.add(q);
      tasks.push({k:'go',x:PT.x-30+rnd()*60,y:PT.b+10+rnd()*6},{k:'take'},{k:'to',who:q},{k:'give',who:q,d:.9})}
    tasks.push({k:'home'});p.q=tasks;p.cur=null}}
function startRound(){PZ.round=true;PZ.roundA=0;for(const p of PZ.people){p.q=[];p.cur=null;p.held=null}pzTitle.classList.remove('hide');PZ.lastFw=-9}
function stopRound(){PZ.round=false;pzTitle.classList.add('hide');for(const p of PZ.people){p.q=[{k:'home'}];p.cur=null}}
function ringPos(i,n){const a=PZ.roundA+i/n*Math.PI*2;return{x:PT.x+Math.cos(a)*126,y:PT.b+8+Math.sin(a)*24,a}}
function stepPeople(dt){const P=PZ.people,n=P.length;
  if(PZ.round){const all=P.every((p,i)=>{const r=ringPos(i,n);return Math.hypot(p.x-r.x,p.y-r.y)<3});if(all||PZ.roundGo)PZ.roundGo=true;if(PZ.roundGo)PZ.roundA+=dt*.35;
    P.forEach((p,i)=>{const r=ringPos(i,n);if(PZ.roundGo){p.x=lerp(p.x,r.x,.25);p.y=lerp(p.y,r.y,.25);p.dir=Math.sin(r.a)>0?-1:1;p.moving=true}else walkTo(p,r.x,r.y,dt,p.spd);p.pose='walk'});return}
  PZ.roundGo=false;
  for(const p of P){if(p.delay>0){p.delay-=dt;continue}
    if(!p.cur){if(p.q.length){p.cur=p.q.shift();p.cur.t=0}else{const arrived=walkTo(p,p.home.x,p.home.y,dt,p.spd);p.pose=arrived?'idle':'walk';if(arrived)p.dir=p.x<PT.x?1:-1;continue}}
    const c=p.cur;c.t+=dt;const done=()=>{p.cur=null};
    if(c.k==='wait'){p.pose='idle';if(c.t>=c.d)done()}
    else if(c.k==='go'){p.pose=p.held?'carry':'walk';if(walkTo(p,c.x,c.y,dt,p.spd))done()}
    else if(c.k==='take'){p.pose='pet';if(c.t>.45){p.held=GIFTC[Math.floor(rnd()*GIFTC.length)];done()}}
    else if(c.k==='to'){p.pose='carry';const q=c.who,side=p.x<q.x?-1:1;if(walkTo(p,q.x+side*15,q.y,dt,p.spd)){p.dir=q.x>p.x?1:-1;done()}}
    else if(c.k==='give'){p.pose='give';p.dir=c.who.x>p.x?1:-1;if(c.t>.35&&p.held){c.who.got=p.held;c.who.gotT=T;c.who.bub='heart';c.who.bubT=T+1.6;p.held=null;p.bub='smile';p.bubT=T+1.2}if(c.t>=c.d)done()}
    else if(c.k==='home'){p.pose='walk';if(walkTo(p,p.home.x,p.home.y,dt,p.spd))done()}}}
function stepDogsPZ(dt){for(const d of PZ.dogs){if(d.rest>0){d.rest-=dt;if(d.rest<=0)d.bed=-1;continue}
  if(walkTo(d,d.tx,d.ty,dt,d.spd)){if(rnd()<.35){const bi=Math.floor(rnd()*BEDS.length);if(!PZ.dogs.some(o=>o!==d&&o.bed===bi)){d.bed=bi;d.tx=BEDS[bi].x;d.ty=BEDS[bi].y-1}}
    if(d.bed>=0&&Math.hypot(d.x-BEDS[d.bed].x,d.y-BEDS[d.bed].y+1)<2){d.rest=3+rnd()*4}else if(d.bed<0){d.tx=20+rnd()*344;d.ty=184+rnd()*28;if(rnd()<.3)d.rest=1+rnd()*1.5}}}}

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
function pzTree(t){const {x,b,h}=PT,ch=h-10;
  S.globalAlpha=.05+.02*Math.sin(t*1.5)+(PZ.round?.04:0);disc(x,b-62,70,'#ffcf7a');S.globalAlpha=.06;disc(x,b-62,50,'#ffcf7a');S.globalAlpha=1;
  R(x-5,b-10,11,10,'#4a2e1e');R(x-5,b-10,3,10,'#3a2216');
  for(let r=0;r<ch;r++){const u=r/ch,tier=Math.floor(u*7),wi=u*7-tier,hw=Math.round(2+wi*13+tier*7+u*8),y=b-10-ch+r;
    R(x-hw,y,hw*2+1,1,'#1b5560');R(x-hw,y,Math.ceil(hw*.7),1,'#2a7a7e');R(x+hw-3,y,3,1,'#153f48');
    if(wi<.12)R(x-hw,y,hw*2+1,1,'#eaf6ff');else if(wi>.88){R(x-hw,y,3,1,'#eaf6ff');R(x+hw-2,y,2,1,'#d6e6f6')}}
  // baubles
  for(let i=0;i<34;i++){const u=((i*.618)%1)*.92+.04,y=Math.round(b-14-u*(ch-10)),hw=(4+(1-u)*62),xx=Math.round(x+(((i*.381)%1)*2-1)*hw*.8),c=['#e8414f','#ffd166','#3a6fd0','#ff8fd1','#f2f5ff','#b388ff'][i%6];
    disc(xx,y,2,c);R(xx-1,y-1,1,1,'#ffffff')}
  // garland lights (spiral), chasing during the round dance
  for(let i=0;i<120;i++){const u=i/120,y=Math.round(b-16-u*(ch-14)),hw=(4+(1-u)*64),xx=Math.round(x+Math.sin(u*Math.PI*13)*hw*.9);if(Math.cos(u*Math.PI*13)<-.2)continue;
    const on=PZ.round?((i+Math.floor(t*14))%5<3):Math.sin(t*3.5+i*1.7)>-.3,c=LIGHTC[i%5];if(on){S.globalAlpha=.35;R(xx-1,y-1,3,3,c);S.globalAlpha=1}R(xx,y,1,1,on?c:'#34464f')}
  const g=.6+.4*Math.sin(t*3);S.globalAlpha=.35*g+(PZ.round?.2:0);disc(x,b-h,9,'#fff1a8');S.globalAlpha=1;
  for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5;for(let r=0;r<7;r++)R(Math.round(x+Math.cos(a)*r),Math.round(b-h+Math.sin(a)*r),2,2,'#ffd166')}disc(x,b-h,3,'#fff3b0')}
const PZGIFTS=[[-58,9,8,'#e8414f','#ffd166'],[-48,8,11,'#3a6fd0','#ffffff'],[-38,12,7,'#6fdc8c','#e8414f'],[-25,9,10,'#ffd166','#3a6fd0'],[-15,7,6,'#ff8fd1','#ffffff'],[8,10,9,'#b388ff','#ffd166'],[19,8,12,'#e8414f','#6fdc8c'],[28,11,7,'#3a6fd0','#ffd166'],[40,9,9,'#f2f5ff','#e8414f'],[-31,7,6,'#e8414f','#ffffff'],[0,8,6,'#6fdc8c','#ffd166']];
function pzGiftBox(x,y,w,hh,c,rb){R(x,y-hh,w,hh,c);R(x,y-hh,w,1,'rgba(255,255,255,.35)');R(x+Math.floor(w/2),y-hh,1,hh,rb);R(x,y-hh+Math.floor(hh/3),w,1,rb);R(x+Math.floor(w/2)-2,y-hh-2,2,2,rb);R(x+Math.floor(w/2)+1,y-hh-2,2,2,rb)}
function pzGifts(t){const {x,b}=PT,pulse=PZ.hotGift?.5+.5*Math.sin(t*8):0;for(const [dx,w,hh,c,rb] of PZGIFTS)pzGiftBox(x+dx,b+(dx%3===0?2:0),w,hh,c,rb);
  if(pulse>0){S.globalAlpha=pulse*.6;for(const [sx,sy] of [[-62,-14],[48,-18],[-10,-20]]){R(x+sx,b+sy,1,3,'#fff6c2');R(x+sx-1,b+sy+1,3,1,'#fff6c2')}S.globalAlpha=1}}
function pzSacks(){for(const [sx,c] of [[PT.x+52,'#b8946a'],[PT.x+66,'#a88458']]){const b=PT.b+3;R(sx-6,b-14,13,14,c);R(sx-5,b-15,11,1,c);R(sx-3,b-17,7,2,'#8a6a42');R(sx-3,b-16,7,1,'#6e3224');
    R(sx-6,b-14,2,14,'rgba(0,0,0,.15)');sprite(["#.#.#",".....","#####",".###.","..#.."].map(r=>r),{'#':'#6e3224'},sx-2,b-10)}}
function pzBeds(){for(const bd of BEDS){for(let r=0;r<6;r++){const w=Math.round(13*Math.sqrt(1-((r-2.5)/3.2)**2));R(bd.x-w,bd.y-5+r,w*2,1,r<2?'#c0392b':'#962d22')}for(let r=0;r<3;r++){const w=Math.round(9*Math.sqrt(1-((r-1)/2)**2));R(bd.x-w,bd.y-4+r,w*2,1,'#f2e3c6')}}}
function pzDog(d,t){const resting=d.rest>0,f=resting?DOGSIT:DOGF[Math.floor(t*12+d.ph)%2];spr(f,d.pal,Math.round(d.x)-11,Math.round(d.y)-14+(resting&&d.bed>=0?2:0),2,d.dir<0);
  if(resting&&d.bed>=0&&Math.floor(t*1.5)%2){R(Math.round(d.x)+8,Math.round(d.y)-20,3,1,'#ffffff');R(Math.round(d.x)+10,Math.round(d.y)-19,1,1,'#ffffff');R(Math.round(d.x)+8,Math.round(d.y)-18,3,1,'#ffffff')}}
function pzPerson(p,t){const f=p.moving?Math.floor(t*9+p.ph)%2:0,x=Math.round(p.x),y=Math.round(p.y);let pose=p.pose;if(pose==='walk'&&!p.moving)pose='idle';
  if(p.got&&T-p.gotT<2.2&&!p.held&&pose==='idle')pose='carry';
  person(p.a,x,y,f,p.dir<0,2,pose==='carry'&&(p.held||p.got)?'give':pose,t);
  const gc=p.held||(p.got&&T-p.gotT<2.2?p.got:null);if(gc&&(pose==='carry'||pose==='give'||pose==='idle')){const gx=x+(p.dir<0?-16:8);pzGiftBox(gx,y-10,8,7,gc[0],gc[1])}
  if(p.bub&&T<p.bubT)bubble(x+1,y-44,p.bub)}
function hands(t){if(!PZ.roundGo)return;const P=PZ.people,n=P.length;for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];if(Math.hypot(p.x-q.x,p.y-q.y)>48)continue;
  const ax=p.x+(q.x>p.x?6:-6),bx=q.x+(q.x>p.x?-6:6),ay=p.y-14,by=q.y-14,c=p.a.skin;for(let k=0;k<=10;k++){const u=k/10;R(Math.round(lerp(ax,bx,u)),Math.round(lerp(ay,by,u)+Math.sin(u*Math.PI)*2),1,2,k<5?p.a.coat:q.a.coat)}R(Math.round((ax+bx)/2),Math.round((ay+by)/2)+2,2,2,c)}}
function fireworks(t,dt){if(PZ.round&&T-PZ.lastFw>.45){PZ.lastFw=T;PZ.rockets.push({x:30+rnd()*324,y:150,ty:24+rnd()*60,vy:-130-rnd()*40,c:LIGHTC[Math.floor(rnd()*5)],c2:LIGHTC[Math.floor(rnd()*5)]})}
  PZ.rockets=PZ.rockets.filter(r=>{r.y+=r.vy*dt;R(Math.round(r.x),Math.round(r.y),1,3,'#fff3c8');if(r.y<=r.ty){const n=26+Math.floor(rnd()*14);for(let i=0;i<n;i++){const a=i/n*6.283,v=26+rnd()*22;PZ.fx.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t0:T,c:i%3?r.c:r.c2})}if(SND&&SND.on)tone(180+rnd()*120,.25,'triangle',.05);return false}return true});
  PZ.fx=PZ.fx.filter(p=>{const age=T-p.t0;if(age>1.6)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=28*dt;p.vx*=.985;S.globalAlpha=cl(1.6-age,0,1);R(Math.round(p.x),Math.round(p.y),age<.5?2:1,age<.5?2:1,p.c);S.globalAlpha=1;return true})}
function drawPlaza(t,dt){pzBack(t);fireworks(t,dt);
  const items=[{y:PT.b,draw:()=>{pzTree(t);pzGifts(t);pzSacks()}},{y:150,draw:pzBeds}];
  for(const p of PZ.people)items.push({y:p.y,draw:()=>pzPerson(p,t)});for(const d of PZ.dogs)items.push({y:d.y+.3,draw:()=>pzDog(d,t)});
  items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();hands(t);snow(t);
  D.clearRect(0,0,DC.width,DC.height);D.drawImage(SC,0,0,DC.width,DC.height)}

/* ---------- input ---------- */
const giftHit=(x,y)=>x>=PT.x-62&&x<=PT.x+52&&y>=PT.b-16&&y<=PT.b+4;
const treeHit=(x,y)=>Math.abs(x-PT.x)<=6+(y-(PT.b-PT.h))*.48&&y>=PT.b-PT.h-8&&y<PT.b-16;
function plazaClick(x,y){if(PZ.mode!=='on')return;
  if(giftHit(x,y)){sfxSafe('chime');startGifts();return}
  if(treeHit(x,y)){sfxSafe('chime');PZ.round?stopRound():startRound()}}
function plazaPoint(x,y){PZ.hotGift=giftHit(x,y);DC.style.cursor=PZ.hotGift||treeHit(x,y)?'pointer':'default'}
function sfxSafe(k){try{if(typeof sfx!=='undefined'&&sfx[k])sfx[k]()}catch(e){}}

/* ---------- frame (called from the main loop instead of town/room drawing) ---------- */
function treeCrop(u){const cw=lerp(W,56,u),ch=cw*9/16,cx=lerp(W/2,XT.x,u),cy=lerp(H/2,XT.b-XT.h*.5,u);return[cl(cx-cw/2,0,W-cw),cl(cy-ch/2,0,H-ch),cw,ch]}
function plazaFrame(dt,t){PZ.mt+=dt;const m=PZ.mode,mt=PZ.mt;
  if(m==='on'||(m==='in'&&mt>1.1)||(m==='out'&&mt<.35)){if(m!=='out'){stepPeople(dt);stepDogsPZ(dt)}drawPlaza(t,dt);
    const f=m==='in'?1-seg(mt,1.1,1.5):m==='out'?seg(mt,0,.35):0;fade(f);
    if(m==='in'&&mt>=1.5){PZ.mode='on';pzEl.classList.remove('hide');document.getElementById('pzBack').focus({preventScroll:true})}return}
  drawTown(t);let u=m==='in'?ez(seg(mt,.1,1.0)):1-ez(seg(mt,.35,1.2));const [sx,sy,sw,sh]=treeCrop(u);
  D.clearRect(0,0,DC.width,DC.height);D.drawImage(SC,sx*SS,sy*SS,sw*SS,sh*SS,0,0,DC.width,DC.height);
  fade(m==='in'?seg(mt,.8,1.1):1-seg(mt,.35,.65));
  if(m==='out'&&mt>1.25){PZ.mode='off';labelsEl.classList.remove('hide');title.classList.remove('hide');document.getElementById('lbl-xtree').focus({preventScroll:true})}}
