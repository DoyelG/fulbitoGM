import { StyleSheet, Text, TouchableOpacity } from 'react-native'

import { PrimaryGradient } from '@/components/primary-gradient'
import { useAppTheme } from '@/hooks/use-theme'
import { ContrastColors } from '@/constants/theme'
import { useTranslation } from 'react-i18next'

type Props = {
  poolSize: number
  playersPerTeam: number
  hasTeams: boolean
  onPress: () => void
}

export function AutoGenerateButton({ poolSize, playersPerTeam, hasTeams, onPress }: Props) {
  const { t } = useTranslation()
  const { colors, radii } = useAppTheme()
  const enabled = poolSize >= playersPerTeam * 2

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!enabled}
      style={[
        styles.btn,
        {
          backgroundColor: enabled ? undefined : colors.border,
          borderRadius: radii.sm,
        },
      ]}
    >
      {enabled && <PrimaryGradient />}
      <Text style={styles.text}>{hasTeams ? t('Re-generar equipos') : t('Generar equipos')}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 4,
    overflow: 'hidden',
  },
  text: {
    color: ContrastColors.onColor,
    fontWeight: '700',
    fontSize: 14,
  },
})
