import { ActivityIndicator, Pressable, StyleSheet, TouchableOpacity } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { ContrastColors, Fonts, Spacing } from '@/constants/theme'
import { useAppTheme } from '@/hooks/use-theme'
import { useTranslation } from 'react-i18next'

type Props = {
  canSave: boolean
  saving: boolean
  onSave: () => void
  onCancel: () => void
}

export function FormActions({ canSave, saving, onSave, onCancel }: Props) {
  const { t } = useTranslation()
  const { colors, radii, shadows } = useAppTheme()
  return (
    <>
      <Pressable
        onPress={onSave}
        disabled={!canSave}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSave, busy: saving }}
        style={[
          styles.saveBtn,
          {
            backgroundColor: canSave ? colors.secondary : colors.muted,
            borderRadius: radii.md,
            opacity: canSave ? 1 : 0.5,
          },
          canSave && shadows.cta(colors.secondary),
        ]}
      >
        {saving ? (
          <ActivityIndicator color={ContrastColors.onColor} />
        ) : (
          <ThemedText style={styles.saveText}>{t('Guardar Jugador')}</ThemedText>
        )}
      </Pressable>

      <TouchableOpacity
        onPress={onCancel}
        style={styles.cancelBtn}
        accessibilityRole="button"
        accessibilityLabel={t('Cancelar')}
      >
        <ThemedText style={[styles.cancelText, { color: colors.danger }]}>{t('Cancelar')}</ThemedText>
      </TouchableOpacity>
    </>
  )
}

const styles = StyleSheet.create({
  saveBtn: {
    marginTop: Spacing.lg,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: ContrastColors.onColor,
    fontSize: 16,
    fontFamily: Fonts.extraBoldItalic,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cancelBtn: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontFamily: Fonts.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
})
