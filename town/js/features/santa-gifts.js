/* Street: two taps on Santa's sleigh → presents fall on little parachutes and land on the paths between the houses.
   Whoever walks nearby runs to the nearest present and holds it up ("Дякую, Санто!"), a dog nearby runs to sniff it,
   a tap on a present on the ground opens it with confetti and a wish from Santa. Unopened presents melt away after ~25 s.
   One sackful per pass of the sleigh. Hooks: santa() in town/weather.js (hop), drawTown in main.js (sgItems / sgFX),
   the street click + cursor in ui/interaction.js (sgClick / sgHover). Prefix sg/SG (one global scope). */
'use strict';
const SG={gifts:[],conf:[],puffs:[],bubs:new Map(),pend:0,pass:-1,hop:-9,lt:0,lastDrop:-9};
const SGCOL=[['#e8414f','#ffd166'],['#3a6fd0','#ffffff'],['#6fdc8c','#e8414f'],['#ffd166','#3a6fd0'],['#b388ff','#ffd166'],['#ff8fd1','#ffffff']];
const SG_THANKS=['Дякую, Санто! 🎁','Ого, це мені?! 🎁','Санта, ти найкращий! 🎅','Ура, подарунок! ✨'];
// where the sleigh is now (same path as santa() in weather.js); null while it is off screen
function santaPos(t){const P=22,u=(t%P)/9;if(u>1)return null;return{x:lerp(-70,W+20,u),y:34+Math.sin(u*Math.PI*2)*6,u}}
const sgHop=()=>{const k=(T-SG.hop)/.35;return k>=0&&k<1?Math.round(Math.sin(k*Math.PI)*4):0};
function sgOnSanta(x,y){const p=santaPos(T);return!!p&&x>p.x-10&&x<p.x+50&&y>p.y-16&&y<p.y+16}
function sgGiftAt(x,y){for(let i=SG.gifts.length-1;i>=0;i--){const g=SG.gifts[i];if(g.ph==='ground'&&!g.taker&&Math.abs(x-g.x)<=6&&y>=g.y-9&&y<=g.y+2)return g}return null}
const sgHover=(x,y)=>sgOnSanta(x,y)||!!sgGiftAt(x,y);
function sgClick(x,y){const g=sgGiftAt(x,y);if(g){sgOpen(g,null);return true}
  if(!sgOnSanta(x,y))return false;
  if(SG.pend){clearTimeout(SG.pend);SG.pend=0;sgDrop();return true}                                        // the second tap of a double tap
  SG.pend=setTimeout(()=>{SG.pend=0;if(mode!=='town')return;const p=santaPos(T);if(p){sgBells();sgSay('santa','Хо-хо! 🎅',p,1.4)}},280);return true}
/* ---------- speech bubbles that follow whoever says them ---------- */
function sgSay(key,text,anchor,dur=2.2){if(mode!=='town'||PZ.mode!=='off')return;let b=SG.bubs.get(key);if(!b){const el=document.createElement('div');el.className='say say2';sayEl.parentNode.appendChild(el);b={el};SG.bubs.set(key,b)}
  b.el.textContent=text;b.anchor=anchor;b.until=T+dur;b.el.style.display='';b.el.classList.remove('hide')}
function sgBubbles(){for(const [k,b] of SG.bubs){if(!b.until)continue;if(T>b.until||mode!=='town'||PZ.mode!=='off'){b.el.style.display='none';b.until=0;continue}
  const a=typeof b.anchor==='function'?b.anchor():b.anchor;if(!a)continue;const top=a.top!=null?a.top:a.y-(a.h||20);b.el.style.left=(a.x/W*100)+'%';b.el.style.top=(top/H*100)+'%'}}
/* ---------- sounds ---------- */
function sgBells(){if(!SND.on)return;for(let i=0;i<6;i++){tone(1568+(i%2)*523,.12,'triangle',.05,i*.07);tone(3136,.05,'sine',.02,i*.07)}}
function sgLandSnd(){if(!SND.on)return;noise(.12,.05,'lowpass',700,1);tone(220,.08,'sine',.05)}
/* ---------- the sackful ---------- */
function sgSpot(x0){for(let k=0;k<24;k++){const row=k%2?[132,150]:[190,210],y=row[0]+rnd()*(row[1]-row[0]),x=cl(x0+(rnd()-.5)*(30+k*6),14,370),p={x,y};
    if(!blocked(p)&&!SG.gifts.some(g=>g.ph!=='gone'&&Math.hypot(g.lx-x,g.ly-y)<14))return p}return{x:cl(x0,14,370),y:200}}
function sgDrop(){const p=santaPos(T);if(!p||mode!=='town')return;const pass=Math.floor(T/22);
  if(SG.pass===pass){sgSay('santa','Мішок порожній — до наступного разу! 🎅',()=>{const q=santaPos(T);return q&&{x:q.x+16,y:q.y-6}},2);return}
  SG.pass=pass;SG.hop=T;sgBells();sgSay('santa','Хо-хо-хо! 🎅',()=>{const q=santaPos(T);return q&&{x:q.x+16,y:q.y-6}},2.4);
  for(let i=0;i<5;i++)SG.gifts.push({ph:'wait',rel:T+.15+i*.32,c:SGCOL[(i+Math.floor(rnd()*6))%6],sw:rnd()*6.3})}
