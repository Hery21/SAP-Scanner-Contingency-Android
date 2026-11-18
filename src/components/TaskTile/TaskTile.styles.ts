import type { AppTheme } from '../../theme/theme'

export const createStyles = (theme: AppTheme) =>
  ({
    tile: {
      minHeight: theme.layout.tileHeight,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
      padding: theme.spacing.md,
      borderRadius: theme.radius.tile,
      borderWidth: theme.layout.borderWidth,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surfaceRaised,
      ...theme.shadow.card,
    },
    label: {
      color: theme.colors.text,
      textAlign: 'center',
      fontFamily: theme.typography.family.semibold,
      fontSize: theme.typography.size.body,
      lineHeight: theme.typography.lineHeight.body,
    },
  }) as const
