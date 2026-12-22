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
// digits for the boards and signs (the pixel font had none, so numbers drew as blanks)
Object.assign(PF,{'0':["###","#.#","#.#","#.#","###"],'1':[".#.","##.",".#.",".#.","###"],'2':["###","..#","###","#..","###"],'3':["###","..#",".##","..#","###"],'4':["#.#","#.#","###","..#","..#"],
  '5':["###","#..","###","..#","###"],'6':["###","#..","###","#.#","###"],'7':["###","..#",".#.",".#.",".#."],'8':["###","#.#","###","#.#","###"],'9':["###","#.#","###","..#","###"]});
Object.assign(PF,{K:["#.#","#.#","##.","#.#","#.#"],Y:["#.#","#.#",".#.",".#.",".#."]});

/* =================================================================== existing objects */

/* sofa: 1× the whole sofa bounces «Пуф!», 2× the three cushions bounce one after another */
function gsSofaDraw(){const u1=giAgo('sofa1',.35),u2=giAgo('sofa2',.9),x=GS_SOFA,y=148,c='#3e6a4a',cd='#2a4a34',cl2='#5e8e68',a=hopY(u1,.35,2);
  R(x,y-36+a,104,22,cd);
  for(let i=0;i<3;i++){const o=a+(u2>=0?hopY(u2-i*.18,.36,3):0);R(x+3+i*33,y-34+o,32,18,c);R(x+3+i*33,y-34+o,32,1,cl2)}
  R(x,y-16,104,8,c);R(x,y-16,104,1,cl2);R(x,y-8,104,8,cd);R(x+2,y,3,2,'#2a1d14');R(x+99,y,3,2,'#2a1d14');gsPillows()}
const gsSofaClick=()=>gsTap('sofa',()=>giRun('sofa1',.35,()=>{gnz('sofa',.18,.07,'lowpass',380);speak('gs-sofa','Пуф!',162,106,1.1)}),
  ()=>giRun('sofa2',.9,()=>{for(let i=0;i<3;i++)gnz('sofa',.16,.06,'lowpass',360+i*40,1,i*.18);speak('gs-sofa','Пуф-пуф-пуф! 🛋️',162,106,1.4)}));

/* poufs: 1× hop and spin, 2× they roll and swap places (if nobody sits on them) */
const GSPOUF=[{x:146,c:'#c0443e'},{x:240,c:'#e8d8b0'}];   // knitted red and cream (21.12)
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
function gsPlantDraw(){const x=246,y=146,   // 21.12: moved right to make room for the floor lamp
  u1=giAgo('plant1',1.2),u2=giAgo('plant2',2.4),dx=wob(u1,1.2,1,16),grow=gi().grow||0;
  R(x-4,y-8,9,8,'#c9a24a');R(x-4,y-8,9,2,'#e9c15c');R(x-4,y-4,9,1,'#c62a3a');   // pot wrapped in gold foil with a red ribbon
  const L=[[0,-20],[-5,-16],[4,-17],[-7,-11],[6,-12],[-2,-14],[2,-24]].concat([[-4,-27],[4,-28],[0,-31]].slice(0,grow));
  for(const [lx,ly] of L)R(x+lx-1+(ly<-15?dx:0),y+ly+3,3,4,'#2e6a3e');                                     // poinsettia: green leaves below,
  for(const [lx,ly] of L)if(ly<-10){R(x+lx-1+(ly<-15?dx:0),y+ly,3,3,'#d0303f');R(x+lx+(ly<-15?dx:0),y+ly+1,1,1,'#ffd34a')}   // red bracts with gold centres on top
  if(u2>=0&&u2<1.7){const cx=x-16,cy=y-38,tilt=Math.min(1,u2/.3);R(cx,cy,7,5,'#6a8ab8');R(cx,cy,7,1,'#9ab4dc');R(cx-2,cy+1,2,3,'#4a6a98');   // watering can + handle
    for(let k=0;k<4;k++)R(cx+7+k,cy+1+Math.round(k*tilt*.8),1,1,'#4a6a98');
    if(u2>.3)for(let k=0;k<6;k++){const ph=((u2-.3)*1.8+k/6)%1;R(cx+11+(k%2),Math.round(cy+4+ph*16),1,2,'#7bc8ff')}}}
const gsPlantClick=()=>gsTap('plant',()=>giRun('plant1',1.2,()=>{gnz('leaf',.25,.03,'highpass',3800);speak('gs-plant','Полий мене 💧',246,112,1.6)}),
  ()=>giRun('plant2',2.4,()=>{gnz('water',1.3,.03,'highpass',2200,1,.3);later(1.7,()=>{gi().grow=Math.min(3,(gi().grow||0)+1);gsnd('grow',880,.12,'triangle',.05);gsnd('grow2',1175,.14,'triangle',.05,.1);speak('gs-plant','Дякую! 🌱',246,104,1.6)})}));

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

/* the coffee counter runs along the right wall in the near corner (owner's wish, 19.12): help-desk bell, coffee machine,
   a basket of candy. Coffee: 1× brews a latte; when the cup is ready someone free walks over, takes it, drinks it at the
   counter and puts the empty cup back; 2× «Молоко закінчилось 🥲». Everything on the counter sits on its top face. */
// sized to the people (they are drawn at one size everywhere, so the table can't take the wall's big near-corner scale):
// waist-high to a standing person, a shallow wall table further back along the wall; the person stands at its front edge
const GS_CT={x0:348,x1:380,v:.92,d:13},GS_CUPSPOT={x:331,y:195};   // 21.12 (2): longer and deeper again   // 21.12: moved towards us, deeper, same length
const gsCt=(x,dd)=>[Math.round(x+sideOff(x,dd)),Math.round(wy(x,GS_CT.v))];      // a point on the counter top: wall column x, dd units out
function gsCounter(t){const {x0,x1,v,d}=GS_CT,vb=v+.025;
  // legs first (the two at the wall, then the two in front), then the thick top on them
  for(const [x,dd] of [[x0+1,1],[x1-1,1],[x0+1,d-1],[x1-1,d-1]]){const xs=Math.round(x+sideOff(x,dd)),a=Math.round(wy(x,vb)),b=Math.round(wy(x,1));
    R(xs,a,2,b-a,dd>1?'#5e3a20':'#4a2e1a');R(xs,b-1,2,1,'#2a1a10')}
  {for(let x=x0;x<=x1;x++){const X=Math.round(x+sideOff(x,d/2)),y=Math.round(wy(x,.965));R(X,y,1,1,'#6e4c32')}}  // lower shelf rail
  wallBox(x0,x1,v,vb,d,{front:'#8a6446',tb:'#b48660',end:'#5e3a20',paint:(xs,a,b)=>{R(xs,a,1,1,'#b48660');R(xs,b-1,1,1,'#5e3a20')}});
  gsBell();gsMachine(t);gsBasket(t);gsCupOnCounter()}
function gsBell(){const [x,y]=gsCt(378,11),g=gss(),q=g.bellT&&T-g.bellT<.4?wob(T-g.bellT,.4,1,40):0;
  R(x-3,y-1,7,1,'#8a6a2a');R(x-2+q,y-4,5,3,'#e9c15c');R(x-1+q,y-4,1,1,'#fff6c2');R(x+q,y-5,1,1,'#fff6c2')}
function gsMachine(t){const [x,y]=gsCt(362,6),X=x-6,Y=y-16,c=gi().cup;
  S.globalAlpha=.3;R(X+2,Y+2,12,16,'#000');S.globalAlpha=1;
  R(X,Y,12,16,'#2a2a33');R(X,Y,12,2,'#4a4a56');R(X+11,Y+2,1,14,'#1a1a20');R(X+2,Y+3,8,4,'#1a1a20');Rh(X+3,Y+4,2,1,'#6fdc8c');R(X+8,Y+4,1,1,'#ff9a3c');
  R(X+2,Y+8,8,2,'#3a3a44');R(X+5,Y+10,2,1,'#6a6a78');R(X+1,Y+14,10,2,'#3a3a44');                                // spout and drip tray
  const u=giAgo('brew',2.6);
  if(u>=0||c==='ready'){R(X+4,Y+11,4,3,'#f2efe8');R(X+8,Y+12,1,1,'#f2efe8');const f=u>=0?Math.min(1,u/1.6):1;if(f>.3)R(X+4,Y+11+(f<.7?1:0),4,f<.7?1:2,'#a0703a');
    if(u>=0&&u<1.6)R(X+5,Y+10,1,1,'#a0703a');
    for(let k=0;k<4;k++){const ph=(t*.9+k/4)%1;S.globalAlpha=.6*(1-ph);Rh(X+6+Math.sin(ph*7+k),Y+10-ph*10,.5,1,'#ffffff')}S.globalAlpha=1}
  for(let k=0;k<2;k++){const ph=(t*.5+k/2)%1;S.globalAlpha=.25*(1-ph);Rh(X+10+Math.sin(ph*6+k)*.5,Y-ph*7,.5,1,'#ffffff')}S.globalAlpha=1}
