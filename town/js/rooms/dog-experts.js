/* Rooms: the Dog Experts lo-fi room (background, furniture, seats). */
'use strict';
/* ---------- Dog Experts: lo-fi room ---------- */
const DOGSEATS=[{x:122,sy:134,key:148,cup:1},{x:156,sy:134,key:148,cup:1},{x:208,sy:196,key:207,side:1,face:1}];
function dogBG(h,t){
  shell(PAL.lofi,t);if(hdOn())layer('hdDogShell',hdDogShell);
  const on=ROOM&&ROOM.seated&&ROOM.seated.has('Ashlyn'),rd=ROOM&&ROOM.seated&&ROOM.seated.has('Ave');
  // window with a snowy night, curtains, pine garland, snowflake stickers
  R(84,38,64,56,'#2a1a14');windowView(86,40,60,52,t,{trees:1});
  R(115,40,2,52,'#2a1a14');R(86,64,60,2,'#2a1a14');depthBack(82,94,68,3,8,'#4a2e3c','#8a5a72');R(82,94,68,3,'#6b4558');
  for(const [fx,fy] of [[96,50],[124,78],[104,72],[140,62]]){R(fx-2,fy,5,1,'#ffffff');R(fx,fy-2,1,5,'#ffffff')}
  for(const [c0,dir] of [[76,1],[156,-1]])for(let y=34;y<100;y++){const sw=8+Math.round(Math.sin(y*.18)*1.5);R(dir>0?c0:c0-sw,y,sw,1,y%6<3?'#c86b8a':'#b45c7a')}R(74,32,84,2,'#3a2433');
  for(let x=74;x<=158;x++){const y=34+Math.round(5*Math.sin((x-74)/84*Math.PI));R(x,y,1,3,'#1f5a3a');R(x,y,1,1,'#2e7a4e');if(x%8===0)R(x,y+2,2,2,['#e8414f','#f0c64a','#7bdff2'][(x/8|0)%3])}
  for(const bx of [74,116,158]){R(bx-3,33,7,3,'#c62a3a');R(bx-1,36,1,3,'#c62a3a');R(bx+1,36,1,3,'#c62a3a')}
  R(90,84,8,6,'#a0522d');for(const [lx,ly] of [[92,78],[89,80],[96,79],[93,75]])R(lx,ly,2,4,'#5fa36a');
  // neon paw
  wallShadow(()=>{for(const [x,y,r] of [[288,58,4],[281,51,2],[285,46,2],[291,46,2],[295,51,2]])disc(x,y,r,'#000')});
  const ng=.75+.25*Math.sin(t*3)*Math.sin(t*1.3);S.globalAlpha=.16*ng;disc(288,54,18,'#ff6fae');S.globalAlpha=ng;
  const NP='#ff8cc4';disc(288,58,4,NP);disc(281,51,2,NP);disc(285,46,2,NP);disc(291,46,2,NP);disc(295,51,2,NP);S.globalAlpha=1;disc(288,58,2,'#ffd1e6');
  // pictures on the side walls (follow the perspective)
  wallPic(330,352,.2,.46,'#e9dcc3',(x,y,hh,u)=>{const SUN=['#3a2a5a','#8a4a8a','#e87a6a','#f2a65a'];for(let k=0;k<4;k++)R(x,y+Math.round(hh*k/4),1,Math.ceil(hh/4),SUN[k]);if(Math.abs(u-.5)<.2)R(x,y+Math.round(hh*.55),1,2,'#ffd27a');R(x,y+Math.round(hh*.8),1,Math.ceil(hh*.2),'#2a1f3a')});
  wallPic(356,372,.24,.42,'#3a2433',(x,y,hh,u)=>{R(x,y,1,hh,'#6fa3c8');if(u>.3&&u<.7)R(x,y+Math.round(hh*.4),1,Math.round(hh*.4),GSD.T)});
  dogBookcase(t);
  fairy(t,'#ffe2a8');
  rug(196,178,70,15,'#8a4f6e','#c97a8f');if(hdOn()){layer('hdDogDecor',hdDogDecor);hdDogDynamic(t)}
  // Ave's lamp light (brighter when she reads)
  glowCone(92,132,100,204,10,52,rd?.2:.1,'#ffcf8a');
  // Ashlyn's desk lamp glow on the wall
  S.globalAlpha=.1;R(0,0,W,5,'#000');S.globalAlpha=1}
