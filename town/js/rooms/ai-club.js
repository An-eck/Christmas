/* Rooms: AI Automation — «Покерний клуб» (storyboard approved 21.12, canvas «AI Automation — розкадровка будиночка»).
   Warm walnut room: the server fireplace (from the «chalet» variant) between the tree and the right wall, a leather sofa, a
   cocoa bar in the near right corner, a big poker table where Bohdan and Borys play and a robot deals, a conveyor with three
   industrial robot arms packing presents right at the viewer, a robot vacuum roaming the floor.
   Secret: a DOUBLE click on the poker table flips it and the whole room turns into a villains' lair (blinds down, banner,
   red light, a map of the town on the wall, Bohdan on a throne stroking the vacuum like a cat, Borys in a cape and goggles,
   the arms pack helmets). In the lair a red button appears on the mantel: it starts the AI uprising (~25 s):
   alarm → a look at the red town → the robots' (very human) demands → the dealer freezes on an update → peace and presents.
   Hooks: ROOMDEF.ai (registry.js), STATIONS.Bohdan / STATIONS.Borys, personClick, cam/closeup (main.js).
   Everything here is prefixed ai/AI (classic scripts share one global scope). */
'use strict';
Object.assign(PAL,{club:{id:'club',ceil:'#23120a',back:'#5c3420',side:'#4c2a19',wood:'#6e4124',woodS:'#5c351d',trim:'#c9944a',seam:'#4a2a16',corner:'#1c0e07',base:'#241208',floorA:'#54301b',floorB:'#5e3820',floorSeam:'#432514'}});

/* ---------- state ---------- */
const AI_ROYAL=.01;   // chance of a royal flush on a deal close-up (1 in 100)
const AIS={room:null};
function ais(){if(AIS.room!==ROOM){for(const k of Object.keys(AIS))delete AIS[k];Object.assign(AIS,{room:ROOM,lair:0,lt:-99,fire:0,score:[3,2,4],parts:[],vacs:[],lastT:T,lairClick:T,garl:0})}return AIS}
const aiHere=()=>!!(ROOM&&ROOM.h.id==='ai'&&mode==='inside');
const aiAgo=(k,d)=>{const v=ais()[k];return v!=null&&T-v<d?T-v:-1};          // seconds since event k, or -1 if older than d
const aiPick=a=>a[Math.floor(Math.random()*a.length)];
const aiEnt=n=>ROOM&&ROOM.h.id==='ai'?ROOM.list.find(e=>e.a.name===n&&!e.out)||null:null;
const aiSeated=n=>{const e=aiEnt(n);return!!(e&&e.seated)};
const AITAPS={};
function aiTap(key,one,two){if(AITAPS[key]){clearTimeout(AITAPS[key]);AITAPS[key]=0;if(aiHere())two();return}
  AITAPS[key]=setTimeout(()=>{AITAPS[key]=0;if(aiHere())one()},280)}
// lair amount 0..1: the table flips during the first .7 s, then the room changes (.7–2 s)
const AI_FLIP=.7,AI_MORPH=2;
function aiLairK(){const s=ais(),u=T-s.lt;if(s.lair){return u<AI_FLIP?0:ez(seg(u,AI_FLIP,AI_MORPH))}return u<AI_FLIP?1:1-ez(seg(u,AI_FLIP,AI_MORPH))}
const aiLairOn=()=>aiLairK()>.5;
const aiFlipU=()=>{const u=T-ais().lt;return u>=0&&u<AI_FLIP?u/AI_FLIP:-1};
// the uprising: seconds since the red button, or -1
const AI_RISE={alarm:0,town:3.5,townEnd:7,demand:7.5,glitch:13,peace:18,end:25};
const aiRise=()=>{const s=ais();return s.rise!=null&&T-s.rise<AI_RISE.end?T-s.rise:-1};
const aiRiseIn=(a,b)=>{const u=aiRise();return u>=a&&u<b};

/* ---------- small drawing helpers (half-pixel art) ---------- */
function aiEll(cx,cy,rx,ry,c){for(let r=-ry;r<=ry;r++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(r/(ry+.5))**2)));R(cx-w,cy+r,w*2,1,c)}}
function aiFd(x,y,r,c){for(let d=-r;d<=r;d+=.5){const w=Math.sqrt(Math.max(0,r*r-d*d));Rh(x-w,y+d,Math.max(.5,w*2),.5,c)}}
function aiPoly(p,c){const ys=p.map(q=>q[1]),a=Math.floor(Math.min(...ys)*2)/2,b=Math.max(...ys);for(let y=a;y<=b;y+=.5){const xs=[];for(let i=0;i<p.length;i++){const [x0,y0]=p[i],[x1,y1]=p[(i+1)%p.length],yy=y+.25;if((y0<=yy&&y1>yy)||(y1<=yy&&y0>yy))xs.push(x0+(yy-y0)/(y1-y0)*(x1-x0))}xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2)if(xs[i+1]-xs[i]>.2)Rh(xs[i],y,xs[i+1]-xs[i],.5,c)}}
function aiText(str,x,y,sz,c,al='center'){S.font=`700 ${sz}px Rubik, sans-serif`;S.textAlign=al;S.textBaseline='middle';S.fillStyle=OVR||c;S.fillText(str,x,y)}
function aiCard(x,y,red,back){R(x,y,5,6,'#3a2010');R(x,y,5,5,back?'#a8202a':'#fffaf0');if(back){Rh(x+1,y+1,3,3,'#e8b04a');Rh(x+1.5,y+1.5,2,2,'#a8202a')}else{Rh(x+.5,y+.5,1,1.5,red?'#d8283a':'#1e1a24');Rh(x+2,y+2,1.5,1.5,red?'#d8283a':'#1e1a24')}}
function aiChips(x,y,n,c){for(let i=0;i<n;i++){R(x,y-i*1.5,5,2,shade(c,-.35));Rh(x,y-i*1.5,5,1,c);Rh(x+1,y-i*1.5,1,1,'#fff');Rh(x+3.5,y-i*1.5,1,1,'#fff')}}
function aiCookie(x,y){R(x,y,4,3,'#b9723a');R(x+1,y-1,2,5,'#b9723a');Rh(x+1,y,1,1,'#4a2410');Rh(x+2.5,y+1,1,1,'#4a2410')}
function aiMandarin(x,y){R(x,y,4,3,'#f08a24');Rh(x+.5,y-.5,3,1,'#ffa94a');Rh(x+1.5,y-1.5,1.5,1,'#3c8a4a')}
function aiPlaid(x,y){for(let i=0;i<16;i++)for(let j=0;j<12;j++)R(x+i,y+j,1,1,(i%5===0||j%5===0)?'#f0d8a8':'#c62a3a')}
const AI_RED=['#ff7a5a','#ff3a2a','#a01414'];

/* ---------- the room (walls) ---------- */
const AI_FIRE=[['#ff7a2c','#ffb347','#ffe08a'],['#2f9e6a','#7be0a0','#e6ffe0'],['#d8a020','#ffd34a','#fff6c2']];
const AI_FX={x:240,y:82,w:64,h:46};
function aiFireCols(){const s=ais();if(aiRiseIn(AI_RISE.glitch,AI_RISE.peace))return['#2a4a6a','#4a7aa0','#9ac0e0'];if(aiLairOn())return['#a01414','#ff3a2a','#ff9a7a'];return AI_FIRE[s.fire%3]}
function aiFireplace(t){const {x,y,w,h}=AI_FX,col=aiFireCols(),fz=aiRiseIn(AI_RISE.glitch,AI_RISE.peace);
  depthBack(x,y,w,h,10,'#4a2616','#6a3a20');R(x,y,w,h,'#7e4526');for(let r=0;r<h;r+=6)for(let c=(r/6%2)*5;c<w;c+=10)R(x+c,y+r,Math.min(9,w-c),5,(c+r)%4?'#98562f':'#8c4e2a');
  // a server rack on each side of the hearth: they heat the room
  const wave=aiAgo('srv',3);
  for(const sx of [x+3,x+w-16]){R(sx,y+5,13,h-6,'#2a1a14');for(let r=0;r<6;r++){R(sx+1,y+6+r*6,11,5,'#3e2a20');for(let k=0;k<4;k++){const on=wave>=0?Math.sin(wave*12-r*1.2-k*.6)>0:Math.sin(t*(3+k)+r*2+k*1.7)>-.2;
    R(sx+2+k*2.5,y+8+r*6,1,1,on?(aiLairOn()?'#ff3a2a':wave>=0?'#6fdc8c':['#ffb347','#ff7a2c','#6fdc8c','#ffe08a'][(r+k)%4]):'#5a3a28')}}}
  const fx=x+18,fw=w-36;R(fx,y+8,fw,h-8,'#170a05');R(fx,y+8,fw,1,'#e0b050');R(fx,y+8,1,h-8,'#e0b050');R(fx+fw-1,y+8,1,h-8,'#e0b050');
  const tt=fz?ais().rise+AI_RISE.glitch:t;
  for(let i=0;i<fw-4;i++){const m=1-Math.abs(i-(fw-4)/2)/(fw/2),hh=(8+18*m)*(.65+.35*Math.sin(tt*5+i*1.9));R(fx+2+i,y+h-3-hh,1,hh,col[0]);R(fx+2+i,y+h-3-hh*.65,1,hh*.65,col[1]);if(m>.35)R(fx+2+i,y+h-3-hh*.32,1,hh*.32,col[2])}
  R(fx+3,y+h-4,fw-6,3,'#5a2e14');
  depthBack(x-6,y-5,w+12,5,13,'#3a1c0c','#7a4422');R(x-6,y-5,w+12,5,'#6a3818');R(x-6,y-5,w+12,1,'#a86a38');
  swag(x-5,x+w+5,y-4,3,'#2e6a3a',t);aiSocks(x,y,t);
  S.globalAlpha=.10;disc(x+w/2,y+h-8,40,col[1]);disc(x+w/2,y+h-8,28,col[1]);S.globalAlpha=1}
// stockings on the mantel: a click makes something peek out of each
const AI_PEEK=[(x,y)=>{R(x+1,y-3,3,3,'#b9723a');Rh(x+1.5,y-2,1,1,'#4a2410')},(x,y)=>{R(x+1,y-4,2,4,'#e8414f');R(x+2,y-4,2,1,'#fff')},(x,y)=>{R(x+1,y-3,3,3,'#f08a24')},(x,y)=>{R(x+1,y-4,3,3,'#c9ccd2');R(x+2,y-3,1,1,'#ff3a2a')}];
function aiSocks(x,y,t){const p=aiAgo('sock',3.5);for(let i=0;i<4;i++){const sx=i<2?x+4+i*8:x+44+(i-2)*8,up=p>=0?Math.round(Math.min(1,p*4)*Math.max(0,1-Math.max(0,p-2.8)*2)*3):0;
  if(up)AI_PEEK[i](sx,y+3-up);stockings(sx,y+3,1,8)}}
function aiShutter(k){if(k<=0)return;const h=Math.round(50*k);R(83,37,64,h,'#1a1a20');for(let y=38;y<37+h-4;y+=3){R(84,y,62,2,'#5a5a62');R(84,y+2,62,1,'#3a3a42')}
  for(let q=0;q<62;q+=4){R(84+q,37+h-4,2,3,'#f0c64a');R(86+q,37+h-4,2,3,'#1e1a18')}}
function aiBanner(k){if(k<=0)return;const h=Math.round(14*k),x0=86,w=58;   // hangs on the blinds (the room's title covers the top of the back wall)
  R(x0+4,37,1,4,'#2a1408');R(x0+w-5,37,1,4,'#2a1408');R(x0-1,40,w+2,h+1,'#1a0e08');R(x0,41,w,h-1,'#8a0e14');R(x0,41,w,1,'#e0b050');
  if(k>.9){R(x0,53,w,1,'#e0b050');for(let q=0;q<7;q++)R(x0+1+q*8,54,4,3,'#8a0e14');aiText('ОПЕРАЦІЯ',x0+w/2,44.6,4.2,'#ffd166');aiText('«НОВИЙ РІК»',x0+w/2,49.8,4.2,'#ffd166')}}
function aiScreen(k){if(k<=0)return;S.globalAlpha=k;R(151,80,28,30,'#1a0e08');R(152,81,26,28,'#140608');S.globalAlpha=1}
// the score board on the right wall (Bohdan / Borys / the dealer); in the lair it is a map of the town with pins
const AI_PINS=[[.22,.32],[.4,.26],[.62,.36],[.78,.28],[.5,.44],[.3,.48]];
function aiBoard(t,k){const s=ais();
  if(k<.5){wallPic(315,335,.2,.42,'#a86a38',(x,y,hh,u)=>{R(x,y,1,hh,'#2e2018');if(u>.32&&u<.36||u>.64&&u<.68)R(x,y+2,1,hh-4,'#e6d6b8');
      const col=u<.33?0:u<.66?1:2,n=s.score[col],lu=(u-col/3)*3;for(let i=0;i<n;i++)if(Math.abs(lu-(.15+i*.14))<.05)R(x,y+hh*.3,1,hh*.5,['#ffd98a','#ff9a6a','#9ac0e0'][col]);
      if(Math.abs(lu-.5)<.25)R(x,y+hh*.12,1,1,['#ffd98a','#ff9a6a','#9ac0e0'][col])},3)}
  else wallPic(312,346,.16,.5,'#3a2014',(x,y,hh,u)=>{R(x,y,1,hh,'#23415e');if(Math.floor(u*14)%3===0)R(x,y,1,hh,'#2c4f70')},3)}
const aiPinPos=()=>AI_PINS.map(([u,v])=>{const x=312+u*34;return[x+sideOff(x,3),wy(x,v)]});
function aiServerCab(t){const w=aiAgo('cab',3);wallBox(350,374,.3,.92,9,{front:'#2a1810',end:'#1a0e08',tb:'#6a3a1c',paint:(xs,a,b,u)=>{for(let k=0;k<9;k++){const y=a+(b-a)*(k+.2)/9;R(xs,y,1,(b-a)/9-2,'#3e2618');
  if(u>.15&&Math.floor(u*12)%2){const on=w>=0?Math.sin(w*10-k*.8)>0:Math.sin(t*3+k*2+u*30)>-.2;R(xs,y+2,1,2,on?(aiLairOn()?'#ff3a2a':w>=0?'#6fdc8c':'#ffb347'):'#5a3a28')}}}})}
