/* Head of Support: every object clickable + new decor and little scenes (22.12, plan approved by the owner).
   Rule as in the other houses: 1 click = a short springy reaction, 2 clicks = a bigger little scene, a repeat click while a scene
   runs is ignored; quiet, slightly detuned sounds; bubbles ≤ ~5 words; nothing flashes more than ~3 times a second.
   Things that belong to somebody are done by that person: they walk up and do it by hand (errand(), features/errands.js).
   New decor: a light switch, a floor lamp, a cuckoo clock, a grey cat on the window sill, a snow globe on the HR desk.
   Loaded after rooms/head-opera.js. Prefix hi/HI (one global scope). */
'use strict';
const HI={room:null};
const hiS=()=>{if(HI.room!==ROOM){HI.room=ROOM;Object.assign(HI,{st:{},lamp:true,swag:0,fairy:0,party:0,catAt:'sill',cat0:-9,sock:null,flower:false,heart:-9,crownN:0,crownT:0,globeStop:-9,zzz:-9,fall:[],sheets:[],snow:[],pull:null,dom:null,sidePull:null,sideWave:-9,found:{},huntDone:false,pings:[],mugHeart:false,pswap:false,candy:null,book:null,flowerT:0})}return HI};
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
// the fire: the room's bar flames are painted over with soft flickering tongues (outer red-orange, orange, a yellow-white core),
// glowing embers and two logs; a click makes it flare up (taller, brighter, more sparks)
const HIFL=[{x:227,h:17,p:0},{x:233,h:24,p:1.7},{x:239,h:20,p:3.1},{x:245,h:29,p:.6},{x:251,h:31,p:2.4},{x:257,h:26,p:4},{x:263,h:22,p:1.2},{x:269,h:18,p:5.1},{x:274,h:13,p:2.8}];
function hiNz(a){return Math.sin(a)*.5+Math.sin(a*2.3+1.3)*.3+Math.sin(a*5.1+.7)*.2}
function hiFire(t){const u=hiAgo('fire',1.6),flare=u>=0?1+.6*Math.sin(u/1.6*Math.PI):1,party=hiS().party>T?1.25:1,B=124;
  R(220,88,60,37,'#140a06');{const g=S.createRadialGradient(250,B,2,250,B-6,34);g.addColorStop(0,'rgba(255,140,50,.55)');g.addColorStop(1,'rgba(255,90,20,0)');S.fillStyle=g;S.fillRect(220,88,60,37)}
  S.save();S.beginPath();S.rect(220,88,60,37);S.clip();
  for(const f of HIFL){const h=f.h*flare*party*(.78+.22*hiNz(t*3.1+f.p)),w0=3.4+f.h/14;
    for(let y=0;y<h;y++){const r=y/h,sway=hiNz(t*5+y*.18+f.p)*r*2.4,w=w0*Math.pow(1-r,.75)*(1+.15*hiNz(t*9+y*.4+f.p)),cx=f.x+sway,yy=B-y;
      if(w<.3)continue;S.globalAlpha=r>.75?(1-r)*3.2:.92;R(Math.round(cx-w),yy,Math.max(1,Math.round(w*2)),1,r>.6?'#c8341a':'#e8541e');
      if(r<.75){const w2=w*.66;R(Math.round(cx-w2),yy,Math.max(1,Math.round(w2*2)),1,'#ff9a3c')}
      if(r<.45){const w3=w*.36;R(Math.round(cx-w3),yy,Math.max(1,Math.round(w3*2)),1,r<.18?'#fff6d0':'#ffd166')}}}
  S.globalAlpha=1;S.restore();
  // logs and embers at the base
  R(224,121,24,3,'#4a2a16');R(224,121,24,1,'#6a3c20');R(252,122,26,3,'#3e2412');R(252,122,26,1,'#5e361c');
  for(let i=0;i<26;i++){const x=223+i*2,a=.5+.5*hiNz(t*2+i*1.7);R(x,124+(i%2),2,1,a>.6?'#ffb347':a>.35?'#e8541e':'#7a2a10')}
  // sparks
  const n=u>=0?12:3;for(let i=0;i<n;i++){const a=((u>=0?u*1.3:t*.4)+i*.37)%1,x=232+((i*29)%40)+Math.sin(t*3+i)*3,y=B-6-a*(u>=0?44:26);S.globalAlpha=(1-a)*.9;R(Math.round(x),Math.round(y),1,1,i%2?'#ffd166':'#ff8a3c')}S.globalAlpha=1
  if(hiS().party>T){S.globalAlpha=.14+.06*Math.sin(t*6);disc(250,112,46,'#ff9a3c');S.globalAlpha=1}}
