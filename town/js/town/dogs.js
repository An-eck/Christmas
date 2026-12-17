/* Town: the three street dogs. */
'use strict';
/* ---------- dogs ---------- */
const DOGPAL=[{'#':'#d9a05b','d':'#a8733a','k':'#2a1d14'},{'#':'#2b2630','d':'#f2efe8','k':'#111'},{'#':'#8a5a34','d':'#5e3a20','k':'#1c120c'}];
const DOGF=[["........#d.","........###","#......###k","d########..","#########..",".#..#..#.#.",".#..#..#.#."],
            ["........#d.","........###",".#.....###k","d########..","#########..","..#.#..#..#","..#..#.#..#"]];
const DOGSIT=["........#d.","........###",".......###k","......####.","d#######...","#########..","##.....##.."];
const DOGS=['f1','f4','f7'].map((n,i)=>({node:n,prev:null,next:n,route:[NODES[n]],ri:0,acc:0,x:NODES[n].x,y:NODES[n].y,pal:DOGPAL[i],sit:0,spd:24+i*6,ph:rnd()*9,step:0,dir:1}));
function pickRoute(d){const N=NODES[d.node];
  if(rnd()<.3){let tg;for(let k=0;k<12;k++){tg={x:12+rnd()*360,y:rnd()<.5?128+rnd()*22:190+rnd()*22};if(!blocked(tg))break}
    const out=wiggle(N,tg,3,rnd()*6.3),back=wiggle(tg,N,3,rnd()*6.3);d.route=out.concat(back);d.next=d.node}
  else{let opts=N.n.filter(n=>n!==d.prev);if(!opts.length)opts=N.n;const nx=opts[Math.floor(rnd()*opts.length)];d.route=EDGES[d.node+'|'+nx];d.prev=d.node;d.next=nx}
  d.ri=0;d.acc=0}
function stepDogs(dt,t){for(const d of DOGS){if(d.ctrl){d.ctrl(d,dt);if(d.sit>0)d.sit-=dt;continue}if(d.sit>0){d.sit-=dt;continue}
  d.acc+=d.spd*dt;while(d.acc>=1&&d.ri<d.route.length-1){d.ri++;d.acc-=1;d.step++;const p=d.route[d.ri];if(d.step%3===0)dep(p.x+(d.step%6?1:-1),p.y,1)}
  const p=d.route[d.ri],nd=p.x-d.x;if(Math.abs(nd)>.05)d.dir=nd>0?1:-1;d.x=p.x;d.y=p.y;
  if(d.ri>=d.route.length-1){d.node=d.next;if(rnd()<.25)d.sit=1.5+rnd()*2.5;pickRoute(d)}}}
function drawDog(d,t){const flip=d.dir<0,f=d.sit>0?DOGSIT:DOGF[Math.floor(t*10+d.ph)%2],x=Math.round(d.x),y=Math.round(d.y)-(d.jumpT&&T-d.jumpT<.4?Math.round(Math.sin((T-d.jumpT)/.4*Math.PI)*4):0);if(d.heartT&&T<d.heartT)sprite(ICO.heart,{'#':'#e8414f'},x-2,y-15);sprite(f,d.pal,x-5,y-7,flip);if(d.hat){const hx=flip?x-5:x+3;R(hx,y-9,4,2,d.hat);R(hx+1,y-10,1,1,'#ffffff')}if(d.heart&&Math.floor(t*3)%2)sprite(ICO.heart,{'#':'#e8414f'},x-2,y-15)}
DOGS.forEach(pickRoute);
