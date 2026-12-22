/* Agents: speech bubbles and the person sprite in every pose (1x outside, 2x + HD details inside). */
'use strict';
const ICO={star:["..#..",".###.","#####",".###.",".#.#."],hookah:[".###.","..#..",".###.","#####",".###."],nosmoke:[".###.","#..##","#.#.#","##..#",".###."],heart:[".#.#.","#####","#####",".###.","..#.."],thumb:["..#..","..#..","####.","####.","####."],env:["#####","##.##","#.#.#","#...#","#####"],
 check:["....#","...#.","#.#..",".#...","....."],q:[".###.","#...#","..##.",".....","..#.."],ex:["..#..","..#..","..#..",".....","..#.."],dots:[".....",".....","#.#.#",".....","....."],
 curse:["#.#.###.#","###.#.#.#","#.#.#.#.#","###.###..","#.#.....#"],sad:[".###.","#####",".....","#.#.#",".#.#."],smile:["#...#",".....","#...#",".###.","....."]};
const ICOC={star:'#f0c64a',hookah:'#7a4ab8',nosmoke:'#d0301f',heart:'#e8414f',thumb:'#e8a92a',env:'#3a6fd0',check:'#2fa85a',q:'#1a1430',ex:'#d0301f',dots:'#1a1430',curse:'#d0301f',sad:'#4a7fd8',smile:'#1a1430'};
const GL={'#':["#.#","###","#.#","###","#.#"],'*':["#.#",".#.","###",".#.","#.#"],'?':["##.","..#",".#.","...",".#."],'!':[".#.",".#.",".#.","...",".#."],'@':["###","#.#","#.#","#..","###"],'%':["#.#","..#",".#.","#..","#.#"]};
const GSEQ='#*?!@%#!*?%@';
function curseBubble(x,y){const t=performance.now()/1000,j=Math.floor(t*14)%2,sx=x-8+(j?1:0),sy=y-2+(Math.floor(t*11)%2),w=21,h=11;
  R(sx-1,sy-1,w+2,h+2,'#1a1430');R(sx,sy,w,h,'#ffffff');R(sx,sy,w,2,'#e8ecf8');R(sx+1,sy,1,1,'#ff5a5a');R(sx+3,sy,1,1,'#ffd166');R(sx+5,sy,1,1,'#6fdc8c');
  R(sx+4,sy+h+1,2,1,'#1a1430');R(sx+4,sy+h,2,2,'#ffffff');R(sx+3,sy+h+2,1,1,'#1a1430');
  const k=Math.floor(t*6);for(let i=0;i<4;i++){const ch=GSEQ[(k+i*3)%GSEQ.length];sprite(GL[ch],{'#':i%2?'#1a1430':'#e02020'},sx+2+i*5,sy+4)}}
function bubble(x,y,type){if(type==='curse'){curseBubble(x,y);return}const ic=ICO[type],w=ic[0].length+4;R(x-1,y,w,9,'#ffffff');R(x,y-1,w-2,11,'#ffffff');R(x+1,y+9,1,2,'#ffffff');sprite(ic,{'#':ICOC[type]},x+1,y+2)}
// personal hair shapes (a.hs, agents.js LOOK) for the side, front and back views; H(dx,dy,w,h,colour?) paints in sprite units
// trousers and shoes (a.pants / a.pants2 / a.shoe in agents.js LOOK), default dark navy and black
const PANTS=a=>a&&a.pants||'#26233a',PANTS2=a=>a&&(a.pants2||a.pants)||'#2e2b45',SHOE=a=>a&&a.shoe||'#141018';
const HS_LONG={long:7,wavy:7,mid:5};
function hairSide(a,H){const s=a.hs,L=HS_LONG[s],tp=a.tips||a.hair;H(-2,-14,5,1);
  if(L){H(-2,-13,3,1);H(-3,-13,2,L-3);H(-3,-16+L,2,3,tp);if(s==='wavy'){H(-4,-12,1,2);H(-4,-9,1,2,tp)}}
  else if(s==='bob'||s==='curlbob'){H(-2,-13,3,1);H(-3,-13,2,4);if(s==='curlbob'){H(-4,-12,1,2);H(-1,-15,2,1)}}
  else if(s==='pony'||s==='ponyF'){H(-2,-13,2,1);H(-3,-13,1,2);H(-4,-12,1,s==='ponyF'?3:4)}
  else if(s==='hbun'){H(-2,-13,2,1);H(-3,-13,1,2);H(-3,-15,3,1);H(-4,-17,4,2);H(-3,-18,2,1);H(1,-13,1,1)}
  else if(s==='manbun'){H(-2,-13,1,2);H(-3,-13,1,1);H(-4,-14,1,2)}
  else if(s==='messy'){H(-2,-13,2,1);H(-3,-14,1,2);H(-1,-15,3,1)}
  else if(s==='quiff'){H(-2,-13,1,2);H(0,-15,3,1)}
  else if(s==='fade'){H(-2,-13,1,1)}
  else{H(-2,-13,2,1);H(-2,-12,1,1)}}
