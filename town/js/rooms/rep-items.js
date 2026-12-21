/* Rooms: Reputation — every object clickable, new decor and the scenes with several people.
   Source: Obsidian «Будиночки/Reputation», draft of 21.12 (all ideas approved by the owner).
   Rules from the game skills: 1 click = a short springy reaction, 2 clicks = a bigger little scene, a repeat click while it runs is
   ignored; sounds are quiet, slightly detuned and never stack (gsnd / gnz from gs-items.js); at most ~3 soft flashes a second.
   Loaded after rep-interactive.js and before registry.js. Prefix rp/RP (one global scope). */
'use strict';
Object.assign(PF,{J:["..#","..#","..#","#.#","###"]});

/* =================================================================== back wall */
/* framed reviews: 1× a dog's review, 2× the frame flips to a one-star review and Julie or Rose runs to rescue it */
const RPFR=[[158,64],[204,64],[158,88],[204,88]];
const RP_REVIEWS=['«Гав. 5 зірок. Рекомендую людям» 🐕','«Відповіли швидше, ніж я з\'їв капець» 🐾','«Тренер чудовий. Смаколиків мало» 🦴','«Кіт у шоці. 5 зірок» 🐈','«Хазяїн нарешті навчився сидіти» 🐶','«Гавкаю від щастя» 💛'];
function rpFrame(i){const [fx,fy]=RPFR[i],s=rs(),z=s.rev&&s.rev.i===i&&T-s.rev.t0<3?T-s.rev.t0:-1,b=s.bad&&s.bad.i===i?s.bad:null,fl=b?T-b.t0:9,sq=fl<.5?Math.abs(Math.cos(fl/.5*Math.PI)):1,g=z<0?0:Math.round((z<.2?ez(z/.2):z>2.8?(3-z)/.2:1)*3);
  const w=Math.max(2,Math.round((42+g*2)*sq)),h=20+g,x=fx+21-w/2,y=fy-Math.floor(g/2);if(sq===1)depthBack(x,y,w,h,3,'#6a4a1a','#a8862a');
  R(x,y,w,h,'#c9a24e');if(w<10)return;R(x+1,y+1,w-2,h-2,'#8a6a2a');const back=b&&fl>.25;R(x+2,y+2,w-4,h-4,back&&b.stars<5?'#f0c8c0':'#f6efd8');if(sq<1)return;
  const n=back?b.stars:z>=0?Math.min(5,Math.floor(z*9)):5;for(let k=0;k<5;k++)rpStar(x+6+g+k*6,y+4,k<n?(back&&b.stars<5?'#e8414f':'#e8a92a'):'#d8ccb0');
  R(x+6+g,y+11,28,1,'#b8a888');R(x+6+g,y+14,20,1,'#b8a888')}
function rpFrameClick(i){rpTap('fr'+i,()=>{const s=rs();if(s.bad||(s.rev&&T-s.rev.t0<3))return;s.rev={i,t0:T};s.rn=((s.rn==null?Math.floor(Math.random()*6):s.rn)+1)%RP_REVIEWS.length;
    for(let k=0;k<5;k++)gsnd('st'+k,880+k*110,.08,'triangle',.04,k*.11);rpSay('rev',RP_REVIEWS[s.rn],RPFR[i][0]+21,RPFR[i][1]-2,2.8)},
  ()=>{const s=rs();if(s.bad)return;const e=rpShuffle(['Julie','Rose']).map(rpEnt).find(rpFree)||rpShuffle(rpFreeAll())[0];if(!e||!rpBig(9))return;
    s.rev=null;const b=s.bad={i,t0:T,stars:1},x=RPFR[i][0]+21;gsnd('bad',220,.4,'sawtooth',.03);gsnd('bad2',165,.5,'sawtooth',.03,.2);rpSay('rev','1 зірка: «Песик лишився песиком» 😱',x,RPFR[i][1]-2,2.4);
    rpAct(e,[{t:.6,say:'О ні! Вже рятую! 🏃‍♀️',sd:1.6,hop:1},{go:{x,y:156},sp:120},{t:2.2,pose:'thumb',face:1,fn:()=>{for(let k=1;k<5;k++)rpLater(k*.45,()=>{b.stars=k+1;gsnd('res'+k,600+k*150,.12,'triangle',.06)})}},
      {t:1.3,pose:'scold',say:'Ось так! П\'ять! ⭐',fn:()=>{b.stars=5;sfx.chime();burst(x,RPFR[i][1]+8)}}],()=>{s.bad=null})})}

/* gold tinsel: 1× a wave runs along it, 2× glitter falls */
function rpTinsel(){const u=rpAgo('tin1',1.4);for(let x=72;x<312;x++){const k=(x-72)%24,d=u<0?0:Math.exp(-(((x-72)/240-u*1.1)**2)*90)*6,y=30+Math.round(5*Math.sin(k/24*Math.PI)+d);Rh(x,y,1,1,(k+x)%3?'#f0c64a':'#fff1b0');if(u>=0&&d>2)Rh(x,y+1,1,1,'#ffffff')}}
function rpGlitter(){const u=rpAgo('tin2',4);if(u<0)return;for(let i=0;i<70;i++){const p=(u-(i%10)*.12)/2.6;if(p<0||p>1)continue;const x=76+(i*61)%232+Math.sin(p*8+i)*4;S.globalAlpha=(1-p)*(Math.sin(T*9+i)>-.3?1:.35);Rh(x,36+p*150,1,1,i%3?'#ffd34a':'#fff6d0')}S.globalAlpha=1}
/* fairy lights: 1× twinkle → steady → running light, 2× the bulbs pop like camera flashes */
function rpFairy(t){const m=rpf().fairy%3,fl=rpAgo('fair2',2.4);for(let x=2;x<W-2;x++){const y=Math.round(yc(x))+3+Math.round(2*Math.sin(x*.35));R(x,y,1,1,'#1a1428');if(x%8)continue;
    const i=x/8,on=fl>=0?(i*7+Math.floor(fl*2.8))%5===0:m===0?Math.sin(t*2.2+x*.7)>-.3:m===1?true:((i-Math.floor(t*9))%6+6)%6<2,c=fl>=0?'#ffffff':'#ffe2a8';
    if(on){S.globalAlpha=fl>=0?.4:.3;R(x-(fl>=0?2:1),y+(fl>=0?0:1),fl>=0?5:3,fl>=0?5:3,c);S.globalAlpha=1}R(x,y+1,1,2,on?c:'#4a4040')}}

/* window: 1× weather, 2× somebody draws five stars on the frosted glass. A letter from Santa stands on the sill */
function rpWindowFx(){const u=rpAgo('win2',5);if(u<0)return;const a=u<.4?u/.4:u>4.2?(5-u)/.8:1;S.globalAlpha=a*.45;R(86,56,58,32,'#e6eefb');S.globalAlpha=a;
  for(let k=0;k<5;k++){const p=seg(u,.6+k*.4,.95+k*.4);if(p>0)rpStar(90+k*10,64+(k%2)*5,'#4a78b8',1.5)}S.globalAlpha=1}
function rpLetter(){const u=rpAgo('santa',3),y=81+hopY(u,.4,4);R(93,y,12,9,'#f6efd8');R(93,y,12,1,'#ffffff');for(let i=0;i<5;i++){Rh(93+i,y+i*.8,1,1,'#c9b890');Rh(104-i,y+i*.8,1,1,'#c9b890')}R(98,y+4,2,2,'#c62a3a')}
const rpSantaClick=()=>rpRun('santa',3,()=>{gnz('paper',.15,.04,'highpass',3000);rpSay('santa',pickOne(['«Подарунок отримав, димар завузький. 4 зірки» 🎅','«Печиво смачне. 5 зірок. Санта» 🍪','«Олені задоволені. Рекомендую» 🦌']),100,78,2.8)});
/* gramophone, 2×: the record gets stuck and everybody freezes for a second */
const rpGramStuck=()=>{if(ROOM.fz&&T<ROOM.fz.until||!rpBig(2))return;rpSay('gram','П\'ять зі-зі-зі-зірок… 🎶',132,62,1.6);for(let i=0;i<4;i++)gnz('scr'+i,.07,.05,'bandpass',900+i*260,3,.02+i*.2);const r=ROOM;setTimeout(()=>{if(ROOM===r)ROOM.fz={at:T,until:T+1.1}},120)};

/* the tall bookcase: 1× a book slides out with its title, 2× the books fall like dominoes. The side one: 1× a bookworm, 2× Lily takes a new novel */
const RP_TITLES=['«Як відповісти котові»','«Війна і рефанд»','«1984 тікети»','«Старий і песик»','«Гордість і відгуки»','«Три товариші й одна зірка»'];
function rpBooksFx(){const u=rpAgo('book1',2.6),d=rpAgo('domino',4.4);
  if(u>=0){const s=rs(),x=266+s.bk%4*8,y=[52,72,92][s.bk%3],o=Math.round((u<.25?ez(u/.25):u>2.3?(2.6-u)/.3:1)*4);R(x-o*.5,y-o*.4,5+o,11+o,'#c8a030');R(x-o*.5,y-o*.4,1+o*.4,11+o,'#8a6a1a');R(x+1,y+3,3+o*.6,1,'#fff1b0')}
  if(d>=0){R(263,66,38,18,'#1e0e04');for(let i=0;i<11;i++){const back=seg(d,3.4+i*.05,3.8+i*.05),a=ez(seg(d,.1+i*.13,.4+i*.13))*(1-ez(back))*1.05,x=264+i*3.3,c=BOOKC[(i*3)%8];S.save();S.translate(x+3,84);S.rotate(a);R(-3,-13-(i%3),3,13+(i%3),c);R(-3,-11,3,1,'#f0c64a');S.restore()}}}
