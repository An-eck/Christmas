/* Rooms: unique interiors for General Support, AI Automation, Reputation, Managers & TL and Head of Support. */
'use strict';
Object.assign(PAL,{
  sky:{id:'sky',ceil:'#17223a',back:'#2a3e5a',side:'#243652',wood:'#3a4a5e',woodS:'#334256',trim:'#6a8ab0',seam:'#2a3848',corner:'#121a2c',base:'#1a2436',floorA:'#6a5040',floorB:'#735746',floorSeam:'#5a4234'},
  circuit:{id:'circuit',ceil:'#0a1020',back:'#101a2e',side:'#0d1628',wood:'#162238',woodS:'#131d32',trim:'#2a6a80',seam:'#0e1828',corner:'#060a16',base:'#0a1222',floorA:'#1c2232',floorB:'#21283a',floorSeam:'#151a28'},
  velvet:{id:'velvet',ceil:'#260c12',back:'#4a1a24',side:'#3e1620',wood:'#5a2a30',woodS:'#50242a',trim:'#c9a24e',seam:'#3a1218',corner:'#1a0609',base:'#2a0c10',floorA:'#3a241c',floorB:'#422a20',floorSeam:'#2e1c16'},
  lilac:{id:'lilac',ceil:'#221d34',back:'#3a3350',side:'#332d48',wood:'#4a4160',woodS:'#433a58',trim:'#8a7ab0',seam:'#2e2842',corner:'#161226',base:'#201a30',floorA:'#6a5040',floorB:'#735746',floorSeam:'#5a4234'},
  oak:{id:'oak',logs:1,ceil:'#24140a',wallA:'#4a2c18',wallB:'#52321c',seam:'#2e1a0c',knot:'#3a2210',corner:'#1e1006',base:'#1e1006',floorA:'#3e2a1c',floorB:'#463020',floorSeam:'#2e1e12'}});

/* ---------- shared pieces ---------- */
function roomWindow(x,y,w,h,frame,t){R(x-2,y-2,w+4,h+4,frame);windowView(x,y,w,h,t,{trees:1});R(x+Math.floor(w/2)-1,y,2,h,frame);R(x,y+Math.floor(h/2)-1,w,2,frame);depthBack(x-4,y+h+2,w+8,3,8,'#b8c4e0','#ffffff');R(x-4,y+h+2,w+8,3,'#eef3ff')}
function swag(x0,x1,y,sag,col,t){for(let x=x0;x<=x1;x++){const yy=y+Math.round(sag*Math.sin((x-x0)/(x1-x0)*Math.PI));R(x,yy,1,2,col);if(x%7===0)R(x,yy+2,1,1,BUL[(x/7|0)%5])}}
const stdSeats=()=>[{x:122,sy:134,key:148,cup:1},{x:156,sy:134,key:148},{x:190,sy:134,key:148,cup:1},{x:166,sy:196,key:207,side:1,face:1},{x:214,sy:196,key:207,side:1,face:-1}];
const stdTree=(cx=292)=>({y:150,draw:t=>{const fx=curFx();xmasTree(cx,150,66,t,fx.tree);gifts(cx-8,150,fx.gifts)}});
const stdSofa=(c,cd,cl2)=>[{y:140,draw:t=>sofaBack(98,148,c,cd,cl2)},{y:149,draw:t=>sofaArms(98,148,shade(c,-.1),cd,cl2)}];
const stdPoufs=(a,b)=>({y:206.5,draw:t=>{pouf(166,208,a,shade(a,-.35));pouf(214,208,b,shade(b,-.35))}});
const stdClicks=(extra)=>[{box:[84,38,148,94],on:()=>cycleWeather()},{box:[268,84,316,139],on:()=>cycleTree()},{gifts:[284,150]},...extra];
const stockRow=(x,y,n)=>stockings(x,y,n,9);

/* ======================= General Support: the help desk ======================= */
const GS_PINS=[[180,78],[196,74],[214,82],[226,90],[236,76],[172,92],[204,94]];
function gsBG(h,t){shell(PAL.sky,t);
  roomWindow(86,40,58,48,'#2a3848',t);swag(80,150,34,5,'#1f5a3a',t);
  // paper snowflakes hanging from the ceiling
  for(const [x,l] of [[110,10],[168,16],[250,12],[300,18],[340,14]]){const top=Math.round(yc(x));Rh(x,top,.5,l,'#c9d3f0');const s=Math.round(Math.sin(t*1.3+x)*1);flake(x+s,top+l+2,2,x)}
  // world map with ticket pins lighting up
  depthBack(160,64,90,36,3,'#0a1a30','#16304e');R(160,64,90,36,'#0e2440');R(162,66,86,32,'#1f4a7a');
  for(const [x,y,w,hh] of [[166,70,16,8],[170,78,8,10],[188,68,14,8],[194,76,10,14],[208,70,22,10],[222,80,10,8],[236,86,8,6]])R(x,y,w,hh,'#5aa86a');
  for(let x=162;x<248;x+=4)Rh(x,82,.5,.5,'#3a6a9a');
  GS_PINS.forEach(([x,y],i)=>{const on=Math.sin(t*2+i*1.7)>.3;R(x,y,2,2,on?'#ff5a5a':'#8a2a2a');if(on){S.globalAlpha=.3;disc(x+1,y+1,3,'#ff5a5a');S.globalAlpha=1}});
  // "tickets in queue" board: counts down, then celebrates
  {const n=Math.max(0,9-Math.floor((t%14)/1.4));depthBack(262,64,36,20,5,'#05080e','#1a2230');R(262,64,36,20,'#0a0f18');R(263,65,34,18,'#141c2a');
    if(n>0){ptext(String(n),268,71,'#ff9a3c');R(278,71,1,5,'#3a4a5e');for(let i=0;i<n;i++)R(282+(i%5)*3,70+Math.floor(i/5)*5,2,3,'#4ea3f2')}else{ptext('0',268,71,'#6fdc8c');sprite(ICO.check,{'#':'#6fdc8c'},284,71)}}
  // headsets on hooks (left wall)
  for(const [x0,v] of [[46,.36],[58,.34]]){const y=wy(x0,v),x=Math.round(x0+sideOff(x0,4));R(x0,y,x-x0+1,1,'#8a8a9a');S.globalAlpha=.3;R(x-2,y+4,7,5,'#000');S.globalAlpha=1;R(x-3,y+2,7,1,'#2a2a33');R(x-4,y+3,2,4,'#2a2a33');R(x+3,y+3,2,4,'#2a2a33');Rh(x-3.5,y+4,1,1,'#4ea3f2')}
  wallPic(330,356,.24,.5,'#6a8ab0',(x,y,hh,u)=>{R(x,y,1,hh,'#f2ead8');if(u>.15&&u<.85){Rh(x,y+hh*.25,1,.5,'#4ea3f2');Rh(x,y+hh*.5,1,.5,'#9aa8c0');if(u<.6)Rh(x,y+hh*.7,1,.5,'#9aa8c0')}});
  stockRow(166,102,3);rug(196,182,72,15,'#3a6aa8','#5a8ac8');fairy(t,'#cfe2ff')}