function hairFront(a,H){const s=a.hs,L=HS_LONG[s],tp=a.tips||a.hair;H(-2,-13,5,1);
  if(L){H(-2,-12,1,1);H(2,-12,1,1);H(-3,-12,1,L-3);H(3,-12,1,L-3);H(-3,-15+L,1,3,tp);H(3,-15+L,1,3,tp);if(s==='wavy'){H(-4,-10,1,2);H(4,-11,1,2);H(-4,-7,1,1,tp);H(4,-8,1,2,tp)}}
  else if(s==='bob'||s==='curlbob'){H(-2,-12,1,1);H(2,-12,1,1);H(-3,-12,1,4);H(3,-12,1,4);if(s==='curlbob'){H(-4,-11,1,2);H(4,-11,1,2);H(-1,-12,1,1);H(0,-14,2,1)}}
  else if(s==='pony'||s==='ponyF'){H(-2,-12,1,1);H(2,-12,1,1);if(s==='ponyF')H(3,-10,1,6)}
  else if(s==='hbun'){H(-2,-12,1,1);H(2,-12,1,1);H(-1,-14,3,1);H(-2,-16,5,2);H(-1,-17,3,1);H(-3,-12,1,3);H(3,-12,1,3)}
  else if(s==='manbun'){H(-2,-12,1,2);H(2,-12,1,2)}
  else if(s==='messy'){H(-2,-12,2,1);H(2,-12,1,1);H(-3,-13,1,1);H(-2,-14,4,1)}
  else if(s==='quiff'){H(-2,-12,1,1);H(2,-12,1,1);H(-1,-14,3,1)}
  else if(s==='fade'){}
  else{H(-2,-12,2,1);H(2,-12,1,1)}}
function hairBack(a,H){const s=a.hs,L=HS_LONG[s],tp=a.tips||a.hair;H(-2,-13,5,4);
  if(L){H(-3,-12,1,L-3);H(3,-12,1,L-3);H(-2,-9,5,L-5);H(-3,-15+L,7,3,tp);if(s==='wavy'){H(-4,-10,1,2);H(4,-9,1,2)}}
  else if(s==='bob'||s==='curlbob'){H(-3,-12,1,4);H(3,-12,1,4);H(-2,-9,5,1);if(s==='curlbob'){H(-4,-11,1,2);H(4,-11,1,2)}}
  else if(s==='pony'){H(0,-9,1,3)}else if(s==='hbun'){H(-2,-16,5,2);H(-1,-17,3,1);H(-1,-14,3,1);H(-2,-15,1,1);H(-3,-12,1,3);H(3,-12,1,3)}else if(s==='ponyF'){H(0,-9,1,1);H(-1,-8,1,1)}
  else if(s==='manbun'){H(-1,-14,2,1);H(0,-9,1,1)}
  else if(s==='messy'){H(-3,-13,1,1);H(-2,-14,4,1)}
  else if(s==='quiff'){H(-1,-14,3,1)}}
// is the ear (side view) left uncovered by the hair?
const earShown=a=>a.hs?!(HS_LONG[a.hs]||a.hs==='bob'||a.hs==='curlbob'):a.style<3;
// glasses / sunglasses with thin half-pixel frames; Q paints in 1px units (half values allowed). side: eye at (2..3,-22), front: eyes at (-2|2,-20)
function glassesSide(a,Q,oy){const g=a.glC||'#5a4048',big=a.gl==='big'||a.gl==='thick'||a.gl==='round';
  if(a.gl==='sun'){S.globalAlpha*=.6;Q(2,-22+oy,2.5,2,'#e8823a');S.globalAlpha/=.6}
  Q(1.5,-22.5+oy,3,.5,g);Q(4.5,-22.5+oy,.5,big?2.5:2,g);Q(-1,-22+oy,2.5,.5,g);if(big)Q(1.5,-20.5+oy,3,.5,g)}
