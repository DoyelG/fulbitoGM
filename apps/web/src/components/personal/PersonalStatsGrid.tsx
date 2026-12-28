'use client'

import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import type { PersonalSummary } from '@fulbito/utils'

type Props = { summary: PersonalSummary }

function streakLabel(t: TFunction, streak: PersonalSummary['streak']): string {
  if (!streak.kind) return '—'
  return streak.kind === 'win'
    ? t('{{count}} victoria', { count: streak.count })
    : t('{{count}} derrota', { count: streak.count })
}

export default function PersonalStatsGrid({ summary }: Props) {
  const { t } = useTranslation()
  const stats = [
    { label: t('Partidos'), value: summary.matches },
    { label: t('Goles'), value: summary.goals },
    { label: t('Goles por partido'), value: summary.goalsPerMatch },
    { label: t('Ganados'), value: summary.wins },
    { label: t('Empatados'), value: summary.draws },
    { label: t('Perdidos'), value: summary.losses },
    { label: t('% de victorias'), value: `${summary.winRate}%` },
    { label: t('Rendimiento medio'), value: summary.matches ? summary.avgPerformance : '—' },
    { label: t('Racha actual'), value: streakLabel(t, summary.streak) },
  ]

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {stats.map(({ label, value }) => (
        <div key={label} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <dt className="text-xs font-medium uppercase tracking-wide text-gray-700">{label}</dt>
          <dd className="mt-1 text-2xl font-black text-gray-900">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
