import { Stack } from 'expo-router'
import { BackButton } from '../components/BackButton/BackButton'
import { useI18n } from '../i18n/useI18n'
import { NotAvailableScreen } from '../screens/NotAvailableScreen/NotAvailableScreen'

export default function NotAvailableRoute() {
  const { messages } = useI18n()
  return (
    <>
      <Stack.Screen
        options={{
          title: messages.home.notAvailableTitle,
          headerLeft: () => <BackButton href="/" />,
        }}
      />
      <NotAvailableScreen />
    </>
  )
}
