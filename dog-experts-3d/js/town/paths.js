/* Town: path graph between the houses and the snow trails people and dogs leave behind. */
'use strict';
/* ---------- trails (snow wear) ---------- */
const G=new Float32Array(W*H),TRC=document.createElement('canvas');TRC.width=W;TRC.height=H;const TX=TRC.getContext('2d'),TID=TX.createImageData(W,H);
function dep(x,y,a){x=Math.round(x);y=Math.round(y);if(y<106||y>=H-1||x<1||x>=W-1)return;const i=y*W+x;G[i]+=a;G[i-1]+=a*.3;G[i+1]+=a*.3;G[i-W]+=a*.18;G[i+W]+=a*.18}
const blocked=p=>HOUSES.some(h=>p.x>h.x-h.w/2-7&&p.x<h.x+h.w/2+7&&p.y>h.b-h.wh-4&&p.y<h.b+1);
function trailTick(dt){const k=Math.exp(-dt/240);for(let i=106*W;i<W*H;i++)if(G[i]>.01)G[i]*=k;else G[i]=0}
function trailDraw(){const d=TID.data;d.fill(0);for(let y=106;y<H;y++)for(let x=0;x<W;x++){const w=G[y*W+x];if(w<.7)continue;const o=(y*W+x)*4;
  let c=w>6?[186,197,229]:w>2.6?[203,212,238]:[160,174,214];d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=w>2.6?255:200}TX.putImageData(TID,0,0)}
function wiggle(a,b,amp,sv){const dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len,k=1+Math.floor(len/45),n=Math.ceil(len),pts=[];
  for(let i=0;i<=n;i++){const u=i/n,env=Math.sin(u*Math.PI),o=amp*env*(Math.sin(u*Math.PI*k+sv)+.45*Math.sin(u*Math.PI*k*2.3+sv*2));pts.push({x:a.x+dx*u+nx*o,y:a.y+dy*u+ny*o})}return pts}
const NODES={},EDGES={};
function node(id,x,y){NODES[id]={x,y,n:[]}}
function link(a,b,amp){NODES[a].n.push(b);NODES[b].n.push(a);const p=wiggle(NODES[a],NODES[b],amp,rnd()*6.3);EDGES[a+'|'+b]=p;EDGES[b+'|'+a]=[...p].reverse()}
[14,96,192,288,370].forEach((x,i)=>node('s'+i,x,140+Math.round(rnd()*4-2)));[14,48,96,144,192,240,288,336,370].forEach((x,i)=>node('f'+i,x,202+Math.round(rnd()*4-2)));
for(let i=0;i<4;i++)link('s'+i,'s'+(i+1),4);for(let i=0;i<8;i++)link('f'+i,'f'+(i+1),3.5);
link('s1','f2',4);link('s2','f4',4);link('s3','f6',4);link('s0','f0',3);link('s4','f8',3);
HOUSES.forEach(h=>{node('d'+h.id,h.x,h.b+1);const back=h.b<150,near=back?'s'+([96,192,288].indexOf(h.x)+1):'f'+[14,48,96,144,192,240,288,336,370].indexOf(h.x);link('d'+h.id,near,2.5)});
for(const k in EDGES){if(k.split('|')[0]>k.split('|')[1])continue;const pts=EDGES[k];pts.forEach((p,i)=>{for(const o of [-1,0,1])dep(p.x+o*.9,p.y+(rnd()-.5),.9+rnd()*.6);if(i%3===0)dep(p.x+(i%6?1.5:-1.5),p.y,1.2)})}
