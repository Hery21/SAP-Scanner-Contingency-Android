import type { AppTheme } from '../../theme/theme'

// The width of a step is that of its name, which is one short word.
const STEP_WIDTH = 72

export const createStyles = (theme: AppTheme) =>
  ({
    root: { alignItems: 'center' },
    row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center' },
    step: { width: STEP_WIDTH, alignItems: 'center', gap: theme.spacing.xs },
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
      // the line runs at the middle of the circles, not of the names under them
      marginTop: theme.layout.stepCircle / 2 - theme.layout.borderWidth,
      marginHorizontal: -theme.spacing.md,
      backgroundColor: theme.colors.primary,
    },
    number: {
      color: theme.colors.primary,
      fontFamily: theme.typography.family.semibold,
      fontSize: theme.typography.size.bodySmall,
    },
    numberOnFill: { color: theme.colors.onPrimary },
    label: {
      color: theme.colors.textSecondary,
      fontFamily: theme.typography.family.medium,
      fontSize: theme.typography.size.caption,
      lineHeight: theme.typography.lineHeight.caption,
      textAlign: 'center',
    },
    labelCurrent: { color: theme.colors.text, fontFamily: theme.typography.family.semibold },
  }) as const
