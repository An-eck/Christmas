/* Rooms: reusable furniture and decorations (sofa, pouf, tree, gifts, desk, monitor, shepherd...). */
'use strict';
/* ---------- sprites in the rooms (drawn at 2x) ---------- */
const GSD={B:'#2a201c',T:'#b9773d',D:'#8a5527',k:'#111111',K:'#0b0909',P:'#e8747c',W:'#d9a86c'};
const GSD_SIT=[
 "...........B..B.",
 "...........BB.BB",
 "..........BBTTBB",
 "..........BTTkTT",
 "..........TTTTTK",
 "..........BTTTP.",
 ".........BBTTT..",
 "........BBBBTT..",
 ".......BBBBBTT..",
 "......DBBBBBTTT.",
 ".....DDBBBBDTWT.",
 "....DD.DDDDDTWT.",
 "...DD..TTTDDTWT.",
 "......TTTTTTTTTT"];
const GSD_RUN=[[
 "................B..B",
 "...............BBTBB",
 "...............BTTkT",
 "..DD..BBBBBBBBBTTTTK",
 ".D...BBBBBBBBBBTTP..",
 "D....TBBBBBBBBTTT...",
 ".....TTTTTTTTTTTT...",
 ".....TT.T....TT.T...",
 "....T...T...T....T..",
 "...T.....T.T......T."],[
 "................B..B",
 "...............BBTBB",
 "...............BTTkT",
 ".DD...BBBBBBBBBTTTTK",
 "D....BBBBBBBBBBTTP..",
 ".....TBBBBBBBBTTT...",
 ".....TTTTTTTTTTTT...",
 ".....T.TT....T.TT...",
 "......TT......TT....",
 "......T.T.....T.T..."]];
function shepherd(p,e,t){const x=Math.round(p.x),y=Math.round(p.y);
  if(p.moving){const f=GSD_RUN[Math.floor(t*12)%2];spr(f,GSD,x-20,y-20,2,p.dir<0)}
  else{const pet=e.seated,bob=pet?Math.round((Math.sin(t*5)+1)*.5):0;spr(GSD_SIT,GSD,x-16,y-28+bob,2,false);{const hx=x-16,hy=y-28+bob;R(hx+25,hy-3,6,3,'#c62a3a');R(hx+29,hy-5,4,3,'#c62a3a');R(hx+33,hy-6,3,3,'#f5f3ef');R(hx+23,hy,10,2,'#f5f3ef')}
    if(pet){if(Math.floor(t*1.5)%3===0)sprite(ICO.heart,{'#':'#e8414f'},x+4,y-40)}}
  if(hdOn())hdShepherd(p,!p.moving)}

function xmasTree(cx,base,hh,t,mode=0){if(ROOM)ROOM.treePos={x:cx,y:base,h:hh};
  R(cx-2,base-6,5,6,'#5e3a20');
  const tiers=4,th=(hh-8)/tiers;
  for(let r=0;r<hh-8;r++){const ti=Math.floor(r/th),wi=r-ti*th,hw=Math.floor(2+wi*.9+ti*2.2),y=base-hh+2+r;
    R(cx-hw,y,hw*2+1,1,'#1f5a3a');R(cx-hw,y,Math.ceil(hw*.7),1,'#2e7a4e');if(wi<1)R(cx-hw,y,hw*2+1,1,'#e1e8f8');
    if(r%5===3)for(let k=-hw+1;k<hw;k+=4){const on=mode===1?((k+r+Math.floor(t*10))%12+12)%12<4:mode===2?true:mode===3?Math.sin(t*9+k*2.1+r*1.7)>.2:Math.sin(t*3+k*1.3+r)>-.1,lc=mode===2?'#ffd98a':mode===3?BUL[Math.abs(k+r+Math.floor(t*6))%5]:BUL[Math.abs(k+r)%5];R(cx+k,y,1,1,on?lc:'#2a3a3a');if(on){S.globalAlpha=.25;R(cx+k-1,y-1,3,3,lc);S.globalAlpha=1}}
    if(r%9===6){R(cx-hw+3,y,2,2,'#e8414f');R(cx+hw-4,y+1,2,2,'#f0c64a')}}
  for(let r=0;r<hh-10;r+=7){const hw=Math.floor(2+(r%th)*.9+Math.floor(r/th)*2.2);for(let k=-hw;k<=hw;k++)if((k+r)%2===0)R(cx+k,base-hh+4+r+Math.round(Math.abs(k)*.3),1,1,'#f0c64a')}
  const g=.6+.4*Math.sin(t*4);S.globalAlpha=.35*g;disc(cx,base-hh,5,'#fff1a8');S.globalAlpha=1;R(cx-1,base-hh-2,3,3,'#ffd166');R(cx,base-hh-4,1,7,'#ffd166');R(cx-3,base-hh-1,7,1,'#ffd166')}
