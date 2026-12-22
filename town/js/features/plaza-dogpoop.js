/* Tree plaza: a dog's "surprise". First 15 s after the big snowman is finished (or 15 s after entering, if it already stands), then every 30–50 s,
   even while gifts are swapped or the dogs are fed a dog runs to the right-hand corner by the trodden paths, turns a few
   tight circles, squats and leaves a little pile. Someone steps in it (curses, shakes and wipes the foot, leaves brown
   prints), then Teresa (Оля) comes, kicks snow over it, whistles looking at the sky and runs off to the others.
   During the round dance the pile lands on the ring line and a dancer steps out of the ring and back.
   Not while the big snowman is being built. Everything here is prefixed dp/DP (one global scope). */
'use strict';
// squatting dog: rump low, back arched, tail up (same 11-wide grid as DOGF)
const DOGPOO=["........#d.","#.......###","#......###k",".#....###..",".######.#..","####....#..","###.....#.."];
const DP={ph:'idle',next:0,held:1,dog:null,spot:null,poop:null,mound:null,marks:[],step:null,cov:null,t:0,dirty:[],wait:0,old:[]};
const DPRING={x:PC.x+Math.cos(.35)*PC.rx*.68,y:PC.y-2+Math.sin(.35)*PC.ry*.92};   // a point on the round-dance line, right side
const dpPick=a=>a[Math.floor(rnd()*a.length)];
function dpOnOpen(){for(const p of PZ.people){p.dpOn=0;p.dpRing=0}Object.assign(DP,{ph:'idle',held:1,first:T+90,next:T+90,dog:null,spot:null,poop:null,mound:null,marks:[],step:null,cov:null,t:0,dirty:[],wait:0,old:[]})}
const dpFree=p=>!p.bsOn&&!p.dpOn&&(!p.act||['wander','run','circle','ring'].includes(p.act.k));
// the most trodden spot in the right-hand corner (away from the dog beds and bowls)
function dpFindSpot(){let best=null,bs=-1;
  for(let x=322;x<=368;x+=3)for(let y=172;y<=200;y+=2){const [nx,ny]=nrm(x,y),r=Math.hypot(nx,ny);if(r<.7||r>.97)continue;
    if(BEDS.some(b=>Math.hypot(b.x-x,b.y-y)<17))continue;if(PZ.feed&&PZ.feed.bowls.some(b=>Math.hypot(b.x-x,b.y-y)<14))continue;
    let s=0;for(let dy=-1;dy<=1;dy++)for(let dx=-2;dx<=2;dx++)s+=PG[(y+dy)*W+x+dx]||0;s+=rnd()*.3;if(s>bs){bs=s;best={x,y}}}
  return best||{x:342,y:180}}
function dpStart(){let dogs=PZ.dogs.filter(d=>d.bowl==null&&!d.petBy);if(!dogs.length)dogs=PZ.dogs.filter(d=>d.bowl==null);if(!dogs.length)dogs=PZ.dogs.slice();if(!dogs.length){DP.next=T+5;return}
  const d=dpPick(dogs);if(d.bowl!=null&&PZ.feed){const b=PZ.feed.bowls[d.bowl];if(b&&b.dog===d)b.dog=null;d.bowl=null;d.eat=0;d.wag=0}if(d.petBy){if(d.petBy.act&&d.petBy.act.k==='pet'){d.petBy.act=null;d.petBy.idle=.1}d.petBy=null}d.dp=1;d.rest=0;d.bed=-1;d.chase=null;d.path=null;DP.dog=d;
  DP.spot=PZ.roundGo?{...DPRING}:dpFindSpot();DP.ring=PZ.roundGo;
  const s=dsc(DP.spot.y);pzRoute(d,DP.spot.x+6*s,DP.spot.y);DP.ph='go';DP.t=0}
