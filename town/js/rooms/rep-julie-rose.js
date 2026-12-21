/* Rooms: Reputation — Julie and Rose. Two activities each, they take turns by themselves (~1 minute) and after a big scene.
   Plan and storyboard: Obsidian «Будиночки/Reputation» (approved by the owner 21.12).
   Julie 0 = review detective (hat, lens; 1× a huge eye, 2× red threads, paw prints, an interrogation, the pup behind the tree),
         1 = untangles a garland (1× a tug, 2× she is wrapped in it and shines in the dark until somebody helps).
   Rose  0 = rating fortune teller on the sofa (1× a prediction, 2× somebody's face in the ball and their fate comes true),
         1 = cocoa barista at the drinks table (1× a paw on the foam, 2× a cocoa round for up to four people, the last cup is hers).
   Loaded after rep-items.js and before registry.js; state per visit in rs().jr. Prefix rj/RJ (one global scope). */
'use strict';

/* ---------- which activity is on ---------- */
const RJ_NAMES=['Julie','Rose'],rjIn=()=>!!(ROOM&&ROOM.h.id==='rep');
function rj(){const s=rs();if(!s.jr){s.jr={};for(const n of RJ_NAMES)s.jr[n]={k:Math.random()<.5?0:1,t0:T,len:45+Math.random()*25,say:T+4+Math.random()*5}}return s.jr}
const rjK=n=>rjIn()?rj()[n].k:0;
function rjSwitch(n,k){const j=rj()[n];j.k=k==null?1-j.k:k;j.t0=T;j.len=50+Math.random()*20;j.say=T+5+Math.random()*4;j.one=null}
const rjOn=(n,k)=>{const e=rpEnt(n);return e&&e.seated&&e.st&&!e.ovr&&!e.party&&rjK(n)===k?e:null};
const rjOne=(n,d)=>{const j=rj()[n];if(j.one==null)return -1;const u=T-j.one;return u<d?u:-1};                    // seconds since the 1-click reaction
function rjMutter(n,lines,x,top,every=15){const j=rj()[n];if(T<j.say||rpActing()||rpCam()||!rpHere())return;j.say=T+every+Math.random()*8;rpSay(n.toLowerCase(),pickOne(lines),x,top,2.2)}
// what they do by themselves; called once a frame
function rjTick(){const s=rs();for(const n of RJ_NAMES){const j=rj()[n],e=rpEnt(n);if(T-j.t0>j.len&&rpFree(e)&&!rpActing()&&(j.one==null||T-j.one>4))rjSwitch(n)}
  if(s.fort)rjFortStep();if(s.pup)rjPupStep()}
// who is called what when somebody speaks to them
const RJ_CALL={Matthew:'Метью',Sarah:'Саро',Lily:'Lily',Julie:'Julie',Rose:'Rose'},rjCall=a=>RJ_CALL[a.name]||a.nick||a.name;
// where to stand next to somebody: [x, y, facing]
function rjBeside(e){const n=e.a.name,at=e.st&&e.seated;if(at&&n==='Lily')return[256,175,1];if(at&&n==='Sarah')return[114,186,-1];if(at&&n==='Matthew')return[288,197,1];if(at&&n==='Julie')return[108,158,1];if(at&&n==='Rose')return rjK('Rose')?[254,190,1]:[204,158,-1];
  if(e.seat&&e.seat.side)return[190,196,e.seat.x<190?-1:1];if(e.seat)return[172,158,-1];const l=e.x>200;return[cl(e.x+(l?-20:20),50,330),cl(e.y,158,208),l?1:-1]}
const rjHead=e=>{const b=e.box||[e.x-7,e.y-30,e.x+7,e.y];return{x:(b[0]+b[2])/2,y:b[1]-4}};

// a line for anybody: the same bubble key as their own lines, so two bubbles never overlap
const rjSayOf=(e,txt,h,d)=>speak({Lily:'lily',Matthew:'matthew',Julie:'rp-julie',Rose:'rp-rose',Sarah:'rp-sarah'}[e.a.name]||'rp-p-'+e.a.name,txt,h.x,h.y,d);

