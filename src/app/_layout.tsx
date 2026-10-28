import { Slot } from 'expo-router'

import { AppBootstrap } from '../components/AppBootstrap/AppBootstrap'

export default function RootLayout() {
  return (
    <AppBootstrap>
      <Slot />
    </AppBootstrap>
  )
}
