import { Stack } from 'expo-router'
import { useAuth } from '../../auth/useAuth'
import { createLogInScreenOptions } from '../../navigation/logInHeader'
import { APP_TITLE, createStackOptions } from '../../navigation/stackOptions'
import { useAppTheme } from '../../theme/useAppTheme'

// The navigator, with the login gate. The screens of the app exist only for a logged-in user, and the log-in only for a user who is not:
// a cold start, a log-out and a session that expired all land on the log-in, and logging in lands on Home.
export function AppStack() {
  const { theme } = useAppTheme()
  const { status } = useAuth()
  // The stored session is read in a moment. Until then neither side is right, so nothing is shown.
  if (status === 'unknown') return null
  const signedIn = status === 'signedIn'
  return (
    // Every screen after log in draws its own header (UserHeader); only the log-in has the native one.
    <Stack screenOptions={{ ...createStackOptions(theme), headerShown: false }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen
          name="index"
          options={{ title: APP_TITLE, headerBackVisible: false, headerLeft: () => null }}
        />
        <Stack.Screen name="menu/[...path]" />
        <Stack.Screen name="loading/[id]" />
        <Stack.Screen name="not-available" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="log-in" options={createLogInScreenOptions(theme)} />
      </Stack.Protected>
    </Stack>
  )
}
