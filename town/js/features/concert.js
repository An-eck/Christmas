/* Plaza concert-disco (22.12, plan in Obsidian «Вулиця і площа» → «🪩 План: концерт-дискотека на площі»).
   2 taps on the finished big snowman -> a hanging stage slides in from the right (right of the tree, a bit below its middle) and swings
   on its cables; the silver star singer jumps on; the moon turns into a disco ball; lasers, light spots, fireworks; everyone dances.
   Star: 1 tap = next song, 2 taps = the end. Flag on the stage: 2 taps -> red-black, the concert pauses and the flag's 2 songs play
   (1 tap on the flag = the other one) in a "Гей-гу, гей-га" mood: red light, sparks, everyone marches in rows; 1 tap on the star = back
   to the concert from the same spot. Songs are synth placeholders until the owner adds her own tracks.
   Everything here is prefixed cc/CC (classic scripts share one global scope). Loaded after plaza.js, bigsnowman.js, plaza-dogpoop.js. */
const CCYV=102;   // where the star's speech bubbles hang (bsAnchor reads x, y, lift)
const CC={form:'star',boomT:-9,calls:[],ph:'off',pt:0,slide:1,sway:0,swT:0,ball:0,dark:0,red:0,flag:false,flagT:-9,song:0,fsong:0,resume:null,tap:null,sayT:0,fwT:0,bar:-1,
  star:{x:326,dir:-1,mode:'in',mt:0,lift:0,vy:0,tx:326,hide:true,go:0},sv:{x:326,y:CCYV,lift:0},sparks:[],hint:''};
const CCX0=276,CCX1=372,CCY=112,CCPOLE=294,CCSNW=['Еееее! 🎉','Давай ще!','Оце зірка ✨','Хто зі мною танцювати?','Ха-ха-ха 😂','З Новим роком!','Уууу! 🪩','Ще одну!','Танцюють всі! 💃'];
const ccOn=()=>CC.ph!=='off';
const ccOX=()=>Math.round((CC.slide*150+CC.sway)*2)/2;

/* ---------- music: synth placeholders (the owner's own tracks will replace them) ---------- */
// disco: Am F C G-ish progressions, 8th-note steps; march: minor, drum corps feel. All original little tunes.
// every song has its own way of dancing (and its own light):
//  jump = fist pumps and jumps · smooth = slow sway, slow pair spins · rave = hard rave, everyone jumps every beat, lots of light ·
//  flex = everyone flexes like the bodybuilder · spin = spinning on the spot · phones = phone torches up, swaying in time (lyrical) ·
//  gangnam = 2012 k-pop/EDM horse dance · lighters = lighters up, swaying (like phones, warmer, slower) · pie = claps overhead + the «пірожине» chant
const CCSTY={'ne-dav':'jump','shuhar-deddi':'smooth',yabluko:'rave',kiki:'flex',lifchyky:'spin',vovky:'phones',borshchahivska:'gangnam','kryvava-meri':'lighters',pirozhok:'pie'};
const CCSTARMV={jump:['hop','run','point','bigjump','mic','spin','squat'],smooth:['sway','catwalk','mic','sway','point'],rave:['hop','headbang','bigjump','spin','run','hop'],
  flex:['point','mic'],spin:['spin','run','hop','spin','clap'],phones:['sway','mic','catwalk','sway'],lighters:['sway','catwalk','mic','sway'],
  gangnam:['horse','lasso','horse','run','horse','point'],pie:['clap','point','hop','mic','run']};
const CCSTARSAY={jump:['Руки вгору! 🙌','Стрибаємо!','Я вас не чую!!','Всі разом!'],smooth:['Повільно… 😌','Обійміть когось 💞','Для вас ❤️'],
  rave:['ГУЧНІШЕ!!! 🔊','Розносимо!! 💥','Руки!! 🤘','ЕЩЕ!!!'],flex:['💪💪💪'],spin:['Крутимось! 🌀','Вліво! Вправо!'],
  phones:['Ліхтарики вгору! 📱','Ця пісня — для вас 🥲','Співаємо разом…'],lighters:['Запальнички вгору! 🔥','Тихіше… 🕯️','Разом…'],
  gangnam:['Oppa! 🕺','Всі скачемо! 🐎','Хей, сексі леді!','Ласо! 🤠'],pie:['Чиє це пірожине?! 🥟','Хто голодний?','Оплески! 👏']};
const CCSAY={jump:['Еееее! 🎉','Давай ще!','Оце зірка ✨','Стрибаємо! 🦘','Руки вгору! 🙌','Хто зі мною? 💃','Обожнюю «Не дав»!','Ха-ха-ха 😂'],smooth:['Ммм, кайф 😌','Повільний танець? 💞','Яка пісня…','Хтось, тримай мене 🫠','Танцюємо повільно…','Ох уже цей Шугар Дєдді 😏'],rave:['ЖЕНИ!!! 🔥','ЕЕЕЕ! 🤘','Ще гучніше!!','Розриваємо! 💥','Де мій пульс?! 💓','Бас у грудях!! 🔊','Яблуко!!! 🍎','Не зупиняйтесь!!'],flex:['Оце форма! 💪','Я теж качаюсь!','Біцепс! 💪','Кікі, ти богиня! 👑','Завтра в зал! 🏋️','Ого, шини!','Скільки жмеш? 😳'],spin:['Кружляємо! 🌀','Голова крутиться 😵‍💫','Уііі!','Ліфчики! 👙','Хто впаде перший? 😂','Ще коло!'],
  phones:['🥲','Мурашки…','Обожнюю цю пісню 💙','Ліхтарики вгору! 📱','Я зараз заплачу…','Аууу 🐺','Знімаю сторіс 📲','Це про мене…'],lighters:['🔥','Запальнички вгору!','Мурашки…','Ох, Мері…','Хто дасть вогню? 🔥','Як красиво…','Мері, Мері… 🩸'],gangnam:['Oppa! 🕺','Хей, сексі леді! 😎','Як у 2012-му!','Флекс! 💃','Борщагівка в здані! 🏙️','Скачемо! 🐎','Я знаю цей танець!','Дискач!!! 🪩'],pie:['Хочу пірожок 🥟','Ха-ха-ха 😂','Ще раз!','З картоплею чи з капустою?','Мама так пекла 🥹','Дайте й мені! 🥟']};
const ccSty=()=>!CC.flag&&CCM.song&&CCM.song.sty||'jump';
const ccBx=()=>{const b=ccBeat();return b.i+b.f};
// the concert songs: the owner's own tracks (22.12, A. Razumovska), in her order; bpm / first beat measured from the recordings.
// «Кікі» (kiki:1) turns the star into the big pink bodybuilder (an explosion on the stage), the next song turns her back.
const CCSONGS=[['Не дав','ne-dav',132,.114],['Шугар Дєдді','shuhar-deddi',116,.097],['Яблуко','yabluko',128.01,.395],['Кікі','kiki',156,.124],['Ліфчики','lifchyky',90.02,.048],
  ['Вовки','vovky',113.01,.108],['Борщагівська','borshchahivska',132.07,.223],['Кровава Мері','kryvava-meri',95,.243],['Пірожок','pirozhok',144,.072]]
  .map(([title,f,bpm,off])=>({title,src:'audio/concert/'+f+'.mp3',bpm,off,vol:.5,kiki:f==='kiki'?1:0,sty:CCSTY[f]}));
// bpm and the first beat (s) measured from the recordings, so the march steps land on the music's beats
const CCFLAG=[{title:'Батько наш Хмельницький',src:'audio/batko-nash-khmelnytskyi.mp3',bpm:126.36,off:.051,march:1,vol:.5},
  {title:'Гей-гей',src:'audio/hei-hei.mp3',bpm:127.18,off:.43,march:1,vol:.55}];
const CCM={iv:0,bus:null,song:null,n:0,next:0,el:null,t0:0};
const ccHz=m=>440*Math.pow(2,(m-69)/12);
function ccStopMusic(fade=.35){if(CCM.el){const el=CCM.el;CCM.el=null;const v0=el.volume,t0=performance.now(),k=setInterval(()=>{const u=(performance.now()-t0)/(fade*1000);if(u>=1){clearInterval(k);el.pause();el.removeAttribute('src');el.load()}else el.volume=v0*(1-u)},40)}
  if(CCM.iv){clearInterval(CCM.iv);CCM.iv=0}const b=CCM.bus;CCM.bus=null;if(b&&SND.ctx){const t=SND.ctx.currentTime;try{b.gain.cancelScheduledValues(t);b.gain.setValueAtTime(b.gain.value,t);b.gain.linearRampToValueAtTime(0,t+fade)}catch(e){}setTimeout(()=>{try{b.disconnect()}catch(e){}},fade*1000+600)}}
