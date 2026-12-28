import {
  DEFAULT_MATCH_FILTERS,
  filterMatches,
  getMatchYears,
  onlyFinalMatches,
  type MatchFilters,
} from '@fulbito/utils'
import { useNavigation, useRouter } from 'expo-router'
import { useLayoutEffect, useMemo, useState } from 'react'
import { FlatList, Pressable, RefreshControl, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { AwardsList } from '@/components/awards/awards-list'
import { styles } from '@/components/statistics/styles/statics.styles'

import { StatFilterTabs } from '@/components/statistics/stat-filter-tabs'
import { StatPlayerCard } from '@/components/statistics/stat-player-card'
import type { PlayerStatusFilter } from '@/components/statistics/stat-status-filter'
import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import EmptyState from '@/components/ui/empty-state/empty-state'
import { useAnnualAwards } from '@/hooks/use-annual-awards'
import { usePlayersData } from '@/hooks/use-players-data'
import { usePlayerStatistics } from '@/hooks/use-player-statistics'
import { useAppTheme } from '@/hooks/use-theme'
import { StatFilters } from '@/components/statistics/stat-filters'
import { useTranslation } from 'react-i18next'

type StatsView = 'ranking' | 'awards'

export default function StatisticsScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const navigation = useNavigation()
  const { colors } = useAppTheme()
  const selectedViewColor = colors.primaryText
  const [view, setView] = useState<StatsView>('ranking')
  const [yearPickerOpen, setYearPickerOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<PlayerStatusFilter>('all')
  const { players, matches, loading, refreshing, error, refresh, reload } = usePlayersData()
  const [filters, setFilters] = useState<MatchFilters>(DEFAULT_MATCH_FILTERS)
  const filteredMatches = useMemo(() => filterMatches(matches, filters), [matches, filters])
  const matchYears = useMemo(() => getMatchYears(onlyFinalMatches(matches)), [matches])

  const { activeTab, setActiveTab, sortedStats, inactiveIds, activeStats, inactiveStats } = usePlayerStatistics(
    players,
    filteredMatches,
  )
  const {
    selection,
    isHallOfFame,
    availableYears,
    onSelectSeason,
    podiums,
    seasonChampions,
    hallOfFame,
    championship,
  } = useAnnualAwards(players, matches)

  const clearFilters = () => {
    setFilters(DEFAULT_MATCH_FILTERS)
    setStatusFilter('all')
  }

  const filteredStats =
    statusFilter === 'active' ? activeStats : statusFilter === 'inactive' ? inactiveStats : sortedStats

  const emptyMessage =
    statusFilter === 'active'
      ? t('No hay estadísticas de jugadores activos.')
      : statusFilter === 'inactive'
        ? t('No hay estadísticas de jugadores inactivos.')
        : t('Todavía no hay partidos jugados.')

  useLayoutEffect(() => {
    navigation.setOptions({
      title: t('Estadísticas'),
    })
  }, [navigation, t])

  const header = useMemo(
    () => (
      <>
        <View style={styles.viewSwitch}>
          {(['ranking', 'awards'] as const).map((key) => {
            const selected = view === key
            return (
              <Pressable
                key={key}
                onPress={() => setView(key)}
                style={[styles.viewTab, { borderColor: selected ? selectedViewColor : colors.chipBorder }]}
              >
                <ThemedText style={[styles.viewTabText, { color: selected ? selectedViewColor : colors.muted }]}>
                  {key === 'ranking' ? t('RANKING') : t('PREMIOS')}
                </ThemedText>
              </Pressable>
            )
          })}
        </View>
        {view === 'ranking' ? (
          <StatFilterTabs
            activeTab={activeTab}
            onChange={setActiveTab}
            leading={
              <StatFilters
                playerStatus={statusFilter}
                onPlayerStatusChange={setStatusFilter}
                filters={filters}
                onFiltersChange={setFilters}
                years={matchYears}
                onClear={clearFilters}
              />
            }
          />
        ) : (
          <Pressable
            onPress={() => setYearPickerOpen(true)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={isHallOfFame ? 'Hall of Fame' : t('Temporada {{season}}', { season: selection })}
            accessibilityHint={t('Abre la lista de temporadas para elegir otra')}
            style={[styles.yearBadge, { backgroundColor: colors.secondary }]}
          >
            <ThemedText style={styles.yearBadgeText}>
              {isHallOfFame
                ? '🏆 HALL OF FAME ▾'
                : `${t('Temporada {{season}}', { season: selection }).toUpperCase()} ▾`}
            </ThemedText>
          </Pressable>
        )}
      </>
    ),
    [
      view,
      activeTab,
      setActiveTab,
      statusFilter,
      selectedViewColor,
      colors.chipBorder,
      colors.muted,
      colors.secondary,
      selection,
      isHallOfFame,
      filters,
      matchYears,
      t,
    ],
  )

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={[]}>
        <ThemedView style={styles.screen}>
          {header}
          <ThemedText style={[styles.stateText, { color: colors.muted }]}>{t('Cargando estadísticas...')}</ThemedText>
        </ThemedView>
      </SafeAreaView>
    )
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={[]}>
        <ThemedView style={styles.screen}>
          {header}
          <ThemedText style={styles.errorText}>{error}</ThemedText>
          <ThemedText onPress={() => void reload()} style={[styles.retryText, { color: colors.primaryText }]}>
            {t('Reintentar')}
          </ThemedText>
        </ThemedView>
      </SafeAreaView>
    )
  }

  if (view === 'awards') {
    return (
      <AwardsList
        podiums={podiums}
        championship={championship}
        seasonChampions={seasonChampions}
        hallOfFame={hallOfFame}
        isHallOfFame={isHallOfFame}
        header={header}
        refreshing={refreshing}
        onRefresh={refresh}
        availableYears={availableYears}
        selection={selection}
        onSelectSeason={onSelectSeason}
        onPressPlayer={(playerId) => router.push(`/(tabs)/players/${playerId}`)}
        yearPickerOpen={yearPickerOpen}
        onCloseYearPicker={() => setYearPickerOpen(false)}
      />
    )
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={[]}>
      <ThemedView style={styles.screen}>
        <FlatList
          data={filteredStats}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <EmptyState icon="bar-chart-2" title={t('Sin estadísticas')} description={emptyMessage} />
            </View>
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={colors.primaryText} />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={filteredStats.length === 0 ? styles.emptyContent : styles.content}
          renderItem={({ item, index }) => (
            <StatPlayerCard
              stat={item}
              rank={index + 1}
              activeTab={activeTab}
              inactive={inactiveIds.has(item.id)}
              onPress={() => router.push(`/(tabs)/players/${item.id}`)}
            />
          )}
        />
      </ThemedView>
    </SafeAreaView>
  )
}
