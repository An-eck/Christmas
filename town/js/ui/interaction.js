/* UI: house labels, tooltips, mouse/touch input, entering and leaving a house, camera crop. */
'use strict';

/* ---------- DOM ---------- */
const labelsEl=document.getElementById('labels'),room=document.getElementById('room'),roomName=document.getElementById('roomName'),title=document.getElementById('title');
const tip=document.getElementById('tip'),whoEl=document.getElementById('who');

/* ---------- state ---------- */
// mode: 'town' -> 'in' (zooming into a house) -> 'inside' -> 'out' (zooming back) -> 'town'
let mode='town',mt=0,cur=null,hover=null;
let tipA=null;   // agent under the pointer on the street
let tipR=null;   // room entry under the pointer inside a house
let tipH=null;   // named object under the pointer inside a house (roomHoverText)
let tipTimer=0;  // touch: hide the tooltip after a moment

/* ---------- house labels ---------- */
for(const h of HOUSES){
  const b=document.createElement('button');b.type='button';b.id='lbl-'+h.id;b.innerHTML='<i></i>';b.querySelector('i').style.background=h.col;b.append(h.name);
  const top=h.b-h.wh-10.5;b.style.left=(h.x/W*100)+'%';b.style.top=(top/H*100)+'%';
  b.addEventListener('click',()=>enter(h));
  b.addEventListener('mouseenter',()=>hover=h);b.addEventListener('mouseleave',()=>hover=null);
  b.addEventListener('focus',()=>hover=h);b.addEventListener('blur',()=>hover=null);
  labelsEl.append(b);h.el=b}

/* ---------- hit testing ---------- */
const toLocal=e=>{const r=DC.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
function hit(px,py){for(const h of [...HOUSES].reverse()){const x0=h.x-h.w/2-5,x1=h.x+h.w/2+5,y0=h.b-h.wh-h.rh,y1=h.b;if(px>=x0&&px<=x1&&py>=y0&&py<=y1)return h}return null}
function agentAt(x,y){let best=null;for(const a of AGENTS){if(a.state==='in')continue;if(Math.abs(x-a.x)<=4&&y<=a.y+1&&y>=a.y-16&&(!best||a.y>best.y))best=a}return best}
function entryAt(x,y){let best=null;if(!ROOM)return null;for(const en of ROOM.list){if(en.out||!en.box)continue;const b=en.box;if(x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]&&(!best||b[3]>best.box[3]))best=en}return best}

/* ---------- tooltip ---------- */
function fillTip(a){tip.innerHTML='';tip.append(a.nick?a.name+' ('+a.nick+')':a.name);const sm=document.createElement('small');sm.textContent=a.role+' · '+TEAMN[a.team];tip.append(sm);tip.classList.remove('hide')}
function placeTip(cx,top){tip.style.left=(cx/W*100)+'%';tip.style.top=(top/H*100)+'%'}
function placeTipA(a){placeTip(a.x,a.y-17)}
function placeTipR(en){const b=en.box;placeTip((b[0]+b[2])/2,b[1]-2)}
function tipText(name,sub){tip.innerHTML='';tip.append(name);if(sub){const sm=document.createElement('small');sm.textContent=sub;tip.append(sm)}tip.classList.remove('hide')}
function hideTip(){tip.classList.add('hide');tipA=null;tipR=null;tipH=null}

/* ---------- pointer ---------- */
function pointAt(e){
  const [x,y]=toLocal(e);
  if(PZ.mode!=='off'){if(PZ.mode==='on')plazaPoint(x,y);return false}
  if(mode==='inside'&&roomCam()){if(tipR||tipH)hideTip();const cc=(ROOMDEF[cur.id]||{}).camCursor;DC.style.cursor=cc&&cc(x,y)?'pointer':'default';return false}   // no room clicks during a close-up (ROOMDEF.camCursor: the close-up's own hot spots)
  if(mode==='inside'){const en=entryAt(x,y);if(en){if(tipR!==en){tipA=null;tipH=null;fillTip(en.a);tipR=en}placeTipR(en)}
    else{const ht=typeof roomHoverText==='function'?roomHoverText(x,y):null;if(ht){if(tipH!==ht.key){tipR=null;tipA=null;tipText(ht.name,ht.sub);tipH=ht.key}placeTip(ht.x,ht.y)}else if(tipR||tipH)hideTip()}
    DC.style.cursor=roomCursor(x,y)?'pointer':'default';return !!en}
  if(mode!=='town')return false;
  const ag=agentAt(x,y);
  if(ag){if(tipA!==ag){tipR=null;fillTip(ag);tipA=ag}placeTipA(ag)}else if(tipA)hideTip();
  hover=ag?null:hit(x,y);XT.over=!ag&&!hover&&xtHit(x,y);DC.style.cursor=hover||ag||XT.over||dogAt(x,y)||sunAt(x,y)||(typeof sgHover==='function'&&sgHover(x,y))?'pointer':'default';HOUSES.forEach(h=>h.el.classList.toggle('hot',h===hover));
  return !!ag}
