/* Town: the log cabins (doors, windows, signs, chimneys) and the garlands between them. */
'use strict';
/* ---------- cabin ---------- */
function cabin(h,t){const {x,b,w,wh,rh}=h,x0=Math.round(x-w/2),top=b-wh,ov=5,hw0=Math.round(w/2+ov);
  S.globalAlpha=.25;R(x0-4,b,w+8,3,'#7a88c8');S.globalAlpha=1;
  const chx=Math.round(x+w/4-3);R(chx,top-rh-3,6,Math.round(rh*.7)+3,'#5f5a69');for(let y=top-rh-1;y<top-rh*.3;y+=3)R(chx,y,6,1,'#4d4957');R(chx-1,top-rh-4,8,2,'#eef3ff');
  for(let y=top;y<b;y+=4){R(x0,y,w,4,((y-top)/4)%2?'#74462a':'#7f4e2e');R(x0,y,w,1,'#91603a');R(x0,y+3,w,1,'#4a2b18')}
  for(let y=top;y<b;y+=4)for(const ex of [x0-2,x0+w-1]){R(ex,y,3,3,'#b07c45');R(ex+1,y+1,1,1,'#7a5230')}
  const g=(.85+.15*Math.sin(t*6+x)*Math.sin(t*2.3))*(1-.7*TOD.L),wy=top+Math.round(wh*.3);
  for(const wx of [x0+4,x0+w-13]){R(wx,wy,9,8,'#3e2415');S.globalAlpha=g;R(wx+1,wy+1,7,6,'#ffc44d');R(wx+2,wy+2,5,4,'#ffe28f');S.globalAlpha=1;R(wx+4,wy+1,1,6,'#3e2415');R(wx+1,wy+4,7,1,'#3e2415');R(wx-1,wy+8,11,1,'#eef3ff')}
  // door
  const dx=Math.round(x-5),dy=b-16,o=h.open;
  R(dx-1,dy-1,12,17,'#3e2415');
  // door on a left hinge, swinging OUT towards the viewer: the free edge travels left and grows taller (perspective)
  const th=o*1.95,cw=Math.cos(th),sw=Math.sin(th),xe=dx+10*cw,grow=4.5*sw;
  if(o>0){R(dx,dy,10,16,'#ffb347');R(dx+1,dy+1,8,14,'#ffd27a');R(dx+2,dy+3,6,10,'#fff0b8');
    S.globalAlpha=.35*o;for(let r=0;r<10;r++)R(dx-r,b+r,10+r*2,1,'#ffd27a');S.globalAlpha=1}
  // people stepping inside: drawn within the door frame, so the closing leaf hides them
  for(const a of AGENTS)if(a.doorway===h){S.save();S.beginPath();S.rect(dx,dy,10,16);S.clip();
    person(a,Math.round(a.x),Math.round(a.y),a.inStep?Math.floor(T*7+a.ph)%2:0,a.dir<0,1,a.inStep?'walk':'idle',T);
    S.globalAlpha=.22;R(dx,dy,10,16,'#7a3d10');S.globalAlpha=1;S.restore()}
  if(o<=0){R(dx,dy,10,16,'#5c351d');R(dx+3,dy,1,16,'#4a2a17');R(dx+6,dy,1,16,'#4a2a17');R(dx+8,dy+8,1,1,'#e9c15c');
    R(dx+3,dy+2,4,1,h.col);R(dx+3,dy+5,4,1,h.col);R(dx+2,dy+3,1,2,h.col);R(dx+7,dy+3,1,2,h.col);R(dx+4,dy+5,2,1,'#d03a3a')}
  else{const inner=cw<0,x0=Math.min(dx,Math.round(xe)),x1=Math.max(dx,Math.round(xe)),span=Math.max(1,x1-x0);
    for(let x=x0;x<=x1;x++){const u=cl(Math.abs(x-dx)/Math.max(.5,Math.abs(xe-dx)),0,1),top=Math.round(dy-grow*u*.6),hh=Math.round(16+grow*u);
      let c=inner?'#7a4a2b':'#5c351d';if(!inner&&span<4)c='#4a2a17';
      const fu=Math.round(u*3*100)/100;if(span>=4&&(Math.abs(u-.33)<.5/span||Math.abs(u-.66)<.5/span))c=inner?'#6a3f24':'#4a2a17';
      R(x,top,1,hh,c)}
    const ex=Math.round(xe),eu=1;R(ex,Math.round(dy-grow*.6),1,Math.round(16+grow),'#3a2112');
    if(span>=3){const kx=Math.round(lerp(dx,xe,.82));R(kx,Math.round(dy+8-grow*.3),1,1,'#e9c15c')}
    if(!inner&&span>=7){const wx=Math.round(lerp(dx,xe,.5));R(wx-1,dy+2,3,1,h.col);R(wx-1,dy+5,3,1,h.col)}}
  R(dx-2,b-1,14,1,'#eef3ff');
  // sign
  const sy=top+2;R(x-8,sy,16,7,'#3e2415');R(x-7,sy+1,14,5,'#d8b27a');sprite(ICON[h.icon],{'#':h.col==='#ffd166'||h.col==='#f2c14e'?'#b07a12':h.col},x-2,sy+1);
  // roof
  for(let i=0;i<rh;i++){const y=top-rh+i,hw=Math.round(hw0*(i+1)/rh);R(x-hw,y,hw*2,1,'#e8eefc');R(x,y,hw,1,'#cbd4ef');if(i===0)R(x-hw,y,hw*2,1,'#ffffff')}
  R(x-hw0,top-1,hw0*2,2,'#3d2516');for(let k=0;k*5<hw0*2-3;k++)R(x-hw0+2+k*5,top+1,1,1+(k%3),'#cfe2ff');
  if(h.flag){R(x,top-rh-11,1,11,'#3e2415');const f=Math.round(Math.sin(t*5));R(x+1,top-rh-11,7,2,'#ffd166');R(x+1,top-rh-9+0,7+f,2,'#f2b33d')}
  for(let k=0;k<6;k++){const ph=(t*.35+k/6+x*.01)%1,s=ph>.5?2:1;S.globalAlpha=.5*(1-ph);R(chx+2+Math.sin(ph*5+k)*2+ph*6,top-rh-6-ph*28,s,s,'#c9d0ea')}S.globalAlpha=1;
  if(h.hot>0){S.globalAlpha=h.hot*(.5+.5*Math.sin(t*8));for(const [sx,sy2] of [[-hw0+2,-rh-3],[hw0-3,-rh+2],[0,-rh-6]]){R(x+sx,top+sy2,1,3,'#fff6c2');R(x+sx-1,top+sy2+1,3,1,'#fff6c2')}S.globalAlpha=1}}

