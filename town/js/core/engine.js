/* Canvas, deterministic random, colour helpers and the pixel primitives (R, disc, sprite, spr). Everything draws through R(). */
'use strict';
const W=384,H=216;
const DC=document.getElementById('c'),D=DC.getContext('2d');D.imageSmoothingEnabled=false;
const SS=2; // supersampling: the art lives on a 384x216 grid, rendered at 2x so fine details can use half-pixels
const SC=document.createElement('canvas');SC.width=W*SS;SC.height=H*SS;
let S=SC.getContext('2d'); // current drawing target (swapped while baking cached layers)
S.setTransform(SS,0,0,SS,0,0);S.imageSmoothingEnabled=false;
let seed=2027;
const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,u)=>a+(b-a)*u,seg=(t,a,b)=>cl((t-a)/(b-a),0,1),ez=u=>u<.5?2*u*u:1-((-2*u+2)**2)/2;
let OVR=null;
let FINE=false; // when true, R snaps to half-pixels (used for outlines and fine details)
function R(x,y,w,h,c){S.fillStyle=OVR||c;if(FINE)S.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,Math.max(.5,Math.round(w*2)/2),Math.max(.5,Math.round(h*2)/2));else S.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function Rh(x,y,w,h,c){const k=FINE;FINE=true;R(x,y,w,h,c);FINE=k}
const fine=fn=>{const k=FINE;FINE=true;fn();FINE=k};
const shade=(c,k)=>{if(!c||c[0]!=='#')return c||'#888888';const n=parseInt(c.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k))));return '#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)};
function disc(x,y,r,c){for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy));R(x-w,y+dy,2*w+1,1,c)}}
function sprite(rows,pal,x,y,flip){const w=rows[0].length;rows.forEach((row,r)=>{for(let c=0;c<w;c++){const ch=row[c];if(ch!=='.')R(flip?x+(w-1-c):x+c,y+r,1,1,pal[ch])}})}
// readable sign text (21.12): Rubik drawn at the supersampled resolution instead of 3×5 pixel letters.
// Fits the box w×h (logical px) that the old pixel lettering took: top-left x,y; centred if it comes out narrower,
// squeezed sideways only if wider. Respects OVR (silhouette/shadow passes).
function signText(str,x,y,c,w,h=5,wt=600){str=String(str);if(!str.trim())return;const fs=h/.7;S.save();
  S.font=`${wt} ${fs}px Rubik, system-ui, sans-serif`;S.textBaseline='alphabetic';S.textAlign='left';S.fillStyle=OVR||c;
  const tw=S.measureText(str).width,k=w&&tw>w?w/tw:1,ox=w&&tw<w?(w-tw)/2:0;
  S.translate(x+ox,y+h);S.scale(k,1);S.fillText(str,0,0);S.restore()}
function spr(rows,pal,x,y,s,flip){const w=Math.max(...rows.map(r=>r.length));rows.forEach((row,r)=>{for(let c=0;c<row.length;c++){const ch=row[c];if(ch!=='.')R(flip?x+(w-1-c)*s:x+c*s,y+r*s,s,s,pal[ch])}})}
// Static artwork is drawn once into an offscreen canvas and then blitted every frame.
const LAYERS={};
function layer(key,draw){let c=LAYERS[key];
  if(!c){c=document.createElement('canvas');c.width=W*SS;c.height=H*SS;const keep=S;S=c.getContext('2d');S.setTransform(SS,0,0,SS,0,0);S.imageSmoothingEnabled=false;draw();S=keep;LAYERS[key]=c}
  S.drawImage(c,0,0,W,H)}
// snowflakes drawn with half-pixels: 0 = tiny dot, 1 = small plus, 2 = six-armed crystal (twinkles between two shapes)
const FLAKE2=[["..#..","#.#.#",".###.","#.#.#","..#.."],["#...#",".#.#.","..#..",".#.#.","#...#"]];
function flake(x,y,size,ph,c='#f6f8ff'){
  if(size===0){Rh(x,y,.5,.5,c);return}
  if(size===1){Rh(x,y-.5,.5,1.5,c);Rh(x-.5,y,1.5,.5,c);return}
  const f=FLAKE2[Math.floor(T*1.5+ph)%2];for(let r=0;r<5;r++)for(let k=0;k<5;k++)if(f[r][k]==='#')Rh(x-1+k*.5,y-1+r*.5,.5,.5,c);Rh(x,y,.5,.5,'#ffffff')}
