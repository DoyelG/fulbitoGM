import { useTranslation } from 'react-i18next'
import { Pressable, Text, View } from 'react-native'

import { tabsStyles } from './sharedStyles'

export type AuthMode = 'signin' | 'register'

type Props = {
  mode: AuthMode
  onChange: (mode: AuthMode) => void
}

const MODES: AuthMode[] = ['signin', 'register']

export function AuthModeTabs({ mode, onChange }: Props) {
  const { t } = useTranslation()
  const labels: Record<AuthMode, string> = { signin: t('Iniciar sesión'), register: t('Registrarse') }

  return (
    <View style={tabsStyles.segment}>
      {MODES.map((tabMode) => {
        const isActive = mode === tabMode
        return (
          <Pressable
            key={tabMode}
            style={[tabsStyles.segmentBtn, isActive && tabsStyles.segmentBtnActive]}
            onPress={() => onChange(tabMode)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={[tabsStyles.segmentText, isActive && tabsStyles.segmentTextActive]}>{labels[tabMode]}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}
