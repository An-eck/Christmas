/* Rooms: Reputation — «hall of fame and theatre» (ideas from Obsidian «Будиночки/Reputation», approved by the owner 21.12).
   Layout: Sarah's diamond-painting table near left by the door, Matthew's bigger stage near right, Lily's reading nook far right,
   Julie (catches flying stars) and Rose (writes thank-you letters) on the sofa, the red carpet with ropes in the middle left.
   This file: state and scene helpers, the four stations, the stage and the full-screen mini plays.
   Clickable objects, decor and scenes with several people: rooms/rep-items.js (loaded next).
   - a click on the stage or on Matthew: the camera flies in (ROOMDEF.cam → main.js) and a ~12 s play runs in the close-up;
     a click during the play skips it (ROOMDEF.camClick → interaction.js); three plays take turns, the poster picks the next one;
   - people are moved with rpAct(e, steps): e.ovr / e.ovrDraw, like the General Support and CX scenes;
   - only one big scene at a time (rpBig). Everything here is prefixed rp/RP (classic scripts share one global scope). */
'use strict';

/* ---------- state & helpers ---------- */
const RP={room:null};
// kept between visits: lamp, masks, spotlight, poster, garland mode, novel, gem palette, pictures on the walls
function rpf(){const f=fxOf('rep');return f.rp||(f.rp={lamp:1,mask:0,spot:0,play:0,fairy:0,novel:0,gem:0,flower:0,hung:0,photo:0,pswap:0,wasDark:null})}
function rs(){if(RP.room!==ROOM){for(const k of Object.keys(RP))delete RP[k];RP.room=ROOM;const f=rpf();if(f.wasDark!=null){fxOf('rep').dark=f.wasDark;f.wasDark=null}}return RP}   // per visit
const rpHere=()=>!!(ROOM&&ROOM.h.id==='rep'&&mode==='inside');
const rpAgo=(k,d)=>{const s=rs()[k];if(s==null)return -1;const u=T-s;return u>=0&&u<d?u:-1};      // seconds since k started, -1 when idle
function rpRun(k,d,fn){if(rpAgo(k,d)>=0)return false;rs()[k]=T;if(fn)fn();return true}               // start unless it already runs
function rpLater(s,fn){const r=ROOM;setTimeout(()=>{if(rpHere()&&ROOM===r)fn()},s*1000)}             // dies with the visit
const RPTAPS={};
function rpTap(key,one,two){if(RPTAPS[key]){clearTimeout(RPTAPS[key]);RPTAPS[key]=0;if(rpHere()&&!rpCam())two();return}
  RPTAPS[key]=setTimeout(()=>{RPTAPS[key]=0;if(rpHere()&&!rpCam())one()},280)}
const rpSay=(k,txt,x,top,d=2)=>speak(k==='lily'?k:'rp-'+k,txt,x,top,d);
const rpEnt=n=>ROOM&&ROOM.h.id==='rep'?ROOM.list.find(e=>e.a.name===n&&!e.out)||null:null;
const rpFree=e=>!!e&&!e.out&&!e.ovr&&!e.party&&!e.pback&&!(ROOM&&ROOM.party)&&T-e.born>1&&!e.moving;
const rpFreeAll=()=>ROOM?ROOM.list.filter(rpFree):[];
const rpShuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
// one big scene at a time: d = its longest length; it is over sooner when nobody acts any more
const rpActing=()=>rs().shop||rpShow()||(ROOM&&ROOM.list.some(e=>e.ovr===rpStep));
function rpBig(d){const b=rs();if(((b.big||0)>T&&(T-b.big0<3||rpActing()))||(ROOM&&ROOM.party)){rpSay('busy','Хвилинку, тут уже сценка 🎬',192,166,1.4);sfx.click();return false}b.big0=T;b.big=T+d;return true}
const rpClap=(d=2.6)=>{rs().clapT=T;rs().clapD=d;for(let i=0;i<22;i++)gnz('clap'+i,.05,.035,'bandpass',1500+(i%5)*260,1.2,.02+i*.09)};

/* ---------- people in scenes: a list of steps ----------
   {go:{x,y},sp} walk there · {t:sec,pose,face,hop} stay · say: bubble · fn(e): once at the start of the step · draw(e,x,y,u,t): props · till(): stay until true */
function rpAct(e,steps,end){e.ovr=rpStep;e.ovrDraw=rpDraw;e.hmov=false;e.rp={steps,i:0,t0:T,on:false,end}}
function rpStep(e,dt){const r=e.rp,s=r&&r.steps[r.i];
  if(!s){e.ovr=null;e.ovrDraw=null;e.rp=null;e.hmov=false;e.nav=null;if(r&&r.end)r.end(e);return}
  if(!r.on){r.on=true;r.t0=T;if(s.fn)s.fn(e);if(s.say)rpSay('p-'+e.a.name,s.say,e.x,e.y-46,s.sd||Math.max(1.4,s.t||1.6));if(s.face)e.dir=s.face}
  const u=T-r.t0,done=s.go?hkWalk(e,s.go,dt,s.sp||85)||u>(s.max||7):s.till?s.till()||u>12:u>=s.t;
  if(!s.go)e.hmov=false;if(done){e.hmov=false;r.i++;r.on=false}}
function rpDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y),r=e.rp,s=(r&&r.steps[r.i])||{},u=r?T-r.t0:0,hop=s.hop&&!e.hmov?Math.round(Math.abs(Math.sin(t*7+e.a.ph))*3):0;
  person(e.a,x,y-hop,e.hmov?Math.floor(t*14+e.a.ph)%2:0,(e.dir||1)<0,2,e.hmov?(s.wpose||'walk'):(s.pose||'idle'),t+(s.hop?e.a.ph:0));if(s.draw)s.draw(e,x,y-hop,u,t)}

