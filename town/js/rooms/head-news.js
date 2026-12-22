/* Head of Support: Vitaliia's news studio «Новини Містечка» (22.12, storyboard approved by the owner).
   1 tap on Vitaliia = her phrase (as before), 2 taps = the scene:
   in the room she fetches a red bar stool (it stands left of the floor lamp), carries it to the microphone, sits down;
   the camera zooms in on the mic and a full-screen TV news studio opens (ROOMDEF.head.cam / closeup, like the opera):
   intro (logo, «Добрий вечір! З вами Віталія») → weather → three town headlines → a random guest from any house
   (question, the mic flies over, the answer, «Дякую!») → «До зустрічі в ефірі!» → back in the room she carries the stool home.
   In the close-up: 1 click = the next block, 2 clicks = straight to the goodbye. One scene at a time (HS.sc, hr-scenes.js).
   Loaded after rooms/head-items.js. Prefix nw/NW (one global scope). */
'use strict';
const NWSTOOL={x:56,y:210},NWSEAT={x:94,y:209},NW={stool:'home',last:null,taps:0,tap:0};
const NWB={intro:0,weather:3,news:8,anno:14,enter:16,ask:17,pass:19.2,answer:20,thanks:23.4,outro:24.4,end:28.6};
const NWNEWS=['Сніговик на площі виріс ще на метр ⛄','Dog Experts знову шукають подушку 🐶','Підтримка закрила всі тікети до Нового року 🎉'];
const NWCITY=[['Київ','❄️','−3°'],['Харків','🌨️','−5°'],['Львів','☁️','0°'],['Одеса','☀️','+2°']];
// guests: a question and an answer for each person (an answer can be several bubbles in a row); team defaults below
const NWQA={
  Teresa:[['Подушку вже знайшли?',['Знайшли! Песик віддав її за смаколик 🐾']]],
  Ave:[['Що читаєте зараз?',['Книжку про собак. І ще вчуся на роликах 🛼']]],
  Ashley:[['Що найголовніше в якості сервісу?',['Дослухати клієнта до кінця 💚']]],
  Anastasiia:[['Ваш план на новий рік?',['Менше черг, більше відпочинку 📊']]],
  Rose:[['Що варить бариста на свята?',['Лате з корицею для всіх ☕']]],
  Alina:[['Ваше побажання команді?',['Пишаюся вами. Відпочиньте як слід 👑']]],
  Nastya:[['Ваш секрет гарного 1:1?',['Какао і щирість ☕']]],
  Daryna:[['Що в планах на 2027?',['Нові PDP і нові вершини 📈']]],
  dog:[['Що найчастіше питають про собак у грудні?',['Як не дати песику з\'їсти ялинку 🎄🐶']],['Ваша порада власникам на свята?',['Феєрверки — для людей, не для песиків 🎆']]],
  gs:[['Найдивніше питання тижня?',['Чи можна навчити кота команді «сидіти» 🐱']]],
  qc:[['Яку оцінку ставите 2026 року?',['Тверді п\'ять зірок ⭐']]],
  mgr:[['Як пережити пікові дні?',['Кава, стендап і команда мрії ☕']]],
  ai:[['Чи замінить нас ШІ?',['Ні, він просто швидше знайде відповідь 🤖','А може і так — дивлячись, яку відповідь знайде ШІ 😉']]],
  rep:[['Найтепліший відгук цього року?',['«Ви врятували мій Новий рік!» 💛']]]};
const NWTEAM={dog:'Dog Experts',gs:'General Support',qc:'CX',mgr:'Managers & TL',ai:'AI Automation',rep:'Reputation',head:'Head of Support'};

const nwSc=()=>HS.sc&&HS.sc.kind==='news'?HS.sc:null;
const nwSnd=(f,d,type='sine',v=.05,w=0)=>tone(f,d,type,v,w);
function nwJingle(){[523,659,784,1047].forEach((f,i)=>{nwSnd(f,.22,'triangle',.06,i*.12);nwSnd(f/2,.3,'sine',.05,i*.12)});nwSnd(1568,.5,'sine',.04,.5)}
function nwSting(){nwSnd(988,.12,'triangle',.05);nwSnd(1319,.18,'triangle',.05,.1)}
function nwOutro(){[784,659,523].forEach((f,i)=>nwSnd(f,.3,'triangle',.05,i*.16));nwSnd(392,.8,'sine',.05,.5)}

