import { HeaderActions } from '../components/HeaderActions/HeaderActions'
import type { AppTheme } from '../theme/theme'
import { useAppTheme } from '../theme/useAppTheme'
import { APP_TITLE } from './stackOptions'
import { View } from 'react-native'

// The options of the sign-in screen of the stack: a modal, with the language toggle on the right of the header and no back button (the
// sign-in is the only screen of a user who is signed out). The header is the brand navy in both colour schemes, with white controls, no
// title (the name of the app is in the card)
// and no line under it, so that it runs into the navy picture below it. The language is the one setting that has to be reachable
// before a person can sign in. The theme is in Settings (Phase 2).
// The title is still set, for the system (the label of the screen, and what the back button of iOS would say).
// The language toggle of the sign-in header, with a gap at its right end. The gap is the padding of the screen, so that the toggle lines
// up with the right edge of the card below it. It is on this box and not in LanguageToggle, which stays a plain control. The native header
// may add some space of its own on a platform, and the gap is added to that.
export function SignInHeaderRight() {
  const { theme } = useAppTheme()
  return (
    <View testID="sign-in-header-right" style={{ marginRight: theme.layout.screenPadding }}>
      <HeaderActions />
    </View>
  )
}
export function createSignInScreenOptions(theme: AppTheme) {
  return {
    presentation: 'modal' as const,
    title: APP_TITLE,
    headerTitle: '',
    headerShadowVisible: false,
    headerTransparent: true,
    headerStyle: { backgroundColor: 'transparent' },
    headerTintColor: theme.colors.text,
    headerBackVisible: false,
    headerRight: () => <SignInHeaderRight />,
  }
}
