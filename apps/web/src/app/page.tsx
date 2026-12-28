import ChampionshipWidget from '@/components/home/ChampionshipWidget'
import LeaderboardWidget from '@/components/home/LeaderboardWidget'
import NextMatchHero from '@/components/home/NextMatchHero'
import QuickLinks from '@/components/home/QuickLinks'
import ScoreboardHero from '@/components/home/ScoreboardHero'
import VideosSection from '@/components/home/VideosSection'
import { getServerI18n } from '@/lib/i18n/server'

export default async function Home() {
  const { t } = await getServerI18n()

  return (
    <div className="mx-auto grid max-w-7xl gap-4 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      <h1 className="sr-only">{t('Inicio')}</h1>
      <div className="min-w-0 md:col-span-2 lg:col-span-3 lg:row-start-1">
        <NextMatchHero />
      </div>
      <div className="min-w-0 md:col-span-2 lg:row-start-2">
        <ScoreboardHero />
      </div>
      <div className="min-w-0 md:col-span-2 lg:col-span-3 lg:row-start-3">
        <QuickLinks />
      </div>
      <div className="min-w-0 lg:col-start-3 lg:row-start-2">
        <ChampionshipWidget />
      </div>
      <div className="min-w-0 lg:col-start-1 lg:row-start-4">
        <LeaderboardWidget />
      </div>
      <div className="min-w-0 md:col-span-2 lg:col-start-2 lg:row-start-4">
        <VideosSection />
      </div>
    </div>
  )
}
