/* CX room: the vinyl records above the door, the record player and the speaker. Each click plays a snippet, cycling through
   three moods (~20 s, ~20 s, ~9.5 s on Christmas bells):
   1) «Diet Pepsa» — the owner's own track, a nod to Bobert's Pepsi Zero (audio/diet-pepsa.mp3, first 40 s), 2) «Ехо CX» — the owner's
   own track (audio/echo-cx.mp3, first 40 s), 3) lo-fi on Christmas bells (original, synthesised).
   Everything here is prefixed vn/VN (classic scripts share one global scope). */
'use strict';
const VN={k:0,i:-1,mode:-1,t0:0,end:0,bus:null};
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
/* ---- shared bits for the two longer "in the style of" pieces ---- */
// a bus with a real (synthetic) room reverb: a decaying noise impulse in a convolver
function vnHall(len=2.8,wet=.5,lp=6000){const C=SND.ctx,g=C.createGain(),cv=C.createConvolver(),w=C.createGain(),l=C.createBiquadFilter(),n=Math.floor(C.sampleRate*len),ir=C.createBuffer(2,n,C.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}cv.buffer=ir;w.gain.value=wet;l.type='lowpass';l.frequency.value=lp;
  g.connect(SND.master);g.connect(l);l.connect(cv);cv.connect(w);w.connect(SND.master);return g}
// a sung-like lead: saw through a vowel band-pass + a sine body, vibrato that blooms, a little slide into the note
function vnVoice(bus,m,t,len,{vol=.06,from=null,vow=900,vib=16}={}){const C=SND.ctx,f=vnHz(m),o=C.createOscillator(),s=C.createOscillator(),bp=C.createBiquadFilter(),bp2=C.createBiquadFilter(),g=C.createGain(),l=C.createOscillator(),lg=C.createGain();
  o.type='sawtooth';s.type='sine';bp.type='bandpass';bp.frequency.value=vow;bp.Q.value=2.2;bp2.type='bandpass';bp2.frequency.value=vow*2.6;bp2.Q.value=3;
  const f0=from!=null?vnHz(from):f*.985;for(const x of [o,s]){x.frequency.setValueAtTime(f0,t);x.frequency.exponentialRampToValueAtTime(f,t+.09)}
  l.frequency.value=5.3;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(vib,t+Math.min(.6,len*.6));l.connect(lg);lg.connect(o.detune);lg.connect(s.detune);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.07);g.gain.setValueAtTime(vol,t+Math.max(.08,len-.12));g.gain.linearRampToValueAtTime(0,t+len+.18);
  const sg=C.createGain();sg.gain.value=.55;o.connect(bp);o.connect(bp2);bp.connect(g);bp2.connect(g);s.connect(sg);sg.connect(g);g.connect(bus);
  for(const x of [o,s,l]){x.start(t);x.stop(t+len+.3)}}
function vnSnare(bus,t,v=.18,tone=190){vnNoise(bus,t,.18,v,'bandpass',1900);const C=SND.ctx,o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(tone,t);o.frequency.exponentialRampToValueAtTime(tone*.7,t+.1);g.gain.setValueAtTime(v*.8,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.15)}
function vnPluck(bus,m,t,len,{vol=.05,type='triangle',bright=3000}={}){const C=SND.ctx,o=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain();o.type=type;o.frequency.value=vnHz(m);f.type='lowpass';
  f.frequency.setValueAtTime(bright,t);f.frequency.exponentialRampToValueAtTime(300,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(f);f.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.05)}
/* 1) In the style of Lana Del Rey (~19 s): slow (66 bpm), C minor, cinematic strings swelling in, harp arpeggios, a trip-hop beat
   with a huge reverbed snare, a tremolo guitar, and a low, breathy alto lead with a wide vibrato, sliding into its notes.
   Original melody and chords (i–VI–III–VII), no real song is quoted. */
