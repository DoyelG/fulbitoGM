import { Feather } from '@expo/vector-icons'
import { Pressable, Text, View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { feedbackStyles } from './sharedStyles'

type Props = {
  message: string
  actionLabel: string
  onOpenMail: () => void
}

export function MailNotice({ message, actionLabel, onOpenMail }: Props) {
  const { colors } = useAppTheme()

  return (
    <View
      style={[feedbackStyles.noticeBox, { backgroundColor: colors.primarySoft, borderColor: colors.primaryRing }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <View style={feedbackStyles.noticeRow}>
        <View style={[feedbackStyles.noticeIcon, { backgroundColor: colors.primarySoftStrong }]}>
          <Feather name="mail" size={16} color={colors.primaryText} />
        </View>
        <Text style={[feedbackStyles.noticeText, { color: colors.text }]}>{message}</Text>
      </View>
      <Pressable
        style={[feedbackStyles.noticeAction, { backgroundColor: colors.primary }]}
        onPress={onOpenMail}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
      >
        <Text style={[feedbackStyles.noticeActionText, { color: colors.onPrimary }]}>{actionLabel}</Text>
        <Feather name="arrow-up-right" size={16} color={colors.onPrimary} />
      </Pressable>
    </View>
  )
}
