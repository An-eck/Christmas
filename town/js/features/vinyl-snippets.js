/* CX room: the vinyl records above the door. Each click plays an ~8 s snippet, cycling through three moods:
   1) slow, dreamy "sad girl" cinema-pop in the spirit of Lana Del Rey, 2) bright, catchy pop in the spirit of Taylor Swift,
   3) lo-fi. All three are ORIGINAL melodies and chords synthesised with Web Audio — no real songs are reproduced.
   Everything here is prefixed vn/VN (classic scripts share one global scope). */
'use strict';
const VN={k:0,i:-1,mode:-1,t0:0,end:0,bus:null};
const VNREC=[20,32,44];                                     // centres of the three records on the wall (x), v=.19
const VNMODES=[
  {title:'🎵 «Голлівудський смуток» — у дусі Лани Дель Рей',lab:['#8a1c2c','#f2c9a0'],note:'#ffb3b8',dur:8.2},
  {title:'🎵 «Ера CX (Taylor’s Version)» — у дусі Тейлор Свіфт',lab:['#b388ff','#ffe3ff'],note:'#e9d5ff',dur:8.6},
  {title:'🎵 lo-fi «Нічна зміна» ☕',lab:['#3f7f6a','#c8f5d4'],note:'#ffd166',dur:9.5}];
const vnHz=m=>440*Math.pow(2,(m-69)/12);
function vnRecHit(x,y){for(let i=0;i<3;i++){const xc=VNREC[i],c=wy(xc,.19);if(Math.abs(x-xc)<=7&&Math.abs(y-c)<=10)return i}return -1}
function vnStop(){if(VN.bus){const g=VN.bus,t=SND.ctx.currentTime;try{g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.25)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},400)}VN.bus=null;VN.end=0;SND.snip=false}
// a bus with a soft echo (a stand-in for reverb)
function vnBus(echo,fb,lp){const C=SND.ctx,g=C.createGain(),d=C.createDelay(1),f=C.createGain(),l=C.createBiquadFilter();g.gain.value=1;d.delayTime.value=echo;f.gain.value=fb;l.type='lowpass';l.frequency.value=lp;
  g.connect(SND.master);g.connect(d);d.connect(l);l.connect(f);f.connect(d);l.connect(SND.master);return g}
function vnNote(bus,m,t,len,{type='triangle',vol=.08,a=.01,vib=0,detune=0,lp=0}={}){const C=SND.ctx,o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.value=vnHz(m);o.detune.value=detune;
  let out=o;if(lp){const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);out=f}
  if(vib){const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5;lg.gain.value=vib;l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+len+.6)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setTargetAtTime(0,t+len,len>1?.35:.08);out.connect(g);g.connect(bus);o.start(t);o.stop(t+len+1.4)}
function vnKick(bus,t,v=.3){const C=SND.ctx,o=C.createOscillator(),g=C.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.2);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.3)}
function vnNoise(bus,t,len,vol,type,freq){const C=SND.ctx,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=SND.noise;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random());s.stop(t+len+.05)}
/* 1) slow & dreamy, D minor, 70 bpm: string pad, low breathy lead with vibrato, deep kick, a snap drowned in echo */
function vnDreamy(t0){const bus=vnBus(.43,.42,1800),b=60/70,ch=[[50,53,57],[46,50,53,57],[53,57,60],[48,52,55]];
  ch.forEach((c,i)=>{const t=t0+i*2*b;c.forEach(m=>{vnNote(bus,m,t,2*b,{type:'sawtooth',vol:.025,a:.5,detune:-7,lp:900});vnNote(bus,m,t,2*b,{type:'sawtooth',vol:.025,a:.5,detune:7,lp:900})});vnNote(bus,c[0]-12,t,2*b,{type:'sine',vol:.12,a:.05});vnKick(bus,t,.28);vnNoise(bus,t+b,.12,.09,'bandpass',1800)});
  [[0,69,1.5],[1.5,67,.5],[2,65,1],[3,62,1],[4,69,.75],[4.75,72,.75],[5.5,69,.5],[6,67,2.6]].forEach(([s,m,l])=>vnNote(bus,m,t0+s*b,l*b,{type:'triangle',vol:.11,a:.06,vib:14}));
  return bus}
