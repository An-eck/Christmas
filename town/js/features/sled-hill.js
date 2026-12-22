/* The sled hill on the street (left, behind the big tree), 23.12, owner: the hill should be busy.
   Sessions run one after another (a short pause between them):
   - sometimes someone walks to another house, knocks («Тук-тук! 🚪»), the door opens and calls a colleague out:
     «Ходімо кататись на санках? 🛷» → «Ходімо! ❄️» (sometimes two houses in a row); sometimes a group just comes out together;
   - on the hill, 2–4 rides in a row, each one of:
     solo  — one by one, the others cheer at the bottom;
     train — «Паровозик! 🚂»: everybody on their own sled in a line, all go at once and pile up at the bottom laughing;
     push  — one sits, another pushes: «Готов?» → «Готов! 💪» → a smooth ride… or «Я НЕ ГОТОВ!» — pushed anyway, screams «Аааааа! 😱»,
             the pusher slips and slides down after him on his belly, they crash in a heap; «Я ж казав — НЕ ГОТОВ! 😤» → the pusher:
             «Ну ти ж поїхав 😅» and walks off whistling as if nothing happened;
   - then everybody goes home. The old single «sled» street scene is switched off (this one owns the hill).
   Text bubbles on the street: own small pool (the room bubbles of speech.js only live inside houses).
   Hooks: SCENES / SCN scheduler (agents/scenes.js), stepAgents (wrapped), drawTown. Prefix sh/SH (one global scope). */
'use strict';
const SH={next:4,s:null,els:{}};
const shY=x=>x<=50?Math.round((114+Math.pow(Math.max(0,x)/50,1.3)*19)*2)/2:133;   // feet on the slope / on the flat at the bottom
const shSnd=()=>typeof SND!=='undefined'&&SND.on&&mode==='town'&&PZ.mode==='off';
function shSay(a,txt,d=1.9){a.shSay={txt,until:T+d}}
const SHYES=['Ходімо! ❄️','Звісно! Зараз шапку візьму 🧣','О, я за! 🛷','Йду-йду! 🏃'];
const SHCALL=['Ходімо кататись на санках? 🛷','Гайда на гірку! 🛷','Санки чекають! Ти з нами? ❄️'];
const SHWOO=['Йуху-у-у! 🛷','Віііі! ❄️','Ееее! 🎉','Швидше-швидше! 💨'];
const SHLAUGH=['Ха-ха-ха 😂','Ще раз! 🔁','Оце так! 🤣','Я в снігу! ❄️'];
// a ride: from x0 down to x1 along the slope, accelerating; crash = a puff + lying in the snow
function shRide(x0,x1,dur,{pose='sled',crash=false,each}={}){return{k:'move',to:{x:x1,y:shY(x1)},dur,pose,each:(a,u)=>{const v=crash?Math.pow(u,1.45):u<.75?Math.pow(u/.75,1.5)*.85:.85+.15*Math.sin((u-.75)/.25*Math.PI/2);
  a.x=lerp(x0,x1,v);a.y=shY(a.x);a.dir=1;if(Math.random()<.5)dep(a.x-3,a.y,1.2);if(u>.98&&!a._shPuff){a._shPuff=1;for(let i=0;i<6;i++)dep(a.x+2+(Math.random()-.5)*6,a.y+(Math.random()-.5)*3,1.4)}if(each)each(a,u)}}}