// 2× on the fireplace: EVERYONE in the house (guests too) walks up and roasts a marshmallow together, then goes back
function hiRoastHold(e,t,ph){if(ph==='go')return;const r=e.er;if(ph==='do'&&T>=HI.roastEnd&&r.dur>T-r.t0)r.dur=T-r.t0;
  const x0=Math.round(e.x)+(e.dir<0?-4:4),y0=Math.round(e.y)-16,d=e.dir<0?-1:1;for(let i=0;i<14;i++)R(x0+d*i,y0-Math.round(i*.45),1,1,'#8a5a32');
  const mx=x0+d*14,my=y0-7,roast=ph==='do'?cl((T-r.t0)/2.5,0,1):1;R(mx-1,my-2,3,3,roast>.7?'#c8945a':roast>.35?'#efd8b0':'#fbf6ee');
  if(ph==='do'&&Math.sin(t*9+e.x)>.3){S.globalAlpha=.6;R(mx,my-4,1,2,'#ffb347');S.globalAlpha=1}}
const HIROAST_LINES=['Ммм 😋','Ще одну! 🔥','Ідеально підсмажена ✨','Моя згоріла 😅','Найкращий вечір 💛','Обережно, гаряче!'];
// fixed spots on the floor in front of the hearth (double arc); left half faces right, right half faces left
const HIROAST_SLOTS=[[238,143],[262,143],[226,156],[250,156],[274,156],[214,143],[286,143],[214,168],[238,168],[262,168],[286,168],[226,180],[274,180]];
function hiRoastSend(e,first){const s=hiS(),k=s.roastN++,[x,y]=HIROAST_SLOTS[k%HIROAST_SLOTS.length];e._roast=HI.roastEnd;
  return errand(e,{x,y,face:x<250?1:-1,dur:99,pose:'give',sp:60+Math.random()*10,hold:hiRoastHold,
    at:first?()=>hiSay('fire','Маршмелоу для всіх! 🔥',250,104,2):null,
    done:ee=>{if(Math.random()<.5||ee.a.name==='Alina'){const b=ee.box||[ee.x-7,ee.y-30,ee.x+7,ee.y];speak('hi-r-'+ee.a.name,HIROAST_LINES[Math.floor(Math.random()*HIROAST_LINES.length)],(b[0]+b[2])/2,b[1]-6,1.8)}}})}
function hiRoastAll(){const s=hiS();if(T<(HI.roastEnd||0)+2)return;const ppl=ROOM.list.filter(e=>!e.out&&errandFree(e));
  if(!ppl.length){hiSay('fire','Усі зараз зайняті 🙂',250,112,1.6);return}
  HI.roastEnd=T+5.5;s.roastN=0;hiRun('fire',1.6);sfx.chime();hiNoise('fire',.6,.08,'bandpass',2400,1.5);
  ppl.sort((a,b)=>Math.abs(a.x-250)-Math.abs(b.x-250)).forEach((e,i)=>hiRoastSend(e,i===0));
  for(let i=0;i<6;i++)hiNoise('cr'+i,.08,.05,'highpass',4500,1,1.2+i*.6)}
