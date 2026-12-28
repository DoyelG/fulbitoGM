import { Feather } from '@expo/vector-icons'
import type { Player } from '@fulbito/types'
import { calculateAllCurrentStreaks } from '@fulbito/utils'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { Alert, FlatList, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { PlayerCard } from '@/components/players/player-card'
import { PlayersError } from '@/components/players/players-error'
import { PlayersListHeader } from '@/components/players/players-list-header'
import { PlayersLoading } from '@/components/players/players-loading'
import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import EmptyState from '@/components/ui/empty-state/empty-state'
import { Spacing } from '@/constants/theme'
import { useCanManageTournament } from '@/hooks/use-can-manage-tournament'
import { usePlayerFilters } from '@/hooks/use-player-filters'
import { usePlayerSort } from '@/hooks/use-player-sort'
import { usePlayersData } from '@/hooks/use-players-data'
import { useAppTheme } from '@/hooks/use-theme'
import { useTranslation } from 'react-i18next'

function withZeroAlpha(hex: string) {
  const fullHex = hex.length === 4 ? `#${[...hex.slice(1)].map((digit) => digit + digit).join('')}` : hex
  return `${fullHex}00`
}

export default function PlayersScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const canManage = useCanManageTournament()
  const { colors } = useAppTheme()

  const { players: allPlayers, matches, loading, refreshing, error, reload, refresh, deletePlayer } = usePlayersData()

  const [showInactive, setShowInactive] = useState(false)

  const streaks = useMemo(() => calculateAllCurrentStreaks(matches), [matches])
  const { query, setQuery, filteredPlayers } = usePlayerFilters(allPlayers)
  const {
    sortedPlayers: sortedAllPlayers,
    skillMode,
    sortDir,
    selectSkillMode,
  } = usePlayerSort(filteredPlayers, streaks, 'skill')

  const sortedPlayers = useMemo(() => sortedAllPlayers.filter((player) => !player.inactive), [sortedAllPlayers])
  const sortedInactivePlayers = useMemo(() => sortedAllPlayers.filter((player) => player.inactive), [sortedAllPlayers])
  const playersCount = sortedPlayers.length

  const confirmDelete = useCallback(
    (player: Player) => {
      Alert.alert(
        t('Confirmar eliminación'),
        t('¿Estás seguro de que querés eliminar a {{playerName}}?', { playerName: player.name }),
        [
          { text: t('Cancelar'), style: 'cancel' },
          {
            text: t('Eliminar'),
            style: 'destructive',
            onPress: async () => {
              try {
                await deletePlayer(player.id)
              } catch (e) {
                Alert.alert(
                  t('No se pudo eliminar'),
                  e instanceof Error ? e.message : t('Revisá sesión de admin o la API.'),
                )
              }
            },
          },
        ],
      )
    },
    [deletePlayer, t],
  )

  const openAdminActions = useCallback(
    (player: Player) => {
      if (!canManage) return
      Alert.alert(player.name, t('Elegí una acción'), [
        { text: t('Cancelar'), style: 'cancel' },
        {
          text: t('Editar'),
          onPress: () => router.push(`/(tabs)/players/edit/${player.id}`),
        },
        {
          text: t('Eliminar'),
          style: 'destructive',
          onPress: () => confirmDelete(player),
        },
      ])
    },
    [canManage, router, confirmDelete, t],
  )

  if (loading) return <PlayersLoading />
  if (error) return <PlayersError message={error} onRetry={() => void reload()} />

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <ThemedView style={styles.screen}>
        <FlatList
          data={sortedPlayers}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <PlayersListHeader
              query={query}
              onQueryChange={setQuery}
              canManage={canManage}
              onAdd={() => router.push('/(tabs)/players/new')}
              skillMode={skillMode}
              sortDir={sortDir}
              onSkillSelect={selectSkillMode}
              playersCount={playersCount}
            />
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={colors.primaryText} />
          }
          contentContainerStyle={sortedPlayers.length === 0 ? styles.emptyList : styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <EmptyState
                icon="user-plus"
                title={t('Sin jugadores todavía')}
                description={
                  canManage
                    ? t('No hay jugadores cargados. Creá el primero con el botón de abajo.')
                    : t('No hay jugadores cargados.')
                }
                action={canManage ? { label: t('Nuevo jugador'), href: '/(tabs)/players/new' } : undefined}
              />
            </View>
          }
          renderItem={({ item: player }) => (
            <PlayerCard
              player={player}
              streak={streaks[player.id] ?? { kind: null, count: 0 }}
              onPress={() => router.push(`/(tabs)/players/${player.id}`)}
              onLongPress={canManage ? () => openAdminActions(player) : undefined}
              isGoalkeepingMode={skillMode === 'goalkeeper'}
            />
          )}
          ListFooterComponent={
            canManage && sortedInactivePlayers.length > 0 ? (
              <View style={styles.inactiveSection}>
                <TouchableOpacity
                  style={styles.inactiveHeader}
                  onPress={() => setShowInactive((isOpen) => !isOpen)}
                  activeOpacity={0.8}
                >
                  <ThemedText type="defaultSemiBold">
                    {t('Inactivos ({{total}})', { total: sortedInactivePlayers.length })}
                  </ThemedText>
                  <Feather name={showInactive ? 'chevron-up' : 'chevron-down'} size={20} color={colors.muted} />
                </TouchableOpacity>
                {showInactive && (
                  <View style={styles.inactiveList}>
                    {sortedInactivePlayers.map((player) => (
                      <PlayerCard
                        key={player.id}
                        player={player}
                        streak={streaks[player.id] ?? { kind: null, count: 0 }}
                        onPress={() => router.push(`/(tabs)/players/${player.id}`)}
                        onLongPress={() => openAdminActions(player)}
                        isGoalkeepingMode={skillMode === 'goalkeeper'}
                      />
                    ))}
                  </View>
                )}
              </View>
            ) : undefined
          }
        />
        <LinearGradient
          pointerEvents="none"
          colors={[colors.background, withZeroAlpha(colors.background)]}
          style={styles.topFade}
        />
      </ThemedView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  screen: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: Spacing.sm,
  },
  listWrap: {
    flex: 1,
  },
  topFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: Spacing.lg,
  },
  listContent: {
    paddingBottom: 32,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
  },
  inactiveSection: {
    marginTop: Spacing.lg,
  },
  inactiveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  inactiveList: {
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
})
