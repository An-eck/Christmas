/* Head of Support: every object clickable + new decor and little scenes (22.12, plan approved by the owner).
   Rule as in the other houses: 1 click = a short springy reaction, 2 clicks = a bigger little scene, a repeat click while a scene
   runs is ignored; quiet, slightly detuned sounds; bubbles ≤ ~5 words; nothing flashes more than ~3 times a second.
   Things that belong to somebody are done by that person: they walk up and do it by hand (errand(), features/errands.js).
   New decor: a light switch, a floor lamp, a cuckoo clock, a grey cat on the window sill, a snow globe on the HR desk.
   Loaded after rooms/head-opera.js. Prefix hi/HI (one global scope). */
'use strict';
const HI={room:null};
const hiS=()=>{if(HI.room!==ROOM){HI.room=ROOM;Object.assign(HI,{st:{},lamp:true,swag:0,fairy:0,party:0,catAt:'sill',cat0:-9,sock:null,flower:false,heart:-9,crownN:0,crownT:0,globeStop:-9,zzz:-9,fall:[],sheets:[],snow:[],mugHeart:false,pswap:false,candy:null,book:null,flowerT:0})}return HI};
const hiAgo=(k,d)=>{const s=hiS().st[k];if(s==null)return -1;const u=T-s;return u>=0&&u<d?u:-1};
function hiRun(k,d,fn){if(hiAgo(k,d)>=0)return false;hiS().st[k]=T;if(fn)fn();return true}
const HISND={};
function hiTone(key,f,d,type='sine',vol=.05,w=0){const n=performance.now();if(!w){if(HISND[key]&&n-HISND[key]<90)return;HISND[key]=n}tone(f*(.97+Math.random()*.06),d,type,vol,w)}
function hiNoise(key,d,vol,type,f,q=1,w=0){const n=performance.now();if(!w){if(HISND[key]&&n-HISND[key]<90)return;HISND[key]=n}noise(d,vol,type,f*(.95+Math.random()*.1),q,w)}
const hiSay=(k,txt,x,y,d=2)=>speak('hi-'+k,txt,x,y,d);
const hiWob=(u,d,a=1,f=18)=>u<0?0:Math.round(Math.sin(u*f)*a*(1-u/d)*2)/2;
const hiHop=(u,d,a=2)=>u<0?0:-Math.round(Math.sin(Math.min(1,u/d)*Math.PI)*a);
// send somebody over; falls back to a line if they are away or busy
function hiErr(name,o,busyTxt){const e=hsE(name);if(!e||hsBusy()||!errand(e,o)){hiSay('busy',busyTxt||(name+' зараз зайнята 🙂'),o.x,o.y-40,1.6);return false}return true}

/* ---------- geometry ---------- */
const HISW={x:78,y:102},HILAMP={x:92,y:150},HICLK={x:139,y:103},HICAT={x:132,y:89},HISOFA={x:180,y:128},HIGLB={x:292,y:189};
const HIBOOKS=['Емпатія для чайників','HR без драм','Як сказати «ні»','eNPS для всіх','1:1, що працюють','Мотивація 2027','Сапорт з любов\'ю'];

/* =================================================================== light */
// light switch by the window: 1× lights, 2× a party (or, in the dark, a quiet hour: everyone dozes off)
function hiSwitch(t){const {x,y}=HISW,u=hiAgo('sw',.25),on=!curFx().dark;R(x-2,y-3,5,7,'#e9e4da');R(x-2,y-3,5,1,'#ffffff');R(x-1,y-2,3,5,'#cfc8ba');R(x,y+(on?-1:1),1,2,u>=0?'#8a8a98':'#5a5a68')}
function hiSwitchClick(){hsTap('hi-sw',()=>{hiS().st.sw=T;toggleLights()},()=>{const s=hiS();
  if(curFx().dark){s.zzz=T;sfx.click();for(const e of ROOM.list){if(e.out)continue;const b=e.box||[e.x-7,e.y-30,e.x+7,e.y];speak('hi-z-'+e.a.name,'Zzz… 😴',(b[0]+b[2])/2,b[1]-6,5)}return}
  s.party=T+8;sfx.chime();const al=hsE('Alina');if(al){const b=al.box||[al.x-7,al.y-30,al.x+7,al.y];speak('hi-al','Оце настрій! ✨',(b[0]+b[2])/2,b[1]-6,2)}})}
// floor lamp by the sofa: 1× only the lamp, 2× Vitaliia comes to read under it
function hiLamp(t){const {x,y}=HILAMP,on=hiS().lamp,u=hiAgo('lamp',.6),w=hiWob(u,.6,1);
  S.globalAlpha=.25;R(x-5,y,11,1,'#000');S.globalAlpha=1;R(x-4,y-1,9,1,'#3a2a20');R(x,y-40,1,39,'#4a3a2e');
  const sx=x+w;poly([[sx-4,y-48],[sx+5,y-48],[sx+7,y-40],[sx-6,y-40]],on?'#f2dca8':'#b8a888');R(sx-6,y-40,14,1,on?'#e2c890':'#a89878');
  if(on){S.globalAlpha=curFx().dark?.35:.14;poly([[sx-6,y-40],[sx+7,y-40],[sx+16,y-2],[sx-15,y-2]],'#fff1c8');S.globalAlpha=1}}
