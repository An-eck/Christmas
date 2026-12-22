/* Hint book (22.12, owner): a tiny book in the top-right corner inside every house and on the tree plaza.
   A tap opens a short list of what to tap to find the scenes and mechanics — only WHERE to tap and how many times,
   not what happens (so colleagues still get the surprise). Close with ✕, Esc or a tap outside the card.
   The lists come from future-updates/*.md (22.12). Prefix hb/HB (one global scope). */
'use strict';
const HB_HINTS={
  dog:[
    ['1','ялинка в кімнаті'],
    ['1','кальян — а потім ще 2 кліки, поки всі курять'],
    ['2','вівчарка Ешлін'],
    ['2','чашка на столі Ешлін'],
    ['2','торшер'],
    ['2','програвач'],
    ['2','вікно'],
    ['2','білі ролики в правому нижньому куті'],
    ['1','люк під роликами 👀'],
    ['1','килим'],
    ['1','валіза Лізи'],
    ['2','диван'],
    ['1','темно-червона книжка на верхній полиці шафи'],
    ['1','лежанка з кісточкою'],
    ['1','носочки на торці шафи'],
    ['3','неонова лапа — тричі поспіль'],
    ['5','вазон — полий кілька разів'],
    ['2','шпалери'],
    ['1','балки під стелею'],
  ],
  qc:[
    ['1','ялинка в кімнаті'],
    ['2','велика банка PEPSI ZERO'],
    ['2','гітара біля колонки'],
    ['2','двері'],
    ['2','колонка'],
    ['2','телевізор'],
    ['2','рожевий килимок'],
    ['2','Ешлі'],
    ['2','будь-який пуфик, коли грає музика'],
    ['1','диско-куля — коли грає музика й вимкнене світло'],
    ['2','штора з вогників біля вікна'],
    ['2','паперові зірки-ліхтарики'],
    ['2','картина-графік CSAT'],
    ['2','афіша Тейлор над колонкою'],
    ['1','столик Ешлі'],
    ['1','червоний холодильник'],
    ['1','шкарпетки з літерами під вікном'],
  ],
  head:[
    ['1','ялинка в кімнаті'],
    ['2','Віталія'],
    ['2','мікрофон у лівому нижньому куті'],
    ['2','Настя — кілька разів, сценки по черзі'],
    ['2','Дарина — кілька разів, сценки по черзі'],
    ['2','порожня рамка над диваном'],
    ['2','торшер біля дивана'],
    ['2','«1+1» на стіні'],
    ['2','ноутбук на столі HR'],
    ['2','камін'],
    ['2','глобус'],
    ['2','фліпчарт Дарини'],
    ['2','вимикач біля вікна (і ще раз — у темряві)'],
    ['2','книжкові шафи'],
    ['2','банка подяк на підвіконні'],
    ['5','корона — 5 разів поспіль'],
    ['2','годинник із зозулею'],
    ['2','сірий кіт на підвіконні'],
    ['2','килим'],
    ['1','червоний барний стілець'],
    ['✨','пошукай 6 схованих сніжинок'],
  ],
  mgr:[
    ['1','ялинка в кімнаті'],
    ['2','April — кілька разів, сценки йдуть по черзі'],
    ['2','Sophia, Melissa, Anna, Anastasiia — кожна по черзі'],
    ['2','станція ЕКО-ФЛОП (коли немає світла)'],
    ['2','плита з борщем на кухні'],
    ['2','годинник'],
    ['1','мішок Санти біля ялинки'],
    ['2','графік на правій стіні'],
    ['2','роутер під табло KPI'],
    ['2','радіо'],
    ['2','дипломи на стіні'],
    ['2','вікно'],
    ['3','три різні ноутбуки поспіль'],
    ['5','один ноутбук — 5 разів'],
    ['3','сейф — кілька спроб'],
    ['2','чайник на кухні'],
    ['2','чашки Даші над дверима'],
  ],
  gs:[
    ['1','ялинка в кімнаті'],
    ['1','ігровий автомат у лівому куті'],
    ['2','двері'],
    ['2','передня частина столу Фреда'],
    ['1','дартс на правій стіні'],
    ['1','кавова машина й дзвіночок на стійці'],
    ['1','диско-куля під стелею'],
    ['1','іграшковий потяг біля ялинки'],
    ['1','адвент-календар на лівій стіні'],
    ['2','навушники Фреда'],
    ['2','банки енергетика на столі Фреда'],
    ['2','ігрове крісло'],
    ['2','гуменна качечка на столі'],
    ['2','навушники на правій стіні'],
    ['2','старий телефон на підвіконні'],
    ['2','консоль із геймпадом біля пуфика'],
    ['2','графік на правій стіні'],
    ['2','вазон'],
    ['2','килим'],
  ],
  ai:[
    ['1','ялинка в кімнаті'],
    ['1','павучок у правому верхньому куті'],
    ['1','покерний стіл'],
    ['2','Богдан'],
    ['2','Борис'],
    ['2','покерний стіл — а потім червона кнопка на каміні'],
    ['1','чайний столик Богдана'],
    ['1','камін із серверів'],
    ['1','робот-дилер'],
    ['1','роботи-пакувальники'],
    ['1','робот-пилосос'],
    ['1','бар із какао'],
    ['1','карта на стіні (і ще раз — у лігві)'],
  ],
  rep:[
    ['1','ялинка в кімнаті'],
    ['1','сцена або Метью'],
    ['1','афіша — обирає наступну виставу'],
    ['3','три кубки на полиці — усі по черзі'],
    ['2','Julie'],
    ['2','Rose'],
    ['2','двері'],
    ['2','мозаїка Сари'],
    ['1','телефон і роман Lily'],
    ['2','рамки з відгуками'],
    ['2','папуга-критик'],
    ['2','червона доріжка'],
    ['2','фотоапарат на штативі'],
    ['2','детектор фейкових відгуків'],
    ['2','скринька скарг біля дверей'],
    ['2','табло рейтингу'],
    ['2','прожектор'],
    ['2','шпалери'],
  ],
  plaza:[
    ['1','велика ялинка (коли сніговик готовий)'],
    ['1','подарунки під ялинкою'],
    ['1','мішки з кормом біля подарунків'],
    ['2','червона коробка з феєрверками'],
    ['2','готовий великий сніговик'],
    ['2','прапорець на сцені під час концерту'],
    ['1','зірка-співачка під час концерту'],
  ],
};
const HBT={plaza:'Площа з ялинкою'};
let hbBtn,hbCard;
function hbWhere(){if(typeof PZ!=='undefined'&&PZ.mode==='on')return'plaza';if(mode==='inside'&&cur&&HB_HINTS[cur.id])return cur.id;return null}
function hbOpen(){const w=hbWhere();if(!w)return;const list=hbCard.querySelector('ol');list.innerHTML='';
  hbCard.querySelector('h3').textContent='Що спробувати: '+(HBT[w]||TEAMN[w]||'');
  for(const [n,txt] of HB_HINTS[w]){const li=document.createElement('li'),b=document.createElement('b');b.textContent=n==='✨'?'✨':n+'×';li.append(b,' '+txt);list.append(li)}
  hbCard.classList.remove('hide');hbCard.dataset.w=w;if(typeof tone==='function'){tone(880,.06,'triangle',.03);tone(1175,.08,'triangle',.025,.05)}}
