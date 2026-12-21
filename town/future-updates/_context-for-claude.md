# Довідка для Claude (або будь-кого), хто продовжує роботу над містечком

Проєкт — `town/` (ця папка лежить у `town/future-updates/`) (піксельне новорічне містечко підтримки PawChamp). Сезонна штука, не постійна.
Повний опис коду й структури — у [`town/README.md`](../README.md). Тут — коротко про те, що важливо знати перед правками.

## Як влаштовано (головне)

- Звичайні `<script>`, **не** ES-модулі: сторінка має відкриватися подвійним кліком з `file://`. Порядок скриптів у `town/index.html` важливий.
- Логічне полотно 384×216, рендер 2× (`SS=2`). Малювання — `R()`, `Rh()` (півпікселі), `disc()`, `sprite()`, `shade()`.
- Кімната: перспектива з точкою сходу `VPX=192, VPY=76`; задня стіна `BX0..BX1 = 72..312`, `BY0..BY1 = 24..128`.
  Об'ємні речі на стінах: `wallBox()` / `sideBookcase()` / `wallBooks()` (бічні стіни), `depthBack()` / `backBookcase()` / `backBooks()` (задня), `wallShadow()`.
- Кожен будиночок: `ROOMDEF` у `rooms/registry.js` (фон, меблі, місця, світло, кліки).
- Персональні заняття людей — `STATIONS` (`rooms/stations.js`, частина в `rooms/houses.js`): точка, `draw`, за потреби `roam` (сам керує позицією), `via` (маршрут через точки), `pet`.
- Тимчасове «перехоплення» людини сценою — поле `e.ovr` (функція кроку) + `e.ovrDraw` (малювання). Так працюють сварка Олі й Даймона, гості на кальян, пілатес Ешлі.
- Клік по будь-якій ялинці в кімнаті — спільна функція `treeParty()` (`features/speech.js`); ялинка реєструє себе в `xmasTree()`.
- Текстові бульбашки для кількох людей одночасно — `speak(key, text, x, top, dur)` (`features/speech.js`); стара `say()` — одна на всю сторінку.
- Кліки по об'єктам кімнати — `CLICKABLES` у `features/clicks.js` або `ROOMDEF.clicks`.
- Крупний план камери в кімнаті: `ROOMDEF.cam()` повертає `[x,y,w,h,overlay]` (кадр у логічних пікселях + наскільки показати `ROOMDEF.closeup(ctx,w,h,t)` на весь екран), інакше `null`. Малює `drawInterior` у `main.js`; поки камера близько, `interaction.js` блокує кліки, а напис кімнати й пошук ховаються. Приклади: автомат у General Support (`rooms/gs-interactive.js`), вистави в Reputation (`rooms/rep-interactive.js`; `ROOMDEF.camClick` — клік під час крупного плану). У кімнатах із `camClick` під час крупного плану `speak()` показує лише бульбашки з ключем `show-…`.
- Люди обходять меблі: «сліди» меблів на підлозі — `OBST` у `rooms/registry.js` (`ROOMDEF[id].obst`), шлях — `navStep()` у `rooms/gathering.js`. Додаєш меблі на підлогу → додай їхній слід, інакше крізь них ходитимуть.

## Як ми працюємо

- **Ігрові скіли обов'язкові в кожній задачі** (правило з 19.12): `audio-design`, `game-feel`, `game-visuals`, `game-ui-ux`, `web-game-playtest` — лежать у `.claude/skills/`, коли що застосовувати — у кореневому `CLAUDE.md`.

- Правки спочатку робляться локально й перевіряються; на GitHub — лише після «ок» власниці правок.
- Перевірка: Playwright + Chrome, 0 помилок у консолі, скріншоти кімнат, FPS ~60.
- Шрифт інтерфейсу — Rubik (з 21.12, власниця просила читабельніший), і в `town.css`, і в тексті на канвасі (`Dc.font`). Pixelify Sans не повертати: кирилиця в ньому погано читається.
- Реальні бренди/логотипи не малюємо (лише текст, наприклад «PEPSI ZERO» на банці, «HOT WHEELS» на табличці), справжніх кадрів із серіалів теж. Виняток (19.12, дозвіл власниці): логотип самої PawChamp (у відкритому доступі), референс — `Happy NY/PawChamp — логотип.png`.
- Після кожного кроку оновлюй відповідний файл у `future-updates/`: `[ ]` → `[~] 🔄 в процесі` → `[x] ✅ зроблено (ДД.ММ)`.

## Файли в цій папці

| Файл | Будиночок |
|---|---|
| [`dog-experts.md`](dog-experts.md) | Dog Experts (id `dog`) |
| [`cx.md`](cx.md) | CX (id `qc`) |
| [`reputation.md`](reputation.md) | Reputation (id `rep`) |
| [`head-of-support.md`](head-of-support.md) | Head of Support, будиночок Аліни (id `head`) |
| [`other-houses.md`](other-houses.md) | General Support, AI, Managers |
| [`managers.md`](managers.md) | Managers & TL (id `mgr`) — заняття й сцени людей |
| [`general-support-clickable-ideas.md`](general-support-clickable-ideas.md) | General Support (id `gs`) — ідеї клікабельного інтер'єру |
| [`town-common.md`](town-common.md) | вулиця і спільні для всіх кімнат речі |
