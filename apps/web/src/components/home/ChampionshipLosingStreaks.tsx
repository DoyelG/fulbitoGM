import { useTranslation } from 'react-i18next'
import type { StreakLeader } from '@fulbito/utils'
import ChampionshipTrack from './ChampionshipTrack'
import PlayerAvatar from './PlayerAvatar'

export default function ChampionshipLosingStreaks({ streaks }: { streaks: StreakLeader[] }) {
  const { t } = useTranslation()
  if (streaks.length === 0) return null
  return (
    <div className="border-t border-gray-100 pt-3">
      <h3 className="mb-2 text-xs font-bold tracking-wider text-gray-600 uppercase">{t('Las rachas negativas')}</h3>
      <ul className="space-y-1.5">
        {streaks.map(({ playerId, playerName, playerPhotoUrl, count }) => (
          <li key={playerId} className="flex items-center gap-3">
            <PlayerAvatar name={playerName} photoUrl={playerPhotoUrl} />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate font-medium text-gray-900">{playerName}</span>
                <span className="shrink-0 text-xs font-semibold text-orange-800">
                  {t('{{count}} derrota', { count })}
                </span>
              </div>
              <ChampionshipTrack
                streak={count}
                label={t('{{playerName}}: {{count}} derrota seguida', { playerName, count })}
                size="sm"
                tone="loss"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