// people (and guests) who come in or get free while the roast is on join it too
function hiRoastJoin(){if(!ROOM||!HI.roastEnd||T>HI.roastEnd-2.5)return;for(const e of ROOM.list)if(!e.out&&e._roast!==HI.roastEnd&&errandFree(e))hiRoastSend(e,false)}
function hiFireClick(){hsTap('hi-fire',()=>{if(hiRun('fire',1.6)){hiNoise('fire',.5,.08,'bandpass',2400,1.5);hiNoise('fire2',.25,.06,'highpass',5000,1,.15)}},hiRoastAll)}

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
const HICITIES=['Київ','Одеса','Дніпро','Львів','Запоріжжя','Кривий Ріг','Миколаїв','Вінниця','Херсон','Полтава','Чернігів','Черкаси','Житомир','Суми','Хмельницький','Чернівці','Рівне','Івано-Франківськ','Кропивницький','Тернопіль','Луцьк','Ужгород','Біла Церква','Кременчук','Мелітополь','Маріуполь','Донецьк','Луганськ','Сімферополь','Севастополь','Ялта','Керч','Бердянськ','Нікополь','Слов\'янськ','Краматорськ','Камʼянське','Олександрія','Умань','Бровари','Ірпінь','Буча','Кам\'янець-Подільський','Мукачево','Ізмаїл','Конотоп','Шостка','Ніжин','Прилуки','Бердичів','Коростень','Новоград-Волинський','Ковель','Нововолинськ','Дрогобич','Стрий','Трускавець','Борислав','Самбір','Червоноград','Коломия','Калуш','Яремче','Хуст','Берегове','Чортків','Кременець','Дубно','Вараш','Шепетівка','Старокостянтинів','Жмеринка','Могилів-Подільський','Гайсин','Сміла','Звенигородка','Канів','Переяслав','Васильків','Фастів','Обухів','Вишгород','Славутич','Охтирка','Ромни','Лебедин','Миргород','Лубни','Горішні Плавні','Павлоград','Новомосковськ','Марганець','Енергодар','Токмак','Вознесенськ','Первомайськ','Южноукраїнськ','Чорноморськ','Білгород-Дністровський','Подільськ','Нова Каховка','Скадовськ','Чугуїв','Ізюм','Куп\'янськ','Лозова','Балаклія','Люботин','Мерефа','Валки','Богодухів','Золочів'];
function hiCity(){if(Math.random()<.35)return'Харків';let c;do{c=HICITIES[Math.floor(Math.random()*HICITIES.length)]}while(c===hiS().lastCity&&HICITIES.length>1);return c}
function hiGlobeClick(){hsTap('hi-globe',()=>{if(hiRun('globe',2))hiTone('globe',520,.4,'sine',.03)},()=>{const c=hiCity();hiS().lastCity=c;hiS().globeStop=T;hiS().st.globe=T-1.2;sfx.chime();hiSay('globe','📍 '+c+' 💛💙',293,48,2.6)})}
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
function hiPoufClick(){hsTap('hi-pouf',()=>{if(hiRun('ph',.6))hiTone('ph',220,.12,'sine',.06)},()=>{if(poufOcc([166,214])){hiSay('pouf','Зайнято 🙃',190,186,1.2);return}if(hiRun('pswap',1.2)){sfx.whoosh();setTimeout(()=>{const s=hiS();if(poufOcc([166,214])){s.st.pswap=-9;return}s.pswap=!s.pswap;s.st.pswap=-9},1200)}})}
// rug: 1× a wave runs across, 2× Nastya lies down and makes a snow angel
function hiRug(t){const u=hiAgo('rug',1);if(u<0)return;const p=lerp(124,268,u);S.globalAlpha=.25*(1-u);for(let y=168;y<198;y++){const w=Math.sqrt(Math.max(0,1-((y-182)/16)**2))*74;if(Math.abs(p-196)<w)R(Math.round(p),y,3,1,'#ffe8b0')}S.globalAlpha=1}
function hiRugClick(){hsTap('hi-rug',()=>{if(hiRun('rug',1))hiNoise('rug',.3,.04,'lowpass',500,1)},()=>{
  hiErr('Nastya',{x:196,y:186,face:1,dur:3,pose:'angel',sp:58,at:()=>hiSay('na','Сніжний ангел! 😇',196,150,1.8)},'Настя зараз зайнята 😇')})}