function hiLampClick(){hsTap('hi-lamp',()=>{const s=hiS();s.lamp=!s.lamp;s.st.lamp=T;sfx.click()},()=>{
  hiErr('Vitaliia',{x:HILAMP.x+9,y:HILAMP.y+2,face:-1,dur:5,pose:'give',sp:56,at:()=>{hiS().lamp=true;hiSay('vit','Почитаю трішки 📖',HILAMP.x+9,HILAMP.y-36,2)},
    hold:(e,t,ph)=>{if(ph!=='do')return;const bx=Math.round(e.x)+(e.dir<0?-9:5),by=Math.round(e.y)-16;R(bx,by,5,4,'#7a2a3a');R(bx+1,by+1,3,2,'#f2efe8');R(bx+2,by,1,4,'#4a1a24')}},'Віталія зараз зайнята 📖')})}

/* =================================================================== fireplace */
// 1× the fire flares with sparks and a crackle, 2× Alina roasts a marshmallow
function hiFire(t){const u=hiAgo('fire',1.6);if(u>=0){const k=Math.sin(u/1.6*Math.PI);for(let i=0;i<14;i++){const fx=224+((i*13)%52),fh=(10+((Math.sin(t*11+i)*.5+.5)*22))*k;S.globalAlpha=.85;R(fx,128-fh,4,fh,i%3?'#ffb347':'#fff1a0');S.globalAlpha=1}
    for(let i=0;i<10;i++){const a=(u*1.4+i*.17)%1,x=226+((i*29)%48)+Math.sin(u*6+i)*3,y=120-a*44;S.globalAlpha=1-a;R(Math.round(x),Math.round(y),1,1,i%2?'#ffd166':'#ff8a3c');S.globalAlpha=1}}
  if(hiS().party>T){S.globalAlpha=.18+.08*Math.sin(t*6);disc(250,112,46,'#ff9a3c');S.globalAlpha=1}}
function hiFireClick(){hsTap('hi-fire',()=>{if(hiRun('fire',1.6)){hiNoise('fire',.5,.08,'bandpass',2400,1.5);hiNoise('fire2',.25,.06,'highpass',5000,1,.15)}},()=>{
  hiErr('Alina',{x:236,y:150,face:1,dur:4,pose:'give',sp:56,at:()=>hiSay('al','Маршмелоу! 🔥',236,112,1.8),done:()=>hiSay('al','Ммм 😋',236,112,1.6),
    hold:(e,t,ph)=>{if(ph==='go')return;const x0=Math.round(e.x)+(e.dir<0?-4:4),y0=Math.round(e.y)-16,d=e.dir<0?-1:1;for(let i=0;i<14;i++)R(x0+d*i,y0-Math.round(i*.35),1,1,'#8a5a32');
      const mx=x0+d*14,my=y0-6,roast=ph==='do'?cl((T-e.er.t0)/4,0,1):1;R(mx-1,my-2,3,3,roast>.6?'#c8945a':roast>.3?'#efd8b0':'#fbf6ee');if(ph==='do'&&Math.sin(t*9)>.3){S.globalAlpha=.6;R(mx,my-4,1,2,'#ffb347');S.globalAlpha=1}}},'Аліна зараз зайнята 🔥')})}

/* =================================================================== mantel and walls */
// stockings: 1× the clicked one swings, 2× a sweet drops out and bounces on the floor
const HISTK={x0:206,y:73,n:6,gap:15};
function hiStk(i){const u=hiAgo('stk'+i,1.6);return u<0?0:Math.round(Math.sin(u*9)*3*(1-u/1.6))}
function hiStkClick(x){const i=cl(Math.floor((x-HISTK.x0)/HISTK.gap),0,HISTK.n-1);hsTap('hi-stk',()=>{if(hiRun('stk'+i,1.6))hiTone('stk',1320,.15,'triangle',.04)},()=>{
  hiS().st['stk'+i]=T;hiS().candy={x:HISTK.x0+i*HISTK.gap+4,t0:T,c:['#e8414f','#6fdc8c','#ffd166'][i%3]};sfx.pop()})}
function hiCandy(t){const c=hiS().candy;if(!c)return;const u=T-c.t0;if(u>6){hiS().candy=null;return}const fall=Math.min(u/.6,1),y=lerp(82,150,fall*fall)+(u>.6?hiHop(u-.6,.5,6)+hiHop(u-1.1,.4,3):0),x=c.x+u*6*Math.min(1,u);
  R(Math.round(x)-1,Math.round(y)-2,3,3,c.c);R(Math.round(x)-3,Math.round(y)-1,2,1,c.c);R(Math.round(x)+2,Math.round(y)-1,2,1,c.c);R(Math.round(x),Math.round(y)-2,1,1,'#ffffff')}
