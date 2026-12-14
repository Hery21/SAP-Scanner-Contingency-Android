import { Stack } from 'expo-router'
import { View } from 'react-native'
import { UserHeader } from '../../components/UserHeader/UserHeader'
import { MenuBuilderScreen } from '../../screens/MenuBuilderScreen/MenuBuilderScreen'

// /dev/menu-builder: the page of the menu builder, for development in the web build. The screen turns itself off anywhere else.
export default function MenuBuilderRoute() {
  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: 'Menu builder' }} />
      <UserHeader />
      <MenuBuilderScreen />
    </View>
  )
}
