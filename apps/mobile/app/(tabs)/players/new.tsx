import { useRouter } from 'expo-router'
import { createPlayer, updatePlayer, uploadPlayerPhoto } from '@fulbito/firebase'
import { useCallback, useState } from 'react'
import { Alert, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { PlayerCreateForm, type PlayerCreateFormValues } from '@/components/players/new/player-create-form'
import { useActiveTournamentId } from '@/contexts/TournamentContext'
import { usePickPhoto } from '@/hooks/use-pick-photo'
import { usePlayersData } from '@/hooks/use-players-data'
import { useAppTheme } from '@/hooks/use-theme'
import { useTranslation } from 'react-i18next'

export default function NewPlayerScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const { colors } = useAppTheme()
  const { reload } = usePlayersData()
  const tournamentId = useActiveTournamentId()

  const [values, setValues] = useState<PlayerCreateFormValues>({
    name: '',
    position: 'PLAYER',
    physical: 5,
    technical: 5,
    tactical: 5,
    psychological: 5,
    goalkeeping: 5,
  })
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const pickPhoto = usePickPhoto()
  const handlePickPhoto = useCallback(async () => {
    const uri = await pickPhoto()
    if (uri) setPhotoUri(uri)
  }, [pickPhoto])

  const handleSave = useCallback(async () => {
    if (!tournamentId) return
    setSaving(true)
    try {
      const skills = {
        physical: values.physical,
        technical: values.technical,
        tactical: values.tactical,
        psychological: values.psychological,
      }
      const skill = (skills.physical + skills.technical + skills.tactical + skills.psychological) / 4

      const playerId = await createPlayer(tournamentId, {
        name: values.name.trim(),
        position: values.position,
        skills,
        skill,
        goalkeeping: values.goalkeeping,
      })

      if (photoUri) {
        const response = await fetch(photoUri)
        const blob = await response.blob()
        const photoUrl = await uploadPlayerPhoto(blob, tournamentId, playerId)
        await updatePlayer(playerId, { photoUrl })
      }

      await reload()
      router.back()
    } catch (e) {
      Alert.alert(t('Error'), e instanceof Error ? e.message : t('No se pudo crear el jugador.'))
    } finally {
      setSaving(false)
    }
  }, [tournamentId, values, photoUri, reload, router, t])

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={[]}>
      <PlayerCreateForm
        values={values}
        onChange={setValues}
        photoUri={photoUri}
        onPickPhoto={() => handlePickPhoto()}
        saving={saving}
        onSave={() => handleSave()}
        onCancel={() => router.back()}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
})
