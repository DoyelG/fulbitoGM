import { StyleSheet } from 'react-native'

import { ContrastColors, PrimaryColors, Radii, Spacing } from '@/constants/theme'

export const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: Radii.md,
  },
  primary: {
    backgroundColor: PrimaryColors.border,
  },
  secondary: {
    borderWidth: 1.5,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.6,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  primaryLabel: {
    color: ContrastColors.onColor,
  },
})
