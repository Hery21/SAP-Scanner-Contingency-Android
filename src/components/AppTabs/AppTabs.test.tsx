import { fireEvent, render, screen } from '@testing-library/react-native'
import { Pressable, Text } from 'react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { useI18n } from '../../i18n/useI18n'
import { TABS } from '../../navigation/tabs'
import { createTabsScreenOptions } from '../../navigation/tabsOptions'
import { darkTheme, lightTheme } from '../../theme/theme'
import { TOGGLE_THEME, ThemeToggle, Themed } from '../componentTestSupport'
import { AppTabBar } from '../AppTabBar/AppTabBar'
import { AppTabs } from './AppTabs'

// The navigator is faked: it keeps the props it was given and the screens that it holds.
type Captured = {
  props: {
    backBehavior?: string
    screenOptions?: unknown
    tabBar?: (props: object) => { type: unknown }
  } | null
  screens: { name: string; options: { title?: string } }[]
}
const mockTabs: Captured = { props: null, screens: [] }
jest.mock('expo-router', () => {
  const Tabs = (props: { children?: unknown }) => {
    mockTabs.props = props as Captured['props']
    mockTabs.screens = []
    for (const child of ([] as unknown[]).concat(props.children)) {
      if (child) mockTabs.screens.push((child as { props: Captured['screens'][number] }).props)
    }
    return null
  }
  Tabs.Screen = function MockScreen() {
    return null
  }
  return { Tabs }
})
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}))

function ChangeLanguage() {
  const { toggleLanguage } = useI18n()
  return (
    <Pressable onPress={toggleLanguage}>
      <Text>change language</Text>
    </Pressable>
  )
}

function renderTabs(initialLanguage?: Language) {
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={initialLanguage}>
        <ChangeLanguage />
        <AppTabs />
      </I18nProvider>
    </Themed>,
  )
}

describe('AppTabs', () => {
  it('holds the tabs in the order of the tab list: the first tab, Scan in the middle, Settings', () => {
    renderTabs()
    expect(mockTabs.screens.map((screen) => screen.name)).toEqual(TABS.map((tab) => tab.name))
    expect(mockTabs.screens.map((screen) => screen.name)).toEqual(['index', 'scan', 'settings'])
  })
  it('titles them in Indonesian at first, for the header of each', () => {
    renderTabs()
    expect(mockTabs.screens.map((screen) => screen.options.title)).toEqual([
      idMessages.tabs.data,
      idMessages.tabs.scan,
      idMessages.tabs.settings,
    ])
  })
  it('titles them in English when the language is English, and follows a change of language', () => {
    renderTabs('en')
    expect(mockTabs.screens.map((screen) => screen.options.title)).toEqual([
      enMessages.tabs.data,
      enMessages.tabs.scan,
      enMessages.tabs.settings,
    ])
    fireEvent.press(screen.getByText('change language'))
    expect(mockTabs.screens[0]?.options.title).toBe(idMessages.tabs.data)
  })
  it('goes back to the first tab with the back button, and from there leaves the app', () => {
    renderTabs()
    expect(mockTabs.props?.backBehavior).toBe('firstRoute')
  })
  it('draws its own tab bar', () => {
    renderTabs()
    const bar = mockTabs.props?.tabBar?.({ state: { index: 0, routes: [] }, navigation: {} })
    expect(bar?.type).toBe(AppTabBar)
  })
  it('gives the header of every tab the colours of the theme, in light and in dark', () => {
    renderTabs()
    expect(mockTabs.props?.screenOptions).toEqual(createTabsScreenOptions(lightTheme))
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(mockTabs.props?.screenOptions).toEqual(createTabsScreenOptions(darkTheme))
  })
})
