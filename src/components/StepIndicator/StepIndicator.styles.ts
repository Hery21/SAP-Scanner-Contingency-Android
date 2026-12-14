import type { AppTheme } from '../../theme/theme'

export const createStyles = (theme: AppTheme) =>
  ({
    root: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md },
    row: { flexDirection: 'row', alignItems: 'center' },
    circle: {
      width: theme.layout.stepCircle,
      height: theme.layout.stepCircle,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.pill,
      borderWidth: theme.layout.borderWidth * 2,
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.surfaceRaised,
    },
    filled: { backgroundColor: theme.colors.primary },
    line: {
      width: theme.layout.stepLine,
      height: theme.layout.borderWidth * 2,
      marginHorizontal: theme.spacing.sm,
      backgroundColor: theme.colors.primary,
    },
    number: {
      color: theme.colors.primary,
      fontFamily: theme.typography.family.semibold,
      fontSize: theme.typography.size.bodySmall,
    },
    numberOnFill: { color: theme.colors.onPrimary },
    caption: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.size.caption,
      lineHeight: theme.typography.lineHeight.caption,
    },
  }) as const
