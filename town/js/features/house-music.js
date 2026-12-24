/* Christmas music in every house: each house has its own music object (CX keeps its records, see vinyl-snippets.js).
   A click plays the house's track (the next one when the house has several); a click while it plays stops it.
   The owner will send her own tracks: put the file in town/audio/ and add {title,file,dur} to the house's HMUSIC list.
   Until then each house plays a different public-domain carol on synthesised Christmas bells.
   Uses the same player as the CX records (VN, vnStop, vnTick in vinyl-snippets.js). Prefix hm/HM (one global scope). */
'use strict';
// carols: [beat, midi, length in beats]; chords: one root per bar (m = minor)
const HMCAROL={
  // «Jingle Bells» (J. Pierpont, 1857): the verse «Dashing through the snow…», the chorus, then the chorus once more (23.12: «більше Jingle Bells»)
  jingle:(()=>{const V=[[0,67,1],[1,76,1],[2,74,1],[3,72,1],[4,67,3],[7,67,.5],[7.5,67,.5],[8,67,1],[9,76,1],[10,74,1],[11,72,1],[12,69,4],
      [16,69,1],[17,77,1],[18,76,1],[19,74,1],[20,71,4],[24,79,1],[25,79,1],[26,77,1],[27,74,1],[28,76,4],
      [32,67,1],[33,76,1],[34,74,1],[35,72,1],[36,67,3],[39,67,.5],[39.5,67,.5],[40,67,1],[41,76,1],[42,74,1],[43,72,1],[44,69,3],[47,69,1],
      [48,69,1],[49,77,1],[50,76,1],[51,74,1],[52,79,1],[53,79,1],[54,79,1],[55,79,1],[56,81,1],[57,79,1],[58,77,1],[59,74,1],[60,72,2],[62,79,2]],
    R=[[0,76,1],[1,76,1],[2,76,2],[4,76,1],[5,76,1],[6,76,2],[8,76,1],[9,79,1],[10,72,1.5],[11.5,74,.5],[12,76,4],[16,77,1],[17,77,1],[18,77,1.5],[19.5,77,.5],[20,77,1],[21,76,1],[22,76,1],[23,76,.5],[23.5,76,.5],
      [24,76,1],[25,74,1],[26,74,1],[27,76,1],[28,74,2],[30,79,2],[32,76,1],[33,76,1],[34,76,2],[36,76,1],[37,76,1],[38,76,2],[40,76,1],[41,79,1],[42,72,1.5],[43.5,74,.5],[44,76,4],
      [48,77,1],[49,77,1],[50,77,1],[51,77,1],[52,77,1],[53,76,1],[54,76,1],[55,76,.5],[55.5,76,.5],[56,79,1],[57,79,1],[58,77,1],[59,74,1],[60,72,4]],
    VC=['C','C','C','F','F','G','G','C','C','C','C','F','F','G','G','C'],RC=['C','C','C','C','F','C','G','G','C','C','C','C','F','C','G','C'];
    return{bpm:150,bar:4,ch:[...VC,...RC,...RC],mel:[...V,...R.map(([b,m,l])=>[b+64,m,l]),...R.map(([b,m,l])=>[b+128,m,l])]}})(),
  wewish:{bpm:126,bar:3,pick:1,ch:['G','C','A','D','B','Em','C','G','G','C','A','D','B','Em','C','G'],
    mel:[[0,62,1],[1,67,1],[2,67,.5],[2.5,69,.5],[3,67,.5],[3.5,66,.5],[4,64,1],[5,64,1],[6,64,1],[7,69,1],[8,69,.5],[8.5,71,.5],[9,69,.5],[9.5,67,.5],[10,66,1],[11,62,1],[12,62,1],
      [13,71,1],[14,71,.5],[14.5,72,.5],[15,71,.5],[15.5,69,.5],[16,67,1],[17,64,1],[18,62,.5],[18.5,62,.5],[19,64,1],[20,69,1],[21,66,1],[22,67,2],
      [24,62,1],[25,67,1],[26,67,.5],[26.5,69,.5],[27,67,.5],[27.5,66,.5],[28,64,1],[29,64,1],[30,64,1],[31,69,1],[32,69,.5],[32.5,71,.5],[33,69,.5],[33.5,67,.5],[34,66,1],[35,62,1],[36,62,1],
      [37,71,1],[38,71,.5],[38.5,72,.5],[39,71,.5],[39.5,69,.5],[40,67,1],[41,64,1],[42,62,.5],[42.5,62,.5],[43,64,1],[44,69,1],[45,66,1],[46,67,3]]},
  deck:{bpm:132,bar:4,ch:['G','G','D','G','G','G','D','G'],
    mel:[[0,74,1.5],[1.5,72,.5],[2,71,1],[3,69,1],[4,67,1],[5,69,1],[6,71,1],[7,67,1],[8,69,.5],[8.5,71,.5],[9,72,.5],[9.5,69,.5],[10,71,1.5],[11.5,69,.5],[12,67,1],[13,66,1],[14,67,2],
      [16,74,1.5],[17.5,72,.5],[18,71,1],[19,69,1],[20,67,1],[21,69,1],[22,71,1],[23,67,1],[24,69,.5],[24.5,71,.5],[25,72,.5],[25.5,69,.5],[26,71,1.5],[27.5,69,.5],[28,67,1],[29,66,1],[30,67,2.5]]},
  silent:{bpm:96,bar:3,ch:['C','C','C','C','G','G','C','C','F','F','C','C'],
    mel:[[0,67,1.5],[1.5,69,.5],[2,67,1],[3,64,3],[6,67,1.5],[7.5,69,.5],[8,67,1],[9,64,3],[12,74,2],[14,74,1],[15,71,3],[18,72,2],[20,72,1],[21,67,3],
      [24,69,2],[26,69,1],[27,72,1.5],[28.5,71,.5],[29,69,1],[30,67,1.5],[31.5,69,.5],[32,67,1],[33,64,3.2]]},
  joy:{bpm:116,bar:4,ch:['C','F','G','C','C','F','G','C'],
    mel:[[0,72,1],[1,71,.75],[1.75,69,.25],[2,67,1.5],[3.5,65,.5],[4,64,1],[5,62,1],[6,60,1.5],[7.5,67,.5],[8,69,1.5],[9.5,69,.5],[10,71,1.5],[11.5,71,.5],[12,72,3],
      [16,72,.5],[16.5,72,.5],[17,71,.5],[17.5,69,.5],[18,67,.5],[18.5,67,.75],[19.25,65,.25],[19.5,64,.5],[20,72,.5],[20.5,72,.5],[21,71,.5],[21.5,69,.5],[22,67,.5],[22.5,67,.75],[23.25,65,.25],[23.5,64,.5],
      [24,64,.5],[24.5,64,.5],[25,64,.5],[25.5,64,.5],[26,64,.25],[26.25,65,.25],[26.5,67,1.5],[28,65,.5],[28.5,64,.5],[29,62,1],[30,60,2.5]]},
  /* «Щедрик» (М. Леонтович, 1916 — народна щедрівка; the arrangement is in the public domain), 3/4, G minor, close to the choral original:
     the four-note ostinato (B♭–A–B♭–G) runs through the whole piece; the other voices come in one by one over the descending bass
     G–F–E♭–D; then the ostinato a third higher (D–C–D–B♭, «Вийди, вийди, господарю»), the falling eighth-note lines
     («В тебе товар весь хороший»), and at the end the ostinato alone, fading away, on the low G. Built in hmShchedryk(). */
  shchedryk:{bpm:112,bar:3,minor:1,custom:1}};
