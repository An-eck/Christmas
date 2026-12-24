/* Head of Support: Alina's studio microphone and the opera «Лакрімоза» (22.12, plan + storyboard approved by the owner).
   Room: a studio mic on a tripod in the bottom-left corner of the floor with a black acoustic screen behind it.
   1 tap on the mic: it wobbles; 2 taps: Alina walks to the mic, the house goes dark with a soft light on her, the camera flies in
   (ROOMDEF.head.cam → main.js) and a full-screen opera stage opens (ROOMDEF.head.closeup): a big theatre with golden curtains tied
   back, tapestries, a dark hall with guests in the stalls, Alina small and brightly lit at her mic, the village choir in two rows
   with folders of music. Timed to the owner's own recording (audio/lacrimosa.mp3, A. Razumovska): the light on Alina, the choir,
   the red PawChamp logo drifting in, glowing over the choir, inflating like a balloon through the build-up and bursting into fine
   glitter at 0:59.6. One click (ROOMDEF.head.camClick) = the other song, through the curtain (lacSwitch); two clicks or the end of the track end it.
   Uses the HR-scene helpers (rooms/hr-scenes.js: hsStart/hsEnd/hsE/hsSay/hsTap/hsBusy) so only one scene runs at a time.
   Pixel layer: 256×144 grid in a 512×288 canvas; light, the logo and the glitter are drawn smooth at screen resolution on top.
   Prefix op/LAC (one global scope). */
const LACMIC={x:106,y:207},LACSINGER={x:94,y:209};   // bottom-left corner, in front of the doorway
const LACT={spot:.3,choir:15.5,logo0:43,logo1:50,glow:43.5,infl0:49,pop:59.6,glit:20};   // the logo only comes in at the start of the build-up   // seconds of the track
const LAC_BACK=['Bobert','Teresa','Ave','Fred','Ashley','Taylor','Julie','Matthew','Borys'],LAC_FRONT=['Ashlyn','Lisa','Daimon','Dana','Sophia','Melissa','Sarah','Rose'],
  LAC_HALL=['Vitaliia','Nastya','Daryna','Anastasiia','Bohdan','Anna','April','Lily','Dean'];
const LAC={wob:-9,el:null,hide:false,can:null};
const lacAg=n=>AGENTS.find(a=>a.name===n);
const lacSc=()=>{const s=HS.sc;return s&&s.kind==='opera'?s:null};

/* ---------- the room: microphone and acoustic screen ---------- */
function lacScreen(){const X=76,B=196;for(let i=0;i<18;i++){const x=X+i,h=30-Math.abs(i-9)*.8;R(x,B-h,1,h,i%2?'#1a1a20':'#24242c')}for(let y=B-28;y<B;y+=3)R(X,y,18,1,'#2e2e38');
  R(X,B,18,2,'#111116');R(X+8,B+2,2,6,'#2a2a33');R(X+4,B+8,10,1,'#2a2a33')}
function lacMic(t){const {x,y}=LACMIC,w=T-LAC.wob<.6?Math.sin((T-LAC.wob)*30)*(1-(T-LAC.wob)/.6)*1.2:0,hx=x-7+w;
  S.globalAlpha=.25;R(x-8,y,16,1,'#000');S.globalAlpha=1;
  R(x-6,y-1,13,1,'#2a2a33');R(x-5,y-3,1,2,'#2a2a33');R(x+5,y-3,1,2,'#2a2a33');R(x,y-28,1,27,'#2a2a33');R(x,y-28,1,1,'#55556a');   // tripod and pole
  R(hx+3,y-29,x-hx-2,1,'#2a2a33');                                                                                               // boom towards the singer
  R(hx,y-31,4,10,'#c8ccd8');R(hx,y-30,4,7,'#4a4a58');R(hx-1,y-29,1,6,'#8a8a98');R(hx+4,y-29,1,6,'#8a8a98');R(hx,y-31,4,1,'#ffffff');   // the mic in its spider mount
  S.globalAlpha=.5;disc(Math.round(hx-4),y-27,3,'#3a3a48');S.globalAlpha=1;R(hx-2,y-27,2,1,'#2a2a33')}                             // pop filter
function lacMicClick(){hsTap('mic',()=>{LAC.wob=T;sfx.click();hsSay('mic','🎤',LACMIC.x-6,LACMIC.y-40,1.2)},()=>{
  if(lacSc())return;const al=hsE('Alina');
  if(!al){hsSay('mic','Аліни зараз немає вдома 🎤',LACMIC.x,LACMIC.y-40,2);return}
  if(hsBusy()){hsSay('mic','Студія зайнята — зачекай хвилинку 🎙️',LACMIC.x,LACMIC.y-40,2);return}
  lacStart(al)})}

/* ---------- the scene ---------- */
function lacStart(al){if(typeof vnStop==='function'&&VN.end&&VN.house==='head'){vnStop();if(typeof HMK!=='undefined')HMK.head=null}   // 24.12: the music box stops for the opera
  const fx=fxOf('head'),s=hsStart('opera',[al],{wasDark:!!fx.dark,cam0:0,u0:0,done:0,song:1,sw:null});fx.dark=true;
  al.hs.tx=LACSINGER.x;al.hs.ty=LACSINGER.y;al.hs.arr=false;al.hs.sp=58;al.hs.snap={x:LACSINGER.x,y:LACSINGER.y};
  al.hs.extra=(e,t)=>{if(e.hs&&e.hs.arr){const a=Math.sin(t*2)*.4;S.globalAlpha=.5;disc(e.x+6,e.y-15+a,1,'#fff1d6');S.globalAlpha=1}};
  s.cleanup=()=>{fxOf('head').dark=s.wasDark;lacMusic(0);lacHide(false)}}
