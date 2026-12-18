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
function lying(a,x,y,flip,s,pose,t){const P=(dx,dy,w,h,c)=>R(x+(flip?-dx-w:dx)*s,y+dy*s,w*s,h*s,c),col=HID[a.team].col,k=Math.floor(t*8)%2;
  if(pose==='lieF'){P(-4,-4,7,3,a.coat);P(-4,-4,7,1,'rgba(0,0,0,.2)');P(2,-4,1,3,col);P(3,-3,3,3,a.skin);P(3,-3,3,1,a.hair);
    P(-7,-5-(k?1:0),3,1,'#26233a');P(-7,-3+(k?0:1),3,1,'#2e2b45');P(-8,-5-(k?1:0),1,1,'#141018');P(-1,-6-k,1,2,a.coat);P(1,-6-(1-k),1,2,a.coat)}
  else{const ang=pose==='angel'?k:0;P(-4,-3,7,3,a.coat);P(2,-3,1,3,col);P(3,-4,3,3,a.skin);P(5,-4,1,3,a.hair);P(4,-4,1,1,'#2a1d14');
    P(-7,-3-ang,3,1,'#26233a');P(-7,-1+ang,3,1,'#2e2b45');P(0,-5-ang*2,1,2,a.coat);P(0,-1+ang,1,2,a.coat);if(a.hat)P(6,-4,1,3,col)}}
function person(a,x,y,f,flip,s=1,pose='walk',t=0){
  if(pose==='lieF'||pose==='lieB'||pose==='angel'){lying(a,x,y,flip,s,pose,t);return}
  if(!OVR){const o=s===2?.5:.5;OVR='#1b1424';FINE=true;for(const [ox,oy] of [[-o,0],[o,0],[0,-o],[0,o]])person(a,x+ox,y+oy,f,flip,s,pose,t);FINE=false;OVR=null}
  const P=(dx,dy,w,h,c)=>R(x+(flip?-dx-w:dx)*s,y+dy*s,w*s,h*s,c),col=HID[a.team].col;
  const cr=(pose==='pet'||pose==='duck'||pose==='push')?2:(pose==='sit'||pose==='sled'||pose==='pat'||pose==='type'||pose==='read')?3:0;
  if(pose==='sit'||pose==='sled'||pose==='pat'||pose==='type'||pose==='read'){P(-1,-3,4,1,'#26233a');P(2,-3,1,3,'#2e2b45');P(2,-1,2,1,'#141018')}
  else if(cr){P(-2,-2,2,2,'#26233a');P(1,-2,2,2,'#2e2b45');P(-2,-1,2,1,'#141018');P(1,-1,2,1,'#141018')}
  else if(pose==='shake'||pose==='wipe'){const k=Math.floor(t*(pose==='shake'?14:6))%2;P(-1,-3,1,3,'#26233a');P(-1,-1,1,1,'#141018');
    if(pose==='shake'){P(1,-4,1,1,'#2e2b45');P(2,-3-k,2,1,'#2e2b45');P(4,-3-k,1,1,'#141018')}
    else if(k){P(1,-3,1,1,'#2e2b45');P(2,-2,1,1,'#2e2b45');P(3,-1,2,1,'#141018')}else{P(0,-3,1,2,'#2e2b45');P(-3,-1,2,1,'#141018')}}
  else{const lg=f?[-1,0]:[-2,1];P(lg[0],-3,1,3,'#26233a');P(lg[1],-3,1,3,'#2e2b45');P(lg[0],-1,1,1,'#141018');P(lg[1],-1,1,1,'#141018')}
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
  if(a.style===0){H2(-2,-14,5,2);H2(-2,-13,1,2)}else if(a.style===1){H2(-2,-14,5,1);H2(-3,-13,2,2)}else if(a.style===2){H2(-2,-14,4,2);H2(-2,-12,1,1)}
  else if(a.style===3){H2(-2,-14,5,2);H2(-3,-13,2,6)}else if(a.style===4){H2(-2,-14,5,2);H2(-3,-13,2,6);H2(-4,-15,2,2)}else{H2(-2,-14,5,2);H2(-3,-13,1,5);H2(-2,-12,1,3)}
  if(a.hat&&!a.hatOff){P(-2,-15+o+hy,5,2,col);P(-2,-14+o+hy,5,1,'rgba(0,0,0,.2)');P(0,-16+o+hy,1,1,'#ffffff')}
  if(pose==='sled'){P(-5,-1,11,1,'#8a5530');P(5,-2,1,1,'#8a5530')}
  if(a.sledCarry){P(-5,-6,1,6,'#8a5530')}
  if(!OVR){if(s===2)hdSide(a,x,y,flip,o,hy,pose,f,1);else fine(()=>hdSide(a,x,y,flip,o,hy,pose,f,.5))}}