const gsMachineHit=(x,y)=>{const [mx,my]=gsCt(362,6);return x>=mx-7&&x<=mx+7&&y>=my-17&&y<=my+1};
function gsCupOnCounter(){if(gi().cup!=='empty')return;const [x,y]=gsCt(368,10.5);R(x-2,y-3,4,3,'#f2efe8');R(x+2,y-2,1,1,'#f2efe8');R(x-1,y-3,2,1,'#c9b8a0')}
// the candy basket: 1× the candy jiggles «Цукерочку? 🍬», 2× one hops out and drops back «Ням! 🍭»
const GS_CANDY=['#e8414f','#4ea3f2','#ffd34a','#7dff6a','#ff9ad8'];
function gsBasket(t){const [x,y]=gsCt(373,6),u1=giAgo('bask1',.6),u2=giAgo('bask2',1.2),j=u1>=0?wob(u1,.6,1,30):0;
  R(x-6,y-5,12,5,'#b07a3a');for(let i=0;i<12;i+=2)R(x-6+i,y-5,1,5,'#8a5a28');R(x-6,y-2,12,1,'#8a5a28');R(x-7,y-6,14,1,'#c99050');
  for(let a=0;a<=8;a++){const an=Math.PI*a/8;R(Math.round(x+Math.cos(an)*6),Math.round(y-6-Math.sin(an)*6),1,1,'#8a5a28')}   // the handle
  GS_CANDY.forEach((c,i)=>{const cx=x-5+i*2.2,cy=y-8+(i%2)+(i===2?j:0);R(Math.round(cx),cy,2,2,c);R(Math.round(cx)+(i%2?2:-1),cy,1,1,c)});
  R(x+3,y-11,1,4,'#f2ead8');R(x+3,y-11,2,1,'#e8414f');R(x+4,y-10,1,1,'#f2ead8');                       // a candy cane
  if(u2>=0){const f=u2/1.2,hy=Math.round(-Math.sin(f*Math.PI)*14);R(x-1,y-8+hy,3,2,'#ff9ad8');R(x-2,y-8+hy,1,1,'#ff9ad8');R(x+2,y-8+hy,1,1,'#ff9ad8')}}
const gsBasketHit=(x,y)=>{const [bx,by]=gsCt(373,6);return x>=bx-8&&x<=bx+8&&y>=by-13&&y<=by+1};
const gsBasketClick=()=>gsTap('bask',()=>giRun('bask1',.6,()=>{gnz('rustle',.15,.03,'highpass',3000);speak('gs-bask','Цукерочку? 🍬',gsCt(373,6)[0],gsCt(373,6)[1]-24,1.4)}),
  ()=>giRun('bask2',1.2,()=>{gsnd('pop',880,.08,'sine',.05);later(1.1,()=>gsnd('pop2',660,.06,'sine',.04));speak('gs-bask','Ням! 🍭',gsCt(373,6)[0],gsCt(373,6)[1]-30,1.4)}));
function gsBellClick(){gss().bellT=T;tone(1760,.6,'sine',.15);tone(2637,.5,'sine',.08,.02);const [x,y]=gsCt(378,11);speak('gs-bell','Дзинь! 🛎️',x,y-16,1.2)}
const gsBellHit=(x,y)=>{const [bx,by]=gsCt(378,11);return x>=bx-4&&x<=bx+4&&y>=by-6&&y<=by+1};

// the cup is ready → someone free (not Fred: he's mid-match) comes for it, drinks at the counter, puts the cup back, goes back
function gsCoffeeReady(){const s=gi();s.cup='ready';const [x,y]=gsCt(362,6);speak('gs-coffee','Ваше лате ☕',x,y-28,1.6);
  const free=ROOM?ROOM.list.filter(q=>!q.out&&!q.ovr&&!q.party&&!q.pback&&q.a.name!=='Fred'):[];if(!free.length)return;
  const e=gsPick(free);e.cof={ph:'walk',t0:T,w:0};e.ovr=gsCofStep;e.ovrDraw=gsCofDraw;s.cofBy=e.a.name;s.cofE=e}
function gsCofEnd(e){e.cof=null;e.ovr=null;e.ovrDraw=null;e.stT=null;gi().cofBy=null;gi().cofE=null}
function gsCofStep(e,dt){const c=e.cof,s=gi();if(!c){gsCofEnd(e);return}
  if(c.ph==='walk'){c.w+=dt;if(hkWalk(e,GS_CUPSPOT,dt,70)||c.w>8){e.x=GS_CUPSPOT.x;e.y=GS_CUPSPOT.y;e.hmov=false;e.dir=1;c.ph='take';c.t0=T}return}
  e.hmov=false;e.dir=1;const u=T-c.t0;
  if(c.ph==='take'&&u>.45){if(s.cup==='ready')s.cup='hand';gsnd('clink',2093,.05,'sine',.03);c.ph='drink';c.t0=T;speak('gs-cof',gsPick(['Ммм, лате ☕','Те, що треба 😌','Кава — сила! ⚡']),e.x,e.y-46,1.8)}
  else if(c.ph==='drink'&&u>2.4){c.ph='put';c.t0=T}
  else if(c.ph==='put'&&u>.45){s.cup='empty';gsnd('clink',1760,.05,'sine',.03);c.ph='done';c.t0=T}
  else if(c.ph==='done'&&u>.4)gsCofEnd(e)}
function gsCofDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y),c=e.cof;
  if(!c||c.ph==='walk'){person(e.a,x,y,Math.floor(t*14+e.a.ph)%2,(e.dir||1)<0,2,'walk',t);return}
  if(c.ph==='drink'){const sip=Math.floor((T-c.t0)/.8)%2===0;person(e.a,x,y,0,false,2,'idle',t);
    const cy=sip?y-22:y-16;R(x+5,cy,3,4,'#f2efe8');R(x+8,cy+1,1,2,'#f2efe8');R(x+3,cy+2,2,1,e.a.coat);   // the cup at the mouth / lowered
    for(let k=0;k<3;k++){const ph=(t*.9+k/3)%1;S.globalAlpha=.5*(1-ph);Rh(x+6+Math.sin(ph*6+k),cy-1-ph*7,.5,1,'#ffffff')}S.globalAlpha=1;return}
  person(e.a,x,y,0,false,2,c.ph==='put'||c.ph==='take'?'give':'idle',t)}
const gsCoffeeClick=()=>gsTap('coffee',()=>{const s=gi();if(s.cofBy&&gsActive(s.cofE,gsCofStep))return;if(s.cofBy){s.cofBy=null;s.cofE=null;if(s.cup==='hand')s.cup='empty'}giRun('brew',2.6,()=>{s.cup=null;for(let i=0;i<6;i++)gnz('bubble',.08,.03,'lowpass',600,1,i*.2);later(1.6,gsCoffeeReady)})},
  ()=>giRun('nomilk',2,()=>{const [x,y]=gsCt(362,6);gsnd('sad',523,.18,'triangle',.05);gsnd('sad2',392,.3,'triangle',.05,.18);speak('gs-coffee','Молоко закінчилось 🥲',x,y-28,2)}));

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
  ()=>giRun('door2',3.4,()=>{for(const w of [0,.2,.4])noise(.09,.08,'lowpass',240,1,w);speak('gs-door','Тук-тук! Доставка піци 🍕',40,58,1.6);   // 21.12: pizza delivery (gs-extras.js)
    later(.7,()=>{if(!gxPizzaStart()){ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+2.2);later(.4,()=>speak('gs-door','А тут ігровий автомат? 👀',40,70,2))}})}));

/* the moon in the window: 1× it winks */
function gsMoonWink(){const u=giAgo('moon',.7);if(u<0||u>.55)return;const x=86,y=40,w=58,h=48,cx=x+w-14,cy=y+12,uu=(cy-y)/h;
  const sky=mixHex(mixHex('#141c44','#3a3a6e',uu*.8),mixHex('#6fa8e0','#cfe6ff',uu),TOD.L);disc(cx+2,cy-1,4,sky)}
