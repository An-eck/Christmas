/* Rooms: Dog Experts — the interactive layer. Almost every object in the room reacts to a click.
   Rule: when an object has two different reactions, one is on a single click and the other on a double click (tap2).
   Lasting state (curtains, lamp, neon colour, plant growth, stickers…) lives in fxOf('dog').dx, so it survives leaving the house;
   short animations live in DGX and are cleared on every new visit. Most functions here are called from dog-experts.js. */
'use strict';

/* ---------- state & helpers ---------- */
const DGX={room:null};
function dxs(){if(DGX.room!==ROOM){for(const k of Object.keys(DGX))delete DGX[k];DGX.room=ROOM}return DGX}
function dfx(){const f=fxOf('dog');if(!f.dx)f.dx={lampOff:false,curt:0,curtT:-99,paw:0,fairy:0,cane:0,plant:0,rgb:0,bowDown:false,
  stick:[[96,50],[124,78],[104,72],[140,62]],cush:[0,0,0,0,0],pics:[0,0],dogPic:0};return f.dx}
// seconds since animation k started (DGX[k].t0), or -1 when it isn't running
function ago(k,len){const d=dxs()[k];if(!d)return-1;const u=T-d.t0;return u>=0&&u<len?u:-1}
// one reaction on a single click, another on a double click (the single one waits a moment to be sure)
const TAPS={};
function tap2(key,one,two){if(TAPS[key]){clearTimeout(TAPS[key]);TAPS[key]=0;two();return}
  TAPS[key]=setTimeout(()=>{TAPS[key]=0;if(ROOM&&ROOM.h.id==='dog'&&mode==='inside')one()},280)}
const sp=(k,txt,x,y,d=2.8)=>speak('dx-'+k,txt,x,y,d);
const hush=(...keys)=>{for(const k of keys)if(SPEECH[k])SPEECH[k].until=T};   // hide bubbles that would overlap a new one
const rand=(a,b)=>a+Math.random()*(b-a),pickR=a=>a[Math.floor(Math.random()*a.length)];
function ent(n){return ROOM&&ROOM.h.id==='dog'?ROOM.list.find(e=>e.a.name===n&&!e.out)||null:null}
// the person is at home, at their usual spot and not busy with a scene (hookah, scolding, the tree party)
function atHome(n){const e=ent(n);return e&&e.st&&e.seated&&!e.hph&&!e.ovr&&!e.party&&!e.pback?e:null}
const boxTop=e=>{const b=e.box||[e.x-7,e.y-30,e.x+7,e.y];return[(b[0]+b[2])/2,b[1]-3]};
/* little synthesised sounds (silent until the visitor turns the sound on) */
const dsnd={
  knock(){for(const w of [0,.2,.4])noise(.09,.3,'lowpass',240,1,w)},
  bells(){[2093,2637,2349,3136,2637,2093].forEach((f,i)=>tone(f,.45,'sine',.06,i*.08))},
  tweet(w=0){for(let i=0;i<3;i++){tone(3300+i*250,.06,'sine',.07,w+i*.13);tone(4300,.04,'sine',.05,w+i*.13+.05)}},
  scratch(){if(!SND.on)return;const C=SND.ctx,t0=now(),s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=SND.noise;f.type='bandpass';f.Q.value=3;
    f.frequency.setValueAtTime(2600,t0);f.frequency.exponentialRampToValueAtTime(260,t0+.35);env(g,t0,.01,.35,.4);s.connect(f);f.connect(g);g.connect(SND.master);s.start(t0);s.stop(t0+.5)},
  psh(w=0){noise(.5,.12,'highpass',2400,.7,w)},
  slap(w=0){noise(.08,.3,'lowpass',900,1,w);tone(170,.08,'triangle',.1,w)},
  hum(){tone(110,1.5,'sawtooth',.03);tone(220,1.5,'sine',.03);noise(1.5,.05,'bandpass',420,2)},
  crackle(){for(let i=0;i<9;i++)noise(.03,.12,'highpass',3000+Math.random()*3000,1,i*.07+Math.random()*.05)},
  drip(){for(let i=0;i<5;i++)tone(1100+Math.random()*700,.05,'sine',.05,i*.13)},
  type(){for(let i=0;i<16;i++)tone(1500+Math.random()*500,.02,'square',.025,i*.09+Math.random()*.03)},
  crunch(){for(let i=0;i<3;i++)noise(.05,.12,'bandpass',2200+Math.random()*900,2,i*.06)},
  swoosh(){noise(.35,.1,'bandpass',900,1.2)}};

/* ---------- floor lamp: one click = only the lamp, double click = all the lights ---------- */
const lampOn=()=>!dfx().lampOff;
function lampToggle(){const f=dfx();f.lampOff=!f.lampOff;sfx.click()}
function lampAll(){toggleLights();sp('lamp',fxOf('dog').dark?'Вимкнули світло 🌙':'Світло є! 💡',96,118,1.6)}
function dxLamp(t){const on=lampOn();
  R(70,132,2,74,'#2a2230');R(64,204,14,2,'#2a2230');for(let i=0;i<14;i++)R(71+i*1.4,131-Math.round(Math.sin(i/13*Math.PI)*5),2,1,'#2a2230');
  R(88,130,16,7,on?'#e9b97a':'#7a6656');R(88,130,16,2,on?'#f6d9a8':'#8a7666');R(90,137,12,1,on?'#fff1c8':'#5a4a40')}

/* ---------- neon paw: changes colour; every third click it waves and a dog barks ---------- */
const PAWC=['#ff8cc4','#7bdff2','#9ad14f','#ffd166'],PAWG=['#ff6fae','#4fc8ef','#7ac83a','#ffb84a'],PAWK=['#ffd1e6','#d6f6ff','#e2f7c2','#fff0c2'];
const pawGlow=()=>PAWG[dfx().paw];
function neonClick(){const f=dfx(),d=dxs();f.paw=(f.paw+1)%PAWC.length;d.pawBlink={t0:T};d.pawN=(d.pawN||0)+1;sfx.click();
  if(d.pawN%3===0){d.pawWave={t0:T};sfx.bark();const g=ent('Ashlyn');if(g&&g.pet)g.pet.jumpT=T;sp('paw','Гав-гав! 🐾',288,36,1.8)}}
function dxNeon(t){const f=dfx(),c=PAWC[f.paw],bl=ago('pawBlink',.45),wv=ago('pawWave',1.6);
  let ng=.75+.25*Math.sin(t*3)*Math.sin(t*1.3);if(bl>=0)ng=Math.floor(bl*18)%2?.3:1;
  const toe=i=>wv>=0?Math.round(Math.sin(wv*14+i*.9)*1.8*(1-wv/1.6)):0;
  const P=[[288,58,4],[281,51+toe(0),2],[285,46+toe(1),2],[291,46+toe(2),2],[295,51+toe(3),2]];
  wallShadow(()=>{for(const [x,y,r] of P)disc(x,y,r,'#000')});
  S.globalAlpha=.16*ng;disc(288,54,18,PAWG[f.paw]);S.globalAlpha=ng;for(const [x,y,r] of P)disc(x,y,r,c);S.globalAlpha=1;disc(288,58,2,PAWK[f.paw]);
  if(hdOn()){S.globalAlpha=ng;for(const [x,y,r] of P){Rh(x-r+1,y-.25,r*2-2,.5,'#fff0f8');Rh(x-.25,y-r+1,.5,r*2-2,'#fff0f8')}S.globalAlpha=1}}

/* ---------- fairy lights under the ceiling: modes in a circle; after the last one they burn out, spark and come back ---------- */
function fairyClick(){const f=dfx();if(ago('burn',1.9)>=0)return;
  if(f.fairy===3){dxs().burn={t0:T};f.fairy=0;dsnd.crackle();sp('fairy','Ой, перегоріла! ⚡',192,30,1.8);return}
  f.fairy++;sfx.click()}
const fairyY=x=>Math.round(yc(x))+3+Math.round(2*Math.sin(x*.35));
function dxFairy(t){const f=dfx(),b=ago('burn',1.9);
  for(let x=2;x<W-2;x++){const y=fairyY(x);R(x,y,1,1,'#1a1428');if(x%8)continue;const i=x/8|0;let on,c='#ffe2a8';
    if(b>=0)on=b>1.2&&Math.sin(b*50+i*1.7)>-.2;
    else if(f.fairy===1)on=((i-Math.floor(t*12))%7+7)%7<2;
    else if(f.fairy===2){on=Math.sin(t*9+i*2.7)>.2;c='#fff6dc'}
    else if(f.fairy===3){on=Math.sin(t*2+i)>-.6;c=BUL[i%5]}
    else on=Math.sin(t*2.2+x*.7)>-.3;
    if(on){S.globalAlpha=.3;R(x-1,y+1,3,3,c);S.globalAlpha=1}R(x,y+1,1,2,on?c:'#4a4040')}
  // sparks while they are burnt out
  if(b>=0&&b<1.2)for(let k=0;k<14;k++){const x=40+((k*53)%300),ph=((b*2.2+k*.37)%1);S.globalAlpha=1-ph;R(x+Math.round(Math.sin(k*3+ph*5)*3),fairyY(x)+2+Math.round(ph*10),1,1,k%2?'#fff6c2':'#ffb04a');S.globalAlpha=1}}

/* ---------- ceiling: falling streamers and confetti ---------- */
function ceilClick(x,y){const d=dxs();(d.serp=d.serp||[]).push({x,y,t0:T,c:BUL[Math.floor(Math.random()*5)],ph:Math.random()*6});if(d.serp.length>8)d.serp.shift();
  for(let i=0;i<22;i++)CONFETTI.push({x:x+rand(-14,14),y:y+rand(0,4),vx:rand(-15,15),vy:rand(0,20),c:BUL[i%5],t0:T});sfx.pop()}
function serpentines(t){const L=dxs().serp;if(!L)return;
  for(const s of L){const u=T-s.t0;if(u<0||u>2.8)continue;const head=Math.min(1,u/1.4)*90,a=u>2.2?1-(u-2.2)/.6:1;S.globalAlpha=a;
    for(let k=0;k<head;k+=1){const yy=s.y+k,xx=s.x+Math.sin(k*.22+s.ph+u*3)*3.5;Rh(xx,yy,1,1,k%9<5?s.c:shade(s.c,.35))}S.globalAlpha=1}}

/* ---------- wallpaper: a double click turns the little diamonds into paws for a moment ---------- */
function wallHit(x,y){if(y<=yc(x)+5)return false;if(x>=BX0&&x<=BX1)return y<95;return y<wy(x,.62)}
function wallPaws(){dxs().wallpaw={t0:T};sfx.chime()}
function dxWallPaws(t){const u=ago('wallpaw',2.6);if(u<0)return;const a=Math.min(1,u/.3,(2.6-u)/.4);S.globalAlpha=a;
  const paw=(x,y,c)=>{Rh(x-.5,y,1.5,1,c);Rh(x-1.5,y-1,.5,.5,c);Rh(x,y-1.5,.5,.5,c);Rh(x+1.5,y-1,.5,.5,c)};
  for(let y=30;y<94;y+=8)for(let x=76+((y/8)%2)*4;x<310;x+=8){R(x-2,y-2,4,4,'#2d2547');paw(x,y+.5,'#ff8cc4')}
  for(const [x0,x1] of [[4,70],[316,382]])for(let x=x0;x<x1;x+=8)for(let v=.1;v<.6;v+=.12)paw(x,wy(x,v),'#c86b8a');S.globalAlpha=1}

