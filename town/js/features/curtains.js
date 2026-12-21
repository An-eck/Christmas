/* Features: curtains on the window of every house.
   One click on a curtain closes them (they slide in from both sides with an eased, slightly lagging hem),
   another click opens them. Closing switches the room light off automatically (fx.dark), so only things that
   give light glow; opening switches it back on — but only if it was the curtains that switched it off
   (a light the player switched off by hand stays off).
   The curtains are drawn as furniture with a key just above the window sill, so everything that stands on the
   sill (plants, the cat, toys…) is hidden behind the closed fabric, while things in front of the window
   (sofa, tree, people) stay in front. The fabric is fully opaque.
   Dog Experts and General Support already have their own curtains: they only get the automatic light switch here. */
'use strict';
// rod from x0 to x1 at y top; the fabric hangs down to y bot; key = depth (above the sill things)
const WIN_CURT_STD={x0:76,x1:154,top:33,bot:97,key:100};
const WIN_CURT={
  qc:  {x0:74,x1:158,top:29,bot:101,key:102,c:'#2f7a78',d:'#26625f',e:'#1a4846',tie:'#f0c64a'},   // CX: teal velvet next to the fairy-light strands
  ai:  {...WIN_CURT_STD,c:'#3a2c5a',d:'#30244c',e:'#1e1634',tie:'#7bdff2'},                            // AI: dark violet with a cyan tieback
  rep: {...WIN_CURT_STD,c:'#8a1f2e',d:'#741a27',e:'#4e1018',tie:'#e9c15c'},                            // Reputation: red velvet, gold tieback
  mgr: {...WIN_CURT_STD,c:'#5a4a8a',d:'#4c3e76',e:'#30265a',tie:'#f0c64a'},                            // Managers: lilac
  head:{...WIN_CURT_STD,c:'#2f5a4a',d:'#284e40',e:'#18342a',tie:'#e9c15c'},                            // Head of Support: bottle green
  def: {x0:76,x1:152,top:35,bot:96,key:100,c:'#5a6aa8',d:'#4c5a92',e:'#303c6a',tie:'#f0c64a'}};

function winCurtState(id){const f=fxOf(id);if(f.curt==null){f.curt=0;f.curtT=-9}return f}
// 0 = open … 1 = closed, eased; reversing mid-way continues from where the fabric is
function winCurtK(id){const f=winCurtState(id),p=cl((T-f.curtT)/.7,0,1);return f.curt?ez(p):1-ez(p)}
function winCurtToggle(id){const f=winCurtState(id),p=cl((T-f.curtT)/.7,0,1);f.curt=f.curt?0:1;f.curtT=T-(1-p)*.7;
  if(typeof noise==='function')noise(.38,.1,'bandpass',850+Math.random()*200,1.2);
  curtainLights(id,!!f.curt)}
// the automatic light switch (shared with the Dog Experts and General Support curtains)
function curtainLights(id,closed){const fx=fxOf(id);
  if(closed){if(!fx.dark){fx.dark=true;fx.curtDark=true}}
  else if(fx.curtDark){fx.dark=false;fx.curtDark=false}}
// hit area: closed — the whole window; open — the two gathered side panels
function winCurtHit(id,x,y){const c=WIN_CURT[id];if(y<c.top||y>c.bot)return false;
  return winCurtK(id)>.5?x>=c.x0-2&&x<=c.x1+2:(x>=c.x0-2&&x<=c.x0+11)||(x>=c.x1-11&&x<=c.x1+2)}

