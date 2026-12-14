import { HeaderActions } from '../components/HeaderActions/HeaderActions'
import type { AppTheme } from '../theme/theme'
import { useAppTheme } from '../theme/useAppTheme'
import { APP_TITLE } from './stackOptions'
import { View } from 'react-native'

// The options of the log-in screen of the stack: a modal with a see-through header, so that the picture runs under it, with the language
// and theme controls on the right and no back button (the log-in is the only screen of a user who is logged out).
// The title is still set, for the system (the label of the screen, and what the back button of iOS would say).
// The language toggle of the log-in header, with a gap at its right end. The gap is the padding of the screen, so that the toggle lines
// up with the right edge of the card below it. It is on this box and not in LanguageToggle, which stays a plain control. The native header
// may add some space of its own on a platform, and the gap is added to that.
export function LogInHeaderRight() {
  const { theme } = useAppTheme()
  return (
    <View testID="log-in-header-right" style={{ marginRight: theme.layout.screenPadding }}>
      <HeaderActions onNavy />
    </View>
  )
}
export function createLogInScreenOptions(theme: AppTheme) {
  return {
    headerShown: true,
    presentation: 'modal' as const,
    title: APP_TITLE,
    headerTitle: '',
    headerShadowVisible: false,
    headerTransparent: true,
    headerStyle: { backgroundColor: 'transparent' },
    headerTintColor: theme.colors.onNavy,
    headerBackVisible: false,
    headerRight: () => <LogInHeaderRight />,
  }
}