/* ---------- the stage: near right, 30% bigger than before ---------- */
const ST={x0:298,x1:368,top:156,floor:204,base:213,mx:332,my:205};
const RP_SPOTC=['#fff1b0','#ff9ad8','#8fd8ff','#a8f0a0'];
const rpSpotC=()=>RP_SPOTC[rpf().spot%RP_SPOTC.length];
function rpStageBack(t){const {x0,x1,top,floor:fl}=ST;
  S.globalAlpha=.3;R(x0+3,ST.base,x1-x0,2,'#000');S.globalAlpha=1;
  R(x0+3,top+6,x1-x0-6,fl-top-6,'#4a0c16');for(let x=x0+6;x<x1-4;x+=6){R(x,top+6,2,fl-top-6,'#380810');R(x+3,top+6,1,fl-top-6,'#641422')}   // back drapes
  glowCone(ST.mx,top+8,ST.mx,fl,6,44,.13,rpSpotC());
  // boards in perspective, then the front of the platform
  for(let y=fl-5;y<fl+3;y++){const k=(y-fl+5)/8;R(lerp(x0+4,x0,k),y,lerp(x1-x0-8,x1-x0,k),1,y%3===0?'#6a3c20':'#8a5630')}
  R(x0,fl+3,x1-x0,ST.base-fl-3,'#4a2a18');R(x0,fl+3,x1-x0,1,'#b07a48');
  for(let x=x0+4;x<x1-3;x+=8){R(x,fl+5,4,2,'#2e180c');const on=Math.sin(t*3+x)>-.6;R(x+1,fl+1,2,2,on?'#fff1b0':'#a8864a')}}   // footlights
function rpStageFront(t){const {x0,x1,top,floor:fl}=ST,sway=Math.round(Math.sin(t*1.1)*.6);
  for(const [cx,s] of [[x0,sway],[x1-9,-sway]]){R(cx,top+4,9,fl-top+2,'#a8202a');for(let k=1;k<9;k+=3)R(cx+k,top+4,1,fl-top+2,'#7a1420');R(cx+(s>0?1:0),fl-22,9,2,'#f0c64a');R(cx,fl+4,9,2,'#6a1018')}
  R(x0-2,top,x1-x0+4,9,'#a8202a');R(x0-2,top,x1-x0+4,1,'#d0444c');R(x0-2,top+8,x1-x0+4,1,'#7a1420');for(let x=x0-2;x<x1+2;x+=2)R(x,top+9+(x%4?0:1),1,2,'#f0c64a');
  // comedy and tragedy masks; a click swaps them
  const f=rpf(),u=rpAgo('mask1',.5),sw=f.mask%2;
  for(let i=0;i<2;i++){const other=u>=0?ez(u/.5):1,from=i?0:1,mx=Math.round(316+16*(u>=0?lerp(from,1-from,other):i)),happy=(i+sw)%2===0,c=happy?'#f0c64a':'#c9ccd2',y=top+1-(u>=0?Math.round(Math.sin(u/.5*Math.PI)*(i?4:-3)):0);
    R(mx,y,8,6,c);R(mx+1,y+6,6,1,c);R(mx+2,y+2,1,1,'#1b1424');R(mx+5,y+2,1,1,'#1b1424');
    if(happy){R(mx+2,y+5,4,1,'#1b1424');R(mx+1,y+4,1,1,'#1b1424');R(mx+6,y+4,1,1,'#1b1424')}else{R(mx+2,y+4,4,1,'#1b1424');R(mx+1,y+5,1,1,'#1b1424');R(mx+6,y+5,1,1,'#1b1424')}}
  // the spotlight on top of the frame
  R(349,top-3,1,3,'#2a2230');R(345,top-9,9,6,'#2a2a33');R(345,top-9,9,1,'#5a5a66');R(343,top-8,2,4,rpSpotC())}
function rpSkull(x,y,jaw=0){R(x,y,6,4,'#f2efe8');R(x+1,y+4+jaw,4,1,'#e2ddd0');R(x+1,y+1,1,2,'#1b1424');R(x+4,y+1,1,2,'#1b1424');Rh(x+2.5,y+3,1,.5,'#1b1424');Rh(x,y,6,.5,'#ffffff')}

/* ---------- stations ---------- */
// Matthew holds the skull; every 9 s «Бути чи не бути?»
STATIONS.Matthew={house:'rep',x:ST.mx,y:ST.my,key:206,box:[ST.mx-7,173,ST.mx+7,205],
  draw(e,t){const a=e.a,x=ST.mx,y=ST.my;if(e.mT==null)e.mT=T;const cyc=(T-e.mT)%9,talk=rpAgo('skull1',2.4),drama=cyc>5.8&&talk<0;
    if(drama&&!e.mSaid&&!rpCam()){e.mSaid=1;speak('matthew','Бути чи не бути? 💀',x-8,ST.top-2,3)}if(!drama)e.mSaid=0;
    person(a,x,y,0,false,2,drama?'thumb':'give',t);const p=rpSkullPos(e,t);rpSkull(p.x,p.y,talk>=0?Math.floor(talk*8)%2:0)}};
function rpSkullPos(e,t){const drama=e&&e.mT!=null&&(T-e.mT)%9>5.8&&rpAgo('skull1',2.4)<0;return drama?{x:ST.mx+4,y:ST.my-34+Math.round(Math.sin(t*3))*.5}:{x:ST.mx+11,y:ST.my-20}}

