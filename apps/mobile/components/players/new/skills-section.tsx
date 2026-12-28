import Slider from '@react-native-community/slider'
import { StyleSheet, View } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { Fonts, Spacing } from '@/constants/theme'
import { useAppTheme } from '@/hooks/use-theme'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'

export type SkillKey = 'physical' | 'technical' | 'tactical' | 'psychological' | 'goalkeeping'

export type SkillValues = Record<SkillKey, number>

function getSkills(t: TFunction): { key: SkillKey; label: string }[] {
  return [
    { key: 'physical', label: t('Físico') },
    { key: 'technical', label: t('Técnico') },
    { key: 'tactical', label: t('Táctico') },
    { key: 'psychological', label: t('Mental') },
    { key: 'goalkeeping', label: t('Arquero') },
  ]
}

const LOW_SKILL_MAX = 5

type Props = {
  values: SkillValues
  onChange: (key: SkillKey, value: number) => void
}

export function SkillsSection({ values, onChange }: Props) {
  const { t } = useTranslation()
  const { colors, radii, shadows, isDark } = useAppTheme()
  const trackBg = colors.track

  return (
    <>
      {getSkills(t).map((s) => {
        const tone = values[s.key] <= LOW_SKILL_MAX ? colors.secondary : colors.primary
        return (
          <View
            key={s.key}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg },
              shadows.card(isDark),
            ]}
          >
            <View style={styles.header}>
              <ThemedText style={[styles.label, { color: colors.text }]}>{s.label}</ThemedText>
              <ThemedText style={[styles.value, { color: tone }]}>{values[s.key]}</ThemedText>
            </View>
            <Slider
              minimumValue={1}
              maximumValue={10}
              step={1}
              value={values[s.key]}
              onValueChange={(v) => onChange(s.key, v)}
              minimumTrackTintColor={tone}
              maximumTrackTintColor={trackBg}
              thumbTintColor={tone}
              style={styles.slider}
            />
          </View>
        )
      })}
    </>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  label: {
    fontSize: 15,
    fontFamily: Fonts.extraBoldItalic,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 20,
    fontFamily: Fonts.extraBoldItalic,
  },
  slider: {
    width: '100%',
  },
})
