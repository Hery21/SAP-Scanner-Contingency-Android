import { useRouter } from 'expo-router'
import { useAuth } from '../auth/useAuth'
import { HeaderBackButton } from '../components/HeaderBackButton/HeaderBackButton'
import { LanguageToggle } from '../components/LanguageToggle/LanguageToggle'
import { useI18n } from '../i18n/useI18n'
import type { AppTheme } from '../theme/theme'
import { useAppTheme } from '../theme/useAppTheme'
import { leaveSignIn } from './leaveSignIn'
import { APP_TITLE } from './stackOptions'
import { View } from 'react-native'

// The back arrow of the sign-in header. It does what the Close button did: the write that waits for this sign-in is cancelled
// and nothing is sent, and then the screen is left. It is white, for the navy header.
// The Android back button and the swipe down on iOS do not come through here yet. That is Phase 1.9b.
export function SignInBackButton() {
  const router = useRouter()
  const { cancelSignIn } = useAuth()
  const { messages } = useI18n()
  const { theme } = useAppTheme()
  return (
    <HeaderBackButton
      label={messages.signIn.back}
      color={theme.colors.onBrand}
      onPress={() => {
        cancelSignIn()
        leaveSignIn(router)
      }}
      testID="sign-in-back"
    />
  )
}

// The options of the sign-in screen of the stack: a modal, with the back arrow on the left of the header and the language toggle on
// the right. The header is the brand navy in both colour schemes, with white controls, no title (the name of the app is in the card)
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
      <LanguageToggle />
    </View>
  )
}
export function createSignInScreenOptions(theme: AppTheme) {
  return {
    presentation: 'modal' as const,
    title: APP_TITLE,
    headerTitle: '',
    headerShadowVisible: false,
    headerStyle: { backgroundColor: theme.colors.brand },
    headerTintColor: theme.colors.onBrand,
    headerLeft: () => <SignInBackButton />,
    headerRight: () => <SignInHeaderRight />,
  }
}