function vnLana(t0){const bus=vnHall(3.4,.6,5000),b=60/66,ch=[[48,51,55],[44,48,51],[51,55,58],[46,50,53],[48,51,55]];
  ch.forEach((c,i)=>{const t=t0+i*4*b,L=i===4?5*b:4*b;
    c.forEach(m=>{for(const d of [-9,0,9])vnNote(bus,m+12,t,L,{type:'sawtooth',vol:.011,a:1.2,detune:d,lp:1500})});        // string section
    vnNote(bus,c[0]+24,t+2*b,2*b,{type:'sawtooth',vol:.008,a:.7,vib:10,lp:2600});                                              // a high violin line
    vnNote(bus,c[0]-12,t,L,{type:'sine',vol:.11,a:.15});                                                                       // low bass
    [0,1,2,1,0,1,2,3].forEach((k,j)=>{const m=k<3?c[k]+24:c[0]+36;vnPluck(bus,m,t+j*b/2,1.2,{vol:.035,bright:4200})});          // harp
    if(i>=1){// tremolo guitar on the root and fifth
      const C=SND.ctx;for(const m of [c[0]+12,c[2]+12]){const o=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain(),tr=C.createOscillator(),tg=C.createGain();o.type='square';o.frequency.value=vnHz(m);f.type='lowpass';f.frequency.value=1100;
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.012,t+.1);g.gain.setValueAtTime(.012,t+L-.3);g.gain.linearRampToValueAtTime(0,t+L);tr.frequency.value=6.5;tg.gain.value=.01;tr.connect(tg);tg.connect(g.gain);
        o.connect(f);f.connect(g);g.connect(bus);for(const x of [o,tr]){x.start(t);x.stop(t+L+.1)}}
      for(let q=0;q<4;q++){const tt=t+q*b;if(q===0||q===2&&i%2)vnKick(bus,tt,.3);if(q===1)vnKick(bus,tt+b/2,.2);if(q===2)vnSnare(bus,tt,.2,180);vnNoise(bus,tt,.05,.018,'highpass',7000);vnNoise(bus,tt+b/2,.04,.012,'highpass',7000)}}});
  // the lead: low, unhurried, falling phrases
  [[4,72,1.5,70],[5.5,70,.5],[6,68,1],[7,63,1],[8,67,1.5,65],[9.5,65,.5],[10,63,1.5],[12,65,1,62],[13,62,.5],[13.5,63,.5],[14,65,2,63],[16,67,1],[17,63,1],[18,60,2.6,62]]
    .forEach(([s,m,l,fr])=>vnVoice(bus,m-12,t0+s*b,l*b,{vol:.07,from:fr!=null?fr-12:null,vow:780,vib:22}));
  return bus}
/* 2) In the style of Taylor Swift (~20 s): bright synth-pop (122 bpm), C major, I–V–vi–IV, pulsing synth arpeggios and an eighth-note
   synth bass that ducks under the kick, finger snaps in the intro, claps on 2 and 4, a chatty syncopated verse hook and a
   bigger chorus an octave up with a harmony. Original melody, no real song is quoted. */
function vnSwift(t0){const bus=vnHall(1.6,.28,7000),b=60/122,ch=[[60,64,67],[55,59,62],[57,60,64],[53,57,60]];
  for(let bar=0;bar<10;bar++){const c=ch[bar%4],t=t0+bar*4*b,chorus=bar>=6,intro=bar<2;
    for(let e=0;e<8;e++){const tt=t+e*b/2;vnPluck(bus,c[[0,1,2,1][e%4]]+12+(chorus&&e%4===2?12:0),tt,.28,{vol:.045,type:'sawtooth',bright:intro?1800:3400});    // synth arpeggio
      if(!intro){const C=SND.ctx,o=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain();o.type='sawtooth';o.frequency.value=vnHz(c[0]-24+(e%2?12:0));f.type='lowpass';f.frequency.value=700;   // pumping bass
        g.gain.setValueAtTime(.0001,tt);g.gain.linearRampToValueAtTime(.07,tt+b*.22);g.gain.linearRampToValueAtTime(.0001,tt+b*.48);o.connect(f);f.connect(g);g.connect(bus);o.start(tt);o.stop(tt+b*.5)}
      vnNoise(bus,tt,.03,intro?.01:.02,'highpass',8500)}
    c.forEach(m=>vnNote(bus,m+12,t,4*b,{type:'triangle',vol:chorus?.02:.012,a:.3,lp:2500}));                                   // pad
    for(let q=0;q<4;q++){const tt=t+q*b;if(intro){if(q%2)vnNoise(bus,tt,.06,.12,'bandpass',2600)}                                // snaps
      else{if(chorus||q%2===0)vnKick(bus,tt,.3);if(q%2){vnSnare(bus,tt,.16,220);vnNoise(bus,tt+.01,.12,.12,'bandpass',1400)}}}}       // claps
  const H=[[8,76,.5],[8.5,76,.5],[9,74,.25],[9.25,72,.75],[10,76,.5],[10.5,79,1],[11.5,76,.5],[12,74,.5],[12.5,74,.5],[13,71,.5],[13.5,74,.5],[14,67,1.5],[15.5,69,.5],
    [16,72,.5],[16.5,72,.5],[17,71,.25],[17.25,69,.75],[18,72,.5],[18.5,76,1],[19.5,74,.5],[20,72,.5],[20.5,69,.5],[21,72,.5],[21.5,74,.5],[22,72,2]];
  const CH=[[24,79,.75],[24.75,79,.25],[25,76,.5],[25.5,79,.5],[26,81,1],[27,79,1],[28,79,.5],[28.5,74,.5],[29,79,.5],[29.5,81,.5],[30,83,.5],[30.5,81,.5],[31,79,1],
    [32,76,.5],[32.5,79,.5],[33,81,1],[34,79,.5],[34.5,76,.5],[35,74,1],[36,72,3]];
  for(const [s,m,l] of H)vnVoice(bus,m-12,t0+s*b,l*b*.92,{vol:.095,vow:1300,vib:8});
  for(const [s,m,l] of CH){vnVoice(bus,m-12,t0+s*b,l*b*.92,{vol:.1,vow:1400,vib:9});vnVoice(bus,m-15,t0+s*b,l*b*.92,{vol:.045,vow:1200,vib:9})}
  return bus}
