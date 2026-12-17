/* Experiment: a fine-detail pass for the Dog Experts room. Everything here is painted with half-pixels (Rh)
   on top of the regular art. Toggle with the HD button (or the H key) to compare. */
'use strict';
let HDX=true;
const hdOn=()=>HDX&&cur&&cur.id==='dog'&&mode!=='town';
// local random so the decoration never changes the town simulation
function prng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const fa=(a,fn)=>{const k=S.globalAlpha;S.globalAlpha=k*a;fn();S.globalAlpha=k};

/* ---------- walls & floor (cached, drawn right after the shell) ---------- */
function hdDogShell(){const r=prng(77);
  // wallpaper: tiny four-dot diamonds on the back wall
  for(let y=30;y<94;y+=8)for(let x=76+((y/8)%2)*4;x<310;x+=8){fa(.55,()=>{Rh(x,y-.5,.5,.5,'#3d3460');Rh(x-.5,y,.5,.5,'#3d3460');Rh(x+.5,y,.5,.5,'#3d3460');Rh(x,y+.5,.5,.5,'#3d3460')})}
  // wallpaper on the side walls, following the perspective
  for(const [x0,x1] of [[2,70],[314,382]])for(let x=x0;x<x1;x+=6)for(let v=.08;v<.66;v+=.09){fa(.45,()=>Rh(x,wy(x,v),.5,.5,'#3a3158'))}
  // wainscot: bevel highlight on every panel + a chair-rail
  for(let x=72;x<312;x+=10){Rh(x+.5,99,.5,28,'#5c3a4e');Rh(x+9,99,.5,28,'#2f1c28')}
  Rh(72,96.5,240,.5,'#8a5a72');Rh(72,98,240,.5,'#3a2433');
  // floor: wood grain and a few knots inside the boards
  for(let i=0;i<14;i++){const xb=BX0+i*(BX1-BX0)/14,xb2=BX0+(i+1)*(BX1-BX0)/14,xf=i*W/14,xf2=(i+1)*W/14;
    for(let g=0;g<5;g++){const u0=r(),len=.08+r()*.18,s=.2+r()*.6;for(let u=u0;u<Math.min(1,u0+len);u+=.012){const y=BY1+u*(H-BY1),x=lerp(lerp(xb,xf,u),lerp(xb2,xf2,u),s);fa(.5,()=>Rh(x,y,.5,.5,g%2?'#3f2a27':'#5c423b'))}}
    if(r()<.5){const u=.2+r()*.7,y=BY1+u*(H-BY1),x=lerp(lerp(xb,xf,u),lerp(xb2,xf2,u),.5);Rh(x-.5,y,1.5,.5,'#3a2522');Rh(x,y-.5,.5,1.5,'#3a2522')}}
  // ceiling: soft fine beam lines
  for(let x=8;x<W;x+=24){const top=yc(x);for(let y=1;y<top;y+=1.5)fa(.25,()=>Rh(x+(y/top)*((W/2-x)*.04),y,.5,.5,'#2a2244'))}}

/* ---------- static decor details (cached, drawn at the end of the background) ---------- */
function hdDogDecor(){
  // window: frame bevel + reflections on the glass
  Rh(84,38,64,.5,'#4a2e22');Rh(84,38,.5,56,'#4a2e22');Rh(147.5,38,.5,56,'#1a0e0a');Rh(84,93.5,64,.5,'#1a0e0a');
  for(const [x0,y0] of [[92,44],[124,46],[98,70],[128,72]])for(let k=0;k<10;k++)fa(.18,()=>Rh(x0+k*.5,y0+k,.5,1,'#ffffff'));
  // curtains: folds and tie-backs
  for(const [x0,dir] of [[76,1],[148,-1]]){for(let k=1;k<8;k+=2)for(let y=34;y<100;y+=.5)Rh(x0+k+Math.sin(y*.18)*.5,y,.5,.5,'#9a4a68');Rh(x0,70,8,1.5,'#e9b949');Rh(x0,71.5,8,.5,'#b8862a')}
  Rh(82,94,68,.5,'#8a5a72');
  // pictures on the side walls: inner bevel
  wallPic(330,352,.2,.46,'rgba(0,0,0,0)',(x,y,hh,u)=>{if(u<.06||u>.94)Rh(x,y,.5,hh,'#c8b898')},2,false);
  // rug: fringe at both ends + a diamond motif
  for(let a=-.9;a<=.9;a+=.15){const c=Math.cos(a),sn=Math.sin(a),yy=178+15*sn;Rh(196+70*c,yy,2,.5,'#e9dcc3');Rh(196-70*c-2,yy,2,.5,'#e9dcc3')}
  for(let x=140;x<256;x+=10){const y=178;Rh(x,y-1,.5,.5,'#f2b0c4');Rh(x-.5,y-.5,1.5,.5,'#f2b0c4');Rh(x,y,.5,.5,'#f2b0c4')}}

