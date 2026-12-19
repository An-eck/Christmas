/* Rooms: General Support — every object clickable + new clickable decor.
   Source: Obsidian «Будиночки/General Support», section «🧩 Чернетка», with the owner's edits of 19.12:
   the mini fridge is dropped, Dana and Dean have no activities yet (scenes never move them: the object itself or Fred reacts),
   as much decor as fits without clashing, sound only where it suits, the jackpot score is shown.
   Rules from the game skills: 1 click = a short springy reaction, 2 clicks = a bigger little scene, a repeat click while a scene
   runs is ignored; sounds are quiet, slightly detuned each time and never stack on themselves; bubbles stay ≤ ~5 words;
   nothing flashes more than ~3 times a second; the slot machine and the tree stay the main accents.
   Loaded after gs-interactive.js and before registry.js. Draw hooks are called from gs-interactive.js (gsBG, gsDesk, GSFURN…). */
'use strict';

/* ---------- helpers ---------- */
const gi=()=>{const g=gss();return g.it||(g.it={})};                                    // per-visit item state (reset with the room)
const giAgo=(k,d)=>{const s=gi()[k];if(s==null)return -1;const u=T-s;return u>=0&&u<d?u:-1};   // seconds since scene k started, -1 when idle
function giRun(k,d,fn){if(giAgo(k,d)>=0)return false;gi()[k]=T;if(fn)fn();return true}   // start a scene unless it already runs
const GSND={};
function gsnd(key,f,d,type='sine',vol=.05,w=0){const n=performance.now();if(!w){if(GSND[key]&&n-GSND[key]<90)return;GSND[key]=n}tone(f*(.97+Math.random()*.06),d,type,vol,w)}
function gnz(key,d,vol,type,f,q=1,w=0){const n=performance.now();if(!w){if(GSND[key]&&n-GSND[key]<90)return;GSND[key]=n}noise(d,vol,type,f*(.95+Math.random()*.1),q,w)}
const hopY=(u,d,a=2)=>u<0?0:-Math.round(Math.sin(Math.min(1,u/d)*Math.PI)*a);              // one springy hop
const wob=(u,d,a=1,f=18)=>u<0?0:Math.round(Math.sin(u*f)*a*(1-u/d));                    // decaying wobble
const fredFree=()=>{const e=gsEnt('Fred');return e&&e.st&&e.seated?e:null};
const fredSay=(txt,dur=2)=>{if(fredFree())speak('fred',txt,FRED.x,FRED.sy-34,dur)};
function later(s,fn){const r=ROOM;setTimeout(()=>{if(gsHere()&&ROOM===r)fn()},s*1000)}    // a delayed step that dies with the visit
Object.assign(PF,{K:["#.#","#.#","##.","#.#","#.#"],Y:["#.#","#.#",".#.",".#.",".#."]});

/* =================================================================== existing objects */

/* sofa: 1× the whole sofa bounces «Пуф!», 2× the three cushions bounce one after another */
function gsSofaDraw(){const u1=giAgo('sofa1',.35),u2=giAgo('sofa2',.9),x=GS_SOFA,y=148,c='#4a6a9a',cd='#2e4a72',cl2='#6a8ab8',a=hopY(u1,.35,2);
  R(x,y-36+a,104,22,cd);
  for(let i=0;i<3;i++){const o=a+(u2>=0?hopY(u2-i*.18,.36,3):0);R(x+3+i*33,y-34+o,32,18,c);R(x+3+i*33,y-34+o,32,1,cl2)}
  R(x,y-16,104,8,c);R(x,y-16,104,1,cl2);R(x,y-8,104,8,cd);R(x+2,y,3,2,'#2a1d14');R(x+99,y,3,2,'#2a1d14')}
const gsSofaClick=()=>gsTap('sofa',()=>giRun('sofa1',.35,()=>{gnz('sofa',.18,.07,'lowpass',380);speak('gs-sofa','Пуф!',162,106,1.1)}),
  ()=>giRun('sofa2',.9,()=>{for(let i=0;i<3;i++)gnz('sofa',.16,.06,'lowpass',360+i*40,1,i*.18);speak('gs-sofa','Пуф-пуф-пуф! 🛋️',162,106,1.4)}));

/* poufs: 1× hop and spin, 2× they roll and swap places (if nobody sits on them) */
const GSPOUF=[{x:146,c:'#4ea3f2'},{x:240,c:'#f0c64a'}];
// taken = someone with this seat who is physically on it right now (a party or dance can leave a stale `seated` flag)
const poufTaken=i=>!!ROOM&&ROOM.list.some(e=>!e.out&&e.seat&&e.seat.side&&Math.abs(e.seat.x-GSPOUF[i].x)<2&&Math.abs(e.x-e.seat.x)<3&&Math.abs(e.y-(e.seat.key+3))<3);
function gsPoufs(){const s=gi();if(s.pflipAt&&T>=s.pflipAt){gsf().pswap=!gsf().pswap;s.pflipAt=0}
  const sw=gsf().pswap?1:0,u2=giAgo('poufSwap',1);
  for(let i=0;i<2;i++){const P=GSPOUF[i],c=GSPOUF[(i+sw)%2].c,u1=giAgo('pouf'+i,.6);let x=P.x,y=202+hopY(u1,.6,4);
    if(u2>=0){const v=u2/1;x=Math.round(lerp(P.x,GSPOUF[1-i].x,ez(v)));y-=Math.round(Math.abs(Math.sin(v*Math.PI*3))*2)}
    S.globalAlpha=.25;R(x-9,202,18,1,'#000');S.globalAlpha=1;pouf(x,y,c,shade(c,-.35));
    if(u1>=0||u2>=0){const k=Math.floor(((u1>=0?u1:u2))*14)%5;R(x-9+k*4,y-9,3,1,'rgba(255,255,255,.4)')}}}
