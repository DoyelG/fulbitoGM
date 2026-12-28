import Link from 'next/link'
import { ChartBarIcon, ClockIcon, RectangleStackIcon, TrophyIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { getServerI18n } from '@/lib/i18n/server'

const LINKS = [
  { href: '/tournaments', label: 'Mis torneos', Icon: RectangleStackIcon },
  { href: '/players', label: 'Jugadores', Icon: UserGroupIcon },
  { href: '/statistics', label: 'Estadísticas', Icon: ChartBarIcon },
  { href: '/history', label: 'Historial', Icon: ClockIcon },
  { href: '/awards', label: 'Premios', Icon: TrophyIcon },
]

export default async function QuickLinks() {
  const { t } = await getServerI18n()

  return (
    <nav aria-label={t('Accesos rápidos')}>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {LINKS.map(({ href, label, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex min-h-12 items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2 font-semibold text-gray-900 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon aria-hidden className="h-5 w-5" />
              </span>
              {t(label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
