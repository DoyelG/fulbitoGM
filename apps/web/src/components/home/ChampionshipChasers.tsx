import { useTranslation } from 'react-i18next'
import { CHAMPIONSHIP_THRESHOLD, type StreakLeader } from '@fulbito/utils'
import ChampionshipTrack from './ChampionshipTrack'
import PlayerAvatar from './PlayerAvatar'

export default function ChampionshipChasers({ chasers }: { chasers: StreakLeader[] }) {
  const { t } = useTranslation()
  if (chasers.length === 0) return null
  return (
    <div className="border-t border-gray-100 pt-3">
      <h3 className="mb-2 text-xs font-bold tracking-wider text-gray-600 uppercase">{t('Lo persiguen')}</h3>
      <ul className="space-y-1.5">
        {chasers.map(({ playerId, playerName, playerPhotoUrl, count }) => {
          const shown = Math.min(count, CHAMPIONSHIP_THRESHOLD)
          return (
            <li key={playerId} className="flex items-center gap-3">
              <PlayerAvatar name={playerName} photoUrl={playerPhotoUrl} />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-medium text-gray-900">{playerName}</span>
                  <span className="shrink-0 text-xs font-semibold text-gray-600">
                    {t('{{count}} seguida', { count })}
                  </span>
                </div>
                <ChampionshipTrack
                  streak={count}
                  label={t('{{playerName}}: {{shown}} de {{CHAMPIONSHIP_THRESHOLD}} victorias', {
                    playerName,
                    shown,
                    CHAMPIONSHIP_THRESHOLD,
                  })}
                  size="sm"
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
