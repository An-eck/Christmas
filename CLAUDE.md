# Happy NY — новорічне містечко підтримки PawChamp

Над проєктом працюють дві людини, у кожної свій Claude. Спільна пам'ять живе в цьому репозиторії, а не в чатах.

Довідка про код і правила роботи (читай першою): @town/future-updates/_context-for-claude.md
Повний опис структури коду: `town/README.md`. Чек-листи будиночків: `town/future-updates/`.
Плани й нотатки (сховище Obsidian, спільне для обох): папка `Happy NY/` у корені репозиторію. Синхронізація — плагін Obsidian Git.

## Плагіни Claude для цього проєкту

Вони прописані в `.claude/settings.json`, тож Claude Code запропонує їх встановити кожній з нас.

- **Новий інтерактив або функція** (наприклад, ігровий автомат у General Support) — `/feature-dev:feature-dev`: спершу дослідити `town/js/` (rooms, features, agents), потім план, потім код.
- **Перевірка змін перед злиттям** — `/code-review:code-review` для Pull Request. Якщо пушимо напряму в `main`, перед пушем попроси агента `feature-dev:code-reviewer` переглянути diff.
- **Пам'ять проєкту** — наприкінці сесії з новими висновками `/claude-md-management:revise-claude-md`. Іноді прогоняй `claude-md-improver`, щоб цей файл і `_context-for-claude.md` не застарівали.
- **Перевірка в браузері** — Playwright (або Claude in Chrome): відкрити `town/index.html`, 0 помилок у консолі, скріншоти змінених кімнат, FPS ~60.