function gsPoufClick(i){gsTap('pouf'+i,()=>{if(poufTaken(i)){speak('gs-pouf','Зайнято 🙃',GSPOUF[i].x,180,1.2);return}
    giRun('pouf'+i,.6,()=>{gsnd('pouf',110,.18,'sine',.08);gnz('poufn',.12,.04,'lowpass',260)})},
  ()=>{if(poufTaken(0)||poufTaken(1)){speak('gs-pouf','Зайнято 🙃',GSPOUF[i].x,180,1.2);return}
    giRun('poufSwap',1,()=>{gi().pflipAt=T+1;gnz('roll',1,.05,'lowpass',220);speak('gs-pouf','Міняємось! 🔄',193,176,1.2)})})}

/* plant: 1× the leaves wiggle «Полий мене 💧», 2× a watering can, drops, and the plant grows a little (for this visit) */
function gsPlantDraw(){const x=238,y=146,u1=giAgo('plant1',1.2),u2=giAgo('plant2',2.4),dx=wob(u1,1.2,1,16),grow=gi().grow||0;
  R(x-4,y-8,9,8,'#a0522d');R(x-4,y-8,9,2,'#7a3b22');
  const L=[[0,-20],[-5,-16],[4,-17],[-7,-11],[6,-12],[-2,-14],[2,-24]].concat([[-4,-27],[4,-28],[0,-31]].slice(0,grow));
  for(const [lx,ly] of L)R(x+lx-1+(ly<-15?dx:0),y+ly,3,5,'#5fa36a');for(const [lx,ly] of L)R(x+lx+(ly<-15?dx:0),y+ly+5,1,3,'#3c6e48');
  if(u2>=0&&u2<1.7){const cx=x-16,cy=y-38,tilt=Math.min(1,u2/.3);R(cx,cy,7,5,'#6a8ab8');R(cx,cy,7,1,'#9ab4dc');R(cx-2,cy+1,2,3,'#4a6a98');   // watering can + handle
    for(let k=0;k<4;k++)R(cx+7+k,cy+1+Math.round(k*tilt*.8),1,1,'#4a6a98');
    if(u2>.3)for(let k=0;k<6;k++){const ph=((u2-.3)*1.8+k/6)%1;R(cx+11+(k%2),Math.round(cy+4+ph*16),1,2,'#7bc8ff')}}}
const gsPlantClick=()=>gsTap('plant',()=>giRun('plant1',1.2,()=>{gnz('leaf',.25,.03,'highpass',3800);speak('gs-plant','Полий мене 💧',238,112,1.6)}),
  ()=>giRun('plant2',2.4,()=>{gnz('water',1.3,.03,'highpass',2200,1,.3);later(1.7,()=>{gi().grow=Math.min(3,(gi().grow||0)+1);gsnd('grow',880,.12,'triangle',.05);gsnd('grow2',1175,.14,'triangle',.05,.1);speak('gs-plant','Дякую! 🌱',238,104,1.6)})}));

/* rug: 1× a ripple runs across it, 2× a lost ticket peeks out from under the edge */
function gsRugFx(){const cx=GS_TREE.x,cy=GS_TREE.y-4,rx=78,ry=16,u1=giAgo('rug1',.9),u2=giAgo('rug2',3.2);
  if(u1>=0){const bx=cx-rx+(u1/.9)*rx*2;S.globalAlpha=.22;for(let r=-ry;r<=ry;r++){const w=Math.round(rx*Math.sqrt(1-(r/ry)**2)),b=Math.round(bx+r*.6);if(b>cx-w&&b<cx+w-3)R(b,cy+r,3,1,'#ffffff')}S.globalAlpha=1}
  if(u2>=0){const k=u2<.3?u2/.3:u2>2.9?(3.2-u2)/.3:1,x=224,y=Math.round(203-k*5);R(x,y,9,5,'#f2efe8');R(x,y,9,1,'#ffffff');R(x+2,y+2,5,1,'#9aa8c0');R(x+6,y+1,2,1,'#4ea3f2')}}
const gsRugHit=(x,y)=>((x-GS_TREE.x)/78)**2+((y-GS_TREE.y+4)/16)**2<=1;
const gsRugClick=()=>gsTap('rug',()=>giRun('rug1',.9,()=>gnz('rug',.5,.025,'bandpass',700)),
  ()=>giRun('rug2',3.2,()=>{gnz('paper',.15,.04,'highpass',3000);later(.4,()=>speak('gs-rug','Ось де ти був! 🎫',228,188,2))}));

/* Fred's tower: 1× next fan colour, 2× turbo — fans spin fast, a hum, «Ого, 300 FPS!» */
const GS_FANC=['#4af0ff','#ff4ad8','#7dff6a','#ffd34a','#ffffff'];
function gsTowerFans(t){const turbo=giAgo('turbo',4)>=0,c=GS_FANC[(gsf().fan||0)%GS_FANC.length],sp=turbo?32:3;
  for(const fy of [107,113]){disc(258,fy,2,c);const a=t*sp+fy;R(Math.round(258+Math.cos(a)*1.5),Math.round(fy+Math.sin(a)*1.5),1,1,'#0b0d12');R(Math.round(258-Math.cos(a)*1.5),Math.round(fy-Math.sin(a)*1.5),1,1,'#0b0d12')}
  if(turbo){S.globalAlpha=.18;disc(258,110,6,c);S.globalAlpha=1}}
const gsTowerClick=()=>gsTap('tower',()=>{const f=gsf();f.fan=((f.fan||0)+1)%GS_FANC.length;gsnd('tower',1320,.05,'square',.03)},
  ()=>giRun('turbo',4,()=>{gsnd('hum',70,1.4,'sawtooth',.03);gsnd('hum2',140,1.4,'sine',.02);later(.5,()=>fredSay('Ого, 300 FPS! 🚀'))}));

