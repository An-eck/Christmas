/* Main loop: simulation step + drawing of the town or the current room. */
'use strict';

let last=performance.now(),T=0,tick=0;
trailDraw();

/* ---------- simulation ---------- */
function step(dt,t){
  stepDogs(dt,t);stepAgents(dt,t);trailTick(dt);
  if((tick=(tick+1)%3)===0)trailDraw();
  for(const h of HOUSES){
    h.hot=lerp(h.hot,h===hover?1:0,.2);
    // door: constant-speed swing (frame-rate independent); on the way out it shuts while the camera pulls back
    const target=(cur===h&&(mode==='in'||mode==='inside'))?1:(cur===h&&mode==='out'?(mt<.45?1:0):(h.doorT>0?1:0));
    h.open=h.open<target?Math.min(target,h.open+dt*6):Math.max(target,h.open-dt*3.5)}
  XT.hot=lerp(XT.hot,XT.over?1:0,.2);
  updateTip();audioTick();searchTick();
  hdBtn.classList.toggle('hide',!(mode==='inside'&&cur&&cur.id==='dog'))}

/* ---------- street ---------- */
function drawTown(t){
  sky(t);santa(t);layer('land',()=>{land();hillDraw()});paths();xtreeStreet(t);glitter(t);for(const p of SP.ice)ice(p,t);
  const items=[];for(const [x,b,h,d] of TREES)items.push({y:b,draw:()=>pine(x,b,h,d,t)});for(const h of HOUSES)items.push({y:h.b,draw:()=>cabin(h,t)});for(const d of DOGS)items.push({y:d.y,draw:()=>drawDog(d,t)});for(const a of AGENTS)if(a.state!=='in')items.push({y:a.y+.5,draw:()=>drawAgent(a,t)});for(const p of SP.drift)items.push({y:p.y+.6,draw:()=>drift(p)});if(typeof sgItems==='function')sgItems(items,t);items.push({y:SP.bench.y-1.5,draw:benchDraw});for(const sm of SNOWMEN)items.push({y:sm.p.y+.2,draw:()=>snowmanDraw(sm)});
  items.sort((a,b)=>a.y-b.y);for(const it of items)it.draw();
  drawFX(t);if(typeof sgFX==='function')sgFX(t);drawBubbles(t);garlands(t);snow(t);todWash();drawFocus(t);
  // camera: zoom into / out of the chosen house, then fade
  let u=0;if(mode==='in')u=ez(seg(mt,.3,1.2));if(mode==='out')u=1-ez(seg(mt,.3,1.1));
  const [sx,sy,sw,sh]=cur&&u>0?crop(cur,u):[0,0,W,H];
  D.clearRect(0,0,DC.width,DC.height);D.drawImage(SC,sx*SS,sy*SS,sw*SS,sh*SS,0,0,DC.width,DC.height);
  let f=0;if(mode==='in')f=seg(mt,1.0,1.25);if(mode==='out')f=1-seg(mt,.3,.6);
  fade(f);
  if(mode==='out'&&mt>1.3){endRoom();mode='town';labelsEl.classList.remove('hide');title.classList.remove('hide');if(cur)cur.el.focus({preventScroll:true});cur=null}}

/* ---------- inside a house ---------- */
function drawInterior(t,dt){
  if(!ROOM||ROOM.h!==cur){endRoom();summon(cur)}
  const fz=ROOM.fz&&T<ROOM.fz.until?ROOM.fz:null;
  if(fz){const real=T;T=fz.at;inside(cur,T);T=real}else inside(cur,t);
  // a room can ask for a close-up (ROOMDEF.cam → [x,y,w,h] in logical pixels, e.g. the slot machine in General Support)
  const cam=mode==='inside'?roomCam():null;
  if(cam)D.drawImage(SC,cam[0]*SS,cam[1]*SS,cam[2]*SS,cam[3]*SS,0,0,DC.width,DC.height);else D.drawImage(SC,0,0,DC.width,DC.height);
  // cam[4] > 0: the room's full-screen close-up (ROOMDEF.closeup) fades in over the zoomed picture
  if(cam&&cam[4]>0){const C=ROOMDEF[cur.id].closeup;if(C){D.save();D.globalAlpha=cam[4];C(D,DC.width,DC.height,t);D.restore()}}
  room.style.opacity=cam?'0':'';room.style.pointerEvents=cam?'none':'';room.style.visibility=cam?'hidden':'';   // its buttons have pointer-events:auto: hidden, so «На вулицю» can't be hit or focused under a close-up
  findEl.style.opacity=cam?'0':'';findEl.style.pointerEvents=cam?'none':'';
  if(mode==='inside'&&Math.floor(t*2)!==Math.floor((t-dt)*2))whoText();
  if(mode==='in'&&mt>=1.55){mode='inside';roomName.textContent=cur.name;whoText();room.classList.remove('hide');document.getElementById('out').focus({preventScroll:true})}
  fade(mode==='in'?1-seg(mt,1.25,1.55):mode==='out'?seg(mt,0,.3):0)}
function fade(f){if(f>0){D.globalAlpha=f;D.fillStyle='#000';D.fillRect(0,0,DC.width,DC.height);D.globalAlpha=1}}

/* ---------- frame ---------- */
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;mt+=dt;
  step(dt,T);
  const showRoom=mode==='inside'||(mode==='in'&&mt>1.25)||(mode==='out'&&mt<.3);
  if(PZ.mode!=='off')plazaFrame(dt,T);else if(showRoom)drawInterior(T,dt);else drawTown(T);
  speechTick();
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