// plant: the HEADFURN item is wrapped: 1× it wiggles, 2× Vitaliia waters it and a snowflake flower grows (stays for the visit)
function hiPlant(t){const u=hiAgo('plant',.8),w=hiWob(u,.8,2.5,22);S.save();S.translate(w,0);plant(76,146,true);if(hiS().flower){const g=hiS().flowerT?cl((T-hiS().flowerT)/1.2,0,1):1;R(76,124-Math.round(6*g),1,Math.round(6*g),'#3c6e48');if(g>.7){const fx=76,fy=122-Math.round(6*g);for(const [dx,dy] of [[0,-2],[0,2],[-2,0],[2,0],[-1,-1],[1,1],[-1,1],[1,-1]])R(fx+dx,fy+dy,1,1,'#eaf6ff');R(fx,fy,1,1,'#7bdff2')}}S.restore()}
function hiPlantClick(){hsTap('hi-plant',()=>{if(hiRun('plant',.8)){hiTone('pl2',660,.08,'triangle',.04);hiNoise('leaf',.25,.04,'highpass',3500,1);hiSay('plant',['Шурх 🌿','Привіт! 🌱','Полий мене 💧'][Math.floor(Math.random()*3)],76,112,1.2)}},()=>{
  hiErr('Vitaliia',{x:84,y:159,face:-1,dur:2.6,pose:'give',sp:56,done:()=>{const s=hiS();s.flower=true;s.flowerT=T;sfx.chime();hiSay('vit','Росте! ❄️🌱',80,108,1.8)},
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
  hiErr('Nastya',{x:316,y:211,face:-1,dur:2.2,pose:'cup',sp:58,done:()=>{hiS().mugHeart=true;hiSay('na','Ммм, какао ☕',316,162,1.6)}},'Настя зараз зайнята ☕')})}
function hiCalClick(){hsTap('hi-cal',()=>{if(hiRun('cal',.8))hiNoise('cal',.12,.04,'highpass',3000,1)},()=>{sfx.chime();hiSay('cal','1:1 о 15:00 📅',335,156,2)})}
function hiFoldClick(){hsTap('hi-fold',()=>{hiS().sheets.push({x:330,y:180,t0:T});hiNoise('sh',.15,.03,'highpass',2500,1)},()=>{
  hiErr('Daryna',{x:334,y:211,face:-1,dur:2.2,pose:'tap',sp:58,done:()=>hiSay('da','Усе по полицях ✅',334,162,1.6)},'Дарина зараз зайнята 📂')})}
function hiGlbClick(){hsTap('hi-glb',()=>{if(hiRun('globe2',3))hiTone('gl',1760,.3,'sine',.02)},()=>{if(hiRun('globe3',3)){hiTone('gl3',1047,.5,'sine',.04);hiTone('gl4',1319,.5,'sine',.03,.2)}})}
// Daryna's flip chart: 1× a page flips over, 2× Daryna comes to draw a plan (her PDP scene)
// Daryna's flip chart: the page really turns over — its bottom edge curls up (you see the back of the sheet and its shadow),
// rolls over the clip bar and is gone; the next page is underneath. Also used for the chart's own page change every 5 s.
const HIFLIP={off:0,last:null,fl:null};
function hiBoard(t){const tt=t+HIFLIP.off*5,pg=Math.floor(tt/5)%3;if(HIFLIP.last!=null&&pg!==HIFLIP.last)HIFLIP.fl={from:HIFLIP.last,t0:T};HIFLIP.last=pg;darBoard(tt);hiCurl()}
function hiCurl(){const f=HIFLIP.fl;if(!f)return;const k=(T-f.t0)/1.6;if(k>=1){HIFLIP.fl=null;return}
  const q0=cl(k/.72,0,1),e=1-q0*q0*(3-2*q0),curl=Math.min(.17,e+.001),roll=cl((k-.66)/.34,0,1);
  wallBox(DAR_X0,DAR_X1,DAR_V0,DAR_V1,4,{shadow:false,faces:false,paint:(xs,a,b,u)=>{const H=b-a;
    for(let y=a;y<b;y++){const w=(y-a)/H;
      if(w<e-curl){const c=darInk(f.from,u,w)||(y===a?'#ffffff':'#f7f4ec');R(xs,y,1,1,c)}
      else if(w<e){const q=(w-(e-curl))/curl,lift=Math.round(Math.sin(q*Math.PI)*2);R(xs-lift,y,1,1,q<.35?'#fffdf7':q<.7?'#ebe6da':'#d6d0c2')}
      else if(w<e+.06&&e>0){S.globalAlpha=.22*(1-(w-e)/.06);R(xs,y,1,1,'#1a1430');S.globalAlpha=1}}
    if(roll>0&&roll<1){const r=Math.round((1-roll)*4),y0=a-1-Math.round(roll*7);S.globalAlpha=1-roll;for(let y=y0-r;y<=y0;y++)R(xs-1,y,1,1,y===y0-r?'#ffffff':'#e4dfd2');S.globalAlpha=1}}})}
function hiFlip(t){}
function hiFlipClick(){hsTap('hi-flip',()=>{if(!HIFLIP.fl){HIFLIP.off++;hiNoise('flip',.35,.05,'highpass',2600,1);hiNoise('flip2',.15,.04,'bandpass',1200,1,.25)}},()=>{if(hsBusy()||!hsE('Daryna')){hiSay('flip','Дарина зараз зайнята 📈',362,66,1.6);return}hsPdp()})}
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
HEADFURN.push({y:-6,draw:t=>{hiS();hiRoastJoin();hiSwitch(t);hiClock(t);hiGlobe(t);hiCup(t);hiPlaque(t);hiSwagBulbs(t);hiFire(t);hiWinHeart(t);hiFlip(t);hiCandy(t);hiDoorFX(t);hiZzz(t)}},
  {y:92,draw:t=>{if(hiS().catAt!=='sofa'&&T-hiS().cat0>=1.1)hiCat(t)}},{y:140.5,draw:t=>{if(hiS().catAt==='sofa'||T-hiS().cat0<1.1)hiCat(t)}},
  {y:HILAMP.y,draw:t=>hiLamp(t)},{y:150.5,draw:t=>hiSofa(t)},{y:166,draw:t=>hiRug(t)},{y:HR.y-.3,draw:t=>hiDesk(t)});
OBST.head.push([86,146,98,153]);ROOMDEF.head._grid=null;
// the floor lamp lights its corner when the room is dark
{const L0=ROOMDEF.head.lights;ROOMDEF.head.lights=t=>{const a=L0?L0(t):[];if(hiS().lamp)a.push([HILAMP.x,HILAMP.y-30,30,'#ffe2a8',.55]);if(hiS().party>T)a.push([196,100,90,BUL[Math.floor(t*2)%5],.25]);return a}}
// clicks: specific small things first; the old fireplace / crown / window entries are replaced
{const L=HOUSE_CLICKS.head,drop=b=>{const i=L.findIndex(c=>c.box&&c.box.join()===b.join());if(i>=0)L.splice(i,1)};drop([204,70,296,128]);drop([240,44,260,58]);drop([84,38,148,94]);
  L.unshift({box:[64,116,88,150],on:hiPlantClick},{box:[HISW.x-3,HISW.y-4,HISW.x+3,HISW.y+4],on:hiSwitchClick},{box:[HILAMP.x-7,HILAMP.y-50,HILAMP.x+8,HILAMP.y],on:hiLampClick},
    {box:[HICLK.x-7,HICLK.y-14,HICLK.x+7,HICLK.y+13],on:hiClockClick},{get box(){return hiCatBox()},on:hiCatClick},
    {box:HIDESK.glb,on:hiGlbClick},{box:HIDESK.mug,on:hiMugClick},{box:HIDESK.cal,on:hiCalClick},{box:HIDESK.fold,on:hiFoldClick},{box:HIDESK.lap,on:hiLapClick},
    {box:[286,52,298,66],on:hiGlobeClick},{box:[203,56,214,66],on:()=>{if(hiRun('cup',.8))hiTone('cup',1568,.15,'sine',.03)}},{box:[240,44,260,58],on:hiCrownClick},{box:[262,38,290,53],on:hiPlaqueClick},
    {box:[204,72,296,84],on:(x)=>hiStkClick(x)},{box:[196,66,304,72],on:hiSwagClick},{box:[204,86,296,128],on:hiFireClick},
    {box:[0,0,384,14],on:hiFairyClick},{box:[150,40,194,126],on:hiBackCaseClick},{box:[49,38,79,132],on:hiSideCaseClick},
    {box:[84,38,148,94],on:hiWinClick},{box:[346,70,380,146],on:hiFlipClick},{box:[74,166,96,200],on:hiScreenClick},{box:[14,66,46,196],on:hiDoorClick},
    {box:[146,198,234,214],on:hiPoufClick},{box:[90,112,210,148],on:hiSofaClick},{box:[124,168,268,198],on:hiRugClick})}

/* =================================================================== 22.12, round 2 */
/* The bookcases move their OWN books now (no picture drawn on top):
   back case — 1× one real book slides up out of its row (a gap stays behind it) and its title pops up;
               2× the books of one shelf topple to the right one after another like dominoes, rest a moment and stand back up.
   side case — 1× one book is pulled out towards the room; 2× a wave runs through all the books and one falls to the floor. */
const HIBOOKS2=['Емпатія для чайників','HR без драм','Як сказати «ні»','eNPS для всіх','1:1, що працюють','Мотивація 2027','Сапорт з любов\'ю','Фідбек — це подарунок'];
function hiBookFace(b,c){R(-b.w,-b.h,b.w,b.h,c);R(-b.w,-b.h,1,b.h,shade(c,.18));R(-1,-b.h,1,b.h,shade(c,-.3));if(b.band){R(-b.w,-b.h+2,b.w,1,'#f0c64a');if(b.h>9)R(-b.w,-3,b.w,1,'#f0c64a')}}
function hiBackMod(k){return books=>{const s=hiS();
  const p=s.pull;if(p&&p.k===k){const u=T-p.t0;if(u<2.4){const b=books[p.i%books.length];if(b){const o=u<.3?ez(u/.3):u>2?1-ez((u-2)/.4):1;
    b.draw=(b,yBot)=>{const lift=Math.round(o*8),grow=o;S.save();S.translate(b.x+b.w+grow*.5,yBot-lift+grow);S.scale(1+grow*.25,1+grow*.12);hiBookFace(b,b.c);S.restore()}}}else s.pull=null}
  const d=s.dom;if(d&&d.k===k){const u=T-d.t0;if(u<4.2){const n=books.length;books.forEach((b,i)=>{const fall=ez(cl((u-i*.13)/.28,0,1)),up=ez(cl((u-2.6-(n-1-i)*.09)/.25,0,1)),lean=(i===n-1?.62:.42)*fall*(1-up);
      if(lean>0)b.draw=(b,yBot)=>{S.save();S.translate(b.x+b.w,yBot);S.rotate(lean);hiBookFace(b,b.c);S.restore()}})}else s.dom=null}}}
{const bb0=backBooks;backBooks=function(x0,x1,yBot,hMax,dMax,seed,o={}){if(!ROOM||ROOM.h.id!=='head'||x0!==151)return bb0(x0,x1,yBot,hMax,dMax,seed,o);return bb0(x0,x1,yBot,hMax,dMax,seed,Object.assign({},o,{mod:hiBackMod(seed-21)}))}}
function hiBackShelf(y){return cl(Math.floor((y-42)/21),0,3)}
function hiBackCaseClick(x,y){const k=hiBackShelf(y);hsTap('hi-bc',()=>{const s=hiS();if(s.pull||s.dom)return;s.pull={k,i:Math.floor(Math.random()*12),t0:T};hiNoise('slide',.18,.04,'bandpass',1300,1.2);
    hiSay('book','«'+HIBOOKS2[Math.floor(Math.random()*HIBOOKS2.length)]+'» 📚',172,36,2.2)},
  ()=>{const s=hiS();if(s.dom)return;s.pull=null;s.dom={k,t0:T};for(let i=0;i<11;i++)hiNoise('dm'+i,.05,.05,'lowpass',650+i*30,1,i*.13);setTimeout(()=>{if(ROOM&&ROOM.h.id==='head')hiSay('book','Ой! Доміно 😅',172,36,1.6)},900)})}
// side case: the wallBooks mod hook of sideBookcase
function hiSideMod(bs,k){const s=hiS(),p=s.sidePull,w=T-s.sideWave;
  if(p&&p.k===k){const u=T-p.t0;if(u<2.4){const b=bs[p.i%bs.length];if(b)b.d+=(u<.3?ez(u/.3):u>2?1-ez((u-2)/.4):1)*5}else s.sidePull=null}
  if(w>=0&&w<3){bs.forEach((b,i)=>{const q=w-(k*.18+i*.06);if(q>0&&q<.35)b.d+=Math.sin(q/.35*Math.PI)*3});const fb=bs[Math.min(3,bs.length-1)];if(k===2&&fb&&w>1.1)fb.skip=true}}
{const sb0=sideBookcase;sideBookcase=function(X0,X1,D,o={}){if(!ROOM||ROOM.h.id!=='head'||X0!==49)return sb0(X0,X1,D,o);return sb0(X0,X1,D,Object.assign({},o,{mod:(bs,k)=>hiSideMod(bs,k)}))}}
function hiSideFall(t){const w=T-hiS().sideWave;if(w<1.1||w>3)return;const f=cl((w-1.1)/.5,0,1),x=lerp(62,70,f),y=lerp(90,168,f*f),a=f*1.5;S.save();S.translate(x,y);S.rotate(a);R(-2,-7,3,7,'#3a6fd0');R(-2,-5,3,1,'#f0c64a');S.restore()
  if(f>=1&&w<1.7){S.globalAlpha=.4*(1-(w-1.6)/.1);disc(70,169,3,'#d8cfbf');S.globalAlpha=1}}
function hiSideCaseClick(x,y){const v=(y-wy(x,0))/(wy(x,1)-wy(x,0)),k=cl(Math.floor((v-.18)/.144),0,4);hsTap('hi-sc',()=>{const s=hiS();s.sidePull={k,i:Math.floor(Math.random()*8),t0:T};hiNoise('slide2',.18,.04,'bandpass',1200,1.2);
    hiSay('book','«'+HIBOOKS2[Math.floor(Math.random()*HIBOOKS2.length)]+'» 📖',62,30,2.2)},
  ()=>{const s=hiS();if(T-s.sideWave<3)return;s.sideWave=T;for(let i=0;i<8;i++)hiNoise('sw'+i,.04,.04,'bandpass',900+i*50,1,i*.09);setTimeout(()=>{if(ROOM&&ROOM.h.id==='head'){hiNoise('thud',.15,.09,'lowpass',260,1);hiSay('book','Бум! 📕',70,150,1.4)}},1600)})}

/* A hunt: 6 little snowflakes are hidden around the room (a soft glint every few seconds gives them away).
   Each click picks one up (pop + counter); all 6 → Vitaliia hands out the «Найуважніша команда» award with confetti. */
const HIFLAKES=[[205,145],[288,170],[240,132],[60,33],[372,160],[24,187]];
function hiFlakes(t){const s=hiS();HIFLAKES.forEach(([x,y],i)=>{const f=s.found[i];if(f&&T-f>.5)return;
  if(f){const u=(T-f)/.5;S.globalAlpha=1-u;for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])R(x+dx*(1+u*6),y+dy*(1+u*6),1,1,'#ffffff');S.globalAlpha=1;return}
  const g=Math.max(0,Math.sin(t*1.8+i*1.7)),glint=g>.97?1:0;S.globalAlpha=.55+.45*glint;R(x,y-1,1,3,'#eaf6ff');R(x-1,y,3,1,'#eaf6ff');if(glint){R(x,y-2,1,5,'#ffffff');R(x-2,y,5,1,'#ffffff')}S.globalAlpha=1});
  if(s.huntDone&&T-s.huntT<4){const u=T-s.huntT;for(let i=0;i<30;i++){const a=i*2.4,r=u*40*(.5+(i%5)/8),x=196+Math.cos(a)*r,y=60+Math.sin(a)*r*.6+u*u*14;S.globalAlpha=Math.max(0,1-u/4);R(Math.round(x),Math.round(y),2,1,BUL[i%5]);S.globalAlpha=1}}}