/* keyboard: 1× a bright wave over the keys + clicks, 2× «GG» is typed into the game chat */
function gsKeyboard(t){const u1=giAgo('kb1',.6);for(let i=0;i<18;i++){const hot=u1>=0&&Math.abs(i-u1/.6*20)<2;R(274+i,119,1,2,hot?'#ffffff':`hsl(${(i*20+t*160)%360},90%,60%)`)}R(274,121,18,1,'#16161c');R(295,119,3,2,'#e6e6ee')}
function gsChatOverlay(x,y,w,h){const u=giAgo('kb2',3);if(u<0)return;const n=u<.25?0:u<.5?1:2;R(x+1,y+h-7,16,6,'rgba(0,0,0,.6)');R(x+2,y+h-6,1,4,'#7dff6a');if(n)ptext('GG'.slice(0,n),x+4,y+h-6,'#7dff6a')}
const gsKeyClick=()=>gsTap('kb',()=>giRun('kb1',.6,()=>{for(let i=0;i<5;i++)gnz('key',.03,.04,'highpass',4200,1,i*.06)}),
  ()=>giRun('kb2',3,()=>{for(let i=0;i<2;i++)gnz('key',.03,.05,'highpass',4200,1,.25+i*.25);later(.6,()=>fredSay('gg 🤝',1.4))}));

/* energy cans: 1× «Пшш!» with fizz, 2× Fred drinks and plays «boosted» for 5 s */
function gsCans(t){const drinking=giAgo('drink',5.5)>=0&&giAgo('drink',5.5)<1.2,u1=giAgo('can1',.8);
  for(const [cx,c] of [[302,'#151515'],[306,'#1f5fd0']]){if(cx===306&&drinking)continue;R(cx,114,3,5,c);Rh(cx,114,3,.5,'#cfd4db');R(cx,116,3,1,'#6fdc8c')}
  if(u1>=0)for(let k=0;k<6;k++){const ph=(u1*2+k/6)%1;S.globalAlpha=1-ph;R(306+(k%3),Math.round(113-ph*7),1,1,'#ffffff');S.globalAlpha=1}}
const gsBoost=()=>{const u=giAgo('drink',5.5);return u>=1?2.5:1};
const gsCanClick=()=>gsTap('can',()=>giRun('can1',.8,()=>{gnz('fizz',.35,.05,'highpass',5000);speak('gs-can','Пшш! 🥤',306,104,1.2)}),
  ()=>{if(!fredFree()){speak('gs-can','Фреда немає 🤷',306,104,1.4);return}
    giRun('drink',5.5,()=>{gnz('fizz',.3,.05,'highpass',5000);for(let i=0;i<3;i++)gsnd('gulp',220-i*20,.08,'sine',.05,.3+i*.18);fredSay('Буль-буль… ⚡',1.2);later(1.3,()=>fredSay('Я на енергії! 🔥',1.6))})});

/* gaming chair: 1× a little swivel «Ей!», 2× a full spin «Віііі!» (with Fred) */
function gsChairOff(){return wob(giAgo('chair1',.6),.6,2,14)+wob(giAgo('chair2',1.2),1.2,2,10)}
function gsFredSpinFront(){const u=giAgo('chair2',1.2);return u>=0&&u>.35&&u<.8}
const gsChairClick=()=>gsTap('chair',()=>giRun('chair1',.6,()=>{gnz('creak',.25,.04,'bandpass',900,4);fredSay('Ей! 😠',1.2)}),
  ()=>giRun('chair2',1.2,()=>{gnz('whoosh',.9,.05,'bandpass',600,2);fredSay('Віііі! 🌀',1.4)}));

/* Fred's own headset (in front of Fred, so it wins over a click on him): 1× bomb sounds from it, 2× he takes it off */
const gsHeadLift=()=>giAgo('hoff',2.6)>=0;
const gsHeadHit=(x,y)=>!!fredFree()&&x>=277&&x<=295&&y>=109&&y<=116;   // starts at the headset band, so the monitor keeps its own click
const gsHeadClick=()=>gsTap('head',()=>giRun('head1',1.6,()=>{for(let i=0;i<3;i++)gsnd('pew',900-i*80,.05,'square',.025,i*.12);for(let i=0;i<2;i++)gsnd('beep',1760,.06,'square',.02,.5+i*.3);speak('gs-head','💣 Bomb has been planted',FRED.x,FRED.sy-46,1.8)}),
  ()=>giRun('hoff',2.6,()=>{gnz('rustle',.2,.03,'highpass',2500);fredSay('Що? Я не чув! 🎧',1.8)}));

/* coffee machine (the bell keeps its own click): 1× brews a latte, 2× «Молоко закінчилось 🥲» */
function gsBrewFx(t){const u=giAgo('brew',2.6),dx=110,dy=62;if(u<0)return;
  for(let k=0;k<7;k++){const ph=(u*.9+k/7)%1;S.globalAlpha=.7*(1-ph);Rh(218+dx+Math.sin(ph*7+k)*1.5,118+dy-ph*16,.5,1,'#ffffff')}S.globalAlpha=1;
  const f=Math.min(1,u/1.6);R(216+dx,119+dy+Math.round(3-3*f),4,Math.round(3*f),'#a0703a')}
const gsCoffeeClick=()=>gsTap('coffee',()=>giRun('brew',2.6,()=>{for(let i=0;i<6;i++)gnz('bubble',.08,.03,'lowpass',600,1,i*.2);later(1.6,()=>speak('gs-coffee','Ваше лате ☕',328,160,1.8))}),
  ()=>giRun('nomilk',2,()=>{gsnd('sad',523,.18,'triangle',.05);gsnd('sad2',392,.3,'triangle',.05,.18);speak('gs-coffee','Молоко закінчилось 🥲',328,160,2)}));

