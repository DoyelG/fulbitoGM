import { StyleSheet } from 'react-native'

import { ContrastColors, Radii, Spacing } from '@/constants/theme'

export const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    marginBottom: Spacing.lg,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: ContrastColors.onColorBorder,
    backgroundColor: ContrastColors.onColorFill,
    padding: Spacing.xxs,
  },
  option: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.md,
  },
  optionActive: {
    backgroundColor: ContrastColors.onColorFillStrong,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: ContrastColors.onColorFaded,
  },
  textActive: {
    color: ContrastColors.onColor,
  },
})