function ccPlay(song,n0=0,at=0){ccStopMusic(.9);ccForm(song.kiki?'buff':'star');CCM.song=song;CCM.n=n0;CC.bpm=song.bpm;CC.b0=T-n0*30/song.bpm;ccNowPlaying();
  if(!SND.on||!SND.ctx)return;
  if(song.src){const el=new Audio(song.src),v=song.vol||.5;el.loop=!!song.march;el.volume=0;el.preload='auto';CCM.el=el;CC.b0=T;CC.auto=0;
    const go=()=>{try{if(at)el.currentTime=at}catch(e){}el.play().catch(()=>{});const t0=performance.now(),k=setInterval(()=>{if(CCM.el!==el){clearInterval(k);return}const u=(performance.now()-t0)/700;el.volume=v*Math.min(1,u);if(u>=1)clearInterval(k)},40)};
    if(at&&el.readyState<1)el.addEventListener('loadedmetadata',go,{once:true});else go();return}const C=SND.ctx,bus=C.createGain(),lp=C.createBiquadFilter();lp.type='lowpass';lp.frequency.value=song.march?2400:3400;bus.gain.value=0;
  bus.gain.linearRampToValueAtTime(.55,C.currentTime+.4);bus.connect(lp);lp.connect(SND.master);CCM.bus=bus;CCM.next=C.currentTime+.08;
  const st=30/song.bpm,sched=()=>{if(CCM.bus!==bus)return;while(CCM.next<C.currentTime+.5){const n=CCM.n,s=n%8,bar=Math.floor(n/8)%4,w=CCM.next-C.currentTime,rt=song.root+song.prog[bar],minor=bar===0||song.march;
      if(song.march){                                   // drum corps: bass drum on 1 & 3, snare on 2 & 4 with ghost notes, tuba, brass tune
        if(s===0||s===4){tone(62,.22,'sine',.26,w,bus);tone(124,.05,'sine',.08,w,bus)}
        if(s===2||s===6)noise(.12,.09,'bandpass',2600,.9,w,bus);if(s===7||s===3)noise(.05,.035,'bandpass',3000,.9,w,bus);
        if(s%2===0)tone(ccHz(rt-12+(s===2||s===6?7:0)),st*1.6,'triangle',.09,w,bus);
        const m=song.mel[(n%16)];if(m>=0){tone(ccHz(song.root+m+12),st*.9,'square',.026,w,bus);tone(ccHz(song.root+m),st*.9,'sawtooth',.02,w,bus)}}
      else{                                             // disco: four on the floor, off-beat hats, octave bass, chord stabs, a little hook
        if(s%2===0){tone(52,.2,'sine',.28,w,bus);tone(104,.04,'sine',.1,w,bus)}else noise(.04,.03,'highpass',7500,.7,w,bus);
        if(s===2||s===6)noise(.13,.06,'bandpass',1700,.8,w,bus);
        tone(ccHz(rt-24+(s%2?12:0)),st*.8,'square',.03,w,bus);
        if(s%2===1)[0,minor?3:4,7].forEach(k=>tone(ccHz(rt+k),st*.55,'triangle',.022,w,bus));
        const m=song.mel[(n%16)];if(m>=0&&Math.floor(n/32)%2===1)tone(ccHz(song.root+m),st*.9,'square',.022,w,bus)}
      CCM.n++;CCM.next+=st}};
  sched();CCM.iv=setInterval(sched,100)}
// beat clock for the dancing: follows the song even with the sound off
function ccBeat(){const sg=CCM.song,el=CCM.el;let x;if(el&&sg&&sg.src&&!el.paused&&el.currentTime>0)x=(el.currentTime-(sg.off||0))/(60/sg.bpm)+(CC.bk||0);   // locked to the playing track
  else x=(T-(CC.b0||0))/(60/(CC.bpm||118));return{i:Math.floor(x),f:x-Math.floor(x)}}

/* ---------- "now playing" sign under the stage ---------- */
let CCNOW=null;
function ccNowPlaying(){const sg=CCM.song;if(!sg)return;if(!CCNOW){CCNOW=document.createElement('div');CCNOW.className='cc-now';
    CCNOW.style.cssText='position:absolute;transform:translate(-50%,0);z-index:3;pointer-events:none;white-space:nowrap;font:600 12px Rubik,system-ui,sans-serif;color:#fff;padding:3px 9px;border-radius:9px;transition:background .4s;box-shadow:0 2px 8px rgba(0,0,0,.35)';
    document.getElementById('pz').appendChild(CCNOW)}
  CCNOW.textContent='♪ Зараз грає: «'+sg.title+'»';CCNOW.style.background=sg.src?'rgba(120,14,14,.85)':'rgba(24,20,48,.8)';CCNOW.style.display=PZ.mode==='on'?'':'none'}
function ccNowPos(){if(!CCNOW||CC.ph==='off')return;const ox=ccOX();CCNOW.style.left=(((CCX0+CCX1)/2+ox)/W*100)+'%';CCNOW.style.top=((CCY+17)/H*100)+'%';CCNOW.style.display=CC.ph==='show'&&PZ.mode==='on'?'':'none'}
function ccNowHide(){if(CCNOW)CCNOW.style.display='none'}

/* ---------- start / end ---------- */
function ccHint(txt){const el=document.querySelector('#pz .pz-bar span');if(!el)return;if(!CC.hint)CC.hint=el.textContent;el.textContent=txt||CC.hint;if(!txt)CC.hint=''}
function ccHintNow(){ccHint(CC.flag?'Тап по прапору — наступна пісня, тап по зірці — назад до концерту':'Тап по зірці — наступна пісня, 2 тапи — кінець · 2 тапи по прапору 🇺🇦')}
function ccTake(p){if(p.bsOn||p.dpOn)return;const A=p.act;
  if(A&&A.k==='pair')endPair(A.M);if(A&&A.k==='pet'&&A.d)A.d.petBy=null;
  if(A&&A.k==='snowman'&&A.sm&&!A.sm.nose){const i=PZ.snowmen.indexOf(A.sm);if(i>=0)PZ.snowmen.splice(i,1)}
  if(A&&A.k==='feed')return;
  p.held=null;p.poseT=0;p.path=null;p.act={k:'cc',st:'go',t:0,mt:0,mode:'look'};ccSpot(p);if(CC.flag){p.act.st='row';if(CCROWS)ccRow(p)}}
// the audience fills the open snow between the big snowman and the tree (and a little past it), spread out, never under the stage
const ccOk=(x,y)=>{const [nx,ny]=nrm(x,y),r=Math.hypot(nx,ny);return r>BLK+.07&&r<.97&&x<CCX0-22&&!(BS.foot&&bsIn(x,y,BS.foot,9))};
function ccGrid(dx,dy,x0,x1,y0,y1,stag){const g=[];for(let y=y0,r=0;y<=y1;y+=dy,r++)for(let x=x0+(stag&&r%2?dx/2:0);x<=x1;x+=dx)if(ccOk(x,y))g.push({x,y,r,who:null});return g}
let CCSLOTS=null,CCROWS=null;
function ccSlots(){if(!CCSLOTS){const x0=BS.foot?BS.foot.x+BS.foot.rx+12:100;CCSLOTS=ccGrid(12,8,x0,CCX0-26,150,206,1)}return CCSLOTS}
function ccFreeSlot(p){for(const g of [CCSLOTS,CCROWS])if(g)for(const s of g)if(s.who===p)s.who=null}
function ccSpot(p){ccFreeSlot(p);const G=ccSlots(),free=G.filter(s=>!s.who);let s=null;
  // a free slot, preferring ones with no taken neighbours (no clumps)
  const lonely=free.filter(f=>!G.some(o=>o.who&&o.who!==p&&Math.abs(o.x-f.x)<16&&Math.abs(o.y-f.y)<10));
  const pool=lonely.length?lonely:free;if(pool.length)s=pool[Math.floor(rnd()*pool.length)];
  if(s)s.who=p;else s=randSpot(.3,1);pzRoute(p,s.x+(rnd()-.5)*3,s.y+(rnd()-.5)*2);p.act.st='go'}
function ccStart(){if(ccOn())return;fwCancel();if(PZ.round)stopRound();Object.assign(CC,{form:'star',boomT:-9,calls:[],ph:'in',pt:0,freed:0,slide:1,sway:0,ball:0,dark:0,red:0,flag:false,flagT:-9,song:0,fsong:0,resume:null,tap:null,sayT:T+2,fwT:T+3,bar:-1,sparks:[]});
  Object.assign(CC.star,{x:CCX1+20,dir:-1,mode:'in',mt:0,lift:0,vy:0,tx:326,hide:true,go:0,pose:'idle'});
  for(const d of PZ.dogs)d.petBy=null;for(const p of PZ.people)ccTake(p);ccPlay(CCSONGS[0]);ccHintNow();sfxSafe('chime')}
