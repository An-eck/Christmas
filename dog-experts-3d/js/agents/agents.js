/* Agents: builds one agent per roster entry (look, traits, state). */
'use strict';
const SKINS=['#f2c6a0','#e8b08a','#d79a72','#b97a55','#f5d0b5'],HAIRS=['#2a1d14','#5a3a22','#8a5a34','#c9a25c','#1a1414','#a0522d','#e0c08a'],COATS=['#3b4a7a','#5a3a5a','#2f5a4a','#7a3b3b','#4a4a5a','#6a5232','#2d3f66','#7a5a2a'];
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const HID=Object.fromEntries(HOUSES.map(h=>[h.id,h]));
const LOOKSEED={Vitaliia:'Vitalina'}; // keeps the same random traits after a rename
const AGENTS=ROSTER.map(([name,team,role,m])=>{const k=hash(LOOKSEED[name]||name);return{name,team,role,m:!!m,skin:SKINS[k%5],hair:HAIRS[(k>>>3)%7],coat:COATS[(k>>>6)%8],style:m?(k>>>9)%3:3+(k>>>9)%3,hat:(k>>>12)%3===0,
  house:team,state:'in',stay:2+rnd()*14,x:0,y:0,dir:1,q:[],cur:null,busy:false,fade:1,pose:'idle',po:null,bub:null,step:0,spd:15+rnd()*7,ph:rnd()*9}});