/* =================================================================== Julie */
const JX=122,JY=134;
function rjHatFront(x,sy){R(x-9,sy-25,20,2,'#5a3f1c');R(x-6,sy-31,14,6,'#a07a42');for(let i=0;i<14;i+=4)R(x-6+i,sy-31,1,6,'#7a5a2c');R(x-6,sy-28,14,1,'#7a5a2c');R(x-1,sy-33,4,2,'#5a3f1c');R(x-6,sy-26,14,1,'#c8a060')}
function rjHatSide(x,y,f=1){const X=(a,w)=>f>0?x+a:x-a-w;R(X(-7,17),y-28,17,2,'#5a3f1c');R(X(-5,12),y-34,12,6,'#a07a42');for(let i=0;i<12;i+=4)R(X(-5+i,1),y-34,1,6,'#7a5a2c');R(X(-5,12),y-31,12,1,'#7a5a2c');R(X(-1,4),y-36,4,2,'#5a3f1c')}
function rjLens(x,y,r,hx=1,hy=1,glass=true){for(let i=2;i<8;i++)R(x+hx*(r*.7+i),y+hy*(r*.7+i),2,2,'#6a4322');if(glass){S.globalAlpha*=.4;disc(Math.round(x),Math.round(y),r-1,'#cfeeff');S.globalAlpha/=.4}for(let a=0;a<48;a++){const q=a/48*6.283;Rh(x+Math.cos(q)*r,y+Math.sin(q)*r,1.2,1.2,'#e9c15c')}if(glass)Rh(x-r*.5,y-r*.5,2,1,'#ffffff')}
const RJ_BULB=['#e8414f','#f0c64a','#6fdc8c','#4ea3f2','#ff8fd1'];
function rjTangle(x,y,n,lit,rx,ry){for(let i=0;i<n*7;i++){const a=i*.83,k=.35+.65*Math.abs(Math.sin(i*1.7));R(x+Math.cos(a)*rx*k,y+Math.sin(a*1.3)*ry*k,2,1,'#1f5a3a')}
  for(let i=0;i<n;i++){const a=i*2.4,k=.45+.55*Math.abs(Math.sin(i*2.1)),bx=Math.round(x+Math.cos(a)*rx*k),by=Math.round(y+Math.sin(a*1.3)*ry*k),c=RJ_BULB[i%5],on=lit(i);if(on){const g=S.globalAlpha;S.globalAlpha=g*.35;disc(bx,by,3,c);S.globalAlpha=g}R(bx,by,2,2,on?c:shade(c,-.6))}}
const RJ_CASE=['Хм… хто пише «норм»? 🤔','Почерк підозрілий… 🔎','Три зірки. І без пояснень!','Тут пахне ковбасою… 🌭'];
const RJ_LEDS=['Цей сюди… а цей звідки? 🙃','Хто її так складав?! 😅','Ліворуч, під низ… ой','Ще вузлик — і все 💡'];
STATIONS.Julie={house:'rep',x:JX,y:151,key:148,box:[114,104,130,146],
  draw(e,t){const x=JX,sy=JY,sk=e.a.skin;personFront(e.a,x,sy,t,null);
    if(rjK('Julie')===0){rjHatFront(x,sy);const u=rjOne('Julie',2.4);
      if(u>=0){const k=ez(Math.min(1,u*5,(2.4-u)*5)),lx=lerp(x+10,x+3,k),ly=lerp(sy-8,sy-19,k),r=Math.round(lerp(6,9,k));   // the lens goes up: a huge eye
        if(k>.7){const look=Math.round(Math.sin(u*4)*1.6),bl=u>1.3&&u<1.42;rjLens(lx,ly,r,1,1);disc(lx,ly,8,sk);if(!bl){R(lx-6,ly-4,12,8,'#ffffff');R(lx-5,ly-5,10,10,'#ffffff');disc(lx+look,ly,4,'#6a4a2a');disc(lx+look,ly,2,'#1b1424');R(lx+look-2,ly-3,2,2,'#ffffff')}else R(lx-6,ly,12,1,'#3a2618');R(lx-6,ly-7,12,1,'#3a2618')}else rjLens(lx,ly,r,1,1);
        R(lx+r+2,ly+r+2,4,3,sk);return}
      const w=(t%11)>7;R(x-12,sy-10,13,10,'#f6efd8');R(x-12,sy-10,13,1,'#ffffff');for(let i=0;i<3;i++)R(x-10,sy-8+i*2,w?cl(Math.floor(((t%11)-7)*7)-i*7,0,8):8-i*2,1,'#8a7a9a');
      if(w){const p=x-9+(t*5)%8;for(let i=0;i<5;i++)Rh(p+i*.5,sy-6-i,1,1,'#e8a92a');R(p-1,sy-6,2,2,sk)}   // now she writes it down
      else{rpStar(x-10,sy-3.5,'#e8a92a');const a=t*.9;rjLens(x+8+Math.cos(a)*4,sy-8+Math.sin(a*1.4)*2,6,.7,1)}
      R(x-13,sy-3,3,3,sk);rjMutter('Julie',RJ_CASE,x,sy-36);return}
    // the garland: gets smaller for a while, then it is a mess again
    const c=T-rj().Julie.t0,p=(c%17)/17,n=Math.round(lerp(18,7,Math.min(1,p*1.15))),u=rjOne('Julie',1.8),tug=u>=0?Math.min(1,u*6,(1.8-u)*3):0,cy=Math.floor(c/17);if(e.jc==null||e.jc>cy)e.jc=cy;
    if(cy!==e.jc){e.jc=cy;if(!rpActing()&&rpHere())rpSay('julie','О ні, знову! 🙈',x,sy-32,1.8)}
    rjTangle(x,sy-4+(tug?Math.sin(t*30)*.6:0),n,i=>tug?(i+Math.floor(u*3))%2===0:(i+Math.floor(t*.8))%4===0,lerp(10,15,n/18),lerp(5,8,n/18));
    if(tug){for(let i=0;i<13*tug;i++)R(x+10+i*.8,sy-7-i*1.2,1,1,'#1f5a3a');for(let i=0;i<3;i++)if(tug>i/3){const bx=x+11+i*4,by=sy-11-i*5;S.globalAlpha=.4;disc(bx,by,3,RJ_BULB[i]);S.globalAlpha=1;R(bx,by,2,2,RJ_BULB[i])}R(x+10+10*tug,sy-9-15*tug,3,3,sk)}
    else{const h=Math.sin(t*4);R(x+8,sy-7+h,3,3,sk)}R(x-10,sy-7-Math.sin(t*4),3,3,sk);for(let i=0;i<22;i++)R(x+13+i*.9,sy+4+Math.min(i*1.3,14),1,1,'#1f5a3a');rjMutter('Julie',RJ_LEDS,x,sy-32)}};