const HMROOT={C:48,'C#':49,D:50,E:52,F:53,G:55,A:57,B:59};
function hmChord(c){const minor=c.endsWith('m'),r=HMROOT[c.replace('m','')]||48;return[r,r+(minor?3:4),r+7]}
/* ---------- arrangement engine (23.12, owner: «нормальна» музика замість простих дзвіночків) ----------
   Every carol is a list of timed events (bells for the tune, a soft choir pad, celesta, a plucked bass, a light shaker / sleigh bells),
   scheduled a second ahead while it plays (so a long carol doesn't create thousands of oscillators at once). */
const HMV={};   // voices
HMV.bell=(bus,t,e)=>vnBell(bus,e.m,t,e.l,e.v||.06,e.r||1.6);
HMV.cel=(bus,t,e)=>vnCeleste(bus,e.m,t,e.v||.03,e.r||1.2);
HMV.choir=(bus,t,e)=>{for(const m of e.ms){vnNote(bus,m,t,e.l,{type:'sine',vol:e.v||.016,a:.25,vib:7});vnNote(bus,m,t,e.l,{type:'triangle',vol:(e.v||.016)*.45,a:.3,detune:8,lp:1800})}};
HMV.bass=(bus,t,e)=>vnNote(bus,e.m,t,e.l,{type:'triangle',vol:e.v||.07,a:.008,lp:700});
HMV.shake=(bus,t,e)=>vnNoise(bus,t,.05,e.v||.012,'highpass',7000);
HMV.jing=(bus,t,e)=>vnJingle(bus,t,e.v||.022);
HMV.robo=(bus,t,e)=>vnNote(bus,e.m,t,e.l,{type:'square',vol:e.v||.016,lp:2200});
function hmEvents(name,timbre){const C=HMCAROL[name],b=60/C.bpm,pk=C.pick||0,E=[],add=(k,beat,o)=>E.push(Object.assign({k,t:beat*b},o));
  if(C.custom)return{E,dur:hmShchedryk(C,add,b)};
  const four=C.bar===4,mus=timbre==='music-box',robot=timbre==='robot';
  C.ch.forEach((c,i)=>{const t=pk+i*C.bar,tri=hmChord(c);
    add('bass',t,{m:tri[0]-12,l:C.bar*b*(four?.48:.9)});if(four)add('bass',t+2,{m:tri[2]-12,l:b*1.8,v:.05});
    add('choir',t,{ms:[tri[0]+12,tri[1]+12,tri[2]+12],l:C.bar*b*.96,v:mus?.009:.014});
    for(let q=0;q<C.bar;q++){add('cel',t+q,{m:tri[q%3]+24,v:.014});if(!mus){add('shake',t+q+.5,{});if(name==='jingle'||name==='wewish')add('jing',t+q+(q%2?0:.5),{v:q===0?.026:.016})}}});
  for(const [st,m,l] of C.mel){add('bell',st,{m:m+12,l:l*b,v:robot?.05:mus?.075:.065,r:mus?1:1.6});
    if(robot)add('robo',st,{m,l:l*b*.8});else add(mus?'cel':'bell',st,mus?{m:m+12,v:.02}:{m,l:l*b,v:.026,r:1.3})}
  const end=Math.max(...C.mel.map(([st,,l])=>st+l));return{E,dur:end*b+1.6}}