function sgRelease(g){const p=santaPos(T)||{x:cl(W-20,0,W),y:34};g.x0=p.x+4;g.y0=p.y+6;const s=sgSpot(g.x0-10);g.lx=s.x;g.ly=s.y;g.t0=T;g.dur=(g.ly-g.y0)/32;g.ph='fall';g.x=g.x0;g.y=g.y0}
function sgLand(g){g.ph='ground';g.x=g.lx;g.y=g.ly;g.tl=T;sgLandSnd();SG.puffs.push({x:g.x,y:g.y,t:T});
  // the nearest free walker runs to it, a dog nearby comes to sniff
  let best=null,bd=95;for(const a of AGENTS){if(a.state!=='out'||a.doorway||a.sgBusy||a.inScene||a.fade<1)continue;if(a.cur&&(a.cur.k!=='walk'||a.cur.pose||a.cur.spd))continue;const d=Math.hypot(a.x-g.x,a.y-g.y);if(d<bd){bd=d;best=a}}
  if(best)sgFetch(best,g);
  let dog=null,dd=80;for(const d of DOGS){if(d.ctrl)continue;const k=Math.hypot(d.x-g.x,d.y-g.y);if(k<dd){dd=k;dog=d}}if(dog)sgSniff(dog,g)}
// a walker drops what they were doing (their walk is put back afterwards), runs over and picks the present up
function sgFetch(a,g){g.taker=a;a.sgBusy=1;const keep=a.cur&&a.cur.k==='walk'?Object.assign({},a.cur,{pts:null,ri:0,acc:0,hw:null,hold:0,t:0,go:0}):null;a.cur=null;
  const say=SG_THANKS[Math.floor(rnd()*SG_THANKS.length)],spot={x:g.x+(a.x<g.x?-5:5),y:g.y};
  a.q.unshift({sg:g,k:'do',fn:a=>sgSay('a'+a.name,'Ого, подарунок! 🎁',()=>({x:a.x,y:a.y-20}),1.6)},
    {sg:g,k:'walk',to:spot,spd:a.spd*1.9},
    {sg:g,k:'do',fn:a=>{if(g.ph!=='ground'){sgSay('a'+a.name,'Ой, вже відкрили 😅',()=>({x:a.x,y:a.y-20}),1.8);g.taker=null;return}g.ph='held';g.holder=a;a.dir=g.x>a.x?1:-1;sgSay('a'+a.name,say,()=>({x:a.x,y:a.y-26}),2.2)}},
    {sg:g,k:'pose',pose:'thumb',dur:1.9},
    {sg:g,k:'do',fn:a=>{if(g.holder===a)sgOpen(g,a);a.sgBusy=0}},...(keep?[keep]:[]))}
function sgSniff(d,g){const tx=g.x+(d.x<g.x?-9:9),ty=g.y+1;d.sgT=T;
  d.ctrl=(d,dt)=>{const dx=tx-d.x,dy=ty-d.y,k=Math.hypot(dx,dy);
    if(k>1){const s=Math.min(k,(d.spd+20)*dt);d.x+=dx/k*s;d.y+=dy/k*s;d.dir=dx>0?1:-1}
    else if(!d.sgAt){d.sgAt=T;d.sit=1.6;d.dir=g.x>d.x?1:-1;d.jumpT=T;if(SND.on&&Math.random()<.6)sfx.bark()}
    if((d.sgAt&&T-d.sgAt>1.8)||T-d.sgT>9){d.sgAt=0;d.ctrl=null;const N=NODES[d.node];d.route=wiggle({x:d.x,y:d.y},N,3,rnd()*6.3);d.ri=0;d.acc=0;d.next=d.node}}}
// opening: the lid pops off, confetti, a wish from Santa
function sgOpen(g,a){if(g.ph==='open'||g.ph==='gone')return;g.ph='open';g.to=T;const x=a?a.x+a.dir*3:g.x,y=a?a.y-20:g.y-4;g.ox=x;g.oy=y;
  if(SND.on){sfx.pop();sfx.chime()}for(let i=0;i<26;i++){const an=rnd()*Math.PI*2,v=25+rnd()*45;SG.conf.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-40,c:SGCOL[i%6][i%2],t:T})}
  // wishes opened at the same time stack up instead of covering each other
  let k=0;for(const [key,bb] of SG.bubs)if(key[0]==='w'&&bb.until>T&&bb.anchor&&Math.abs(bb.anchor.x-cl(x,60,W-60))<110)k++;
  sgSay(a?'w'+a.name:'w'+Math.round(g.x),'🎁 Від Санти: '+WISHES[Math.floor(rnd()*WISHES.length)],{x:cl(x,60,W-60),y:y-8,top:y-26-k*11},3.2);
  if(a)a.sgBusy=0}
