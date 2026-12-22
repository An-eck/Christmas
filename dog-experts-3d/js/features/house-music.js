/* Christmas music in every house: each house has its own music object (CX keeps its records, see vinyl-snippets.js).
   A click plays the house's track (the next one when the house has several); a click while it plays stops it.
   The owner will send her own tracks: put the file in town/audio/ and add {title,file,dur} to the house's HMUSIC list.
   Until then each house plays a different public-domain carol on synthesised Christmas bells.
   Uses the same player as the CX records (VN, vnStop, vnTick in vinyl-snippets.js). Prefix hm/HM (one global scope). */
'use strict';
// carols: [beat, midi, length in beats]; chords: one root per bar (m = minor)
const HMCAROL={
  jingle:{bpm:150,bar:4,ch:['C','C','C','C','F','C','G','G','C','C','C','C','F','C','G','C'],
    mel:[[0,76,1],[1,76,1],[2,76,2],[4,76,1],[5,76,1],[6,76,2],[8,76,1],[9,79,1],[10,72,1.5],[11.5,74,.5],[12,76,4],[16,77,1],[17,77,1],[18,77,1.5],[19.5,77,.5],[20,77,1],[21,76,1],[22,76,1],[23,76,.5],[23.5,76,.5],
      [24,76,1],[25,74,1],[26,74,1],[27,76,1],[28,74,2],[30,79,2],[32,76,1],[33,76,1],[34,76,2],[36,76,1],[37,76,1],[38,76,2],[40,76,1],[41,79,1],[42,72,1.5],[43.5,74,.5],[44,76,4],
      [48,77,1],[49,77,1],[50,77,1],[51,77,1],[52,77,1],[53,76,1],[54,76,1],[55,76,.5],[55.5,76,.5],[56,79,1],[57,79,1],[58,77,1],[59,74,1],[60,72,4]]},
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
  shchedryk:{bpm:110,bar:3,minor:1,ch:['Gm','Gm','Gm','Gm','Gm','Gm','Gm','Gm','Gm','Gm','Gm','Gm'],
    mel:(()=>{const m=[],mot=(b,p)=>{m.push([b,70+p,1],[b+1,69+p,.5],[b+1.5,70+p,.5],[b+2,67+p,1])};for(let i=0;i<4;i++)mot(i*3,0);for(let i=4;i<8;i++){const b=i*3;m.push([b,74,1],[b+1,72,.5],[b+1.5,74,.5],[b+2,70,1])}
      for(let i=8;i<12;i++)mot(i*3,0);return m})()}};
const HMROOT={C:48,'C#':49,D:50,E:52,F:53,G:55,A:57,B:59};
function hmChord(c){const minor=c.endsWith('m'),r=HMROOT[c.replace('m','')]||48;return[r,r+(minor?3:4),r+7]}
function hmCarol(name,t0,timbre){const C=HMCAROL[name],b=60/C.bpm,bus=vnBus(.3,.3,3800),pk=C.pick||0;
  C.ch.forEach((c,i)=>{const t=t0+(pk+i*C.bar)*b,tri=hmChord(c);vnNote(bus,tri[0]-12,t,C.bar*b,{type:'sine',vol:.085,a:.04});
    for(let q=0;q<C.bar;q++){vnCeleste(bus,tri[q%3]+12,t+q*b,.022,1);vnJingle(bus,t+q*b+(q%2?0:b/2),q===0?.03:.02)}});
  for(const [s,m,l] of C.mel){vnBell(bus,m+12,t0+s*b,l*b,timbre==='robot'?.05:.07,timbre==='music-box'?1:1.6);if(timbre==='robot')vnNote(bus,m,t0+s*b,l*b*.8,{type:'square',vol:.018,lp:2200});else vnBell(bus,m,t0+s*b,l*b,.03,1.4)}
  const end=Math.max(...C.mel.map(([s,,l])=>s+l));return{bus,dur:end*b+1.4}}
// the music object of each house: where it is, what it plays
const HMUSIC={
  dog:{at:[216,108],tracks:[{title:'🔔 «Jingle Bells» на дзвіночках',carol:'jingle'}]},
  gs:{at:[137,74],tracks:[{title:'🔔 «We Wish You a Merry Christmas» на дзвіночках',carol:'wewish'}]},
  ai:{at:[139,70],tracks:[{title:'🤖🔔 «Deck the Halls» (робо-версія)',carol:'deck',timbre:'robot'}]},
  rep:{at:[137,68],tracks:[{title:'🔔 «Silent Night» на дзвіночках',carol:'silent'}]},
  mgr:{at:[137,74],tracks:[{title:'🔔 «Joy to the World» на дзвіночках',carol:'joy'}]},
  head:{at:[226,48],tracks:[{title:'🔔 «Щедрик» — музична скринька',carol:'shchedryk',timbre:'music-box'}]}};
const HMK={};
const hmOn=hid=>VN.end>T&&VN.house===hid;
function hmPlay(hid){const H=HMUSIC[hid];if(!H)return;if(!SND.on)setSound(true);if(!SND.ctx)return;
  if(hmOn(hid)&&H.tracks.length===1){vnStop();sfx.click();return}           // a click while it plays: stop
  vnStop();const k=HMK[hid]||0;HMK[hid]=k+1;const tr=H.tracks[k%H.tracks.length];
  VN.house=hid;VN.mode=-1;VN.i=hid;VN.t0=T;SND.snip=true;stopMusic();if(hid==='dog')fxOf('dog').music=false;
  let dur=tr.dur||20;
  if(tr.file){const els=VN.els||(VN.els={}),el=els[tr.file]||(els[tr.file]=new Audio(tr.file));el.pause();el.currentTime=0;el.volume=.85;el.play().catch(()=>{});VN.el=el;VN.bus=null}
  else{const C=SND.ctx,t0=C.currentTime+.08,r=hmCarol(tr.carol,t0,tr.timbre);dur=r.dur;r.bus.gain.setValueAtTime(1,t0+dur-1.2);r.bus.gain.linearRampToValueAtTime(0,t0+dur);VN.bus=r.bus}
  VN.end=T+dur;say(tr.title,H.at[0],H.at[1]-12)}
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
  if(D.clicks)D.clicks.unshift({box:HMBOX[hid],on:()=>hmPlay(hid)})}