/* ---------- window: one click changes the weather, a double click draws a heart on the misted glass ---------- */
function winHeart(x,y){dxs().heart={t0:T,x:x<116?100:131,y:y<65?52:78};dsnd.swoosh()}
function dxHeart(t){const h=dxs().heart;if(!h)return;const u=T-h.t0;if(u<0||u>8)return;
  S.globalAlpha=.16*cl(1-u/8,0,1);disc(h.x,h.y,10,'#e8f0ff');
  const n=44,drawn=u<1.2?Math.floor(n*u/1.2):n;S.globalAlpha=u<1.2?.9:.9*cl(1-(u-1.2)/6.5,0,1);
  for(let i=0;i<=drawn;i++){const s=i/n*Math.PI*2,hx=16*Math.sin(s)**3,hy=-(13*Math.cos(s)-5*Math.cos(2*s)-2*Math.cos(3*s)-Math.cos(4*s));Rh(h.x+hx*.42,h.y+hy*.42-1,1,1,'#f4f8ff')}
  S.globalAlpha=1}
/* snowflake stickers on the glass: one peels off and sticks somewhere else */
function stickerIndex(x,y){if(curtK()>.2)return-1;return dfx().stick.findIndex(([sx,sy])=>Math.abs(x-sx)<=3&&Math.abs(y-sy)<=3)}
function stickerClick(x,y){const i=stickerIndex(x,y);if(i<0)return;const f=dfx(),from=f.stick[i].slice();let to;
  for(let k=0;k<20;k++){to=[Math.round(rand(90,142)),Math.round(rand(45,86))];if(Math.abs(to[0]-116)>3&&Math.abs(to[1]-65)>3&&f.stick.every(([a,b])=>Math.hypot(a-to[0],b-to[1])>9))break}
  f.stick[i]=to;dxs().peel={i,t0:T,from,to};sfx.click()}
function dxStickers(t){const f=dfx(),pe=dxs().peel,u=pe?T-pe.t0:-1;
  f.stick.forEach(([sx,sy],i)=>{if(pe&&pe.i===i&&u>=0&&u<1){
      if(u<.35){const [fx,fy]=pe.from;R(fx-2,fy,5,1,'#ffffff');R(fx,fy-2,1,5,'#ffffff');S.globalAlpha=.6;R(fx+1,fy-2,2,2,'#c9d4ea');S.globalAlpha=1}
      else{const v=ez((u-.35)/.65),x=lerp(pe.from[0],pe.to[0],v),y=lerp(pe.from[1],pe.to[1],v)-Math.sin(v*Math.PI)*6;Rh(x-1,y,2.5,.5,'#ffffff');Rh(x,y-1,.5,2.5,'#ffffff')}
      return}
    R(sx-2,sy,5,1,'#ffffff');R(sx,sy-2,1,5,'#ffffff')})}

/* ---------- curtains: close for a cozy dark room where only the garlands glow ---------- */
function curtK(){const f=dfx(),p=cl((T-f.curtT)/.7,0,1);return f.curt?ez(p):1-ez(p)}   // 0 = open, 1 = closed
function curtainHit(x,y){return curtK()>.5?inBox([73,33,159,100],x,y):(inBox([73,33,85,100],x,y)||inBox([147,33,159,100],x,y))}
function curtainClick(){const f=dfx(),p=cl((T-f.curtT)/.7,0,1);f.curt=1-f.curt;f.curtT=T-(1-p)*.7;dsnd.swoosh();if(f.curt)sp('curt','Затишно… 🕯️',116,28,1.8)}
function dxCurtains(t){const k=curtK(),base=lerp(8,41,k);
  for(const [c0,dir] of [[76,1],[156,-1]]){
    for(let y=34;y<100;y++){const sw=Math.round(base+Math.sin(y*.18)*1.5*(1-k*.6));R(dir>0?c0:c0-sw,y,sw,1,y%6<3?'#c86b8a':'#b45c7a')}
    const x0=dir>0?c0:c0-base;
    if(hdOn()||k>.02)for(let j=1;j<8;j+=2)for(let y=34;y<100;y+=.5)Rh(x0+j*base/8+Math.sin(y*.18)*.5,y,.5,.5,'#9a4a68');
    if(hdOn()&&k<.3){S.globalAlpha=1-k/.3;const tx=dir>0?c0:c0-8;Rh(tx,70,8,1.5,'#e9b949');Rh(tx,71.5,8,.5,'#b8862a');S.globalAlpha=1}}
  R(74,32,84,2,'#3a2433')}
// garlands, the tree and the neon stay lit when the curtains are closed
function curtainDim(t){const k=curtK();if(k<.05||(fxOf('dog').dark&&!fxOf('dog').curtDark))return;   // curtDark: the curtains switched the light off — keep their own dimming
  const L=[];for(let x=8;x<W;x+=24)L.push([x,fairyY(x)+2,8,'#ffe2a8',.55]);for(let x=78;x<158;x+=16)L.push([x,GARY(x)+3,5,'#ffd98a',.5]);
  L.push([244,112,26,'#fff1b0',.45],[288,54,14,pawGlow(),.45],[56,42,5,'#ffd98a',.4]);
  S.globalAlpha=.42*k;R(0,0,W,H,'#070616');S.globalAlpha=1;S.globalCompositeOperation='lighter';
  for(const [x,y,r,c,a] of L)for(let s=6;s>=1;s--){S.globalAlpha=a*k*.08;disc(x,y,Math.max(1,Math.round(r*s/6)),c)}
  S.globalAlpha=1;S.globalCompositeOperation='source-over'}

/* ---------- pine garland with bows over the window: bows hop, needles fall, the middle bow comes untied ---------- */
const GARY=x=>34+Math.round(5*Math.sin((x-74)/84*Math.PI));
const bowAt=(x,y)=>{x=Math.round(x);y=Math.round(y);R(x-3,y,7,3,'#c62a3a');R(x-1,y+3,1,3,'#c62a3a');R(x+1,y+3,1,3,'#c62a3a');R(x,y+1,1,1,'#8a1a24')};
function garlandClick(){const f=dfx(),d=dxs();if(ago('bows',2.4)>=0||ago('tie',.7)>=0)return;
  if(f.bowDown){f.bowDown=false;d.tie={t0:T};sfx.chime();sp('bow',"Зав'язали назад 🎀",116,44,1.8);return}
  d.bows={t0:T,nd:Array.from({length:14},()=>({x:rand(76,156),v:rand(18,40)}))};f.bowDown=true;dsnd.bells();sp('bow',"Ой, бантик розв'язався 🎀",116,44,2)}
function dxGarland(t){const f=dfx(),bw=ago('bows',2.4),ti=ago('tie',.7);
  for(let x=74;x<=158;x++){const y=GARY(x);R(x,y,1,3,'#1f5a3a');R(x,y,1,1,'#2e7a4e');if(x%8===0)R(x,y+2,2,2,['#e8414f','#f0c64a','#7bdff2'][(x/8|0)%3])}
  [74,116,158].forEach((bx,i)=>{if(i===1&&(f.bowDown||ti>=0))return;let dy=0;if(bw>=0){const u=bw-i*.18;if(u>=0&&u<.3)dy=-Math.round(Math.sin(u/.3*Math.PI)*3)}bowAt(bx,33+dy)});
  // falling needles
  if(bw>=0)for(const n of dxs().bows.nd){const y0=GARY(n.x)+2,y=Math.min(93,y0+n.v*bw);S.globalAlpha=bw>1.6?1-(bw-1.6)/.8:1;R(n.x+Math.sin(bw*6+n.v)*.8,y,1,2,'#2e7a4e');S.globalAlpha=1}
  // the middle bow: falling to the sill, or flying back up to be tied again
  if(bw>=.7&&bw<1.5){const u=(bw-.7)/.8;bowAt(116+Math.sin(u*9)*3-u*4,lerp(33,90,u*u))}
  if(ti>=0){const u=ez(ti/.7);bowAt(lerp(112,116,u),lerp(90,33,u)-Math.sin(u*Math.PI)*8)}}

/* ---------- little plant on the window sill: a bullfinch peeks out, chirps and flies to the garland; the cat watches ---------- */
function birdAt(x,y,dir,fly){x=Math.round(x);y=Math.round(y);const B=(dx,dy,w,h,c)=>R(dir>0?x+dx:x+3-dx-w,y+dy,w,h,c);
  B(-1,2,1,2,'#1a1414');B(0,1,4,3,'#6e6e80');B(1,2,3,2,'#e04a3a');B(1,0,3,1,'#1a1414');B(4,1,1,1,'#2a2a2a');B(3,1,1,1,'#1a1414');
  if(fly)B(0,Math.floor(T*16)%2?-1:3,3,1,'#4a4a5a');else B(0,2,2,1,'#4a4a5a')}
function vaseClick(){if(ago('bird',6.2)>=0)return;dxs().bird={t0:T};CAT.watchUntil=T+6.2;dsnd.tweet(.5);dsnd.tweet(3);sp('bird','Цвірінь! 🐦',94,64,1.8)}
function dxSill(t){const b=ago('bird',6.2),py=GARY(104)-4;
  if(b>=0&&b<.5)birdAt(93,80-Math.round(b/.5*4),1,false);   // peeking out from the pot
  R(90,84,8,6,'#a0522d');for(const [lx,ly] of [[92,78],[89,80],[96,79],[93,75]])R(lx,ly,2,4,'#5fa36a');
  if(b>=.5&&b<1.3){birdAt(93,73,1,false);if(b>.7){S.globalAlpha=1-(b-.7)/.6;R(99,68-Math.round((b-.7)*8),1,3,'#ffffff');R(99,68-Math.round((b-.7)*8),2,1,'#ffffff');S.globalAlpha=1}}
  else if(b>=1.3&&b<2.1){const u=(b-1.3)/.8;birdAt(lerp(93,103,u),lerp(73,py,u)-Math.sin(u*Math.PI)*10,1,true)}
  else if(b>=2.1&&b<5)birdAt(103,py+(Math.floor(b*3)%2?0:-1),Math.floor(b/1.2)%2?1:-1,false);
  else if(b>=5){const u=(b-5)/1.2;S.globalAlpha=1-u;birdAt(lerp(103,175,u),lerp(py,6,u),1,true);S.globalAlpha=1}
  // a bow that came untied lies on the sill
  const bw=ago('bows',2.4);if(dfx().bowDown&&(bw<0||bw>=1.5)){R(110,92,7,2,'#c62a3a');R(116,93,3,1,'#c62a3a');R(112,92,1,1,'#8a1a24')}}

/* ---------- the empty cat bed (the cat is with Olya on the sofa) ---------- */
function catBedClick(){sp('catbed','Тут лежав кіт. Місце зайняте 😼',134,80,2.6);
  if(CAT.st==='pat'||CAT.st==='turn'){catGo('back');CAT.checkUntil=T+3.2}}

/* ---------- pictures on the right wall: a click knocks one crooked, the next one straightens it (the dog photo changes) ---------- */
const PICS=[{c:[341,90],box:[325,64,353,117]},{c:[364,100],box:[354,78,376,121]}];   // hung lower (22.12) so Ashlyn can reach them from her desk
function picAngle(i){const f=dfx(),a=dxs()['pic'+i],target=f.pics[i]?(i?-.12:.13):0;if(!a)return target;const u=T-a.t0;if(u<0||u>.6)return target;
  return lerp(a.from,target,ez(Math.min(1,u/.3)))+Math.sin(u*28)*.05*(1-u/.6)}
function picClick(i){const f=dfx(),ae=ent('Ashlyn');if(ae&&ae.er)return;   // she is already on the ladder
  if(!f.pics[i])dxs()['pic'+i]={t0:T,from:picAngle(i)};f.pics[i]=1-f.pics[i];
  if(f.pics[i]){sfx.click();sp('pic','Ой, картина перекосилась 😬',PICS[i].c[0],56,1.8);return}
  // straightening it back: Ashlyn gets up, climbs onto her desk right under the picture and sets it right with her hands
  const e=atHome('Ashlyn'),fix=()=>{dxs()['pic'+i]={t0:T,from:picAngle(i)};f.pics[i]=0;if(i===1)f.dogPic=(f.dogPic+1)%4;sfx.click()},
    sx=i?347:343,lift=44;   // between the two pictures, on the desk top   // floor spot in front of the desk; lift: up onto the desk top
  f.pics[i]=1;   // stays crooked until someone fixes it (fix() sets it straight)
  if(e&&errand(e,{x:sx,y:190,face:i?1:-1,dur:1.7,lift,sp:60,
      pose:(e,u)=>u<.35?'idle':'thumb',
      at:()=>dsnd.swoosh(),
      done:()=>{fix();sp('pic','Поправила 👌',sx,190-lift-34,1.8)}}))return;
  fix();sp('pic','Хтось поправив картину 👌',PICS[i].c[0],56,2)}
