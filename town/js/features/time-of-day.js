/* Real time of day: day / dusk / night / dawn from the visitor's clock (override for testing: ?hour=14). */
'use strict';
const TOD={hour:12,L:1,Lt:1,sleep:false,phase:'day',mode:'real',mi:-1};
const TODMODES=['day','real','night'],TODNAME={day:'☀️ День',real:'🕒 Реальний час',night:'🌙 Ніч'};
const mixHex=(a,b,u)=>{const p=c=>parseInt(c.slice(1),16),A=p(a),B=p(b),m=s=>Math.round(((A>>s)&255)*(1-u)+((B>>s)&255)*u);return '#'+((1<<24)|(m(16)<<16)|(m(8)<<8)|m(0)).toString(16).slice(1)};
const SKY_DAY=['#5d95d6','#68a0dc','#74aae1','#80b4e6','#8cbdea','#98c6ee','#a6cff1','#b4d8f4','#c2e0f6','#d0e8f8'];
function updateTOD(){
  const q=new URLSearchParams(location.search).get('hour'),now=new Date();
  const h=TOD.mode==='day'?13:TOD.mode==='night'?22:q!==null&&q!==''?+q:now.getHours()+now.getMinutes()/60;TOD.hour=h;
  // light level: 0 at night, 1 at day; 1.5h fades at dawn (7:00) and dusk (16:00-17:30)
  const first=TOD.mi===-1&&!TOD.init;TOD.init=true;
  TOD.Lt=h<6.5?0:h<8?(h-6.5)/1.5:h<16?1:h<17.5?1-(h-16)/1.5:0;
  if(first)TOD.L=TOD.Lt;
  TOD.phase=h<6.5?'night':h<8?'dawn':h<16?'day':h<17.5?'dusk':'night';
  TOD.sleep=h>=23||h<6}
updateTOD();setInterval(updateTOD,30000);
const skyColor=i=>mixHex(SKY[i],SKY_DAY[i],TOD.L);
// a light wash over the whole frame: warm-bright by day, deep blue at night
function todWash(){if(TOD.L>.05){S.globalAlpha=.08*TOD.L;R(0,0,W,H,'#fff6e0');S.globalAlpha=1}if(TOD.L<.95){S.globalAlpha=.16*(1-TOD.L);R(0,0,W,H,'#060a28');S.globalAlpha=1}}
// click on the sun / moon in the town: day → real time → night → day …
const SUNX=334,SUNY=26,sunAt=(x,y)=>Math.hypot(x-SUNX,y-SUNY)<=12;
function cycleTOD(){TOD.mi=(TOD.mi+1)%TODMODES.length;TOD.mode=TODMODES[TOD.mi];updateTOD();if(typeof sfx!=='undefined'&&sfx.chime)sfx.chime();if(typeof toast==='function')toast(TODNAME[TOD.mode])}
// light eases towards its target so switching looks like a quick sunrise / sunset
function todTick(){TOD.L+=(TOD.Lt-TOD.L)*.06;if(Math.abs(TOD.Lt-TOD.L)<.002)TOD.L=TOD.Lt}
