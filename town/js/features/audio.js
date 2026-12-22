/* Sound: everything is synthesised with the Web Audio API (no audio files). Off until the visitor turns it on. */
'use strict';
const SND={on:false,ctx:null,master:null,amb:null,ambKind:'',music:null,lastCrunch:0};
function sndInit(){if(SND.ctx)return;const C=new (window.AudioContext||window.webkitAudioContext)();SND.ctx=C;SND.master=C.createGain();SND.master.gain.value=.55;SND.master.connect(C.destination);
  const len=C.sampleRate*2,b=C.createBuffer(1,len,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;SND.noise=b}
function setSound(on){SND.on=on;if(on){sndInit();SND.ctx.resume()}else{stopAmbient();stopMusic()}
  const b=document.getElementById('snd');if(b){b.textContent=on?'🔊':'🔇';b.setAttribute('aria-pressed',on);b.title=on?'Вимкнути звук':'Увімкнути звук'}}
const now=()=>SND.ctx.currentTime;
function env(g,t0,a,peak,d){g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(peak,t0+a);g.gain.exponentialRampToValueAtTime(.0001,t0+a+d)}
function tone(freq,dur,type='sine',vol=.2,when=0,dest){if(!SND.on)return;const C=SND.ctx,t0=now()+when,o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.value=freq;env(g,t0,.01,vol,dur);o.connect(g);g.connect(dest||SND.master);o.start(t0);o.stop(t0+dur+.05);return o}
function noise(dur,vol,fType,freq,q=1,when=0,dest){if(!SND.on)return;const C=SND.ctx,t0=now()+when,s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=SND.noise;s.loop=true;f.type=fType;f.frequency.value=freq;f.Q.value=q;env(g,t0,.005,vol,dur);s.connect(f);f.connect(g);g.connect(dest||SND.master);s.start(t0,Math.random());s.stop(t0+dur+.05)}
/* one-shots */
const sfx={
  click(){tone(900,.05,'square',.06)},
  bark(){if(!SND.on)return;const C=SND.ctx;for(const w of [0,.18]){const t0=now()+w,o=C.createOscillator(),g=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(520,t0);o.frequency.exponentialRampToValueAtTime(240,t0+.12);env(g,t0,.005,.18,.13);const f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=900;o.connect(f);f.connect(g);g.connect(SND.master);o.start(t0);o.stop(t0+.2)}},
  pop(){tone(660,.08,'triangle',.18);tone(990,.1,'triangle',.15,.06);noise(.25,.08,'highpass',3000,1,.05)},
  chime(){[1319,1568,1976,2637].forEach((f,i)=>tone(f,.6,'sine',.09,i*.07))},
  whoosh(){noise(1.2,.12,'bandpass',600,.7)},
  hello(){tone(523,.08,'triangle',.1);tone(659,.12,'triangle',.1,.08)},
  crunch(){const t=performance.now();if(t-SND.lastCrunch<260)return;SND.lastCrunch=t;noise(.07,.05,'bandpass',1800+Math.random()*900,2)}};
/* ambience: soft wind outside, crackling fire in cabin rooms */
function stopAmbient(){if(SND.amb){clearInterval(SND.amb.iv);try{SND.amb.src&&SND.amb.src.stop()}catch(e){}SND.amb=null;SND.ambKind=''}}
function setAmbient(kind){if(!SND.on||SND.ambKind===kind)return;stopAmbient();SND.ambKind=kind;const C=SND.ctx;
  if(kind==='wind'){const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain(),lfo=C.createOscillator(),lg=C.createGain();s.buffer=SND.noise;s.loop=true;f.type='lowpass';f.frequency.value=420;g.gain.value=.035;lfo.frequency.value=.12;lg.gain.value=180;lfo.connect(lg);lg.connect(f.frequency);s.connect(f);f.connect(g);g.connect(SND.master);s.start();lfo.start();SND.amb={src:s,iv:0}}
  else if(kind==='fire')SND.amb=fireAmbient(C)}
/* a log fire: a soft low roar that breathes, plus crackles at random moments (not on a grid) — mostly tiny ticks, sometimes a little cluster,
   now and then a louder pop or a short sizzle. Every crackle is different (filter, length, loudness). Kept quiet under everything else. */
function fireAmbient(C){const bus=C.createGain();bus.gain.value=1.8;bus.connect(SND.master);
  const bed=C.createBufferSource(),lp=C.createBiquadFilter(),bg=C.createGain(),l1=C.createOscillator(),l1g=C.createGain(),l2=C.createOscillator(),l2g=C.createGain();
  bed.buffer=SND.noise;bed.loop=true;lp.type='lowpass';lp.frequency.value=520;lp.Q.value=.4;bg.gain.value=.016;
  l1.frequency.value=.17;l1g.gain.value=.006;l2.frequency.value=.061;l2g.gain.value=.004;l1.connect(l1g);l1g.connect(bg.gain);l2.connect(l2g);l2g.connect(bg.gain);
  bed.connect(lp);lp.connect(bg);bg.connect(bus);bed.start(0,Math.random());l1.start();l2.start();
  const tick=(t,f,q,len,vol)=>{const s=C.createBufferSource(),b=C.createBiquadFilter(),g=C.createGain();s.buffer=SND.noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.0015);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b);b.connect(g);g.connect(bus);s.start(t,Math.random()*1.5);s.stop(t+len+.02)};
  let next=C.currentTime+.1;
  const sched=()=>{while(next<C.currentTime+.3){const r=Math.random();
      if(r<.07){const n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++)tick(next+i*(.012+Math.random()*.03),1800+Math.random()*4500,1+Math.random()*2,.006+Math.random()*.01,.02+Math.random()*.03)}   // a cluster
      else if(r<.11){tick(next,700+Math.random()*500,1.2,.03+Math.random()*.02,.045+Math.random()*.02);tick(next+.004,3000+Math.random()*2000,1,.012,.02)}            // a pop
      else if(r<.13){const s=C.createBufferSource(),h=C.createBiquadFilter(),g=C.createGain(),d=.25+Math.random()*.35;s.buffer=SND.noise;h.type='highpass';h.frequency.value=5000;   // a short sizzle
        g.gain.setValueAtTime(0,next);g.gain.linearRampToValueAtTime(.006,next+d*.3);g.gain.linearRampToValueAtTime(0,next+d);s.connect(h);h.connect(g);g.connect(bus);s.start(next,Math.random());s.stop(next+d+.02)}
      else{const v=Math.random();tick(next,1500+Math.random()*5000,.8+Math.random()*2.5,.003+Math.random()*.008,.006+v*v*.04)}                                     // a tiny tick
      next+=-Math.log(1-Math.random())*.16}};                                                                                                                    // random gaps (mean ~0.16 s)
  sched();return{iv:setInterval(sched,90),src:{stop(){try{bed.stop();l1.stop();l2.stop()}catch(e){}setTimeout(()=>bus.disconnect(),100)}}}}