function ccEnd(){if(CC.ph!=='show')return;ccForm('star');CC.ph='out';CC.pt=0;CC.flag=false;CC.star.mode='bye';CC.star.mt=0;ccNowHide();bsSay(CC.sv,'Дякую! ❤️ З Новим роком!',2.4);ccStopMusic(1.2);ccHint('')}
function ccFree(){for(const g of [CCSLOTS,CCROWS])if(g)for(const s of g)s.who=null;for(const p of PZ.people){if(p.act&&p.act.k==='cc'){p.act=null;p.idle=rnd()*.8;p.path=null}p.lift=0;p.jx=0;p.fr=null;p.phone=null}}
function ccReset(){ccStopMusic(.1);ccNowHide();if(ccOn())ccFree();CC.ph='off';CC.slide=1;CC.ball=0;CC.dark=0;CC.red=0;CC.flag=false;CC.sparks=[];if(CC.hint)ccHint('')}

/* ---------- flag ---------- */
function ccFlagOn(){CC.flag=true;CC.flagT=T;CC.resume={song:CC.song,n:CCM.n,at:CCM.el?CCM.el.currentTime:0};CC.fsong=0;ccPlay(CCFLAG[0]);ccHintNow();ccCall(...CCCALLS[0]);
  for(const p of PZ.people)if(p.act&&p.act.k==='cc'){if(p.act.mate)ccBreak(p);p.act.st='row';p.path=null}ccRows()}
function ccFlagOff(){CC.flag=false;CC.flagT=T;const r=CC.resume||{song:CC.song,n:0,at:0};ccPlay(CCSONGS[r.song],r.n,r.at);ccHintNow();
  for(const p of PZ.people)if(p.act&&p.act.k==='cc'){p.moving=false;ccSpot(p)}}
function ccCheer(){const P=PZ.people.filter(p=>p.act&&p.act.k==='cc');for(let i=0;i<4&&P.length;i++){const p=P.splice(Math.floor(rnd()*P.length),1)[0];bsSay(p,['Ура! 💪','Слава Україні! 🇺🇦','Героям слава!','Гей! 👏'][i],2)}}
// rows facing the stage for the march: nearest free slot for everyone
function ccRows(){if(!CCROWS){const x0=BS.foot?BS.foot.x+BS.foot.rx+12:100;CCROWS=ccGrid(13,9,x0,CCX0-26,152,205,1)}for(const s of CCROWS)s.who=null;
  const P=PZ.people.filter(p=>p.act&&p.act.k==='cc');P.sort((a,b)=>a.x-b.x);
  for(const p of P)ccRow(p)}
// one person takes the nearest free place in the rows (also when somebody joins the march later)
function ccRow(p){ccFreeSlot(p);let bi=-1,bd=1e9;CCROWS.forEach((s,i)=>{if(s.who)return;const d=Math.hypot(s.x-p.x,(s.y-p.y)*2);if(d<bd){bd=d;bi=i}});if(bi<0){p.act.slot=null;return}CCROWS[bi].who=p;p.act.slot=CCROWS[bi];pzRoute(p,CCROWS[bi].x,CCROWS[bi].y)}
/* ---------- people ---------- */
function ccBreak(p){const m=p.act.mate;p.act.mate=null;p.jx=0;if(m&&m.act&&m.act.k==='cc'){m.act.mate=null;m.jx=0;if(!CC.flag)ccSpot(m)}if(!CC.flag)ccSpot(p)}
function ccNext(p){const A=p.act;A.t=0;A.mt=2.5+rnd()*3.5;const r=rnd();
  if(r<.38&&(ccSty()==='jump'||ccSty()==='smooth')){const o=PZ.people.find(q=>q!==p&&q.act&&q.act.k==='cc'&&q.act.st==='dance'&&!q.act.mate&&Math.hypot(q.x-p.x,q.y-p.y)<40);
    if(o&&ccOk((p.x+o.x)/2,(p.y+o.y)/2)){const c={x:(p.x+o.x)/2,y:(p.y+o.y)/2,a:rnd()*6.3};A.mode=o.act.mode='pair';A.mate=o;o.act.mate=p;A.c=o.act.c=c;A.side=0;o.act.side=1;o.act.t=0;o.act.mt=A.mt;bsSay(rnd()<.5?p:o,rnd()<.5?'Кружляємо! 💃':'Хо-хо! 🕺',1.6);return}}
  if(r<.85)A.mode='solo';else if(r<.94)A.mode='look';else{A.mode='look';ccSpot(p)}}
function ccPerson(p,dt){if(p.act.st!=='row'||p.path)p.fr=null;p.phone=null;const A=p.act,b=ccBeat(),s=dsc(p.y),face=(CCX0+CCX1)/2+ccOX()>p.x?1:-1;A.t+=dt;const ox=p.x,oy=p.y;
  if(A.st==='go'||(A.st==='row'&&p.path)){p.lift=0;p.jx=0;p.pose='walk';if(walkPath(p,dt,A.st==='row'?1.5:1.25)){if(A.st==='go'){A.st='dance';ccNext(p)}p.moving=false}trackSteps(p,ox,oy);return}
  if(A.st==='row'){ccMarch(p,b);return}
  if(A.t>A.mt&&!(A.mode==='pair'&&A.side===1)){if(A.mode==='pair')ccBreak(p);else ccNext(p);return}
  p.moving=false;
  if(A.mode==='pair'&&!(ccSty()==='jump'||ccSty()==='smooth')){ccBreak(p);return}
  if(A.mode==='pair'&&A.mate&&A.mate.act&&A.mate.act.k==='cc'){const c=A.c;if(A.side===0)c.a+=dt*(ccSty()==='smooth'?1.5:4.2);const a=c.a+(A.side?Math.PI:0),tx=c.x+Math.cos(a)*6*s/2,ty=c.y+Math.sin(a)*2.2;
    p.x=lerp(p.x,tx,.25);p.y=lerp(p.y,ty,.25);p.dir=A.mate.x>p.x?1:-1;p.pose='hug';p.lift=Math.abs(Math.sin(b.f*Math.PI))*1.2;trackSteps(p,ox,oy);return}
  if(A.mode==='pair'){A.mode='solo';A.mate=null}
  if(ccDance(p,b,face))return
  if(A.mode==='solo'){const k=(b.i+Math.floor(p.ph))%4;p.pose=k===0||k===2?'thumb':k===1?'throw':'idle';p.lift=Math.abs(Math.sin(b.f*Math.PI))*(1.5+(p.ph%1)*1.5);p.dir=(b.i+Math.floor(p.ph))%8<6?face:-face;p.jx=0}
  else{p.pose='lookup';p.dir=face;p.lift=0;p.jx=Math.sin(T*3+p.ph)*.6}}

// the march (flag songs): one step per beat on the spot, in a 32-beat cycle of figures:
//  0-7 march + claps on 2 and 4 · 8 all arms up "Гей!" · 9-15 march · 16-19 «кругом» (turn round), 20 turn back · 24-31 a wave of raised arms row by row
function ccMarch(p,b){const r=p.act.slot?p.act.slot.r:0,k=((b.i%32)+32)%32,step=b.i&1;p.moving=true;p.fr=step;p.jx=0;p.dir=1;
  p.lift=b.f<.22?.8:0;let pose='walk';
  if(k===8||k===9)pose='thumb';
  else if(k<8&&(k&1)&&b.f<.3)pose='give';
  else if(k>=16&&k<20){p.dir=-1;if(k===16&&b.f<.3)p.lift=1.6}
  else if(k===20&&b.f<.3)p.lift=1.6;
  else if(k>=24&&k-24===r%8){pose='thumb';p.lift=2.2*Math.sin(b.f*Math.PI)}
  p.pose=pose}
// call and response: the star calls, the crowd answers on the next beat
function ccCall(call,resp){bsSay(CC.sv,call,1.6);CC.calls.push({t:T+.75,fn:()=>{const P=PZ.people.filter(p=>p.act&&p.act.k==='cc');for(let i=0;i<6&&P.length;i++)bsSay(P.splice(Math.floor(rnd()*P.length),1)[0],resp,1.5)}})}
const CCCALLS=[['Слава Україні! 🇺🇦','Героям слава!'],['Слава нації!','Україні слава!'],['Гей-гей! 💪','Гей-гей!'],['Україна!','Понад усе! 💙💛']];

/* ---------- «Кікі»: a bang on the stage, the star becomes the big pink bodybuilder (and back) ---------- */
function ccForm(f){if(CC.ph==='off'||CC.form===f)return;CC.form=f;CC.boomT=T;CC.swapT=T+.9;CC.swT=T-.6;ccPuff();ccSmoke();
  const ox=ccOX(),x=CC.star.x+ox,y=CCY-16;for(let i=0;i<34;i++){const a=rnd()*6.283,v=30+rnd()*70;PZ.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,t0:T,c:['#ff6fae','#c9ccd8','#ffd166','#8cf03a','#ffffff'][i%5]})}

  const P=PZ.people.filter(p=>p.act&&p.act.k==='cc');for(let i=0;i<3&&P.length;i++)bsSay(P.splice(Math.floor(rnd()*P.length),1)[0],f==='buff'?['Ого! 😱','Оце м\'язи! 💪','ВАУ!'][i]:['Повернулась! ✨','Знову зірка! ⭐','Ха-ха! 😂'][i],1.8)}