/* ---------- in the room: the bar stool ---------- */
function nwStoolAt(x,y,held,spin){const c='#c8202c';if(spin!=null){const w=Math.max(1,Math.round(Math.abs(Math.cos(spin))*4.5)),hl=Math.sin(spin)>0;R(x-w,y-14,w*2+1,2,c);R(x-w,y-14,w*2+1,1,hl?'#ff6a70':'#e8414f');R(x-4,y-12,1,0,c)}else{R(x-4,y-14,9,2,c);R(x-4,y-14,9,1,'#e8414f')}R(x,y-12,1,11,'#b8bcc6');R(x-3,y-6,7,1,'#8a8e98');R(x-3,y-1,7,1,'#6a6e78');if(!held){S.globalAlpha=.25;R(x-4,y,9,1,'#000');S.globalAlpha=1}}
function nwStoolHome(t){if(NW.stool!=='home')return;const u=T-(NW.spin||-9);if(u<2.2){const k=u/2.2,a=(1-(1-k)**2)*2.2*14;nwStoolAt(NWSTOOL.x,NWSTOOL.y,false,a)}else nwStoolAt(NWSTOOL.x,NWSTOOL.y)}
// 1 click on the bar stool (while Vitaliia isn't on air): it spins round and slowly stops
function nwStoolClick(){if(NW.stool!=='home'){hsSay('stool','Віталія в ефірі 🎙️',NWSTOOL.x,NWSTOOL.y-26,1.4);return}if(T-(NW.spin||-9)<1.6)return;NW.spin=T;
  for(let i=0;i<6;i++)tone(1300+i*40,.05,'triangle',.025*(1-i/7),i*.28);noise(.4,.03,'bandpass',900,2)}
function nwStoolMic(t){if(NW.stool==='mic'){const s=nwSc(),v=s&&s.ents[0];if(!v||!v.hs||!v.hs.sit)nwStoolAt(NWSEAT.x,NWSEAT.y)}}
// Vitaliia's drawing while the scene owns her: carrying the stool / sitting on it at the mic
function nwVitDraw(e,t){const h=e.hs;if(!h)return;const x=Math.round(e.x),y=Math.round(e.y),walk=e.hmov,flip=walk?(e.dir||1)<0:(h.face||1)<0;
  if(h.sit){nwStoolAt(NWSEAT.x,NWSEAT.y);person(e.a,x,y-12,0,flip,2,'sit',t);R(x+(flip?-6:4),y-12,2,8,PANTS2(e.a));R(x+(flip?-8:4),y-5,4,2,SHOE(e.a));return}
  person(e.a,x,y,walk?Math.floor(t*10+e.a.ph)%2:0,flip,2,h.carry?'give':walk?'walk':h.pose,t);
  if(h.carry){const d=flip?-1:1;nwStoolAt(x+d*9,y-4,true)}}

/* ---------- the scene ---------- */
function nwPickGuest(){const all=ROSTER.map(r=>r[0]).filter(n=>n!=='Vitaliia'&&n!==NW.last&&AGENTS.find(a=>a.name===n));const n=all[Math.floor(Math.random()*all.length)];NW.last=n;
  const a=AGENTS.find(q=>q.name===n),r=ROSTER.find(q=>q[0]===n),L=NWQA[n]||NWQA[a.team]||NWQA.gs,qa=L[Math.floor(Math.random()*L.length)];
  return{a,name:n,role:r?r[2]:'',team:NWTEAM[a.team]||'',q:qa[0],ans:qa[1]}}
function nwStart(v){const s=hsStart('news',[v],{wasDark:null,ph:'fetch',pt:T,cam0:0,u0:0,out:0,guest:nwPickGuest(),blk:-1});
  v.ovrDraw=nwVitDraw;v.pil='news';v.hs.sp=60;v.hs.tx=NWSTOOL.x+8;v.hs.ty=NWSTOOL.y+2;v.hs.arr=false;
  hsSay('vit','Час новин! 📺',v.x,v.y-44,1.6);sfx.chime();
  s.cleanup=()=>{if(s.wasDark!=null)fxOf('head').dark=s.wasDark;if(v.pil==='news')v.pil=null;NW.stool='home';lacHide(false)}}
