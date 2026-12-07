import { StyleSheet } from 'react-native'

import { Colors, ContrastColors, PrimaryColors, Radii, Spacing } from '@/constants/theme'

const TOGGLE_SPACE = 52

export const fieldStyles = StyleSheet.create({
  field: { marginBottom: Spacing.lg },
  label: {
    fontSize: 14,
    marginBottom: Spacing.sm,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontSize: 16,
  },
  passwordWrapper: { justifyContent: 'center' },
  passwordInput: { paddingRight: TOGGLE_SPACE },
  passwordToggle: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export const tabsStyles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    marginBottom: Spacing.xxl,
    borderRadius: Radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.light.chipBorder,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    backgroundColor: Colors.light.chipBg,
  },
  segmentBtnActive: {
    backgroundColor: PrimaryColors.border,
  },
  segmentText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.light.textSecondary,
  },
  segmentTextActive: {
    color: ContrastColors.onColor,
  },
})

export const feedbackStyles = StyleSheet.create({
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radii.sm,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  noticeBox: {
    gap: Spacing.lg,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.lg,
    marginTop: Spacing.md,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  noticeIcon: {
    width: 32,
    height: 32,
    borderRadius: Radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    paddingTop: 5,
  },
  noticeAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    minHeight: 44,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.lg,
  },
  noticeActionText: {
    fontSize: 15,
    fontWeight: '600',
  },
})

export const forgotPasswordStyles = StyleSheet.create({
  linkBtn: {
    alignSelf: 'center',
    minHeight: 44,
    justifyContent: 'center',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  linkBtnPressed: { borderRadius: Radii.sm, transform: [{ scale: 0.98 }] },
  linkBtnDisabled: { opacity: 0.8 },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  linkTextDisabled: { textDecorationLine: 'none', fontWeight: '500' },
})

export const googleStyles = StyleSheet.create({
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginVertical: Spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  divider: {
    fontSize: 13,
    fontWeight: '500',
  },
  googleBtn: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.lg,
  },
  googleBtnPressed: { transform: [{ scale: 0.95 }] },
  googleBtnDisabled: { opacity: 0.7 },
  googleText: {
    fontSize: 16,
    fontWeight: '600',
  },
})
