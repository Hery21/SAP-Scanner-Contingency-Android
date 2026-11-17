import type { MenuNode, ScreenSpec } from '../spec/types'
import { loadingIwi } from './pulp/loadingIwi.screen'
import { loadingLcrBreakbulk } from './pulp/loadingLcrBreakbulk.screen'
import { loadingLcrContainer } from './pulp/loadingLcrContainer.screen'

// The ONLY file that a new menu is added to: one import, one line in SCREENS, and one node in MENU. registry.test.ts keeps SCREENS equal to the
// *.screen.ts files on disk, and keeps every screen reachable from the menu.
export const SCREENS: readonly ScreenSpec[] = [loadingIwi, loadingLcrBreakbulk, loadingLcrContainer]

export const screenById = (id: string): ScreenSpec | undefined =>
  SCREENS.find((screen) => screen.id === id)

// Pulp is for a user with warehouse A01 and the Loading flag X (PRD B.3).
const PULP_ACCESS = [
  { user: 'whCode', equals: 'A01' },
  { user: 'loading', equals: 'X' },
] as const

// Home is the root. A node with children is drawn as a list of buttons by the same generic screen, and a node with a screen opens that screen.
// The other categories of the Home page (APR, APR SMG, APY, BIN TO BIN, IHP) are added here when their screens are in the PRD.
export const MENU: MenuNode = {
  id: 'home',
  title: { en: 'Homepage', id: 'Beranda' },
  children: [
    {
      id: 'pulp',
      title: { en: 'Pulp', id: 'Pulp' },
      children: [
        {
          id: 'loadingIwi',
          title: loadingIwi.title,
          visibleWhen: PULP_ACCESS,
          screen: loadingIwi.id,
        },
        {
          id: 'loadingLcrBreakbulk',
          title: loadingLcrBreakbulk.title,
          visibleWhen: PULP_ACCESS,
          screen: loadingLcrBreakbulk.id,
        },
        {
          id: 'loadingLcrContainer',
          title: loadingLcrContainer.title,
          visibleWhen: PULP_ACCESS,
          screen: loadingLcrContainer.id,
        },
      ],
    },
  ],
}
