import { Stack } from 'expo-router'
import { useAuth } from '../../auth/useAuth'
import { createSignInScreenOptions } from '../../navigation/signInHeader'
import { APP_TITLE, createStackOptions } from '../../navigation/stackOptions'
import { useAppTheme } from '../../theme/useAppTheme'

// The navigator, with the login gate. The screens of the app exist only for a signed-in user, and the sign-in only for a user who is not:
// a cold start, a sign-out and a session that expired all land on the sign-in, and signing in lands on the tabs. The tabs are one screen of
// it, with no header of its own: each tab has the header of the tab navigator.
export function AppStack() {
  const { theme } = useAppTheme()
  const { status } = useAuth()
  // The stored session is read in a moment. Until then neither side is right, so nothing is shown.
  if (status === 'unknown') return null
  const signedIn = status === 'signedIn'
  return (
    <Stack screenOptions={createStackOptions(theme)}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: APP_TITLE }} />
        <Stack.Screen name="loading/[id]" />
        <Stack.Screen name="form-preview" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" options={createSignInScreenOptions(theme)} />
      </Stack.Protected>
    </Stack>
  )
}
