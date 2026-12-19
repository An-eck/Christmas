/* Rooms: General Support — layout B «Ялинка в центрі» (plan from Obsidian «Будиночки/General Support», chosen 18.12).
   Layout: Fred's gaming desk in the far right corner along the back wall, the tree in the middle of the room on the rug
   with a pouf on each side, the slot machine in the far left corner by the left wall (side against the wall, facing us),
   the coffee machine with the help-desk bell and a bean bag in the near right corner.
   Interactive bits:
   - slot machine: a click pulls the lever, the camera flies in (ROOMDEF.cam → main.js), three reels spin and stop one by one,
     the close-up shows the result, the camera flies back; three of a kind = JACKPOT (GS_JACKPOT, ~1 in 100), two of a kind = a small win;
     after any win everybody dances (e.ovr / e.ovrDraw, like the CX scenes), on a jackpot 2–4 random people run to the machine first;
   - Fred plays a CS-style shooter (no real logo or game name) and shouts now and then; monitor: 1 click = ACE, 2 clicks = a lost round;
   - neon «GG» above the ticket board: a click changes its colour.
   Every other object of the room is clickable too: rooms/gs-items.js (draw hooks below call into it).
   Hooks used from other files: ROOMDEF.gs (rooms/registry.js), STATIONS.Fred (rooms/gathering.js), personClick (features/clicks.js).
   Everything here is prefixed gs/GS (classic scripts share one global scope). */
'use strict';

/* ---------- state & helpers ---------- */
const GS_JACKPOT=.01;          // chance of three of a kind per spin (1 in 100)
const GS_PAIR=.3;              // chance of a small win (two of a kind)
const GSS={room:null};
function gss(){if(GSS.room!==ROOM){for(const k of Object.keys(GSS))delete GSS[k];GSS.room=ROOM}return GSS}
function gsf(){const f=fxOf('gs');if(!f.gs)f.gs={neon:0};return f.gs}
const gsHere=()=>!!(ROOM&&ROOM.h.id==='gs'&&mode==='inside');
const GSTAPS={};
function gsTap(key,one,two){if(GSTAPS[key]){clearTimeout(GSTAPS[key]);GSTAPS[key]=0;if(gsHere())two();return}
  GSTAPS[key]=setTimeout(()=>{GSTAPS[key]=0;if(gsHere())one()},280)}
const gsPick=a=>a[Math.floor(Math.random()*a.length)];
const gsEnt=n=>ROOM&&ROOM.h.id==='gs'?ROOM.list.find(e=>e.a.name===n&&!e.out)||null:null;
Object.assign(PF,{G:["###","#..","#.#","#.#","###"],P:["##.","#.#","##.","#..","#.."]});

/* ---------- floor boxes: the floor's own vanishing point is (192,-18.7), so boxes line up with the floor seams ---------- */
const GS_FVY=-18.7,gsK=y=>(y-GS_FVY)/(BY1-GS_FVY),gsX=(X,y)=>VPX+(X-VPX)*gsK(y);
// a box standing on the floor: X0..X1 measured on the back wall, depth from yB (far) to yF (near), lifted by e, h tall
function gsBox(X0,X1,yB,yF,h,c,e=0){const kB=gsK(yB),kF=gsK(yF),bl=gsX(X0,yB),br=gsX(X1,yB),fl=gsX(X0,yF),fr=gsX(X1,yF),
    fb=yF-e*kF,ft=yF-(e+h)*kF,bb=yB-e*kB,bt=yB-(e+h)*kB;
  if(fr<VPX)poly([[fr,fb],[fr,ft],[br,bt],[br,bb]],shade(c,-.32));
  if(fl>VPX)poly([[fl,fb],[fl,ft],[bl,bt],[bl,bb]],shade(c,-.32));
  poly([[fl,ft],[fr,ft],[br,bt],[bl,bt]],shade(c,.12));
  R(Math.round(fl),Math.round(ft),Math.round(fr-fl),Math.round(fb-ft),c);
  return{fl,fr,ft,fb,bt}}