function nwStep(){const s=nwSc();if(!s)return;const v=s.ents[0];if(!v||v.out){hsEnd();return}const h=v.hs,u=T-s.pt;
  switch(s.ph){
  case'fetch':if(h.arr){NW.stool='held';h.carry=true;h.tx=NWSEAT.x+10;h.ty=NWSEAT.y;h.arr=false;s.ph='carry';s.pt=T;hsThud()}break;
  case'carry':if(h.arr){h.carry=false;NW.stool='mic';h.tx=null;v.x=NWSEAT.x;v.y=NWSEAT.y;h.sit=true;h.face=1;s.ph='sit';s.pt=T;hsThud()}break;
  case'sit':if(u>.9){s.ph='cam';s.pt=T;s.cam0=T}break;
  case'cam':if(u>1.4){s.ph='show';s.pt=T;s.u0=T;s.wasDark=!!fxOf('head').dark;fxOf('head').dark=true;if(typeof vnStop==='function')vnStop();nwJingle()}break;
  case'show':{const k=T-s.u0;nwCues(s,k);if(k>=NWB.end){s.ph='camout';s.pt=T;s.out=T}break}
  case'camout':if(u>2){s.ph='home';s.pt=T;if(s.wasDark!=null){fxOf('head').dark=s.wasDark;s.wasDark=null}h.sit=false;h.carry=true;NW.stool='held';h.tx=NWSTOOL.x+8;h.ty=NWSTOOL.y+2;h.arr=false;v.y=NWSEAT.y}break;
  case'home':if(h.arr||u>9){h.carry=false;NW.stool='home';hsThud();hsEnd();return}break}
  lacHide(!!nwCam())}
// sounds at the block boundaries (once each)
function nwCues(s,k){const at=(key,t0,fn)=>{if(k>=t0&&!s['c'+key]){s['c'+key]=1;fn()}};
  at('w',NWB.weather,nwSting);at('n',NWB.news,nwSting);at('a',NWB.anno,()=>{nwSting();nwSnd(660,.4,'sine',.03,.3)});
  at('e',NWB.enter,()=>{for(let i=0;i<8;i++)noise(.05,.04,'bandpass',1800+i*90,1,i*.07)});
  at('p',NWB.pass,()=>{noise(.2,.03,'highpass',2500,1);nwSnd(1200,.06,'square',.03,.25)});
  at('t',NWB.thanks,()=>{noise(.06,.05,'lowpass',400,1);for(let i=0;i<10;i++)noise(.05,.035,'bandpass',1600+i*120,1,.2+i*.06)});
  at('o',NWB.outro,nwOutro)}
// the camera: zoom to the mic, then the studio fades in; on the way out the reverse (as in the opera)
function nwCam(){const s=nwSc();if(!s||!s.cam0)return null;const zin=ez(cl((T-s.cam0)/1.2,0,1)),zout=s.out?ez(cl((T-s.out-.6)/1.1,0,1)):0,k=zin*(1-zout);if(k<=.001)return null;
  const r=[50,138,112,63],oin=cl((T-s.cam0-.9)/.5,0,1),o=s.out?cl(1-(T-s.out)/.6,0,1):oin;return[lerp(0,r[0],k),lerp(0,r[1],k),lerp(W,r[2],k),lerp(H,r[3],k),o]}
// in the studio: 1 click = the next block, 2 clicks = the goodbye
function nwCamClick(){const s=nwSc();if(!s||s.ph!=='show')return;
  if(NW.tap){clearTimeout(NW.tap);NW.tap=0;const k=T-s.u0;if(k<NWB.outro){nwSkip(s,NWB.outro);s.u0-=NWB.outro-k}return}
  NW.tap=setTimeout(()=>{NW.tap=0;const s=nwSc();if(!s||s.ph!=='show')return;const k=T-s.u0,nx=[NWB.weather,NWB.news,NWB.anno,NWB.outro].find(b=>b>k+.05);if(nx!=null){nwSkip(s,nx);s.u0-=nx-k}},280)}
const nwSkip=(s,to)=>{for(const [c,n] of [['w','weather'],['n','news'],['a','anno'],['e','enter'],['p','pass'],['t','thanks']])if(NWB[n]<to)s['c'+c]=1};