function withTilt(i,fn){const a=picAngle(i);if(Math.abs(a)<.002){fn();return}const [cx,cy]=PICS[i].c;S.save();S.translate(cx,cy);S.rotate(a);S.translate(-cx,-cy);fn();S.restore()}
function dogPhoto(k,x,y,hh,u){const C=[['#b9773d','#2a201c'],['#f2efe8','#1a1414'],['#e8893a','#f7f2e8'],['#2a2630','#4a4450']][k],
  at=(a,b,c)=>R(x,y+Math.round(hh*a),1,Math.max(1,Math.round(hh*(b-a))),c);
  R(x,y,1,hh,'#6fa3c8');at(.84,1,'#7fb86a');
  if(u>.22&&u<.66){at(.52,.78,C[0]);if(k===0)at(.52,.6,C[1]);if(k===1&&Math.floor(u*20)%3===0)at(.6,.66,C[1]);if(k===2)at(.7,.78,C[1])}
  if((u>.25&&u<.31)||(u>.56&&u<.62))at(.78,.88,C[0]);
  if(u>.54&&u<.8){at(.32,.56,C[0]);if(u>.72)at(.42,.47,'#1a1414')}
  if((u>.56&&u<.63)||(u>.7&&u<.77))at(.24,.34,k===1?C[1]:shade(C[0],-.3))}
function dxPictures(t){const f=dfx();
  withTilt(0,()=>{wallPic(330,352,.37,.63,'#e9dcc3',(x,y,hh,u)=>{const SUN=['#3a2a5a','#8a4a8a','#e87a6a','#f2a65a'];for(let k=0;k<4;k++)R(x,y+Math.round(hh*k/4),1,Math.ceil(hh/4),SUN[k]);if(Math.abs(u-.5)<.2)R(x,y+Math.round(hh*.55),1,2,'#ffd27a');R(x,y+Math.round(hh*.8),1,Math.ceil(hh*.2),'#2a1f3a')});
    if(hdOn())wallPic(330,352,.37,.63,'rgba(0,0,0,0)',(x,y,hh,u)=>{if(u<.06||u>.94)Rh(x,y,.5,hh,'#c8b898')},2,false)});
  withTilt(1,()=>wallPic(356,372,.41,.59,'#3a2433',(x,y,hh,u)=>dogPhoto(f.dogPic,x,y,hh,u)))}

/* ---------- the bookcase by the door ---------- */
const BKX0=49,BKX1=71,BKD=7,STV=[.24,.37,.5,.63,.76],SOCKN=['Ешлін','Ave','Лізи','Олі','Даймона'];
const PHRASES_DAY=['Пиши клієнту так, ніби поруч сидить песик: лагідно й по суті 🐶','Перерва на какао — теж продуктивність ☕','Ти чудово справляєшся! 💛',
  'Найкраща відповідь — та, після якої клієнт усміхається 🙂','Не забудь сьогодні погладити собаку 🐾','Новий рік — нові трюки, навіть для старих псів 😉','Один тікет за раз — і гора стає пагорбом ⛰️'];
const SOCKIT=[{n:'🍬 цукерка',c:['#e8414f','#f5f3ef']},{n:'🦴 кісточка',c:['#f2efe8','#c9c1b0']},{n:'💌 записка «Ти супер!»',c:['#f6f2ea','#e8414f']}];
const sliding=()=>{const s=ago('secret',3.3);return s>=.4&&s<2.9};
const secretOff=()=>{const s=ago('secret',3.3);return s<.4?0:s<.9?-24*ez((s-.4)/.5):s<2.4?-24:s<2.9?-24*(1-ez((s-2.4)/.5)):0};
const notBusyCase=()=>ago('secret',3.3)<0;
function dxBookcaseBG(t){if(sliding())secretNiche(t);else dogBookcase(t,0);dxBookFX(t);secretTick()}
function dxBookcaseFG(t){if(sliding())dogBookcase(t,Math.round(secretOff()))}
function secretTick(){const s=dxs().secret;if(s&&!s.said&&T-s.t0>.9){s.said=1;sp('secret','Таємна кімната… з мандаринками! 🍊',60,30,2.6)}}
function sock(x,y,sw){R(x+1,y-2,1,2,'#d8cfbf');R(x+sw,y,5,7,'#c62a3a');R(x+sw,y,5,2,'#f5f3ef');R(x+sw+2,y+5,5,3,'#c62a3a');R(x+sw+5,y+6,1,2,'#f5f3ef')}
// bookcase along the left wall right next to the door; its end (facing the door) is hung with stockings
function dogBookcase(t,off){const X0=BKX0+off,X1=BKX1+off,D=BKD,d=dxs(),taken=ROOM&&ROOM.props&&ROOM.props.has('book:Ave'),s=ago('secret',3.3),bo=d.bookOut,bu=bo?T-bo.t0:-1;
  const pull=s<0?0:s<.4?ez(s/.4)*3:s>=2.9?3*(1-ez((s-2.9)/.4)):3;
  const out=bu>=0&&bu<2.6?(bu<.3?ez(bu/.3):bu<2.2?1:1-ez((bu-2.2)/.4))*5:0,list=[];
  for(let x=X0;x<X1;x++){const a=Math.round(wy(x,.16)),b=Math.round(wy(x,.9));R(x,a,1,b-a,'#24140a')}
  wallBox(X0,X1,.16,.9,D,{end:'#5a3420',tb:'#7a4a28'});
  for(let k=0;k<5;k++){const v=.18+k*.145;
    wallBooks(X0+1,X1-1,v+.01,v+.12,5.5,k+1,{mod:bs=>{
      if(k===2){const b=bs.find(q=>q.x0<=60+off&&q.x1>=60+off)||bs[0];b.c='#e9b949';b.v0=v+.02;b.skip=taken}
      if(k===0){const b=bs.find(q=>q.x0<=66+off&&q.x1>=66+off)||bs[bs.length-1];b.c='#6a1a2a';b.band=true;b.secret=1;b.d+=pull}
      for(const b of bs){if(out&&bo.k===k&&bo.x===b.x0-off)b.d+=out;if(!b.skip)list.push({k,x:b.x0-off,x0:b.x0,x1:b.x1,v0:b.v0,v1:v+.12,d:b.d,secret:!!b.secret})}}});
    wallBox(X0,X1,v+.12,v+.135,D,{shadow:false,front:'#7a4a28',end:'#4a2a14',tb:'#9a6a3a'})}
  {const xs=Math.round(X1+sideOff(X1,D));R(xs,Math.round(wy(X1,.16)),1,Math.round(wy(X1,.9)-wy(X1,.16)),'#5a3420')}
  wallBox(X0,X0,.16,.9,D,{shadow:false,end:'#5a3420',tb:'#7a4a28',front:'#6a4028'});   // the end board hides the books behind it
  // little pine garland along the top of the end board; on a click its lights run down into the stockings
  const ex=X0+2,ew=Math.round(sideOff(X0,D))-3,fl=ago('flow',2.8);
  for(let i=0;i<=ew;i++){const y=Math.round(wy(X0,.17))+Math.round(Math.sin(i/ew*Math.PI)*3);R(ex+i,y,1,2,'#1f5a3a');if(i%4===1)R(ex+i,y+1,1,1,fl>=0&&fl<1.3&&Math.floor(fl*10+i)%2?'#fff6c2':['#e8414f','#f0c64a','#7bdff2'][i%3])}
  if(fl>=0&&fl<1.3)for(let j=0;j<5;j++){const v=.18+(fl/1.3)*.62-j*.035;if(v<.18)continue;const yy=Math.round(wy(X0,v)),c=['#e8414f','#f0c64a','#7bdff2','#ff8cc4','#9ad14f'][j];S.globalAlpha=.35;disc(ex+4,yy,2,c);S.globalAlpha=1;R(ex+4,yy,1,1,c)}
  // stockings (a click makes one swing)
  const so=d.sock,su=so?T-so.t0:-1;
  STV.forEach((v,i)=>{const x=ex+(i%2),y=Math.round(wy(X0,v));let sw=Math.round(Math.sin(performance.now()/700)*.6);
    if(so&&so.i===i&&su>=0&&su<2)sw=Math.round(Math.sin(su*11)*2.4*(1-su/2));
    if(fl>=1.1){S.globalAlpha=.3*Math.sin((fl-1.1)/1.7*Math.PI);disc(x+3,y+4,6,'#ffe2a8');S.globalAlpha=1}
    sock(x,y,sw)});
  if(!off)d.books=list}
// the secret room behind the bookcase: a dark niche with a pile of tangerines
function secretNiche(t){for(let x=BKX0;x<=BKX1;x++){const a=Math.round(wy(x,.16)),b=Math.round(wy(x,.9)),m=Math.round(wy(x,.5));R(x,a,1,b-a,'#140a08');S.globalAlpha=.22;R(x,m,1,b-m,'#ff9a3a');S.globalAlpha=1}
  for(const [x,v] of [[64,.62],[61,.7],[65,.7],[69,.71],[59,.78],[63,.78],[67,.79],[71,.8],[57,.86],[61,.86],[65,.87],[69,.87],[63,.54]]){const y=Math.round(wy(x,v)),r=Math.round(2*kAt(x)+.4);
    disc(x,y,r,'#f08a24');R(x-1,y-r+1,1,1,'#ffc46a');R(x,y-r-1,2,1,'#3c8a3a')}}
function stockingAt(x,y){const ex=BKX0+2;for(let i=0;i<STV.length;i++){const sx=ex+(i%2),sy=Math.round(wy(BKX0,STV[i]));if(inBox([sx-1,sy-3,sx+8,sy+9],x,y))return i}return-1}
function sockClick(x,y){const i=stockingAt(x,y);if(i<0)return;const it=pickR(SOCKIT),sy=Math.round(wy(BKX0,STV[i]));dxs().sock={i,t0:T,it,x:BKX0+6+(i%2),y:sy+8};sfx.pop();
  sp('sock','🧦 Носок '+SOCKN[i]+': '+it.n+'!',58,sy-4,2.8)}
// the book under the pointer (with a little tolerance, so a click between books still finds one)
function bookAt(x,y){const L=dxs().books||[];let best=null,bd=4;
  for(const b of L){const x0=b.x0+sideOff(b.x0,b.d),x1=b.x1+sideOff(b.x1,b.d)+1,ya=Math.min(wy(b.x0,b.v0),wy(b.x1,b.v0)),yb=Math.max(wy(b.x0,b.v1),wy(b.x1,b.v1));
    const dx=x<x0?x0-x:x>x1?x-x1:0,dy=y<ya?ya-y:y>yb?y-yb:0,dd=dx+dy;if(dd<bd){bd=dd;best=b}}return best}
function bookClick(x,y){const b=bookAt(x,y);if(!b||ago('bookOut',2.6)>=0)return;
  if(b.secret){dxs().secret={t0:T};dsnd.swoosh();return}
  dxs().bookOut={t0:T,k:b.k,x:b.x,fx:b.x1+sideOff(b.x1,b.d+5)+1,fy:wy(b.x1,b.v1)-2};sfx.click();sp('book','🔖 '+pickR(PHRASES_DAY),64,32,4)}