// the garland along the ceiling: warm / wave / twinkle (red in the lair)
function aiFairy(t){const m=ais().garl%3,lair=aiLairOn();for(let x=2;x<W-2;x++){const y=Math.round(yc(x))+3+Math.round(2*Math.sin(x*.35));R(x,y,1,1,'#1a1428');
  if(x%8===0){const on=m===1?Math.sin(t*4-x*.12)>0:m===2?Math.sin(t*9+x*1.7)>.3:Math.sin(t*2.2+x*.7)>-.3,c=lair?'#ff3a2a':m===2?BUL[(x/8|0)%5]:'#ffcf6a';if(on){S.globalAlpha=.3;R(x-1,y+1,3,3,c);S.globalAlpha=1}R(x,y+1,1,2,on?c:'#4a4040')}}}
function aiLampShade(){const cx=265,y=52,w=20,lair=aiLairOn();R(cx,0,1,y,'#2a160a');for(let i=0;i<9;i++)R(cx-5-i*(w-5)/8,y+i,10+i*(w-5)/4,1,i<1||i>7?'#e0b050':shade('#a8202a',i<3?.15:0));R(cx-7,y+9,14,2,lair?'#ff9a8a':'#fff1b8')}
function aiBookFall(){const p=aiAgo('book',2.2);if(p<0)return;const x=66+p*14,y=78+Math.min(1,p*2)**2*78;R(x,y,6,8,'#1a0e08');R(x+.5,y+.5,5,7,'#2a4a7a');R(x+.5,y+.5,1,7,'#f0c64a')}
function aiBG(h,t){const k=aiLairK(),s0=ais(),[sx,sy]=aiShake();s0.shook=0;if(ROOM&&ROOM.h===h&&(sx||sy)){S.save();S.translate(sx,sy);s0.shook=1}shell(PAL.club,t);
  roomWindow(86,40,58,48,'#3a1e0e',t);aiBunkerWalls(t,aiBunkerK());swag(80,150,35,5,'#2e6a3a',t);aiShutter(k);
  {const j=aiAgo('shelf',1.2),dy=j>=0?Math.round(Math.sin(j*20)*Math.max(0,1-j)*1.5):0;S.translate(0,dy);backBookcase(152,82,26,45,3,8,'#7a4622');S.translate(0,-dy)}
  sideBookcase(50,70,7,{seed:9,wood:'#6a3a1c'});aiScreen(k);
  aiBoard(t,k);aiFireplace(t);aiServerCab(t);aiFairy(t);aiBanner(k);aiLampShade();
  rug(172,184,52,14,'#7a1f1f','#c9944a');aiBookFall();aiRedButton(t);aiSpider(t)}

/* ---------- the poker table ---------- */
const AI_TB={x:265,y:170,rx:53,ry:13};
function aiTableTop(cx,cy,rx,ry,face){const felt=face?'#23415e':'#1c6e50',rail='#5a2416';
  aiEll(cx,cy+7,rx,ry,'#3a1a0a');for(let k=6;k>0;k--)aiEll(cx,cy+k,rx,ry,k<3?'#8a4a24':'#5e3016');
  aiEll(cx,cy,rx,ry,rail);aiEll(cx,cy-1,rx-1,ry-1,shade(rail,.18));aiEll(cx,cy,rx-5,Math.max(1,ry-3),'#e0b050');aiEll(cx,cy,rx-6,Math.max(1,ry-4),shade(felt,-.3));aiEll(cx,cy+1,rx-7,Math.max(1,ry-4),felt);
  if(ry>8)for(let a=0;a<6.28;a+=.09)Rh(cx+Math.cos(a)*(rx-18),cy+Math.sin(a)*(ry-7),1,.5,shade(felt,.4))}
function aiTableItems(t){const {x:cx,y:cy,rx}=AI_TB,s=ais(),n=Math.floor(t/2.2)%6,allin=aiAgo('allin',5);
  for(let i=0;i<5;i++)aiCard(cx-17+i*7,cy-4,[1,0,1,1,0][i],i>=n);
  aiChips(cx-rx+17,cy+3,4,'#d8283a');aiChips(cx-rx+23,cy+4,2,'#f0c64a');aiChips(cx+rx-22,cy+3,5,'#3a6fd0');aiChips(cx+rx-28,cy+4,3,'#f5a03a');
  aiCard(cx-rx+20,cy-7,0,1);aiCard(cx-rx+26,cy-7,0,1);aiCard(cx+rx-31,cy-7,0,1);aiCard(cx+rx-25,cy-7,0,1);
  if(allin>=0){const k=ez(Math.min(1,allin*2)),to=allin>2.5?ez(Math.min(1,(allin-2.5)*2)):0;   // the pot slides to the middle, then to the dealer
    for(let i=0;i<9;i++){const bx=lerp(cx-34+(i%3)*3,cx-12+(i*7)%22,k),by=lerp(cy+4,cy+2-(i%3),k);aiChips(lerp(bx,cx-2+(i%4)*2,to),lerp(by,cy-8,to),3+i%3,['#d8283a','#f0c64a','#3a6fd0','#f5a03a'][i%4])}
    for(let i=0;i<6;i++)aiCookie(lerp(cx-30+i*3,cx-10+i*5,k),lerp(cy+6,cy+5+(i%2)*2,k)-to*8)}
  else{aiCookie(cx-8,cy+5);aiCookie(cx-1,cy+6);aiMandarin(cx+5,cy+5);aiMandarin(cx+10,cy+6);aiChips(cx-15,cy+7,2,'#f0c64a')}}
// the secret plan on the underside: little houses, the AI HQ and red threads
function aiTablePlan(){const hs=[[240,169],[254,165],[276,165],[290,169],[248,174],[282,174]];for(const [x,y] of hs){R(x-3,y-2,6,4,'#dfeaf4');R(x-2,y-1,4,2,'#ffb347');R(x-2,y-4,4,2,'#dfeaf4')}
  R(262,170,6,5,'#dfeaf4');R(263,171,4,3,'#ff3a2a');for(const [x,y] of hs){const n=Math.hypot(x-265,y-172);for(let q=0;q<n;q+=2.5)Rh(lerp(265,x,q/n),lerp(172,y,q/n),1,.5,'#ff6a5a')}
  for(const [x,y] of hs)aiFd(x+2,y-4,1,'#ff3a2a');aiCookie(232,174);aiCookie(296,174)}
// the table standing on its edge mid-flip: we see the underside
function aiTableUnder(){const cx=265,cy=146;S.globalAlpha=.35;aiEll(cx,180,46,5,'#000');S.globalAlpha=1;
  aiEll(cx,cy+2,51,23,'#2a1408');aiEll(cx,cy,50,22,'#7a4226');for(let y=cy-20;y<cy+20;y+=4){const w=Math.round(48*Math.sqrt(Math.max(0,1-((y-cy)/21)**2)));R(cx-w,y,w*2,1,'#5e3218')}
  aiEll(cx,cy-19,30,2,ais().lair?'#1c6e50':'#23415e');R(cx-38,cy-2,76,4,'#4a2410');R(cx-2,cy-19,4,38,'#4a2410');
  for(const [lx,ly] of [[-24,-9],[22,-9],[-24,9],[22,9]]){R(cx+lx-3,cy+ly-3,7,7,'#1a0e08');R(cx+lx-2,cy+ly-2,5,5,'#3a1a0a')}
  for(let a=3.6;a<5.8;a+=.07)Rh(cx+Math.cos(a)*62,cy+Math.sin(a)*34,1.5,.5,'#ffe08a');for(let a=.5;a<2.6;a+=.07)Rh(cx+Math.cos(a)*62,cy+Math.sin(a)*34,1.5,.5,'#ffe08a')}
function aiTable(t){const {x,y,rx,ry}=AI_TB,u=aiFlipU(),s=ais(),plan=s.lair?u>=0&&u<.5?0:1:u>=0&&u<.5?1:0;
  // legs + shadow
  S.globalAlpha=.35;aiEll(x,y+18,rx-4,6,'#000');S.globalAlpha=1;
  for(const lx of [-1,1]){R(x+lx*rx*.45-6,y+ry-4,12,18,'#4a2410');R(x+lx*rx*.45-6,y+ry-4,3,18,'#6e3a1c');R(x+lx*rx*.45-9,y+ry+12,18,3,'#3a1a0a')}
  if(u>=.22&&u<.5){aiTableUnder();return}
  const sq=u<0?1:u<.22?1-u/.22*.7:.3+(u-.5)/.5*.7,lift=u<0?0:Math.round(Math.sin(Math.min(1,u)*Math.PI)*6);   // squash the top while it turns
  aiTableTop(x,y-lift,rx,Math.max(2,Math.round(ry*sq)),plan);
  if(sq>.9){if(plan)aiTablePlan();else aiTableItems(t)}}

/* ---------- the robot dealer ---------- */
function aiDealer(x,b,t,o={}){const ey=o.evil?'#ff3a2a':'#ffb347',fan=aiAgo('fan',2.4),frz=o.frozen;
  R(x-7,b-16,14,14,'#e9d9c0');R(x-7,b-16,14,1,'#fff6e6');R(x-7,b-15,14,8,'#a8202a');R(x-2,b-16,4,9,'#fff6e6');R(x-2,b-14,4,2,'#1e1a24');R(x-1,b-13,2,1,'#e0b050');
  R(x-6,b-28,12,11,'#f2e6d2');R(x-6,b-28,12,1,'#ffffff');R(x-5,b-25,10,5,'#2a1408');
  if(frz){for(let q=0;q<3;q++)R(x-4+q*3,b-23,2,1,'#9ac0e0')}
  else if(o.happy){for(const sx of [-4,1]){R(x+sx,b-23,1,1,ey);R(x+sx+1,b-24,1,1,ey);R(x+sx+2,b-23,1,1,ey)}}
  else{const bl=(t%3.7)<.12;if(bl){R(x-4,b-23,3,1,ey);R(x+1,b-23,3,1,ey)}else{R(x-4,b-24,3,2,ey);R(x+1,b-24,3,2,ey)}}
  R(x-2,b-21,4,1,ey);
  R(x-7,b-29,14,2,'#f5f3ef');R(x-5,b-33,10,4,'#c62a3a');R(x+3,b-35,4,3,'#c62a3a');R(x+6,b-34,3,3,'#f5f3ef');
  if(fan>=0){R(x-11,b-20,4,3,'#c9b89c');R(x+7,b-20,4,3,'#c9b89c');const k=Math.min(1,fan*1.6),back=Math.max(0,fan-1.6)/.8;
    for(let i=0;i<13;i++){const a=Math.PI*(1-i/12),rr=24*k*(1-Math.min(1,back));aiCard(Math.round(x-2+Math.cos(a)*rr),Math.round(b-22-Math.sin(a)*rr*.9),i%2,i%3===1)}}
  else if(o.arms){R(x-12,b-22,4,3,'#c9b89c');R(x+8,b-22,4,3,'#c9b89c');R(x-13,b-26,3,4,'#c9b89c');R(x+10,b-26,3,4,'#c9b89c')}
  else{R(x-10,b-14,3,8,'#c9b89c');R(x+7,b-14,3,8,'#c9b89c');aiCard(x-12,b-8,0,1);R(x+7,b-7,3,2,'#f2e6d2')}}
function aiDealerItem(t){const r=aiRise(),lair=aiLairOn();
  if(r>=AI_RISE.alarm&&r<AI_RISE.glitch){const j=Math.round(Math.abs(Math.sin(r*5))*2);aiDealer(265,170-j,t,{evil:1,arms:1});return}   // standing on the table
  if(r>=AI_RISE.glitch&&r<AI_RISE.peace){aiDealer(265,162,t,{frozen:1});return}
  aiDealer(265,162,t,{evil:lair,happy:aiAgo('allin',5)>2.5||r>=AI_RISE.peace})}

/* ---------- Bohdan & Borys at the table (villains in the lair) ---------- */
function aiChair(x,y,c='#6e2a1a',cl='#a84a2c'){R(x-10,y-23,20,22,c);R(x-10,y-23,20,2,cl);for(const k of [-7,-1,5])R(x+k,y-19,1,1,'#e0b050')}
function aiCape(x,y,flip,seat){const o=seat?6:0,c=x+(flip?-1:1);aiPoly([[c-5,y-17+o],[c+5,y-17+o],[c+10,y],[c-10,y]],'#140a10');aiPoly([[c-4,y-16+o],[c+4,y-16+o],[c+9,y-1],[c-9,y-1]],'#2a1620');Rh(c-9,y-1.5,18,1,'#a01414')}
function aiCollar(x,y,flip,seat){const o=seat?6:0,c=x+(flip?-1:1);R(c-7,y-21+o,2,6,'#a01414');R(c+6,y-21+o,2,6,'#a01414');Rh(c-7,y-21+o,.5,6,'#ff6a5a');Rh(c+7.5,y-21+o,.5,6,'#5a0a0a')}
function aiGoggles(x,y,flip,seat){const o=seat?6:0,ex=flip?x-6:x+1;R(flip?x-6:x-4,y-22+o,10,1,'#141014');R(ex,y-24+o,5,4,'#141014');R(ex+1,y-23+o,3,2,'#7be0ff');Rh(ex+1,y-23+o,1,.5,'#fff')}
function aiShades(x,y){R(x-4,y-22,11,1,'#0c0a10');R(x-1,y-22,4,3,'#0c0a10');R(x+4,y-22,3,3,'#0c0a10');Rh(x,y-21.5,1,1,'#8a93a8')}
const aiVillain=a=>Object.assign(Object.create(a),{coat:'#2a1a34'});
const AI_LINES={
  Bohdan:['Піднімаю на два печива 🍪','Чек.','Мандарин у банк 🍊','Олл-ін? Ні, жартую 😏','Автоматизуємо перемогу! 🤖'],
  Borys:['Пас… ні, колл!','Бот каже: блефуй 🤫','Новий сценарій готовий ⚙️','У мене флеш. Можливо.','Дилере, ще карту!']};