const shPuff=a=>({k:'do',fn:x=>{x._shPuff=0;FX.push({k:'puff',x:x.x+3,y:x.y-3,t0:T});if(shSnd())noise(.18,.07,'lowpass',500,1)}});
const shWhoosh=d=>({k:'do',fn:()=>{if(shSnd()){noise(d,.03,'bandpass',900,1.5);noise(d*.7,.02,'bandpass',1800,2,d*.2)}}});
const shSayQ=(txt,d)=>({k:'do',fn:a=>shSay(a,txt,d)});
// climb from wherever they stand to a spot on the slope, carrying the sled
const shClimb=(to,i=0)=>[{k:'do',fn:a=>a.sledCarry=1},{k:'move',to:{x:58+i*5,y:133},dur:.7,pose:'walk'},{k:'move',to,dur:1.6+(58-to.x)/30,pose:'walk'},{k:'do',fn:a=>a.sledCarry=0}];
const shBottom=i=>({x:64+i*7,y:133});
function shStage(s){const M=s.m2.filter(a=>a.inScene===s&&a.state!=='in');if(!M.length)return null;const sid=++s.sid;s.done.clear();
  const bar=a=>[{k:'do',fn:()=>s.done.add(a)},{k:'pose',pose:'idle',face:1,until:()=>s.sid!==sid}];
  const left=s.rides--;
  if(left<=0){M.forEach((a,i)=>{a.q=[{k:'pose',pose:'idle',dur:.3+i*.4},...(i===0?[shSayQ(['Все, я змерз 🥶','Додому, на какао ☕','Було круто! ❤️'][Math.floor(Math.random()*3)],2)]:[]),...home(a)];a.cur=null});s.over=1;return}
  let type=M.length===1?'solo':['solo','train','push','train','push'][Math.floor(Math.random()*5)];if(type===s.last&&M.length>1)type=type==='push'?'train':'push';s.last=type;
  if(type==='solo'){const r=M[Math.floor(Math.random()*M.length)];
    M.forEach((a,i)=>{if(a!==r){a.q=[{k:'move',to:shBottom(i),dur:.6,pose:'walk'},{k:'pose',pose:'idle',face:-1,dur:2.6+(58-10)/30},{k:'pose',pose:'thumb',face:-1,dur:1.4,bub:'smile'},...bar(a)];a.cur=null;return}
      a.q=[...shClimb({x:10,y:shY(10)}),{k:'pose',pose:'sled',face:1,dur:.5},shSayQ(SHWOO[Math.floor(Math.random()*SHWOO.length)],1.4),shWhoosh(1.1),shRide(10,58,1.1,{crash:Math.random()<.5}),shPuff(a),
        Math.random()<.5?{k:'pose',pose:'lieF',face:1,dur:1}:{k:'pose',pose:'sled',face:1,dur:.6},{k:'pose',pose:'idle',dur:.4,bub:'smile'},...bar(a)];a.cur=null})}
  else if(type==='train'){const n=Math.min(M.length,4),xs=[26,18,10,3];
    M.forEach((a,i)=>{if(i>=n){a.q=[{k:'move',to:shBottom(i),dur:.6,pose:'walk'},{k:'pose',pose:'idle',face:-1,dur:4},...bar(a)];a.cur=null;return}
      const end=64-i*7,crash=i>0;
      a.q=[...shClimb({x:xs[i],y:shY(xs[i])},i),{k:'pose',pose:'sled',face:1,until:()=>s.tr>=n},
        ...(i===0?[shSayQ('Паровозик! 🚂 Ту-ту!',1.6),shWhoosh(1.4)]:[]),shRide(xs[i],end,1.4+i*.08,{crash}),shPuff(a),
        {k:'pose',pose:crash?(i%2?'lieB':'lieF'):'sled',face:1,dur:1.3},...(i===n-1?[shSayQ(SHLAUGH[Math.floor(Math.random()*SHLAUGH.length)],1.8)]:[]),{k:'pose',pose:'idle',dur:.5,bub:'smile'},...bar(a)];
      a.cur=null;
      // count who is seated before the start
      const iSit=a.q.findIndex(c=>c.k==='pose'&&c.pose==='sled'&&c.until);a.q.splice(iSit,0,{k:'do',fn:()=>{s.tr=(s.tr||0)+1}})});s.tr=0}
  else{const [R,P]=M.slice().sort(()=>Math.random()-.5),ready=Math.random()<.6;
    M.forEach((a,i)=>{if(a!==R&&a!==P){a.q=[{k:'move',to:shBottom(i),dur:.6,pose:'walk'},{k:'pose',pose:'idle',face:-1,dur:6},...bar(a)];a.cur=null}});
    let go=0;
    R.q=[...shClimb({x:14,y:shY(14)}),{k:'pose',pose:'sled',face:1,until:()=>go>=1},{k:'pose',pose:'sled',face:1,dur:.9},{k:'do',fn:a=>{shSay(a,ready?'Готов! 💪':'Я НЕ ГОТОВ!',1.4);go=2}},{k:'pose',pose:'sled',face:1,until:()=>go>=3},
      ...(ready?[shSayQ(SHWOO[Math.floor(Math.random()*SHWOO.length)],1.4),shWhoosh(1.1),shRide(14,62,1.2),shPuff(R),{k:'pose',pose:'sled',face:1,dur:.6},{k:'pose',pose:'thumb',dur:1.2,bub:'heart'}]
        :[shSayQ('Аааааа! 😱',1.6),shWhoosh(1),shRide(14,60,1,{crash:true}),shPuff(R),{k:'pose',pose:'lieF',face:1,until:()=>go>=4},{k:'pose',pose:'idle',dur:.4},shSayQ('Я ж казав — НЕ ГОТОВ! 😤',2.2),{k:'pose',pose:'idle',face:1,dur:2.2,bub:'curse'}]),...bar(R)];
    P.q=[...shClimb({x:5,y:shY(5)},1),{k:'do',fn:a=>{go=1;shSay(a,'Готов?',1.2)}},{k:'pose',pose:'idle',face:1,until:()=>go>=2},{k:'pose',pose:'idle',face:1,dur:.5},
      {k:'move',to:{x:11,y:shY(11)},dur:.35,pose:'push'},{k:'do',fn:a=>{go=3;if(!ready)shSay(a,'Поїхали! 😈',1)}},
      ...(ready?[{k:'pose',pose:'push',face:1,dur:.5},{k:'pose',pose:'thumb',face:1,dur:1.2,bub:'smile'},{k:'move',to:{x:58,y:133},dur:1.8,pose:'walk'}]
        :[{k:'pose',pose:'push',face:1,dur:.25},{k:'do',fn:a=>{a.bubT={type:'ex',until:T+.7};if(shSnd())tone(300,.15,'triangle',.04)}},shRide(11,52,1.2,{pose:'lieF',crash:true}),shPuff(P),{k:'pose',pose:'lieF',face:1,dur:.8},
          {k:'do',fn:()=>{go=4}},{k:'pose',pose:'idle',face:-1,dur:2.4},shSayQ('Ну ти ж поїхав 😅',1.8),{k:'pose',pose:'idle',face:-1,dur:1.6},
          {k:'do',fn:a=>shSay(a,'🎵 фью-фью…',2.4)},{k:'move',to:{x:44,y:shY(44)},dur:1.6,pose:'walk'},{k:'pose',pose:'idle',face:-1,dur:.4}]),...bar(P)];
    R.cur=null;P.cur=null}}
