/* Rooms: the CX room — a cozy night music lounge (teal walls, wood slats, green neon, lanterns, vinyl, a giant cola can). */
'use strict';

/* ---------- the giant "Cola Zero" can Bobert sits on (generic design, no real logo) ---------- */
const CAN={x:293,base:200,top:158,r:15};
function giantCan(t){const {x,base,top,r}=CAN;
  // floor shadow
  S.globalAlpha=.35;for(let k=0;k<4;k++){const w=Math.round((r+4)*Math.sqrt(1-(k/4)**2));R(x-w,base-1+k*.5,w*2,1,'#000000')}S.globalAlpha=1;
  // body with cylinder shading
  for(let dx=-r;dx<=r;dx++){const u=(dx+r)/(2*r),c=u<.12||u>.9?'#0b0b0b':u>.22&&u<.32?'#3c3c3c':u>.18&&u<.36?'#262626':'#161616';R(x+dx,top+2,1,base-top-4,c)}
  // blue wave band
  for(let dx=-r;dx<=r;dx++){const y=top+28+Math.round(2*Math.sin(dx*.32));R(x+dx,y,1,3,'#1f5fd0');R(x+dx,y,1,1,'#5aa0ff')}
  // PEPSI ZERO lettering
  signText('PEPSI',x-10,top+15,'#f2f2f2',19,5,700);signText('ZERO',x-8,top+21,'#f2f2f2',15,5,700)
  // silver lid with a tab, silver bottom rim
  for(let k=-3;k<=3;k++){const w=Math.round(r*Math.sqrt(1-(k/3.5)**2));R(x-w,top+1+k*.5,w*2,1,k<0?'#dfe3ea':'#b9bec6')}
  R(x-r,top+2,2*r,1,'#8a9098');R(x-3,top,5,2,'#9aa0a8');R(x-2,top,3,1,'#cfd4db');
  for(let dx=-r;dx<=r;dx++){const yy=base-2+Math.round(1.2*Math.sqrt(Math.max(0,1-(dx/r)**2)));R(x+dx,base-3,1,yy-(base-3)+1,'#a9aeb6')}
  // condensation drops (fine)
  for(const [dx,dy] of [[-7,6],[-4,14],[5,10],[8,26],[-9,25],[2,29],[-2,3]]){Rh(x+dx,top+dy,.5,1,'rgba(255,255,255,.55)');Rh(x+dx,top+dy+1,.5,.5,'rgba(255,255,255,.3)')}}

/* ---------- CX room ---------- */
const CXSEATS=[{x:174,sy:152,key:160,back:1},{x:202,sy:152,key:160,back:1},{x:230,sy:152,key:160,back:1},{x:140,sy:196,key:207,side:1,face:1},{x:186,sy:196,key:207,side:1,face:-1}];
const NEONCX={C:["####","#...","#...","#...","####"],X:["#..#",".##.",".##.",".##.","#..#"]};
function cxBG(h,t){
  cxShakeStart(t);
  shell(PAL.teal,t);
  // LED strip under the ceiling (modes, beat flashes: cx-interactive.js), the disco ball parked under the ceiling
  cxLED(t);
  // window with a light curtain of fairy strands
  R(84,38,64,56,'#2a1a14');windowView(86,40,60,52,t,{trees:1,petals:cxLana()});cxSplat();R(115,40,2,52,'#2a1a14');R(86,64,60,2,'#2a1a14');depthBack(82,94,68,3,8,'#24363c','#5f8a90');R(82,94,68,3,'#3f5f66');
  for(let x=80;x<=152;x+=4){Rh(x,30,.5,70,'#3a3a2a');for(let y=34;y<100;y+=6){const on=cxCurtainOn(x,y,t);Rh(x-.25,y,1,1,on||'#5a4a30');if(on){S.globalAlpha=.25;Rh(x-1,y-.5,2.5,2,on);S.globalAlpha=1}}}
  if(typeof cxCurtainWord==='function')cxCurtainWord();
  for(let x=74;x<=158;x++){const y=30+Math.round(4*Math.sin((x-74)/84*Math.PI));R(x,y,1,3,'#1f5a3a');if(x%8===0)R(x,y+2,2,2,['#f0c64a','#6fdc8c','#e8414f'][(x/8|0)%3])}
  // wood slat accent wall
  for(let x=158;x<252;x+=4){R(x,28,3,100,(x/4)%2?'#6b4a32':'#74503a');R(x+3,28,1,100,'#2a1a10');Rh(x,28,.5,100,'#8a6446')}
  // neon "CX" (colour modes, glitch "2027", lilac while the Taylor-style piece plays): cx-interactive.js
  cxNeon(t);
  cxPoster(t);cxSocks(t);
  // hanging paper star lanterns
  CXLAN.forEach((l,i)=>{if(i>1)cxLantern(l,i,t)});   // the first two hang in front of the window: drawn over the curtains (CXFURN)
  cxBall(t);   // after the wood panel, so the panel never covers it
  // pictures on the side walls
  carsWall(t);
  cxFridge(t);
  cxRecordsWall(t);
  cxTurntable(t);
  cxPicture(t);
  rug(202,170,64,13,'#e9e0cc','#f6f0e2');for(let a=0;a<6.28;a+=.25)Rh(202+Math.cos(a)*63,170+Math.sin(a)*12.5,1,.5,'#d8cdb4');
  cxRaceTrack(t);
  S.globalAlpha=.1;R(0,0,W,5,'#000');S.globalAlpha=1}