// a bookmark falling out of the pulled-out book, a surprise falling out of a stocking
function dxBookFX(t){const d=dxs(),bo=d.bookOut,u=bo?T-bo.t0:-1;
  if(u>=.3&&u<4.8){const v=Math.min(1,(u-.3)/.9),fl=yf(bo.fx+3)+1,x=lerp(bo.fx,bo.fx+3,v)+Math.sin(v*12)*1.5*(1-v),y=lerp(bo.fy,fl,v*v);S.globalAlpha=u>4.2?(4.8-u)/.6:1;
    if(v<1){R(x,y,2,5,'#f6f2ea');R(x,y,2,1,'#c62a3a')}else{R(x-3,y,5,2,'#f6f2ea');R(x-3,y,1,2,'#c62a3a')}S.globalAlpha=1}
  const so=d.sock,su=so?T-so.t0:-1;
  if(su>=.2&&su<3.4){const v=Math.min(1,(su-.2)/.6),fl=yf(so.x)+2,x=so.x,y=lerp(so.y,fl,v*v);S.globalAlpha=su>2.8?(3.4-su)/.6:1;R(x-2,y-2,5,3,so.it.c[0]);R(x,y-2,1,3,so.it.c[1]);R(x-3,y-1,1,1,so.it.c[0]);R(x+3,y-1,1,1,so.it.c[0]);S.globalAlpha=1}}
function flowClick(){if(ago('flow',2.8)>=0)return;dxs().flow={t0:T};sfx.chime()}

/* ---------- the rug: its edge folds back, team photos lie underneath (hover shows the name) ---------- */
function rugK(){const r=dxs().rug;if(!r)return 0;const u=cl((T-r.t0)/.6,0,1);return lerp(r.from,r.open?1:0,ez(u))}
const rugHit=(x,y)=>((x-196)/71)**2+((y-178)/16)**2<=1;
function rugClick(){const d=dxs(),open=!(d.rug&&d.rug.open);d.rug={t0:T,open,from:rugK()};dsnd.swoosh();if(open)sp('rug','Ого, фото команди! 📸',236,158,2)}
const PHOTOS=[[208,167,-.15,'Ashlyn'],[219,169,.12,'Teresa'],[230,167,-.1,'Ave'],[241,170,.15,'Lisa'],[212,180,.1,'Daimon'],[223,181,-.12,'gsd'],[234,180,.14,'cat'],[247,174,-.1,'pup']];
const PHOTON={Ashlyn:['Ешлін','Dog Expert'],Teresa:['Оля','Dog Expert'],Ave:['Ave','Dog Expert'],Lisa:['Ліза','Dog Expert'],Daimon:['Даймон','Dog Expert'],gsd:['Вівчарка Ешлін','найкраща пані'],cat:['Рудий кіт','мешканець підвіконня'],pup:['Песик Олі','чемпіон із бігу']};
function polaroid(x,y,tilt,who){const P=(px,py,c)=>R(x+px+Math.round((py-4)*tilt),y+py,1,1,c);
  S.globalAlpha=.3;for(let py=1;py<9;py++)P(7,py,'#000');S.globalAlpha=1;
  for(let py=0;py<8;py++)for(let px=0;px<7;px++)P(px,py,'#f6f2ea');
  const a=AGENTS.find(q=>q.name===who),bg=a?shade(HID.dog.col,.55):'#bfe0f2';for(let py=1;py<6;py++)for(let px=1;px<6;px++)P(px,py,bg);
  if(a){for(let px=1;px<6;px++)P(px,1,a.hat?HID.dog.col:a.hair);P(1,2,a.hair);P(5,2,a.style>=3?a.hair:a.skin);for(let px=2;px<5;px++){P(px,2,a.skin);P(px,3,a.skin);P(px,4,a.skin)}
    if(a.style>=3){P(1,3,a.hair);P(5,3,a.hair)}else{P(1,3,a.skin);P(5,3,a.skin)}P(2,3,'#2a1d14');P(4,3,'#2a1d14');P(3,4,a.m?'#9a5a50':'#d0606e');for(let px=1;px<6;px++)P(px,5,a.coat);if(a.bow)P(5,1,a.bow);return}
  const C=who==='gsd'?['#b9773d','#2a201c']:who==='cat'?['#e8893a','#c0601e']:['#d9a05b','#a8733a'];
  P(1,1,C[1]);P(5,1,C[1]);for(let py=2;py<6;py++)for(let px=1;px<6;px++)P(px,py,C[0]);if(who==='gsd')for(let px=2;px<5;px++)P(px,2,C[1]);P(2,3,'#1a1414');P(4,3,'#1a1414');P(3,4,who==='cat'?'#f2a0a8':'#111111');if(who==='cat')P(3,5,'#f7f2e8')}
function dxRug(t){const k=rugK(),xf=lerp(267,205,k),cx=196,cy=178,rx=70,ry=15;
  if(k>.01)for(const [x,y,tl,who] of PHOTOS)polaroid(x,y,tl,who);
  for(let r=-ry;r<=ry;r++){const w=Math.round(rx*Math.sqrt(1-(r/ry)**2)),xl=cx-w,xr=cx+w,col=Math.abs(r)%4===0?'#c97a8f':'#8a4f6e',y=cy+r;
    if(xr<=xf){R(xl,y,w*2,1,col);continue}
    const e=Math.max(xl,Math.round(xf));if(e>xl)R(xl,y,e-xl,1,col);
    if(xf>xl){const x0=Math.round(xf)-5;S.globalAlpha=.3;R(x0+6,y,2,1,'#000');S.globalAlpha=1;['#3a2030','#8a4f6e','#c97a8f','#e2d3b8','#c9b89a','#5a3048'].forEach((c,i)=>R(x0+i,y,1,1,c))}}
  if(hdOn()){for(let a=-.9;a<=.9;a+=.15){const c=Math.cos(a),sn=Math.sin(a),yy=178+15*sn,rx2=196+70*c;Rh(196-70*c-2,yy,2,.5,'#e9dcc3');if(rx2<=xf-5)Rh(rx2,yy,2,.5,'#e9dcc3')}
    for(let x=140;x<256;x+=10){if(x>xf-7)continue;Rh(x,177,.5,.5,'#f2b0c4');Rh(x-.5,177.5,1.5,.5,'#f2b0c4');Rh(x,178,.5,.5,'#f2b0c4')}}}
// name of the photo under the pointer (shown as a tooltip by interaction.js)
function roomHoverText(x,y){if(!ROOM||ROOM.h.id!=='dog'||rugK()<.9)return null;
  for(let i=PHOTOS.length-1;i>=0;i--){const [px,py,,who]=PHOTOS[i];if(inBox([px-1,py-1,px+8,py+9],x,y)){const n=PHOTON[who];return{key:'photo'+i,name:'📸 '+n[0],sub:n[1],x:px+3.5,y:py-1}}}return null}
const roomHoverValid=key=>!String(key).startsWith('photo')||(ROOM&&ROOM.h.id==='dog'&&rugK()>=.9);

/* ---------- the sofa: a click finds a lost thing under a cushion, a double click bounces the cushion (3rd time it falls and Olya's dog steals it) ---------- */
const SOFAIT=[{n:'📺 пульт',d:(x,y)=>{R(x-3,y-1,6,2,'#2a2a33');R(x-2,y-1,1,1,'#e8414f');R(x,y-1,1,1,'#7bdff2')}},{n:'🧦 шкарпетка',d:(x,y)=>{R(x-3,y-2,3,3,'#3a6fd0');R(x-1,y,4,1,'#3a6fd0');R(x-3,y-2,3,1,'#f5f3ef')}},
  {n:'🍪 печиво',d:(x,y)=>{disc(x,y-1,2,'#c9924e');R(x-1,y-2,1,1,'#5a3a22');R(x+1,y-1,1,1,'#5a3a22')}},{n:'🔑 ключі',d:(x,y)=>{R(x-3,y-2,2,2,'#e9c15c');R(x-1,y-1,4,1,'#e9c15c');R(x+2,y,1,1,'#e9c15c')}},
  {n:'🎧 навушники',d:(x,y)=>{R(x-3,y-1,1,2,'#26262e');R(x+2,y-1,1,2,'#26262e');R(x-2,y-2,4,1,'#26262e')}},{n:'🦴 кісточка',d:(x,y)=>{R(x-2,y-1,4,1,'#f2efe8');R(x-3,y-2,1,3,'#f2efe8');R(x+2,y-2,1,3,'#f2efe8')}}];
function sofaFound(){const d=dxs();if(ago('found',3.4)>=0)return;d.fk=((d.fk??-1)+1)%SOFAIT.length;d.found={t0:T,k:d.fk};sfx.pop();sp('sofa','Знайшлося! '+SOFAIT[d.fk].n,117,116,2.6)}
function dxSofaFound(t){const u=ago('found',3.4);if(u<0)return;const it=SOFAIT[dxs().found.k],y=lerp(133,138,Math.min(1,u/.4));S.globalAlpha=u>2.9?(3.4-u)/.5:1;it.d(117,Math.round(y));S.globalAlpha=1}
function sofaBounce(){const d=dxs();if(d.steal||ago('cb',.5)>=0)return;d.cb={t0:T};d.cbN=(d.cbN||0)+1;dsnd.slap(.35);
  if(d.cbN>=3){d.cbN=0;d.steal={t0:T+.45};sp('sofa','Плюх! Подушка впала 🛋️',117,108,1.8)}else sp('sofa','Плюх! 🛋️',117,108,1.2)}
// where the sofa's left back cushion is: null = not on the sofa, otherwise its bounce offset and opacity
function cushOff(i){if(i!==0)return{dy:0,a:1};const d=dxs(),b=ago('cb',.5);
  if(d.steal){const s=d.steal,u=T-s.t0;
    if(s.ol){// Olya went after it: the cushion is back only when she puts it there (safety net after 25 s)
      if(!s.back&&u>25)s.back=T;if(!s.back)return u>=0?null:{dy:0,a:1};const v=T-s.back;if(v<.35)return{dy:0,a:v/.35};if(!s.pup||s.pup.ph==='gone'||v>20)d.steal=null}
    else{if(u>=0&&u<6.4)return null;if(u>=6.4&&u<7)return{dy:0,a:(u-6.4)/.6};if(u>=7)d.steal=null}}
  return{dy:b>=0?-Math.round(Math.sin(b/.5*Math.PI)*5):0,a:1}}
function dxSofaBack(t){const x=98,y=148,c='#8a5a7a',cd='#6a3a5a',cl2='#a6789a';R(x,y-36,104,22,cd);
  for(let i=0;i<3;i++){const o=cushOff(i);if(!o)continue;S.globalAlpha=o.a;R(x+3+i*33,y-34+o.dy,32,18,c);R(x+3+i*33,y-34+o.dy,32,1,cl2);S.globalAlpha=1}
  R(x,y-16,104,8,c);R(x,y-16,104,1,cl2);R(x,y-8,104,8,cd);R(x+2,y,3,2,'#2a1d14');R(x+99,y,3,2,'#2a1d14')}
// the steal: 0–.45 s the cushion falls, lies, the little dog runs in (1.35–2.55), grabs it and dashes out of the door (2.85–3.95)
const THIEFP=[{x:RDOOR.x,y:RDOOR.y},{x:62,y:160},{x:140,y:157}];
function thiefState(){const s=dxs().steal;if(!s)return null;const u=T-s.t0;if(u<0||u>=4)return null;
  const path=v=>v<.4?{x:lerp(THIEFP[0].x,THIEFP[1].x,v/.4),y:lerp(THIEFP[0].y,THIEFP[1].y,v/.4)}:{x:lerp(THIEFP[1].x,THIEFP[2].x,(v-.4)/.6),y:lerp(THIEFP[1].y,THIEFP[2].y,(v-.4)/.6)};
  if(u>=1.25&&!s.d1){s.d1=1;ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+1.4)}
  if(u>=3.25&&!s.d2){s.d2=1;ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+1.2)}
  if(u>=2.55&&!s.said){s.said=1;const o=ent('Teresa');if(o){const [x,y]=boxTop(o);sp('olya','Ей, віддай подушку! 😅',x,y,2.4);if(typeof opStart==='function')opStart(s)}else sp('olya','Гав! 🐶',140,128,1.6)}
  if(u<.45){const v=u/.45;return{cush:{x:117,y:lerp(123,153,v*v),h:Math.round(lerp(18,7,v)),w:32}}}
  if(u<1.35)return{cush:{x:117,y:153,h:7,w:30}};
  if(u<2.55){const p=path((u-1.35)/1.2);return{cush:{x:117,y:153,h:7,w:30},dog:{x:p.x,y:p.y,dir:1,run:1}}}
  if(u<2.85)return{cush:{x:117,y:153,h:7,w:30},dog:{x:140,y:157,dir:-1,run:0}};
  const p=path(1-(u-2.85)/1.1),a=cl((Math.hypot(p.x-RDOOR.x,p.y-RDOOR.y))/12,0,1);return{dog:{x:p.x,y:p.y,dir:-1,run:1,a},cush:{x:p.x+17,y:p.y-3,h:6,w:22,a}}}