// a session: gather (knock or come out together), rides, home
function shStart(){const before=new Set(AGENTS.filter(a=>a.busy)),s={m:SP.hillTop,sid:0,done:new Set(),rides:2+Math.floor(Math.random()*3),m2:[],name:'sledhill'};
  const invite=Math.random()<.6;let A;
  if(invite){const g=pick(1);if(!g)return null;A=g[0];s.m2.push(A);
    const houses=HOUSES.filter(h=>h.id!==A.house&&AGENTS.some(b=>b.state==='in'&&!b.busy&&b.house===h.id)).sort(()=>Math.random()-.5).slice(0,Math.random()<.35?2:1);
    if(!houses.length){A.busy=false;s.m2=[];return null}
    s.wait=0;const steps=[{k:'exit'}];
    houses.forEach((h,k)=>{steps.push({k:'walk',to:door(h.id)},{k:'pose',pose:'idle',face:1,dur:.2},{k:'do',fn:a=>{shSay(a,'Тук-тук! 🚪',1.3);if(shSnd()){noise(.05,.08,'lowpass',400,1);noise(.05,.08,'lowpass',400,1,.18)}}},{k:'pose',pose:'push',face:1,dur:1.3},{k:'do',fn:()=>{h.doorT=1.1}},
      {k:'do',fn:a=>{const g=pick(1,b=>b.house===h.id);if(!g){shSay(a,'Нікого немає… 🤷',1.6);return}const B=g[0];s.m2.push(B);B.inScene=s;s.ag.push(B);s.wait++;
        B.q=[{k:'exit'},{k:'pose',pose:'idle',face:-1,dur:2.4},{k:'do',fn:b=>shSay(b,SHYES[Math.floor(Math.random()*SHYES.length)],1.8)},{k:'pose',pose:'idle',dur:1.8,bub:'heart'},{k:'walk',to:{x:62+k*6,y:133}},{k:'do',fn:()=>s.wait--},{k:'pose',pose:'idle',face:-1,until:()=>s.sid>0}];
        shSay(a,SHCALL[Math.floor(Math.random()*SHCALL.length)],2.2)}},{k:'pose',pose:'idle',dur:2.4})});
    steps.push({k:'walk',to:{x:58,y:133}},{k:'pose',pose:'idle',face:-1,until:()=>s.sid>0});
    A.q=steps}
  else{const n=1+Math.floor(Math.random()*3),g=pick(n);if(!g)return null;s.m2.push(...g);s.wait=0;
    g.forEach((a,i)=>{a.q=[{k:'pose',pose:'idle',dur:i*.8},{k:'exit'},{k:'walk',to:{x:58+i*6,y:133}},{k:'pose',pose:'idle',face:-1,until:()=>s.sid>0}]})}
  s.ag=AGENTS.filter(a=>a.busy&&!before.has(a));s.ag.forEach(a=>a.inScene=s);
  s.upd=()=>{if(s.over)return;
    if(s.sid===0){const M=s.m2.filter(a=>a.inScene===s);const atHill=M.every(a=>a.state!=='in'&&a.cur&&a.cur.k==='pose'&&a.cur.until&&a.x>40&&a.x<100&&a.y>128);if(M.length&&atHill&&s.wait<=0){shStage(s)}return}
    const M=s.m2.filter(a=>a.inScene===s&&a.state!=='in');if(M.length&&M.every(a=>s.done.has(a)))shStage(s)};
  return s}
