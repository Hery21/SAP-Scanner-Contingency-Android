import type { AppTheme } from '../../theme/theme'

export type FeedbackKind = 'success' | 'warning' | 'error'

export const createStyles = (theme: AppTheme, kind: FeedbackKind) => ({
  banner: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.large,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors[kind],
    backgroundColor: theme.colors[`${kind}Container`],
  },
  words: { flex: 1, gap: theme.spacing.xs },
  text: {
    color: theme.colors.text,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.titleSmall,
    lineHeight: theme.typography.lineHeight.titleSmall,
  },
  detail: {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.bodySmall,
    lineHeight: theme.typography.lineHeight.bodySmall,
  },
})