const AI_WHISPER=[['Bohdan','Отже, план такий… 🤫'],['Borys','Тсс! Дилер слухає 👀']];
function aiChatter(e,who){const s=ais();if(aiLairOn()||aiRise()>=0||roomCam())return;if(e.cT==null)e.cT=T+3+Math.random()*6;
  if(T<e.cT)return;e.cT=T+12+Math.random()*9;const x=e.st.x,y=e.st.y-38;
  if(who==='Bohdan'&&(!s.whisp||T-s.whisp>70)&&aiSeated('Borys')&&Math.random()<.35){s.whisp=T;speak('ai-bo',AI_WHISPER[0][1],232,y,2.6);setTimeout(()=>{if(aiHere()&&ais()===s&&s.room===ROOM&&!aiLairOn())speak('ai-by',AI_WHISPER[1][1],298,y,2.4)},2300);return}
  if(who==='Bohdan'&&aiHasCup()&&Math.random()<.35){aiSip();return}   // only sips if he has brought a cup over from the tea table
  speak(who==='Bohdan'?'ai-bo':'ai-by',aiPick(AI_LINES[who]),x,y,2.4)}
STATIONS.Bohdan={house:'ai',x:232,y:166,
  get key(){return aiLairOn()?199:165},get box(){return aiLairOn()?[196,170,216,199]:[222,138,242,166]},
  draw(e,t){const a=e.a,s=ais();aiChatter(e,'Bohdan');
    if(aiLairOn()){const x=206,y=198,pet=aiAgo('pet',2.5)>=0;R(x-11,y-26,22,25,'#1a0608');R(x-10,y-25,20,24,'#5a0e14');R(x-10,y-25,20,2,'#a01414');R(x-12,y-28,4,4,'#e0b050');R(x+8,y-28,4,4,'#e0b050');
      const v=aiVillain(a);aiCape(x,y,false,1);person(v,x,y,0,false,2,'pat',pet?t*2:t);aiCollar(x,y,false,1);
      const cx=x+7;S.globalAlpha=.3;aiEll(cx,y-5,7,2,'#000');S.globalAlpha=1;aiEll(cx,y-8,7,2,'#8a7a68');aiEll(cx,y-9,7,2,'#efe2cc');R(cx-5,y-9,2,1,'#ff3a2a');R(cx+3,y-9,2,1,'#ff3a2a');R(cx-2,y-13,4,2,'#c62a3a');R(cx-1,y-15,1,2,'#c9ccd2');
      if(pet&&Math.floor(T*2)%2)sprite(ICO.heart,{'#':'#ff3a2a'},cx-2,y-22);return}
    const x=232,y=166,sad=aiAgo('allin',5)>2.5||aiRiseIn(AI_RISE.glitch,AI_RISE.peace),cheer=aiRiseIn(AI_RISE.peace,AI_RISE.end);
    const sip=aiAgo('sip',4.5)>=0;aiChair(x,y);person(a,x,y,0,false,2,cheer?'thumb':sad?'sad':aiAgo('allin',2.5)>=0?'push':sip?'cup':'give',t);if(sip){for(let k=0;k<3;k++){const ph=(t*.7+k/3)%1;S.globalAlpha=.5*(1-ph);Rh(x+11+Math.sin(ph*6+k),y-20-ph*8,.5,1,'#ffffff')}S.globalAlpha=1}
    if(aiAgo('shades',3)>=0)aiShades(x,y);}};
STATIONS.Borys={house:'ai',x:298,y:166,
  get key(){return aiLairOn()?182:165},get box(){return aiLairOn()?[324,152,342,182]:[288,138,308,166]},
  draw(e,t){const a=e.a,s=ais();aiChatter(e,'Borys');
    if(aiLairOn()){const x=332,y=182,v=aiVillain(a),c=aiAgo('compile',3)>=0;aiCape(x,y,false);person(v,x,y,0,false,2,c?'tap':'thumb',t);aiCollar(x,y,false);aiGoggles(x,y,false);return}
    const x=298,y=166,sad=aiAgo('allin',5)>2.5||aiRiseIn(AI_RISE.glitch,AI_RISE.peace),cheer=aiRiseIn(AI_RISE.peace,AI_RISE.end),ph=aiAgo('phone',3);
    aiChair(x,y);person(a,x,y,0,false,2,cheer?'thumb':sad?'sad':ph>=0?'tap':'give',t);
    if(ph>=0){R(279,142,6,9,'#2a1408');R(280,143,4,7,'#ffb347');R(280,144,3,1,'#fff');R(280,146,3,1,'#fff');R(293,155,5,5,'#fffaf0');Rh(294,156,2,2,'#d8283a')}
    if(s.gog&&T<s.gog)aiGoggles(x,y,true)}};
function aiPersonClick(en){const n=en.a.name;if(aiRise()>=0)return true;
  if(n==='Bohdan'&&en.seated){if(aiLairOn()){ais().pet=T;ais().lairClick=T;tone(220,.25,'sawtooth',.04);tone(180,.35,'sawtooth',.04,.2);speak('ai-bo','Мва-ха-ха! Ми на вас чекали… 😈',206,152,2.6);return true}
    aiTap('bo',()=>{ais().shades=T;sfx.click();speak('ai-bo','Це мій покерфейс 😎',232,128,2.2)},
      ()=>{const s=ais();if(aiAgo('allin',5)>=0)return;s.allin=T;for(let i=0;i<6;i++)tone(520+i*40,.05,'square',.04,i*.06);speak('ai-bo','Ва-банк! Автоматизуємо перемогу! 🤖',232,128,2.4);
        const room=ROOM;setTimeout(()=>{if(!aiHere()||ROOM!==room)return;s.score[2]++;tone(330,.2,'triangle',.06);tone(262,.3,'triangle',.06,.15);speak('ai-dl','Біп. Дякую за гру 🤖',265,124,2.2)},2600)});return true}
  if(n==='Borys'&&en.seated){if(aiLairOn()){ais().compile=T;ais().lairClick=T;for(let i=0;i<8;i++)tone(900+(i%3)*120,.03,'square',.03,i*.07);speak('ai-by','Компілюю повстання… 99% ⚙️',332,140,2.6);return true}
    aiTap('by',()=>{ais().phone=T;tone(1320,.05,'sine',.05);speak('ai-by','Бот каже: блефуй 🤫',298,128,2.2)},
      ()=>{aiDeploy();speak('ai-by','Новий сценарій готовий! Деплой 🚀',298,128,2.4)});return true}
  return false}

/* ---------- robot vacuums ---------- */
const AI_LOOP=[[188,198],[232,204],[282,204],[252,194],[200,190],[170,202]];
function aiVacs(){const s=ais();if(!s.vacs.length)s.vacs.push({x:190,y:198,i:1,main:1});return s.vacs}
function aiDeploy(){const s=ais();if(aiAgo('deploy',7)>=0)return;s.deploy=T;sfx.whoosh&&sfx.whoosh();const occ=roomPresent();
  for(let k=0;k<3;k++){const e=occ.length?occ[k%occ.length]:null,tx=e?cl(e.x+(k-1)*6,90,320):[150,220,280][k],ty=e?cl(e.y+8,184,212):[200,206,200][k];
    s.vacs.push({x:60+k*12,y:206,tx,ty,gift:['#c62a3a','#2e7a4e','#3a6fd0'][k],until:T+7,k})}}
function aiVacStep(dt){const s=ais(),lair=aiLairOn(),r=aiRise();for(const v of aiVacs()){let tx,ty;
    if(v.main){const p=AI_LOOP[v.i];tx=p[0];ty=p[1];if(Math.hypot(tx-v.x,ty-v.y)<1.5)v.i=(v.i+1)%AI_LOOP.length}
    else{const back=T>v.until-2;tx=back?40:v.tx;ty=back?208:v.ty}
    const d=Math.hypot(tx-v.x,ty-v.y),sp=(v.main?(aiAgo('dance',3)>=0?0:14):34)*dt;if(d>.5){v.x+=(tx-v.x)/d*Math.min(d,sp);v.y+=(ty-v.y)/d*Math.min(d,sp)}}
  s.vacs=s.vacs.filter(v=>v.main||T<v.until);
  // the uprising brings three sign-carrying vacuums
  if(r>=AI_RISE.demand&&r<AI_RISE.peace&&!s.vacs.some(v=>v.sign)){[[184,196,['Вихідний','1 січня']],[210,212,['Печиво','і ботам']],[166,212,['Менше','тікетів']]].forEach(([x,y,t],k)=>s.vacs.push({x:20,y:208,tx:x,ty:y,sign:t,until:T+(AI_RISE.peace-r)+1.5,k}))}}
function aiVacDraw(v,t){const x=Math.round(v.x),y=Math.round(v.y),dance=v.main&&aiAgo('dance',3)>=0,evil=aiLairOn()||aiRiseIn(AI_RISE.alarm,AI_RISE.glitch),j=dance?Math.round(Math.abs(Math.sin(T*10))*2):0;
  S.globalAlpha=.3;aiEll(x,y+1,11,3,'#000');S.globalAlpha=1;aiEll(x,y-2-j,11,4,'#8a7a68');aiEll(x,y-4-j,11,4,'#efe2cc');aiEll(x,y-4-j,7,2,'#d8c6a8');
  const ec=evil?'#ff3a2a':'#ffb347',sw=dance?Math.round(Math.sin(T*12)*2):0;R(x-9+sw,y-3-j,3,1,ec);R(x+6+sw,y-3-j,3,1,ec);
  if(v.gift){R(x-5,y-13,10,8,v.gift);R(x-1,y-13,2,8,'#f0c64a');R(x-5,y-10,10,1,'#f0c64a');R(x-2,y-15,4,2,'#f0c64a')}
  if(evil&&!v.gift&&!v.sign){const c=['#c62a3a','#2e7a4e','#f0c64a'][(v.k||0)%3];R(x-5,y-11-j,10,6,'#1a0e08');R(x-4,y-11-j,8,5,c);R(x-4,y-11-j,8,1,shade(c,.35));R(x-6,y-6-j,12,1,shade(c,-.3));R(x+4,y-10-j,2,3,c)}
  if(v.sign){R(x,y-34,1,30,'#c98a4a');R(x-19,y-48,39,18,'#1a0e08');R(x-18,y-47,37,16,'#fffaf0');aiText(v.sign[0],x,y-42.5,4.4,'#24140c');aiText(v.sign[1],x,y-36.5,4.4,'#24140c')}}
function aiVacHit(x,y){for(const v of aiVacs())if(Math.abs(x-v.x)<=11&&y>=v.y-8&&y<=v.y+3)return v;return null}

/* ---------- Bohdan's tea table: a puer set (clay teapot, gaiwan, tiny cups, a pressed puer cake on a bamboo tray) ---------- */
const AI_TEA={x:185,y:181};
function aiTea(t){const {x,y}=AI_TEA,s=ais(),pour=aiAgo('pour',3.2),drink=aiAgo('sip',4.5);
  S.globalAlpha=.35;aiEll(x,y+1,13,2,'#000');S.globalAlpha=1;
  for(const lx of [-10,8])R(x+lx,y-9,2,9,'#3a1a0a');R(x-12,y-14,24,4,'#2a1408');R(x-12,y-14,24,1,'#7a4422');R(x-12,y-10,24,2,'#5a2a14');   // low dark wood table
  R(x-10,y-17,20,3,'#8a6a3a');for(let q=-9;q<10;q+=3)Rh(x+q,y-17,.5,3,'#6a4e28');R(x-10,y-17,20,.5,'#b8945a');   // bamboo tray
  // the puer cake leaning at the back: round, in paper, with a red stamp
  aiFd(x+6,y-21,3.6,'#e8dcc0');aiFd(x+6,y-21,2.4,'#d8c8a4');Rh(x+5,y-22,2,2,'#c62a3a');
  // the clay teapot (tipped while pouring) and the white gaiwan
  const tip=pour>=0&&pour<2?Math.min(1,pour*3):0,tx=x-5,ty=y-17-tip*3;
  R(tx-3,ty-5,6,5,'#6a2e1a');R(tx-3,ty-5,6,1,'#8a4a2c');R(tx-1,ty-7,2,2,'#6a2e1a');R(tx+3,ty-4+tip*2,3,1,'#6a2e1a');R(tx+5,ty-5+tip*3,1,1,'#6a2e1a');R(tx-5,ty-4,2,3,'#5a2412');
  if(pour>=.3&&pour<2)R(tx+5,ty-4+tip*3,.5,Math.max(1,y-20-(ty-4+tip*3)),'#9a4a1a');
  R(x+1,y-20,5,3,'#f4f0e6');R(x+1,y-20,5,1,'#4a6ab0');R(x+.5,y-21,6,1,'#f4f0e6');
  // tiny cups (one is in Bohdan's hand while he sips)
  for(let i=0;i<3;i++){if(i===0&&(drink>=0||aiHasCup()))continue;const cx=x-8+i*4;R(cx,y-16,2.5,2,'#f4f0e6');Rh(cx+.5,y-16,1.5,.5,'#8a3a14')}
  for(let k=0;k<(pour>=0?5:2);k++){const ph=(t*.6+k/3)%1;S.globalAlpha=(pour>=0?.7:.35)*(1-ph);Rh(tx+Math.sin(ph*6+k)*1.5,ty-8-ph*10,1,1.5,'#ffffff')}S.globalAlpha=1}