/* ---------- garlands ---------- */
const BUL=['#ff5a5a','#ffd166','#6fdc8c','#7bdff2','#ff8fd1'];
function garland(ax,ay,bx,by,sag,t,sd){const n=Math.max(2,Math.round(Math.abs(bx-ax)));
  for(let i=0;i<=n;i++){const u=i/n,x=lerp(ax,bx,u),y=lerp(ay,by,u)+sag*Math.sin(u*Math.PI);R(x,y,1,1,'#2b2f45');
    if(i%4===2){const k=(i/4|0)+sd,on=Math.sin(t*3.2+k*1.9)>-.25,c=BUL[k%BUL.length];if(on){S.globalAlpha=.35;R(x-1,y,3,3,c);S.globalAlpha=1;R(x,y+1,1,1,c)}else R(x,y+1,1,1,'#3b3f55')}}}
function garlands(t){const eave=h=>h.b-h.wh-1,L=h=>Math.round(h.x-h.w/2)-4,Rt=h=>Math.round(h.x+h.w/2)+3;
  const back=HOUSES.slice(0,3),front=HOUSES.slice(3);let s=0;
  for(const row of [back,front])for(let i=0;i<row.length-1;i++)garland(Rt(row[i]),eave(row[i]),L(row[i+1]),eave(row[i+1]),7,t,s+=5)}