/* ---------- drawing ---------- */
function sgBox(x,y,c,lid=1){R(x-3,y-5,6,5,c[0]);R(x-3,y-5,6,1,'rgba(255,255,255,.3)');R(x-.5,y-5,1,5,c[1]);R(x-3,y-3,6,1,c[1]);if(lid){R(x-3.5,y-6,7,1.5,c[0]);R(x-.5,y-6,1,1.5,c[1]);R(x-2,y-8,2,2,c[1]);R(x+.5,y-8,2,2,c[1])}}
function sgChute(x,y,sw){S.save();S.globalAlpha=.85;S.strokeStyle='#ffffff';S.lineWidth=.5;S.beginPath();S.moveTo(x-5+sw,y-13);S.lineTo(x-2,y-6);S.moveTo(x+5+sw,y-13);S.lineTo(x+2,y-6);S.stroke();S.restore();
  for(let i=-6;i<=6;i++){const h=Math.round(Math.sqrt(Math.max(0,36-i*i))*.55);R(x+i+sw,y-14-h,1,h+1,(i+6)%4<2?'#e8414f':'#ffffff')}}
function sgSparkle(x,y,k){if(Math.sin(T*6+k)<.3)return;R(x,y-2,.5,4.5,'#fff6b0');R(x-2,y,4.5,.5,'#fff6b0')}
function sgDrawGift(g,t){if(g.ph==='ground'){const age=T-g.tl,fade=age>22?cl(1-(age-22)/3,0,1):1;S.globalAlpha=fade;S.globalAlpha=fade*.3;R(g.x-4,g.y,8,1.5,'#8fa6c8');S.globalAlpha=fade;sgBox(g.x,g.y,g.c);sgSparkle(g.x+4,g.y-8,g.sw);S.globalAlpha=1}
  else if(g.ph==='held'&&g.holder){const a=g.holder;sgBox(a.x+a.dir*2,a.y-17,g.c)}}
// presents on the ground are sorted with houses and people; the ones in the air are drawn on top of everything
function sgItems(items,t){for(const g of SG.gifts)if(g.ph==='ground'||g.ph==='held')items.push({y:g.ph==='held'?g.holder.y+.7:g.y,draw:()=>sgDrawGift(g,t)})}
function sgFX(t){const dt=cl(T-SG.lt,0,.05);SG.lt=T;
  for(const g of SG.gifts){
    if(g.ph==='wait'&&T>=g.rel)sgRelease(g);
    if(g.ph==='fall'){const u=cl((T-g.t0)/g.dur,0,1),sway=Math.sin(T*2.4+g.sw)*4*(1-u*.5);g.x=lerp(g.x0,g.lx,ez(u))+sway;g.y=lerp(g.y0,g.ly,u);
      sgChute(g.x,g.y-1,Math.sin(T*2.4+g.sw)*1.5);sgBox(g.x,g.y,g.c);sgSparkle(g.x-6,g.y-4,g.sw);if(u>=1)sgLand(g)}
    if(g.ph==='ground'&&T-g.tl>25&&!g.taker)g.ph='gone';
    if(g.ph==='open'){const k=(T-g.to)/.6;if(k<1){S.globalAlpha=1-k;R(g.ox-4,g.oy-4-k*14,8,2,g.c[0]);R(g.ox-.5,g.oy-4-k*14,1,2,g.c[1]);S.globalAlpha=1}else g.ph='gone'}}
  // someone else (a house entry, a scene) may have wiped a fetcher's plan: give the present back to the snow and free them
  for(const g of SG.gifts){const a=g.taker;if(!a||g.ph==='open'||g.ph==='gone')continue;const on=a.state==='out'&&((a.cur&&a.cur.sg===g)||a.q.some(s=>s.sg===g));
    if(!on){a.sgBusy=0;g.taker=null;if(g.ph==='held'){g.ph='ground';g.holder=null;g.tl=T}}}
  for(const a of AGENTS)if(a.sgBusy&&!(a.cur&&a.cur.sg)&&!a.q.some(s=>s.sg))a.sgBusy=0;
  SG.gifts=SG.gifts.filter(g=>g.ph!=='gone');
  for(const p of SG.puffs){const k=(T-p.t)/.6;S.globalAlpha=(1-k)*.9;disc(p.x-4-k*3,p.y,1.5+k*2,'#ffffff');disc(p.x+4+k*3,p.y,1.5+k*2,'#ffffff');disc(p.x,p.y+1,2+k,'#f4f8ff');S.globalAlpha=1}
  SG.puffs=SG.puffs.filter(p=>T-p.t<.6);
  for(const c of SG.conf){c.vy+=90*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=.98;const k=(T-c.t)/1.6;S.globalAlpha=cl(1-k,0,1);R(c.x,c.y,1,Math.sin(T*12+c.x)>0?1:.5,c.c);S.globalAlpha=1}
  SG.conf=SG.conf.filter(c=>T-c.t<1.6);
  sgBubbles()}
