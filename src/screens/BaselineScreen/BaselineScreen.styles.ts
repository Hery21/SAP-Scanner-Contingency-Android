import { StyleSheet } from 'react-native'

import { type AppTheme } from '../../theme/theme'

export function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
      padding: theme.layout.screenPadding,
      backgroundColor: theme.colors.background,
    },
    title: {
      color: theme.colors.text,
      fontFamily: theme.typography.family.semibold,
      fontSize: theme.typography.size.title,
      lineHeight: theme.typography.lineHeight.title,
      textAlign: 'center',
    },
    detail: {
      color: theme.colors.textSecondary,
      fontFamily: theme.typography.family.regular,
      fontSize: theme.typography.size.body,
      lineHeight: theme.typography.lineHeight.body,
      textAlign: 'center',
    },
  })
}