/* ---------- the room ---------- */
const GS_PINS=[[180,78],[196,74],[214,82],[226,90],[236,76],[172,92],[204,94]];
const GS_TREE={x:192,y:194,h:60};
function gsBG(h,t){shell(PAL.sky,t);
  roomWindow(86,40,58,48,'#2a3848',t);gsMoonWink();swag(80,150,34,5,'#1f5a3a',t);gsDoorFx();gsPhone();gsTrophy();
  // paper snowflakes hanging from the ceiling
  for(const [x,l] of [[110,10],[168,16],[250,12],[300,18],[340,14]]){const top=Math.round(yc(x));Rh(x,top,.5,l,'#c9d3f0');const s=Math.round(Math.sin(t*1.3+x)*1);flake(x+s,top+l+2,2,x)}
  // world map with ticket pins lighting up
  depthBack(160,64,90,36,3,'#0a1a30','#16304e');R(160,64,90,36,'#0e2440');R(162,66,86,32,'#1f4a7a');
  for(const [x,y,w,hh] of [[166,70,16,8],[170,78,8,10],[188,68,14,8],[194,76,10,14],[208,70,22,10],[222,80,10,8],[236,86,8,6]])R(x,y,w,hh,'#5aa86a');
  gsJapanFlash();for(let x=162;x<248;x+=4)Rh(x,82,.5,.5,'#3a6a9a');
  GS_PINS.forEach(([x,y],i)=>{const on=Math.sin(t*2+i*1.7)>.3;R(x,y,2,2,on?'#ff5a5a':'#8a2a2a');if(on){S.globalAlpha=.3;disc(x+1,y+1,3,'#ff5a5a');S.globalAlpha=1}});
  // "tickets in queue" board above Fred's desk: counts down, then celebrates
  {const n=Math.max(0,9-Math.floor((t%14)/1.4));depthBack(262,62,36,20,5,'#05080e','#1a2230');R(262,62,36,20,'#0a0f18');R(263,63,34,18,'#141c2a');
    if(n>0){ptext(String(n),268,69,'#ff9a3c');R(278,69,1,5,'#3a4a5e');for(let i=0;i<n;i++)R(282+(i%5)*3,68+Math.floor(i/5)*5,2,3,'#4ea3f2')}else{ptext('0',268,69,'#6fdc8c');sprite(ICO.check,{'#':'#6fdc8c'},284,69)}}
  // headsets on hooks (right wall), the chart, the thank-you stickers and the dartboard; clocks above the map (all clickable: gs-items.js)
  gsHeadsets();
  wallPic(332,356,.24,.5,'#6a8ab0',gsChartPaint);
  gsNeon(t);gsClocks();gsStickers();gsDartboard();
  gsStockings();rug(GS_TREE.x,GS_TREE.y-4,78,16,'#3a6aa8','#5a8ac8');gsRugFx();gsFairy(t)}

/* ---------- neon «GG» on the back wall above the ticket board, Fred's corner ---------- */
const GS_NEONC=['#ff4ad8','#4af0ff','#7dff6a','#ffd34a'];
function gsNeon(t){const c=GS_NEONC[gsf().neon%GS_NEONC.length],fl=Math.sin(t*23)>.97?.45:1,G=PF.G,x0=272,y0=44;
  const gg=()=>{for(const ox of [0,10])for(let r=0;r<5;r++)for(let k=0;k<3;k++)if(G[r][k]==='#')R(x0+ox+k*2,y0+r*2,2,2,c)};
  wallShadow(gg);S.globalAlpha=.18*fl;disc(x0+8,y0+5,12,c);S.globalAlpha=fl;gg();
  S.globalAlpha=fl*.6;for(const ox of [0,10])for(let r=0;r<5;r++)for(let k=0;k<3;k++)if(G[r][k]==='#')Rh(x0+ox+k*2+.5,y0+r*2+.5,1,1,'#ffffff');S.globalAlpha=1}
function gsNeonClick(){const f=gsf();f.neon=(f.neon+1)%GS_NEONC.length;sfx.click();speak('gs-neon','GG 💜',279,40,1.4)}

/* ---------- Fred's gaming desk (far right corner, along the back wall) ---------- */
function gsScreen(t){const x=268,y=96,w=30,h=15,g=gss(),ace=g.ace&&T-g.ace<3.6,lose=g.lose&&T-g.lose<4.2;
  R(x-2,y-2,w+4,h+4,'#0b0d12');R(x+12,y+h+2,6,2,'#1d1f27');R(x+10,y+h+3,10,1,'#2a2d38');
  // a sandy CS-style map: sky, wall with a doorway, crates, an enemy peeking out
  R(x,y,w,5,'#8fb6d6');R(x,y+5,w,7,'#c8a86a');R(x+11,y+6,6,6,'#5a4a32');R(x,y+12,w,3,'#a88454');
  R(x+2,y+8,6,4,'#8a6a3a');R(x+2,y+8,6,1,'#a8865a');R(x+21,y+9,5,3,'#8a6a3a');
  const cyc=(t*.8*gsBoost()*(giAgo('turbo',4)>=0?1.6:1))%3,peek=cyc>.6&&cyc<1.7,shot=cyc>1.25&&cyc<1.4,down=cyc>=1.4&&cyc<1.9;
  if(peek&&!down){R(x+13,y+7,2,4,'#3a3a2a');R(x+13,y+6,2,1,'#d8b48a')}if(down)R(x+12,y+11,4,1,'#3a3a2a');
  R(x+w-8,y+h-4,6,4,'#2a2a30');R(x+w-8,y+h-5,3,1,'#4a4a56');if(shot){R(x+w-10,y+h-6,2,2,'#fff1a0');S.globalAlpha=.35;R(x,y,w,h,'#fff6c2');S.globalAlpha=1}
  R(x+14,y+7,1,3,'#ffffff');R(x+13,y+8,3,1,'#ffffff');R(x+1,y+h-1,6,1,'#6fdc8c');gsChatOverlay(x,y,w,h);
  if(down||cyc>1.9){R(x+w-9,y+1,8,1,'#f2efe8');R(x+w-3,y+1,1,1,'#e8414f')}
  if(ace){const u=T-g.ace;S.globalAlpha=.55;R(x,y,w,h,'#1a1430');S.globalAlpha=1;if(Math.floor(u*6)%2===0)ptext('ACE',x+9,y+3,'#ffd34a');
    for(let i=0;i<Math.min(5,Math.floor(u*4)+1);i++)R(x+4+i*5,y+10,3,3,'#e8414f')}
  if(lose){S.globalAlpha=.5;R(x,y,w,h,'#5a0a0a');S.globalAlpha=1;ptext('DEAD',x+7,y+5,'#ff5a5a')}}