/* ---------- dynamic details ---------- */
function hdDogDynamic(t){
  // neon paw: bright core of the glass tube
  const ng=.75+.25*Math.sin(t*3)*Math.sin(t*1.3);fa(ng,()=>{for(const [x,y,r] of [[288,58,4],[281,51,2],[285,46,2],[291,46,2],[295,51,2]]){Rh(x-r+1,y-.25,r*2-2,.5,'#fff0f8');Rh(x-.25,y-r+1,.5,r*2-2,'#fff0f8')}})}

/* ---------- furniture details (drawn just after each piece, so depth sorting still works) ---------- */
function hdSofa(){const x=98,y=148;
  for(let i=0;i<3;i++){const cx=x+3+i*33;Rh(cx,y-34,32,.5,'#c49ab8');Rh(cx,y-16.5,32,.5,'#5a2a4a');Rh(cx,y-34,.5,18,'#b48aa8');Rh(cx+31.5,y-34,.5,18,'#5a2a4a');
    for(const bx of [8,16,24]){Rh(cx+bx,y-26,1,1,'#5a2a4a');Rh(cx+bx,y-26,.5,.5,'#c49ab8')}}
  Rh(x,y-16,104,.5,'#c49ab8');for(let k=1;k<3;k++)Rh(x+k*34.6,y-16,.5,8,'#5a2a4a');
  for(let xx=x;xx<x+104;xx+=2)fa(.25,()=>Rh(xx,y-12,.5,.5,'#c49ab8'))}
function hdSofaArms(){const x=98,y=148;for(const ax of [x-8,x+104]){Rh(ax,y-27,8,.5,'#c49ab8');Rh(ax+1,y-24,6,.5,'#9a6a8a');Rh(ax+7.5,y-26,.5,20,'#4a1a3a');Rh(ax,y-26,.5,20,'#b48aa8')}}
function hdRecord(){Rh(208,124,20,.5,'#b48660');for(let r=1;r<=2;r+=.5)fa(.6,()=>{for(let a=0;a<6.28;a+=.4)Rh(216+Math.cos(a)*r,120+Math.sin(a)*r,.5,.5,'#2a2a2a')});Rh(222,118,.5,4,'#ffffff')}
function hdTree(cx,base,hh){const r=prng(31);const tiers=4,th=(hh-8)/tiers;
  for(let k=0;k<220;k++){const row=Math.floor(r()*(hh-9)),ti=Math.floor(row/th),wi=row-ti*th,hw=2+wi*.9+ti*2.2,y=base-hh+2+row,x=cx+(r()*2-1)*hw*.9;fa(.7,()=>Rh(x,y+r(),.5,.5,r()<.5?'#14422b':'#3e9a62'))}
  for(let row=0;row<hh-8;row++){if(row%9!==6)continue;const ti=Math.floor(row/th),wi=row-ti*th,hw=Math.floor(2+wi*.9+ti*2.2),y=base-hh+2+row;Rh(cx-hw+3.5,y,.5,.5,'#ffffff');Rh(cx+hw-3.5,y+1,.5,.5,'#ffffff')}
  Rh(cx-.25,base-hh-3,.5,.5,'#ffffff')}
