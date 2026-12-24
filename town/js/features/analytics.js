/* Visit counter (24.12, owner): anonymous GoatCounter stats — how many people came, which days, devices, where from (Slack…),
   plus which houses / the plaza / the hint book they opened. No cookies, no names.
   GC_CODE = the GoatCounter site code (https://<code>.goatcounter.com); empty = counting is off.
   count.js itself ignores localhost and file://, so local testing doesn't add visits. Prefix gc. */
'use strict';
const GC_CODE='pawchamp-town';
const gcOn=()=>!!GC_CODE&&location.protocol.startsWith('http')&&!/^(localhost|127\.)/.test(location.hostname);
function gcEvent(path,title){if(!gcOn())return;try{if(window.goatcounter&&goatcounter.count)goatcounter.count({path,title,event:true})}catch(e){}}
if(gcOn()){const s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter='https://'+GC_CODE+'.goatcounter.com/count';document.head.appendChild(s)}
window.addEventListener('load',()=>{
  {const e0=enter;enter=function(h){const was=mode;e0.apply(this,arguments);if(was==='town'&&mode!=='town'&&h)gcEvent('house-'+h.id,'Будиночок: '+(TEAMN[h.id]||h.id))}}
  {const p0=openPlaza;openPlaza=function(){const was=PZ.mode;p0.apply(this,arguments);if(was==='off'&&PZ.mode!=='off')gcEvent('plaza','Площа з ялинкою')}}
  {const b=document.getElementById('hbBtn');if(b)b.addEventListener('click',()=>gcEvent('hint-book','Книжечка-підказка'))}});