const gsMoonClick=()=>giRun('moon',.7,()=>{gsnd('wink',2637,.18,'sine',.04);speak('gs-moon','😉',130,40,.9)});

/* =================================================================== new decor */

/* a round thing hanging flat on a side wall (clock face, dartboard): painted pixel by pixel through the wall's own
   perspective, so it lies along the wall (its edges follow the wall's slope and the near half is a touch bigger).
   xc = centre column, vc = centre height (0 ceiling … 1 floor), r = radius in back-wall units.
   paint(u,w,d) gives a colour or null; (u,w) are true circle coordinates (-1..1, u along the wall towards us, w down), d = their length.
   GS_SQ = how much the wall squeezes things across: a real side wall squeezes much harder, but then round things read as slits. */
const GS_SQ=.75;
function gsDiscGeo(xc,vc,r){const rx=r*kAt(xc)*GS_SQ;return{rx,x0:Math.floor(xc-rx),x1:Math.ceil(xc+rx)}}
function gsDiscAt(xc,vc,r,u,w){const {rx}=gsDiscGeo(xc,vc,r),x=xc+u*rx;return[x,wy(x,vc+w*r/104)]}       // circle coords → screen
function gsWallDisc(xc,vc,r,paint,rim='#1a120c'){const {rx,x0,x1}=gsDiscGeo(xc,vc,r),side=xc>=BX1?-1:1;
  for(let pass=0;pass<3;pass++)for(let x=x0;x<=x1;x++){const u=(x+.5-xc)/rx;if(Math.abs(u)>1)continue;const q=Math.sqrt(1-u*u),
      a=wy(x+.5,vc-q*r/104),b=wy(x+.5,vc+q*r/104),ya=Math.round(a),yb=Math.round(b);
    if(pass===0){S.globalAlpha=.28;R(x+side,ya+2,1,yb-ya,'#000');S.globalAlpha=1;continue}   // shadow on the wall
    if(pass===1){R(x,ya,1,yb-ya,rim);continue}                                                 // the rim, at the wall
    const xs=x+side;for(let y=ya;y<yb;y++){const w=((y+.5-a)/(b-a))*2-1,ww=w*q,d=Math.hypot(u,ww);if(d>.93)continue;const c=paint(u,ww,d);if(c)R(xs,y,1,1,c)}}}
const gsDiscHit=(xc,vc,r,x,y,pad=1)=>{const {rx}=gsDiscGeo(xc,vc,r),u=(x-xc)/(rx+pad);if(Math.abs(u)>1)return false;const q=Math.sqrt(1-u*u);
  return y>=wy(x,vc-q*r/104)-pad&&y<=wy(x,vc+q*r/104)+pad};
// a clock hand in circle coordinates: angle a clockwise from 12, length L, half-thickness th
const gsHand=(u,w,a,L,th)=>{const t=u*Math.sin(a)-w*Math.cos(a),p=Math.abs(u*Math.cos(a)+w*Math.sin(a));return t>-.05&&t<L&&p<th};

/* world clocks on the left wall above the door: Kyiv / New York / Tokyo (support works 24/7), real time.
   The middle of the back wall is under the room title and the exit button, so they live here. */
const GS_CLK=[{x:15,off:2,n:'KYIV'},{x:34,off:-5,n:'NY'},{x:53,off:9,n:'TOKYO'}],GS_CLKV=.2,GS_CLKR=6.5;
function gsClockHours(off){const d=new Date();return((d.getUTCHours()+d.getUTCMinutes()/60+off)%24+24)%24}
function gsClocks(){const u=giAgo('clk1',1.4),spin=u>=0?ez(u/1.4)*Math.PI*2*3:0;
  for(const c of GS_CLK){const h=gsClockHours(c.off),am=(h%1)*Math.PI*2+spin*12,ah=(h%12)/12*Math.PI*2+spin;
    gsWallDisc(c.x,GS_CLKV,GS_CLKR,(u,w,d)=>{
      if(d>.8)return'#3a2618';                                                     // wooden ring
      if(d<.13)return'#2a1d14';
      if(gsHand(u,w,ah,.48,.11))return'#c62a3a';
      if(gsHand(u,w,am,.7,.08))return'#2a2a33';
      for(let i=0;i<4;i++)if(gsHand(u,w,i*Math.PI/2,1,.07)&&d>.62)return'#8a7a66';  // 12 / 3 / 6 / 9 ticks
      return w<-.35&&u<-.2?'#fffaf0':'#f2ead8'},'#1a120c');
    const ly=Math.round(wy(c.x,GS_CLKV+GS_CLKR/104)+3);ptext(c.n,Math.round(c.x+2)-c.n.length*2,ly,'#9aa8c0')}}
function gsJapanFlash(){const u=giAgo('jp',2.2);if(u<0||Math.floor(u*3)%2)return;const [jx,jy]=gsMapXY(139,37);
  for(let y=jy-3;y<=jy+3;y++)for(let x=jx-3;x<=jx+3;x++)if(gsLand(x-GS_MX,y-GS_MY))R(x,y,1,1,'#b6ffb0');S.globalAlpha=.3;disc(jx,jy,5,'#b6ffb0');S.globalAlpha=1}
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

/* darts on the right wall under the chart. A click calls Dean (owner's wish, 19.12): he gets up, walks to the throw
   line taped on the floor, winds up and throws; 1× one dart, 2× three in a row; then he goes back to his seat.
   Hits stick in the board, misses drop onto the floor under it. If Dean isn't here, someone else free comes;
   if nobody is, a dart still flies from the line. */
const GS_DB={x:344,v:.62,r:10},GS_OCHE={x:272,y:168};   // 21.12 (2): the throw line is nearer Fred's chair, further left   // 21.12: the throw line moved further from the board
const GS_DBC=['#e8414f','#2e9a4e'];
function gsDartboard(){const {x,v,r}=GS_DB;
  gsWallDisc(x,v,r,(u,w,d)=>{const sg=Math.floor((Math.atan2(w,u)+Math.PI)/(Math.PI/10)+.5)%2;
    if(d<.09)return'#e8414f';if(d<.18)return'#2e9a4e';
    if(d>.84)return d>.9?'#1d1d24':GS_DBC[sg];                 // doubles ring + the black edge
    if(d>.5&&d<.6)return GS_DBC[sg];                           // trebles ring
    return sg?'#f2ead8':'#1d1d24'},'#2a1d14');
  for(const dd of gi().darts||[])if(!dd.floor){const [px,py]=gsDiscAt(x,v,r,dd.u,dd.w);const X=Math.round(px)-1,Y=Math.round(py);
    R(X-4,Y,4,1,'#cfd4db');R(X-6,Y-1,2,3,dd.c);R(X,Y,1,1,'#6a6a78')}}           // the dart sticks out of the wall, towards us
// the throw line (floor tape, parallel to the right wall) and the darts that missed
function gsOcheTape(){for(let i=-7;i<=10;i++){const x=Math.round(GS_OCHE.x+11+i*.82),y=GS_OCHE.y+1+i;   // runs parallel to the right wall, just in front of the thrower's toes
    R(x,y,3,1,'#e8d25a');R(x+3,y,1,1,'#9a8428');if(i%6<2)R(x+1,y,1,1,'#2a2a33')}}
function gsFloorDarts(){for(const dd of gi().darts||[])if(dd.floor){R(dd.fx-3,dd.fy,5,1,'#cfd4db');R(dd.fx+2,dd.fy-1,2,2,dd.c)}}
function gsDartFly(){const f=gi().fly;if(!f)return;const u=(T-f.t0)/.38;
  if(u>=1){(gi().darts=gi().darts||[]).push(f);gi().fly=null;if(f.floor)gnz('clatter',.05,.05,'highpass',2600);else gnz('thunk',.06,.08,'lowpass',900);return}
  const [tx,ty]=f.floor?[f.fx,f.fy]:gsDiscAt(GS_DB.x,GS_DB.v,GS_DB.r,f.u,f.w),x=Math.round(lerp(f.x0,tx,u)),y=Math.round(lerp(f.y0,ty,u)-Math.sin(u*Math.PI)*10),L=Math.max(2,Math.round(5*(1-u))+2);
  R(x-L,y,L,1,'#cfd4db');R(x-L-2,y-1,2,3,f.c)}