const GSFURN=[...stdSofa('#4a6a9a','#2e4a72','#6a8ab8'),stdTree(),stdPoufs('#4ea3f2','#f0c64a'),
  {y:146,draw:t=>plant(76,146,true)},
  // coffee machine + help-desk bell on a side table
  {y:141,draw:t=>{R(208,124,24,3,'#8a6446');R(208,124,24,1,'#b48660');R(210,127,2,14,'#5e3a20');R(228,127,2,14,'#5e3a20');
    R(212,108,12,16,'#2a2a33');R(212,108,12,2,'#4a4a56');R(214,112,8,4,'#1a1a20');Rh(215,113,2,1,'#6fdc8c');R(216,119,4,3,'#f2efe8');
    for(let k=0;k<4;k++){const ph=(t*.6+k/4)%1;S.globalAlpha=.6*(1-ph);Rh(218+Math.sin(ph*6+k),118-ph*10,.5,1,'#ffffff')}S.globalAlpha=1;
    R(226,119,5,3,'#e9c15c');R(228,118,1,1,'#fff6c2');R(225,122,7,1,'#8a6a2a')}}];

/* ======================= AI Automation: the lab ======================= */
const TRACES=[[[150,64],[150,48],[190,48]],[[260,100],[260,56],[300,56]],[[80,100],[80,60],[110,60]],[[300,110],[280,110],[280,70]]];
function aiTraces(){for(const tr of TRACES)for(let i=0;i<tr.length-1;i++){const [a,b]=[tr[i],tr[i+1]];if(a[0]===b[0])R(a[0],Math.min(a[1],b[1]),1,Math.abs(a[1]-b[1])+1,'#1d4a5e');else R(Math.min(a[0],b[0]),a[1],Math.abs(a[0]-b[0])+1,1,'#1d4a5e')}
  for(const tr of TRACES)for(const p of tr){R(p[0]-1,p[1]-1,3,3,'#1d4a5e');R(p[0],p[1],1,1,'#7bdff2')}
  const r=prng(9);for(let i=0;i<120;i++){const x=74+r()*236,y=28+r()*96;Rh(x,y,.5,.5,'#1a3346')}}
function aiBG(h,t){shell(PAL.circuit,t);layer('aiTraces',aiTraces);
  // pulses running along the traces
  TRACES.forEach((tr,i)=>{const L=[];for(let k=0;k<tr.length-1;k++)L.push(Math.hypot(tr[k+1][0]-tr[k][0],tr[k+1][1]-tr[k][1]));const tot=L.reduce((a,b)=>a+b,0);let d=((t*30+i*37)%tot);
    for(let k=0;k<L.length;k++){if(d<=L[k]){const u=d/L[k],x=lerp(tr[k][0],tr[k+1][0],u),y=lerp(tr[k][1],tr[k+1][1],u);S.globalAlpha=.4;disc(Math.round(x),Math.round(y),2,'#7bdff2');S.globalAlpha=1;R(x,y,1,1,'#e6fbff');break}d-=L[k]}});
  roomWindow(86,40,58,48,'#1d4a5e',t);
  // big screen: code on the left, a live graph on the right
  depthBack(158,64,92,40,4,'#05080e','#141c2a');R(158,64,92,40,'#0a0f18');R(160,66,88,36,'#06101a');
  for(let i=0;i<8;i++){const ln=(Math.floor(t*3)+i)%14,w=8+((ln*37)%26),ind=(ln%3)*3;R(163+ind,68+i*4,w,2,['#7bdff2','#6fdc8c','#f0c64a','#b388ff'][ln%4])}
  for(let x=0;x<36;x++){const v=Math.sin((x+t*8)*.35)*5+Math.sin((x+t*5)*.13)*4;R(208+x,86-v,1,1,'#6fdc8c');Rh(208+x,86-v+1,1,.5,'#1d5a3a')}R(206,72,1,26,'#1d4a5e');R(206,97,40,1,'#1d4a5e');
  // server rack with blinking LEDs
  depthBack(252,72,18,56,14,'#0a0f1c','#1a2234');R(252,72,18,56,'#111827');R(252,72,18,1,'#3a4a66');for(let r=0;r<7;r++){R(254,75+r*7,14,5,'#1a2234');for(let k=0;k<3;k++){const on=Math.sin(t*(3+k)+r*2+k*1.3)>0;R(256+k*4,77+r*7,2,1,on?['#6fdc8c','#7bdff2','#f0c64a'][(r+k)%3]:'#22304a')}}
  wallPic(330,356,.24,.5,'#2a6a80',(x,y,hh,u)=>{R(x,y,1,hh,'#0a1424');if(u>.2&&u<.8){R(x,y+Math.round(hh*.35),1,Math.round(hh*.3),'#7bdff2')}});
  fairy(t,'#7bdff2');rug(196,182,72,15,'#1d3a5a','#2a5a7a')}
