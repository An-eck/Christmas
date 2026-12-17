/* Agents: drawing people, bubbles, effects and street props. */
'use strict';
function drawAgent(a,t){if(a.state==='in'||a.doorway)return;const c=a.cur,moving=c&&(c.k==='walk'||c.k==='move'||c.k==='chase')&&!(c.hold&&c.ri>=c.hold);
  let pose=a.po&&T<a.po.until?a.po.pose:a.pose;if(pose==='walk'&&!moving)pose='idle';const f=moving?Math.floor(t*7+a.ph)%2:0;
  S.globalAlpha=a.fade;person(a,Math.round(a.x),Math.round(a.y),f,a.dir<0,1,pose,t);S.globalAlpha=1}
function drawBubbles(t){for(const a of AGENTS){if(a.state==='in'||a.fade<1||a.doorway)continue;const b=a.bubT&&T<a.bubT.until?a.bubT.type:a.bub;if(!b)continue;const lie=a.pose==='lieF'||a.pose==='lieB'||a.pose==='angel';bubble(Math.round(a.x)+1,Math.round(a.y)-(lie?16:26),b)}}
function drawFX(t){for(const b of BALLS){const u=(T-b.t0)/b.d;R(lerp(b.x0,b.x1,u),lerp(b.y0,b.y1,u)-b.h*Math.sin(u*Math.PI),2,2,'#ffffff');R(lerp(b.x0,b.x1,u),lerp(b.y0,b.y1,u)-b.h*Math.sin(u*Math.PI)+1,2,1,'#c9d3f0')}
  for(const f of FX){const u=(T-f.t0)/.8;if(f.k==='flash'){S.globalAlpha=1-u;disc(Math.round(f.x),Math.round(f.y),Math.round(4+u*10),'#ffffff');S.globalAlpha=1}
    else{S.globalAlpha=1-u;for(let i=0;i<8;i++){const a2=i/8*6.28;R(f.x+Math.cos(a2)*u*(f.k==='puff'?9:5),f.y+Math.sin(a2)*u*(f.k==='puff'?5:4)-u*3,f.k==='puff'?2:1,f.k==='puff'?2:1,'#ffffff')}S.globalAlpha=1}}
  for(const s of SCENES)if(s.steam)for(const a of s.steam()){for(let k=0;k<3;k++){const ph=(t*.6+k/3)%1;S.globalAlpha=.6*(1-ph);R(a.x+(a.dir>0?5:-6)+Math.sin(ph*6+k),a.y-10-ph*8,1,1,'#ffffff')}S.globalAlpha=1}}
/* props */
function drift(p){for(let i=-9;i<=9;i++){const hh=Math.round(5*Math.sqrt(1-((i/9)**2)));R(p.x+i,p.y-hh,1,hh+1,'#f4f7ff');R(p.x+i,p.y-hh,1,1,'#ffffff');if(i>3)R(p.x+i,p.y-hh+1,1,hh,'#d5ddf2')}}
function ice(p,t){S.globalAlpha=.85;for(let dy=-2;dy<=2;dy++){const w=Math.round(10*Math.sqrt(1-(dy/3)**2));R(p.x-w,p.y+dy,w*2,1,dy<0?'#cfe8ff':'#b6d6f5')}S.globalAlpha=1;if(Math.sin(t*3+p.x)>.6)R(p.x-3,p.y-1,1,1,'#ffffff');R(p.x+4,p.y,2,1,'#ffffff')}
function benchDraw(){const b=SP.bench;R(b.x-7,b.y-5,15,2,'#8a5530');R(b.x-7,b.y-6,15,1,'#f4f7ff');R(b.x-6,b.y-3,1,3,'#5e3a20');R(b.x+6,b.y-3,1,3,'#5e3a20');R(b.x-7,b.y-9,15,1,'#6e4426');R(b.x-6,b.y-9,1,4,'#5e3a20');R(b.x+6,b.y-9,1,4,'#5e3a20')}
function snowmanDraw(sm){const x=Math.round(sm.x||sm.p.x),y=sm.p.y;if(sm.r<=0)return;const r=Math.round(sm.r);disc(x,y-r,r,'#f6f8ff');R(x+1,y-r,r,1,'#dfe6f6');
  if(sm.head){disc(x,y-2*r-2,3,'#ffffff');R(x-1,y-2*r-3,1,1,'#1a1414');R(x+1,y-2*r-3,1,1,'#1a1414');R(x-3,y-2*r+1,7,1,'#d0301f');R(x-1,y-r-2,1,1,'#1a1414');R(x-1,y-r,1,1,'#1a1414')}
  if(sm.nose){R(x+2,y-2*r-2,3,1,'#f08a24');R(x-6,y-r-3,3,1,'#5e3a20');R(x+r+1,y-r-3,3,1,'#5e3a20');R(x+3,y-r-4,1,1,'#5e3a20')}}
function hillDraw(){for(let x=0;x<56;x++){const top=Math.round(112+Math.pow(x/56,1.4)*28);R(x,top,1,150-top,'#eef2fb');R(x,top,1,1,'#ffffff');if(x>30)R(x,top+2,1,3,'#dbe2f5')}}