function gsThrow(x0,y0){const s=gi(),r=Math.random(),c=gsPick(['#ff5a5a','#4ea3f2','#ffd34a']);let f,msg;
  if(r<.22){f={u:0,w:0};msg='Яблучко! 🎯'}
  else if(r<.8){const a=Math.random()*Math.PI*2,d=.25+Math.random()*.6;f={u:Math.cos(a)*d,w:Math.sin(a)*d};msg=gsPick(['Непогано! 👍','Майже! 😏','+20 🎯','Потрійна! 🔥'])}
  else{f={floor:1,fx:Math.round(318+Math.random()*14),fy:Math.round(158+Math.random()*8)};msg='Мимо 😅'}
  s.fly=Object.assign(f,{c,t0:T,x0,y0});gnz('swish',.2,.03,'bandpass',1400,3);later(.45,()=>speak('gs-dart',msg,346,Math.round(wy(346,GS_DB.v-GS_DB.r/104))-8,1.2))}
const gsDartHit=(x,y)=>gsDiscHit(GS_DB.x,GS_DB.v,GS_DB.r,x,y,2);
function gsDartClick(){gsTap('dart',()=>gsDarts(1),()=>gsDarts(3))}
// a scene whose actor has left the house (a guest walking out) or lost the scene is stale: free it, so the darts never lock up
const gsActive=(o,step)=>!!(o&&!o.out&&o.ovr===step&&ROOM&&ROOM.list.includes(o));
function gsDarts(n){const s=gi();if(s.fly||(s.dscene&&(s.dscene.none||gsActive(s.dscene.e,gsDartStep))))return;s.dscene=null;s.darts=[];               // a new round: the old darts are pulled out
  const free=q=>q&&!q.out&&!q.ovr&&!q.party&&!q.pback&&q.a.name!=='Fred';
  const others=ROOM?ROOM.list.filter(free):[],e=[gsEnt('Dean')].find(free)||(others.length?gsPick(others):null);
  if(!e){let k=0;s.dscene={none:1};const one=()=>{gsThrow(GS_OCHE.x+10,GS_OCHE.y-16);if(++k<n)later(.6,one);else later(.5,()=>{gi().dscene=null})};one();return}
  s.dscene={n,left:n,ph:'walk',t0:T,w:0,e};e.dart=s.dscene;e.ovr=gsDartStep;e.ovrDraw=gsDartDraw;
  speak('gs-dean',gsPick(['Моя черга! 🎯','Зараз покажу 😎','Тримайте яблучко!']),e.x,e.y-46,1.4)}
function gsDartEnd(e){e.dart=null;e.ovr=null;e.ovrDraw=null;e.stT=null;gi().dscene=null}
function gsDartStep(e,dt){const d=e.dart;if(!d){gsDartEnd(e);return}
  if(d.ph==='walk'){d.w+=dt;if(hkWalk(e,GS_OCHE,dt,75)||d.w>7){e.x=GS_OCHE.x;e.y=GS_OCHE.y;e.hmov=false;e.dir=1;d.ph='aim';d.t0=T}return}
  e.hmov=false;e.dir=1;const u=T-d.t0;
  if(d.ph==='aim'&&u>.55){gsThrow(e.x+12,e.y-15);d.left--;d.ph='rel';d.t0=T}
  else if(d.ph==='rel'&&u>.5){d.ph=d.left>0?'aim':'done';d.t0=T}
  else if(d.ph==='done'&&u>1.3)gsDartEnd(e)}
function gsDartDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y),d=e.dart;
  if(!d||d.ph==='walk'){person(e.a,x,y,Math.floor(t*14+e.a.ph)%2,(e.dir||1)<0,2,'walk',t);return}
  const aim=d.ph==='aim',lean=aim?Math.round(Math.min(1,(T-d.t0)/.4)*1):0;
  person(e.a,x-lean,y,0,false,2,aim?'throw':d.ph==='rel'?'give':'thumb',t);
  if(aim){R(x-lean-6,y-30,1,4,'#cfd4db');R(x-lean-6,y-27,1,1,'#ff5a5a')}}          // the dart in the raised hand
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
  R(x-11,152,5,3,'#3a3a46');R(x-10,153,1,1,'#7dff6a');R(x-8,153,1,1,'#e8414f');                    // gamepad
  disc(x+9,166,2,'#d0303f');R(x+9,164,1,1,'#ffffff');R(x+7,166,1,1,'#ffffff');R(x+11,166,1,1,'#ffffff');   // casino chip
  R(x-6,176,5,1,'#26262e');R(x-7,177,1,2,'#26262e');R(x-1,177,1,2,'#26262e');                      // tiny headset
  disc(x+2,142,1,'#ffd34a');disc(x-14,170,1,'#4ea3f2');disc(x+15,181,1,'#ff9ad8')}

/* the world map on the back wall (19.12, evening: «more realistic and detailed»). Continents from Natural Earth (public
   domain), shrunk to 86×32 px, equirectangular 180°W…180°E × 80°N…58°S. Letters: . ocean, g land, d taiga, s tundra,
   j tropics, t desert / dry steppe, w ice. Pins sit on real cities (where support tickets come from); they light up in turn. */
const GS_MAP=[
  '................s.sssssss.wwwwwwwwwwwww.......ss..................sss.................',
  '.............sssss.ssssss....wwwwwwwww..................s.....ssssssssssss..ss........',
  's...sssssssssssssssssssssss...wwwwwww..........sssss...sssssssssssssssssssssssssssssss',
  'dd.dddddddddddddddddddd..ddd..wwww....dd.....ddddddddddddddddddddddddddddddddddddddddd',
  '...dddddddddddddddddd...dd.....ww...........ddd.dddddddddddddddddddddddddddddddd.ddd..',
  '...........dddddddddddd.ddddd............dd..dd.dddddddddddddddddddddddddddd....dd....',
  '............dddddddddddddddddd...........ddddddddddddddddtttttddddddddddddddd...d.....',
  '.............ggggggggggggggg.g............ggggggggggggtttttttttgtttttttgggggg.........',
  '.............gggggggggggggg..............ggggggggg.ggggtttttttggggtttgggggg..g........',
  '.............gggggggggggg................gg...g.ggggggg.ttttgggggggggggggg..g.........',
  '..............ggggggggggg................ttttt.....gtttttttttggggggggggg.ggg..........',
  '...............ggggggggg................gttttttttttttttttttttggggggggggg..............',
  '................gggg...g...............gtttttttttttttttgttttgggggggggggg..............',
  '..................gg....g..............tttttttttttttttttt...gggggggggg................',
  '..................gggg.................ttttttttttttt.tttg...ggg..gggg.................',
  '.....................jj................jttjtjtttttttttj......j....jjj...j.............',
  '.......................jjjjjj...........jjjjjjjtjjjtttt......j..........j.............',
  '........................jjjjjjj..........jj.jjjjjjjjttj...........jj..j...............',
  '........................jjjjjjjj.............jjjjjjjjj.............j.jjj..............',
  '........................jjjjjjjjjj...........jjjjjjjj..............j...j...jjj........',
  '........................jjjjjjjjjjj...........jjjjjjj.......................jjj.......',
  '........................jjjjjjjjjj............jjjjjjj.....................tj..........',
  '..........................gggggggg............tggggg.gg.................tttttt........',
  '..........................ggggggg.............ttttgg.gg...............gtttttttt.......',
  '..........................gggggg..............gttgg...................tttttttttt......',
  '..........................ggggg................gggg...................tttttttttt......',
  '..........................gggg.................gg......................tg..tttt.......',
  '.........................gggg................................................t.......g',
  '.........................ggg.......................................................gg.',
  '.........................gg...........................................................',
  '.........................gg...........................................................',
  '..........................g...........................................................'];