function gsDesk(t){gsBox(252,312,128,138,2,'#3a3a46',13);gsBox(254,258,128,137,13,'#2a2a33');gsBox(306,310,128,137,13,'#2a2a33');
  gsScreen(t);
  // the tower with glowing fans (left end of the desk), keyboard + mouse, energy-drink cans
  gsBox(255,263,129,135,20,'#1d1f27',15);gsTowerFans(t);
  gsKeyboard(t);gsCans(t);gsDuck()}
const FRED_LINES=['Rush B! 🔫','Плент!','Хто без броні?!','Ну хто так грає?!','GG WP 🤝','Ще одна катка — і все 😅','Флешку кидаю!','Еко-раунд, не купуємо!'];
const FRED={x:286,sy:140};
function gsChairBase(d=0){R(277+d,146,18,3,'#a02838');R(285,149,2,4,'#2a2a33');R(280,153,12,1,'#2a2a33');R(279,154,2,1,'#111');R(291,154,2,1,'#111');R(285,154,2,1,'#111')}
function gsChairBack(d=0){R(279+d,134,14,13,'#c03040');R(279+d,134,14,1,'#e05868');R(281+d,137,10,2,'#1d1d24');R(277+d,140,2,6,'#8a1a28');R(293+d,140,2,6,'#8a1a28')}
function gsChair(d=0){gsChairBase(d);gsChairBack(d)}
STATIONS.Fred={house:'gs',x:286,y:158,key:152,box:[277,112,295,140],   // the chair below him is its own click (gs-items.js)
  draw(e,t){const a=e.a,g=gss(),d=gsChairOff(),x=FRED.x+d,ace=g.ace&&T-g.ace<1.2,lose=g.lose&&T-g.lose<3.4;
    if(e.fT==null){e.fT=T;e.fNext=T+5+Math.random()*6}
    if(T>=e.fNext&&!lose&&!gsCam()){e.fNext=T+10+Math.random()*8;speak('fred',gsPick(FRED_LINES),x,FRED.sy-34,2.4)}
    const bob=gsBoost()>1?-(Math.floor(T*8)%2):0,jump=ace?-Math.round(Math.abs(Math.sin((T-g.ace)*8))*4):0,sy=FRED.sy+jump+bob;
    if(gsFredSpinFront()){gsChair(d);personFront(a,x,sy,t);return}   // mid-spin: we see his face for a moment
    personBack(a,x,sy,t);
    // headset: on the ears while playing, lifted off after a lost round
    const hy=(lose&&T-g.lose>1)||gsHeadLift()?sy-35:sy-31;R(x-5,hy,10,2,'#26262e');R(x-7,hy+2,2,3,'#26262e');R(x+5,hy+2,2,3,'#26262e');R(x-8,hy+5,3,6,'#1d1d24');R(x+5,hy+5,3,6,'#1d1d24');Rh(x-7.5,hy+7,1,2,'#4ea3f2');Rh(x+6.5,hy+7,1,2,'#4ea3f2');
    if(lose&&T-g.lose<1.6){R(x-9,sy-25,2,4,a.coat);R(x+7,sy-25,2,4,a.coat);R(x-8,sy-27,2,2,a.skin);R(x+6,sy-27,2,2,a.skin)}   // hands on the head
    gsChair(d)}};
function gsMonitorClick(){gsTap('monitor',()=>{const g=gss(),e=gsEnt('Fred');g.ace=T;g.lose=0;
    [523,659,784,1047].forEach((f,i)=>tone(f,.14,'square',.06,i*.08));if(e&&e.seated)speak('fred','ACE! 🔥 5 з 5!',FRED.x,FRED.sy-34,2.2);burst(283,100)},
  ()=>{const g=gss(),e=gsEnt('Fred');g.lose=T;g.ace=0;tone(392,.2,'sawtooth',.05);tone(311,.3,'sawtooth',.05,.18);
    if(e&&e.seated){speak('fred','Та як?! 😩',FRED.x,FRED.sy-34,1.6);setTimeout(()=>{if(gsHere())speak('fred','Ну все, ще одна катка… 🎧',FRED.x,FRED.sy-34,2)},1900)}})}