/* ---- the case: threads → paw prints → a suspect → the pup ---- */
const RJ_TH=[[166,70],[240,70],[212,102],[166,102],[232,82],[190,94],[166,70]],RJ_PAWS=[[168,172],[177,178],[187,173],[197,180],[207,174],[217,180],[227,174],[236,178],[244,172],[250,166],[255,160]];
function rjThreads(){const s=rs();if(s.th==null)return;const u=T-s.th,a=s.thEnd!=null?1-(T-s.thEnd)/1.2:1;if(a<=0){s.th=s.thEnd=s.pw=null;return}S.globalAlpha=a;
  for(let k=0;k<RJ_TH.length-1;k++){const p=cl(u/.32-k,0,1);if(p<=0)break;const [x0,y0]=RJ_TH[k],[x1,y1]=RJ_TH[k+1],n=Math.round(Math.hypot(x1-x0,y1-y0)*p);for(let i=0;i<=n;i++){const q=i/Math.hypot(x1-x0,y1-y0);Rh(lerp(x0,x1,q),lerp(y0,y1,q)+Math.sin(q*Math.PI)*2,1,1,'#ff3a48')}disc(x0,y0,1,'#ffd0d0')}S.globalAlpha=1}
function rjPrints(){const s=rs();if(s.pw==null)return;const u=T-s.pw,a=s.thEnd!=null?1-(T-s.thEnd)/1.2:1;if(a<=0)return;S.globalAlpha=a*.9;RJ_PAWS.forEach(([x,y],i)=>{if(u<i*.22)return;const c='#f0d9a8';R(x,y+1,3,2,c);Rh(x-1,y,1,1,c);Rh(x+1,y-1,1,1,c);Rh(x+3,y,1,1,c)});S.globalAlpha=1}
function rjPupDraw(t){const p=rs().pup;if(!p)return;const x=Math.round(p.x),y=Math.round(p.y),f=p.dir<0?-1:1,run=p.hmov,h=run?Math.round(Math.abs(Math.sin(t*16))*2):0,Y=y-h,l=run?Math.floor(t*14)%2*2:0;
  R(x-6,Y-9,13,8,'#d9a05a');R(x-5+l,Y-1,2,2+h,'#b87a3a');R(x+4-l,Y-1,2,2+h,'#b87a3a');const w=Math.round(Math.sin(t*14));R(x-f*8,Y-12+w,2,4,'#d9a05a');
  const hx=x+f*6;R(hx-4,Y-17,9,9,'#e6b26c');R(hx-5,Y-17,2,6,'#8a5424');R(hx+4,Y-17,2,6,'#8a5424');R(hx-1,Y-14,1,2,'#1b1424');R(hx+2,Y-14,1,2,'#1b1424');R(hx,Y-11,2,1,'#1b1424');R(hx-6,Y-9,13,1,'#3a6fd0');R(hx+7,Y-9,2,1,'#f0c64a');
  if(p.love!=null&&T-p.love<2)sprite(ICO.heart,{'#':'#e8414f'},hx-2,Y-26-Math.round((T-p.love)*4))}