// Lily: reads novels in English; the phone rings (or she dials) and she tells somebody off; can be sent to sleep mode, cry, or wrap up
const RP_NOVELS=[{c:'#2a4a7a',s:'«Pride and Prejudice» 📖'},{c:'#7a2a4a',s:'«Jane Eyre» 📖'},{c:'#2e6a4a',s:'«Emma» 📖'},{c:'#6a4a1a',s:'«Dracula» 🦇'},{c:'#4a3a7a',s:'«Little Women» 📖'}];
const RP_LILY_ANGRY=['Ні, я ж казала!','Ну скільки можна?!','Слухай уважно, пояснюю ще раз!','Не перебивай мене!','Я що, сама маю все робити?!'],RP_LILY_READ=['Just one more chapter… 📖','Oh, what a twist!','Oh, Mr. Darcy! 💛'];
STATIONS.Lily={house:'rep',x:284,y:160,key:157,box:[276,116,292,156],
  draw(e,t){const a=e.a,x=284,hop=hopY(rpAgo('cozy',.5),.5,3),sy=146+hop;if(!e.lst){e.lst='read';e.lt=T;e.lnext=T+7+Math.random()*7}
    const quiet=rpAgo('quiet',14)>=0,cry=rpAgo('cry',4)>=0,u=T-e.lt,set=s=>{e.lst=s;e.lt=T;e.lsaid=0};
    if(quiet||cry){if(e.lst!=='read'){set('read');e.lnext=T+9}else e.lnext=Math.max(e.lnext,T+4)}
    else if(e.lst==='read'&&T>=e.lnext&&!rpCam())set(Math.random()<.5?'ring':'dial');
    else if(e.lst==='ring'&&u>1.8||e.lst==='dial'&&u>1.4)set('call');
    else if(e.lst==='call'&&u>6.2){set('read');e.lnext=T+11+Math.random()*8;e.lread=(e.lread||0)+1;if(e.lread%2)speak('lily',pickOne(RP_LILY_READ),x,sy-30,2.6)}
    const u2=T-e.lt;if(e.lst==='call')for(const [k,at] of [[0,.4],[1,3.3]])if(e.lsaid===k&&u2>at){e.lsaid=k+1;speak('lily',pickOne(RP_LILY_ANGRY),x,sy-30,2.6)}
    const phone=e.lst==='call'||e.lst==='dial';personFront(a,x,sy,t,phone?'phone':cry?null:'read');
    if(!phone){const c=RP_NOVELS[rpf().novel%RP_NOVELS.length].c;   // the cover of the novel
      if(cry){R(x-4,sy-8,9,6,c);R(x+3,sy-19+Math.round(Math.sin(t*6)),5,5,'#ffffff');for(let k=0;k<2;k++){const p=(t*1.2+k/2)%1;R(x-2+k*4,sy-18+p*9,1,2,'#8fd0ff')}}
      else{R(x-6,sy-12,12,8,c);R(x-6,sy-12,2,8,shade(c,-.3));R(x-2,sy-10,6,1,'#f0c64a');Rh(x-1,sy-7.5,4,.5,'#f2efe8')}}
    if(rpAgo('plaid',14)>=0){for(let r=0;r<13;r++)R(x-10,sy-5+r,20,1,r%4===1?'#f0c64a':'#a8303a');for(const k of [-7,-1,5])R(x+k,sy-5,1,13,'#7a1a26');R(x-10,sy+8,20,1,'#f5e6c8')}   // the plaid blanket
    if(e.lst==='dial')bubble(x-3,sy-38,'dots');
    if(!phone&&!quiet){const ring=e.lst==='ring',s=ring?Math.round(Math.sin(t*40)):0,px=x+15,py=sy-14;R(px+s,py,6,3,'#1d1d24');R(px+1+s,py,4,1,'#9fe7ff');
      if(ring&&Math.floor(t*6)%2){Rh(px-2,py-2,.5,3,'#ffffff');Rh(px+7,py-2,.5,3,'#ffffff')}}}};

// Sarah: the diamond painting. 18×6 cells, a new one every half second (much faster when everybody helps)
const MOS={x:56,y:196,sx:82,w:18,h:6};
const RP_GEMS=[['#2a4a9a','#4a3a9a','#8a3a8a','#c84a7a','#e8785a','#f0a050'],['#1a6a5a','#2a8a5a','#5aaa4a','#9ac04a','#d8c84a','#f0a050'],['#5a1a3a','#8a2a4a','#c03a4a','#e86a5a','#f0a08a','#f8d8b0'],['#1a3a6a','#2a6a9a','#3a9ac0','#7ac8d8','#b8e8e8','#f2f8ff']];
const rpGem=(c,r)=>Math.abs(c-9)+Math.abs(r-2.5)*2<4?'#f0c64a':RP_GEMS[rpf().gem%RP_GEMS.length][r];
function rpMosN(dt=0){const s=rs(),N=MOS.w*MOS.h,e=rpEnt('Sarah');if(s.mos==null)s.mos=0;
  const help=(s.helpers||0)>0;if((e&&e.seated&&e.st)||help)s.mos+=dt*(help?26:2);
  if(s.mos>N+24)s.mos=0;return Math.min(N,Math.floor(s.mos))}
