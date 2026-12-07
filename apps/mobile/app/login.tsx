import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Image } from 'expo-image'
import { authErrorMessage, isRateLimitError, isValidEmail, MIN_PASSWORD_LENGTH } from '@fulbito/utils'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { PrimaryGradient } from '@/components/primary-gradient'
import { Colors, ContrastColors, Shadows } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useFirebaseAuth } from '@/contexts/FirebaseAuthContext'
import { AuthModeTabs, type AuthMode } from '@/components/login/authModeTabs'
import { ForgotPasswordButton } from '@/components/login/forgotPasswordButton'
import { GoogleSignIn } from '@/components/login/googleSignIn'
import { LoginError } from '@/components/login/loginError'
import { MailNotice } from '@/components/login/mailNotice'
import { PasswordField } from '@/components/login/passwordField'
import { fieldStyles } from '@/components/login/sharedStyles'
import { styles } from '@/styles/login.styles'
import { resetPassword, signInWithGoogleIdToken } from '@fulbito/firebase'
import { GoogleSignin, isCancelledResponse, isSuccessResponse } from '@react-native-google-signin/google-signin'

GoogleSignin.configure({ webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID })

const LOGO = require('@/assets/images/logo-ball.png')
const MAIL_APP_URL = Platform.select({ ios: 'message://', default: 'mailto:' })
const MAIL_APP_LABEL = Platform.OS === 'ios' ? 'Abrir Mail' : 'Abrir Gmail'
const RESET_COOLDOWN_SECONDS = 60
const MS_PER_SECOND = 1000
const RESET_NOTICE = 'Si existe una cuenta con ese email, te enviamos un enlace para restablecer tu contraseña.'

export default function LoginScreen() {
  const colorScheme = useColorScheme() ?? 'light'
  const theme = Colors[colorScheme]
  const router = useRouter()
  const { signIn, register } = useFirebaseAuth()

  const [mode, setMode] = useState<AuthMode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorKey, setErrorKey] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  const [noticeKey, setNoticeKey] = useState(0)
  const [resetCooldown, setResetCooldown] = useState(0)
  const [isSendingReset, setIsSendingReset] = useState(false)

  const onPasswordChange = (text: string) => {
    setPasswordInvalid(false)
    setPassword(text)
  }

  const [emailInvalid, setEmailInvalid] = useState(false)
  const [passwordInvalid, setPasswordInvalid] = useState(false)

  const showNotice = (message: string) => {
    setNotice(message)
    setNoticeKey((key) => key + 1)
  }

  const showError = (message: string) => {
    setError(message)
    setErrorKey((key) => key + 1)
  }

  const validateForm = (): boolean => {
    const emailOk = isValidEmail(email)
    const passwordOk = password.length >= MIN_PASSWORD_LENGTH
    setEmailInvalid(!emailOk)
    setPasswordInvalid(!passwordOk)
    if (emailOk && passwordOk) return true
    showError(
      !emailOk ? 'El email no es válido.' : `La contraseña tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    )
    return false
  }

  const onEmailChange = (text: string) => {
    setEmailInvalid(false)
    setEmail(text)
  }

  const onSubmit = async () => {
    setError(null)
    if (!validateForm()) return
    setLoading(true)
    try {
      if (mode === 'register') {
        await register(email, password)
      } else {
        await signIn(email, password)
      }
      router.replace('/(tabs)/players')
    } catch (e) {
      showError(authErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (resetCooldown === 0) return
    const id = setTimeout(() => setResetCooldown((seconds) => seconds - 1), MS_PER_SECOND)
    return () => clearTimeout(id)
  }, [resetCooldown])

  const openMailApp = async () => {
    try {
      await Linking.openURL(MAIL_APP_URL)
    } catch {
      showError('No pudimos abrir la app de correo. Abrila manualmente.')
    }
  }

  const onClickForgotPassword = async () => {
    if (resetCooldown > 0) return
    setError(null)
    setNotice(null)
    setPasswordInvalid(false)
    if (!isValidEmail(email)) {
      setEmailInvalid(true)
      showError('Ingresá un email válido para recuperar tu contraseña.')
      return
    }
    setIsSendingReset(true)
    setResetCooldown(RESET_COOLDOWN_SECONDS)
    try {
      await resetPassword(email.trim())
      showNotice(RESET_NOTICE)
    } catch (e) {
      if (!isRateLimitError(e)) setResetCooldown(0)
      showError(authErrorMessage(e))
    } finally {
      setIsSendingReset(false)
    }
  }

  async function onGooglePress() {
    setError(null)
    setNotice(null)
    setLoading(true)
    try {
      await GoogleSignin.hasPlayServices()
      const response = await GoogleSignin.signIn()
      if (isCancelledResponse(response)) return
      if (!isSuccessResponse(response) || !response.data.idToken) {
        showError('No pudimos iniciar sesión con Google.')
        return
      }
      const idToken = response.data.idToken
      await signInWithGoogleIdToken(idToken)
      router.replace('/(tabs)/players')
    } catch (e) {
      showError(authErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.safe}>
      <PrimaryGradient />
      <StatusBar style="light" />
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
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

            <View
              style={[styles.card, { backgroundColor: theme.surface }, Shadows.card(colorScheme === 'dark') as object]}
            >
              <AuthModeTabs mode={mode} onChange={setMode} />

              <View style={fieldStyles.field}>
                <Text style={[fieldStyles.label, { color: theme.text }]}>Email</Text>
                <TextInput
                  value={email}
                  onChangeText={onEmailChange}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  keyboardType="email-address"
                  placeholder="tu@email.com"
                  placeholderTextColor={theme.icon}
                  style={[
                    fieldStyles.input,
                    { color: theme.text, borderColor: emailInvalid ? theme.danger : theme.icon },
                  ]}
                />
              </View>

              <PasswordField
                value={password}
                onChange={onPasswordChange}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
                invalid={passwordInvalid}
              />

              {error ? <LoginError key={errorKey} message={error} /> : null}

              <Pressable
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.primaryBtnPressed,
                  loading && styles.primaryBtnDisabled,
                ]}
                onPress={onSubmit}
                accessibilityRole="button"
                accessibilityState={{ busy: loading }}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={ContrastColors.onColor} />
                ) : (
                  <Text style={styles.primaryBtnText}>{mode === 'signin' ? 'Entrar' : 'Crear cuenta'}</Text>
                )}
              </Pressable>

              {mode === 'signin' && (
                <ForgotPasswordButton
                  onPress={onClickForgotPassword}
                  disabled={loading}
                  isSending={isSendingReset}
                  cooldown={resetCooldown}
                />
              )}
              {mode === 'signin' && notice ? (
                <MailNotice key={noticeKey} message={notice} actionLabel={MAIL_APP_LABEL} onOpenMail={openMailApp} />
              ) : null}

              <GoogleSignIn onPress={onGooglePress} disabled={loading} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}