// the globe: 1× spins, 2× stops with a pin on Kharkiv
function hiGlobe(t){const u=hiAgo('globe',2),st=T-hiS().globeStop<4;if(u>=0||st){const sh=u>=0?Math.round(u*20)%6:0;for(let i=0;i<3;i++)R(288+((i*3+sh)%9),57+i*2,2,1,'#5aa86a')}
  if(st){R(293,52,1,5,'#c8202c');disc(293,52,1,'#ff4d4d')}}
function hiGlobeClick(){hsTap('hi-globe',()=>{if(hiRun('globe',2))hiTone('globe',520,.4,'sine',.03)},()=>{hiS().globeStop=T;sfx.chime();hiSay('globe','Харків 💛💙',293,48,2.4)})}
// the gold cup: 1× it shines
function hiCup(t){const u=hiAgo('cup',.8);if(u>=0){S.globalAlpha=1-u/.8;R(209,55,1,3,'#fff6c2');R(208,56,3,1,'#fff6c2');S.globalAlpha=1}}
// the crown «best team»: 1× as before, 2× everybody raises their hands, 5 clicks in a row = a salute
function hiCrownClick(){const s=hiS();s.crownN=T-s.crownT<1.2?s.crownN+1:1;s.crownT=T;
  if(s.crownN>=5){s.crownN=0;s.st.salute=T;for(let i=0;i<5;i++)setTimeout(()=>{if(ROOM&&ROOM.h.id==='head'){burst(90+Math.random()*220,40+Math.random()*50);sfx.pop()}},i*350);hiSay('crown','Head of Support — найкращі! 👑',250,36,3);return}
  hsTap('hi-crown',()=>{sfx.chime();burst(250,52);hiSay('crown','Найкраща команда підтримки 👑',250,40,1.8)},()=>{sfx.chime();for(const e of ROOM.list){if(e.out)continue;e.waveT=T;const b=e.box||[e.x-7,e.y-30,e.x+7,e.y];speak('hi-u-'+e.a.name,'Ура! 🙌',(b[0]+b[2])/2,b[1]-6,1.6)}})}
// the «1+1» plaque: 1× it flickers «В ефірі!», 2× a tiny weather forecast runs on it
function hiPlaque(t){const u=hiAgo('pl',1),f=hiAgo('fc',6);if(u>=0&&Math.floor(u*6)%2){S.globalAlpha=.4;R(262,38,28,15,'#ffffff');S.globalAlpha=1}
  if(f>=0){R(263,39,26,13,'#14244a');const k=Math.floor(f/1.5)%4,C=[['Київ','-3°'],['Харків','-5°'],['Львів','0°'],['Одеса','+2°']][k];signText(C[0]+' '+C[1],264,41,'#ffffff',24,9);for(let i=0;i<4;i++)R(265+((i*7+Math.floor(f*8))%24),50,1,1,'#cfe6ff')}}
function hiPlaqueClick(){hsTap('hi-pl',()=>{if(hiRun('pl',1)){hiTone('pl',880,.1,'square',.025);hiSay('pl','В ефірі! 📺',276,34,1.4)}},()=>{if(!hiRun('fc',6))return;sfx.chime();const v=hsE('Vitaliia');if(v){const b=v.box||[v.x-7,v.y-30,v.x+7,v.y];speak('hi-vit','Добрий вечір, Харків! ❄️',(b[0]+b[2])/2,b[1]-6,2.4)}})}
// the garland over the fireplace: 1× twinkle → steady → running light, 2× the bulbs pop one after another
function hiSwagBulbs(t){const s=hiS(),pop=hiAgo('swpop',2.6),party=s.party>T;if(!s.swag&&pop<0&&!party)return;
  for(let i=0;i<18;i++){const x=198+i*6,y=70+Math.round(4*Math.sin((x-196)/108*Math.PI))+2;let on=true,c=BUL[i%5];
    if(party)c=BUL[(i+Math.floor(t*2.5))%5];else if(s.swag===1)on=Math.sin(t*3+i*1.7)>0;else if(s.swag===3)on=((i+Math.floor(t*8))%6)<2;
    if(pop>=0){const pi=Math.floor(pop/.14);if(pi===i){S.globalAlpha=.7;disc(x,y,2,'#ffffff');S.globalAlpha=1}if(pi>i)on=false}
    if(on){S.globalAlpha=.35;R(x-1,y-1,3,3,c);S.globalAlpha=1}R(x,y,1,1,on?c:'#3a3a30')}}
