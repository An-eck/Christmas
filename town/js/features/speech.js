/* Features: text speech bubbles that several people can show at once (one per speaker key),
   and the "everyone to the tree" party that a click on any room's Christmas tree starts. */
'use strict';
/* ---------- speech bubbles ---------- */
const SPEECH={},SPEECH_LAST={text:''};   // SPEECH_LAST: the last thing anybody said (Reputation's parrot repeats it)
// a full-screen close-up of a room with ROOMDEF.camClick (Reputation's plays, AI's poker game) is running; other cameras keep all bubbles
const ownCam=()=>mode==='inside'&&!!cur&&!!(ROOMDEF[cur.id]||{}).camClick&&!!roomCam();
// key: who speaks (one bubble per key), x/top: logical canvas position of the bubble's tip
function speak(key,text,x,top,dur=3){if(ownCam()&&!key.startsWith('show-'))return;   // a full-screen play shows only its own bubbles
  if(!/^rp-(par|busy)|^show-/.test(key))SPEECH_LAST.text=text;const host=document.getElementById('say').parentNode;let s=SPEECH[key];
  if(!s){const el=document.createElement('div');el.className='say say2'+(key.startsWith('show-')?' say3':'')+' hide';host.appendChild(el);s=SPEECH[key]={el}}
  s.el.textContent=text;s.until=T+dur;s.room=ROOM;s.el.style.left=(x/W*100)+'%';s.el.style.top=(top/H*100)+'%';s.el.classList.remove('hide')}
function speechTick(){const cam=ownCam();for(const k in SPEECH){const s=SPEECH[k];if(s.until&&((cam&&!k.startsWith('show-'))||T>s.until||s.room!==ROOM||mode!=='inside')){s.el.classList.add('hide');s.until=0}}}

/* ---------- click on a Christmas tree: everybody runs to it and celebrates ---------- */
const PARTY_LEN=7;
// every room's tree registers itself while it is drawn (see xmasTree)
function treeBox(){const p=ROOM&&ROOM.treePos;if(!p)return null;const w=p.h*.34*(p.wk||1);return[p.x-w,p.y-p.h,p.x+w,p.y+2]}
function treeParty(){if(!ROOM||!ROOM.treePos)return;const p=ROOM.treePos;
  if(ROOM.party&&T-ROOM.party.t0<PARTY_LEN+3){burst(p.x,p.y-p.h*.6);return}   // already partying: just extra sparkles
  ROOM.party={t0:T,x:p.x,y:p.y,h:p.h};let i=0;for(const e of ROOM.list)if(!e.out)e.pslot=i++;
  if(typeof sfx!=='undefined'&&sfx.chime)sfx.chime();burst(p.x,p.y-p.h*.6)}
// where person number i stands around the tree: two rows of a half ring in front of it
function partySpot(i){const p=ROOM.party,row=i<6?0:1,k=row?i-6:i,n=row?8:6,a=Math.PI*(.12+.76*(k+.5)/n),r=24+row*14+p.h*.1;
  return{x:Math.round(cl(p.x-Math.cos(a)*r,30,W-24)),y:Math.round(cl(p.y+4+Math.sin(a)*(9+row*8),132,212))}}
// called for every person each frame; true = the party is steering this person right now
function partyStep(e,dt){const pa=ROOM.party;
  if(pa&&T-pa.t0<PARTY_LEN&&!e.out){if(!e.pback)e.pback={x:e.x,y:e.y};if(e.pslot==null)e.pslot=ROOM.list.indexOf(e);
    e.party=true;const s=partySpot(e.pslot);e.pmov=!hkWalk(e,s,dt,80);if(!e.pmov)e.dir=s.x<pa.x?1:-1;e.moving=e.pmov;return true}
  if(e.pback){e.party=true;e.pmov=!hkWalk(e,e.pback,dt,70);e.moving=e.pmov;if(!e.pmov){e.pback=null;e.party=false;e.pslot=null}return!!e.pback}
  e.party=false;return false}
function partyDraw(e,t){const x=Math.round(e.x),y=Math.round(e.y);
  if(e.pmov){person(e.a,x,y,Math.floor(t*14+e.a.ph)%2,(e.dir||1)<0,2,'walk',t);return}
  const j=Math.round(Math.abs(Math.sin(t*6+e.a.ph*3))*5);
  person(e.a,x,y-j,0,(e.dir||1)<0,2,'scold',t+e.a.ph);
  if(((t+e.a.ph)%1.6)<1)bubble(x-3,y-j-44,(Math.floor(t/1.6+e.a.ph*7)%2)?'heart':'star')}
// the tree glows and sparkles during the party
function partyFX(t){const pa=ROOM&&ROOM.party;if(!pa)return;const u=T-pa.t0;if(u>PARTY_LEN+4){ROOM.party=null;return}
  const k=u<PARTY_LEN?1:cl(1-(u-PARTY_LEN)/1.5,0,1);if(k<=0)return;const {x,y,h}=pa;
  S.globalAlpha=k*(.18+.08*Math.sin(t*6));disc(x,y-h*.45,Math.round(h*.6),'#fff1b0');S.globalAlpha=k*.15;disc(x,y-h*.45,Math.round(h*.38),'#ffd166');S.globalAlpha=1;
  for(let i=0;i<26;i++){const v=((i*.37+t*.25)%1),yy=y-h+4+v*(h-8),hw=(v*.9+.1)*h*.3,xx=x+Math.sin(i*12.9898)*hw;
    if(Math.sin(t*9+i*2.1)>.1){S.globalAlpha=k;R(Math.round(xx),Math.round(yy),1,1,['#fff6c2','#ff8cc4','#7bdff2','#ffd166'][i%4]);S.globalAlpha=1}}
  for(let i=0;i<12;i++){const a=t*1.3+i*.52,rr=h*.42+Math.sin(t*2+i)*4;if(Math.sin(t*5+i*1.7)>.2){S.globalAlpha=k;flake(x+Math.cos(a)*rr,y-h*.45+Math.sin(a)*rr*.8,1,i,'#fff1b0');S.globalAlpha=1}}}