function gsPersonClick(en){if(en.a.name==='Fred'&&en.st&&en.seated){en.waveT=T;sfx.hello();speak('fred','Не зараз, у мене клатч! 🎧',FRED.x,FRED.sy-34,2);return true}return false}

/* ---------- the slot machine (against the left wall, between the corner and the door) ---------- */
const GS_SYM=[{e:'🎄',c:'#2e9a4e',s:["..#..",".###.",".###.","#####","..#.."]},{e:'❄️',c:'#7bc8ff',s:["#.#.#",".###.","##.##",".###.","#.#.#"]},
  {e:'🎁',c:'#d0303f',s:["#.#.#","#####","..#..","#####","#####"]},{e:'⭐',c:'#f0b82a',s:["..#..","#####",".###.",".#.#.","#...#"]},
  {e:'🍊',c:'#f08a24',s:["...#.",".###.","#####","#####",".###."]},{e:'🔔',c:'#e0b030',s:["..#..",".###.",".###.","#####","..#.."]}];
// it stands in the far left corner, its left side against the left wall, facing us: front face with the reels, right side with the lever
const SL={X0:72,X1:94,yB:134,yF:152,h:40};
function gsSlotState(){const g=gss();if(!g.slot)g.slot={res:[0,3,1],t0:-99,stops:[0,0,0],done:true};return g.slot}
function gsSpin(){const s=gsSlotState();if(!s.done)return;
  const r=Math.random(),a=Math.floor(Math.random()*6);let res;
  if(r<GS_JACKPOT)res=[a,a,a];
  else if(r<GS_JACKPOT+GS_PAIR){let b=(a+1+Math.floor(Math.random()*5))%6;res=[a,a,b];const k=Math.floor(Math.random()*3);[res[k],res[2]]=[res[2],res[k]]}
  else{const p=[0,1,2,3,4,5].sort(()=>Math.random()-.5);res=p.slice(0,3)}
  if(gss().force){res=gss().force;gss().force=0}   // tests only: gss().force=[a,b,c]
  Object.assign(s,{res,t0:T,stops:[1,1.4,1.8],done:false,win:0});
  for(let i=0;i<14;i++)tone(700+(i%3)*80,.03,'square',.03,i*.12)}
const gsSlotTop=()=>{const k=gsK(SL.yF);return{x:Math.round((gsX(SL.X0,SL.yF)+gsX(SL.X1,SL.yF))/2),y:Math.round(SL.yF-SL.h*k)}};
// spin timeline (seconds from the pull): the camera flies in by .45 and the full-screen close-up of the machine fades in (.35–.55),
// reels stop at 1 / 1.4 / 1.8, the close-up holds the result, fades out 3.2–3.4 while the camera flies back (–3.8),
// and only then the result bubble, the dance and (on a jackpot) the fans
const GS_CAM={in:.45,fin:[.35,.55],fout:[3.2,3.4],hold:3.3,out:3.8,rect:[22,96,96,54]};
function gsSlotTick(){const s=gsSlotState();if(s.done)return;const u=T-s.t0;
  for(let i=0;i<3;i++)if(!s['st'+i]&&u>=s.stops[i]){s['st'+i]=1;sfx.click()}
  if(!s.shown&&u>=s.stops[2]+.15){s.shown=1;const [a,b,c]=s.res;s.kind=a===b&&b===c?3:(a===b||b===c||a===c)?2:0;
    if(s.kind===3){sfx.chime();for(let i=0;i<10;i++)tone(1568+(i%2)*523,.08,'triangle',.08,.15+i*.09)}else if(s.kind===2){tone(880,.1,'triangle',.08);tone(1175,.14,'triangle',.08,.1)}else tone(330,.18,'triangle',.06)}
  if(u<GS_CAM.out)return;s.done=true;s.shown=0;s.st0=s.st1=s.st2=0;const em=s.res.map(i=>GS_SYM[i].e).join('');
  const {x:sx,y:sy}=gsSlotTop();
  if(s.kind)gsCountWin(s.kind);
  if(s.kind===3){s.win=3;s.wt=T;speak('gs-slot','ДЖЕКПОТ! 🎰 '+em,sx,sy-12,4);burst(sx,sy+10);gsDance(true)}
  else if(s.kind===2){s.win=2;s.wt=T;speak('gs-slot','Майже! +10 '+em,sx,sy-12,2.6);gsDance(false)}
  else speak('gs-slot','Спробуй ще! '+em,sx,sy-12,2.2)}