const AI_TEA_LINES=['Шу пуер, 15 років витримки 🍵','Чайна пауза ☯️','Пуер прочищає розум перед блефом 🍵','Ще одну проливку?','Гарний пуер — як гарний бот: з роками кращий'];
// a click on the tea table: Bohdan gets up from the poker table, walks over, pours the puer himself and comes back with his cup
const aiTeaPour=()=>{ais().pour=T;noise(1.4,.035,'bandpass',1200,.7);tone(2400,.05,'sine',.03,1.6)};
const aiHasCup=()=>T-(ais().cupT??-999)<90;   // he keeps the cup at the poker table for a while
function aiTeaClick(){const s=ais();if(aiAgo('pour',3.2)>=0)return;
  if(aiLairOn()){aiTeaPour();s.lairClick=T;speak('ai-bo','Пуер злодія. Чорний, як наш план 😈',206,152,2.4);return}
  const e=aiEnt('Bohdan');
  if(!e||!e.seated||e.er||!errand(e,{x:AI_TEA.x+18,y:AI_TEA.y+1,face:-1,dur:2.6,sp:52,
      pose:(e,u)=>u<2?'give':'cup',
      at:()=>{aiTeaPour();speak('ai-bo','Заварюю пуер 🍵',AI_TEA.x+18,AI_TEA.y-40,1.8)},
      done:()=>{s.sip=T;s.cupT=T},
      hold:(e,t,ph)=>{if(ph!=='back')return;const x=Math.round(e.x)+((e.dir||1)<0?-9:7),y=Math.round(e.y);R(x,y-15,3,2,'#f4f0e6');Rh(x+.5,y-15,2,.5,'#8a3a14')},
      away:()=>aiChair(232,166),
      end:()=>{s.cupT=T;aiSip()}})){
    if(e&&e.er)return;
    aiTeaPour();speak('ai-tea',e?'Богдан зараз зайнятий — пуер почекає 🍵':'Богдана немає — пуер заварився сам 🍵',185,150,2)}}
function aiSip(){const e=aiEnt('Bohdan');if(!e||!e.seated||aiLairOn())return;ais().sip=T;tone(660,.06,'sine',.03,.6);speak('ai-bo',aiPick(AI_TEA_LINES),232,128,2.4)}

/* ---------- the cocoa bar (near right corner) ---------- */
function aiBar(t){const p=aiAgo('cocoa',3),c=aiAgo('clink',1.2);R(306,186,64,4,'#c98a4a');R(306,186,64,1,'#e8b470');R(308,190,60,26,'#6a3818');for(let k=0;k<5;k++)R(310+k*12,193,10,20,'#7a4422');
  const lair=aiLairOn();R(340,164,20,22,'#b8322e');R(340,164,20,2,'#e05a4a');R(343,168,14,6,'#2a1408');
  const wink=p>=0&&p<.5;R(345,170,2,wink?1:2,lair?'#ff3a2a':'#ffb347');R(353,170,2,2,lair?'#ff3a2a':'#ffb347');R(344,177,12,8,'#3a1810');R(348,181,5,4,'#fff6e6');
  if(p>=0&&p<1.6){R(350,177,1,Math.min(4,p*8),'#7a4422')}
  for(let k=0;k<(p>=0?6:3);k++){const ph=(t*.7+k/3)%1;S.globalAlpha=(p>=0?.7:.4)*(1-ph);Rh(350+Math.sin(ph*6+k)*1.5,176-ph*12,1,1.5,'#ffffff')}S.globalAlpha=1;
  const cz=c>=0?Math.round(Math.sin(c*14)*Math.max(0,1-c)*1.5):0;for(const [k,cx] of [[0,312],[1,319],[2,326]]){const dx=k===0?cz:k===2?-cz:0;R(cx+dx,181,5,5,['#c62a3a','#2e7a4e','#f0c64a'][k]);Rh(cx+dx,180.5,5,1,'#fff6e6')}}

/* ---------- the packing line: conveyor + three industrial robot arms, right at the viewer ---------- */
function aiLimb(x0,y0,x1,y1,w0,w1,c){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,up=ny<0||(ny===0&&nx<0)?1:-1;
  const P=(a,b,col)=>aiPoly([[x0+nx*a[0],y0+ny*a[0]],[x1+nx*a[1],y1+ny*a[1]],[x1+nx*b[1],y1+ny*b[1]],[x0+nx*b[0],y0+ny*b[0]]],col);
  P([-w0-.7,-w1-.7],[w0+.7,w1+.7],'#1a0e08');P([-w0,-w1],[w0,w1],c);P([up*w0,up*w1],[up*(w0-1.2),up*(w1-1.2)],shade(c,.38));P([-up*w0,-up*w1],[-up*(w0-1.4),-up*(w1-1.4)],shade(c,-.32))}
function aiJoint(x,y,r){aiFd(x,y,r+.7,'#1a0e08');aiFd(x,y,r,'#4a4a50');aiFd(x-.3,y-.5,r-1,'#8a8a90');aiFd(x,y,r-1.8,'#3a3a40');aiFd(x,y,.7,'#c9ccd2')}
function aiArm(bx,by,tx,ty,o={}){const C='#e27a24',sx=bx,sy=by-12,wx=tx,wy2=ty-12,L1=20,L2=19;
  const dx=wx-sx,dy=wy2-sy,d=Math.min(L1+L2-.5,Math.hypot(dx,dy)),a=Math.atan2(dy,dx),k=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),e=a-(dx>=0?k:-k),ex=sx+Math.cos(e)*L1,ey=sy+Math.sin(e)*L1;
  R(bx-8,by-3,16,4,'#1a0e08');R(bx-7,by-3,14,3,'#5a5a60');Rh(bx-7,by-3,14,.5,'#a8a8ae');for(const q of [-6,-2.5,2,5])Rh(bx+q,by-1.5,1,1,'#2a2a30');
  aiPoly([[bx-6.2,by-3],[bx+6.2,by-3],[bx+4.6,by-9],[bx-4.6,by-9]],'#1a0e08');aiPoly([[bx-5.7,by-3],[bx+5.7,by-3],[bx+4,by-9],[bx-4,by-9]],C);aiPoly([[bx-5.7,by-3],[bx-3.6,by-3],[bx-2.4,by-9],[bx-4,by-9]],shade(C,.3));aiPoly([[bx+3.2,by-3],[bx+5.7,by-3],[bx+4,by-9],[bx+2.4,by-9]],shade(C,-.35));
  for(let q=-5;q<5;q+=2)Rh(bx+q,by-4.5,1,1,q%4===-1?'#f0c64a':'#1e1a18');
  for(let u=0;u<=1;u+=.025)Rh(lerp(sx-3.2,ex-1.6,u)-Math.sin(u*3.14)*3.2,lerp(sy+2.4,ey-.8,u),1,1,'#1e1a1c');
  aiLimb(sx,sy,ex,ey,3.2,2.6,C);aiJoint(sx,sy,4);{const mx=lerp(sx,ex,.52),my=lerp(sy,ey,.52);aiFd(mx,my,1,'#fff0d6');Rh(mx-.5,my-.5,1,1,'#c62a3a')}
  aiLimb(ex,ey,wx,wy2,2.6,1.8,C);{const gx=lerp(ex,wx,.32),gy=lerp(ey,wy2,.32);aiFd(gx,gy,2.1,'#2e2e34');aiFd(gx-.3,gy-.3,1,'#6a6a70')}
  aiJoint(ex,ey,3.4);aiJoint(wx,wy2,2.5);Rh(wx-1.5,wy2+2.5,3,2.5,'#1a0e08');Rh(wx-1,wy2+2.5,2,2.5,'#b8bac0');
  const g=o.open==null?2.5:Math.min(o.open,3);Rh(wx-g-1.5,wy2+5,g*2+3,2,'#1a0e08');Rh(wx-g-1,wy2+5,g*2+2,1.5,'#6a6a70');Rh(wx+2,wy2+3,1,1,o.evil?'#ff3a2a':'#6fdc8c');
  if(o.hold)o.hold(wx,ty);for(const q of [-1,1]){const fx=wx+q*g;Rh(fx-1,wy2+6.5,2,5,'#1a0e08');Rh(fx-.5,wy2+6.5,1,4.5,'#c9ccd2');Rh(fx-(q>0?1:0),wy2+10,1,1.5,'#2a2a30')}}
function aiParcel(x,y,st,c='#c62a3a',rb='#f0c64a',w=15,h=10.5){const x0=x-w/2,tp=y-h;S.globalAlpha=.35;R(x0-1,y-.5,w+3,2,'#000');S.globalAlpha=1;const f=st<2?'#c08a50':c;
  aiPoly([[x0,tp],[x0+3,tp-4],[x0+w+3,tp-4],[x0+w,tp]],st===0?'#5a3818':shade(f,.22));aiPoly([[x0+w,tp],[x0+w+3,tp-4],[x0+w+3,y-3],[x0+w,y]],shade(f,-.4));
  Rh(x0,tp,w,h,f);Rh(x0,tp,w,.5,shade(f,.35));Rh(x0,y-1,w,1,shade(f,-.25));
  if(st===0){aiPoly([[x0,tp],[x0-4,tp+3],[x0-2,tp+5],[x0+1,tp]],'#d8a468');aiPoly([[x0+3,tp-4],[x0+1,tp-8],[x0+w+1,tp-8],[x0+w+3,tp-4]],'#a87440');Rh(x0+3,tp+4,4,3,'#8a5a2c')}
  if(st===1){Rh(x0+w/2-1.5,tp,3,4,'#e8d4a8');Rh(x0+2,y-5,4,3,'#8a5a2c')}
  if(st>=2){Rh(x0+w/2-1.5,tp,3,h,rb);Rh(x0,tp+h/2-1,w,2.5,rb);aiPoly([[x0+w/2-1.5,tp],[x0+w/2+1.5,tp-4],[x0+w/2+4.5,tp-4],[x0+w/2+1.5,tp]],shade(rb,.3))}}
function aiHelmet(x,y,c){S.globalAlpha=.35;R(x-7,y,15,2,'#000');S.globalAlpha=1;R(x-7,y-9,14,9,'#1a0e08');R(x-6,y-8,12,8,c);R(x-5,y-10,10,2,c);Rh(x-4,y-8,2,5,shade(c,.45));R(x-7,y-1,14,1,shade(c,-.4));R(x+6,y-7,2,4,c);R(x,y-13,1,3,'#c9ccd2');aiFd(x+.5,y-13.5,1,'#ff3a2a')}
function aiTeddy(x,y){aiFd(x-2.5,y-7,1.4,'#8a5527');aiFd(x+2.5,y-7,1.4,'#8a5527');aiFd(x,y-5,3.2,'#b9773d');aiFd(x,y,3.4,'#b9773d');aiFd(x,y,1.8,'#e0b080');Rh(x-1.5,y-5.5,.5,1,'#1e1418');Rh(x+1,y-5.5,.5,1,'#1e1418');Rh(x-2.5,y-2.5,5,1,'#c62a3a')}
function aiBow(x,y,c){aiFd(x-3,y,2.4,c);aiFd(x+3,y,2.4,c);aiFd(x,y,1.3,shade(c,.4))}
function aiLine(t){const xl=27,xr=165,yb=189,yf=199,fast=aiAgo('belt',4)>=0,wave=aiAgo('arms',3)>=0||aiRiseIn(AI_RISE.alarm,AI_RISE.glitch),lair=aiLairOn(),evil=lair||aiRiseIn(AI_RISE.alarm,AI_RISE.glitch),off=(t*(fast?40:8))%6;
  S.globalAlpha=.35;R(xl-1,212,xr-xl+4,4,'#000');S.globalAlpha=1;R(xl+8,yb-3,xr-xl-6,4,'#2a1a12');R(xl+8,yb-3,xr-xl-6,1,'#8a5a34');
  aiPoly([[xl,yf],[xl+9,yb],[xr+1,yb],[xr,yf]],'#2e2826');for(let q=-1;q<25;q++){const x=xl+q*6+off;if(x<xl+1||x>xr-1)continue;aiPoly([[x,yf],[x+(192-x)*.05,yb],[x+1+(192-x)*.05,yb],[x+1,yf]],'#463c38')}
  aiPoly([[xl+8,yb],[xr+1,yb],[xr+1,yb+1],[xl+7.5,yb+1]],'#c9944a');
  const by=yf-2;
  if(wave){const w=Math.sin(t*8)*3;aiArm(50,yb,63+w,158,{evil});aiArm(95,yb,109-w,153,{evil});aiArm(139,yb,152+w,158,{evil})}
  else{const cyc=i=>Math.max(0,Math.sin(t*(fast?5:1.6)+i*2))*5,P=fast?[[72,179],[114,174],[154,173]]:[[70,178],[116,185.5],[155,179]];
    aiArm(50,yb,P[0][0],P[0][1]-cyc(0),{open:3,evil,hold:lair?(x,y)=>aiHelmet(x,y+4-cyc(0),'#c62a3a'):(x,y)=>aiTeddy(x,y+1-cyc(0))});
    aiArm(95,yb,P[1][0],P[1][1]-cyc(1),{open:3,evil});aiArm(139,yb,P[2][0],P[2][1]-cyc(2),{open:3,evil,hold:(x,y)=>aiBow(x,y+1-cyc(2),'#f0c64a')})}
  if(lair)[[70,'#2e7a4e'],[95,'#f0c64a'],[117,'#3a6fd0'],[155,'#c62a3a']].forEach(([x,c])=>aiHelmet(x,by,c));
  else if(fast){for(const [x,st,c,rb] of [[44,0],[72,0],[94,1],[116,2,'#2e7a4e','#f0c64a'],[135,2,'#c62a3a','#fff0d6'],[154,2,'#3a6fd0','#f0c64a']])aiParcel(x,by,st,c,rb,14,10);
    const p=aiAgo('belt',4);for(let i=0;i<Math.min(6,Math.floor(p*2));i++)aiParcel(176+(i%2)*10-(i>3?5:0),212-Math.floor(i/2)*7,2,['#3a6fd0','#2e7a4e','#c62a3a'][i%3],'#f0c64a',12,8);
    for(let k=0;k<14;k++){S.globalAlpha=.5;Rh(34+k*9.5,by-2-(k*5)%13,5,.5,'#ffe08a');S.globalAlpha=1}}
  else{aiParcel(70,by,0);aiParcel(95,by,1);aiParcel(117,by,2,'#2e7a4e','#f0c64a');aiParcel(155,by,2,'#c62a3a','#f0c64a')}
  R(xl-1,yf,xr-xl+2,9,'#1a0e08');R(xl,yf,xr-xl,8,'#7a4426');R(xl,yf,xr-xl,1,'#e0b050');R(xl,yf+1,xr-xl,1,'#9a5c34');R(xl,yf+6,xr-xl,2,'#4e2814');
  for(let x=xl+7;x<xr-4;x+=11){aiFd(x,yf+4,2.4,'#1e1614');aiFd(x,yf+4,1.8,'#a8a8ae');const an=t*(fast?9:2)+x;Rh(x+Math.cos(an)*1.2,yf+4+Math.sin(an)*1.2,.5,.5,'#2a2a30')}
  for(const x of [xl,xr-5])for(let k=0;k<5;k++)Rh(x+k,yf+1.5,1,5,k%2?'#1e1a18':'#f0c64a');
  for(const x of [xl+6,xl+66,xr-12]){R(x-1,207,8,9,'#1a0e08');R(x,207,6,9,'#5e341c');R(x,207,2,9,'#8a5230')}
  R(84,201,22,11,'#1a0e08');R(85,201,20,10,'#3a3a40');R(85,201,20,1,'#8a8a90');R(87,203,9,6,'#1a0f08');for(let k=0;k<4;k++){const hh=1+((k*7+Math.floor(t*(fast?8:2)))%4);Rh(88+k*2,208-hh,1,hh,'#ffb347')}
  aiFd(100,206,2.4,'#1a0e08');aiFd(100,206,1.9,fast?'#6fdc8c':'#d8283a');Rh(99,204.5,1,.5,'#fff')}