const GS_MX=162,GS_MY=66,gsMapXY=(lon,lat)=>[Math.round(GS_MX+(lon+180)/360*86),Math.round(GS_MY+(80-lat)/138*32)];
const GS_MAPC={g:'#5aa86a',d:'#3e8a58',s:'#9ab4a0',j:'#2e9a50',t:'#c8b06a',w:'#e8f0f8'};
const GS_CITIES=[[30.5,50.4],[-74,40.7],[139.7,35.7],[-0.1,51.5],[-46.6,-23.5],[151.2,-33.9],[-118.2,34],[77.2,28.6],[-79.4,43.7],[13.4,52.5],[18.4,-33.9],[103.8,1.4]];
const gsLand=(x,y)=>y>=0&&y<32&&x>=0&&x<86&&GS_MAP[y][x]!=='.';
function gsWorldMap(t){
  layer('gs-map',()=>{depthBack(160,64,90,36,5,'#0a1a30','#16304e');R(160,64,90,36,'#3a2a1c');R(160,64,90,1,'#5a4230');R(161,65,88,34,'#1c140c');
    for(let y=0;y<32;y++)for(let x=0;x<86;x++){const ch=GS_MAP[y][x],X=GS_MX+x,Y=GS_MY+y,lat=80-(y+.5)*138/32,lon=-180+(x+.5)*360/86;
      if(ch==='.'){const coast=gsLand(x-1,y)||gsLand(x+1,y)||gsLand(x,y-1)||gsLand(x,y+1);
        let c=coast?'#2c6aa0':mixHex('#1a4a80','#123766',Math.abs(lat)/80);
        const grid=Math.abs(lat)<2.2||Math.abs(((lon+180)%30)-15)>13.6||Math.abs(((lat+90)%30)-15)>13.85;
        if(grid&&(x+y)%2===0)c=mixHex(c,'#6a9ad0',.35);                                                       // graticule
        R(X,Y,1,1,c);continue}
      let c=GS_MAPC[ch]||'#5aa86a';if(!gsLand(x,y-1))c=mixHex(c,'#ffffff',.22);else if(!gsLand(x,y+1))c=mixHex(c,'#000000',.18);   // lit north coasts, shaded south ones
      if(ch!=='w'&&ch!=='s'&&(x*7+y*13)%11===0)c=mixHex(c,'#000000',.12);R(X,Y,1,1,c)}
    S.globalAlpha=.1;R(162,66,86,9,'#ffffff');S.globalAlpha=1});                                                     // a soft sheen on the glass
  GS_CITIES.forEach(([lon,lat],i)=>{const [x,y]=gsMapXY(lon,lat),on=Math.sin(t*2+i*1.7)>.35;R(x,y,1,1,on?'#ff5a5a':'#9a2a2a');
    if(on){R(x,y-1,1,1,'#ffb0b0');S.globalAlpha=.3;disc(x,y,2,'#ff5a5a');S.globalAlpha=1}})}

/* =================================================================== added 19.12 (evening): curtains, the dog bed */

/* curtains on the window (navy velvet, gold tiebacks): a click opens / closes them; the choice stays for the session.
   Closed, they cover the moon and the window (so the moon and the weather click wait until they open). */
function gsCurtK(){const f=gsf(),p=cl((T-(f.curtT==null?-9:f.curtT))/.7,0,1);return f.curt?ez(p):1-ez(p)}   // 0 open … 1 closed
function gsCurtains(t){const k=gsCurtK(),base=lerp(7,37,k),L=78,Rr=152;
  for(const [c0,dir] of [[L,1],[Rr,-1]]){
    for(let y=36;y<93;y++){const sw=Math.round(base+Math.sin(y*.2+dir)*1.2*(1-k*.6)-(k<.5&&y>62&&y<70?2:0));
      R(dir>0?c0:c0-sw,y,sw,1,y%6<3?'#2e6a40':'#285c38');R(dir>0?c0+sw-1:c0-sw,y,1,1,'#163a22')}
    const x0=dir>0?c0:c0-base;for(let j=1;j<6;j+=2)for(let y=36;y<93;y+=2)R(Math.round(x0+j*base/6+Math.sin(y*.2)*.5),y,1,1,'#1e4a2c');
    if(k<.35){S.globalAlpha=1-k/.35;R(dir>0?c0:c0-base,65,base,2,'#e9c15c');R(dir>0?c0:c0-base,67,base,1,'#b8862a');S.globalAlpha=1}}
  R(76,34,78,2,'#c9a24a');R(75,33,2,4,'#e9c15c');R(153,33,2,4,'#e9c15c')}
const gsCurtHit=(x,y)=>y>=33&&y<=93&&(gsCurtK()>.5?x>=76&&x<=154:(x>=76&&x<=86)||(x>=144&&x<=154));
const gsCurtClick=()=>{const f=gsf(),p=cl((T-(f.curtT==null?-9:f.curtT))/.7,0,1);f.curt=f.curt?0:1;f.curtT=T-(1-p)*.7;
  gnz('swoosh',.45,.05,'bandpass',1100,1.5);
  if(f.curt)fredSay(gsPick(['О, екран не відсвічує 😎','Так краще видно 🖥️']),1.8);else speak('gs-curt','О, сніг! ❄️',115,30,1.4)};
// closed curtains: the room goes dark and only things that give light glow (garlands, monitor, boards, neon, tree, slot machine…)
function gsFG(h,t){const k=gsCurtK(),hand=curFx().dark&&!curFx().curtDark;if(!hand)gsWarm(t);gxDiscoFX(t);if(k<.03||hand)return;   // curtDark: the curtains switched the light off — keep their own dimming
  const L=GSLIGHTS(t).filter(l=>l[4]>0).map(l=>[l[0],l[1],l[2],l[3],l[4]+.12]);
  for(let x=8;x<W-4;x+=8)L.push([x,Math.round(yc(x))+5,4,BUL[(x/8|0)%5],.5]);                                  // fairy lights under the ceiling
  for(let x=84;x<150;x+=8)L.push([x,38,3,'#ffd98a',.45]);                                                       // the garland over the window
  if(gsf().lamp!==0)L.push([GS_LAMP.x+1,GS_LAMP.y-40,14,'#ffcf6a',.6]);for(let x=78;x<312;x+=9)L.push([x,32,2,'#ffd98a',.3]);
  L.push(...gxLights(t));
  L.push([gsSlotTop().x,98,8,'#ffd34a',.4],[278,108,10,'#ffffff',.25]);GS_CITIES.forEach(([lo,la])=>{const [x,y]=gsMapXY(lo,la);L.push([x,y,2,'#ff5a5a',.35])});
  S.globalAlpha=.6*k;R(0,0,W,H,'#070616');S.globalAlpha=1;S.globalCompositeOperation='lighter';
  for(const [x,y,r,c,a] of L)for(let s2=7;s2>=1;s2--){S.globalAlpha=a*k*.1;disc(x,y,Math.max(1,Math.round(r*s2/7)),c)}
  S.globalAlpha=1;S.globalCompositeOperation='source-over'}
const gsWindowOpen=()=>gsCurtK()<.5;

/* the near left corner: a dog bed with a plush corgi in a Santa hat (PawChamp is about dogs, after all).
   1× squeeze: it squeaks «Пі-ік! 🐶»; 2× the toy's sound chip: it wags, the ears pop up «Гав-гав! 🐾» and a little heart. */
const GS_DOG={x:66,y:205};
// the corgi seen from the side, standing or running (frame 0/1), with its Santa hat
function gsDogSide(x,y,dir,fr){const X=(dx,dy,w,h,c)=>R(dir>0?x+dx:x-dx-w+1,y+dy,w,h,c);
  X(-6,-7,11,4,'#e08a3c');X(-5,-7,9,1,'#f0a85a');X(-5,-4,9,1,'#f6e6d0');X(-8,-8,2,2,'#e08a3c');                   // body, belly, tail
  X(-5,-3,2,fr?3:2,'#c96a28');X(-1,-3,2,fr?2:3,'#c96a28');X(2,-3,2,fr?3:2,'#c96a28');                          // little legs
  X(4,-11,5,5,'#e08a3c');X(7,-8,3,2,'#f6e6d0');X(9,-8,1,1,'#1d1d24');X(6,-10,1,1,'#1d1d24');X(4,-13,2,2,'#c96a28');X(7,-13,2,2,'#c96a28');   // head, muzzle, nose, eye, ears
  X(3,-14,6,2,'#e8414f');X(5,-16,3,2,'#e8414f');X(8,-17,2,2,'#ffffff');X(3,-13,6,1,'#ffffff')}
