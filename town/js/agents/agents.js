/* Agents: builds one agent per roster entry (look, traits, state). */
'use strict';
const SKINS=['#f2c6a0','#e8b08a','#d79a72','#b97a55','#f5d0b5'],HAIRS=['#2a1d14','#5a3a22','#8a5a34','#c9a25c','#1a1414','#a0522d','#e0c08a'],COATS=['#3b4a7a','#5a3a5a','#2f5a4a','#7a3b3b','#4a4a5a','#6a5232','#2d3f66','#7a5a2a'];
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const HID=Object.fromEntries(HOUSES.map(h=>[h.id,h]));
const LOOKSEED={Vitaliia:'Vitalina'}; // keeps the same look after a rename
const AGENTS=ROSTER.map(([name,team,role,m])=>{const k=hash(LOOKSEED[name]||name);return{name,team,role,m:!!m,skin:SKINS[k%5],hair:HAIRS[(k>>>3)%7],coat:COATS[(k>>>6)%8],style:m?(k>>>9)%3:3+(k>>>9)%3,hat:(k>>>12)%3===0,
  house:team,state:'in',stay:2+rnd()*14,x:0,y:0,dir:1,q:[],cur:null,busy:false,fade:1,pose:'idle',po:null,bub:null,step:0,spd:15+rnd()*7,ph:rnd()*9}});
AGENTS.forEach(a=>{const k=hash(LOOKSEED[a.name]||a.name);a.glasses=(k>>>15)%4===0;a.beard=a.m&&(k>>>17)%3===0;a.freck=!a.m&&(k>>>19)%3===0;a.ear=!a.m&&(k>>>21)%2===0;a.pat=(k>>>23)%3});
AGENTS.find(a=>a.name==='Teresa').hat=true;AGENTS.find(a=>a.name==='Fred').hat=true;
// personal looks that should not be left to chance
const LOOK={Teresa:{nick:'Оля'},Lisa:{hair:'#c8562a',style:3,ear:true,hat:false,bow:'#4fb3a0'},Bobert:{nick:'Міша',hat:false,hair:'#eeeae0',beard:false,glasses:false}};
for(const a of AGENTS)Object.assign(a,LOOK[a.name]||{});