// the pup: peeks out from behind the tree, comes to Julie, runs out of the door
function rjPupStep(){const s=rs(),p=s.pup,dt=Math.min(.05,Math.max(0,T-p.lt));p.lt=T;const u=T-p.t0;
  if(p.ph==='peek'){p.x=lerp(240,252,ez(Math.min(1,u*2)));p.y=149.6;p.dir=1}
  else if(p.ph==='come'){if(hkWalk(p,{x:236,y:178},dt,85)||u>3){p.hmov=false;p.dir=-1}}
  else if(p.ph==='go'){ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+.6);if(hkWalk(p,RDOOR,dt,125)||u>6)s.pup=null}
  if(u>14)s.pup=null}
const rjPup=ph=>{const p=rs().pup;if(p){p.ph=ph;p.t0=T}};
function rjCaseStart(){const e=rjOn('Julie',0);if(!e||!rpBig(34))return;const s=rs(),sus=rpShuffle(rpFreeAll().filter(q=>q!==e))[0],B=sus?rjBeside(sus):null;
  const det=(q,x,y)=>{const f=(q.dir||1)<0?-1:1;rjHatSide(x,y,f);rjLens(x+f*18,y-14+(q.hmov?Math.round(Math.sin(T*8)):0),6,-.8*f,.9)},sniff=(q,x,y)=>{const f=(q.dir||1)<0?-1:1;rjHatSide(x,y+4,f);rjLens(x+f*18,y-6,6,-.7*f,-1)};
  const steps=[{t:1.9,pose:'thumb',face:1,say:'Є зачіпка! 🧵',draw:(q,x,y)=>rjHatSide(x,y),fn:()=>{s.th=T;s.thEnd=null;for(let i=0;i<6;i++)gsnd('th'+i,520+i*70,.07,'triangle',.04,i*.32)}},
    {go:{x:172,y:162},sp:80,draw:det,fn:()=>{s.pw=T;for(let i=0;i<11;i++)gsnd('pw'+i,300,.03,'sine',.05,i*.22)}},{t:1.3,pose:'pet',face:1,say:'Сліди! Лапки! 🐾',draw:sniff}];
  if(B)steps.push({go:{x:B[0],y:B[1]},sp:85,max:6,draw:det},{t:1.5,pose:'give',face:B[2],say:'Де ви були о 15:00? 🧐',draw:det},
    {t:1.7,pose:'idle',face:B[2],draw:det,fn:()=>{if(!sus.out){const h=rjHead(sus);sus.waveT=T;rjSayOf(sus,sus.a.m?pickOne(['Я тікети закривав! 😳','Каву варив! Чесно! ☕']):pickOne(['Я тікети закривала! 😳','Каву варила! Чесно! ☕']),h,1.8)}}});
  steps.push({go:{x:212,y:180},sp:90,draw:det,fn:()=>{}},{t:1.4,pose:'give',face:1,say:'Ага… хтось за ялинкою! 👀',draw:det,fn:()=>{s.pup={x:240,y:149.6,dir:1,lt:T,t0:T,ph:'peek'}}},
    {t:1.7,pose:'scold',face:1,say:'Попався! Це ти писав?! ✍️',draw:(q,x,y)=>rjHatSide(x,y),fn:()=>{rjPup('come');sfx.bark()}},
    {t:2.2,pose:'pet',face:1,say:'Справу закрито! 🐶',draw:(q,x,y)=>rjHatSide(x,y+4),fn:()=>{const p=s.pup;if(p)p.love=T;sfx.chime();burst(226,150)}},
    {t:1,pose:'thumb',face:-1,draw:(q,x,y)=>rjHatSide(x,y,-1),fn:()=>{rjPup('go');s.thEnd=T}});
  rpAct(e,steps,()=>rjSwitch('Julie',1))}

