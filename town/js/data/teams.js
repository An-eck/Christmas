/* Data: the seven houses (position, colour, icon) and the team roster. Edit people and teams here. */
'use strict';
/* ---------- teams & houses ---------- */
const ICON={
  star:["..#..","#####",".###.",".#.#.","#...#"],
  headset:[".###.","#...#","#...#","##.##","##.##"],
  paw:[".#.#.","#...#","..#..",".###.",".###."],
  robot:["..#..",".###.","#.#.#","#####",".#.#."],
  chart:["....#","...##","..###",".####","#####"],
  crown:["#.#.#","#####","#####",".....","#####"],
  glass:[".###.","#...#","#...#",".###.","....#"]};
const HOUSES=[
  {id:'mgr',name:'Managers & TL',col:'#b388ff',icon:'chart',x:96,b:124,w:50,wh:26,rh:19},
  {id:'head',name:'Head of Support',col:'#ffd166',icon:'crown',x:192,b:124,w:62,wh:30,rh:22,flag:1},
  {id:'qc',name:'CX',col:'#6fdc8c',icon:'glass',x:288,b:124,w:50,wh:26,rh:19},
  {id:'gs',name:'General Support',col:'#4ea3f2',icon:'headset',x:48,b:186,w:58,wh:30,rh:22},
  {id:'dog',name:'Dog Experts',col:'#f25c54',icon:'paw',x:144,b:186,w:58,wh:30,rh:22},
  {id:'ai',name:'AI Automation',col:'#7bdff2',icon:'robot',x:240,b:186,w:58,wh:30,rh:22},
  {id:'rep',name:'Reputation',col:'#f2c14e',icon:'star',x:336,b:186,w:58,wh:30,rh:22}];
HOUSES.forEach(h=>{h.open=0;h.hot=0;h.doorT=0});

const TEAMN={dog:'Dog Experts',gs:'General Support',qc:'CX',mgr:'Managers & TL',ai:'AI Automation',rep:'Reputation',head:'Head of Support'};
const ROSTER=[['Ashlyn','dog','Dog Expert'],['Teresa','dog','Dog Expert'],['Ave','dog','Dog Expert'],['Lisa','dog','Dog Expert'],['Daimon','dog','Dog Expert',1],
 ['Dana','gs','General Support'],['Fred','gs','General Support',1],['Dean','gs','General Support',1],
 ['Bobert','qc','CX',1],['Taylor','qc','CX'],['Ashley','qc','CX Team Lead'],
 ['Sophia','mgr','Support Manager'],['Melissa','mgr','Support Manager'],['April','mgr','Support Manager'],['Anna','mgr','Team Lead'],['Anastasiia','mgr','Operations Manager'],
 ['Bohdan','ai','AI Operations Lead',1],['Borys','ai','AI & Automations Operations Manager',1],
 ['Julie','rep','Reputation'],['Matthew','rep','Reputation',1],['Sarah','rep','Reputation'],['Lily','rep','Reputation'],['Rose','rep','Reputation'],
 ['Alina','head','Head of Customer Support'],['Vitaliia','head','L&D Manager (Learning and Development)'],['Nastya','head','HR People Partner'],['Daryna','head','HR Business Partner']];
