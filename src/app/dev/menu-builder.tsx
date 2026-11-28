import { Stack } from 'expo-router'
import { MenuBuilderScreen } from '../../screens/MenuBuilderScreen/MenuBuilderScreen'

// /dev/menu-builder: the page of the menu builder, for development in the web build. The screen turns itself off anywhere else.
export default function MenuBuilderRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Menu builder' }} />
      <MenuBuilderScreen />
    </>
  )
}
