import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LandingHeader, PageShell } from '../components/layout'
import HeroVisual from '../components/landing/HeroVisual'
import Reveal from '../components/ui/Reveal'
import {
  GhostButton,
  Divider,
  SectionLabel,
  ProgressSquares,
  MetricBlock,
  SquareMark,
  type SquareState,
} from '../components/ui'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
}

const previewWeek: SquareState[] = ['done', 'done', 'open', 'done', 'done', 'open', 'active']

const fortnight: SquareState[] = [
  'done', 'done', 'open', 'done', 'done', 'done', 'open',
  'done', 'done', 'done', 'open', 'done', 'done', 'active',
]

// Sample rituals for the landing visual — localised demo content.
const ritualRows: {
  titleKey: string
  freqKey: string
  metaKey: string
  week: SquareState[]
}[] = [
  {
    titleKey: 'landing.sampleMorningPages',
    freqKey: 'forms.daily',
    metaKey: 'daysMeta',
    week: ['done', 'done', 'done', 'done', 'open', 'done', 'active'],
  },
  {
    titleKey: 'landing.sampleWeeklyReview',
    freqKey: 'forms.weekly',
    metaKey: 'landing.ritualDoneThisWeek',
    week: ['open', 'open', 'done', 'open', 'open', 'open', 'active'],
  },
  {
    titleKey: 'landing.sampleWorkout',
    freqKey: 'forms.custom',
    metaKey: 'landing.ritualDays',
    week: ['done', 'open', 'done', 'open', 'done', 'open', 'active'],
  },
]