const CCBF={sk:'#f2709e',sh:'#c2477a',dk:'#9a2f5c',hl:'#ffb3cf',bk:'#8cf03a',bd:'#5cb820',hr:'#8a6a48',lp:'#d0203e'};
// a big pink bodybuilder in a lime bikini, front view, ~48 px tall; pose 0 = double biceps, 1 = most muscular, 2 = one arm up
function ccBuff(sx,fy,t,pose){const C=CCBF,Q=(dx,dy,w,h,c)=>R(sx+dx,fy+dy,w,h,c);
  Q(-8,-2,5,2,C.sh);Q(3,-2,5,2,C.sh);                                                       // feet
  Q(-8,-9,5,7,C.sk);Q(3,-9,5,7,C.sk);Q(-8,-9,1,7,C.sh);Q(7,-9,1,7,C.sh);Q(-6,-8,1,3,C.hl);Q(5,-8,1,3,C.hl);   // calves
  Q(-9,-19,8,10,C.sk);Q(1,-19,8,10,C.sk);Q(-2,-19,1,10,C.sh);Q(1,-19,1,10,C.sh);Q(-6,-17,1,5,C.sh);Q(5,-17,1,5,C.sh);Q(-8,-18,1,4,C.hl);Q(7,-18,1,4,C.hl);Q(-7,-10,4,1,C.sh);Q(3,-10,4,1,C.sh);
  Q(-7,-21,14,2,C.bk);Q(-4,-19,8,1,C.bk);Q(-2,-18,4,1,C.bk);Q(-9,-21,2,1,C.bd);Q(7,-21,2,1,C.bd);   // bikini bottom
  Q(-6,-28,12,7,C.sk);Q(0,-28,1,7,C.sh);for(let r=0;r<3;r++){Q(-3,-27+r*2,2,1,C.sh);Q(1,-27+r*2,2,1,C.sh)}Q(-6,-28,1,7,C.sh);Q(5,-28,1,7,C.sh);   // abs
  for(let i=0;i<8;i++){const w=22-i;Q(-Math.floor(w/2),-36+i,w,1,C.sk)}Q(-8,-31,16,1,C.sh);Q(-10,-36,1,4,C.sh);Q(9,-36,1,4,C.sh);   // chest and lats
  Q(-7,-35,5,2,C.bk);Q(-6,-33,3,1,C.bk);Q(2,-35,5,2,C.bk);Q(3,-33,3,1,C.bk);Q(-1,-34,2,1,C.bd);Q(-5,-38,1,3,C.bd);Q(4,-38,1,3,C.bd);   // bikini top
  Q(-7,-38,14,2,C.sk);Q(-3,-40,6,2,C.sk);Q(-7,-38,2,1,C.sh);Q(5,-38,2,1,C.sh);           // traps, neck
  disc(sx-11,fy-35,4,C.sk);disc(sx+11,fy-35,4,C.sk);Q(-13,-38,2,1,C.hl);Q(11,-38,2,1,C.hl);   // shoulders
  const arm=(sd,up)=>{const k=sd;if(up){Q(k<0?-20:11,-38,9,5,C.sk);disc(sx+16*k,fy-39,3.5,C.sk);Q(k<0?-18:15,-42,3,1,C.hl);Q(k<0?-21:16,-48,5,10,C.sk);Q(k<0?-21:16,-50,5,3,C.sh);Q(k<0?-21:20,-47,1,9,C.sh)}
    else{Q(k<0?-16:11,-34,5,8,C.sk);Q(k<0?-16:15,-34,1,8,C.sh);Q(k<0?-13:7,-27,6,4,C.sk);Q(k<0?-9:5,-26,4,4,C.sh)}};
  if(pose===0){arm(-1,1);arm(1,1)}else if(pose===1){Q(-8,-41,16,3,C.sk);arm(-1,0);arm(1,0)}else{arm(-1,1);arm(1,0)}
  Q(-3,-46,6,6,C.sk);Q(-4,-48,8,2,C.hr);Q(-4,-46,1,4,C.hr);Q(3,-46,1,4,C.hr);Q(-3,-46,2,1,C.hr);   // head, hair pulled back
  Q(-2,-44,1,1,'#2a1a20');Q(1,-44,1,1,'#2a1a20');Q(0,-43,1,1,C.sh);Q(-1,-41,2,1,C.lp);
  for(let i=0;i<6;i++){const g=Math.sin(t*4+i*1.9);if(g>.6){S.globalAlpha=(g-.6)*2.4;Q([-15,13,-5,4,-7,6][i],[-40,-41,-31,-25,-16,-14][i],1,1,'#ffffff');S.globalAlpha=1}}}   // oiled shine
// a long, deep «ПУУУФФ»: a noise burst whose filter falls from bright to dull, a low thump under it
function ccPuff(){if(!SND.on||!SND.ctx)return;const C=SND.ctx,t=C.currentTime,src=C.createBufferSource(),f=C.createBiquadFilter(),g=C.createGain();
  src.buffer=SND.noise;src.loop=true;f.type='lowpass';f.Q.value=.8;f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(110,t+1.5);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+1.8);src.connect(f);f.connect(g);g.connect(SND.master);src.start(t);src.stop(t+1.9);
  tone(46,.9,'sine',.4);tone(70,.4,'sine',.2)}
// a thick cloud that hides the stage for the swap, then slowly drifts away
function ccSmoke(){const ox=ccOX(),cx=CC.star.x+ox;CC.smoke=[];for(let i=0;i<34;i++){const a=rnd()*6.283,r=rnd()*14;
  CC.smoke.push({x:cx+Math.cos(a)*r,y:CCY-20+Math.sin(a)*r*.8,vx:(rnd()-.5)*10,vy:-2-rnd()*5,r0:6+rnd()*5,t0:T+rnd()*.12,c:['#e8e0ee','#d4cadc','#f4eef6','#c8bfd2'][i%4]})}}
function ccBoomFX(sx,fy){const u=(T-CC.boomT);if(u>=0&&u<.5){S.globalAlpha=(1-u/.5)*.95;disc(sx,fy-20,10+u*90,'#fff4f8');S.globalAlpha=1}
  if(!CC.smoke)return;CC.smoke=CC.smoke.filter(q=>{const a=T-q.t0;if(a<0)return true;if(a>3.2)return false;q.x+=q.vx*(1/60);q.y+=q.vy*(1/60);
    const r=q.r0+Math.min(a,1.2)*9+a*2,al=a<1.3?.97:cl(.97-(a-1.3)/1.9,0,1);S.globalAlpha=al;disc(q.x,q.y,r,q.c);S.globalAlpha=1;return true})}