/* ---------- the dog ---------- */
function dpDog(dt){const d=DP.dog,sp=DP.spot,s=dsc(sp.y);DP.t+=dt;const ox=d.x,oy=d.y;
  if(DP.ph==='go'){if(walkPath(d,dt,1.6)||DP.t>9){DP.ph='circle';DP.t=0;DP.a0=Math.atan2(d.y-sp.y,(d.x-sp.x)/2)}trackSteps(d,ox,oy,1);return}
  if(DP.ph==='circle'){const u=DP.t/2.4,a=DP.a0+u*Math.PI*2*2.5;d.x=sp.x+Math.cos(a)*4*s;d.y=sp.y+Math.sin(a)*1.6;d.dir=-Math.sin(a)>0?1:-1;trackSteps(d,ox,oy,1);
    if(u>=1){DP.ph='squat';DP.t=0;d.dir=rnd()<.5?1:-1;d.x=sp.x+d.dir*4.5*s;d.y=sp.y;d.dpSquat=1}return}
  if(DP.ph==='squat'){if(DP.t>1.2&&!DP.poop){DP.poop={x:sp.x,y:sp.y+.3,t0:T}}if(DP.t>2.3){d.dpSquat=0;DP.ph='kick';DP.t=0}return}
  if(DP.ph==='kick'){d.dpKick=1;if(rnd()<dt*14){const rx=d.x-d.dir*5*s;BS.parts.push({x:rx,y:d.y-1,vx:-d.dir*(30+rnd()*40),vy:-20-rnd()*30,t0:T,c:'#ffffff',life:.7,g:90})}
    if(DP.t>1.1){d.dpKick=0;d.dp=0;const q=randSpot(.5,1);pzRoute(d,q.x,q.y);d.wag=0;DP.dog=null;DP.ph='wait';DP.t=0;DP.wait=0}}}
/* ---------- someone steps in it ---------- */
const DPCURSE=['Серйозно?!','Ну ні-і-і!','Та за що?!','Фу-у-у! 🤢','Це чия собака?!'],DPAFTER=['Фу… 🤢','Бррр…','Ну й вечір…','Нові ж черевики…'];
function dpTake(p,role){p.lift=0;p.jx=0;p.fr=null;p.dpRing=p.act&&p.act.k==='ring'?1:0;if(p.act&&p.act.k==='pair')endPair(p.act.M);p.act={k:'dp',role};p.dpOn=1;p.path=null;p.held=null;p.poseT=0;return p}
function dpStepOn(p){DP.step={p,t:0,said:0};DP.ph='step';DP.t=0;p.act={k:'dp',role:'step'};p.dpOn=1;p.path=null;p.moving=false;p.pose='idle';pzSay(p,'ex',.9);
  DP.poop.squash=1;DP.marks.push({x:p.x-2,y:p.y,w:4,t0:T})}
function dpWait(dt){const pp=DP.poop;DP.wait+=dt;
  // a dancer passing over it during the round
  if(PZ.roundGo&&!DP.walker){for(const p of PZ.people){if(p.bsOn||p.dpOn||isTeresa(p))continue;if(Math.abs(p.x-pp.x)<2.5*dsc(p.y)&&Math.abs(p.y-pp.y)<2.2){p.dpRing=1;dpStepOn(p);return}}
    if(DP.wait<7)return}
  if(!DP.walker){let c=PZ.people.filter(p=>dpFree(p)&&!isTeresa(p));if(!c.length)c=PZ.people.filter(p=>!p.bsOn&&!p.dpOn&&!isTeresa(p)&&!(p.act&&p.act.k==='feed'));c=c.sort((a,b)=>Math.hypot(a.x-pp.x,a.y-pp.y)-Math.hypot(b.x-pp.x,b.y-pp.y)).slice(0,4);
    if(!c.length)return;const w=dpTake(dpPick(c),'walk');DP.walker=w;pzRoute(w,pp.x,pp.y)}
  const w=DP.walker,ox=w.x,oy=w.y;w.pose='walk';const done=walkPath(w,dt);trackSteps(w,ox,oy);
  if(done||Math.hypot(w.x-pp.x,w.y-pp.y)<1.5){DP.walker=null;dpStepOn(w)}}