function hiFlakeHit(x,y){const s=hiS();for(let i=0;i<HIFLAKES.length;i++){if(s.found[i])continue;const [fx,fy]=HIFLAKES[i];if(Math.abs(x-fx)<=4&&Math.abs(y-fy)<=4)return i}return-1}
function hiFlakeClick(x,y){const i=hiFlakeHit(x,y);if(i<0)return;const s=hiS();s.found[i]=T;const n=Object.keys(s.found).length;
  hiTone('fl'+n,880*Math.pow(1.122,n),.18,'sine',.05);hiSay('flake','❄️ '+n+'/'+HIFLAKES.length,HIFLAKES[i][0],HIFLAKES[i][1]-8,1.4);
  if(n===HIFLAKES.length&&!s.huntDone){s.huntDone=true;s.huntT=T;sfx.chime();const al=hsE('Vitaliia'),b=al&&(al.box||[al.x-7,al.y-30,al.x+7,al.y]);if(al)al.waveT=T;hiSay('vit','Найуважніша команда! 🏆',b?(b[0]+b[2])/2:196,b?b[1]-6:60,3)}}

/* A thank-you jar on the window sill: 1× drop a heart in (the jar fills up and remembers it between visits),
   2× Alina reads one of the notes aloud. */
const HIJAR={x:94,y:89},HINOTES=['Дякую, що завжди поруч 💛','Ви — найкраща команда!','Дякую за терпіння в пікові дні ☕','Без вас сапорт не той 🐾','Дякую за ваші 1:1 🫶'];
function hiJarN(){try{return+localStorage.getItem('hiJar')||0}catch(e){return hiS().jarN||0}}
function hiJarAdd(){const n=hiJarN()+1;hiS().jarN=n;try{localStorage.setItem('hiJar',n)}catch(e){}return n}
function hiJar(t){const {x,y}=HIJAR,n=hiJarN(),u=hiAgo('jar',.6),lv=Math.min(7,Math.ceil(n/3));R(x-3,y-9,7,1,'#c9a24e');R(x-3,y-8,7,8,'#cfe6ff');S.globalAlpha=.35;R(x-2,y-7,5,7,'#ffffff');S.globalAlpha=1;
  for(let i=0;i<lv;i++)R(x-2+(i%3)*2,y-1-Math.floor(i/3)*2,1,1,['#e8414f','#ff8fd1','#ffd166'][i%3]);R(x-3,y-8,1,8,'#eaf6ff');
  if(u>=0){const yy=lerp(y-16,y-3,ez(cl(u/.4,0,1)));R(x,Math.round(yy),1,1,'#e8414f');R(x+1,Math.round(yy),1,1,'#e8414f');R(x,Math.round(yy)+1,2,1,'#e8414f')}}
