import { Stack } from 'expo-router'
import { useI18n } from '../i18n/useI18n'
import { SettingsScreen } from '../screens/SettingsScreen/SettingsScreen'

export default function SettingsRoute() {
  const { messages } = useI18n()
  return (
    <>
      <Stack.Screen options={{ title: messages.home.settings }} />
      <SettingsScreen />
    </>
  )
}