function rpMosaicTable(t){const {x,y}=MOS,s=rs(),dt=Math.min(.05,Math.max(0,T-(s.mosT||T)));s.mosT=T;const n=rpMosN(dt),e=rpEnt('Sarah'),on=e&&e.seated&&e.st;
  S.globalAlpha=.3;R(x+2,214,50,2,'#000');S.globalAlpha=1;
  R(x,y,52,8,'#c9a77a');R(x,y,52,1,'#e0c495');R(x,y+8,52,4,'#8a6a46');R(x+2,y+12,2,6,'#6a4a2e');R(x+48,y+12,2,6,'#6a4a2e');R(x+7,y+1,38,7,'#f2efe8');
  for(let r=0;r<MOS.h;r++)for(let c=0;c<MOS.w;c++){const i=r*MOS.w+c,cx=x+8+c*2,cy=y+1+r;
    if(i<n){R(cx,cy,2,1,rpGem(c,r));if(Math.sin(t*5+i*1.7)>.85)Rh(cx+.5,cy,.5,.5,'#ffffff')}else{R(cx,cy,2,1,'#dcd6cc');if((c+r)%3===0)Rh(cx+.5,cy+.25,.5,.5,'#9a948a')}}
  const spill=rpAgo('spill',9)>=0;   // the tray of gems (empty while they lie on the floor)
  if(spill){R(x+47,y+3,6,3,'#d8d8d8')}else{R(x+46,y+2,5,4,'#f2f2f2');for(let k=0;k<4;k++)Rh(x+46.5+(k%2)*2,y+2.5+(k>>1)*2,1,1,RP_GEMS[rpf().gem%RP_GEMS.length][k+1])}
  const g=rpAgo('gems1',1.3);if(g>=0)for(let i=0;i<14;i++){const p=g/1.3,gx=x+48+Math.cos(i*2.4)*p*16,gy=y+2-Math.sin(p*Math.PI)*(12+i%5*2)+p*3;R(gx,gy,1,1,rpGem(i%18,i%6));if(i%3===0)Rh(gx,gy,.5,.5,'#fff')}
  if(on){const i=Math.min(n,MOS.w*MOS.h-1),c=i%MOS.w,r=Math.floor(i/MOS.w),hx=x+8+c*2,hy=y+1+r,b=Math.round(Math.sin(t*10))*.5;Rh(hx+1,hy-6+b,.5,6,'#5a5a66');R(hx,hy-8+b,3,2,e.a.skin);Rh(hx+1,hy-.5+b,.5,.5,'#ffffff')}}
STATIONS.Sarah={house:'rep',x:MOS.sx,y:194,key:193,box:[MOS.sx-8,164,MOS.sx+8,194],
  draw(e,t){R(MOS.sx-8,186,16,10,'#6a3a30');R(MOS.sx-8,186,16,1,'#8a5a48');personFront(e.a,MOS.sx,197,t,e.waveT&&T-e.waveT<1.3?'wave':null)}};

// Julie: stars fly out of her laptop, she catches them in a net; now and then one falls — «Ой, 4,9…»
STATIONS.Julie={house:'rep',x:122,y:151,key:148,box:[114,104,130,146],
  draw(e,t){const x=122,sy=134,L=2.6;if(e.jT==null)e.jT=T;const u=T-e.jT,k=Math.floor(u/L),p=(u%L)/L,miss=k%6===5;
    personFront(e.a,x,sy,t,null);
    R(x-8,sy-1,16,2,'#8a92a4');R(x-7,sy-10,14,9,'#c9ced8');R(x-1,sy-6,2,2,'#f0c64a');S.globalAlpha=.2+.1*Math.sin(t*4);R(x-8,sy-12,16,2,'#fff1b0');S.globalAlpha=1;
    const q=Math.min(1,p/.62),sx=x+4+q*15,yy=sy-12-Math.sin(q*Math.PI*.62)*24,nx=miss?x+22:sx,ny=miss?sy-30:p<.62?lerp(sy-20,yy,q):yy+(p-.62)*10;
    // the net in her hand
    for(let i=0;i<=8;i++)Rh(lerp(x+7,nx,i/8),lerp(sy-6,ny+3,i/8),1,1,'#8a6a46');R(nx-3,ny-1,8,1,'#e9c15c');for(let r=0;r<5;r++)for(let c=r%2;c<7-r;c+=2)Rh(nx-2+c+r*.5,ny+r,1,1,'#ffffff');
    if(p<.62||miss){const fall=miss&&p>.62?(p-.62)*70:0;if(yy+fall<sy+14)rpStar(sx-2,yy-2+fall,'#ffd34a')}else rpStar(nx-1,ny,'#ffd34a');
    if(e.jk!==k){e.jk=k;if(rpHere()&&!rpCam()){if(miss)rpLater(L*.7,()=>rpSay('julie','Ой, 4,9… 😬',x,sy-34,1.6));else if(k%6===2)rpSay('julie','Є ще п\'ять! ⭐',x,sy-34,1.5)}}}};
const RPSTAR=["..#..","#####",".###.",".#.#."];
const rpStar=(x,y,c,s=1)=>{for(let r=0;r<4;r++)for(let k=0;k<5;k++)if(RPSTAR[r][k]==='#')Rh(x+k*s,y+r*s,s,s,c)};
function rpPaw(x,y,c){R(x+1,y+3,4,3,c);R(x,y+1,1,2,c);R(x+2,y,1,2,c);R(x+4,y,1,2,c);R(x+6,y+1,1,2,c)}

