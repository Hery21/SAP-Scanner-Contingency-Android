import { AppBootstrap } from '../components/AppBootstrap/AppBootstrap'
import { AppProviders } from '../components/AppProviders/AppProviders'
import { AppStack } from '../components/AppStack/AppStack'

export default function RootLayout() {
  return (
    <AppBootstrap>
      <AppProviders>
        <AppStack />
      </AppProviders>
    </AppBootstrap>
  )
}