function robot(t){const x=336,b=200,blink=(t%4)<.15,wave=(t%7)<1.6,bob=Math.round(Math.sin(t*2));
  S.globalAlpha=.3;R(x-10,b-1,20,2,'#000');S.globalAlpha=1;
  R(x-7,b-16+bob,14,14,'#c9d3e0');R(x-7,b-16+bob,14,1,'#e6ecf4');R(x-7,b-3+bob,14,1,'#8a96a8');R(x-3,b-12+bob,6,5,'#7bdff2');Rh(x-2,b-11+bob,2,1,'#e6fbff');
  R(x-5,b-2,3,2,'#5a6476');R(x+2,b-2,3,2,'#5a6476');
  R(x-6,b-28+bob,12,10,'#dfe6f0');R(x-6,b-28+bob,12,1,'#ffffff');R(x-5,b-25+bob,10,4,'#0a1424');
  if(blink){R(x-4,b-23+bob,3,1,'#7bdff2');R(x+1,b-23+bob,3,1,'#7bdff2')}else{R(x-4,b-24+bob,3,2,'#7bdff2');R(x+1,b-24+bob,3,2,'#7bdff2')}
  R(x,b-32+bob,1,4,'#8a96a8');R(x-1,b-34+bob,3,2,Math.sin(t*6)>0?'#ff5a5a':'#7a2a2a');
  // santa hat
  R(x-6,b-30+bob,12,2,'#f5f3ef');R(x-4,b-33+bob,9,3,'#c62a3a');R(x+3,b-35+bob,4,2,'#c62a3a');R(x+6,b-36+bob,3,3,'#f5f3ef');
  // arms (one waves)
  R(x-10,b-14+bob,3,8,'#a9b4c4');if(wave){const k=Math.floor(t*8)%2;R(x+7,b-22+bob-k,3,8,'#a9b4c4');R(x+7+k,b-24+bob-k,3,2,'#c9d3e0')}else R(x+7,b-14+bob,3,8,'#a9b4c4')}
const AIFURN=[...stdSofa('#2a5a7a','#1a3a5a','#4a8ab0'),stdTree(),stdPoufs('#7bdff2','#b388ff'),
  {y:200,draw:t=>robot(t)},
  // 3D printer printing a tiny tree
  {y:141,draw:t=>{R(208,124,24,3,'#3a4a66');R(210,127,2,14,'#1a2234');R(228,127,2,14,'#1a2234');R(210,104,20,20,'#1a2234');R(211,105,18,18,'#0e1626');
    const p=(t%8)/8,hh=Math.floor(p*10);for(let r=0;r<hh;r++){const w=Math.max(1,Math.floor((10-r)*.6));R(220-w,121-r,w*2,1,'#6fdc8c')}R(212+((t*20)%16),110,4,2,'#c9d3e0');R(219,112,2,121-hh-112,'#7bdff2')}}];

/* ======================= Reputation: hall of fame ======================= */
function stars5(x,y,c){for(let i=0;i<5;i++){const sx=x+i*6;R(sx+1,y,1,1,c);R(sx,y+1,3,1,c);R(sx,y+2,1,1,c);R(sx+2,y+2,1,1,c)}}
function repBG(h,t){shell(PAL.velvet,t);
  roomWindow(86,40,58,48,'#c9a24e',t);
  // gold tinsel swags
  for(let x=72;x<312;x+=24)for(let k=0;k<24;k++){const y=30+Math.round(5*Math.sin(k/24*Math.PI));Rh(x+k,y,1,1,(k+x)%3?'#f0c64a':'#fff1b0')}
  // framed 5-star reviews
  for(const [fx,fy] of [[158,64],[204,64],[158,88],[204,88]]){depthBack(fx,fy,42,20,3,'#6a4a1a','#a8862a');R(fx,fy,42,20,'#c9a24e');R(fx+1,fy+1,40,18,'#8a6a2a');R(fx+2,fy+2,38,16,'#f6efd8');stars5(fx+5,fy+4,'#f0c64a');R(fx+5,fy+10,28,1,'#b8a888');R(fx+5,fy+13,20,1,'#b8a888')}
  // reading nook in the back-right corner: bookcases on the back and the right wall
  backBookcase(262,46,40,80,4,31,'#5a2a30');
  sideBookcase(313,336,7,{seed:41,wood:'#5a2a30'});
  // Matthew's theatre poster on the left wall (an invented play: skull, masks, gold lines)
  wallPic(50,68,.14,.42,'#c9a24e',(x,y,hh)=>{R(x,y,1,hh,'#5a0e18');const u=(x-50)/18;R(x,y+2,1,2,'#f0c64a');R(x,y+hh-4,1,1,'#f0c64a');R(x,y+hh-6,1,1,'#f0c64a');
    if(u>.3&&u<.7){const m=Math.round(hh*.42);R(x,y+m-3,1,6,'#f2efe8');if(u>.4&&u<.5||u>.55&&u<.65)R(x,y+m-1,1,2,'#1b1424')}},3);
  // trophies on the left wall shelf
  wallBox(38,68,.5,.52,9,{front:'#7a3a40',end:'#3a1218',tb:'#9a5a50'});
  for(const [x0,v,c] of [[44,.5,'#f0c64a'],[54,.49,'#c9ccd2'],[62,.48,'#c87a3a']]){const y=Math.round(wy(x0,.5)),x=Math.round(x0+sideOff(x0,5));R(x-2,y-6,5,4,c);R(x-3,y-6,1,2,c);R(x+3,y-6,1,2,c);R(x,y-2,1,2,c);R(x-1,y-1,3,1,c);Rh(x-1,y-5,1,1,'#ffffff')}
  // red carpet towards the sofa
  for(let y=150;y<214;y++){const u=(y-150)/64,cx=lerp(150,120,u),w=lerp(20,40,u);R(cx-w/2,y,w,1,'#a8202a');R(cx-w/2,y,1,1,'#f0c64a');R(cx+w/2-1,y,1,1,'#f0c64a')}
  fairy(t,'#ffe2a8')}
const REPFURN=[...stdSofa('#8a2a3a','#5a1a24','#b84a5a'),stdTree(236),stdPoufs('#f0c64a','#c86b8a'),
  {y:146,draw:t=>{plant(76,146,true)}},
  // Lily's reading nook: floor lamp, armchair (back, then arms over her)
  {y:149,draw:t=>floorLamp(306,160,t)},
  {y:150,draw:t=>armchairFront(284,-42,'#2f5a4a','#24463a','#3f7a62',false)},
  {y:163,draw:t=>armchairFront(284,-42,'#2f5a4a','#24463a','#3f7a62',true)},
  // Matthew's little stage, Sarah's diamond-painting table
  {y:199,draw:t=>stageBack(t)},
  {y:206,draw:t=>stageFront(t)},
  {y:212,draw:t=>mosaicTable(t)}];

