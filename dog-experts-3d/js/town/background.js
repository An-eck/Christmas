/* Town: night sky, hills, forest and pine trees. */
'use strict';
/* ---------- background ---------- */
const STARS=Array.from({length:110},()=>({x:Math.floor(rnd()*W),y:Math.floor(rnd()*92),b:rnd(),p:rnd()*6.3}));
const SKY=['#060920','#080c28','#0b1131','#0f163a','#131c45','#18224f','#1e295a','#253166','#2d3a72','#36447e'];
const hill=x=>Math.round(96-6*Math.sin(x*.03+1)-4*Math.sin(x*.071)-2*Math.sin(x*.17));
const FOREST=[];for(let x=-4;x<W+6;x+=5+Math.floor(rnd()*5))FOREST.push({x,h:7+Math.floor(rnd()*7)});
function sky(t){todTick();for(let y=0;y<110;y++)R(0,y,W,1,skyColor(Math.min(SKY.length-1,Math.floor(y/11))));
  const night=1-TOD.L;
  for(const s of STARS){if(night<.05)break;S.globalAlpha=cl((.55+.45*Math.sin(t*2+s.p))*(.35+s.b*.65)*night,0,1);R(s.x,s.y,1,1,s.b>.85?'#fff3d0':'#cdd5ff');if(s.b>.9){const g=S.globalAlpha;S.globalAlpha=g*.6;Rh(s.x-1.5,s.y+.25,4,.5,'#e6ebff');Rh(s.x+.25,s.y-1.5,.5,4,'#e6ebff');S.globalAlpha=g}}
  S.globalAlpha=1;
  if(TOD.L>=.5){S.globalAlpha=.18;disc(334,26,18,'#fff4c0');S.globalAlpha=.3;disc(334,26,12,'#fff4c0');S.globalAlpha=1;disc(334,26,8,'#ffe27a');disc(333,25,5,'#fff1b0')}
  else{S.globalAlpha=.07;disc(334,26,16,'#f4edcf');S.globalAlpha=.12;disc(334,26,12,'#f4edcf');S.globalAlpha=1;disc(334,26,8,'#f4edcf');R(330,23,3,2,'#ddd3ad');R(336,27,3,2,'#ddd3ad')}}
function land(){for(let x=0;x<W;x++){const t=hill(x);R(x,t,1,H,'#3d4889');R(x,t,1,2,'#7a88c8')}
  for(const f of FOREST){const b=104;for(let r=0;r<f.h;r++){const hw=r>>1;R(f.x-hw,b-f.h+r,hw*2+1,1,'#1f2b52')}R(f.x,b-f.h,1,1,'#b8c4ea')}
  for(let y=104;y<H;y++)R(0,y,W,1,y<108?'#b9c4e8':y<114?'#cfd8f2':'#e3e9f8');
  for(let i=0;i<70;i++){const x=(i*97)%W,y=110+((i*53)%104);R(x,y,1,1,'#ffffff')}}
function paths(){S.drawImage(TRC,0,0)}

/* ---------- pines & big tree ---------- */
function pine(x,b,h,deco,t){const ch=h-3,tiers=h>26?4:3,th=ch/tiers;R(x-1,b-3,3,3,'#3a2a24');
  for(let r=0;r<ch;r++){const ti=Math.floor(r/th),wi=r-ti*th,hw=Math.floor(1+wi*.8+ti*1.7),y=b-3-ch+r;
    R(x-hw,y,hw*2+1,1,'#163447');R(x-hw,y,Math.ceil(hw*.8),1,'#22495d');if(wi<1.5)R(x-hw,y,hw*2+1,1,'#e1e8f8');
    if(deco&&wi>th-1.5){for(let k=-hw+1;k<hw;k+=3){const on=Math.sin(t*3+k*1.7+r)>0;R(x+k,y,1,1,on?['#ff5a5a','#ffd166','#6fdc8c','#7bdff2'][Math.abs(k+r)%4]:'#3b4a5a')}}}
  if(deco){const g=.6+.4*Math.sin(t*4);S.globalAlpha=g*.4;disc(x,b-ch-4,3,'#fff1a8');S.globalAlpha=1;R(x-1,b-ch-5,3,3,'#ffd166');R(x,b-ch-6,1,5,'#ffd166');R(x-2,b-ch-4,5,1,'#ffd166')}
  else R(x,b-4-ch,1,1,'#e1e8f8')}
const TREES=[[57,126,20,0],[142,124,26,1],[242,124,26,1],[354,124,24,0],[372,128,18,0],[6,214,34,0],[378,214,34,0]];
