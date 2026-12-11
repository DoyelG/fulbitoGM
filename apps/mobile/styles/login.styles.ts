import { StyleSheet } from 'react-native'

import { ContrastColors, Fonts, PrimaryColors, Radii, Spacing } from '@/constants/theme'

const PRIMARY = PrimaryColors.border

export const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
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
    borderRadius: Radii.xl,
    padding: Spacing.xxl,
  },
  primaryBtn: {
    backgroundColor: PRIMARY,
    paddingVertical: Spacing.md,
    borderRadius: Radii.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  primaryBtnPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  primaryBtnDisabled: { opacity: 0.7 },
  primaryBtnText: {
    color: ContrastColors.onColor,
    fontSize: 16,
    fontWeight: '600',
  },
})
