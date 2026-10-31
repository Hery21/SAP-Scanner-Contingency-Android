import { Stack } from 'expo-router'
import { APP_TITLE, createStackOptions } from '../../navigation/stackOptions'
import { useAppTheme } from '../../theme/useAppTheme'
import { createSignInScreenOptions } from '../../navigation/signInHeader'

// The navigator. The native header also keeps the content clear of the status bar, which Android draws under the app.
// The sign-in is a modal over whatever screen the user is on.
export function AppStack() {
  const { theme } = useAppTheme()
  return (
    <Stack screenOptions={createStackOptions(theme)}>
      <Stack.Screen name="index" options={{ title: APP_TITLE }} />
      <Stack.Screen name="sign-in" options={createSignInScreenOptions(theme)} />
    </Stack>
  )
}
