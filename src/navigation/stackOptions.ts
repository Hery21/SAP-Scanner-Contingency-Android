import type { AppTheme } from '../theme/theme'

// The name under the app icon. stackOptions.test.ts keeps it equal to the display name in app.json.
export const APP_TITLE = 'SAP HANA Contingency'

// The native header and the background of every screen of the stack, from the active theme. The header is a light surface bar with dark
// text and icons (a navy one in the dark theme), and has no line under it.
export function createStackOptions(theme: AppTheme) {
  return {
    headerShadowVisible: false,
    headerStyle: { backgroundColor: theme.colors.surface },
    headerTintColor: theme.colors.text,
    headerTitleStyle: { fontFamily: theme.typography.family.semibold, color: theme.colors.text },
    contentStyle: { backgroundColor: theme.colors.background },
  }
}
