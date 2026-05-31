import type { Language } from '../types/settings'

/**
 * Localised copy for the SHIPPED demo data only (sample tasks / rituals).
 * This is product-authored demonstration content, so it is adapted per
 * language. Real user-created data is never translated.
 */
export interface DemoStrings {
  closeQuarterlyReview: string
  draftSpec: string
  draftSpecDesc: string
  deepWork: string
  replyDesignThread: string
  shipLanding: string
  inboxZero: string
  sketchGrid: string
  morningPages: string
  morningPagesDesc: string
  move30: string
  eveningShutdown: string
  weeklyReview: string
  workout: string
  workoutDesc: string
}

export const demoCopy: Record<Language, DemoStrings> = {
  en: {
    closeQuarterlyReview: 'Close the quarterly review',
    draftSpec: 'Draft the DAYFRAME spec',
    draftSpecDesc: 'Define the data layer and scheduling rules.',
    deepWork: 'Deep work block',
    replyDesignThread: 'Reply to the design thread',
    shipLanding: 'Ship the landing page',
    inboxZero: 'Inbox to zero',
    sketchGrid: 'Sketch the progress grid',
    morningPages: 'Morning pages',
    morningPagesDesc: 'Three longhand sheets before anything else.',
    move30: 'Move · 30 min',
    eveningShutdown: 'Evening shutdown',
    weeklyReview: 'Weekly review',
    workout: 'Workout',
    workoutDesc: 'Strength · Monday, Wednesday, Friday.',
  },
  ru: {
    closeQuarterlyReview: 'Закрыть квартальный обзор',
    draftSpec: 'Набросать спецификацию DAYFRAME',
    draftSpecDesc: 'Определить слой данных и правила расписания.',
    deepWork: 'Глубокая работа',
    replyDesignThread: 'Ответить в дизайн-треде',
    shipLanding: 'Собрать лендинг',
    inboxZero: 'Разобрать входящие',
    sketchGrid: 'Набросать сетку прогресса',
    morningPages: 'Утренние страницы',
    morningPagesDesc: 'Три страницы от руки перед началом дня.',
    move30: 'Движение · 30 минут',
    eveningShutdown: 'Вечернее закрытие дня',
    weeklyReview: 'Недельный обзор',
    workout: 'Тренировка',
    workoutDesc: 'Силовая · понедельник, среда, пятница.',
  },
}
