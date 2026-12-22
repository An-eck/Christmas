/* Street (town view), 22.12, owner: tap any pine — it shines brighter for a moment and a soft light spreads out from it;
   tap a snowdrift — it swells and springs back to its size, like live snow (with a little puff and a soft crunch).
   Wraps pine() (town/background.js) and drift() (agents/render.js); the click is called from ui/interaction.js.
   Prefix tp/TP. */
'use strict';
const TP={tree:new Map(),drift:new Map()};
// --- pines
const tpTreeAt=(x,y)=>TREES.findIndex(([tx,b,h])=>y<=b&&y>=b-h-3&&Math.abs(x-tx)<=Math.max(3,(y-(b-h))*.42+2));
function tpTreeGlow(x,b,h,u,front){   // u: seconds since the tap (0..2.4)
  const a=u<.25?u/.25:Math.max(0,1-(u-.25)/2.15),cy=b-h*.55;if(a<=0)return;
  S.save();S.globalCompositeOperation='lighter';
  if(!front){const r=h*(.6+Math.min(1,u/1.2)*1.3),g=S.createRadialGradient(x,cy,1,x,cy,r);g.addColorStop(0,`rgba(255,226,150,${.55*a})`);g.addColorStop(.5,`rgba(255,200,110,${.16*a})`);g.addColorStop(1,'rgba(255,190,100,0)');S.fillStyle=g;S.fillRect(x-r,cy-r,2*r,2*r)}
  else{const r=h*.55,g=S.createRadialGradient(x,cy,1,x,cy,r);g.addColorStop(0,`rgba(255,240,190,${.45*a})`);g.addColorStop(1,'rgba(255,240,190,0)');S.fillStyle=g;S.fillRect(x-r,cy-r,2*r,2*r);
    // a few sparkles drifting up out of the branches
    for(let i=0;i<6;i++){const ph=(u*.7+i/6)%1,sx=x+Math.round(Math.sin(i*2.3+u*2)*h*.3),sy=Math.round(b-h*.2-ph*h*.9);S.globalAlpha=a*(1-ph);R(sx,sy,1,1,i%2?'#fff3c0':'#ffd166')}}
  S.restore()}
{const pine0=pine;pine=function(x,b,h,d,t){const k=TREES.findIndex(q=>q[0]===x&&q[1]===b),t0=TP.tree.get(k),u=t0!=null?T-t0:9;
  if(u<2.4)tpTreeGlow(x,b,h,u,false);pine0(x,b,h,d,t);if(u<2.4)tpTreeGlow(x,b,h,u,true);else if(t0!=null)TP.tree.delete(k)}}
function tpTreeTap(i){const t0=TP.tree.get(i);if(t0!=null&&T-t0<.4)return;TP.tree.set(i,T);
  if(typeof tone==='function'){const n=[1318.5,1568,2093][i%3];tone(n,.5,'sine',.035);tone(n*1.5,.6,'sine',.02,.06)}}
// --- snowdrifts: a springy swell (1 → 1.22 → a hair under → 1)
const tpDriftAt=(x,y)=>SP.drift.findIndex(p=>Math.abs(x-p.x)<=10&&y>=p.y-8&&y<=p.y+2);
function tpDriftK(u){if(u<.14)return 1+.22*ez(u/.14);const v=(u-.14)/.66;return v>=1?1:1+.22*Math.exp(-v*4.2)*Math.cos(v*Math.PI*2.6)}
{const drift0=drift;drift=function(p){const t0=TP.drift.get(p),u=t0!=null?T-t0:9;if(u>=.9){if(t0!=null)TP.drift.delete(p);drift0(p);return}
  const k=tpDriftK(u),wx=k,hy=k+(k-1)*.4;
  for(let i=-10;i<=10;i++){const xi=i/wx;if(Math.abs(xi)>9)continue;const hh=Math.round(5*hy*Math.sqrt(1-((xi/9)**2)));R(p.x+i,p.y-hh,1,hh+1,'#f4f7ff');R(p.x+i,p.y-hh,1,1,'#ffffff');if(xi>3)R(p.x+i,p.y-hh+1,1,hh,'#d5ddf2')}
  if(u<.5)for(let i=0;i<7;i++){const a=-Math.PI*(.12+.76*i/6),r=4+u*22;S.globalAlpha=1-u/.5;R(Math.round(p.x+Math.cos(a)*r*1.3),Math.round(p.y-5+Math.sin(a)*r*.7+u*u*30),1,1,'#ffffff');S.globalAlpha=1}}}
function tpDriftTap(i){const p=SP.drift[i],t0=TP.drift.get(p);if(t0!=null&&T-t0<.25)return;TP.drift.set(p,T);
  if(typeof noise==='function'){noise(.12,.05,'lowpass',900,1);noise(.07,.025,'bandpass',2600,2,.03)}}
function tpClick(x,y){const d=tpDriftAt(x,y);if(d>=0){tpDriftTap(d);return true}const i=tpTreeAt(x,y);if(i>=0){tpTreeTap(i);return true}return false}