function dxThiefKey(){const s=thiefState();if(s)return s.dog?s.dog.y:157;const st=dxs().steal;return st&&st.pup?st.pup.y:-5}
// the guilty pup (olya-pillow.js) moves on its own here, even after Olya has gone back to the party
function dxThief(t){const st=dxs().steal;if(st&&st.pup&&typeof opPupDraw==='function'){const dtp=Math.min(.05,Math.max(0,T-(st.pupT||T)));st.pupT=T;opPup(st.pup,dtp);opPupDraw(st,t)}const s=thiefState();if(!s)return;const c=s.cush;
  if(c){S.globalAlpha=c.a??1;R(c.x-c.w/2,c.y-c.h/2,c.w,c.h,'#8a5a7a');R(c.x-c.w/2,c.y-c.h/2,c.w,1,'#a6789a');R(c.x-c.w/2,c.y+c.h/2-1,c.w,1,'#6a3a5a');S.globalAlpha=1}
  if(s.dog){const g=s.dog;S.globalAlpha=g.a??1;spr(DOGF[g.run?Math.floor(t*12)%2:0],DOGPAL[0],Math.round(g.x)-11,Math.round(g.y)-14,2,g.dir<0);S.globalAlpha=1}}

/* ---------- Lisa's suitcase: the lid pops, a sweater flies out; Lisa throws it back and sits on the suitcase until it shuts ---------- */
function suitcaseHit(x,y){return atHome('Lisa')?inBox([156,186,186,208],x,y):inBox([158,180,180,208],x,y)}
function suitcaseClick(){if(ago('case',5.2)>=0||ago('case2',1.6)>=0)return;sfx.pop();
  if(atHome('Lisa')){dxs().case={t0:T};sp('lisa','Ой! Вона знову відкрилась 😱',146,156,2)}
  else{dxs().case2={t0:T};sp('case','Валіза Лізи знову не закривається 🧳',169,174,2.4)}}
function caseOpen(x,y,t,lid){suitcaseOpen(x,y,t);if(!lid)return;const n=Math.min(7,Math.floor(((t-(ROOM.lisaT||t))/1.4)));
  R(x-12,y-20,26,14,'#8a4420');R(x-12,y-20-lid,26,13,'#c86b3a');R(x-11,y-19-lid,24,11,'#a85a2a');R(x-12,y-20-lid,26,1,'#e08a52');R(x-2,y-14-lid,4,2,'#2a1d14');
  for(let i=0;i<Math.max(n,3);i++){const c=CLOTHES[i%7];R(x-10+(i*7)%20,y-7-Math.floor(i/3),c[1]+2,1,c[0])}}
function caseFlat(t,u){const x=157,y=194;R(x+1,y+12,25,1,'rgba(0,0,0,.3)');R(x,y,27,12,'#c86b3a');R(x,y,27,1,'#e08a52');R(x,y+5,27,1,'#8a4420');R(x,y+11,27,1,'#8a4420');R(x+10,y-2,7,2,'#2a1d14');
  if(u<4.2)for(let i=0;i<5;i++){const c=CLOTHES[(i*3)%7],j=Math.floor(t*8+i)%2;R(x+2+i*5,y+4+j,2,1,c[0])}
  R(x+12,y+4,3,2,u>=4.2?'#e9c15c':'#b8862a')}
function dxSuitcase(t){const L=ROOM&&ROOM.seated&&ROOM.seated.has('Lisa'),c=ago('case',5.2),c2=ago('case2',1.6);
  if(c>=0){if(c<1.9)caseOpen(170,206,t,c<.5?Math.round(Math.abs(Math.sin(c/.5*Math.PI*2))*5):Math.floor(t*10)%2?2:1);else if(c<4.9)caseFlat(t,c);else suitcaseOpen(170,206,t);return}
  if(L){suitcaseOpen(170,206,t);if(c2>=0){const j=Math.round(Math.sin(c2*20)*(1-c2/1.6)*2);R(181,196+j,4,3,'#3a6fd0');R(181,196+j,4,1,'#f5f3ef')}return}
  const j=c2>=0?Math.round(Math.sin(c2*24)*(1-c2/1.6)*1.5):0;
  R(160+j,186,18,20,'#c86b3a');R(160+j,186,18,2,'#e08a52');R(160+j,204,18,2,'#8a4420');R(166+j,182,6,4,'#2a1d14');R(167+j,183,4,2,'#c86b3a');R(162+j,192,14,1,'#8a4420');R(161,206,3,2,'#111');R(174,206,3,2,'#111');
  if(c2>=0&&c2<1.2){R(177+j,190,3,1,'#c86b3a');R(178+j,190,3,4,'#ff8fd1')}}
function sweater(x,y){R(x-2,y-1,5,3,'#ff8fd1');R(x-3,y-1,1,2,'#ff8fd1');R(x+3,y-1,1,2,'#ff8fd1');R(x-2,y-1,5,1,'#ffc0e6')}
function lisaCase(e,t,u){const a=e.a,x0=146,y0=205;
  if(u<.55){person(a,x0,y0,0,false,2,'idle',t);const v=u/.55;sweater(lerp(170,134,v),lerp(194,204,v)-Math.sin(v*Math.PI)*16)}
  else if(u<1){person(a,x0,y0,0,false,2,'idle',t);bubble(x0-3,y0-44,'ex');sweater(134,204)}
  else if(u<1.4){person(a,x0,y0,0,true,2,'pet',t);sweater(136,202)}
  else if(u<1.9){person(a,x0,y0,0,false,2,'give',t);const v=(u-1.4)/.5;sweater(lerp(140,170,v),lerp(196,198,v)-Math.sin(v*Math.PI)*14)}
  else if(u<2.4){const v=(u-1.9)/.5;person(a,Math.round(lerp(x0,170,v)),Math.round(lerp(y0,199,v)-Math.sin(v*Math.PI)*8),Math.floor(t*10)%2,false,2,'walk',t)}
  else if(u<4.4){const yb=199+(Math.floor(t*4)%2);person(a,170,yb,0,false,2,'sit',t);R(174,yb,2,6,PANTS2(a));R(174,yb+6,4,2,SHOE(a));
    if(u>=4.2&&!dxs().case.said){dxs().case.said=1;sfx.click();sp('lisa','Закрилась! 💪',170,160,2)}}
  else if(u<4.9){const v=(u-4.4)/.5;person(a,Math.round(lerp(170,x0,v)),Math.round(lerp(199,y0,v)-Math.sin(v*Math.PI)*8),Math.floor(t*10)%2,true,2,'walk',t)}
  else person(a,x0,y0,0,false,2,'idle',t)}

/* ---------- pouf: jumps and puffs out air ---------- */
const poufJump=()=>{const u=ago('pouf',1.1);return u>=0&&u<.45?Math.round(Math.sin(u/.45*Math.PI)*6):0};
function poufClick(){if(ago('pouf',1.1)>=0)return;dxs().pouf={t0:T};dsnd.psh(.42);sp('pouf','Пшшш! 💨',208,184,1.4)}
function dxPouf(t){const j=poufJump(),u=ago('pouf',1.1);if(j){S.globalAlpha=.25;R(200,207,16,1,'#000');S.globalAlpha=1}
  pouf(208,208-j,'#c97a8f','#8a4f6e');
  if(u>=.45){const v=(u-.45)/.65;S.globalAlpha=.7*(1-v);for(const s of [-1,1])for(let k=0;k<3;k++)disc(Math.round(208+s*(11+v*10+k*3)),Math.round(203-k*2-v*3),1+Math.round(v),'#f2eef8');S.globalAlpha=1}}

/* ---------- hookah floor cushions: flip over to a Christmas pattern and back ---------- */
// a free cushion under the pointer (one with a smoker on it belongs to that person's click)
const cushAt=(x,y)=>HKCUSH.findIndex(c=>inBox([c.x-10,c.y-12,c.x+10,c.y],x,y)&&!(ROOM&&ROOM.list.some(e=>!e.out&&e.hph==='smoke'&&HK[e.a.name]&&HK[e.a.name].seat===c)));
function cushClick(x,y){const i=cushAt(x,y);if(i<0||ago('flip',.4)>=0)return;const f=dfx();f.cush[i]=1-f.cush[i];dxs().flip={i,t0:T};dsnd.swoosh();if(f.cush[i])sp('cush','Новорічний бік ✨',HKCUSH[i].x,HKCUSH[i].y-16,1.4)}
function poufX(x,y,c,cd,sy,pat){const top=y-12*sy;for(let r=0;r<12;r++){const w=Math.round(10*Math.sqrt(1-((r-6)/7)**2));R(x-w,Math.floor(top+r*sy),w*2,Math.max(1,Math.ceil(sy)),r<3?c:r>9?cd:c)}
  if(sy<.7)return;R(x-9,Math.round(top+sy),18,1,'rgba(255,255,255,.25)');
  if(!pat){for(let i=-6;i<=6;i+=4)R(x+i,Math.round(top+5*sy),1,1,cd);return}
  for(const [dx,dr] of [[-5,4],[1,6],[6,4],[-2,8]]){const yy=Math.round(top+dr*sy);R(x+dx,yy,1,1,'#ffffff');Rh(x+dx-.5,yy+.25,2,.5,'#ffffff');Rh(x+dx+.25,yy-.5,.5,2,'#ffffff')}
  R(x-7,Math.round(top+10*sy),14,1,'#f0c64a')}
function dxCushion(c,i,t){const fl=dxs().flip,u=fl&&fl.i===i?T-fl.t0:-1;let side=dfx().cush[i],sy=1;
  if(u>=0&&u<.4){sy=Math.max(.15,Math.abs(Math.cos(u/.4*Math.PI)));if(u<.2)side=1-side}
  if(!side&&sy===1){pouf(c.x,c.y,c.c,c.cd);return}
  poufX(c.x,c.y,side?(i%2?'#2e7a4e':'#c62a3a'):c.c,side?(i%2?'#1f5a3a':'#8a1a24'):c.cd,sy,side)}

/* ---------- dog bed: the bone flies, Ashlyn's shepherd runs after it and brings it back ---------- */
const FBED={x:276,y:207},FLAND={x:205,y:183},FRUN={x:219,y:183},FBACK={x:290,y:206};
const boneHome=()=>!dxs().fetch;
const boneAt=(x,y)=>{x=Math.round(x);y=Math.round(y);R(x-4,y-1,8,2,'#f2efe8');R(x-6,y-2,3,4,'#f2efe8');R(x+3,y-2,3,4,'#f2efe8')};
function boneClick(){const d=dxs();if(d.fetch)return;const e=atHome('Ashlyn'),p=e&&e.pet&&!e.pet.moving?e.pet:null;
  d.fetch={t0:T,ph:'fly',dog:!!p};dsnd.swoosh();sp('bone',p?'Апорт! 🦴':'Кісточка полетіла… 🦴',276,186,1.6)}
