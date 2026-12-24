/* Rooms: personal activities. One entry per person = where they go and what they do at home. */
'use strict';
/* ---------- stations: what each person does at home ---------- */
// ---- Lisa packs for a trip ----
const TRIP={plane:["....#....","...###...","#########",".#.###.#.","...###...","....#....","...###..."],
  palm:[".##.##...","#..#..#..","...#.....","...#.....","...#.....","..###....","#########"],
  mount:["....#....","...###...","..#####..",".###.###.","####.####","#########","........."],
  cam:[".##......","#########","#..###..#","#.#...#.#","#..###..#","#########","........."],
  pin:["...###...","..#...#..","..#.#.#..","..#...#..","...#.#...","....#....","..#####.."],
  sun:["...#.#...","..#####..",".#######.","..#####..","#.#.#.#.#",".#.#.#.#.","#########"]};
const TRIPC={plane:'#3a6fd0',palm:'#2fa85a',mount:'#6a5aa8',cam:'#2a2a3a',pin:'#d0301f',sun:'#e8a92a'};
const TRIPK=['plane','palm','mount','cam','pin','sun'];
const CLOTHES=[['#3a6fd0',5,3],['#e8414f',4,3],['#f0c64a',5,2],['#2a2a3a',3,3],['#6fdc8c',5,3],['#ff8fd1',4,2],['#f5f3ef',5,3]];
function suitcaseOpen(x,y,t){const n=Math.min(7,Math.floor(((t-(ROOM.lisaT||t))/1.4)));
  R(x-12,y-6,26,6,'#8a4420');R(x-12,y-7,26,1,'#c86b3a');R(x-11,y-6,24,4,'#5e2a12');
  for(let i=0;i<n;i++){const c=CLOTHES[i%7];R(x-10+(i*7)%20,y-5-Math.floor(i/3),c[1]+2,2,c[0])}
  R(x-12,y-20,26,13,'#c86b3a');R(x-11,y-19,24,11,'#a85a2a');R(x-12,y-20,26,1,'#e08a52');R(x-2,y-14,4,2,'#2a1d14')}