function hiSwagClick(){hsTap('hi-swag',()=>{const s=hiS();s.swag=(s.swag+1)%4;sfx.click()},()=>{if(hiRun('swpop',2.6))for(let i=0;i<6;i++)hiTone('swp'+i,1600+i*60,.05,'square',.02,i*.42)})}
// the ceiling lights: 1× colour, 2× a wave of light round the room (fairy() is wrapped below)
function hiFairyClick(){hsTap('hi-fairy',()=>{const s=hiS();s.fairy=(s.fairy+1)%4;sfx.click()},()=>{hiRun('fwave',2.4);hiTone('fw',990,.3,'sine',.03)})}
{const f0=fairy;fairy=function(t,col){if(!ROOM||ROOM.h.id!=='head')return f0(t,col);const s=hiS(),wave=hiAgo('fwave',2.4),party=s.party>T;
  if(!s.fairy&&wave<0&&!party)return f0(t,col);const C=['#ffe2a8','#ff8fd1','#7bdff2','#6fdc8c'][s.fairy];
  for(let x=2;x<W-2;x+=1){const y=Math.round(yc(x))+3+Math.round(2*Math.sin(x*.35));R(x,y,1,1,'#1a1428');if(x%8)continue;
    let c=party?BUL[((x/8|0)+Math.floor(t*2.5))%5]:C,on=Math.sin(t*2.2+x*.7)>-.3;if(wave>=0){const p=wave/2.4*W;on=Math.abs(x-p)<30;c=on?'#fff6c2':'#4a4040'}
    if(on){S.globalAlpha=.3;R(x-1,y+1,3,3,c);S.globalAlpha=1}R(x,y+1,1,2,on?c:'#4a4040')}}}
// stockings are wrapped so the clicked one swings
{const s0=stockings;stockings=function(x0,y,n,gap){if(!ROOM||ROOM.h.id!=='head'||x0!==HISTK.x0)return s0(x0,y,n,gap);
  const C=['#c62a3a','#2e7a4e','#c62a3a','#3a6fd0','#c86b8a','#2e7a4e'];for(let i=0;i<n;i++){const x=x0+i*gap,sw=Math.round(Math.sin(performance.now()/700+i)*.6)+hiStk(i);R(x+1,y-2,1,2,'#d8cfbf');R(x+sw,y,5,7,C[i%6]);R(x+sw,y,5,2,'#f5f3ef');R(x+sw+2,y+5,5,3,C[i%6]);R(x+sw+5,y+6,1,2,'#f5f3ef')}}}
// cuckoo clock between the photo and the bookcase: 1× the hands race, 2× the cuckoo
function hiClock(t){const {x,y}=HICLK,u=hiAgo('clk',1.2),ck=hiAgo('cuck',2.4);R(x-6,y-9,13,3,'#5a3418');poly([[x-7,y-9],[x+7,y-9],[x,y-14]],'#6a4020');disc(x,y,5,'#5a3418');disc(x,y,4,'#f2ead8');
  const now=new Date(),hm=(now.getHours()%12+now.getMinutes()/60)/12*Math.PI*2+(u>=0?u*14:0),mm=now.getMinutes()/60*Math.PI*2+(u>=0?u*40:0);
  for(const [a,L,c] of [[hm,2.2,'#2a1a10'],[mm,3.4,'#4a3020']])for(let i=0;i<=L;i+=.5)R(Math.round(x+Math.sin(a)*i),Math.round(y-Math.cos(a)*i),1,1,c);R(x,y,1,1,'#c8202c');
  R(x-1,y+5,1,4,'#8a6a2a');R(x+1,y+5,1,6,'#8a6a2a');disc(x-1,y+10,1,'#c9a24a');disc(x+1,y+12,1,'#c9a24a');
  if(ck>=0){const o=Math.round(Math.sin(Math.min(1,ck/.3)*Math.PI/2)*4*(ck<2?1:1-(ck-2)/.4));R(x-2,y-13-o,4,3,'#c9a24a');R(x+2,y-12-o,1,1,'#e8a92a');R(x-1,y-13-o,1,1,'#2a1a10')}}
function hiClockClick(){hsTap('hi-clk',()=>{if(hiRun('clk',1.2))for(let i=0;i<4;i++)hiTone('tk'+i,i%2?1800:1500,.03,'square',.03,i*.25)},()=>{if(hiRun('cuck',2.4)){hiTone('ck1',880,.18,'sine',.06);hiTone('ck2',700,.25,'sine',.06,.25);hiSay('clk','Ку-ку! Час на 1:1 🕐',HICLK.x,HICLK.y-22,2.2)}})}
// bookcases: 1× a book slides out with its title, 2× the books topple like dominoes
function hiBooks(t){const s=hiS();s.fall=s.fall.filter(b=>{const u=T-b.t0;if(u>2.4)return false;for(let i=0;i<b.n;i++){const k=cl((u-i*.12)/.35,0,1);if(k<=0){continue}const x=b.x+i*3,y=b.y;
    S.save();S.translate(x+1,y);S.rotate(k*1.2);R(-1,-8,2,8,BUL[(i+b.n)%5]);S.restore()}return true});
  const o=hiAgo('book',2);if(o>=0&&s.book){const k=o<.3?o/.3:o>1.7?(2-o)/.3:1;R(s.book.x,s.book.y-8,2+Math.round(k*3),8,'#8a3a2a');R(s.book.x,s.book.y-8,2+Math.round(k*3),1,'#c9a24a')}}