function lacEnd(){const s=lacSc();if(!s||s.out)return;s.out=T;lacMusic(0,1.4)}
// the time inside the song: the track when it plays, otherwise the clock
function lacU(s){const el=LAC.el;if(el&&!el.paused&&el.currentTime>0)return el.currentTime;return s.u0?T-s.u0:0}
const LACSRC={1:'audio/lacrimosa.mp3',2:'audio/alina-christmas.mp3'};   // song 2: the owner's own track
function lacMusic(on,fade=.3){const el=LAC.el;if(!on){lacJingle(0);if(el){LAC.el=null;LAC.an=null;const v0=el.volume,t0=performance.now(),k=setInterval(()=>{const u=(performance.now()-t0)/(fade*1000);if(u>=1){clearInterval(k);el.pause();el.removeAttribute('src');el.load()}else el.volume=v0*(1-u)},40)}return}
  if(el||LAC.jg||!SND.on)return;const sc=lacSc(),src=LACSRC[sc?sc.song:1];if(!src){lacJingle(1);return}const a=new Audio(src);a.volume=.7;LAC.el=a;
  try{if(SND.ctx&&location.protocol!=='file:'){const src=SND.ctx.createMediaElementSource(a),an=SND.ctx.createAnalyser();an.fftSize=512;src.connect(an);an.connect(SND.ctx.destination);LAC.an=an;LAC.buf=new Uint8Array(an.fftSize)}}catch(e){LAC.an=null}const s=lacSc();const at=s&&s.u0?T-s.u0:0;
  const go=()=>{try{if(at>.5)a.currentTime=at}catch(e){}a.play().catch(()=>{})};if(at>.5&&a.readyState<1)a.addEventListener('loadedmetadata',go,{once:true});else go()}
// a festive synth jingle (original, 150 bpm: sleigh bells, a bouncy bass, a bright little tune) — a placeholder for song 2
function lacJingle(on){if(!on){if(LAC.jg){clearInterval(LAC.jg.iv);const b=LAC.jg.bus;LAC.jg=null;try{b.gain.linearRampToValueAtTime(0,SND.ctx.currentTime+.4);setTimeout(()=>{try{b.disconnect()}catch(e){}},900)}catch(e){}}return}
  if(LAC.jg||!SND.on||!SND.ctx)return;const C=SND.ctx,bus=C.createGain();bus.gain.value=0;bus.gain.linearRampToValueAtTime(.5,C.currentTime+.3);bus.connect(SND.master);
  const st=60/150/2,P=[0,5,7,5],MEL=[12,-1,16,-1,19,-1,16,14,12,-1,14,-1,11,-1,7,-1,9,-1,12,-1,16,-1,14,12,11,-1,12,-1,14,-1,-1,-1],hz=m=>440*Math.pow(2,(m-69)/12);let n=0,next=C.currentTime+.05;
  const sched=()=>{while(next<C.currentTime+.4){const w=next-C.currentTime,s8=n%8,bar=Math.floor(n/8)%4,r=60+P[bar];
      noise(.05,.03,'highpass',8000,.7,w,bus);if(s8%2===0)noise(.08,.05,'bandpass',6000,2,w,bus);
      if(s8===0||s8===4)tone(55,.18,'sine',.25,w,bus);if(s8===2||s8===6)noise(.1,.06,'bandpass',1800,.8,w,bus);
      tone(hz(r-24+(s8%2?7:0)),st*.9,'triangle',.08,w,bus);const m=MEL[n%32];if(m>=0){tone(hz(r+m),st*1.6,'square',.025,w,bus);tone(hz(r+m+12),st*1.2,'sine',.03,w,bus)}
      n++;next+=st}};sched();LAC.jg={iv:setInterval(sched,100),bus}}
function lacHide(h){if(LAC.hide===h)return;LAC.hide=h;const v=h?'hidden':'';sayEl.style.visibility=v;for(const k in SPEECH)SPEECH[k].el.style.visibility=v}
function lacStep(){const s=lacSc();if(!s){if(LAC.el)lacMusic(0);if(LAC.hide)lacHide(false);return}
  const al=s.ents[0];if(!al||al.out){hsEnd();return}
  if(al.hs&&al.hs.arr&&!s.at){s.at=T;al.hs.face=1;al.hs.pose='idle'}
  if(s.at&&!s.cam0&&T-s.at>.8)s.cam0=T;
  if(s.cam0&&!s.u0&&T-s.cam0>1.4){s.u0=T;lacMusic(1)}
  lacSwStep(s);
  if(s.u0&&T>=s.u0&&!s.out&&!(s.sw&&!s.sw.done)){if(SND.on&&!LAC.el&&!LAC.jg)lacMusic(1);if(!SND.on&&(LAC.el||LAC.jg))lacMusic(0,.2);const el=LAC.el;if(el&&el.ended)lacEnd();if(!el&&!LAC.jg&&T-s.u0>250)lacEnd()}
  if(s.out&&T-s.out>2.2){hsEnd();return}
  lacHide(!!lacCam())}
// the camera: zoom to Alina at the mic, then the full-screen stage fades in; on the way out the reverse
function lacCam(){const s=lacSc();if(!s||!s.cam0)return null;const zin=ez(cl((T-s.cam0)/1.2,0,1)),zout=s.out?ez(cl((T-s.out-.9)/1.1,0,1)):0,k=zin*(1-zout);
  if(k<=.001)return null;const r=[50,138,112,63],oin=cl(((s.out||T)-s.cam0-.9)/.5,0,1),o=s.out?oin*(1-cl((T-s.out)/.9,0,1)):oin;return[lerp(0,r[0],k),lerp(0,r[1],k),lerp(W,r[2],k),lerp(H,r[3],k),o]}