function cloud(x,y,w,h){R(x+2,y,w-4,h,'#ffffff');R(x,y+2,w,h-4,'#ffffff');R(x+1,y+1,w-2,h-2,'#ffffff');for(const [cx,cy,r] of [[x+4,y,3],[x+w-5,y+1,3],[x+w/2,y-1,4],[x+3,y+h-1,3],[x+w-4,y+h-1,3]])disc(Math.round(cx),Math.round(cy),r,'#ffffff')}
// the loop around the rug where Teresa chases a dog
const TCHASE=7;
const ELL=p=>({x:190+56*Math.cos(p),y:184+13*Math.sin(p)});
function smallDog(p,e,t){if(e.fleeAt){const u=((e.rt||0)-e.fleeAt)/1.3;if(u>=1)return;S.globalAlpha*=cl((1-u)*4,0,1)}const pal=p.pal||DOGPAL[0],f=DOGF[Math.floor(t*12)%2];spr(f,pal,Math.round(p.x)-11,Math.round(p.y)-14,2,p.dir<0)}
const STATIONS={
  Ashlyn:{house:'dog',x:318,y:184,key:184,box:[310,150,328,184],
    pet:{get x(){const f=gsdFetch();return f?f.x:hkAway('Ashlyn')?306:290},get y(){const f=gsdFetch();return f?f.y:hkAway('Ashlyn')?208:183},draw:shepherd},
    draw(e,t){const a=e.a,x=318,y=178,P=(dx,dy,w,h,c)=>R(x+dx*2,y+dy*2,w*2,h*2,c);
      person(a,x,y,0,false,2,'type',t);
      P(2,0,1,2,'#2e2b45');P(2,2,2,1,'#141018');
      const pb=Math.round((Math.sin(t*5)+1)*.5);P(-4,-5,1,1,a.coat);P(-5,-5,1,1,a.coat);P(-6,-5+pb,1,1,a.coat);P(-7,-5+pb,1,1,a.coat);P(-8,-5+pb,1,1,a.skin)}},
  Lisa:{house:'dog',x:146,y:205,key:205.5,box:[138,180,156,206],
    draw(e,t){const a=e.a,x=146,y=205;if(!ROOM.lisaT)ROOM.lisaT=T;
      const ph=((T-ROOM.lisaT)%1.4)/1.4,throwing=ph>.35&&ph<.75;
      // pile of clothes on the left
      for(let i=0;i<5;i++){const c=CLOTHES[(i*2)%7];R(126+(i%3)*3,203-Math.floor(i/2)*2,6,2,c[0])}
      person(a,x,y,0,false,2,throwing?'give':'pet',t);
      if(throwing){const u=seg(ph,.35,.75),c=CLOTHES[Math.floor((T-ROOM.lisaT)/1.4)%7],ix=lerp(x+12,170,u),iy=lerp(y-14,y-8,u)-Math.sin(u*Math.PI)*12;R(ix-2,iy-1,c[1],c[2],c[0])}
      else if(ph<=.35){const c=CLOTHES[Math.floor((T-ROOM.lisaT)/1.4)%7];R(x+10,y-10,c[1],c[2],c[0])}
      // thought cloud with travel dreams
      const k=Math.floor((T-ROOM.lisaT)/2.2)%TRIPK.length,ic=TRIPK[k],bx=x-4,by=y-62;
      R(x+1,y-38,2,2,'#ffffff');disc(x+3,y-43,2,'#ffffff');cloud(bx,by,26,16);
      const ap=seg(((T-ROOM.lisaT)%2.2),0,.25);S.globalAlpha*=ap;sprite(TRIP[ic],{'#':TRIPC[ic]},bx+8,by+5);S.globalAlpha/=Math.max(ap,.001)}},
  // Teresa (Olya): chases a dog around the rug (25.12, owner: the dog is always black — only black) for a few seconds, the dog runs out the door,
  // she sits down on the sofa and the cat comes down from the window for butt pats (see cat.js)
  Teresa:{house:'dog',x:134,y:184,key:184,
    pet:{x:0,y:0,pal:{'#':'#17171c','d':'#2a2a33','k':'#a9a9b8'},draw:smallDog,at:e=>{const r=e.rt||0;if(!e.fleeAt)return ELL(Math.PI+.22+r*.95);const u=cl((r-e.fleeAt)/1.3,0,1),f=e.fleeFrom;return{x:lerp(f.x,RDOOR.x,u),y:lerp(f.y,RDOOR.y,u)}}},
    roam(e,dt,t){e.rt=(e.rt||0)+dt;const r=e.rt;
      if(r<TCHASE){const caught=e.catchT&&T-e.catchT<2,gap=caught?.12:.6+.38*Math.sin(r*.8-1.5708),dp=Math.PI+.22+r*.95,q=ELL(dp-gap);
        if(Math.abs(q.x-e.x)>.05)e.dir=q.x>e.x?1:-1;e.x=q.x;e.y=q.y;e.close=gap<.3;e.ph='chase';return}
      e.close=false;
      if(!e.fleeAt){e.fleeAt=r;e.fleeFrom=ELL(Math.PI+.22+r*.95);ROOM.doorUntil=T+1.8}
      if(e.pet&&r-e.fleeAt>1.3)e.pet=null;
      if(r-e.fleeAt<1.2){e.ph='look';e.dir=-1;return}
      if(e.sitT){e.ph='sit';return}
      const tx=190,ty=149,dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy);
      if(d>.8){e.ph='walk';const k=Math.min(1,58*dt/d);e.x+=dx*k;e.y+=dy*k;if(Math.abs(dx)>.3)e.dir=dx>0?1:-1;return}
      e.x=tx;e.y=148;e.sitT=T;e.ph='sit'},
    draw(e,t){const x=Math.round(e.x),y=Math.round(e.y);
      if(e.ph==='sit'){personFront(e.a,190,134,t,CAT.patting?'pat':null);if(CAT.patting&&(t%3.2)<1.3)bubble(187,90,'heart');return}
      if(e.ph==='look'){person(e.a,x,y,0,true,2,'idle',t);bubble(x-3,y-44,'ex');return}
      if(e.ph==='walk'){person(e.a,x,y,Math.floor(t*10)%2,(e.dir||1)<0,2,'walk',t);return}
      person(e.a,x,y,Math.floor(t*12)%2,(e.dir||1)<0,2,e.close?'pet':'walk',t);if(e.close)bubble(x-3,y-44,'heart');else if(((e.rt||0)%5)<1.2)bubble(x-3,y-44,'smile')}},
  // Bobert (Misha): hops onto the giant can, takes out his phone, plugs in headphones and vibes with a small can
  Bobert:{house:'qc',x:CAN.x-16,y:CAN.base+2,key:CAN.base+.5,box:[CAN.x-8,CAN.top-34,CAN.x+8,CAN.top+12],
    draw(e,t){const a=e.a,x=CAN.x,top=CAN.top;if(e.stT==null)e.stT=T;const u=T-e.stT;
      if(u>=.6&&typeof cxBobertDraw==='function'&&cxBobertDraw(e,t))return;   // DJ mode, guitar solo (cx-interactive.js)
      if(u<.6){const k=ez(u/.6),px=lerp(CAN.x-16,x,k),py=lerp(CAN.base+2,top+12,k)-Math.sin(u/.6*Math.PI)*12;person(a,Math.round(px),Math.round(py),u<.3?1:0,false,2,'walk',t);return}
      const vibe=u>2.6,bob=vibe?Math.round((Math.sin(t*Math.PI*2*1.1)+1)*.5):0,cyc=(u-2.6)%6,drinking=vibe&&cyc>3.8&&cyc<5.2;
      const act=u<1.2?'pocket':drinking?'drink':'phone';
      personFront(a,x,top+bob,t,act);
      // every 8–15 s: a happy face and "Йіппііі!"
      if(e.yapiAt==null)e.yapiAt=T+4+Math.random()*6;
      if(vibe&&!drinking&&T>=e.yapiAt){e.yapiAt=T+8+Math.random()*7;e.yapiT=T;speak('yapi','Йіппііі! 🥳',x,top+bob-30,1.8)}
      if(T-(e.yapiT||-9)<1.8&&!drinking){const fy=top+bob;R(x-2,fy-20,2,2,a.skin);R(x+2,fy-20,2,2,a.skin);
        for(const ex of [x-2,x+2]){Rh(ex-.5,fy-19,1,1,'#2a1d14');Rh(ex+.5,fy-20,1,1,'#2a1d14');Rh(ex+1.5,fy-19,1,1,'#2a1d14')}
        R(x-1,fy-17,4,2,'#7a2a2a');R(x,fy-17,2,1,'#ffffff');Rh(x-3,fy-18,1,1,'#f2a0a8');Rh(x+5,fy-18,1,1,'#f2a0a8')}
      // headphones: around the neck while plugging them in, then on the ears
      const sy=top+bob,on=u>2.3,hy=on?sy-26:lerp(sy-14,sy-26,seg(u,1.9,2.3));
      if(u>1.2){Rh(x-5,hy,10,1,'#26262e');Rh(x-6,hy+.5,1,3,'#26262e');Rh(x+5,hy+.5,1,3,'#26262e');R(x-7,hy+3,3,6,'#1d1d24');R(x+4,hy+3,3,6,'#1d1d24');Rh(x-6.5,hy+5,1,1.5,'#6fdc8c');Rh(x+5.5,hy+5,1,1.5,'#6fdc8c');
        if(act!=='drink'){const cx0=x-6,cy0=hy+9;for(let i=0;i<=10;i++){const v=i/10;Rh(lerp(cx0,x+4,v),lerp(cy0,sy-8,v)+Math.sin(v*Math.PI)*3,.5,.5,'#33333d')}}}
      if(act==='phone'){S.globalAlpha=.35+.15*Math.sin(t*3);Rh(x+4,sy-12,2,3,'#9ab4ff');S.globalAlpha=1}
      // small can next to him on the lid while it isn't in his hand
      if(!drinking){R(x+8,top-3,3,5,'#151515');R(x+8,top-1,3,1,'#1f5fd0');Rh(x+8,top-3,3,.5,'#cfd4db')}
      // music notes rising from the headphones
      if(vibe)for(let k=0;k<4;k++){const ph=(t*.5+k/4)%1;S.globalAlpha=1-ph;const nx=x+9+Math.sin(ph*6+k)*4+ph*6,ny=hy-ph*26;R(nx,ny,2,2,'#6fdc8c');R(nx+2,ny-5,1,6,'#6fdc8c');R(nx+2,ny-5,3,1,'#6fdc8c')}S.globalAlpha=1}},
  // Ashley: paint-by-numbers at the little table
  Ashley:{house:'qc',x:ASH.x,y:ASH.y+8,key:194,box:[ASH.x-8,ASH.y-26,ASH.x+8,ASH.y+6],draw:ashleyAt},
  Ave:{house:'dog',x:100,y:207,key:204,box:[92,158,108,200],
    via:[{x:84,y:150,pose:'thumb',face:-1,dur:1.1,fn:e=>{e.book=true}}],
    draw(e,t){personFront(e.a,100,188,t,'read')}}};