function glassesFront(a,Q){const g=a.glC||'#c9a25c',big=a.gl==='big'||a.gl==='thick'||a.gl==='round';
  for(const ex of [-2,2]){if(a.gl==='sun'){S.globalAlpha*=.6;Q(ex,-20,2,2,'#e8823a');S.globalAlpha/=.6}
    Q(ex-.5,-20.5,2.5,.5,g);Q(ex-.5,-20.5,.5,big?2.5:2,g);Q(ex+2,-20.5,.5,big?2.5:2,g);if(big)Q(ex-.5,-18,3,.5,g)}
  Q(.5,-20.5,1,.5,g)}
function lying(a,x,y,flip,s,pose,t){const P=(dx,dy,w,h,c)=>R(x+(flip?-dx-w:dx)*s,y+dy*s,w*s,h*s,c),col=HID[a.team].col,k=Math.floor(t*8)%2;
  if(pose==='lieF'){P(-4,-4,7,3,a.coat);P(-4,-4,7,1,'rgba(0,0,0,.2)');P(2,-4,1,3,col);P(3,-3,3,3,a.skin);P(3,-3,3,1,a.hair);
    P(-7,-5-(k?1:0),3,1,PANTS(a));P(-7,-3+(k?0:1),3,1,PANTS2(a));P(-8,-5-(k?1:0),1,1,SHOE(a));P(-1,-6-k,1,2,a.coat);P(1,-6-(1-k),1,2,a.coat)}
  else{const ang=pose==='angel'?k:0;P(-4,-3,7,3,a.coat);P(2,-3,1,3,col);P(3,-4,3,3,a.skin);P(5,-4,1,3,a.hair);P(4,-4,1,1,'#2a1d14');
    P(-7,-3-ang,3,1,PANTS(a));P(-7,-1+ang,3,1,PANTS2(a));P(0,-5-ang*2,1,2,a.coat);P(0,-1+ang,1,2,a.coat);if(a.hat)P(6,-4,1,3,col)}}
