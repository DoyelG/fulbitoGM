import type { ReactNode } from 'react'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleProp,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { sheetStyles } from './sharedStyles'
import { useTranslation } from 'react-i18next'

type Props = {
  visible: boolean
  title: string
  closeLabel?: string
  onConfirm: () => void
  onDismiss?: () => void
  children: ReactNode
  containerStyle?: StyleProp<ViewStyle>
  hideTitle?: boolean
}

export function BottomSheet({
  visible,
  title,
  closeLabel,
  onConfirm,
  onDismiss,
  children,
  containerStyle,
  hideTitle = false,
}: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()

  if (!visible) return null

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onDismiss ?? onConfirm}>
      <KeyboardAvoidingView style={sheetStyles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable style={sheetStyles.backdrop} onPress={onDismiss ?? onConfirm} />
        <View style={[sheetStyles.container, { backgroundColor: colors.surface }, containerStyle]}>
          <View style={[sheetStyles.header, hideTitle && sheetStyles.headerEnd]}>
            {!hideTitle && <Text style={[sheetStyles.title, { color: colors.text }]}>{title}</Text>}
            <TouchableOpacity onPress={onConfirm}>
              <Text style={[sheetStyles.close, { color: colors.primaryText }]}>{closeLabel ?? t('Listo')}</Text>
            </TouchableOpacity>
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
