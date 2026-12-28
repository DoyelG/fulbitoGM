import type { PitchPosition } from '@fulbito/types'
import Link from 'next/link'
import { FiArrowUpRight } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

export type PitchTooltipData = {
  name: string
  position?: string
  teamLabel: string
  isMvp: boolean
  tournament?: { matches: number; goals: number; mvps: number }
  match?: { goals: number; performance: number }
}

type Props = { id: string; data: PitchTooltipData; spot: PitchPosition; open: boolean; href: string }

const LABEL = 'text-[10px] leading-[14px] font-bold tracking-wider text-gray-500 uppercase'

function placementClass({ x, y }: PitchPosition): string {
  const mobileVertical = x < 50 ? 'top-full mt-2' : 'bottom-full mb-2'
  const mobileSide = y < 25 ? 'left-0' : y > 75 ? 'right-0' : 'left-1/2 -translate-x-1/2'
  const desktopVertical =
    y < 50 ? 'sm:top-full sm:bottom-auto sm:mt-2 sm:mb-0' : 'sm:bottom-full sm:top-auto sm:mb-2 sm:mt-0'
  const desktopSide =
    x < 15
      ? 'sm:left-0 sm:right-auto sm:translate-x-0'
      : x > 85
        ? 'sm:right-0 sm:left-auto sm:translate-x-0'
        : 'sm:left-1/2 sm:right-auto sm:-translate-x-1/2'
  return `${mobileVertical} ${mobileSide} ${desktopVertical} ${desktopSide}`
}

export default function PitchTooltip({ id, data, spot, open, href }: Props) {
  const { t } = useTranslation()
  const { name, tournament, match } = data
  const matchGoals = match?.goals ?? 0
  const performance = match?.performance ?? 0
  const goalsText = (goals: number) => t('{{count}} gol', { count: goals })
  const matchesText = (matches: number) => t('{{count}} partido', { count: matches })
  const subtitle =
    [data.position, data.teamLabel].filter(Boolean).join(' · ') + (data.isMvp ? ` · ${t('MVP del partido')}` : '')
  return (
    <span
      id={id}
      role="tooltip"
      className={`absolute z-30 flex before:absolute before:inset-x-0 before:-inset-y-2 before:-z-10 before:content-[''] w-max max-w-60 flex-col gap-0.5 rounded-xl bg-white px-3 py-2.5 text-left text-xs leading-4 text-gray-900 shadow-lg transition-opacity duration-150 ${open ? 'pointer-events-auto visible opacity-100' : 'pointer-events-none invisible opacity-0'} ${placementClass(spot)}`}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="text-sm font-bold">{name}</span>
        <Link
          href={href}
          aria-label={t('Ver ficha de {{name}}', { name })}
          title={t('Ver ficha')}
          className="-mt-1 -mr-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
        >
          <FiArrowUpRight aria-hidden size={16} />
        </Link>
      </span>
      <span className="text-gray-600">{subtitle}</span>
      {tournament && (
        <>
          <span className={`mt-1 ${LABEL}`}>{t('En el torneo')}</span>
          <span className="font-semibold">
            {matchesText(tournament.matches)} · {goalsText(tournament.goals)} · {tournament.mvps} MVP
          </span>
        </>
      )}
      {match && (
        <>
          <span aria-hidden className="mt-1 border-t border-gray-200" />
          <span className={`mt-1 ${LABEL}`}>{t('Este partido')}</span>
          <span className="font-semibold">
            ⚽ {matchGoals === 0 ? t('sin goles') : t('{{count}} gol', { count: matchGoals })} · ⭐{' '}
            {t('{{performance}} de rendimiento', { performance })}
          </span>
        </>
      )}
    </span>
  )
}