function gsDogBed(t){const {x,y}=GS_DOG,u1=giAgo('dog1',.4),u2=giAgo('dog2',1.6),run=gi().dogRun,sq=u1>=0?Math.sin(u1/.4*Math.PI):0,
    wake=gi().dogWake&&T-gi().dogWake<1.4,wag=u2>=0||wake?Math.round(Math.sin(T*30)):0,up=(u2>=0&&u2<1.4)||wake;
  S.globalAlpha=.3;R(x-18,y+1,36,2,'#000');S.globalAlpha=1;
  for(let r=0;r<10;r++){const w=Math.round(17*Math.sqrt(1-((r-6)/7)**2));R(x-w,y-9+r,w*2,1,r<3?'#c0392b':r<5?'#a8302a':'#7e2420')}   // the round bed
  for(let r=0;r<5;r++){const w=Math.round(12*Math.sqrt(1-((r-3)/4)**2));R(x-w,y-7+r,w*2,1,'#f2ead8')}                            // its cushion
  for(let i=-14;i<15;i+=4)R(x+i,y-9+Math.round(Math.abs(i)/7),2,1,'#ffffff');                                              // fluffy trim
  if(run)return;                                                                                                      // the dog is out for a run
  const by=y-9+Math.round(sq),bx=x-1;
  R(bx-8,by-3,15,5,'#e08a3c');R(bx-7,by-3,13,1,'#f0a85a');R(bx-6,by+1,10,1,'#f6e6d0');R(bx+5,by-1,2,2,'#f6e6d0');   // curled body
  R(bx-10+wag,by-2,3,2,'#e08a3c');R(bx-11+wag,by-2,1,1,'#f6e6d0');                                                  // tail
  R(bx+5,by-7,6,5,'#e08a3c');R(bx+8,by-4,3,2,'#f6e6d0');R(bx+10,by-4,1,1,'#1d1d24');R(bx+8,by-6,1,1,'#1d1d24');      // head, muzzle, nose, eye
  R(bx+5,by-9-(up?1:0),2,2,'#c96a28');R(bx+9,by-9-(up?1:0),2,2,'#c96a28');                                          // ears
  R(bx+4,by-10,7,2,'#e8414f');R(bx+6,by-12,4,2,'#e8414f');R(bx+9,by-13,2,1,'#e8414f');R(bx+11,by-13,2,2,'#ffffff');R(bx+4,by-9,7,1,'#ffffff');  // Santa hat
  if(u1>=0&&u1<.4)bubble(bx+6,by-22,'heart')}
// 2×: the dog runs over to someone, gets a pat (hearts), and runs back to its bed
function gsDogRunStep(){const r=gi().dogRun;if(!r)return;const dt=gxDt('dogdt'),e=r.tgt,home={x:GS_DOG.x+4,y:GS_DOG.y-2};
  let tx,ty;if(r.ph==='go'){if(!e||e.out){r.ph='back'}else{tx=e.x-12;ty=e.y+1}}if(r.ph==='back'){tx=home.x;ty=home.y}
  if(r.ph==='pat'){if(T-r.t0>1.6){r.ph='back'}return}
  const dx=tx-r.x,dy=ty-r.y,d=Math.hypot(dx,dy),sp=70*dt;if(Math.abs(dx)>.5)r.dir=dx>0?1:-1;
  if(d<=sp+.5){r.x=tx;r.y=ty;if(r.ph==='go'){r.ph='pat';r.t0=T;r.dir=e.x>=r.x?1:-1;gsnd('woof',360,.08,'square',.035);speak('gs-dog',gsPick(['Гав! Погладь мене 🐶','Хто тут хороший? 🐾','Гав-гав! ❤️']),r.x,r.y-24,1.5)}else{gi().dogRun=null}}
  else{r.x+=dx/d*sp;r.y+=dy/d*sp}}
function gsDogRunDraw(t){const r=gi().dogRun;if(!r)return;const run=r.ph!=='pat';gsDogSide(Math.round(r.x),Math.round(r.y),r.dir,run?Math.floor(t*12)%2:0);
  if(r.ph==='pat')for(let k=0;k<3;k++){const ph=((T-r.t0)*.9+k/3)%1;S.globalAlpha=1-ph;sprite(ICO.heart,{'#':'#e8414f'},Math.round(r.x)-6+k*5,Math.round(r.y-22-ph*10));S.globalAlpha=1}}
const gsDogHit=(x,y)=>!gi().dogRun&&x>=GS_DOG.x-19&&x<=GS_DOG.x+19&&y>=GS_DOG.y-24&&y<=GS_DOG.y+3;
const gsDogClick=()=>gsTap('dog',()=>giRun('dog1',.4,()=>{gsnd('squeak',1320,.09,'square',.03);gsnd('squeak2',1660,.07,'square',.025,.08);speak('gs-dog','Пі-ік! 🐶',GS_DOG.x,GS_DOG.y-26,1.1)}),
  ()=>{const s=gi();if(s.dogRun)return;const c=ROOM?ROOM.list.filter(e=>!e.out&&!e.ovr):[];if(!c.length){giRun('dog2',1.6,()=>{gsnd('woof',330,.09,'square',.04);speak('gs-dog','Гав-гав! 🐾',GS_DOG.x,GS_DOG.y-30,1.4)});return}
    const e=gsPick(c);s.dogRun={ph:'go',tgt:e,x:GS_DOG.x+4,y:GS_DOG.y-2,dir:1};gsnd('woof',330,.09,'square',.04);gsnd('woof2',300,.1,'square',.04,.22);speak('gs-dog',`Біжу до ${e.a.name}! 🐾`,GS_DOG.x,GS_DOG.y-30,1.4)});

/* =================================================================== cozy & festive restyle (21.12)
   The owner found the room cold and not New-Year-ish. Warm palette (burgundy wallpaper with thin gold stripes and a
   damask dot, wood wainscoting with a gold rail, honey floor), a green velvet sofa with a plaid and Christmas pillows,
   a red tartan rug, knitted poufs, green curtains, a poinsettia, and new clickable festive things: a spruce garland with
   red bows and pinecones along the back wall, a floor lamp with a warm pool of light, a mug of cocoa on the sofa arm,
   a nutcracker by the door, gold stars among the paper snowflakes, frost and snow on the window. A soft warm wash on top. */
PAL.gscozy={id:'gscozy',ceil:'#2a1812',back:'#7a2e2c',side:'#6a2826',wood:'#5e3c24',woodS:'#523420',trim:'#c9a24a',seam:'#4a2e1c',
  corner:'#241210',base:'#2a1a10',floorA:'#8a5a36',floorB:'#946440',floorSeam:'#6a4228'};
function gsShell(t){shell(PAL.gscozy,t);
  layer('gs-wallpaper',()=>{let ph=0;
    for(let x=0;x<W;x++){const top=Math.round(yc(x)),mid=Math.round(wy(x,.7)),bot=Math.round(yf(x)),side=x<BX0||x>=BX1;
      if(!side){
        if(x%8<2){R(x,top,1,mid-top,'#86352f')}                                                   // wallpaper stripes
        if(x%8===4)for(let y=top+5;y<mid-2;y+=10)R(x,y+((x>>3)%2?5:0),1,1,'#b08a4a');            // damask dots
        if(x%24===0||x%24===23)R(x,mid+3,1,bot-mid-6,'#4a2e1c');else if(x%24===1||x%24===22)R(x,mid+3,1,bot-mid-6,'#6e4a2e');   // wainscot panels
        R(x,mid+3,1,1,'#4a2e1c');R(x,bot-4,1,1,'#6e4a2e');R(x,mid,1,2,'#c9a24a');R(x,mid+2,1,1,'#8a6a2a');R(x,top,1,2,'#3a1c16')}
      else{ph+=1/Math.max(1,kAt(x));const k=Math.floor(ph/4.2);
        if(k%2===0)R(x,top,1,mid-top,'#74302c');
        R(x,mid,1,Math.max(1,Math.round(kAt(x)*1.6)),'#c9a24a')}}});
}
// the spruce garland drooping along the top of the back wall: red bows at the hooks, pinecones, tiny warm bulbs
const GS_GARH=[72,120,168,216,264,312];
function gsGarland(t){const u1=giAgo('gar1',.8),u2=giAgo('gar2',2.4);
  for(let i=0;i<GS_GARH.length-1;i++){const a=GS_GARH[i],b=GS_GARH[i+1];
    for(let x=a;x<=b;x++){const v=(x-a)/(b-a),y=28+Math.round(5*Math.sin(v*Math.PI)+(u1>=0?Math.sin(u1*20+x*.2)*(1-u1/.8):0));
      R(x,y,1,3,(x*3)%5<2?'#2e6a3e':'#1f5030');if(x%3===0)R(x,y-1,1,1,'#3e8a50');if(x%4===2)R(x,y+3,1,1,'#1a4026');
      if(x%9===4){const on=u2>=0?((x/9|0)+Math.floor(u2*8))%3===0:Math.sin(t*2+x)>-.2;R(x,y+3,1,1,on?'#ffd98a':'#7a6a3a');if(on){S.globalAlpha=.25;R(x-1,y+2,3,3,'#ffd98a');S.globalAlpha=1}}
      if(x%16===8){R(x,y+3,2,3,'#7a4a24');R(x,y+3,2,1,'#9a6a3a')}}}                               // pinecones
  for(const x of GS_GARH){const y=28;R(x-3,y-1,3,3,'#c62a3a');R(x+1,y-1,3,3,'#c62a3a');R(x-1,y,2,2,'#e8414f');R(x-2,y+2,1,4,'#a01e2c');R(x+1,y+2,1,4,'#a01e2c');R(x-2,y-1,1,1,'#ff6a7a')}}