function cxSpeaker(t){const x=252,top=104,base=146,on=fxOf('qc').music||(typeof vnAny==='function'&&vnAny())||cxAgo('bass',5)>=0;R(x,top,16,base-top,'#1d1d24');R(x,top,16,1,'#3a3a46');R(x+1,top+1,1,base-top-2,'#2a2a33');
  const p=on?Math.round((Math.sin(t*15)+1)*(cxAgo('bass',5)>=0?1.5:.6)):0;disc(x+8,top+9,4+p,'#0e0e12');disc(x+8,top+9,2,'#2a2a33');disc(x+8,top+26,5+p,'#0e0e12');disc(x+8,top+26,2,'#2a2a33');
  R(x+7,base-5,2,1,on?'#6fdc8c':'#2a4a3a');R(x+2,base,3,2,'#111');R(x+11,base,3,2,'#111');
  if(on)for(let k=0;k<5;k++){const ph=(t*.6+k/5)%1;S.globalAlpha=1-ph;const nx=x+8+Math.sin(ph*6+k)*6,ny=top-4-ph*30;R(nx,ny,2,2,'#6fdc8c');R(nx+2,ny-5,1,6,'#6fdc8c');R(nx+2,ny-5,3,1,'#6fdc8c')}S.globalAlpha=1}
/* ---------- TV with a sitcom marathon ---------- */
const PF={F:["###","#..","##.","#..","#.."],R:["##.","#.#","##.","#.#","#.#"],I:["###",".#.",".#.",".#.","###"],E:["###","#..","##.","#..","###"],N:["#.#","###","###","#.#","#.#"],D:["##.","#.#","#.#","#.#","##."],S:["###","#..","###","..#","###"],H:["#.#","#.#","###","#.#","#.#"],A:[".#.","#.#","###","#.#","#.#"]};
function ptext(str,x,y,c){str=String(str);signText(str,x,y,c,str.length*4-1)}   // readable Rubik in the old 3×5 box (PF stays for the bulb/sock lettering)
const TVX=170,TVY=78,TVW=64,TVH=36;
function tvScene(){return(Math.floor(T/4)+(fxOf('qc').ch||0))%4}
function tvScreen(t){if(cxTvOverride())return;const x=TVX,y=TVY,w=TVW,h=TVH,sc=tvScene(),fl=(T%4)<.12;
  if(sc===0){R(x,y,w,h,'#0d0d14');for(let i=0;i<14;i++)Rh(x+((i*29)%w),y+((i*17+T*6)%h),.5,.5,'#3a3a5a');ptext('FRIENDS',x+18,y+13,'#ffffff');
    for(let i=0;i<7;i++)Rh(x+18+i*4+1,y+20,1,1,['#e8414f','#f0c64a','#3a6fd0','#e8414f','#6fdc8c','#f0c64a','#3a6fd0'][i])}
  else if(sc===1){ // cosy café: snowy window, two mugs, two people chatting
    R(x,y,w,h,'#6a4026');R(x,y+h-9,w,9,'#4a2a18');R(x+4,y+3,22,15,'#1a2450');for(let i=0;i<10;i++)Rh(x+5+((i*7+T*3)%20),y+4+((i*5+T*8)%13),.5,.5,'#ffffff');R(x+4,y+10,22,1,'#3e2415');R(x+14,y+3,1,15,'#3e2415');
    for(const [px,c] of [[36,'#c86b8a'],[50,'#3a6fd0']]){disc(x+px,y+16,3,'#e8b08a');R(x+px-3,y+13,7,2,c==='#c86b8a'?'#5a3a22':'#2a1d14');R(x+px-4,y+20,9,7,c)}
    for(const px of [41,46]){R(x+px,y+h-12,3,3,'#f2efe8');Rh(x+px+1,y+h-14-((T*4)%2),.5,1.5,'#ffffff')}
    if(Math.floor(T*2)%2)R(x+30,y+6,6,4,'#ffffff')}
  else if(sc===2){ // living room: friends on a couch laughing
    R(x,y,w,h,'#3a5a7a');R(x,y+h-8,w,8,'#5a3a2a');R(x+6,y+4,10,12,'#e9dcc3');R(x+48,y+5,10,8,'#f0c64a');
    R(x+10,y+18,44,10,'#8a3a3a');R(x+10,y+16,44,3,'#a64a4a');const bob=Math.floor(T*5)%2;
    [[18,'#5a3a22','#e8414f'],[28,'#e0c08a','#3a6fd0'],[38,'#1a1414','#6fdc8c'],[47,'#a0522d','#f0c64a']].forEach(([px,hc,cc],i)=>{const b=(bob+i)%2;disc(x+px,y+12-b,3,'#e8b08a');R(x+px-3,y+8-b,7,2,hc);R(x+px-3,y+15-b,7,5,cc)});
    ptext('HA HA',x+20,y+1,'#ffffff')}
  else{ // city at night
    R(x,y,w,h,'#141c44');for(let i=0;i<9;i++){const bx=x+i*7,bh=10+((i*13)%18);R(bx,y+h-bh,6,bh,'#0a0f24');for(let k=0;k<bh-3;k+=3)for(let j=1;j<5;j+=2)if((i*7+k+j)%3)Rh(bx+j,y+h-bh+2+k,1,1,(i+k)%4?'#ffd98a':'#9ab4ff')}
    disc(x+w-10,y+8,3,'#f4edcf');for(let i=0;i<12;i++)Rh(x+((i*23+T*4)%w),y+((i*11+T*10)%h),.5,.5,'#ffffff')}
  if(fl){S.globalAlpha=.5;R(x,y,w,h,'#ffffff');S.globalAlpha=1}
  // screen glare
  S.globalAlpha=.08;for(let k=0;k<10;k++)Rh(x+4+k,y+1+k,.5,1,'#ffffff');S.globalAlpha=1}