function hdPlant(){for(const [lx,ly] of [[0,-20],[-5,-16],[4,-17],[-7,-11],[6,-12],[-2,-14],[2,-24]])Rh(76+lx,146+ly+1,.5,3,'#9ad6a0');Rh(72,138,9,.5,'#c86a3a')}
function hdLamp(){for(let k=0;k<7;k++)Rh(89+k*2,130,.5,7,'#c8965a');Rh(88,130,16,.5,'#fff6dc');Rh(70.5,132,.5,74,'#4a4060')}
function hdArmchair(){const x=100;
  for(const [bx,by] of [[-8,172],[0,172],[8,172],[-4,180],[4,180]]){Rh(x+bx,by,1,1,'#5a2232');Rh(x+bx,by,.5,.5,'#b0606e')}
  for(let yy=168;yy<188;yy+=2)Rh(x-16,yy,12,.5,'rgba(255,255,255,.18)');for(let xx=x-16;xx<x-4;xx+=2)Rh(xx,168,.5,20,'rgba(120,30,50,.25)');
  Rh(x-14,188,28,.5,'#c07888');Rh(x-14,195.5,28,.5,'#4a1828')}
function hdArmchairArms(){const x=100;for(const ax of [x-22,x+14]){Rh(ax,177,8,.5,'#c07888');Rh(ax+.5,179,.5,22,'#a65e70');Rh(ax+7.5,179,.5,22,'#4a1828')}}
function hdDesk(){for(let i=0;i<14;i++){const p=onTop(i/14,.3+(i%3)*.2);Rh(p.x,p.y,3,.5,'#b08a5e')}
  for(let k=0;k<9;k++){const p=onTop(.56+k*.02,.18);Rh(p.x+.5,p.y-1,.5,.5,'#6a6d75');Rh(p.x+1.5,p.y-1,.5,.5,'#6a6d75')}
  for(let k=0;k<6;k++)Rh(339,186+k*1.5,5,.5,'#33333f');
  Rh(310,174,16,.5,'#7a6aa0');for(let k=0;k<7;k++)Rh(311+k*2,175.5,.5,.5,'#5a4b75')}
function hdPoufs(){for(const [x,c] of [[208,'#e6a2b6'],[252,'#a6d0ea']])for(let r=2;r<11;r+=2)for(let k=-8;k<=8;k+=2)if(Math.abs(k)<10*Math.sqrt(1-((r-6)/7)**2)-1){Rh(x+k,208-12+r,.5,.5,c);Rh(x+k+.5,208-12+r+.5,.5,.5,c)}}
function hdDogBed(){const bx=276;for(let k=-13;k<=13;k+=1.5)Rh(bx+k,206.5+Math.abs(k)*.08,.5,.5,'#e7a2c0');Rh(bx-4,206,8,.5,'#ffffff');Rh(bx-4,207.5,8,.5,'#c9c1b0')}

/* ---------- people & pets ---------- */
function hdPersonFront(a,x,sy,act){const hd=shade(a.hair,-.35),hl=shade(a.hair,.4);
  if(act!=='read'){Rh(x-1,sy-20,.5,.5,'#ffffff');Rh(x+3,sy-20,.5,.5,'#ffffff')}
  if(!(a.hat&&!a.hatOff)){Rh(x-2,sy-25.5,.5,1.5,hd);Rh(x+1,sy-25.5,.5,1.5,hd);Rh(x-1,sy-26,1.5,.5,hl)}
  for(let k=-6;k<6;k+=1)Rh(x+k+.25,sy-15.5,.5,.5,(k%2?shade(HID[a.team].col,.4):shade(HID[a.team].col,-.3)));
  Rh(x,sy-17.5,.5,.5,shade(a.skin,-.35));Rh(x-.5,sy-15.5,1.5,.5,'rgba(255,255,255,.25)')}
function hdPersonSide(a,x,y,flip,oy){const Q=(px,py,w,h,c)=>Rh(flip?x-px-w:x+px,y+py,w,h,c),hl=shade(a.hair,.4);
  Q(3,-22+oy,.5,.5,'#ffffff');if(!(a.hat&&!a.hatOff)){Q(-3,-27+oy,2,.5,hl);Q(0,-26.5+oy,.5,1.5,shade(a.hair,-.35))}}
function hdShepherd(p,sitting){const x=Math.round(p.x),y=Math.round(p.y);if(!sitting)return;const hx=x-16,hy=y-28;
  Rh(hx+21,hy+7,.5,.5,'#ffffff');Rh(hx+30.5,hy+8.5,1,.5,'#5a5a5a');Rh(hx+23.5,hy+1,1,2,'#e8a0a0');
  for(let k=0;k<8;k++)Rh(hx+14+k*1.5,hy+16+(k%3),.5,2,'#4a3a32');for(let k=0;k<5;k++)Rh(hx+24+k,hy+21+(k%2),.5,1.5,'#e0b07a')}
