import { AppBootstrap } from '../components/AppBootstrap/AppBootstrap'
import { AppProviders } from '../components/AppProviders/AppProviders'
import { DemoBanner } from '../components/DemoBanner/DemoBanner'
import { AppStack } from '../components/AppStack/AppStack'

export default function RootLayout() {
  return (
    <AppBootstrap>
      <AppProviders>
        <DemoBanner />
        <AppStack />
      </AppProviders>
    </AppBootstrap>
  )
}