/* ---------- the close-up: the news studio (256×144, drawn at 2×, text on top at full resolution) ---------- */
function nwBg(k){// navy studio, LED panels, the city skyline either side, studio lights
  const g=S.createLinearGradient(0,0,0,144);g.addColorStop(0,'#0a1430');g.addColorStop(1,'#16295a');S.fillStyle=g;S.fillRect(0,0,256,144);
  for(let x=4;x<252;x+=12)for(let y=6;y<96;y+=12){S.globalAlpha=.08+.06*Math.sin(x*.3+y*.2+T*1.5);R(x,y,10,10,'#3a6fd0')}S.globalAlpha=1;
  for(const [x0,dir] of [[0,1],[196,1]])for(let i=0;i<6;i++){const bx=x0+i*10,bh=26+((i*37+x0)%30);R(bx,96-bh,9,bh,'#0d1a3a');for(let wy=96-bh+3;wy<94;wy+=5)for(let wx=bx+2;wx<bx+8;wx+=3)if((wx*7+wy*13)%5<2)R(wx,wy,1,2,'#ffd166')}
  R(0,96,256,48,'#0c1630');for(let y=98;y<144;y+=4){S.globalAlpha=.07;R(0,y,256,1,'#7bdff2')}S.globalAlpha=1}
function nwTree(t){const x=16,y=100;R(x-1,y-4,3,4,'#5a3418');for(let i=0;i<5;i++){const w=4+i*3;R(x-w,y-8-i*0+(-i*6),w*2+1,6,'#1f6a3a')}
  for(let i=0;i<10;i++){const bx=x-10+((i*7)%21),by=y-30+((i*11)%24);R(bx,by,1,1,BUL[(i+Math.floor(t*2))%5])}R(x,y-38,1,3,'#ffd166');R(x-1,y-37,3,1,'#ffd166')}
function nwWall(k,s){// the big video wall frame (content is text, drawn later)
  R(72,8,112,54,'#05080f');const g=S.createLinearGradient(74,10,182,60);g.addColorStop(0,'#1d4fa0');g.addColorStop(1,'#0c2a66');S.fillStyle=g;S.fillRect(74,10,108,50);
  S.save();S.beginPath();S.rect(74,10,108,50);S.clip();
  if(k<NWB.weather||k>=NWB.outro){for(let i=0;i<12;i++){const a=i/12*6.283+T*.3;S.globalAlpha=.12;poly([[128,32],[128+Math.cos(a)*90,32+Math.sin(a)*90],[128+Math.cos(a+.2)*90,32+Math.sin(a+.2)*90]],'#7bdff2')}S.globalAlpha=1;if(k<NWB.weather)nwPaw(128,26,1.1)}
  if(k>=NWB.weather&&k<NWB.news){for(let i=0;i<24;i++){const x=75+((i*37+T*8)%106),y=11+((i*23+T*14)%48);R(Math.round(x),Math.round(y),1,1,'#eaf6ff')}}
  if(k>=NWB.anno&&k<NWB.outro){const c=HID[s.guest.a.team].col;R(74,10,3,50,c);nwPaw(168,26,.7)}S.restore()}
function nwPaw(x,y,sc){const P=(dx,dy,r)=>disc(Math.round(x+dx*sc),Math.round(y+dy*sc),Math.max(1,Math.round(r*sc)),'#ffd166');P(0,4,5);P(-6,-3,2.5);P(-2,-7,2.5);P(3,-7,2.5);P(7,-3,2.5)}
function nwDesk(t){// curved glossy anchor desk with a garland on top and the paw on the front
  poly([[24,100],[232,100],[224,130],[32,130]],'#1e3a6e');R(24,99,208,3,'#9ab4ff');R(26,102,204,1,'#c8d8ff');
  for(let x=32;x<226;x+=10){S.globalAlpha=.12;R(x,104,1,24,'#ffffff')}S.globalAlpha=1;
  for(let i=0;i<34;i++){const x=28+i*6,y=99+Math.round(Math.sin(i*1.1)*1);R(x,y-1,3,2,'#1f5a3a');if(i%2)R(x+1,y-2,1,1,BUL[(i+Math.floor(t*2))%5])}
}
function nwCamera(t){// a studio camera in the foreground, its red tally light on
  poly([[226,120],[256,112],[256,144],[230,144]],'#05070c');R(230,104,22,14,'#0b0f18');R(222,108,9,8,'#0b0f18');R(240,118,3,26,'#05070c');
  disc(248,106,2,Math.floor(t*2)%2?'#ff3040':'#a01020')}
