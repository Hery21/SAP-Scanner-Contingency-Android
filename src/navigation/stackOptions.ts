import type { AppTheme } from '../theme/theme'

// The name under the app icon. stackOptions.test.ts keeps it equal to the display name in app.json.
export const APP_TITLE = 'HANA Contigency'

// The native header and the background of every screen of the stack, from the active theme. The header is the surface colour,
// so that the status bar (dark icons in the light theme, light icons in the dark theme, see AppBootstrap) is readable on it.
export function createStackOptions(theme: AppTheme) {
  return {
    headerStyle: { backgroundColor: theme.colors.surface },
    headerTintColor: theme.colors.text,
    headerTitleStyle: { fontFamily: theme.typography.family.semibold },
    contentStyle: { backgroundColor: theme.colors.background },
  }
}
