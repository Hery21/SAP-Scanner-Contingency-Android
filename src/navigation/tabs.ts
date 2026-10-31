import type { TabIconName } from '../art/tabIcons'
import type { Messages } from '../i18n/messages'

export type TabConfig = {
  // The name of the route file in src/app/(tabs). index is the first tab.
  readonly name: string
  // The key of the text in the dictionary, under tabs.
  readonly label: keyof Messages['tabs']
  readonly icon: TabIconName
  // Drawn as a round button that is raised out of the bar. It has to be the tab in the middle: the button is drawn in the middle of the bar.
  readonly raised: boolean
}

// The tabs, in the order of the bar. tabs.test.ts keeps this list equal to the route files.
export const TABS: readonly TabConfig[] = [
  { name: 'index', label: 'data', icon: 'data', raised: false },
  { name: 'scan', label: 'scan', icon: 'scan', raised: true },
  { name: 'settings', label: 'settings', icon: 'settings', raised: false },
]

export function tabOf(name: string): TabConfig | undefined {
  return TABS.find((tab) => tab.name === name)
}