function vnPlay(i){if(!SND.on)setSound(true);if(!SND.ctx)return;vnStop();
  const m=VN.k%3;VN.k++;VN.i=i;VN.mode=m;VN.t0=T;VN.end=T+VNMODES[m].dur;SND.snip=true;stopMusic();
  if(VNMODES[m].file){// a recorded track (the owner's own music): a plain <audio>, which also works when the page is opened from file://
    const f=VNMODES[m].file,els=VN.els||(VN.els={}),el=els[f]||(els[f]=new Audio(f));el.pause();el.currentTime=0;el.volume=.85;el.play().catch(()=>{});VN.el=el;VN.bus=null}
  else{
  const C=SND.ctx,t0=C.currentTime+.08,bus=[vnLana,vnSwift,vnLofi][m](t0);
  // the whole snippet fades out at its end (and can be cut short by the next click)
  bus.gain.setValueAtTime(1,t0+VNMODES[m].dur-1.2);bus.gain.linearRampToValueAtTime(0,t0+VNMODES[m].dur);VN.bus=bus}
  const at=typeof i==='number'?{x:VNREC[i]+60,y:wy(VNREC[i],.19)-16}:i==='tt'?{x:70,y:118}:{x:260,y:88};say(VNMODES[m].title,at.x,at.y);
  if(m===1){const tl=ROOM&&ROOM.list.find(q=>q.a.name==='Taylor'&&!q.out);if(tl)setTimeout(()=>{if(VN.mode===1&&VN.end>T)speak('taylor','Це ж моя ера! ✨',tl.x,tl.y-44,2.4)},1600)}}
function vnTick(){if(VN.end&&(T>VN.end||mode!=='inside'||!cur||cur.id!=='qc'||!SND.on))vnStop()}
// drawn over the record that is playing: it spins (the shine streak turns), its label takes the mood's colours, notes float up
function vnPlaying(i){return VN.end>T&&VN.i===i}
const vnAny=()=>VN.end>T;
function vnNotes(t){if(!(VN.end>T)||typeof VN.i!=='number')return;const xc=VNREC[VN.i],c=wy(xc,.19),col=VNMODES[VN.mode].note,fade=cl((VN.end-T)/1,0,1);
  for(let k=0;k<3;k++){const ph=(t*.55+k/3)%1;S.globalAlpha=(1-ph)*fade;const nx=Math.round(xc+8+k*4+Math.sin(ph*6+k)*3),ny=Math.round(c-6-ph*22);R(nx,ny,2,2,col);R(nx+2,ny-4,1,5,col);if(VN.mode===1&&k===1)R(nx+3,ny-4,2,1,col);S.globalAlpha=1}}
