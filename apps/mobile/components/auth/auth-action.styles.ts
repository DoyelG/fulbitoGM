import { StyleSheet } from 'react-native'

import { Radii, Spacing } from '@/constants/theme'

const TOGGLE_SPACE = 52

export const styles = StyleSheet.create({
  text: {
    fontSize: 15,
    lineHeight: 22,
  },
  strong: {
    fontWeight: '700',
  },
  field: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputWrapper: {
    justifyContent: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingLeft: Spacing.md,
    paddingRight: TOGGLE_SPACE,
    paddingVertical: Spacing.md,
    fontSize: 16,
  },
  toggle: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    fontSize: 12,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radii.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
})