function rpWorm(){const u=rpAgo('worm',2.8);if(u<0)return;const k=u<.3?u/.3:u>2.5?(2.8-u)/.3:1,x=318-Math.round(k*6),y=92,b=Math.round(Math.sin(u*7));R(x+3,y+2,9,4,'#7ab84a');R(x-1,y-2+b,6,7,'#9ad86a');Rh(x-1,y-2+b,6,1,'#c8f09a');for(const q of [-1,2]){R(x+q,y+b,2,2,'#ffffff');Rh(x+q-.5,y-.5+b,3,.5,'#1b1424');Rh(x+q-.5,y+2+b,3,.5,'#1b1424');Rh(x+q+.5,y+.5+b,1,1,'#1b1424')}}
const rpBackCaseClick=()=>rpTap('case',()=>rpRun('book1',2.6,()=>{const s=rs();s.bk=((s.bk||0)+1)%12;gnz('slide',.15,.03,'bandpass',1200);rpSay('book',RP_TITLES[s.bk%6]+' 📚',280,50,2.2)}),
  ()=>rpRun('domino',4.4,()=>{for(let i=0;i<11;i++)gnz('dom'+i,.05,.05,'lowpass',700,1,.2+i*.13);rpLater(1.7,()=>rpSay('lily','Excuse me?! 😳',284,112,2))}));
const rpSideCaseClick=()=>rpTap('side',()=>rpRun('worm',2.8,()=>{gsnd('worm',980,.09,'sine',.04);gsnd('worm2',1240,.1,'sine',.04,.1);rpSay('worm','Ням. Гарний сюжет 🐛',316,84,2)}),
  ()=>{const e=rpEnt('Lily');if(!rpFree(e))return;rpAct(e,[{go:{x:318,y:166},sp:80,wpose:'bookw'},{t:1.3,pose:'thumb',face:1,say:'Новенька! 📖',fn:()=>{rpf().novel++;gnz('slide',.15,.03,'bandpass',1200)}},{go:{x:286,y:172},sp:80,wpose:'bookw'}])});

/* the scales of trust on top of the bookcase: 1× thumbs drop on both pans, 2× a puppy sits on 👍 and wins */
function rpScales(t){const x=283,y=43,u=rpAgo('sc1',3),v=rpAgo('sc2',5);let a=Math.sin(t*1.2)*.05;if(u>=0)a=u<.5?0:Math.sin(u*7)*.3*(1-u/3)-.12;if(v>=0)a=v<.5?a:-.42+Math.sin(v*12)*.12*Math.max(0,1-(v-.5));
  R(x-4,y-2,9,2,'#a8862a');R(x,y-13,1,11,'#e9c15c');R(x-1,y-14,3,2,'#fff1b0');for(let i=-8;i<=8;i++)Rh(x+i,y-12+i*a,1,1,'#e9c15c');
  for(const m of [-1,1]){const px=x+m*8,py=y-12+m*8*a;Rh(px-2,py+1,.5,4,'#c9a24e');Rh(px+2,py+1,.5,4,'#c9a24e');R(px-3,py+5,7,1,'#e9c15c');
    if(u>=0){const f=Math.min(1,u/.5);R(px-1,lerp(py-9,py+2,f),3,3,m<0?'#6fdc8c':'#e8414f')}if(v>=0&&m<0){const f=ez(Math.min(1,v/.5)),yy=lerp(py-14,py-1,f);R(px-3,yy,6,6,'#c98a4a');R(px-3,yy-1,2,3,'#7a4a24');R(px+2,yy-1,1,3,'#7a4a24');Rh(px-1,yy+2,1,1,'#1b1424');Rh(px+1,yy+2,1,1,'#1b1424')}}}
const rpScalesClick=()=>rpTap('scales',()=>rpRun('sc1',3,()=>{gsnd('sc',1320,.2,'sine',.04,.4);rpSay('scales','👍 чи 👎? Довіра росте!',283,28,2)}),()=>rpRun('sc2',5,()=>{rpLater(.45,()=>sfx.bark());rpSay('scales','Песик переважив! 🐶',283,28,2.4)}));

/* the parrot critic on a ring: 1× «Непогано!», 2× repeats the last thing anybody said */
function rpParrot(t){const x=253,sw=Math.sin(t*1.5)*(rpAgo('par',1.4)>=0?3:1),y=42;for(let i=0;i<=8;i++)Rh(x+sw*i/8,25+i*2,.5,2,'#c9a24e');for(let a=0;a<18;a++){const q=a/18*6.283;Rh(x+sw+Math.cos(q)*6,y+7+Math.sin(q)*7,1,1,'#e9c15c')}
  const px=x+sw,h=hopY(rpAgo('par',.4),.4,3),talk=rpAgo('par',1.4)>=0&&Math.floor(t*8)%2;R(px-2,y+4+h,5,8,'#2ea84e');R(px-2,y+6+h,2,5,'#1a7a8a');R(px-2,y+1+h,5,4,'#e8414f');R(px+3,y+2+h,2,2,'#f0c64a');if(talk)R(px+3,y+4+h,1,1,'#f0c64a');R(px,y+2+h,1,1,'#ffffff');Rh(px+.5,y+2+h,.5,1,'#1b1424');R(px-1,y+12+h,2,4,'#3a6fd0')}
const rpParrotClick=()=>rpTap('par',()=>rpRun('par',1.4,()=>{for(const w of [0,.35])gsnd('par'+w,1500,.1,'sawtooth',.025,w);rpSay('par','Непогано! Непогано! 🦜',253,40,1.6)}),
  ()=>rpRun('par',1.4,()=>{for(const w of [0,.2,.4])gsnd('par'+w,1700,.08,'sawtooth',.025,w);const l=SPEECH_LAST.text;rpSay('par',l?'🦜 '+l:'Скажіть щось! 🦜',253,40,2.2)}));

/* wallpaper, 2×: everybody's autographs appear for a moment */
function rpAutographs(){const u=rpAgo('auto',4);if(u<0)return;S.globalAlpha=Math.min(1,u*3,(4-u)*1.5)*.9;[['JULIE',150,56,'#ffd34a'],['ROSE',214,112,'#ff9ab8'],['SARAH',164,111,'#7bdff2'],['LILY',90,99,'#a8f0a0'],['MATTHEW',98,111,'#ffb070']].forEach(([n,x,y,c],i)=>{ptext(n.slice(0,Math.max(0,Math.floor((u-i*.2)*9))),x,y,c);R(x,y+6,Math.min(n.length*4,Math.max(0,(u-i*.2)*30)),1,c)});S.globalAlpha=1}

/* =================================================================== left wall */
/* the poster picks the next play: 1× next play, 2× «SOLD OUT»; trophies; the wreath; the team photo over the door */
function rpPoster(){const k=rpf().play%3,so=rpAgo('sold',5),fl=rpAgo('post',.4),C=['#5a0e18','#2a1a4a','#2a4a6a'][k];
  wallPic(50,68,.14,.42,'#c9a24e',(x,y,hh,u)=>{const m=y+Math.round(hh*.45);R(x,y,1,hh,fl>=0&&fl<.2?'#fff1b0':C);R(x,y+2,1,2,'#f0c64a');R(x,y+hh-4,1,1,'#f0c64a');R(x,y+hh-6,1,1,'#f0c64a');
    if(k===0&&u>.3&&u<.7){R(x,m-3,1,6,'#f2efe8');if(u>.4&&u<.5||u>.55&&u<.65)R(x,m-1,1,2,'#1b1424')}
    if(k===1&&u>.25&&u<.75){const d=Math.abs(u-.5)*16;R(x,m-3+(d<1?2:0),1,Math.max(1,8-d*1.6),'#e8414f')}
    if(k===2){if(u>.45&&u<.55)R(x,m-6,1,13,'#c9a882');if(u>.25&&u<.8&&Math.floor(u*18)%3===0)R(x,m-5,1,2,'#c9a882');R(x,m+7,1,2,'#ffffff')}
    if(so>=0){const q=y+Math.round(hh*(.75-u*.45));R(x,q-2,1,6,'#f0c64a');R(x,q-1,1,4,'#e8414f')}},3)}
const rpPosterClick=()=>rpTap('poster',()=>rpRun('post',.4,()=>{const f=rpf();f.play=(f.play+1)%RP_PLAYS.length;gnz('paper',.2,.04,'highpass',2600);rpSay('poster','Наступна вистава: '+RP_PLAYS[f.play].t,62,36,2.4)}),()=>rpRun('sold',5,()=>{gnz('stamp',.1,.08,'lowpass',300);rpSay('poster','SOLD OUT! 🎟️',62,36,1.8)}));
const RPCUP=[{x0:44,v:.5,c:'#f0c64a',n:'Найввічливіша відповідь року 🏆'},{x0:54,v:.49,c:'#c9ccd2',n:'Рятівниця рейтингу 🥈'},{x0:62,v:.48,c:'#c87a3a',n:'Найтепліше «дякую» 🥉'}];
const rpCupAt=i=>{const c=RPCUP[i],y=Math.round(wy(c.x0,.5));return{x:Math.round(c.x0+sideOff(c.x0,5)),y}};
function rpCup(x,y,c,s=1){R(x-2*s,y-6*s,5*s,4*s,c);R(x-3*s,y-6*s,s,2*s,c);R(x+3*s,y-6*s,s,2*s,c);R(x,y-2*s,s,2*s,c);R(x-s,y-s,3*s,s,c);Rh(x-s,y-5*s,s,s,'#ffffff')}
function rpTrophies(){wallBox(38,68,.5,.52,9,{front:'#7a3a40',end:'#3a1218',tb:'#9a5a50'});const s=rs();
  RPCUP.forEach((c,i)=>{if(s.cupOut===i)return;const p=rpCupAt(i),u=rpAgo('cup'+i,.5);rpCup(p.x,p.y+hopY(u,.5,3),c.c);if(u>=0||(s.cups&&s.cups[i]))for(let k=0;k<3;k++)if(Math.sin(T*8+k*2+i)>.2)R(p.x-4+k*4,p.y-9-k%2*2,1,1,'#fff6d0')})}
