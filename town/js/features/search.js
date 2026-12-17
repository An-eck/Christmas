/* Find a person: type a name, the camera shows where they are (on the street, or opens their house). */
'use strict';
let FOCUS=null,pendingFind=null;
const findEl=document.getElementById('find'),findIn=document.getElementById('findName'),namesEl=document.getElementById('names');
for(const a of AGENTS){const o=document.createElement('option');o.value=a.name;namesEl.append(o)}
function findPerson(q){
  const a=AGENTS.find(x=>x.name.toLowerCase()===q.trim().toLowerCase())||AGENTS.find(x=>x.name.toLowerCase().startsWith(q.trim().toLowerCase()));
  if(!q.trim())return;if(!a){toast('Не знайшла «'+q+'» 🤔');return}
  FOCUS={name:a.name,until:T+7};
  if(mode==='inside'){if(cur&&a.state==='in'&&a.house===cur.id){toast(a.name+' тут, у цьому будиночку 👇');return}pendingFind=a.name;leave();return}
  if(mode!=='town'){pendingFind=a.name;return}
  if(a.state==='in'){toast(a.name+' зараз у будиночку '+HID[a.house].name+' — заходимо!');enter(HID[a.house])}
  else toast(a.name+' гуляє на вулиці 👇')}
findEl.addEventListener('submit',e=>{e.preventDefault();findPerson(findIn.value);findIn.blur()});
function searchTick(){if(pendingFind&&mode==='town'){const n=pendingFind;pendingFind=null;findPerson(n)}}
const toastEl=document.getElementById('toast');let toastT=0;
function toast(msg){toastEl.textContent=msg;toastEl.classList.remove('hide');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.add('hide'),3200)}
// bouncing arrow over the person we are looking for
function arrowAt(x,y){const b=Math.round(Math.sin(T*8)*2),c='#ffd166';R(x-3,y-9+b,7,2,c);R(x-2,y-7+b,5,2,c);R(x-1,y-5+b,3,2,c);R(x,y-3+b,1,1,c);R(x-1,y-12+b,3,3,c)}
function drawFocus(t){if(!FOCUS||T>FOCUS.until)return;const a=AGENTS.find(x=>x.name===FOCUS.name);
  if(mode==='town'||mode==='in'){if(a.state!=='in')arrowAt(Math.round(a.x),Math.round(a.y)-20)}
  else if(ROOM){const e=ROOM.list.find(q=>q.a===a&&!q.out);if(e&&e.box)arrowAt(Math.round((e.box[0]+e.box[2])/2),Math.round(e.box[1])-4)}}
