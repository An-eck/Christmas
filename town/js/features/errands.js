/* Errands: a person gets up, walks to a thing (round the furniture), does something with their hands there, and goes back.
   Used where a click on an object belongs to a particular person, so they really come over instead of acting from afar
   (Bohdan's puer table in AI, Ashlyn straightening a picture in Dog Experts, a manager moving a sticker on the board…).

   errand(e,{x,y,            the spot to stand at (floor coordinates)
             face,           -1 / 1: which way to look while doing it (default: towards where they came from is NOT used — set it)
             pose,           person() pose while busy ('give' = hands out, 'push', 'tap', 'cup', 'wipe'…), or a function (e,u)=>pose
             dur,            seconds of work at the spot
             sp,             walking speed (default 58)
             at(e),          called on arrival (start the object's effect here)
             done(e),        called when the work is over, before walking back
             end(e),         called when they are back at their place
             lift, under(e,t)  stand higher by `lift` px while working, on whatever under() draws (a step-ladder)
             hold(e,t,ph),   extra drawing on top of the person (a cup in the hand on the way back…); ph = 'go' | 'do' | 'back'
             away(t)})       drawn while they are away from a station whose own draw also drew furniture (Bohdan's chair)
   Returns false if the person can't go now (not in the room, already taken over by a scene). */
'use strict';
function errandWalk(e,tx,ty,dt,sp){const d=Math.hypot(tx-e.x,ty-e.y);if(d<1.2){e.x=tx;e.y=ty;e.hmov=false;return true}
  const w=navStep(e,tx,ty)||{x:tx,y:ty},dx=w.x-e.x,dy=w.y-e.y,dd=Math.hypot(dx,dy)||1,s=Math.min(sp*dt,dd);
  e.x+=dx/dd*s;e.y+=dy/dd*s;if(Math.abs(dx)>.2)e.dir=dx>0?1:-1;e.hmov=true;return false}
function errandFree(e){return !!(e&&!e.out&&!e.ovr&&!e.party&&!e.pback&&!(ROOM&&ROOM.party))}
function errand(e,o){if(!errandFree(e))return false;
  // where to come back to: the station / seat spot (a seat's floor point is e.x,e.y)
  const hx=e.st?e.st.x:e.x,hy=e.st?e.st.y:e.y;
  e.er=Object.assign({sp:58,dur:1.5,pose:'give'},o,{ph:'go',t0:T,hx,hy,room:ROOM});
  if(o.away)ERRAND_AWAY.add(e);
  e.ovr=errandStep;e.ovrDraw=errandDraw;e.hmov=false;e.stT=null;return true}
const ERRAND_AWAY=new Set();
function errandEnd(e){const r=e.er;e.ovr=null;e.ovrDraw=null;e.er=null;e.hmov=false;e.nav=null;e.stT=null;ERRAND_AWAY.delete(e);
  if(e.st){e.x=e.st.x;e.y=e.st.y}e.seated=!!(e.st||e.seat);   // back in place this very frame (gathering only recomputes it next frame)
  if(r&&r.end)r.end(e)}
function errandStep(e,dt){const r=e.er;if(!r||r.room!==ROOM||e.out){errandEnd(e);return}
  if(r.ph==='go'){if(errandWalk(e,r.x,r.y,dt,r.sp)){r.ph='do';r.t0=T;if(r.face)e.dir=r.face;if(r.at)r.at(e)}return}
  if(r.ph==='do'){e.hmov=false;if(T-r.t0>=r.dur){r.ph='back';r.t0=T;if(r.done)r.done(e)}return}
  if(r.ph==='back'&&errandWalk(e,r.hx,r.hy,dt,r.sp))errandEnd(e)}
function errandDraw(e,t){const r=e.er;if(!r)return;const x=Math.round(e.x),y=Math.round(e.y),walk=e.hmov;
  const pose=walk?'walk':typeof r.pose==='function'?r.pose(e,T-r.t0):r.ph==='do'?r.pose:'idle';
  const up=r.ph==='do'&&r.lift?Math.round(r.lift*Math.min(1,(T-r.t0)/.35)):0;   // climbing a step-ladder / stool
  if(r.under&&r.ph==='do')r.under(e,t);
  person(e.a,x,y-up,walk?Math.floor(t*10+e.a.ph)%2:0,(e.dir||1)<0,2,pose,t);if(r.hold)r.hold(e,t,r.ph)}
// a station's furniture stays in place while its person is out on an errand (call from the room's furniture list)
function errandAway(t){for(const e of ERRAND_AWAY){const r=e.er;if(!r||r.room!==ROOM){ERRAND_AWAY.delete(e);continue}if(r.away)r.away(t)}}
// the nearest free person in the room from a list of names (for things anyone might do)
function errandPick(names,x,y){let best=null,bd=1e9;if(!ROOM)return null;
  for(const e of ROOM.list){if(!errandFree(e)||(names&&!names.includes(e.a.name)))continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;best=e}}return best}
