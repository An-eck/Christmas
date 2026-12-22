/* Click reactions: people wave and say something, dogs bark, and room objects (window, tree, gifts, lights, record player). */
'use strict';
const PHRASES={
  _all:['З Новим роком! 🎄','Ще по какао? ☕','Хто бачив мою шапку?','Обожнюю цю команду 💛','Сніг! ❄️','Тікет закрито ✅','Бажаю спокійних змін!','Ура, свята!'],
  dog:['Гав! 🐾','Хто тут хороший песик?','Порада дня: більше прогулянок 🦮'],gs:['Чим можу допомогти? 🎧','Черга порожня — диво!'],qc:['Перевіряю якість 🔍','CSAT 100% 🎉'],
  mgr:['Планування на 2027 📊','Стендап о 10:00!'],ai:['Автоматизуємо це! 🤖','Бот уже відповів ⚡'],rep:['5 зірок ⭐⭐⭐⭐⭐','Дякуємо за відгук!'],head:['Пишаюся вами! 💛','Чудовий рік, команда!'],
  Julie:['Справа ще відкрита 🕵️','Хто бачив кінець гірлянди?'],Rose:['Карти кажуть: какао ☕','Бачу хороший день 🔮'],Sarah:['Ще один стразик… 💎','Не дихайте на стразики!'],Lily:['Shh… I\'m reading 📖','Ще одна глава!'],Matthew:['Весь світ — сцена! 🎭'],
  Ashlyn:['Секунду, пишу в Discord 💬','Мій песик найкращий!'],Ave:['Ще одна глава… 📖','Ця книжка неймовірна!'],Lisa:['Куди б полетіти? ✈️','Не забути паспорт!'],
  Nastya:['Як ти? Давай 1:1 ☕','Дякую, що ви такі класні 💛','Заповни, будь ласка, опитування 😉'],
  Daryna:['Давай звіримо цілі команди 📈','Як тобі в команді? Поговорімо 💛','Скоро performance review 😉'],
  Teresa:['Стій! Віддай шкарпетку! 🧦','Майже впіймала!'],Daimon:['Йо! 👋'],Ashley:['Ще трохи — і буде шедевр 🎨','Номер 4 — синій!'],Taylor:['Ще одну серію? 📺'],Bobert:['Ще баночку Zero? 🥤','Цей трек — вогонь 🎧','Не відволікайте, я у вайбі 😎'],Bohdan:['Автоматизуємо все! 🤖'],Borys:['Новий сценарій готовий ⚙️'],Alina:['Ви найкращі! 💛']};
const WISHES=['Тепла, затишку й котиків на колінах!','Щоб тікети закривались самі!','Багато подорожей у новому році ✈️','Здоров\'я та смачного какао ☕','Щоб усі песики були щасливі 🐾','Мир, спокій і свята без дедлайнів!','Нових вершин і легких змін!'];
const sayEl=document.getElementById('say');let sayTimer=0;
function say(text,cx,top){sayEl.textContent=text;sayEl.style.left=(cx/W*100)+'%';sayEl.style.top=(top/H*100)+'%';sayEl.classList.remove('hide');clearTimeout(sayTimer);sayTimer=setTimeout(()=>sayEl.classList.add('hide'),2600)}
const pickOne=arr=>arr[Math.floor(Math.random()*arr.length)];
const phraseFor=a=>pickOne([...(PHRASES[a.name]||[]),...(PHRASES[a.name]||[]),...(PHRASES[a.team]||[]),...PHRASES._all]);
/* street */
function dogAt(x,y){return DOGS.find(d=>Math.abs(x-d.x)<=7&&y>=d.y-9&&y<=d.y+1)||null}
function clickStreetAgent(a){setPo(a,'thumb',1.3);sfx.hello();say(phraseFor(a),a.x,a.y-19)}
function clickStreetDog(d){d.jumpT=T;d.heartT=T+1.5;sfx.bark()}
/* rooms: what can be clicked in each room */
// Dog Experts and CX have their own lists (DOGCLICKS in rooms/dog-interactive.js, CXCLICKS in rooms/cx-interactive.js, wired up in registry.js)
const CLICKABLES={
  def:[{box:[84,40,144,92],on:()=>cycleWeather()},{box:[276,84,324,139],on:()=>cycleTree()},{gifts:[292,150]},{box:[214,74,290,128],on:()=>toggleLights()}]};