function tvSet(t){R(158,116,88,12,'#3a2618');R(158,116,88,1,'#8a6446');R(160,128,3,2,'#1a1008');R(241,128,3,2,'#1a1008');R(196,119,14,6,'#2a1a10');
  for(let i=0;i<4;i++){disc(166+i*4,113,3,'#111111');disc(166+i*4,113,1,['#e8414f','#f0c64a','#6fdc8c','#b388ff'][i])}
  for(const cx of [228,234]){R(cx,110,3,6,'#f2ead8');const fl=Math.sin(t*12+cx)>0?1:0;R(cx+1,107-fl,1,2+fl,'#ffb347');S.globalAlpha=.15;disc(cx+1,108,4,'#ffcf6a');S.globalAlpha=1}
  depthBack(TVX-3,TVY-3,TVW+6,TVH+6,6,'#0a0a0e','#22222a');R(TVX-3,TVY-3,TVW+6,TVH+6,'#111116');R(TVX-3,TVY-3,TVW+6,1,'#33333d');R(200,TVY+TVH+3,6,3,'#111116');R(194,TVY+TVH+6,18,2,'#1a1a20');
  tvScreen(t);S.globalAlpha=.12;disc(202,96,40,'#9ab4ff');S.globalAlpha=1}
/* ---------- the TV sofa, seen from behind (drawn in front of the people sitting on it) ---------- */
function tvSofaBack(){const x0=150,x1=254;cxSofaCushions();   // the cushions sit on the seat, the backrest hides their lower half
  R(x0,150,x1-x0,16,'#2f6a62');R(x0,150,x1-x0,1,'#4a8a80');R(x0,165,x1-x0,2,'#1f4a44');for(let k=1;k<3;k++)R(x0+k*(x1-x0)/3,151,1,14,'#285a54');
  R(x0-8,156,9,14,'#285a54');R(x1-1,156,9,14,'#285a54');R(x0-8,156,9,1,'#3f7a70');R(x1-1,156,9,1,'#3f7a70');R(x0-6,170,3,2,'#111');R(x1+3,170,3,2,'#111');
}
/* ---------- Ashley's paint-by-numbers ---------- */
function pbnRegion(cx,cy){const d=Math.hypot(cx-22,cy-4);if(d<2.6)return 7;
  const m=Math.max(7-Math.abs(cx-8)*.9,6-Math.abs(cx-18)*.8);if(cy<10&&cy>=10-m)return cy<10-m+2?3:2;if(cy<10)return 1;
  for(const tx of [3,7])if(cy>=12&&Math.abs(cx-tx)<=(cy-12)*.6+.5)return 5;if(cy>=11&&cy<=13&&cx>12)return 4;return 6}