/* ======================= Managers & TL: the planning loft ======================= */
const KANBAN=[['#f0c64a',0],['#ff8fd1',0],['#7bdff2',1],['#6fdc8c',1],['#f0c64a',2],['#b388ff',2],['#ff8fd1',2]];
function mgrBG(h,t){shell(PAL.lilac,t);
  roomWindow(86,40,58,48,'#4a4160',t);swag(80,150,34,5,'#1f5a3a',t);
  // kanban board: one sticky walks to "done" every few seconds
  depthBack(156,64,96,42,3,'#8a80a8','#c8c0dc');R(156,64,96,42,'#e9e6f2');R(156,64,96,2,'#b8b0d0');for(const cx of [188,220])R(cx,66,1,40,'#b8b0d0');
  for(let c=0;c<3;c++)R(160+c*32,68,24,2,['#e8414f','#f0c64a','#6fdc8c'][c]);
  const mv=Math.floor(t/3)%KANBAN.length,ph=(t%3)/3;
  KANBAN.forEach(([col,c],i)=>{const row=KANBAN.slice(0,i).filter(k=>k[1]===c).length;let x=162+c*32+(row%2)*12,y=74+Math.floor(row/2)*10;
    if(i===mv&&c<2){const nx=162+(c+1)*32+(row%2)*12;x=lerp(x,nx,ez(seg(ph,.2,.8)))}R(x,y,9,7,col);R(x,y,9,1,shade(col,.3));Rh(x+1,y+3,6,.5,'rgba(0,0,0,.25)')});
  // wall clock
  wallShadow(()=>disc(282,62,9,'#000'));
  {const cx=282,cy=62;disc(cx,cy,9,'#f2ead8');disc(cx,cy,9,'#4a4160');disc(cx,cy,8,'#f2ead8');const a=t*.5,m=t*.05;for(let k=0;k<6;k++)Rh(cx+Math.cos(a)*k,cy+Math.sin(a)*k,.5,.5,'#c62a3a');for(let k=0;k<5;k++)Rh(cx+Math.cos(m)*k,cy+Math.sin(m)*k,1,1,'#2a2440');R(cx,cy,1,1,'#2a2440')}
  // 2027 calendar on the right wall
  wallPic(326,360,.24,.56,'#4a4160',(x,y,hh,u)=>{R(x,y,1,hh,'#f6f2ea');R(x,y,1,Math.round(hh*.18),'#b388ff');if(u>.1&&u<.9)for(let k=0;k<4;k++)if((Math.floor(u*7)+k)%2)Rh(x,y+hh*(.3+k*.16),1,.5,'#b8b0d0');if(Math.abs(u-.3)<.06)Rh(x,y+hh*.35,1,1.5,'#e8414f')});
  stockRow(166,110,5);rug(196,182,72,15,'#5a4a80','#7a6aa0');fairy(t,'#e6d8ff')}
const MGRFURN=[...stdSofa('#6a5a8a','#4a3a6a','#8a7aaa'),stdTree(),stdPoufs('#b388ff','#f0c64a'),
  {y:146,draw:t=>plant(76,146,true)},
  // meeting table with laptops and coffee
  {y:178,draw:t=>{R(150,166,92,5,'#8a6446');R(150,166,92,1,'#b48660');R(154,171,3,12,'#5e3a20');R(235,171,3,12,'#5e3a20');
    for(const lx of [160,190,220]){R(lx,160,12,6,'#c9ccd2');R(lx+1,161,10,4,(Math.floor(t*2+lx)%3)?'#1d2b4a':'#2a4a7a');R(lx-1,166,14,1,'#8a8e96')}
    for(const cx of [178,208]){R(cx,162,4,4,'#f2efe8');for(let k=0;k<3;k++){const ph=(t*.6+k/3)%1;S.globalAlpha=.5*(1-ph);Rh(cx+2+Math.sin(ph*6),160-ph*8,.5,1,'#fff');S.globalAlpha=1}}}}];

/* ======================= Head of Support: the library office ======================= */
function headBG(h,t){shell(PAL.oak,t);
  roomWindow(86,40,58,48,'#2e1a0c',t);
  // bookcases: one against the left wall between the door and the corner, one on the back wall between the window and the fireplace
  sideBookcase(49,71,7,{seed:11,wood:'#6a4020'});
  backBookcase(150,42,42,84,4,21,'#6a4020');
  // big stone fireplace with garland, stockings and a crown above
  depthBack(204,70,92,58,10,'#4d4957','#8a8592');R(204,70,92,58,'#6b6676');for(let y=72;y<128;y+=6)for(let x=206+((y/6)%2)*6;x<294;x+=12)R(x,y,10,5,'#7a7585');depthBack(196,66,108,6,14,'#2e1a0c','#3a2210');R(196,66,108,6,'#4a2a18');R(196,66,108,1,'#7a4a28');
  R(220,88,60,40,'#1a0e08');for(let i=0;i<16;i++){const fx=224+((i*13)%52),fh=8+((Math.sin(t*9+i)*.5+.5)*20);R(fx,128-fh,4,fh,i%3?'#ff9a3c':'#ffd166')}
  S.globalAlpha=.16;disc(250,116,44,'#ffb347');S.globalAlpha=1;R(222,124,56,4,'#3a2a20');
  swag(196,304,70,4,'#1f5a3a',t);stockings(206,73,6,15);
  wallShadow(()=>sprite(["#..#..#","##.#.##","#######","#######",".......","#######"],{'#':'#000'},247,48));
  {const cx=250,cy=48;S.globalAlpha=.2;disc(cx,cy+4,14,'#ffd166');S.globalAlpha=1;sprite(["#..#..#","##.#.##","#######","#######",".......","#######"],{'#':'#f0c64a'},cx-3,cy);for(const [dx,c] of [[-1,'#e8414f'],[0+3,'#3a6fd0'],[5,'#6fdc8c']])R(cx+dx,cy+3,1,1,c)}
  plaque11();
  // globe and the "best team" cup on the mantel
  R(206,58,6,6,'#f0c64a');R(205,58,8,1,'#f0c64a');R(208,64,2,2,'#c9a24e');R(204,65,10,1,'#c9a24e');disc(292,60,5,'#3a6fd0');R(289,58,4,2,'#5aa86a');R(293,61,3,2,'#5aa86a');R(291,65,2,1,'#8a6446');
  rug(196,182,74,16,'#6a1a24','#a8862a');for(let a=0;a<6.28;a+=.5)Rh(196+Math.cos(a)*50,182+Math.sin(a)*10,1,1,'#c9a24e');fairy(t,'#ffe2a8')}
