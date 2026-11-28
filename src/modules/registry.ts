import type { MenuNode, ScreenSpec } from '../spec/types'
import { GENERATED_CATEGORIES, GENERATED_SCREENS } from './generated/generatedMenus'
import { mergeGenerated } from './generated/mergeGenerated'
import { loadingIwi } from './pulp/loadingIwi.screen'
import { loadingLcrBreakbulk } from './pulp/loadingLcrBreakbulk.screen'
import { loadingLcrContainer } from './pulp/loadingLcrContainer.screen'

// The ONLY file that a new menu is added to: one import, one line in SCREENS, and one node in MENU. registry.test.ts keeps SCREENS equal to the
// *.screen.ts files on disk, and keeps every screen reachable from the menu.
export const SCREENS: readonly ScreenSpec[] = [
  loadingIwi,
  loadingLcrBreakbulk,
  loadingLcrContainer,
  ...GENERATED_SCREENS,
]

export const screenById = (id: string): ScreenSpec | undefined =>
  SCREENS.find((screen) => screen.id === id)

// Pulp is for a user with warehouse A01 and the Loading flag X (PRD B.3).
const PULP_ACCESS = [
  { user: 'whCode', equals: 'A01' },
  { user: 'loading', equals: 'X' },
] as const

// Home is the root. A node with children is drawn as a list of buttons by the same generic screen, and a node with a screen opens that screen.
// The other categories of the Home page have no screens yet: each opens the "not available yet" page. A node of them becomes a menu, or opens a
// screen, when its screens are in the PRD.
const BASE_MENU: MenuNode = {
  id: 'home',
  title: { en: 'Home', id: 'Home' },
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
    { id: 'apr', title: { en: 'APR', id: 'APR' }, soon: true },
    { id: 'aprSmg', title: { en: 'APR SMG', id: 'APR SMG' }, soon: true },
    { id: 'apy', title: { en: 'APY', id: 'APY' }, soon: true },
    { id: 'binToBin', title: { en: 'BIN TO BIN', id: 'BIN TO BIN' }, soon: true },
    { id: 'ihp', title: { en: 'IHP', id: 'IHP' }, soon: true },
  ],
}
// What the menu builder made (src/devtools/menuBuilder) is part of the menu: a category of the builder takes the place of the hand-written node with its id.
export const MENU: MenuNode = {
  ...BASE_MENU,
  children: mergeGenerated(BASE_MENU.children ?? [], GENERATED_CATEGORIES),
}