const PBN_COL=['','#8fc4f0','#7a6aa8','#eef4ff','#3a6fd0','#2e7a4e','#dfe6f7','#ffd166'];
const PBN_ORDER=[1,2,3,4,5,6,7];
// the four canvases Ashley can paint (2 clicks on her table start a new one): mountains, a Christmas tree, a cat, a snowman
const PBN_D=[{reg:pbnRegion,col:PBN_COL},
  {reg:(cx,cy)=>{if(Math.hypot(cx-14,cy-1.5)<1.6)return 4;if(Math.hypot(cx-4,cy-3)<2.2)return 7;if(cy>=15)return 5;if(cy>=13&&Math.abs(cx-14)<=1)return 3;
    if(cy>=3&&cy<13&&Math.abs(cx-14)<=(cy-3)*.6+.6)return(cx*5+cy*3)%9===0?6:2;return 1},col:['','#1a2450','#2e7a4e','#7a4a2a','#ffd166','#eef4ff','#e8414f','#f4edcf']},
  {reg:(cx,cy)=>{if(cy>=15)return 5;if((cx===13||cx===15)&&cy===6)return 4;if(cx===14&&cy===7)return 7;
    if(cy>=2&&cy<=4&&(Math.abs(cx-11.5)<=(cy-2)*.6+.3||Math.abs(cx-16.5)<=(cy-2)*.6+.3))return 3;if(Math.hypot(cx-14,(cy-6)*1.1)<3.6)return 2;
    if(Math.hypot((cx-15)/7,(cy-11.5)/3.6)<1)return cx%3===0?6:2;if(cx>=21&&cx<=23&&cy>=6&&cy<=12)return 6;return 1},col:['','#c9b8f0','#f08a24','#ff8fd1','#2fa85a','#3a6fd0','#c8641a','#e8414f']},
  {reg:(cx,cy)=>{if((cx===13||cx===15)&&cy===5||cx===14&&(cy===11||cy===13))return 7;if(cy===6&&(cx===15||cx===16))return 4;if(cy===8&&Math.abs(cx-14)<=3)return 6;
    if(cy>=1&&cy<=3&&Math.abs(cx-14)<=2||cy===3&&Math.abs(cx-14)<=3)return 3;if(Math.hypot(cx-14,cy-6)<2.8||Math.hypot(cx-14,(cy-12)*1.1)<4.3)return 2;if(cy>=15)return 5;return 1},
    col:['','#6fa8e0','#ffffff','#1a1414','#f08a24','#dfe6f7','#e8414f','#2a2a33']}];
const pbnD=()=>PBN_D[(typeof cxf==='function'&&cxf().pbn)||0];
function pbnState(){{const o=typeof cxPbnOverride==='function'?cxPbnOverride():null;if(o)return o}if(!ROOM||!ROOM.pbnT)return{done:0,cur:1,frac:0};const u=(T-ROOM.pbnT)%(PBN_ORDER.length*1.8+4),k=Math.floor(u/1.8);return{done:Math.min(k,PBN_ORDER.length),cur:PBN_ORDER[Math.min(k,PBN_ORDER.length-1)],frac:(u%1.8)/1.8,fin:k>=PBN_ORDER.length}}
function pbnCanvas(){const x0=78,y0=181.5,st=pbnState(),painted=new Set(PBN_ORDER.slice(0,st.done)),cell=(cx,cy)=>[x0+cx+cy*.4,y0+cy*.5];
  R(x0-1,y0-.5,30,10,'#8a6446');
  for(let cy=0;cy<18;cy++)for(let cx=0;cx<28;cx++){const D=pbnD(),r=D.reg(cx,cy),[px,py]=cell(cx,cy);
    const half=ROOM&&ROOM.seated&&ROOM.seated.has('Ashley')&&r===st.cur&&!st.fin&&((cx*7+cy*13)%10)/10<st.frac;
    if(painted.has(r)||half)Rh(px,py,1,.5,D.col[r]);else{Rh(px,py,1,.5,'#fbfbf6');const edge=D.reg(cx+1,cy)!==r||D.reg(cx,cy+1)!==r;if(edge)Rh(px,py,.5,.5,'#a8a8b4');else if((cx*7+cy*3)%13===0)Rh(px+.25,py,.5,.5,'#6a6a78')}}
  return{cell,st}}
