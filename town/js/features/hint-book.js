/* Hint book (22.12, owner; full-screen since 24.12): every time you enter a house or come to the tree plaza / concert stage,
   an open book fills the screen with the list of what to tap there — only WHERE to tap and how many times, not what
   happens (so colleagues still get the surprise). The key «Є» closes it and opens it again (on an English layout it's
   the same key, «'»); ✕, Esc or a tap beside the book close it too. No button in the corner any more (owner, 24.12);
   on a touch screen without a keyboard a small book stays at the bottom-left to open it again.
   The lists come from future-updates/*.md (22.12). Prefix hb/HB (one global scope). */
'use strict';
/* conditional hints: a third element = when it's shown (the hint appears only once that mechanic is available) */
const hbF=(n)=>{try{const f=window[n]||eval(n);return typeof f==='function'?f():false}catch(e){return false}};
const hbHk=()=>!!(ROOM&&ROOM.hk);
const hbBS=()=>typeof BS!=='undefined'&&!!BS.done;
const hbCC=()=>typeof CC!=='undefined'&&CC.ph!=='off'?CC.ph:false;
const HB_HINTS={
  dog:[
    ['1','ялинка в кімнаті'],
    ['1','кальян',()=>!hbHk(),0],
    ['2','кальян — поки всі курять',hbHk],
    ['1','кальян ще раз — усі розходяться',hbHk],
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
    ['2','будь-який пуфик'],
    ['1','диско-куля',()=>hbF('cxMusic')&&fxOf('qc').dark],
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
    ['2','станція ЕКО-ФЛОП',()=>typeof BO!=='undefined'&&BO.st!=='on',0],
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
    ['2','покерний стіл',()=>!hbF('aiLairOn'),0],
    ['1','червона кнопка на каміні',()=>hbF('aiLairOn')&&!(hbF('aiRise')>=0)],
    ['2','покерний стіл — повернути як було',()=>hbF('aiLairOn')&&!(hbF('aiRise')>=0)],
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
    ['1','велика ялинка',()=>hbBS(),0],
    ['1','подарунки під ялинкою'],
    ['1','мішки з кормом біля подарунків'],
    ['2','червона коробка з феєрверками'],
    ['2','великий сніговик',()=>!hbCC(),0],
    ['1','зірка-співачка',()=>hbCC()==='show'&&!CC.flag],
    ['2','зірка-співачка',()=>hbCC()==='show'&&!CC.flag],
    ['2','прапорець на сцені',()=>hbCC()==='show'&&!CC.flag],
    ['1','прапорець',()=>hbCC()==='show'&&CC.flag],
    ['1','зірка-співачка — назад до концерту',()=>hbCC()==='show'&&CC.flag],
  ],
};
const HBT={plaza:'Площа з ялинкою'};
let hbWrap,hbBook,hbTouch,hbLast=null;
function hbWhere(){if(typeof PZ!=='undefined'&&PZ.mode==='on')return'plaza';if(mode==='inside'&&cur&&HB_HINTS[cur.id])return cur.id;return null}
const hbItems=w=>HB_HINTS[w].filter(h=>{try{return !h[2]||h[2]()}catch(e){return false}});
const hbIsOpen=()=>hbWrap&&!hbWrap.classList.contains('hide');
function hbLi(n,txt,c,badge){const li=document.createElement('li'),b=document.createElement('b');b.textContent=n==='✨'?'✨':n+'×';li.append(b,' '+txt);
  if(c&&badge!==0){li.className='now';const i=document.createElement('i');i.textContent='зараз';li.append(' ',i)}return li}
function hbFill(w){const items=hbItems(w),sig=items.map(h=>h[1]).join('|');items.sort((p,q)=>((q[2]&&q[3]!==0)?1:0)-((p[2]&&p[3]!==0)?1:0));hbBook.dataset.sig=sig;   // signature before sorting, like the loop's
  hbBook.querySelector('h3').textContent=HBT[w]||TEAMN[w]||'';
  // two pages: the first one also carries the title, so it takes a few fewer lines
  const L=hbBook.querySelector('.hb-l ol'),Rr=hbBook.querySelector('.hb-r ol');L.innerHTML='';Rr.innerHTML='';
  const cut=Math.max(0,Math.ceil((items.length-3)/2));items.forEach((h,k)=>(k<cut?L:Rr).append(hbLi(...h)));
  Rr.start=cut+1;hbBook.dataset.w=w}