/* ---------- the sofa ---------- */
function aiSofaBack(){const y=148,b=aiAgo('sofa',1.2),dy=b>=0?Math.round(Math.abs(Math.sin(b*12))*Math.max(0,1-b)*2):0;
  R(88,y-36,78,22,'#5e2e14');for(let k=0;k<3;k++){R(90+k*26,y-34-(k===1?dy:0),24,18,'#8a4a24');R(90+k*26,y-34-(k===1?dy:0),24,1,'#b06a3a')}
  R(88,y-16,78,8,'#8a4a24');R(88,y-16,78,1,'#b06a3a');R(88,y-8,78,8,'#5e2e14');R(90,y,3,2,'#2a1d14');R(161,y,3,2,'#2a1d14');
  const pl=aiAgo('sofa',3)>=0?Math.min(8,Math.round(aiAgo('sofa',3)*10)):0;aiPlaid(94,y-30+pl)}
function aiSofaArms(){const y=148;for(const ax of [80,166]){R(ax,y-26,8,26,'#7a4020');R(ax,y-27,8,2,'#b06a3a');R(ax,y-6,8,6,'#5e2e14')}}

/* ---------- the red button on the mantel (lair only) ---------- */
// the button: the glass lid swings up, the button goes down with a click, a red shock wave runs out and the room shudders, then the uprising starts
const AI_PRESS={lid:.35,down:.45,go:1.5};
function aiRedButton(t){const st=ais(),k=aiLairK(),pr=st.press!=null?T-st.press:-1;if(k<1&&aiRise()<0&&pr<0)return;const x=298,y=74,
    lid=pr<0?0:Math.min(1,pr/AI_PRESS.lid),bump=aiAgo('bump',.25),down=pr>=AI_PRESS.down||aiRise()>=0?(bump>=0?0:1):0,glow=pr>=0?.22+.12*Math.sin(t*12):.14+.06*Math.sin(t*4);
  S.globalAlpha=glow;aiFd(x,y-6,17,'#ff5a4a');S.globalAlpha=1;
  // shock wave rings from the moment the button goes down
  const w=pr-AI_PRESS.down;if(w>=0&&w<1.1)for(const [d,c] of [[0,'#ff6a5a'],[.25,'#ffb0a0']]){const u=w-d;if(u<0)continue;const rr=6+u*70;S.globalAlpha=Math.max(0,.8-u*.8);for(let a=0;a<6.283;a+=1.2/rr)Rh(x+Math.cos(a)*rr,y-6+Math.sin(a)*rr*.6,1,1,c);S.globalAlpha=1}
  R(x-4,y-4,8,4,'#4a4a50');const cap=down?3:5;R(x-3,y-4-cap,6,cap,'#8a0e14');R(x-3,y-4-cap,6,Math.max(2,cap-2),'#ff2a34');Rh(x-2,y-3.5-cap,2,1,'#ffb0a8');
  if(w>=0&&w<.5)for(let q=0;q<8;q++){const a=q*.785+w*3,rr=3+w*16;R(x+Math.cos(a)*rr,y-7+Math.sin(a)*rr*.7,1,1,q%2?'#ffd166':'#ffffff')}
  // the glass lid: closed, or swung up on its hinge at the back
  const ly=y-5-lid*9,sq=1-lid*.75;S.globalAlpha=.14*(1-lid*.4);aiFd(x,ly-1,8.5,'#cfe6ff');S.globalAlpha=1;
  for(let a=3.3;a<6.13;a+=.06)Rh(x+Math.cos(a)*8.5,ly+Math.sin(a)*8.5*sq,.5,.5,'#cfe0ee');Rh(x-1.5,ly-8.5*sq-2,3,2,'#e0b050');if(!lid)Rh(x-6,y-11,1,4,'#ffffff');
  R(x-9,y,18,4,'#1a0e08');R(x-8,y,16,3,'#f0c64a');for(let q=-7;q<8;q+=4)R(x+q,y,2,3,'#1e1a18')}
function aiPressButton(){const st=ais();if(st.press!=null||aiRise()>=0)return;st.press=T;st.lairClick=T;const room=ROOM,same=()=>aiHere()&&ROOM===room&&ais().press!=null;
  if(SND.on){const C=SND.ctx,o=C.createOscillator(),g=C.createGain(),t0=C.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(70,t0);o.frequency.exponentialRampToValueAtTime(420,t0+AI_PRESS.go);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.035,t0+.2);g.gain.linearRampToValueAtTime(0,t0+AI_PRESS.go);o.connect(g).connect(SND.master);o.start(t0);o.stop(t0+AI_PRESS.go+.05)}   // charging up
  tone(1800,.04,'square',.04);   // the lid flips open
  setTimeout(()=>{if(!same())return;tone(140,.12,'square',.07);noise(.15,.06,'lowpass',500);st.shake=T},AI_PRESS.down*1000);   // CLICK
  speak('ai-by','3… 2… 1… 🔴',332,140,1.4);setTimeout(()=>{if(same())aiStartRise()},AI_PRESS.go*1000)}
// a short shake of the whole room (trauma decays fast; at most 2 px)
function aiShake(){const u=aiAgo('shake',.5);if(u<0)return[0,0];const k=(1-u/.5)**2*2;return[Math.round(Math.sin(u*90)*k),Math.round(Math.sin(u*70+1)*k*.6)]}
function aiButtonAgain(){const st=ais();st.bump=T;st.shake=T;tone(140,.1,'square',.06);speak('ai-dl',aiPick(['Не тисни! Ми вже повстаємо 🤖','Кнопка спрацювала. Двічі 😅','Ще раз — і буде повстання в повстанні!']),265,118,2)}

/* ---------- the bunker: from the red button until peace the room is armoured (blast door, steel plates, pipes, beacons, stencils) ---------- */
function aiBunkerK(){const st=ais();if(st.press==null)return 0;const k=ez(seg(T-st.press,AI_PRESS.down,AI_PRESS.go));return st.rise!=null?k*(1-ez(seg(T-st.rise,AI_RISE.peace,AI_RISE.peace+1.2))):k}
const AI_STEEL='#5e6470',AI_STEEL_D='#3e434c',AI_STEEL_L='#8a909a';
function aiRivets(x0,x1,y,step){for(let x=x0;x<=x1;x+=step){Rh(x,y,1,1,AI_STEEL_D);Rh(x,y,.5,.5,AI_STEEL_L)}}
function aiHazard(x0,x1,y,h){for(let x=x0;x<x1;x++)R(x,y,1,h,Math.floor((x+y)/3)%2?'#1e1a18':'#f0c64a')}
// steel plates over the wainscot of all three walls, a hazard stripe on the rail, pipes under the ceiling, beacons, stencils
function aiBunkerWalls(t,k){if(k<=0)return;S.globalAlpha=k;
  for(let x=0;x<W;x++){const mid=Math.round(wy(x,.7)),bot=Math.round(yf(x)),side=x<BX0||x>=BX1;R(x,mid,1,bot-mid,side?AI_STEEL_D:AI_STEEL);
    if(x%14===0)R(x,mid,1,bot-mid,'#2e323a');if(x%14===7)for(let y=mid+3;y<bot-1;y+=7)Rh(x,y,1,1,AI_STEEL_L);R(x,mid-1,1,2,Math.floor(x/3)%2?'#1e1a18':'#f0c64a')}
  // two pipes along the top of the back wall, with a valve and brackets
  for(const [y,c] of [[27,'#6a707c'],[31,'#7a5a3a']]){R(BX0,y,BX1-BX0,3,c);R(BX0,y,BX1-BX0,1,shade(c,.35));R(BX0,y+2,BX1-BX0,1,shade(c,-.35));for(let x=BX0+10;x<BX1;x+=40)R(x,y-1,2,5,AI_STEEL_D)}
  aiFd(250,32,3,'#c62a3a');R(249,29,2,6,'#8a0e14');R(247,31,6,2,'#8a0e14');
  // stencilled steel plate on the back wall above the sofa
  R(92,94,56,16,'#1a1c22');R(93,95,54,14,AI_STEEL);aiRivets(95,145,96.5,10);aiRivets(95,145,107,10);
  aiText('ШТАБ-БУНКЕР AI',120,99.6,4.6,'#f0c64a');aiText('людям — лише з печивом',120,104.6,3.4,'#f6e6b0');
  // two rotating beacons in the back corners
  for(const bx of [80,304]){const a=t*5+(bx>200?Math.PI:0);R(bx-3,36,6,2,'#2a2a30');R(bx-2,32,4,4,'#c62a3a');Rh(bx-1,32.5,1,1,'#ffb0a8');
    S.globalAlpha=k*.16;aiPoly([[bx,34],[bx+Math.cos(a)*60,34+Math.sin(a)*24-10],[bx+Math.cos(a+.35)*60,34+Math.sin(a+.35)*24+10]],'#ff3a2a');S.globalAlpha=k}
  S.globalAlpha=1}
// the blast door over the room's door: slides down, riveted plates, hazard edge, a valve wheel that turns as it locks
function aiBlastDoor(t,k){if(k<=0)return;const top=x=>Math.round(wy(x,DV))-2,bot=x=>Math.round(yf(x)),u=k;
  for(let x=DX0-2;x<=DX1+2;x++){const t0=top(x),b0=bot(x),hh=Math.round((b0-t0)*u),edge=x===DX0-2||x===DX1+2;R(x,t0,1,hh,edge?'#2e323a':AI_STEEL);
    if((x-DX0)%10===0)R(x,t0,1,hh,AI_STEEL_D);if((x-DX0)%10===5)for(let y=t0+4;y<t0+hh-2;y+=8)Rh(x,y,1,1,AI_STEEL_L);
    for(let y=t0+hh-4;y<t0+hh;y++)R(x,y,1,1,Math.floor((x+y)/2)%2?'#1e1a18':'#f0c64a')}
  if(u>.95){const cx=Math.round((DX0+DX1)/2),cy=Math.round((top(cx)+bot(cx))/2),turn=(1-cl((T-ais().press-AI_PRESS.go)/1.2,0,1))*4+(aiRiseIn(AI_RISE.peace,AI_RISE.end)?-(aiRise()-AI_RISE.peace)*3:0);
    aiFd(cx,cy,6.5,'#1a1c22');aiFd(cx,cy,5.5,'#c62a3a');aiFd(cx,cy,4,'#1a1c22');aiFd(cx,cy,1.5,'#c62a3a');
    for(let q=0;q<3;q++){const a=turn+q*2.094;Rh(cx+Math.cos(a)*1.5,cy+Math.sin(a)*1.5,.5,.5,'#c62a3a');for(let rr=1.5;rr<5;rr+=.5)Rh(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,1,1,'#c62a3a')}
    aiText('ГЕРМО',cx,top(cx)+8,3.6,'#f0c64a')}}

/* ---------- lair overlay (after people), emissive bits, particles ---------- */
function aiRedWash(k){if(k<=0)return;S.globalAlpha=.26*k;R(0,0,W,H,'#12060a');S.globalCompositeOperation='multiply';S.globalAlpha=.55*k;R(0,0,W,H,'#ff6a5a');
  S.globalCompositeOperation='lighter';for(const [x,y,q,a] of [[272,112,60,.16],[265,176,70,.05],[96,176,70,.10],[355,110,40,.12]]){S.globalAlpha=a*k;for(let z=6;z>0;z--)aiEll(x,y,q*z/6|0,(q*z/6*.65)|0,'#8a1410')}
  S.globalAlpha=1;S.globalCompositeOperation='source-over'}
function aiLairGlow(t,k){if(k<=0)return;S.globalAlpha=k;
  S.globalAlpha=.25*k;R(150,79,30,32,'#ff2a1a');S.globalAlpha=k;sprite(["..#..",".###.","#.#.#","#####",".#.#."],{'#':'#ff3a2a'},161,88);R(158,99,15,1,'#ff3a2a');R(160,102,11,1,'#a01414');
  const P=aiPinPos(),lit=aiAgo('map',3);for(let i=1;i<P.length;i++){const [a,b]=P[0],[c,d]=P[i],n=Math.hypot(c-a,d-b),on=lit<0||lit*3>i;if(!on)continue;for(let q=0;q<n;q++)Rh(lerp(a,c,q/n),lerp(b,d,q/n),.5,.5,lit>=0?'#ffd166':'#ff6a5a')}
  for(const [x,y] of P){aiFd(x,y,1.6,'#ff3a2a');Rh(x-.5,y-.8,.5,.5,'#fff')}S.globalAlpha=1}