// Rose: writes a letter with a quill, stamps it with a paw seal and sends it off
STATIONS.Rose={house:'rep',x:190,y:151,key:148,box:[182,104,198,146],
  draw(e,t){const x=190,sy=134,L=9;if(e.oT==null)e.oT=T-2;const u=T-e.oT,k=Math.floor(u/L),p=u%L;
    personFront(e.a,x,sy,t,null);R(x-11,sy-3,22,2,'#8a5a34');R(x-11,sy-3,22,1,'#b07a48');
    if(p<8){const up=p>7?(p-7)*26:0,px=x-6+up*.7,py=sy-11-up;S.globalAlpha=p>7?8-p:1;R(px,py,12,8,'#f6efd8');R(px,py,12,1,'#ffffff');for(let r=0;r<3;r++)R(px+2,py+2+r*2,cl(Math.floor((p-r*1.6)*5),0,8),1,'#6a5a8a');
      if(p>6.2){R(px+7,py+3,5,5,'#c62a3a');Rh(px+8,py+5,3,2,'#ffb0a8');Rh(px+8,py+4,1,1,'#ffb0a8');Rh(px+10,py+4,1,1,'#ffb0a8')}S.globalAlpha=1}
    if(p<5){const r=Math.min(2,Math.floor(p/1.6)),qx=x-4+((p*5)%8),qy=sy-9+r*2;for(let i=0;i<7;i++)Rh(qx+i*.6,qy-i,1,1,i>2?'#ffffff':'#d8cfbf');R(qx-1,qy+1,2,2,e.a.skin)}   // the quill
    else if(p>5.4&&p<6.6){const d=Math.abs(p-6)*14;R(x+1,sy-13-d,5,4,'#8a4a24');R(x+2,sy-16-d,3,3,'#c98a3a');R(x+2,sy-18-d,3,2,e.a.skin)}   // the seal comes down
    if(e.ok!==k&&p>6){e.ok=k;if(rpHere()&&!rpCam()){gnz('seal',.08,.05,'lowpass',420);if(k%2===0)rpSay('rose','Дякуємо за відгук! 💌',x,sy-34,1.8)}}}};

/* ---------- the plays ---------- */
// lines: [second, who, text, seconds on screen]; who → where the bubble points (256×144 grid of the close-up)
const RP_PLAYS=[
  {t:'«Гамлет і тікет»',lines:[[1.7,'m','Закрити чи не закрити?..',2],[3.9,'m','Ось у чім тікет! 🎭',1.8],[5.9,'s','А спам ти перевірив, принце?',2.1],[8.2,'m','Бідний Йорику… він там! 😱',2]],pos:{m:[112,44],s:[152,68]}},
  {t:'«Ромео і рефанд»',lines:[[1.7,'m','О клієнте! Чи світло у твоїм вікні?',2.1],[4,'d','Гав! Поверніть кошти за м\'ячик',2],[6.2,'m','Рефанд уже летить, мов голуб! 🕊️',2.1],[8.8,'d','П\'ять зірок, Ромео! ⭐',1.8]],pos:{m:[88,44],d:[186,31]}},
  {t:'«Чекаючи на відповідь»',lines:[[1.7,'m','Клієнт відпише. Сьогодні.',1.9],[3.8,'m','Або завтра… ❄️',1.8],[5.9,'m','Або в січні… 🥶',1.8],[7.9,'p','Дзинь! «Дякую, вже не треба»',2.1]],pos:{m:[118,31],p:[186,50]}}];
const SHOW={in:.5,ov:[.35,.65],open:[.75,1.45],bow:10.2,close:[11.8,12.4],len:12.7,out:.7,rect:[285,160,96,54]};
const rpShow=()=>{const s=rs().show;return s&&!s.done?s:null};
function rpShowStart(){if(rpShow())return;const m=rpEnt('Matthew');
  if(!m||!m.seated||m.ovr||m.party){rpSay('stage','Актор ще не на сцені 🎭',ST.mx,ST.top-4,1.6);sfx.click();return}
  if(!rpBig(SHOW.len+4))return;
  const f=rpf(),s=rs();s.show={t0:T,tOut:T+SHOW.len,k:f.play%RP_PLAYS.length,ln:0,a:m.a,aud:ROOM.list.filter(e=>!e.out&&e!==m).slice(0,4).map(e=>e.a)};sayEl.classList.add('hide');hideTip();
  [196,196,262].forEach((q,i)=>gsnd('gong'+i,q,.5,'triangle',.07,.05+i*.22));gnz('curt',.7,.03,'bandpass',500,1,SHOW.open[0])}
// a click during the play: straight to the end
function rpShowSkip(){const s=rpShow();if(s&&T-s.t0>.8&&T<s.tOut)s.tOut=T}
function rpShowTick(){const s=rpShow();if(!s)return;const u=T-s.t0,P=RP_PLAYS[s.k];
  if(T<s.tOut){
    if(!s.title&&u>.65){s.title=1;speak('show-title',P.t,192,96,1)}
    const L=P.lines[s.ln];if(L&&u>=L[0]){s.ln++;const p=P.pos[L[1]];speak('show-line',L[2],p[0]*1.5,p[1]*1.5,L[3]);
      if(L[1]==='s')for(let i=0;i<5;i++)gsnd('jaw'+i,240,.05,'square',.025,i*.16);else if(L[1]==='d')sfx.bark();else if(L[1]==='p')sfx.chime();else gsnd('voice',330,.12,'triangle',.05)}
    if(!s.bow&&u>=SHOW.bow){s.bow=1;rpClap(2);[523,659,784,1047].forEach((q,i)=>gsnd('fin'+i,q,.2,'triangle',.06,i*.1))}}
  else if(T>=s.tOut+SHOW.out){s.done=true;rpf().play=(s.k+1)%RP_PLAYS.length;rs().big=T+1;burst(ST.mx,ST.top+14);rs().roseT=T;rpClap(3);rpSay('stage','Дякую! Далі: '+RP_PLAYS[rpf().play].t+' 🎭',ST.mx-6,ST.top-4,2.8)}
  if(T>=s.tOut)for(const k of ['show-line','show-title'])if(SPEECH[k])SPEECH[k].until=Math.min(SPEECH[k].until||0,T)}