const gsGarHit=(x,y)=>x>=70&&x<=314&&y>=31&&y<=37;   // just under the fairy lights (they keep y ≤ 30)
const gsGarClick=()=>gsTap('gar',()=>giRun('gar1',.8,()=>{for(let i=0;i<4;i++)gsnd('jg'+i,[2093,2637,3136,2349][i],.12,'sine',.025,i*.06);speak('gs-gar','Дзінь-дзінь 🎀',192,40,1.2)}),
  ()=>giRun('gar2',2.4,()=>{gnz('rustle',.3,.04,'highpass',2500);speak('gs-gar','Хвоя пахне святом 🌲',192,40,1.8)}));
// gold stars among the paper snowflakes under the ceiling: a click spins them
const GS_STARS=[[136,14],[196,10],[226,16],[324,12]];
function gsStars(t){const u=giAgo('stars',1.2);for(const [x,l] of GS_STARS){const top=Math.round(yc(x));Rh(x,top,.5,l,'#d9c08a');const y=top+l+3,sp=u>=0?Math.floor(u*12)%2:Math.floor(t*.8+x)%6===0;
    if(sp){R(x-1,y,3,1,'#ffd34a');R(x,y-2,1,5,'#ffd34a')}else{R(x-2,y,5,1,'#e9c15c');R(x,y-2,1,5,'#e9c15c');R(x-1,y-1,3,3,'#ffd34a')}R(x,y,1,1,'#fff6c2')}}
const gsStarHit=(x,y)=>GS_STARS.some(([sx,l])=>{const sy=Math.round(yc(sx))+l+3;return Math.abs(x-sx)<=4&&Math.abs(y-sy)<=4});
const gsStarClick=()=>giRun('stars',1.2,()=>{gsnd('twinkle',2637,.3,'sine',.03);gsnd('twinkle2',3520,.3,'sine',.02,.12);speak('gs-star','✨',196,26,.9)});
// frost in the window corners and snow on the outer sill (drawn right over the window view)
function gsFrost(){for(const [x0,y0,dx,dy] of [[86,40,1,1],[143,40,-1,1],[86,87,1,-1],[143,87,-1,-1]])for(let i=0;i<9;i++)for(let j=0;j<9-i;j++)if((i*7+j*5)%3===0){S.globalAlpha=.45-(i+j)*.04;R(x0+dx*i,y0+dy*j,1,1,'#eef6ff')}
  S.globalAlpha=1;for(let x=86;x<144;x++)if(x<113||x>116)R(x,85+Math.round(Math.sin(x*.7)),1,3-Math.round(Math.sin(x*.7)),'#f2f6ff')}
// the floor lamp between the slot machine and the sofa: warm shade, a pool of light; a click switches it
const GS_LAMP={x:229,y:150};   // 21.12: at the right end of the sofa (it used to hide behind the slot machine)
function gsLamp(t){const {x,y}=GS_LAMP,on=gsf().lamp!==0;
  R(x-4,y-1,9,2,'#2a1a10');R(x,y-36,1,35,'#3a2a1c');R(x+1,y-36,1,35,'#5a4230');
  for(let r=0;r<9;r++){const w=4+Math.round(r*.6);R(x-w+1,y-46+r,w*2,1,on?(r<2?'#ffe8b0':'#f0c070'):(r<2?'#b8a070':'#9a7a48'))}
  R(x-8,y-38,18,1,on?'#d09040':'#7a5a30');R(x-3,y-47,8,1,on?'#ffe8b0':'#a88a58');
  if(on){S.globalAlpha=.16+.03*Math.sin(t*3);disc(x+1,y-40,10,'#ffd98a');S.globalAlpha=.08;disc(x+1,y-20,18,'#ffcf6a');S.globalAlpha=1}}
const gsLampHit=(x,y)=>x>=GS_LAMP.x-5&&x<=GS_LAMP.x+10&&y>=GS_LAMP.y-48&&y<=GS_LAMP.y+1;
const gsLampClick=()=>{const f=gsf();f.lamp=f.lamp===0?1:0;gsnd('click',f.lamp?1400:900,.04,'square',.03);if(f.lamp)speak('gs-lamp','Затишно 🛋️',GS_LAMP.x,GS_LAMP.y-56,1.2)};
// a mug of cocoa with marshmallows on the right sofa arm: 1× steam «Какао ☕», 2× a marshmallow plops in «Плюх! 🍫»
function gsCocoa(t){const x=GS_SOFA+106,y=120,u2=giAgo('cocoa2',1);
  R(x,y,5,5,'#c62a3a');R(x,y,5,1,'#e8414f');R(x+5,y+1,1,3,'#c62a3a');R(x+1,y+2,3,1,'#ffffff');R(x+1,y,3,1,'#6a3a1e');R(x+1,y,1,1,'#f6f0e6');R(x+3,y,1,1,'#f6f0e6');
  if(u2>=0&&u2<.5){const yy=Math.round(y-10+u2*20);R(x+2,yy,2,2,'#f6f0e6')}
  const strong=giAgo('cocoa1',1.4)>=0;for(let k=0;k<(strong?5:2);k++){const ph=(t*.8+k/(strong?5:2))%1;S.globalAlpha=(strong?.7:.35)*(1-ph);Rh(x+2+Math.sin(ph*6+k),y-1-ph*(strong?10:6),.5,1,'#ffffff')}S.globalAlpha=1}
const gsCocoaHit=(x,y)=>x>=GS_SOFA+104&&x<=GS_SOFA+113&&y>=110&&y<=126;
const gsCocoaClick=()=>gsTap('cocoa',()=>giRun('cocoa1',1.4,()=>{gnz('slurp',.2,.03,'bandpass',700,2);speak('gs-cocoa','Какао ☕',GS_SOFA+108,104,1.3)}),
  ()=>giRun('cocoa2',1,()=>{later(.25,()=>gnz('plop',.08,.05,'lowpass',500));speak('gs-cocoa','Плюх! 🍫',GS_SOFA+108,104,1.3)}));
// a plaid over the left end of the sofa and two Christmas pillows
function gsPlaid(){const x=GS_SOFA,y=148;
  for(let r=0;r<20;r++)for(let c=0;c<12;c++){const X=x-6+c,Y=y-28+r;let col=(c%6<2||r%6<2)?'#2e5a3a':'#b8423e';if(c%6===3||r%6===3)col='#e9c15c';R(X,Y,1,1,col)}
  for(let c=0;c<12;c+=2)R(x-6+c,y-8,1,2,'#b8423e');                                                // fringe
}
function gsPillows(){const x=GS_SOFA,y=148;   // drawn with the sofa, so the people sit in front of them
  for(const [px,c1,c2] of [[x+4,'#c62a3a','#f6f0e6'],[x+87,'#f6f0e6','#c62a3a']]){R(px,y-31,13,11,c1);R(px,y-31,13,1,shade(c1,.15));R(px+5,y-28,3,5,c2);R(px+4,y-27,5,3,c2);R(px+6,y-29,1,1,c2);R(px+6,y-23,1,1,c2)}}