// Ave and Ashlyn go to the hookah together after a while (see hookah.js)
for(const n of ['Ave','Ashlyn','Lisa']){const st=STATIONS[n],d=st.draw;st.roam=hkRoam;st.draw=(e,t)=>e.hph?hkDraw(e,t):d(e,t)}

// Daimon: meditates in the lotus pose on a mat with a paper cup of milk; every so often he opens his eyes,
// looks into the cup and is outraged that this is supposed to be a latte
STATIONS.Daimon={house:'dog',x:252,y:211,key:210,box:[244,182,260,210],
  draw(e,t){const a=e.a,x=252,sy=208;if(e.zT==null)e.zT=T;const cyc=(T-e.zT)%13,angry=cyc>9.2,zen=!angry;
    // mat
    for(let r=0;r<5;r++){const w=Math.round(13*Math.sqrt(1-((r-2)/2.6)**2));R(x-w,sy+r-1,w*2,1,r<2?'#8a6ab8':'#6a4a98')}
    if(zen){const g=.5+.5*Math.sin(t*1.6);S.globalAlpha=.1+.06*g;disc(x,sy-12,17,'#bfe6ff');S.globalAlpha=.08+.05*g;disc(x,sy-12,11,'#fff6c2');S.globalAlpha=1;
      for(let k=0;k<5;k++){const ph=(t*.25+k/5)%1;S.globalAlpha=(1-ph)*.8;Rh(x+Math.sin(k*2.3+ph*4)*14,sy-6-ph*28,.5,.5,'#fff6c2');S.globalAlpha=1}}
    const lift=angry?-1:0;personFront(a,x,sy+lift,t,'lotus');const fy=sy+lift;
    if(zen){R(x-2,fy-20,2,2,a.skin);R(x+2,fy-20,2,2,a.skin);R(x-2,fy-19,2,1,'#2a1d14');R(x+2,fy-19,2,1,'#2a1d14')}
    else{R(x-2,fy-20,2,2,'#ffffff');R(x+2,fy-20,2,2,'#ffffff');R(x-2,fy-19,1,1,'#2a1d14');R(x+3,fy-19,1,1,'#2a1d14');R(x-3,fy-22,3,1,'#2a1d14');R(x+2,fy-22,3,1,'#2a1d14');Rh(x-1,fy-21.5,1,.5,'#2a1d14');Rh(x+2,fy-21.5,1,.5,'#2a1d14')}
    if(angry&&!e.zSaid){e.zSaid=1;speak('daimon','І це, по-вашому, латте?!!!',x,fy-32,3.4)}
    if(!angry)e.zSaid=0}};
