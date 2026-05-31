# DAYFRAME

**Live Demo:** https://dayframe.vercel.app/

**GitHub:** https://github.com/DeridDaniil/DAYFRAME

---

## English

DAYFRAME is a local-first focus system for daily tasks, rituals, focus sessions
and visible progress.

It works fully in the browser using `localStorage`. The app does not require a
backend, database, account, authentication or cloud sync.

## Русский

DAYFRAME — local-first система для ежедневных задач, ритуалов, фокус-сессий и
визуального отслеживания прогресса.

Проект полностью работает в браузере через `localStorage`. Для работы не нужен
backend, база данных, аккаунт, авторизация или облачная синхронизация.

---

## Features / Возможности

**English**

- Mobile-first responsive interface
- English and Russian UI
- Light and dark themes
- Daily tasks and focus tasks
- Daily, weekly and custom rituals
- Focus timer with presets and custom duration
- Progress grid and streak tracking
- JSON import/export
- Local browser notifications support
- Privacy and Terms pages
- Local-first data storage

**Русский**

- Mobile-first адаптивный интерфейс
- Русский и английский интерфейс
- Светлая и тёмная тема
- Ежедневные задачи и фокус-задачи
- Ежедневные, еженедельные и кастомные ритуалы
- Фокус-таймер с пресетами и настройкой времени
- Сетка прогресса и отслеживание серий выполнения
- Импорт и экспорт JSON
- Поддержка локальных браузерных уведомлений
- Страницы Privacy и Terms
- Локальное хранение данных

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Framer Motion
- i18next / react-i18next
- localStorage
- Vercel

## Local-first / Локальное хранение

**English**

DAYFRAME stores data locally in the browser. Data is not sent to a server. If
the browser storage is cleared, local data may be removed. Users can export a
JSON backup.

**Русский**

DAYFRAME хранит данные локально в браузере. Данные не отправляются на сервер.
Если очистить данные браузера, локальные данные могут быть удалены. Пользователь
может экспортировать JSON-резервную копию.

## Getting Started

```bash
npm install      # install dependencies
npm run dev      # start the dev server → http://localhost:5173
npm run build    # type-check + production build → dist/
npm run preview  # serve the production build locally
npm run lint     # type-check only (tsc --noEmit)
```

## Deployment

DAYFRAME is a static SPA deployed on **Vercel**. `vercel.json` rewrites every
path to `/index.html`, so deep links and refreshes on `/workspace`,
`/progress`, `/settings`, `/privacy` and `/terms` resolve client-side instead of
returning a 404. Any static host with an SPA fallback works the same way.

## Project status

Portfolio project / MVP — functional, self-contained and intentionally scoped:
no backend, no auth, no cloud sync, no payments, no AI, no team/social features.