const HEADFURN=[...stdSofa('#6a3a20','#4a2410','#8a5a38'),{y:150,draw:t=>{const fx=curFx();xmasTree(322,150,70,t,fx.tree);gifts(314,150,fx.gifts)}},stdPoufs('#a8202a','#2e6a3a'),
  {y:146,draw:t=>plant(76,146,true)}];

/* ---------- light sources (when the lights are off) and clickable things ---------- */
const HOUSE_LIGHTS={
  gs:t=>[[205,82,28,'#4ea3f2',.35],[280,74,12,'#ff9a3c',.4],[292,118,24,'#ffcf6a',.5],[218,114,6,'#6fdc8c',.4]],
  ai:t=>[[204,84,30,'#7bdff2',.45],[261,100,14,'#6fdc8c',.35],[292,118,24,'#7bdff2',.45],[336,176,10,'#7bdff2',.5]],
  rep:t=>[[200,86,24,'#fff1b0',.25],[236,118,24,'#ffcf6a',.5],[307,100,26,'#ffcf6a',.55],[88,170,16,'#fff1b0',.3]],
  mgr:t=>[[204,85,30,'#e9e6f2',.25],[282,62,10,'#f2ead8',.3],[292,118,24,'#ffcf6a',.5],[196,160,16,'#9ab4ff',.3]],
  head:t=>[[250,112,40,'#ffb347',.65+.1*Math.sin(t*9)],[322,118,24,'#ffcf6a',.5],[250,52,12,'#ffd166',.35]]};
const HOUSE_CLICKS={
  gs:stdClicks([{box:[160,64,250,100],on:()=>{sfx.chime();say('Новий тікет із Японії 🗾',205,62)}},{box:[224,116,234,124],on:()=>{tone(1760,.6,'sine',.15);tone(2637,.5,'sine',.08,.02);say('Дзинь! 🛎️',229,112)}},{box:[262,64,298,84],on:()=>toggleLights()}]),
  ai:stdClicks([{box:[326,162,348,200],on:()=>{tone(880,.08,'square',.06);tone(1320,.1,'square',.06,.1);say('Біп-буп! Свят без багів 🤖',336,156)}},{box:[158,64,250,104],on:()=>toggleLights()},{box:[252,72,270,128],on:()=>{sfx.click();say('Сервери: все 🟢',261,68)}}]),
  rep:[{box:[84,38,148,94],on:()=>cycleWeather()},{gifts:[228,150]},{box:[156,62,248,110],on:()=>toggleLights()},{box:[298,88,316,160],on:()=>toggleLights()},{box:[60,156,118,166],on:()=>{sfx.chime();burst(88,162);say('🎭 Браво!',88,150)}}],
  mgr:stdClicks([{box:[156,64,252,106],on:()=>{sfx.click();say('Ще один тікет у «Готово» ✅',204,60)}},{box:[272,52,292,72],on:()=>{tone(1200,.05,'square',.05);tone(900,.05,'square',.05,.5);say('Стендап о 10:00!',282,48)}},{box:[326,60,362,120],on:()=>toggleLights()}]),
  head:[{box:[84,38,148,94],on:()=>cycleWeather()},{box:[296,80,348,139],on:()=>cycleTree()},{gifts:[314,150]},{box:[204,70,296,128],on:()=>toggleLights()},{box:[240,44,260,58],on:()=>{sfx.chime();burst(250,52);say('Найкраща команда підтримки 👑',250,40)}}]};

/* ---------- Head of Support: the "1+1" plaque and Vitaliia, who keeps telling everyone she worked there ---------- */
const GLYPH={'1':[".#.","##.",".#.",".#.","###"],'+':["...",".#.","###",".#.","..."]};
function plaque11(){const x=262,y=38,w=28,h=15;
  wallShadow(()=>R(x,y,w,h,'#000'));depthBack(x,y,w,h,2,'#0a1424','#2a3a5a');
  R(x,y,w,h,'#9e141b');R(x+1,y+1,w-2,h-2,'#e2242c');R(x+1,y+1,w-2,1,'#f0484f');R(x+1,y+h-2,w-2,1,'#c21a22'); // red like the TV channel logo
  let lx=x+3;for(const ch of '1+1'){const g=GLYPH[ch];for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(g[r][c]==='#')R(lx+c*2,y+3+r*2,2,2,'#ffffff');lx+=8}
  Rh(x+2,y+2,w-4,.5,'#ffffff33')}
const VITA_PHR=['А я, між іншим, працювала на 1+1! 📺','Колись на 1+1 у нас було так само весело!','Я ж казала, що працювала на 1+1?','На 1+1 такого б не допустили 😌'];
const VITA_WALK=[[120,188],[168,170],[238,192],[150,206],[204,184],[262,174],[112,172],[240,212]];
STATIONS.Vitaliia={house:'head',x:120,y:188,key:188,box:[112,158,128,188],
  roam(e,dt){if(e.vw==null){e.vw=0;e.vpause=T+2;e.vtalk=T+3}
    const p=VITA_WALK[e.vw];
    if(T<e.vpause){e.vmov=false}
    else if(hkWalk(e,{x:p[0],y:p[1]},dt,22)){e.vmov=false;e.vw=(e.vw+1+Math.floor(Math.random()*3))%VITA_WALK.length;e.vpause=T+1.5+Math.random()*2.5}
    else e.vmov=true;
    e.hmov=false;
    if(T>=e.vtalk){e.vtalk=T+7+Math.random()*5;e.vsay=T;speak('vita',pickOne(VITA_PHR),e.x,e.y-46,3.2)}},
  draw(e,t){const x=Math.round(e.x),y=Math.round(e.y),talking=T-(e.vsay||-9)<3.2;
    person(e.a,x,y,e.vmov?Math.floor(t*8+e.a.ph)%2:0,(e.dir||1)<0,2,e.vmov?'walk':talking?'give':'idle',t)}};