function dpReact(dt){const S_=DP.step,p=S_.p,t=(S_.t+=dt),s=dsc(p.y),ft=p.x+p.dir*2*s;p.moving=false;
  if(t<.6){p.pose='idle';return}
  if(t<2.3){p.pose='scold';if(!S_.said){S_.said=1;pzSay(p,'curse',2.2);bsSay(p,dpPick(DPCURSE),2.2)}return}
  if(t<4.1){p.pose='shake';if(rnd()<dt*10)BS.parts.push({x:ft+p.dir*2*s,y:p.y-2*s,vx:p.dir*(10+rnd()*30),vy:-15-rnd()*25,t0:T,c:'#6e4826',life:.6,g:120});
    if(rnd()<dt*3)DP.marks.push({x:ft+p.dir*(3+rnd()*8)*s,y:p.y+(rnd()-.5)*3,w:1,t0:T});return}
  if(t<6.4){p.pose='wipe';if(!S_.moved){S_.moved=1;p.x+=p.dir*5*s}if(rnd()<dt*5)DP.marks.push({x:ft+(rnd()*5-1)*p.dir*s,y:p.y+(rnd()-.5)*1.5,w:1+Math.round(rnd()*2*s),t0:T});return}
  // off it goes, grumbling, the first few prints brown
  bsSay(p,dpPick(DPAFTER),1.8);DP.dirty.push({p,n:4,lx:p.x,ly:p.y});
  if(p.dpRing){p.act={k:'dp',role:'back'};DP.back=DP.back||[];DP.back.push(p)}else{p.dpOn=0;const q=randSpot(.5,1);pzRoute(p,q.x,q.y);p.act={k:'wander'}}
  DP.step=null;DP.ph='cover';DP.t=0;DP.cov=null}
/* ---------- Teresa covers it up ---------- */
const isTeresa=p=>p.a.name==='Teresa';
function dpTeresa(){const T0=PZ.people.find(isTeresa);if(T0)return T0;return PZ.people.find(p=>p.a.team==='dog'&&!p.bsOn)}
function dpCover(dt){const pp=DP.poop;DP.t+=dt;
  if(!DP.cov){const te=dpTeresa();if(!te)return dpEnd();const busy=te.bsOn||te.dpOn||(te.act&&!['wander','run','circle','ring','pair','pet'].includes(te.act.k));
    if(te.act&&te.act.k==='feed')return;if(busy&&!te.bsOn&&!te.dpOn&&DP.t<4)return;if(te.bsOn||te.dpOn)return;if(te.act&&(te.act.k==='pair'||te.act.k==='pet')&&DP.t<2.5)return;if(te.act&&te.act.k==='pet'&&te.act.d){te.act.d.petBy=null}
    const side=te.x>=pp.x?1:-1,s=dsc(pp.y);dpTake(te,'cover');DP.cov={p:te,t:0,ph:'to',tx:pp.x+side*7*s,ty:pp.y};pzRoute(te,DP.cov.tx,DP.cov.ty);return}
  const C=DP.cov,te=C.p,s=dsc(te.y);
  if(C.ph==='to'){const ox=te.x,oy=te.y;te.pose='walk';const ok=walkPath(te,dt,1.2);trackSteps(te,ox,oy);if(ok||Math.hypot(te.x-C.tx,te.y-C.ty)<1.5){C.ph='look';C.t=0;te.moving=false;te.dir=pp.x>te.x?1:-1}return}
  C.t+=dt;te.moving=false;
  if(C.ph==='look'){if(C.t<.1)pzSay(te,'dots',1.1);if(C.t>1.1&&!C.q){C.q=1;bsSay(te,'Хм… 🤔',1.4)}
    te.pose=C.t>1.4&&C.t<2.4?'sad':'idle';if(C.t>2.4&&C.t<3.2)te.dir=Math.floor(C.t*4)%2?1:-1;   // tilts her head, looks round
    if(C.t>3.2){te.dir=pp.x>te.x?1:-1;C.ph='kick';C.t=0;DP.mound={x:pp.x,y:pp.y+.4,h:0,t0:T}}return}
  if(C.ph==='kick'){te.pose='wipe';const ft=te.x+te.dir*3*s;if(rnd()<dt*16)BS.parts.push({x:ft,y:te.y-1,vx:(pp.x-ft)*(2+rnd()*2),vy:-18-rnd()*22,t0:T,c:'#ffffff',life:.55,g:110});
    DP.mound.h=Math.min(1,C.t/1.9);if(C.t>2){C.ph='whistle';C.t=0;bsSay(te,'♪ фьюю-фью ♪',2.2)}return}
  if(C.ph==='whistle'){te.pose='lookup';if(rnd()<dt*3)BS.parts.push({x:te.x+te.dir*3*s,y:te.y-15*s,vx:te.dir*8,vy:-14,t0:T,c:'#ffd166',life:1.1,g:-4,note:1});
    if(C.t>2.2){// and off she runs to the others
      if(te.dpRing&&PZ.round){te.act={k:'dp',role:'back'};DP.back=DP.back||[];DP.back.push(te)}
      else{te.dpOn=0;const o=dpPick(PZ.people.filter(q=>q!==te&&!q.dpOn&&!q.bsOn))||{x:200,y:190};pzRoute(te,o.x+(rnd()<.5?-12:12),o.y);te.act={k:'run'}}
      dpEnd()}}}
