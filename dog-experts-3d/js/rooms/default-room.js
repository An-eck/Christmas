/* Rooms: the default cabin room used by houses that do not have their own room yet. */
'use strict';
/* ---------- default cabin room (other houses, until they get their own) ---------- */
const DEFSEATS=[{x:122,sy:134,key:148,cup:1},{x:156,sy:134,key:148},{x:190,sy:134,key:148,cup:1},{x:166,sy:196,key:207,side:1,face:1},{x:214,sy:196,key:207,side:1,face:-1}];
function defBG(h,t){
  shell(PAL.cabin,t);
  R(84,40,60,50,'#3e2415');windowView(87,43,54,44,t,{trees:1});R(113,43,2,44,'#3e2415');R(87,64,54,2,'#3e2415');R(82,90,64,3,'#eef3ff');
  // fireplace with stockings and a garland
  depthBack(218,80,68,48,10,'#4d4957','#8a8592');depthBack(214,74,76,6,14,'#3a3742','#5a5866');R(214,74,76,6,'#4d4957');R(218,80,68,48,'#6b6676');R(226,90,52,38,'#2a1810');
  for(let i=0;i<14;i++){const fx=230+((i*13)%44),fh=8+((Math.sin(t*9+i)*.5+.5)*18);R(fx,128-fh,4,fh,i%3?'#ff9a3c':'#ffd166')}
  S.globalAlpha=.16;disc(252,118,40,'#ffb347');S.globalAlpha=1;
  stockings(222,81,5,13);
  for(let x=214;x<=290;x++){const y=72+Math.round(3*Math.sin((x-214)/76*Math.PI*2));R(x,y,1,2,'#1f5a3a');if(x%7===0)R(x,y+2,1,1,BUL[(x/7|0)%5])}
  R(240,48,24,18,'#3e2415');R(242,50,20,14,'#d8b27a');sprite(ICON[h.icon],{'#':h.col},250,54);
  fairy(t);
  rug(196,180,70,15,'#7a3b3b','#a65e4a')}
const DEFFURN=[
  {y:140,draw:t=>sofaBack(98,148,'#7a4a3a','#5a3020','#9a6a52')},
  {y:149,draw:t=>sofaArms(98,148,'#6a3a2a','#4a2418','#8a5a42')},
  {y:150,draw:t=>{const fx=curFx();xmasTree(300,150,66,t,fx.tree);gifts(292,150,fx.gifts)}},
  {y:176,draw:t=>{R(150,166,80,4,'#8a5530');R(150,166,80,1,'#a86a3e');R(154,170,3,12,'#5e3a20');R(223,170,3,12,'#5e3a20');R(166,156,12,10,'#ece6da');R(168,154,8,2,'#f6f2ea');R(178,158,3,2,'#ece6da');
    for(const cx of [188,198,208])R(cx,162,6,4,'#b3cbc6');for(let k=0;k<5;k++){const ph=(t*.5+k/5)%1;S.globalAlpha=.5*(1-ph);R(172+Math.sin(ph*5+k)*2,152-ph*14,1,1,'#ffffff')}S.globalAlpha=1}},
  {y:206.5,draw:t=>{pouf(166,208,'#c62a3a','#8a1c2c');pouf(214,208,'#2e7a4e','#1f5a3a')}},
  {y:146,draw:t=>plant(76,146,true)}];
