import { View } from 'react-native'

import { useAppTheme } from '@/hooks/use-theme'

import { styles } from './link-player-step-dots.styles'
import { useTranslation } from 'react-i18next'

type Props = {
  current: number
  total: number
}

export default function LinkPlayerStepDots({ current, total }: Props) {
  const { t } = useTranslation()
  const { colors } = useAppTheme()

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={t('Paso {{current}} de {{total}}', { current, total })}
    >
      {Array.from({ length: total }, (_, index) => {
        const isCurrent = index + 1 === current
        const isDone = index + 1 < current
        return (
          <View
            key={index}
            style={[
              styles.dot,
              { width: isCurrent ? 32 : 16, backgroundColor: isCurrent || isDone ? colors.primary : colors.chipBg },
              isDone && { opacity: 0.5 },
            ]}
          />
        )
      })}
    </View>
  )
}
