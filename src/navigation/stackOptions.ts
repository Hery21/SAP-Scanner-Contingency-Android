import type { AppTheme } from '../theme/theme'

// The name under the app icon. stackOptions.test.ts keeps it equal to the display name in app.json.
export const APP_TITLE = 'HANA Contigency'

// The native header and the background of every screen of the stack, from the active theme. The header is the brand blue in both colour
// schemes, with white text and icons, so that the status bar always has light icons (see AppBootstrap).
export function createStackOptions(theme: AppTheme) {
  return {
    headerShadowVisible: false,
    headerStyle: { backgroundColor: theme.colors.brand },
    headerTintColor: theme.colors.onBrand,
    headerTitleStyle: { fontFamily: theme.typography.family.semibold, color: theme.colors.onBrand },
    contentStyle: { backgroundColor: theme.colors.background },
  }
}