const GIFTS=[[0,9,8,'#c62a3a','#f0c64a'],[10,7,6,'#2e7a4e','#e8414f'],[-9,8,7,'#3a6fd0','#f5f3ef'],[18,6,10,'#c86b8a','#f5f3ef']];
const giftBox=(x,base,i)=>{const [dx,w,h]=GIFTS[i];return[x+dx,base-h-2,x+dx+w,base]};
function gifts(x,base,opened){GIFTS.forEach(([dx,w,h,c,rb],i)=>{const op=opened&&opened[i];
  if(op){R(x+dx,base-h+2,w,h-2,c);R(x+dx+1,base-h+2,w-2,2,shade(c,-.4));R(x+dx-1,base-h-2,w+2,2,c);R(x+dx+Math.floor(w/2),base-h-2,1,2,rb);if(Math.sin(T*6+i)>.3)R(x+dx+Math.floor(w/2),base-h-5,1,1,'#fff6c2')}
  else{R(x+dx,base-h,w,h,c);R(x+dx+Math.floor(w/2),base-h,1,h,rb);R(x+dx,base-h+Math.floor(h/2),w,1,rb);R(x+dx+Math.floor(w/2)-1,base-h-2,3,2,rb)}})}
function stockings(x0,y,n,gap){const C=['#c62a3a','#2e7a4e','#c62a3a','#3a6fd0','#c86b8a','#2e7a4e'];for(let i=0;i<n;i++){const x=x0+i*gap,sw=Math.round(Math.sin(performance.now()/700+i)*.6);R(x+1,y-2,1,2,'#d8cfbf');R(x+sw,y,5,7,C[i%6]);R(x+sw,y,5,2,'#f5f3ef');R(x+sw+2,y+5,5,3,C[i%6]);R(x+sw+5,y+6,1,2,'#f5f3ef')}}
/* ---------- small things ---------- */
function glowCone(x0,y0,x1,y1,w0,w1,a,c){S.globalAlpha=a;for(let y=y0;y<=y1;y++){const u=(y-y0)/Math.max(1,y1-y0),cx=lerp(x0,x1,u),w=lerp(w0,w1,u);R(cx-w/2,y,w,1,c)}S.globalAlpha=1}
function rug(cx,cy,rx,ry,c1,c2){for(let r=-ry;r<=ry;r++){const w=Math.round(rx*Math.sqrt(1-(r/ry)**2));R(cx-w,cy+r,w*2,1,Math.abs(r)%4===0?c2:c1)}}
// 3-seat sofa against the back wall: back+seat (drawn behind people), arms (drawn in front)
function sofaBack(x,y,c,cd,cl2){R(x,y-36,104,22,cd);for(let i=0;i<3;i++){R(x+3+i*33,y-34,32,18,c);R(x+3+i*33,y-34,32,1,cl2)}R(x,y-16,104,8,c);R(x,y-16,104,1,cl2);R(x,y-8,104,8,cd);R(x+2,y,3,2,'#2a1d14');R(x+99,y,3,2,'#2a1d14')}
function sofaArms(x,y,c,cd,cl2){for(const ax of [x-8,x+104]){R(ax,y-26,8,26,c);R(ax,y-27,8,2,cl2);R(ax,y-6,8,6,cd)}}
function pouf(x,y,c,cd){for(let r=0;r<12;r++){const w=Math.round(10*Math.sqrt(1-((r-6)/7)**2));R(x-w,y-12+r,w*2,1,r<3?c:r>9?cd:c)}R(x-9,y-11,18,1,'rgba(255,255,255,.25)');for(let i=-6;i<=6;i+=4)R(x+i,y-7,1,1,cd)}
function plant(x,y,big){R(x-4,y-8,9,8,'#a0522d');R(x-4,y-8,9,2,'#7a3b22');const L=big?[[0,-20],[-5,-16],[4,-17],[-7,-11],[6,-12],[-2,-14],[2,-24]]:[[0,-14],[-4,-11],[3,-12]];for(const [lx,ly] of L)R(x+lx-1,y+ly,3,5,'#5fa36a');for(const [lx,ly] of L)R(x+lx,y+ly+5,1,3,'#3c6e48')}

