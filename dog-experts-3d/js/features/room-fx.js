/* Interactive state of each room: tree lights mode, opened gifts, weather in the window, lights, music, confetti. */
'use strict';
const ROOMFX={};
const fxOf=id=>ROOMFX[id]||(ROOMFX[id]={tree:0,gifts:[0,0,0,0],weather:0,dark:false,music:false});
const curFx=()=>ROOM?fxOf(ROOM.h.id):fxOf('def');
let CONFETTI=[];

// the view through a room window: day/night sky, sun or moon, distant pines, and the chosen weather
function windowView(x,y,w,h,t,opt){const fx=curFx(),L=TOD.L;
  for(let r=0;r<h;r++){const u=r/h;R(x,y+r,w,1,mixHex(mixHex('#141c44','#3a3a6e',u*.8),mixHex('#6fa8e0','#cfe6ff',u),L))}
  if(fx.weather===2){ // aurora
    for(let k=0;k<3;k++)for(let i=0;i<w;i++){const yy=y+6+k*5+Math.sin(i*.18+t*.8+k)*3,a=(.25+.2*Math.sin(i*.1+t*1.3+k*2))*(1-L*.8);S.globalAlpha=a;R(x+i,Math.round(yy),1,6,k===1?'#b46bff':'#4dffb0');S.globalAlpha=1}}
  const cx=x+w-14,cy=y+12;if(L>=.5){S.globalAlpha=.25;disc(cx,cy,8,'#fff4c0');S.globalAlpha=1;disc(cx,cy,4,'#ffe27a')}else{disc(cx,cy,5,'#f4edcf');S.globalAlpha=.15;disc(cx,cy,9,'#f4edcf');S.globalAlpha=1}
  if(opt&&opt.trees)for(let i=0;i<6;i++){const px=x+4+i*10,ph=8+(i*7)%7;for(let r=0;r<ph;r++){const hw=Math.floor(r*.45);R(px-hw,y+h-ph+r,hw*2+1,1,mixHex('#0e1a2c','#3c6e58',L))}}
  R(x,y+h-4,w,4,'#dfe6f7');
  // CX during the Lana-style piece: slow rose petals instead of snow
  // (bigger and brighter than snowflakes, so they read at night and through the fairy-light curtain: a 2-px petal that tumbles as it falls)
  if(opt&&opt.petals){for(let i=0;i<22;i++){const sp=7+(i%4)*2.5,px=Math.round(x+2+((i*37+Math.sin(t*.9+i*1.7)*7)%(w-5)+w)%(w-5)),py=Math.round(y+1+((i*23+t*sp)%(h-6))),
      ph=Math.floor(t*3+i)%3,c=i%3===0?'#ff4f7a':i%3===1?'#ff8fab':'#ffc2d1';
      S.globalAlpha=.3;R(px-1,py-1,4,4,c);S.globalAlpha=1;
      if(ph===0)R(px,py,2,1,c);else if(ph===1){R(px,py,1,2,c)}else{R(px,py,2,2,c)}R(px+(ph===1?0:1),py,1,1,'#ffe3ea')}return}
  const n=fx.weather===1?70:18,sp=fx.weather===1?3.2:1;
  for(let i=0;i<n;i++){const fx2=x+1+((i*37+(fx.weather===1?t*60*sp:0))%(w-2)),fy=y+1+((i*23+t*14*sp*(1+i%3))%(h-4));flake(fx2,fy,fx.weather===1?(i%3?0:1):(i%5===0?2:i%2),i)}}

// darkness overlay when the lights are off: dark wash, then additive glow around each light source
function darkness(lights){S.globalAlpha=.58;R(0,0,W,H,'#070616');S.globalAlpha=1;
  S.globalCompositeOperation='lighter';for(const [x,y,r,c,a] of lights){for(let k=8;k>=1;k--){S.globalAlpha=a*.09;disc(x,y,Math.max(1,Math.round(r*k/8)),c)}}S.globalAlpha=1;S.globalCompositeOperation='source-over'}

function burst(x,y){for(let i=0;i<34;i++){const a=Math.random()*Math.PI*2,v=30+Math.random()*60;CONFETTI.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50,c:BUL[i%5],t0:T})}}
function drawConfetti(dt){CONFETTI=CONFETTI.filter(p=>T-p.t0<1.6);for(const p of CONFETTI){p.vy+=140*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;S.globalAlpha=1-(T-p.t0)/1.6;R(p.x,p.y,2,1+((p.t0*10|0)%2),p.c);S.globalAlpha=1}}
