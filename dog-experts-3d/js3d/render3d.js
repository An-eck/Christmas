/* Dog Experts 3D: the picture layer. All the game logic (people, clicks, scenes, sounds) is the untouched town code in js/;
   this file only replaces how the Dog Experts room is DRAWN: 3D pictures rendered in Blender (blender/room.py, blender/people.py)
   instead of pixel rectangles. Every picture is placed in the same logical 384×216 coordinates, so click areas stay where they were.
   Loaded after the town scripts and before main.js. Prefix v3/V3 (classic scripts share one global scope). */
'use strict';
const V3={im:{},sh:{},left:0,ready:false,glow:{}};
const v3on=()=>mode!=='town'&&!!cur&&cur.id==='dog';

/* ---------- pictures ---------- */
function v3load(src,cb){const i=new Image();i.decoding='async';V3.left++;const fin=ok=>()=>{V3.left--;if(ok){i.ok=1;if(cb)cb(i)}};i.onload=fin(1);i.onerror=fin(0);i.src=src;return i}
for(const k in ROOM3D)V3.im[k]=v3load('img/room/'+k+'.webp');
const V3CELL={w:44,h:50,base:37,cols:8},V3P={};
['idle','walk0','walk1','cup','give','thumb','scold0','scold1','sit','sitpat','type0','type1','bookw','pet','duck','push','phone','lie','sitphone','smoke',
 'fsit','fcup','fwave0','fwave1','fpat0','fpat1','fread','flotus','flotusA','fwrap','back','sitbounce'].forEach((n,i)=>V3P[n]=i);
const V3A={};['gsit','gpaw','gbelly','grun0','grun1','psit','prun0','prun1','cloaf','cwatch','cstand','cleap','cbutt0','cbutt1','clow','bsit','bfly0','bfly1','snow0','snow1'].forEach((n,i)=>V3A[n]=i);
const v3sheet=n=>V3.sh[n]||(V3.sh[n]=v3load('img/people/'+n+'.webp'));
for(const n of ['pets','Ashlyn','Teresa','Ave','Lisa','Daimon','April','Ashley'])v3sheet(n);
const V3DOG=[0,1,2,3].map(i=>v3load('img/dog'+i+'.webp'));

/* ---------- drawing helpers ---------- */
// the picture of a layer in its current state, lit with or without the floor lamp
function v3pic(n,st){const k=n+(st?'-'+st:''),a=k+(lampOn()?'.on':'.off'),key=V3.im[a]&&V3.im[a].ok?a:k+'.on',i=V3.im[key];return i&&i.ok?{i,x:ROOM3D[key][0],y:ROOM3D[key][1],w:i.naturalWidth/5,h:i.naturalHeight/5}:null}
function put(n,st,dx=0,dy=0){const p=v3pic(n,st);if(p)S.drawImage(p.i,p.x+dx,p.y+dy,p.w,p.h)}
// the same, turned / scaled around a point (px,py)
function putT(n,st,px,py,rot=0,sx=1,sy=1,dx=0,dy=0){S.save();S.translate(px+dx,py+dy);S.rotate(rot);S.scale(sx,sy);S.translate(-px,-py);put(n,st);S.restore()}
function v3glow(x,y,r,c,a){if(a<=0||r<=0)return;let g=V3.glow[c];if(!g){g=document.createElement('canvas');g.width=g.height=64;const q=g.getContext('2d'),m=q.createRadialGradient(32,32,0,32,32,32);
    m.addColorStop(0,c);m.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=m;q.fillRect(0,0,64,64);V3.glow[c]=g}
  const k=S.globalAlpha,o=S.globalCompositeOperation;S.globalAlpha=k*Math.min(1,a);S.globalCompositeOperation='lighter';S.drawImage(g,x-r,y-r,r*2,r*2);S.globalAlpha=k;S.globalCompositeOperation=o}