function rpCam(){const s=ROOM&&ROOM.h.id==='rep'?rpShow():null;if(!s)return null;const u=T-s.t0,o=T-s.tOut;
  const k=o<0?ez(seg(u,0,SHOW.in)):1-ez(seg(o,.15,SHOW.out));if(k<=.001&&o>0)return null;
  const [x,y,w,h]=SHOW.rect;return[lerp(0,x,k),lerp(0,y,k),lerp(W,w,k),lerp(H,h,k),o<0?seg(u,SHOW.ov[0],SHOW.ov[1]):1-seg(o,0,.25)]}

// the full-screen stage: painted on its own 256×144 canvas (2× for half-pixels) with the usual primitives, then copied to the display
let RPCAN=null;
function rpCloseup(Dc,w,h,t){const s=rs().show;if(!s)return;
  if(!RPCAN){RPCAN=document.createElement('canvas');RPCAN.width=512;RPCAN.height=288}
  const keep=S;S=RPCAN.getContext('2d');S.setTransform(2,0,0,2,0,0);S.globalAlpha=1;S.imageSmoothingEnabled=false;
  try{rpPlayDraw(s,Math.min(T,s.tOut)-s.t0,t)}finally{S=keep}
  Dc.imageSmoothingEnabled=false;const k=Math.max(w/512,h/288);Dc.drawImage(RPCAN,(w-512*k)/2,(h-288*k)/2,512*k,288*k);
  Dc.font='600 '+Math.round(h/34)+"px 'Pixelify Sans',system-ui,sans-serif";Dc.textAlign='right';Dc.textBaseline='bottom';Dc.fillStyle='rgba(255,241,208,.75)';Dc.fillText('клік — пропустити',w-h*.03,h*.985)}
// everything about people is drawn twice as big: coordinates below are in the 256×144 grid
const rpBigP=fn=>{S.save();S.scale(2,2);fn();S.restore()};
function rpPlayDraw(s,u,t){const a=s.a,F=114,bow=u>=SHOW.bow;
  // backdrop, boards, light
  [rpSetHamlet,rpSetRomeo,rpSetWait][s.k](u,t);
  for(let y=F-6;y<128;y++)R(0,y,256,1,(y-F)%5===0?'#6a3c20':'#8a5630');for(let x=-20;x<276;x+=26)poly([[128+(x-128)*.86,F-6],[128+(x-128)*.86+1,F-6],[x+1,128],[x,128]],'#5a3218');
  S.globalAlpha=.12;poly([[116,0],[140,0],[186,F+8],[70,F+8]],rpSpotC());for(let r=-7;r<=7;r++){const w=58*Math.sqrt(1-(r/8)**2);R(128-w,F+7+r,w*2,1,rpSpotC())}S.globalAlpha=1;
  if(bow)rpPlayBow(s,u-SHOW.bow,t,a,F);else [rpActHamlet,rpActRomeo,rpActWait][s.k](u,t,a,F);
  R(0,128,256,16,'#3a1e10');R(0,128,256,1,'#c08a54');for(let x=8;x<256;x+=16){const on=Math.sin(t*3+x)>-.7;R(x,125,6,3,'#2a2a33');R(x+1,124,4,1,on?'#fff1b0':'#a8864a');if(on){S.globalAlpha=.12;disc(x+3,120,6,'#fff1b0');S.globalAlpha=1}}
  // the curtain, the frame with masks
  const op=u<SHOW.close[0]?ez(seg(u,SHOW.open[0],SHOW.open[1])):1-ez(seg(u,SHOW.close[0],SHOW.close[1])),cw=Math.round(lerp(130,24,op));
  for(const L of [1,0])for(let x=0;x<cw;x++){const k=x%12,c=k<2?'#6a101a':k<5?'#a8202a':k<8?'#c0303a':'#8a1822';R(L?x:255-x,0,1,130-(k<2?2:0),c)}
  for(const L of [1,0])if(op>.6)R(L?0:256-cw,74,cw,3,'#f0c64a');
  R(0,0,256,17,'#8a1822');for(let x=0;x<256;x++){const d=Math.round(5*Math.abs(Math.sin(x/32*Math.PI)));R(x,17,1,d,x%8<2?'#8a1822':'#a8202a');R(x,17+d,1,2,'#f0c64a')}
  rpBigP(()=>{for(const [mx,hp] of [[56,1],[66,0]]){const c=hp?'#f0c64a':'#c9ccd2';R(mx,1,7,6,c);R(mx+1,7,5,1,c);R(mx+1,3,1,1,'#1b1424');R(mx+5,3,1,1,'#1b1424');R(mx+2,hp?6:5,3,1,'#1b1424');R(mx+1,hp?5:6,1,1,'#1b1424');R(mx+5,hp?5:6,1,1,'#1b1424')}});
  // the audience: whoever is in the room, seen from behind
  const xs=[26,48,80,102];rpBigP(()=>s.aud.forEach((p,i)=>personBack(p,xs[i],90-(bow?Math.round(Math.abs(Math.sin(t*7+i*1.3))*3):0),t)))}