// the camera while the slot machine spins: [x,y,w,h,overlay] (see main.js), or null
function gsCam(){const g=gss(),s=g.slot;if(!s||s.done)return null;const u=T-s.t0,k=u<GS_CAM.hold?ez(seg(u,0,GS_CAM.in)):1-ez(seg(u,GS_CAM.hold,GS_CAM.out));
  if(k<=.001)return null;const [x,y,w,h]=GS_CAM.rect,o=u<2?seg(u,GS_CAM.fin[0],GS_CAM.fin[1]):1-seg(u,GS_CAM.fout[0],GS_CAM.fout[1]);
  return[lerp(0,x,k),lerp(0,y,k),lerp(W,w,k),lerp(H,h,k),o]}
// the full-screen close-up of the machine, drawn straight onto the display canvas (Dc, w×h) in big pixels (256×144 grid)
function gsCloseup(Dc,w,h,t){const s=gsSlotState(),u=T-s.t0,q=Math.floor(h/144),ox=Math.round((w-256*q)/2),oy=Math.round((h-144*q)/2),
    P=(x,y,ww,hh,c)=>{Dc.fillStyle=c;Dc.fillRect(ox+Math.round(x*q),oy+Math.round(y*q),Math.round(ww*q),Math.round(hh*q))},
    win=s.shown?s.kind:0,blink=s.shown&&win===3&&Math.floor(T*8)%2;
  // casino-night backdrop with chasing bulbs
  P(0,0,256,144,'#1a0c1e');for(let i=0;i<8;i++){Dc.globalAlpha*=.5;P(128-110+i*8,8+i*4,220-i*16,136-i*8,i%2?'#2a1230':'#22102a');Dc.globalAlpha/=.5}
  for(let i=0;i<32;i++){const on=Math.floor(T*6+i)%3===0||blink;P(4+i*8,3,3,3,on?'#ffd34a':'#5a3a1a');P(4+i*8,138,3,3,on?'#ffd34a':'#5a3a1a')}
  // cabinet
  const X=62,Y=10,BW=132;P(X-4,Y+6,BW+8,140,'#5a0e1a');P(X,Y,BW,140,'#a01c2e');P(X,Y,4,140,'#c83a4e');P(X+BW-6,Y,6,140,'#7a1222');
  // crown with «777»
  P(X+6,Y+4,BW-12,22,'#d8b04a');P(X+9,Y+7,BW-18,16,'#1a0a0e');
  const seven=["#####","....#","...#.","..#..",".#...",".#..."];
  for(let k=0;k<3;k++)for(let r=0;r<6;r++)for(let c=0;c<5;c++)if(seven[r][c]==='#')P(X+40+k*18+c*2,Y+9+r*2,2,2,blink?'#ffffff':'#ffd34a');
  for(let i=0;i<14;i++){const on=Math.sin(t*6+i)>0||blink;P(X+8+i*9,Y+1,3,3,on?'#fff1a0':'#8a6a2a')}
  // reel window: three reels, each a moving strip of symbols
  const RY=Y+34,RH=50,RW=34,gap=5,rx0=X+(BW-3*RW-2*gap)/2;P(rx0-5,RY-5,3*RW+2*gap+10,RH+10,'#d8b04a');P(rx0-3,RY-3,3*RW+2*gap+6,RH+6,'#5a3a1a');
  for(let i=0;i<3;i++){const rx=rx0+i*(RW+gap),spin=!s.done&&u<s.stops[i],stopAgo=u-s.stops[i];P(rx,RY,RW,RH,'#f6f0e0');
    // pos = which symbol of the strip sits in the middle (fractional while spinning, a short bounce after the stop)
    const pos=spin?u*11+i*1.7:s.res[i]+6-(stopAgo<.25?Math.sin(stopAgo/.25*Math.PI)*.18:0),base=Math.floor(pos),fr=pos-base;
    for(let d=-2;d<=2;d++){const sym=((base+d)%6+6)%6,cy=RY+RH/2+(d-fr)*28,sp=GS_SYM[sym].s,col=GS_SYM[sym].c;
      for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(sp[r][c]==='#'){const yy=cy-10+r*4;if(yy<RY||yy+4>RY+RH)continue;P(rx+7+c*4,yy,4,4,spin?shade(col,.35):col)}}
    P(rx,RY,RW,5,'rgba(0,0,0,.18)');P(rx,RY+RH-5,RW,5,'rgba(0,0,0,.18)');
    if(blink){Dc.globalAlpha*=.35;P(rx,RY,RW,RH,'#fff1a0');Dc.globalAlpha/=.35}}
  P(rx0-5,RY+RH/2-1,3,2,'#e8414f');P(rx0+3*RW+2*gap+2,RY+RH/2-1,3,2,'#e8414f');   // pay line marks
  // buttons, coin tray
  for(let i=0;i<3;i++){P(X+24+i*30,Y+96,18,7,['#2e9a4e','#d8a020','#c02838'][i]);P(X+24+i*30,Y+96,18,2,['#6fdc8c','#ffd34a','#e8414f'][i])}
  P(X+22,Y+110,BW-44,14,'#1a0a0e');P(X+22,Y+110,BW-44,2,'#3a1a20');
  if(win===3)for(let i=0;i<12;i++){const ph=((T-s.t0)*1.5+i*.17)%1;P(X+30+i*7+ph*6,Y+118-Math.sin(ph*Math.PI)*16,4,4,'#ffd34a')}
  // lever on the right: pulled down at the start
  {const lv=u<.45?Math.sin(u/.45*Math.PI):0,lx=X+BW+8,by=Y+60,top=by-40*(1-lv*1.6);P(lx-4,by-3,12,8,'#3a3a44');P(lx,Math.min(top,by),4,Math.abs(by-top)+2,'#cfd4db');P(lx-4,top-8,12,12,'#e8414f');P(lx-2,top-6,4,4,'#ff9aa0')}
  // result plate
  if(s.shown){const txt=win===3?'ДЖЕКПОТ!':win===2?'+10 · МАЙЖЕ!':'СПРОБУЙ ЩЕ',c=win===3?'#ffd34a':win===2?'#6fdc8c':'#e6e6ee',pop=Math.min(1,(u-s.stops[2]-.15)/.2);
    Dc.save();Dc.font='bold '+Math.round(13*q*(.8+.2*pop))+'px monospace';const tw=Dc.measureText(txt).width/q+16,px=128-tw/2,py=Y+98;
    P(px-2,py-2,tw+4,26,'#1b1424');P(px,py,tw,22,'#2a1430');P(px,py,tw,2,c);P(px,py+20,tw,2,c);
    Dc.fillStyle=blink?'#ffffff':c;Dc.textAlign='center';Dc.textBaseline='middle';Dc.fillText(txt,ox+128*q,oy+(py+11)*q);Dc.restore()}}