// monitor seen from the side: we only see its thin edge and stand, the screen faces Ashlyn
function sideMonitor(on,t){const x=340,top=141;
  if(on){S.globalAlpha=.1+.03*Math.sin(t*2);for(let r=0;r<10;r++)R(x-2-r*1.3,top+2+r*.4,1.3,14-r*.8,'#9ab4ff');S.globalAlpha=1}
  R(x,top,2,16,'#2e2e38');R(x,top,1,16,on?'#6a7ab0':'#44444f');            // thin front bezel (screen faces left)
  for(let c=0;c<4;c++){const hg=14-c*2;R(x+2+c,top+1+c,1,hg,c%2?'#24242c':'#2a2a33')} // tapered back casing
  R(x,top-1,2,1,'#55556a');R(x+3,top+7,2,2,'#1a1a20');
  R(x+3,top+15,2,5,'#2a2a33');R(x-2,top+20,10,1,'#2a2a33');R(x-2,top+21,10,1,'#1d1d24')}
// compact computer desk along the right wall (top surface follows the wall's perspective)
const DESK=s=>{const fy=lerp(166,198,s),wx=312+(fy-BY1)*(W-BX1)/(H-BY1),ty=fy-17;return{bx:wx,by:ty,fx:wx-30,fy2:ty+2,floor:fy}};
const onTop=(s,u)=>{const d=DESK(s);return{x:lerp(d.fx,d.bx,u),y:lerp(d.fy2,d.by,u)}};
function deskArt(){const N=40;
  // drawer unit under the far end (front face)
  for(let i=0;i<=12;i++){const d=DESK(i/40);R(d.fx+1,d.fy2+3,1,d.floor-d.fy2-3,i===0||i===12?'#b8b0a4':'#d8d0c4')}
  for(const f of [.33,.66]){for(let i=1;i<12;i++){const d=DESK(i/40);R(d.fx+1,Math.round(d.fy2+3+(d.floor-d.fy2-3)*f),1,1,'#a8a094')}}
  for(const f of [.17,.5,.83]){const d=DESK(6/40);R(d.fx+1,Math.round(d.fy2+3+(d.floor-d.fy2-3)*f),1,1,'#4a4a52')}
  // thin metal legs at the near end
  {const d=DESK(1);R(d.fx+1,d.fy2+3,2,d.floor-d.fy2-3,'#2a2a33');R(d.bx-4,d.by+3,2,d.floor-d.by-6,'#22222a');R(d.fx+1,d.fy2+12,Math.round(d.bx-d.fx-4),1,'#2a2a33')}
  // light wooden top + front edge
  for(let i=0;i<=N;i++){const d=DESK(i/N);for(let k=0;k<=30;k++){const u=k/30;R(lerp(d.fx,d.bx,u),lerp(d.fy2,d.by,u),1,1,u<.08?'#e0c495':'#c9a77a')}R(d.fx,d.fy2+1,1,2,'#a8865a')}}
function wallDesk(t){const on=ROOM&&ROOM.seated&&ROOM.seated.has('Ashlyn');
  layer('desk',deskArt);
  sideMonitor(on,t);
  // keyboard near the front edge, mouse, mug, candy cane
  for(let k=0;k<9;k++){const p=onTop(.56+k*.02,.18);R(p.x,p.y-1,3,1,k%3===0&&on&&Math.floor(t*9+k)%2?'#9aa8ff':'#2b2d31')}
  {const p=onTop(.86,.2);R(p.x,p.y-1,2,1,'#2b2d31')}
  {const p=onTop(.95,.55);R(p.x,p.y-4,4,4,'#e9dcc3');R(p.x+4,p.y-3,1,2,'#e9dcc3');if(on)for(let k=0;k<3;k++){const ph=(t*.6+k/3)%1;S.globalAlpha=.6*(1-ph);R(p.x+1+Math.sin(ph*6+k),p.y-5-ph*8,1,1,'#ffffff')}S.globalAlpha=1}
  {const p=onTop(.08,.6);R(p.x,p.y-8,1,8,'#f5f3ef');R(p.x+1,p.y-9,2,1,'#e8414f');R(p.x+3,p.y-8,1,2,'#f5f3ef');R(p.x,p.y-6,1,1,'#e8414f');R(p.x,p.y-3,1,1,'#e8414f')}
  // PC tower on the floor under the near end, with a slow RGB strip
  {const x=338,b=200;R(x,b-15,8,15,'#1d1d24');R(x,b-15,8,1,'#3a3a46');R(x+1,b-13,6,1,'#2a2a33');const hue=(t*60)%360;R(x+6,b-12,1,10,`hsl(${hue},90%,60%)`);R(x+2,b-4,2,1,on?'#6fdc8c':'#2a4a3a')}}