// «Щедрик»: 8 sections of 4 bars (3/4)
function hmShchedryk(C,add,b){const OST=[[0,70,1],[1,69,.5],[1.5,70,.5],[2,67,1]],UP=[[0,74,1],[1,72,.5],[1.5,74,.5],[2,70,1]];
  const BASS=[43,41,39,38],FALL=[[79,77,75,74,72,70],[77,75,74,72,70,69],[75,74,72,70,69,67],[74,72,70,69,67,66]];
  const motif=(bar,M,o={})=>{for(const [d,m,l] of M)add(o.k||'bell',bar*3+d,{m:m+(o.sh||0),l:l*b,v:o.v||.07,r:o.r||1.6})};
  let bar=0;const sec=(f)=>{for(let i=0;i<4;i++){f(bar,i);bar++}};
  // 1: the ostinato alone (sopranos)
  sec((n)=>motif(n,OST,{sh:12,v:.07}));
  // 2: + altos: the same rhythm on repeated notes going down G–F–E♭–D
  sec((n,i)=>{motif(n,OST,{sh:12});const a=[67,65,63,62][i];for(const [d,,l] of OST)add('cel',n*3+d,{m:a+12,v:.03})});
  // 3: + basses & tenors: the descending bass and a soft choir
  sec((n,i)=>{motif(n,OST,{sh:12});const a=[67,65,63,62][i];for(const [d] of OST)add('cel',n*3+d,{m:a+12,v:.028});
    add('bass',n*3,{m:BASS[i],l:3*b*.95,v:.075});add('choir',n*3,{ms:[[55,58,62],[53,57,60],[51,55,58],[50,54,57]][i].map(m=>m+12),l:3*b*.95,v:.012})});
  // 4–5: «Вийди, вийди, господарю» — the ostinato a third higher on top, the old one moves to the altos
  for(let r=0;r<2;r++)sec((n,i)=>{motif(n,UP,{sh:12,v:.075});motif(n,OST,{k:'cel',sh:12,v:.028});
    add('bass',n*3,{m:BASS[i],l:3*b*.95,v:.08});add('choir',n*3,{ms:[[55,58,62],[53,57,60],[51,55,58],[50,54,57]][i].map(m=>m+12),l:3*b*.95,v:.014});add('shake',n*3+1.5,{v:.008})});
  // 6: «В тебе товар весь хороший» — falling eighth-note lines over the ostinato
  sec((n,i)=>{FALL[i].forEach((m,k)=>add('bell',n*3+k*.5,{m:m+12,l:b*.5,v:.055,r:1.2}));motif(n,OST,{k:'cel',sh:12,v:.03});
    add('bass',n*3,{m:BASS[i],l:3*b*.95,v:.08});add('choir',n*3,{ms:[[55,58,62],[53,57,60],[51,55,58],[50,54,57]][i].map(m=>m+12),l:3*b*.95,v:.014})});
  // 7: the ostinato in octaves (sopranos + tenors), the full choir
  sec((n,i)=>{motif(n,OST,{sh:12,v:.07});motif(n,OST,{v:.04,r:1.3});add('bass',n*3,{m:BASS[i],l:3*b*.95,v:.08});
    add('choir',n*3,{ms:[[55,58,62],[53,57,60],[51,55,58],[50,54,57]][i].map(m=>m+12),l:3*b*.95,v:.014})});
  // 8: the ostinato alone again, fading away, and the low G at the very end
  sec((n,i)=>motif(n,OST,{sh:12,v:.07*(1-i*.2)}));
  add('bell',bar*3,{m:67,l:b*3,v:.04,r:2.4});add('bass',bar*3,{m:43,l:b*3,v:.05});
  return(bar*3+3)*b+1.6}