function lacCamClick(){const s=lacSc();if(!s||s.out)return;
  if(LAC.tap){clearTimeout(LAC.tap);LAC.tap=0;lacEnd();return}                                     // double click: back to the house
  LAC.tap=setTimeout(()=>{LAC.tap=0;const s=lacSc();if(!s||s.out||!s.u0)return;lacSwitch(s)},280)}  // one click: the curtain, the other song
/* the other song comes through the curtain: the golden drapes quickly close over the stage, the scene behind them is changed, they open again
   and the music starts. Only the stage changes: the hall is a layer of its own with a light of its own (lacHouse), the same in both songs. */
const LACSW={close:.45,hold:.2,open:.55};
function lacSwitch(s){if(s.sw)return;s.sw={t:T,done:false};lacMusic(0,.4);noise(.45,.09,'bandpass',900,.7)}
function lacSwStep(s){const w=s.sw;if(!w)return;const p=T-w.t;
  if(!w.done&&p>=LACSW.close){w.done=true;s.song=s.song===1?2:1;s.u0=w.t+LACSW.close+LACSW.hold;LAC.trail=[];LAC.sp=[];LAC.conf=null}
  if(w.done&&!w.sfx&&T>=s.u0){w.sfx=1;if(!s.out)noise(.5,.07,'bandpass',750,.7)}
  if(p>=LACSW.close+LACSW.hold+LACSW.open)s.sw=null}
// how far the curtain is closed (0..1) and how far the light on it has gone from the old scene's to the new one's (0..1)
function lacSwK(s){const w=s.sw;if(!w)return null;const p=T-w.t,o=p-LACSW.close-LACSW.hold;return{c:o>0?1-ez(cl(o/LACSW.open,0,1)):ez(cl(p/LACSW.close,0,1)),m:cl((p-LACSW.close)/LACSW.hold,0,1)}}

/* ---------- the close-up: the opera stage ---------- */
const lacHalf=fn=>{S.save();S.scale(.5,.5);fn();S.restore()};
function lacCurtain(L){for(let y=0;y<112;y++){const tie=70,w=y<tie?lerp(46,14,ez(y/tie)):lerp(14,30,(y-tie)/42);
    for(let x=0;x<w;x++){const k=(x+Math.floor(y/30))%9,c=k<2?'#8a6418':k<5?'#c99a2e':k<7?'#e8b84a':'#b08422';R(L?x:255-x,y,1,1,c)}}
  R(L?8:240,66,8,4,'#7a1a1a');R(L?9:241,67,6,1,'#c0303a');disc(L?12:244,72,2,'#f0c64a')}
function lacTapestry(x){R(x,18,18,60,'#5a1420');for(let y=20;y<76;y+=6)R(x+2,y,14,1,'#c9a24a');R(x+6,30,6,10,'#c9a24a');R(x+7,31,4,8,'#5a1420');
  R(x,40,18,3,'#2a0a10');R(x-1,41,20,1,'#c9a24a');for(let i=0;i<18;i+=3)R(x+i,78,2,3,'#c9a24a')}
