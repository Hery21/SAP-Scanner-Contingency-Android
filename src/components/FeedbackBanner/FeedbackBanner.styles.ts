import type { AppTheme } from '../../theme/theme'

export type FeedbackKind = 'success' | 'warning' | 'error'

export const createStyles = (theme: AppTheme, kind: FeedbackKind) => ({
  banner: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.medium,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors[kind],
    backgroundColor: theme.colors[`${kind}Container`],
  },
  text: {
    flex: 1,
    color: theme.colors.text,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.body,
    lineHeight: theme.typography.lineHeight.body,
  },
})