// the per-song moves for one dancer (p.fr = leg frame, p.jx = sideways sway, p.lift = jump height)
// a library of moves; each song has its own set, every dancer takes a different one and changes it every 8 beats,
// and every 32 beats the whole crowd hits the same «drop» (a big jump with arms up) — so it never looks the same twice.
// a move sets: pose, p.lift (jump), p.jx (sideways), p.fr (legs), p.dir; x = beats as a real number, f = position inside the beat
const CCMV={
  pump:(p,x,f,F)=>{p.pose=f<.5?'thumb':'idle';p.lift=Math.abs(Math.sin(f*Math.PI))*2.6},
  clapUp:(p,x,f,F)=>{p.pose=(x*2)%1<.5?'thumb':'give';p.lift=f<.15?.6:0},
  wave:(p,x,f,F)=>{const k=Math.floor(x);p.pose=k&1?'thumb':'throw';p.dir=k%4<2?F:-F;p.jx=Math.sin(x*Math.PI/2)*1.2},
  twirl:(p,x,f,F)=>{p.dir=Math.floor(x*2)&1?1:-1;p.pose='throw';p.lift=Math.abs(Math.sin(f*Math.PI))*1.4},
  duckpop:(p,x,f,F)=>{const k=Math.floor(x)%2;if(k===0){p.pose='duck';p.lift=0}else{p.pose='thumb';p.lift=Math.sin(f*Math.PI)*4}},
  shimmy:(p,x,f,F)=>{p.pose='idle';p.jx=((Math.floor(x*4)&1)?.7:-.7);p.lift=f<.2?.4:0},
  sidestep:(p,x,f,F)=>{const u=(x/2)%2;p.jx=(u<1?u:2-u)*5-2.5;p.fr=Math.floor(x)&1;p.moving=true;p.pose=Math.floor(x)%4===3?'thumb':'idle'},
  point:(p,x,f,F)=>{p.pose=Math.floor(x)%4<3?'give':'thumb';p.lift=f<.25?.5:0;p.jx=Math.floor(x)%4===3?1:0},
  headbang:(p,x,f,F)=>{p.pose=(x*2)%1<.5?'duck':'idle';p.lift=0;p.jx=(Math.floor(x)&1)?.4:-.4},
  jumpstyle:(p,x,f,F)=>{const k=Math.floor(x);p.dir=k&1?F:-F;p.pose=k&1?'throw':'idle';p.fr=k&1;p.moving=true;p.lift=Math.abs(Math.sin(f*Math.PI))*3.2},
  sway:(p,x,f,F)=>{p.jx=Math.sin(x*Math.PI/4*2)*1.8;p.lift=(Math.sin(x*Math.PI)+1)*.3;p.pose=['idle','thumb','idle','throw'][Math.floor(x/2)%4]},
  slowArms:(p,x,f,F)=>{p.jx=Math.sin(x*Math.PI/4)*2.2;p.pose=Math.floor(x/2)%2?'thumb':'hug';p.dir=Math.floor(x/8)%2?F:-F},
  lookUp:(p,x,f,F)=>{p.pose='lookup';p.jx=Math.sin(x*Math.PI/4)*1},
  flexUp:(p,x,f,F)=>{p.pose='thumb';p.lift=f<.2?.6:0;p.dir=Math.floor(x/2)%2?F:-F},
  flexSide:(p,x,f,F)=>{p.pose=Math.floor(x/2)%2?'thumb':'give';p.dir=Math.floor(x)%2?1:-1},
  squats:(p,x,f,F)=>{p.pose=Math.floor(x)%2?'duck':'give';p.lift=0},
  phone:(p,x,f,F)=>{p.pose='thumb';p.jx=Math.sin(x*Math.PI/2)*2.2;p.phone='phone'},
  phoneWide:(p,x,f,F)=>{p.pose='thumb';p.jx=Math.sin(x*Math.PI/4)*3.4;p.phone='phone';p.dir=Math.floor(x/4)%2?F:-F},
  phoneHug:(p,x,f,F)=>{p.pose='hug';p.jx=Math.sin(x*Math.PI/2)*1.5;p.dir=Math.floor(x/8)%2?F:-F},
  lighter:(p,x,f,F)=>{p.pose='thumb';p.jx=Math.sin(x*Math.PI/2)*2.4;p.phone='lighter'},
  lighterSlow:(p,x,f,F)=>{p.pose='thumb';p.jx=Math.sin(x*Math.PI/4)*3;p.phone='lighter';p.lift=(Math.sin(x*Math.PI/2)+1)*.3},
  horse:(p,x,f,F)=>{p.pose='give';p.fr=Math.floor(x*2)&1;p.moving=true;p.lift=(x*2)%1<.5?1.4:0;p.jx=Math.sin(x*Math.PI/2)*3},
  lasso:(p,x,f,F)=>{p.pose='thumb';p.lift=Math.abs(Math.sin(f*Math.PI))*1.6;p.jx=Math.sin(x*Math.PI)*1.5;p.dir=Math.floor(x/2)%2?F:-F},
  sexyLady:(p,x,f,F)=>{p.pose=Math.floor(x)%2?'give':'idle';p.jx=((Math.floor(x*2)&1)?.9:-.9);p.dir=-F},
};
const CCSET={jump:['pump','duckpop','wave','clapUp','twirl','point'],smooth:['sway','slowArms','shimmy','lookUp'],
  rave:['pump','headbang','jumpstyle','wave','duckpop'],flex:['flexUp','flexSide','squats','pump','point'],spin:['twirl','wave','sidestep','clapUp','shimmy'],
  phones:['phone','phoneWide','phoneHug','phone'],lighters:['lighter','lighterSlow','phoneHug','lighter'],gangnam:['horse','lasso','sidestep','sexyLady','horse','shimmy'],
  pie:['clapUp','sidestep','pump','point','shimmy']};
function ccDance(p,b,face){const st=ccSty(),x=b.i+b.f,ph=p.ph||0,set=CCSET[st];if(!set)return false;
  p.dir=face;p.fr=null;p.jx=0;p.lift=0;p.moving=false;p.phone=null;
  const lyr=st==='phones'||st==='lighters';
  if(!lyr&&st!=='smooth'&&((b.i%32)+32)%32>=30){p.pose='thumb';p.lift=Math.sin(b.f*Math.PI)*5;return true}   // the drop
  if(st==='gangnam'&&Math.floor(x/8)%4===3){CCMV.lasso(p,x,b.f,face);return true}                              // the whole crowd lassos together
  const mv=set[(Math.floor(x/8)+Math.floor(ph*13))%set.length];CCMV[mv](p,x+(lyr?ph*.15:0),b.f,face);return true}
/* ---------- the star on the stage ---------- */
const CCSTAR={name:'Зірка',team:'ai',skin:'#f2cdb4',hair:'#e6e8f0',hs:'quiff',style:0,coat:'#c3c7d4',inner:'#e8eaf2',pants:'#b4b8c6',pants2:'#c3c7d4',shoe:'#e8eaf2',boots:true,m:true,pat:0,glasses:true,gl:'sun',glC:'#e8eaf2',hat:false,beard:false};
function ccStarStep(dt){const st=CC.star,b=ccBeat();st.mt+=dt;const lo=CCPOLE+8,hi=CCX1-22;
  if(st.lift>0||st.vy!==0){st.vy-=260*dt;st.lift=Math.max(0,st.lift+st.vy*dt);if(st.lift<=0){st.lift=0;st.vy=0}}
  if(st.mode==='in'){if(CC.slide>.05){st.mt=0;return}if(!st.go){st.go=1;st.hide=false;st.x=CCX1-8;st.vy=110;st.dir=-1;st.pose='throw'}st.x=lerp(st.x,CCX0+54,.08);if(st.mt>1.2){st.mode='wave';st.mt=0;bsSay(CC.sv,'Всім привіт! ✨ Танцюємо!',2.2)}return}
  if(st.mode==='bye'){st.pose='thumb';st.dir=-1;if(st.mt>1.4&&st.go!==2){st.go=2;st.vy=120}if(st.mt>1.4){st.x+=dt*70;st.dir=1;if(st.x>CCX1+10)st.hide=true}return}
  if(CC.flag){const k=((b.i%32)+32)%32;st.fr=b.i&1;st.moving=true;st.dir=k>=16&&k<20?1:-1;st.pose=(k%4===0&&b.f<.6)||k===8||k===9?'thumb':'walk';if(b.f<.12&&st.lift===0&&k%4===0)st.vy=40;return}
  st.fr=null;
  {const sty=ccSty(),x=ccBx(),lo=CCPOLE+8,hi=CCX1-22;if(st.mode!=='in'&&st.mode!=='bye'&&CC.form!=='buff'&&CCSTARMV[sty]){
    const L=CCSTARMV[sty],g=Math.floor(x/4),mv=L[(g*7+Math.floor(g/3))%L.length],f=x%1;st.moving=false;st.fr=null;st.dir=-1;
    if(g!==st.g){st.g=g;if(mv==='run'||mv==='catwalk')st.tx=lo+rnd()*(hi-lo);if(mv==='bigjump'&&st.lift===0)st.vy=110;if(rnd()<.18){const S0=CCSTARSAY[sty]||CCSTARSAY.jump;bsSay(CC.sv,S0[Math.floor(rnd()*S0.length)],1.6)}}
    if(mv==='run'||mv==='catwalk'){const d=st.tx-st.x,sp=mv==='run'?55:22;if(Math.abs(d)>1){st.x+=Math.sign(d)*Math.min(Math.abs(d),sp*dt);st.dir=Math.sign(d);st.moving=true;st.pose=mv==='run'?'walk':(Math.floor(x)&1?'idle':'give')}else st.pose='thumb'}
    else if(mv==='hop'){st.pose=Math.floor(x)&1?'thumb':'throw';if(f<.1&&st.lift===0)st.vy=70;st.dir=Math.floor(x)%4<2?-1:1}
    else if(mv==='spin'){st.dir=Math.floor(x*2)&1?1:-1;st.pose='throw'}
    else if(mv==='point'){st.pose='give';st.dir=Math.floor(x/2)%2?-1:1}
    else if(mv==='mic'){st.pose=Math.floor(x)%2?'give':'thumb'}
    else if(mv==='squat'){st.pose=Math.floor(x)%2?'duck':'thumb';if(f<.1&&Math.floor(x)%2===0&&st.lift===0)st.vy=50}
    else if(mv==='sway'){st.pose=['idle','thumb','idle','throw'][Math.floor(x/2)%4];st.x=cl(st.x+Math.sin(x*Math.PI/4)*.3,lo,hi)}
    else if(mv==='horse'){st.pose='give';st.fr=Math.floor(x*2)&1;st.moving=true;st.x=cl(st.x+Math.cos(x*Math.PI/2)*.6,lo,hi);if((x*2)%1<.1&&st.lift===0)st.vy=25}
    else if(mv==='lasso'){st.pose='thumb';if(f<.1&&st.lift===0)st.vy=40}
    else if(mv==='bigjump'){st.pose='thumb'}
    else if(mv==='headbang'){st.pose=(x*2)%1<.5?'duck':'idle'}
    else if(mv==='clap'){st.pose=(x*2)%1<.5?'thumb':'give'}
    else st.pose=Math.floor(x)&1?'thumb':'throw';
    return}}
  st.moving=false;
  if(st.mt>2.2+((st.x*7)%3)){st.mt=0;const r=rnd();st.mode=r<.35?'run':r<.55?'jump':r<.7?'spin':r<.85?'wave':'dance';if(st.mode==='run')st.tx=lo+rnd()*(hi-lo);if(st.mode==='jump')st.vy=95}
  if(st.mode==='run'){const d=st.tx-st.x;if(Math.abs(d)>1){st.x+=Math.sign(d)*Math.min(Math.abs(d),55*dt);st.dir=Math.sign(d);st.moving=true;st.pose='walk'}else{st.mode='dance';st.mt=0}}
  else if(st.mode==='spin'){st.dir=Math.floor(st.mt*8)%2?1:-1;st.pose='thumb'}
  else if(st.mode==='wave'){st.dir=-1;st.pose=Math.floor(st.mt*3)%2?'thumb':'idle'}
  else if(st.mode==='jump'){st.pose='throw';st.dir=-1}
  else{st.pose=b.i%2?'thumb':'throw';st.dir=b.i%4<2?-1:1;if(b.f<.08&&st.lift===0&&rnd()<.3)st.vy=50}
  st.x=cl(st.x,lo,hi)}