function lacFolder(x,y){R(x-3,y,6,4,'#5a1420');R(x-2,y+1,4,2,'#f2efe8');R(x,y,1,4,'#3a0c14')}
// everything that never changes is drawn once into caches: the theatre, each singer and guest as a little sprite, the stalls
function lacCan(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function lacInto(c,fn){const keep=S;S=c.getContext('2d');S.setTransform(2,0,0,2,0,0);S.imageSmoothingEnabled=false;try{fn()}finally{S=keep}return c}
// Alina's own sprites: arms down / hand at the heart ('cup' minus the cup) / an arm out to the hall (two frames)
function lacSprA(a,pose,f){const key='p:'+a.name+':'+pose+':'+f;LAC.spr=LAC.spr||{};if(LAC.spr[key])return LAC.spr[key];
  return LAC.spr[key]=lacInto(lacCan(80,80),()=>lacHalf(()=>personFront(a,40,60,f?.13:0,pose==='cup'?'read':pose)))}
// how loud the music is right now (0..1): from an analyser on the track, or a gentle breathing guess with the sound off
function lacLevel(u){const syl=u>.8?Math.max(0,Math.sin(u*Math.PI*2.6))*(.55+.45*Math.sin(u*.9)):0;const A=LAC.an;if(A&&LAC.el){A.getByteTimeDomainData(LAC.buf);let m=0;for(let i=0;i<LAC.buf.length;i+=4){const v=Math.abs(LAC.buf[i]-128);if(v>m)m=v}LAC.lv=lerp(LAC.lv||0,cl(m/60,0,1),.35);if(m>3)return Math.max(LAC.lv,syl*.5)}
  return syl;
  }
function lacSpr(a,back){const key=(back?'b:':'f:')+a.name;LAC.spr=LAC.spr||{};if(LAC.spr[key])return LAC.spr[key];
  return LAC.spr[key]=lacInto(lacCan(80,80),()=>lacHalf(()=>back?personBack(a,40,60,0):personFront(a,40,60,0,back?null:(a.name==='Alina'?null:'read'))))}
const lacPut=(c,x,sy)=>S.drawImage(c,x-20,sy-30,40,40);   // a sprite whose seat line is at (x, sy) in grid units
function lacBg(){if(LAC.bg)return LAC.bg;return LAC.bg=lacInto(lacCan(512,288),()=>{
  R(0,0,256,144,'#120c12');R(0,0,256,10,'#3a2410');for(let x=0;x<256;x+=8)R(x,8,6,2,'#c9a24a');R(0,10,256,1,'#f0c64a');
  lacTapestry(30);lacTapestry(208);R(52,14,152,82,'#1c1016');for(let x=52;x<204;x+=10)R(x,14,1,82,'#22141a');
  R(60,84,136,8,'#3a2418');R(60,84,136,1,'#6a4428');R(60,91,136,1,'#2a180e');
  for(let y=96;y<114;y++)R(20,y,216,1,(y-96)%4===0?'#4a2c18':'#5e3a22');R(20,96,216,1,'#8a5a32');lacCurtain(1);lacCurtain(0)})}
function lacHallImg(){if(LAC.hall)return LAC.hall;return LAC.hall=lacInto(lacCan(512,288),()=>{
  R(0,116,256,28,'#0a070c');const SEAT=[[1,3,5,7,9],[1,3,6,8]];
  for(let row=0;row<2;row++){const top=row?134:124,sx=i=>16+i*24+row*12,who=LAC_HALL.slice(row?5:0,row?9:5);
    who.forEach((n,j)=>{const a=lacAg(n);if(!a)return;lacPut(lacSpr(a,1),sx(SEAT[row][j]),top+2)});
    for(let i=0;i<10;i++){const x=sx(i);R(x-8,top,16,10,'#3a0a14');R(x-8,top,16,1,'#5a1420');R(x-8,top,1,10,'#2a0610');R(x+7,top,1,10,'#2a0610')}}
  S.globalAlpha=.35;R(0,116,256,28,'#05030a');S.globalAlpha=1})}
function lacMouth(x,sy,lv){if(lv<.12)return;const h=.5+lv*1.2;R(x-.5,sy-9,1.5,h,'#2a0810');if(h>1)R(x-.25,sy-9,1,.4,'#f2e8e0')}
// a Santa hat on a front-facing sprite (grid units; sy = the sprite's seat line)
function lacHat(x,sy){R(x-1.5,sy-16,4,2.5,'#c8202c');R(x-.5,sy-17,3,1,'#c8202c');R(x+1.5,sy-17.5,1.5,1,'#a8182a');R(x+2.5,sy-18,1.5,1.5,'#ffffff');R(x-2,sy-13.8,5,1.2,'#f2efe8')}
// song 2: the same theatre dressed for New Year — twinkling garlands across the back, a little dark-green tree full of yellow lights on the right,
// Alina in the middle in a Santa hat, two backing singers (Ashlyn and Olya) on the riser behind her on the left, also in hats
const LAC_BACKERS=['Ashlyn','Teresa'];
function lacStage2(u,t){const aOn=1,bOn=1;   // the curtain opens on a scene that is already lit
  S.drawImage(lacBg(),0,0,256,144);
  for(let j=0;j<4;j++){const y0=22+j*15;for(let i=0;i<=26;i++){const x=54+i*5.8,y=y0+Math.sin(i/26*Math.PI)*7;R(Math.round(x),Math.round(y)-1,1,1,'#2a2a22');
      const tw=.35+.65*Math.max(0,Math.sin(t*(2.2+(i%4)*.6)+i*1.7+j)),c=['#ffd166','#fff1b0','#ff9a5c','#ffe08a'][(i+j)%4];S.globalAlpha=tw;R(Math.round(x),Math.round(y),1,1,c);S.globalAlpha=.25*tw;disc(Math.round(x),Math.round(y),1,c);S.globalAlpha=1}}
  // the tree on the right of the stage
  const tx=178,tb=102;R(tx-1,tb-4,3,4,'#3a2414');for(let r=0;r<30;r++){const u2=r/30,tier=Math.floor(u2*4),wi=u2*4-tier,hw=Math.round(1+wi*4+tier*2.4);R(tx-hw,tb-34+r,hw*2+1,1,'#163824');R(tx-hw,tb-34+r,Math.ceil(hw*.5),1,'#1f4a2e')}
  for(let i=0;i<64;i++){const r=((i*.618)%1)*29+2,hw=1+(r/30)*12,x=Math.round(tx+(((i*.381)%1)*2-1)*hw*.85),y=tb-34+Math.round(r),tw=.45+.55*Math.max(0,Math.sin(t*2.4+i*2.1));S.globalAlpha=tw;R(x,y,1,1,i%5?'#ffd166':'#fff1b0');S.globalAlpha=.35*tw;disc(x,y,1,'#ffcf6a');S.globalAlpha=1}
  disc(tx,tb-35,1,'#ffd166');R(tx,tb-37,1,1,'#fff1b0');
  // backing singers on the riser (left, behind Alina), swaying to the beat
  LAC_BACKERS.forEach((n,i)=>{const a=lacAg(n);if(!a)return;const x=80+i*16,sw=Math.round(Math.sin(t*3.2+i)*.5*2)/2;lacPut(lacSprA(a,null,0),x+sw,78);lacHat(x+sw,78);lacMouth(x+sw,78,u>.8?Math.max(0,Math.sin(u*Math.PI*2.5+i))*.8:0)});
  const al=lacAg('Alina'),lv=lacLevel(u),bx=118+Math.round(Math.sin(t*2.5)*.8*2)/2,pose=Math.floor(u/4)%3===1?'wave':null,
    drawAl=()=>{lacPut(lacSprA(al,pose,pose==='wave'?Math.floor(t*2)%2:0),bx,104);lacHat(bx,104);lacMouth(bx,104,lv);R(124,100,1,14,'#3a3a44');R(122,113,5,1,'#3a3a44');R(123,97,3,4,'#e8eaf2');R(123,98,3,2,'#4a4a58')};
  drawAl();S.globalAlpha=.7*(1-bOn*.35);R(0,0,256,144,'#05030a');S.globalAlpha=1;if(aOn>0)drawAl();
  S.drawImage(lacHallImg(),0,0,256,144)}
function lacStage(u,t){const lit=v=>cl(v,0,1),aOn=lit((u-LACT.spot)/1.2),cOn=lit((u-LACT.choir)/2);
  S.drawImage(lacBg(),0,0,256,144);
  // the choir: back row on the riser between the heads of the front row, folders of music, a gentle sway
  const sw=k=>Math.round(Math.sin(t*1.6+k)*.5*cOn*2)/2;
  LAC_BACK.forEach((n,i)=>{const a=lacAg(n);if(!a)return;const x=70+i*14.5;lacPut(lacSpr(a),x,78+sw(i));lacFolder(x,77+sw(i))});
  LAC_FRONT.forEach((n,i)=>{const a=lacAg(n);if(!a)return;const x=77+i*14.5;lacPut(lacSpr(a),x,92+sw(i+3));lacFolder(x,91+sw(i+3))});
  const al=lacAg('Alina'),lv=lacLevel(u),pose=u>=LACT.infl0&&u<LACT.pop+6?'wave':null,bx=58+Math.round(Math.sin(t*.9)*.5*2)/2,
    drawAl=()=>{lacPut(lacSprA(al,pose,pose==='wave'?Math.floor(t*2)%2:0),bx,104);lacMouth(bx,104,u>.8?lv:0);R(64,100,1,14,'#3a3a44');R(62,113,5,1,'#3a3a44');R(63,97,3,4,'#e8eaf2');R(63,98,3,2,'#4a4a58')};
  drawAl();S.globalAlpha=.86*(1-cOn*.33);R(0,0,256,144,'#05030a');S.globalAlpha=1;if(aOn>0)drawAl();
  S.drawImage(lacHallImg(),0,0,256,144)}
// stage light, smooth and diffused: blurred cones, warm pools on the boards, a dark vignette, a little haze (g = screen canvas, k = px per grid px)
function lacLightC(u,song){const lit=v=>cl(v,0,1),aOn=song===2?1:Math.round(lit((u-LACT.spot)/1.2)*20)/20,cOn=song===2?1:Math.round(lit((u-LACT.choir)/2)*20)/20,key=song+':'+aOn+','+cOn;
  if(LAC.lk!==key){LAC.lk=key;LAC.lc=LAC.lc||lacCan(1024,576);const g=LAC.lc.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1024,576);(song===2?lacLight2:lacLight)(g,4,aOn,cOn)}return LAC.lc}
