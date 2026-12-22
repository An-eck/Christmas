/* Rooms: the Dog Experts cat. A ginger-and-white cat sleeps in a bed on the window sill;
   when Olya (Teresa) sits down on the sofa it wakes up, jumps down to her and gets butt pats. */
'use strict';
const CATC={G:'#e8893a',D:'#c0601e',L:'#f5aa5c',W:'#f7f2e8',P:'#f2a0a8',E:'#2c3a14'};
const CATBED={x:134,y:94},CATSOFA={x:170,y:134};
const CAT={st:'bed',t0:0,room:null,patting:false,heartT:-9,box:[0,0,0,0],watchUntil:0,checkUntil:0};
function catGo(s){CAT.st=s;CAT.t0=T}
function olyaSitting(){if(!ROOM||ROOM.h.id!=='dog')return null;return ROOM.list.find(e=>e.a.name==='Teresa'&&!e.out&&e.sitT&&!e.ovr&&!e.party)||null}
function catTick(){
  if(CAT.room!==ROOM){CAT.room=ROOM;catGo('bed')}
  const te=olyaSitting(),u=T-CAT.t0;
  if(CAT.st==='bed'&&te&&T-te.sitT>1.2&&T>CAT.checkUntil)catGo('stretch');
  else if(CAT.st==='stretch'&&u>1.1)catGo('jump');
  else if(CAT.st==='jump'&&u>.75)catGo('turn');
  else if(CAT.st==='turn'&&u>.4)catGo('pat');
  else if((CAT.st==='turn'||CAT.st==='pat')&&!te)catGo('back');
  else if(CAT.st==='back'&&u>.75)catGo('bed');
  CAT.patting=CAT.st==='pat'}
// where the cat is now: {x,y,dir,pose,key}
function catPose(t){const u=T-CAT.t0;
  switch(CAT.st){
    case 'stretch':return{x:CATBED.x,y:CATBED.y,dir:1,pose:u<.55?'low':'stand',key:95.5};
    case 'jump':{const k=cl(u/.75,0,1);return{x:lerp(CATBED.x,CATSOFA.x,k),y:lerp(CATBED.y,CATSOFA.y,k)-Math.sin(k*Math.PI)*16,dir:1,pose:k<.15||k>.85?'stand':'leap',key:150}}
    case 'back':{const k=cl(u/.75,0,1);return{x:lerp(CATSOFA.x,CATBED.x,k),y:lerp(CATSOFA.y,CATBED.y,k)-Math.sin(k*Math.PI)*16,dir:-1,pose:k<.15||k>.85?'stand':'leap',key:150}}
    case 'turn':return{x:CATSOFA.x,y:CATSOFA.y,dir:-1,pose:'stand',key:147.9};
    case 'pat':return{x:CATSOFA.x,y:CATSOFA.y,dir:-1,pose:'butt',key:147.9};
    default:return{x:CATBED.x,y:CATBED.y,dir:1,pose:'loaf',key:95.5}}}