/* ---- wrapped in the garland ---- */
function rjWrapped(e,x,y,t,k){personFront(e.a,x,y-12,t,null);const sy=y-12,n=5*k;for(let q=0;q<n;q++)for(let i=-9;i<=9;i++)Rh(x+i+.5,sy-20+q*6+i*.35,1.2,1.2,'#2e8a4e');let m=0;for(let q=0;q<n;q++)for(let i=-8;i<=8;i+=4){const c=RJ_BULB[m++%5],on=(m+Math.floor(t*2.4))%3!==0,by=sy-20+q*6+i*.35;if(on){S.globalAlpha=.3;disc(Math.round(x+i),Math.round(by),3,c);S.globalAlpha=1}R(x+i,by-1,2,2,on?c:shade(c,-.45))}if(k>=1)rpStar(x-4,sy-35,'#ffd34a',2)}
function rjGarlandStart(){const e=rjOn('Julie',1);if(!e||!rpBig(20))return;const s=rs(),P={x:140,y:178},h=rpShuffle(rpFreeAll().filter(q=>q!==e))[0];
  const ball=(q,x,y)=>rjTangle(x+((q.dir||1)<0?-9:10),y-12,14,i=>(i+Math.floor(T*2))%3===0,9,7);
  rpAct(e,[{t:1,pose:'give',say:'Зараз я її… 😤',draw:ball},{go:P,sp:75,draw:ball},
    {t:1.3,own:1,draw:(q,x,y,u,t)=>rjWrapped(q,x+Math.round(Math.sin(u*22)*2),y,t,Math.min(1,u/1.1)),fn:()=>{gnz('wrap',1,.04,'bandpass',900)}},
    {t:h?5.4:3.6,own:1,say:'Я не це мала на увазі 🎄',sd:2.6,draw:(q,x,y,u,t)=>rjWrapped(q,x,y,t,1),fn:()=>{rpDim();s.shine={x:P.x,y:P.y-20,t:T};[659,784,988,1319].forEach((f,i)=>gsnd('sh'+i,f,.35,'sine',.05,i*.12))}},
    {t:.9,own:1,draw:(q,x,y,u,t)=>rjWrapped(q,x+Math.round(Math.sin(u*26)*2),y,t,Math.max(0,1-u/.8)),fn:()=>{rpCerEnd();s.shine=null;gnz('wrap',.7,.04,'bandpass',1200)}},
    {t:1.5,pose:'thumb',face:1,say:h?'Дякую! Більше не буду 😅':'Сама впоралась! 💪',fn:()=>sfx.chime()}],()=>rjSwitch('Julie',0));
  if(h)rpLater(3.4,()=>{if(rpFree(h)&&e.ovr===rpStep)rpAct(h,[{go:{x:176,y:181},sp:115,max:4},{t:2.6,pose:'give',face:-1,say:'Стій, рятую! 😂'},{t:1.4,pose:'scold',hop:1,face:-1}])})}