function drawWinCurtains(id,t){const c=WIN_CURT[id],k=winCurtK(id),half=(c.x1-c.x0)/2,base=lerp(7,half+1,k);
  for(const [c0,dir] of [[c.x0,1],[c.x1,-1]]){
    for(let y=c.top+2;y<c.bot;y++){
      // folds sway a little while open and flatten as the curtains close; the hem lags behind the top
      const lag=(c.bot-y)/(c.bot-c.top),sw=Math.round(lerp(7,half+1,cl(k*(1.08-.08*(1-lag)),0,1))+Math.sin(y*.2+dir)*1.2*(1-k*.6)-(k<.5&&y>62&&y<70?2:0));
      R(dir>0?c0:c0-sw,y,sw,1,y%6<3?c.c:c.d);R(dir>0?c0+sw-1:c0-sw,y,1,1,c.e)}
    const x0=dir>0?c0:c0-base;for(let j=1;j<6;j+=2)for(let y=c.top+2;y<c.bot;y+=2)R(Math.round(x0+j*base/6+Math.sin(y*.2)*.5),y,1,1,c.e);
    R(dir>0?c0:c0-Math.round(base),c.bot-1,Math.round(base),1,c.e);                     // hem
    if(k<.35){S.globalAlpha=1-k/.35;R(dir>0?c0:c0-base,65,base,2,c.tie);R(dir>0?c0:c0-base,67,base,1,shade(c.tie,-.3));S.globalAlpha=1}}
  R(c.x0-2,c.top+1,c.x1-c.x0+4,2,'#c9a24a');R(c.x0-3,c.top,2,4,'#e9c15c');R(c.x1+1,c.top,2,4,'#e9c15c')}

/* ---------- wiring into the houses ---------- */
(function wireCurtains(){
  for(const id of Object.keys(WIN_CURT)){const D=ROOMDEF[id];if(!D)continue;
    if(Array.isArray(D.furn))D.furn.push({y:WIN_CURT[id].key,draw:t=>drawWinCurtains(id,t)});
    const item={hit:(x,y)=>winCurtHit(id,x,y),on:()=>winCurtToggle(id)};
    let list=D.clicks;if(!list){if(typeof CLICKABLES!=='undefined'){CLICKABLES[id]=CLICKABLES[id]||[];list=CLICKABLES[id]}}
    if(Array.isArray(list))list.unshift(item);
    // 'pre' clicks win over 'clicks': while closed, the curtain must cover things behind it (Reputation gramophone, Santa)
    if(Array.isArray(D.pre))D.pre.unshift({hit:(x,y)=>winCurtK(id)>.5&&winCurtHit(id,x,y),on:()=>winCurtToggle(id)});
    // closed curtains: the window can't be clicked through (weather etc.) — the curtain item is first in the list
  }
  // Dog Experts and General Support keep their own curtains, plus the automatic light switch
  const hook=(id,isOn,state)=>{const D=ROOMDEF[id];const lists=[D&&D.clicks,D&&D.pre].filter(Array.isArray);
    for(const L of lists)for(const c of L)if(c&&typeof c.on==='function'&&isOn(c.on)){const f=c.on;c.on=function(...a){const r=f.apply(this,a);curtainLights(id,!!state());return r}}};
  if(typeof curtainClick==='function'&&typeof dfx==='function')hook('dog',f=>f===curtainClick,()=>dfx().curt);
  if(typeof gsCurtClick==='function'&&typeof gsf==='function')hook('gs',f=>f===gsCurtClick,()=>gsf().curt);
})();

// lights that sit in the window (moon, garlands and lanterns hanging in it) don't glow through closed curtains
(function curtainLightMask(){
  const RECT={dog:[76,32,156,100],gs:[78,33,152,93]};for(const id in WIN_CURT){const c=WIN_CURT[id];RECT[id]=[c.x0,c.top,c.x1,c.bot]}
  const closedK=id=>id==='dog'?(typeof curtK==='function'?curtK():0):id==='gs'?(typeof gsCurtK==='function'?gsCurtK():0):WIN_CURT[id]?winCurtK(id):0;
  const base=darkness;
  darkness=function(lights){const id=cur&&cur.id,r=id&&RECT[id];const k=r?closedK(id):0;
    // Dog Experts and General Support dim the room with their own curtain lighting (curtainDim / gsFG)
    if((id==='dog'||id==='gs')&&fxOf(id).curtDark)return;
    if(k<=0)return base(lights);
    return base(lights.map(l=>{const [x,y]=l;return x>=r[0]-2&&x<=r[2]+2&&y>=r[1]-2&&y<=r[3]?[l[0],l[1],l[2],l[3],l[4]*(1-k)]:l}))};
})();