// the dark vignette: n = 0 for «Лакрімоза», 1 for the New Year song, in between while the curtain is closed
function lacVig(g,k,n){const W2=256*k,H2=144*k,vg=g.createRadialGradient(lerp(118,128,n)*k,lerp(82,80,n)*k,20*k,128*k,80*k,lerp(170,175,n)*k);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(.6,'rgba(0,0,0,'+lerp(.35,.28,n)+')');vg.addColorStop(1,'rgba(0,0,0,'+lerp(.75,.62,n)+')');g.fillStyle=vg;g.fillRect(0,0,W2,H2);
  if(n<1){g.fillStyle='rgba(4,2,8,'+.18*(1-n)+')';g.fillRect(0,0,W2,H2)}}
// the hall with its own light, drawn over the stage and the curtain, so it never changes
function lacHouse(){if(LAC.house)return LAC.house;const c=lacCan(1024,576),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(lacHallImg(),0,0,1024,576);g.globalCompositeOperation='source-atop';lacVig(g,4,0);return LAC.house=c}
// the closing curtain: the same golden cloth as the tied drapes, sliding out of the wings; the bottom trails a little behind the top.
// c = closed 0..1, n = whose light (lacVig), dim = how dark the stage paint is right now; the valance stays in front of it
function lacCloth(){if(LAC.cloth)return LAC.cloth;return LAC.cloth=lacInto(lacCan(520,232),()=>{for(let y=0;y<116;y++)for(let x=0;x<250;x++){const k=(x+Math.floor(y/30))%9;R(x,y,1,1,k<2?'#8a6418':k<5?'#c99a2e':k<7?'#e8b84a':'#b08422')}})}
function lacDrapes(c,n,dim){const cv=LAC.cur=LAC.cur||lacCan(512,288),g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.imageSmoothingEnabled=false;g.clearRect(0,0,512,288);
  for(let y=0;y<116;y++){const cy=cl(c*1.18-y/116*.18*(1-c)-.18*c,0,1),w0=y<70?lerp(46,14,ez(y/70)):lerp(14,30,Math.min(1,(y-70)/42)),w=Math.round(lerp(w0,128.5,cy)*2),sh=Math.round(115*cy)*2;
    for(const L of [1,0]){g.save();if(!L){g.translate(512,0);g.scale(-1,1)}g.drawImage(lacCloth(),234-sh,y*2,w,2,0,y*2,w,2);
      if(c>.02){g.fillStyle='#6a4a10';g.fillRect(w-2,y*2,2,2);if(y>111){g.fillStyle=y===112?'#f0c64a':'#8a1c26';g.fillRect(0,y*2,w,2)}}g.restore()}}
  g.drawImage(lacBg(),92,0,328,22,92,0,328,22);                                                    // the valance
  g.globalCompositeOperation='source-atop';g.fillStyle='rgba(5,3,10,'+lerp(dim,.3,Math.min(1,c*1.5))+')';g.fillRect(0,0,512,288);lacVig(g,2,n);return cv}