const DOGFURN=[
  {y:140,draw:t=>sofaBack(98,148,'#8a5a7a','#6a3a5a','#a6789a')},
  {y:149,draw:t=>sofaArms(98,148,'#7a4a6a','#5a2a4a','#9a6a8a')},
  {y:140,draw:t=>{R(208,124,20,3,'#7a5238');R(208,124,20,1,'#9a6a46');R(210,127,2,13,'#4e2f19');R(224,127,2,13,'#4e2f19');R(210,117,16,7,'#2a2230');disc(216,120,2,'#111');R(222,118,1,4,'#c9c1b0');
    const mus=fxOf('dog').music;if(mus)R(216+Math.round(Math.cos(t*8)),120+Math.round(Math.sin(t*8)),1,1,'#c86b8a');
    for(let k=0;k<(mus?9:4);k++){const ph=(t*(mus?.6:.35)+k/(mus?9:4))%1;S.globalAlpha=1-ph;const nx=220+Math.sin(ph*6+k)*5+ph*8,ny=112-ph*36;R(nx,ny,2,2,'#ffd1e6');R(nx+2,ny-5,1,6,'#ffd1e6');R(nx+2,ny-5,3,1,'#ffd1e6')}S.globalAlpha=1}},
  {y:150,draw:t=>{const fx=fxOf('dog');xmasTree(244,150,66,t,fx.tree);gifts(230,150,fx.gifts)}},
  {y:146,draw:t=>plant(76,146,true)},
  // the cat: bed on the window sill + the cat itself (its depth changes while it jumps to the sofa)
  {y:95.4,draw:t=>catBed()},
  {get y(){return catPose(T).key},draw:t=>drawCat(t)},
  // Ave: arched floor lamp behind the armchair, then the armchair
  {y:165,draw:t=>{R(70,132,2,74,'#2a2230');R(64,204,14,2,'#2a2230');for(let i=0;i<14;i++)R(71+i*1.4,131-Math.round(Math.sin(i/13*Math.PI)*5),2,1,'#2a2230');R(88,130,16,7,'#e9b97a');R(88,130,16,2,'#f6d9a8');R(90,137,12,1,'#fff1c8')}},
  {y:200,draw:t=>{const x=100;R(x-16,166,32,24,'#7a3b4a');R(x-14,164,28,2,'#7a3b4a');R(x-16,166,32,1,'#8e4a5a');for(let i=0;i<3;i++)R(x-16+i*12,168,2,20,'#e9dcc3');R(x-6,166,4,24,'#c86b8a');
    R(x-14,188,28,8,'#8e4a5a');R(x-14,188,28,1,'#a65e70');R(x-14,196,28,6,'#6a3240');R(x-13,202,3,3,'#4e2f19');R(x+10,202,3,3,'#4e2f19')}},
  {y:205,draw:t=>{const x=100;for(const ax of [x-22,x+14]){R(ax,178,8,24,'#7a3b4a');R(ax,177,8,2,'#a65e70');R(ax,198,8,4,'#6a3240')}}},
  // Ashlyn: office chair + a compact computer desk along the right wall, monitor turned to her
  {y:183.5,draw:t=>{const x=318;R(x-8,174,16,3,'#3a3050');R(x-8,174,16,1,'#5a4b75');R(x-10,156,4,20,'#3a3050');R(x-10,156,4,1,'#5a4b75');R(x-1,177,2,5,'#2a2338');R(x-7,182,14,1,'#2a2338');R(x-8,183,2,1,'#111');R(x+6,183,2,1,'#111')}},
  {y:183.4,draw:t=>wallDesk(t)},
  // Lisa's suitcase: closed by the wall when she's out, open on the floor while she packs
  {y:205,draw:t=>{const L=ROOM&&ROOM.seated&&ROOM.seated.has('Lisa');if(L)suitcaseOpen(170,206,t);else{R(160,186,18,20,'#c86b3a');R(160,186,18,2,'#e08a52');R(160,204,18,2,'#8a4420');R(166,182,6,4,'#2a1d14');R(167,183,4,2,'#c86b3a');R(162,192,14,1,'#8a4420');R(161,206,3,2,'#111');R(174,206,3,2,'#111')}}},
  // poufs and the dog bed in front
  {y:206.5,draw:t=>{pouf(208,208,'#c97a8f','#8a4f6e');}},
  {y:207,draw:t=>{const bx=276;for(let r=0;r<6;r++){const w=Math.round(14*Math.sqrt(1-(r/6)**2));R(bx-w,212-r,w*2,1,r>3?'#8a4f6e':'#b45c7a')}R(bx-8,208,16,3,'#6a3a55');R(bx-4,206,8,2,'#f2efe8');R(bx-6,205,3,4,'#f2efe8');R(bx+3,205,3,4,'#f2efe8')}},
  // hookah corner (front right): two floor cushions, the hookah, then hoses and smoke on top of everyone
  ...HKCUSH.map(c=>({y:c.y-2.5,draw:t=>pouf(c.x,c.y,c.c,c.cd)})),
  {y:HKY+.2,draw:t=>hookah(t)},
  {y:230,draw:t=>hookahFX(t)},
  // fine-detail pass (experiment, see dog-experts-hd.js)
  ...[[140.01,hdSofa],[149.01,hdSofaArms],[140.02,hdRecord],[150.01,()=>hdTree(244,150,66)],[146.01,hdPlant],[165.01,hdLamp],[200.01,hdArmchair],[205.01,hdArmchairArms],[183.45,hdDesk],[206.51,hdPoufs],[207.01,hdDogBed]].map(([y,fn])=>({y,draw:t=>{if(hdOn())fn()}}))];

