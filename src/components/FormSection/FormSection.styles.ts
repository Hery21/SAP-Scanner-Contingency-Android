import type { AppTheme } from '../../theme/theme'

export const createStyles = (theme: AppTheme) =>
  ({
    card: {
      gap: theme.spacing.lg,
      padding: theme.spacing.lg,
      borderRadius: theme.radius.tile,
      borderWidth: theme.layout.borderWidth,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceRaised,
      ...theme.shadow.card,
    },
    title: {
      color: theme.colors.text,
      fontFamily: theme.typography.family.semibold,
      fontSize: theme.typography.size.body,
      lineHeight: theme.typography.lineHeight.body,
    },
  }) as const