/* ---------- Head of Support: Nastya, the HR People Partner, at her desk (laptop with eNPS, CVs, 1:1 calendar, a mug) ---------- */
const HR={x:280,y:204};
const HR_PHR=['Як ти? Може, 1:1 за какао? ☕','Не забудьте пройти опитування eNPS 😉','Хто вже запланував відпустку? 🏖️','Подарунки від компанії вже в дорозі 🎁','Ви всі — неймовірні 💛','Нагадую: корпоратив у п’ятницю! 🎉','Онбордимо новеньких! 👋'];
function hrDesk(t){const x0=290,top=HR.y-14;
  S.globalAlpha=.3;R(x0-2,HR.y+1,50,3,'#000');S.globalAlpha=1;
  R(x0,top,46,4,'#efe9dd');R(x0,top,46,1,'#ffffff');R(x0,top+4,46,2,'#c9c1b2');R(x0+2,top+6,2,14,'#8a8172');R(x0+42,top+6,2,14,'#8a8172');R(x0+30,top+6,12,10,'#d8d1c2');R(x0+31,top+8,10,1,'#b9b09e');R(x0+31,top+12,10,1,'#b9b09e');
  // laptop: alternates between an eNPS chart going up and a list of CVs
  const lx=x0+6,ly=top-12,cv=Math.floor(t/4)%2;R(lx,ly,18,12,'#2a2a33');R(lx+1,ly+1,16,10,cv?'#f4f6fb':'#14243a');
  if(cv){for(let i=0;i<3;i++){R(lx+2,ly+2+i*3,2,2,['#f0b48a','#c98a65','#e8c29a'][i]);R(lx+5,ly+2+i*3,8,1,'#8a93a8');R(lx+5,ly+3+i*3,5,1,'#c2c8d6')}}
  else{for(let i=0;i<5;i++){const hh=2+i+Math.round(Math.sin(t*2+i)*.6);R(lx+2+i*3,ly+10-hh,2,hh,i===4?'#6fdc8c':'#7bdff2')}R(lx+2,ly+2,6,1,'#ffffff')}
  R(lx-2,ly+12,22,2,'#8a8f9c');R(lx-2,ly+12,22,1,'#b8bcc8');
  // mug with a heart + steam, stack of folders, 1:1 calendar
  R(x0+28,top-6,5,6,'#ffffff');R(x0+33,top-5,1,3,'#ffffff');R(x0+29,top-4,1,1,'#e8414f');R(x0+30,top-4,1,1,'#e8414f');R(x0+29,top-3,2,1,'#e8414f');
  for(let k=0;k<3;k++){const ph=(t*.6+k/3)%1;S.globalAlpha=.6*(1-ph);Rh(x0+30+Math.sin(ph*6+k),top-8-ph*8,.5,.5,'#ffffff')}S.globalAlpha=1;
  for(let i=0;i<4;i++)R(x0+36,top-2-i*2,9,2,['#f2c14e','#4ea3f2','#e8414f','#6fdc8c'][i]);
  R(x0+40,top-22,10,11,'#ffffff');R(x0+40,top-22,10,3,'#e8414f');R(x0+43,top-17,4,1,'#1a1430');R(x0+42,top-15,6,1,'#1a1430');R(x0+44,top-25,1,3,'#8a8172')}
HEADFURN.push({y:HR.y-.5,draw:hrDesk});
STATIONS.Nastya={house:'head',x:HR.x,y:HR.y,key:HR.y,box:[HR.x-8,HR.y-30,HR.x+8,HR.y],
  draw(e,t){const a=e.a,{x,y}=HR;if(e.hrT==null)e.hrT=T+2;
    if(T>=e.hrT){e.hrT=T+8+Math.random()*5;e.hrSay=T;speak('nastya',pickOne(HR_PHR),x,y-48,3.2)}
    const talking=T-(e.hrSay||-9)<3.2;
    R(x-6,y-4,14,3,'#3a4a6a');R(x-6,y-4,14,1,'#5a6a8e');R(x-8,y-18,3,15,'#3a4a6a');R(x,y-1,2,8,'#2a2a33');R(x-4,y+7,10,1,'#2a2a33');
    person(a,x,y,0,!talking?false:true,2,talking?'give':'type',t);R(x+4,y,2,8,'#2e2b45');R(x+4,y+8,4,2,'#141018')}};

/* ---------- Head of Support: Daryna, the HR Business Partner, by a flip-chart board hung on the right wall (growth chart / 9-box / team plan) ---------- */
const DAR={x:347,y:181},DAR_X0=357,DAR_X1=377,DAR_V0=.4,DAR_V1=.66;   // board: right-wall columns x0..x1, heights v0..v1
const DAR_PHR=['Обговоримо план розвитку команди? 📈','Performance review вже скоро 😉','Наймаємо! Є рекомендації? 🤝','Як там ваш PDP?','Цілі на 2027 — вже на фліпчарті ✨','Команда росте — і це видно на графіку 💛'];
// what is drawn on the page at (u across, w down), both 0..1; null = blank paper
function darInk(pg,u,w){
  if(pg===0){if(w>.08&&w<.13&&u>.1&&u<.55)return'#1a1430';                                    // title
    for(let i=0;i<4;i++){const l=.12+i*.2;if(u>=l&&u<l+.13&&w>.88-(.2+i*.16)&&w<.88)return['#7bdff2','#4ea3f2','#b388ff','#6fdc8c'][i]}
    if(w>=.88&&w<.91&&u>.06&&u<.94)return'#8a8172';return null}
  if(pg===1){if(u<.08||u>.92||w<.1||w>.9)return null;const i=Math.min(2,Math.floor((u-.08)/.28)),j=Math.min(2,Math.floor((w-.1)/.27)),
      gx=(u-.08)/.28-i,gy=(w-.1)/.27-j;if(gx>.86||gy>.86)return null;if(i===2&&j===0&&gx>.3&&gx<.6&&gy>.3&&gy<.6)return'#e8414f';
    return(i-j>=1)?'#6fdc8c':(i-j===0)?'#f2c14e':'#e3dccd'}
  if(w>.08&&w<.13&&u>.1&&u<.8)return'#1a1430';
  for(let k=0;k<3;k++){const r=.3+k*.22;if(w>r&&w<r+.08){if(u>.1&&u<.22)return'#6fdc8c';if(u>.3&&u<.88)return'#8a93a8'}}return null}
