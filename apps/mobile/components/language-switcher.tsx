import { SUPPORTED_LOCALES } from '@fulbito/utils'
import { Pressable, Text, View } from 'react-native'
import { useTranslation } from 'react-i18next'

import { LANGUAGE_NAMES } from '@/constants/language-names'
import { useLocale } from '@/contexts/I18nContext'

import { styles } from './language-switcher.styles'

export default function LanguageSwitcher() {
  const { t } = useTranslation()
  const { locale, setLocale } = useLocale()

  return (
    <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={t('Idioma')}>
      {SUPPORTED_LOCALES.map((availableLocale) => {
        const isActive = availableLocale === locale
        return (
          <Pressable
            key={availableLocale}
            style={[styles.option, isActive && styles.optionActive]}
            onPress={() => setLocale(availableLocale)}
            accessibilityRole="radio"
            accessibilityLabel={t('Cambiar idioma a {{language}}', { language: LANGUAGE_NAMES[availableLocale] })}
            accessibilityState={{ checked: isActive }}
          >
            <Text style={[styles.text, isActive && styles.textActive]}>{availableLocale.toUpperCase()}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}