/* =================================================================== Rose */
const OX=190,OY=134,RJ_BAR={x:254,y:204};
function rjScarf(x,sy){R(x-6,sy-29,13,5,'#5a3a9a');R(x-7,sy-26,3,12,'#5a3a9a');R(x+5,sy-26,3,12,'#5a3a9a');R(x-6,sy-29,13,1,'#8a6ad0');for(const [a,b] of [[-4,-27],[1,-28],[6,-22],[-6,-20],[4,-26]])R(x+a,sy+b,1,1,'#ffd34a');R(x-1,sy-25,3,2,'#f0c64a')}
function rjBall(x,y,r,t,hot){x=Math.round(x);y=Math.round(y);if(hot){S.globalAlpha=.2;disc(x,y,r+6+Math.round(Math.sin(t*3)),'#a88cff');disc(x,y,r+3,'#d0c0ff');S.globalAlpha=1}R(x-r,y+r-1,r*2+1,3,'#8a6a2a');R(x-r+1,y+r-1,r*2-1,1,'#f0c64a');disc(x,y,r,hot?'#7a5ad8':'#5a4a9a');disc(x-1,y-1,Math.max(1,r-2),hot?'#a88cff':'#7a6ac0');S.globalAlpha=.55;for(let i=0;i<5;i++){const a=t*1.3+i*1.4;R(x+Math.cos(a)*(r-3)-1,y+Math.sin(a*1.2)*(r-3),3,1,'#e8dcff')}S.globalAlpha=1;R(x-r+2,y-r+2,2,1,'#ffffff')}
function rjHands(a,x,y,r,t){const w=Math.sin(t*2.2)*2;for(const m of [-1,1]){R(x+m*(r+3)-1,y-3+w*m,3,3,a.skin);R(x+m*(r+3)-1,y+w*m,3,5,a.coat)}}
function rjChef(x,y,f=1){const X=(a,w)=>f>0?x+a:x-a-w;R(X(-3,7),y-16,7,11,'#f2efe8');R(X(-4,9),y-9,9,1,'#c8bfa8');R(X(0,3),y-13,3,3,'#e8414f');R(X(-6,14),y-30,14,2,'#f2efe8');R(X(-4,10),y-33,10,3,'#f2efe8');R(X(-6,14),y-29,14,1,'#c9ccd2')}
function rjCup(x,y,s=1){R(x,y,4*s,4*s,'#c62a3a');R(x+4*s,y+s,s,2*s,'#c62a3a');R(x,y,4*s,s,'#6a3a1c')}
function rjSteam(x,y,t,n=3){const g=S.globalAlpha;for(let i=0;i<n;i++){const p=(t*.5+i/n)%1;S.globalAlpha=g*(1-p)*.7;R(x+Math.sin(p*6+i*2)*2,y-p*14,1,2,'#ffffff')}S.globalAlpha=g}
const RJ_MIST=['Туман… багато туману… 🌫️','Куля гріється… 🔮','Бачу кота. Це ваш кіт? 🐈','Меркурій у ретро-саппорті ✨'];
const RJ_SEE=[['Бачу… п\'ять зірок 🔮',1],['Бачу клієнта. Він пише капсом 😨',0],['Завтра буде понеділок. Або ні 🌫️',0],['Бачу рефанд. Маленький 🪙',0],['Песик лишить відгук. Лапою 🐾',1],['Куля каже: спитай після кави ☕',0]];
const RJ_FATE=[['обід! 🥪','ОБІД!!! 🎉'],['відпустка! 🏖️','УРА-А-А! 🌴'],['порожня черга! 🎧','Не може бути! 😭'],['п\'ять зірок! ⭐','Так-так-так! ⭐'],['песик на колінах! 🐶','Де він?! 😍']];
const RJ_COCOA=['Какао майже готове ☕','Дрібка кориці… 🤎','Секрет у маршмелоу 🤍'];
STATIONS.Rose={house:'rep',get x(){return rjK('Rose')?RJ_BAR.x:OX},get y(){return rjK('Rose')?RJ_BAR.y:151},get key(){return rjK('Rose')?RJ_BAR.y+.2:148},get box(){return rjK('Rose')?[247,172,261,204]:[182,104,198,146]},
  draw(e,t){if(rjK('Rose')){const {x,y}=RJ_BAR,stir=(t%6)<4;person(e.a,x,y,0,false,2,stir?'give':'thumb',t);rjChef(x,y);rjMutter('Rose',RJ_COCOA,x-4,y-38);return}
    const x=OX,sy=OY,s=rs(),fo=s.fort,sip=s.sip!=null&&T-s.sip<4.5;
    if(s.sipWait){s.sipWait=false;s.sip=T;rpSay('rose','А ця — мені 🤎',x,sy-36,2.4)}
    if(sip){personFront(e.a,x,sy,t,'cup');R(x-5,sy-27,12,2,'#f2efe8');R(x-4,sy-30,10,3,'#f2efe8');R(x+4,sy-13,5,5,'#c62a3a');R(x+4,sy-13,5,1,'#6a3a1c');rjSteam(x+6,sy-15,t);return}
    personFront(e.a,x,sy,t,null);rjScarf(x,sy);const u=rjOne('Rose',3);
    if(fo&&T-fo.t0<4.6){const k=ez(Math.min(1,(T-fo.t0)*1.6,(4.6-T+fo.t0)*3)),r=Math.round(lerp(7,13,k)),y=sy-3+k;rjBall(x,y,r,t,1);
      if(k>.8&&T-fo.t0>1.3){const a=fo.e.a;S.globalAlpha=Math.min(1,(T-fo.t0-1.3)*2);R(x-4,y-5,9,9,a.skin);R(x-4,y-8,9,4,a.hair);if(a.style>=3){R(x-6,y-6,2,9,a.hair);R(x+5,y-6,2,9,a.hair)}R(x-2,y-2,1,2,'#1b1424');R(x+2,y-2,1,2,'#1b1424');R(x-1,y+2,3,1,'#a0504a');S.globalAlpha=.28;disc(x,Math.round(y),r-1,'#c8b4ff');S.globalAlpha=1}rjHands(e.a,x,y,r,t*2);return}
    rjBall(x,sy-4,u>=0?8:7,t,u>=0);rjHands(e.a,x,sy-4,u>=0?8:7,t);if(u>=0&&rj().Rose.star){for(let i=0;i<5;i++)if(u>i*.15)rpStar(x-14+i*6,sy-6+[0,-2,-3,-2,0][i],'#ffd34a')}
    if(!fo)rjMutter('Rose',RJ_MIST,x,sy-34)}};