function darBoard(t){const pg=Math.floor(t/5)%3,x0=DAR_X0,x1=DAR_X1,v0=DAR_V0,v1=DAR_V1;
  // easel-style board: aluminium frame sticking out of the wall, paper pad on it
  wallBox(x0-1,x1+1,v0-.02,v1+.015,3,{front:'#9aa3b4',end:'#5a6272',tb:'#c8ceda'});
  wallBox(x0,x1,v0,v1,4,{shadow:false,faces:false,paint:(xs,a,b,u)=>{for(let y=a;y<b;y++){const w=(y-a)/(b-a),c=darInk(pg,u,w)||(y===a?'#ffffff':'#f7f4ec');R(xs,y,1,1,c)}}});
  wallBox(x0-1,x1+1,v0-.035,v0-.01,5,{shadow:false,front:'#3a3a48',end:'#22222c',tb:'#5a5a6a'});           // clip bar holding the pad
  wallBox(x0,x1,v1+.015,v1+.03,6,{front:'#c8ceda',end:'#7a8292',tb:'#e8ecf2'});                          // marker ledge
  const mx=Math.round(x0+3+sideOff(x0+3,6)),my=Math.round(wy(x0+3,v1+.012));R(mx-4,my-1,4,1,'#e8414f');R(mx-4,my-1,1,1,'#1a1430');  // a red marker on the ledge
  const mx2=Math.round(x0+8+sideOff(x0+8,6)),my2=Math.round(wy(x0+8,v1+.012));R(mx2-3,my2-1,4,1,'#4ea3f2')}
HEADFURN.push({y:0,draw:darBoard});                                                                        // on the wall: behind everyone

STATIONS.Daryna={house:'head',x:DAR.x,y:DAR.y,key:DAR.y,box:[DAR.x-8,DAR.y-30,DAR.x+8,DAR.y],
  draw(e,t){const a=e.a,{x,y}=DAR;if(e.dbT==null)e.dbT=T+4;
    if(T>=e.dbT){e.dbT=T+9+Math.random()*5;e.dbSay=T;speak('daryna',pickOne(DAR_PHR),x,y-48,3.2)}
    const talking=T-(e.dbSay||-9)<3.2;
    person(a,x,y,0,false,2,talking?'give':'idle',t)}};

/* ======================= Reputation corners: Lily reads, Sarah does diamond painting, Matthew plays Hamlet ======================= */
// front-facing armchair (the same shape as Ave's), dy shifts it up; arms=true draws only the arms (they go over the sitter)
function armchairFront(x,dy,c,cd,cl,arms){const Y=v=>v+dy;
  if(arms){for(const ax of [x-22,x+14]){R(ax,Y(178),8,24,c);R(ax,Y(177),8,2,cl);R(ax,Y(198),8,4,cd)}return}
  S.globalAlpha=.3;R(x-22,Y(202),44,3,'#000');S.globalAlpha=1;
  R(x-16,Y(166),32,24,c);R(x-14,Y(164),28,2,c);R(x-16,Y(166),32,1,cl);for(let i=0;i<4;i++)R(x-13+i*8,Y(169),1,18,cd);
  R(x-14,Y(188),28,8,cl);R(x-14,Y(188),28,1,shade(cl,.2));R(x-14,Y(196),28,6,cd);R(x-13,Y(202),3,3,'#2e1a10');R(x+10,Y(202),3,3,'#2e1a10')}
function floorLamp(x,base,t){const on=!fxOf(ROOM?ROOM.h.id:'rep').dark;
  R(x-5,base-2,12,2,'#2a2230');R(x,base-64,2,62,'#2a2230');Rh(x,base-64,.5,62,'#5a4a60');
  for(let r=0;r<8;r++){const w=4+Math.round(r*.6);R(x+1-w,base-72+r,w*2,1,r<2?'#f6d9a8':'#e9b97a')}R(x-4,base-64,10,1,'#fff1c8');
  if(on)glowCone(x+1,base-64,x+1,base-30,5,16,.12,'#fff1b0')}
// a lamp-lit corner: ringing phone on the armrest
function lilyPhone(x,y,t,ring){const s=ring?Math.round(Math.sin(t*40)):0;R(x+s,y,5,3,'#1d1d24');R(x+1+s,y,3,1,'#9fe7ff');
  if(ring&&Math.floor(t*6)%2){Rh(x-2,y-2,.5,2,'#ffffff');Rh(x+6,y-2,.5,2,'#ffffff');Rh(x-3,y-3,.5,3,'#ffffff');Rh(x+7,y-3,.5,3,'#ffffff')}}
const LILY_ANGRY=['Ні, я ж казала!','Ну скільки можна?!','Слухай уважно, пояснюю ще раз!','Не перебивай мене!','Я що, сама маю все робити?!'];
const LILY_READ=['📖 «Pride and Prejudice»… Oh, Mr. Darcy!','📖 Just one more chapter…','📖 «Jane Eyre» — what a twist!'];
// Sarah's diamond painting: 18×6 cells, a new sparkly cell every half second
const MOS_W=18,MOS_H=6;
function mosaicColor(c,r){const star=Math.abs(c-9)+Math.abs(r-2.5)*2<4;return star?'#f0c64a':['#2a4a9a','#4a3a9a','#8a3a8a','#c84a7a','#e8785a','#f0a050'][r]}
function mosaicTable(t){const x=298,y=196,e=ROOM&&ROOM.list.find(q=>q.a.name==='Sarah'&&!q.out&&q.seated&&q.st);
  const n=e?Math.floor((T-(e.mos0??(e.mos0=T)))/0.5)%(MOS_W*MOS_H+16):0;
  S.globalAlpha=.3;R(x+2,214,50,2,'#000');S.globalAlpha=1;
  R(x,y,52,8,'#c9a77a');R(x,y,52,1,'#e0c495');R(x,y+8,52,4,'#8a6a46');R(x+2,y+12,2,6,'#6a4a2e');R(x+48,y+12,2,6,'#6a4a2e');
  // canvas: done cells sparkle, the rest are pale with little number dots
  R(x+7,y+1,38,7,'#f2efe8');
  for(let r=0;r<MOS_H;r++)for(let c=0;c<MOS_W;c++){const i=r*MOS_W+c,cx=x+8+c*2,cy=y+1+r;
    if(i<n){R(cx,cy,2,1,mosaicColor(c,r));if(Math.sin(t*5+i*1.7)>.85)Rh(cx+.5,cy,.5,.5,'#ffffff')}else{R(cx,cy,2,1,'#dcd6cc');if((c+r)%3===0)Rh(cx+.5,cy+.25,.5,.5,'#9a948a')}}
  // the tray of diamonds and her hand with the pen moving to the next cell
  R(x+46,y+2,5,4,'#f2f2f2');for(let k=0;k<4;k++)Rh(x+46.5+(k%2)*2,y+2.5+(k>>1)*2,1,1,['#e8414f','#f0c64a','#7bdff2','#c86b8a'][k]);
  if(e){const i=Math.min(n,MOS_W*MOS_H-1),c=i%MOS_W,r=Math.floor(i/MOS_W),hx=x+8+c*2,hy=y+1+r,b=Math.round(Math.sin(t*10))*.5;
    Rh(hx+1,hy-6+b,.5,6,'#5a5a66');R(hx,hy-8+b,3,2,e.a.skin);Rh(hx+1,hy-.5+b,.5,.5,'#ffffff')}}