function lacLight2(g,k,aOn,bOn){const W2=256*k,H2=144*k;g.save();
  lacVig(g,k,1);g.globalCompositeOperation='screen';
  const cone=(x0,y0,x1,y1,w0,w1,col,a,blur)=>{g.save();g.filter='blur('+Math.max(1,Math.round(blur*k))+'px)';const gr=g.createLinearGradient(x0*k,y0*k,x1*k,y1*k);gr.addColorStop(0,'rgba('+col+','+(a*.35)+')');gr.addColorStop(1,'rgba('+col+','+a+')');g.fillStyle=gr;
    const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;g.beginPath();g.moveTo((x0+nx*w0)*k,(y0+ny*w0)*k);g.lineTo((x1+nx*w1)*k,(y1+ny*w1)*k);g.lineTo((x1-nx*w1)*k,(y1-ny*w1)*k);g.lineTo((x0-nx*w0)*k,(y0-ny*w0)*k);g.closePath();g.fill();g.restore()};
  const pool=(x,y,rx,ry,col,a)=>{g.save();g.translate(x*k,y*k);g.scale(1,ry/rx);const gr=g.createRadialGradient(0,0,0,0,0,rx*k);gr.addColorStop(0,'rgba('+col+','+a+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,rx*k,0,7);g.fill();g.restore()};
  if(bOn>0){cone(20,4,88,82,3,22,'255,200,150',.12*bOn,7);pool(88,84,24,6,'255,214,160',.22*bOn);pool(128,100,80,14,'255,210,150',.1*bOn)}
  if(aOn>0){cone(120,-4,118,112,4,20,'255,240,214',.36*aOn,5);pool(118,110,24,6,'255,236,200',.6*aOn);pool(118,100,9,15,'255,244,228',.32*aOn)}
  g.restore()}
function lacLight(g,k,aOn,cOn){const t=0,W2=256*k,H2=144*k;g.save();
  lacVig(g,k,0);g.globalCompositeOperation='screen';
  const cone=(x0,y0,x1,y1,w0,w1,col,a,blur)=>{g.save();g.filter='blur('+Math.max(1,Math.round(blur*k))+'px)';const gr=g.createLinearGradient(x0*k,y0*k,x1*k,y1*k);gr.addColorStop(0,'rgba('+col+','+(a*.35)+')');gr.addColorStop(1,'rgba('+col+','+a+')');g.fillStyle=gr;
    const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;g.beginPath();g.moveTo((x0+nx*w0)*k,(y0+ny*w0)*k);g.lineTo((x1+nx*w1)*k,(y1+ny*w1)*k);g.lineTo((x1-nx*w1)*k,(y1-ny*w1)*k);g.lineTo((x0-nx*w0)*k,(y0-ny*w0)*k);g.closePath();g.fill();g.restore()};
  const pool=(x,y,rx,ry,col,a)=>{g.save();g.translate(x*k,y*k);g.scale(1,ry/rx);const gr=g.createRadialGradient(0,0,0,0,0,rx*k);gr.addColorStop(0,'rgba('+col+','+a+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,rx*k,0,7);g.fill();g.restore()};
  if(cOn>0){cone(10,6,112,92,3,46,'255,214,150',.07*cOn,9);cone(246,6,150,92,3,46,'255,214,150',.07*cOn,9);pool(128,90,70,12,'255,206,140',.12*cOn)}
  if(aOn>0){const fl=1;cone(61,-4,58,112,4,19,'255,240,214',.34*aOn*fl,5);pool(58,110,24,6,'255,236,200',.6*aOn*fl);pool(58,100,9,15,'255,244,228',.32*aOn)}
  g.globalAlpha=.05*Math.max(aOn,cOn);for(let i=0;i<5;i++){const x=(60+i*45+Math.sin(t*.15+i)*20)*k,y=(40+((i*29)%40))*k,hz=g.createRadialGradient(x,y,0,x,y,40*k);hz.addColorStop(0,'rgba(255,230,200,1)');hz.addColorStop(1,'rgba(255,230,200,0)');g.fillStyle=hz;g.fillRect(x-40*k,y-40*k,80*k,80*k)}
  g.restore()}