// plays the events a second ahead; stops itself when the bus is replaced or faded out (vnStop)
const HMS={iv:null,bus:null};
function hmStart(name,timbre){const C=SND.ctx,bus=vnBus(.32,.32,3600),r=hmEvents(name,timbre),t0=C.currentTime+.1,E=r.E.sort((p,q)=>p.t-q.t);let i=0;
  if(HMS.iv)clearInterval(HMS.iv);HMS.bus=bus;
  const pump=()=>{if(HMS.bus!==bus||VN.bus!==bus){clearInterval(iv);if(HMS.iv===iv)HMS.iv=null;return}const lim=C.currentTime+1.2;
    while(i<E.length&&t0+E[i].t<lim){const e=E[i++];try{HMV[e.k](bus,Math.max(C.currentTime,t0+e.t),e)}catch(err){}}if(i>=E.length){clearInterval(iv);if(HMS.iv===iv)HMS.iv=null}};
  const iv=setInterval(pump,250);HMS.iv=iv;VN.bus=bus;pump();
  bus.gain.setValueAtTime(1,t0+r.dur-1.2);bus.gain.linearRampToValueAtTime(0,t0+r.dur);return r.dur}
// the music object of each house: where it is, what it plays
const HMT={
  jingle:'🔔 «Jingle Bells»',wewish:'🔔 «We Wish You a Merry Christmas»',deck:'🔔 «Deck the Halls»',silent:'🔔 «Тиха ніч» (Silent Night)',
  joy:'🔔 «Joy to the World»',shchedryk:'🔔 «Щедрик» (М. Леонтович)'};
const hmTr=(c,timbre,pre='')=>({title:(pre||'')+HMT[c]+(timbre==='robot'?' — робо-версія':timbre==='music-box'?' — музична скринька':''),carol:c,timbre});
// every house plays its own little playlist (CX keeps its records): a click plays, the next click — the next carol, after the last — stop;
// a carol that ends goes on to the next one by itself, once round the list
const HMUSIC={
  dog:{at:[216,108],tracks:[hmTr('jingle'),hmTr('shchedryk'),hmTr('deck'),hmTr('silent')]},
  gs:{at:[137,74],tracks:[hmTr('wewish'),hmTr('jingle'),hmTr('shchedryk'),hmTr('joy')]},
  ai:{at:[139,70],tracks:[hmTr('deck','robot','🤖'),hmTr('shchedryk'),hmTr('jingle','robot','🤖'),hmTr('wewish','robot','🤖')]},
  rep:{at:[137,68],tracks:[hmTr('silent'),hmTr('jingle'),hmTr('shchedryk'),hmTr('joy'),hmTr('deck')]},
  mgr:{at:[137,74],tracks:[hmTr('joy'),hmTr('jingle'),hmTr('shchedryk'),hmTr('wewish'),hmTr('silent')]},
  head:{at:[226,48],tracks:[hmTr('shchedryk','music-box'),hmTr('jingle','music-box'),hmTr('silent','music-box'),hmTr('deck','music-box'),hmTr('joy','music-box')]}};