AGENTS.forEach(a=>{const k=hash(LOOKSEED[a.name]||a.name);a.glasses=(k>>>15)%4===0;a.beard=a.m&&(k>>>17)%3===0;a.freck=!a.m&&(k>>>19)%3===0;a.ear=!a.m&&(k>>>21)%2===0;a.pat=(k>>>23)%3});
AGENTS.find(a=>a.name==='Teresa').hat=true;AGENTS.find(a=>a.name==='Fred').hat=true;
// personal looks, drawn from everyone's photos (21.12): hair shape (hs), colours, glasses, beards, clothes.
// hs: hbun (high messy bun) | long | wavy | mid | bob | curlbob | pony | ponyF (ponytail over the shoulder) | manbun | messy | quiff | fade | short
// glC = frame colour, gl = 'sun' (tinted lenses) | 'big' (aviators) | 'thick'; beard 'mous' = moustache only; inner = shirt under an open jacket;
// pat 3 = plaid; tips = hair ends colour; earC = earring colour; neck = pendant/choker; lip = lip colour. style stays for older small portraits.
const LK_BLK='#2a2830',LK_WHT='#eeebe4';
const LOOK={
  Ashlyn:{skin:'#f5d0b5',hair:'#4a2c1c',hs:'hbun',style:4,coat:'#8c8e93',inner:'#1e1c24',pants:'#3e5634',pants2:'#4a663e',shoe:'#5e3c22',boots:true,glasses:true,gl:'sun',glC:'#c9a25c',neck:'#f4efe2',ear:false,freck:false,pat:0},
  Teresa:{nick:'Оля',skin:'#f2d2bc',hair:'#2e1c14',hs:'wavy',style:3,coat:LK_BLK,glasses:false,ear:false,freck:false,pat:0},
  Ave:{skin:'#f2c9ae',hair:'#7a5232',hs:'wavy',style:3,coat:'#24232a',glasses:false,ear:true,earC:'#d8dce6',lip:'#c4283a',freck:false,pat:0},
  Lisa:{skin:'#f6d8c6',hair:'#c8562a',hs:'wavy',style:3,coat:LK_BLK,glasses:false,ear:false,neck:'#e0c070',freck:false,hat:false,pat:0},
  Daimon:{skin:'#f0c8a8',hair:'#3a2618',hs:'messy',style:0,coat:LK_BLK,inner:'#3a3844',glasses:false,beard:'mous',pat:0},
  Dana:{skin:'#f2cdb4',hair:'#6e4c30',hs:'ponyF',style:4,coat:LK_BLK,glasses:false,ear:false,freck:false,pat:2},
  Fred:{skin:'#f0c6a6',hair:'#2e2018',hs:'short',style:0,coat:LK_BLK,glasses:true,glC:'#c8ccd4',beard:true,pat:0},
  Dean:{skin:'#f2c4a4',hair:'#6a4428',hs:'quiff',style:0,coat:'#3a4458',inner:'#1e1d24',glasses:false,beard:false,pat:0},
  Bobert:{nick:'Міша',hat:false,skin:'#f2cbb0',hair:'#eeeae0',hs:'messy',style:0,coat:LK_BLK,beard:false,glasses:true,gl:'big',glC:'#c8ccd4',pat:0},
  Taylor:{m:true,hat:false,skin:'#e8b896',hair:'#2e2016',hs:'fade',style:0,coat:'#f0eee8',beard:true,glasses:false,ear:false,freck:false,pat:0},
  Ashley:{hat:false,skin:'#f5d6c4',hair:'#4a2a1a',hs:'wavy',style:3,coat:LK_WHT,glasses:false,ear:false,freck:false,pat:0},
  Sophia:{hat:false,skin:'#f2ccb2',hair:'#5a3a24',hs:'long',style:3,coat:LK_WHT,glasses:false,ear:true,freck:false,pat:0},
  Melissa:{hat:false,skin:'#f4d0b8',hair:'#c87a48',hs:'wavy',style:3,coat:'#ece0d0',glasses:true,gl:'round',glC:'#4a3a42',freck:true,ear:false,neck:'#c8ccd4',pat:2},
  April:{hat:false,skin:'#f2cbb0',hair:'#6a4a30',hs:'mid',style:3,coat:'#2a3048',inner:'#8a8a80',pat:3,freck:true,glasses:false,ear:false},
  Anna:{hat:false,skin:'#f4d2bc',hair:'#b8202e',hs:'long',style:3,coat:'#2c3660',pat:1,glasses:false,ear:false,freck:false},
  Anastasiia:{hat:false,skin:'#f2cdb6',hair:'#3a2216',hs:'bob',style:5,coat:LK_WHT,glasses:false,ear:false,freck:false,pat:0},
  Bohdan:{hat:false,skin:'#f4d0b8',hair:'#c9a878',hs:'quiff',style:0,coat:'#e4e4de',inner:'#8a4a2a',glasses:false,beard:false,pat:0},
  Borys:{hat:false,skin:'#e8bc98',hair:'#2a1a12',hs:'manbun',style:0,coat:LK_BLK,beard:true,glasses:false,pat:0},
  Julie:{hat:false,skin:'#f2cdb4',hair:'#5a3a26',tips:'#9a6a44',hs:'long',style:3,coat:LK_BLK,neck:'#e0b84a',ear:true,glasses:false,freck:false,pat:0},
  Sarah:{hat:false,skin:'#f4d0b8',hair:'#8a6238',hs:'wavy',style:3,coat:'#f2efe8',neck:'#c8ccd4',glasses:false,ear:false,freck:true,pat:0},
  Rose:{hat:false,skin:'#f4d2bc',hair:'#9a7a58',hs:'long',style:3,coat:'#e8e2d6',inner:'#b8a090',pat:3,glasses:false,ear:true,freck:false},
  Matthew:{hat:false,skin:'#f4d0b8',hair:'#7a5a3a',hs:'quiff',style:0,coat:LK_BLK,glasses:false,beard:false,pat:0},
  Lily:{hat:false,skin:'#f4d4c0',hair:'#b09070',hs:'wavy',style:3,coat:'#3e322c',inner:'#4a5068',neck:'#1a1a1a',glasses:false,ear:false,freck:false,pat:0},
  Alina:{hat:false,skin:'#f2cdb4',hair:'#6a4430',hs:'bob',style:5,coat:LK_BLK,freck:true,glasses:false,ear:false,pat:0},
  Vitaliia:{hat:false,skin:'#f0c8a8',hair:'#2a1a12',hs:'wavy',style:3,coat:'#e8e6e0',glasses:false,ear:false,freck:false,pat:1},
  Nastya:{hat:false,skin:'#f4d2bc',hair:'#3a2218',hs:'wavy',style:3,coat:'#1e2230',neck:'#e0b84a',glasses:false,ear:false,freck:false,pat:0},
  Daryna:{hat:false,skin:'#f4d0b8',hair:'#5a3a24',hs:'curlbob',style:5,coat:'#24232c',inner:'#f2efe8',glasses:true,gl:'thick',glC:'#8a5a34',ear:false,freck:false,pat:0}};
for(const a of AGENTS)Object.assign(a,LOOK[a.name]||{});
// Santa hats only where a scene needs them (the dog steals one); everyone else shows their real hair
for(const a of AGENTS)if(a.name!=='Teresa'&&a.name!=='Fred')a.hat=false;