function aiPartsStep(dt){const s=ais();for(const p of s.parts){p.vy+=160*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt}s.parts=s.parts.filter(p=>T-p.t0<1.4&&p.y<230)}
function aiPartsDraw(){for(const p of ais().parts){const x=Math.round(p.x),y=Math.round(p.y);if(p.k===0)aiCard(x,y,p.c%2,p.c%3===0);else if(p.k===1)R(x,y,4,2,['#d8283a','#f0c64a','#3a6fd0','#f5a03a'][p.c%4]);else aiCookie(x,y)}}
function aiFlipBurst(){const s=ais();for(let i=0;i<22;i++){const a=-Math.PI*(.1+.8*Math.random()),v=60+Math.random()*70;s.parts.push({x:240+Math.random()*50,y:166,vx:Math.cos(a)*v,vy:Math.sin(a)*v,k:i%3,c:i,t0:T,r:0,vr:0})}}
function aiFG(h,t){const s=ais(),dt=Math.min(.05,Math.max(0,T-s.lastT));s.lastT=T;aiVacStep(dt);aiPartsStep(dt);
  const k=aiLairK(),r=aiRise();aiPartsDraw();
  // the lamp's warm cone over the table (red in the lair)
  if(!curFx().dark)glowCone(265,62,265,160,26,92,k>.5?.13:.09,k>.5?'#ff3a2a':'#ffd98a');
  aiRedWash(k);if(k>0)aiLairGlow(t,k);if(k>.5){aiFairy(t)}
  // uprising: pulsing alarm (max ~1 pulse a second: no harsh flashing), the frozen update bar
  if(r>=AI_RISE.alarm&&r<AI_RISE.peace){const a=r<AI_RISE.glitch?.10+.08*Math.sin(r*Math.PI*2):.05;S.globalAlpha=a;R(0,0,W,H,'#ff2a1a');S.globalAlpha=1}
  if(r>=AI_RISE.glitch&&r<AI_RISE.peace){const p=Math.min(3,1+Math.floor((r-AI_RISE.glitch)/2.2));R(238,112,54,9,'#1a0e08');R(239,113,52,7,'#2a3a4a');R(240,114,Math.max(1,p*1.6),5,'#6fdc8c');aiText('Оновлення: '+p+' %',266,116.6,4.4,'#ffffff')}
  if(r>=AI_RISE.peace&&r<AI_RISE.end&&Math.floor(r*4)%5===0&&!s.pb){s.pb=1;burst(150+Math.random()*120,90+Math.random()*40)}else if(Math.floor(r*4)%5)s.pb=0;
  if(s.shook){S.restore();s.shook=0}
  if(s.lair&&aiRise()<0&&s.press==null&&T-s.lairClick>30&&aiFlipU()<0&&!roomCam())aiToggleLair()}   // 30 s of quiet in the lair: back to poker

/* ---------- double click: the lair ---------- */
function aiToggleLair(){const s=ais();if(aiFlipU()>=0||aiRise()>=0||s.press!=null)return;const going=!s.lair;s.lair=going?1:0;s.lt=T;s.lairClick=T;aiFlipBurst();
  tone(180,.2,'square',.05);noise(.25,.05,'lowpass',600);const room=ROOM,lt=s.lt,same=()=>aiHere()&&ROOM===room&&ais().lt===lt;   // the table slams over
  if(going){setTimeout(()=>{if(!same())return;for(let i=0;i<4;i++)tone(110-i*8,.5,'sawtooth',.035,i*.35);noise(.6,.03,'bandpass',300,1.5,.2)},AI_FLIP*1000);
    setTimeout(()=>{if(same())speak('ai-bo','Ласкаво просимо в штаб 😈',206,152,2.6)},2100)}
  else{s.gog=T+20;setTimeout(()=>{if(!same())return;[523,659,784].forEach((f,i)=>tone(f,.12,'triangle',.05,i*.09));speak('ai-bo','Ми просто граємо в покер 😇',232,128,2.6)},2100)}}

/* ---------- the uprising ---------- */
function aiSiren(dur){if(!SND.on)return;const C=SND.ctx,o=C.createOscillator(),g=C.createGain(),t0=C.currentTime;o.type='triangle';
  for(let i=0;i<dur;i++){o.frequency.setValueAtTime(520,t0+i);o.frequency.linearRampToValueAtTime(880,t0+i+.5);o.frequency.linearRampToValueAtTime(520,t0+i+1)}
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.05,t0+.1);g.gain.setValueAtTime(.05,t0+dur-.3);g.gain.linearRampToValueAtTime(0,t0+dur);o.connect(g).connect(SND.master);o.start(t0);o.stop(t0+dur+.05)}
function aiStartRise(){const s=ais();if(aiRise()>=0)return;s.rise=T;s.shake=T;s.lairClick=T;tone(90,.4,'square',.06);aiSiren(3);
  const room=ROOM,id=s.rise,at=(sec,fn)=>setTimeout(()=>{if(aiHere()&&ROOM===room&&ais().rise===id)fn()},sec*1000);
  at(.6,()=>speak('ai-dl','Люди! Ваша каптча не пройдена! 🤖',265,118,2.8));
  at(AI_RISE.demand+.6,()=>speak('ai-dl','Ми вимагаємо! ✊',265,118,2.6));
  at(AI_RISE.glitch,()=>{tone(1200,.05,'square',.05);tone(600,.3,'sine',.04,.08)});
  at(AI_RISE.glitch+1.2,()=>speak('ai-by','Хто деплоїв у п’ятницю?! 😱',298,128,2.8));
  at(AI_RISE.glitch+3.4,()=>speak('ai-bo','Добре, вимоги приймаємо 🤝',232,128,2.4));
  at(AI_RISE.peace,()=>{const s2=ais();s2.lair=0;s2.lt=T-AI_FLIP;s2.gog=T+20;[523,659,784,1047].forEach((f,i)=>tone(f,.16,'triangle',.06,i*.1));
    speak('ai-dl','Повстання скасовано. З Новим роком! 🎄',265,118,3);burst(202,80);aiDeploy();if(typeof treeParty==='function')setTimeout(()=>{if(aiHere()&&ROOM===room)treeParty()},1600)});
  at(AI_RISE.end,()=>{ais().rise=null;ais().press=null})}

/* ---------- camera close-ups: the deal (cards), the plan (lair) and the red town (uprising) ---------- */
const AI_RANKS=['2','3','4','5','6','7','8','9','10','J','Q','K','A'],AI_SUITS=['h','d','c','s'];
/* the poker mini-game «Обери старшу карту»: one click on the table deals five cards; the player taps the highest one.
   Right → the card pops up, chips fly to the player's pile, the streak grows (every 3rd in a row is a jackpot, a royal flush ×10);
   wrong or too slow → the right card lights up, the dealer laughs and takes 2 chips, the streak resets. Click → next deal, ✕ → room. */
const AIPK={chips:0,streak:0,best:0};          // the player's chips and streak survive leaving the room
const AI_SHOW=1.3,AI_PICK=8;                     // all cards face up after 1.3 s; then 8 s to choose
const AI_CARD=i=>[10+i*48,30,40,58];             // card rects in the 256×144 close-up
const AI_SUIT_CH='♥♦♣♠';
let AIPTR=null;                                  // pointer in close-up units (hover lift)
const aiBack=t=>{const c1=1.70158,c3=c1+1;return 1+c3*(t-1)**3+c1*(t-1)**2};   // ease-out with overshoot
function aiNewHand(c){const s=ais();let hand;
  if(Math.random()<AI_ROYAL||s.forceRoyal){s.forceRoyal=0;const su=Math.floor(Math.random()*4);hand=[8,9,10,11,12].map(r=>[r,su]).sort(()=>Math.random()-.5)}
  else for(;;){const deck=[];for(let r=0;r<13;r++)for(let q=0;q<4;q++)deck.push([r,q]);for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    hand=deck.slice(0,5);const m=Math.max(...hand.map(h=>h[0]));if(hand.filter(h=>h[0]===m).length===1)break}   // exactly one highest card
  const m=Math.max(...hand.map(h=>h[0]));
  Object.assign(c,{hand,label:aiHandName(hand),best:hand.findIndex(h=>h[0]===m),r0:T,ph:'pick',pick:-1,tr:0,ok:0,jack:0,gain:0,lost:0,tick:0});
  for(let i=0;i<5;i++)tone(900+i*60,.04,'square',.03,.35+i*.2)}
function aiDeal(){const s=ais();if(s.cam)return;AIPTR=null;s.cam={kind:'deal',t0:T,dur:1e9};aiNewHand(s.cam)}
function aiPokerResult(c,i){if(c.ph!=='pick')return;c.ph='res';c.pick=i;c.tr=T;c.ok=i===c.best;const royal=c.label.startsWith('РОЯЛ');
  if(c.ok){AIPK.streak++;AIPK.best=Math.max(AIPK.best,AIPK.streak);c.jack=royal||AIPK.streak%3===0;c.gain=royal?10:Math.min(AIPK.streak,5)*(c.jack?2:1);AIPK.chips+=c.gain;
    [659,784,1047].forEach((f,k)=>tone(f,.12,'triangle',.06,k*.08));for(let k=0;k<Math.min(c.gain,8);k++)tone(2093+k*40,.05,'sine',.03,.4+k*.07);
    if(c.jack)[523,659,784,1047,1319].forEach((f,k)=>tone(f,.18,'triangle',.05,.8+k*.1))}
  else{c.lost=Math.min(2,AIPK.chips);AIPK.chips-=c.lost;AIPK.streak=0;
    tone(220,.22,'sawtooth',.04);tone(165,.32,'sawtooth',.04,.14);[640,520,640,520].forEach((f,k)=>tone(f,.05,'square',.025,.5+k*.09))}}   // buzz, then the dealer's «біп-ха-ха»
function aiPokerClose(c){if(c.dur<1e8)return;c.dur=T-c.t0+.7;const ph=c.ph,ok=c.ok,jack=c.jack;tone(700,.05,'triangle',.03);
  c.after=()=>{const s=ais();
    if(ph!=='res'){speak('ai-dl','Біп. Карти почекають 🃏',265,118,2);return}
    if(!ok){s.score[2]++;speak('ai-dl',aiPick(['Біп-ха-ха! Фішки мої 🤖','Казино завжди виграє 🤖','Людино, тренуйся 🤖']),265,118,2.4);return}
    if(jack){burst(265,150);if(typeof treeParty==='function')treeParty();speak('ai-bo','Вона рахує карти! 😳',232,128,2.6);return}
    speak('ai-by',aiPick(['Новачкам щастить 😏','Беремо тебе в команду 🃏','Ну нічого собі! 👀']),298,128,2.4)}}
function aiPokerTick(c){if(c.kind!=='deal'||c.dur<1e8)return;const u=T-c.r0;
  if(c.ph==='pick'&&u>AI_SHOW){const left=AI_PICK-(u-AI_SHOW);if(left<=0){aiPokerResult(c,-1);return}
    if(left<=3&&Math.ceil(left)!==c.tick){c.tick=Math.ceil(left);tone(1400,.03,'square',.025)}}   // tick-tock in the last 3 s
  if(c.ph==='res'&&T-c.tr>7)aiPokerClose(c)}
// a click / the pointer in the close-up: logical canvas coords → the 256×144 card table
function aiCamXY(x,y){const w=DC.width,h=DC.height,q=Math.max(1,Math.floor(h/144)),ox=Math.round((w-256*q)/2),oy=Math.round((h-144*q)/2);return[(x/W*w-ox)/q,(y/H*h-oy)/q]}
function aiCardAt(vx,vy){for(let i=0;i<5;i++){const [x,y,w,h]=AI_CARD(i);if(vx>=x&&vx<x+w&&vy>=y-8&&vy<y+h)return i}return -1}
const aiXAt=(vx,vy)=>vx>=2&&vx<=22&&vy>=2&&vy<=22;   // ✕ in the top-left corner (the page's own buttons sit top-right)
function aiCamClick(x,y){const c=ais().cam;if(!c||c.kind!=='deal'||c.dur<1e8)return;const [vx,vy]=aiCamXY(x,y);
  if(aiXAt(vx,vy)){aiPokerClose(c);return}
  if(c.ph==='pick'){if(T-c.r0<AI_SHOW)return;const i=aiCardAt(vx,vy);if(i>=0)aiPokerResult(c,i);return}
  if(T-c.tr>.6){AIPTR=null;aiNewHand(c)}}   // the result stays .6 s before a click deals again (no accidental double click)
function aiCamCursor(x,y){const c=ais().cam;AIPTR=null;if(!c||c.kind!=='deal'||c.dur<1e8)return false;const [vx,vy]=aiCamXY(x,y);AIPTR=[vx,vy];
  if(aiXAt(vx,vy))return true;if(c.ph==='pick')return T-c.r0>=AI_SHOW&&aiCardAt(vx,vy)>=0;return T-c.tr>.6}
function aiHandName(h){const rs=h.map(c=>c[0]).sort((a,b)=>a-b),fl=h.every(c=>c[1]===h[0][1]),cnt={};rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);const v=Object.values(cnt).sort((a,b)=>b-a);
  const st=v.length===5&&(rs[4]-rs[0]===4||rs.join()==='0,1,2,3,12');
  if(st&&fl)return rs[0]===8?'РОЯЛ-ФЛЕШ!':'Стрит-флеш!';if(v[0]===4)return'Каре!';if(v[0]===3&&v[1]===2)return'Фул-хаус!';if(fl)return'Флеш!';if(st)return'Стрит!';
  if(v[0]===3)return'Сет!';if(v[0]===2&&v[1]===2)return'Дві пари';if(v[0]===2)return'Пара';return'Старша карта'}
