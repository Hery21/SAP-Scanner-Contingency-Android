import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { APP_TITLE, createStackOptions } from '../../navigation/stackOptions'
import { darkTheme, lightTheme } from '../../theme/theme'
import { freezeAnimations } from '../animationTestSupport'
import { TOGGLE_THEME, ThemeToggle, Themed } from '../componentTestSupport'
import { AppStack } from './AppStack'

// The navigator is faked: it keeps the props it was given and the screens that it holds. A guarded group holds its screens only while its guard is true.
type Screen = { name: string; options: Record<string, unknown> }
type Node = { type: unknown; props: { name?: string; guard?: boolean; children?: unknown } }
const mockStack: { screenOptions?: unknown; screens: Screen[] } = { screens: [] }
jest.mock('expo-router', () => {
  const Protected = () => null
  const collect = (children: unknown): Screen[] =>
    ([] as unknown[])
      .concat(children)
      .filter(Boolean)
      .flatMap((child) => {
        const node = child as Node
        if (node.type !== Protected) return [node.props as Screen]
        return node.props.guard === true ? collect(node.props.children) : []
      })
  const Stack = (props: { screenOptions?: unknown; children?: unknown }) => {
    mockStack.screenOptions = props.screenOptions
    mockStack.screens = collect(props.children)
    return null
  }
  Stack.Screen = function MockScreen() {
    return null
  }
  Stack.Protected = Protected
  return { Stack }
})

let mockStatus: 'unknown' | 'signedOut' | 'signedIn' = 'signedIn'
jest.mock('../../auth/useAuth', () => ({ useAuth: () => ({ status: mockStatus }) }))
beforeEach(() => {
  mockStatus = 'signedIn'
  mockStack.screenOptions = undefined
  mockStack.screens = []
})
function renderStack() {
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider>
        <AppStack />
      </I18nProvider>
    </Themed>,
  )
}

describe('AppStack', () => {
  it('holds the screens of the app and no log-in for a logged-in user', () => {
    renderStack()
    expect(mockStack.screens.map((screen) => screen.name)).toEqual([
      'index',
      'menu/[...path]',
      'loading/[id]',
      'not-available',
    ])
  })
  it('holds only the log-in for a user who is logged out, so that nothing of the app can be reached', () => {
    mockStatus = 'signedOut'
    renderStack()
    expect(mockStack.screens.map((screen) => screen.name)).toEqual(['log-in'])
  })
  it('shows the scanning sign and no screen while the stored session is being read, so that the log-in does not flash', () => {
    const frozen = freezeAnimations()
    frozen.hold()
    mockStatus = 'unknown'
    renderStack()
    expect(mockStack.screenOptions).toBeUndefined()
    expect(screen.getByTestId('app-loading')).toBeTruthy()
    frozen.release()
  })
  it('keeps the title of the app for the system on Home', () => {
    renderStack()
    const home = mockStack.screens.find((screen) => screen.name === 'index')
    expect(home?.options.title).toBe(APP_TITLE)
  })
  it('has no back button on Home, even when it is reached by going back from a submenu', () => {
    renderStack()
    const home = mockStack.screens.find((screen) => screen.name === 'index')
    expect(home?.options.headerBackVisible).toBe(false)
    expect((home?.options.headerLeft as () => unknown)()).toBeNull()
  })
  it('presents the log-in as a modal, with a transparent header and the language toggle, and no back button', () => {
    mockStatus = 'signedOut'
    renderStack()
    const logIn = mockStack.screens.find((screen) => screen.name === 'log-in')
    expect(logIn?.options.presentation).toBe('modal')
    expect(logIn?.options.headerBackVisible).toBe(false)
    expect(typeof logIn?.options.headerRight).toBe('function')
    expect(logIn?.options.headerTransparent).toBe(true)
  })
  it('gives every screen the colours of the theme, in light and in dark', () => {
    renderStack()
    expect(mockStack.screenOptions).toMatchObject(createStackOptions(lightTheme))
    expect(mockStack.screenOptions).toMatchObject({ headerShown: false })
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(mockStack.screenOptions).toMatchObject(createStackOptions(darkTheme))
  })
})