// where the shepherd should be during the fetch (read by Ashlyn's pet in stations.js), or null
function gsdFetch(){const f=dxs().fetch;if(!f||!f.dog)return null;if(f.ph==='run'||f.ph==='grab')return FRUN;if(f.ph==='back'||f.ph==='drop')return FBACK;return null}
function fetchTick(){const d=dxs(),f=d.fetch;if(!f)return;const u=T-f.t0,e=ent('Ashlyn'),p=e&&e.pet;
  if(f.ph==='fly'&&u>=.7){f.ph=f.dog&&p?'run':'lie';f.t1=T}
  if((f.ph==='run'||f.ph==='back')&&!p){f.ph='lie';f.t1=T}
  if(f.ph==='run'&&p&&!p.moving&&Math.hypot(p.x-FRUN.x,p.y-FRUN.y)<1.5){f.ph='grab';f.t1=T;sfx.bark()}
  if(f.ph==='grab'&&T-f.t1>.35){f.ph='back';f.t1=T}
  if(f.ph==='back'&&p&&!p.moving&&Math.hypot(p.x-FBACK.x,p.y-FBACK.y)<1.5){f.ph='drop';f.t1=T;f.from={x:p.x+16,y:p.y-13};sp('gsd','Ось! Гав! 🦴',FBACK.x,FBACK.y-36,1.8);p.jumpT=T}
  if(f.ph==='drop'&&T-f.t1>.5)d.fetch=null;
  if(f.ph==='lie'&&T-f.t1>1.4){f.ph='roll';f.t1=T;sp('bone','Нікому принести… 🦴',FLAND.x,FLAND.y-14,1.8)}
  if(f.ph==='roll'&&T-f.t1>.8)d.fetch=null}
function bonePos(){const f=dxs().fetch;if(!f)return null;const u=T-f.t0,e=ent('Ashlyn'),p=e&&e.pet;
  if(f.ph==='fly'){const v=Math.min(1,u/.7);return{x:lerp(FBED.x,FLAND.x,v),y:lerp(FBED.y,FLAND.y,v)-Math.sin(v*Math.PI)*26,k:230}}
  if(f.ph==='run'||f.ph==='grab'||f.ph==='lie')return{x:FLAND.x,y:FLAND.y,k:FLAND.y};
  if(f.ph==='back'&&p)return{x:p.x+(p.dir<0?-16:16),y:p.y-13,k:p.y+.1};
  if(f.ph==='drop'){const v=Math.min(1,(T-f.t1)/.45);return{x:lerp(f.from.x,FBED.x,v),y:lerp(f.from.y,FBED.y,v)-Math.sin(v*Math.PI)*6,k:208}}
  if(f.ph==='roll'){const v=Math.min(1,(T-f.t1)/.8);return{x:lerp(FLAND.x,FBED.x,v),y:lerp(FLAND.y,FBED.y,v),k:208}}
  return null}
function dxBoneKey(){const b=bonePos();return b?b.k:-5}
function dxBone(t){const b=bonePos();if(b)boneAt(b.x,b.y)}
function dxDogBed(t){fetchTick();const bx=276;for(let r=0;r<6;r++){const w=Math.round(14*Math.sqrt(1-(r/6)**2));R(bx-w,212-r,w*2,1,r>3?'#8a4f6e':'#b45c7a')}R(bx-8,208,16,3,'#6a3a55');
  if(boneHome())boneAt(bx,207)}

/* ---------- Ashlyn's shepherd: a click = gives a paw, a double click = rolls over for a belly rub ---------- */
const GSD_BELLY=[
 "...W..W....W..W.",
 "...T..T....T..T.",
 "...TT.TT...TT.TT",
 "D.BBWWWWWWWWBBTB",
 "DDBBBWWWWWWBBTTk",
 ".DBBBBBBBBBBBTTT",
 "......BBBB...TPK"];
function dogPetClick(e){if(e.a.name!=='Ashlyn'||!e.pet||e.pet.moving||dxs().fetch)return false;
  tap2('gsd',()=>{dxs().gpaw={t0:T};sfx.bark();sp('gsd','Лапу! 🐾',e.pet.x,e.pet.y-36,1.6)},
    ()=>{dxs().belly={t0:T};sfx.bark();const a=atHome('Ashlyn');if(a){const [x,y]=boxTop(a);sp('ash','Хто тут хороший пес? Чух-чух 🐕',x,y,2.6)}else sp('gsd','Чухайте пузико! 🐕',e.pet.x,e.pet.y-36,2)});return true}
function gsdSit(x,y,flip,bob){spr(GSD_SIT,GSD,x-16,y-28+bob,2,flip);const hx=x-16,hy=y-28+bob,M=(lx,ly,w,h,c)=>R(flip?hx+32-lx-w:hx+lx,hy+ly,w,h,c);
  M(25,-3,6,3,'#c62a3a');M(29,-5,4,3,'#c62a3a');M(33,-6,3,3,'#f5f3ef');M(23,0,10,2,'#f5f3ef');return{hx,hy,M}}
// called by shepherd() in props.js while the dog sits; true = this function drew it
function gsdDraw(p,e,t){if(!ROOM||ROOM.h.id!=='dog'||e.a.name!=='Ashlyn')return false;const x=Math.round(p.x),y=Math.round(p.y),pet=e.seated,bob=pet?Math.round((Math.sin(t*5)+1)*.5):0;
  const be=ago('belly',3.6),pw=ago('gpaw',1.8),ms=ago('mouse',2.6);
  if(be>=0){spr(GSD_BELLY,GSD,x-16,y-14,2,false);const w=Math.floor(t*10)%2;R(x-16,y-8+w*2,2,2,GSD.D);if((t%1)<.6)sprite(ICO.heart,{'#':'#e8414f'},x-2,y-26);return true}
  if(ms>=0){gsdSit(x,y,Math.cos(ms*4)<0,bob);return true}
  if(pw>=0){const {M}=gsdSit(x,y,false,bob);M(27,13,4,7,'#b9773d');M(27,13,4,2,'#d9a86c');if(hdOn())hdShepherd(p,true);sprite(ICO.heart,{'#':'#e8414f'},x+4,y-40);return true}
  return false}

/* ---------- Ashlyn's desk: monitor (meme of the day), keyboard, mouse, mug, candy cane, PC tower; her chair spins ---------- */
const MEMES=[{cap:'Коли закрила 100 тікетів за день 😎',d:'glasses'},{cap:'«Перерва 5 хвилин»… дві години тому 😴',d:'sleep'},{cap:'Я на зв\'язку 24/7 🎧',d:'headset'},{cap:'Коли клієнт пише «дякую» 🥹',d:'hat'}];
function memeClick(){if(ago('meme',3.4)>=0)return;const d=dxs();d.mk=((d.mk??-1)+1)%MEMES.length;d.meme={t0:T,k:d.mk};sfx.pop();sp('meme','Мем дня: '+MEMES[d.mk].cap,324,96,3.4)}
function mouseClick(){if(ago('mouse',2.6)>=0)return;dxs().mouse={t0:T};sfx.click()}
function kbdClick(){if(ago('kbd',2)>=0)return;dxs().kbd={t0:T};dsnd.type();const e=atHome('Ashlyn');if(e){const [x,y]=boxTop(e);sp('ash','Пишу відповідь клієнту… ⌨️',x,y,2.2)}else sp('ash','Клавіатура сама не пише 😅',336,156,2)}
function mugSteam(){if(ago('steam',2.6)>=0)return;const d=dxs();d.sk=((d.sk||0)+1)%2;d.steam={t0:T,k:d.sk}}
function mugDrink(){if(ago('drink',2.4)>=0)return;const e=atHome('Ashlyn');if(!e){sp('mug','Какао чекає на Ешлін ☕',356,164,2);return}dxs().drink={t0:T}}
function caneClick(){const f=dfx();if(f.cane>=4){f.cane=0;sfx.chime();sp('cane','Новий льодяник! 🍭',334,134,1.8);return}
  f.cane++;dsnd.crunch();dxs().crumb={t0:T};sp('cane',f.cane>=4?'Лишилась тільки паличка 🥲':'Хрум! 🍬',334,134,1.6)}
function pcClick(){const f=dfx();if(ago('hum',1.9)>=0)return;if(f.rgb<2){f.rgb++;sfx.click();return}
  f.rgb=0;dxs().hum={t0:T};dsnd.hum();
  setTimeout(()=>{if(!ROOM||ROOM.h.id!=='dog')return;sfx.bark();const g=ent('Ashlyn');if(g&&g.pet){g.pet.jumpT=T;sp('gsd','Гав! Що це гуде?! 🐕',g.pet.x,g.pet.y-36,2)}},500)}
function chairClick(){if(ago('spin',1.3)>=0)return;dxs().spin={t0:T};dsnd.swoosh();sp('chair',atHome('Ashlyn')?'Віііі! 🌀':'Вжух! 🌀',318,146,1.4)}
const spinPh=()=>{const s=ago('spin',1.3);return s>=0?Math.floor(s/.11)%4:-1};
function dxChair(t){const x=318,ph=spinPh(),who=atHome('Ashlyn');R(x-8,174,16,3,'#3a3050');R(x-8,174,16,1,'#5a4b75');
  if(ph<=0){R(x-10,156,4,20,'#3a3050');R(x-10,156,4,1,'#5a4b75')}else if(ph===2){R(x+6,156,4,20,'#3a3050');R(x+6,156,4,1,'#5a4b75')}else if(!who||ph===1)R(x-2,157,4,18,ph===1?'#2e2640':'#4a3d66');
  R(x-1,177,2,5,'#2a2338');R(x-7,182,14,1,'#2a2338');R(x-8,183,2,1,'#111');R(x+6,183,2,1,'#111');
  if(ph>=0){S.globalAlpha=.5;for(let k=0;k<3;k++)Rh(x-12+k*12+Math.sin(T*20+k)*2,164+k*4,4,.5,'#ffffff');S.globalAlpha=1}}
function dxDesk(t){const on=ROOM&&ROOM.seated&&ROOM.seated.has('Ashlyn'),f=dfx(),kb=ago('kbd',2);
  layer('desk',deskArt);sideMonitor(on,t);
  // keyboard near the front edge (keys flash while somebody types)
  for(let k=0;k<9;k++){const p=onTop(.56+k*.02,.18),lit=kb>=0?Math.floor(t*22+k*3)%3===0:(k%3===0&&on&&Math.floor(t*9+k)%2);R(p.x,p.y-1,3,1,lit?'#9aa8ff':'#2b2d31')}
  {const p=onTop(.86,.2),m=ago('mouse',2.6),dx=m>=0?Math.round(Math.sin(m*6)*1.5):0;R(p.x+dx,p.y-1,2,1,'#2b2d31');if(m>=0)Rh(p.x+dx+.5,p.y-1.5,1,.5,'#6fdc8c')}
  // mug (off the desk while Ashlyn drinks), steam; a click shapes the steam into a heart or a paw
  {const p=onTop(.95,.55),dr=ago('drink',2.4);if(!(dr>=0&&dr<2.1&&atHome('Ashlyn'))){R(p.x,p.y-4,4,4,'#e9dcc3');R(p.x+4,p.y-3,1,2,'#e9dcc3');
    if(on)for(let k=0;k<3;k++){const ph=(t*.6+k/3)%1;S.globalAlpha=.6*(1-ph);R(p.x+1+Math.sin(ph*6+k),p.y-5-ph*8,1,1,'#ffffff')}S.globalAlpha=1}
    const st=ago('steam',2.6);if(st>=0){const SH=dxs().steam.k?[".#.#.","#...#","..#..",".###.",".###."]:[".#.#.","#####","#####",".###.","..#.."],a=st<.5?st/.5:st>2?(2.6-st)/.6:1;
      S.globalAlpha=.85*a;for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(SH[r][c]==='#')Rh(p.x-.5+c,p.y-13-st*1.5+r,1,1,'#ffffff');S.globalAlpha=1}}
  // candy cane: shorter after every bite
  {const p=onTop(.08,.6),n=f.cane,h=[8,8,7,4,2][n],x=p.x,y=p.y;R(x,y-h,1,h,n>=4?'#e9dcc3':'#f5f3ef');if(n<4){if(h>=6)R(x,y-6,1,1,'#e8414f');if(h>=3)R(x,y-3,1,1,'#e8414f')}
    if(n===0){R(x+1,y-9,2,1,'#e8414f');R(x+3,y-8,1,2,'#f5f3ef')}else if(n===1)R(x+1,y-9,1,1,'#e8414f');
    const cr=ago('crumb',.8);if(cr>=0)for(let k=0;k<4;k++)R(x-2+k*2,y-h+cr*10+(k%2)*2,1,1,k%2?'#e8414f':'#f5f3ef')}
  // PC tower on the floor under the near end: RGB modes; after the last one the cooler hums and the tower shakes
  {const x=338,b=200,m=ago('hum',1.9),X=x+(m>=0?Math.round(Math.sin(m*60)):0);R(X,b-15,8,15,'#1d1d24');R(X,b-15,8,1,'#3a3a46');R(X+1,b-13,6,1,'#2a2a33');
    for(let r=0;r<10;r++){let c;if(m>=0)c=Math.floor(t*20)%2?'#ffffff':'#9ab4ff';else if(f.rgb===1)c=(r+Math.floor(t*6))%4<2?'#e8414f':'#2fa85a';else if(f.rgb===2)c=mixHex('#1d2a3a','#7bdff2',.5+.5*Math.sin(t*3));else c=`hsl(${(t*60)%360},90%,60%)`;R(X+6,b-12+r,1,1,c)}
    R(X+2,b-4,2,1,on?'#6fdc8c':'#2a4a3a');if(m>=0){S.globalAlpha=.6;for(let k=0;k<3;k++)Rh(X-3-k*1.5,b-12+k*4+Math.sin(T*30+k),1,.5,'#cfd8f2');S.globalAlpha=1}}}
