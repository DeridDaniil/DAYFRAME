# DAYFRAME

A mobile-first, **local-first** system for focus, daily rituals and visible progress.

DAYFRAME frames a single day on one quiet surface — today's actions, repeating
rituals, a focus timer and a progress map — and keeps every byte of it in your
browser. No account, no server, no sync.

It is built around a strict black typographic design system: Midnight Void
canvas (`#000000`), Ghost Sand ink (`#e7ded1`), hairline rules, ghost controls,
zero radius, zero shadow, no colour. Hierarchy is carried by typography, space
and the square-mark motif (□ / ■), not by dashboard chrome. A warm-paper light
theme is the same system inverted, never a white SaaS skin.

**Live demo:** _add after deployment_

---

## Feature highlights

- 🗂 **Local-first** — all data in `localStorage`; no backend, no account, no cloud
- ⏱ **Focus timer** — 25 / 45 / 60 presets or any 1–240 min, edited right on the clock
- 🔁 **Daily rituals** — daily / weekly / custom-weekday, with quiet streaks
- ▦ **Progress tracking** — days as square marks, completion %, streaks, analytics
- ⇅ **Import / export** — validated local JSON backup
- 🌐 **EN / RU** — adapted (not literal) bilingual UI
- ◐ **Light / dark** — two distinct adaptations of one strict system
- ▢ **Mobile-first** — designed for the phone, scaled up — never a shrunk desktop

## Overview

| Surface      | What it does                                                        |
| ------------ | ------------------------------------------------------------------- |
| `/`          | Landing — typographic product story with an animated system visual  |
| `/workspace` | Today — summary, quick add, tasks, rituals, focus timer, mini map   |
| `/progress`  | Completion, streaks, 14/30-day grid, per-ritual progress, analytics |
| `/settings`  | Language, theme, workspace name, density, data, notifications       |
| `/privacy`   | Local-first privacy notes (bilingual)                               |
| `/terms`     | Terms (bilingual)                                                   |
| `*`          | Not-found surface                                                   |

## Features

- **Tasks** — create, edit, complete, delete; per-field validation (title required, ≤ 80 chars; description ≤ 280)
- **Focus tasks** — a focus-typed task carries a duration (1–240 min) shown in the row; **START** launches the timer linked to that task
- **Focus timer** — presets **25 / 45 / 60** plus a directly-editable clock (drag / chevrons / arrow keys); start · pause · resume · reset; survives reload
- **Rituals** — daily / weekly / custom (selected weekdays); a custom ritual requires at least one weekday
- **Progress** — today & week completion, current / best streaks, days framed, 14-day (mobile) / 30-day (desktop) grid, per-ritual rails, basic analytics
- **Native time input** for task times — system validation, mobile time keyboard, accessibility
- **Settings** — interface (language / theme), workspace name, density (spacious / compact), data, notifications, legal
- **Import / export JSON** — local backup, validated on import (invalid files never overwrite)
- **Local notifications support** — browser Notification API only (no server push)
- **Empty states** — minimal, typographic guidance for an empty workspace / rituals / progress
- **Quiet motion** — counting metrics, staggered grids, reveals — all honour `prefers-reduced-motion`

## Tech stack

React · TypeScript · Vite · Tailwind CSS v4 · React Router · Framer Motion ·
i18next / react-i18next · browser `localStorage`. No external state library —
a single React context over the storage layer.

## Local-first architecture

DAYFRAME stores **all** data in the browser's `localStorage` under one key
(`dayframe.store`). There is **no backend, no database and no cloud sync** —
your tasks, rituals, settings and progress never leave your device.

- A single typed store (`tasks`, `rituals`, `settings`, `timer`, `schemaVersion`) is the source of truth.
- Every mutation persists immediately; the focus timer ticks are saved so a reload resumes.
- Import validates the file shape before touching live data; a bad file is rejected and your data is kept.
- Export writes a pretty-printed JSON backup you can move between browsers.

> The only external request the app makes is to Google Fonts for typography.
> No user data is ever sent anywhere. See `/privacy` and `/terms` for details.

## Internationalization & theme

- **EN / RU**, powered by `i18next` with bundled resources (no route-based locales). The switcher lives in the header on every breakpoint; the choice is stored and restored. Dates and weekdays are localised via `Intl`. User-created data is never translated.
- **Light / dark** are two distinct adaptations of the same strict system, resolved from `prefers-color-scheme` on a clean first run and applied **before paint** to avoid a flash.

## Screenshots

> Add captures of `/`, `/workspace`, `/progress` (dark + light) here before release.

```
docs/
  landing.png      workspace.png      progress.png
  workspace-light.png                 settings.png
```

## Getting started

```bash
git clone <your-repo-url> dayframe
cd dayframe
npm install
```

### Run locally

```bash
npm run dev      # dev server → http://localhost:5173
```

### Build

```bash
npm run lint     # type-check only (tsc --noEmit)
npm run build    # type-check + production build → dist/
npm run preview  # serve the production build locally
```

## Deploy to Vercel

DAYFRAME is a static SPA — no server runtime required.

1. Push the repository to GitHub.
2. In Vercel, **New Project → Import** the repo.
3. Framework preset **Vite** (auto-detected). Build command `npm run build`, output `dist`.
4. Deploy.

`vercel.json` rewrites every path to `/index.html`, so deep links and refreshes
on `/workspace`, `/progress`, `/settings`, `/privacy`, `/terms` resolve
client-side instead of returning a 404. Any static host with an SPA fallback
works the same way.

## Project status

**v1.0.0** — a functional, self-contained portfolio project / MVP, intentionally
scoped. See [`QA_CHECKLIST.md`](./QA_CHECKLIST.md) for the pre-deploy verification list.

## Scope (intentionally out)

No backend · no auth · no cloud sync · no analytics services · no push
notifications · no AI · no payments · no team / social features · no
projects/tags · no charts library.
