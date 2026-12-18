/* Rooms: which room definition each house uses. Add new rooms here. */
'use strict';
// light sources that keep glowing when the lights are switched off
const LIGHTS={
  dog:t=>{const L=[[292,118,24,'#ffcf6a',.5],[288,54,16,pawGlow(),.6],[42,150,10,'#9ab4ff',ROOM&&ROOM.door>.1?.4:0]];if(lampOn())L.push([96,165,30,'#ffcf8a',ROOM&&ROOM.seated.has('Ave')?.6:.35]);if(ROOM&&ROOM.seated.has('Ashlyn'))L.push([336,150,10,'#9ab4ff',.45]);return L},
  qc:CXLIGHTS,
  def:t=>[[252,112,36,'#ffb347',.6+.1*Math.sin(t*9)],[300,118,24,'#ffcf6a',.5]]};
const ROOMDEF={
  dog:{bg:dogBG,furn:DOGFURN,seats:DOGSEATS,stand:[150,250,192],lights:LIGHTS.dog,clicks:DOGCLICKS,pre:DOGPRE,petClick:dogPetClick,miss:dogMiss,fg:dogFG},
  qc:{bg:cxBG,furn:CXFURN,seats:CXSEATS,stand:[130,260,192],lights:LIGHTS.qc,clicks:CXCLICKS,fg:cxFG,treeClick:cxTreeClick,nod:cxNod,turned:cxTurned,personClick:cxPersonClick,route:cxRoute},
  gs:{bg:gsBG,furn:GSFURN,seats:stdSeats(),stand:[130,260,192],lights:HOUSE_LIGHTS.gs,clicks:HOUSE_CLICKS.gs},
  ai:{bg:aiBG,furn:AIFURN,seats:stdSeats(),stand:[130,260,192],lights:HOUSE_LIGHTS.ai,clicks:HOUSE_CLICKS.ai},
  rep:{bg:repBG,furn:REPFURN,seats:stdSeats(),stand:[130,260,192],lights:HOUSE_LIGHTS.rep,clicks:HOUSE_CLICKS.rep},
  mgr:{bg:mgrBG,furn:MGRFURN,seats:stdSeats(),stand:[130,260,196],lights:HOUSE_LIGHTS.mgr,clicks:HOUSE_CLICKS.mgr},
  head:{bg:headBG,furn:HEADFURN,seats:stdSeats(),stand:[130,260,192],lights:HOUSE_LIGHTS.head,clicks:HOUSE_CLICKS.head,fire:true},
  def:{bg:defBG,furn:DEFFURN,seats:DEFSEATS,stand:[130,260,192],lights:LIGHTS.def}};