/* headsets on the right wall: 1× swing on the hook, 2× a client call rings — nobody is free, Fred is in a match */
function gsHeadsets(){const u2=giAgo('hs2',3.2),ring=u2>=0&&u2<2.2,sw=wob(giAgo('hs1',1.4),1.4,2,10);
  [[364,.36],[375,.34]].forEach(([x0,v],i)=>{const y=Math.round(wy(x0,v)),x=Math.round(x0+sideOff(x0,4))+(i===0?sw:0)+(ring&&i===0?(Math.floor(T*30)%2?1:-1):0);
    R(Math.min(x,x0),y,Math.abs(x0-x)+1,1,'#8a8a9a');S.globalAlpha=.3;R(x-5,y+4,7,5,'#000');S.globalAlpha=1;R(x-3,y+2,7,1,'#2a2a33');R(x-4,y+3,2,4,'#2a2a33');R(x+3,y+3,2,4,'#2a2a33');
    Rh(x+3.5,y+4,1,1,ring&&i===0&&Math.floor(T*4)%2?'#ff5a5a':'#4ea3f2')})}
const gsHeadsetsHit=(x,y)=>x>=354&&x<=380&&y>=wy(364,.36)-3&&y<=wy(364,.36)+10;
const gsHeadsetsClick=()=>gsTap('hs',()=>giRun('hs1',1.4,()=>gnz('creak',.2,.03,'bandpass',1100,5)),
  ()=>giRun('hs2',3.2,()=>{for(let i=0;i<4;i++){gsnd('ring',480,.12,'square',.025,i*.4);gsnd('ring2',620,.12,'square',.025,i*.4+.13)}
    const y=Math.round(wy(364,.36))-6;speak('gs-hs','Дзвінок клієнта! 📞',360,y,1.6);later(.8,()=>fredSay('Я в грі, хтось візьміть! 🎮',1.6));later(2.4,()=>speak('gs-hs','Пропущений дзвінок 📵',360,y,1.6))}));

/* chart on the right wall: 1× the line climbs «CSAT росте 📈», 2× it falls — Fred is outraged */
function gsChartK(){const c=gi().chart;if(!c)return .5;return lerp(c.from,c.to,ez(Math.min(1,(T-c.t0)/1.2)))}
function gsChartPaint(x,y,hh,u){R(x,y,1,hh,'#f2ead8');if(u<.1||u>.9)return;const k=gsChartK(),s=(k-.5)*2,uu=(u-.1)/.8;
  const h=cl(.5+s*(uu-.5)*.75+.05*Math.sin(uu*13),.1,.9),ly=Math.round(y+hh*(1-h)*.9+hh*.05);
  R(x,ly+1,1,Math.max(0,Math.round(y+hh*.95)-ly-1),'#dce8f6');R(x,ly,1,1,k<.35?'#e8414f':'#4ea3f2')}
function gsChartTo(to){gi().chart={from:gsChartK(),to,t0:T}}
const gsChartHit=(x,y)=>x>=332&&x<=356&&y>=wy(x,.24)&&y<=wy(x,.5);
const gsChartClick=()=>gsTap('chart',()=>giRun('chart1',1.4,()=>{gsChartTo(1);[523,659,784].forEach((f,i)=>gsnd('up'+i,f,.12,'triangle',.04,i*.12));speak('gs-chart','CSAT росте 📈',344,Math.round(wy(344,.22))-6,1.6)}),
  ()=>giRun('chart2',2,()=>{gsChartTo(0);[523,415,330].forEach((f,i)=>gsnd('dn'+i,f,.14,'triangle',.04,i*.14));later(.6,()=>fredSay('Хто закрив тікет без відповіді?! 😤',2))}));

/* stockings under the map: 1× they swing, 2× a candy cane drops out onto the sofa «Солодкого! 🍬» */
function gsStockings(){const C=['#c62a3a','#2e7a4e','#c62a3a'],u1=giAgo('stk1',1.6),amp=.6+(u1>=0?2.4*(1-u1/1.6):0),f=u1>=0?260:700;
  for(let i=0;i<3;i++){const x=166+i*9,y=102,sw=Math.round(Math.sin(performance.now()/f+i)*amp);R(x+1,y-2,1,2,'#d8cfbf');R(x+sw,y,5,7,C[i]);R(x+sw,y,5,2,'#f5f3ef');R(x+sw+2,y+5,5,3,C[i]);R(x+sw+5,y+6,1,2,'#f5f3ef')}}
function gsCandyDraw(){const u=giAgo('candy',4);if(u<0)return;const x=178,y=u<.5?Math.round(110+ (u/.5)**2*22):132,a=u>3.4?(4-u)/.6:1;
  S.globalAlpha=a;R(x,y-6,1,6,'#ffffff');R(x+1,y-7,2,1,'#ffffff');R(x+3,y-6,1,2,'#ffffff');for(let k=0;k<3;k++)R(x,y-5+k*2,1,1,'#e8414f');R(x+2,y-7,1,1,'#e8414f');S.globalAlpha=1}
const gsStockClick=()=>gsTap('stk',()=>giRun('stk1',1.6,()=>gnz('stk',.2,.02,'highpass',3000)),
  ()=>giRun('candy',4,()=>{later(.5,()=>{gsnd('tick',1568,.06,'triangle',.05);speak('gs-stk','Солодкого! 🍬',178,98,1.6)})}));