function hiBookClick(x,y,side){hsTap('hi-book'+side,()=>{const s=hiS();if(!hiRun('book',2))return;s.book={x:side?54:158+Math.floor(Math.random()*30),y:side?56:62+Math.floor(Math.random()*3)*16};hiTone('book',300,.08,'triangle',.04);
    hiSay('book','«'+HIBOOKS[Math.floor(Math.random()*HIBOOKS.length)]+'»',side?64:172,side?30:36,2.2)},()=>{if(!hiRun('dom',2.4))return;hiS().fall.push({x:side?52:156,y:side?60:96,n:side?6:11,t0:T});for(let i=0;i<8;i++)hiNoise('dm'+i,.04,.05,'bandpass',900+i*40,1,i*.1)})}
// the photo frame keeps its own click (hr-scenes.js); the window: 2× a heart with a paw drawn on the misted glass, slowly melting
function hiWinHeart(t){const u=T-hiS().heart;if(u<0||u>9)return;const draw=cl(u/2,0,1),fade=u>6?1-(u-6)/3:1,cx=115,cy=62,P=[];
  for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,x=16*Math.pow(Math.sin(a),3),y=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));P.push([cx+x*.55,cy+y*.55])}
  S.globalAlpha=.75*fade;for(let i=0;i<Math.floor(P.length*draw);i++)R(Math.round(P[i][0]),Math.round(P[i][1]),1,1,'#ffffff');
  if(draw>=1){disc(cx,cy+2,2,'#ffffff');for(const [dx,dy] of [[-3,-2],[-1,-4],[1,-4],[3,-2]])R(cx+dx,cy+dy,1,1,'#ffffff')}S.globalAlpha=1}
function hiWinClick(){hsTap('hi-win',()=>cycleWeather(),()=>{hiS().heart=T;hiTone('win',1400,.5,'sine',.02)})}

/* =================================================================== the cat on the window sill */
// a grey cat: 1× it purrs and its tail moves, 2× it stretches, jumps down onto the sofa and curls up (and back next time)
function hiCatDraw(x,y,t,curl,tail){const G='#8a8a96',D='#5a5a66',L='#b8b8c4';R(x-5,y-3,10,3,G);R(x-5,y-3,10,1,L);R(x+4,y-5,4,4,G);R(x+4,y-6,1,1,G);R(x+7,y-6,1,1,G);R(x+5,y-3,1,1,'#2a2a14');R(x+7,y-3,1,1,'#2a2a14');
  R(x+6,y-2,1,1,'#e89aa8');const tw=Math.round(Math.sin(t*(tail?6:1.2))*(tail?2:1));R(x-7,y-2+tw,2,1,D);R(x-8,y-3+tw,1,1,D);if(curl)R(x-2,y-1,4,1,D)}
function hiCat(t){const s=hiS(),u=T-s.cat0;let x,y,curl=true;const purr=hiAgo('purr',2)>=0;
  if(u<1.1){const k=u/1.1,from=s.catAt==='sofa'?HICAT:HISOFA,to=s.catAt==='sofa'?HISOFA:HICAT;x=lerp(from.x,to.x,k);y=lerp(from.y,to.y,k)-Math.sin(k*Math.PI)*14;curl=false}
  else{const p=s.catAt==='sofa'?HISOFA:HICAT;x=p.x;y=p.y}
  hiCatDraw(Math.round(x),Math.round(y),t,curl,purr);if(purr&&Math.floor(t*3)%2)R(Math.round(x)+9,Math.round(y)-8,2,1,'#e8414f')}
function hiCatBox(){const s=hiS(),p=s.catAt==='sofa'?HISOFA:HICAT;return[p.x-9,p.y-8,p.x+9,p.y+1]}
function hiCatClick(){hsTap('hi-cat',()=>{if(hiRun('purr',2)){hiNoise('purr',1,.05,'lowpass',90,2);hiSay('cat','Мрррр 😺',hiCatBox()[0]+9,hiCatBox()[1]-6,1.4)}},()=>{const s=hiS();if(T-s.cat0<1.4)return;s.cat0=T;s.catAt=s.catAt==='sofa'?'sill':'sofa';sfx.whoosh()})}

/* =================================================================== furniture */
// sofa: 1× «Пуф!» with a puff of dust, 2× a lost Santa sock climbs out from under a cushion and lands on the rug
function hiSofa(t){const u=hiAgo('sofa',.9);if(u>=0){for(let i=0;i<8;i++){const a=i/8*Math.PI*2,r=4+u*14;S.globalAlpha=.4*(1-u/.9);disc(Math.round(150+Math.cos(a)*r*2),Math.round(128+Math.sin(a)*r*.4),2,'#d8cfbf');S.globalAlpha=1}}
  const k=hiS().sock;if(k){const v=T-k;if(v>8){hiS().sock=null;return}const f=Math.min(v/.9,1),x=lerp(160,186,f),y=lerp(122,182,f)-Math.sin(f*Math.PI)*22;
    R(Math.round(x),Math.round(y)-4,4,5,'#c8202c');R(Math.round(x),Math.round(y)-4,4,1,'#f2efe8');R(Math.round(x)+2,Math.round(y),3,2,'#c8202c')}}