DC.addEventListener('mousemove',pointAt);
DC.addEventListener('mouseleave',()=>{hideTip();hover=null;HOUSES.forEach(h=>h.el.classList.remove('hot'))});
// touch: a tap on a person shows their name for a few seconds; a tap on a house still opens it
let tappedPerson=false;
DC.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;tappedPerson=pointAt(e);clearTimeout(tipTimer);if(tappedPerson)tipTimer=setTimeout(hideTip,2800)});
DC.addEventListener('click',e=>{const [x,y]=toLocal(e);tappedPerson=false;
  if(PZ.mode!=='off'){if(PZ.mode==='on')plazaClick(x,y);return}
  if(mode==='inside'){if(!roomCam())roomClick(x,y);else if(ROOMDEF[cur.id].camClick)ROOMDEF[cur.id].camClick(x,y);return}
  if(mode!=='town')return;
  if(typeof sgClick==='function'&&sgClick(x,y))return;   // Santa's presents (features/santa-gifts.js)
  if(sunAt(x,y)){cycleTOD();return}
  const ag=agentAt(x,y);if(ag){clickStreetAgent(ag);return}
  const d=dogAt(x,y);if(d){clickStreetDog(d);return}
  const h=hit(x,y);if(h){enter(h);return}
  if(xtHit(x,y)){openPlaza();return}
  if(typeof tpClick==='function')tpClick(x,y)});   // pines glow, snowdrifts swell (features/town-pokes.js)
document.getElementById('snd').addEventListener('click',()=>setSound(!SND.on));
// HD experiment toggle (only visible in the Dog Experts room)
const hdBtn=document.getElementById('hdbtn');
function setHD(v){HDX=v;hdBtn.setAttribute('aria-pressed',v);hdBtn.style.opacity=v?1:.55;hdBtn.title=v?'Деталізація увімкнена (експеримент)':'Деталізація вимкнена'}
hdBtn.addEventListener('click',()=>setHD(!HDX));
addEventListener('keydown',e=>{if((e.key==='h'||e.key==='р')&&document.activeElement!==findIn&&cur&&cur.id==='dog')setHD(!HDX)});
// keep the tooltip glued to a moving person (called from the main loop)
function updateTip(){
  if(tipR){if(mode!=='inside'||!ROOM||!ROOM.list.includes(tipR)||tipR.out)hideTip();else placeTipR(tipR)}
  if(tipH&&(mode!=='inside'||(typeof roomHoverValid==='function'&&!roomHoverValid(tipH))))hideTip();
  if(tipA){if(tipA.state==='in'||mode!=='town')hideTip();else placeTipA(tipA)}}

/* ---------- entering / leaving a house ---------- */
function whoText(){if(!cur)return;const occ=roomPresent().map(e=>e.a),coming=ROOM&&[...ROOM.sched.values()].some(v=>v>T);
  whoEl.textContent=occ.length?'Зараз тут: '+occ.map(a=>a.name).join(', '):coming?'Поки нікого — але всі вже біжать додому 🐾':'Зараз нікого немає вдома — всі пішли в гості 🐾'}
function enter(h){if(mode!=='town')return;hideTip();cur=h;mode='in';mt=0;hover=null;labelsEl.classList.add('hide');title.classList.add('hide')}
function leave(){if(mode!=='inside')return;mode='out';mt=0;room.classList.add('hide')}
document.getElementById('out').addEventListener('click',leave);
addEventListener('keydown',e=>{if(e.key==='Escape')leave()});

/* ---------- camera: crop of the town while zooming into a house ---------- */
function crop(h,u){const cw=lerp(W,40,u),ch=cw*9/16,cx=lerp(W/2,h.x,u),cy=lerp(H/2,h.b-8,u);return[cl(cx-cw/2,0,W-cw),cl(cy-ch/2,0,H-ch),cw,ch]}