/* fairy lights: 1× next mode (twinkle → steady → chase), 2× a colour run for 3 s */
function gsFairy(t){const mode=(gsf().fairy||0)%3,run=giAgo('fairy2',3)>=0,col='#cfe2ff',step=Math.floor(T*5);
  for(let x=2;x<W-2;x++){const y=Math.round(yc(x))+3+Math.round(2*Math.sin(x*.35));R(x,y,1,1,'#1a1428');if(x%8)continue;
    const i=x/8|0,on=run?true:mode===1?true:mode===2?(i+step)%5<2:Math.sin(t*2.2+x*.7)>-.3,c=run?BUL[(i+step)%5]:col;
    if(on){S.globalAlpha=.3;R(x-1,y+1,3,3,c);S.globalAlpha=1}R(x,y+1,1,2,on?c:'#4a4040')}}
const gsFairyHit=(x,y)=>Math.abs(y-(yc(x)+5))<=3;
const gsFairyClick=(x,y)=>gsTap('fairy',()=>{const f=gsf();f.fairy=((f.fairy||0)+1)%3;gsnd('fairy',1320,.05,'triangle',.04);speak('gs-fairy',['Мерехтіння ✨','Рівне світло 💡','Біжучий вогник 🏃'][f.fairy],cl(x,40,344),Math.round(yc(x))+10,1.2)},
  ()=>giRun('fairy2',3,()=>{[1047,1319,1568,2093].forEach((f,i)=>gsnd('run'+i,f,.08,'triangle',.03,i*.1))}));

/* door + wreath: 1× jingle bells and sparkles on the wreath, 2× «Тук-тук!» — the door opens, a curious voice, it closes */
function gsDoorFx(){const u=giAgo('door1',1.2);if(u<0)return;const wx=31,wyy=Math.round(lerp(wy(31,.36),yf(31),.3));for(let k=0;k<5;k++){const a=k*1.3+u*6;if(Math.floor(u*8+k)%2)R(Math.round(wx+Math.cos(a)*6),Math.round(wyy+Math.sin(a)*6),1,1,'#fff1a0')}}
const gsDoorHit=(x,y)=>x>=14&&x<=48&&y>=wy(x,.34)&&y<=yf(x);
const gsDoorClick=()=>gsTap('door',()=>giRun('door1',1.2,()=>{[2093,2637,2349,3136].forEach((f,i)=>gsnd('bell'+i,f,.35,'sine',.035,i*.07));speak('gs-door','Дзінь-дзінь 🔔',31,58,1.2)}),
  ()=>giRun('door2',3.4,()=>{for(const w of [0,.2,.4])noise(.09,.08,'lowpass',240,1,w);speak('gs-door','Тук-тук!',31,58,1);
    later(.7,()=>{ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+2.2)});later(1.1,()=>speak('gs-door','А тут ігровий автомат? 👀',40,70,2))}));

/* the moon in the window: 1× it winks */
function gsMoonWink(){const u=giAgo('moon',.7);if(u<0||u>.55)return;const x=86,y=40,w=58,h=48,cx=x+w-14,cy=y+12,uu=(cy-y)/h;
  const sky=mixHex(mixHex('#141c44','#3a3a6e',uu*.8),mixHex('#6fa8e0','#cfe6ff',uu),TOD.L);disc(cx+2,cy-1,4,sky)}
const gsMoonClick=()=>giRun('moon',.7,()=>{gsnd('wink',2637,.18,'sine',.04);speak('gs-moon','😉',130,40,.9)});

/* =================================================================== new decor */

/* world clocks on the left wall above the door: Kyiv / New York / Tokyo (support works 24/7).
   The middle of the back wall is under the room title and the exit button, so they live here.
   Seen at an angle, so each face is an upright ellipse; the nearer one (smaller x) is a bit bigger. */
const GS_CLK=[{x:15,off:2,n:'KYIV'},{x:33,off:-5,n:'NY'},{x:52,off:9,n:'TOKYO'}];
function gsClockHours(off){const d=new Date();return((d.getUTCHours()+d.getUTCMinutes()/60+off)%24+24)%24}
function gsEll(cx,cy,rx,ry,c){for(let dy=-ry;dy<=ry;dy++){const w=Math.round(rx*Math.sqrt(1-(dy/(ry+.5))**2));R(cx-w,cy+dy,w*2+1,1,c)}}
function gsClocks(){const u=giAgo('clk1',1.4),spin=u>=0?ez(u/1.4)*Math.PI*2*3:0;
  for(const c of GS_CLK){const h=gsClockHours(c.off),y=Math.round(wy(c.x,.2)),ry=c.x<30?6:5,rx=ry-2;
    S.globalAlpha=.3;gsEll(c.x+1,y+1,rx,ry,'#000');S.globalAlpha=1;                                // shadow on the wall
    gsEll(c.x,y,rx+1,ry+1,'#2a1d14');gsEll(c.x,y,rx,ry,'#f2ead8');R(c.x,y-ry,1,1,'#2a1d14');
    const am=(h%1)*Math.PI*2+spin*12,ah=(h%12)/12*Math.PI*2+spin,sx=rx/ry;
    for(let k=1;k<=ry-1;k++)R(Math.round(c.x+Math.sin(am)*k*sx),Math.round(y-Math.cos(am)*k),1,1,'#3a3a44');
    for(let k=1;k<=ry-3;k++)R(Math.round(c.x+Math.sin(ah)*k*sx),Math.round(y-Math.cos(ah)*k),1,1,'#c62a3a');
    ptext(c.n,c.x-c.n.length*2+1,y+ry+3,'#9aa8c0')}}
function gsJapanFlash(){const u=giAgo('jp',2.2);if(u<0||Math.floor(u*3)%2)return;R(236,86,8,6,'#b6ffb0');S.globalAlpha=.3;disc(240,89,6,'#b6ffb0');S.globalAlpha=1}
function gsTokyoLine(){const h=gsClockHours(9);return h>=5&&h<12?'О, в Токіо вже ранок! 🗾':h<17?'У Токіо зараз день 🗾':h<22?'У Токіо вже вечір 🗾':'У Токіо вже ніч 🌙'}
const gsClockClick=()=>gsTap('clk',()=>giRun('clk1',1.4,()=>{for(let i=0;i<8;i++)gnz('tick',.02,.03,'highpass',5000,1,i*.15)}),
  ()=>giRun('jp',2.2,()=>{speak('gs-clk',gsTokyoLine(),52,32,2.2);gsnd('jpc',1568,.2,'sine',.04)}));