const HMK={};
const hmOn=hid=>VN.end>T&&VN.house===hid;
function hmPlay(hid,auto){const H=HMUSIC[hid];if(!H)return;if(!SND.on)setSound(true);if(!SND.ctx)return;
  const playing=hmOn(hid);let k=HMK[hid]==null?0:HMK[hid];
  if(!auto&&playing){k++;if(k>=H.tracks.length){vnStop();HMK[hid]=null;sfx.click();return}}      // a click while it plays: the next carol; after the last one — stop
  else if(!auto)k=0;
  if(auto){k++;if(k>=H.tracks.length){HMK[hid]=null;return}}
  HMK[hid]=k;vnStop();const tr=H.tracks[k];
  VN.house=hid;VN.mode=-1;VN.i=hid;VN.t0=T;SND.snip=true;stopMusic();if(hid==='dog')fxOf('dog').music=false;
  let dur=tr.dur||20;
  if(tr.file){const els=VN.els||(VN.els={}),el=els[tr.file]||(els[tr.file]=new Audio(tr.file));el.pause();el.currentTime=0;el.volume=.85;el.play().catch(()=>{});VN.el=el;VN.bus=null}
  else dur=hmStart(tr.carol,tr.timbre);
  VN.end=T+dur;say(tr.title+' ('+(k+1)+'/'+H.tracks.length+')',H.at[0],H.at[1]-12)}
// 2 clicks on the player: the music stops (24.12, owner: 1 click — play / next carol, 2 clicks — off; every house but CX)
function hmStop(hid){if(hmOn(hid)){vnStop();say('🔇 Музику вимкнено',HMUSIC[hid].at[0],HMUSIC[hid].at[1]-12)}HMK[hid]=null;sfx.click()}
const HMTAPS={};
function hmTap(hid){if(HMTAPS[hid]){clearTimeout(HMTAPS[hid]);HMTAPS[hid]=0;hmStop(hid);return}HMTAPS[hid]=setTimeout(()=>{HMTAPS[hid]=0;if(mode==='inside'&&cur&&cur.id===hid)hmPlay(hid)},280)}
// when a carol ends inside its house, the next one starts by itself
{const vt0=vnTick;vnTick=function(){const hid=VN.house;if(VN.end&&T>VN.end&&HMUSIC[hid]&&HMK[hid]!=null&&mode==='inside'&&cur&&cur.id===hid&&SND.on){hmPlay(hid,true);if(VN.end>T)return}vt0()}}
/* ---------- the objects ---------- */
function hmNotes(x,y,t,col){if(!(VN.end>T))return;const fade=cl((VN.end-T)/1,0,1);
  for(let k=0;k<3;k++){const ph=(t*.55+k/3)%1;S.globalAlpha=(1-ph)*fade;const nx=Math.round(x+k*4+Math.sin(ph*6+k)*3),ny=Math.round(y-ph*22);R(nx,ny,2,2,col);R(nx+2,ny-4,1,5,col);if(k===1)R(nx+3,ny-4,2,1,col);S.globalAlpha=1}}
// General Support: a boombox on the window sill
function hmBoombox(t){const on=hmOn('gs'),b=on?Math.round(Math.sin(t*12)*.5+.5):0,x=128,y=81;
  R(x+3,y-4,12,1,'#2a2a33');R(x+3,y-4,1,4,'#2a2a33');R(x+14,y-4,1,4,'#2a2a33');R(x+16,y-9,1,6,'#9aa3b4');
  R(x,y,19,9,'#c4413a');R(x,y,19,1,'#e8635a');R(x,y+8,19,1,'#8a2a24');
  for(const cx of [x+4,x+14]){disc(cx,y+5,3+b,'#1f1f27');disc(cx,y+5,1,'#4a4a58')}R(x+8,y+2,3,3,'#e8f4ff');R(x+8,y+6,3,1,on?'#6fdc8c':'#3a3a44');
  if(on)hmNotes(x+9,y-4,t,'#ffd166')}