function rr(x,y,w,h,r,c){S.fillStyle=c;S.beginPath();S.roundRect(x,y,w,h,r);S.fill()}
function dot(x,y,r,c,ry=r){S.fillStyle=c;S.beginPath();S.ellipse(x,y,Math.max(0,r),Math.max(0,ry),0,0,6.2832);S.fill()}
function line(pts,w,c){S.strokeStyle=c;S.lineWidth=w;S.lineCap=S.lineJoin='round';S.beginPath();pts.forEach(([x,y],i)=>i?S.lineTo(x,y):S.moveTo(x,y));S.stroke()}
function emo(e,x,y,s,rot=0){S.save();S.translate(x,y);if(rot)S.rotate(rot);S.font=`${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",Rubik,sans-serif`;S.textAlign='center';S.textBaseline='middle';S.fillStyle='#1a1430';S.fillText(e,0,s*.06);S.restore()}
function heart(x,y,s,c){S.fillStyle=c;S.beginPath();S.moveTo(x,y+s*.9);S.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.8,y-s*1.1,x,y-s*.35);S.bezierCurveTo(x+s*.8,y-s*1.1,x+s*1.5,y-s*.1,x,y+s*.9);S.fill()}
function pawV(x,y,s,c){dot(x,y,1.5*s,c,1.2*s);for(const [dx,dy] of [[-1.7,-1.3],[-.6,-2.2],[.6,-2.2],[1.7,-1.3]])dot(x+dx*s,y+dy*s,.55*s,c,.75*s)}
function note(x,y,c,s=6){S.save();S.font=`700 ${s}px Rubik,system-ui,sans-serif`;S.textAlign='center';S.fillStyle=c;S.fillText('♪',x,y);S.restore()}
function snowV(x,y,s,c,rot=0){S.save();S.translate(x,y);S.rotate(rot);S.strokeStyle=c;S.lineWidth=s*.2;S.lineCap='round';S.beginPath();for(let i=0;i<6;i++){S.rotate(Math.PI/3);S.moveTo(0,0);S.lineTo(0,-s);S.moveTo(-s*.3,-s*.85);S.lineTo(0,-s*.55);S.lineTo(s*.3,-s*.85)}S.stroke();S.restore()}
function shadowV(x,y,r,a=.34){const k=S.globalAlpha;S.globalAlpha=k*a;S.save();S.translate(x,y);S.scale(1,.32);S.fillStyle=V3.sg||(V3.sg=(()=>{const g=S.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(8,4,16,1)');g.addColorStop(.55,'rgba(8,4,16,.7)');g.addColorStop(1,'rgba(8,4,16,0)');return g})());S.scale(r,r);S.fillRect(-1,-1,2,2);S.restore();S.globalAlpha=k}
function quadPath(p){S.beginPath();p.forEach(([x,y],i)=>i?S.lineTo(x,y):S.moveTo(x,y));S.closePath()}

/* ---------- the pixel primitives turn smooth inside the 3D room (particles, smoke, bubbles…) ---------- */
const V3SKIP=new Set();for(const a of AGENTS){V3SKIP.add(PANTS(a));V3SKIP.add(PANTS2(a));V3SKIP.add(SHOE(a))}   // legs that the pixel code adds to seated people: the 3D figures already have them
{const R0=R,disc0=disc,sprite0=sprite,spr0=spr,Rh0=Rh;
  R=function(x,y,w,h,c){if(!v3on()){R0(x,y,w,h,c);return}if(OVR||V3SKIP.has(c))return;S.fillStyle=c;
    if(c==='#2e2e3c'){const q=V3.hose;if(q&&Math.hypot(q[0]-x,q[1]-y)<4)line([[q[0]+.5,q[1]+.5],[x+.5,y+.5]],1.3,'#4a3f66');V3.hose=[x,y];return}if(w<=3&&h<=3){S.beginPath();S.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,6.2832);S.fill()}else S.fillRect(x,y,w,h)};
  Rh=function(x,y,w,h,c){if(v3on())R(x,y,w,h,c);else Rh0(x,y,w,h,c)};
  disc=function(x,y,r,c){if(!v3on()){disc0(x,y,r,c);return}if(OVR)return;if(r>14)v3glow(x,y,r*1.35,c,2.4);else dot(x+.5,y+.5,r+.4,c)};
  sprite=function(rows,pal,x,y,flip){if(!v3on()){sprite0(rows,pal,x,y,flip);return}if(OVR)return;if(rows===ICO.heart){heart(x+2.5,y+2.4,2.5,pal['#']);return}sprite0(rows,pal,x,y,flip)};
  spr=function(rows,pal,x,y,s,flip){if(!v3on()){spr0(rows,pal,x,y,s,flip);return}if(OVR)return;
    if(rows===DOGF[0]||rows===DOGF[1]){pet3('prun'+DOGF.indexOf(rows),x+11,y+14,flip);return}if(rows===DOGSIT){pet3('psit',x+11,y+14,flip);return}
    if(rows===GSD_BELLY){pet3('gbelly',x+16,y+14,flip);return}if(rows===GSD_SIT){pet3('gsit',x+16,y+28,flip);return}const r=GSD_RUN.indexOf(rows);if(r>=0){pet3('grun'+r,x+20,y+20,flip);return}spr0(rows,pal,x,y,s,flip)}}

/* ---------- people and pets ---------- */
function cell3(sh,i,x,y,flip,sx=1,sy=1,rot=0){const im=v3sheet(sh);if(!im.ok)return;const c=V3CELL,sw=c.w*5,shh=c.h*5;S.save();S.translate(x,y);if(rot)S.rotate(rot);S.scale(flip?-sx:sx,sy);
  S.drawImage(im,(i%c.cols)*sw,Math.floor(i/c.cols)*shh,sw,shh,-c.w/2,-c.base,c.w,c.h);S.restore()}
function pet3(n,x,y,flip,sx=1,sy=1){if(n[0]==='g'||n[0]==='p')shadowV(x,y,n[0]==='g'?14:8);cell3('pets',V3A[n],x,y,flip,sx,sy)}
const V3LIE={lieF:1,lieB:1,angel:1};
{const person0=person,front0=personFront,bub0=bubble,lying0=lying;
  person=function(a,x,y,f,flip,s=1,pose='walk',t=0){if(!v3on()||s!==2){person0(a,x,y,f,flip,s,pose,t);return}if(OVR)return;
    const ph=(a.ph||0),br=1+.008*Math.sin(t*2.2+ph);let n=pose,yy=y,shad=8;
    if(V3LIE[pose]){shadowV(x,y,14);cell3(a.name,V3P.lie,x,y,flip);return}
    if(pose==='walk'){const k=Math.floor(t*11+ph)%4;n=['walk0','idle','walk1','idle'][k];yy=y-(k%2?1.1:0)}
    else if(pose==='bookw')yy=y-(Math.floor(t*10+ph)%2&&a._mv?.9:0);
    else if(pose==='scold'||pose==='shake'||pose==='wipe'||pose==='throw')n='scold'+Math.floor(t*7)%2;
    else if(pose==='type')n='type'+(Math.floor(t*3)%2);
    else if(pose==='pat')n='sitpat';else if(pose==='cups')n='cup';else if(pose==='tap')n='phone';
    else if(pose==='hug'||pose==='pull'||pose==='carry'||pose==='carrot')n='give';
    else if(pose==='read')n='bookw';else if(pose==='sled')n='sit';
    if(V3P[n]==null)n='idle';
    if(!/^(sit|type|smoke|back)/.test(n))shadowV(x,y,shad);
    cell3(a.name,V3P[n],x,yy,flip,1,n==='walk0'||n==='walk1'?1:br)};
  personFront=function(a,x,sy,t,act,raw){if(!v3on()){front0(a,x,sy,t,act,raw);return}if(OVR||raw)return;
    const n=act==='read'?'fread':act==='lotus'?'flotus':act==='pat'?'fpat'+patBeat(t):act==='wave'?'fwave'+Math.floor(t*6)%2:act==='cup'||act==='drink'?'fcup':act==='wrap'?'fwrap':act==='lotusA'?'flotusA':'fsit';
    cell3(a.name,V3P[n],x,sy,false,1,1+.007*Math.sin(t*2+(a.ph||0)))};
  const EM={star:'⭐',hookah:'💨',nosmoke:'🚭',heart:'❤️',thumb:'👍',env:'✉️',check:'✅',q:'❓',ex:'❗',dots:'💬',curse:'🤬',sad:'😢',smile:'🙂'};
  bubble=function(x,y,type){if(!v3on()){bub0(x,y,type);return}card(x+3.5,y+4.5,EM[type]||'💬',type==='curse')};
  vomitBubble=function(x,y){card(x+5,y+5,'🤮')};vomitFace=function(x,y){emo('🤮',x,y,9,Math.sin(T*9)*.3)}}
function card(cx,cy,e,shake){const j=shake?Math.sin(T*40)*.5:0,b=Math.sin(T*4+cx)*.35;cy+=b;cx+=j;S.save();S.shadowColor='rgba(10,5,25,.45)';S.shadowBlur=8;S.shadowOffsetY=3;rr(cx-6,cy-6,12,11.4,3.6,'#ffffff');S.restore();quadPath([[cx-1.6,cy+5],[cx+1.6,cy+5],[cx,cy+8]]);S.fillStyle='#ffffff';S.fill();emo(e,cx,cy-.2,7.4)}
personBack=(o=>function(a,x,sy,t,raw){if(v3on())cell3(a.name,V3P.back,x,sy,false);else o(a,x,sy,t,raw)})(personBack);
// the snap-to-pixel jumps of the pixel version, smoothed: the shepherd and the cat
shepherd=function(p,e,t){const x=p.x,y=p.y;if(p.moving){pet3('grun'+Math.floor(t*9)%2,x,y-(Math.floor(t*9)%2?1:0),p.dir<0);return}
  const pet=e.seated,br=1+(pet?.018*Math.sin(t*5):.01*Math.sin(t*2)),be=ago('belly',3.6),pw=ago('gpaw',1.8),ms=ago('mouse',2.6);
  if(be>=0){pet3('gbelly',x+Math.sin(t*10)*.8,y,false);if(t%1<.6)heart(x+2,y-24-(t%1)*5,2.6,'#ff5a7a');return}
  if(pw>=0){pet3('gpaw',x,y+Math.sin(pw*7)*.6,false);heart(x+6,y-38,2.6,'#ff5a7a');return}
  pet3('gsit',x,y,ms>=0&&Math.cos(ms*4)<0,1,br);if(pet&&Math.floor(t*1.5)%3===0)heart(x+6,y-40-(t*1.5%1)*3,2.4,'#ff5a7a')};
drawCat=function(t){catTick();const c=catPose(t),{x,y}=c;CAT.box=[x-11,y-17,x+11,y+1];
  const n=c.pose==='loaf'?(CAT.watchUntil>T?'cwatch':'cloaf'):c.pose==='leap'?'cleap':c.pose==='butt'?'cbutt'+patBeat(t):c.pose==='low'?'clow':'cstand';
  if(c.pose!=='leap')shadowV(x,y,9,.28);cell3('pets',V3A[n],x,y+(c.pose==='loaf'?1:0),c.dir<0,1,c.pose==='loaf'?1+.03*Math.sin(t*2):1);
  if(n==='cloaf')for(let k=0;k<2;k++){const ph=(t*.35+k*.5)%1;S.save();S.globalAlpha*=Math.sin(ph*Math.PI);S.font=`700 ${3+ph*3}px Rubik,sans-serif`;S.fillStyle='#fff';S.fillText('z',x+10+ph*6,y-10-ph*12);S.restore()}
  if(CAT.patting&&(t%2.4)<1.2||T-CAT.heartT<1.4){const ph=CAT.patting?(t%2.4)/1.2:(T-CAT.heartT)/1.4;S.globalAlpha=1-ph*.7;heart(x+(c.dir<0?-1:4),y-21-ph*7,2.8,'#ff7fb4');S.globalAlpha=1}};
birdAt=function(x,y,dir,fly){cell3('pets',V3A[fly?'bfly'+Math.floor(T*14)%2:'bsit'],x+2,y+4.4,dir<0)};

/* ---------- walls ---------- */
const WIN3={x:85,y:39,w:62,h:54};
const V3STARS=Array.from({length:26},(_,i)=>[(i*37.7)%62,(i*17.3)%30,.25+(i%3)*.16]);
function v3window(t){const {x,y,w,h}=WIN3,L=TOD.L,fx=fxOf('dog');S.save();S.beginPath();S.rect(x,y,w,h);S.clip();
  const g=S.createLinearGradient(0,y,0,y+h);g.addColorStop(0,mixHex('#0d1440','#5b9be0',L));g.addColorStop(.7,mixHex('#3a3f86','#b9dcff',L));g.addColorStop(1,mixHex('#6a5aa0','#ffe9d6',L));S.fillStyle=g;S.fillRect(x,y,w,h);
  if(L<.8)for(const [a,b,r] of V3STARS){S.globalAlpha=(1-L)*(.5+.5*Math.sin(t*2+a));dot(x+a,y+b,r,'#ffffff')}S.globalAlpha=1;
  if(fx.weather===2)for(let k=0;k<3;k++){const c=k===1?'#b46bff':'#4dffb0';for(let i=0;i<w;i+=2){const yy=y+13+k*6+Math.sin(i*.13+t*.7+k)*4;v3glow(x+i,yy,7,c,(.2+.14*Math.sin(i*.1+t*1.2+k*2))*(1-L*.6))}}
  const mx=x+w-14,my=y+12;if(L>=.5){v3glow(mx,my,17,'#fff0b0',.8);dot(mx,my,4.6,'#fff3b8')}else{v3glow(mx,my,15,'#cfd8ff',.55);dot(mx,my,5,'#fdf6dc');dot(mx-1.5,my-1,1,'#e9dfba');dot(mx+1.6,my+1.4,.7,'#e9dfba')}
  const hill=(b,a,f,c)=>{S.fillStyle=c;S.beginPath();S.moveTo(x,y+h);for(let i=0;i<=w;i+=2)S.lineTo(x+i,y+b-a*Math.sin(i*f+b));S.lineTo(x+w,y+h);S.fill()};
  hill(42,3.5,.09,mixHex('#5b62a8','#cfe2f7',L));
  for(let i=0;i<13;i++){const px=x+1+i*5.1,ph=9+(i*7)%8,b=y+49,c=mixHex('#1b2f52','#4d8a76',L);for(let k=0;k<3;k++){const yy=b-ph+k*ph*.28,hw=ph*(.14+k*.1);quadPath([[px,yy],[px-hw,yy+ph*.42],[px+hw,yy+ph*.42]]);S.fillStyle=c;S.fill();quadPath([[px,yy],[px-hw*.5,yy+ph*.2],[px+hw*.4,yy+ph*.17]]);S.fillStyle=mixHex('#8f9fd8','#ffffff',L);S.fill()}}
  hill(49,1.6,.12,mixHex('#a9b4e6','#ffffff',L));
  const st=fx.weather===1,n=st?110:34;for(let i=0;i<n;i++){const z=.5+(i%4)*.25,sx=((i*37.3+(st?t*70*z:Math.sin(t*.6+i)*4))%w+w)%w,sy=(i*23.1+t*(st?46:9)*z)%h;S.globalAlpha=.5+z*.4;if(!st&&i%6===0)snowV(x+sx,y+sy,1.3*z,'#ffffff',t+i);else dot(x+sx,y+sy,.42*z+.1,'#ffffff')}S.globalAlpha=1;
  S.restore()}
function v3outside(t){S.save();S.beginPath();S.rect(8,58,44,158);S.clip();const g=S.createLinearGradient(0,60,0,170);g.addColorStop(0,'#101a4c');g.addColorStop(1,'#46539c');S.fillStyle=g;S.fillRect(8,58,44,158);
  dot(38,96,3.4,'#fdf6dc');v3glow(38,96,12,'#cfd8ff',.6);S.fillStyle='#dbe4fb';S.beginPath();S.moveTo(8,150);S.quadraticCurveTo(28,136,52,141);S.lineTo(52,216);S.lineTo(8,216);S.fill();
  for(const [px,b,ph] of [[13,150,26],[24,146,18],[47,143,22]])for(let k=0;k<3;k++){const yy=b-ph+k*ph*.28,hw=ph*(.15+k*.1);quadPath([[px,yy],[px-hw,yy+ph*.42],[px+hw,yy+ph*.42]]);S.fillStyle='#24406a';S.fill()}
  for(let i=0;i<40;i++)dot(8+((i*17.3+Math.sin(t+i)*3)%44),60+((i*29.7+t*(10+i%5*3))%150),.35+(i%3)*.2,'#ffffff');S.restore()}
function v3wallPaws(){const u=ago('wallpaw',2.6);if(u<0)return;S.save();S.globalAlpha=Math.min(1,u/.3,(2.6-u)/.4);
  for(let j=0;j<6;j++)for(let i=-11;i<12;i++){const x=192+i*10.4+(j%2)*5.2,y=128-42-j*10;if(x>78&&x<154||Math.abs(x-192)>117)continue;v3glow(x,y,6,'#ff5fae',.5);pawV(x,y,1,'#ffb0da')}
  for(const s of [-1,1])for(let j=0;j<5;j++)for(let i=0;i<8;i++){const x=s<0?68-i*8:316+i*8,v=.08+j*.1;if(s<0&&x>12&&x<74&&v>.13)continue;pawV(x,wy(x,v),1.1,'#ff9fd0')}S.restore()}
dxStickers=function(t){const f=dfx(),pe=dxs().peel,u=pe?T-pe.t0:-1;f.stick.forEach(([sx,sy],i)=>{
  if(pe&&pe.i===i&&u>=0&&u<1){const v=u<.35?0:ez((u-.35)/.65);snowV(lerp(pe.from[0],pe.to[0],v),lerp(pe.from[1],pe.to[1],v)-Math.sin(v*Math.PI)*6,2.7*(1-.35*Math.sin(u*Math.PI)),'#ffffff',u*6);return}
  snowV(sx,sy,2.7,'rgba(255,255,255,.95)',i)})};
dxHeart=function(t){const h=dxs().heart;if(!h)return;const u=T-h.t0;if(u<0||u>8)return;S.save();S.globalAlpha=.3*cl(1-u/8,0,1);dot(h.x,h.y,11,'#e8f0ff');
  S.globalAlpha=.95*(u<1.2?1:cl(1-(u-1.2)/6.5,0,1));const n=60,m=u<1.2?Math.floor(n*u/1.2):n,P=[];for(let i=0;i<=m;i++){const s=i/n*Math.PI*2;P.push([h.x+16*Math.sin(s)**3*.45,h.y-(13*Math.cos(s)-5*Math.cos(2*s)-2*Math.cos(3*s)-Math.cos(4*s))*.45])}if(P.length>1)line(P,1.1,'#f8fbff');S.restore()};
{const BUD=Array.from({length:14},(_,i)=>i);
dxNeon=function(t){const f=dfx(),c=PAWC[f.paw],g=PAWG[f.paw],bl=ago('pawBlink',.45),wv=ago('pawWave',1.6);let ng=.82+.18*Math.sin(t*3)*Math.sin(t*1.3);if(bl>=0)ng=Math.floor(bl*18)%2?.25:1;
  const toe=i=>wv>=0?Math.sin(wv*14+i*.9)*2*(1-wv/1.6):0,P=[[288,58.6,5,4.1],[280.6,51.6+toe(0),1.8,2.4],[285.2,47+toe(1),1.9,2.6],[290.8,47+toe(2),1.9,2.6],[295.4,51.6+toe(3),1.8,2.4]];
  v3glow(288,54,46,g,.34*ng);v3glow(288,54,22,g,.4*ng);
  for(const [x,y,rx,ry] of P){const tube=(w,cc,a)=>{S.globalAlpha=a;S.strokeStyle=cc;S.lineWidth=w;S.beginPath();S.ellipse(x,y,rx,ry,0,0,6.2832);S.stroke()};tube(3,g,.25*ng);tube(1.5,c,ng);tube(.6,'#ffffff',.9*ng)}S.globalAlpha=1}}
dxPictures=function(t){withTilt(0,()=>put('pic0'));withTilt(1,()=>put('pic1','p'+dfx().dogPic))};
dxFairy=function(t){const f=dfx(),b=ago('burn',1.9),fy=x=>yc(x)+3+2*Math.sin(x*.35),P=[];for(let x=0;x<=W;x+=2)P.push([x,fy(x)]);line(P,.55,'#1b1430');
  for(let x=8;x<W-2;x+=8){const y=fy(x),i=x/8|0;let on,c='#ffdf9e';
    if(b>=0)on=b>1.2&&Math.sin(b*50+i*1.7)>-.2;else if(f.fairy===1)on=((i-Math.floor(t*12))%7+7)%7<2;else if(f.fairy===2){on=Math.sin(t*9+i*2.7)>.2;c='#fff6dc'}else if(f.fairy===3){on=Math.sin(t*2+i)>-.6;c=BUL[i%5]}else on=Math.sin(t*2.2+x*.7)>-.3;
    rr(x-.55,y,1.1,1.2,.3,'#2a2340');if(on){v3glow(x,y+2.4,7,c,.75);dot(x,y+2.4,1.05,'#fff8e6',1.45);S.globalAlpha=.55;dot(x,y+2.4,1.05,c,1.45);S.globalAlpha=1}else dot(x,y+2.4,1,'#574d66',1.4)}
  if(b>=0&&b<1.2)for(let k=0;k<22;k++){const x=40+((k*53)%300),ph=((b*2.2+k*.37)%1);S.globalAlpha=1-ph;v3glow(x+Math.sin(k*3+ph*5)*3,fy(x)+2+ph*12,2.6,'#ffd070',1);dot(x+Math.sin(k*3+ph*5)*3,fy(x)+2+ph*12,.5,'#fff6c2');S.globalAlpha=1}};

/* ---------- bookcase ---------- */
const V3VOID=document.createElement('canvas').getContext('2d');
function v3caseStrips(off){const p=v3pic('bookcase');if(!p)return;const step=1;for(let i=0;i<p.w;i+=step){const x=p.x+i,xx=cl(x,49,71),k=kAt(xx+off)/kAt(xx);S.drawImage(p.i,i*5,0,step*5+1,p.i.naturalHeight,49+off+(x-49)*k,46+(p.y-46)*k,step*k+.25,p.h*k)}}
function v3book(b,out){const x0=b.x0,x1=b.x1+1,f=(x,v)=>[x+sideOff(x,b.d),wy(x,v)],q=[f(x0,b.v0),f(x1,b.v0),f(x1,b.v1),f(x0,b.v1)];const n=Math.ceil(out*2);
  for(let i=1;i<=n;i++){S.save();S.translate(out*i/n*kAt(x0),0);quadPath(q);S.clip();if(i<n)S.filter='brightness(.7)';put('bookcase');S.restore()}}
function v3sock(i,t,off=0){const so=dxs().sock,su=so?T-so.t0:-1,fl=ago('flow',2.8),x=BKX0+off+2+(i%2)+3,y=wy(BKX0+off,STV[i]);let a=Math.sin(performance.now()/700+i)*.05;if(so&&so.i===i&&su>=0&&su<2)a=Math.sin(su*11)*.45*(1-su/2);
  const y0=wy(BKX0,.37);putT('sock','',54.5,y0-3,a,1,1,x-54.5,y-y0-1);if(fl>=1.1)v3glow(x+1,y+4,11,'#ffd98a',.8*Math.sin((fl-1.1)/1.7*Math.PI))}
function v3case(t,off){const d=dxs();
  const taken=!!(ROOM&&ROOM.props&&ROOM.props.has('book:Ave'));if(!d.books||d.bkTaken!==taken){d.bkTaken=taken;const k=S;S=V3VOID;const m=mode;try{mode='town';dogBookcase(t,0)}finally{S=k;mode=m}}       // the original code lays the books out (click areas); nothing is drawn
  if(off){v3caseStrips(off);for(let i=0;i<STV.length;i++)v3sock(i,t,off);return}put('bookcase');const s=ago('secret',3.3),bo=d.bookOut,bu=bo?T-bo.t0:-1,L=d.books||[];
  if(ROOM&&ROOM.props&&ROOM.props.has('book:Ave')){const x0=59.4,x1=61.6;quadPath([[x0+sideOff(x0,5.2),wy(x0,.475)],[x1+sideOff(x1,5.2),wy(x1,.475)],[x1+sideOff(x1,5.2),wy(x1,.59)],[x0+sideOff(x0,5.2),wy(x0,.59)]]);S.fillStyle='#1c0d07';S.fill()}
  const out=bu>=0&&bu<2.6?(bu<.3?ez(bu/.3):bu<2.2?1:1-ez((bu-2.2)/.4))*5:0;if(out){const b=L.find(q=>q.k===bo.k&&q.x===bo.x);if(b)v3book(b,out)}
  const pull=s<0?0:s<.4?ez(s/.4)*3:s>=2.9?3*(1-ez((s-2.9)/.4)):0;if(pull){const b=L.find(q=>q.secret);if(b)v3book(b,pull)}
  const fl=ago('flow',2.8);if(fl>=0&&fl<1.3)for(let j=0;j<7;j++){const v=.18+(fl/1.3)*.66-j*.03;if(v<.18)continue;const c=['#ff5a62','#ffd166','#7bdff2','#ff8cc4','#9ad14f'][j%5];v3glow(54,wy(BKX0,v),6,c,.9);dot(54,wy(BKX0,v),.7,'#ffffff')}
  for(let i=0;i<STV.length;i++)v3sock(i,t)}
dxBookcaseBG=function(t){if(sliding())put('niche');else v3case(t,0);dxBookFX(t);secretTick()};
dxBookcaseFG=function(t){if(sliding())v3case(t,secretOff()*1.3)};
dxBookFX=function(t){const d=dxs(),bo=d.bookOut,u=bo?T-bo.t0:-1;
  if(u>=.3&&u<4.8){const v=Math.min(1,(u-.3)/.9),fl=yf(bo.fx+3)+1,x=lerp(bo.fx,bo.fx+3,v)+Math.sin(v*12)*1.5*(1-v),y=lerp(bo.fy,fl,v*v);S.save();S.globalAlpha=u>4.2?(4.8-u)/.6:1;S.translate(x,y);S.rotate(v<1?Math.sin(v*9)*.5:1.35);rr(-1.2,-3,2.4,6,.5,'#fbf6ea');rr(-1.2,-3,2.4,1.6,.5,'#e8414f');S.restore()}
  const so=d.sock,su=so?T-so.t0:-1;if(su>=.2&&su<3.4){const v=Math.min(1,(su-.2)/.6);S.globalAlpha=su>2.8?(3.4-su)/.6:1;emo(so.it.n.split(' ')[0],so.x,lerp(so.y,yf(so.x)+1,v*v)-Math.abs(Math.sin(cl((su-.8)*6,0,3.14)))*2,7,v*1.2);S.globalAlpha=1}};

/* ---------- rug ---------- */
polaroid=function(x,y,tilt,who){S.save();S.translate(x+3.5,y+4);S.rotate(tilt*1.4);S.shadowColor='rgba(0,0,0,.4)';S.shadowBlur=6;rr(-4,-4.6,8,9.4,.5,'#fbf8f0');S.shadowColor='transparent';S.beginPath();S.rect(-3.3,-3.9,6.6,6.6);S.clip();
  const a=AGENTS.find(q=>q.name===who);S.fillStyle=a?'#ffb9b0':'#bfe0f2';S.fillRect(-3.3,-3.9,6.6,6.6);S.scale(.5,.5);
  if(a)cell3(who,V3P.fsit,0,14.5,false);else if(who==='gsd')cell3('pets',V3A.gsit,-6,21,false);else if(who==='cat')cell3('pets',V3A.cwatch,-6,5,false);else cell3('pets',V3A.psit,-3,9,false);S.restore()};
dxRug=function(t){const k=rugK(),cx=196,cy=178.5,rx=70,ry=15.4,xf=lerp(270,205,k);if(k<.01){put('rug');return}
  for(const [x,y,tl,who] of PHOTOS)polaroid(x,y,tl,who);S.save();S.beginPath();S.rect(0,150,xf,60);S.clip();put('rug');S.restore();
  const h=ry*Math.sqrt(Math.max(0,1-((xf-cx)/rx)**2))+.6,w=3.2+k*3.4;if(h<1)return;S.save();S.globalAlpha=.35;rr(xf-1,cy-h+1.5,w+3,h*2,3,'#0a0410');S.restore();
  const g=S.createLinearGradient(xf-w*.5,0,xf+w*.6,0);g.addColorStop(0,'#5d3350');g.addColorStop(.35,'#d98aa4');g.addColorStop(.6,'#f0bccb');g.addColorStop(1,'#7a4468');rr(xf-w*.5,cy-h-1.4,w*1.1,h*2+1,w*.5,g);
  S.save();S.beginPath();S.roundRect(xf-w*.5,cy-h-1.4,w*1.1,h*2+1,w*.5);S.clip();for(let y=cy-h;y<cy+h;y+=3.4){S.globalAlpha=.45;line([[xf-w*.5,y],[xf+w*.6,y+1.4]],.7,y%2<1?'#f4e8d2':'#8f5078')}S.restore();
  dot(xf+w*.05,cy+h-1.6,w*.46,'#8f5078',w*.3);dot(xf+w*.05,cy+h-1.6,w*.27,'#f0dcc4',w*.17);dot(xf+w*.05,cy+h-1.6,w*.12,'#8f5078',w*.08)};

/* ---------- window things ---------- */
function v3sill(t){const b=ago('bird',6.2),py=GARY(104)-4;if(b>=0&&b<.5)birdAt(93,81-b/.5*5,1,false);put('vase');
  if(b>=.5&&b<1.3){birdAt(93,73,1,false);if(b>.7){S.globalAlpha=1-(b-.7)/.6;note(100,70-(b-.7)*9,'#fff',5);S.globalAlpha=1}}
  else if(b>=1.3&&b<2.1){const u=(b-1.3)/.8;birdAt(lerp(93,103,u),lerp(73,py,u)-Math.sin(u*Math.PI)*10,1,true)}
  else if(b>=2.1&&b<5)birdAt(103,py-Math.abs(Math.sin(b*4)),Math.floor(b/1.2)%2?1:-1,false);
  else if(b>=5){const u=(b-5)/1.2;S.globalAlpha=1-u;birdAt(lerp(103,175,u),lerp(py,6,u),1,true);S.globalAlpha=1}
  const bw=ago('bows',2.4);if(dfx().bowDown&&(bw<0||bw>=1.5))putT('bow','',116,35,.35,.9,.7,-3,57)}
dxCurtains=function(t){const k=curtK(),p=v3pic('curtain');if(!p)return;const w=lerp(9.5,42.5,k),sw=Math.sin(t*1.1)*.35*(1-k);
  S.save();S.globalAlpha=.3;S.fillStyle='#0a0616';S.fillRect(76+w,36,2.2,63);S.fillRect(156-w-2.2,36,2.2,63);S.restore();
  for(const m of [0,1]){S.save();if(m){S.translate(232,0);S.scale(-1,1)}S.drawImage(p.i,75+sw*.3,p.y,w+sw,p.h);if(k<.3){S.globalAlpha=1-k/.3;const g=S.createLinearGradient(0,69,0,72.6);g.addColorStop(0,'#ffe08a');g.addColorStop(1,'#b8862a');rr(74.6,69,w+1.4,3,1.2,g)}S.restore()}};
function v3bow(x,y,rot=0,s=1){putT('bow','',116,35,rot,s,s,x-116,y-33)}
dxGarland=function(t){const f=dfx(),bw=ago('bows',2.4),ti=ago('tie',.7);put('garland');for(let x=80,i=0;x<=156;x+=8,i++)v3glow(x,GARY(x)+4,5,['#ff4f5c','#ffd166','#7bdff2'][i%3],.35+.3*Math.sin(t*2.4+i*1.9));
  [75,116,157].forEach((bx,i)=>{if(i===1&&(f.bowDown||ti>=0))return;let dy=0;if(bw>=0){const u=bw-i*.18;if(u>=0&&u<.3)dy=-Math.sin(u/.3*Math.PI)*3.5}v3bow(bx,33+dy)});
  if(bw>=0)for(const n of dxs().bows.nd){const y0=GARY(n.x)+2,y=Math.min(93,y0+n.v*bw);S.globalAlpha=bw>1.6?1-(bw-1.6)/.8:1;const x=n.x+Math.sin(bw*6+n.v)*.8;line([[x,y],[x+Math.sin(bw*9+n.v),y+2]],.45,'#3f9a5e');S.globalAlpha=1}
  if(bw>=.7&&bw<1.5){const u=(bw-.7)/.8;v3bow(116+Math.sin(u*9)*3-u*4,lerp(33,90,u*u),Math.sin(u*9)*.5)}
  if(ti>=0){const u=ez(ti/.7);v3bow(lerp(112,116,u),lerp(90,33,u)-Math.sin(u*Math.PI)*8,(1-u)*2)}};

/* ---------- door ---------- */
door3d=(o=>function(t){if(!v3on()){o(t);return}put('door','d'+Math.round((ROOM?ROOM.door||0:0)*8))})(door3d);
dxDoorFX=function(t){if(!ROOM||ROOM.h.id!=='dog')return;const d=dxs(),w=ago('wreath',1.8);
  if(doorShut())for(const [k,bx] of [[0,WREATH.x-2.4],[1,WREATH.x+2.4]]){const a=w>=0?Math.sin(w*14+k*1.5)*(1-w/1.8)*.7:Math.sin(t*1.2+k)*.04;S.save();S.translate(bx,WREATH.y+7);S.rotate(a);line([[0,0],[0,2.4]],.5,'#d2303f');S.fillStyle='#f0c456';S.beginPath();S.moveTo(-1.9,5.4);S.quadraticCurveTo(-1.5,2.2,0,2.1);S.quadraticCurveTo(1.5,2.2,1.9,5.4);S.fill();dot(-.5,3.6,.35,'#fff3c4',.8);dot(0,5.7,.6,'#a87820');S.restore()}
  if(d.wreath&&!d.wreath.said&&T-d.wreath.t0>.6){d.wreath.said=1;const L=roomPresent();if(L.length){const [x,y]=boxTop(pickR(L));sp('peek','А? Хто там? 👀',x,y,2.4)}}
  const v=d.visit,u=v?T-v.t0:-1;if(!v)return;
  if(u>=.75&&!v.open){v.open=1;ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+4.4)}
  if(u>=1.4&&!v.waved){v.waved=1;sp('visitor',v.kind?'Піца для Dog Experts! 🍕':'Ху-ху! З Новим роком! ⛄',30,132,2.8);for(const e of roomPresent()){e.waveT=T;const [x,y]=boxTop(e);sp('wv-'+e.a.name,'👋',x,y,2.2)}}
  if(u>6.5){d.visit=null;return}const op=ROOM.door||0;if(u>=.75&&op>.25){S.globalAlpha=cl((op-.25)/.5,0,1);if(v.kind){person(COURIER,30,177,0,false,2,'give',t);S.save();S.translate(39,158);rr(-7,-1.4,14,3.2,.6,'#e9cda0');rr(-7,-1.4,14,1,.5,'#f8e6c4');emo('🍕',0,-3.4,5);S.restore()}else{shadowV(30,177,11);cell3('pets',V3A['snow'+Math.floor(t*5)%2],30,177,false)}S.globalAlpha=1}};

/* ---------- light ---------- */
curtainDim=function(t){const k=curtK();if(k<.05||(fxOf('dog').dark&&!fxOf('dog').curtDark))return;S.save();S.globalCompositeOperation='multiply';S.globalAlpha=k;S.fillStyle='#5a4f96';S.fillRect(0,0,W,H);S.restore();
  for(let x=8;x<W;x+=16)v3glow(x,yc(x)+5,13,'#ffcf7a',.4*k);for(let x=78;x<158;x+=16)v3glow(x,GARY(x)+3,9,'#ffcf7a',.4*k);v3glow(244,112,52,'#ffc860',.42*k);v3glow(288,54,40,pawGlow(),.45*k);v3glow(56,42,9,'#ffcf7a',.35*k);if(lampOn())v3glow(96,150,60,'#ffb45a',.36*k)};
darkness=(o=>function(L){if(!v3on()){o(L);return}if(fxOf('dog').curtDark)return;S.save();S.globalCompositeOperation='multiply';S.fillStyle='#463e7c';S.fillRect(0,0,W,H);S.restore();
  for(let x=8;x<W;x+=16)v3glow(x,yc(x)+5,13,'#ffcf7a',.42);v3glow(244,112,54,'#ffc860',.42);v3glow(288,54,40,pawGlow(),.4);for(const [x,y,r,c,a] of L)if(x!==292&&x!==288)v3glow(x,y,r*2.1,c,a*.75);if(ROOM&&ROOM.hk&&ROOM.hk.smokeT)v3glow(HKX,HKY-39,14,'#ff7a2a',.5)})(darkness);

/* ---------- furniture pieces that react ---------- */
SOFAIT.forEach(q=>{const e=q.n.split(' ')[0];q.d=(x,y)=>emo(e,x,y-3,8,Math.sin(T*5)*.12)});
function v3bulbs(t,m){if(!V3.bulb){V3.bulb=[];for(let i=0;i<74;i++){const v=(i+.5)/74,hw=2+v*15.5,a=(i*2.399)%3.14159-1.5708;V3.bulb.push([244+Math.sin(a)*hw,90+v*47+Math.cos(a)*(2+v*3),i])}}
  for(const [x,y,i] of V3.bulb){const on=m===1?((i-Math.floor(t*14))%12+12)%12<4:m===2?true:m===3?Math.sin(t*9+i*2.1)>.2:Math.sin(t*2.4+i*1.7)>-.35,c=m===2?'#ffc964':m===3?BUL[(i+Math.floor(t*6))%5]:BUL[i%5];if(on){v3glow(x,y,4.2,c,.5);dot(x,y,.6,'#fffbe8')}else dot(x,y,.5,'#38504a')}
  const g=.6+.4*Math.sin(t*4);v3glow(244,84,14,'#ffe07a',.55*g)}
function v3tree(t){shadowV(240,150,24,.4);if(ROOM)ROOM.treePos={x:244,y:150,h:66,wk:1};put('tree');v3bulbs(t,fxOf('dog').tree);const G=fxOf('dog').gifts;for(let i=0;i<4;i++){put('gift'+i,G[i]?'open':'shut');if(G[i]&&Math.sin(t*6+i)>.3){const b=giftBox(230,150,i);emo('✨',(b[0]+b[2])/2,b[1]-3,5)}}}
function v3sofa(t){put('sofa');const o=cushOff(0);if(o){S.globalAlpha=o.a;put('cush0','',0,o.dy);S.globalAlpha=1}}
opCushion=function(x,y,w=20,h=7){const p=v3pic('cush0');if(p)S.drawImage(p.i,x-w*.54,y-h*.62,w*1.08,h*1.24)};
dxThief=function(t){const st=dxs().steal;if(st&&st.pup){const dtp=Math.min(.05,Math.max(0,T-(st.pupT||T)));st.pupT=T;opPup(st.pup,dtp);opPupDraw(st,t)}const s=thiefState();if(!s)return;const c=s.cush;
  if(c){S.globalAlpha=c.a??1;shadowV(c.x,c.y+c.h/2,c.w*.5);opCushion(c.x,c.y,c.w,Math.max(9,c.h));S.globalAlpha=1}
  if(s.dog){const g=s.dog;S.globalAlpha=g.a??1;pet3(g.run?'prun'+Math.floor(t*12)%2:'psit',g.x,g.y,g.dir<0);S.globalAlpha=1}};
dxRecord=function(t){put('record');const sc=ago('scratch',1.3)>=0,mus=fxOf('dog').music||hmOn('dog');if(sc){for(let k=0;k<5;k++)line([[211+k*2.2,113-(k%2)*2],[212+k*2.2,110-(k%2)*2]],.5,'#fff');return}
  if(mus){S.save();S.translate(216.3,118.6);S.scale(1,.4);S.rotate(t*5);S.globalAlpha=.5;for(const s of [0,3.14]){S.rotate(s);quadPath([[0,0],[5,-1.3],[5,1.3]]);S.fillStyle='#8f8a9c';S.fill()}S.restore()}
  const n=mus?8:4;for(let k=0;k<n;k++){const ph=(t*(mus?.5:.3)+k/n)%1;S.globalAlpha=Math.sin(ph*Math.PI);note(220+Math.sin(ph*6+k)*5+ph*8,112-ph*36,['#ffd1e6','#ffe2a8','#c9e8ff'][k%3],6+k%2);S.globalAlpha=1}};
dxPlant=function(t){const f=dfx(),w=ago('water',1.4),g=Math.max(0,Math.min(5,f.plant)-(w>=0&&w<.9&&dxs().water.grew?1:0));put('plant','g'+g);
  if(w>=0){S.save();S.translate(92,113);S.rotate(-.35*Math.min(1,w*4));rr(-3.6,-3,7.6,6.4,1.4,'#5aa6e6');rr(-3.6,-3,7.6,1.6,.8,'#9fd0f6');line([[-3.4,1],[-7.4,-2.2]],1.3,'#5aa6e6');S.strokeStyle='#3a78c8';S.lineWidth=1;S.beginPath();S.arc(4.6,0,2.4,-1.4,1.4);S.stroke();S.restore();
    if(w<1.1)for(let k=0;k<7;k++){const ph=(w*2.4+k/7)%1;dot(lerp(84.6,78,ph)+k%2,lerp(113,138,ph*ph),.55,'#bfe4ff',1)}}};
function v3chair(t){const ph=ago('spin',1.3);put('chair','r'+(ph>=0?Math.floor(ez(ph/1.3)*16)%8:0));if(ph>=0)for(let k=0;k<3;k++){S.globalAlpha=.5;line([[306+k*9,160+k*5],[312+k*9,159+k*5]],.5,'#fff');S.globalAlpha=1}}
function v3desk(t){const on=ROOM&&ROOM.seated&&ROOM.seated.has('Ashlyn'),f=dfx(),kb=ago('kbd',2);
  {const m=ago('hum',1.9),j=m>=0?Math.sin(m*60)*.7:0;put('pc','',j);for(let r=0;r<12;r++){let c;if(m>=0)c=Math.floor(t*20)%2?'#ffffff':'#9ab4ff';else if(f.rgb===1)c=(r+Math.floor(t*6))%4<2?'#ff4a5a':'#38d070';else if(f.rgb===2)c=mixHex('#1d3a5a','#7bdff2',.5+.5*Math.sin(t*3));else c=`hsl(${(t*60+r*14)%360},95%,62%)`;S.fillStyle=c;S.fillRect(344.1+j,186.6+r*1.02,1.1,1.06)}
    v3glow(344.6+j,193,10,m>=0?'#cfd8ff':f.rgb===1?'#ff8060':f.rgb===2?'#7bdff2':['#ff6a6a','#ffd166','#6fdc8c','#7bdff2','#c08aff'][Math.floor(t)%5],.3)}
  put('desk');put('monitor',on?'on':'off');if(on)v3glow(332,152,18,'#8fa8ff',.3+.05*Math.sin(t*2));
  if(kb>=0||on)for(let k=0;k<7;k++)if(Math.floor(t*(kb>=0?18:7)+k*3)%4===0){const p=onTop(.56+k*.03,.18);v3glow(p.x+1,p.y,2.4,'#aab6ff',kb>=0?.9:.4)}
  {const p=onTop(.86,.2),m=ago('mouse',2.6),dx=m>=0?Math.sin(m*6)*1.5:0;dot(p.x+1.4+dx,p.y+.3,1.5,'rgba(0,0,0,.35)',.8);dot(p.x+1.2+dx,p.y-.3,1.4,'#3a3d48',.95);dot(p.x+.9+dx,p.y-.7,.45,m>=0?'#6fdc8c':'#8a90ab',.25)}
  {const p=onTop(.95,.55),dr=ago('drink',2.4);if(!(dr>=0&&dr<2.1&&atHome('Ashlyn'))){put('mug');if(on)for(let k=0;k<3;k++){const ph=(t*.45+k/3)%1;S.globalAlpha=.32*Math.sin(ph*Math.PI);dot(p.x+2+Math.sin(ph*5+k)*1.2,p.y-6-ph*10,.8+ph*1.2,'#ffffff');S.globalAlpha=1}}
    const st=ago('steam',2.6);if(st>=0){S.globalAlpha=.9*(st<.5?st/.5:st>2?(2.6-st)/.6:1);if(dxs().steam.k)pawV(p.x+2,p.y-13-st*1.5,1.5,'#ffffff');else heart(p.x+2,p.y-13-st*1.5,3.2,'#ffffff');S.globalAlpha=1}}
  put('cane','c'+f.cane);const cr=ago('crumb',.8);if(cr>=0){const p=onTop(.08,.6);for(let k=0;k<6;k++)dot(p.x-2+k,p.y-7+cr*14+(k%2)*2-Math.sin(cr*4)*3,.45,k%2?'#e8414f':'#f5f3ef')}}
function v3cloth(i,x,y,rot=0,s=.8){const p=v3pic('cloth'+i);if(!p)return;S.save();S.translate(x,y);S.rotate(rot);S.scale(s,s);S.drawImage(p.i,-p.w/2,-p.h/2,p.w,p.h);S.restore()}
sweater=function(x,y){v3cloth(5,x,y,Math.sin(x*.3)*.5,.95)};
const v3packN=()=>Math.min(7,Math.max(0,Math.floor((T-(ROOM.lisaT||T))/1.4)));
function v3open(dy=0,n=v3packN()){put('case','open',0,dy);if(n)put('clothes','n'+n,0,dy)}
dxSuitcase=function(t){const L=ROOM&&ROOM.seated&&ROOM.seated.has('Lisa'),c=ago('case',5.2),c2=ago('case2',1.6);shadowV(L||c>=0?171:169,206,L||c>=0?17:12,.4);
  if(c>=0){if(c<1.9)v3open(-Math.abs(Math.sin(c*(c<.5?12:18)))*(c<.5?3:.8),Math.max(3,v3packN()));else if(c<4.9){const j=c<4.2?Math.abs(Math.sin(c*14))*1.2:0;putT('case','flat',171,206,0,1,1-j*.05);if(c<4.2)for(let i=0;i<4;i++)v3cloth((i*3)%7,162+i*6,199+Math.sin(t*9+i)*.8,0,.32)}else v3open();return}
  if(L){v3open();if(c2>=0)v3cloth(0,182,197+Math.sin(c2*20)*(1-c2/1.6)*2,.4,.6);return}
  putT('case','shut',169,206,c2>=0?Math.sin(c2*24)*(1-c2/1.6)*.07:0);if(c2>=0&&c2<1.2)v3cloth(5,178,192,.6,.42)};
dxPouf=function(t){const u=ago('pouf',1.1),j=u>=0&&u<.45?Math.sin(u/.45*Math.PI)*7:0,q=u>=.45?Math.sin((u-.45)*16)*.12*(1-(u-.45)/.65):0;shadowV(208,207,13,.5);putT('pouf','',208,208,0,1+q,1-q,0,-j);
  if(u>=.45){const v=(u-.45)/.65;S.globalAlpha=.55*(1-v);for(const s of [-1,1])for(let k=0;k<4;k++)dot(208+s*(11+v*11+k*3),203-k*2-v*3,1.6+v*1.6,'#f6f2ff');S.globalAlpha=1}};
dxCushion=function(c,i,t){const fl=dxs().flip,u=fl&&fl.i===i?T-fl.t0:-1;let side=dfx().cush[i],sy=1;if(u>=0&&u<.4){sy=Math.max(.12,Math.abs(Math.cos(u/.4*Math.PI)));if(u<.2)side=1-side}putT('hc'+i,side?'xmas':'plain',c.x,c.y,0,1,sy,0,u>=0&&u<.4?-Math.sin(u/.4*Math.PI)*5:0)};
function v3bone(x,y,rot=0){putT('bone','',276,207.4,rot,1,1,x-276,y-207)}
dxBone=function(t){const b=bonePos();if(b)v3bone(b.x,b.y,dxs().fetch&&/fly|roll/.test(dxs().fetch.ph)?T*9:0)};
dxDogBed=function(t){fetchTick();put('dogbed');if(boneHome())put('bone')};
hookah=function(t){const sm=hkSmokers(),lit=sm.length>0,drag=sm.some(s=>s.c<2),x=HKX,y=HKY,g=lit?(drag?1:.6+.15*Math.sin(t*3)):0;shadowV(x,y,11);put('hookah');
  v3glow(x,y-9,11,'#a06bff',lit?.42:.2);if(lit){v3glow(x,y-39,9,'#ff7a2a',g);for(const dx of [-1.6,1.6,0])dot(x+dx,y-38.6+(dx?0:-.6),1,'#ffb050')}
  if(drag)for(let k=0;k<7;k++){const ph=(t*1.8+k*.27)%1;S.globalAlpha=.8*(1-ph*.6);dot(x-3.5+((k*2.7)%7),y-2.5-ph*7,.5+k%2*.25,'#e6dcff');S.globalAlpha=1}};
hkDraw=(o=>function(e,t){if(e.hph!=='smoke'){o(e,t);return}const c=HK[e.a.name].seat,f=c.face,s=hkSmokers().find(q=>q.e===e),call=e.a.name==='Ashlyn'&&hkCalling();
  cell3(e.a.name,V3P[call?'sitphone':s&&s.c<2.1?'smoke':'sit'],c.x,c.y-8.4,f<0,1,1+.01*Math.sin(t*2+c.x));
  if(call&&Math.floor(t*4)%2)for(let i=1;i<4;i++){S.strokeStyle='#fff';S.lineWidth=.6;S.beginPath();S.arc(c.x+f*6,c.y-28,2+i*1.7,f>0?-.8:Math.PI-.8,f>0?.8:Math.PI+.8);S.stroke()}})(hkDraw);
// people who had captured the old hkDraw keep working: stations are redrawn below, guests get the new one here
{const g0=hkInvite;hkInvite=function(n){g0(n);const e=ROOM&&ROOM.list.find(q=>q.a.name===n&&!q.out);if(e&&e.ovr===hkGuest)e.ovrDraw=hkDraw}}
skFloor=function(t){const s=SK.sc;if(s&&s.on)return;const u=SK.wig?T-SK.wig:9;shadowV(SKSPOT.x,SKSPOT.y,10,.4);putT('skates','',SKSPOT.x,SKSPOT.y,u<.6?Math.sin(u*30)*.12*(1-u/.6):0,1,1,0,u<.6?-Math.abs(Math.sin(u*15))*2:0)};
skFeet=function(x,y){for(const dx of [-2.6,2.6]){rr(x+dx-2.4,y-3.2,4.6,3,1.2,'#f8f5ef');rr(x+dx-2.6,y-.6,5.4,.9,.4,'#b8bcc6');dot(x+dx-1.5,y+1,.95,'#ff7cc8');dot(x+dx+1.6,y+1,.95,'#ff7cc8')}};
skBook=function(){if(SK.sc&&SK.sc.book){S.save();S.translate(99,193);S.rotate(-.12);rr(-4.4,-1.4,8.8,3,.6,'#efbd4a');rr(-4,-1,8.4,1.2,.4,'#fbf6ea');S.restore()}};
skDizzy=function(x,y,t,k){for(let i=0;i<3;i++){const a=t*5+i*2.094+k;emo('⭐',x+Math.cos(a)*9,y+Math.sin(a)*3,4.4)}};
dxPrints=function(t){const L=dxs().prints;if(!L)return;for(const p of L){const u=T-p.t0;if(u<0||u>4)continue;S.globalAlpha=.75*(1-u/4);S.save();S.translate(p.x,p.y);S.scale(1,.62);pawV(0,0,1.9+.5*Math.max(0,1-u*5),'#ff9fcf');S.restore();S.globalAlpha=1}};
serpentines=function(t){const L=dxs().serp;if(!L)return;for(const s of L){const u=T-s.t0;if(u<0||u>2.8)continue;const head=Math.min(1,u/1.4)*90,P=[];S.globalAlpha=u>2.2?1-(u-2.2)/.6:1;for(let k=0;k<head;k+=1.5)P.push([s.x+Math.sin(k*.22+s.ph+u*3)*3.5,s.y+k]);if(P.length>1){line(P,1.5,shade(s.c,-.25));line(P.map(([x,y])=>[x-.3,y]),.8,s.c)}S.globalAlpha=1}};
deskPanel=function(t){const me=ago('meme',3.4),ms=ago('mouse',2.6);if(me<0&&ms<0)return;const u=me>=0?me:ms,len=me>=0?3.4:2.6,a=Math.min(1,u/.15,(len-u)/.25),x=298,y=98,w=52,h=34;S.save();S.globalAlpha=Math.max(0,a);const k=.85+.15*Math.min(1,u/.15);S.translate(x+w/2,y+h);S.scale(k,k);S.translate(-x-w/2,-y-h);
  for(let i=0;i<3;i++)dot(lerp(x+w-10,345,i/3),lerp(y+h+2,141,i/3),1.5-i*.3,'#ffffff');S.shadowColor='rgba(0,0,0,.5)';S.shadowBlur=14;rr(x,y,w,h,2.4,'#23232e');S.shadowColor='transparent';S.beginPath();S.roundRect(x+1.6,y+1.6,w-3.2,h-3.2,1.4);S.clip();
  if(me>=0){const m=dxs().meme.k,im=V3DOG[m];S.fillStyle='#cfe6ff';S.fillRect(x,y,w,h);if(im.ok){const s=w/im.naturalWidth;S.drawImage(im,x,y+h/2-im.naturalHeight*s*.36,w,im.naturalHeight*s)}emo(['😎','😴','🎧','🥹'][m],x+w-9,y+10+Math.sin(t*5),12,Math.sin(t*4)*.12)}
  else{S.fillStyle='#4f7fe0';S.fillRect(x,y,w,h);for(const [px,py,pw,ph,c] of [[6,6,19,12,'#9aa8ff'],[27,13,20,14,'#f0b040']]){rr(x+px,y+py,pw,ph,1,'#fbf8f0');rr(x+px,y+py,pw,2.6,1,c);for(let i=0;i<3;i++)rr(x+px+2,y+py+4.6+i*2.2,pw-5-i*2,.9,.4,'#c9cbe0')}
    const cx=x+w/2+Math.sin(ms*4)*18,cy=y+h/2+Math.sin(ms*7)*9;quadPath([[cx,cy],[cx,cy+7],[cx+1.8,cy+5.4],[cx+3,cy+8],[cx+4.2,cy+7.4],[cx+3,cy+5],[cx+5.2,cy+4.8]]);S.fillStyle='#fff';S.fill();S.strokeStyle='#1a1430';S.lineWidth=.5;S.stroke()}S.restore()};

/* ---------- the five experts at home ---------- */
STATIONS.Ashlyn.pet.draw=shepherd;
STATIONS.Ave.draw=(e,t)=>{if(e.hph){hkDraw(e,t);return}const w=ago('wrap',6.5);if(w>=0){cell3('Ave',V3P.fwrap,100,188,false);for(let k=0;k<3;k++){const ph=(t*.5+k/3)%1;S.globalAlpha=.4*Math.sin(ph*Math.PI);dot(100+Math.sin(ph*6+k)*1.4,173-ph*10,.8+ph,'#fff');S.globalAlpha=1}return}
  personFront(e.a,100,188,t,'read');const fp=(t%5)/.7;if(fp<1){S.save();S.globalAlpha=.95;S.translate(100,176.5);S.scale(Math.cos(fp*Math.PI),1);rr(0,-3.6-Math.sin(fp*3.14)*1.5,5,4.4,.4,'#fffaf0');S.restore()}
  if(ago('mark',3.6)>=0){rr(99.2,176.4,1.7,8,.3,'#e8303f');quadPath([[99.2,184.2],[100.05,183],[100.9,184.2],[100.9,186],[100.05,184.8],[99.2,186]]);S.fill()}};
STATIONS.Ashlyn.draw=(e,t)=>{if(e.hph){hkDraw(e,t);return}const s=ago('spin',1.3);if(s>=0){const k=Math.floor(ez(s/1.3)*8)%4;if(k===1)cell3('Ashlyn',V3P.back,318,178,false);else if(k===3)cell3('Ashlyn',V3P.fsit,318,178,false);else cell3('Ashlyn',V3P.sitbounce,318,178,k===2);return}
  const dr=ago('drink',2.4);if(dr>=0&&dr<2.1){cell3('Ashlyn',V3P.smoke,318,178,false);putT('mug','',360,177,-.25*Math.min(1,dr),1,1,-34,-17);const dk=dxs().drink;if(dr>.9&&!dk.said){dk.said=1;sp('ash','Какао охололо 😤',318,140,2)}return}
  person(e.a,318,178,0,false,2,'type',t)};
STATIONS.Lisa.draw=(e,t)=>{if(e.hph){hkDraw(e,t);return}const c=ago('case',5.2);if(c>=0){lisaCase(e,t,c);return}const a=e.a,x=146,y=205;if(!ROOM.lisaT)ROOM.lisaT=T;const q=(T-ROOM.lisaT)/1.4,ph=q%1,i=Math.floor(q)%7,th=ph>.35&&ph<.75;put('pile');
  person(a,x,y,0,false,2,th?'give':'pet',t);if(th){const u=seg(ph,.35,.75);v3cloth(i,lerp(x+11,170,u),lerp(y-14,y-8,u)-Math.sin(u*Math.PI)*13,u*5,.7)}else if(ph<=.35)v3cloth(i,x+11,y-8,0,.7);
  const k=Math.floor((T-ROOM.lisaT)/2.2)%6,ap=seg((T-ROOM.lisaT)%2.2,0,.3),bx=x+9,by=y-54+Math.sin(t*1.5)*.8;S.globalAlpha=.94;dot(x+2,y-36.5,1.1,'#fff');dot(x+4,y-40.5,1.8,'#fff');for(const [dx,dy,r] of [[-9,1,5.5],[-3,-4,7],[5,-3,6.6],[10,1.5,5.4],[2,3.4,6.6],[-5,4,5.6]])dot(bx+dx,by+dy,r,'#fff');S.globalAlpha=1;const s=ap<1?.6+.4*ap+Math.sin(ap*3.14)*.15:1;emo(['✈️','🌴','🏔️','📷','📍','☀️'][k],bx+1,by,11*s)};
{const T0=STATIONS.Teresa;T0.pet.draw=smallDog}
STATIONS.Daimon.draw=(e,t)=>{const x=252,sy=208,om=ago('om',3.4),po=ago('pour',3.8);if(e.zT==null)e.zT=T;const cyc=(T-e.zT)%13,angry=cyc>9.2,zen=!angry;shadowV(x,sy+1,15,.4);put('mat');
  if(om>=0){const k=Math.sin(om/3.4*Math.PI);v3glow(x,sy-12,40,'#8fd0ff',.55*k)}
  if(zen){const g=.5+.5*Math.sin(t*1.6);v3glow(x,sy-13,28,'#7fc4ff',.26+.12*g);v3glow(x,sy-13,17,'#fff0b0',.2+.1*g)}
  const lift=angry?-1:zen?Math.sin(t*1.6)*.7-.7:0;cell3('Daimon',V3P[angry||po>=1.3?'flotusA':'flotus'],x,sy+lift+1,false);
  if(zen)for(let k=0;k<8;k++){const ph=(t*.22+k/8)%1;S.globalAlpha=Math.sin(ph*Math.PI);dot(x+Math.sin(k*2.3+ph*4)*15,sy-6-ph*30,.5,'#fff6c2');S.globalAlpha=1}
  if(angry&&!e.zSaid){e.zSaid=1;speak('daimon','І це, по-вашому, латте?!!!',x,sy+lift-32,3.4)}if(!angry)e.zSaid=0;
  if(om>=0)for(let k=0;k<6;k++){const ph=(om*.5+k/6)%1;S.globalAlpha=(1-ph)*.95;note(x-15+k*6+Math.sin(ph*6+k)*2,sy-14-ph*26,'#cfeaff',7);S.globalAlpha=1}
  if(po>=0){if(po<1.3){S.save();S.translate(262,sy-20);S.rotate(-1.1*Math.min(1,po/.25));rr(-2.6,-4,5.2,8.4,.6,'#fbfcff');rr(-2.6,-.4,5.2,2.2,.2,'#3f78d8');quadPath([[-2.6,-4],[0,-6.4],[2.6,-4]]);S.fillStyle='#dfe8f8';S.fill();S.restore();if(po>.25&&po<1.15)line([[256,sy-21],[253.6,sy-17],[253,sy-9]],1,'#ffffff')}
    else{const pr=dxs().pour;if(!pr.said){pr.said=1;sp('daimon2','Ну от, тепер майже латте ☕',x,sy-32,2.6)}}}};

/* ---------- the room: background and depth-sorted furniture ---------- */
ROOMDEF.dog.bg=function(h,t){S.imageSmoothingEnabled=true;S.imageSmoothingQuality='high';S.fillStyle='#171126';S.fillRect(0,0,W,H);v3outside(t);v3window(t);put('bg');
  dxHeart(t);dxStickers(t);S.save();S.globalAlpha=.1;for(const [x0,y0] of [[90,40],[96,40],[122,66]]){quadPath([[x0,y0+22],[x0+12,y0],[x0+15,y0],[x0+3,y0+22]]);S.fillStyle='#fff';S.fill()}S.restore();
  v3wallPaws();v3sill(t);dxNeon(t);dxPictures(t);dxBookcaseBG(t);dxFairy(t);dxRug(t)};
ROOMDEF.dog.furn=[
  {y:-1,draw:t=>dxPrints(t)},{y:1,draw:t=>dxDoorFX(t)},{y:60,draw:t=>dxBookcaseFG(t)},
  {y:95.4,draw:()=>put('catbed')},{y:96,draw:t=>{dxCurtains(t);dxGarland(t)}},{get y(){return catPose(T).key},draw:t=>drawCat(t)},
  {y:140,draw:t=>v3sofa(t)},{y:140.1,draw:t=>dxRecord(t)},{y:140.5,draw:t=>dxSofaFound(t)},{y:149,draw:()=>put('sofaarms')},{y:150,draw:t=>v3tree(t)},{y:146,draw:t=>dxPlant(t)},
  {y:165,draw:()=>put('lamp')},{y:200,draw:()=>{put('armchair');if(!plaidOff())put('plaid')}},{y:205,draw:()=>put('chairarms')},{y:197,draw:t=>skBook(t)},
  {y:183.4,draw:t=>v3desk(t)},{y:183.5,draw:t=>v3chair(t)},
  {y:205,draw:t=>dxSuitcase(t)},{y:206.5,draw:t=>dxPouf(t)},{y:207,draw:t=>dxDogBed(t)},{get y(){return dxBoneKey()},draw:t=>dxBone(t)},{get y(){return dxThiefKey()},draw:t=>dxThief(t)},
  ...HKCUSH.map((c,i)=>({y:c.y-2.5,draw:t=>dxCushion(c,i,t)})),{y:HKY+.2,draw:t=>hookah(t)},{y:230,draw:t=>hookahFX(t)},{y:SKSPOT.y,draw:t=>skFloor(t)}];
ROOMDEF.dog.fg=function(h,t){curtainDim(t);serpentines(t);deskPanel(t);
  if(!V3.vg){V3.vg=S.createRadialGradient(192,112,120,192,112,235);V3.vg.addColorStop(0,'rgba(10,4,24,0)');V3.vg.addColorStop(1,'rgba(10,4,24,.5)')}S.fillStyle=V3.vg;S.fillRect(0,0,W,H)};

/* ---------- a page of its own: opens right inside the house, «На вулицю» goes to the town ---------- */
HDX=false;setHD=function(){};trailDraw=function(){};
const V3TOWN=location.protocol==='file:'?'https://an-eck.github.io/Christmas/town/':'../town/';
leave=function(){if(mode==='inside')location.href=V3TOWN};
document.getElementById('out').addEventListener('click',e=>{e.stopImmediatePropagation();leave()},true);
findPerson=(o=>function(q){const a=AGENTS.find(x=>x.name.toLowerCase().startsWith(q.trim().toLowerCase()));if(q.trim()&&a&&!(a.state==='in'&&a.house==='dog')){toast(a.name+' зараз не в цьому будиночку 🐾');return}o(q)})(findPerson);
{const el=document.getElementById('load3d'),total=V3.left,iv=setInterval(()=>{el.firstElementChild.style.width=Math.round(100*(1-V3.left/total))+'%';
    if(V3.left<=0||performance.now()>25000){clearInterval(iv);V3.ready=true;el.classList.add('hide');enter(HID.dog);mt=1.25}},60)}
