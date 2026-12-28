import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'
import { ContrastColors } from '@/constants/theme'
import { useTranslation } from 'react-i18next'

type Props = {
  mode: 'create' | 'edit'
  saving: boolean
  canSave: boolean
  showSave: boolean
  onCancel: () => void
  onSave: () => void
}

export function FormActions({ mode, saving, canSave, showSave, onCancel, onSave }: Props) {
  const { t } = useTranslation()
  const { colors, radii, spacing } = useAppTheme()

  const saveLabel = saving
    ? mode === 'edit'
      ? t('Actualizando…')
      : t('Guardando…')
    : mode === 'edit'
      ? t('Actualizar partido')
      : t('Guardar partido')

  return (
    <View style={[styles.row, { marginTop: spacing.xl }]}>
      <TouchableOpacity
        onPress={onCancel}
        style={[styles.cancel, { borderColor: colors.border, borderRadius: radii.sm }]}
      >
        <Text style={[styles.cancelText, { color: colors.text }]}>{t('Cancelar')}</Text>
      </TouchableOpacity>
      {showSave && (
        <TouchableOpacity
          onPress={onSave}
          disabled={!canSave || saving}
          style={[
            styles.save,
            {
              backgroundColor: canSave && !saving ? colors.primary : colors.muted,
              borderRadius: radii.sm,
            },
          ]}
        >
          <Text style={styles.saveText}>{saveLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  cancel: {
    flex: 1,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  save: {
    flex: 2,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveText: {
    color: ContrastColors.onColor,
    fontSize: 14,
    fontWeight: '700',
  },
})