export default function LandingPage() {
  const { t } = useTranslation()

  const previewItems: { s: SquareState; text: string }[] = [
    { s: 'done', text: t('landing.previewItem1') },
    { s: 'done', text: t('landing.previewItem2') },
    { s: 'active', text: t('landing.previewItem3') },
    { s: 'open', text: t('landing.previewItem4') },
  ]

  const ideaColumns = [
    { k: t('landing.ideaFocus'), d: t('landing.ideaFocusBody') },
    { k: t('landing.ideaRituals'), d: t('landing.ideaRitualsBody') },
    { k: t('landing.ideaProgress'), d: t('landing.ideaProgressBody') },
  ]

  return (
    <PageShell width="wide">
      <LandingHeader />

      {/* ---- HERO ---------------------------------------------------- */}
      <section className="relative pt-8 pb-16 md:pt-12 lg:pt-16 md:pb-24">
        <motion.div
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.1, delayChildren: 0.1 }}
        >
          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-between gap-4 border-b border-[var(--ink-15)] pb-4"
          >
            <SectionLabel index="01">{t('landing.eyebrow')}</SectionLabel>
            <span className="hidden sm:block type-label text-[var(--ink-50)]">
              {t('landing.meta')}
            </span>
          </motion.div>

          <div className="mt-10 lg:mt-12 lg:grid lg:grid-cols-[1fr_minmax(300px,420px)] lg:items-center lg:gap-12">
            <div>
              <motion.h1
                variants={fadeUp}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="type-display select-none"
              >
                <span className="block">DAY</span>
                <span className="block text-[var(--ink-50)]">FRAME</span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 max-w-[40ch] text-[17px] md:text-[20px] leading-relaxed text-[var(--ink-70)]"
              >
                {t('landing.subtitle')}
              </motion.p>

              <motion.div
                variants={fadeUp}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="mt-10"
              >
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <GhostButton to="/workspace" size="lg" block className="sm:w-auto">
                    {t('landing.ctaOpen')}
                  </GhostButton>
                  <GhostButton to="/progress" size="lg" block className="sm:w-auto">
                    {t('landing.ctaProgress')}
                  </GhostButton>
                </div>
                <span className="mt-6 block type-label text-[var(--ink-50)]">
                  {t('landing.tagline')}
                </span>
              </motion.div>
            </div>

            {/* Desktop hero accent — balances the composition */}
            <div className="hidden lg:block">
              <HeroVisual />
            </div>
          </div>
        </motion.div>
      </section>

      <Divider tone="soft" />

      {/* ---- INTERFACE PREVIEW -------------------------------------- */}
      <section id="system" className="py-16 md:py-24">
        <SectionLabel index="02">{t('landing.interfaceLabel')}</SectionLabel>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="type-heading-sm max-w-[18ch]">
              {t('landing.interfaceTitle')}
            </h2>
            <p className="mt-5 max-w-[42ch] text-[15px] leading-relaxed text-[var(--ink-70)]">
              {t('landing.interfaceBody')}
            </p>
          </div>

          <div className="df-panel border border-[var(--ink-30)] p-5 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="type-label text-[var(--ink-50)]">
                {t('landing.previewToday')}
              </span>
              <span className="type-label text-[var(--ink-50)]">
                {t('landing.previewActions')}
              </span>
            </div>
            <Divider className="my-5" />
            <ul className="space-y-4">
              {previewItems.map((row) => (
                <li key={row.text} className="flex items-center gap-4">
                  <SquareMark state={row.s} size={13} />
                  <span
                    className={
                      'text-[15px] ' +
                      (row.s === 'done'
                        ? 'text-[var(--ink-50)] line-through'
                        : 'text-[var(--ink-100)]')
                    }
                  >
                    {row.text}
                  </span>
                </li>
              ))}
            </ul>
            <Divider className="my-5" />
            <div className="flex items-center justify-between">
              <span className="type-label text-[var(--ink-50)]">
                {t('landing.ritualMap')}
              </span>
              <ProgressSquares states={previewWeek} size={13} />
            </div>
          </div>
        </div>
      </section>

      <Divider tone="soft" />

      {/* ---- PRODUCT IDEA ------------------------------------------- */}
      <section className="py-16 md:py-24">
        <SectionLabel index="03">{t('landing.ideaLabel')}</SectionLabel>
        <div className="mt-10 grid gap-px sm:grid-cols-3 bg-[var(--ink-15)] border border-[var(--ink-15)]">
          {ideaColumns.map((col, i) => (
            <div key={col.k} className="df-panel p-6 sm:p-8">
              <SectionLabel index={`0${i + 1}`}>{col.k}</SectionLabel>
              <p className="mt-5 text-[15px] leading-relaxed text-[var(--ink-70)]">
                {col.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Divider tone="soft" />

      {/* ---- RITUAL SYSTEM ------------------------------------------ */}
      <section id="rituals" className="py-16 md:py-24">
        <SectionLabel index="04">{t('landing.ritualSystemLabel')}</SectionLabel>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="type-heading-sm max-w-[16ch]">
              {t('landing.ritualSystemTitle')}
            </h2>
            <p className="mt-5 max-w-[42ch] text-[15px] leading-relaxed text-[var(--ink-70)]">
              {t('landing.ritualSystemBody')}
            </p>
          </div>

          <div className="df-panel border border-[var(--ink-30)] divide-y divide-[var(--ink-15)]">
            {ritualRows.map((r) => (
              <div key={r.titleKey} className="p-5 sm:p-6">
                <div className="flex items-center gap-4">
                  <SquareMark state="done" size={13} />
                  <span className="flex-1 text-[15px] text-[var(--ink-100)]">
                    {t(r.titleKey)}
                  </span>
                  <span className="type-label text-[var(--ink-50)]">
                    {t(r.freqKey)}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <ProgressSquares states={r.week} size={12} gap={6} />
                  <span className="type-label text-[var(--ink-50)]">
                    {r.metaKey === 'daysMeta'
                      ? `12 ${t('workspace.days')}`
                      : t(r.metaKey)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Divider tone="soft" />

      {/* ---- PROGRESS PREVIEW --------------------------------------- */}
      <section className="py-16 md:py-24">
        <SectionLabel index="05">{t('landing.progressLabel')}</SectionLabel>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:items-center">
          <div>
            <h2 className="type-heading max-w-[14ch]">
              {t('landing.progressTitle')}
            </h2>
            <p className="mt-6 max-w-[42ch] text-[15px] leading-relaxed text-[var(--ink-70)]">
              {t('landing.progressBody')}
            </p>
            <div className="mt-8 flex gap-12 sm:gap-16">
              <MetricBlock value={71} suffix="%" label={t('landing.avgDay')} />
              <MetricBlock value={12} label={t('landing.dayStreak')} />
            </div>
          </div>

          <div className="df-panel border border-[var(--ink-30)] p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <span className="type-label text-[var(--ink-50)]">
                {t('landing.mapLabel')}
              </span>
              <span className="type-label text-[var(--ink-50)]">
                {t('landing.month')}
              </span>
            </div>
            <Divider className="my-5" />
            <ProgressSquares states={fortnight} size={18} gap={9} wrap />
            <Divider className="my-5" />
            <div className="flex flex-wrap items-center gap-5 type-label text-[var(--ink-50)]">
              <span className="flex items-center gap-2">
                <SquareMark state="done" /> {t('landing.closed')}
              </span>
              <span className="flex items-center gap-2">
                <SquareMark state="active" /> {t('landing.todayLegend')}
              </span>
              <span className="flex items-center gap-2">
                <SquareMark state="open" /> {t('landing.openLegend')}
              </span>
            </div>
          </div>
        </div>
      </section>

      <Divider tone="soft" />

      {/* ---- LOCAL-FIRST -------------------------------------------- */}
      <section className="py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:items-center">
          <div>
            <SectionLabel index="06">{t('landing.localFirstLabel')}</SectionLabel>
            <h2 className="type-heading mt-6 max-w-[16ch]">
              {t('landing.localFirstTitle')}
            </h2>
            <p className="mt-6 max-w-[44ch] text-[15px] leading-relaxed text-[var(--ink-70)]">
              {t('landing.localFirstBody')}
            </p>
          </div>
          <div className="flex gap-12 sm:gap-16">
            <MetricBlock value={0} pad label={t('landing.accountsRequired')} />
            <MetricBlock value={100} suffix="%" label={t('landing.onYourDevice')} />
          </div>
        </div>
      </section>

      <Divider tone="soft" />

      {/* ---- FINAL CTA ---------------------------------------------- */}
      <Reveal as="section" className="py-20 md:py-32">
        <div className="flex flex-col items-start gap-8">
          <SectionLabel index="07">{t('landing.finalLabel')}</SectionLabel>
          <h2 className="type-display text-[clamp(2.5rem,9vw+1rem,5rem)] leading-[0.9]">
            {t('landing.finalLine1')}
            <br />
            {t('landing.finalLine2')}
          </h2>
          <GhostButton to="/workspace" size="lg" block className="sm:w-auto">
            {t('landing.ctaOpen')}
          </GhostButton>
        </div>
      </Reveal>

      {/* ---- FOOTER -------------------------------------------------- */}
      <footer className="py-10 border-t border-[var(--ink-15)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono uppercase tracking-[0.32em] text-[12px]">
            DAYFRAME
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/privacy"
              className="type-label text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)] transition-colors"
            >
              {t('landing.footerPrivacy')}
            </Link>
            <Link
              to="/terms"
              className="type-label text-[var(--ink-50)] hover:text-[var(--color-ghost-sand)] transition-colors"
            >
              {t('landing.footerTerms')}
            </Link>
            <span className="type-label text-[var(--ink-50)]">
              {t('landing.footerTag')} · {new Date().getFullYear()}
            </span>
          </div>
        </div>
      </footer>
    </PageShell>
  )
}
