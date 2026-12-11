import { StyleSheet } from 'react-native'
import { Spacing } from '@/constants/theme'

export const HIT_SLOP = { top: 10, bottom: 10, left: 2, right: 2 }

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    overflow: 'hidden',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
})