function dpEnd(){DP.ph='idle';DP.cov=null;DP.walker=null;DP.next=T+30+rnd()*20}
// dancers who stepped out of the ring walk back to their place in it
function dpBack(dt){if(!DP.back||!DP.back.length)return;const P=PZ.people.filter(p=>!pzRingOut(p)),n=P.length;
  DP.back=DP.back.filter(p=>{if(!PZ.round){p.dpOn=0;p.act=null;p.idle=.1;return false}const i=P.indexOf(p),r=ringPos(i,n),d=Math.hypot(r.x-p.x,r.y-p.y),ox=p.x,oy=p.y;
    if(d<3){p.dpOn=0;p.dpRing=0;p.act={k:'ring'};return false}const sp=Math.min(d,p.spd*1.6*dt);p.x+=(r.x-p.x)/d*sp;p.y+=(r.y-p.y)/d*sp;p.dir=r.x>p.x?1:-1;p.moving=true;p.pose='walk';trackSteps(p,ox,oy);return true})}
// while it all happens, passers-by keep a little clear of the spot so the scene stays visible
function dpZone(){return DP.spot&&['circle','squat','kick','wait','step','cover'].includes(DP.ph)?{x:DP.spot.x,y:DP.spot.y,rx:15,ry:6}:null}
function dpBlock(x,y){const Z=dpZone();return !!Z&&bsIn(x,y,Z,3)}
function dpKeepClear(){const Z=dpZone();if(!Z)return;for(const p of PZ.people){if(p.dpOn||p.bsOn||(p.act&&p.act.k==='ring'))continue;if(bsIn(p.x,p.y,Z,0)){const q=bsOut(p.x,p.y,Z,0);p.x=q.x;p.y=cl(q.y,146,213);
    // whoever was heading through the spot goes somewhere else instead of pressing against it
    if(p.dpShoo!==DP.next){p.dpShoo=DP.next;if(p.act&&p.act.k==='pair')endPair(p.act.M);const r=randSpot(.5,1);pzRoute(p,r.x,r.y);p.act={k:'wander'};p.poseT=0}}}}
