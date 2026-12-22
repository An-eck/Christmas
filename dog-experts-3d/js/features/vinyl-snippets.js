/* CX room: the vinyl records above the door, the record player and the speaker. Each click plays a snippet, cycling through
   three moods (~20 s, ~20 s, ~9.5 s on Christmas bells):
   1) «Diet Pepsa» — the owner's own track, a nod to Bobert's Pepsi Zero (audio/diet-pepsa.mp3, first 40 s), 2) «Ехо CX» — the owner's
   own track (audio/echo-cx.mp3, first 40 s), 3) lo-fi on Christmas bells (original, synthesised).
   Everything here is prefixed vn/VN (classic scripts share one global scope). */
'use strict';
const VN={k:0,i:-1,mode:-1,t0:0,end:0,bus:null,house:'qc'};   // house: whose music is playing (CX records here, the other houses in house-music.js)
const VNREC=[20,32,44];                                     // centres of the three records on the wall (x), v=.19
const VNMODES=[
  {title:'🎵 «Diet Pepsa»',lab:['#8a1c2c','#f2c9a0'],note:'#ffb3b8',dur:40.2,file:'audio/diet-pepsa.mp3'},
  {title:'🎵 «Ехо CX»',lab:['#b388ff','#ffe3ff'],note:'#e9d5ff',dur:40.2,file:'audio/echo-cx.mp3'},
  {title:'🔔 lo-fi «Нічна зміна» на дзвіночках ☕',lab:['#3f7f6a','#c8f5d4'],note:'#ffd166',dur:9.5}];
const vnHz=m=>440*Math.pow(2,(m-69)/12);
function vnRecHit(x,y){for(let i=0;i<3;i++){const xc=VNREC[i],c=wy(xc,.19);if(Math.abs(x-xc)<=7&&Math.abs(y-c)<=10)return i}return -1}
function vnStop(){if(VN.el){const el=VN.el;let v=el.volume;const iv=setInterval(()=>{v-=.1;if(v<=0){clearInterval(iv);el.pause()}else el.volume=v},25)}VN.el=null;
  if(VN.bus){const g=VN.bus,t=SND.ctx.currentTime;try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.25)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},400)}VN.bus=null;VN.end=0;SND.snip=false}
// a bus with a soft echo (a stand-in for reverb)
function vnBus(echo,fb,lp){const C=SND.ctx,g=C.createGain(),d=C.createDelay(1),f=C.createGain(),l=C.createBiquadFilter();g.gain.value=1;d.delayTime.value=echo;f.gain.value=fb;l.type='lowpass';l.frequency.value=lp;
  g.connect(SND.master);g.connect(d);d.connect(l);l.connect(f);f.connect(d);l.connect(SND.master);return g}
function vnNote(bus,m,t,len,{type='triangle',vol=.08,a=.01,vib=0,detune=0,lp=0}={}){const C=SND.ctx,o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.value=vnHz(m);o.detune.value=detune;
  let out=o;if(lp){const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);out=f}
  if(vib){const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5;lg.gain.value=vib;l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+len+.6)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setTargetAtTime(0,t+len,len>1?.35:.08);out.connect(g);g.connect(bus);o.start(t);o.stop(t+len+1.4)}
function vnKick(bus,t,v=.3){const C=SND.ctx,o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.2);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.3)}
function vnNoise(bus,t,len,vol,type,freq){const C=SND.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=SND.noise;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random());s.stop(t+len+.05)}
/* Christmas bells: glockenspiel-like strike (slightly inharmonic partials, long ring), a softer celesta/music box, sleigh-bell jingles */
function vnBell(bus,m,t,len,vol=.06,ring=1.6){const C=SND.ctx,f0=vnHz(m);
  for(const [r,a] of [[1,1],[2,.42],[3.01,.2],[4.17,.11],[5.43,.06]]){const o=C.createOscillator(),g=C.createGain(),d=Math.max(.25,(ring+len*.3)/(1+r*.55));o.type='sine';o.frequency.value=f0*r;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.05)}}
function vnCeleste(bus,m,t,vol=.035,ring=1.1){const C=SND.ctx,f0=vnHz(m);
  for(const [r,a] of [[1,1],[2,.3],[4,.08]]){const o=C.createOscillator(),g=C.createGain(),d=ring/(1+r*.3);o.type=r===1?'triangle':'sine';o.frequency.value=f0*r;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*a,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.05)}}