// the "screen" popup above the monitor: the meme of the day, or the cursor running around while somebody moves the mouse
function memeDog(kind,cx,cy,t){disc(cx-5,cy-5,3,'#7a4a22');disc(cx+5,cy-5,3,'#7a4a22');disc(cx,cy,7,'#c9924e');disc(cx,cy+3,4,'#e9c08a');R(cx-1,cy+1,3,2,'#1a1414');
  if(kind==='glasses'){R(cx-6,cy-3,13,3,'#111111');R(cx-5,cy-3,2,1,'#5a6a8a');R(cx+2,cy-3,2,1,'#5a6a8a');R(cx-1,cy+5,3,1,'#7a2a2a')}
  else if(kind==='sleep'){R(cx-4,cy-2,3,1,'#1a1414');R(cx+2,cy-2,3,1,'#1a1414');const k=Math.floor(t*2)%3;for(let i=0;i<=k;i++){const zx=cx+9+i*5,zy=cy-8-i*5;R(zx,zy,3,1,'#3a3a5a');R(zx+1,zy+1,1,1,'#3a3a5a');R(zx,zy+2,3,1,'#3a3a5a')}}
  else if(kind==='headset'){R(cx-3,cy-2,2,2,'#1a1414');R(cx+2,cy-2,2,2,'#1a1414');for(let a=0;a<=10;a++){const g=Math.PI*(1+a/10);R(Math.round(cx+Math.cos(g)*8),Math.round(cy-1+Math.sin(g)*8),1,1,'#26262e')}R(cx-9,cy-2,2,4,'#26262e');R(cx+8,cy-2,2,4,'#26262e');R(cx-8,cy+2,1,4,'#26262e');R(cx-7,cy+6,3,1,'#26262e')}
  else{R(cx-3,cy-2,2,2,'#1a1414');R(cx+2,cy-2,2,2,'#1a1414');R(cx-3,cy,1,2,'#7bdff2');R(cx+4,cy,1,2,'#7bdff2');R(cx-5,cy-9,11,2,'#f5f3ef');R(cx-4,cy-13,8,4,'#c62a3a');R(cx+3,cy-15,3,3,'#c62a3a');R(cx+5,cy-16,2,2,'#f5f3ef')}}
function deskPanel(t){const me=ago('meme',3.4),ms=ago('mouse',2.6);if(me<0&&ms<0)return;const u=me>=0?me:ms,len=me>=0?3.4:2.6,a=Math.min(1,u/.15,(len-u)/.25);
  const x=298,y=100,w=52,h=32;S.globalAlpha=a;R(x-1,y-1,w+2,h+2,'#1b1424');R(x,y,w,h,'#2e2e38');R(x+2,y+2,w-4,h-4,me>=0?'#dff0ff':'#3a6fd0');
  for(let i=0;i<4;i++)R(Math.round(lerp(x+w-12,344,i/4)),Math.round(lerp(y+h,140,i/4)),3,2,'#1b1424');
  if(me>=0)memeDog(MEMES[dxs().meme.k].d,x+w/2,y+h/2+1,t);
  else{R(x+6,y+6,18,10,'#f6f2ea');R(x+6,y+6,18,2,'#9aa8ff');R(x+27,y+12,18,12,'#f6f2ea');R(x+27,y+12,18,2,'#e8a92a');
    const cx=Math.round(x+w/2+Math.sin(ms*4)*18),cy=Math.round(y+h/2+Math.sin(ms*7)*9),A=["#....","##...","###..","####.","##...","..#.."];sprite(A,{'#':'#111111'},cx,cy)}
  S.globalAlpha=1}

/* ---------- Ave's armchair & plaid ---------- */
const BOOKT=['«Пес, який знав забагато»','«Гордість і пудель»','«Сто років собачої самотності»','«Майстер і Мопсарита»','«Лабрадор у житі»','«Старий і хаскі»'];
function armchairClick(){const e=atHome('Ave');if(!e){sp('chair2','Крісло Ave — тут читають 📚',100,152,2);return}if(ago('mark',3.6)>=0)return;
  dxs().mark={t0:T};sfx.click();sp('ave','📖 '+pickR(BOOKT),100,150,3.4)}
const plaidOff=()=>ago('wrap',6.5)>=0&&!!atHome('Ave');
function plaidClick(){const e=atHome('Ave');if(!e){sp('plaid','Плед чекає на Ave 🧣',88,154,2);return}if(ago('wrap',6.5)>=0)return;dxs().wrap={t0:T};dsnd.swoosh();sp('ave','Ще 5 хвилин… ☕',100,150,3)}
function dxArmchair(t){const x=100,w=plaidOff();R(x-16,166,32,24,'#7a3b4a');R(x-14,164,28,2,'#7a3b4a');R(x-16,166,32,1,'#8e4a5a');for(let i=0;i<3;i++)if(!(w&&i===0))R(x-16+i*12,168,2,20,'#e9dcc3');R(x-6,166,4,24,'#c86b8a');
  R(x-14,188,28,8,'#8e4a5a');R(x-14,188,28,1,'#a65e70');R(x-14,196,28,6,'#6a3240');R(x-13,202,3,3,'#4e2f19');R(x+10,202,3,3,'#4e2f19')}
function aveWrap(e,t,w){const x=100,sy=188;personFront(e.a,x,sy,t,'cup');
  R(x-9,sy-13,18,24,'#1b1424');R(x-8,sy-12,16,22,'#c86b8a');for(let yy=sy-12;yy<sy+10;yy+=4)R(x-8,yy,16,1,'#e9dcc3');for(let xx=x-8;xx<x+8;xx+=4)R(xx,sy-12,1,22,'#a8506e');
  R(x-3,sy-13,2,2,e.a.skin);R(x+3,sy-13,2,2,e.a.skin);R(x-1,sy-15,5,4,'#f2efe8');R(x+4,sy-14,1,2,'#f2efe8');R(x-1,sy-15,5,1,'#7a4a2a');
  for(let k=0;k<3;k++){const ph=(t*.7+k/3)%1;S.globalAlpha=.6*(1-ph);R(x+Math.round(Math.sin(ph*6+k)),sy-17-ph*8,1,1,'#ffffff')}S.globalAlpha=1}

/* ---------- floor plant: watering makes it grow; after 5 waterings it blooms ---------- */
const plantTop=()=>122-Math.min(5,dfx().plant)*3-(dfx().plant>=5?6:0);
function plantClick(){if(ago('water',1.4)>=0)return;const f=dfx(),d=dxs();d.water={t0:T,grew:f.plant<5};dsnd.drip();
  if(f.plant<5){f.plant++;sp('plant',f.plant>=5?'Розквітла! 🌸':'Поливаємо… 🌱 '+f.plant+'/5',76,plantTop()-4,1.8)}else sp('plant','Вже квітне 🌸',76,plantTop()-4,1.6)}
function dxPlant(t){const f=dfx(),w=ago('water',1.4),g=Math.min(5,f.plant)-(w>=0&&w<.9&&dxs().water.grew?1:0);
  for(let j=0;j<g;j++){const yy=120-j*3;R(76,yy-2,1,6,'#3c6e48');R(76+(j%2?-4:2),yy-1,3,4,'#6fb87a')}
  plant(76,146,true);
  if(g>=5){const fy=104;R(76,fy+2,1,14,'#3c6e48');for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2]])disc(76+dx,fy+dy,1,'#ff8cc4');R(76,fy,1,1,'#ffd166')}
  if(w>=0){const cx=90,cy=112;R(cx,cy,7,5,'#4f9ad8');R(cx,cy,7,1,'#7bbcf0');R(cx-4,cy+1,4,1,'#4f9ad8');R(cx-5,cy+2,1,1,'#4f9ad8');R(cx+7,cy+1,1,3,'#3a6fd0');
    if(w<1.1)for(let k=0;k<4;k++){const ph=((w*2.4+k/4)%1);R(Math.round(lerp(85,78,ph)),Math.round(lerp(cy+3,138,ph)),1,2,'#9fd4ff')}}}

/* ---------- record player: a click = the house's Christmas music (features/house-music.js), a double click = the needle scratches and everyone freezes ---------- */
function scratchClick(){dxs().scratch={t0:T};ROOM.fz={at:T,until:T+1.3};dsnd.scratch();sp('rec','Вжик! 💿',216,104,1.6)}
function dxRecord(t){const sc=ago('scratch',1.3)>=0;
  R(208,124,20,3,'#7a5238');R(208,124,20,1,'#9a6a46');R(210,127,2,13,'#4e2f19');R(224,127,2,13,'#4e2f19');R(210,117,16,7,'#2a2230');disc(216,120,2,'#111');
  if(sc){R(219,117,1,4,'#c9c1b0');R(220,116,1,1,'#c9c1b0');for(let k=0;k<5;k++)R(212+k*2,118+(k%2)*2,1,1,'#ffffff');return}
  R(222,118,1,4,'#c9c1b0');const mus=fxOf('dog').music||(typeof hmOn==='function'&&hmOn('dog'));if(mus)R(216+Math.round(Math.cos(t*8)),120+Math.round(Math.sin(t*8)),1,1,'#c86b8a');
  for(let k=0;k<(mus?9:4);k++){const ph=(t*(mus?.6:.35)+k/(mus?9:4))%1;S.globalAlpha=1-ph;const nx=220+Math.sin(ph*6+k)*5+ph*8,ny=112-ph*36;R(nx,ny,2,2,'#ffd1e6');R(nx+2,ny-5,1,6,'#ffd1e6');R(nx+2,ny-5,3,1,'#ffd1e6')}S.globalAlpha=1}

/* ---------- the door: bells on the wreath, a knock brings a visitor (a snowman or a pizza courier) ---------- */
const WREATH={x:Math.round(lerp(DX1,DX0,.5)),y:Math.round(lerp(lerp(wy(DX1,DV),wy(DX0,DV),.5),lerp(yf(DX1),yf(DX0),.5),.3))};
const doorShut=()=>!ROOM||(ROOM.door||0)<.05;
const wreathHit=(x,y)=>doorShut()&&inBox([WREATH.x-7,WREATH.y-7,WREATH.x+7,WREATH.y+10],x,y);
const doorHit=(x,y)=>x>=DX0&&x<=DX1&&y>=wy(x,DV)&&y<=yf(x);
function wreathClick(){if(ago('wreath',1.8)>=0)return;dxs().wreath={t0:T};dsnd.bells()}
function doorClick(){const d=dxs();if(d.visit||!doorShut()){sp('door','Двері вже відчинені 🙂',WREATH.x,WREATH.y-12,1.4);return}
  d.vk=((d.vk??1)+1)%2;d.visit={t0:T,kind:d.vk};dsnd.knock();sp('door','Тук-тук! 🚪',WREATH.x,WREATH.y-12,1.2)}
