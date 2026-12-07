import { Pressable, Text, View } from 'react-native'

import { tabsStyles } from './sharedStyles'

export type AuthMode = 'signin' | 'register'

type Props = {
  mode: AuthMode
  onChange: (mode: AuthMode) => void
}

const TABS: { mode: AuthMode; label: string }[] = [
  { mode: 'signin', label: 'Iniciar sesión' },
  { mode: 'register', label: 'Registrarse' },
]

export function AuthModeTabs({ mode, onChange }: Props) {
  return (
    <View style={tabsStyles.segment}>
      {TABS.map((tab) => {
        const isActive = mode === tab.mode
        return (
          <Pressable
            key={tab.mode}
            style={[tabsStyles.segmentBtn, isActive && tabsStyles.segmentBtnActive]}
            onPress={() => onChange(tab.mode)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <Text style={[tabsStyles.segmentText, isActive && tabsStyles.segmentTextActive]}>{tab.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}