function person(a,x,y,f,flip,s=1,pose='walk',t=0){
  if(pose==='lieF'||pose==='lieB'||pose==='angel'){lying(a,x,y,flip,s,pose,t);return}
  if(!OVR){const o=s===2?.5:.5;OVR='#1b1424';FINE=true;for(const [ox,oy] of [[-o,0],[o,0],[0,-o],[0,o]])person(a,x+ox,y+oy,f,flip,s,pose,t);FINE=false;OVR=null}
  const P=(dx,dy,w,h,c)=>R(x+(flip?-dx-w:dx)*s,y+dy*s,w*s,h*s,c),col=HID[a.team].col;
  const cr=(pose==='pet'||pose==='duck'||pose==='push')?2:(pose==='sit'||pose==='sled'||pose==='pat'||pose==='type'||pose==='read')?3:0;
  if(pose==='sit'||pose==='sled'||pose==='pat'||pose==='type'||pose==='read'){P(-1,-3,4,1,PANTS(a));P(2,-3,1,3,PANTS2(a));P(2,-1,2,1,SHOE(a))}
  else if(cr){P(-2,-2,2,2,PANTS(a));P(1,-2,2,2,PANTS2(a));P(-2,-1,2,1,SHOE(a));P(1,-1,2,1,SHOE(a))}
  else if(pose==='shake'||pose==='wipe'){const k=Math.floor(t*(pose==='shake'?14:6))%2;P(-1,-3,1,3,PANTS(a));P(-1,-1,1,1,SHOE(a));
    if(pose==='shake'){P(1,-4,1,1,PANTS2(a));P(2,-3-k,2,1,PANTS2(a));P(4,-3-k,1,1,SHOE(a))}
    else if(k){P(1,-3,1,1,PANTS2(a));P(2,-2,1,1,PANTS2(a));P(3,-1,2,1,SHOE(a))}else{P(0,-3,1,2,PANTS2(a));P(-3,-1,2,1,SHOE(a))}}
  else{const lg=f?[-1,0]:[-2,1];P(lg[0],-3,1,3,PANTS(a));P(lg[1],-3,1,3,PANTS2(a));P(lg[0],-1,1,1,SHOE(a));P(lg[1],-1,1,1,SHOE(a))}
  if(a.boots&&!cr&&!['sit','sled','pat','type','read','shake','wipe'].includes(pose)){const lg=f?[-1,0]:[-2,1];P(lg[0],-2,1,1,SHOE(a));P(lg[1],-2,1,1,SHOE(a))}
  const o=cr,walk=pose==='walk';
  P(-3,-8+o+(walk&&f?1:0),1,4,a.coat);P(-2,-8+o,5,5,a.coat);P(-2,-8+o,1,5,'rgba(0,0,0,.25)');
  if(pose==='hug'||pose==='pull'||pose==='give'){P(3,-7+o,3,1,a.coat);P(6,-7+o,1,1,a.skin)}
  else if(pose==='phone'){P(3,-10+o,1,3,a.coat);P(3,-11+o,1,1,a.skin);P(4,-13+o,1,2,'#2a2a3a');P(4,-12+o,1,1,'#9fe7ff')}
  else if(pose==='tap'){P(3,-7+o,2,1,a.coat);P(4,-9+o,1,2,'#2a2a3a');P(4,-8+o,1,1,Math.floor(t*6)%2?'#9fe7ff':'#e6fbff')}
  else if(pose==='thumb'){P(3,-12+o,1,4,a.coat);P(3,-13+o,1,1,a.skin)}
  else if(pose==='scold'){const k=Math.floor(t*7)%2;if(k){P(3,-12+o,1,4,a.coat);P(3,-13+o,1,1,a.skin)}else{P(3,-9+o,3,1,a.coat);P(6,-10+o,1,1,a.skin)}if(!k){P(-3,-12+o,1,4,a.coat);P(-3,-13+o,1,1,a.skin)}}
  else if(pose==='throw'){P(-3,-12+o,1,4,a.coat);P(-3,-13+o,1,1,a.skin)}
  else if(pose==='shake'){P(3,-9+o,3,1,a.coat);P(6,-10+o,1,1,a.skin);P(-5,-9+o,2,1,a.coat);P(-6,-10+o,1,1,a.skin)}
  else if(pose==='cups'||pose==='cup'){P(3,-6+o,2,1,a.coat);P(5,-8+o,1,2,'#f2efe8');if(pose==='cups')P(5,-6+o,1,2,'#f2efe8')}
  else if(pose==='pet'){P(3,-5+o,2,1,a.coat);P(5,-4+o,1,1,a.skin)}
  else if(pose==='push'){P(3,-6+o,3,1,a.coat);P(6,-6+o,1,1,a.skin)}
  else if(pose==='pat'){P(3,-9+o,3,1,a.coat);P(6,-9+o,1,1,a.skin)}
  else if(pose==='carry'){P(3,-7+o,2,1,a.coat);P(5,-9+o,3,3,'#f4f7ff')}
  else if(pose==='read'){P(3,-6+o,2,1,a.coat);P(4,-9+o,5,3,'#f6f2ea');P(4,-9+o,1,3,'#e9b949');P(8,-9+o,1,3,'#e9b949');P(6,-9+o,1,3,'#d8cfbf');if(t%4<.35)P(7,-10+o,1,2,'#ffffff');P(5,-6+o,1,1,a.skin)}
  else if(pose==='bookw'){P(3,-7+o,2,1,a.coat);P(5,-9+o,2,3,'#e9b949');P(5,-9+o,2,1,'#f6f2ea')}
  else if(pose==='type'){const k=Math.floor(t*9)%2;P(3,-7+o,3,1,a.coat);P(6-k,-7+o-k,1,1,a.skin)}
  else if(pose==='carrot'){P(3,-7+o,2,1,a.coat);P(5,-7+o,3,1,'#f08a24')}
  else{P(3,-8+o+(walk&&!f?1:0),1,4,a.coat);P(3,-4+o+(walk&&!f?1:0),1,1,a.skin)}
  P(-2,-9+o,5,1,col);P(-2,-8+o,1,2,col);
  const hy=pose==='sad'?1:0;P(-2,-13+o+hy,5,4,a.skin);P(1,-11+o+hy,1,1,'#2a1d14');P(2,-10+o+hy,1,1,'rgba(220,120,110,.6)');
  const hr=a.hair,H2=(dx,dy,w,h)=>P(dx,dy+o+hy,w,h,hr);
  if(a.hs)hairSide(a,(dx,dy,w,h,c)=>P(dx,dy+o+hy,w,h,c||hr));
  else if(a.style===0){H2(-2,-14,5,2);H2(-2,-13,1,2)}else if(a.style===1){H2(-2,-14,5,1);H2(-3,-13,2,2)}else if(a.style===2){H2(-2,-14,4,2);H2(-2,-12,1,1)}
  else if(a.style===3){H2(-2,-14,5,2);H2(-3,-13,2,6)}else if(a.style===4){H2(-2,-14,5,2);H2(-3,-13,2,6);H2(-4,-15,2,2)}else{H2(-2,-14,5,2);H2(-3,-13,1,5);H2(-2,-12,1,3)}
  if(a.hat&&!a.hatOff){P(-2,-15+o+hy,5,2,col);P(-2,-14+o+hy,5,1,'rgba(0,0,0,.2)');P(0,-16+o+hy,1,1,'#ffffff')}
  if(pose==='sled'){P(-5,-1,11,1,'#8a5530');P(5,-2,1,1,'#8a5530')}
  if(a.sledCarry){P(-5,-6,1,6,'#8a5530')}
  if(!OVR){if(s===2)hdSide(a,x,y,flip,o,hy,pose,f,1);else fine(()=>hdSide(a,x,y,flip,o,hy,pose,f,.5))}}