// the nutcracker by the dog bed (21.12: bigger). 1× he cracks a walnut «Клац! 🥜» and the shells fly; 2× he marches
// over to the dog with a drum roll «Тра-та-та! 🥁», the dog wakes up and barks, and he marches back
const GS_NUT={x:112,y:212};   // between the dog bed and the rug, clear of Dean at the slot machine
function gsNutX(){const u=giAgo('nut2',2.6);return u<0?GS_NUT.x:GS_NUT.x-Math.round(Math.sin(Math.min(1,u/2.6)*Math.PI)*16)}
function gsNutcracker(t){const x=gsNutX(),y=GS_NUT.y,u1=giAgo('nut1',1),u2=giAgo('nut2',2.6),jaw=u1>=0&&u1<.5&&Math.floor(u1*10)%2===0?1:0,march=u2>=0,step=march?Math.floor(u2*8)%2:0,bob=march?-step:0;
  S.globalAlpha=.3;R(x-7,y,15,2,'#000');S.globalAlpha=1;R(x-6,y-2,13,2,'#c9a24a');R(x-6,y-2,13,1,'#e9c15c');
  const Y=y+bob;
  R(x-3,Y-12-(step?1:0),3,10+(step?1:0),'#1d1d24');R(x+1,Y-12-(step?0:1),3,10+(step?0:1),'#1d1d24');R(x-3,Y-17,7,5,'#f6f0e6');   // boots, white trousers
  R(x-4,Y-28,9,11,'#c62a3a');R(x-4,Y-28,9,1,'#e8414f');R(x-4,Y-20,9,1,'#e9c15c');for(let k=0;k<4;k++)R(x,Y-27+k*2,1,1,'#e9c15c');   // red coat, belt, buttons
  R(x-6,Y-27,2,9,'#c62a3a');R(x-6,Y-19,2,1,'#f2d4b0');
  if(march){R(x+5,Y-34,2,8,'#c62a3a');R(x+5,Y-35,2,1,'#f2d4b0')}else{R(x+5,Y-27,2,9,'#c62a3a');R(x+5,Y-19,2,1,'#f2d4b0')}
  R(x-3,Y-36,7,8,'#f2d4b0');R(x-2,Y-34,1,1,'#1d1d24');R(x+2,Y-34,1,1,'#1d1d24');R(x-1,Y-33,3,1,'#e0a080');R(x-2,Y-32,5,1,'#1d1d24');   // face, moustache
  R(x-3,Y-30+jaw,7,2,'#f6f0e6');if(jaw)R(x-2,Y-30,5,1,'#3a1c16');                                                                 // the jaw (white beard)
  R(x-4,Y-44,9,8,'#1d1d24');R(x-4,Y-38,9,1,'#e9c15c');R(x-1,Y-43,3,3,'#e9c15c');R(x,Y-47,1,3,'#e8414f');R(x-1,Y-47,3,1,'#e8414f');  // tall hat, plume
  if(u1>=0&&u1<.5)R(x-1,Y-30,3,2,'#8a5a2a');                                                                                      // the walnut
  if(u1>=.45)for(let k=0;k<5;k++){const f=(u1-.45)/.55,a=k*1.3+.4;R(Math.round(x+Math.cos(a)*f*12),Math.round(Y-30-Math.sin(a)*f*10+f*f*14),2,1,'#8a5a2a')}
  if(march){const d=Math.floor(u2*12)%2;R(x-11,Y-16,6,5,'#e8414f');R(x-11,Y-16,6,1,'#f6f0e6');R(x-11,Y-12,6,1,'#f6f0e6');R(x-9+d,Y-19,1,3,'#c9a24a');R(x-6-d,Y-19,1,3,'#c9a24a')}}
const gsNutHit=(x,y)=>{const nx=gsNutX();return x>=nx-8&&x<=nx+8&&y>=GS_NUT.y-48&&y<=GS_NUT.y+1};
const gsNutClick=()=>gsTap('nut',()=>giRun('nut1',1,()=>{later(.25,()=>{gsnd('crack',380,.05,'square',.05);gnz('crack',.06,.06,'highpass',2600)});speak('gs-nut','Клац! 🥜',GS_NUT.x,GS_NUT.y-54,1.2)}),
  ()=>giRun('nut2',2.6,()=>{for(let i=0;i<14;i++)gnz('drum',.04,.05,'bandpass',900,2,i*.16);speak('gs-nut','Тра-та-та! 🥁',GS_NUT.x,GS_NUT.y-56,1.6);
    later(1.1,()=>{gi().dogWake=T;gsnd('woof',330,.09,'square',.04);speak('gs-dog','Гав! 🐶',GS_DOG.x,GS_DOG.y-30,1.2)})}));
// 21.12 (2): one calm colour instead of the busy tartan — deep green with a soft cream fur edge, so it stands apart from
// the red and cream poufs and the honey floor; just a faint ring inside
function gsRug(){const cx=GS_TREE.x,cy=GS_TREE.y-4,rx=78,ry=16;
  for(let r=-ry;r<=ry;r++){const w=Math.round(rx*Math.sqrt(1-(r/ry)**2));R(cx-w,cy+r,w*2,1,'#2f5a40');if(w>2){R(cx-w,cy+r,2,1,'#e8dcc0');R(cx+w-2,cy+r,2,1,'#e8dcc0')}}
  R(cx-Math.round(rx*.2),cy-ry,Math.round(rx*.4),1,'#e8dcc0');R(cx-Math.round(rx*.2),cy+ry,Math.round(rx*.4),1,'#e8dcc0');
  for(let i=0;i<180;i++){const a=i/180*Math.PI*2;R(Math.round(cx+Math.cos(a)*(rx-7)),Math.round(cy+Math.sin(a)*(ry-3)),1,1,'#3c6c4e')}}
// (old) the tartan pattern over the rug
function gsTartan(){const cx=GS_TREE.x,cy=GS_TREE.y-4,rx=78,ry=16;for(let r=-ry;r<=ry;r++){const w=Math.round(rx*Math.sqrt(1-(r/ry)**2));
  for(let x=cx-w;x<cx+w;x++){const gx=Math.round((x-cx)+(r*1.5));if(((gx%14)+14)%14<2)R(x,cy+r,1,1,'#2e5a3a');else if(((gx%14)+14)%14===7)R(x,cy+r,1,1,'#c9a24a')}
  if(Math.abs(r)%8===2)R(cx-w,cy+r,w*2,1,'#2e5a3a')}}
// a soft warm wash over the whole room (not when the lights are off or the curtains are closed: gsFG does those)
function gsWarm(t){S.globalCompositeOperation='soft-light';S.globalAlpha=.35;R(0,0,W,H,'#ff9a3c');S.globalCompositeOperation='source-over';S.globalAlpha=1}

/* =================================================================== wiring */
// clicks in priority order (things in front first); the existing GSCLICKS stay in the middle
const GS_ITEM_FIRST=[
  {hit:gsStarHit,on:gsStarClick},{hit:gsLampHit,on:gsLampClick},{hit:gsNutHit,on:gsNutClick},
  {hit:gsCurtHit,on:gsCurtClick},
  {hit:(x,y)=>gsWindowOpen()&&x>=123&&x<=137&&y>=45&&y<=59,on:gsMoonClick},
  {box:[85,80,101,91],on:gsPhoneClick},{box:[111,77,123,90],on:gsTrophyClick},
  {box:[264,110,274,120],on:gsDuckClick},{box:[253,97,266,123],on:gsTowerClick},
  {box:[300,110,310,120],on:gsCanClick},
  {hit:gsBoardHit,on:gsBoardClick}];
const GS_ITEM_LAST=[
  {hit:gsGarHit,on:gsGarClick},
  {hit:(x,y)=>GS_CLK.some(c=>gsDiscHit(c.x,GS_CLKV,GS_CLKR,x,y,2))||(x>=6&&x<=66&&y>=56&&y<=66),on:gsClockClick},
  {box:[164,99,192,111],on:gsStockClick},
  {box:[102,110,222,148],on:gsSofaClick},
  {box:[136,188,156,204],on:()=>gsPoufClick(0)},{box:[230,188,250,204],on:()=>gsPoufClick(1)},
  {box:[236,116,256,147],on:gsPlantClick},
  {box:[276,140,296,157],on:gsChairClick},
  {hit:gsMachineHit,on:gsCoffeeClick},{hit:gsBellHit,on:gsBellClick},{hit:gsBasketHit,on:gsBasketClick},
  {hit:gsHeadsetsHit,on:gsHeadsetsClick},{hit:gsChartHit,on:gsChartClick},{hit:gsStkHit,on:gsStkClick},{hit:gsDartHit,on:gsDartClick},
  {box:[252,195,272,209],on:gsPadClick},
  {hit:gsDoorHit,on:gsDoorClick},
  {hit:gsFairyHit,on:gsFairyClick},
  {hit:gsDogHit,on:gsDogClick},
  {hit:gsRugHit,on:gsRugClick}];
{const base=GSCLICKS.splice(0);GSCLICKS.push(...GS_ITEM_FIRST,...base,...GS_ITEM_LAST)}
// in front of people: Fred's headset (over Fred himself) and the ball on a pouf (over whoever sits there)
// the keyboard peeks out on both sides of Fred: only those visible bits take the click, the middle stays Fred's
const gsKeyHit=(x,y)=>y>=116&&y<=124&&((x>=272&&x<278)||(x>292&&x<=298));
const GSPRE=[{hit:gsCocoaHit,on:gsCocoaClick},   // before the (wide) tree box
  {hit:(x,y)=>gsCurtK()>.5&&gsCurtHit(x,y),on:gsCurtClick},{hit:gsHeadHit,on:gsHeadClick},{hit:gsBallHit,on:gsBallClick},{hit:gsKeyHit,on:gsKeyClick}];
