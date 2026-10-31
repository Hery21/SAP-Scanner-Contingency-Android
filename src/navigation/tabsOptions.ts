import type { AppTheme } from '../theme/theme'

// The header of every tab, from the active theme, in the look of the header of the stack (stackOptions.ts).
export function createTabsScreenOptions(theme: AppTheme) {
  return {
    headerStyle: { backgroundColor: theme.colors.surface },
    headerTintColor: theme.colors.text,
    headerTitleStyle: { fontFamily: theme.typography.family.semibold },
  }
}