// 1px details on top of a 2x side-view person (facing right unless flipped)
function hdSide(a,x,y,flip,o,hy,pose,f,k=1){const Q=(px,py,w,h,c)=>R(flip?x-(px+w)*k:x+px*k,y+py*k,w*k,h*k,c),oy=2*(o+hy),bo=2*o,sk=shade(a.skin,-.22),hd=shade(a.hair,-.35),cd=shade(a.coat,-.3),cl=shade(a.coat,.18);
  // clothes: hem, zipper, pocket, pattern
  Q(-4,-7+bo,10,1,cd);if(a.inner){Q(4,-15+bo,2,8,a.inner);Q(3,-15+bo,1,8,cd)}else Q(5,-15+bo,1,8,cd);Q(1,-11+bo,3,1,cd);
  if(a.pat===3){Q(-4,-13+bo,8,1,cd);Q(-4,-10+bo,8,1,cd);Q(-2,-15+bo,1,8,cd);Q(1,-15+bo,1,8,cd);Q(-4,-12+bo,8,1,cl)}
  else if(a.pat===1){Q(-4,-13+bo,9,1,cl);Q(-4,-10+bo,9,1,cl)}else if(a.pat===2){for(const [px,py] of [[-2,-14],[2,-12],[-1,-10],[3,-9]])Q(px,py+bo,1,1,cl)}
  // face
  Q(2,-22+oy,1,2,'#ffffff');Q(3,-22+oy,1,2,'#1e1418');Q(6,-21+oy,1,2,a.skin);Q(6,-20+oy,1,1,sk);
  if(a.m){Q(2,-24+oy,3,1,hd);Q(4,-19+oy,2,1,'#9a5a50')}else{Q(2,-24+oy,3,1,hd);Q(4,-23+oy,1,1,'#1e1418');Q(4,-19+oy,2,1,a.lip||'#d0606e')}
  if(earShown(a))Q(-1,-22+oy,2,3,sk);
  if(a.freck){Q(4,-20+oy,1,1,'#b9785a');Q(2,-19+oy,1,1,'#b9785a')}
  if(a.beard==='mous')Q(3,-20+oy,3,1,a.hair);else if(a.beard){Q(-1,-20+oy,7,1,a.hair);Q(0,-19+oy,4,2,a.hair);Q(4,-18+oy,2,1,a.hair);Q(4,-19+oy,2,1,'#a8504a')}
  if(a.ear)Q(-1,-19+oy,1,2,a.earC||'#f0c64a');
  if(a.glasses)glassesSide(a,(px,py,w,h,c)=>Rh(flip?x-(px+w)*k:x+px*k,y+py*k,w*k,h*k,c),oy);
  // hair shine
  if(a.bow&&!(a.hat&&!a.hatOff)){Q(-6,-27+oy,2,3,a.bow);Q(-4,-26+oy,1,1,shade(a.bow,-.3));Q(-3,-27+oy,2,3,a.bow)}
  if(!(a.hat&&!a.hatOff))Q(-1,-28+oy,3,1,shade(a.hair,.3));else{Q(-4,-28+oy,10,1,shade(HID[a.team].col,.35));Q(0,-32+oy,2,2,'#ffffff')}
  if(pose==='walk'||pose==='idle'||pose==='bookw'||pose==='lookup'){Q(-3,-1,3,1,'#000000');Q(1,-1,3,1,'#000000')}
  if(pose==='lookup'){Q(2,-23+oy,2,1,'#ffffff');Q(3,-23+oy,1,1,'#1e1418');Q(2,-21+oy,2,1,a.skin);Q(4,-19+oy,2,1,a.skin);Q(5,-19+oy,1,1,'#7a3a40')}   // eyes to the sky, lips pursed to whistle
  if(k===1&&typeof hdOn==='function'&&hdOn())hdPersonSide(a,x,y,flip,oy)}