/* rubber duck on Fred's desk (rubber-duck debugging for hard tickets): 1× «Кря!», 2× it «listens» — «💡 Ідея!» */
function gsDuck(){const u1=giAgo('duck1',.4),u2=giAgo('duck2',3),y=hopY(u1,.4,2);
  R(265,116+y,6,3,'#ffd34a');R(265,115+y,1,1,'#ffd34a');R(269,113+y,3,3,'#ffd34a');R(272,114+y,2,1,'#ff8a3c');R(270,114+y,1,1,'#1d1d24');R(266,118+y,5,1,'#d8a820');
  if(u2>=1.4){const b=Math.floor(u2*6)%2;R(269,105,3,3,b?'#fff6a0':'#ffd34a');R(270,108,1,1,'#9aa8c0');S.globalAlpha=.25;disc(270,106,4,'#fff6a0');S.globalAlpha=1}}
const gsDuckClick=()=>gsTap('duck',()=>giRun('duck1',.4,()=>{gsnd('q1',1250,.05,'square',.03);gsnd('q2',950,.07,'square',.03,.06);speak('gs-duck','Кря! 🦆',268,102,1)}),
  ()=>giRun('duck2',3,()=>{speak('gs-duck','🤔…',268,98,1.2);later(1.4,()=>{gsnd('idea',1568,.12,'triangle',.05);gsnd('idea2',2093,.16,'triangle',.05,.1);speak('gs-duck','💡 Ідея!',268,96,1.4)})}));

/* anti-stress ball on a pouf: 1× it squashes and slowly comes back, 2× it flies over to the other pouf */
function gsBallPos(i){return{x:GSPOUF[i].x-6,y:189}}
function gsBall(){const s=gi();if(s.ballAt!=null&&s.bflipAt&&T>=s.bflipAt){s.ballAt=1-s.ballAt;s.bflipAt=0}const at=s.ballAt==null?(s.ballAt=0):s.ballAt;
  const u1=giAgo('ball1',.9),u2=giAgo('ball2',1.4);let {x,y}=gsBallPos(at),hh=3;
  if(u1>=0)hh=Math.max(1,Math.round(3-2*(1-ez(u1/.9))));
  if(u2>=0){const v=u2/1.4,B=gsBallPos(1-at);x=Math.round(lerp(x,B.x,v));y=Math.round(lerp(y,B.y,v)-Math.sin(v*Math.PI)*40)}
  S.globalAlpha=.25;R(x-2,y+1,5,1,'#000');S.globalAlpha=1;R(x-2,y-hh+1,5,hh,'#ff7ab8');R(x-1,y-hh,3,1,'#ff9ccb');R(x-1,y-hh+1,1,1,'#ffd0e6')}
function gsBallHit(x,y){const s=gi(),p=gsBallPos(s.ballAt||0);return giAgo('ball2',1.4)<0&&x>=p.x-4&&x<=p.x+4&&y>=p.y-6&&y<=p.y+3}
const gsBallClick=()=>gsTap('ball',()=>giRun('ball1',.9,()=>gnz('squish',.2,.05,'lowpass',320)),
  ()=>giRun('ball2',1.4,()=>{gi().bflipAt=T+1.4;gnz('whoosh',.5,.04,'bandpass',800,2);later(1.35,()=>{gsnd('boing',180,.25,'sine',.06);speak('gs-ball','Ляп! 😆',GSPOUF[1-(gi().ballAt||0)].x,172,1)})}));

/* thank-you wall: client sticky notes on the right wall by Fred's corner */
const GS_STK=[[315,.38,'#ffe27a'],[321,.36,'#ff9ec7'],[316,.47,'#9be7a0'],[322,.46,'#8fd0ff'],[318,.56,'#ffd08a']];
const GS_THANKS=['Дякую, ви найкращі! 💛','Песик знову слухається 🐶','Відповіли за 2 хвилини! ⚡','Ви врятували мій ранок ☀️','10 з 10, рекомендую 🌟'];
function gsStickers(){const s=gi(),u1=giAgo('stk2',2.4),u2=giAgo('stkw',1.6);
  GS_STK.forEach(([x0,v,c],i)=>{let dx=0,dy=u2>=0?Math.round(Math.sin(T*22+i*2)*(1-u2/1.6)):0,a=1;
    if(u1>=0&&s.stkI===i){if(u1<.6){dx=-Math.round(u1/.6*6);dy-=Math.round(u1/.6*4);a=1-u1/.6}else if(u1<2)return;else a=(u1-2)/.4}
    S.globalAlpha=Math.max(0,a);for(let k=0;k<4;k++){const x=x0+k,y=Math.round(wy(x,v));R(x+dx,y+dy,1,4,k===0?shade(c,-.15):c)}S.globalAlpha=1})}
const gsStkHit=(x,y)=>x>=313&&x<=330&&y>=wy(x,.33)&&y<=wy(x,.64);
const gsStkClick=()=>gsTap('stkr',()=>giRun('stk2',2.4,()=>{const i=Math.floor(Math.random()*GS_STK.length);gi().stkI=i;gnz('peel',.12,.03,'highpass',3500);speak('gs-thanks',GS_THANKS[i],312,Math.round(wy(320,.3))-4,2)}),
  ()=>giRun('stkw',1.6,()=>gnz('rustle',.6,.025,'highpass',3000)));