// one reel: the symbol drawn into a w×h window, shifted by dy while spinning
function gsReel(x,y,w,h,sym,dy){R(x,y,w,h,'#f6f0e0');const sp=GS_SYM[sym].s,ox=x+Math.floor((w-5)/2),oy=y+Math.round((h-5)/2+dy);
  for(let r=0;r<5;r++){const yy=oy+r;if(yy<y||yy>=y+h)continue;for(let c=0;c<5;c++)if(sp[r][c]==='#')R(ox+c,yy,1,1,GS_SYM[sym].c)}
  R(x,y,w,1,'rgba(0,0,0,.18)');R(x,y+h-1,w,1,'rgba(0,0,0,.18)')}
function gsSlot(t){const s=gsSlotState(),u=T-s.t0,jack=s.win===3&&T-s.wt<6,lever=u>=0&&u<.45?Math.sin(u/.45*Math.PI):0;
  const B=gsBox(SL.X0,SL.X1,SL.yB,SL.yF,SL.h,'#a01c2e'),x0=Math.round(B.fl),x1=Math.round(B.fr),y0=Math.round(B.ft),y1=Math.round(B.fb),w=x1-x0,h=y1-y0;
  // front face: gold crown with «777», reel window, buttons, coin tray, plinth
  R(x0,y0,w,7,'#d8b04a');R(x0+1,y0+1,w-2,5,'#1a0a0e');
  for(let i=0;i<3;i++)sprite(["###","..#",".#.",".#.",".#."],{'#':jack&&Math.floor(T*6+i)%2?'#fff1a0':'#ffd34a'},x0+Math.round(w/2)-6+i*4,y0+1);
  const wy0=y0+10,wh=11,rw=Math.floor((w-6)/3);R(x0+1,wy0-1,w-2,wh+2,'#d8b04a');
  for(let i=0;i<3;i++){const rx=x0+2+i*(rw+1),spin=!s.done&&u<s.stops[i];
    if(spin){const k=t*16+i*2.3;gsReel(rx,wy0,rw,wh,Math.floor(k)%6,(k%1)*8-4)}else gsReel(rx,wy0,rw,wh,s.res[i],0)}
  if(jack&&Math.floor(T*8)%2){S.globalAlpha=.4;R(x0+2,wy0,w-4,wh,'#fff1a0');S.globalAlpha=1}
  R(x0+1,wy0+wh+1,w-2,1,'#5a0e1a');
  for(let i=0;i<3;i++)R(x0+4+i*7,wy0+wh+4,4,2,['#6fdc8c','#ffd34a','#e8414f'][i]);
  R(x0+5,y1-14,w-10,5,'#1a0a0e');R(x0+5,y1-14,w-10,1,'#3a1a20');
  R(x0,y1-6,w,6,'#6a0e1c');R(x0,y1-6,w,1,'#c83a4e');
  // bulbs round the crown
  for(let x=x0+1;x<x1;x+=3){const on=jack?Math.floor(T*10+x)%2:Math.sin(t*4+x*.9)>0;R(x,y0-1,1,1,on?'#fff1a0':'#8a6a2a');if(on){S.globalAlpha=.25;R(x-1,y0-2,3,3,'#ffd34a');S.globalAlpha=1}}
  // the lever on the right side face: pulled down while the spin starts
  {const sx=Math.round(B.fr+(gsX(SL.X1,SL.yB)-B.fr)*.45)+1,by=Math.round(lerp(y0,y1,.42)),len=13,ty=Math.round(by-len*(1-lever*1.7));R(sx-1,by-1,4,3,'#3a3a44');
    const top=Math.min(by,ty),bot=Math.max(by,ty);R(sx+1,top,1,bot-top+1,'#cfd4db');disc(sx+1,ty,2,'#e8414f');R(sx,ty-1,1,1,'#ff9aa0')}
  // coins jumping out of the tray on a jackpot
  if(jack){const tx=x0+w/2,ty=y1-12;for(let i=0;i<16;i++){const ph=((T-s.wt)*1.3+i*.13)%1,dir=i%2?1:-.4,cx=tx+(i%5-2)*2+ph*20*dir+ph*8,cy=ty-Math.sin(ph*Math.PI)*16+ph*24;
    R(Math.round(cx),Math.round(cy),2,2,'#ffd34a');R(Math.round(cx),Math.round(cy),1,1,'#fff6c2')}}}