function hiJarClick(){hsTap('hi-jar',()=>{if(!hiRun('jar',.6))return;const n=hiJarAdd();hiTone('jar',1568,.12,'triangle',.04);hiSay('jar','Подяка команді 💛 ×'+n,HIJAR.x,HIJAR.y-14,1.6)},
  ()=>{const al=hsE('Alina'),b=al&&(al.box||[al.x-7,al.y-30,al.x+7,al.y]);sfx.chime();hiSay('al',HINOTES[Math.floor(Math.random()*HINOTES.length)],b?(b[0]+b[2])/2:HIJAR.x+20,b?b[1]-6:HIJAR.y-14,2.6)})}

/* every click on a thing in this room leaves a small soft ring where it landed, so a click always reads at once
   (the reaction itself waits 0.28 s to tell 1 click from 2) */
function hiPing(x,y){hiS().pings.push({x,y,t0:T})}
function hiPings(){const s=hiS();s.pings=s.pings.filter(p=>{const u=(T-p.t0)/.35;if(u>1)return false;S.globalAlpha=.7*(1-u);const r=2+u*5;for(let a=0;a<12;a++){const q=a/12*6.283;R(Math.round(p.x+Math.cos(q)*r),Math.round(p.y+Math.sin(q)*r*.8),1,1,'#fff6c2')}S.globalAlpha=1;return true})}
HEADFURN.push({y:92.5,draw:t=>hiJar(t)},{y:-5,draw:t=>hiSideFall(t)},{y:999,draw:t=>{hiFlakes(t);hiPings()}});
{const L=HOUSE_CLICKS.head;for(const c of L)if(c.on&&!c.gifts&&!c._hp){const o=c.on;c.on=(x,y)=>{hiPing(x,y);return o(x,y)};c._hp=1}
  L.unshift({hit:(x,y)=>hiFlakeHit(x,y)>=0,on:hiFlakeClick,_hp:1},{box:[HIJAR.x-4,HIJAR.y-11,HIJAR.x+4,HIJAR.y+1],on:(x,y)=>{hiPing(x,y);hiJarClick()},_hp:1})}

for(const it of HEADFURN)if(it.draw===darBoard)it.draw=t=>hiBoard(t);
