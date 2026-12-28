import { ReactElement } from 'react'
import { FlatList, Pressable, RefreshControl, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { AwardPodium, ChampionshipProgress, HallOfFameEntry, SeasonChampion } from '@fulbito/utils'

import { AwardCard } from '@/components/awards/award-card'
import { ChampionsSection } from '@/components/awards/champions-section'
import { HallOfFame } from '@/components/awards/hall-of-fame'
import { BottomSheet } from '@/components/match/matchForm/bottomSheet'
import { sheetStyles } from '@/components/match/matchForm/sharedStyles'
import { styles } from '@/components/statistics/styles/statics.styles'
import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { HALL_OF_FAME, type SeasonSelection } from '@/hooks/use-annual-awards'
import { AWARD_ICONS } from '@/constants/award-icons'
import { useAppTheme } from '@/hooks/use-theme'
import { useTranslation } from 'react-i18next'

type Props = {
  podiums: AwardPodium[]
  championship: ChampionshipProgress
  seasonChampions: SeasonChampion[]
  hallOfFame: HallOfFameEntry[]
  isHallOfFame: boolean
  header: ReactElement
  refreshing: boolean
  onRefresh: () => Promise<void>
  availableYears: number[]
  selection: SeasonSelection
  onSelectSeason: (selection: SeasonSelection) => void
  onPressPlayer: (playerId: string) => void
  yearPickerOpen: boolean
  onCloseYearPicker: () => void
}

export function AwardsList({
  podiums,
  championship,
  seasonChampions,
  hallOfFame,
  isHallOfFame,
  header,
  refreshing,
  onRefresh,
  availableYears,
  selection,
  onSelectSeason,
  onPressPlayer,
  yearPickerOpen,
  onCloseYearPicker,
}: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()

  const listHeader = (
    <>
      {header}
      <ChampionsSection
        championship={championship}
        champions={seasonChampions}
        seasonYear={isHallOfFame ? null : (selection as number)}
        onPressPlayer={onPressPlayer}
      />
      {isHallOfFame && <HallOfFame entries={hallOfFame} onPressPlayer={onPressPlayer} />}
    </>
  )

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={[]}>
      <ThemedView style={styles.screen}>
        <FlatList
          data={isHallOfFame ? [] : podiums}
          keyExtractor={(item) => item.def.key}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            isHallOfFame ? undefined : (
              <ThemedText style={[styles.stateText, { color: colors.muted }]}>
                {t('Todavía no hay premios este año.')}
              </ThemedText>
            )
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} tintColor={colors.primaryText} />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={podiums.length === 0 && !isHallOfFame ? styles.emptyContent : styles.content}
          renderItem={({ item }) => (
            <AwardCard
              title={t(item.def.title)}
              subtitle={t(item.def.subtitle, item.def.subtitleValues ?? {})}
              icon={AWARD_ICONS[item.def.key]}
              accent={item.def.accent}
              winnerName={item.winner.row.name}
              winnerPhotoUrl={item.winner.row.photoUrl}
              value={item.winner.value}
              unitLabel={t(item.def.unitLabel)}
              runnersUp={item.runnersUp}
              onPress={() => onPressPlayer(item.winner.row.id)}
              onPressPlayer={onPressPlayer}
            />
          )}
        />
      </ThemedView>

      <BottomSheet
        visible={yearPickerOpen}
        title={t('Elegí la temporada')}
        onConfirm={onCloseYearPicker}
        containerStyle={styles.yearSheet}
      >
        <ScrollView>
          {availableYears.map((y) => {
            const selected = y === selection
            return (
              <Pressable
                key={y}
                style={[sheetStyles.option, { borderBottomColor: colors.border }]}
                onPress={() => {
                  onSelectSeason(y)
                  onCloseYearPicker()
                }}
                accessibilityRole="button"
                accessibilityLabel={t('Temporada {{season}}', { season: y })}
                accessibilityState={{ selected }}
              >
                <ThemedText style={[sheetStyles.optionText, { color: colors.text }]}>
                  {t('Temporada {{season}}', { season: y }).toUpperCase()}
                </ThemedText>
                {selected && <ThemedText style={[sheetStyles.checkMark, { color: colors.primaryText }]}>✓</ThemedText>}
              </Pressable>
            )
          })}

          <Pressable
            style={[sheetStyles.option, { borderBottomWidth: 0 }]}
            onPress={() => {
              onSelectSeason(HALL_OF_FAME)
              onCloseYearPicker()
            }}
            accessibilityRole="button"
            accessibilityLabel="Hall of Fame"
            accessibilityState={{ selected: isHallOfFame }}
          >
            <ThemedText style={[sheetStyles.optionText, { color: colors.text }]}>🏆 HALL OF FAME</ThemedText>
            {isHallOfFame && <ThemedText style={[sheetStyles.checkMark, { color: colors.primaryText }]}>✓</ThemedText>}
          </Pressable>
        </ScrollView>
      </BottomSheet>
    </SafeAreaView>
  )
}
