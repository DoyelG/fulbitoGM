import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { PrimaryGradient } from '@/components/primary-gradient'
import { useAppTheme } from '@/hooks/use-theme'

import AuthButton from './auth-button'
import { styles } from './auth-card.styles'

const LOGO = require('@/assets/images/logo-ball.png')

type Props = {
  eyebrow: string
  title: string
  children: ReactNode
  showHomeButton?: boolean
}

export default function AuthCard({ eyebrow, title, children, showHomeButton = true }: Props) {
  const { t } = useTranslation()
  const { colors, isDark, shadows } = useAppTheme()
  const router = useRouter()

  return (
    <View style={styles.safe}>
      <PrimaryGradient />
      <StatusBar style="light" />
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.brand} accessible accessibilityRole="header" accessibilityLabel="FulbitoApp">
              <Image source={LOGO} style={styles.brandLogo} contentFit="contain" accessible={false} />
              <Text style={styles.brandText}>FulbitoApp</Text>
            </View>
            <View style={[styles.card, { backgroundColor: colors.surface }, shadows.card(isDark)]}>
              <Text style={[styles.eyebrow, { color: colors.secondaryText }]}>{eyebrow}</Text>
              <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
                {title}
              </Text>
              {children}
              {showHomeButton ? (
                <AuthButton label={t('Volver al inicio')} variant="secondary" onPress={() => router.replace('/')} />
              ) : null}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}