// Matthew on the big stage with a costume; x,y in the 256×144 grid
function rpActor(a,x,y,pose,t,flip,kind,f=0){rpBigP(()=>{const X=x/2,Y=y/2+(pose==='pet'?4:0),m=flip?-1:1;
    if(kind==='hamlet'){R(X-(flip?-2:7),Y-17,5,15,'#1b1424');R(X-(flip?-2:7),Y-17,1,15,'#3a2a5a')}else if(kind==='romeo'){R(X-(flip?-2:6),Y-17,4,13,'#a8303a')}
    person(a.hat?{...a,hat:false}:a,X,y/2,f,!!flip,2,pose,t);
    if(kind==='hamlet'){R(X-5,Y-19,11,2,'#ffffff');for(let i=0;i<5;i++)R(X-5+i*2+(i%2?0:.5),Y-18,1,1,'#c9ccd2');R(X-4,Y-30,9,2,'#f0c64a');for(const k of [-4,0,4])R(X+k,Y-32,1,2,'#f0c64a')}
    else if(kind==='romeo'){R(X-5,Y-31,11,3,'#2e6a4a');R(X-3,Y-33,7,2,'#2e6a4a');for(let i=0;i<5;i++)R(X-(4+i)*m,Y-33-i*.6,1,2,'#ffffff')}
    else if(kind==='wait'){R(X-6,Y-29,13,1,'#1b1424');R(X-3,Y-33,7,4,'#1b1424');R(X-3,Y-30,7,1,'#6a6a7a')}})}
function rpSetHamlet(u,t){for(let y=0;y<110;y++)R(0,y,256,1,mixHex('#141230','#3a2a5a',y/110));disc(196,34,11,'#f4edcf');S.globalAlpha=.12;disc(196,34,18,'#f4edcf');S.globalAlpha=1;
  // the castle: painted on cardboard, with a prop stick
  R(30,52,60,58,'#2a2440');R(38,36,14,20,'#2a2440');R(70,42,14,14,'#2a2440');for(const [x,y,w] of [[36,33,18],[68,39,18],[30,49,60]])for(let i=0;i<w;i+=6)R(x+i,y,3,4,'#2a2440');for(const [x,y] of [[43,44],[75,50],[50,66],[68,72]])R(x,y,4,7,Math.sin(t*2+x)>-.8?'#ffcf6a':'#8a6a3a');R(54,88,14,22,'#1a1630');
  R(176,84,34,30,'#5a5470');R(176,84,34,2,'#8a84a0');R(174,82,38,3,'#6a6480')}
function rpActHamlet(u,t,a,F){const x=lerp(70,112,ez(seg(u,1.3,2.2))),walk=u>1.3&&u<2.2,shock=u>8.2;
  rpActor(a,x,F+6-(shock?Math.round(Math.abs(Math.sin(t*9))*2):0),walk?'walk':shock?'scold':'give',t,false,'hamlet',walk?Math.floor(t*10)%2:0);
  if(!shock){const talk=u>5.9&&u<8;rpBigP(()=>rpSkull((x+24)/2,(F-36)/2+(talk?Math.sin(t*12)*.5:0),talk?Math.floor(t*8)%2:0))}
  else{const p=seg(u,8.2,9),sx=lerp(x+24,192,p),sy=lerp(F-36,70,p)-Math.sin(p*Math.PI)*22;rpBigP(()=>rpSkull(sx/2,sy/2,p>=1?Math.floor(t*6)%2:0))}
  // the ticket he cannot decide about
  if(u>1.5){const k=shock?1:0,ty=52+Math.sin(t*2)*2;R(40,ty,34,20,'#f6efd8');R(40,ty,34,3,k?'#e8414f':'#4ea3f2');for(let i=0;i<3;i++)R(44,ty+6+i*4,24-i*5,2,'#b8a888');if(k){S.save();S.translate(57,ty+11);S.rotate(-.25);R(-15,-5,30,9,'#e8414f');ptext('SPAM',-8,-3,'#ffffff');S.restore()}}}
function rpSetRomeo(u,t){for(let y=0;y<110;y++)R(0,y,256,1,mixHex('#1a1a4a','#8a3a6a',y/110));for(let i=0;i<26;i++)if(Math.sin(t*2+i*2.3)>-.4)R(28+(i*53)%200,20+(i*29)%46,1,1,'#fff6d0');
  R(156,30,60,80,'#a88a6a');for(let y=34;y<110;y+=8)for(let x=156+(y%16?0:6);x<214;x+=12)R(x,y,11,1,'#8a6e52');R(172,36,28,34,'#3a2030');R(174,38,24,32,'#ffcf8a');   // the house and the window
  for(let i=0;i<7;i++){const y=74+i*5,sw=Math.sin(i*1.4)*5;R(158+sw,y,4,4,'#2e7a4e');R(212-sw,y,4,4,'#2e7a4e');if(i%2)R(159+sw,y,2,2,'#ff8fab')}}