function gsSlotHit(x,y){const x0=gsX(SL.X0,SL.yF)-1,x1=gsX(SL.X1,SL.yB)+6,top=SL.yF-SL.h*gsK(SL.yF)-16;return x>=x0&&x<=x1&&y>=top&&y<=SL.yF+1}

/* ---------- after a win everybody dances: in place on a small win; on a jackpot 2–4 random people run to the machine and dance there ---------- */
const GS_FANSPOTS=[{x:98,y:160},{x:116,y:170},{x:96,y:180},{x:124,y:160}],GS_DANCE=5;
function gsDance(jackpot){if(!ROOM)return;const c=ROOM.list.filter(e=>!e.out&&!e.ovr&&!e.party&&!e.pback);if(!c.length)return;
  c.sort(()=>Math.random()-.5);const n=jackpot?Math.min(c.length,2+Math.floor(Math.random()*3)):0;
  c.forEach((e,i)=>{e.fan={spot:i<n?GS_FANSPOTS[i]:null,t0:i<n?null:T,i};e.ovr=gsFanStep;e.ovrDraw=gsFanDraw});
  [523,659,784,659,880,784,659,523].forEach((f,i)=>tone(f,.16,'triangle',.07,i*.2))}
function gsFanStep(e,dt){const f=e.fan;if(!f){e.ovr=null;e.ovrDraw=null;return}
  if(f.t0==null){if(f.w0==null)f.w0=T;if(hkWalk(e,f.spot,dt,90)||T-f.w0>4){e.hmov=false;f.t0=T;e.dir=-1;speak('gs-fan'+f.i,gsPick(['Ура! 🎉','Джекпот!!! 🤑','Ми багаті! 💰','Ще раз! 🎰']),e.x,e.y-46,2)}return}
  e.hmov=false;if(T-f.t0>GS_DANCE+(f.spot?1:0)){e.fan=null;e.ovr=null;e.ovrDraw=null;e.stT=null}}
function gsFanDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y),f=e.fan;
  if(!f||f.t0==null){person(e.a,x,y,Math.floor(t*14+e.a.ph)%2,(e.dir||1)<0,2,'walk',t);return}
  // dance: hop on the beat, turn left / right, arms up / thumbs up, little notes
  const b=(t*2.6+e.a.ph)%1,j=Math.round(Math.sin(b*Math.PI)*4),k=Math.floor(t*2.6+e.a.ph),sw=Math.round(Math.sin(t*5.2+e.a.ph*4)*2);
  person(e.a,x+sw,y-j,k%2,k%2===0,2,['scold','thumb','scold','idle'][k%4],t+e.a.ph);
  if(((t+e.a.ph)%1.6)<1){const ny=y-48-Math.round(((t+e.a.ph)%1.6)*6),nx=x+6;R(nx,ny,2,2,'#ffd34a');R(nx+2,ny-5,1,6,'#ffd34a');R(nx+2,ny-5,3,1,'#ffd34a')}
  if(f.spot&&((t+e.a.ph)%1.4)<.9)bubble(x-3,y-j-44,(Math.floor(t/1.4+e.a.ph*5)%2)?'star':'heart')}

