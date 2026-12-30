import { StyleSheet } from 'react-native'

import { Fonts, PlayerCardColors, Radii, Spacing } from '@/constants/theme'

export const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'center',
    marginBottom: Spacing.lg,
  },
  tab: {
    position: 'absolute',
    bottom: -Spacing.md,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
    minHeight: 28,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.pill,
    backgroundColor: PlayerCardColors.ink,
    borderWidth: 2,
    borderColor: PlayerCardColors.goldLight,
  },
  tabText: {
    color: PlayerCardColors.goldLight,
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
})