function rpActRomeo(u,t,a,F){const x=lerp(52,88,ez(seg(u,1.3,2.2))),walk=u>1.3&&u<2.2,joy=u>8.8;
  // the client: a dog in the window
  const talk=(u>4&&u<5.8)||joy,by=joy?-Math.round(Math.abs(Math.sin(t*8))*3):0;S.save();S.beginPath();S.rect(172,20,28,50);S.clip();
  R(180,52+by,14,18,'#c98a4a');R(178,42+by,18,13,'#c98a4a');R(176,42+by,4,11,'#7a4a24');R(194,42+by,4,11,'#7a4a24');R(182,46+by,2,2,'#1b1424');R(190,46+by,2,2,'#1b1424');R(185,49+by,4,2,'#1b1424');R(184,52+by,6,talk?1+Math.floor(t*8)%2*2:1,'#8a2a3a');R(180,38+by,14,4,'#ffd1e6');R(186,36+by,3,3,'#e8414f');S.restore();
  R(164,68,44,4,'#8a6246');R(164,72,44,14,'#6a4a34');for(let i=0;i<7;i++)R(167+i*6,72,2,13,'#a87c58');
  rpActor(a,x,F+6,walk?'walk':u>6.2?'thumb':'give',t,false,'romeo',walk?Math.floor(t*10)%2:0);
  if(u<6.2)rpBigP(()=>{const X=(x+26)/2,Y=(F-22)/2;R(X,Y,1,6,'#2e7a4e');R(X-1,Y-3,3,3,'#e8414f')});   // a rose
  // the refund flies on little wings
  if(u>6.4){const p=ez(seg(u,6.4,8.4)),cx=lerp(x+22,186,p),cy=lerp(64,54,p)-Math.sin(p*Math.PI)*26,wg=Math.floor(t*10)%2;if(p<1){disc(cx,cy,6,'#f0c64a');disc(cx,cy,4,'#ffe08a');R(cx-1,cy-3,2,6,'#a8862a');for(const m of [-1,1]){R(cx+(m<0?-14:7),cy-4-(wg?4:0),7,3,'#ffffff');R(cx+(m<0?-11:7),cy-1-(wg?2:0),4,2,'#dfe6f7')}}}
  if(joy)for(let i=0;i<5;i++){const q=seg(u,8.8+i*.13,9.1+i*.13);if(q>0)rpStar(160+i*12,102-q*8,'#ffd34a',2)}}
function rpSetWait(u,t){for(let y=0;y<110;y++)R(0,y,256,1,mixHex('#3a4a6a','#a8b8d0',y/110));for(let x=0;x<256;x++)R(x,96+Math.round(Math.sin(x*.03)*4),1,16,'#dfe6f7');
  R(186,46,5,64,'#4a3428');for(const [x0,y0,x1,y1] of [[188,60,168,42],[188,52,208,34],[188,70,212,58],[176,49,170,34]])for(let i=0;i<=12;i++)R(lerp(x0,x1,i/12),lerp(y0,y1,i/12),2,2,'#4a3428');R(168,40,3,4,'#6fae5a')}   // one leaf left
function rpActWait(u,t,a,F){const x=118,fall=u>8.9;
  R(84,F-10,68,4,'#8a5a34');R(84,F-10,68,1,'#b07a48');R(90,F-6,4,12,'#5a3820');R(142,F-6,4,12,'#5a3820');
  if(fall){rpBigP(()=>person(a.hat?{...a,hat:false}:a,x/2,(F+8)/2,0,false,2,'lieB',t))}
  else{rpBigP(()=>{const X=x/2,sy=(F-10)/2;personFront(a.hat?{...a,hat:false}:a,X,sy,t,u>7.8?'phone':null);R(X-7,sy-27,15,1,'#1b1424');R(X-4,sy-31,9,4,'#1b1424');
      const sn=Math.min(5,Math.floor(seg(u,3.4,7.6)*6));if(sn>0){R(X-4,sy-31-sn,9,sn,'#ffffff');R(X-7,sy-28,15,1,'#ffffff');R(X-6,sy-15,3,Math.min(2,sn),'#ffffff');R(X+4,sy-15,3,Math.min(2,sn),'#ffffff')}   // snow piles up on him
      const bd=Math.floor(seg(u,4.6,7.4)*6);if(bd>0){R(X-3,sy-17,7,bd,'#dfe6f7');R(X-1,sy-17+bd,3,1,'#dfe6f7')}})}   // and the beard grows
  // the calendar loses its pages
  R(28+8,30,30,30,'#ffffff');R(36,30,30,7,'#e8414f');const d=u<3.8?0:u<5.9?1:2;ptext(['21','22','31'][d],44,42,'#1b1424');for(const at of [3.8,5.9]){const p=seg(u,at,at+1.1);if(p>0&&p<1)R(40+p*36,34+p*60,16,14,'#f2efe8')}
  for(let i=0;i<34;i++){const sx=(i*47+t*(8+i%5*3))%256,sy=(i*31+t*(16+i%4*6))%112;R(sx,sy,i%3?1:2,i%3?1:2,'#ffffff')}}
function rpPlayBow(s,u,t,a,F){const b=Math.floor(u*1.6)%2,kind=['hamlet','romeo','wait'][s.k];rpActor(a,128,F+6,b?'pet':'thumb',t,false,kind);
  // roses from the audience
  const src=[52,96,160,204];for(let i=0;i<12;i++){const p=seg(u,.1+i*.1,.8+i*.1);if(p<=0)continue;const x=lerp(src[i%4],86+(i*37)%88,p),y=lerp(140,F+2+(i%3)*3,p)-Math.sin(p*Math.PI)*56;R(x,y,2,7,'#2e7a4e');R(x-2,y-4,6,5,i%3?'#e8414f':'#ff9ab8');R(x-1,y-4,3,2,'#ffb0b8')}
  for(let i=0;i<18;i++){const p=(u*.5+i*.13)%1;R(30+(i*41)%200,20+p*96,2,2,['#ffd34a','#ff8cc4','#7bdff2'][i%3])}}