const rpCupHit=(x,y)=>{for(let i=0;i<3;i++){const p=rpCupAt(i);if(Math.abs(x-p.x)<=4.5&&y>=p.y-9&&y<=p.y+2)return i}return -1};
function rpCupClick(x,y){const i=rpCupHit(x,y);if(i<0)return;rpTap('cup'+i,()=>rpRun('cup'+i,.5,()=>{const p=rpCupAt(i),s=rs();gsnd('cup'+i,1047+i*200,.3,'sine',.06);(s.cups=s.cups||{})[i]=1;
      if([0,1,2].every(k=>s.cups[k])){s.cups={};if(!rpCeremony())rpSay('cup',RPCUP[i].n,p.x+8,p.y-10,2.2)}else rpSay('cup',RPCUP[i].n+' ('+Object.keys(s.cups).length+'/3)',p.x+8,p.y-10,2.2)}),
  ()=>{const e=rpShuffle(rpFreeAll())[0];if(!e||!rpBig(9))return;const s=rs(),hold=(_e,X,Y)=>rpCup(X+((_e.dir||1)<0?-9:9),Y-18,RPCUP[i].c);s.cupOut=i;
    rpAct(e,[{go:{x:145,y:162},sp:100,draw:hold},{go:{x:139,y:200},sp:60,draw:hold},{t:2.6,pose:'thumb',face:1,say:pickOne(['Дякую мамі! 🥹','Це все песики! 🐶','Я не готувала промову… 😭']),sd:2.4,draw:(_e,X,Y)=>rpCup(X+4,Y-34,RPCUP[i].c),fn:()=>{sfx.chime();burst(139,166);rpClap(2.4)}}],()=>{s.cupOut=null})})}
function rpWreathFx(){const u=rpAgo('wr2',3);if(u<0||(ROOM.door||0)>.1)return;const x=31,y=106,k=u<.4?u/.4:u>2.4?(3-u)/.6:1;R(x-3,y,8,3,'#5c351d');for(const m of [-1,1])for(let i=0;i<8*k;i++)Rh(x+m*(1+i*.35)+Math.sin(u*5+i*.6)*k,y+i,1.5,1,'#e8414f');if(k<.4)R(x-2,y,5,2,'#c62a3a')}
const rpWreathClick=()=>rpTap('wr',()=>rpRun('wr1',.8,()=>{sfx.chime();rpSay('wr','Дзінь-дзінь 🔔',34,94,1.2)}),()=>rpRun('wr2',3,()=>{gnz('rib',.3,.03,'highpass',3500);rpLater(2.5,()=>rpSay('wr','Зав\'язала 🎀',34,94,1.3))}));
function rpPhotoWall(){const f=rpf();wallPic(18,40,.1,.3,'#c9a24e',(x,y,hh,u)=>{if(!f.photo){const q=(u*3)%1;R(x,y,1,hh,'#e8dcc0');if(q>.2&&q<.8){R(x,y+hh*.62,1,hh*.38,'#c4b290');if(q>.32&&q<.68)R(x,y+hh*.34,1,hh*.24,'#c4b290')}return}   // empty: three silhouettes wait for a photo
    R(x,y,1,hh,'#6a2430');R(x,y+hh*.78,1,hh*.22,'#4a2a18');const n=5,k=Math.floor(u*n),q=u*n-k,e=ROOM.members[k%ROOM.members.length];if(q>.15&&q<.85){R(x,y+hh*.55,1,hh*.4,e.coat);R(x,y+hh*.32,1,hh*.24,e.skin);R(x,y+hh*.24,1,hh*.1,e.hair);if(q>.35&&q<.65)R(x,y+hh*.48,1,1,'#a03a3a')}},2)}

/* =================================================================== right wall */
/* rating board: 1× the digits spin up to 5.0, 2× a rain of gold stars; the mailbox of reviews; Sarah's finished picture */
function rpBoard(t){const u=rpAgo('rate1',6),txt=u<0||u>=5.6?'4.9':u<1.3?Math.floor(t*14)%6+'.'+Math.floor(t*23)%10:'5.0',C=[];for(const ch of txt){if(ch==='.'){C.push([0,0,0,0,1]);C.push([0,0,0,0,0]);continue}const g=PF[ch];for(let c=0;c<3;c++)C.push([0,1,2,3,4].map(r=>g[r][c]==='#'?1:0));C.push([0,0,0,0,0])}
  for(let c=0;c<5;c++)C.push([0,1,2,3,4].map(r=>r<4&&RPSTAR[r][c]==='#'?2:0));const N=C.length+2,hot=u>=1.3;
  wallPic(340,366,.17,.4,'#c9a24e',(x,y,hh,u)=>{const c=C[Math.floor(u*N)-1];R(x,y,1,hh,'#1a0c12');R(x,y,1,1,'#5a2a30');if(c)for(let r=0;r<5;r++)if(c[r]===2)R(x,Math.round(y+hh*(.36+r*.075)),1,Math.ceil(hh*.075),'#ffd34a');else if(c[r])R(x,Math.round(y+hh*(.2+r*.12)),1,Math.ceil(hh*.12),hot?'#ffe27a':'#ff9a3c')},3)}
const rpBoardClick=()=>rpTap('rate',()=>rpRun('rate1',6,()=>{for(let i=0;i<10;i++)gsnd('rt'+i,600+i*45,.04,'square',.025,i*.12);rpLater(1.3,()=>{sfx.chime();rpSay('rate','П\'ять рівно! ⭐',346,40,2)})}),()=>rpRun('rain',4.5,()=>{sfx.chime();rpSay('rate','Зіркопад! 🌟',346,40,1.8)}));
function rpRain(){const u=rpAgo('rain',4.5);if(u<0)return;for(let i=0;i<46;i++){const p=(u-(i%12)*.17)/2.2;if(p<0||p>1)continue;S.globalAlpha=p>.8?(1-p)*5:1;rpStar(12+(i*71)%358+Math.sin(p*6+i)*3,-6+p*(170+i%5*10),i%4?'#ffd34a':'#fff1b0')}S.globalAlpha=1}
function rpMailbox(){const u=rpAgo('mail1',1.6),av=rpAgo('mail2',6),sh=av>=0&&av<2.6?Math.round(Math.sin(T*40)):0;S.save();S.translate(sh,0);wallBox(345,355,.5,.63,8,{front:'#c62a3a',end:'#8a1a26',tb:'#e05868',paint:(xs,a,b,q)=>{R(xs,a,1,1,'#e8727a');if(q>.2&&q<.8)R(xs,a+Math.round((b-a)*.3),1,2,'#3a0a10');if(q>.35&&q<.65)R(xs,a+Math.round((b-a)*.6),1,3,'#ffd34a')}});S.restore();
  if(u>=0){const p=ez(Math.min(1,u/.9)),x=lerp(270,338,p),y=lerp(70,100,p)-Math.sin(p*Math.PI)*24;if(p<1)rpEnv(x,y)}}
const rpEnv=(x,y,c='#f6efd8')=>{R(x,y,8,5,c);R(x,y,8,1,'#ffffff');Rh(x+3,y+2,2,1.5,'#e8414f')};
const RPPILE={x:222,y:194};
function rpPile(){const u=rpAgo('mail2',7);if(u<0)return;const n=Math.floor(seg(u,.9,2.8)*34),fade=u>5.6?1-(u-5.6)/1.4:1;S.globalAlpha=fade;for(let i=0;i<n;i++){const r=Math.floor(i/9),k=i%9;rpEnv(RPPILE.x-20+k*4+r*3+(i*7)%3,RPPILE.y-3-r*4+(i*5)%3,i%3?'#f6efd8':'#e8d8f0')}S.globalAlpha=1}
function rpLettersFly(){const u=rpAgo('mail2',7);if(u<0)return;for(let i=0;i<34;i++){const p=(u-.35-i*.055)/.75;if(p<=0||p>=1)continue;const x=lerp(338,RPPILE.x-14+(i*11)%30,p),y=lerp(102,RPPILE.y-8,p)-Math.sin(p*Math.PI)*(30+i%4*6);rpEnv(x,y)}}
const rpMailClick=()=>rpTap('mail',()=>rpRun('mail1',1.6,()=>{gnz('paper',.15,.04,'highpass',3000);rpLater(.9,()=>rpSay('mail','Новий відгук! 📬',342,90,1.6))}),
  ()=>{const e=rpShuffle(rpFreeAll().filter(q=>q.a.name!=='Matthew'))[0];if(!e||!rpBig(11))return;
    rpAct(e,[{go:{x:RPPILE.x,y:RPPILE.y-2},sp:115},{t:3.2,pose:'idle',face:1,say:'Де тут пошта?.. 👀',sd:1.2,fn:()=>{rs().mail2=T;for(let i=0;i<9;i++)gnz('av'+i,.1,.035,'highpass',2400+i*150,1,.4+i*.22)}},{t:1.9,pose:'scold',hop:1,say:'Усе прочитаю! 💪📨'},{t:.8,pose:'thumb'}])});
