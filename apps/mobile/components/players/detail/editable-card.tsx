import MaterialIcons from '@expo/vector-icons/MaterialIcons'
import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'

import { PlayerCardColors } from '@/constants/theme'

import { styles } from './editable-card.styles'

type Props = {
  playerName: string
  onPress: () => void
  children: ReactNode
}

export function EditableCard({ playerName, onPress, children }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.wrap}
      accessibilityRole="button"
      accessibilityLabel={`Editar a ${playerName}`}
      accessibilityHint="Abre el formulario para cambiar foto, nombre y posición"
    >
      <View importantForAccessibility="no-hide-descendants">{children}</View>
      <View style={styles.tab} pointerEvents="none">
        <MaterialIcons name="edit" size={14} color={PlayerCardColors.goldLight} />
        <Text style={styles.tabText}>Editar</Text>
      </View>
    </Pressable>
  )
}