function hiSofaClick(){hsTap('hi-sofa',()=>{if(hiRun('sofa',.9)){hiNoise('sofa',.25,.06,'lowpass',300,1);hiSay('sofa','Пуф!',150,112,1)}},()=>{if(hiS().sock)return;hiS().sock=T;sfx.pop();hiSay('sock','Шкарпетка Санти?! 🧦',172,108,2)})}
// poufs: the HEADFURN item is wrapped: 1× both hop, 2× they swap places
function hiPoufs(t){const u=hiAgo('ph',.6),w=hiAgo('pswap',1.2),a=['#a8202a','#2e6a3a'];let x1=166,x2=214,y1=208,y2=208;
  if(u>=0){y1+=hiHop(u,.6,3);y2+=hiHop(u-.08,.52,3)}
  if(w>=0){const k=ez(w/1.2);x1=lerp(166,214,k);x2=lerp(214,166,k);y1-=Math.round(Math.sin(k*Math.PI)*8);y2-=Math.round(Math.sin(k*Math.PI)*3)}
  const sw=hiS().pswap;pouf(Math.round(x1),y1,sw?a[1]:a[0],shade(sw?a[1]:a[0],-.35));pouf(Math.round(x2),y2,sw?a[0]:a[1],shade(sw?a[0]:a[1],-.35))}
function hiPoufClick(){hsTap('hi-pouf',()=>{if(hiRun('ph',.6))hiTone('ph',220,.12,'sine',.06)},()=>{if(hiRun('pswap',1.2)){sfx.whoosh();setTimeout(()=>{const s=hiS();s.pswap=!s.pswap;s.st.pswap=-9},1200)}})}
// rug: 1× a wave runs across, 2× Nastya lies down and makes a snow angel
function hiRug(t){const u=hiAgo('rug',1);if(u<0)return;const p=lerp(124,268,u);S.globalAlpha=.25*(1-u);for(let y=168;y<198;y++){const w=Math.sqrt(Math.max(0,1-((y-182)/16)**2))*74;if(Math.abs(p-196)<w)R(Math.round(p),y,3,1,'#ffe8b0')}S.globalAlpha=1}
function hiRugClick(){hsTap('hi-rug',()=>{if(hiRun('rug',1))hiNoise('rug',.3,.04,'lowpass',500,1)},()=>{
  hiErr('Nastya',{x:196,y:186,face:1,dur:3,pose:'angel',sp:58,at:()=>hiSay('na','Сніжний ангел! 😇',196,150,1.8)},'Настя зараз зайнята 😇')})}
// plant: the HEADFURN item is wrapped: 1× it wiggles, 2× Vitaliia waters it and a snowflake flower grows (stays for the visit)
function hiPlant(t){const u=hiAgo('plant',.8),w=hiWob(u,.8,1.5,22);S.save();S.translate(w,0);plant(76,146,true);if(hiS().flower){const g=hiS().flowerT?cl((T-hiS().flowerT)/1.2,0,1):1;R(76,124-Math.round(6*g),1,Math.round(6*g),'#3c6e48');if(g>.7){const fx=76,fy=122-Math.round(6*g);for(const [dx,dy] of [[0,-2],[0,2],[-2,0],[2,0],[-1,-1],[1,1],[-1,1],[1,-1]])R(fx+dx,fy+dy,1,1,'#eaf6ff');R(fx,fy,1,1,'#7bdff2')}}S.restore()}
function hiPlantClick(){hsTap('hi-plant',()=>{if(hiRun('plant',.8))hiTone('pl2',660,.08,'triangle',.03)},()=>{
  hiErr('Vitaliia',{x:88,y:152,face:-1,dur:2.6,pose:'give',sp:56,done:()=>{const s=hiS();s.flower=true;s.flowerT=T;sfx.chime();hiSay('vit','Росте! ❄️🌱',80,108,1.8)},
    hold:(e,t,ph)=>{if(ph!=='do')return;const x=Math.round(e.x)-9,y=Math.round(e.y)-16;R(x,y,5,4,'#4a8ac8');R(x-3,y,3,1,'#4a8ac8');if(Math.floor(t*8)%2){R(x-5,y+2,1,1,'#7bdff2');R(x-6,y+4,1,1,'#7bdff2')}}},'Віталія зараз зайнята 🌱')})}