function rpHung(t){const f=rpf();if(!f.hung)return;const pal=RP_GEMS[f.hung-1],hot=rpAgo('hang',3)>=0||rpAgo('hungT',1.5)>=0;wallPic(359,377,.46,.62,'#c9a24e',(x,y,hh,u)=>{const c=Math.floor(u*17.9);for(let r=0;r<6;r++){const st=Math.abs(c-9)+Math.abs(r-2.5)*2<4;R(x,Math.round(y+hh*r/6),1,Math.ceil(hh/6),st?'#f0c64a':pal[r]);if(Math.sin(t*(hot?9:4)+c*1.7+r*2.3)>(hot?.2:.9))Rh(x,Math.round(y+hh*r/6),.5,1,'#ffffff')}},2)}

/* =================================================================== furniture */
/* sofa: 1× bounces, 2× a lost star climbs out from under a cushion */
const rpSofaU=()=>hopY(rpAgo('sofa1',.4),.4,2);
function rpSofaDraw(){const a=rpSofaU();S.save();S.translate(0,a);sofaBack(98,148,'#8a2a3a','#5a1a24','#b84a5a');S.restore();const u=rpAgo('sofa2',3.4);if(u>=0){const k=u<.5?ez(u/.5):u>3?(3.4-u)/.4:1;rpStar(153,131-k*12+Math.sin(u*4),'#ffd34a',1.5);R(148,132,18,3,'#8a2a3a')}}
const rpSofaClick=()=>rpTap('sofa',()=>rpRun('sofa1',.4,()=>{gnz('sofa',.18,.07,'lowpass',380);rpSay('sofa','Пуф!',156,108,1)}),()=>rpRun('sofa2',3.4,()=>{gsnd('fs',1175,.2,'triangle',.06,.3);rpSay('sofa','Ось п\'ята! ⭐',156,112,2.4)}));
/* poufs: 1× hop, 2× swap places */
const RPPF=[166,214];
const rpPoufTaken=i=>!!ROOM&&ROOM.list.some(e=>!e.out&&e.seat&&e.seat.side&&Math.abs(e.seat.x-RPPF[i])<2&&Math.abs(e.x-e.seat.x)<4);
function rpPoufs(){const f=rpf(),s=rs(),u=rpAgo('pfs',1);if(s.pfAt&&T>=s.pfAt){f.pswap=f.pswap?0:1;s.pfAt=0}
  for(let i=0;i<2;i++){const c=['#f0c64a','#c86b8a'][(i+(f.pswap?1:0))%2];let x=RPPF[i],y=208+hopY(rpAgo('pf'+i,.5),.5,4);if(u>=0){x=Math.round(lerp(RPPF[i],RPPF[1-i],ez(u)));y-=Math.round(Math.abs(Math.sin(u*9.4))*3)}pouf(x,y,c,shade(c,-.35))}}
function rpPoufClick(i){const no=()=>rpSay('pf','Зайнято 🙃',RPPF[i],180,1.2);rpTap('pf'+i,()=>rpPoufTaken(i)?no():rpRun('pf'+i,.5,()=>gsnd('pouf',110,.18,'sine',.08)),()=>rpPoufTaken(0)||rpPoufTaken(1)?no():rpRun('pfs',1,()=>{rs().pfAt=T+1;gnz('roll',1,.05,'lowpass',220);rpSay('pf','Міняємось! 🔄',190,188,1.2)}))}
/* plant: 1× wiggles, 2× watering, then a star-shaped flower grows */
function rpPlant(){const u=rpAgo('pl1',1),w=rpAgo('pl2',2.4);S.save();S.translate(u>=0?wob(u,1,1,16)*.5:0,0);plant(76,146,true);if(rpf().flower){R(76,118,1,6,'#3c6e48');rpStar(72,113,'#ffd34a',1.5);R(75,116,2,2,'#e8914a')}S.restore();
  if(w>=0&&w<1.8){R(56,112,8,6,'#6a8ab8');R(56,112,8,1,'#9ab4dc');for(let k=0;k<5;k++)R(64+k,113+Math.round(k*.6),1,1,'#4a6a98');if(w>.3)for(let k=0;k<6;k++){const p=((w-.3)*1.8+k/6)%1;R(69+k%2,117+p*18,1,2,'#7bc8ff')}}}
const rpPlantClick=()=>rpTap('pl',()=>rpRun('pl1',1,()=>{gnz('leaf',.25,.03,'highpass',3800);rpSay('pl','Шурх-шурх 🌿',78,112,1.2)}),()=>rpRun('pl2',2.4,()=>{gnz('water',1.3,.03,'highpass',2200,1,.3);rpLater(1.8,()=>{rpf().flower=1;sfx.chime();rpSay('pl','Квітка-зірка! ⭐',78,110,1.8)})}));
/* floor lamp: 1× only the lamp, 2× all the lights */
const rpLampOn=()=>!!rpf().lamp;
function rpLamp(){const x=306,base=160,on=rpLampOn();R(x-5,base-2,12,2,'#2a2230');R(x,base-64,2,62,'#2a2230');Rh(x,base-64,.5,62,'#5a4a60');for(let r=0;r<8;r++){const w=4+Math.round(r*.6);R(x+1-w,base-72+r,w*2,1,on?(r<2?'#f6d9a8':'#e9b97a'):(r<2?'#a08a70':'#8a7258'))}R(x-4,base-64,10,1,on?'#fff1c8':'#6a5a4a');if(on)glowCone(x+1,base-64,x+1,base-30,5,16,.12,'#fff1b0')}
const rpLampClick=()=>rpTap('lamp',()=>{const f=rpf();f.lamp=f.lamp?0:1;sfx.click()},()=>toggleLights());
/* ornaments: stars, masks and little cups on the tree; they flash during the tree party */
function rpOrnaments(t){const hot=ROOM&&ROOM.party;[[236,104,0],[229,115,1],[243,117,2],[224,130,2],[237,128,0],[248,133,1],[231,140,0]].forEach(([x,y,k],i)=>{if(hot&&Math.sin(t*8+i*1.9)>.3){S.globalAlpha=.4;disc(x+1,y+1,4,'#fff1b0');S.globalAlpha=1}
    if(k===0)rpStar(x-1,y,'#ffe27a');else if(k===1){const c=i%2?'#ffd34a':'#ff9ab8';R(x-1,y,4,3,c);Rh(x,y+3,2,1,c);Rh(x-.5,y+1,1,1,'#1b1424');Rh(x+1.5,y+1,1,1,'#1b1424')}else{R(x-1,y,4,2,'#f0c64a');Rh(x,y+2,2,2,'#f0c64a');Rh(x-1,y+4,4,.5,'#c9a24e')}})}

/* =================================================================== the floor */
/* red carpet: 1× camera flashes, 2× a fashion show */
const rpCarpX=y=>{const u=(y-150)/64;return[lerp(150,136,u),lerp(20,40,u)]};
function rpCarpet(){for(let y=150;y<214;y++){const [cx,w]=rpCarpX(y);R(cx-w/2,y,w,1,'#a8202a');R(cx-w/2,y,1,1,'#f0c64a');R(cx+w/2-1,y,1,1,'#f0c64a')}}
const rpCarpHit=(x,y)=>{if(y<152||y>213)return false;const [cx,w]=rpCarpX(y);return Math.abs(x-cx)<=w/2};
// soft flashes: at most three a second, each in its own place
function rpFlashes(){const u=Math.max(rpAgo('fl',2.2),rpAgo('flS',(rs().flD||0)));if(u<0)return;const k=Math.floor(u*2.8),p=u*2.8-k;if(p>.45)return;const P=[[120,166],[166,176],[118,196],[170,192],[126,180],[164,160]][k%6];S.globalAlpha=(1-p/.45)*.75;disc(P[0],P[1]-14,5,'#ffffff');S.globalAlpha=(1-p/.45)*.3;disc(P[0],P[1]-14,11,'#fff6e0');S.globalAlpha=1}
const rpShutter=(n,w=0)=>{for(let i=0;i<n;i++)gnz('shut'+i,.03,.04,'highpass',4200,1,w+i*.36)};
const rpCarpetClick=()=>rpTap('carp',()=>rpRun('fl',2.2,()=>{rpShutter(6);rpSay('carp','Сюди, будь ласка! 📸',146,166,1.4)}),()=>{const c=rpShuffle(rpFreeAll()).slice(0,5);if(!c.length||!rpBig(5+c.length*2.2))return;const s=rs();s.flS=T;s.flD=4+c.length*2.2;
    rpSay('carp','Показ починається! ✨',146,160,1.8);[392,494,587,784].forEach((q,i)=>gsnd('run'+i,q,.2,'triangle',.05,i*.14));const L=['Це минулорічне 💅','Без коментарів 😎','Хто я? Зірка ⭐','Дизайн від саппорту','П\'ять зірок цьому луку'];
    c.forEach((e,i)=>rpLater(.4+i*2.2,()=>{if(!rpFree(e))return;rpAct(e,[{go:{x:146,y:162},sp:125},{go:{x:138,y:202},sp:62},{t:1.3,pose:['thumb','scold','cup'][i%3],face:i%2?-1:1,say:L[i],sd:1.5,fn:()=>rpShutter(3)}])}))});