// the PawChamp logo, smooth: inflates like a balloon — the same rounded square, bigger, rounder, tighter and glossier, trembling before it bursts
function lacLogo(g,k,cx,cy,sz,inf,glow,t){const e=Math.pow(inf,1.4),s=sz*k*(1+e*1.15+Math.sin(t*11)*.018*inf),sh=inf>.75?(inf-.75)*4*k*.5:0,px=cx*k+Math.sin(t*47)*sh,py=cy*k+Math.cos(t*43)*sh;
  g.save();g.translate(px,py);
  if(glow>0){const gr=g.createRadialGradient(0,0,s*.3,0,0,s*1.5);gr.addColorStop(0,'rgba(255,244,214,'+(.45*glow)+')');gr.addColorStop(1,'rgba(255,236,190,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,s*1.5,0,7);g.fill()}
  const h=s/2,n=lerp(5,3,e),body=()=>{g.beginPath();for(let q=0;q<=96;q++){const a=q/96*Math.PI*2,c=Math.cos(a),si=Math.sin(a),x=Math.sign(c)*Math.pow(Math.abs(c),2/n)*h,y=Math.sign(si)*Math.pow(Math.abs(si),2/n)*h*(1+e*.04);q?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()};
  const rg=g.createRadialGradient(-h*.2,-h*.25,s*.05,0,0,h*1.15);rg.addColorStop(0,e>.2?'rgba(255,150,130,1)':'#ff6a52');rg.addColorStop(.55,'#f0483f');rg.addColorStop(1,'#b8222c');g.fillStyle=rg;body();g.fill();
  if(e>0){const ig=g.createRadialGradient(0,0,0,0,0,h);ig.addColorStop(0,'rgba(255,214,190,'+(.35*e)+')');ig.addColorStop(1,'rgba(255,214,190,0)');g.fillStyle=ig;body();g.fill()}
  const R2=1+e*.06;g.fillStyle='#f6dcd8';for(const sd of [-1,1]){g.save();g.rotate(-sd*.5);g.fillRect(sd*s*.22-s*.05,s*.05,s*.1,s*.34);g.restore()}
  g.fillStyle='#fbe9e6';g.beginPath();for(let i=0;i<36;i++){const a=i/36*Math.PI*2,rr=s*(i%2?.3:.34)*R2;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr-s*.04)}g.closePath();g.fill();
  g.strokeStyle='#d8403c';g.lineWidth=Math.max(1,s*.015);g.beginPath();g.arc(0,-s*.04,s*.25*R2,0,7);g.stroke();
  g.fillStyle='#ef4b46';g.beginPath();g.ellipse(0,s*.03,s*.1*R2,s*.085*R2,0,0,7);g.fill();
  for(const [dx,dy] of [[-.12,-.06],[-.045,-.13],[.045,-.13],[.12,-.06]]){g.beginPath();g.ellipse(dx*s,dy*s,s*.035*R2,s*.045*R2,0,0,7);g.fill()}
  g.save();body();g.clip();   // balloon gloss
  const hl=g.createRadialGradient(-h*.42,-h*.5,0,-h*.42,-h*.5,h*.75);hl.addColorStop(0,'rgba(255,255,255,'+(.35+.4*e)+')');hl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=hl;g.fillRect(-h*1.2,-h*1.2,h*2.4,h*2.4);
  g.fillStyle='rgba(255,255,255,'+(.55+.4*e)+')';g.beginPath();g.ellipse(-h*.5,-h*.58,s*(.06+.05*e),s*(.03+.025*e),-.6,0,7);g.fill();g.beginPath();g.arc(-h*.3,-h*.7,s*(.015+.012*e),0,7);g.fill();
  g.strokeStyle='rgba(255,210,200,'+(.25+.45*e)+')';g.lineWidth=Math.max(1,s*.025);g.beginPath();g.arc(0,0,h*.92,.35,1.25);g.stroke();g.restore();
  g.restore()}
function lacPath(u){const v=u-LACT.logo0,k=ez(cl(v/(LACT.logo1-LACT.logo0),0,1)),f8={x:128+34*Math.sin(v*.55),y:44+7*Math.sin(v*1.1)};   // always on the move
  return{x:lerp(232-v*9,f8.x,k),y:lerp(16+v*3,f8.y,k),k}}
function lacLogoAt(u){if(u<LACT.logo0||u>=LACT.pop)return null;const P=lacPath(u);
  return{x:P.x,y:P.y,sz:lerp(5,16,P.k),inf:cl((u-LACT.infl0)/(LACT.pop-LACT.infl0),0,1),glow:cl((u-LACT.glow)/3,0,1)}}
// sparkle around the logo and a short bright trail behind it (screen coordinates, kept for ~0.5 s)
function lacTrail(g,k,L,t){const tr=LAC.trail=LAC.trail||[];tr.push({x:L.x,y:L.y,s:L.sz,t:T});while(tr.length&&T-tr[0].t>.5)tr.shift();
  if(T-(LAC.spT||0)>.05){LAC.spT=T;for(let i=0;i<2;i++)(LAC.sp=LAC.sp||[]).push({x:L.x+(rnd()-.5)*L.sz*.9,y:L.y+(rnd()-.5)*L.sz*.9,vx:(rnd()-.5)*6,vy:(rnd()-.5)*6+2,t:T,l:.5+rnd()*.5})}
  g.save();g.globalCompositeOperation='screen';
  for(const q of tr){const a=1-(T-q.t)/.5;const gr=g.createRadialGradient(q.x*k,q.y*k,0,q.x*k,q.y*k,q.s*.6*k);gr.addColorStop(0,'rgba(255,240,210,'+(.22*a)+')');gr.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=gr;g.fillRect((q.x-q.s)*k,(q.y-q.s)*k,q.s*2*k,q.s*2*k)}
  const glint=(x,y,r,a)=>{g.globalAlpha=a;g.fillStyle='#fffaf0';g.beginPath();g.moveTo(x-r,y);g.lineTo(x-r*.15,y-r*.15);g.lineTo(x,y-r);g.lineTo(x+r*.15,y-r*.15);g.lineTo(x+r,y);g.lineTo(x+r*.15,y+r*.15);g.lineTo(x,y+r);g.lineTo(x-r*.15,y+r*.15);g.closePath();g.fill()};
  LAC.sp=(LAC.sp||[]).filter(p=>{const a=(T-p.t)/p.l;if(a>=1)return false;p.x+=p.vx*(1/60);p.y+=p.vy*(1/60);glint(p.x*k,p.y*k,k*(.9-a*.6),(1-a)*.9);return true});
  for(let i=0;i<7;i++){const a=t*.8+i*.9,r=L.sz*(.75+.15*Math.sin(t*2+i)),tw=Math.max(0,Math.sin(t*(4+i*.7)+i*2));if(tw<.2)continue;glint((L.x+Math.cos(a)*r)*k,(L.y+Math.sin(a)*r*.8)*k,k*(.6+tw*1.1),tw*L.glow)}
  g.restore()}
// after the pop: fine glitter dust hanging in the air and slowly settling — tiny, soft, twinkling
function lacGlitter(g,k,u,t){if(u<LACT.pop)return;const v=u-LACT.pop;if(v>LACT.glit)return;const C=lacPath(LACT.pop),cx=C.x,cy=C.y;
  if(v<.35){const a=1-v/.35,fg=g.createRadialGradient(cx*k,cy*k,0,cx*k,cy*k,40*k);fg.addColorStop(0,'rgba(255,246,226,'+(.6*a)+')');fg.addColorStop(1,'rgba(255,246,226,0)');g.fillStyle=fg;g.fillRect(0,0,256*k,144*k)}
  for(let i=0;i<520;i++){const a=i*2.399,sp=(.25+((i*97)%100)/100)*70,spread=1-Math.exp(-v*2.2),x=cx+Math.cos(a)*sp*spread*1.4+Math.sin(t*.7+i)*2,y=cy+Math.sin(a)*sp*.55*spread+v*(2.5+(i%5)*.6)+Math.cos(t*.9+i*1.7)*1.2;
    if(y>113||x<20||x>236)continue;const tw=.35+.65*Math.max(0,Math.sin(t*(3+(i%7))+i)),al=Math.min(1,v*3)*Math.max(0,1-(v-12)/8)*tw*.75;if(al<=.02)continue;
    g.globalAlpha=al;g.fillStyle=['#ff5a4e','#ffffff','#f6c95a','#ffd9d0'][i%4];const r=Math.max(1,k*(.22+(i%3)*.12));g.fillRect(x*k-r/2,y*k-r/2,r,r)}
  g.globalAlpha=1}
// New Year confetti over the hall and the stage: small paper bits tumbling down, catching the light
// two passes: over the stage (behind the curtain), then over the hall (hall=1); it starts above the stage and drifts down to the guests
function lacConfetti(g,k,t,hall,al=1){const C=LAC.conf=LAC.conf||Array.from({length:170},(_,i)=>({x:rnd()*256,y:rnd()*110,v:6+rnd()*10,w:rnd()*6.3,c:['#ff5a5a','#ffd166','#6fdc8c','#7bdff2','#ff8fd1','#ffffff'][i%6]}));
  for(const p of C){if(!hall){p.y+=p.v/60;p.x+=Math.sin(t*1.5+p.w)*.15;if(p.y>146){p.y=-2;p.x=rnd()*256}}if((p.y>112)!==!!hall)continue;const f=Math.abs(Math.sin(t*4+p.w));g.globalAlpha=.75*al;g.fillStyle=p.c;g.fillRect(p.x*k,p.y*k,Math.max(1,k*.8),Math.max(1,k*.8*f+.5))}
  g.globalAlpha=1}
function lacCloseup(Dc,w,h,t){const s=lacSc();if(!s)return;const u=Math.max(0,lacU(s)),song=s.song||1;
  if(!LAC.can){LAC.can=document.createElement('canvas');LAC.can.width=512;LAC.can.height=288}
  const keep=S;S=LAC.can.getContext('2d');S.setTransform(2,0,0,2,0,0);S.globalAlpha=1;S.imageSmoothingEnabled=false;try{(song===2?lacStage2:lacStage)(u,t)}finally{S=keep}
  const k=Math.max(w/256,h/144),ox=(w-256*k)/2,oy=(h-144*k)/2;Dc.imageSmoothingEnabled=false;Dc.drawImage(LAC.can,ox,oy,256*k,144*k);
  Dc.save();Dc.translate(ox,oy);Dc.imageSmoothingEnabled=true;Dc.drawImage(lacLightC(u,song),0,0,256*k,144*k);const L=song===1?lacLogoAt(u):null;if(L){lacTrail(Dc,k,L,t);lacLogo(Dc,k,L.x,L.y,L.sz,L.inf,L.glow,t)}else{LAC.trail=[];LAC.sp=[]}if(song===1)lacGlitter(Dc,k,u,t);else lacConfetti(Dc,k,t);
  const q=lacSwK(s);if(q){const n2=s.song===2?1:0,n=s.sw.done?lerp(1-n2,n2,q.m):n2,dim=song===2?.455:.86*(1-cl((u-LACT.choir)/2,0,1)*.33);
    Dc.imageSmoothingEnabled=false;Dc.drawImage(lacDrapes(q.c,n,dim),0,0,256*k,144*k)}
  Dc.imageSmoothingEnabled=false;Dc.drawImage(lacHouse(),0,0,256*k,144*k);if(song===2)lacConfetti(Dc,k,t,1,q&&!s.sw.done?1-q.c:1);
  Dc.restore();
  Dc.font='600 '+Math.round(h/34)+"px 'Rubik',system-ui,sans-serif";Dc.textAlign='right';Dc.textBaseline='bottom';Dc.fillStyle='rgba(255,241,208,.6)';Dc.fillText('клік — інша пісня · 2 кліки — вийти',w-h*.03,h*.985)}

/* ---------- hooks ---------- */
HEADFURN.push({y:197,draw:t=>lacScreen()},{y:LACMIC.y+.2,draw:t=>lacMic(t)},{y:-4,draw:t=>lacStep()},
  {y:997,draw:t=>{const s=lacSc();if(!s)return;const a=s.out?cl(1-(T-s.out)/1.2,0,1):cl((T-s.t0)/1.5,0,1);if(a<=0)return;   // a soft warm light on Alina at the mic
    S.save();S.globalCompositeOperation='screen';S.globalAlpha=.16*a;poly([[LACSINGER.x-6,0],[LACSINGER.x+10,0],[LACSINGER.x+22,LACSINGER.y+4],[LACSINGER.x-18,LACSINGER.y+4]],'#fff1d6');
    S.globalAlpha=.22*a;for(let r=-3;r<=3;r++){const ww=20*Math.sqrt(1-(r/4)**2);R(LACSINGER.x-ww+2,LACSINGER.y+r,ww*2,1,'#fff1d6')}S.restore()}});
OBST.head.push([74,192,96,205],[99,203,114,209]);ROOMDEF.head._grid=null;
HOUSE_CLICKS.head.unshift({box:[LACMIC.x-12,LACMIC.y-34,LACMIC.x+8,LACMIC.y+1],on:lacMicClick});
{const c0=ROOMDEF.head.cam,u0=ROOMDEF.head.closeup;
  ROOMDEF.head.cam=()=>lacCam()||(c0?c0():null);
  ROOMDEF.head.closeup=(Dc,w,h,t)=>lacSc()?lacCloseup(Dc,w,h,t):(u0&&u0(Dc,w,h,t));
  const cc=ROOMDEF.head.camClick;ROOMDEF.head.camClick=(x,y)=>lacSc()?lacCamClick():(cc&&cc(x,y))}

// the fire and the wind go quiet while Alina sings (the house's ambience comes back after)
{const at=audioTick;audioTick=function(){if(lacSc()&&mode==='inside'){if(typeof vnTick==='function')vnTick();if(SND.on){stopAmbient();stopMusic()}return}return at.apply(this,arguments)}}