const clickablesHere=()=>{const D=cur&&ROOMDEF[cur.id];return(D&&D.clicks)||CLICKABLES[D?cur.id:'def']};
function cycleWeather(){const fx=curFx();fx.weather=(fx.weather+1)%3;fx.weather===1?sfx.whoosh():fx.weather===2?sfx.chime():sfx.click()}
function cycleTree(){const fx=curFx();fx.tree=(fx.tree+1)%4;sfx.chime()}
function toggleLights(){const fx=curFx();fx.dark=!fx.dark;fx.curtDark=false;sfx.click()}   // a hand switch takes over from the curtains
function toggleMusic(){const fx=curFx();fx.music=!fx.music;if(fx.music&&!SND.on)setSound(true);sfx.click()}
function openGift(gx,gb,i){const fx=curFx();if(fx.gifts[i])return;fx.gifts[i]=1;const b=giftBox(gx,gb,i);burst((b[0]+b[2])/2,b[1]);sfx.pop();
  const team=AGENTS.filter(a=>a.team===cur.id),from=team.length?pickOne(team).name:'Санта';say('🎁 Від '+from+': '+pickOne(WISHES),(b[0]+b[2])/2,b[1]-4)}
const inBox=(b,x,y)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
// an object is {box:[x0,y0,x1,y1]} or {hit(x,y)}, with on(x,y); optional when() switches it off for a while, quiet:1 keeps the arrow cursor
const objHit=(c,x,y)=>(!c.when||c.when())&&(c.hit?c.hit(x,y):inBox(c.box,x,y));
// a tree with a width factor (General Support) takes clicks only on its cone, not the empty corners of its box
function treeCone(x,y){const p=ROOM&&ROOM.treePos;if(!p||!(p.wk>1))return true;const w=p.h*.34*p.wk,f=cl((y-(p.y-p.h))/p.h,0,1);return Math.abs(x-p.x)<=4+w*f}
function roomHit(x,y){{const tb=treeBox(),D=cur&&ROOMDEF[cur.id];if(tb&&inBox(tb,x,y)&&treeCone(x,y))return{obj:{on:(D&&D.treeClick)||treeParty}}}for(const c of clickablesHere()){if(c.gifts){for(let i=0;i<4;i++)if(inBox(giftBox(c.gifts[0],c.gifts[1],i),x,y))return{gift:i,g:c.gifts}}else if(objHit(c,x,y))return{obj:c}}return null}
// small things in front of people (e.g. a cup in someone's hands) that should win over a click on the person
function preHit(x,y){const D=cur&&ROOMDEF[cur.id];if(!D||!D.pre)return null;for(const c of D.pre)if(objHit(c,x,y))return c;return null}
function petAt(x,y){if(!ROOM)return null;for(const e of ROOM.list)if(e.pet&&e.pet.box&&inBox(e.pet.box,x,y))return e;return null}
/* returns true if the click was used */
function roomClick(x,y){const D=cur&&ROOMDEF[cur.id];
  const pr=preHit(x,y);if(pr){pr.on(x,y);return true}
  const pe=petAt(x,y);if(pe){if(D&&D.petClick&&D.petClick(pe))return true;pe.pet.jumpT=T;pe.catchT=T;sfx.bark();return true}
  const en=entryAt(x,y);if(en){if(D&&D.personClick&&D.personClick(en))return true;en.waveT=T;sfx.hello();const b=en.box;say(phraseFor(en.a),(b[0]+b[2])/2,b[1]-3);return true}
  const h=roomHit(x,y);if(!h)return!!(D&&D.miss&&D.miss(x,y));if(h.gift!=null)openGift(h.g[0],h.g[1],h.gift);else h.obj.on(x,y);return true}
const roomCursor=(x,y)=>{if(preHit(x,y)||petAt(x,y)||entryAt(x,y))return true;const h=roomHit(x,y);return!!(h&&!(h.obj&&h.obj.quiet))};