function nwSpots(s,k){S.save();S.globalCompositeOperation='screen';const on=k>=NWB.anno?1:0;S.globalAlpha=.14;poly([[42,0],[62,0],[82,100],[22,100]],'#fff1d6');
  S.globalAlpha=.14*Math.min(1,on*(k-NWB.anno)/.6);poly([[194,0],[214,0],[234,100],[174,100]],'#fff1d6');S.restore()}
function nwPeople(s,k,t){const v=s.ents[0],g=s.guest;
  const talk=(t0,t1)=>k>=t0&&k<t1;const vAct=k>=NWB.outro?'wave':(k<NWB.pass||k>=NWB.thanks)?'phone':null;
  S.save();S.scale(2,2);personFront(v.a,26,55,t,vAct);S.restore();
  if(k>=NWB.enter-1){const e=k-(NWB.enter-1);if(e<1){const x=Math.round(lerp(266,204,ez(e)));person(g.a,x,110,Math.floor(t*10)%2,true,3,'walk',t)}
    else{const gAct=k>=NWB.outro?'wave':(k>=NWB.answer&&k<NWB.thanks)?'phone':null;S.save();S.scale(2,2);personFront(g.a,102,55,t,gAct);S.restore()}}
  // the handheld mic flying over to the guest and back
  const fly=(t0,x0,x1)=>{const f=cl((k-t0)/.7,0,1);if(f<=0||f>=1)return;const x=lerp(x0,x1,f),y=84-Math.sin(f*Math.PI)*22;R(Math.round(x),Math.round(y),2,5,'#1d1d24');R(Math.round(x),Math.round(y),2,1,'#8a8e98')}
  fly(NWB.pass,62,196);fly(NWB.thanks-.6,196,62)}
// crisp text on the device canvas
function nwT(Dc,q,ox,oy,str,x,y,sz,col,al='left',wt=700){Dc.font=wt+' '+Math.round(sz*q)+"px 'Rubik',system-ui,sans-serif";Dc.textAlign=al;Dc.textBaseline='middle';Dc.fillStyle=col;Dc.fillText(str,ox+x*q,oy+y*q)}
function nwBubble(Dc,q,ox,oy,str,x,y,left){Dc.font='600 '+Math.round(6*q)+"px 'Rubik',system-ui,sans-serif";const maxW=118,mw=t=>Dc.measureText(t).width/q;
  const words=str.split(' '),L=[''];for(const w of words){const tr=(L[L.length-1]+' '+w).trim();if(mw(tr)>maxW-8&&L[L.length-1])L.push(w);else L[L.length-1]=tr}
  const w=Math.min(maxW,Math.max(...L.map(mw))+8),hh=4+L.length*7.5,bx=left?x:x-w,by=y-hh;
  Dc.fillStyle='#ffffff';Dc.strokeStyle='#1a1430';Dc.lineWidth=Math.max(1,q*.6);Dc.beginPath();Dc.roundRect(ox+bx*q,oy+by*q,w*q,hh*q,3*q);Dc.fill();Dc.stroke();
  Dc.beginPath();const tx=left?bx+6:bx+w-6;Dc.moveTo(ox+tx*q,oy+(by+hh)*q);Dc.lineTo(ox+(tx+(left?-4:4))*q,oy+(by+hh+5)*q);Dc.lineTo(ox+(tx+(left?3:-3))*q,oy+(by+hh)*q);Dc.fill();
  Dc.fillStyle='#1a1430';Dc.textAlign='left';Dc.textBaseline='middle';L.forEach((l,i)=>Dc.fillText(l,ox+(bx+4)*q,oy+(by+5.8+i*7.5)*q))}
function nwDeskPaw(Dc,q,ox,oy){const c=(x,y,rx,ry)=>{Dc.beginPath();Dc.ellipse(ox+x*q,oy+y*q,rx*q,ry*q,0,0,6.283);Dc.fill()};
  Dc.fillStyle='#ffffff';c(128,117,5.2,4.4);c(121.5,110.5,2,2.6);c(125.6,107.6,2,2.7);c(130.4,107.6,2,2.7);c(134.5,110.5,2,2.6)}