// Matthew's little stage: platform and the back of the curtains first, then the front frame
function stageBack(t){const x0=62,x1=116;
  glowCone(88,26,88,198,4,26,.07,'#fff1b0');
  R(x0,198,x1-x0,4,'#7a4a2a');R(x0,198,x1-x0,1,'#a8764a');for(let x=x0+6;x<x1;x+=9)R(x,199,1,3,'#5a3420');R(x0,202,x1-x0,6,'#4a2a18');R(x0,202,x1-x0,1,'#5a3420')}
function stageFront(t){const x0=62,x1=116;
  for(const cx of [x0,x1-7]){R(cx,160,7,42,'#a8202a');for(let k=1;k<7;k+=2)R(cx+k,160,1,42,'#7a1420');R(cx,200,7,2,'#6a1018')}
  R(x0,156,x1-x0,8,'#a8202a');R(x0,156,x1-x0,1,'#c83a40');for(let x=x0;x<x1;x+=2)R(x,164,1,2,'#f0c64a');
  // comedy and tragedy masks on the valance
  for(const [mx,happy,c] of [[80,1,'#f0c64a'],[92,0,'#c9ccd2']]){R(mx,157,6,6,c);R(mx+1,163,4,1,c);R(mx+1,159,1,1,'#1b1424');R(mx+4,159,1,1,'#1b1424');if(happy){R(mx+1,161,4,1,'#1b1424');R(mx+1,160,1,1,'#1b1424');R(mx+4,160,1,1,'#1b1424')}else{R(mx+1,161,4,1,'#1b1424');R(mx+1,162,1,1,'#1b1424');R(mx+4,162,1,1,'#1b1424')}}}
function skull(x,y){R(x,y,5,4,'#f2efe8');R(x+1,y+4,3,1,'#f2efe8');R(x+1,y+1,1,1,'#1b1424');R(x+3,y+1,1,1,'#1b1424');Rh(x+2,y+2.5,1,.5,'#1b1424');R(x+1,y+4,1,1,'#c9c4b8');R(x+3,y+4,1,1,'#c9c4b8');Rh(x,y,5,.5,'#ffffff')}
Object.assign(STATIONS,{
  Lily:{house:'rep',x:284,y:160,key:157,box:[276,118,292,156],
    draw(e,t){const a=e.a,x=284,sy=146;if(!e.lst){e.lst='read';e.lt=T;e.lnext=T+6+Math.random()*6}
      const u=T-e.lt;
      if(e.lst==='read'&&T>=e.lnext){e.lst=Math.random()<.5?'ring':'dial';e.lt=T;e.lsaid=0}
      else if(e.lst==='ring'&&u>1.8){e.lst='call';e.lt=T;e.lsaid=0}
      else if(e.lst==='dial'&&u>1.4){e.lst='call';e.lt=T;e.lsaid=0}
      else if(e.lst==='call'&&u>6.2){e.lst='read';e.lt=T;e.lnext=T+9+Math.random()*7;e.lread=(e.lread||0)+1;if(e.lread%2)speak('lily',pickOne(LILY_READ),x,sy-30,3.2)}
      const u2=T-e.lt;
      if(e.lst==='call'){if(e.lsaid===0&&u2>.4){e.lsaid=1;speak('lily',pickOne(LILY_ANGRY),x,sy-30,2.6)}if(e.lsaid===1&&u2>3.3){e.lsaid=2;speak('lily',pickOne(LILY_ANGRY),x,sy-30,2.6)}}
      const act=e.lst==='call'||e.lst==='dial'?'phone':'read';
      personFront(a,x,sy,t,act);
      if(e.lst==='read'){// English novel: cover with tiny "EN" title lines
        R(x-4,sy-12,8,5,'#2a4a7a');R(x-3,sy-11,6,1,'#f0c64a');Rh(x-3,sy-9,4,.5,'#f2efe8');if(Math.floor(t*.3)%7===0)Rh(x-1,sy-12,1,5,'#f2efe8')}
      if(e.lst==='dial')bubble(x-3,sy-34,'dots');
      if(e.lst!=='call'&&e.lst!=='dial')lilyPhone(x+15,sy-9,t,e.lst==='ring')}},
  Sarah:{house:'rep',x:324,y:194,key:193,box:[316,164,332,192],
    draw(e,t){R(316,186,16,10,'#6a3a30');R(316,186,16,1,'#8a5a48');personFront(e.a,324,197,t,null)}},
  Matthew:{house:'rep',x:88,y:200,key:200.5,box:[81,170,95,200],
    draw(e,t){const a=e.a,x=88,y=200;if(e.mT==null)e.mT=T;const cyc=(T-e.mT)%9,drama=cyc>5.8;
      if(drama&&!e.mSaid){e.mSaid=1;speak('matthew','Бути чи не бути? 💀',x,y-44,3)}if(!drama)e.mSaid=0;
      person(a,x,y,0,false,2,drama?'thumb':'give',t);
      if(drama)skull(x+4,y-33+Math.round(Math.sin(t*3))*.5);else skull(x+12,y-25)}}});