/* =================================================================== the HR desk */
const HIDESK={lap:[294,176,314,191],mug:[316,182,323,191],cal:[328,164,342,179],fold:[324,180,337,191],glb:[287,182,296,191]};
function hiDesk(t){const s=hiS(),lv=hiAgo('call',4),cf=hiAgo('cal',.8),st=hiAgo('steam',1.2);
  if(lv>=0){R(296,178,16,10,'#1c2a4a');R(298,180,6,6,'#f2c6a0');R(298,180,6,2,'#7a5232');R(306,181,5,5,'#c8945a');R(307,182,1,1,'#2a1a10');R(309,182,1,1,'#2a1a10');if(Math.floor(lv*3)%2)R(311,183,1,2,'#c8945a')}
  if(cf>=0){const k=cf/.8;S.globalAlpha=1-k;R(330,166-Math.round(k*8),10,6,'#ffffff');S.globalAlpha=1}
  if(st>=0)for(let i=0;i<4;i++){const ph=(st*1.2+i/4)%1;S.globalAlpha=.6*(1-ph);R(319+Math.round(Math.sin(ph*6+i)),180-Math.round(ph*12),1,2,'#ffffff');S.globalAlpha=1}
  if(s.mugHeart){S.globalAlpha=.9;R(318,186,1,1,'#e8414f');R(320,186,1,1,'#e8414f');R(318,187,3,1,'#e8414f');R(319,188,1,1,'#e8414f');S.globalAlpha=1}
  s.sheets=s.sheets.filter(p=>{const u=T-p.t0;if(u>1.6)return false;R(Math.round(p.x+u*20),Math.round(p.y-Math.sin(u/1.6*Math.PI)*16+u*12),3,4,'#f2efe8');return true});
  // the snow globe on the corner of the desk
  const {x,y}=HIGLB;R(x-3,y-1,7,2,'#6a4428');disc(x,y-5,4,'#cfe6ff');S.globalAlpha=.5;disc(x,y-5,3,'#eaf6ff');S.globalAlpha=1;R(x-1,y-4,3,3,'#2e6a3a');R(x,y-6,1,1,'#2e6a3a');
  const sh=hiAgo('globe2',3),sg=hiAgo('globe3',3);if(sh>=0||sg>=0){const v=Math.max(sh,sg);for(let i=0;i<7;i++){const a=v*2+i*1.3;R(Math.round(x+Math.cos(a)*2.5),Math.round(y-5+Math.sin(a*1.4)*2.5),1,1,'#ffffff')}}
  if(sg>=0){R(x+1,y-4,1,2,'#c8202c');R(x+1,y-5,1,1,'#f2c6a0');if(Math.floor(sg*4)%2)R(x+3,y-11,1,2,'#ffd166')}}
function hiLapClick(){hsTap('hi-lap',()=>{sfx.click();hiSay('lap',Math.random()<.5?'eNPS +12 📈':'Нове CV! 📄',304,170,1.6)},()=>{if(hiRun('call',4)){hiTone('ring',880,.12,'sine',.05);hiTone('ring2',988,.12,'sine',.05,.18);hiSay('lap','Гав! Привіт з дзвінка 🐶',304,170,2.2)}})}
function hiMugClick(){hsTap('hi-mug',()=>{if(hiRun('steam',1.2))hiNoise('mug',.3,.02,'highpass',4000,1)},()=>{
  hiErr('Nastya',{x:316,y:200,face:-1,dur:2.2,pose:'cup',sp:58,done:()=>{hiS().mugHeart=true;hiSay('na','Ммм, какао ☕',316,162,1.6)}},'Настя зараз зайнята ☕')})}
function hiCalClick(){hsTap('hi-cal',()=>{if(hiRun('cal',.8))hiNoise('cal',.12,.04,'highpass',3000,1)},()=>{sfx.chime();hiSay('cal','1:1 о 15:00 📅',335,156,2)})}
function hiFoldClick(){hsTap('hi-fold',()=>{hiS().sheets.push({x:330,y:180,t0:T});hiNoise('sh',.15,.03,'highpass',2500,1)},()=>{
  hiErr('Daryna',{x:334,y:202,face:-1,dur:2.2,pose:'tap',sp:58,done:()=>hiSay('da','Усе по полицях ✅',334,162,1.6)},'Дарина зараз зайнята 📂')})}
function hiGlbClick(){hsTap('hi-glb',()=>{if(hiRun('globe2',3))hiTone('gl',1760,.3,'sine',.02)},()=>{if(hiRun('globe3',3)){hiTone('gl3',1047,.5,'sine',.04);hiTone('gl4',1319,.5,'sine',.03,.2)}})}
// Daryna's flip chart: 1× a page flips over, 2× Daryna comes to draw a plan (her PDP scene)
function hiFlip(t){const u=hiAgo('flip',.7);if(u<0)return;const k=u/.7;S.globalAlpha=.8*(1-k);poly([[352,72+k*0],[374,76],[374,76-k*30],[352,72-k*28]],'#f7f4ec');S.globalAlpha=1}
function hiFlipClick(){hsTap('hi-flip',()=>{if(hiRun('flip',.7))hiNoise('flip',.2,.04,'highpass',2500,1)},()=>{if(hsBusy()||!hsE('Daryna')){hiSay('flip','Дарина зараз зайнята 📈',362,66,1.6);return}hsPdp()})}
// the acoustic screen: 1× a dull thud, 2× an echo
function hiScreenClick(){hsTap('hi-scr',()=>hiTone('scr',90,.15,'sine',.08),()=>{const E=['Еге-ей…','ей…','ей…'];E.forEach((w,i)=>setTimeout(()=>{if(ROOM&&ROOM.h.id==='head'){hiSay('e'+i,w,86+i*10,158-i*6,1.4);tone(520,.25,'sine',.04*(1-i*.3))}},i*450))})}
// the door: 1× a knock «Тук-тук?», 2× a gust of snow blows in
function hiDoorFX(t){const s=hiS(),u=hiAgo('gust',2.2);if(u<0)return;if(!s.snow.length)for(let i=0;i<40;i++)s.snow.push({y:90+Math.random()*90,v:60+Math.random()*60,d:Math.random()*.6});
  for(const p of s.snow){const v=u-p.d;if(v<0||v>1.6)continue;const x=30+v*p.v*1.4,y=p.y+Math.sin(v*5+p.y)*4+v*10;S.globalAlpha=1-v/1.6;R(Math.round(x),Math.round(y),1,1,'#ffffff');S.globalAlpha=1}}