function dpStep(dt){if(PZ.mode!=='on')return;dpKeepClear();
  // brown prints for the first steps after it
  DP.dirty=DP.dirty.filter(q=>{const p=q.p,s=dsc(p.y);if(Math.hypot(p.x-q.lx,p.y-q.ly)>3.2*s){q.lx=p.x;q.ly=p.y;q.n--;DP.marks.push({x:p.x-1,y:p.y,w:Math.max(1,Math.round(1.5*s)),t0:T})}return q.n>0});
  DP.marks=DP.marks.filter(m=>T-m.t0<60);if(DP.mound&&T-DP.mound.t0>62){DP.mound=null;DP.poop=null}DP.old=DP.old.filter(m=>T-m.t0<62);
  dpBack(dt);
  if(DP.ph==='idle'){if(!BS.done){DP.held=1;return}if(DP.held){DP.held=0;DP.next=T+15}if(T>=DP.next){if(DP.mound)DP.old.push(DP.mound);DP.mound=null;DP.poop=null;dpStart()}return}
  if(DP.ph==='go'||DP.ph==='circle'||DP.ph==='squat'||DP.ph==='kick'){if(DP.dog)dpDog(dt);return}
  if(DP.ph==='wait'){dpWait(dt);return}
  if(DP.ph==='step'){dpReact(dt);return}
  if(DP.ph==='cover')dpCover(dt)}
/* ---------- drawing ---------- */
function dpGround(){for(const m of DP.marks){const a=cl(1-(T-m.t0)/60,0,1)*.8;if(a<=0)continue;S.globalAlpha=a;R(Math.round(m.x),Math.round(m.y),m.w,1,'#6e4826');S.globalAlpha=1}}
function dpPoopDraw(t){const p=DP.poop,s=dsc(p.y),x=Math.round(p.x),y=Math.round(p.y),k=FINE;FINE=true;
  if(p.squash){R(x-2.5*s,y-.5*s,5*s,1*s,'#5a3a1e');R(x-1.5*s,y-1*s,3*s,.5*s,'#7a5230')}
  else{const u=cl((T-p.t0)/.25,0,1);R(x-2*s,y-1*s*u,4*s,1*s*u,'#5a3a1e');R(x-1.5*s,y-2*s*u,3*s,1*s*u,'#6e4826');R(x-1*s,y-3*s*u,2*s,1*s*u,'#7a5230');R(x-.5*s,y-3.5*s*u,1*s,.5*s*u,'#94683e');R(x-1*s,y-2*s*u,.5*s,.5*s,'#94683e')}
  FINE=k;
  // steam in the frosty night air, for the first ~20 s
  if(T-p.t0<20&&!DP.mound)for(let i=0;i<2;i++){const ph=((t*.7+i*.5)%1);S.globalAlpha=.45*(1-ph);R(Math.round(x-1+i*2+Math.sin(t*3+i*2)*1.5),Math.round(y-4*s-ph*8),1,2,'#ffffff');S.globalAlpha=1}}
function dpMoundDraw(m){const age=T-m.t0,mel=age>45?cl(1-(age-45)/17,0,1):1,h=m.h*mel;if(h<=.02)return;const s=dsc(m.y),x=m.x,y=Math.round(m.y),k=FINE;FINE=true;
  const w=4.5*s*(.6+.4*h),hh=Math.max(1,Math.round(3*s*h));
  for(let r=0;r<hh;r++){const ww=w*Math.sqrt(1-(r/hh)**2);R(Math.round((x-ww)*2)/2,y-r-1,Math.round(ww*4)/2,1,r===0?'#c9d3ec':r<hh-1?'#eef2fb':'#ffffff')}
  R(Math.round(x-w*.4),y-hh,Math.max(1,Math.round(w*.5)),1,'#ffffff');FINE=k}
function dpItems(items,t){if(DP.poop&&!(DP.mound&&DP.mound.h>=.6))items.push({y:DP.poop.y-.3,draw:()=>dpPoopDraw(t)});for(const m of DP.mound?[...DP.old,DP.mound]:DP.old)items.push({y:m.y-.2,draw:()=>dpMoundDraw(m)})}