function paintTable(t){R(70,180,52,10,'#c9a77a');R(70,180,52,1,'#e0c495');R(70,190,52,2,'#8a6a46');R(72,192,2,12,'#6a4a2e');R(118,192,2,12,'#6a4a2e');
  const lifted=typeof cxCanvasLifted==='function'&&cxCanvasLifted(),{cell,st}=lifted?{cell:null,st:pbnState()}:pbnCanvas();   // the canvas is in Ashley's hands while she shows it
  for(let i=0;i<4;i++){const c=pbnD().col[[1,2,5,7][i]];R(110+(i%2)*5,182+Math.floor(i/2)*4,4,3,'#f2ead8');R(110+(i%2)*5,182+Math.floor(i/2)*4,4,1,c)}
  R(72,183,2,6,'#e0c495');R(72,182,2,1,'#c86b8a');
  return{cell,st}}
const ASH={x:60,y:194};
function ashleyAt(e,t){const a=e.a,{x,y}=ASH;if(!ROOM.pbnT)ROOM.pbnT=T;
  if(typeof cxAshleyLift==='function'&&cxAshleyLift(e,t))return;   // turned to us, holding the finished canvas up (cx-interactive.js)
  R(x-6,y-4,14,3,'#6a5a8a');R(x-6,y-4,14,1,'#8a7aae');R(x,y-1,2,10,'#3a3050');R(x-4,y+9,10,1,'#3a3050');
  person(a,x,y,0,false,2,'type',t);R(x+4,y,2,8,PANTS2(a));R(x+4,y+8,4,2,SHOE(a));
  // brush from the hand to the region being painted
  const st=pbnState();if(!st.fin){let cx=0,cy=0,best=1e9;const seed=Math.floor(T*(st.fast?12:1.5));for(let k=0;k<40;k++){const qx=(seed*7+k*11)%28,qy=(seed*3+k*5)%18;if(pbnD().reg(qx,qy)===st.cur){cx=qx;cy=qy;break}}
    const tx=78+cx+cy*.4,ty=181.5+cy*.5,hx=x+12,hy=y-8;for(let i=0;i<=12;i++){const v=i/12;Rh(lerp(hx,tx,v),lerp(hy,ty-4,v)-Math.sin(v*Math.PI)*2,.5,.5,i>9?'#3a2a20':'#c9a26a')}Rh(tx-.5,ty-.5,1.5,1,pbnD().col[st.cur])}
  else if(Math.floor(T*2)%2)bubble(x-3,y-44,'heart')}
/* ---------- collectible toy cars: a shelf unit mounted along the right wall ---------- */
const CAR_COL=['#e8414f','#3a6fd0','#f0c64a','#6fdc8c','#ff8fd1','#f08a24','#7bdff2','#b388ff','#f5f3ef','#2a2a33','#e8414f','#3a6fd0','#6fdc8c','#f0c64a','#ff8fd1'];
Object.assign(PF,{O:["###","#.#","#.#","#.#","###"],T:["###",".#.",".#.",".#.",".#."],W:["#.#","#.#","###","###","#.#"],L:["#..","#..","#..","#..","###"]});
function carsWall(t){const X0=322,X1=372,V0=.30,V1=.73,SH=[.41,.52,.63,.73],D=10;
  // back panel on the wall, then the cabinet's side/top boards sticking out of the wall
  for(let x=X0;x<=X1;x++){const a=Math.round(wy(x,V0)),b=Math.round(wy(x,V1));R(x,a,1,b-a,'#13202a')}
  wallBox(X0,X1,V0,V1,D,{end:'#3a2618',tb:'#4a3020'});
  // shelves: real boards with a top face, cars standing on them
  SH.forEach((v,r)=>{wallBox(X0,X1,v,v+.012,D,{shadow:false,front:'#8a6446',end:'#5a3a20',tb:'#b48660'});
    for(let k=0;k<5;k++){if(cxCarHidden(r,k))continue;const cx=X0+3+k*9.5,col=CAR_COL[(r*5+k)%CAR_COL.length],hop=cxCarHop(r,k);
      for(let i=0;i<7;i++){const x0=cx+i,x=Math.round(x0+sideOff(x0,6)),yb=Math.round(wy(x0,v))-1-hop;R(x,yb-3,1,2,col);if(i>1&&i<5)R(x,yb-4,1,1,col);if(i>1&&i<4)Rh(x,yb-4,1,.5,'#bfe6ff');if(i===1||i===5){R(x,yb-1,1,1,'#111111');Rh(x,yb-1,.5,.5,'#c9ccd2')}}}});
  // cabinet frame on the front, glass with reflections
  for(let x=X0;x<=X1;x++){const xs=Math.round(x+sideOff(x,D));R(xs,Math.round(wy(x,V0)),1,1,'#3a2618');R(xs,Math.round(wy(x,V1)),1,1,'#3a2618')}
  {const xs=Math.round(X0+sideOff(X0,D));R(xs,Math.round(wy(X0,V0)),1,Math.round(wy(X0,V1)-wy(X0,V0)),'#3a2618')}
  S.globalAlpha=.13;for(let x=X0+4;x<X1;x+=11)for(let k=0;k<8;k++){const x0=x+k*.6;Rh(x0+sideOff(x0,D),wy(x0,V0+.02+k*.04),.5,2,'#ffffff')}S.globalAlpha=1;
  // HOT WHEELS sign on top of the cabinet
  // HOT WHEELS sign on top of the cabinet: one word on a dark plate, slanted along the wall (whole word reads, not letter by letter)
  {const x0=X0+1,x1=X1-1,ya=wy(x0,.205),slope=(wy(x1,.205)-ya)/(x1-x0),w=x1-x0;
   S.save();S.translate(x0,ya);S.transform(1,slope,0,1,0,0);
   wallShadow(()=>R(0,-1,w,9,'#000'));R(0,-1,w,9,'#2a1208');R(0,-1,w,1,'#5a2a12');R(0,7,w,1,'#140804');
   signText('HOT WHEELS',1,.5,'#ff8a2a',w-2,6,700);S.restore()}
  S.globalAlpha=.1;disc(340,Math.round(wy(347,.25))+2,12,'#ff9a3c');S.globalAlpha=1}