function hbOpen(){const w=hbWhere();if(!w)return;hbFill(w);const was=hbIsOpen();hbWrap.classList.remove('hide');
  if(!was){hbBook.querySelector('.hb-x').focus({preventScroll:true});hbBook.classList.remove('hb-pop');void hbBook.offsetWidth;hbBook.classList.add('hb-pop');
    if(typeof noise==='function')noise(.28,.05,'bandpass',2400,.9);if(typeof tone==='function'){tone(660,.07,'triangle',.025,.06);tone(990,.09,'triangle',.02,.12)}}}
function hbClose(){if(!hbIsOpen())return;hbWrap.classList.add('hide');{const b=document.getElementById(typeof PZ!=='undefined'&&PZ.mode==='on'?'pzBack':'out');if(b&&hbWrap.contains(document.activeElement))b.focus({preventScroll:true})}if(typeof noise==='function')noise(.2,.04,'bandpass',1800,.9)}
const hbCount=()=>{if(typeof gcEvent==='function')gcEvent('hint-book','Книжечка-підказка')};   // only opens by hand, not the automatic one on entry
function hbToggle(){if(hbIsOpen())hbClose();else{hbOpen();hbCount()}}
window.addEventListener('load',()=>{const stage=document.getElementById('stage');
  hbWrap=document.createElement('div');hbWrap.className='hb-wrap hide';hbWrap.setAttribute('role','dialog');hbWrap.setAttribute('aria-label','Що спробувати');
  hbWrap.innerHTML='<div class="hb-book"><button type="button" class="hb-x" aria-label="Закрити">✕</button>'+
    '<div class="hb-page hb-l"><p class="hb-kick">Що спробувати тут</p><h3></h3><p class="hb-sub"><b>1×</b> — один клік, <b>2×</b> — швидкий подвійний. Спробуй усе!</p><ol></ol></div>'+
    '<div class="hb-page hb-r"><ol></ol></div>'+
    '<p class="hb-foot"><span class="hb-keytxt">Натисни <kbd>Є</kbd>, щоб закрити книжку, і ще раз <kbd>Є</kbd>, щоб відкрити</span><span class="hb-touchtxt">Закрити — ✕; відкрити знову — 📖 унизу ліворуч</span></p></div>';
  hbBook=hbWrap.firstChild;
  hbTouch=document.createElement('button');hbTouch.type='button';hbTouch.className='hb-touch hide';hbTouch.setAttribute('aria-label','Відкрити книжку з підказками');hbTouch.textContent='📖';
  stage.append(hbWrap,hbTouch);
  hbWrap.addEventListener('pointerdown',e=>e.stopPropagation());
  hbWrap.addEventListener('click',e=>{e.stopPropagation();if(e.target===hbWrap)hbClose()});   // on click, so a tap beside the book doesn't fall through to the room
  hbBook.querySelector('.hb-x').addEventListener('click',e=>{e.stopPropagation();hbClose()});
  hbTouch.addEventListener('click',e=>{e.stopPropagation();hbOpen();hbCount()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){if(hbIsOpen()){e.preventDefault();e.stopPropagation();hbClose()}return}   // Esc closes only the book, not the house
    const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;   // typing a name in the search
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='є'||e.key==='Є'||e.code==='Quote'){const w=hbWhere();if(!w||(w!=='plaza'&&typeof roomCam==='function'&&roomCam()))return;e.preventDefault();hbToggle()}});
  const touchOnly=matchMedia('(hover:none) and (pointer:coarse)').matches;
  // opens by itself on every entry into a house / onto the plaza; hides during a camera close-up
  (function loop(){const w=hbWhere(),cam=w&&w!=='plaza'&&typeof roomCam==='function'&&roomCam(),show=!!w&&!cam;
    const key=w==='plaza'&&hbCC()==='show'?'concert':w;   // the concert starting on the plaza opens the book again
    if(key!==hbLast){hbLast=key;if(w&&!cam)hbOpen();else hbClose()}
    if(!show)hbClose();
    else if(hbIsOpen()&&T-(hbBook._t||0)>.4){hbBook._t=T;const sig=hbItems(w).map(h=>h[1]).join('|');if(sig!==hbBook.dataset.sig)hbFill(w)}
    hbTouch.classList.toggle('hide',!(touchOnly&&show&&!hbIsOpen()));
    requestAnimationFrame(loop)})()});