/* lo-fi loop for the record player: mellow jazzy chords, soft kick + hat, vinyl crackle */
function stopMusic(){if(SND.music){clearInterval(SND.music.iv);SND.music=null}}
function startMusic(){if(!SND.on||SND.music)return;const C=SND.ctx,bus=C.createGain(),lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;bus.gain.value=.5;bus.connect(lp);lp.connect(SND.master);
  const CH=[[174.6,220,261.6,329.6],[164.8,196,246.9,293.7],[146.8,174.6,220,261.6],[130.8,164.8,196,246.9]],beat=60/72;let n=0,next=now()+.1;
  const sched=()=>{while(next<now()+.6){const bar=Math.floor(n/8)%4,st=n%8,t0=next-now();
      if(st===0)CH[bar].forEach(f=>tone(f,beat*4,'triangle',.05,t0,bus));
      if(st===4)CH[bar].slice(1).forEach(f=>tone(f*2,beat*1.5,'sine',.025,t0,bus));
      if(st%4===0){const o=C.createOscillator(),g=C.createGain(),tt=next;o.frequency.setValueAtTime(120,tt);o.frequency.exponentialRampToValueAtTime(45,tt+.18);env(g,tt,.003,.25,.2);o.connect(g);g.connect(bus);o.start(tt);o.stop(tt+.25)}
      if(st%4===2)noise(.12,.06,'bandpass',200,1,t0,bus);
      if(st%2===1)noise(.03,.03,'highpass',7000,1,t0,bus);
      if(Math.random()<.5)noise(.02,.015,'highpass',3000,1,t0+Math.random()*beat/2,bus);
      n++;next+=beat/2}};
  sched();SND.music={iv:setInterval(sched,150)}}