function vnJingle(bus,t,vol=.05){for(const dt of [0,.012,.027])vnNoise(bus,t+dt,.07,vol*(1-dt*15),'bandpass',6500+Math.random()*2500)}
/* 3) lo-fi: jazzy 7th chords on a music box, a soft bell tune, a lazy beat and vinyl crackle */
function vnLofi(t0){const bus=vnBus(.3,.28,2200),b=60/72,ch=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]];
  for(let i=0;i<4;i++){const t=t0+i*3*b,c=ch[i];c.forEach((m,k)=>{vnCeleste(bus,m+12,t+k*.05,.025,2);vnCeleste(bus,m+12,t+1.5*b+k*.05,.015,1.4)});vnNote(bus,c[0]-12,t,3*b,{type:'sine',vol:.09});
    for(let q=0;q<3;q++){const tt=t+q*b;if(q!==1)vnKick(bus,tt+(q===2?b/2:0),.2);else vnNoise(bus,tt,.14,.07,'bandpass',220);vnJingle(bus,tt+b/2,.018)}}
  [[1,72,.5],[1.5,69,.5],[2,67,1],[4,71,.5],[4.5,67,1.5],[7,69,.5],[7.5,65,.5],[8,64,1],[10,67,2]].forEach(([s,m,l])=>vnBell(bus,m+12,t0+s*b,l*b,.055,1.8));
  for(let k=0;k<70;k++)vnNoise(bus,t0+Math.random()*9.5,.02,.012+Math.random()*.012,'highpass',3000);
  return bus}
function vnPlay(i){if(!SND.on)setSound(true);if(!SND.ctx)return;vnStop();
  const m=VN.k%3;VN.k++;VN.i=i;VN.mode=m;VN.house='qc';VN.t0=T;VN.end=T+VNMODES[m].dur;SND.snip=true;stopMusic();
  if(VNMODES[m].file){// a recorded track (the owner's own music): a plain <audio>, which also works when the page is opened from file://
    const f=VNMODES[m].file,els=VN.els||(VN.els={}),el=els[f]||(els[f]=new Audio(f));el.pause();el.currentTime=0;el.volume=.85;el.play().catch(()=>{});VN.el=el;VN.bus=null}
  else{
  const C=SND.ctx,t0=C.currentTime+.08,bus=vnLofi(t0);
  // the whole snippet fades out at its end (and can be cut short by the next click)
  bus.gain.setValueAtTime(1,t0+VNMODES[m].dur-1.2);bus.gain.linearRampToValueAtTime(0,t0+VNMODES[m].dur);VN.bus=bus}
  const at=typeof i==='number'?{x:VNREC[i]+60,y:wy(VNREC[i],.19)-16}:i==='tt'?{x:70,y:118}:{x:260,y:88};say(VNMODES[m].title,at.x,at.y);
  if(m===1){const tl=ROOM&&ROOM.list.find(q=>q.a.name==='Taylor'&&!q.out);if(tl)setTimeout(()=>{if(VN.mode===1&&VN.end>T)speak('taylor','Це ж моя ера! ✨',tl.x,tl.y-44,2.4)},1600)}}
function vnTick(){if(VN.end&&(T>VN.end||mode!=='inside'||!cur||cur.id!==VN.house||!SND.on))vnStop()}
// drawn over the record that is playing: it spins (the shine streak turns), its label takes the mood's colours, notes float up
function vnPlaying(i){return VN.end>T&&VN.house==='qc'&&VN.i===i}
const vnAny=()=>VN.end>T&&VN.house==='qc';
function vnNotes(t){if(!(VN.end>T)||VN.house!=='qc'||typeof VN.i!=='number')return;const xc=VNREC[VN.i],c=wy(xc,.19),col=VNMODES[VN.mode].note,fade=cl((VN.end-T)/1,0,1);
  for(let k=0;k<3;k++){const ph=(t*.55+k/3)%1;S.globalAlpha=(1-ph)*fade;const nx=Math.round(xc+8+k*4+Math.sin(ph*6+k)*3),ny=Math.round(c-6-ph*22);R(nx,ny,2,2,col);R(nx+2,ny-4,1,5,col);if(VN.mode===1&&k===1)R(nx+3,ny-4,2,1,col);S.globalAlpha=1}}
