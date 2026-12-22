/* Rooms: the Dog Experts lo-fi room (background, furniture, seats).
   What every object does on a click, and the animations that go with it, live in dog-interactive.js (the dx… functions). */
'use strict';
/* ---------- Dog Experts: lo-fi room ---------- */
const DOGSEATS=[{x:122,sy:134,key:148,cup:1},{x:156,sy:134,key:148,cup:1},{x:208,sy:196,key:207,side:1,face:1}];
function dogBG(h,t){
  shell(PAL.lofi,t);if(hdOn())layer('hdDogShell',hdDogShell);
  dxWallPaws(t);
  // window with a snowy night: frame, sill, glass details (cached), then stickers, a finger-drawn heart, curtains, the pine garland and the sill plant
  R(84,38,64,56,'#2a1a14');windowView(86,40,60,52,t,{trees:1});
  R(115,40,2,52,'#2a1a14');R(86,64,60,2,'#2a1a14');depthBack(82,94,68,3,8,'#4a2e3c','#8a5a72');R(82,94,68,3,'#6b4558');
  if(hdOn())layer('hdDogDecor',hdDogDecor);
  dxStickers(t);dxHeart(t);dxSill(t);   // the curtains and the garland are drawn with the furniture (key 96), over the sill, the cat bed and the cat
  // neon paw, pictures on the right wall, the bookcase by the door, fairy lights, the rug
  dxNeon(t);dxPictures(t);dxBookcaseBG(t);dxFairy(t);dxRug(t);
  // Ave's lamp light (brighter when she reads), only while the floor lamp is on
  const rd=ROOM&&ROOM.seated&&ROOM.seated.has('Ave');if(lampOn())glowCone(92,132,100,204,10,52,rd?.2:.1,'#ffcf8a');
  S.globalAlpha=.1;R(0,0,W,5,'#000');S.globalAlpha=1}
const DOGFURN=[
  {y:-1,draw:t=>dxPrints(t)},                         // paw prints left by clicks on the empty floor
  {y:1,draw:t=>dxDoorFX(t)},                          // bells under the wreath, the visitor in the doorway
  {y:60,draw:t=>dxBookcaseFG(t)},                     // the bookcase while it slides away from the secret room
  {y:140,draw:t=>dxSofaBack(t)},
  {y:149,draw:t=>sofaArms(98,148,'#7a4a6a','#5a2a4a','#9a6a8a')},
  {y:140,draw:t=>dxRecord(t)},
  {y:150,draw:t=>{const fx=fxOf('dog');xmasTree(244,150,66,t,fx.tree);gifts(230,150,fx.gifts)}},
  {y:146,draw:t=>dxPlant(t)},
  // the cat: bed on the window sill + the cat itself (its depth changes while it jumps to the sofa)
  {y:95.4,draw:t=>catBed()},
  {y:96,draw:t=>{dxCurtains(t);dxGarland(t)}},                // closed curtains cover everything on the window sill
  {get y(){return catPose(T).key},draw:t=>drawCat(t)},
  // Ave: arched floor lamp behind the armchair, then the armchair
  {y:165,draw:t=>dxLamp(t)},
  {y:200,draw:t=>dxArmchair(t)},
  {y:205,draw:t=>{const x=100;for(const ax of [x-22,x+14]){R(ax,178,8,24,'#7a3b4a');R(ax,177,8,2,'#a65e70');R(ax,198,8,4,'#6a3240')}}},
  // Ashlyn: office chair + a compact computer desk along the right wall, monitor turned to her
  {y:183.5,draw:t=>dxChair(t)},
  {y:183.4,draw:t=>dxDesk(t)},
  // Lisa's suitcase: closed by the wall when she's out, open on the floor while she packs
  {y:205,draw:t=>dxSuitcase(t)},
  // pouf and the dog bed in front, the bone (it flies when the bed is clicked), the sofa cushion thief
  {y:206.5,draw:t=>dxPouf(t)},
  {y:207,draw:t=>dxDogBed(t)},
  {get y(){return dxBoneKey()},draw:t=>dxBone(t)},
  {get y(){return dxThiefKey()},draw:t=>dxThief(t)},
  {y:140.5,draw:t=>dxSofaFound(t)},
  // hookah corner (front right): floor cushions, the hookah, then hoses and smoke on top of everyone
  ...HKCUSH.map((c,i)=>({y:c.y-2.5,draw:t=>dxCushion(c,i,t)})),
  {y:HKY+.2,draw:t=>hookah(t)},
  {y:230,draw:t=>hookahFX(t)},
  // fine-detail pass (experiment, see dog-experts-hd.js)
  ...[[140.01,hdSofa],[149.01,hdSofaArms],[140.02,hdRecord],[150.01,()=>hdTree(244,150,66)],[146.01,hdPlant],[165.01,hdLamp],[200.01,hdArmchair],[205.01,hdArmchairArms],[183.45,hdDesk],[206.51,hdPoufs],[207.01,hdDogBed]].map(([y,fn])=>({y,draw:t=>{if(hdOn())fn()}}))];
