import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert } from 'react-native'

import { useMatchesData } from '@/hooks/use-matches-data'

import { MatchForm } from './matchForm'
import { useTranslation } from 'react-i18next'

export function NewMatch() {
  const { t } = useTranslation()
  const router = useRouter()
  const { players, matches, addMatch } = useMatchesData()
  const [saving, setSaving] = useState(false)
  const [formKey, setFormKey] = useState(0)

  const handleCancel = () => {
    setFormKey((k) => k + 1)
    router.navigate('/(tabs)/history')
  }

  return (
    <MatchForm
      key={formKey}
      mode="create"
      players={players}
      allMatches={matches}
      saving={saving}
      onSave={async (m) => {
        setSaving(true)
        try {
          const matchId = await addMatch(m)
          setFormKey((k) => k + 1)
          router.navigate({ pathname: '/(tabs)/history/[id]', params: { id: matchId } })
        } catch {
          Alert.alert(t('No se pudo crear el partido'), t('Revisá tu conexión e intentá de nuevo.'))
        } finally {
          setSaving(false)
        }
      }}
      onCancel={handleCancel}
    />
  )
}