/* ---------- main step (called from plazaFrame) ---------- */
function ccStep(dt){if(!ccOn()||PZ.mode!=='on')return;CC.pt+=dt;{const el=CCM.el;if(el&&!CC.flag&&CC.ph==='show'&&!CC.auto&&el.duration&&(el.ended||el.currentTime>el.duration-1)){CC.auto=1;ccNextSong(0)}}CC.calls=CC.calls.filter(c=>{if(T>=c.t){if(CC.ph==='show'&&(c.any?!CC.flag:CC.flag))c.fn();return false}return true});CC.sv.x=CC.star.x+ccOX();CC.sv.lift=CC.star.lift;if(SND.on&&SND.ctx&&!CCM.iv&&!CCM.el&&CCM.song&&CC.ph!=='out')ccPlay(CCM.song,CCM.n);if(!SND.on&&(CCM.el||CCM.iv))ccStopMusic(.2);ccNowPos();
  if(CC.tap&&T-CC.tap.t>=.4){const k=CC.tap.k;CC.tap=null;ccSingle(k)}
  if(CC.ph==='in'){CC.slide=Math.max(0,1-ez(cl(CC.pt/1.6,0,1)));if(CC.pt>=1.6){CC.slide=0;CC.ph='show';CC.swT=T}}
  if(CC.ph==='out'){if(CC.pt>2.2)CC.slide=ez(cl((CC.pt-2.2)/1.4,0,1));if(CC.pt>2.2&&!CC.freed){CC.freed=1;ccFree()}if(CC.pt>=3.7){ccReset();return}}
  const swT=T-(CC.swT||T);CC.sway=CC.ph==='show'?Math.exp(-swT*1.6)*Math.sin(swT*6.5)*4:0;
  const live=CC.ph==='show'||(CC.ph==='in'&&CC.pt>.8);
  CC.ball=cl(CC.ball+dt*(CC.ph==='out'?-.8:live?.7:0),0,1);CC.dark=cl(CC.dark+dt*(CC.ph==='out'?-.8:.8),0,1);CC.red=cl(CC.red+dt*(CC.flag?1.4:-1.4),0,1);
  ccStarStep(dt);if(CC.form==='buff')CC.star.lift=Math.min(CC.star.lift,2.5);   // she is too big to jump into the truss
  for(const p of PZ.people)if(p.act&&p.act.k==='cc')ccPerson(p,dt);else if(!p.act&&!p.bsOn&&!p.dpOn&&CC.ph==='show')ccTake(p);
  if(CC.ph==='out')return;
  // dogs: hop by the people; in the march they sit up straight and howl on the strong beat
  const b=ccBeat();if(b.i!==CC.bar){CC.bar=b.i;
    if(ccSty()==='pie'&&b.i%16===8){const P=PZ.people.filter(p=>p.act&&p.act.k==='cc'&&p.act.st==='dance');
      for(let i=0;i<5&&P.length;i++)bsSay(P.splice(Math.floor(rnd()*P.length),1)[0],'Чиє це пірожине?',1.6);
      CC.calls.push({any:1,t:T+1.5,fn:()=>{const Q=PZ.people.filter(p=>p.act&&p.act.k==='cc');if(Q.length)bsSay(Q[Math.floor(rnd()*Q.length)],'Сірожине!! 🥟',1.8)}})}
    if(ccSty()==='phones'&&b.i%32===16){const P=PZ.people.filter(p=>p.act&&p.act.k==='cc');for(let i=0;i<2&&P.length;i++)bsSay(P.splice(Math.floor(rnd()*P.length),1)[0],['Аууу 🐺','Це про нас 🥲','Мурашки…'][i],1.8)}
    if(CC.flag&&((b.i%32)+32)%32===0&&b.i>0)ccCall(...CCCALLS[Math.floor(b.i/32)%CCCALLS.length]);
    if(CC.flag&&b.i%4===0){const d=PZ.dogs[Math.floor(rnd()*PZ.dogs.length)];if(d&&rnd()<.5)bsSay(d,'Ау-у-у! 🐶',1.1);
      const R0=PZ.people.filter(p=>p.act&&p.act.st==='row'&&!p.path);for(let i=0;i<3&&R0.length;i++)bsSay(R0.splice(Math.floor(rnd()*R0.length),1)[0],'Гей!',.8)}
    if(!CC.flag&&b.i%16===0&&b.i>0){for(const sx of [CCX0+8,CCX1-8])for(let i=0;i<12;i++)PZ.fx.push({x:sx+ccOX(),y:96,vx:(rnd()-.5)*50,vy:-30-rnd()*40,t0:T,c:LIGHTC[i%5]})}}
  if(CC.flag)for(const d of PZ.dogs)if(!d.dp&&!(d.eat>0)&&!d.petBy)d.rest=Math.max(d.rest||0,.3);
  // no dog "surprises" during the concert: the countdown starts again when it ends
  if(typeof DP!=='undefined'&&DP.ph==='idle'&&BS.done&&!DP.held)DP.next=Math.max(DP.next,T+30+((T*7)%20));
  if(!CC.flag&&T>CC.sayT){CC.sayT=T+1.4+rnd()*1.6;const P=PZ.people.filter(p=>p.act&&p.act.k==='cc'&&p.act.st==='dance');if(P.length){const L=CCSAY[ccSty()]||CCSNW;bsSay(P[Math.floor(rnd()*P.length)],L[Math.floor(rnd()*L.length)],1.8)}}
  if(T>CC.fwT){CC.fwT=T+(CC.flag?2.6:1.3)+rnd();PZ.rockets.push({x:30+rnd()*324,y:150,ty:24+rnd()*50,vy:-130-rnd()*40,c:CC.flag?(rnd()<.5?'#ff4d3a':'#ffb347'):LIGHTC[Math.floor(rnd()*5)],c2:CC.flag?'#ffd9a0':LIGHTC[Math.floor(rnd()*5)]})}}

/* ---------- taps ---------- */
const ccStarHit=(x,y)=>{const st=CC.star;if(st.hide)return false;const sx=st.x+ccOX();const big=CC.form==='buff';return Math.abs(x-sx)<=(big?20:9)&&y>=CCY-st.lift-(big?48:34)&&y<=CCY+2};
const ccFlagHit=(x,y)=>{const px=CCPOLE+ccOX();return x>=px-2&&x<=px+18&&y>=68&&y<=84};
const ccSnowHit=(x,y)=>BS.built[0]&&Math.abs(x-SNM.x)<=30&&y>=38&&y<=SNM.b+2;
function ccTap(k){if(CC.tap&&CC.tap.k===k&&T-CC.tap.t<.4){CC.tap=null;ccDouble(k)}else CC.tap={k,t:T}}
function ccNextSong(say){CC.song=(CC.song+1)%CCSONGS.length;ccPlay(CCSONGS[CC.song]);if(say)bsSay(CC.sv,['Наступна! 🎶','А тепер — ця! ✨','Ще одна! 💃','Танцюємо далі! 🪩'][CC.song%4],1.6)}
function ccSingle(k){if(CC.ph!=='show')return;
  if(k==='star'){if(CC.flag){ccFlagOff();bsSay(CC.sv,'Продовжуємо! 🪩',1.6)}else ccNextSong(1)}
  else if(k==='flag'&&CC.flag){CC.fsong=(CC.fsong+1)%CCFLAG.length;ccPlay(CCFLAG[CC.fsong]);ccCall(...CCCALLS[(CC.fsong*2+1+Math.floor(rnd()*2))%CCCALLS.length])}}
