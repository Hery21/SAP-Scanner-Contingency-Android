import { Tabs } from 'expo-router'
import { useI18n } from '../../i18n/useI18n'
import { createTabsScreenOptions } from '../../navigation/tabsOptions'
import { useAppTheme } from '../../theme/useAppTheme'
import { AppTabBar } from '../AppTabBar/AppTabBar'

// The tab navigator of the app. The tabs are the route files of src/app/(tabs): index (the first tab), scan and settings, and
// navigation/tabs.ts lists them in the same order (tabs.test.ts keeps the two equal). The header of each tab has the title of the tab, in
// the language of the moment. The bar is our own (AppTabBar).
// The Android back button goes to the first tab, and from there leaves the app. That is the default of the navigator, and it is written
// here so that it is on record and tested.
export function AppTabs() {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  return (
    <Tabs
      backBehavior="firstRoute"
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={createTabsScreenOptions(theme)}
    >
      <Tabs.Screen name="index" options={{ title: messages.tabs.data }} />
      <Tabs.Screen name="scan" options={{ title: messages.tabs.scan }} />
      <Tabs.Screen name="settings" options={{ title: messages.tabs.settings }} />
    </Tabs>
  )
}
