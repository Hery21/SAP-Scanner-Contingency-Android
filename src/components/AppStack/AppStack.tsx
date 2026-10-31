import { Stack } from 'expo-router'
import { createSignInScreenOptions } from '../../navigation/signInHeader'
import { APP_TITLE, createStackOptions } from '../../navigation/stackOptions'
import { useAppTheme } from '../../theme/useAppTheme'

// The navigator. The tabs are one screen of it, with no header of its own: each tab has the header of the tab navigator. The sign-in
// is a modal over whatever tab the user is on, with the header that navigation/signInHeader.tsx gives it.
export function AppStack() {
  const { theme } = useAppTheme()
  return (
    <Stack screenOptions={createStackOptions(theme)}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false, title: APP_TITLE }} />
      <Stack.Screen name="sign-in" options={createSignInScreenOptions(theme)} />
    </Stack>
  )
}