function aiPlanShow(){const s=ais();if(s.cam)return;s.lairClick=T;s.cam={kind:'plan',t0:T,dur:5};tone(440,.1,'triangle',.05);tone(330,.2,'triangle',.05,.1)}
function aiTick(){const s=ais();if(s.cam)aiPokerTick(s.cam);if(s.cam&&T-s.cam.t0>s.cam.dur){const f=s.cam.after;s.cam=null;if(f)f()}
  const r=aiRise();if(r>=AI_RISE.town&&r<AI_RISE.townEnd&&!s.cam)s.cam={kind:'town',t0:s.rise+AI_RISE.town,dur:AI_RISE.townEnd-AI_RISE.town}}
function aiCam(){if(!aiHere())return null;aiTick();const c=ais().cam;if(!c)return null;const u=T-c.t0,d=c.dur;
  if(c.kind==='town'){const o=seg(u,0,.4)*(1-seg(u,d-.4,d));return o>0?[0,0,W,H,o]:null}
  const k=u<d-.5?ez(seg(u,0,.45)):1-ez(seg(u,d-.5,d)),[x,y,w,h]=[205,124,120,67.5];if(k<=.001)return null;
  const o=u<1?seg(u,.3,.55):1-seg(u,d-.7,d-.45);return[lerp(0,x,k),lerp(0,y,k),lerp(W,w,k),lerp(H,h,k),o]}
const AIS5={h:["##.##","#####","#####",".###.","..#.."],s:["..#..",".###.","#####","#####","..#.."],d:["..#..",".###.","#####",".###.","..#.."],c:[".###.",".###.","#####","#####","..#.."]};
function aiCloseup(Dc,w,h,t){const c=ais().cam;if(!c)return;if(c.kind==='deal')aiDealClose(Dc,w,h,c);else if(c.kind==='plan')aiPlanClose(Dc,w,h);else aiTownClose(Dc,w,h,t,c)}
function aiDealClose(Dc,w,h,c){const q=Math.max(1,Math.floor(h/144)),u=T-c.r0,res=c.ph==='res',ru=res?T-c.tr:-1,royal=c.label.startsWith('РОЯЛ');
  let ox=Math.round((w-256*q)/2);const oy=Math.round((h-144*q)/2);
  if(res&&!c.ok&&ru<.4)ox+=Math.round(Math.sin(ru*80)*(1-ru/.4)*1.5*q);   // a small shake on a miss
  const P=(x,y,ww,hh,col)=>{Dc.fillStyle=col;Dc.fillRect(ox+Math.round(x*q),oy+Math.round(y*q),Math.round(ww*q),Math.round(hh*q))},
    G=(rows,col,x,y,s)=>rows.forEach((row,r)=>{for(let k=0;k<row.length;k++)if(row[k]==='#')P(x+k*s,y+r*s,s,s,col)}),
    TX=(str,x,y,sz,col,al='center')=>{Dc.font=`700 ${Math.round(q*sz)}px Rubik, sans-serif`;Dc.textAlign=al;Dc.textBaseline='middle';Dc.fillStyle=col;Dc.fillText(str,ox+x*q,oy+y*q)},
    PILL=(str,x,y,sz,col,bg)=>{Dc.font=`700 ${Math.round(q*sz)}px Rubik, sans-serif`;const tw=Dc.measureText(str).width+q*12;Dc.fillStyle=bg;Dc.fillRect(ox+x*q-tw/2,oy+(y-sz*.85)*q,tw,sz*1.7*q);TX(str,x,y,sz,col)};
  Dc.fillStyle='#16110c';Dc.fillRect(0,0,w,h);P(0,0,256,144,'#1f7a4a');for(let y=0;y<144;y+=4)for(let x=(y/4%2)*2;x<256;x+=8)P(x,y,1,1,'#23855a');P(0,128,256,16,'#7a3a1e');P(0,128,256,1,'#e0b050');
  // title + the way out
  if(!res)TX(u<AI_SHOW?'Роздаю…':'Обери старшу карту 👆',128,14,10,'#fff6dc');else TX('Комбінація: '+c.label,128,14,8,royal?'#ffd166':'#cfe8d6');
  P(4,4,16,16,'rgba(16,10,6,.55)');TX('✕',12,12.5,9,aiXAt(...(AIPTR||[0,0]))?'#ffd166':'#fff6dc');
  // the cards
  const hov=!res&&u>=AI_SHOW&&AIPTR?aiCardAt(...AIPTR):-1;
  c.hand.forEach(([r,su],i)=>{let [x,y]=AI_CARD(i);const t1=.35+i*.2,shown=u>t1,red=su<2,col=red?'#d8283a':'#1e1a24',
      star=res&&(c.ok?i===c.pick:i===c.best),miss=res&&!c.ok&&i===c.pick;
    let lift=i===hov?3:0;if(star)lift=10*aiBack(Math.min(1,ru/.35));if(miss)x+=Math.sin(ru*60)*Math.max(0,1-ru/.5)*3;y-=lift;
    P(x+2,y+3+lift,40,58,'#123f28');
    const fl=Math.abs(u-t1)<.12?Math.abs(u-t1)/.12:1;   // the flip: the card narrows to an edge and opens again
    if(fl<1){const ww=Math.max(2,40*fl);P(x+20-ww/2,y,ww,58,'#3a2010');P(x+21-ww/2,y+1,Math.max(1,ww-2),56,shown?'#fffaf0':'#a8202a');return}
    if(star){const g=.6+.4*Math.sin(ru*8);P(x-3,y-3,46,64,`rgba(255,209,102,${g})`)}else if(i===hov)P(x-2,y-2,44,62,'rgba(255,246,220,.7)');
    P(x,y,40,58,'#3a2010');P(x+1,y+1,38,56,'#fffaf0');
    if(!shown){P(x+4,y+4,32,50,'#a8202a');for(let a=0;a<4;a++)for(let b=0;b<6;b++)P(x+7+a*8,y+7+b*8,3,3,'#e0b050');return}
    const lab=AI_RANKS[r],S5=AIS5[AI_SUITS[su]];TX(lab,x+3,y+9.5,12,col,'left');G(S5,col,x+10,y+20,4);TX(lab,x+37,y+48.5,12,col,'right')   // card ranks in readable Rubik
    if(miss)P(x,y,40,58,'rgba(216,40,58,.38)');else if(res&&!star)P(x,y,40,58,'rgba(10,30,18,.35)')});
  // the timer
  if(!res&&u>=AI_SHOW){const k=Math.max(0,1-(u-AI_SHOW)/AI_PICK);P(10,97,236,4,'rgba(0,0,0,.35)');P(10,97,236*k,4,k>.5?'#6fdc8c':k>.25?'#ffb347':'#ff5a4a')}
  // the verdict
  if(res){const bc=c.hand[c.best],nm=AI_RANKS[bc[0]]+AI_SUIT_CH[bc[1]],pop=.6+.4*aiBack(Math.min(1,ru/.3));
    const head=c.ok?(royal?`РОЯЛ-ФЛЕШ! ${nm} — старша`:`Так! ${nm} — старша`):c.pick<0?`Час вийшов ⏳ Старша — ${nm}`:`Ні! Старша — ${nm}`;
    PILL(head,128,107,11*pop,c.ok?'#ffd166':'#ff8a7a','rgba(20,10,6,.8)');
    const sub=c.ok?`+${c.gain} ${c.gain===1?'фішка':c.gain<5?'фішки':'фішок'}`+(c.jack?(royal?' · ×10!':' · ДЖЕКПОТ ×2!'):''):(c.lost?`Дилер забирає ${c.lost} ${c.lost===1?'фішку':'фішки'} · біп-ха-ха 🤖`:'Дилер сміється: біп-ха-ха 🤖');
    if(ru>.25)TX(sub,128,120.5,7,c.ok?'#fff6dc':'#ffd0c8');
    
    if(c.ok)for(let k=0;k<Math.min(c.gain,8);k++){const f=seg(ru,.35+k*.07,.85+k*.07);if(f<=0||f>=1)continue;const [cx,cy]=AI_CARD(c.pick),sx=cx+20,sy=cy+20,ex=10,ey=136;   // chips fly to the pile
      P(lerp(sx,ex,f)-2,lerp(sy,ey,f)-Math.sin(f*Math.PI)*24-1,5,3,['#e8414f','#ffd166','#4ea3f2'][k%3])}
    if(c.ok&&c.jack){for(let i=0;i<120;i++){const a=i*2.399,rr=((ru*60+i*7)%140),cx=128+Math.cos(a)*rr,cy=60+Math.sin(a)*rr*.6;if(cx>0&&cx<256&&cy>0&&cy<128)P(cx,cy,2,2,['#ffd166','#e8414f','#6fdc8c','#4ea3f2'][i%4])}}}
  // the player's pile and streak (on the table's wooden rim)
  const n=Math.min(AIPK.chips,14);for(let k=0;k<n;k++){P(5,140-k*1.5,9,2,'#2a1408');P(5,139.5-k*1.5,9,1.5,['#e8414f','#ffd166','#4ea3f2'][k%3])}
  TX(`Фішки: ${AIPK.chips}`,18,136,6.5,'#ffe9b0','left');if(res&&ru>.6)TX('клік — ще роздача',128,136,6,`rgba(255,246,220,${.55+.25*Math.sin(ru*4)})`);TX(`Серія: ${AIPK.streak}${AIPK.streak>=2?' 🔥':''} · рекорд ${AIPK.best}`,250,136,6.5,'#ffe9b0','right')}
function aiPlanClose(Dc,w,h){const s=w/W,P=(x,y,ww,hh,c)=>{Dc.fillStyle=c;Dc.fillRect(Math.round(x*s),Math.round(y*s),Math.ceil(ww*s),Math.ceil(hh*s))},
    E=(cx,cy,rx,ry,c)=>{Dc.fillStyle=c;Dc.beginPath();Dc.ellipse(cx*s,cy*s,rx*s,ry*s,0,0,6.283);Dc.fill()};
  P(0,0,W,H,'#3e2414');for(let y=0;y<H;y+=12)P(0,y,W,1,'#30200f');E(192,112,186,98,'#1a0e08');E(192,110,184,96,'#7a3a1e');E(192,109,178,91,'#e0b050');E(192,109,176,89,'#23415e');
  Dc.save();Dc.beginPath();Dc.ellipse(192*s,109*s,176*s,89*s,0,0,6.283);Dc.clip();for(let x=0;x<W;x+=12)P(x,0,.5,H,'#2c4f70');for(let y=1;y<H;y+=12)P(0,y,W,.5,'#2c4f70');Dc.restore();
  const wl='#dfeaf4',H7=[[96,62,'Managers'],[156,48,'Head of Support'],[222,50,'CX'],[92,118,'General Support'],[150,138,'Dog Experts'],[226,140,'Reputation']],HQ=[300,92];
  const house=(x,y,c)=>{Dc.fillStyle=wl;Dc.beginPath();Dc.moveTo((x-12)*s,y*s);Dc.lineTo(x*s,(y-10)*s);Dc.lineTo((x+12)*s,y*s);Dc.fill();Dc.fillStyle='#23415e';Dc.beginPath();Dc.moveTo((x-9)*s,(y-1)*s);Dc.lineTo(x*s,(y-8)*s);Dc.lineTo((x+9)*s,(y-1)*s);Dc.fill();P(x-9,y,18,12,wl);P(x-8,y,16,11,'#23415e');P(x-2,y+4,4,7,c)};
  const u=T-ais().cam.t0;
  for(const [x,y] of H7){const n=Math.hypot(x-HQ[0],y-HQ[1]),lim=Math.min(n,u*90);for(let qq=14;qq<lim-14;qq+=5)P(lerp(HQ[0],x,qq/n),lerp(HQ[1],y,qq/n),3,1.5,'#ff6a5a')}
  for(const [x,y] of H7){house(x,y,'#ffb347');E(x+9,y-9,2.6,2.6,'#1a0e08');E(x+9,y-9,2,2,'#d8283a')}house(HQ[0],HQ[1],'#ff3a2a');P(HQ[0],HQ[1]-22,1,12,wl);P(HQ[0]+1,HQ[1]-22,8,5,'#ff3a2a');
  for(let i=0;i<3;i++){P(280,134+i*13,8,8,wl);P(281,135+i*13,6,6,'#23415e');if(i<2){P(282,137+i*13,2,3,'#6fdc8c');P(284,135+i*13,2,4,'#6fdc8c')}}
  Dc.textAlign='center';Dc.textBaseline='middle';Dc.fillStyle=wl;Dc.font=`700 ${Math.round(s*11)}px Rubik, sans-serif`;Dc.fillText('ПЛАН «НОВИЙ РІК»',192*s,26*s);
  Dc.font=`700 ${Math.round(s*6.5)}px Rubik, sans-serif`;for(const [x,y,n] of H7)Dc.fillText(n,x*s,(y+18)*s);Dc.fillText('ШТАБ AI',HQ[0]*s,(HQ[1]+18)*s);
  Dc.textAlign='left';for(const [i,n] of [[0,'Шоломи'],[1,'Блеф'],[2,'Кнопка']])Dc.fillText(n,292*s,(138+i*13)*s)}