/* rope stanchions along the carpet: 1× swing, 2× the right one unhooks */
const RPROPE=[[124,170],[124,188],[163,170],[163,188]];
function rpPost(x,y){R(x-2,y-1,5,2,'#8a6a2a');R(x,y-15,1,14,'#e9c15c');R(x-1,y-17,3,2,'#ffe08a')}
function rpRope(i){const [x,y0]=RPROPE[i*2],y1=RPROPE[i*2+1][1],u=rpAgo('rope'+i,1.2),open=i&&rpAgo('ropeO',4)>=0?Math.min(1,rpAgo('ropeO',4)*4,(4-rpAgo('ropeO',4))*4):0,sw=u>=0?Math.sin(u*14)*3*(1-u/1.2):0;for(let k=0;k<=14;k++){const q=k/14,sag=Math.sin(q*Math.PI)*6;R(x+sag*.25*sw,lerp(y0-14,lerp(y1-14,y0+2,open),q)+sag*(1-open),2,2,k%4?'#c02838':'#e05868')}}
function rpRopeClick(i){rpTap('rope',()=>rpRun('rope'+i,1.2,()=>{gsnd('chain',1900,.08,'square',.015);rpSay('rope','Тримаймо чергу 🙂',RPROPE[i*2][0],152,1.2)}),()=>rpRun('ropeO',4,()=>{gsnd('chain',1500,.1,'square',.02);rpSay('rope','Вас немає у списку… 🧐',163,152,1.7);rpLater(1.8,()=>rpSay('rope','А, є! Проходьте 😎',163,152,1.8))}))}
/* the star on the floor: 1× one name lights up, 2× all five one after another */
const RPNAMES=['JULIE','ROSE','SARAH','LILY','MATTHEW'];
function rpFame(t){const x=196,y=177,s=rs(),u=rpAgo('fame1',2.4),v=rpAgo('fame2',6),i=v>=0?Math.min(4,Math.floor(v/1.2)):(s.fn||0),on=u>=0||v>=0;
  if(on){S.globalAlpha=.25+.1*Math.sin(t*6);for(let r=-9;r<=9;r++){const w=26*Math.sqrt(1-(r/10)**2);R(x-w,y+r,w*2,1,'#ffd34a')}S.globalAlpha=1}
  const P=[];for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?.45:1;P.push([x+Math.cos(a)*21*q,y+Math.sin(a)*9*q])}poly(P.map(([a,b])=>[a,b+1]),'#1a0c08');poly(P,on?'#ffd34a':'#c9963a');poly(P.map(([a,b])=>[x+(a-x)*.82,y+(b-y)*.82]),on?'#fff1b0':'#8a2a34');
  if(on){const n=RPNAMES[i],w=n.length*4;R(x-w/2-2,y+8,w+3,8,'#1a0c08');ptext(n,x-w/2,y+9.5,'#ffd34a')}}
const rpFameClick=()=>rpTap('fame',()=>{if(rpAgo('fame2',6)<0)rpRun('fame1',2.4,()=>{const s=rs();s.fn=((s.fn==null?-1:s.fn)+1)%5;gsnd('fame',988,.25,'triangle',.05)})},()=>rpRun('fame2',6,()=>{for(let i=0;i<5;i++)gsnd('f'+i,659+i*110,.3,'triangle',.05,i*1.2)}));
/* complaint box by the door: 1× a note comes out, 2× it sneezes notes */
const RP_NOTES=['«Замало песиків на фото» 🐶','«Кава закінчилась морально» ☕','«Більше вівторків-п\'ятниць» 📅','«Скаржуся, що все добре» 😌','«Верніть обідній сон» 😴'];
function rpBox(){const x=100,y=167,u=rpAgo('box1',2.6),v=rpAgo('box2',2),j=v>=0&&v<.6?Math.round(Math.sin(v*60)):hopY(rpAgo('box1',.3),.3,2);S.globalAlpha=.3;R(x-6,y-1,15,2,'#000');S.globalAlpha=1;const q=x+(v>=0?j:0),h=v>=0?0:j;
  R(q-6,y-18+h,13,18,'#6a3a24');R(q-6,y-18+h,13,2,'#a8683a');R(q+5,y-16+h,2,16,'#4a2616');R(q-3,y-14+h,7,2,'#1a0c08');R(q-4,y-9+h,9,5,'#f6efd8');ptext('!?',q-2,y-9+h,'#c62a3a');for(let k=0;k<2;k++)R(q-1+k*3,y-8+h,1,2,'#c62a3a');
  if(u>=0){const k=Math.min(1,u*4,(2.6-u)*4);R(q-2,y-14-k*7,6,k*7,'#ffffff');if(k>.6){R(q-1,y-19,4,1,'#9aa8c0');R(q-1,y-17,3,1,'#9aa8c0')}}
  if(v>=.55)for(let i=0;i<14;i++){const p=(v-.55)/1.45,a=-.4-i*.17;R(q+Math.cos(a)*p*(26+i%4*8),y-16+Math.sin(a)*p*34+p*p*46,4,3,i%2?'#ffffff':'#f6efd8')}}
const rpBoxClick=()=>rpTap('box',()=>rpRun('box1',2.6,()=>{gnz('paper',.15,.04,'highpass',3000);const s=rs();s.nt=((s.nt==null?Math.floor(Math.random()*5):s.nt)+1)%5;rpSay('box',RP_NOTES[s.nt],102,142,2.4)}),()=>rpRun('box2',2,()=>{gnz('snz',.25,.1,'bandpass',1300,.8,.5);rpSay('box','А-а-апчхи! 🤧',102,146,1.6)}));
/* fake review detector: a lens on a stand. 1× scans a review, 2× the lens flies to somebody */
const RPDET={x:276,y:184};
function rpLens(x,y,k){S.globalAlpha=.35;disc(x,y,5,'#bfe8ff');S.globalAlpha=1;for(let a=0;a<28;a++){const q=a/28*6.283;R(x+Math.cos(q)*6,y+Math.sin(q)*6,1,1,'#e9c15c')}R(x-3,y-3,2,1,'#ffffff');if(k)R(x-5,y-5+k*10,11,1,'#6fdc8c')}
function rpDetector(t){const {x,y}=RPDET,u=rpAgo('det1',2.6);S.globalAlpha=.3;R(x-6,y-1,13,2,'#000');S.globalAlpha=1;R(x-5,y-2,11,2,'#5a5a66');R(x,y-13,1,11,'#8a8a96');R(x-4,y-13,9,2,'#5a5a66');if(u>=0)R(x-4,y-17,9,4,'#f6efd8');if(rpAgo('det2',4)<0)rpLens(x,y-20+hopY(rpAgo('det1',.4),.4,2),u>=0&&u<1.2?(u*1.7)%1||.01:0)}
function rpDetFly(){const u=rpAgo('det2',4),e=rs().detE;if(u<0||!e)return;const k=u<.8?ez(u/.8):u>3.2?1-ez((u-3.2)/.8):1,b=e.box||[e.x-7,e.y-30,e.x+7,e.y];rpLens(lerp(RPDET.x,(b[0]+b[2])/2,k),lerp(RPDET.y-20,b[1]+8,k)-Math.sin(k*Math.PI)*12,u>.8&&u<3?(u*1.3)%1||.01:0)}
const rpDetClick=()=>rpTap('det',()=>{if(rpAgo('det2',4)<0)rpRun('det1',2.6,()=>{for(let i=0;i<4;i++)gsnd('scan'+i,1400,.05,'sine',.03,i*.25);rpLater(1.2,()=>{const ok=Math.random()<.6;gsnd('ver',ok?1047:330,.2,'triangle',.05);rpSay('det',ok?'Справжній ✅':'Це написав кіт 🐈',276,154,1.8)})})},
  ()=>{const c=ROOM?ROOM.list.filter(e=>!e.out&&!e.moving):[];if(!c.length)return;rpRun('det2',4,()=>{const e=rs().detE=pickOne(c);gnz('fly',.4,.03,'bandpass',900);rpLater(1.4,()=>{const b=e.box||[e.x,e.y-30,e.x,e.y];sfx.chime();rpSay('det','100% справжня людина ✅',(b[0]+b[2])/2,b[1]-6,1.9)})})});
/* champagne and cocoa table: 1× bubbles, 2× somebody makes a toast */
const RPTB={x:272,y:208};
function rpTable(t){const {x,y}=RPTB,u=rpAgo('tb1',2.4);S.globalAlpha=.3;R(x-9,y-1,20,2,'#000');S.globalAlpha=1;R(x,y-11,2,10,'#8a6a2a');R(x-4,y-2,10,2,'#8a6a2a');for(let r=0;r<4;r++){const w=[8,10,10,8][r];R(x+1-w,y-14+r,w*2,1,r>2?'#c9ccd2':'#f5f3ef')}
  R(x-6,y-24,3,11,'#2e6a3a');R(x-5.5,y-28,2,4,'#e9c15c');R(x-6,y-20,3,3,'#f0c64a');for(const g of [0,4]){R(x+g,y-19,2,4,'#ffe9a0');R(x+g,y-15,1,2,'#dfe6f7')}R(x+7,y-17,4,4,'#c62a3a');R(x+7,y-18,4,1,'#5a3018');
  if(u>=0)for(let i=0;i<10;i++){const p=(u*.9+i*.1)%1;S.globalAlpha=1-p;Rh(x+(i%2)*4+Math.sin(p*9+i),y-19-p*16,1,1,'#fff6d0')}S.globalAlpha=1}
const rpTableClick=()=>rpTap('tb',()=>rpRun('tb1',2.4,()=>{for(let i=0;i<6;i++)gsnd('bub'+i,1500+i*130,.04,'sine',.025,i*.12);rpSay('tb','Бульк-бульк 🥂',272,178,1.3)}),()=>{if(rjOn('Rose',1)){rjRoundStart();return}const e=rpShuffle(rpFreeAll())[0];if(!e||!rpBig(8))return;const gl=(_e,X,Y)=>{R(X+9,Y-20,2,5,'#ffe9a0');R(X+9,Y-15,2,1,'#dfe6f7')};
    rpAct(e,[{go:{x:254,y:202},sp:105},{t:2.6,pose:'cup',face:1,say:pickOne(['За п\'ять зірок! 🥂','За терплячих клієнтів! 🥂','За песиків! 🐶🥂']),sd:2.4,draw:gl,fn:()=>{gsnd('cl',2093,.4,'sine',.05);gsnd('cl2',2637,.4,'sine',.04,.06);rpClap(2)}}])});