function ccDouble(k){if(k==='star'&&CC.ph==='show')ccEnd();else if(k==='flag'&&CC.ph==='show'){if(CC.flag)ccFlagOff();else ccFlagOn()}}
function ccClick(x,y){
  if(ccOn()){if(CC.ph!=='show')return true;if(ccFlagHit(x,y)){ccTap('flag');return true}if(ccStarHit(x,y)){ccTap('star');return true}return !fwHit(x,y)}   // the rest of the plaza (except the box of fireworks) waits till the concert ends
  if(ccSnowHit(x,y)){const now=T;if(CC.snowT&&now-CC.snowT<.4){CC.snowT=0;if(BS.done)ccStart();else bsSay('snow','Спершу мене добудуйте ⛄',2)}else CC.snowT=now;return false}
  return false}

/* ---------- drawing ---------- */
function ccLine(x0,y0,x1,y1,c,a,w=.6){S.globalAlpha=a;S.strokeStyle=c;S.lineWidth=w;S.beginPath();S.moveTo(x0,y0);S.lineTo(x1,y1);S.stroke();S.globalAlpha=1}
// behind everything on the ground: darker sky, the disco ball, the stage with the star and the flag
function ccBack(t,dt){if(CC.dark>0){S.globalAlpha=.42*CC.dark;R(0,0,W,140,'#02030e');S.globalAlpha=1}
  if(CC.ball>0)ccBall(t);if(CC.slide<1)ccStage(t)}
function ccBall(t){const a=CC.ball,cx=336,cy=31;CC.brot=(CC.brot||0)+(1/60)*5*(1-CC.red*.9)*(1+(CC.rave||0)*2-(CC.lyr||0)*.7);const rot=CC.brot;S.globalAlpha=a;R(cx,0,1,cy-9,'#9aa0b8');
  for(let dy=-9;dy<=9;dy++){const hw=Math.floor(Math.sqrt(81-dy*dy));for(let dx=-hw;dx<=hw;dx++){const u=Math.floor((dx+rot*2)/2)&1,v=Math.floor((dy+9)/2)&1,lit=(dx-dy)<-6;
      R(cx+dx,cy+dy,1,1,(u^v)?(lit?'#f2f4fa':'#aab0c4'):(lit?'#d6dae6':'#7a8098'))}}
  if(CC.red<.9)for(let i=0;i<5;i++){const g=Math.sin(t*4+i*1.7);if(g>.6){S.globalAlpha=a*(g-.6)*2.2*(1-CC.red);const sx=cx+Math.round(Math.sin(i*2.1)*6),sy=cy+Math.round(Math.cos(i*1.3)*6);R(sx-1,sy,3,1,'#ffffff');R(sx,sy-1,1,3,'#ffffff')}}
  S.globalAlpha=1;if(CC.red>0){S.globalAlpha=.45*CC.red;disc(cx,cy,10,'#2a0606');S.globalAlpha=1}}
function ccFlag(px,t){const u=cl((T-CC.flagT)/.5,0,1),flip=u<1,sc=flip?Math.abs(Math.cos(u*Math.PI)):1,red=flip?(u<.5?!CC.flag:CC.flag):CC.flag;
  const top=red?'#c8202c':'#2a6fd6',bot=red?'#17121a':'#ffd23a',h=Math.max(1,Math.round(5*sc*2)/2);R(px,70,1,42,'#c8ccd8');disc(px+.5,69,1,'#ffd166');
  for(let c=0;c<16;c++){const off=Math.round(Math.sin(t*5-c*.5)*(c/16)*1.6*2)/2,cy=76+off;Rh(px+1+c,cy-h,1,h,top);Rh(px+1+c,cy,1,h,bot)}}
function ccStage(t){const ox=ccOX(),x0=CCX0+ox,x1=CCX1+ox,b=ccBeat(),kick=b.f<.15&&!CC.flag;
  // cables up into the dark and down to the deck
  R(x0+2,0,1,61,'#8a90a8');R(x1-3,0,1,61,'#8a90a8');R(x0,64,1,48,'#7a8098');R(x1-1,64,1,48,'#7a8098');
  // truss with spotlights
  R(x0-2,60,x1-x0+4,4,'#4a5068');R(x0-2,60,x1-x0+4,1,'#8a90a8');R(x0-2,63,x1-x0+4,1,'#2a2e3e');for(let i=0;i<(x1-x0)/4+1;i++)R(x0-2+i*4,61+(i%2),2,1,'#9aa0b8');
  for(let i=0;i<6;i++){const cx=x0+8+i*16,c=CC.flag?'#ff4d3a':LIGHTC[(i+Math.floor(b.i/2))%5];R(cx-2,64,5,4,'#24262f');R(cx-1,67,3,1,c);S.globalAlpha=.25;R(cx-2,67,5,2,c);S.globalAlpha=1}
  // speakers (cones pump on the kick)
  for(const sx of [x0+4,x1-13]){R(sx,93,9,19,'#1c1c26');R(sx,93,9,1,'#3a3a4a');disc(sx+4.5,98,kick?2.5:2,'#3e3e50');disc(sx+4.5,106,kick?3.5:3,'#3e3e50');disc(sx+4.5,106,1,'#14141c')}
  ccFlag(CCPOLE+ox,t);
  // the star
  const st=CC.star;if(!st.hide){const k=FINE,sx=Math.round((st.x+ox)*2)/2,fy=CCY-Math.round(st.lift);FINE=true;
    const form=T<(CC.swapT||0)?(CC.form==='buff'?'star':'buff'):CC.form,hid=T>CC.boomT+.12&&T<CC.boomT+1.5;if(hid){FINE=k}else{
    if(form==='buff'){const b=ccBeat();ccBuff(sx,fy,t,CC.flag?0:((b.i>>1)%3+3)%3);FINE=k}else{
    pzDrawPerson(CCSTAR,sx,fy,st.fr!=null?st.fr:st.moving?Math.floor(t*9)%2:0,st.dir<0,1.6,st.pose||'idle',t);FINE=k;
    // sequins twinkle on the suit
    for(let i=0;i<7;i++){const g=Math.sin(t*5+i*2.3);if(g>.5){S.globalAlpha=(g-.5)*1.8;R(sx-3+((i*5)%7),fy-12+((i*3)%9),1,1,'#ffffff');S.globalAlpha=1}}
    // the big star on the head
    const hx=sx+(st.dir<0?-.5:.5),hy=fy-28,sp=Math.sin(t*3)*.15;S.globalAlpha=.25;disc(hx,hy,8,'#fff6d0');S.globalAlpha=1;
    S.fillStyle='#e6e9f2';S.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+sp+i*Math.PI/5,r=i%2?2.6:6.2;S.lineTo(hx+Math.cos(a)*r,hy+Math.sin(a)*r)}S.closePath();S.fill();
    S.fillStyle='#ffffff';S.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+sp+i*Math.PI/5,r=i%2?1.2:3;S.lineTo(hx-.6+Math.cos(a)*r,hy-.6+Math.sin(a)*r)}S.closePath();S.fill();
    // singing: little notes float up
    if(CC.ph==='show')for(let i=0;i<3;i++){const u=((t*.7+i/3)%1),nx=sx+(st.dir<0?-6:6)+Math.sin(u*6+i)*3,ny=fy-24-u*16;S.globalAlpha=1-u;R(Math.round(nx),Math.round(ny),1,3,'#ffffff');R(Math.round(nx)-1,Math.round(ny)+2,2,1,'#ffffff');R(Math.round(nx)+1,Math.round(ny),1,1,'#ffffff');S.globalAlpha=1}}
    }ccBoomFX(sx,fy)}
  // deck, LED strip and a tinsel skirt
  R(x0,CCY,x1-x0,4,'#2a2a3a');R(x0,CCY,x1-x0,1,'#55556e');
  for(let i=0;i<(x1-x0)/2;i++){const c=CC.flag?(i%2?'#ff3a2a':'#5a0c0c'):LIGHTC[(i+Math.floor(t*8))%5];R(x0+i*2,CCY+4,2,1,c)}
  for(let i=0;i<x1-x0;i++){const L=7+((i*7)%4)+Math.round(Math.sin(t*3+i*.6)*.6);R(x0+i,CCY+5,1,L,i%3===0?'#ffd166':i%3===1?'#d8dce8':'#aab0c4')}}
// is a point (on someone standing behind the tree) covered by the tree? same shape as pzTree(): trunk + 7 tiers, plus the glow margin
function ccBehindTree(x,y){const {x:tx,b,h,tk}=PT,ch=h-tk,top=b-tk-ch;if(y<top-4||y>b)return false;if(y>=b-tk)return Math.abs(x-tx)<=8;
  const r=y-top,u=r/ch,tier=Math.floor(u*7),wi=u*7-tier,hw=1.5+wi*8+tier*4.3+u*4;return Math.abs(x-tx)<=hw+5}
