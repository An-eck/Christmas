/* Rooms: which room definition each house uses. Add new rooms here. */
'use strict';
// light sources that keep glowing when the lights are switched off
const LIGHTS={
  dog:t=>{const L=[[292,118,24,'#ffcf6a',.5],[288,54,16,pawGlow(),.6],[42,150,10,'#9ab4ff',ROOM&&ROOM.door>.1?.4:0]];if(lampOn())L.push([96,165,30,'#ffcf8a',ROOM&&ROOM.seated.has('Ave')?.6:.35]);if(ROOM&&ROOM.seated.has('Ashlyn'))L.push([336,150,10,'#9ab4ff',.45]);return L},
  qc:CXLIGHTS,
  def:t=>[[252,112,36,'#ffb347',.6+.1*Math.sin(t*9)],[300,118,24,'#ffcf6a',.5]]};
/* floor footprints of the furniture [x0,y0,x1,y1,entry] — people walk round them (navStep in gathering.js).
   y is depth on the floor (the back wall is at 128); 'top' = a seat inside is reached from behind, 'bottom' = from the front. */
const STD_OBST=[[88,126,212,150,'bottom'],[156,198,176,209],[204,198,224,209],[70,136,82,147]];   // sofa against the back wall, two poufs, the plant
const OBST={
  qc:[[140,151,264,172,'top'],[156,126,248,132],[250,134,270,145],[272,138,312,151],[276,190,310,201],[252,178,272,189],[130,198,150,209],[176,198,196,209],
      [68,186,124,204],[50,128,80,156],[80,130,92,139],[338,188,384,216]],
  dog:[[48,128,80,144],[88,126,212,150,'bottom'],[204,126,232,141],[222,138,266,151],[70,132,84,147],[64,199,78,207],[80,178,122,203],[324,148,380,188],
       [286,144,298,153],[266,139,282,145],[304,139,320,145],[256,152,272,158],[296,166,312,172],[270,165,286,171],[198,197,218,209],[260,200,292,213]],
  gs:[[100,126,224,150,'bottom'],[136,190,156,203],[230,190,250,203],[168,180,216,197],[239,136,253,147],[252,126,320,140],[276,140,296,152],[52,132,90,154],[327,169,352,190],[340,188,380,210],[280,198,306,213],[252,194,272,208],[46,195,86,212],[104,204,120,213],[224,145,234,152]],   // layout B (gs-interactive.js)
  ai:[[80,126,174,150,'bottom'],[184,138,222,152],[212,158,318,188,'top'],[300,184,384,216],[20,184,170,216],[150,126,182,132],[340,160,384,200],[48,128,72,150],[171,166,199,183]],   // poker club (ai-club.js)
  rep:[[88,126,212,150,'bottom'],[156,198,176,209],[204,198,224,209],[70,136,82,147],[214,138,258,151],[300,152,312,161],[266,148,302,166],[256,126,300,134],[306,128,339,152],
       [54,190,110,213],[296,192,372,214],[93,160,107,168],[122,167,126,190],[161,167,165,190],[270,180,282,186],[262,201,284,210],[235,202,246,210]],   // table, stage, box, ropes, detector, drinks, camera (rep-items.js)
  mgr:[...STD_OBST,[270,138,314,151],[148,170,244,184]],
  head:[...STD_OBST,[300,138,344,151],[200,126,302,140],[150,126,198,132],[50,128,80,148],[282,186,340,206],[340,172,356,186]]};
// the current room's camera close-up, if any: [x,y,w,h,overlay] — crop in logical pixels + how much of ROOMDEF.closeup to draw on top (0..1), else null
function roomCam(){const D=cur&&ROOMDEF[cur.id];return D&&D.cam?D.cam():null}
const ROOMDEF={
  dog:{bg:dogBG,furn:DOGFURN,seats:DOGSEATS,stand:[150,250,192],lights:LIGHTS.dog,clicks:DOGCLICKS,pre:DOGPRE,petClick:dogPetClick,miss:dogMiss,fg:dogFG,obst:OBST.dog},
  qc:{bg:cxBG,furn:CXFURN,seats:CXSEATS,stand:[130,260,192],lights:LIGHTS.qc,clicks:CXCLICKS,fg:cxFG,treeClick:cxTreeClick,nod:cxNod,turned:cxTurned,personClick:cxPersonClick,obst:OBST.qc},
  gs:{bg:gsBG,furn:GSFURN,seats:GS_SEATS,stand:[126,270,213],lights:GSLIGHTS,clicks:GSCLICKS,personClick:gsPersonClick,cam:gsCam,closeup:gsCloseup,doorMax:.86,pre:GSPRE,fg:gsFG,obst:OBST.gs},
  ai:{bg:aiBG,furn:AIFURN,seats:AISEATS,stand:[176,252,200],lights:AILIGHTS,clicks:AICLICKS,personClick:aiPersonClick,cam:aiCam,closeup:aiCloseup,camClick:aiCamClick,camCursor:aiCamCursor,fg:aiFG,doorMax:.9,obst:OBST.ai},
  rep:{bg:repBG,furn:REPFURN,seats:REP_SEATS,stand:[186,250,192],lights:REPLIGHTS,clicks:REPCLICKS,pre:REPPRE,fg:repFG,nod:rpNod,miss:rpMiss,personClick:rpPersonClick,cam:rpCam,closeup:rpCloseup,camClick:rpShowSkip,obst:OBST.rep},
  mgr:{bg:mgrBG,furn:MGRFURN,seats:stdSeats(),stand:[130,260,196],lights:HOUSE_LIGHTS.mgr,clicks:HOUSE_CLICKS.mgr,obst:OBST.mgr},
  head:{bg:headBG,furn:HEADFURN,seats:stdSeats(),stand:[130,260,192],lights:HOUSE_LIGHTS.head,clicks:HOUSE_CLICKS.head,fire:true,obst:OBST.head},
  def:{bg:defBG,furn:DEFFURN,seats:DEFSEATS,stand:[130,260,192],lights:LIGHTS.def}};