const COURIER={name:'Courier',team:'dog',m:true,skin:'#e8b08a',hair:'#2a1d14',coat:'#d0301f',style:0,hat:true,hatOff:0,ph:0,pat:0,glasses:false,beard:false,freck:false,ear:false};
function snowman(t){const x=30,b=176,wv=Math.round(Math.sin(t*9)*3);
  for(const [r,yy] of [[7,b-7],[5,b-18],[4,b-26]])disc(x,yy,r+1,'#1b1424');for(const [r,yy] of [[7,b-7],[5,b-18],[4,b-26]]){disc(x,yy,r,'#f2f6ff');R(x-r+1,yy,1,2,'#c9d4ea')}
  R(x-2,b-27,1,1,'#1a1414');R(x+1,b-27,1,1,'#1a1414');R(x+1,b-25,3,1,'#f08a24');R(x-4,b-22,9,2,'#c62a3a');R(x+2,b-20,2,4,'#c62a3a');R(x,b-17,1,1,'#1a1414');R(x,b-14,1,1,'#1a1414');
  R(x-4,b-31,9,1,'#1a1414');R(x-3,b-36,7,5,'#1a1414');R(x-3,b-33,7,1,'#c62a3a');
  for(let i=0;i<6;i++){R(x-5-i,b-18+Math.round(i*.4),1,1,'#5a3a22');R(x+5+i,b-18-Math.round(i*(wv/6)),1,1,'#5a3a22')}}
function dxDoorFX(t){if(!ROOM||ROOM.h.id!=='dog')return;const d=dxs(),w=ago('wreath',1.8);
  // two little bells under the wreath (they swing after a click)
  if(doorShut())for(const [k,bx] of [[0,WREATH.x-3],[1,WREATH.x+3]]){const sw=w>=0?Math.sin(w*14+k*1.5)*(1-w/1.8)*2:0,x=Math.round(bx+sw),y=WREATH.y+8;R(x,y-2,1,2,'#c62a3a');R(x-1,y,3,2,'#e9c15c');R(x-1,y,1,1,'#fff1b0');R(x,y+2,1,1,'#b8862a')}
  if(d.wreath&&!d.wreath.said&&T-d.wreath.t0>.6){d.wreath.said=1;const L=roomPresent();if(L.length){const [x,y]=boxTop(pickR(L));sp('peek','А? Хто там? 👀',x,y,2.4)}}
  // the visitor
  const v=d.visit,u=v?T-v.t0:-1;if(!v)return;
  if(u>=.75&&!v.open){v.open=1;ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+4.4)}
  if(u>=1.4&&!v.waved){v.waved=1;sp('visitor',v.kind?'Піца для Dog Experts! 🍕':'Ху-ху! З Новим роком! ⛄',30,132,2.8);
    for(const e of roomPresent()){e.waveT=T;const [x,y]=boxTop(e);sp('wv-'+e.a.name,'👋',x,y,2.2)}}
  if(u>6.5){d.visit=null;return}
  const o=ROOM.door||0;if(u>=.75&&o>.25){S.globalAlpha=cl((o-.25)/.5,0,1);if(v.kind){person(COURIER,30,176,0,false,2,'give',t);R(31,154,13,3,'#e0c08a');R(31,154,13,1,'#f2dca8');R(36,155,4,1,'#c62a3a')}else snowman(t);S.globalAlpha=1}}

/* ---------- Daimon: milk for his cup, and the mat makes him calmer ---------- */
function cupClick(){const e=atHome('Daimon');if(!e||ago('pour',3.8)>=0)return;hush('daimon','dx-om');dxs().pour={t0:T};e.zT=T;e.zSaid=0;dsnd.drip()}
function matClick(){const e=atHome('Daimon');if(!e||ago('om',3.4)>=0)return;const angry=((T-(e.zT??T))%13)>9.2;if(angry){e.zT=T;e.zSaid=0}
  hush('daimon','dx-daimon2');dxs().om={t0:T};sfx.chime();sp('om',angry?'…Видих. Оммм 🎶':'Оммм… 🎶',252,172,2.4)}
{const st=STATIONS.Daimon,d0=st.draw;st.draw=(e,t)=>{const x=252,sy=208,om=ago('om',3.4),po=ago('pour',3.8);
  if(om>=0){const k=Math.sin(om/3.4*Math.PI);S.globalAlpha=.16*k;disc(x,sy-12,23,'#bfe6ff');S.globalAlpha=.12*k;disc(x,sy-12,15,'#fff6c2');S.globalAlpha=1}
  d0(e,t);
  if(om>=0)for(let k=0;k<5;k++){const ph=(om*.5+k/5)%1;S.globalAlpha=(1-ph)*.9;const nx=x-14+k*7+Math.sin(ph*6+k)*2,ny=sy-14-ph*26;R(nx,ny,2,2,'#bfe6ff');R(nx+2,ny-4,1,5,'#bfe6ff')}S.globalAlpha=1;
  if(po>=0){if(po<1.3){const tl=Math.min(1,po/.25);R(256,180,5,8,'#f2f6ff');R(256,183,5,2,'#3a6fd0');R(255-Math.round(tl),179,2,2,'#f2f6ff');if(po>.25&&po<1.15){S.globalAlpha=.9;R(253,181,1,15,'#ffffff');S.globalAlpha=1}}
    else{const fy=sy;R(x-2,fy-20,2,2,'#ffffff');R(x-2,fy-20,1,2,'#2a1d14');R(x-3,fy-22,3,1,'#2a1d14');
      const pr=dxs().pour;if(!pr.said){pr.said=1;sp('daimon2','Ну от, тепер майже латте ☕',x,sy-32,2.6)}}}}}
const DOGPRE=[
  {hit:(x,y)=>!!atHome('Daimon')&&inBox([248,193,256,204],x,y),on:cupClick},
  {hit:(x,y)=>!!atHome('Daimon')&&inBox([239,205,264,213],x,y),on:matClick},
  {box:[306,176,330,187],on:chairClick},
  {hit:(x,y)=>cushAt(x,y)>=0,on:cushClick}];   // before the tree, whose click box reaches over the nearest cushion

/* ---------- Ave, Ashlyn and Lisa: their usual drawing, with the click scenes on top ---------- */
{const st=STATIONS.Ave,d0=st.draw;st.draw=(e,t)=>{if(!e.hph){const w=ago('wrap',6.5);if(w>=0){aveWrap(e,t,w);return}}d0(e,t);
  if(!e.hph&&ago('mark',3.6)>=0){R(100,173,1,8,'#c62a3a');R(99,181,1,1,'#c62a3a');R(101,181,1,1,'#c62a3a')}}}
{const st=STATIONS.Ashlyn,d0=st.draw;st.draw=(e,t)=>{if(e.hph){d0(e,t);return}const ph=spinPh();
  if(ph>=0){const f=ph===2||ph===1;person(e.a,318,178,0,f,2,'sit',t);R(318+(f?-6:4),178,2,6,PANTS2(e.a));R(318+(f?-8:4),184,4,2,SHOE(e.a));return}
  d0(e,t);const dr=ago('drink',2.4);
  if(dr>=0&&dr<2.1){R(323,158,4,4,'#e9dcc3');R(327,159,1,2,'#e9dcc3');R(323,158,4,1,'#7a4a2a');const dk=dxs().drink;if(dr>.9&&!dk.said){dk.said=1;sp('ash','Какао охололо 😤',318,140,2)}}}}
{const st=STATIONS.Lisa,d0=st.draw;st.draw=(e,t)=>{const c=ago('case',5.2);if(!e.hph&&c>=0){lisaCase(e,t,c);return}d0(e,t)}}

/* ---------- empty floor: a click leaves a paw print that fades away ---------- */
function dogMiss(x,y){if(y<=yf(x)+1||y>=H-1)return false;const d=dxs();(d.prints=d.prints||[]).push({x:Math.round(x),y:Math.round(y),t0:T});if(d.prints.length>14)d.prints.shift();tone(520,.05,'triangle',.05);return true}
function dxPrints(t){const L=dxs().prints;if(!L)return;for(const p of L){const u=T-p.t0;if(u<0||u>4)continue;S.globalAlpha=.6*(1-u/4);const c='#ff9fcf';
  R(p.x-1,p.y,3,2,c);R(p.x-2,p.y-2,1,1,c);R(p.x,p.y-3,1,1,c);R(p.x+2,p.y-2,1,1,c);S.globalAlpha=1}}

/* ---------- everything clickable in the room, in priority order (the tree comes first, see roomHit) ---------- */
const DOGCLICKS=[
  {get box(){return CAT.box},on:()=>clickCat()},
  {box:[HKX-8,HKY-44,HKX+8,HKY],on:()=>hkClick()},
  {box:[121,86,147,96],when:()=>CAT.st!=='bed'&&CAT.st!=='stretch',on:catBedClick},
  {box:[87,72,100,91],on:vaseClick},
  {hit:(x,y)=>stickerIndex(x,y)>=0,on:stickerClick},
  {box:[70,30,162,42],on:garlandClick},
  {hit:curtainHit,on:curtainClick},
  {box:[84,38,148,94],when:()=>curtK()<.2,on:(x,y)=>tap2('win',()=>cycleWeather(),()=>winHeart(x,y))},
  {box:[276,40,300,68],on:neonClick},
  {hit:(x,y)=>inBox([84,126,106,140],x,y)||inBox([62,199,80,208],x,y),on:()=>tap2('lamp',lampToggle,lampAll)},
  {hit:(x,y)=>inBox([68,plantTop()-2,84,147],x,y),on:plantClick},
  {box:[80,164,93,192],on:plaidClick},
  {box:[78,160,122,206],on:armchairClick},
  {box:[206,112,230,140],on:()=>tap2('rec',()=>hmPlay('dog'),()=>{if(hmOn('dog'))scratchClick();hmStop('dog')})},
  {gifts:[230,150]},
  {box:[90,110,212,150],on:()=>tap2('sofa',sofaFound,sofaBounce)},
  {hit:suitcaseHit,on:suitcaseClick},
  {box:[197,195,219,209],on:poufClick},
  {box:[264,200,292,214],on:boneClick},
  {box:[330,140,338,154],on:caneClick},
  {box:[336,138,348,163],on:memeClick},
  {box:[331,164,341,176],on:kbdClick},
  {box:[338,174,346,181],on:mouseClick},
  {box:[351,172,362,183],on:()=>tap2('mug',mugSteam,mugDrink)},
  {box:[336,184,348,202],on:pcClick},
  {hit:rugHit,on:rugClick},
  {box:PICS[0].box,on:()=>picClick(0)},
  {box:PICS[1].box,on:()=>picClick(1)},
  {box:[47,34,61,47],when:notBusyCase,on:flowClick},
  {hit:(x,y)=>stockingAt(x,y)>=0,when:notBusyCase,on:sockClick},
  {hit:(x,y)=>!!bookAt(x,y),when:notBusyCase,on:bookClick},
  {hit:wreathHit,on:wreathClick},
  {hit:doorHit,on:doorClick},
  {hit:(x,y)=>Math.abs(y-(yc(x)+3))<=3.5,on:fairyClick},
  {hit:(x,y)=>y<yc(x)-.5,on:ceilClick,quiet:1},
  {hit:wallHit,on:()=>tap2('wall',()=>{},wallPaws),quiet:1}];

/* ---------- drawn over everything: the cozy dim behind closed curtains, streamers, the screen popup ---------- */
function dogFG(h,t){curtainDim(t);serpentines(t);deskPanel(t)}
