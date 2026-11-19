import { fireEvent, render, screen } from '@testing-library/react-native'
import { APP_TITLE, createStackOptions } from '../../navigation/stackOptions'
import { darkTheme, lightTheme } from '../../theme/theme'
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
      <AppStack />
    </Themed>,
  )
}

describe('AppStack', () => {
  it('holds the screens of the app and no sign-in for a signed-in user', () => {
    renderStack()
    expect(mockStack.screens.map((screen) => screen.name)).toEqual([
      'index',
      'menu/[...path]',
      'loading/[id]',
      'not-available',
    ])
  })
  it('holds only the sign-in for a user who is signed out, so that nothing of the app can be reached', () => {
    mockStatus = 'signedOut'
    renderStack()
    expect(mockStack.screens.map((screen) => screen.name)).toEqual(['sign-in'])
  })
  it('holds nothing while the stored session is being read, so that the sign-in does not flash', () => {
    mockStatus = 'unknown'
    renderStack()
    expect(mockStack.screenOptions).toBeUndefined()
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
  it('presents the sign-in as a modal, with a transparent header and the language toggle, and no back button', () => {
    mockStatus = 'signedOut'
    renderStack()
    const signIn = mockStack.screens.find((screen) => screen.name === 'sign-in')
    expect(signIn?.options.presentation).toBe('modal')
    expect(signIn?.options.headerBackVisible).toBe(false)
    expect(typeof signIn?.options.headerRight).toBe('function')
    expect(signIn?.options.headerTransparent).toBe(true)
  })
  it('gives every screen the colours of the theme, in light and in dark', () => {
    renderStack()
    expect(mockStack.screenOptions).toMatchObject(createStackOptions(lightTheme))
    expect(typeof (mockStack.screenOptions as { headerRight: unknown }).headerRight).toBe(
      'function',
    )
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(mockStack.screenOptions).toMatchObject(createStackOptions(darkTheme))
  })
})