/* paper star lantern (22.12: the two over the window go in front of the curtains and the rod) */
function cxLantern([lx0,ly],i,t){const lx=lx0+cxLanSwing(i),fl=cxLanFlash(i);Rh(lx,yc(lx0),.5,ly-yc(lx0),'#5a5a4a');const g=.8+.2*Math.sin(t*1.7+lx0)+fl*1.2;S.globalAlpha=.18*g;disc(lx,ly+4,8,'#ffcf6a');S.globalAlpha=1;
    R(lx-1,ly,3,9,'#ffe2a0');R(lx-3,ly+3,7,3,'#ffe2a0');R(lx-2,ly+1,5,7,'#ffd27a');R(lx,ly-1,1,11,'#ffe9b8');Rh(lx-.5,ly+3.5,1,1,'#ffffff');if(fl>0){S.globalAlpha=fl*.6;R(lx-3,ly,7,9,'#ffffff');S.globalAlpha=1}}
const CXFURN=[
  {y:103,draw:t=>{cxLantern(CXLAN[0],0,t);cxLantern(CXLAN[1],1,t)}},
  {y:128,draw:t=>tvSet(t)},
  {y:166,draw:t=>tvSofaBack()},
  {y:190,draw:t=>{paintTable(t);cxJar(t)}},
  {y:146,draw:t=>cxSpeaker(t)},
  {y:1,draw:()=>cxDoorFX()},
  {y:150,draw:t=>{const fx=curFx();xmasTree(292,150,66,t,fx.tree);gifts(284,150,fx.gifts)}},
  {y:138.5,draw:t=>cxPlant(t)},
  {y:131,draw:t=>{pilatesMat();cxSlosh()}},
  {y:196,draw:t=>{giantCan(t);cxFoam()}},
  {y:206.5,draw:()=>{cxPouf(0);cxPouf(1)}},
  {y:186.5,draw:()=>cxPouf(2)},
  {y:149,draw:t=>cxGuitar(t)},
  {get y(){return cxRaceCarY(0)},draw:()=>cxRaceCar(0)},
  {get y(){return cxRaceCarY(1)},draw:()=>cxRaceCar(1)},
  {y:168,draw:()=>cxRamp1()},
  {y:167,draw:()=>cxRamp2()},
  {get y(){return cxCarY()},draw:()=>cxCarDraw()}
];
// light sources that keep glowing when the lights are switched off
const CXLIGHTS=t=>{const L=[[274,56,22,cxNeonCol(t),.6],[96,40,10,'#ffcf6a',.5],[150,34,10,'#ffcf6a',.5],[236,36,10,'#ffcf6a',.5],[306,42,10,'#ffcf6a',.4],[292,118,24,'#ffcf6a',.5],[116,66,24,'#ffd98a',.3],[231,108,8,'#ffb347',.6],...(cxf().tvOff?[]:[[202,96,34,'#9ab4ff',.45]]),[347,98,12,'#ff9a3c',.3]];
  if(ROOM&&ROOM.seated&&ROOM.seated.has('Bobert'))L.push([CAN.x+4,CAN.top-10,6,'#9ab4ff',.4]);return cxLights(L)};