function hbClose(){hbCard.classList.add('hide')}
window.addEventListener('load',()=>{const stage=document.getElementById('stage');
  hbBtn=document.createElement('button');hbBtn.id='hbBtn';hbBtn.type='button';hbBtn.className='hb-btn hide';hbBtn.title='Підказки: на що натиснути';hbBtn.setAttribute('aria-label','Підказки: на що натиснути');hbBtn.innerHTML='<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="2" width="11" height="12" fill="#7a1f2b"/><rect x="3" y="2" width="10" height="11" fill="#c8323f"/><rect x="3" y="13" width="10" height="1" fill="#fff6e0"/><rect x="12" y="3" width="1" height="10" fill="#f2e6c8"/><rect x="2" y="2" width="1" height="12" fill="#5a1520"/><rect x="5" y="4" width="6" height="4" fill="#ffd166"/><rect x="6" y="5" width="4" height="2" fill="#c8323f"/><rect x="7" y="5" width="2" height="2" fill="#fff6e0"/><rect x="5" y="9" width="6" height="1" fill="#ffd166"/><rect x="9" y="13" width="2" height="3" fill="#ffd166"/><rect x="9" y="15" width="1" height="1" fill="#c8323f"/><rect x="13" y="1" width="1" height="1" fill="#fff6e0"/><rect x="14" y="3" width="1" height="1" fill="#ffd166"/></svg>';
  hbCard=document.createElement('div');hbCard.className='hb-card hide';hbCard.setAttribute('role','dialog');hbCard.setAttribute('aria-label','Підказки');
  hbCard.innerHTML='<div class="hb-head"><h3></h3><button type="button" class="hb-x" aria-label="Закрити">✕</button></div><p class="hb-sub">1× — один клік, 2× — швидкий подвійний. Спробуй усе!</p><ol></ol>';
  stage.append(hbBtn,hbCard);
  hbBtn.addEventListener('click',e=>{e.stopPropagation();hbCard.classList.contains('hide')?hbOpen():hbClose()});
  hbCard.querySelector('.hb-x').addEventListener('click',e=>{e.stopPropagation();hbClose()});
  hbCard.addEventListener('click',e=>e.stopPropagation());
  document.addEventListener('pointerdown',e=>{if(!hbCard.classList.contains('hide')&&!hbCard.contains(e.target)&&e.target!==hbBtn)hbClose()},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hbClose()});
  // show the book only inside a house / on the plaza, and only while the camera isn't in a close-up
  (function loop(){const w=hbWhere(),cam=w&&w!=='plaza'&&typeof roomCam==='function'&&roomCam();const show=!!w&&!cam;hbBtn.classList.toggle('hide',!show);
    if(!show||(hbCard.dataset.w&&hbCard.dataset.w!==w))hbClose();requestAnimationFrame(loop)})()});