/* photo camera on a tripod: 1× a flash, 2× the whole team poses; the photo stays over the door */
const RPCAM={x:240,y:208};
function rpTripod(){const {x,y}=RPCAM;for(const m of [-5,0,5])for(let i=0;i<=16;i++)Rh(x+m*i/16,y-16+i,1,1,'#5a4a3a');R(x-5,y-26,11,9,'#2a2a33');R(x-5,y-26,11,1,'#5a5a66');disc(x,y-21,3,'#8a96a8');disc(x,y-21,1,'#1b1424');R(x-4,y-29,4,3,'#c9ccd2');const u=rpAgo('snap',.5);if(u>=0){S.globalAlpha=(1-u/.5)*.7;disc(x-2,y-28,9,'#ffffff');S.globalAlpha=1}}
const rpCamClick=()=>rpTap('cam',()=>rpRun('snap',.5,()=>{rpShutter(1);rpSay('cam','Клац! 📸',240,178,1.1)}),()=>{const c=rpFreeAll();if(c.length<2){rpSay('cam','Хтось має бути в кадрі 🙂',240,178,1.6);return}if(!rpBig(10))return;const s=rs();s.phT=T+5.2;rpSay('cam','Усі разом! Три, два… 📸',240,176,2.4);
    c.forEach((e,i)=>rpAct(e,[{go:{x:Math.round(196+(i-(c.length-1)/2)*Math.min(17,120/c.length)),y:166+(i%2)*7},sp:125,max:4.6},{till:()=>T>=s.phT+.6,pose:'thumb',face:i<c.length/2?1:-1},{t:1,pose:'scold',hop:1}]));
    rpLater(5.2,()=>{s.snap=T;rpShutter(1);rpf().photo=1;s.hangP=T;rpSay('cam','Си-и-ир! 🧀',196,118,1.6)})});
/* gifts: 1× open (as everywhere), 2× a review of the box */
const rpGiftClick=i=>rpTap('gift'+i,()=>openGift(228,150,i),()=>{gnz('paper',.15,.04,'highpass',3000);rpSay('gift',pickOne(['«Коробка сподобалась більше, ніж подарунок. 5 зірок» 🐈','«Стрічка смачна» 🐶','«Шарудить чудово» 📦']),236,132,2.6)});
/* empty floor: a gold star that melts; the wallpaper takes double clicks */
function rpFootDraw(){const s=rs();if(!s.ft)return;s.ft=s.ft.filter(f=>T-f.t<1.6);for(const f of s.ft){S.globalAlpha=1-(T-f.t)/1.6;rpStar(f.x-3,f.y-2,'#ffd34a',1.5)}S.globalAlpha=1}
function rpMiss(x,y){if(y>yf(x)+1){const s=rs();(s.ft=s.ft||[]).push({x,y,t:T});if(s.ft.length>12)s.ft.shift();gsnd('foot',1400,.06,'sine',.025);return true}
  if(y>yc(x)+8){rpTap('wall',()=>{},()=>rpRun('auto',4,()=>gnz('pen',.8,.02,'highpass',4000)));return true}return false}

/* =================================================================== small things on people and the stage (win over a click on the person) */
const rpMatIn=()=>{const m=rpEnt('Matthew');return m&&m.seated&&m.st&&!m.ovr&&!m.party?m:null},rpLilyIn=()=>{const l=rpEnt('Lily');return l&&l.seated&&l.st&&!l.ovr&&!l.party?l:null},rpSarahIn=()=>{const e=rpEnt('Sarah');return e&&e.seated&&e.st&&!e.ovr&&!e.party?e:null};
const rpSkullClick=()=>rpTap('skull',()=>rpRun('skull1',2.4,()=>{for(let i=0;i<5;i++)gsnd('jaw'+i,240,.05,'square',.03,i*.16);rpSay('skull',pickOne(['Бути. Але після кави ☕','Не бути. Я в відпустці 🏖️','Це не до мене, це до AI 🤖']),ST.mx+12,ST.my-24,2.3)}),
  ()=>{const m=rpMatIn();if(!m||!rpBig(11))return;const s=rs(),hold=(e,x,y)=>rpSkull(x+((e.dir||1)<0?-16:10),y-20);s.roll=T;for(let i=0;i<6;i++)gsnd('rl'+i,180,.06,'triangle',.05,i*.3);
    rpAct(m,[{t:.7,pose:'scold',say:'Йорику! Куди?! 💀',sd:1.8},{go:{x:186,y:186},sp:62},{t:1.2,pose:'pet',face:-1,say:'Спіймав! 😅'},{go:{x:ST.mx-44,y:206},sp:75,draw:hold,fn:()=>{s.roll=null}}])});
function rpRoll(){const s=rs();if(s.roll==null)return;const p=Math.min(1,(T-s.roll)/2.6),q=1-(1-p)**2,x=lerp(ST.mx-6,172,q),y=lerp(205,185,q)-Math.abs(Math.sin(p*13))*(1-p)*9,k=Math.floor(q*14)%4;S.save();S.translate(x+3,y-3);S.rotate(p<1?-k*Math.PI/2:0);rpSkull(-3,-3);S.restore()}
const rpMaskClick=()=>rpTap('mask',()=>rpRun('mask1',.5,()=>{rpf().mask++;gnz('mask',.15,.03,'bandpass',900)}),()=>rpRun('mood',4,()=>{rs().moodK=Math.random()<.5?'smile':'sad';gsnd('md',rs().moodK==='smile'?784:294,.4,'triangle',.05)}));
function rpMood(){const u=rpAgo('mood',4);if(u<0||!ROOM)return;for(const e of ROOM.list)if(!e.out&&e.box)bubble(Math.round((e.box[0]+e.box[2])/2)-4,Math.round(e.box[1])-12-hopY(u%.8,.8,2),rs().moodK)}
/* spotlight: 1× next colour, 2× the beam looks for somebody, who takes a bow */
const rpSpotClick=()=>rpTap('spot',()=>{rpf().spot++;sfx.click()},()=>{const c=rpFreeAll().filter(e=>e.a.name!=='Matthew');if(!c.length||!rpBig(6))return;const e=rs().beamE=pickOne(c);rs().beam=T;gnz('beam',.3,.03,'bandpass',500);rpLater(1.7,()=>{if(!rpFree(e))return;rpAct(e,[{t:.9,pose:'pet',say:'Ой, це мені? 🙈',sd:1.4,fn:()=>rpClap(2.2)},{t:.7,pose:'thumb'},{t:.7,pose:'pet'}])})});
function rpBeam(){const u=rpAgo('beam',5),e=rs().beamE;if(u<0||!e)return;const k=Math.min(1,u*3,(5-u)*3),tx=u<1.7?lerp(200+Math.sin(u*4.5)*90,e.x,ez(seg(u,1.1,1.7))):e.x,ty=u<1.7?lerp(185,e.y,ez(seg(u,1.1,1.7))):e.y;S.globalAlpha=k*.2;poly([[343,150],[345,154],[tx+15,ty],[tx-15,ty]],rpSpotC());S.globalAlpha=k*.28;for(let r=-4;r<=4;r++){const w=15*Math.sqrt(1-(r/5)**2);R(tx-w,ty+r,w*2,1,rpSpotC())}S.globalAlpha=1}
/* Lily's phone, novel and armchair */
const rpPhoneClick=()=>rpTap('phone',()=>{const l=rpLilyIn();if(l&&l.lst==='read'&&rpAgo('quiet',14)<0){l.lst='ring';l.lt=T;l.lsaid=0;for(let i=0;i<4;i++)gsnd('ring'+i,1568,.09,'square',.025,i*.3)}},()=>{const l=rpLilyIn();if(!l)return;rs().quiet=T;l.lst='read';l.lt=T;gnz('sofa',.15,.05,'lowpass',380);rpSay('lily','Finally… silence 😌',284,112,2.2)});
const rpNovelClick=()=>rpTap('novel',()=>{const f=rpf();f.novel++;gnz('page',.15,.03,'highpass',3200);rpSay('lily',RP_NOVELS[f.novel%RP_NOVELS.length].s,284,112,2)},()=>rpRun('cry',4,()=>{gsnd('sob',440,.3,'sine',.04);gsnd('sob2',392,.4,'sine',.04,.4);rpSay('lily','Чому?! Він же був добрий! 😭',284,112,2.6)}));
const rpChairClick=()=>rpTap('chair',()=>rpRun('cozy',.5,()=>{gnz('sofa',.15,.05,'lowpass',380);rpSay('lily','Cozy… ☕',284,112,1.4)}),()=>rpRun('plaid',14,()=>rpSay('lily','Ще п\'ять хвилин… 🧣',284,112,1.8)));
/* Sarah's gems and picture */
const rpGemsClick=()=>rpTap('gems',()=>{if(rpAgo('spill',9)<0)rpRun('gems1',1.3,()=>{rpf().gem++;for(let i=0;i<5;i++)gsnd('gm'+i,1800+i*160,.06,'sine',.025,i*.06)})},()=>{const e=rpSarahIn();if(!e||!rpBig(10))return;rs().spill=T;for(let i=0;i<9;i++)gsnd('sp'+i,1500+(i*317)%900,.05,'sine',.025,i*.05);const c=n=>()=>{rs().gone=n;gsnd('pk',1300+n*200,.06,'sine',.04)};rs().gone=0;
    rpAct(e,[{t:.7,pose:'scold',say:'Тільки не знову! 😩',sd:1.7},{go:{x:118,y:193},sp:100},{t:1,pose:'pet',face:1,fn:c(1)},{go:{x:118,y:204},sp:50},{t:1,pose:'pet',face:1,fn:c(2)},{t:1,pose:'pet',face:-1,say:'Останній! 💎',fn:c(3)}],()=>{rs().spill=null})});