// 1px details on top of a 2x side-view person (facing right unless flipped)
function hdSide(a,x,y,flip,o,hy,pose,f,k=1){const Q=(px,py,w,h,c)=>R(flip?x-(px+w)*k:x+px*k,y+py*k,w*k,h*k,c),oy=2*(o+hy),bo=2*o,sk=shade(a.skin,-.22),hd=shade(a.hair,-.35),cd=shade(a.coat,-.3),cl=shade(a.coat,.18);
  // clothes: hem, zipper, pocket, pattern
  Q(-4,-7+bo,10,1,cd);Q(5,-15+bo,1,8,cd);Q(1,-11+bo,3,1,cd);
  if(a.pat===1){Q(-4,-13+bo,9,1,cl);Q(-4,-10+bo,9,1,cl)}else if(a.pat===2){for(const [px,py] of [[-2,-14],[2,-12],[-1,-10],[3,-9]])Q(px,py+bo,1,1,cl)}
  // face
  Q(2,-22+oy,1,2,'#ffffff');Q(3,-22+oy,1,2,'#1e1418');Q(6,-21+oy,1,2,a.skin);Q(6,-20+oy,1,1,sk);
  if(a.m){Q(1,-24+oy,4,1,hd);Q(2,-25+oy,2,1,hd);Q(4,-19+oy,2,1,'#9a5a50')}else{Q(2,-24+oy,3,1,hd);Q(4,-23+oy,1,1,'#1e1418');Q(4,-19+oy,2,1,'#d0606e')}
  if(a.style<3)Q(-1,-22+oy,2,3,sk);
  if(a.freck){Q(4,-20+oy,1,1,'#b9785a');Q(2,-19+oy,1,1,'#b9785a')}
  if(a.beard){Q(-1,-20+oy,7,1,a.hair);Q(0,-19+oy,4,2,a.hair);Q(4,-18+oy,2,1,a.hair);Q(4,-19+oy,2,1,'#a8504a')}
  if(a.ear)Q(-1,-19+oy,1,2,'#f0c64a');
  if(a.glasses){const g='#5a4048';Q(1,-23+oy,4,1,g);Q(4,-23+oy,1,3,g);Q(1,-23+oy,1,1,g);Q(-1,-22+oy,2,1,g)}
  // hair shine
  if(a.bow&&!(a.hat&&!a.hatOff)){Q(-6,-27+oy,2,3,a.bow);Q(-4,-26+oy,1,1,shade(a.bow,-.3));Q(-3,-27+oy,2,3,a.bow)}
  if(!(a.hat&&!a.hatOff))Q(-1,-28+oy,3,1,shade(a.hair,.3));else{Q(-4,-28+oy,10,1,shade(HID[a.team].col,.35));Q(0,-32+oy,2,2,'#ffffff')}
  if(pose==='walk'||pose==='idle'||pose==='bookw'||pose==='lookup'){Q(-3,-1,3,1,'#000000');Q(1,-1,3,1,'#000000')}
  if(pose==='lookup'){Q(2,-23+oy,2,1,'#ffffff');Q(3,-23+oy,1,1,'#1e1418');Q(2,-21+oy,2,1,a.skin);Q(4,-19+oy,2,1,a.skin);Q(5,-19+oy,1,1,'#7a3a40')}   // eyes to the sky, lips pursed to whistle
  if(k===1&&typeof hdOn==='function'&&hdOn())hdPersonSide(a,x,y,flip,oy)}