// the hand rhythm Olya and the cat share (1 = hand down on the cat)
const patBeat=t=>Math.sin(t*Math.PI*2*2.2)>0?1:0;
function catBody(x,y,dir,pose,t){const C=(dx,dy,w,h,c)=>R(dir>0?x+dx:x-dx-w,y+dy,w,h,c),{G,D,L,W,P,E}=CATC;
  const head=(hx,hy,mood)=>{C(hx,hy,7,5,G);C(hx,hy,7,1,L);C(hx,hy-2,2,2,G);C(hx+5,hy-2,2,2,G);C(hx+1,hy-1,1,1,P);C(hx+5,hy-1,1,1,P);
    C(hx+1,hy,1,1,D);C(hx+3,hy,1,3,W);C(hx+3,hy+3,4,2,W);C(hx+6,hy+3,1,1,P);
    if(mood==='closed'){C(hx+4,hy+2,2,1,E)}else if(mood==='happy'){C(hx+4,hy+1,1,1,E);C(hx+5,hy+2,1,1,E)}else{const bl=(t*.6)%4<.15;C(hx+5,hy+2,1,bl?1:1,bl?G:E)}};
  if(pose==='loaf'){const b=(t%3.2)<1.6?1:0;
    C(-7,-6,13,6,G);C(-6,-7-b,11,1+b,G);C(-6,-7-b,11,1,L);C(-4,-7-b,1,3,D);C(-1,-7-b,1,3,D);C(2,-7-b,1,2,D);
    C(-7,-1,11,1,G);C(-7,-1,3,1,D);C(4,-1,2,1,W);C(5,-3,3,3,W);
    const watch=CAT.watchUntil>T;head(4,-11,watch?'open':'closed');if(watch)return;
    // little z's while it sleeps
    const ph=(t*.45)%1;S.globalAlpha*=1-ph;const zx=x+(dir>0?10:-12)+Math.round(ph*5),zy=Math.round(y-16-ph*10);R(zx,zy,3,1,'#ffffff');R(zx+1,zy+1,1,1,'#ffffff');R(zx,zy+2,3,1,'#ffffff');S.globalAlpha/=Math.max(1-ph,.001);return}
  if(pose==='leap'){C(-8,-9,15,4,G);C(-8,-9,15,1,L);C(-5,-9,1,3,D);C(-2,-9,1,3,D);C(1,-9,1,2,D);C(-2,-6,8,1,W);
    C(6,-7,4,1,W);C(6,-5,4,1,W);C(-12,-7,4,1,G);C(-12,-5,4,1,G);C(-13,-7,1,1,W);C(-13,-5,1,1,W);
    C(-14,-10,6,1,G);C(-15,-11,2,1,W);head(6,-13,'open');return}
  if(pose==='butt'||pose==='low'){const d=pose==='butt'?patBeat(t):0,low=pose==='low'?2:0,sw=Math.round(Math.sin(t*5)*.6);
    C(-6,-5,2,5,G);C(-3,-5,2,5,G);C(-6,-1,2,1,W);C(-3,-1,2,1,W);
    C(3,-2,2,2,W);C(5,-2,2,2,W);if(low){C(7,-1,4,1,W)}
    C(-7,-11+d,8,6,G);C(-7,-11+d,8,1,L);C(-5,-11+d,1,3,D);C(-2,-11+d,1,3,D);
    C(-1,-9+d,3,5,G);C(1,-8+low,6,5,G);C(1,-8+low,6,1,L);C(2,-8+low,1,2,D);C(4,-6+low,3,3,W);
    C(-8+sw,-18+d,2,8,G);C(-8+sw,-19+d,2,1,W);C(-8+sw,-15+d,2,1,D);
    head(5+low,-11+low,pose==='butt'?'happy':'closed');return}
  // stand
  const sw=Math.round(Math.sin(t*2.4)*.7);
  C(-6,-3,2,3,G);C(-3,-3,2,3,G);C(-6,-1,2,1,W);C(-3,-1,2,1,W);C(3,-3,2,3,W);C(5,-3,2,3,W);
  C(-7,-8,14,5,G);C(-7,-8,14,1,L);C(-4,-8,1,3,D);C(-1,-8,1,3,D);C(2,-8,1,2,D);C(-4,-4,9,1,W);C(4,-7,3,4,W);
  C(-9,-12+sw,2,5,G);C(-9,-13+sw,2,1,W);C(-9,-10+sw,2,1,D);
  head(5,-12,'open')}
function drawCat(t){catTick();const c=catPose(t),x=Math.round(c.x),y=Math.round(c.y);
  CAT.box=[x-11,y-17,x+11,y+1];
  const keep=OVR;OVR='#1b1424';FINE=true;for(const [ox,oy] of [[-.5,0],[.5,0],[0,-.5],[0,.5]])catBody(x+ox,y+oy,c.dir,c.pose,t);FINE=false;OVR=keep;
  catBody(x,y,c.dir,c.pose,t);
  // purring: little hearts above the cat while it gets pats, or after a click
  if(CAT.patting&&(t%2.4)<1.2||T-CAT.heartT<1.4){const ph=CAT.patting?(t%2.4)/1.2:(T-CAT.heartT)/1.4;S.globalAlpha=1-ph*.7;sprite(ICO.heart,{'#':'#ff8cc4'},x-3+(c.dir<0?-2:2),Math.round(y-24-ph*6));S.globalAlpha=1}}
// the cat bed on the window sill
function catBed(){const {x,y}=CATBED;
  for(let r=0;r<6;r++){const w=Math.round(11*Math.sqrt(1-((r-2.5)/3.2)**2));R(x-w,y-4+r,w*2,1,r<1?'#a68ccc':r>3?'#5a3f86':'#7a5aa8')}
  R(x-8,y-3,16,2,'#c9b6e4');R(x-8,y-3,16,1,'#ddd0ef');R(x-11,y-1,22,2,'#6a4b98');R(x-11,y-1,22,1,'#8a6cb8')}
function clickCat(){CAT.heartT=T;if(typeof sfx!=='undefined'&&sfx.pop)sfx.pop();const b=CAT.box;say(CAT.patting?'Мур-р-р… ще! 🧡':'Мяу 🐾',(b[0]+b[2])/2,b[1]-3)}