function nwText(Dc,q,ox,oy,s,k,t){const g=s.guest;nwDeskPaw(Dc,q,ox,oy);
  // the video wall
  if(k<NWB.weather){nwT(Dc,q,ox,oy,'НОВИНИ МІСТЕЧКА',128,49,8,'#ffffff','center',800)}
  else if(k<NWB.news){nwT(Dc,q,ox,oy,'ПРОГНОЗ ПОГОДИ',128,17,6.5,'#ffd166','center',800);NWCITY.forEach(([c,i,d],j)=>{const y=25.5+j*8.2;nwT(Dc,q,ox,oy,c,82,y,6,'#ffffff');nwT(Dc,q,ox,oy,i,140,y,6,'#ffffff','center');nwT(Dc,q,ox,oy,d,176,y,6,'#ffffff','right')})}
  else if(k<NWB.anno){const i=cl(Math.floor((k-NWB.news)/2),0,2),f=cl((k-NWB.news-i*2)/.3,0,1);nwT(Dc,q,ox,oy,'НОВИНИ',128,17,6.5,'#ffd166','center',800);{const a0=Dc.globalAlpha;Dc.globalAlpha=a0*f;
    const w=NWNEWS[i].split(' '),mid=Math.ceil(w.length/2);nwT(Dc,q,ox,oy,w.slice(0,mid).join(' '),128,33,6.2,'#ffffff','center');nwT(Dc,q,ox,oy,w.slice(mid).join(' '),128,44,6.2,'#ffffff','center');Dc.globalAlpha=a0}}
  else if(k<NWB.outro){nwT(Dc,q,ox,oy,'ГІСТЬ СТУДІЇ',128,17,6.5,'#ffd166','center',800);nwT(Dc,q,ox,oy,g.name,126,33,10,'#ffffff','center',800);nwT(Dc,q,ox,oy,g.team,126,49,5.5,'#cfe6ff','center',600)}
  else nwT(Dc,q,ox,oy,'ДО ЗУСТРІЧІ В ЕФІРІ!',128,35,8,'#ffffff','center',800);
  nwT(Dc,q,ox,oy,'1+1',180,14.5,4.5,'#ffffff','right',800);
  // LIVE badge and the real clock
  Dc.fillStyle='#d01828';Dc.fillRect(ox+6*q,oy+6*q,26*q,8*q);nwT(Dc,q,ox,oy,'● НАЖИВО',19,10.3,5,'#ffffff','center',800);
  const d=new Date();nwT(Dc,q,ox,oy,String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),250,10.3,6,'#ffffff','right',700);
  // lower third
  const lt=(a,b,c,col)=>{Dc.fillStyle='rgba(10,20,48,.92)';Dc.fillRect(ox+4*q,oy+112*q,111*q,13*q);Dc.fillStyle=col;Dc.fillRect(ox+4*q,oy+112*q,3*q,13*q);nwT(Dc,q,ox,oy,a,10,116.5,6,'#ffffff','left',800);nwT(Dc,q,ox,oy,b,10,122,4.4,'#cfe6ff','left',500)};
  if(k>=NWB.enter+.4&&k<NWB.outro)lt(g.name,g.role||g.team,'',HID[g.a.team].col);else if(k>=.6)lt('Віталія','ведуча · L&D Manager','','#ffd166');
  // ticker
  Dc.fillStyle='#0a1430';Dc.fillRect(ox,oy+132*q,256*q,12*q);Dc.fillStyle='#ffd166';Dc.fillRect(ox,oy+132*q,30*q,12*q);nwT(Dc,q,ox,oy,'НОВИНИ',15,138.3,5,'#0a1430','center',800);
  const tick=[...NWNEWS,'Гарних свят від PawChamp 🐾'].join('   •   ');Dc.save();Dc.beginPath();Dc.rect(ox+31*q,oy+132*q,225*q,12*q);Dc.clip();Dc.font='600 '+Math.round(5.5*q)+"px 'Rubik',system-ui,sans-serif";
  const tw=Dc.measureText(tick+'   •   ').width,sx=(T*28*q)%tw;Dc.fillStyle='#ffffff';Dc.textAlign='left';Dc.textBaseline='middle';for(let i=0;i<3;i++)Dc.fillText(tick,ox+256*q-sx+(i-1)*tw,oy+138.3*q);Dc.restore();
  // speech bubbles
  const V=(a,b,str)=>{if(k>=a&&k<b)nwBubble(Dc,q,ox,oy,str,66,69,true)},G=(a,b,str)=>{if(k>=a&&k<b)nwBubble(Dc,q,ox,oy,str,190,69,false)};
  V(.4,NWB.weather-.2,'Добрий вечір! З вами Віталія');V(NWB.weather+.2,NWB.weather+2.4,'Прогноз погоди на завтра…');V(NWB.news+.2,NWB.news+2,'А тепер новини…');
  V(NWB.anno+.1,NWB.enter+.9,'А зараз у нашій студії гість — '+g.name+'!');V(NWB.ask,NWB.pass,g.q);
  const n=g.ans.length,span=(NWB.thanks-NWB.answer)/n;g.ans.forEach((a,i)=>G(NWB.answer+i*span,NWB.answer+(i+1)*span,a));
  V(NWB.thanks,NWB.outro,'Дякую! 💛');V(NWB.outro+.2,NWB.end-.6,'Це були новини Містечка. Гарного вечора!');
  Dc.font='600 '+Math.round(4.6*q)+"px 'Rubik',system-ui,sans-serif";Dc.textAlign='right';Dc.textBaseline='bottom';Dc.fillStyle='rgba(255,241,208,.55)';Dc.fillText('клік — далі · 2 кліки — вийти',ox+252*q,oy+131*q)}