/* called every frame by the main loop: keeps ambience in sync with what is on screen */
function audioTick(){if(typeof vnTick==='function')vnTick();if(!SND.on)return;
  if(mode==='town'||mode==='in')setAmbient('wind');else if(cur&&(!ROOMDEF[cur.id]||ROOMDEF[cur.id].fire))setAmbient('fire');else stopAmbient();
  const fx=cur?fxOf(cur.id):null;if(mode==='inside'&&fx&&fx.music&&!SND.snip)startMusic();else stopMusic();
  if(mode==='town'&&Math.random()<.06){const w=AGENTS.filter(a=>a.state==='out'&&a.cur&&a.cur.k==='walk');if(w.length)sfx.crunch()}}
/* snowballs (22.12, owner: more natural): a soft airy swish when thrown; on impact a dull low "pff" thump, a scatter of tiny
   granular crunches (packed snow breaking apart) and a short powdery hiss — every throw a little different. kind: 'body' | 'ground' | 'glass' */
const snowSnd={last:0,
  throw(vol=1){if(!SND.on)return;const C=SND.ctx,t=now(),s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain(),d=.16+Math.random()*.08;s.buffer=SND.noise;f.type='bandpass';f.Q.value=1.2;
    f.frequency.setValueAtTime(500+Math.random()*200,t);f.frequency.exponentialRampToValueAtTime(1400+Math.random()*500,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035*vol,t+d*.4);g.gain.linearRampToValueAtTime(0,t+d);
    s.connect(f);f.connect(g);g.connect(SND.master);s.start(t,Math.random()*1.5);s.stop(t+d+.02)},
  hit(kind='body',vol=1){if(!SND.on)return;const n=performance.now();if(n-snowSnd.last<40)return;snowSnd.last=n;const C=SND.ctx,t=now();
    const burst=(at,type,freq,q,len,v)=>{const s=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();s.buffer=SND.noise;f.type=type;f.frequency.value=freq;f.Q.value=q;
      g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.003);g.gain.exponentialRampToValueAtTime(.0001,at+len);s.connect(f);f.connect(g);g.connect(SND.master);s.start(at,Math.random()*1.5);s.stop(at+len+.02)};
    const k=vol*(kind==='ground'?.7:1);
    burst(t,'lowpass',kind==='glass'?420:240+Math.random()*80,.7,kind==='glass'?.07:.11,.22*k);                 // the dull thump
    const N=kind==='glass'?4:6+Math.floor(Math.random()*4);for(let i=0;i<N;i++)burst(t+.004+Math.random()*.06,'bandpass',1400+Math.random()*2600,1.5+Math.random()*2,.008+Math.random()*.018,(.05+Math.random()*.05)*k*(1-i/(N+2)));   // crunchy grains
    burst(t+.01,'highpass',4500+Math.random()*1500,.6,.18+Math.random()*.1,.018*k)}};                    // powdery hiss
