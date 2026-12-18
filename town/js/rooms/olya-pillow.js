/* Dog Experts: when her little dog grabs the cushion that fell off the sofa, Olya (Teresa) drops whatever she is doing,
   runs after it out of the door, comes back 3–4 s later carrying the cushion, puts it back on the sofa, the guilty dog
   trots in after her and gets a pat. Then: if what she was doing is still going on (party at the tree, scolding the
   smokers, chasing the dog round the rug), she goes back to it; otherwise she sits down on the sofa.
   Prefix op/OP (classic scripts share one global scope). */
'use strict';
const OPSOFA={x:190,y:148},OPPLACE={x:138,y:156},OPMID={x:62,y:160},OPSLOT={x:117,y:123};
// called by the cushion thief at the moment the dog grabs the cushion; false = Olya isn't here (the cushion comes back by itself)
function opStart(s){const e=ent('Teresa');if(!e||e.out||e.pil)return false;
  e.pilPrev={ovr:e.ovr,ovrDraw:e.ovrDraw,scP:e.scP,scT:e.scT,said:e.said,round:e.round,thrown:e.thrown};
  e.pil={ph:'run',t0:T,s,wp:0};e.ovr=opStep;e.ovrDraw=opDraw;e.party=false;e.pmov=false;e.pback=null;e.hmov=false;s.ol=1;return true}
// her chase round the rug is over while she was away: the little dog has already run off, she just sits down
function opEndChase(e){if(!e.sitT)e.sitT=T;if(!e.fleeAt){e.fleeAt=e.rt-1.25;e.fleeFrom={x:RDOOR.x,y:RDOOR.y}}}
function opDone(e){e.pil=null;e.ovr=null;e.ovrDraw=null;e.hmov=false;e.pilPrev=null}
const opRun=(e,p,dt,sp)=>hkWalk(e,p,dt,sp);
function opStep(e,dt){const P=e.pil,s=P.s,u=T-P.t0;e.rt=(e.rt||0)+dt;   // her own little routine keeps its clock running while she is away
  if(P.ph==='run'){const w=P.wp?{x:RDOOR.x,y:RDOOR.y}:OPMID,th=thiefState(),dg=th&&th.dog,od=Math.hypot(e.x-RDOOR.x,e.y-RDOOR.y);
    // she only ever runs BEHIND the dog: she sets off once it has run past her, and keeps a good step behind it until it is out
    if(dg){const dd=Math.hypot(dg.x-RDOOR.x,dg.y-RDOOR.y);if(!P.go&&(dd<od-12)&&dg.run)P.go=1;
      if(!P.go||od<dd+30){e.hmov=false;e.dir=dg.x>e.x?1:-1;return}}
    else P.go=1;
    if(opRun(e,w,dt,90)){if(P.wp){P.ph='out';P.t0=T}else P.wp=1}
    if(od<34)ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+.6);return}
  if(P.ph==='out'){e.hmov=false;
    if(u>.6&&!P.a){P.a=1;sp('olya-out','Ану стій! 🏃‍♀️',RDOOR.x+22,RDOOR.y-58,1.8)}
    if(u>1.9&&!P.b){P.b=1;sfx.bark();sp('olya-out2','Гав-гав! 🐶',RDOOR.x+30,RDOOR.y-40,1.4)}
    if(u>3.5&&!s.pup){s.pup={x:RDOOR.x,y:RDOOR.y,ph:'in',dir:1,t0:T};ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+2.2)}   // the guilty pup comes back in first…
    if(u>4.4){P.ph='in';P.t0=T;P.wp=0;e.x=RDOOR.x;e.y=RDOOR.y;ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+1.2)}return}   // …and Olya with the cushion right behind it
  if(P.ph==='in'){
    const w=P.wp?OPPLACE:OPMID;if(opRun(e,w,dt,62)){if(P.wp){P.ph='place';P.t0=T;e.dir=-1}else P.wp=1}return}
  if(P.ph==='place'){e.hmov=false;e.dir=-1;
    if(u>.4&&!s.back){s.back=T;dsnd.slap(.25);sp('olya','Ось так 😌',OPPLACE.x,OPPLACE.y-50,1.8)}
    if(u>1.1&&(!s.pup||s.pup.ph==='sit')){if(s.pup){P.ph='pet';P.t0=T}else opNext(e)}return}
  if(P.ph==='pet'){e.hmov=false;const pp=s.pup;if(pp)e.dir=pp.x>e.x?1:-1;
    if(u>.3&&pp&&!pp.loved){pp.loved=T;sp('olya-pup','💛',pp.x,pp.y-34,1.2)}
    if(u>1.3){if(pp&&pp.ph==='sit'){pp.ph='leave';pp.t0=T}opNext(e)}return}
  if(P.ph==='tochase'){if(e.rt>=TCHASE){P.ph='tosit';return}const q=ELL(Math.PI+.22+e.rt*.95-.6);if(opRun(e,q,dt,150)||Math.hypot(q.x-e.x,q.y-e.y)<3)opDone(e);return}
  if(P.ph==='toscold'){const c=HKSCOLD.Teresa;if(opRun(e,c,dt,70)){const r=P.round,hk=ROOM.hk,st=hk&&hk['scold'+r];
      if(!hk||hk.ending||!st||T-st>9){P.ph='tosit';return}
      e.ovr=hkScold;e.ovrDraw=null;e.scP='scold';e.scT=P.scT;e.said=P.said;e.round=r;e.thrown=P.thrown;e.pil=null;e.pilPrev=null;e.hmov=false}return}
  if(P.ph==='tosit'){if(opRun(e,OPSOFA,dt,64)){e.x=OPSOFA.x;e.y=OPSOFA.y;
      opEndChase(e);
      opDone(e)}return}}
