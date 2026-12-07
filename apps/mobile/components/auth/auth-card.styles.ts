import { StyleSheet } from 'react-native'

import { ContrastColors, Fonts, Radii, Spacing } from '@/constants/theme'

export const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.xxxl,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xxl,
  },
  brandLogo: {
    width: 44,
    height: 44,
  },
  brandText: {
    color: ContrastColors.onColor,
    fontFamily: Fonts.extraBold,
    fontSize: 30,
  },
  card: {
    gap: Spacing.lg,
    borderRadius: Radii.xl,
    padding: Spacing.xxl,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: Fonts.extraBold,
    fontSize: 24,
  },
})