// per-song light on top of the usual disco: the hard rave, the 2012 k-pop neon, the dark lyrical songs with phones / lighters up
function ccStyleFX(t,b,lv,ox){if(lv<=0)return;const rv=CC.rave*lv,gn=CC.gng*lv,ly=CC.lyr*lv;
  if(rv>0){   // rave: a fast laser forest, wide beams and a colour wash on every beat (~2 per second, never strobing)
    for(let i=0;i<16;i++){const o=i%2?{x:CCX0+6+((i*13)%(CCX1-CCX0-12))+ox,y:64}:{x:CCX0+(i%4<2?8:CCX1-CCX0-8)+ox,y:96},a=Math.PI/2+1-((i*.37)%1)*2.4+Math.sin(t*(1.6+i*.21)+i)*1.1;
      ccLine(o.x,o.y,o.x+Math.cos(a)*320,o.y+Math.sin(a)*320,LIGHTC[(i+b.i)%5],.5*rv,.7)}
    for(let i=0;i<6;i++){const cx=CCX0+8+i*16+ox,a=Math.PI/2+Math.sin(t*2.2+i*1.7)*.9,c=LIGHTC[(i+b.i)%5];S.globalAlpha=.16*rv;S.fillStyle=c;S.beginPath();S.moveTo(cx,68);S.lineTo(cx+Math.cos(a-.14)*200,68+Math.sin(a-.14)*200);S.lineTo(cx+Math.cos(a+.14)*200,68+Math.sin(a+.14)*200);S.closePath();S.fill()}
    S.globalAlpha=.16*rv*(1-b.f);R(0,0,W,H,LIGHTC[b.i%5]);S.globalAlpha=1;if(b.f<.08)CC.swT=Math.min(CC.swT,T-.1)}
  if(gn>0){   // 2012 neon: pink and cyan scanners crossing the plaza, a magenta glow on the bar
    for(let i=0;i<10;i++){const o={x:CCX0+(i<5?8:CCX1-CCX0-8)+ox,y:96},a=Math.PI*(i<5?.62:.38)+Math.sin(t*1.4+i*.6)*.5;ccLine(o.x,o.y,o.x+Math.cos(a)*340,o.y+Math.sin(a)*340,i%2?'#ff4fd8':'#3ff2ff',.45*gn,.7)}
    S.globalAlpha=.1*gn*(b.i%4===0?1-b.f:0);R(0,0,W,H,'#ff3fc8');S.globalAlpha=.07*gn;R(0,140,W,76,'#5a2aff');S.globalAlpha=1}
  if(ly>0){   // lyrical: the plaza goes dark, a soft warm spot on the star, phone torches / lighter flames over the crowd
    S.globalAlpha=.38*ly;R(0,0,W,H,'#05040f');S.globalAlpha=.18*ly;disc(CC.star.x+ox,CCY-16,22,'#fff1d6');S.globalAlpha=1;
    for(const p of PZ.people){if(!p.phone||p.hidden)continue;const s=dsc(p.y),hx=Math.round(p.x+(p.jx||0)+(p.dir<0?-3.5:3.5)*s),hy=Math.round(p.y-(p.lift||0)-14*s);
      if(p.y<PT.b&&ccBehindTree(hx,hy))continue;   // the tree hides the torch / flame of whoever stands behind it
      if(p.phone==='phone'){S.globalAlpha=.22*ly;disc(hx,hy-1,5+Math.sin(t*2+p.ph)*.5,'#eaf4ff');S.globalAlpha=ly;R(hx-1,hy-1,2,3,'#1a1a24');R(hx-1,hy-1,2,1,'#ffffff')}
      else{const fl=Math.sin(t*14+p.ph*7)*.5;S.globalAlpha=.25*ly;disc(hx,hy-2,4,'#ffb347');S.globalAlpha=ly;R(hx-.5,hy,1,2,'#c83a2a');R(hx-.5,hy-2+fl*.5,1,2,'#ffd166');R(hx-.5,hy-1,1,1,'#ff7a2a')}
      S.globalAlpha=1}}}
// in front of everyone: light beams, lasers, light spots, sparks, the red "Гей-гу" light
function ccFront(t,dt){const ox=ccOX(),live=CC.slide<.3?1-CC.slide/.3:0,sty=CC.ph==='show'?ccSty():'jump',lyr=sty==='phones'||sty==='lighters';
  CC.lyr=cl((CC.lyr||0)+dt*(lyr?.8:-1.2),0,1);CC.rave=cl((CC.rave||0)+dt*(sty==='rave'?2:-2),0,1);CC.gng=cl((CC.gng||0)+dt*(sty==='gangnam'?2:-2),0,1);
  const disco=live*(1-CC.red)*(1-CC.lyr*.85)*(CC.ph==='out'?cl(1-CC.pt/1.5,0,1):1),b=ccBeat();
  ccStyleFX(t,b,live*(1-CC.red),ox);
  if(disco>0){
    for(let i=0;i<6;i++){const cx=CCX0+8+i*16+ox,a=Math.PI/2+.5+Math.sin(t*.6+i*1.3)*.55,c=LIGHTC[(i*2)%5];   // soft cones from the spots
      S.globalAlpha=.07*disco;S.fillStyle=c;S.beginPath();S.moveTo(cx,68);S.lineTo(cx+Math.cos(a-.08)*170,68+Math.sin(a-.08)*170);S.lineTo(cx+Math.cos(a+.08)*170,68+Math.sin(a+.08)*170);S.closePath();S.fill();S.globalAlpha=1}
    for(let i=0;i<7;i++){const o=i<4?{x:CCX0+16+i*24+ox,y:64}:{x:336,y:31},a=Math.PI/2+(i<4?.7:.25)+Math.sin(t*(.5+i*.13)+i)*.75;   // slow sweeping lasers, no strobing
      ccLine(o.x,o.y,o.x+Math.cos(a)*300,o.y+Math.sin(a)*300,LIGHTC[i%5],.32*disco,.5)}
    for(let i=0;i<34;i++){const x=(i*53+t*(16+(i%5)*6))%W,y=146+((i*37+t*(7+(i%3)*4))%64);S.globalAlpha=.5*disco;R(Math.round(x),Math.round(y),2,1,LIGHTC[i%5]);
      if(i<12){const y2=8+((i*29+t*(5+i%4*3))%120);R(Math.round((x*1.7)%W),Math.round(y2),1,1,LIGHTC[(i+2)%5])}S.globalAlpha=1}}
  if(CC.red>0){const r=CC.red*live;
    for(let i=0;i<6;i++){const cx=CCX0+8+i*16+ox,a=-Math.PI/2+(i-2.5)*.16+Math.sin(t*.8+i)*.08;S.globalAlpha=.12*r;S.fillStyle='#ff3a2a';S.beginPath();S.moveTo(cx,62);S.lineTo(cx+Math.cos(a-.06)*120,62+Math.sin(a-.06)*120);S.lineTo(cx+Math.cos(a+.06)*120,62+Math.sin(a+.06)*120);S.closePath();S.fill();S.globalAlpha=1}
    if(CC.ph==='show')for(let i=0;i<Math.round(dt*26*r+(rnd()<dt*26*r%1?1:0));i++)CC.sparks.push({x:CCX0+10+rnd()*(CCX1-CCX0-20)+ox,y:CCY,vx:(rnd()-.5)*14,vy:-24-rnd()*30,t0:T});
    S.globalAlpha=.2*r;R(0,0,W,H,'#9a140c');S.globalAlpha=.18*r;R(0,0,W,30,'#000000');R(0,186,W,30,'#000000');S.globalAlpha=1}
  CC.sparks=CC.sparks.filter(p=>{const age=T-p.t0;if(age>1.5)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=6*dt;S.globalAlpha=cl(1.5-age,0,1);R(Math.round(p.x),Math.round(p.y),1,1,age<.5?'#ffd9a0':'#ff6a2a');S.globalAlpha=1;return true})}

/* ---------- hooks into the plaza (wrappers keep plaza.js untouched except two calls) ---------- */
{const _click=plazaClick;plazaClick=function(x,y){if(PZ.mode==='on'&&ccClick(x,y))return;_click(x,y)}}
{const _point=plazaPoint;plazaPoint=function(x,y){_point(x,y);if(PZ.mode!=='on')return;if((ccOn()&&CC.ph==='show'&&(ccStarHit(x,y)||ccFlagHit(x,y)))||(!ccOn()&&BS.done&&ccSnowHit(x,y)))DC.style.cursor='pointer';else if(ccOn()&&!FW.hot)DC.style.cursor='default'}}
{const _open=openPlaza;openPlaza=function(){ccReset();_open()}}
{const _close=closePlaza;closePlaza=function(){ccReset();_close()}}
{const _dog=pzDog;pzDog=function(d,t){if(ccOn()&&!CC.flag&&CC.ph==='show'&&!d.dp&&!(d.eat>0)){const h=Math.round(Math.abs(Math.sin(t*7+(d.ph||0)))*2*2)/2;S.save();S.translate(0,-h);_dog(d,t);S.restore()}else _dog(d,t)}}