// bookcase along the left wall right next to the door; its end (facing the door) is hung with stockings
function dogBookcase(t){const X0=49,X1=71,D=7,taken=ROOM&&ROOM.props&&ROOM.props.has('book:Ave');
  for(let x=X0;x<X1;x++){const a=Math.round(wy(x,.16)),b=Math.round(wy(x,.9));R(x,a,1,b-a,'#24140a')}
  wallBox(X0,X1,.16,.9,D,{end:'#5a3420',tb:'#7a4a28'});
  for(let k=0;k<5;k++){const v=.18+k*.145;
    wallBooks(X0+1,X1-1,v+.01,v+.12,5.5,k+1,k===2?{mod:bs=>{const b=bs.find(q=>q.x0<=60&&q.x1>=60)||bs[0];b.c='#e9b949';b.v0=v+.02;b.skip=taken}}:{});
    wallBox(X0,X1,v+.12,v+.135,D,{shadow:false,front:'#7a4a28',end:'#4a2a14',tb:'#9a6a3a'})}
  {const xs=Math.round(X1+sideOff(X1,D));R(xs,Math.round(wy(X1,.16)),1,Math.round(wy(X1,.9)-wy(X1,.16)),'#5a3420')}
  wallBox(X0,X0,.16,.9,D,{shadow:false,end:'#5a3420',tb:'#7a4a28',front:'#6a4028'});   // the end board hides the books behind it
  // little pine garland along the top of the end board, stockings hanging down it
  const ex=X0+2,ew=Math.round(sideOff(X0,D))-3;
  for(let i=0;i<=ew;i++){const y=Math.round(wy(X0,.17))+Math.round(Math.sin(i/ew*Math.PI)*3);R(ex+i,y,1,2,'#1f5a3a');if(i%4===1)R(ex+i,y+1,1,1,['#e8414f','#f0c64a','#7bdff2'][i%3])}
  [.27,.43,.59,.75].forEach((v,i)=>stockings(ex+(i%2),Math.round(wy(X0,v)),1,0))}