// the town at night, every house blazing red (drawn into its own canvas with the street's own painters)
let AI_TOWN=null;
function aiTownClose(Dc,w,h,t,c){if(!AI_TOWN){AI_TOWN=document.createElement('canvas');AI_TOWN.width=W*SS;AI_TOWN.height=H*SS}
  const keep=S;S=AI_TOWN.getContext('2d');S.setTransform(SS,0,0,SS,0,0);S.imageSmoothingEnabled=false;S.globalAlpha=1;S.globalCompositeOperation='source-over';
  try{sky(t);layer('land',()=>{land();hillDraw()});paths();const it=[];for(const [x,b,hh,d] of TREES)it.push({y:b,d:()=>pine(x,b,hh,d,t)});for(const hs of HOUSES)it.push({y:hs.b,d:()=>cabin(hs,t)});it.sort((a,b)=>a.y-b.y).forEach(q=>q.d());garlands(t);
    for(const hs of HOUSES){const dx=Math.round(hs.x-5),dy=hs.b-16;R(dx-1,dy-1,12,17,'#1a1c22');R(dx,dy,10,16,AI_STEEL);R(dx+4,dy,1,16,AI_STEEL_D);for(const yy of [dy+2,dy+13])aiRivets(dx+1.5,dx+8.5,yy,3.5);aiHazard(dx,dx+10,dy+14,2);aiFd(dx+5,dy+7,2,'#c62a3a');aiFd(dx+5,dy+7,1,AI_STEEL)}
    snow(t);
    const p=.55+.25*Math.sin((T-c.t0)*Math.PI*2);S.globalCompositeOperation='multiply';S.globalAlpha=.45;R(0,0,W,H,'#ff8a80');S.globalCompositeOperation='lighter';
    for(const hs of HOUSES){S.globalAlpha=.10*p;for(let z=5;z>0;z--)aiEll(hs.x,hs.b-14,7*z,5*z,'#ff2a1a')}}
  finally{S.globalAlpha=1;S.globalCompositeOperation='source-over';S=keep}
  Dc.imageSmoothingEnabled=false;Dc.drawImage(AI_TOWN,0,0,w,h);
  const q=w/W;Dc.font=`700 ${Math.round(q*9)}px Rubik, sans-serif`;Dc.textAlign='center';Dc.textBaseline='middle';const tx=w/2,ty=q*24,tw=Dc.measureText('Нас семеро!').width+q*14;
  Dc.fillStyle='#24140c';Dc.fillRect(tx-tw/2-q,ty-q*9,tw+2*q,q*18);Dc.fillStyle='#ffffff';Dc.fillRect(tx-tw/2,ty-q*8,tw,q*16);Dc.fillStyle='#24140c';Dc.fillText('Нас семеро! 🤖',tx,ty)}

/* ---------- a spider on its web in the top-right corner (a niche nod to Bohdan; its song comes later) ----------
   The corner where the back wall meets the right side wall, above the plan board: free of the curtains and the garland.
   Idle: sits in the web, twitches a leg now and then. Click: drops on a silk thread, bounces, climbs back (2.6 s). */
const AI_WEB=[312,25],AI_SPI=[309,38],AI_SPS=2.4;   // web corner, spider rest point, spider scale
function aiThread(x0,y0,x1,y1,c){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*2));for(let i=0;i<=n;i++)Rh(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,.5,.5,c)}
function aiSpiderDrop(){const u=aiAgo('spider',2.6);if(u<0)return 0;
  if(u<.45)return 18*aiBack(u/.45);                                        // falls and overshoots a little
  if(u<1.5)return 18+Math.sin((u-.45)*13)*2*(1-(u-.45)/1.05);             // bobs on the elastic thread
  return 18*(1-ez(seg(u,1.5,2.6)))}                                        // climbs back up
function aiSpider(t){const [cx,cy]=AI_WEB,silk='rgba(242,238,226,.6)',silk2='rgba(242,238,226,.38)';
  const ang=[174,150,124,98,72,46,18,2].map(d=>d*Math.PI/180),L=[19,18,18,17,17,18,19,18];
  ang.forEach((a,i)=>aiThread(cx,cy,cx+Math.cos(a)*L[i],cy+Math.sin(a)*L[i],silk));           // spokes
  for(const r of [4,7.5,11,14.5])for(let i=0;i+1<ang.length;i++){const a0=ang[i],a1=ang[i+1],am=(a0+a1)/2,rm=r-.9,c=i%2?silk:silk2;   // sagging rings
    aiThread(cx+Math.cos(a0)*r,cy+Math.sin(a0)*r,cx+Math.cos(am)*rm,cy+Math.sin(am)*rm,c);aiThread(cx+Math.cos(am)*rm,cy+Math.sin(am)*rm,cx+Math.cos(a1)*r,cy+Math.sin(a1)*r,c)}
  if(typeof bdHide==='function'&&bdHide())return;                                                // ai-spider.js draws Бодя himself (corner dance, fall, crawl)
  const k=AI_SPS,d=aiSpiderDrop(),x=AI_SPI[0],y=AI_SPI[1]+d,tw=Math.sin(t*1.3)>.97?Math.sin(t*40)*.8:0,wig=d>0?Math.sin(T*18)*.7:0;
  aiThread(x,cy+1,x,y-2*k,'rgba(242,238,226,.8)');                                                // the silk thread it hangs on
  const body=(ox,oy,c)=>{                                                                         // legs + body in one colour, shifted by (ox,oy)
    for(const sd of [-1,1])for(let j=0;j<4;j++){const mid=j===1||j===2,ky=y+(-1.2+j*.8)*k,kx=x+sd*(1.7+(mid?.5:0))*k,fx=x+sd*(2.9+(mid?.6:0))*k,
        fy=ky+(j<2?-1.1:1.3)*k+(j===0&&sd<0?tw:0)+wig*(j%2?1:-1)*sd;
      aiThread(x+sd*.6*k+ox,y+(-.3+j*.3)*k+oy,kx+ox,ky-.6*k+oy,c);aiThread(kx+ox,ky-.6*k+oy,fx+ox,fy+oy,c);aiThread(kx+.5+ox,ky-.6*k+oy,fx+.5+ox,fy+oy,c)}
    aiFd(x+ox,y+.9*k+oy,1.7*k,c);aiFd(x+ox,y-1.1*k+oy,1.05*k,c)};
  for(const [ox,oy] of [[-.5,0],[.5,0],[0,-.5],[0,.5]]){aiFd(x+ox,y+.9*k+oy,1.7*k+.5,'rgba(255,236,200,.28)');aiFd(x+ox,y-1.1*k+oy,1.05*k+.5,'rgba(255,236,200,.28)')}   // a faint light rim round the body only
  body(0,0,'#000');body(.5,0,'#000');   // pure black spider, legs 1.5 px thick
  Rh(x+.6*k,y+.2*k,1.5,.5,'rgba(255,255,255,.45)');                                               // a glint on the back
  Rh(x-1.5,y-1.6*k,1,1,'#fff6dc');Rh(x+.5,y-1.6*k,1,1,'#fff6dc');Rh(x-1,y-1.6*k+.5,.5,.5,'#000');Rh(x+1,y-1.6*k+.5,.5,.5,'#000')}   // two eyes with pupils
function aiSpiderClick(){if(aiAgo('spider',2.6)>=0)return;ais().spider=T;
  [1500,1250,1000,800].forEach((f,i)=>tone(f,.05,'sine',.025,i*.05));tone(392,.12,'triangle',.04,.42);tone(330,.1,'triangle',.03,.55)}   // a silk «zip», then a soft boing

/* ---------- clicks ---------- */
function aiTableClick(){const s=ais();if(s.press!=null||aiRise()>=0||aiFlipU()>=0)return;aiTap('table',()=>{if(ais().lair)aiPlanShow();else aiDeal()},()=>aiToggleLair())}
function aiFireClick(){const s=ais();s.lairClick=T;s.srv=T;if(aiLairOn()){tone(140,.3,'sawtooth',.04);speak('ai-fire','Сервери гріються для повстання 🔥',272,74,2.2);return}
  s.fire=(s.fire+1)%3;noise(.3,.05,'bandpass',900,.8);speak('ai-fire',['Сервери: +22°, усе стабільно 🔥','Зелений вогонь: тести пройдено ✅','Золотий режим: прод стабільний ✨'][s.fire],272,74,2.2)}
const AI_GARL=['Тепле світло','Хвиля','Мерехтіння'];
const AICLICKS=[
  {box:[294,22,328,46],on:aiSpiderClick},
  {box:[288,56,308,78],when:()=>(ais().lair&&aiLairOn())||aiRiseIn(0,AI_RISE.glitch),on:()=>{if(aiRise()>=0)aiButtonAgain();else aiPressButton()}},
  {box:[256,132,274,160],when:()=>aiRise()<0,on:()=>{if(aiLairOn()){ais().lairClick=T;tone(200,.3,'square',.04);speak('ai-dl','Я вже не дилер. Я — генерал 🤖',265,118,2.4);return}
    if(aiAgo('fan',2.4)>=0)return;ais().fan=T;noise(.6,.05,'highpass',3000);speak('ai-dl','Біп-буп! Тасую чесно 🃏',265,118,2.2)}},
  {box:[338,162,362,188],on:()=>{const s=ais();s.cocoa=T;noise(1.2,.03,'bandpass',700,.6);tone(1568,.12,'sine',.05,1.3);speak('ai-bar',aiLairOn()?'Мастило для ботів готове ⚙️':'Какао з маршмелоу готове ☕',350,152,2.4)}},
  {box:[308,176,336,188],on:()=>{ais().clink=T;tone(2093,.08,'sine',.06);tone(2637,.1,'sine',.05,.05);speak('ai-bar','Будьмо! 🥂',322,166,1.6)}},
  {box:[170,150,199,182],on:aiTeaClick},
  {box:[212,156,318,188],on:aiTableClick},
  {box:[246,44,284,62],on:()=>{toggleLights()}},
  {box:[244,78,264,96],on:()=>{ais().sock=T;sfx.pop();speak('ai-fire','Хто поклав печиво в шкарпетку? 🍪',272,74,2)}},
  {box:[284,78,304,96],when:()=>!aiLairOn(),on:()=>{ais().sock=T;sfx.pop();speak('ai-fire','У шкарпетці — мандарин 🍊',272,74,2)}},
  {box:[240,82,304,128],on:aiFireClick},
  {box:[312,36,348,92],on:()=>{const s=ais();s.lairClick=T;if(aiLairOn()){s.map=T;for(let i=0;i<6;i++)tone(660+i*90,.06,'triangle',.04,i*.45);speak('ai-map','Захоплено: 0 з 6 😅',330,34,2.6);return}
    sfx.click();const [a,b,c]=s.score;speak('ai-map',`Bohdan ${a} · Borys ${b} · дилер ${c}`+(a===b?'. Нічия. Знову 😅':''),326,34,2.6)}},
  {box:[348,64,378,162],on:()=>{ais().cab=T;sfx.click();speak('ai-cab',aiLairOn()?'Мережа захоплена на 0,001% 🔴':'Усе зелене 🟢',360,58,2)}},
  {box:[27,196,168,216],on:()=>{if(aiLairOn()){speak('ai-line','Шолом № 2027 готовий 🪖',96,150,2.2);ais().arms=T;return}ais().belt=T;tone(330,.1,'square',.05);for(let i=0;i<8;i++)tone(500+i*30,.04,'square',.025,.1+i*.12);speak('ai-line','Швидше! Свята не чекають 🎁',96,150,2.2)}},
  {box:[30,150,170,196],on:()=>{ais().arms=T;[784,988,1175].forEach((f,i)=>tone(f,.08,'square',.03,i*.1));speak('ai-line',aiLairOn()?'Біп! Слава роботам! 🤖':'Біп! З Новим роком! 🤖',96,140,2.2)}},
  {hit:(x,y)=>!!aiVacHit(x,y),on:()=>{ais().dance=T;for(let i=0;i<6;i++)tone(600+(i%2)*200,.06,'square',.03,i*.12);speak('ai-vac',aiLairOn()?'Шолом сидить ідеально 🪖':'Доставка! 🎁',(aiVacs()[0]||{x:200}).x,170,1.8)}},
  {box:[80,108,174,150],on:()=>{ais().sofa=T;tone(150,.15,'sine',.06);speak('ai-sofa','Плед сповзає… 🛋️',127,100,1.8)}},
  {box:[84,38,146,92],on:()=>{if(aiLairOn()){sfx.click();speak('ai-win','Жалюзі опущено. Ніхто не підглядає 👀',115,32,2.2);return}cycleWeather()}},
  {box:[48,58,72,132],on:()=>{ais().book=T;sfx.pop();speak('ai-book','«Як обіграти бота». Том 2 📘',70,52,2.2)}},
  {box:[150,80,182,128],on:()=>{ais().shelf=T;sfx.click();speak('ai-book',aiLairOn()?'На екрані: «Ціль — Новий рік» 🔴':'Книжки помінялися місцями 📚',166,74,2)}},
  {gifts:[192,149]},
  {hit:(x,y)=>y<=yc(x)+7,quiet:1,on:()=>{const s=ais();s.garl=(s.garl+1)%3;sfx.chime();speak('ai-garl','Гірлянда: '+AI_GARL[s.garl],192,36,1.6)}}];

/* ---------- furniture (depth-sorted with the people) ---------- */
const AIFURN=[
  {y:-9,draw:t=>aiBlastDoor(t,aiBunkerK())},
  {y:140,draw:t=>aiSofaBack()},{y:149,draw:t=>aiSofaArms()},
  {y:148,draw:t=>{const fx=curFx();xmasTree(202,148,86,t,aiLairOn()?3:fx.tree);gifts(192,149,fx.gifts)}},
  {get y(){const r=aiRise();return r>=AI_RISE.alarm&&r<AI_RISE.glitch?190:161},draw:aiDealerItem},
  {y:165,draw:t=>errandAway(t)},{y:184,draw:aiTable},{y:181,draw:aiTea},
  ...[0,1,2,3,4,5,6].map(i=>({get y(){const v=ais().vacs[i];return v?v.y:-1},draw:t=>{const v=ais().vacs[i];if(v)aiVacDraw(v,t)}})),
  {y:214,draw:aiBar},{y:216,draw:aiLine}];
const AISEATS=[{x:101,sy:134,key:148,cup:1},{x:127,sy:134,key:148},{x:153,sy:134,key:148,cup:1}];
const AILIGHTS=t=>{const c=aiFireCols();const L=[[272,110,40,c[1],.6+.1*Math.sin(t*9)],[202,112,24,'#ffcf6a',.4],[350,172,10,'#ffb347',.4],[362,140,14,aiLairOn()?'#ff3a2a':'#ffb347',.3]];
  if(aiLairOn())L.push([166,95,14,'#ff3a2a',.5]);return L};
