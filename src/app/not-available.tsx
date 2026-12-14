import { Stack } from 'expo-router'
import { View } from 'react-native'
import { BackButton } from '../components/BackButton/BackButton'
import { PageTitle } from '../components/PageTitle/PageTitle'
import { UserHeader } from '../components/UserHeader/UserHeader'
import { useI18n } from '../i18n/useI18n'
import { NotAvailableScreen } from '../screens/NotAvailableScreen/NotAvailableScreen'

export default function NotAvailableRoute() {
  const { messages } = useI18n()
  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: messages.home.notAvailableTitle }} />
      <UserHeader />
      <PageTitle back={<BackButton filled href="/" />} title={messages.home.notAvailableTitle} />
      <NotAvailableScreen />
    </View>
  )
}