function rpSpill(){if(rpAgo('spill',9)<0)return;const u=T-rs().spill,n=36-(rs().gone||0)*12;for(let i=0;i<n;i++){const p=Math.min(1,u/.6),x=lerp(104,112+(i*17)%30,p),y=lerp(198,194+(i*11)%17,p)-Math.sin(p*Math.PI)*(8+i%5*2);R(x,y,1,1,rpGem(i%18,i%6));if(Math.sin(T*6+i)>.7)Rh(x,y,.5,.5,'#fff')}}
const rpMosaicClick=()=>rpTap('mos',()=>rpRun('gems1',1.3,()=>{for(let i=0;i<5;i++)gsnd('gm'+i,1800+i*160,.06,'sine',.025,i*.06)}),()=>{const e=rpSarahIn(),c=rpFreeAll().filter(q=>q!==e).slice(0,4);if(!e||!rpBig(14))return;const s=rs(),P=[{x:114,y:190},{x:60,y:192},{x:102,y:188},{x:118,y:206}];rpSay('sarah','Хто допоможе? 💎',MOS.sx,160,1.6);
    c.forEach((q,i)=>rpAct(q,[{go:P[i],sp:120,max:4},{till:()=>s.mosDone,pose:'pet',face:P[i].x<MOS.sx?1:-1,fn:()=>{s.helpers=(s.helpers||0)+1}},{t:1.2,pose:'scold',hop:1}]));
    s.mosDone=false;rpLater(c.length?2.6:.2,()=>{s.helpers=Math.max(1,s.helpers||0)});
    const chk=()=>{if(!rpHere()||rs()!==s||s.room!==ROOM)return;if((s.mos||0)>=MOS.w*MOS.h){s.mosDone=true;s.helpers=0;sfx.chime();burst(MOS.sx,196);rpSay('sarah','Готово! На стіну! 🖼️',MOS.sx,160,2);const pal=rpf().gem%RP_GEMS.length;rpLater(1,()=>{s.hangT=T;s.hangPal=pal;s.mos=0;rpf().gem++;rpLater(1.4,()=>{rpf().hung=pal+1;s.hang=T;rpSay('hung','Шедевр! 😍',362,84,1.8)})})}else rpLater(.1,chk)};rpLater(.3,chk)});
function rpHangFly(){const u=rpAgo('hangT',1.4);if(u<0)return;const p=ez(u/1.4),x=lerp(63,352,p),y=lerp(194,104,p)-Math.sin(p*Math.PI)*46,pal=RP_GEMS[rs().hangPal||0];R(x-1,y-1,20,10,'#c9a24e');for(let r=0;r<6;r++)R(x,y+r*1.4,18,1.5,pal[r]);R(x+7,y+2,4,4,'#f0c64a')}
/* roses that land on the stage after a play */
function rpRoses(){const u=rs().roseT!=null?T-rs().roseT:99;if(u>12)return;S.globalAlpha=u>10?(12-u)/2:1;for(let i=0;i<9;i++){const p=seg(u,i*.09,.6+i*.09);if(p<=0)continue;const x=lerp(250+i*9,304+(i*23)%56,p),y=lerp(216,205+(i%3)*2,p)-Math.sin(p*Math.PI)*34;R(x,y,1,4,'#2e7a4e');R(x-1,y-2,3,3,'#e8414f')}S.globalAlpha=1}

/* =================================================================== the door: 1× a knock, 2× a mystery shopper */
function rpShopper(){const s=rs();if(s.shop||!rpBig(17))return;const a={name:'Shopper',team:'rep',coat:'#6a5a44',skin:'#e8b08a',hair:'#2a1a10',style:0,ph:.4,m:1,hat:0},e={a,x:RDOOR.x,y:RDOOR.y,dir:1};s.shop=e;ROOM.doorUntil=T+2;
  rpAct(e,[{go:{x:112,y:178},sp:62},{t:1.7,face:1,say:'Хм-м… 🕵️'},{go:{x:182,y:164},sp:62},{t:1.9,pose:'tap',face:-1,say:'Диван червоний. Плюс ✍️'},{go:{x:226,y:186},sp:62},{t:2.3,pose:'tap',face:1,say:'9,9 з 10. Мало песиків 🐶',sd:2.3},{go:{x:RDOOR.x,y:RDOOR.y},sp:92,fn:()=>{rpLater(1.4,()=>{if(ROOM)ROOM.doorUntil=T+2.4})}}],()=>{s.shop=null});e.rpT=T}
function rpShopStep(){const e=rs().shop;if(!e)return;const dt=Math.min(.05,Math.max(0,T-e.rpT));e.rpT=T;rpStep(e,dt)}
function rpShopDraw(t){const e=rs().shop;if(!e)return;rpDraw(e,t);const x=Math.round(e.x),y=Math.round(e.y),f=(e.dir||1)<0?-1:1;R(x-5,y-29,11,1,'#2a2018');R(x-3,y-33,7,4,'#2a2018');R(x-3,y-30,7,1,'#c62a3a');R(f>0?x+1:x-5,y-22,5,2,'#0b0b10')}
const rpDoorClick=()=>rpTap('door',()=>rpRun('knock',1,()=>{for(const w of [0,.16,.32])gnz('kn'+w,.05,.12,'lowpass',420,1,w);rpSay('door','Тук-тук! 🚪',34,88,1.2)}),rpShopper);

/* =================================================================== the ceremony «Золота лапа»: after all three cups were clicked */
function rpCeremony(){const m=rpMatIn(),r=rpEnt('Rose'),c=['Julie','Sarah','Lily'].map(rpEnt).filter(rpFree);const s0=rs();if(!m||!rpFree(r)||!c.length)return false;if(!rpBig(17))return false;
  const s=rs(),f=rpf(),w=pickOne(c.length>1?c.filter(e=>e.a.name!==f.lastWin):c);f.lastWin=w.a.name;rpDim();s.cer=T;
  [523,523,659,784].forEach((q,i)=>gsnd('fan'+i,q,.28,'triangle',.07,i*.18));
  const env=(e,x,y)=>rpEnv(x+((e.dir||1)<0?-14:7),y-18),paw=(e,x,y)=>{S.globalAlpha=.3;disc(x+8,y-33,6,'#ffd34a');S.globalAlpha=1;rpPaw(x+5,y-37,'#ffd34a')};
  rpAct(m,[{t:3.2,pose:'thumb',say:'Вітаю на «Золотій лапі»! 🐾',sd:2.8},{t:4.4,pose:'give',face:-1},{t:6,pose:'scold',hop:1}]);
  rpAct(r,[{go:{x:252,y:180},sp:80,draw:env},{t:1.6,pose:'give',face:1,say:'І перемагає…',draw:env,fn:()=>{for(let i=0;i<14;i++)gnz('drum'+i,.04,.04,'lowpass',300,1,i*.1)}},{t:1.8,pose:'thumb',face:-1,say:({Julie:'Julie',Sarah:'Сара',Lily:'Ліля'})[w.a.name]+'!!! 🎉',fn:()=>{s.won=T}},{t:4,pose:'scold',hop:1,face:-1}]);
  rpAct(w,[{till:()=>s.won>s.cer,t:0},{t:.6,hop:1,pose:'scold',say:'Я?! 😳',sd:1.3},{go:{x:216,y:186},sp:95},{t:3.4,pose:'thumb',face:1,say:pickOne(['Дякую мамі й песикам! 🥹','Це за всі п\'ять зірок! ⭐','Я плачу! Я не плачу! 😭']),sd:3,draw:paw,fn:()=>{burst(216,150);burst(236,150);sfx.chime();rpClap(3.4)}}],rpCerEnd);
  return true}
function rpCerLight(){const s=rs();if(s.cer==null)return;const e=s.won>s.cer?rpEnt(rpf().lastWin):rpEnt('Rose');if(!e)return;const b=e.box||[e.x-7,e.y-30,e.x+7,e.y];S.globalAlpha=.13;poly([[343,150],[345,154],[b[2]+9,b[3]+2],[b[0]-9,b[3]+2]],'#fff1b0');S.globalAlpha=1}

/* =================================================================== the room */
function repBG(h,t){shell(PAL.velvet,t);roomWindow(86,40,58,48,'#c9a24e',t);rpWindowFx();rpLetter();rpTinsel();for(let i=0;i<4;i++)rpFrame(i);rjThreads();rpAutographs();
  backBookcase(262,46,40,80,4,31,'#5a2a30');rpBooksFx();rpScales(t);sideBookcase(313,331,7,{seed:41,wood:'#5a2a30',v0:.2,v1:1,plinth:.1,shelves:4});rpWorm();   // stands on the floor; ends before the stage, so its base stays in sight
  rpPhotoWall();rpPoster();rpTrophies();rpBoard(t);rpHung(t);rpMailbox();
  rpCarpet();rpFame(t);rjPrints();rpFootDraw();rpFairy(t);rpParrot(t)}
