/* Town: Santa flying over and falling snow. */
'use strict';
/* ---------- santa sleigh ---------- */
function santa(t){const P=22,u=(t%P)/9;if(u>1)return;const x=Math.round(lerp(-70,W+20,u)),y=Math.round(34+Math.sin(u*Math.PI*2)*6)-(typeof sgHop==='function'?sgHop():0);   // sgHop: a little jump when he drops presents (features/santa-gifts.js)
  for(let i=1;i<14;i++){const px=x-i*4,py=y+6+Math.sin((u-i*.01)*Math.PI*2)*6;if(Math.sin(t*9+i)>.2){S.globalAlpha=1-i/14;R(px,py,1,1,i%2?'#fff3b0':'#ffd166')}}S.globalAlpha=1;
  const lf=Math.floor(t*8)%2;
  for(const [rx,lead] of [[x+22,0],[x+36,1]]){R(rx,y+2,9,4,'#8a5a34');R(rx+7,y,3,3,'#8a5a34');R(rx+9,y+1,1,1,lead?'#ff3b3b':'#2a1d14');R(rx+7,y-2,1,2,'#d9c7a0');R(rx+9,y-3,1,3,'#d9c7a0');R(rx+6,y-3,1,1,'#d9c7a0');
    R(rx,y+3,9,1,'#6e4522');R(rx+1,y+6,1,2+lf,'#5e3a20');R(rx+3,y+6,1,3-lf,'#5e3a20');R(rx+6,y+6,1,2+lf,'#5e3a20');R(rx+8,y+6,1,3-lf,'#5e3a20');R(rx,y+2,1,1,'#f2efe8')}
  for(let i=0;i<16;i++)R(x+12+i,y+3+Math.round(Math.sin(i*.4)),1,1,'#f0c64a');
  R(x,y-1,5,5,'#9b6a3c');R(x+1,y-2,3,1,'#6e4826');
  R(x+4,y-2,6,5,'#c62a3a');R(x+6,y-6,3,3,'#f2b48e');R(x+6,y-4,4,3,'#f5f3ef');R(x+5,y-8,4,2,'#c62a3a');R(x+4,y-8,1,1,'#f5f3ef');R(x+5,y-6,4,1,'#f5f3ef');R(x+8,y-5,1,1,'#2a1d14');
  R(x-1,y+3,15,5,'#c62a3a');R(x-1,y+3,15,1,'#e2495b');R(x+13,y+1,2,4,'#c62a3a');R(x-1,y+5,15,1,'#f0c64a');R(x-2,y+9,17,1,'#f0c64a');R(x+15,y+8,1,1,'#f0c64a');R(x+1,y+8,1,1,'#f0c64a');R(x+11,y+8,1,1,'#f0c64a')}

/* ---------- snow ---------- */
// three depth layers: far dots, small plus-shaped flakes, near six-armed crystals (bigger = faster + more sway)
const FL=Array.from({length:150},()=>{const z=rnd(),s=z<.45?0:z<.85?1:2;return{x:rnd()*W,y:rnd()*H,v:[5,9,15][s]+rnd()*5,sw:[2,3.5,5][s],p:rnd()*6.3,s}});
function snow(t){for(const f of FL){const y=((f.y+f.v*t)%(H+4))-2,x=((f.x+Math.sin(t*.9+f.p)*f.sw)%W+W)%W;S.globalAlpha=[.55,.8,.95][f.s];flake(x,y,f.s,f.p)}S.globalAlpha=1}
const GLIT=Array.from({length:60},()=>({x:rnd()*W,y:112+rnd()*100,p:rnd()*6.3}));
function glitter(t){for(const g of GLIT){const a=Math.sin(t*2.2+g.p);if(a<.6)continue;S.globalAlpha=(a-.6)*2.2;Rh(g.x,g.y,.5,.5,'#ffffff');if(a>.9){Rh(g.x-.5,g.y,1.5,.5,'#ffffff');Rh(g.x,g.y-.5,.5,1.5,'#ffffff')}}S.globalAlpha=1}
