import { useRouter } from 'expo-router'
import { useAuth } from '../auth/useAuth'
import { HeaderBackButton } from '../components/HeaderBackButton/HeaderBackButton'
import { LanguageToggle } from '../components/LanguageToggle/LanguageToggle'
import { useI18n } from '../i18n/useI18n'
import { leaveSignIn } from './leaveSignIn'
import { APP_TITLE } from './stackOptions'

// The back arrow of the sign-in header. It does what the Close button did: the write that waits for this sign-in is cancelled
// and nothing is sent, and then the screen is left.
// The Android back button and the swipe down on iOS do not come through here yet. That is Phase 1.9b.
export function SignInBackButton() {
  const router = useRouter()
  const { cancelSignIn } = useAuth()
  const { messages } = useI18n()
  return (
    <HeaderBackButton
      label={messages.signIn.back}
      onPress={() => {
        cancelSignIn()
        leaveSignIn(router)
      }}
      testID="sign-in-back"
    />
  )
}

// The options of the sign-in screen of the stack: a modal with the title of the app, the back arrow on the left of the header,
// and the language toggle on the right. The language is the one setting that has to be reachable before a person can sign in.
// The theme is in Settings (Phase 2).
export function createSignInScreenOptions() {
  return {
    presentation: 'modal' as const,
    title: APP_TITLE,
    headerLeft: () => <SignInBackButton />,
    headerRight: () => <LanguageToggle />,
  }
}