/* ---------- pilates mat under the window, record player cabinet against the wall by the door, vinyl above the door ---------- */
const MAT={y0:133,y1:145,xa0:102,xb0:146,xa1:98,xb1:150};
function pilatesMat(){const {y0,y1}=MAT;
  for(let y=y0;y<=y1;y++){const u=(y-y0)/(y1-y0),xa=Math.round(lerp(MAT.xa0,MAT.xa1,u)),xb=Math.round(lerp(MAT.xb0,MAT.xb1,u));R(xa,y,xb-xa,1,y===y0?'#ffc2da':y===y1?'#c8507e':'#f28ab2');R(xa,y,1,1,'#d8648f');R(xb-1,y,1,1,'#d8648f')}
  for(let y=y0+3;y<y1;y+=4){const u=(y-y0)/(y1-y0);Rh(lerp(MAT.xa0,MAT.xa1,u)+2,y,lerp(MAT.xb0,MAT.xb1,u)-lerp(MAT.xa0,MAT.xa1,u)-4,.5,'#ffb3cf')}
  R(152,y1-7,3,8,'#7bdff2');R(152,y1-8,3,1,'#f2f2f2');Rh(152.5,y1-5,.5,4,'#d8f6ff')}
// low cabinet standing flush against the left wall, from the door frame to the corner, with a record player on top
function cxTurntable(t){const on=fxOf('qc').music||(typeof vnPlaying==='function'&&vnPlaying('tt')),X0=49,X1=70;
  wallBox(X0,X1,.74,1,9,{front:'#8a6446',end:'#6a4a2e',tb:'#c9a77a',paint:(xs,a,b,u)=>{const m=Math.round((a+b)/2);if(u>.06&&u<.94){R(xs,a+2,1,1,'#a07a56');R(xs,m,1,1,'#6a4a2e');if(Math.abs(u-.5)<.06){R(xs,a+Math.round((m-a)/2),1,1,'#e0c495');R(xs,m+Math.round((b-m)/2),1,1,'#e0c495')}}}});
  wallBox(X0+3,X1-3,.7,.74,7,{shadow:false,front:'#2a2a33',end:'#1d1d24',tb:'#4a4a56'});
  // platter + record lying on top of the deck
  const cx=Math.round(60+sideOff(60,3.5)),cy=Math.round(wy(60,.7))-1;
  for(let k=-1;k<=1;k++){const w=Math.round(6*Math.sqrt(1-((k)/1.8)**2));R(cx-w,cy+k,w*2,1,'#151518')}Rh(cx-5,cy-1,10,.5,'#3a3a44');
  const lab=on?(cxSwift()?['#c79bff','#ffe3ff'][Math.floor(t*6)%2]:['#e8414f','#f0c64a'][Math.floor(t*4)%2]):'#e8414f';R(cx-1,cy,2,1,lab);if(on)Rh(cx-4+((t*14)%8),cy,.5,.5,'#6a6a76');
  R(cx+6,cy-5,1,5,'#cfd4db');R(cx+3,cy-5,4,1,'#cfd4db');R(cx+2,cy-4,2,1,'#9aa0a8');
  if(on)for(let k=0;k<3;k++){const ph=(t*.6+k/3)%1;S.globalAlpha=1-ph;const nx=cx-4+k*5+Math.sin(ph*6+k)*2,ny=cy-8-ph*16;R(nx,ny,2,2,'#ffd166');R(nx+2,ny-4,1,5,'#ffd166');S.globalAlpha=1}}