/* old rotary phone on the window sill: 1× it rings, 2× the answering machine (nobody is free to pick up) */
function gsPhone(){const u1=giAgo('ph1',1.8),sh=u1>=0&&u1<1.4?(Math.floor(T*25)%2?1:-1):0,hy=u1>=0&&u1<1.4&&Math.floor(T*12)%2?-1:0;
  R(88+sh,85,11,5,'#e9dcc2');R(88+sh,89,11,1,'#b8a888');disc(93+sh,87,2,'#3a3a44');R(93+sh,87,1,1,'#e9dcc2');
  R(87+sh,83+hy,13,2,'#2a2a33');R(87+sh,84+hy,2,2,'#2a2a33');R(98+sh,84+hy,2,2,'#2a2a33');R(99+sh,88,1,2,'#3a3a44')}
const gsPhoneClick=()=>gsTap('ph',()=>giRun('ph1',1.8,()=>{for(let i=0;i<6;i++)gsnd('rg'+(i%2),i%2?480:440,.07,'square',.025,Math.floor(i/2)*.45+(i%2)*.08);speak('gs-ph','Дзинь-дзинь! ☎️',93,76,1.4)}),
  ()=>giRun('ph2',3,()=>{gsnd('am',1000,.3,'sine',.04,.1);speak('gs-ph','Залиште повідомлення після сигналу… 📼',100,74,2.6)}));

/* «fastest reply» trophy on the window sill: 1× a sparkle, 2× the winner of the week */
function gsTrophy(){const u1=giAgo('tr1',.8);R(114,80,7,5,'#e8c14a');R(114,80,7,1,'#fff1a0');R(112,81,2,1,'#e8c14a');R(112,82,1,2,'#e8c14a');R(121,81,2,1,'#e8c14a');R(122,82,1,2,'#e8c14a');
  R(116,85,3,2,'#c8a02a');R(114,87,7,2,'#8a6a2a');R(115,81,1,2,'#fff6c2');
  if(u1>=0&&Math.floor(u1*6)%2===0){R(121,78,1,3,'#ffffff');R(120,79,3,1,'#ffffff')}}
const gsTrophyClick=()=>gsTap('tr',()=>giRun('tr1',.8,()=>gsnd('ting',2637,.25,'sine',.04)),
  ()=>giRun('tr2',2.6,()=>{const n=gsPick(['Fred','Dana','Dean']);[784,988,1175].forEach((f,i)=>gsnd('fan'+i,f,.12,'triangle',.04,i*.1));speak('gs-tr','Переможець тижня: '+n+' 🏆',117,70,2.4)}));

/* darts on the right wall under the chart: 1× one dart, 2× three in a row */
const GS_DB={x0:336,x1:352,v0:.6,v1:.72};
function gsDartAt(u,v){const x=GS_DB.x0+u*(GS_DB.x1-GS_DB.x0);return[Math.round(x),Math.round(wy(x,GS_DB.v0+v*(GS_DB.v1-GS_DB.v0)))]}
function gsDartboard(){const {x0,x1,v0,v1}=GS_DB;
  for(let x=x0;x<=x1;x++){const u=(x-x0)/(x1-x0),top=wy(x,v0),bot=wy(x,v1),hh=bot-top;
    for(let r=0;r<Math.round(hh);r++){const v=(r+.5)/hh,d=Math.hypot((u-.5)*2,(v-.5)*2);if(d>1)continue;const an=Math.atan2(v-.5,u-.5),seg=Math.floor((an+Math.PI)/(Math.PI/5))%2;
      R(x,Math.round(top+r),1,1,d<.14?'#e8414f':d<.26?'#2e9a4e':d>.86?'#1d1d24':(d>.55&&d<.68)?(seg?'#e8414f':'#2e9a4e'):(seg?'#f2ead8':'#1d1d24'))}}
  for(const dd of gi().darts||[]){const [x,y]=gsDartAt(dd.u,dd.v);R(x-3,y,3,1,'#cfd4db');R(x-4,y-1,1,3,dd.c)}}
function gsDartFly(){const f=gi().fly;if(!f)return;const u=(T-f.t0)/.35;if(u>=1){(gi().darts=gi().darts||[]).push(f);gi().fly=null;gnz('thunk',.06,.08,'lowpass',900);return}
  const [tx,ty]=gsDartAt(f.u,f.v),x=Math.round(lerp(300,tx,u)),y=Math.round(lerp(170,ty,u)-Math.sin(u*Math.PI)*14),L=Math.max(2,Math.round(6*(1-u))+2);R(x-L,y,L,1,'#cfd4db');R(x-L-1,y-1,1,3,f.c)}
function gsThrow(){const s=gi();if((s.darts||[]).length>=3)s.darts=[];const r=Math.random(),c=gsPick(['#ff5a5a','#4ea3f2','#ffd34a']);let u,v,msg;
  if(r<.25){u=.5;v=.5;msg='Яблучко! 🎯'}else if(r<.8){const a=Math.random()*Math.PI*2,d=.3+Math.random()*.5;u=.5+Math.cos(a)*d/2;v=.5+Math.sin(a)*d/2;msg=gsPick(['Непогано! 👍','Майже! 😏','+20 🎯'])}else{u=Math.random()<.5?-.35:1.35;v=Math.random();msg='Мимо 😅'}
  s.fly={u,v,c,t0:T};gnz('swish',.2,.03,'bandpass',1400,3);later(.4,()=>speak('gs-dart',msg,344,Math.round(wy(344,.58))-6,1.2))}
const gsDartHit=(x,y)=>x>=335&&x<=353&&y>=wy(x,.58)&&y<=wy(x,.74);
const gsDartClick=()=>gsTap('dart',()=>{if(gi().fly||giAgo('dart2',1.8)>=0)return;giRun('dart1',.5,gsThrow)},()=>giRun('dart2',1.8,()=>{gsThrow();later(.55,gsThrow);later(1.1,gsThrow)}));