/* ---- somebody's fate in the ball ---- */
function rjFortStart(){const e=rjOn('Rose',0),c=rpFreeAll().filter(q=>q!==e);if(!e||!c.length||!rpBig(12))return;const s=rs(),w=pickOne(c),k=Math.floor(Math.random()*RJ_FATE.length);s.fort={t0:T,e:w,k,n:0};s.sip=null;rpDim();
  [220,277,330].forEach((f,i)=>gsnd('fo'+i,f,1.6,'sine',.04,i*.2));rpSay('rose','Бачу… бачу… 🌫️',OX,OY-34,1.6)}
function rjFortStep(){const s=rs(),f=s.fort,u=T-f.t0,F=RJ_FATE[f.k];if(!rjOn('Rose',0)&&u<4.6){s.fort=null;rpCerEnd();return}
  if(f.n===0&&u>1.8){f.n=1;gsnd('see',880,.4,'sine',.05);rpSay('rose',rjCall(f.e.a)+'! Тебе чекає… 🔮',OX,OY-34,2.4)}
  if(f.n===1&&u>4.3){f.n=2;rpCerEnd();sfx.chime();rpSay('rose','…'+F[0],OX,OY-34,2.4)}
  if(f.n===2&&u>4.9){f.n=3;if(rpFree(f.e))rpAct(f.e,[{t:2.9,pose:'scold',hop:1,say:F[1],sd:2.4,fn:()=>burst(f.e.x,f.e.y-30),draw:(q,x,y,v)=>{for(let i=0;i<9;i++){const p=Math.min(1,v*2);rpStar(x-26*p+i*6.4*p,y-44+Math.abs(i-4)*6*p-Math.round(Math.sin(v*5+i)*2),i%2?'#ffd34a':'#fff1b0')}}}])}
  if(u>8){s.fort=null;rjSwitch('Rose',1)}}

/* ---- cocoa ---- */
// the pot and the cup on the drinks table (only while she works there), and the big cup that shows the foam for a moment
function rjPot(t){if(!rjOn('Rose',1)&&!rs().round)return;R(265,186,7,8,'#c9ccd2');R(265,186,7,1,'#f2f2f2');R(263,188,2,3,'#8a8a96');rjSteam(268,184,t)}
function rjBigCup(){const u=rjOn('Rose',1)?rjOne('Rose',3):-1;if(u<0)return;const k=Math.min(1,u*5,(3-u)*5),x=284,y=180,q=u>.18&&u<.32?1:0,r=Math.round(15*k)+q;disc(x,y,r,'#1b1424');disc(x,y,Math.max(0,r-1),'#fbf3e0');disc(x,y,Math.max(0,r-4),'#c62a3a');disc(x,y,Math.max(0,r-6),'#7a4420');disc(x,y,Math.max(0,r-7),'#a8683a');if(k<1)return;
  const c='#f6e6cc',P=[[-3,0,7,5],[-6,-3,2,3],[-2,-6,2,3],[2,-6,2,3],[6,-3,2,3]];P.forEach(([a,b,w,h],i)=>{if(u>.35+i*.16)R(x+a-(i?0:0),y+b,w,h,c)});
  const m=cl((u-1.3)/.35,0,1);if(u>1.3){const my=lerp(y-34,y-10,m*m);R(x+4,my,5,5,'#ffffff');R(x+4,my,5,1,'#ffd1e6');if(m>=1&&u<2)for(let i=0;i<6;i++){const p=(u-1.65)/.35,a=-.3-i*.5;R(x+6+Math.cos(a)*p*9,y-8+Math.sin(a)*p*9,1,1,'#a8683a')}}}