function nwCloseup(Dc,w,h,t){const s=nwSc();if(!s)return;const k=s.u0?Math.max(0,T-s.u0):0;
  if(!NW.can){NW.can=document.createElement('canvas');NW.can.width=512;NW.can.height=288}
  const keep=S;S=NW.can.getContext('2d');S.setTransform(2,0,0,2,0,0);S.globalAlpha=1;S.imageSmoothingEnabled=false;
  try{nwBg();nwWall(k,s);nwTree(t);nwSpots(s,k);nwPeople(s,k,t);nwDesk(t);nwCamera(t)}finally{S=keep}
  const q=Math.max(w/256,h/144),ox=(w-256*q)/2,oy=(h-144*q)/2;Dc.imageSmoothingEnabled=false;Dc.drawImage(NW.can,ox,oy,256*q,144*q);
  Dc.save();if(s.u0)nwText(Dc,q,ox,oy,s,k,t);const bk=!s.u0?1:k<.5?1-k/.5:k>NWB.end-.4?cl((k-NWB.end+.4)/.4,0,1):0;if(bk>0){Dc.globalAlpha*=bk;Dc.fillStyle='#000';Dc.fillRect(ox,oy,256*q,144*q)}Dc.restore()}

/* ---------- hooks ---------- */
HEADFURN.push({y:NWSTOOL.y,draw:t=>nwStoolHome(t)},{y:NWSEAT.y-.1,draw:t=>nwStoolMic(t)},{y:-3,draw:t=>nwStep()});
OBST.head.push([51,206,62,212]);ROOMDEF.head._grid=null;
{const c0=ROOMDEF.head.cam,u0=ROOMDEF.head.closeup,cc=ROOMDEF.head.camClick,p0=ROOMDEF.head.personClick;
  ROOMDEF.head.cam=()=>nwCam()||(c0?c0():null);
  ROOMDEF.head.closeup=(Dc,w,h,t)=>nwSc()?nwCloseup(Dc,w,h,t):(u0&&u0(Dc,w,h,t));
  ROOMDEF.head.camClick=(x,y)=>nwSc()?nwCamClick():(cc&&cc(x,y));
  ROOMDEF.head.personClick=en=>{if(en.a.name!=='Vitaliia')return p0?p0(en):false;
    hsTap('Vitaliia',()=>{en.waveT=T;sfx.hello();const b=en.box;say(phraseFor(en.a),(b[0]+b[2])/2,b[1]-3)},()=>{
      const b=en.box;if(nwSc())return;if(hsBusy()){hsSay('vit','Студія зайнята 🎙️',(b[0]+b[2])/2,b[1]-6,1.8);return}
      if(!errandFree(en)){hsSay('vit','Віталія зараз зайнята 🙂',(b[0]+b[2])/2,b[1]-6,1.6);return}nwStart(en)});return true}}
{const at=audioTick;audioTick=function(){if(nwSc()&&nwCam()&&mode==='inside'){if(SND.on){stopAmbient();stopMusic()}return}return at.apply(this,arguments)}}
HOUSE_CLICKS.head.unshift({box:[NWSTOOL.x-7,NWSTOOL.y-17,NWSTOOL.x+7,NWSTOOL.y+2],on:(x,y)=>{if(typeof hiPing==='function')hiPing(x,y);nwStoolClick()}});
