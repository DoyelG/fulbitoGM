'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { computeSeasonStatRows, onlyFinalMatches, rankStatRows } from '@fulbito/utils'
import { useMatchStore } from '@/store/useMatchStore'
import { usePlayerStore } from '@/store/usePlayerStore'
import { useHomeStatus } from '@/hooks/use-home-status'
import LeaderboardList from './LeaderboardList'
import LeaderboardTabs from './LeaderboardTabs'
import WidgetCard from './WidgetCard'
import WidgetError from './WidgetError'
import WidgetSkeleton from './WidgetSkeleton'

type Stat = 'goals' | 'mvps'

const LIMIT = 5
const ID = 'leaderboard'

const STATS = {
  goals: {
    label: 'Goleadores',
    pillClass: 'bg-orange-100 text-orange-800',
    featuredClass: 'from-orange-50 to-orange-100',
    valueClass: 'text-orange-700',
    featuredLabel: 'Goleador de la temporada',
    emptyText: 'Todavía no hay goles esta temporada.',
  },
  mvps: {
    label: 'MVPs',
    pillClass: 'bg-primary/10 text-primary',
    featuredClass: 'from-primary/5 to-primary/10',
    valueClass: 'text-primary',
    featuredLabel: 'Más MVPs de la temporada',
    emptyText: 'Todavía no hay MVPs esta temporada.',
  },
}

const STAT_KEYS = Object.keys(STATS) as Stat[]

export default function LeaderboardWidget() {
  const { t } = useTranslation()
  const players = usePlayerStore((s) => s.players)
  const matches = useMatchStore((s) => s.matches)
  const { status, retry } = useHomeStatus()
  const [active, setActive] = useState<Stat>('goals')
  const season = new Date().getFullYear()
  const rows = useMemo(
    () => computeSeasonStatRows(players, onlyFinalMatches(matches), season),
    [players, matches, season],
  )
  const entries = useMemo(() => rankStatRows(rows, active, LIMIT), [rows, active])
  const config = STATS[active]
  const tabs = STAT_KEYS.map((key) => ({ key, label: t(STATS[key].label) }))
  const unit = (value: number) => (active === 'goals' ? t('gol', { count: value }) : t('MVP', { count: value }))

  return (
    <WidgetCard
      id={ID}
      emoji="⚽"
      tone="secondary"
      title={t('Goleadores y MVPs')}
      href="/statistics"
      linkLabel={t('Ver estadísticas')}
      busy={status === 'loading'}
    >
      {status === 'loading' && <WidgetSkeleton rows={5} />}
      {status === 'error' && <WidgetError onRetry={retry} />}
      {status === 'ready' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <LeaderboardTabs idPrefix={ID} tabs={tabs} active={active} onChange={setActive} />
            <p className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
              {t('Temporada {{season}}', { season })}
            </p>
          </div>
          <div
            role="tabpanel"
            id={`${ID}-panel`}
            aria-labelledby={`${ID}-tab-${active}`}
            tabIndex={0}
            className="rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <LeaderboardList
              entries={entries}
              unit={unit}
              pillClass={config.pillClass}
              featuredClass={config.featuredClass}
              valueClass={config.valueClass}
              featuredLabel={t(config.featuredLabel)}
              emptyText={t(config.emptyText)}
            />
          </div>
        </div>
      )}
    </WidgetCard>
  )
}