// cups in people's hands after the round
function rjCups(t){if(!ROOM)return;for(const e of ROOM.list)if(e.coc!=null&&!e.out){const u=T-e.coc;if(u>7){e.coc=null;continue}if(e.ovr||e.party||e.moving||!e.box)continue;const x=(e.box[0]+e.box[2])/2+3,up=(u%2.4)<.9?5:0,y=e.box[1]+17-up;S.globalAlpha=u>6.4?(7-u)/.6:1;rjCup(x,y);if(!up)rjSteam(x+2,y-1,t,2);S.globalAlpha=1}}
function rjRoundStart(){const e=rjOn('Rose',1);if(!e)return;let c=rpShuffle(rpFreeAll().filter(q=>q!==e)).slice(0,4);if(!c.length||!rpBig(45))return;const s=rs();
  let px=RJ_BAR.x;const ord=[];while(c.length){c.sort((a,b)=>Math.abs(a.x-px)-Math.abs(b.x-px));const q=c.shift();ord.push(q);px=q.x}   // the nearest one next
  s.round={left:ord.length+1};const Y=['Ммм! 😋','А є без цукру? 🤔','П\'ять зірок! ⭐','Обіймаю чашку 🤗','З лапкою! 🐾'],off=Math.floor(Math.random()*5);
  const tray=(q,x,y)=>{const f=(q.dir||1)<0?-1:1,n=s.round?s.round.left:0;rjChef(x,y,f);const tx=f>0?x+6:x-23;R(tx,y-15,17,2,'#e9c15c');for(let i=0;i<Math.min(4,n);i++)rjCup(tx+i*4,y-19);rjSteam(tx+7,y-21,T,2)};
  const st=[{t:1.2,pose:'give',face:-1,say:'Кому какао? ☕',draw:tray,fn:()=>{gsnd('cu',1568,.2,'sine',.05);gsnd('cu2',1976,.2,'sine',.05,.12)}}];
  ord.forEach((q,i)=>{const B=rjBeside(q);st.push({go:{x:B[0],y:B[1]},sp:95,max:6,wpose:'give',draw:tray},{t:1.3,pose:'give',face:B[2],draw:tray,say:i?null:'Обережно, гаряче!',fn:()=>{if(!q.out){q.coc=T;s.round.left--;const h=rjHead(q);gsnd('cu',1300+i*120,.15,'sine',.05);rpLater(.5,()=>rjSayOf(q,Y[(i+off)%5],h,2))}}})});
  rpAct(e,st,()=>{s.round=null;s.sipWait=true;rjSwitch('Rose',0)})}

/* ---------- clicks on them ---------- */
function rjPersonClick(en){const n=en.a.name;if(!RJ_NAMES.includes(n)||!en.st||!en.seated||en.ovr||en.party)return false;hideTip();
  const j=rj()[n],k=j.k,one=()=>{if(!rjOn(n,k)||rpActing()||rjOne(n,3)>=0)return;j.one=T;j.say=Math.max(j.say,T+6);
      if(n==='Julie'){if(k===0){gsnd('lens',740,.12,'triangle',.05);rpSay('julie',pickOne(['Я знаю, хто це був… 🕵️','Нічого не чіпайте! Докази! 🔎','Ви теж під підозрою 👁️']),JX+6,JY-34,2.2)}else{for(let i=0;i<4;i++)gsnd('led'+i,900+i*150,.08,'sine',.04,i*.1);rpSay('julie',pickOne(['Майже… 😤','Тягни-штовхай! 💪','Вона жива! 😱']),JX,JY-32,1.8)}}
      else if(k===0){const P=RJ_SEE[j.see=((j.see==null?Math.floor(Math.random()*6):j.see)+1)%RJ_SEE.length];j.star=P[1];gsnd('see',660,.5,'sine',.05);gsnd('see2',990,.5,'sine',.03,.15);s0().sip=null;rpSay('rose',P[0],OX,OY-34,2.8)}
      else{rpSay('rose','Маршмелоу? ☕',RJ_BAR.x-4,RJ_BAR.y-38,1.4);rpLater(1.65,()=>{gsnd('plu',260,.14,'sine',.09);rpSay('rose','Плюх! 🤍',RJ_BAR.x-4,RJ_BAR.y-38,1.3)})}},s0=()=>rs();
  rpTap('rj'+n,one,()=>{if(!rjOn(n,k))return;j.one=null;[[rjCaseStart,rjGarlandStart],[rjFortStart,rjRoundStart]][n==='Julie'?0:1][k]()});return true}
// lights in the dark room
function rjLights(L){const s=rs(),h=s.shine;if(h){L.push([h.x,h.y,40,'#ffcf6a',.45],[h.x,h.y-8,20,RJ_BULB[Math.floor(T*1.5)%5],.18])}if(rjOn('Rose',0))L.push([OX,OY-6,s.fort?42:16,'#b89cff',s.fort?.42:.4]);if(rjOn('Julie',1))L.push([JX,JY-4,14,'#ffcf6a',.5])}