/* 2) bright & catchy, C major, 116 bpm: plucky arpeggios, pumping bass, claps on 2 & 4, an original hook */
function vnBright(t0){const bus=vnBus(.26,.22,4000),b=60/116,ch=[[60,64,67],[59,62,67],[57,60,64],[57,60,65]];
  ch.forEach((c,i)=>{const t=t0+i*4*b;for(let e=0;e<8;e++){const tt=t+e*b/2;vnNote(bus,c[e%3]+12,tt,b*.4,{type:'square',vol:.03,lp:2600});vnNote(bus,c[0]-24+(e%2?12:0),tt,b*.45,{type:'triangle',vol:.1});vnNoise(bus,tt,.04,.03,'highpass',8000)}
    for(let q=0;q<4;q++){vnKick(bus,t+q*b,.26);if(q%2)vnNoise(bus,t+q*b,.14,.16,'bandpass',1500)}});
  [[0,76,.5],[.5,76,.5],[1,79,.5],[1.5,76,.5],[2,74,1],[3,72,1],[4,74,.5],[4.5,74,.5],[5,71,.5],[5.5,74,.5],[6,79,1.5],[8,72,.5],[8.5,72,.5],[9,76,.5],[9.5,72,.5],[10,71,1],[11,69,1],
   [12,69,.5],[12.5,72,.5],[13,77,.5],[13.5,76,.5],[14,74,.5],[14.5,72,.5],[15,72,1.2]].forEach(([s,m,l])=>{vnNote(bus,m,t0+s*b,l*b*.9,{type:'square',vol:.045,lp:3200});vnNote(bus,m+12,t0+s*b,l*b*.9,{type:'sine',vol:.03})});
  return bus}
/* 3) lo-fi: jazzy 7th chords, soft melody, boom-bap, vinyl crackle */
function vnLofi(t0){const bus=vnBus(.3,.25,1500),b=60/72,ch=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]];
  for(let i=0;i<4;i++){const t=t0+i*3*b,c=ch[i];c.forEach(m=>vnNote(bus,m,t,3*b,{type:'triangle',vol:.045,a:.02,lp:1400}));vnNote(bus,c[0]-12,t,3*b,{type:'sine',vol:.1});
    for(let q=0;q<3;q++){const tt=t+q*b;if(q!==1)vnKick(bus,tt+(q===2?b/2:0),.24);else vnNoise(bus,tt,.14,.08,'bandpass',220);vnNoise(bus,tt+b/2,.03,.025,'highpass',7000)}}
  [[1,72,.5],[1.5,69,.5],[2,67,1],[4,71,.5],[4.5,67,1.5],[7,69,.5],[7.5,65,.5],[8,64,1],[10,67,2]].forEach(([s,m,l])=>vnNote(bus,m,t0+s*b,l*b,{type:'sine',vol:.07,a:.02}));
  for(let k=0;k<70;k++)vnNoise(bus,t0+Math.random()*9.5,.02,.012+Math.random()*.012,'highpass',3000);
  return bus}
function vnPlay(i){if(!SND.on)setSound(true);if(!SND.ctx)return;vnStop();
  const m=VN.k%3;VN.k++;VN.i=i;VN.mode=m;VN.t0=T;VN.end=T+VNMODES[m].dur;SND.snip=true;stopMusic();
  const C=SND.ctx,t0=C.currentTime+.08,bus=[vnDreamy,vnBright,vnLofi][m](t0);
  // the whole snippet fades out at its end (and can be cut short by the next click)
  bus.gain.setValueAtTime(1,t0+VNMODES[m].dur-1.2);bus.gain.linearRampToValueAtTime(0,t0+VNMODES[m].dur);VN.bus=bus;
  const xc=VNREC[i];say(VNMODES[m].title,xc+60,wy(xc,.19)-16);
  if(m===1){const tl=ROOM&&ROOM.list.find(q=>q.a.name==='Taylor'&&!q.out);if(tl)setTimeout(()=>{if(VN.mode===1&&VN.end>T)speak('taylor','Це ж моя ера! ✨',tl.x,tl.y-44,2.4)},1600)}}
function vnTick(){if(VN.end&&(T>VN.end||mode!=='inside'||!cur||cur.id!=='qc'||!SND.on))vnStop()}
// drawn over the record that is playing: it spins (the shine streak turns), its label takes the mood's colours, notes float up
function vnPlaying(i){return VN.end>T&&VN.i===i}
function vnNotes(t){if(!(VN.end>T))return;const xc=VNREC[VN.i],c=wy(xc,.19),col=VNMODES[VN.mode].note,fade=cl((VN.end-T)/1,0,1);
  for(let k=0;k<3;k++){const ph=(t*.55+k/3)%1;S.globalAlpha=(1-ph)*fade;const nx=Math.round(xc+8+k*4+Math.sin(ph*6+k)*3),ny=Math.round(c-6-ph*22);R(nx,ny,2,2,col);R(nx+2,ny-4,1,5,col);if(VN.mode===1&&k===1)R(nx+3,ny-4,2,1,col);S.globalAlpha=1}}
