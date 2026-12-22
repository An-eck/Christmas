/* AI Automation: Бодя, the spider in the top-right corner (Bohdan's pet), with his own song (22.12, owner's request).
   1 click: the same drop as before (falls on his silk thread, bobs, climbs back) AND «Бодя» starts
   (the owner's own track, audio/bodya.mp3, cut to 49 s). Once he is back in the web he dances on it to the beat
   (sways, bounces, wiggles his legs) until the song ends; little notes float up. Another click while it plays:
   he drops again, the song goes on. Double click: the song fades out and he calms down.
   Leaving the house stops it too. Prefix bd/BD (classic scripts share one global scope). */
'use strict';
const BD={on:false,t0:-9,el:null,tap:0},BDBPM=97.75,BDX0=AI_SPI[0];
const bdOwn=()=>ROOM&&ROOM.h.id==='ai';
function bdMusic(on){const el=BD.el;if(!on){if(el){BD.el=null;const v0=el.volume,t0=performance.now(),k=setInterval(()=>{const u=(performance.now()-t0)/900;if(u>=1){clearInterval(k);el.pause();el.removeAttribute('src');el.load()}else el.volume=v0*(1-u)},40)}return}
  if(el)return;if(!SND.on&&typeof setSound==='function')setSound(true);const a=new Audio('audio/bodya.mp3');a.volume=0;BD.el=a;a.addEventListener('ended',()=>{if(BD.el===a)bdStop(true)});
  a.play().then(()=>{const t0=performance.now(),k=setInterval(()=>{const u=(performance.now()-t0)/600;if(BD.el!==a||u>=1){clearInterval(k);if(BD.el===a)a.volume=.75}else a.volume=.75*u},40)}).catch(()=>{})}
function bdStart(){BD.on=true;BD.t0=T;if(typeof vnStop==='function')vnStop();bdMusic(true);speak('ai-bd','🕷️🎵 Бодя',AI_WEB[0]-14,AI_WEB[1]+44,2.4)}
function bdStop(ended){if(!BD.on)return;BD.on=false;bdMusic(false);if(!ended){tone(392,.12,'triangle',.04);tone(523,.1,'triangle',.03,.12)}}
const bdBeat=()=>{const el=BD.el;const tt=el&&!el.paused?el.currentTime:T-BD.t0;return tt*BDBPM/60};
// dancing in the web: only while the song plays and he isn't on his thread
const bdDancing=()=>BD.on&&bdOwn()&&aiAgo('spider',2.6)<0;
function bdNotes(t){if(!BD.on||!bdOwn())return;const x=AI_SPI[0],y=AI_SPI[1]+12;for(let k=0;k<3;k++){const ph=(t*.55+k/3)%1;S.globalAlpha=(1-ph)*.9;const nx=x-10-ph*10+Math.sin(ph*6+k)*3,ny=y-6-ph*22,c=['#7bdff2','#ffd166','#ff8fd1'][k];R(Math.round(nx),Math.round(ny),2,2,c);R(Math.round(nx)+2,Math.round(ny)-5,1,6,c);R(Math.round(nx)+2,Math.round(ny)-5,2,1,c)}S.globalAlpha=1}
// hooks: while dancing, a small beat bounce (a non-zero drop also makes his legs wiggle) and a sway left/right
{const d0=aiSpiderDrop;aiSpiderDrop=function(){if(bdDancing()){const b=bdBeat();return .6+Math.abs(Math.sin(b*Math.PI))*1.6}return d0()}}
{const s0=aiSpider;aiSpider=function(t){const dance=bdDancing();if(dance){const b=bdBeat();AI_SPI[0]=BDX0+Math.round(Math.sin(b*Math.PI/2)*2)}try{s0(t)}finally{AI_SPI[0]=BDX0}bdNotes(t)}}
// 1 click: drop (as before) + the song; 2 clicks: the song stops
function bdClick(){if(BD.tap){clearTimeout(BD.tap);BD.tap=0;bdStop(false);return}
  BD.tap=setTimeout(()=>{BD.tap=0;if(!bdOwn()||mode!=='inside')return;aiSpiderClick();if(!BD.on)bdStart()},280)}
{const L=(typeof AICLICKS!=='undefined'&&AICLICKS)||ROOMDEF.ai.clicks;for(const c of L||[])if(c.box&&c.box.join()==='294,22,328,46')c.on=()=>bdClick()}
{const e0=endRoom;endRoom=function(){if(BD.on){BD.on=false;bdMusic(false)}return e0.apply(this,arguments)}}
function bdWrapAudio(){const at=audioTick;audioTick=function(){if(BD.on&&bdOwn()&&mode==='inside'&&typeof hmOn==='function'&&hmOn('ai')&&typeof vnStop==='function')vnStop();return at.apply(this,arguments)}}
if(typeof audioTick==='function')bdWrapAudio();else window.addEventListener('load',bdWrapAudio);