const RP_CHAIR=['#2f5a4a','#24463a','#3f7a62'],rpChair=arms=>{S.save();S.translate(0,hopY(rpAgo('cozy',.5),.5,1));armchairFront(284,-42,...RP_CHAIR,arms);S.restore()};
const REPFURN=[{y:1,draw:()=>rpWreathFx()},{y:140,draw:()=>rpSofaDraw()},{y:149,draw:()=>{S.save();S.translate(0,rpSofaU());sofaArms(98,148,shade('#8a2a3a',-.1),'#5a1a24','#b84a5a');S.restore()}},
  stdTree(236),{y:150.5,draw:t=>rpOrnaments(t)},{y:146,draw:()=>rpPlant()},{y:149,draw:()=>rpLamp()},{y:150,draw:()=>rpChair(false)},{y:163,draw:()=>rpChair(true)},
  {y:167,draw:()=>rpBox()},{y:170,draw:()=>{rpPost(...RPROPE[0]);rpPost(...RPROPE[2])}},{y:180,draw:()=>{rpRope(0);rpRope(1)}},{y:188,draw:()=>{rpPost(...RPROPE[1]);rpPost(...RPROPE[3])}},
  {y:184,draw:t=>rpDetector(t)},{y:189,draw:()=>rpRoll()},{y:204.5,draw:t=>rpStageBack(t)},{y:211,draw:t=>rpStageFront(t)},{y:212,draw:()=>rpRoses()},{y:198,draw:()=>rpPile()},{y:206,draw:()=>rpSpill()},
  {y:206.5,draw:()=>rpPoufs()},{y:208,draw:t=>rpTable(t)},{y:208.2,draw:t=>rjPot(t)},{y:208.5,draw:()=>rpTripod()},{get y(){const p=rs().pup;return p?p.y:2},draw:t=>rjPupDraw(t)},{y:209,draw:t=>rpMosaicTable(t)},
  {get y(){const e=rs().shop;return e?e.y:2},draw:t=>{rpShopStep();rpShopDraw(t)}},{y:998,draw:()=>{rpShowTick();rjTick()}}];
const REP_SEATS=[{x:156,sy:134,key:148},{x:166,sy:196,key:207,side:1,face:1},{x:214,sy:196,key:207,side:1,face:-1}];   // Julie and Rose have the ends of the sofa
const REPLIGHTS=t=>{const L=[[236,118,24,'#ffcf6a',.5],[ST.mx,184,26,rpSpotC(),.55],[353,62,14,'#ff9a3c',.45],[196,177,18,'#ffd34a',rpAgo('fame1',2.4)>=0||rpAgo('fame2',6)>=0?.5:.12]];if(rpLampOn())L.push([307,100,28,'#ffcf6a',.6]);rjLights(L);const s=rs();if(s.cer!=null){const e=s.won>s.cer?rpEnt(rpf().lastWin):rpEnt('Rose');if(e)L.push([Math.round(e.x),Math.round(e.y-16),30,'#fff1b0',.7])}return L};
// a scene ended without its last step (its actor left the house): put everything back
function rpSweep(){const s=rs();if(T-(s.big0||0)<3||rpActing())return;if(s.bad)s.bad=null;if(s.cupOut!=null)s.cupOut=null;if(s.roll!=null)s.roll=null;if(s.cer!=null||rpf().wasDark!=null)rpCerEnd();if(s.th!=null&&s.thEnd==null)s.thEnd=T;s.shine=null;s.round=null}
function rpDim(){const f=rpf(),fx=fxOf('rep');if(f.wasDark==null)f.wasDark=!!fx.dark;fx.dark=true}   // lights off for a scene, rpCerEnd puts them back
function rpCerEnd(){const f=rpf(),fx=fxOf('rep');if(f.wasDark!=null){if(fx.dark)fx.dark=f.wasDark;f.wasDark=null}rs().cer=null}   // lights the player switched on meanwhile stay on
// drawn over people: glitter, flying things, beams
function repFG(h,t){rpSweep();rpGlitter();rpRain();rjCups(t);rjBigCup();rpLettersFly();rpHangFly();rpDetFly();rpBeam();rpCerLight();rpFlashes();rpMood()}
// seated people bounce with the sofa and clap after a show
function rpNod(e,t){let y=0;if(e.seated&&(e.a.name==='Julie'||(e.a.name==='Rose'&&!rjK('Rose'))||(e.seat&&!e.seat.side)))y+=rpSofaU();const s=rs();if(s.clapT!=null&&T-s.clapT<s.clapD&&e.seated&&e.a.name!=='Matthew')y-=Math.round(Math.abs(Math.sin(t*8+e.a.ph*3))*2);return y}
function rpPersonClick(en){if(en.a.name==='Matthew'&&en.st&&en.seated&&!en.ovr&&!en.party){rpShowStart();return true}return rjPersonClick(en)}
const REPPRE=[...[0,1,2,3].map(i=>({when:()=>!(ROOM&&ROOM.party),hit:(x,y)=>inBox(giftBox(228,150,i),x,y)&&!entryAt(x,y),on:()=>rpGiftClick(i)})),   // before the tree, whose box covers them
  {box:[314,ST.top-1,341,ST.top+8],on:()=>rpMaskClick()},{box:[342,ST.top-10,356,ST.top-1],on:()=>rpSpotClick()},
  {when:()=>!!rpMatIn(),hit:(x,y)=>{const p=rpSkullPos(rpMatIn(),T);return x>=p.x-1.5&&x<=p.x+7.5&&y>=p.y-1.5&&y<=p.y+6.5},on:()=>rpSkullClick()},
  {when:()=>!!rpLilyIn()&&rpAgo('quiet',14)<0,box:[297,129,308,138],on:()=>rpPhoneClick()},{when:()=>!!rpLilyIn(),box:[277,132,291,143],on:()=>rpNovelClick()},
  {box:[101,196,109,203],on:()=>rpGemsClick()},{box:[56,196,101,208],on:()=>rpMosaicClick()},
  {box:[120,66,144,91],on:()=>rpTap('gram',()=>hmPlay('rep'),rpGramStuck)},{box:[91,79,106,91],on:()=>rpSantaClick()},{box:[72,28,166,37],on:()=>rpTinselClick()},{box:[218,28,246,37],on:()=>rpTinselClick()},{box:[262,28,312,33],on:()=>rpTinselClick()}];
const rpTinselClick=()=>rpTap('tin',()=>rpRun('tin1',1.4,()=>gnz('tin',.5,.025,'highpass',4500)),()=>rpRun('tin2',4,()=>{sfx.chime();rpSay('tin','Блищить! ✨',192,60,1.4)}));
const rpFairyClick=()=>rpTap('fairy',()=>{rpf().fairy++;sfx.click()},()=>rpRun('fair2',2.4,()=>rpShutter(6)));
const REPCLICKS=[
  {hit:(x,y)=>Math.abs(y-yc(x)-4)<=3.5,on:()=>rpFairyClick()},
  {hit:(x,y)=>rpCupHit(x,y)>=0,on:(x,y)=>rpCupClick(x,y)},{hit:(x,y)=>x>=50&&x<=74&&y>=wy(x,.14)&&y<=wy(x,.42),on:()=>rpPosterClick()},
  {box:[24,95,39,111],when:()=>!(ROOM&&ROOM.door>.1),on:()=>rpWreathClick()},{hit:(x,y)=>x>=17&&x<=42&&y>=wy(x,.1)&&y<=wy(x,.3),on:()=>rpCamClick()},{hit:(x,y)=>x>=16&&x<=46&&y>=wy(x,DV)&&y<=yf(x),on:()=>rpDoorClick()},
  {box:[ST.x0-2,ST.top,ST.x1+2,ST.base+1],on:()=>rpShowStart()},
  {hit:(x,y)=>x>=335&&x<=367&&y>=wy(x,.17)-1&&y<=wy(x,.4)+1,on:()=>rpBoardClick()},{box:[330,88,356,118],on:()=>rpMailClick()},{when:()=>!!rpf().hung,hit:(x,y)=>x>=355&&x<=378&&y>=wy(x,.46)&&y<=wy(x,.62),on:()=>rpRun('hungT',1.5,()=>{sfx.chime();rpSay('hung','Робота Сари 💎',362,84,1.6)})},
  {box:[RPTB.x-10,RPTB.y-29,RPTB.x+12,RPTB.y+1],on:()=>rpTableClick()},{box:[RPCAM.x-7,RPCAM.y-30,RPCAM.x+7,RPCAM.y+1],on:()=>rpCamClick()},{box:[RPDET.x-7,RPDET.y-28,RPDET.x+7,RPDET.y+1],on:()=>rpDetClick()},
  {box:[92,147,108,168],on:()=>rpBoxClick()},{box:[121,152,128,189],on:()=>rpRopeClick(0)},{box:[161,152,167,189],on:()=>rpRopeClick(1)},
  ...RPPF.map((x,i)=>({box:[x-10,195,x+10,209],on:()=>rpPoufClick(i)})),
  {box:[246,38,260,60],on:()=>rpParrotClick()},{box:[272,28,295,43],on:()=>rpScalesClick()},
  {box:[84,38,148,94],on:()=>rpTap('win',()=>cycleWeather(),()=>rpRun('win2',5,()=>gnz('glass',.9,.02,'highpass',5000)))},
  ...RPFR.map(([x,y],i)=>({box:[x,y,x+42,y+20],on:()=>rpFrameClick(i)})),
  {box:[299,87,315,98],on:()=>rpLampClick()},{box:[304,98,310,160],on:()=>rpLampClick()},{box:[262,118,306,161],on:()=>rpChairClick()},{box:[258,43,304,128],on:()=>rpBackCaseClick()},{box:[305,43,332,152],on:()=>rpSideCaseClick()},
  {box:[66,118,86,147],on:()=>rpPlantClick()},{box:[56,196,108,214],on:()=>rpMosaicClick()},{box:[90,112,210,151],on:()=>rpSofaClick()},{hit:rpCarpHit,on:()=>rpCarpetClick()},{hit:(x,y)=>((x-196)/21)**2+((y-177)/9)**2<=1,on:()=>rpFameClick()}];