// back to whatever is still going on, or sit down
function opNext(e){const P=e.pil,pv=e.pilPrev||{},hk=ROOM.hk;
  if(ROOM.party&&T-ROOM.party.t0<PARTY_LEN){e.pback={...OPSOFA};opEndChase(e);opDone(e);return}   // partyStep takes her to the tree, then back to the sofa
  if(hk&&!hk.ending){const r=hk.scold2?2:hk.scold1?1:0,st=r&&hk['scold'+r];
    if(st&&T-st<9){// a scolding round is on: rejoin it where it is now (her own round if she was in it)
      const mine=pv.ovr===hkScold&&pv.round===r&&pv.scT;P.ph='toscold';P.round=r;P.scT=mine?pv.scT:st;P.said=mine?pv.said:0;P.thrown=mine?pv.thrown:Math.min(3,Math.floor((T-st)/3));return}}
  if(!e.sitT&&!e.fleeAt&&e.rt<TCHASE-.5){P.ph='tochase';return}
  P.ph='tosit'}
// the guilty little dog: trots in after her, sits with its head down, gets a pat, runs off happy
function opPup(p,dt){const sp2=(x,y,v)=>{const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);if(d<.8){p.x=x;p.y=y;p.mv=0;return true}const k=Math.min(1,v*dt/d);p.x+=dx*k;p.y+=dy*k;if(Math.abs(dx)>.3)p.dir=dx>0?1:-1;p.mv=1;return false};
  if(p.ph==='in'){if(sp2(104,163,48)){p.ph='sit';p.t0=T;p.dir=1;sp('olya-pup','😔',104,128,2.2)}return}
  if(p.ph==='leave'){if(Math.hypot(p.x-RDOOR.x,p.y-RDOOR.y)<30)ROOM.doorUntil=Math.max(ROOM.doorUntil||0,T+.5);
    const w=p.wp?{x:RDOOR.x,y:RDOOR.y}:OPMID;if(sp2(w.x,w.y,120)){if(p.wp)p.ph='gone';else p.wp=1}}}
function opPupDraw(s,t){const p=s.pup;if(!p||p.ph==='gone')return;const a=p.ph==='leave'||p.ph==='in'?cl(Math.hypot(p.x-RDOOR.x,p.y-RDOOR.y)/12,0,1):1;S.globalAlpha=a;
  const rows=p.ph==='sit'?DOGSIT:DOGF[p.mv?Math.floor(t*(p.ph==='leave'?12:6))%2:0];spr(rows,DOGPAL[0],Math.round(p.x)-11,Math.round(p.y)-14+(p.ph==='in'?1:0),2,p.dir<0);
  if(p.ph==='sit'&&p.loved&&T-p.loved<1.4)sprite(ICO.heart,{'#':'#e8414f'},Math.round(p.x)-2,Math.round(p.y)-26);S.globalAlpha=1}
function opCushion(x,y,w=20,h=7){R(Math.round(x-w/2),Math.round(y-h/2),w,h,'#8a5a7a');R(Math.round(x-w/2),Math.round(y-h/2),w,1,'#a6789a');R(Math.round(x-w/2),Math.round(y+h/2)-1,w,1,'#6a3a5a')}
function opDraw(e,t){const P=e.pil;if(!P){hkScoldDraw(e,t);return}if(P.ph==='out')return;
  const x=Math.round(e.x),y=Math.round(e.y),near=cl(Math.hypot(e.x-RDOOR.x,e.y-RDOOR.y)/12,0,1),u=T-P.t0;
  S.globalAlpha=(P.ph==='run'||P.ph==='in')?near:1;
  const carry=P.ph==='in'||(P.ph==='place'&&u<.4),walk=e.hmov,fast=P.ph==='run'||P.ph==='tochase';
  const pose=P.ph==='pet'&&u>.2?'pet':carry||P.ph==='place'&&u<.7?'give':walk?'walk':'idle';
  person(e.a,x,y,walk?Math.floor(t*(fast?16:10)+e.a.ph)%2:0,(e.dir||1)<0,2,pose,t);
  if(carry){const hx=x+(e.dir||1)*9,hy=y-19;if(P.ph==='place'){const v=cl(u/.4,0,1);opCushion(lerp(hx,OPSLOT.x,v),lerp(hy,OPSLOT.y,v)-Math.sin(v*Math.PI)*6,lerp(20,30,v),lerp(7,16,v))}else opCushion(hx,hy)}
  if(P.ph==='run'&&u<1.2)bubble(x-3,y-44,'ex');
  S.globalAlpha=1}