// the street text bubbles of the hill
function shBubbles(){const on=mode==='town'&&PZ.mode==='off',host=document.getElementById('stage');
  for(const a of AGENTS){const b=a.shSay,k=a.name;let el=SH.els[k];const vis=on&&b&&T<b.until&&a.state!=='in'&&a.fade>=1;
    if(!vis){if(el)el.classList.add('hide');if(b&&T>=b.until)a.shSay=null;continue}
    if(!el){el=document.createElement('div');el.className='say say2 hide';host.appendChild(el);SH.els[k]=el}
    if(el.textContent!==b.txt)el.textContent=b.txt;const lie=a.pose==='lieF'||a.pose==='lieB';el.style.left=(a.x/W*100)+'%';el.style.top=((a.y-(lie?12:a.pose==='sled'?19:24))/H*100)+'%';el.classList.remove('hide')}}
function shTick(dt){shBubbles();if(SCENES.some(s=>s.name==='sledhill'||s.m===SP.hillTop))return;SH.next-=dt;if(SH.next>0)return;
  const s=shStart();if(s){SCENES.push(s);SH.next=5+Math.random()*7}else SH.next=2}
{const sa0=stepAgents;stepAgents=function(dt,t){sa0(dt,t);shTick(dt)}}
// this file owns the hill now: the old single-sled street scene is switched off
{const w=WEIGHTS.find(w=>w[0]==='sled');if(w)w[1]=0}