function hiDoorClick(){hsTap('hi-door',()=>{for(let i=0;i<3;i++)hiNoise('kn'+i,.06,.08,'bandpass',700,2,i*.16);hiSay('door','Тук-тук?',34,74,1.4)},()=>{const s=hiS();s.snow=[];if(hiRun('gust',2.2))hiNoise('gust',1.4,.06,'lowpass',700,.7)})}

/* =================================================================== per frame + hooks */
function hiZzz(t){if(T-hiS().zzz>5)return;if(!curFx().dark)hiS().zzz=-9}
// keep the HEADFURN plant / poufs, but draw them through the wrappers above
for(const it of HEADFURN){const src=String(it.draw);if(src.includes('plant(76,146'))it.draw=t=>hiPlant(t);else if(it.y===206.5)it.draw=t=>hiPoufs(t)}
HEADFURN.push({y:-6,draw:t=>{hiS();hiSwitch(t);hiClock(t);hiGlobe(t);hiCup(t);hiPlaque(t);hiSwagBulbs(t);hiFire(t);hiBooks(t);hiWinHeart(t);hiFlip(t);hiCandy(t);hiDoorFX(t);hiZzz(t)}},
  {y:92,draw:t=>{if(hiS().catAt!=='sofa'&&T-hiS().cat0>=1.1)hiCat(t)}},{y:140.5,draw:t=>{if(hiS().catAt==='sofa'||T-hiS().cat0<1.1)hiCat(t)}},
  {y:HILAMP.y,draw:t=>hiLamp(t)},{y:150.5,draw:t=>hiSofa(t)},{y:166,draw:t=>hiRug(t)},{y:HR.y-.3,draw:t=>hiDesk(t)});
OBST.head.push([86,146,98,153]);ROOMDEF.head._grid=null;
// the floor lamp lights its corner when the room is dark
{const L0=ROOMDEF.head.lights;ROOMDEF.head.lights=t=>{const a=L0?L0(t):[];if(hiS().lamp)a.push([HILAMP.x,HILAMP.y-30,30,'#ffe2a8',.55]);if(hiS().party>T)a.push([196,100,90,BUL[Math.floor(t*2)%5],.25]);return a}}
// clicks: specific small things first; the old fireplace / crown / window entries are replaced
{const L=HOUSE_CLICKS.head,drop=b=>{const i=L.findIndex(c=>c.box&&c.box.join()===b.join());if(i>=0)L.splice(i,1)};drop([204,70,296,128]);drop([240,44,260,58]);drop([84,38,148,94]);
  L.unshift({box:[HISW.x-3,HISW.y-4,HISW.x+3,HISW.y+4],on:hiSwitchClick},{box:[HILAMP.x-7,HILAMP.y-50,HILAMP.x+8,HILAMP.y],on:hiLampClick},
    {box:[HICLK.x-7,HICLK.y-14,HICLK.x+7,HICLK.y+13],on:hiClockClick},{get box(){return hiCatBox()},on:hiCatClick},
    {box:HIDESK.glb,on:hiGlbClick},{box:HIDESK.mug,on:hiMugClick},{box:HIDESK.cal,on:hiCalClick},{box:HIDESK.fold,on:hiFoldClick},{box:HIDESK.lap,on:hiLapClick},
    {box:[286,52,298,66],on:hiGlobeClick},{box:[203,56,214,66],on:()=>{if(hiRun('cup',.8))hiTone('cup',1568,.15,'sine',.03)}},{box:[240,44,260,58],on:hiCrownClick},{box:[262,38,290,53],on:hiPlaqueClick},
    {box:[204,72,296,84],on:(x)=>hiStkClick(x)},{box:[196,66,304,72],on:hiSwagClick},{box:[204,86,296,128],on:hiFireClick},
    {box:[0,0,384,14],on:hiFairyClick},{box:[150,40,194,112],on:(x,y)=>hiBookClick(x,y,0)},{box:[48,36,76,66],on:(x,y)=>hiBookClick(x,y,1)},
    {box:[84,38,148,94],on:hiWinClick},{box:[346,70,380,146],on:hiFlipClick},{box:[74,166,96,200],on:hiScreenClick},{box:[14,66,46,196],on:hiDoorClick},
    {box:[146,198,234,214],on:hiPoufClick},{box:[66,120,86,148],on:hiPlantClick},{box:[90,112,210,148],on:hiSofaClick},{box:[124,168,268,198],on:hiRugClick})}