/* ---------- near right corner: coffee machine + help-desk bell on a side table, bean bag ---------- */
function gsCoffee(t){const dx=110,dy=62,X=v=>v+dx,Y=v=>v+dy;
  R(X(208),Y(124),24,3,'#8a6446');R(X(208),Y(124),24,1,'#b48660');R(X(210),Y(127),2,14,'#5e3a20');R(X(228),Y(127),2,14,'#5e3a20');
  R(X(212),Y(108),12,16,'#2a2a33');R(X(212),Y(108),12,2,'#4a4a56');R(X(214),Y(112),8,4,'#1a1a20');Rh(X(215),Y(113),2,1,'#6fdc8c');R(X(216),Y(119),4,3,'#f2efe8');
  for(let k=0;k<4;k++){const ph=(t*.6+k/4)%1;S.globalAlpha=.6*(1-ph);Rh(X(218)+Math.sin(ph*6+k),Y(118)-ph*10,.5,1,'#ffffff')}S.globalAlpha=1;
  R(X(226),Y(119),5,3,'#e9c15c');R(X(228),Y(118),1,1,'#fff6c2');R(X(225),Y(122),7,1,'#8a6a2a');gsBrewFx(t)}
function gsBeanBag(t){const x=292,y=211,g=gss(),q=g.bean&&T-g.bean<.6?Math.sin((T-g.bean)/.6*Math.PI):0;
  for(let r=0;r<18;r++){const v=r/17,w=Math.round((5+13*Math.sqrt(Math.sin(Math.min(1,v*1.15)*Math.PI*.5)))*(1+q*.18)),yy=Math.round(y-18+r+q*4*v);
    R(x-w,yy,w*2,1,'#1b1424');R(x-w+1,yy,w*2-2,1,v<.2?'#b46ae8':v>.8?'#5e2a90':'#8a4ad0')}
  R(x-7,y-15+Math.round(q*2),7,2,'#d0a0f4');R(x+3,y-8,1,2,'#5e2a90');R(x-2,y-6,4,1,'#5e2a90')}

/* ---------- furniture, seats, lights, clicks (wired up in rooms/registry.js) ---------- */
const GS_SOFA=110;   // moved 12 px right of the standard spot, so it doesn't touch the slot machine
const GSFURN=[{y:140,draw:t=>gsSofaDraw()},{y:147,draw:t=>gsCandyDraw()},{y:149,draw:t=>sofaArms(GS_SOFA,148,shade('#4a6a9a',-.1),'#2e4a72','#6a8ab8')},
  {y:138,draw:t=>gsDesk(t)},
  {y:146,draw:t=>gsPlantDraw()},
  {y:158,draw:t=>{gsSlotTick();gsSlot(t);gsJackpotBoard()}},
  {y:GS_TREE.y,draw:t=>{const fx=curFx(),T0=GS_TREE;xmasTree(T0.x,T0.y,T0.h,t,fx.tree);gsOrnaments();gifts(T0.x-8,T0.y,fx.gifts)}},
  {y:201.5,draw:t=>gsPoufs()},{y:202.5,draw:t=>gsBall()},{y:206,draw:t=>gsConsole()},
  {y:203,draw:t=>gsCoffee(t)},
  {y:210,draw:t=>gsBeanBag(t)},{y:999,draw:t=>gsDartFly()}];
const GS_SEATS=[{x:134,sy:134,key:148,cup:1},{x:168,sy:134,key:148},{x:202,sy:134,key:148,cup:1},{x:146,sy:190,key:201,side:1,face:1},{x:240,sy:190,key:201,side:1,face:-1}];
const GSLIGHTS=t=>{const s=gsSlotState(),jack=s.win===3&&T-s.wt<6;return[[205,82,28,'#4ea3f2',.3],[280,72,12,'#ff9a3c',.35],[GS_TREE.x,GS_TREE.y-26,26,'#ffcf6a',.5],
  [283,104,16,'#9ab4ff',.5],[279,49,14,GS_NEONC[gsf().neon%GS_NEONC.length],.45],[65,124,jack?22:13,'#ff5a7a',jack?.6:.35],[328,178,6,'#6fdc8c',.4],[267,200,6,'#4af0ff',giAgo('pad2',3)>=0?.4:0]]};
const GSCLICKS=[
  {box:[84,38,148,94],on:()=>cycleWeather()},
  {gifts:[GS_TREE.x-8,GS_TREE.y]},
  {box:[264,92,302,114],on:()=>gsMonitorClick()},
  {hit:gsSlotHit,on:()=>gsSpin()},
  {box:[262,40,300,58],on:()=>gsNeonClick()},
  {box:[160,64,250,100],on:()=>{sfx.chime();say('Новий тікет із Японії 🗾',205,62)}},
  {box:[334,178,344,186],on:()=>{tone(1760,.6,'sine',.15);tone(2637,.5,'sine',.08,.02);say('Дзинь! 🛎️',339,174)}},
  {box:[262,62,298,82],on:()=>toggleLights()},
  {box:[278,194,308,212],on:()=>{gss().bean=T;noise(.3,.06,'lowpass',500,1);say('Пфф… 💤',292,190)}}];