// AI Automation: a smart speaker with a glowing ring
function hmSpeaker(t){const on=hmOn('ai'),x=134,y=76,g=on?.6+.4*Math.sin(t*10):.25;
  R(x,y,10,14,'#1d2a34');R(x,y,10,1,'#2f4656');R(x+1,y+2,8,10,'#24343f');for(let i=0;i<4;i++)R(x+2,y+4+i*2,6,1,'#162129');
  S.globalAlpha=g;R(x-1,y-1,12,2,'#7bdff2');S.globalAlpha=1;R(x,y-1,10,1,on?'#bff4ff':'#3e8fa0');
  if(on){S.globalAlpha=.25;disc(x+5,y,7,'#7bdff2');S.globalAlpha=1;hmNotes(x+4,y-4,t,'#7bdff2')}}
// Reputation: a gramophone with a brass horn
function hmGramophone(t){const on=hmOn('rep'),x=130,y=84;
  R(x,y,12,6,'#5a2a14');R(x,y,12,1,'#8a4a24');R(x+1,y-1,10,1,'#1a1012');if(on){const a=t*6;R(x+6+Math.round(Math.cos(a)*3),y-1,1,1,'#c9a24e')}
  R(x+9,y-6,1,6,'#c9a24e');
  for(let i=0;i<9;i++){const w=1+Math.round(i*.9);R(x+9-i-w,y-7-i,w*2,1,i%2?'#e8c062':'#c9a24e')}R(x-8,y-16,1,9,'#8a6a24');
  if(on)hmNotes(x-2,y-18,t,'#f0c64a')}
// Managers & TL: a wooden radio with a glowing dial
function hmRadio(t){const on=hmOn('mgr'),x=128,y=80;
  R(x,y,18,10,'#7a4a28');R(x,y,18,1,'#9a6a42');R(x+1,y+9,16,1,'#5a3218');R(x+2,y+2,7,6,'#d9c79e');for(let i=0;i<3;i++)R(x+2,y+3+i*2,7,1,'#b8a47a');
  R(x+11,y+2,5,3,on?'#ffe08a':'#8a7a5a');R(x+12+Math.round((t*2)%3),y+2,1,3,'#c84a2a');disc(x+12,y+7,1,'#3a2214');disc(x+15,y+7,1,'#3a2214');
  if(on){S.globalAlpha=.3;R(x+10,y+1,7,5,'#ffe08a');S.globalAlpha=1;hmNotes(x+5,y-3,t,'#ffd166')}}
// Head of Support: a music box with a little dancer, on the mantel
function hmMusicBox(t){const on=hmOn('head'),x=219,y=60;
  R(x,y,14,6,'#7a2a3a');R(x,y,14,1,'#a84a5a');R(x+1,y+2,12,1,'#f0c64a');R(x,y-6,14,1,'#5a1a2a');R(x+1,y-6,12,1,'#7a2a3a');   // open lid
  const sp=on?Math.floor(t*6)%2:0;R(x+6,y-4,2,4,'#ffd1e6');R(x+5+sp,y-3,4-sp*2,1,'#ffd1e6');R(x+6,y-5,2,1,'#f2c9a0');
  if(on)hmNotes(x+9,y-8,t,'#ffd1e6')}
const HMDRAW={gs:hmBoombox,ai:hmSpeaker,rep:hmGramophone,mgr:hmRadio,head:hmMusicBox};
const HMBOX={dog:[206,112,230,140],gs:[126,74,148,91],ai:[131,72,146,91],rep:[120,66,144,91],mgr:[126,78,148,91],head:[217,52,235,67]};
// hook the objects into each room's background and clicks (first in the list, so they win over the window / the fireplace lights)
for(const [hid,fn] of Object.entries(HMDRAW)){const D=ROOMDEF[hid];if(!D)continue;const ob=D.bg;D.bg=(h,t)=>{ob(h,t);fn(t)};
  if(D.clicks)D.clicks.unshift({box:HMBOX[hid],on:()=>hmTap(hid)})}