/* game console with a gamepad on the floor by the right pouf: 1× the pad vibrates, 2× the console boots «Press Start» */
function gsConsole(){const u1=giAgo('pad1',.7),u2=giAgo('pad2',3),j=u1>=0?(Math.floor(T*40)%2?1:-1):0;
  S.globalAlpha=.25;R(254,205,16,1,'#000');S.globalAlpha=1;R(255,198,14,6,'#1d1f27');R(255,198,14,1,'#3a3a46');R(257,201,6,1,'#0b0d12');
  const on=u2>=0,a=on?.5+.5*Math.sin(u2*6):0;R(266,200,2,1,on?'#4af0ff':'#2a3a4a');if(on){S.globalAlpha=a*.4;disc(267,200,3,'#4af0ff');S.globalAlpha=1}
  R(262,204,1,2,'#2a2a33');R(258+j,206,9,3,'#2a2a33');R(258+j,206,9,1,'#3a3a46');R(259+j,207,1,1,'#4ea3f2');R(265+j,207,1,1,'#e8414f')}
const gsPadClick=()=>gsTap('pad',()=>giRun('pad1',.7,()=>gsnd('buzz',55,.5,'square',.025)),
  ()=>giRun('pad2',3,()=>{[392,523,659,784].forEach((f,i)=>gsnd('boot'+i,f,.14,'triangle',.04,i*.12));later(.6,()=>speak('gs-pad','Press Start ▶️',262,186,1.8))}));

/* jackpot board on top of the slot machine: wins this visit; a click tells the room record (kept for the session) */
function gsJackpotBoard(){const n=gss().wins||0,{x}=gsSlotTop(),bx=x-11,by=94;R(bx-1,by-1,23,10,'#d8b04a');R(bx,by,21,8,'#1a0a0e');disc(bx+4,by+4,2,'#ffd34a');R(bx+3,by+3,1,1,'#fff6c2');
  ptext(String(Math.min(99,n)),bx+9,by+2,n?'#ffd34a':'#8a6a2a');R(x-1,by+9,2,1,'#5a3a1a')}
function gsCountWin(kind){const g=gss(),f=gsf();g.wins=(g.wins||0)+1;if(kind===3)g.jacks=(g.jacks||0)+1;f.rec=Math.max(f.rec||0,g.wins)}
const gsBoardClick=()=>{const g=gss(),f=gsf();gsnd('coin',1568,.1,'triangle',.04);speak('gs-board','Виграшів: '+(g.wins||0)+' · Рекорд кімнати: '+(f.rec||0)+' 🎰',gsSlotTop().x+10,84,2.2)};
const gsBoardHit=(x,y)=>{const {x:cx}=gsSlotTop();return x>=cx-12&&x<=cx+11&&y>=92&&y<=104};

/* themed ornaments on the tree (no click of their own: the tree click is the party) */
function gsOrnaments(){const x=GS_TREE.x;
  R(x-9,157,5,3,'#3a3a46');R(x-8,158,1,1,'#7dff6a');R(x-6,158,1,1,'#e8414f');                    // gamepad
  disc(x+7,168,2,'#d0303f');R(x+7,166,1,1,'#ffffff');R(x+5,168,1,1,'#ffffff');R(x+9,168,1,1,'#ffffff');   // casino chip
  R(x-4,175,5,1,'#26262e');R(x-5,176,1,2,'#26262e');R(x+1,176,1,2,'#26262e');                      // tiny headset
  disc(x+2,150,1,'#ffd34a')}

/* =================================================================== wiring */
// clicks in priority order (things in front first); the existing GSCLICKS stay in the middle
const GS_ITEM_FIRST=[
  {box:[123,45,137,59],on:gsMoonClick},
  {box:[85,80,101,91],on:gsPhoneClick},{box:[111,77,123,90],on:gsTrophyClick},
  {box:[264,110,274,120],on:gsDuckClick},{box:[253,97,266,123],on:gsTowerClick},
  {box:[300,110,310,120],on:gsCanClick},
  {hit:gsBoardHit,on:gsBoardClick}];
const GS_ITEM_LAST=[
  {box:[6,34,64,58],on:gsClockClick},
  {box:[164,99,192,111],on:gsStockClick},
  {box:[102,110,222,148],on:gsSofaClick},
  {box:[136,188,156,204],on:()=>gsPoufClick(0)},{box:[230,188,250,204],on:()=>gsPoufClick(1)},
  {box:[228,116,248,147],on:gsPlantClick},
  {box:[276,140,296,157],on:gsChairClick},
  {box:[321,168,335,187],on:gsCoffeeClick},
  {hit:gsHeadsetsHit,on:gsHeadsetsClick},{hit:gsChartHit,on:gsChartClick},{hit:gsStkHit,on:gsStkClick},{hit:gsDartHit,on:gsDartClick},
  {box:[252,195,272,209],on:gsPadClick},
  {hit:gsDoorHit,on:gsDoorClick},
  {hit:gsFairyHit,on:gsFairyClick},
  {hit:gsRugHit,on:gsRugClick}];
{const base=GSCLICKS.splice(0);GSCLICKS.push(...GS_ITEM_FIRST,...base,...GS_ITEM_LAST)}
// in front of people: Fred's headset (over Fred himself) and the ball on a pouf (over whoever sits there)
// the keyboard peeks out on both sides of Fred: only those visible bits take the click, the middle stays Fred's
const gsKeyHit=(x,y)=>y>=116&&y<=124&&((x>=272&&x<278)||(x>292&&x<=298));
const GSPRE=[{hit:gsHeadHit,on:gsHeadClick},{hit:gsBallHit,on:gsBallClick},{hit:gsKeyHit,on:gsKeyClick}];