// vinyl records hung on the left wall above the door: grooves, a shine, a paper label with a hole
function cxRecordsWall(t){const labels=[['#e8414f','#ffb3b8'],['#b388ff','#ffe3ff'],['#f0c64a','#fff0b8']];   // the middle one is "TAYLOR'S VERSION" (tag below it)
  [20,32,44].forEach((xc,i)=>{const v=.19+cxRecWob(i),rv=9,hw=6,spin=typeof vnPlaying==='function'&&vnPlaying(i),lab=spin?VNMODES[VN.mode].lab:labels[i],sh=spin?(.8+t*5)%(Math.PI*2):.8;
    wallShadow(()=>{for(let dx=-hw;dx<=hw;dx++){const h=Math.round(rv*Math.sqrt(Math.max(0,1-(dx/(hw+.4))**2)));const c=Math.round(wy(xc+dx,v));R(xc+dx,c-h,1,h*2+1,'#000')}});
    for(let dx=-hw;dx<=hw;dx++){const c=wy(xc+dx,v);for(let dy=-rv;dy<=rv;dy++){const rr=Math.hypot(dx/(hw+.4),dy/(rv+.4));if(rr>1)continue;
      let col=rr>.93?'#2c2c33':rr<.08?'#3a2a20':rr<.36?(rr>.3?lab[1]:lab[0]):(Math.floor(rr*14)%2?'#141417':'#1d1d22');
      // shine: a light streak across the grooves
      if(rr>.4&&rr<.9){let da=Math.atan2(dy,dx*1.5)+sh;da=((da%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI;if(Math.abs(da)<.18)col='#4a4a55'}
      R(xc+dx,Math.round(c+dy),1,1,col)}}
    const c=Math.round(wy(xc,v));R(xc-1,c-2,3,1,shade(lab[0],-.25))});cxTVTag();if(typeof vnNotes==='function')vnNotes(t)}
/* ---------- Ashley does pilates when you click the pink mat ---------- */
function ashPilatesClick(){const e=ROOM&&ROOM.list.find(q=>q.a.name==='Ashley'&&!q.out&&q.st);
  if(!e){say('Ешлі зараз немає вдома 🧘‍♀️',124,128);return}
  if(e.ovr===ashPilates){e.pilEnd=true;return}
  if(!e.seated){say('Ешлі ще не дійшла 🙂',124,128);return}
  e.ovr=ashPilates;e.ovrDraw=drawPilates;e.pil='go';e.pilEnd=false;if(typeof sfx!=='undefined'&&sfx.chime)sfx.chime()}
function ashPilates(e,dt){
  if(e.pil==='go'){if(hkWalk(e,{x:100,y:147},dt,45)){e.pil='mat';e.pilT=T;speak('ashley','Час для пілатесу! 🧘‍♀️',124,104,2.6)}return}
  if(e.pil==='mat'){e.hmov=false;if(e.pilEnd||T-e.pilT>24){e.pil='back'}return}
  if(e.pil==='back'&&hkWalk(e,{x:e.st.x,y:e.st.y},dt,45)){e.ovr=null;e.ovrDraw=null;e.pil=null;e.hmov=false}}
function drawPilates(e,t){const x=Math.round(e.x),y=Math.round(e.y);
  if(e.pil!=='mat'){person(e.a,x,y,e.hmov?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?'walk':'idle',t);return}
  const u=T-e.pilT,ex=Math.floor(u/6)%3,k=(Math.sin(u*Math.PI*.8)+1)/2;
  const keep=OVR;OVR='#1b1424';FINE=true;for(const [ox,oy] of [[-.5,0],[.5,0],[0,-.5],[0,.5]])pilFigure(e.a,ex,k,ox,oy);FINE=false;OVR=keep;pilFigure(e.a,ex,k,0,0);
  if((u%4)<1.2)bubble(118,114,['smile','heart','thumb'][ex])}
// lying on the mat, head to the left; ex 0 = leg raises, 1 = bridge, 2 = "the hundred"
function pilFigure(a,ex,k,ox,oy){const X=x=>x+ox,Y=y=>y+oy,G=138,pants=PANTS2(a);
  const line=(x0,y0,x1,y1,c,w=2)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++){const v=n?i/n:0;R(Math.round(X(lerp(x0,x1,v))),Math.round(Y(lerp(y0,y1,v))),w,w,c)}};
  const hipY=ex===1?G-2-Math.round(k*5):G,headUp=ex===2?3:0;
  // torso from shoulders (110) to hips (122)
  line(110,G-headUp*.5,122,hipY,a.coat,4);
  // head
  R(X(103),Y(G-2-headUp),6,5,a.skin);R(X(102),Y(G-3-headUp),7,2,a.hair);R(X(102),Y(G-1-headUp),2,3,a.hair);R(X(105),Y(G-headUp),1,1,'#2a1d14');
  // arms
  if(ex===2){const p=Math.round(k*2);line(112,G-1,120,G-2-p,a.coat,2);R(X(121),Y(G-2-p),2,2,a.skin)}
  else{line(112,G+1,120,G+2,a.coat,2);R(X(121),Y(G+2),2,2,a.skin)}
  // legs
  if(ex===0){const th=k*1.3,lx=125+Math.cos(th)*13,ly=hipY-Math.sin(th)*13;line(123,hipY+1,lx,ly,pants,3);R(X(Math.round(lx)),Y(Math.round(ly)),3,2,SHOE(a))}
  else if(ex===1){line(123,hipY+1,131,G-6,pants,3);line(131,G-6,134,G+1,pants,3);R(X(133),Y(G+2),4,2,SHOE(a))}
  else{line(123,hipY+1,136,G-7,pants,3);R(X(136),Y(G-8),3,2,SHOE(a))}}
